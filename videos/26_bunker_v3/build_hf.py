"""Folge 23 – 100 Tage im Bunker (same film format as Folge 22 "Allein auf der Welt": letterboxed cartoon band, title above, captions below, Alexander voice)
New for dopamine: flash-forward hook on Tag 97 (knocks from outside), VHS rewind to Tag 1, rolling day counter + "TAG N" stamps, resource bars,
real facts (Siffre 1962, hand-crank ventilation), Kevin the cockroach, A/B ending for the comment vote.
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
ENDHOLD = round(L1("l33") + 0.25, 3)
DUR = round(L1("l33") + 3.2, 2)
COVER_T = 0.9
KNOCK_ON = [0.093, 0.209, 0.534]   # onsets inside fs_knock.mp3 (Freesound 679321)
KS0, KS1 = round(L1("l00") + 0.05, 3), round(L1("l25") + 0.08, 3)
REW = [round(L1("l02") + 0.08, 3), round(L0("l03") - 0.08, 3)]
KN0 = [0.0] + [round(KS0 + o, 3) for o in KNOCK_ON]
KN1 = [round(KS1 + o, 3) for o in KNOCK_ON]
QUAKE = round(wt("l04", "bebt") - 0.05, 3)
SHUT = round(L1("l04") + 0.15, 3)
HIT = round(wt("l16", "Schlag") - 0.05, 3)
CUT = round(wt("l16", "Strom") + 0.05, 3)
CLICK = wt("l29", "klickt")
OPEN = round(L0("l30") + 0.1, 3)

SC = []
def scene(s, id, **kw): SC.append(dict(s=round(s, 3), id=id, **kw))
scene(0.0, "room", p="hook", knocks=KN0, z0=1.35, z1=1.15, fx=1400, fy=640)
scene(wt("l00", "klopft") - 0.1, "knock", knocks=KN0, lockTxt="003 TAGE", z0=1.0, z1=1.16, fy=560)
scene(wt("l02", "draußen") - 0.1, "ash", z0=1.05, z1=1.25, fx=1100, fy=560)
scene(L0("l03") - 0.05, "siren", ra=L0("l03"), rb=L1("l04"), boom=QUAKE, z0=1.0, z1=1.05, fx0=620, fx1=1150, fy=600)
scene(wt("l04", "Bunker") - 0.1, "siren", ra=L0("l03"), rb=L1("l04"), boom=QUAKE, z0=1.3, z1=1.45, fx=1350, fy=680)
scene(L1("l04") - 0.2, "shut", shut=SHUT, lock=wt("l05", "hundert"), z0=1.0, z1=1.1, fy=540)
scene(wt("l05", "Sie") - 0.05, "shut", shut=SHUT, lock=wt("l05", "hundert"), z0=1.7, z1=1.9, fy=160)
scene(L0("l06") - 0.05, "face", mood="scared", light="on", z0=1.0, z1=1.12, fy=760)
scene(L0("l07") - 0.05, "stock", w=wt("l07", "Wasser"), f=wt("l07", "Essen"), q=L0("l08"), z0=1.0, z1=1.04, fy=470)
scene(L0("l09") - 0.05, "room", p="day3", z0=1.05, z1=1.15, fx=560, fy=600)
scene(wt("l09", "Radio") - 0.1, "radio", ann=L0("l10"), annEnd=L1("l10"), z0=1.0, z1=1.12, fy=560)
scene(wt("l10", "Egal") - 0.05, "face", mood="scared", light="on", z0=1.15, z1=1.3, fy=760, dart=1)
scene(L0("l11") - 0.05, "radio", ann=L0("l10"), annEnd=L1("l10"), z0=1.2, z1=1.3, fy=520)
scene(L0("l12") - 0.05, "clock", z0=1.0, z1=1.1, fy=520)
scene(L0("l13") - 0.05, "cave", cal=wt("l14", "sicher"), z0=1.0, z1=1.08, fx=1020, fy=560)
scene(wt("l14", "sicher") - 0.1, "cave", cal=wt("l14", "sicher"), z0=1.3, z1=1.4, fx=1010, fy=330)
scene(L0("l15") - 0.05, "tally", z0=1.0, z1=1.08, fy=500)
scene(L0("l16") - 0.05, "room", p="power", cut=CUT, z0=1.05, z1=1.15, fx=1080, fy=600)
scene(L0("l17") - 0.05, "co2", tally=30, z0=1.0, z1=1.08, fx=1300, fy=640)
scene(L0("l18") - 0.05, "room", p="crank", z0=1.9, z1=2.1, fx=1440, fy=620)
scene(L0("l19") - 0.05, "room", p="crank", z0=1.15, z1=1.25, fx=1300, fy=620)
scene(wt("l19", "Stundenlang") - 0.1, "face", mood="sad", light="red", sweat=1, z0=1.0, z1=1.1, fy=760)
scene(L0("l20") - 0.05, "kevin", light="red", z0=1.0, z1=1.12, fx=1100, fy=640)
scene(L0("l21") - 0.05, "kevin", here=1, name=wt("l21", "Kevin"), light="red", z0=1.25, z1=1.4, fx=1000, fy=560)
scene(L0("l22") - 0.05, "buddies", mood="happy", z0=1.0, z1=1.08, fy=880)
scene(wt("l22", "Glaubst") - 0.1, "face", mood="wide", dart=1, light="red", z0=1.1, z1=1.3, fy=760)
scene(L0("l23") - 0.05, "room", p="eat", z0=1.2, z1=1.35, fx=1200, fy=640)
scene(wt("l23", "Nur") - 0.1, "food", kev=L0("l24") - 0.3, z0=1.0, z1=1.1, fx=900, fy=620)
scene(L0("l25") - 0.05, "knock", knocks=KN1, lockTxt="003 TAGE", z0=1.0, z1=1.16, fy=560)
scene(L0("l26") - 0.05, "face", mood="scared", light="red", z0=1.05, z1=1.22, fy=760)
scene(L0("l27") - 0.05, "knock", voice=[L0("l27"), L1("l27")], lockTxt="003 TAGE", z0=1.25, z1=1.5, fy=540)
scene(L0("l28") - 0.05, "kevin", here=1, flee=L0("l28") + 0.6, light="red", z0=1.2, z1=1.3, fx=880, fy=600)
scene(wt("l28", "Und") - 0.05, "face", mood="scared", light="red", z0=1.1, z1=1.25, fy=760)
scene(L0("l29") - 0.05, "unlock", click=CLICK, open=OPEN, z0=1.0, z1=1.1, fy=540)
scene(wt("l30", "still", 0) - 0.15, "ash", z0=1.15, z1=1.35, fx=900, fy=560)
ENDCARD = round(L0("l31") - 0.05, 3)
scene(ENDCARD, "choice", z0=1.12, z1=1.0, fy=620)
scene(L0("l31") + 0.5, "choice", z0=1.45, z1=1.55, fx=735, fy=520)
scene(L0("l32") - 0.05, "choice", z0=1.45, z1=1.55, fx=1185, fy=520)
scene(L0("l33") - 0.05, "choice", z0=1.1, z1=1.0, fy=620)
for i, S in enumerate(SC): S["e"] = SC[i + 1]["s"] if i + 1 < len(SC) else DUR
SCENES = SC

D = lambda lid: round(L0(lid) + 0.1, 3)
DAYS = [[0, 97], [REW[0], 97], [REW[1], 1],
        [L0("l09") - 0.6, 1], [D("l09"), 3],
        [L0("l12") - 0.8, 3], [D("l12"), 14],
        [L0("l15"), 14], [L1("l15") + 0.1, 30], [L0("l16"), 30], [D("l16"), 31],
        [L0("l19") + 0.2, 31], [L1("l19") + 0.2, 51], [L0("l20") - 0.1, 51], [D("l20"), 52],
        [wt("l22", "Glaubst"), 52], [L1("l22") + 0.2, 76], [L0("l23") - 0.1, 76], [D("l23"), 77],
        [L0("l24"), 77], [L1("l24") + 0.3, 96], [L0("l25") - 0.1, 96], [D("l25"), 97],
        [L0("l28") + 0.2, 97], [L1("l28") + 0.3, 99.4], [L0("l29") - 0.1, 99.4], [D("l29"), 100]]
STAMPS = [[0.04, "TAG 97"], [L0("l03") - 0.05, "TAG 1"], [L0("l09") - 0.05, "TAG 3"], [L0("l12") - 0.05, "TAG 14"], [L0("l16") - 0.05, "TAG 31"],
          [L0("l20") - 0.05, "TAG 52"], [L0("l23") - 0.05, "TAG 77"], [L0("l25") - 0.05, "TAG 97"], [L0("l29") - 0.05, "TAG 100"]]
def food_of(d): return float(np.interp(d, [1, 52, 77, 97, 100], [1.0, 0.38, 0.08, 0.02, 0.0]))
def water_of(d): return 1 - (d - 1) / 100
RES = {"water": [[0, water_of(97)], [REW[0], water_of(97)]] + [[t, water_of(d)] for t, d in DAYS if t >= REW[1]],
       "food": [[0, food_of(97)], [REW[0], food_of(97)]] + [[t, food_of(d)] for t, d in DAYS if t >= REW[1]],
       "air": [[0, 0.55], [REW[0], 0.55], [REW[1], 1.0], [CUT, 1.0], [L1("l17"), 0.28], [L0("l19"), 0.28], [L1("l19") + 0.3, 0.74], [L0("l25"), 0.7], [OPEN, 0.6], [OPEN + 1.5, 1.0]],
       "mind": [[0, 0.18], [REW[0], 0.18], [REW[1], 1.0], [QUAKE, 1.0], [QUAKE + 1.0, 0.85], [L0("l12"), 0.85], [L1("l15"), 0.65], [CUT, 0.6], [L1("l19"), 0.36], [wt("l21", "Kevin"), 0.36],
                [wt("l21", "Kevin") + 0.6, 0.72], [L0("l23"), 0.6], [L0("l25"), 0.55], [L1("l27"), 0.15], [OPEN, 0.3]]}
QUAKES = [[0.0, 0.9, 0.5]] + [[k, 0.55, 0.35] for k in KN0[1:] + KN1] + [[QUAKE, 1.0, 2.4], [SHUT, 0.8, 0.6], [HIT, 1.0, 1.6], [CUT, 0.35, 0.4], [CLICK, 0.3, 0.35],
          [OPEN, 0.25, 1.0], [ENDCARD, 0.5, 0.5], [ENDHOLD, 0.6, 0.7]] + [[a, 0.28, 0.3] for a, s in STAMPS[1:]]
QUAKES.sort()
PUNCH = [wt("l01", "außen"), wt("l02", "niemand"), wt("l03", "zehn"), wt("l05", "knallt"), wt("l05", "hundert"), L0("l08"), wt("l10", "unten"), wt("l14", "Monat"), wt("l17", "Lautlos"),
         wt("l21", "Kevin"), wt("l22", "Glaubst"), wt("l23", "halbe"), wt("l27", "wissen"), wt("l28", "Angst"), wt("l30", "still", 1)]

KEYW = {}
for lid, sl in SCRIPT.items():
    for k in sl.get("keys", []): KEYW.setdefault(lid, set()).add(k.lower())
def caption_groups():
    ws = [w for w in WORDS if w["w"]]; groups, cur = [], []
    for w in ws:
        if cur and (len(cur) >= 3 or cur[-1]["line"] != w["line"] or cur[-1]["w"][-1] in ".?!:,"
                    or sum(len(x["w"]) + 1 for x in cur) + len(w["w"]) > 15 or w["t0"] - cur[-1]["t1"] > 0.25):
            groups.append(cur); cur = []
        cur.append(w)
    if cur: groups.append(cur)
    out = []
    for i, g in enumerate(groups):
        t0 = max(0.05, g[0]["t0"] - 0.04); nxt = groups[i + 1][0]["t0"] - 0.04 if i + 1 < len(groups) else g[-1]["t1"] + 0.6
        out.append(dict(t0=round(t0, 3), t1=round(min(nxt, g[-1]["t1"] + 0.45, ENDHOLD), 3),
                        w=[dict(w=x["w"], t0=round(x["t0"], 3), t1=round(x["t1"], 3), key=x["src"].lower() in KEYW.get(x["line"], set())) for x in g]))
    return out
CAPG = caption_groups()
CARDS = [[wt("l13", "Forscher"), L1("l14") + 0.1, "ECHTER FALL: MICHEL SIFFRE, 1962"], [L0("l18"), L1("l18") + 0.3, "FAKT: SCHUTZRÄUME HABEN EINE HANDKURBEL"]]
FLASHES = [[0.0, 0.9, "rgba(255,255,255,A)"], [REW[1], 0.5, "rgba(255,255,255,A)"], [QUAKE, 0.85, "rgba(255,190,120,A)"], [SHUT, 0.5, "rgba(255,255,255,A)"], [HIT, 0.7, "rgba(255,255,255,A)"],
           [CUT, 0.4, "rgba(255,255,255,A)"], [OPEN, 0.7, "rgba(255,255,255,A)"], [ENDCARD, 0.6, "rgba(255,255,255,A)"], [ENDHOLD, 0.5, "rgba(255,236,190,A)"]] + [[k, 0.35, "rgba(255,60,40,A)"] for k in KN0[1:] + KN1]

# ---------------------------------------------------------------- audio
SR = MB.SR
BED_GAIN = float(os.environ.get("BED_GAIN", "3.2"))
def T(n): return np.arange(n) / SR
def lp(x, fc, o=2): return sosfilt(butter(o, fc, "low", fs=SR, output="sos"), x)
def hp(x, fc, o=2): return sosfilt(butter(o, fc, "high", fs=SR, output="sos"), x)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], "band", fs=SR, output="sos"), x)
RNG = np.random.default_rng(23)
def add(buf, x, t0, g=1.0):
    i0 = int(max(0, t0) * SR); L = min(len(x), len(buf) - i0)
    if L > 0: buf[i0:i0 + L] += x[:L] * g
def env_ad(n, a=0.005, r=0.01):
    e = np.ones(n); na, nr = max(1, int(a * SR)), max(1, int(r * SR)); e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr); return e
def tone(f, d, g=1.0, a=0.005, r=0.02):
    t = T(int(d * SR)); return np.sin(2 * np.pi * f * t) * env_ad(len(t), a, r) * g
def beep_sq(f, d, g=1.0):
    t = T(int(d * SR)); s = sum(np.sin(2 * np.pi * f * k * t) / k for k in (1, 3, 5)); return s * env_ad(len(t), 0.002, 0.005) * g
def piano(f, d=3.0, g=1.0):
    t = T(int(d * SR)); s = sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * (1.6 + k * 0.9)) for k, a in ((1, 1), (2, 0.42), (3, 0.18), (4, 0.08), (5, 0.04)))
    return s * (1 - np.exp(-t * 300)) * 0.5 * g
def pluck(f, g=1.0):
    t = T(int(0.5 * SR)); return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 11) * (1 - np.exp(-t * 900)) * g
def thump(g=1.0, f0=55):
    t = T(int(0.5 * SR)); return np.sin(2 * np.pi * (f0 + 50 * np.exp(-t * 30)) * t) * np.exp(-t * 9) * g
def boom(g=1.0):
    t = T(int(3.0 * SR)); return (np.sin(2 * np.pi * (34 + 70 * np.exp(-t * 6)) * t) * np.exp(-t * 1.4) + lp(RNG.standard_normal(len(t)), 300) * np.exp(-t * 5) * 0.8) * g
def riser(d=2.0, g=1.0):
    t = T(int(d * SR)); u = t / d; f = 70 + 520 * u ** 2.2; ph = 2 * np.pi * np.cumsum(f) / SR
    return ((np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(1.5 * ph)) * u ** 1.6 * 0.5 + hp(RNG.standard_normal(len(t)), 2000) * u ** 3 * 0.25) * g
def metal_knock(g=1.0):   # a fist on a steel blast door: dull thud + ringing plate
    t = T(int(1.4 * SR)); s = np.sin(2 * np.pi * (62 + 40 * np.exp(-t * 25)) * t) * np.exp(-t * 10) * 1.2
    for f, d in ((187, 0.5), (311, 0.35), (523, 0.22), (742, 0.15)): s += np.sin(2 * np.pi * f * t) * np.exp(-t / d) * 0.18
    s += bp(RNG.standard_normal(len(t)), 300, 2500) * np.exp(-t * 60) * 0.6; return s * g
def clang(g=1.0):   # the blast door slams shut
    t = T(int(3.0 * SR)); s = np.sin(2 * np.pi * (45 + 60 * np.exp(-t * 12)) * t) * np.exp(-t * 3) * 1.3
    for f, d in ((96, 1.6), (151, 1.2), (233, 0.9), (377, 0.6), (612, 0.4), (989, 0.25)): s += np.sin(2 * np.pi * f * t + f) * np.exp(-t / d) * 0.16
    s += bp(RNG.standard_normal(len(t)), 200, 4000) * np.exp(-t * 25) * 0.9; return s * g
def siren(d, g=1.0):   # air-raid siren, rising and falling
    t = T(int(d * SR)); f = 330 + 210 * (0.5 - 0.5 * np.cos(2 * np.pi * t / 4.2)); ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph); return bp(s, 250, 3000) * np.minimum(1, t / 0.6) * g
def tick(g=1.0, f=1600): t = T(int(0.025 * SR)); return np.sin(2 * np.pi * f * t) * np.exp(-t * 220) * g
def chalk(g=1.0): t = T(int(0.11 * SR)); return bp(RNG.standard_normal(len(t)), 2200, 7000) * np.sin(np.pi * t / t[-1]) ** 0.5 * (1 + 0.5 * np.sin(2 * np.pi * 90 * t)) * g
def skitter(d, g=1.0):
    n = int(d * SR); s = np.zeros(n); k = 0.0
    while k < d - 0.01: add(s, bp(RNG.standard_normal(int(0.006 * SR)), 3000, 9000), k, 0.5 + 0.5 * RNG.random()); k += 0.018 + 0.02 * RNG.random()
    return s * g
def squeak(g=1.0):   # spoon scraping a tin can
    t = T(int(0.45 * SR)); f = 2600 + 700 * np.sin(2 * np.pi * 2.2 * t); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * (0.5 + 0.5 * np.sin(2 * np.pi * 37 * t)) * np.sin(np.pi * t / t[-1]) * g
def hiss(d=1.6, g=1.0): t = T(int(d * SR)); return hp(RNG.standard_normal(len(t)), 3000) * np.exp(-t * 2.2) * np.minimum(1, t / 0.03) * g
def ratchet(d=1.6, g=1.0):
    n = int(d * SR); s = np.zeros(n); k = 0.0
    while k < d - 0.02: add(s, bp(RNG.standard_normal(int(0.012 * SR)), 1500, 6000) * np.exp(-np.arange(int(0.012 * SR)) / SR * 400), k, 1.0); k += 1 / 14
    return s * g
def static(d, g=1.0):
    t = T(int(d * SR)); s = bp(RNG.standard_normal(len(t)), 800, 6000) * 0.5
    cr = (RNG.random(len(t)) > 0.9993) * RNG.standard_normal(len(t)) * 6; return (s + bp(cr, 500, 5000)) * g
NOTE = {"D2": 73.42, "F2": 87.31, "A2": 110.0, "C3": 130.81, "D3": 146.83, "E3": 164.81, "F3": 174.61, "G3": 196.0, "A3": 220.0, "B3": 246.94, "C4": 261.63, "D4": 293.66, "E4": 329.63,
        "G4": 392.0, "A4": 440.0, "C5": 523.25, "E5": 659.25, "G5": 783.99, "D5": 587.33, "F2s": 92.5, "G2": 98.0, "C2": 65.41, "A1": 55.0, "Bb1": 58.27}
ARP = [("A2", ["E3", "A3", "C4", "E4", "C4"]), ("F2", ["C3", "F3", "A3", "C4", "A3"]), ("C3", ["G3", "C4", "E4", "G4", "E4"]), ("G2", ["D3", "G3", "B3", "D4", "B3"])]
def arps(buf, t0, t1, bt, g):
    bar, t = 0, t0
    while t < t1 - 0.5:
        root, ns = ARP[bar % 4]; add(buf, piano(NOTE[root], 4.0), t, g * 0.9)
        for j, b in enumerate((1, 2, 3, 4, 6)):
            if t + b * bt < t1: add(buf, piano(NOTE[ns[j]], 3.0), t + b * bt, g * (0.55 if j else 0.65))
        t += 8 * bt; bar += 1
def pulse(buf, t0, t1, bt=0.3, g=1.0):   # tension: low 8th-note pulse D–D–F–D | C–C–D–Bb, filter opens over time
    seq = ["D2", "D2", "F2", "D2", "C2", "C2", "D2", "Bb1"]; k = 0; t = t0
    while t < t1:
        f = NOTE[seq[(k // 2) % 8]]; tt = T(int(bt * SR)); ph = 2 * np.pi * f * tt; s = (np.sin(ph) + 0.6 * np.sin(2 * ph) + 0.35 * np.sin(3 * ph) + 0.2 * np.sin(4 * ph)) * np.exp(-tt * 7)
        add(buf, s, t, g * (1.0 if k % 2 == 0 else 0.7))
        if k % 4 == 2: add(buf, hp(RNG.standard_normal(int(0.03 * SR)), 7000) * np.exp(-np.arange(int(0.03 * SR)) / SR * 120), t, g * 0.25)
        t += bt; k += 1
def roll_times():   # one tick per day the counter passes
    out = []
    for (a, da), (b, db) in zip(DAYS, DAYS[1:]):
        if abs(db - da) < 1.5 or b - a < 0.05: continue
        lo, hi = sorted((da, db)); ks = range(int(np.ceil(lo)), int(np.floor(hi)) + 1)
        for k in ks: out.append(round(a + (b - a) * (k - da) / (db - da), 3))
    return out

SFX = []
HOT = {"impact-bass-1": 0.3, "impact-bass-2": 0.3, "powerdown": 0.45, "powercut": 0.6, "subdrop": 0.4}
def sfx(f, t0, vol=0.4, dur=None, fade=0.0): SFX.append((f, round(max(0, t0), 3), vol * HOT.get(f, 1.0), dur, fade))
SYN = []
def syn(fn, t0, g=1.0): SYN.append((fn, t0, g))
def plan_sfx():
    # hook: frame 1 is a knock + brass braam, then the real three knocks after "Bunkertür"
    sfx("fs_knock", -0.093, 0.0); sfx("fs_braam", 0.0 - 0.22, 0.34); sfx("fs_sub", 0.0, 0.24); syn(lambda: metal_knock(1.0), 0.0, 0.3)
    sfx("fs_knock", KS0, 0.45); [syn(lambda: metal_knock(1.0), k, 0.12) for k in KN0[1:]]
    sfx("fs_breath", 0.4, 0.22, 3.2, 0.5); sfx("fs_woosh", wt("l00", "klopft") - 0.3, 0.35)
    sfx("fs_rumble", wt("l02", "draußen") - 0.1, 0.15, REW[0] - wt("l02", "draußen") + 0.2, 0.3); sfx("wind", wt("l02", "draußen") - 0.1, 0.3, REW[0] - wt("l02", "draußen") + 0.3, 0.3)
    sfx("rewind", REW[0] - 0.05, 0.35, REW[1] - REW[0] + 0.1, 0.1); sfx("glitch", REW[0], 0.3); sfx("fs_hitwhoosh", REW[1] - 0.69, 0.36)
    sfx("fs_siren", REW[1] - 0.3, 0.45, 7.0, 0.4); sfx("fs_siren", REW[1] + 6.2, 0.45, QUAKE - REW[1] - 5.4, 0.6)
    sfx("fs_run", wt("l04", "rennst") - 0.1, 0.55, 3.0, 0.3)
    sfx("fs_explosion", QUAKE - 0.26, 0.56); sfx("fs_rumble", QUAKE, 0.51, 3.2, 1.2); sfx("fs_sub", QUAKE, 0.35); syn(lambda: boom(1.0), QUAKE, 0.25)
    sfx("fs_slam", SHUT - 0.34, 0.62); sfx("fs_lock", SHUT + 0.55 - 0.97, 0.49); sfx("fs_vault", wt("l05", "Zeitschloss") - 0.6, 0.33)
    for j in range(3): syn(lambda: beep_sq(2100, 0.07), wt("l05", "hundert") - 0.15 + j * 0.12, 0.18)
    sfx("fs_whoosh", L0("l06") - 0.2, 0.35); sfx("heartbeat", L0("l06"), 0.35, 2.0, 0.4)
    for i in range(0, 100, 4): syn(lambda i=i: tick(1.0, 1200 + i * 8), wt("l07", "Wasser") + i * 0.012, 0.2)
    for i in range(0, 80, 4): syn(lambda i=i: tick(1.0, 1100 + i * 8), wt("l07", "Essen") + i * 0.012, 0.2)
    sfx("error", L0("l08") + 0.1, 0.35); sfx("fs_sub", L0("l08"), 0.21)
    sfx("fs_tune", wt("l09", "Radio") - 0.1, 0.19, L0("l10") - wt("l09", "Radio") + 0.1, 0.2); sfx("fs_static", L0("l10") - 0.05, 0.11, L1("l11") - L0("l10") + 0.3, 0.3)
    sfx("fs_whoosh", wt("l10", "Egal") - 0.2, 0.3); sfx("click", L1("l11") + 0.05, 0.4)
    sfx("clockfast", L0("l12"), 0.3, L1("l12") - L0("l12"), 0.3)
    for k in (0.4, 1.9, 3.3, 5.1, 6.6): sfx("drip", L0("l13") + k, 0.3)
    for tt in roll_times(): syn(lambda: tick(1.0, 1700), tt, 0.18)
    for j, tt in enumerate([x for x in roll_times() if L0("l15") <= x <= L1("l15") + 0.2]): sfx("fs_chalk", tt - 0.02, 0.3 + 0.1 * (j % 2), 0.35, 0.05)
    sfx("fs_explosion", HIT - 0.26, 0.5); sfx("fs_rumble", HIT, 0.42, 2.2, 0.9); sfx("fs_sub", HIT, 0.32)
    sfx("fs_spark", CUT - 0.1, 0.45); sfx("powerdown", CUT - 0.1, 0.5); sfx("breaker", CUT, 0.5)
    sfx("fs_breath", L0("l17"), 0.35, L1("l17") - L0("l17") + 0.2, 0.5); sfx("heartbeat", L0("l17"), 0.25, L1("l17") - L0("l17"), 0.5)
    sfx("fs_ratchet", L0("l18") + 0.1, 0.45, L1("l19") - L0("l18"), 0.3)
    syn(lambda: skitter(1.6), L0("l20") + 0.1, 0.35); sfx("pop", wt("l21", "Kevin"), 0.5)
    syn(lambda: squeak(1.0), wt("l23", "Nur"), 0.07); syn(lambda: squeak(1.0), wt("l23", "Nur") + 0.9, 0.06)
    syn(lambda: skitter(0.8), L0("l24") - 0.3, 0.3)
    sfx("fs_riser", L0("l25") - 3.72, 0.29); sfx("fs_braam2", L0("l25") - 0.5, 0.28)
    sfx("fs_knock", KS1, 0.5); [syn(lambda: metal_knock(1.0), k, 0.12) for k in KN1]
    sfx("heartslow", L0("l26"), 0.4, 2.0, 0.3); sfx("fs_breath", L0("l26"), 0.3, 2.5, 0.5)
    syn(lambda: skitter(1.2), L0("l28") + 0.6, 0.4); sfx("fs_whoosh", wt("l28", "Und") - 0.2, 0.3)
    for j in range(3): syn(lambda: beep_sq(1800, 0.08), CLICK - 2.6 + j * 0.8, 0.16)
    sfx("fs_vault", CLICK - 0.88, 0.48); sfx("fs_lock", CLICK + 0.3, 0.42); sfx("fs_hiss", OPEN - 0.05, 0.36); sfx("creak", OPEN + 0.3, 0.45)
    sfx("wind", wt("l30", "still", 0) - 0.2, 0.25, 4.0, 1.0)
    sfx("fs_riserhit", ENDCARD - 1.75, 0.36); sfx("fs_braam", ENDCARD - 0.22, 0.28)
    sfx("fs_hitwhoosh", wt("l31", "A") - 0.69, 0.26); sfx("fs_hitwhoosh", wt("l32", "B") - 0.69, 0.26)
    sfx("fs_riser", ENDHOLD - 3.72, 0.29); sfx("fs_braam2", ENDHOLD - 0.5, 0.3); sfx("fs_sub", ENDHOLD, 0.28)
    for a, s in STAMPS[1:]: sfx("fs_whoosh", a - 0.25, 0.4); sfx("impact-bass-1", a, 0.4)
    for p in PUNCH: sfx("fs_woosh", p - 0.35, 0.18)

def voice_eq():
    src = os.path.join(HERE, "assets", "audio", "voice.wav"); out = os.path.join(HERE, "assets", "audio", "voice_eq.wav")
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-loglevel", "error", "-i", src, "-af", "acompressor=threshold=-30dB:ratio=3.5:attack=4:release=140:makeup=2.2,equalizer=f=140:t=q:w=1:g=1.5,equalizer=f=3200:t=q:w=1.2:g=1.8,aecho=0.8:0.4:35:0.08,alimiter=limit=0.95:level=false",
                    "-ar", "44100", "-ac", "1", out], check=True)
    v, vsr = sf.read(out, dtype="float32"); v = v.astype(np.float64); assert vsr == SR
    a, b = int((L0("l10") - 0.05) * SR), int((L1("l10") + 0.15) * SR)   # the last broadcast: radio speaker
    v[a:b] = np.tanh(bp(v[a:b], 420, 3000, 3) * 3.2) / 2.0
    a, b = int((L0("l27") - 0.05) * SR), int((L1("l27") + 0.2) * SR)   # the voice behind the steel door
    seg = lp(v[a:b], 1150, 2) * 1.8; ir_t = T(int(0.9 * SR)); ir = RNG.standard_normal(len(ir_t)) * np.exp(-ir_t / 0.18); ir = lp(ir, 1200); ir /= np.sqrt(np.sum(ir ** 2))
    v[a:b] = seg * 0.8 + fftconvolve(seg, ir)[:b - a] * 0.35
    pk = float(np.max(np.abs(v)))
    if pk > 0.98: v *= 0.98 / pk
    sf.write(out, v.astype(np.float32), SR)
    return MB.load(out)

def mix_bed():
    voice = voice_eq()
    n = int((DUR + 0.5) * SR); t = T(n); music = np.zeros(n); fx = np.zeros(n, np.float32); sy = np.zeros(n)
    def ramp(a, b, d=0.6): return np.clip((t - a) / d, 0, 1) * np.clip((b - t) / d, 0, 1)
    # orchestral suspense (Freesound 387223 / 387221, CC0): loop 1 from Tag 1, loop 3 from the Kevin chapter
    m1 = MB.load(os.path.join(HERE, "assets", "music", "suspense1.mp3")); m3 = MB.load(os.path.join(HERE, "assets", "music", "suspense3.mp3"))
    def lay(x, src0, dst0, dur, g, fi=0.8, fo=1.2):
        seg = x[int(src0 * SR):int((src0 + dur) * SR)].astype(np.float64).copy(); L = len(seg)
        e = np.ones(L); fi_, fo_ = int(fi * SR), int(fo * SR); e[:fi_] = np.linspace(0, 1, fi_); e[-fo_:] *= np.linspace(1, 0, fo_); add(music, seg * e, dst0, g)
    seg1 = min(66.0, L0("l20") - REW[1] + 0.6); lay(m1, 0.0, REW[1], seg1, 0.55, 0.3, 1.0)
    seg3 = ENDHOLD + 2.5 - (L0("l20") - 0.4); lay(m3, 0.0, L0("l20") - 0.4, min(seg3, 68.0), 0.55, 1.0, 2.0)
    drone = (np.sin(2 * np.pi * 55 * t) + 0.6 * np.sin(2 * np.pi * 55.4 * t) + 0.45 * np.sin(2 * np.pi * 82.4 * t + np.sin(2 * np.pi * 0.09 * t))) * 0.05
    music += drone * (ramp(0, REW[0], 0.3) + 0.5)
    hum = (np.sin(2 * np.pi * 50 * t) + 0.5 * np.sin(2 * np.pi * 100 * t)) * 0.015 + lp(RNG.standard_normal(n), 900) * 0.015
    music += hum * ramp(SHUT, CUT, 0.2)
    k = 0; seq = ["C5", "E5", "G5", "E5", "D5", "G4", "C5", "E5"]; tt = L0("l20") + 0.6
    while tt < wt("l22", "Glaubst") - 0.2: add(music, pluck(NOTE[seq[k % 8]]), tt, 0.04); tt += 0.25; k += 1
    hi = (np.sin(2 * np.pi * 1760 * t) + np.sin(2 * np.pi * 1771 * t)) * 0.004 * (ramp(L0("l25"), CLICK, 0.8) + ramp(0, REW[0], 0.2)); music += hi
    # silence where it hurts: the power cut, the Tag-97 knocks + voice, the open door
    cut = np.ones(n); cut[int(CUT * SR):int((CUT + 1.6) * SR)] = 0.12; cut[int((L0("l25") - 0.1) * SR):int((L1("l27") + 0.3) * SR)] = 0.2; cut[int((OPEN - 0.05) * SR):int((ENDCARD - 0.8) * SR)] = 0.25
    cut[int((wt("l22", "Glaubst") - 0.05) * SR):int((L1("l22") + 0.1) * SR)] = 0.15
    music *= lp(cut, 6)
    cache = {}
    for f, st, vol, dur, fade in SFX:
        if f not in cache: cache[f] = MB.load(os.path.join(HERE, "assets", "sfx", f + ".mp3"))
        clip = cache[f]
        if st < 0: clip = clip[int(-st * SR):]; st = 0.0
        MB.place(fx, clip, st, vol, dur, fade)
    for fn, t0, g in SYN: add(sy, fn(), t0, g)
    act = MB.voice_activity(voice, n, release=0.9)
    bed = BED_GAIN * (MB.duck(music.astype(np.float32), act, 0.45) + 0.9 * MB.duck((fx + sy).astype(np.float32), act, 0.3))
    bed = MB.protect_dialogue(bed, voice, gap_db=12.0)
    # hit control: no effect may get louder than the speech level + 5 dB (short-term RMS), so the booms punch without burying the voice
    hop = int(0.01 * SR); nv = min(len(voice), n) // hop
    vrms = 20 * np.log10(np.sqrt(np.mean(voice[:nv * hop].reshape(nv, hop) ** 2, axis=1)) + 1e-9)
    vsp = np.convolve(10 ** (vrms / 10), np.ones(40) / 40, "same"); vmed = float(np.median(10 * np.log10(vsp[vrms > -30] + 1e-12)))
    target = 10 ** ((vmed + 11.0) / 20); nb = len(bed) // hop
    env = np.sqrt(np.convolve(np.mean(bed[:nb * hop].reshape(nb, hop) ** 2, axis=1), np.ones(5) / 5, "same")) + 1e-9
    want = np.minimum(1.0, target / env); gsm = np.ones(nb); gcur = 1.0
    for i in range(nb):
        gcur = want[i] if want[i] < gcur else gcur + (want[i] - gcur) * 0.04
        gsm[i] = gcur
    bed = (bed * np.interp(np.arange(len(bed)), np.arange(nb) * hop + hop / 2, gsm)).astype(np.float32)
    print("  speech level", round(vmed, 1), "dB, hit ceiling", round(vmed + 11, 1), "dB")
    peak = float(np.max(np.abs(bed))) or 1; print("  raw bed peak", round(peak, 3))
    bed = np.where(np.abs(bed) > 0.7, np.sign(bed) * (0.7 + 0.28 * np.tanh((np.abs(bed) - 0.7) / 0.28)), bed)   # soft limiter on the booms only
    sf.write(os.path.join(HERE, "assets", "audio", "bed.wav"), np.stack([bed, bed], 1), SR)
    ondisk, _ = sf.read(os.path.join(HERE, "assets", "audio", "bed.wav"), dtype="float32")
    print("  speech gap (bed.wav vs voice):", MB.speech_gap_report(voice, ondisk.mean(1)))

def world_file():
    js = "\n".join(open(os.path.join(HERE, p)).read() for p in ("work/_prims.js", "work/_base.js", "work/_bunker.js", "work/_render.js"))
    D_ = dict(SCENES=SCENES, CAPG=CAPG, DAYS=DAYS, RES=RES, STAMPS=STAMPS, CARDS=CARDS, QUAKES=QUAKES, PUNCH=PUNCH, FLASHES=FLASHES, REW=REW)
    consts = "".join(f"const {k} = {json.dumps(v, ensure_ascii=False)};\n" for k, v in D_.items())
    consts += f"const ENDCARD = {ENDCARD};\nconst ENDHOLD = {ENDHOLD};\nconst DUR = {DUR};\nconst COVER = {'true' if COVER else 'false'};\nconst COVER_T = {COVER_T};\n"
    return f"""<template>
  <style>
  @font-face{{font-family:"Montserrat";font-weight:100 900;src:url("assets/fonts/Montserrat.ttf") format("truetype")}}
  @font-face{{font-family:"JetBrains Mono";font-weight:700;src:url("assets/fonts/JetBrainsMono-Bold.ttf") format("truetype")}}
  #root{{position:absolute;inset:0;overflow:hidden;background:#000}}
  #w-canvas{{position:absolute;left:0;top:0;width:1080px;height:1920px}}
  .fp{{position:absolute;left:0;top:0;opacity:0;font-size:20px}}
  </style>
  <div id="root" data-composition-id="world" data-width="1080" data-height="1920">
    <canvas id="w-canvas" width="1080" height="1920"></canvas>
    <div class="fp" style="font-family:Montserrat;font-weight:900">ÄÖÜß TAG KEVIN</div><div class="fp" style="font-family:Montserrat;font-weight:800">100 Tage im Bunker</div><div class="fp" style="font-family:Montserrat;font-weight:700">Lüftung</div>
    <div class="fp" style="font-family:Montserrat;font-weight:600">Wasser</div><div class="fp" style="font-family:'JetBrains Mono';font-weight:700">TAG 097 ◀◀</div>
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
    <title>Folge 23 v3 – 100 Tage im Bunker (Stil der Referenz)</title>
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
    for S in SCENES: print(f"  {S['s']:7.2f}–{S['e']:7.2f}  {S['id']} {S.get('p', '')}")
