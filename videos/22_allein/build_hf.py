"""Folge 22 – ALLEIN · Tag 1 (series episode after the user's reference "Zombie Apokalypse – Tag 1": flat cartoon film in a letterboxed 16:9 band, title above, 2nd-person narrator, dark drone + event SFX, boom at the end)
Topic: you wake up and there is no other human left on earth. Ends with Tür A / Tür B – the comments decide Tag 2.
Run with the uv venv:  /home/user/venvs/cb/bin/python build_hf.py [--no-audio] [--cover]
"""
import json, os, sys, subprocess
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "pipeline"))
import mixbed as MB  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
TL = json.load(open(os.path.join(HERE, "assets", "audio", "timeline.json")))
SCRIPT = {l["id"]: l for l in json.load(open(os.path.join(HERE, "script.json")))["lines"]}
WORDS = TL["words"]
PARAS = json.load(open(os.path.join(HERE, "script_p.json")))["lines"]
LINES = {}
for _p in PARAS:   # voice recorded as paragraphs; map words back to sentence ids
    _pw = [w for w in WORDS if w["line"] == _p["id"]]; _i = 0
    for _lid in _p["members"]:
        _n = len(SCRIPT[_lid]["text"].split()); _chunk = _pw[_i:_i + _n]; _i += _n
        for w in _chunk: w["line"] = _lid
        LINES[_lid] = {"id": _lid, "t0": _chunk[0]["t0"], "t1": _chunk[-1]["t1"] + 0.05}
    assert _i == len(_pw), (_p["id"], _i, len(_pw))
# clock times read as "07:02" / "03:12" / "21:12" in the captions
for i in range(len(WORDS) - 2):
    a, b, c = WORDS[i:i + 3]
    if b["src"] == "Uhr" and a["w"].isdigit() and c["w"].rstrip(".").isdigit():
        a["w"] = f"{int(a['w']):02d}:{int(c['w'].rstrip('.')):02d}" + ("." if c["w"].endswith(".") else ""); a["t1"] = c["t1"]; b["w"] = ""; c["w"] = ""
COVER = "--cover" in sys.argv
F = lambda v: f"{v:.3f}"
def L0(i): return round(LINES[i]["t0"], 3)
def L1(i): return round(LINES[i]["t1"], 3)
def _hit(lid, sub, nth=0):
    hits = [w for w in WORDS if w["line"] == lid and sub.lower() in w["src"].lower()]
    if len(hits) <= nth: raise SystemExit(f"word '{sub}' not in {lid}")
    return hits[nth]
def wt(lid, sub, nth=0): return round(_hit(lid, sub, nth)["t0"], 3)
def we(lid, sub, nth=0): return round(_hit(lid, sub, nth)["t1"], 3)
HOOKEND = 2.3
ENDCARD = round(L0("l36") - 0.05, 3)
ENDHOLD = round(L1("l38") + 0.25, 3)
DUR = round(L1("l38") + 3.2, 2)
COVER_T = 0.55
HALLO = (wt("l14", "Hallo") - 0.03, we("l14", "Hallo") + 0.1)
SOS_T0 = wt("l31", "blinkt") - 0.15
WAVE = wt("l29", "aus")

