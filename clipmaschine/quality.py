"""Qualitätskontrolle am fertigen Clip. Jede Prüfung: (bestanden, Messwert, Hinweis)."""
import re
from difflib import SequenceMatcher

import numpy as np

from . import audio, media, transcribe
from .config import LUFS, MAX_S, MIN_S, H, W
from .cut import FILLER, WEAK_START, clean


def _borders(path, dur):
    """Ist ein Bildrand in allen Stichproben einfarbig schwarz? Sind Bilder komplett schwarz?"""
    peak, black, n = None, 0, 0
    for k in range(12):
        for f in media.frames(path, dur * (k + .5) / 12, 0.1, 30, W, H, gray=True):
            peak = f.copy() if peak is None else np.maximum(peak, f)
            black += f.mean() < 5
            n += 1
            break
    edges = [peak[:4], peak[-4:], peak[:, :4], peak[:, -4:]]
    return any(np.percentile(e, 99) < 14 for e in edges), black, n


def compare(sub, heard):
    """Untertitel gegen eine frische Erkennung des fertigen Tons: Trefferquote und Zeitversatz."""
    a, b = [clean(w["w"]) for w in sub], [clean(w["w"]) for w in heard]
    off, hit = [], 0
    for m in SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for k in range(m.size):
            off.append(sub[m.a + k]["s"] - heard[m.b + k]["s"])
        hit += m.size
    return hit / max(1, len(a)), (float(np.median(off)) if off else 0.0), \
        (float(np.percentile(np.abs(off), 90)) if off else 9.0)


def check(path, rep, moment, lines, words, tl, lang):
    i = media.probe(path)
    res = {}

    def add(k, ok, val, hint=""):
        res[k] = {"ok": bool(ok), "wert": val, "hinweis": "" if ok else hint}
    add("laenge", MIN_S <= i.duration <= MAX_S + .05, f"{i.duration:.1f} s", "nicht zwischen 30 und 60 Sekunden")
    add("format", (i.w, i.h) == (W, H) and i.vcodec == "h264" and i.acodec == "aac" and abs(i.fps - 30) < .1,
        f"{i.w}x{i.h}, {i.fps:.0f} fps, {i.vcodec}/{i.acodec}", "falsches Format")
    bars, black, n = _borders(path, i.duration)
    add("schwarze_balken", not bars and black <= n // 6, "keine" if not bars else "gefunden", "schwarzer Rand oder schwarze Bilder")
    pcm = media.audio(path, sr=audio.SR, ch=2)
    lufs, peak = audio.loudness(pcm)
    add("lautstaerke", abs(lufs - LUFS) <= 1.5 and peak <= -0.3, f"{lufs:.1f} LUFS, Spitze {peak:.1f} dB", "Lautstärke außerhalb des Ziels")
    res["_spitze"] = peak
    heard, _ = transcribe.words_of(media.audio(path), lang)
    ratio, shift, p90 = compare(rep["woerter"], heard)
    res["_versatz"] = shift
    add("ton_verstaendlich", ratio >= 0.72, f"{ratio:.0%} der Wörter wiedererkannt", "Sprache schwer verständlich oder Untertitel falsch")
    add("untertitel_synchron", abs(shift) <= 0.12 and p90 <= 0.6, f"Versatz {shift * 1000:+.0f} ms, 90 % unter {p90:.2f} s", "Untertitel nicht synchron")
    u = rep["untertitel"]
    add("text_lesbar", u["min_size"] >= 58, f"kleinste Schrift {u['min_size']} px", "Schrift zu klein")
    add("gesicht_frei", u["face_overlap"] <= 0.12, f"höchstens {u['face_overlap']:.0%} verdeckt", "Untertitel verdecken ein Gesicht")
    first = rep["woerter"][0]
    weak = clean(first["w"]) in WEAK_START and re.search(r"[,.]$", first["w"]) or clean(first["w"]) in FILLER
    add("einstieg", first["s"] <= 0.5 and not weak and moment["bewertung"]["hook"] >= 5,
        f"erstes Wort nach {first['s']:.2f} s, Hook {moment['bewertung']['hook']}/10", "schwacher Einstieg")
    v = moment["bewertung"]
    add("verstaendlich", v["verstaendlichkeit"] >= 5 and v["eigenstaendigkeit"] >= 5,
        f"Verständlichkeit {v['verstaendlichkeit']}/10, Eigenständigkeit {v['eigenstaendigkeit']}/10", "ohne Zusammenhang schwer verständlich")
    a, b = tl.keep[0][0], tl.keep[-1][1]
    cut = [w["w"] for w in words for t in (a, b) if w["s"] + 0.04 < t < w["e"] - 0.04]
    end = words[moment["wj"] - 1]
    gap = words[moment["wj"]]["s"] - end["e"] if moment["wj"] < len(words) else 9
    add("schnitt_sauber", not cut and (re.search(r"[.!?…\"“]$", end["w"]) or gap > 0.3),
        "an Satzgrenzen" if not cut else f"Wort angeschnitten: {cut[0]}", "Schnitt mitten im Satz")
    return res


def failed(res):
    return [k for k, v in res.items() if not k.startswith("_") and not v["ok"]]
