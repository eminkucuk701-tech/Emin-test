"""Assemble voice lines into one track + word-level timeline for captions.

Run with the Chatterbox venv (needs faster-whisper):
  venv/bin/python assemble_voice.py script.json voicedir outdir
Writes outdir/voice.wav (48 kHz mono, processed) and outdir/timeline.json.
Per line tempo is chosen from the syllable rate (target ~5.4 syl/s, max 1.22x).
"""
import json, os, re, subprocess, sys, difflib
import numpy as np
import soundfile as sf

script, vdir, odir = sys.argv[1:4]
TARGET = float(os.environ.get("SYL_RATE", "5.4"))
os.makedirs(odir, exist_ok=True)
S = json.load(open(script))
lines = S["lines"]
SR = 48000

NUM = {"null": "0", "eins": "1", "zwei": "2", "drei": "3", "vier": "4", "fünf": "5", "sechs": "6", "sieben": "7",
       "acht": "8", "neun": "9", "zehn": "10", "elf": "11", "zwölf": "12", "siebzehn": "17", "zwanzig": "20",
       "dreißig": "30", "dreiunddreißig": "33", "vierzig": "40", "fünfzig": "50", "hundert": "100"}
DISPLAY_KEEP = set(S.get("keep_words", []))

def syllables(text):
    return max(1, len(re.findall(r"[aeiouäöüy]+", text.lower())))

def norm(s):
    s = s.lower().replace("ß", "ss")
    return re.sub(r"[^a-zäöü0-9]", "", s)

def run(cmd):
    subprocess.run(cmd, check=True)

def load48(path, tempo):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", path, "-af",
                          f"atempo={tempo:.3f},aresample={SR}", "-ac", "1", "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()

# 1) tempo + concat
pieces, meta, t = [], [], 0.35
pieces.append(np.zeros(int(0.35 * SR), np.float32))
for i, ln in enumerate(lines):
    p = os.path.join(vdir, ln["id"] + ".wav")
    info = sf.info(p)
    rate = syllables(ln["text"]) / info.duration
    tempo = float(np.clip(TARGET / rate, 1.0, ln.get("max_tempo", 1.22)))
    tempo = ln.get("tempo", tempo)
    w = load48(p, tempo)
    meta.append({"id": ln["id"], "text": ln["text"], "t0": t, "t1": t + len(w) / SR, "tempo": round(tempo, 3)})
    pieces.append(w)
    t += len(w) / SR
    gap = ln.get("gap", 0.14)
    pieces.append(np.zeros(int(gap * SR), np.float32)); t += gap
pieces.append(np.zeros(int(0.6 * SR), np.float32))
raw = np.concatenate(pieces)
sf.write(os.path.join(odir, "voice_raw.wav"), raw, SR)

# 2) broadcast-style voice chain
run(["ffmpeg", "-y", "-loglevel", "error", "-i", os.path.join(odir, "voice_raw.wav"), "-af",
     "highpass=f=75,equalizer=f=220:t=q:w=1.0:g=-2.5,equalizer=f=3300:t=q:w=1.3:g=3.5,"
     "equalizer=f=9000:t=q:w=1.0:g=1.5,deesser=i=0.35,"
     "acompressor=threshold=-21dB:ratio=3.2:attack=4:release=70:makeup=2,"
     "loudnorm=I=-15:TP=-1.5:LRA=6", "-ar", str(SR), "-ac", "1", os.path.join(odir, "voice.wav")])

# 3) word timings per line with whisper, aligned to script tokens
from faster_whisper import WhisperModel
asr = WhisperModel(os.environ.get("ASR_MODEL", "medium"), device="cpu", compute_type="int8")
voice, _ = sf.read(os.path.join(odir, "voice.wav"), dtype="float32")
words_out = []
for ln, m in zip(lines, meta):
    a, b = int(m["t0"] * SR), int(m["t1"] * SR)
    seg = np.concatenate([np.zeros(int(0.3 * SR), np.float32), voice[a:b], np.zeros(int(0.3 * SR), np.float32)])
    tmp = os.path.join(odir, "_seg.wav"); sf.write(tmp, seg, SR)
    segs, _ = asr.transcribe(tmp, language="de", word_timestamps=True, beam_size=5,
                             initial_prompt=ln["text"])
    hw = [(x.word.strip(), x.start - 0.3 + m["t0"], x.end - 0.3 + m["t0"]) for s in segs for x in s.words]
    toks = ln["text"].split()
    tn = [norm(x) for x in toks]
    hn = [norm(x[0]) for x in hw]
    times = [None] * len(toks)
    sm = difflib.SequenceMatcher(None, tn, hn, autojunk=False)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            times[blk.a + k] = (hw[blk.b + k][1], hw[blk.b + k][2])
    # interpolate gaps by character length
    anchors = [(-1, m["t0"])] + [(i, tt[0]) for i, tt in enumerate(times) if tt] + [(len(toks), m["t1"])]
    for (ia, ta), (ib, tb) in zip(anchors, anchors[1:]):
        if ib - ia <= 1:
            continue
        s0 = ta if ia < 0 else times[ia][1]
        span = [len(toks[k]) + 2 for k in range(ia + 1, ib)]
        tot = sum(span); cur = s0
        for k, L in zip(range(ia + 1, ib), span):
            d = (tb - s0) * L / tot
            times[k] = (cur, cur + d); cur += d
    keys = set(ln.get("keys", []))
    show = ln.get("show", ln["text"]).split()
    if len(show) != len(toks):
        show = toks
    for tok, shw, (t0, t1) in zip(toks, show, times):
        bare = re.sub(r"[^\wäöüÄÖÜß]", "", shw)
        disp = shw
        if bare.lower() in NUM and bare not in DISPLAY_KEEP:
            disp = tok.replace(bare, NUM[bare.lower()])
        words_out.append({"w": disp, "src": tok, "t0": round(t0, 3), "t1": round(t1, 3), "key": (tok in keys or shw in keys), "line": ln["id"]})
    m["heard"] = " ".join(x[0] for x in hw)

json.dump({"duration": len(raw) / SR, "lines": meta, "words": words_out},
          open(os.path.join(odir, "timeline.json"), "w"), ensure_ascii=False, indent=1)
for m in meta:
    print(f"{m['id']} {m['t0']:6.2f}-{m['t1']:6.2f} x{m['tempo']} | {m['heard']}")
print("TOTAL", round(len(raw) / SR, 2))