SC = []
def scene(s, id, **kw): SC.append(dict(s=round(s, 3), id=id, **kw))
scene(0.0, "shout", shout=0.3, z0=1.3, z1=1.02, fy0=760, fy1=640)
scene(HOOKEND, "clock", z0=1.18, z1=1.0)
scene(L0("l01") - 0.05, "bedroom", z0=1.0, z1=1.12, fx=620, fy=560)
scene(wt("l01", "komplett") - 0.1, "face", mood="wide", z0=1.0, z1=1.14, fy=470, dart=1)
scene(L0("l02") - 0.05, "city", cars=False, z0=1.15, z1=1.15, fx0=700, fx1=1220, fy=620)
scene(L0("l03") - 0.05, "chat", hl=wt("l04", "drei"), z0=1.0, z1=1.1, fy=520)
scene(L0("l05") - 0.05, "chat", hl=0, z0=1.55, z1=1.85, fx=960, fy=610)
scene(L0("l06") - 0.05, "window", z0=1.0, z1=1.12, fy=500)
scene(L0("l07") - 0.05, "crossing", z0=1.0, z1=1.14)
scene(L0("l08") - 0.05, "city", z0=1.05, z1=1.7, fx0=960, fx1=330, fy0=620, fy1=890)
scene(L0("l09") - 0.05, "bus", z0=1.0, z1=1.15, fx=700, fy=640)
scene(L0("l10") - 0.05, "seat", z0=1.0, z1=1.18, fy=560)
scene(L0("l11") - 0.05, "call", fail=wt("l13", "Der") - 0.05, z0=1.0, z1=1.12, fy=500)
scene(L0("l13") - 0.05, "call", fail=wt("l13", "Der") - 0.05, z0=1.45, z1=1.7, fy=480)
scene(L0("l14") - 0.05, "shout", shout=wt("l14", "Hallo"), z0=1.0, z1=1.14, fy=700)
scene(L0("l16") - 0.05, "market", z0=1.0, z1=1.16, fx=1300, fy=640)
scene(L0("l17") - 0.05, "market", z0=1.35, z1=1.5, fx0=420, fx1=820, fy=680)
scene(L0("l18") - 0.05, "face", bg="dark", mood="calm", z0=1.0, z1=1.3, fy=440)
scene(L0("l19") - 0.05, "facts", off=we("l19", "ab.") - 0.2, days=wt("l20", "zwei"), dark=wt("l20", "Strom"), z0=1.0, z1=1.08, fx=700)
scene(L0("l20") - 0.05, "facts", off=we("l19", "ab.") - 0.2, days=wt("l20", "zwei"), dark=wt("l20", "Strom"), z0=1.25, z1=1.35, fx=1420, fy=560)
scene(L0("l21") - 0.05, "water", dry=wt("l21", "Wasser") - 0.5, batt=L0("l22"), count=L0("l23"), z0=1.0, z1=1.08, fx=620)
scene(L0("l22") - 0.05, "water", dry=wt("l21", "Wasser") - 0.5, batt=L0("l22"), count=L0("l23"), z0=1.4, z1=1.5, fx=1210, fy=500)
scene(L0("l23") - 0.05, "water", dry=wt("l21", "Wasser") - 0.5, batt=L0("l22"), count=L0("l23"), z0=1.3, z1=1.45, fx=1210, fy=760)
scene(L0("l24") - 0.05, "fill", z0=1.0, z1=1.12, fx=900, fy=560)
scene(L0("l25") - 0.05, "store", crank=wt("l25", "Kurbel"), z0=1.0, z1=1.12, fx=700)
scene(wt("l25", "Kurbel") - 0.3, "store", crank=wt("l25", "Kurbel"), z0=1.3, z1=1.45, fx=1450, fy=600)
scene(L0("l26") - 0.05, "roof", z0=1.0, z1=1.1, fx=900, fy=560)
scene(L0("l27") - 0.05, "roof", z0=1.3, z1=1.3, fx0=700, fx1=1300, fy=470)
scene(L0("l28") - 0.05, "blackout", flick=wt("l28", "flackert"), wave=WAVE, z0=1.08, z1=1.0)
scene(L0("l30") - 0.05, "tower", sos=SOS_T0, dark=1)
scene(L0("l33") - 0.05, "face", bg="dark", mood="scared", z0=1.0, z1=1.2, fy=440, sos=SOS_T0)
scene(L0("l34") - 0.05, "basement", z0=1.0, z1=1.18, fx=1300, fy=560)
scene(wt("l35", "summt") - 0.1, "face", bg="warm", mood="sad", z0=1.0, z1=1.15, fy=440)
scene(ENDCARD, "doors", z0=1.14, z1=1.0, fy=520)
scene(L0("l36") + 0.6, "doors", z0=1.5, z1=1.6, fx=560, fy=390)
scene(L0("l37") - 0.05, "doors", z0=1.5, z1=1.6, fx=1360, fy=390)
scene(L0("l38") - 0.05, "doors", z0=1.1, z1=1.0, fy=520)
for i, S in enumerate(SC): S["e"] = SC[i + 1]["s"] if i + 1 < len(SC) else DUR
SCENES = SC

KEYW = {}
for lid, sl in SCRIPT.items():
    for k in sl.get("keys", []): KEYW.setdefault(lid, set()).add(k.lower())
def caption_groups():
    ws = [w for w in WORDS if w["w"]]; groups, cur = [], []
    for w in ws:
        if cur and (len(cur) >= 3 or cur[-1]["line"] != w["line"] or cur[-1]["w"][-1] in ".?!:,"
                    or sum(len(x["w"]) + 1 for x in cur) + len(w["w"]) > 17 or w["t0"] - cur[-1]["t1"] > 0.25):
            groups.append(cur); cur = []
        cur.append(w)
    if cur: groups.append(cur)
    out = []
    for i, g in enumerate(groups):
        t0 = max(HOOKEND, g[0]["t0"] - 0.04); nxt = groups[i + 1][0]["t0"] - 0.04 if i + 1 < len(groups) else g[-1]["t1"] + 0.6
        out.append(dict(t0=round(t0, 3), t1=round(min(nxt, g[-1]["t1"] + 0.45, ENDHOLD), 3),
                        w=[dict(w=x["w"], t0=round(x["t0"], 3), t1=round(x["t1"], 3), key=x["src"].lower() in KEYW.get(x["line"], set())) for x in g]))
    return out
