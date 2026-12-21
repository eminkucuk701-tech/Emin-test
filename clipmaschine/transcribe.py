"""Whisper-Transkript mit Zeitstempel für jedes Wort."""
import os
import re
import threading
from functools import lru_cache

import numpy as np

from .config import WHISPER, ClipError
from .cut import Loudness

LOCK = threading.Lock()


@lru_cache(1)
def model():
    from faster_whisper import BatchedInferencePipeline, WhisperModel
    device = "cuda" if os.environ.get("CLIP_DEVICE") == "cuda" else "cpu"
    return BatchedInferencePipeline(WhisperModel(WHISPER, device=device, cpu_threads=os.cpu_count() or 4,
                                                 compute_type="float16" if device == "cuda" else "int8"))


def _loud_frames(audio, hop):
    n = int(hop * 16000)
    f = audio[:len(audio) // n * n].reshape(-1, n)
    return 20 * np.log10(np.sqrt((f ** 2).mean(1)) + 1e-6)


def trim_pauses(words, audio, hop=0.05):
    """Whisper dehnt Wörter über Sprechpausen; solche Wörter auf den gesprochenen Teil kürzen."""
    for x, y in zip(words, words[1:] + [None]):      # manche Wörter kommen mit Länge 0 zurück
        if x["e"] - x["s"] < 0.06:
            x["e"] = round(x["s"] + 0.06, 2)
            if y and y["s"] < x["e"]:
                y["s"] = x["e"]
                y["e"] = max(y["e"], round(y["s"] + 0.06, 2))
    db = _loud_frames(audio, hop)
    for x in words:
        i, j = int(x["s"] / hop), min(int(x["e"] / hop), len(db))
        if x["e"] - x["s"] < 0.7 or j - i < 8:
            continue
        quiet = db[i:j] < np.percentile(db[max(0, i - 60):j + 60], 85) - 12
        best, run = (0, 0), 0
        for k, q in enumerate(quiet):
            run = run + 1 if q else 0
            best = max(best, (run, k + 1))
        if best[0] * hop < 0.25:
            continue
        a, b = i + best[1] - best[0], i + best[1]
        if j - b >= a - i:
            x["s"] = round(min(b * hop, x["e"] - 0.1), 2)
        else:
            x["e"] = round(max(a * hop, x["s"] + 0.1), 2)


def words_of(audio, lang=None, progress=None):
    with LOCK:
        segs, info = model().transcribe(audio, language=lang, word_timestamps=True, batch_size=8, beam_size=1)
        words = []
        for s in segs:
            for x in s.words or []:
                if not x.word.strip():
                    continue
                if words and not x.word.startswith(" ") and abs(x.start - words[-1]["e"]) < 0.3:
                    words[-1]["w"] += x.word.strip()             # "-Schenkel" gehört zum Wort davor
                    words[-1]["e"] = round(float(x.end), 2)
                else:
                    words.append({"w": x.word.strip(), "s": round(float(x.start), 2), "e": round(float(x.end), 2)})
            if progress:
                progress(min(1.0, s.end / max(1, len(audio) / 16000)))
    words.sort(key=lambda x: x["s"])
    trim_pauses(words, audio)
    return words, info.language


def lines_of(words, audio):
    """Sätze bzw. Sinnabschnitte; loud markiert auffällig laute Zeilen (oft Lachen, Ausrufe)."""
    lines, i = [], 0
    for k, x in enumerate(words):
        gap = words[k + 1]["s"] - x["e"] if k + 1 < len(words) else 9
        if gap > 0.8 or (re.search(r"[.!?…]$", x["w"]) and k - i >= 2) or k - i >= 27:
            lines.append({"i": i, "j": k + 1, "s": words[i]["s"], "e": x["e"]})
            i = k + 1
    loud = Loudness(audio)
    for ln in lines:
        ln["db"] = round(float(loud.mean(ln["s"], ln["e"])), 1)
    top = np.percentile([ln["db"] for ln in lines], 90) if lines else 0
    for ln in lines:
        ln["loud"] = bool(ln["db"] >= top)
        ln["text"] = " ".join(w["w"] for w in words[ln["i"]:ln["j"]])
    return lines


def transcribe(audio, lang=None, progress=None):
    words, lang = words_of(audio, lang, progress)
    if len(words) < 20:
        raise ClipError("Im Video wurde kaum Sprache erkannt. Ohne Sprache kann ich keine Momente auswählen.")
    return {"language": lang, "words": words, "lines": lines_of(words, audio)}


def as_text(tr):
    return "\n".join(f"{n}|{ln['s']:.1f}-{ln['e']:.1f}{'*' if ln['loud'] else ''}| {ln['text']}"
                     for n, ln in enumerate(tr["lines"]))
