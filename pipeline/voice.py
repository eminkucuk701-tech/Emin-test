"""Generate German voice lines with Chatterbox Multilingual + faster-whisper QA.

Usage:  venv/bin/python voice.py script.json outdir ref.wav [--takes 3]

script.json: {"lines": [{"id": "l01", "text": "..."}, ...]}
For every line it renders up to N takes, transcribes each with whisper and keeps
the take whose transcript matches best (first word must match). Results:
  outdir/<id>.wav    best take (24 kHz mono)
  outdir/report.json similarity + transcript per line
"""
import json, re, sys, os, difflib, argparse
import numpy as np
import soundfile as sf

ap = argparse.ArgumentParser()
ap.add_argument("script"); ap.add_argument("outdir"); ap.add_argument("ref")
ap.add_argument("--takes", type=int, default=3)
ap.add_argument("--only", default="")
ap.add_argument("--min-sim", type=float, default=0.93)
args = ap.parse_args()

import torch
torch.set_num_threads(os.cpu_count())
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
from faster_whisper import WhisperModel

os.makedirs(args.outdir, exist_ok=True)
lines = json.load(open(args.script))["lines"]
only = set(filter(None, args.only.split(",")))
tts = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
asr = WhisperModel("small", device="cpu", compute_type="int8")

def norm(s):
    s = s.lower().replace("ß", "ss")
    s = re.sub(r"[^a-zäöü0-9 ]", " ", s)
    return " ".join(s.split())

def transcribe(wav, sr):
    pad = np.zeros(int(0.3 * sr), dtype=np.float32)
    tmp = os.path.join(args.outdir, "_tmp.wav")
    sf.write(tmp, np.concatenate([pad, wav, pad]), sr)
    segs, _ = asr.transcribe(tmp, language="de", beam_size=5)
    return " ".join(s.text for s in segs).strip()

def trim(wav, sr, thr=0.012):
    idx = np.where(np.abs(wav) > thr)[0]
    if len(idx) == 0:
        return wav
    a = max(0, idx[0] - int(0.03 * sr)); b = min(len(wav), idx[-1] + int(0.08 * sr))
    return wav[a:b]

report = json.load(open(os.path.join(args.outdir, "report.json"))) if os.path.exists(os.path.join(args.outdir, "report.json")) else {}
for ln in lines:
    if only and ln["id"] not in only:
        continue
    target = norm(ln.get("check", ln["text"]))
    best = None
    for t in range(args.takes):
        torch.manual_seed(1000 + t * 17 + hash(ln["id"]) % 997)
        w = tts.generate("… " + ln["text"], language_id="de", audio_prompt_path=args.ref,
                         exaggeration=ln.get("exag", 0.55), cfg_weight=ln.get("cfg", 0.45),
                         temperature=0.75)
        w = w.squeeze().cpu().numpy().astype(np.float32)
        sr = tts.sr
        w = trim(w, sr)
        hyp = transcribe(w, sr)
        h = norm(hyp)
        sim = difflib.SequenceMatcher(None, target, h).ratio()
        first_ok = h.split()[:1] == target.split()[:1]
        dur_ok = len(w) / sr < 0.62 * max(1, len(target.split())) + 1.5  # no rambling
        score = sim + (0.15 if first_ok else 0) - (0.3 if not dur_ok else 0)
        print(f"{ln['id']} take{t}: sim={sim:.2f} first={first_ok} dur={len(w)/sr:.1f}s | {hyp}", flush=True)
        if best is None or score > best[0]:
            best = (score, w, hyp, sim, first_ok)
        if sim >= args.min_sim and first_ok and dur_ok:
            break
    sf.write(os.path.join(args.outdir, f"{ln['id']}.wav"), best[1], tts.sr)
    report[ln["id"]] = {"text": ln["text"], "heard": best[2], "sim": round(best[3], 3), "first_ok": best[4]}
    json.dump(report, open(os.path.join(args.outdir, "report.json"), "w"), ensure_ascii=False, indent=1)
print("VOICE_DONE")