CAPG = caption_groups()
CLOCK = [[0, "--:--"], [HOOKEND, "07:02"], [L0("l11") - 0.05, "07:19"], [L0("l16") - 0.05, "09:40"], [L0("l24") - 0.05, "13:05"], [L0("l26") - 0.05, "20:47"],
         [wt("l28", "einundzwanzig"), "21:12"], [L0("l34") - 0.05, "21:31"]]
HOOKW = [[0.12, "DU BIST DER", 1370, "#FFFFFF", 86], [0.6, "LETZTE MENSCH", 1475, "#FFD23F", 100], [1.1, "AUF DER ERDE.", 1580, "#FFFFFF", 86]]
CARDS = [[wt("l19", "Kraftwerke"), L1("l20") + 0.1, "KRAFTWERKE SCHALTEN AB"], [wt("l21", "Pumpen"), L1("l21") + 0.1, "KEIN WASSER MEHR"], [L0("l22"), L1("l22") + 0.1, "AKKU = DEIN EINZIGES LICHT"]]
SHAKES = [[0.0, 0.45, 16], [wt("l14", "Hallo"), 0.3, 8], [WAVE, 0.4, 7], [ENDCARD, 0.5, 12], [ENDHOLD, 0.6, 14]]
FLASHES = [[0.0, 0.85, "rgba(255,255,255,A)"], [HOOKEND, 0.35, "rgba(255,255,255,A)"], [WAVE, 0.4, "rgba(255,236,190,A)"], [ENDCARD, 0.6, "rgba(255,255,255,A)"], [ENDHOLD, 0.5, "rgba(255,236,190,A)"]]
BLACKS = [[L0("l30") - 0.05, wt("l30", "Bis") - 0.08]]

# ---------------------------------------------------------------- audio
SR = MB.SR
BED_GAIN = float(os.environ.get("BED_GAIN", "3.2"))
def T(n): return np.arange(n) / SR
def lp(x, fc, o=2): return sosfilt(butter(o, fc, "low", fs=SR, output="sos"), x)
def hp(x, fc, o=2): return sosfilt(butter(o, fc, "high", fs=SR, output="sos"), x)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], "band", fs=SR, output="sos"), x)
RNG = np.random.default_rng(22)
def add(buf, x, t0, g=1.0):
    i0 = int(max(0, t0) * SR); L = min(len(x), len(buf) - i0)
    if L > 0: buf[i0:i0 + L] += x[:L] * g
def env_ad(n, a=0.005, r=0.01):
    e = np.ones(n); na, nr = max(1, int(a * SR)), max(1, int(r * SR)); e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr); return e
def tone(f, d, g=1.0, a=0.005, r=0.02):
    t = T(int(d * SR)); return np.sin(2 * np.pi * f * t) * env_ad(len(t), a, r) * g
def beep_sq(f, d, g=1.0):   # digital alarm beep (odd harmonics)
    t = T(int(d * SR)); s = sum(np.sin(2 * np.pi * f * k * t) / k for k in (1, 3, 5)); return s * env_ad(len(t), 0.002, 0.005) * g
def piano(f, d=3.0, g=1.0):
    t = T(int(d * SR)); s = sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * (1.6 + k * 0.9)) for k, a in ((1, 1), (2, 0.42), (3, 0.18), (4, 0.08), (5, 0.04)))
    return s * (1 - np.exp(-t * 300)) * 0.5 * g
def thump(g=1.0, f0=55):
    t = T(int(0.5 * SR)); return np.sin(2 * np.pi * (f0 + 50 * np.exp(-t * 30)) * t) * np.exp(-t * 9) * g
def boom(g=1.0):
    t = T(int(3.0 * SR)); s = np.sin(2 * np.pi * (34 + 70 * np.exp(-t * 6)) * t) * np.exp(-t * 1.4) + lp(RNG.standard_normal(len(t)), 300) * np.exp(-t * 5) * 0.8
    return s * g
def riser(d=2.0, g=1.0):
    t = T(int(d * SR)); u = t / d; f = 70 + 520 * u ** 2.2; ph = 2 * np.pi * np.cumsum(f) / SR
    s = (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(1.5 * ph)) * u ** 1.6 * 0.5 + hp(RNG.standard_normal(len(t)), 2000) * u ** 3 * 0.25
    return s * g
def ratchet(d=1.6, g=1.0):
    n = int(d * SR); s = np.zeros(n); k = 0.0
    while k < d - 0.02: add(s, bp(RNG.standard_normal(int(0.012 * SR)), 1500, 6000) * np.exp(-np.arange(int(0.012 * SR)) / SR * 400), k, 1.0); k += 1 / 26
    return s * g
NOTE = {"D3": 146.83, "E3": 164.81, "F3": 174.61, "G3": 196.0, "A3": 220.0, "B3": 246.94, "C4": 261.63, "D4": 293.66, "E4": 329.63, "F4": 349.23, "G4": 392.0, "A4": 440.0, "B4": 493.88, "C5": 523.25,
        "A2": 110.0, "F2": 87.31, "C3": 130.81, "G2": 98.0, "E5": 659.25}
ARP = [("A2", ["E3", "A3", "C4", "E4", "C4"]), ("F2", ["C3", "F3", "A3", "C4", "A3"]), ("C3", ["G3", "C4", "E4", "G4", "E4"]), ("G2", ["D3", "G3", "B3", "D4", "B3"])]
def arps(buf, t0, t1, bt, g):   # sparse, sad piano: Am – F – C – G
    bar, t = 0, t0
    while t < t1 - 0.5:
        root, ns = ARP[bar % 4]; add(buf, piano(NOTE[root], 4.0), t, g * 0.9)
        for j, b in enumerate((1, 2, 3, 4, 6)):
            if t + b * bt < t1: add(buf, piano(NOTE[ns[j]], 3.0), t + b * bt, g * (0.55 if j else 0.65))
        t += 8 * bt; bar += 1
# "Guten Abend, gut' Nacht" (Brahms, 1868 – public domain), hummed
LULL = [("E4", .5), ("E4", .5), ("G4", 2), ("E4", .5), ("E4", .5), ("G4", 2), ("E4", .5), ("G4", .5), ("C5", 1), ("B4", 1.5), ("A4", .5), ("A4", 1), ("G4", 2),
        ("D4", .5), ("E4", .5), ("F4", 1.5), ("D4", .5), ("D4", .5), ("E4", .5), ("F4", 2), ("D4", .5), ("F4", .5), ("B4", 1), ("A4", 1), ("G4", 1), ("B4", 1), ("C5", 2.5)]
def hum(beat=0.56):
    tot = sum(d for _, d in LULL) * beat + 1.0; n = int(tot * SR); out = np.zeros(n); t = 0.0
    for nm, d in LULL:
        dd = d * beat; m = int((dd + 0.08) * SR); tt = np.arange(m) / SR; f = NOTE[nm] * (1 + 0.006 * np.sin(2 * np.pi * 5.2 * tt))
        ph = 2 * np.pi * np.cumsum(f) / SR; s = sum(np.sin(k * ph) / k ** 1.4 for k in range(1, 9))
        e = np.minimum(1, tt / 0.06) * np.minimum(1, np.maximum(0, (dd + 0.08 - tt) / 0.12)); add(out, s * e, t, 1.0); t += dd
    out = bp(out, 180, 1100) + 0.4 * bp(out, 230, 330, 2)
    return out / (np.max(np.abs(out)) or 1)
def idle(n, f0):   # an engine idling with nobody inside
    t = T(n); fire = 0.6 + 0.4 * np.maximum(0, np.sin(2 * np.pi * f0 * t)) ** 3
    s = sum(np.sin(2 * np.pi * f0 * k * t * (1 + 0.003 * np.sin(2 * np.pi * 0.7 * t))) / k for k in range(1, 7))
    return lp(s * fire, 260) + lp(RNG.standard_normal(n), 180) * 0.5 * fire
def tinny(d, bpm=118, g=1.0, seed=0):   # music leaking out of headphones / a far radio (synth loop, filtered thin)
    n = int(d * SR); s = np.zeros(n); bt = 60 / bpm; k = 0
    chords = [[440, 554.4, 659.3], [370, 440, 554.4], [493.9, 587.3, 740], [415.3, 493.9, 622.3]]
    while k * bt < d:
        tt = k * bt
        if k % 2 == 0: add(s, thump(0.8, 70), tt, 1.0)
        add(s, hp(RNG.standard_normal(int(0.04 * SR)), 6000) * np.exp(-np.arange(int(0.04 * SR)) / SR * 90), tt + bt / 2, 0.5)
        if k % 2 == 1:
            for f in chords[(k // 4 + seed) % 4]: add(s, beep_sq(f, bt * 0.6, 0.18), tt, 1.0)
        k += 1
    return bp(s, 900, 5000) * g
def sos_audio(buf, t0, t1):   # dot-dot-dot dash-dash-dash dot-dot-dot, same timing as the blinking light
    SOS = [0, 0.25, 0.5, 1.0, 1.5, 2.0, 2.75, 3.0, 3.25]; c = t0
    while c < t1:
        for i, st in enumerate(SOS):
            d = 0.38 if 3 <= i <= 5 else 0.13
            if c + st < t1: add(buf, tone(740, d, 1.0, 0.006, 0.02), c + st, 1.0)
        c += 4.2

SFX = []
HOT = {"impact-bass-1": 0.3, "impact-bass-2": 0.3, "powerdown": 0.45, "powercut": 0.6, "subdrop": 0.4}   # these samples are mastered very hot
def sfx(f, t0, vol=0.4, dur=None, fade=0.0): SFX.append((f, round(max(0, t0), 3), vol * HOT.get(f, 1.0), dur, fade))
SYN = []
def syn(fn, t0, g=1.0): SYN.append((fn, t0, g))
def plan_sfx():
    # cold open
    sfx("impact-bass-2", 0.0, 0.25); syn(lambda: boom(1.0), 0.0, 0.16); sfx("wind", 0.0, 0.3, 2.4, 0.4); sfx("tinnitus", 0.05, 0.07, 2.0, 0.5); sfx("whoosh-cinematic", HOOKEND - 0.55, 0.35, 0.7, 0.1)
    # alarm 07:02 – stops dead at the cut
    a0, a1 = HOOKEND, L0("l01") - 0.05; k = 0
    while a0 + k * 0.5 < a1 - 0.1:
        for d in (0.0, 0.13): syn(lambda: beep_sq(2350, 0.08, 1.0), a0 + k * 0.5 + d, 0.3)
        k += 1
    sfx("click", a1 - 0.08, 0.5)
    sfx("whoosh2", wt("l01", "komplett") - 0.15, 0.25); sfx("tinnitus", L0("l01") + 0.3, 0.06, 6.5, 1.0)
    sfx("vibrate", L0("l03") - 0.1, 0.3); sfx("click", wt("l04", "drei"), 0.35); sfx("impact-bass-1", L0("l05"), 0.35); sfx("whoosh2", L0("l05") - 0.12, 0.3)
    sfx("creak", L0("l06") - 0.05, 0.3); sfx("whoosh2", L0("l07") - 0.12, 0.3); sfx("cardoor", L0("l08") + 0.2, 0.18)
    sfx("whoosh2", L0("l09") - 0.12, 0.25); sfx("whoosh2", L0("l11") - 0.12, 0.25); sfx("click", L0("l11") + 0.1, 0.35)
    for t in (L1("l11") + 0.02, wt("l12", "klingelt", 1)): syn(lambda: bp(tone(425, 1.0), 300, 3400), t, 0.2)
    for j, f in enumerate((950, 1400, 1800)): syn(lambda f=f: tone(f, 0.31, 1.0), wt("l13", "Der") - 1.05 + j * 0.33, 0.12)
    sfx("error", L1("l13") + 0.05, 0.25)
    sfx("whoosh-cinematic", L0("l14") - 0.4, 0.3, 0.8, 0.2); sfx("impact-bass-1", wt("l14", "Hallo"), 0.4); sfx("wind", L0("l14"), 0.22, 6.0, 1.0)
    sfx("whoosh2", L0("l16") - 0.12, 0.25)
    k = 0; t = L0("l16") + 0.2
    while t < L0("l18") - 0.4: syn(lambda: tone(2900, 0.09), t, 0.12); t += [1.1, 0.25, 1.5, 0.9, 1.3][k % 5]; k += 1
    sfx("hum", L0("l16"), 0.08, L0("l18") - L0("l16"), 0.4)
    sfx("impact-bass-2", L0("l18"), 0.45); sfx("subdrop", L0("l18") - 0.2, 0.3)
    sfx("powerdown", we("l19", "ab.") - 0.3, 0.45); sfx("powercut", wt("l20", "Strom"), 0.3); sfx("impact-bass-1", wt("l20", "zwei"), 0.3)
    sfx("pour", L0("l21") + 0.1, 0.3); sfx("drip", wt("l21", "Wasser"), 0.45); sfx("drip", wt("l21", "Hahn"), 0.4)
    syn(lambda: np.concatenate([beep_sq(880, 0.12), np.zeros(int(0.05 * SR)), beep_sq(660, 0.18)]), L0("l22") + 0.3, 0.12)
    sfx("clocktick", L0("l23"), 0.35, 3.0, 0.4); sfx("impact-bass-1", L0("l23"), 0.45)
    sfx("tapfill", L0("l24"), 0.35, L0("l25") - L0("l24"), 0.3)
    sfx("whoosh2", L0("l25") - 0.12, 0.25); sfx("click", wt("l25", "Kurbel") - 0.1, 0.4); syn(lambda: ratchet(1.6), wt("l25", "Kurbel"), 0.3); sfx("switch", wt("l25", "Kurbel") + 1.6, 0.5)
    sfx("wind", L0("l26"), 0.22, L0("l28") - L0("l26") + 1.5, 1.2)
    sfx("flicker", wt("l28", "flackert"), 0.45, 1.4, 0.2); sfx("electric", wt("l28", "flackert"), 0.18, 1.2, 0.3)
    sfx("powerdown", WAVE - 0.2, 0.5)
    for k in range(7): sfx("breaker", WAVE + k * 0.42, 0.22 + 0.03 * k); syn(lambda: thump(1.0, 48), WAVE + k * 0.42, 0.14)
    sfx("subdrop", WAVE + 2.5, 0.5); sfx("tinnitus", WAVE + 2.7, 0.05, 3.5, 1.0)
    sfx("impact-bass-1", wt("l30", "Bis"), 0.35)
    sfx("heartslow", wt("l33", "Notruf") - 0.1, 0.35, 1.8, 0.3)
    sfx("whoosh2", L0("l34") - 0.12, 0.25); sfx("creak", wt("l34", "offen") - 0.2, 0.45); sfx("door", wt("l34", "offen") + 0.4, 0.18)
    syn(lambda: riser(2.2), ENDCARD - 2.2, 0.25); syn(lambda: boom(1.0), ENDCARD, 0.18); sfx("impact-bass-2", ENDCARD, 0.35)
    sfx("impact-bass-1", wt("l36", "A"), 0.4); sfx("impact-bass-1", wt("l37", "B"), 0.4)
    syn(lambda: riser(2.4), ENDHOLD - 2.4, 0.3); syn(lambda: boom(1.0), ENDHOLD, 0.2); sfx("impact-bass-2", ENDHOLD, 0.22); sfx("tinnitus", ENDHOLD + 0.1, 0.06, 2.5, 1.0)

def voice_eq():
    src = os.path.join(HERE, "assets", "audio", "voice.wav"); out = os.path.join(HERE, "assets", "audio", "voice_eq.wav")
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-loglevel", "error", "-i", src, "-af", "equalizer=f=140:t=q:w=1:g=1.5,equalizer=f=3200:t=q:w=1.2:g=1.8,aecho=0.8:0.4:35:0.08",
                    "-ar", "44100", "-ac", "1", out], check=True)
    v, vsr = sf.read(out, dtype="float32"); v = v.astype(np.float64); assert vsr == SR
    # the operator voice: "Der Teilnehmer ist nicht erreichbar." through a phone line
    a, b = int((wt("l13", "Der") - 0.04) * SR), int((L1("l13") + 0.12) * SR)
    seg = np.tanh(bp(v[a:b], 380, 3200, 3) * 3.0) / 2.2; v[a:b] = seg
    # "Hallo?" bounces off every wall
    h0, h1 = int(HALLO[0] * SR), int(HALLO[1] * SR); hl = v[h0:h1].copy(); hl *= env_ad(len(hl), 0.005, 0.06)
    for k, (d, g) in enumerate(((0.36, 0.42), (0.72, 0.28), (1.08, 0.18), (1.44, 0.11))):
        e = lp(hl, 2600 - 450 * k); i0 = h0 + int(d * SR); L = min(len(e), len(v) - i0); v[i0:i0 + L] += e[:L] * g
    # cold open: the same shout, alone, in the empty lead
    assert np.max(np.abs(v[int(0.2 * SR):int(2.3 * SR)])) < 1e-3, "lead not empty"
    for d, g, fc in ((0.3, 1.0, 9000), (0.72, 0.45, 2600), (1.14, 0.3, 2000), (1.56, 0.18, 1500)):
        e = lp(hl, fc); i0 = int(d * SR); L = min(len(e), int(2.25 * SR) - i0); v[i0:i0 + L] += e[:L] * g
    ir_t = T(int(1.6 * SR)); ir = RNG.standard_normal(len(ir_t)) * np.exp(-ir_t / 0.35); ir = lp(ir, 3000); ir /= np.sqrt(np.sum(ir ** 2))
    a0 = int(2.25 * SR); v[:a0] += fftconvolve(v[:a0], ir)[:a0] * 0.25
    pk = float(np.max(np.abs(v)))
    if pk > 0.98: v *= 0.98 / pk
    sf.write(out, v.astype(np.float32), SR)
    return MB.load(out)

def mix_bed():
    voice = voice_eq()
    n = int((DUR + 0.5) * SR); t = T(n); music = np.zeros(n); fx = np.zeros(n, np.float32); sy = np.zeros(n)
    def ramp(a, b, d=0.6): return np.clip((t - a) / d, 0, 1) * np.clip((b - t) / d, 0, 1)
    # dark drone (always there after the alarm, like the reference) – swells in the second half, gone for the blackout seconds
    drone = (np.sin(2 * np.pi * 55 * t) + 0.6 * np.sin(2 * np.pi * 55.4 * t) + 0.45 * np.sin(2 * np.pi * 82.4 * t + np.sin(2 * np.pi * 0.09 * t)) + 0.2 * np.sin(2 * np.pi * 110.3 * t)) * 0.06
    air = lp(RNG.standard_normal(n), 350) * 0.035
    dlev = 0.55 * ramp(L0("l03") - 1.0, WAVE + 0.1, 2.0) + 0.85 * ramp(WAVE + 2.6, DUR + 1, 1.5) + 0.25 * ramp(0, HOOKEND, 0.2)
    dlev *= 1 + 0.5 * np.clip((t - L0("l18")) / 8, 0, 1) * np.clip((L0("l24") - t) / 2, 0, 1)
    music += (drone + air) * dlev
    arps(music, L0("l06") - 0.05, L0("l18") - 0.3, 0.56, 0.05)
    arps(music, L0("l24") - 0.05, L0("l28") - 0.2, 0.42, 0.045)
    for k in range(int((L0("l24") - L0("l18")) / 0.86)):   # heartbeat pulse under the survival facts
        tt = L0("l18") + 0.2 + k * 0.86; add(music, thump(1.0), tt, 0.16); add(music, thump(0.7), tt + 0.24, 0.1)
    hi = (np.sin(2 * np.pi * 1760 * t) + np.sin(2 * np.pi * 1771 * t)) * 0.004 * ramp(wt("l30", "Bis"), ENDCARD, 1.5); music += hi
    pad = sum(np.sin(2 * np.pi * f * t) for f in (220, 261.6, 329.6, 440)) * 0.012 * ramp(L0("l34"), ENDHOLD, 1.2); music += lp(pad, 1200)
    for f, (a, b) in ((24.5, (L0("l07") - 0.05, L0("l09") - 0.05)), (27.5, (L0("l07") - 0.05, L0("l09") - 0.05)), (31.0, (L0("l08") - 0.05, L0("l09") - 0.05))):
        music += idle(n, f) * 0.05 * ramp(a, b, 0.3)
    def at(x, t0): z = np.zeros(n); add(z, x, t0, 1.0); return z
    music += at(tinny(L0("l11") - L0("l09") + 0.5, 118, 1.0, 0), L0("l09") - 0.05) * 0.06 * (0.4 + 0.6 * ramp(L0("l10") - 0.05, L0("l11"), 0.3)) * ramp(L0("l09") - 0.05, L0("l11") - 0.05, 0.2)
    music += at(tinny(L0("l18") - L0("l16") + 0.5, 96, 1.0, 2), L0("l16") - 0.05) * 0.035 * ramp(L0("l16") - 0.05, L0("l18") - 0.05, 0.3)
    sos = np.zeros(n); sos_audio(sos, SOS_T0, L0("l34") - 0.3); music += lp(sos, 2500) * 0.05
    hm = hum(); hum_at = wt("l35", "summt") - 1.2; hm = lp(hm, 1400) * np.clip(np.arange(len(hm)) / SR / 1.0, 0, 1)
    hb = np.zeros(n); add(hb, hm, hum_at, 1.0); hb *= np.clip((ENDHOLD - t) / 1.5, 0, 1); music += hb * 0.07
    # silence where the story needs it: the alarm cut and the blackout
    cut = np.ones(n); cut[int(HOOKEND * SR):int((L0("l03") - 1.0) * SR)] = 0.35; cut[int((WAVE + 2.6) * SR):int((wt("l30", "Bis") - 0.05) * SR)] = 0.15
    music *= lp(cut, 6)
    ir_t = T(int(2.5 * SR)); ir = RNG.standard_normal(len(ir_t)) * np.exp(-ir_t / 0.7); ir = lp(ir, 3200); ir /= np.sqrt(np.sum(ir ** 2))
    music = music * 0.8 + fftconvolve(music, ir)[:n] * 0.28
    cache = {}
    for f, st, vol, dur, fade in SFX:
        if f not in cache: cache[f] = MB.load(os.path.join(HERE, "assets", "sfx", f + ".mp3"))
        MB.place(fx, cache[f], st, vol, dur, fade)
    for fn, t0, g in SYN: add(sy, fn(), t0, g)
    act = MB.voice_activity(voice, n, release=0.9)
    bed = BED_GAIN * (MB.duck(music.astype(np.float32), act, 0.4) + 0.9 * MB.duck((fx + sy).astype(np.float32), act, 0.3))
    bed = MB.protect_dialogue(bed, voice, gap_db=12.0)
    peak = float(np.max(np.abs(bed))) or 1; print("  raw bed peak", round(peak, 3))
    bed = np.where(np.abs(bed) > 0.7, np.sign(bed) * (0.7 + 0.28 * np.tanh((np.abs(bed) - 0.7) / 0.28)), bed)   # soft limiter on the booms only
    sf.write(os.path.join(HERE, "assets", "audio", "bed.wav"), np.stack([bed, bed], 1), SR)
    ondisk, _ = sf.read(os.path.join(HERE, "assets", "audio", "bed.wav"), dtype="float32")
    print("  speech gap (bed.wav vs voice):", MB.speech_gap_report(voice, ondisk.mean(1)))

def world_file():
    js = "\n".join(open(os.path.join(HERE, p)).read() for p in ("work/_prims.js", "work/_film.js", "work/_render.js"))
    D = dict(SCENES=SCENES, CAPG=CAPG, CLOCK=CLOCK, HOOKW=HOOKW, CARDS=CARDS, SHAKES=SHAKES, FLASHES=FLASHES, BLACKS=BLACKS)
    consts = "".join(f"const {k} = {json.dumps(v, ensure_ascii=False)};\n" for k, v in D.items())
    consts += f"const HOOKEND = {HOOKEND};\nconst ENDCARD = {ENDCARD};\nconst ENDHOLD = {ENDHOLD};\nconst DUR = {DUR};\nconst COVER = {'true' if COVER else 'false'};\nconst COVER_T = {COVER_T};\n"
    return f"""<template>
  <style>
  @font-face{{font-family:"JetBrains Mono";font-weight:700;src:url("assets/fonts/JetBrainsMono-Bold.ttf") format("truetype")}}
  #root{{position:absolute;inset:0;overflow:hidden;background:#000}}
  #w-canvas{{position:absolute;left:0;top:0;width:1080px;height:1920px}}
  .fp{{position:absolute;left:0;top:0;opacity:0;font-size:20px}}
  </style>
  <div id="root" data-composition-id="world" data-width="1080" data-height="1920">
    <canvas id="w-canvas" width="1080" height="1920"></canvas>
    <div class="fp" style="font-family:Montserrat;font-weight:900">ÄÖÜß HALLO</div><div class="fp" style="font-family:Montserrat;font-weight:800">Allein auf der Welt</div><div class="fp" style="font-family:Montserrat;font-weight:700">Mama 03:12</div>
    <div class="fp" style="font-family:Montserrat;font-weight:600">Nachricht</div><div class="fp" style="font-family:'JetBrains Mono';font-weight:700">07:02</div>
  </div>
  <script>
{consts}
{js}
  </script>
</template>
"""

def index_file():
    return f"""<!doctype html>
<html lang="de">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <title>Folge 22 – Allein auf der Welt · Tag 1</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #000; }}
      #root {{ position: relative; width: 1080px; height: 1920px; overflow: hidden; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{F(DUR)}" data-width="1080" data-height="1920">
      <div id="world" data-composition-id="world" data-composition-src="compositions/world.html" data-start="0" data-duration="{F(DUR)}" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920" style="z-index:1"></div>
      <audio id="a-voice" class="clip" src="assets/audio/voice_eq.wav" data-start="0" data-duration="{F(DUR)}" data-track-index="3" data-volume="1"></audio>
      <audio id="a-bed" class="clip" src="assets/audio/bed.wav" data-start="0" data-duration="{F(DUR)}" data-track-index="4" data-volume="1"></audio>
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
"""

if __name__ == "__main__":
    plan_sfx()
    have = {f.rsplit(".", 1)[0] for f in os.listdir(os.path.join(HERE, "assets", "sfx"))}
    missing = sorted({f for f, *_ in SFX if f not in have})
    if missing: raise SystemExit(f"missing sfx: {missing}")
    if "--no-audio" not in sys.argv and not COVER: mix_bed()
    os.makedirs(os.path.join(HERE, "compositions"), exist_ok=True)
    open(os.path.join(HERE, "compositions", "world.html"), "w").write(world_file())
    open(os.path.join(HERE, "index.html"), "w").write(index_file())
    print("built", DUR, "s,", len(SCENES), "scenes,", len(CAPG), "caption groups,", len(SFX), "sfx")
    for S in SCENES: print(f"  {S['s']:7.2f}–{S['e']:7.2f}  {S['id']}")
