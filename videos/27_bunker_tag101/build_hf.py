"""Folge 27 – 100 Tage im Bunker, Teil 2 (Tag 101). Same look and engine as videos/26_bunker_v3 (night blue, flashlight beams, detailed kid, Kevin).
Story covers both doors of the Teil 1 vote: you stay down (B) – the water runs out on Tag 101 – you have to go out (A).
Hook: flash-forward to the gas masks, VHS rewind to Tag 100. Ending: comment vote JA / NEIN.
Voices (ElevenLabs eleven_v3): Chris (narrator), Callum (gas mask, filtered).
Run with the uv venv:  /home/user/venvs/cb/bin/python build_hf.py [--no-audio] [--cover]
"""
import json, os, sys, subprocess
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt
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
def act(lid): return [[round(w["t0"], 3), round(w["t1"], 3)] for w in WORDS if w["line"] == lid]

ENDHOLD = round(L1("l17") + 0.25, 3)
DUR = round(L1("l17") + 1.5, 2)
COVER_T = 0.6
REW = [round(L1("l01") + 0.12, 3), round(L0("l02") - 0.08, 3)]
GLARE = round(wt("l00", "Taschenlampe") - 0.05, 3)
CLICK, OPEN = round(we("l02", "hundert") + 0.02, 3), round(wt("l02", "geht"), 3)
CLOSE = round(wt("l03", "ziehst"), 3); SLAM = round(CLOSE + 0.85, 3)
HIT = round(wt("l04", "Wasser") + 0.05, 3); FALL = round(HIT - 0.42, 3)
X101 = wt("l05", "hunderteins")
ON3 = [round(wt("l13", "drei") - 0.05, 3), round(wt("l13", "Lichter") + 0.05, 3), round(we("l13", "Lichter") + 0.2, 3)]
REV = round(wt("l13", "Gestalten") - 0.25, 3)
OFFER = round(wt("l14", "Dort") - 0.05, 3)
TREMBLE = round(wt("l15", "Und") - 0.05, 3)

SC = []
def scene(s, id, **kw): SC.append(dict(s=round(s, 3), id=id, **kw))
scene(0.0, "mask", glare=0.85, z0=1.18, z1=1.06, fy=720)
scene(wt("l00", "Eine") - 0.1, "glare", on=GLARE, z0=1.0, z1=1.14, fy=760)
scene(L0("l01") - 0.12, "mask", act=act("l01"), glare=0.55, z0=1.0, z1=1.22, fy=700)
scene(REW[1], "unlock", click=CLICK, open=OPEN, z0=1.0, z1=1.12, fy=560)
scene(L0("l03") - 0.05, "pull", close=CLOSE, slam=SLAM, z0=1.3, z1=1.42, fx=1560, fy=640)
scene(wt("l03", "So") - 0.08, "radio", ann=wt("l03", "So") - 0.08, annEnd=L1("l03") + 1.0, z0=1.0, z1=1.12, fy=560)
scene(L0("l04") - 0.05, "drop", fall=FALL, z0=1.0, z1=1.12, fy=620)
scene(L0("l05") - 0.05, "math", x=X101, z0=1.0, z1=1.04, fy=540)
scene(wt("l05", "Und") - 0.05, "math", x=X101, base=L0("l05") - 0.05, z0=1.1, z1=1.16, fy=560)
scene(L0("l06") - 0.05, "exit", z0=1.0, z1=1.1, fy=560)
scene(wt("l06", "Kevin") - 0.1, "pocket", annoy=wt("l07", "nicht") - 0.05, mood="wide", look=0.5, z0=1.2, z1=1.3, fx=1060, fy=889)
scene(L0("l07") - 0.05, "pocket", full=1, annoy=wt("l07", "nicht") - 0.05, mood="wide", look=0.5, z0=1.38, z1=1.48, fx=1080, fy=860)
scene(L0("l08") - 0.05, "ashout", z0=1.05, z1=1.22, fx=860, fy=600)
scene(wt("l08", "Und") - 0.08, "faceout", mood="wide", dart=1, z0=1.0, z1=1.12, fy=760)
scene(L0("l09") - 0.05, "tracks", fx0=600, fx1=800, ty0=1330, ty1=1180, fy=930, z0=1.25, z1=1.35)
scene(L0("l10") - 0.05, "tracks", fx0=900, fx1=1540, ty0=1120, ty1=760, fy0=880, fy1=700, z0=1.1, z1=1.2)
scene(L0("l11") - 0.05, "camp", fx0=1380, fx1=820, fy=560, z0=1.15, z1=1.25)
scene(L0("l12") - 0.05, "faceout", mood="scared", sweat=1, dart=1, z0=1.0, z1=1.16, fy=760)
scene(L0("l13") - 0.1, "lights", on=ON3, rev=REV, z0=1.0, z1=1.08, fx=1020, fy=640)
scene(wt("l13", "Gestalten") - 0.12, "lights", on=ON3, rev=REV, z0=1.3, z1=1.45, fx=1400, fy=640)
scene(L0("l14") - 0.1, "mask", act=act("l14"), glare=0.45, z0=1.05, z1=1.18, fy=680)
scene(OFFER, "mask", act=act("l14"), glare=0.4, offer=OFFER + 0.05, z0=1.12, z1=1.22, fx=1060, fy=747)
scene(L0("l15") - 0.08, "pocket", out=1, hide=L0("l15") + 0.25, tremble=TREMBLE, mood="scared", look=0.7, z0=1.2, z1=1.32, fx=1060, fy=889)
scene(TREMBLE, "pocket", out=1, hide=L0("l15") + 0.25, tremble=TREMBLE, mood="scared", look=0.7, z0=1.38, z1=1.5, fx=1080, fy=860)
ENDCARD = round(L0("l16") - 0.05, 3)
scene(ENDCARD, "choice", z0=1.12, z1=1.0, fy=620)
scene(wt("l16", "Schreib") - 0.05, "choice", z0=1.45, z1=1.55, fx=735, fy=520)
scene(wt("l16", "NEIN") - 0.08, "choice", z0=1.45, z1=1.55, fx=1185, fy=520)
scene(L0("l17") - 0.05, "choice", z0=1.1, z1=1.0, fy=620)
for i, S in enumerate(SC): S["e"] = SC[i + 1]["s"] if i + 1 < len(SC) else DUR
SCENES = SC

DAYS = [[0, 101], [REW[0], 101], [REW[1], 100], [L0("l04") - 0.4, 100], [L0("l04") + 0.1, 101]]
STAMPS = [[0.04, "TAG 101"], [REW[1], "TAG 100"], [L0("l04") - 0.05, "TAG 101"]]
RES = {"water": [[0, 0.0], [REW[0], 0.0], [REW[1], 0.01], [HIT, 0.01], [HIT + 0.3, 0.0]],
       "food": [[0, 0.0], [REW[0], 0.0], [REW[1], 0.02], [L0("l04"), 0.0]],
       "air": [[0, 0.8], [REW[0], 0.8], [REW[1], 0.95], [L0("l08"), 0.95], [wt("l08", "Asche") + 0.4, 0.72], [L0("l14"), 0.72], [wt("l14", "Zone"), 0.6]],
       "mind": [[0, 0.1], [REW[0], 0.1], [REW[1], 0.4], [HIT, 0.4], [HIT + 0.6, 0.26], [wt("l06", "Kevin"), 0.26], [wt("l06", "Kevin") + 0.6, 0.38], [wt("l12", "gewartet"), 0.38],
                [wt("l12", "gewartet") + 0.5, 0.18], [wt("l13", "Gasmasken"), 0.18], [wt("l13", "Gasmasken") + 0.5, 0.06]]}
KEYQ = [GLARE, L1("l01") - 0.25, CLICK, SLAM, HIT, X101, wt("l08", "Asche"), wt("l10", "Bunkertür"), wt("l11", "Striche"), wt("l12", "gewartet"), wt("l13", "Gasmasken"), wt("l14", "Wasser")]
QUAKES = [[0.0, 0.9, 0.5], [GLARE, 0.6, 0.4], [L1("l01") - 0.25, 0.5, 0.4], [CLICK, 0.3, 0.35], [OPEN, 0.25, 0.8], [SLAM, 0.85, 0.6], [HIT, 0.35, 0.35], [X101, 0.7, 0.5],
          [wt("l08", "Asche"), 0.3, 0.4], [wt("l10", "Bunkertür"), 0.5, 0.4], [wt("l11", "Striche"), 0.4, 0.35], [wt("l12", "gewartet"), 0.6, 0.45]] + [[k, 0.45, 0.35] for k in ON3] + \
         [[wt("l13", "Gasmasken"), 0.85, 0.6], [wt("l14", "Wasser"), 0.3, 0.3], [TREMBLE, 0.2, 0.3], [ENDCARD, 0.5, 0.5], [ENDHOLD, 0.6, 0.7]] + [[a, 0.28, 0.3] for a, s in STAMPS[1:]]
QUAKES.sort()
PUNCH = [wt("l00", "hunderteins"), wt("l01", "Bunker"), wt("l02", "auf"), wt("l03", "Radio"), wt("l04", "letzte"), wt("l05", "hundert"), wt("l06", "raus"), wt("l06", "Tasche"), wt("l07", "gefragt"),
         wt("l08", "Überall"), wt("l09", "Fußspuren"), wt("l09", "frisch"), wt("l11", "Stuhl"), wt("l12", "hundert"), wt("l13", "Drei", 1), wt("l14", "Zone"), wt("l15", "tief"), wt("l15", "nichts"),
         wt("l16", "Kommentare"), wt("l17", "Mehrheit")]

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
                        w=[dict(w=x["w"], t0=round(x["t0"], 3), t1=round(x["t1"], 3), key=x["src"].lower() in KEYW.get(x["line"], set()), line=x["line"]) for x in g]))
    return out
CAPG = caption_groups()
SPK = {"l01": "#9BE0A0", "l14": "#9BE0A0"}
SPKL = {"l01": "GASMASKE", "l14": "GASMASKE"}
CARDS = [[wt("l03", "So") - 0.05, L1("l03") + 0.25, "RÜCKBLENDE · TAG 3: „BLEIBEN SIE UNTEN.“"]]
KEYC = "#FFD23F"
OVL = [[L1("l01") - 0.3, REW[0] + 0.25, "WER SIND DIE?!", 640, 116, "#FF5A45", "slam", 0.03],
       [HIT - 0.02, L1("l04") + 0.1, "0 %", 640, 230, "#FF5A45", "slam", -0.04],
       [wt("l07", "nicht") - 0.05, L1("l07") + 0.3, "?!", 600, 220, KEYC, "slam", 0.06],
       [wt("l08", "Geräusch") - 0.03, L1("l08") + 0.25, "STILLE.", 640, 150, "#FFFFFF", "slam", -0.02],
       [wt("l09", "frisch") - 0.03, L1("l09") + 0.05, "FRISCH!", 640, 150, "#FF5A45", "slam", 0.03],
       [wt("l12", "gewartet") - 0.03, L1("l12") + 0.2, "AUF DICH?!", 620, 140, "#FF5A45", "slam", -0.03],
       [wt("l14", "Wasser") - 0.03, L1("l14") + 0.3, "WASSER!", 600, 150, "#6FB7F0", "slam", 0.03],
       [wt("l15", "nichts") - 0.03, L1("l15") + 0.25, "KEVIN HAT|ANGST.", 610, 112, KEYC, "slam", -0.03]]
FLASHES = [[0.0, 0.9, "rgba(255,255,255,A)"], [GLARE, 0.85, "rgba(240,246,255,A)"], [REW[1], 0.5, "rgba(255,255,255,A)"], [SLAM, 0.5, "rgba(255,255,255,A)"], [X101, 0.5, "rgba(255,60,40,A)"],
           [wt("l12", "gewartet"), 0.35, "rgba(255,60,40,A)"], [wt("l13", "Gasmasken"), 0.6, "rgba(255,255,255,A)"], [ENDCARD, 0.6, "rgba(255,255,255,A)"], [ENDHOLD, 0.5, "rgba(255,236,190,A)"]] + \
          [[k, 0.45, "rgba(235,242,255,A)"] for k in ON3]

# ---------------------------------------------------------------- audio
SR = MB.SR
BED_GAIN = float(os.environ.get("BED_GAIN", "3.2"))
def T(n): return np.arange(n) / SR
def lp(x, fc, o=2): return sosfilt(butter(o, fc, "low", fs=SR, output="sos"), x)
def hp(x, fc, o=2): return sosfilt(butter(o, fc, "high", fs=SR, output="sos"), x)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], "band", fs=SR, output="sos"), x)
RNG = np.random.default_rng(27)
def add(buf, x, t0, g=1.0):
    i0 = int(max(0, t0) * SR); L = min(len(x), len(buf) - i0)
    if L > 0: buf[i0:i0 + L] += x[:L] * g
def env_ad(n, a=0.005, r=0.01):
    e = np.ones(n); na, nr = max(1, int(a * SR)), max(1, int(r * SR)); e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr); return e
def beep_sq(f, d, g=1.0):
    t = T(int(d * SR)); s = sum(np.sin(2 * np.pi * f * k * t) / k for k in (1, 3, 5)); return s * env_ad(len(t), 0.002, 0.005) * g
def pluck(f, g=1.0):
    t = T(int(0.5 * SR)); return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 11) * (1 - np.exp(-t * 900)) * g
def boom(g=1.0):
    t = T(int(3.0 * SR)); return (np.sin(2 * np.pi * (34 + 70 * np.exp(-t * 6)) * t) * np.exp(-t * 1.4) + lp(RNG.standard_normal(len(t)), 300) * np.exp(-t * 5) * 0.8) * g
def tick(g=1.0, f=1600): t = T(int(0.025 * SR)); return np.sin(2 * np.pi * f * t) * np.exp(-t * 220) * g
def skitter(d, g=1.0):
    n = int(d * SR); s = np.zeros(n); k = 0.0
    while k < d - 0.01: add(s, bp(RNG.standard_normal(int(0.006 * SR)), 3000, 9000), k, 0.5 + 0.5 * RNG.random()); k += 0.018 + 0.02 * RNG.random()
    return s * g
def torch_click(g=1.0):   # flashlight switch: two-stage plastic click
    t = T(int(0.09 * SR)); s = bp(RNG.standard_normal(len(t)), 1800, 7000) * np.exp(-t * 260)
    s2 = np.zeros_like(s); i = int(0.035 * SR); s2[i:] = bp(RNG.standard_normal(len(t) - i), 1200, 5000) * np.exp(-np.arange(len(t) - i) / SR * 320) * 0.7; return (s + s2) * g
def mask_breath(g=1.0):   # respirator: valve click, hollow inhale through the filter, flutter exhale
    d = 2.2; t = T(int(d * SR)); s = np.zeros(len(t))
    a, b = int(0.05 * SR), int(0.85 * SR); u = np.linspace(0, 1, b - a); s[a:b] += bp(RNG.standard_normal(b - a), 500, 2200, 3) * np.sin(np.pi * u) ** 1.5 * 0.9
    s[a:b] += bp(RNG.standard_normal(b - a), 900, 1300, 4) * np.sin(np.pi * u) ** 2 * 0.8
    c = int(1.0 * SR); s[c:c + int(0.02 * SR)] += bp(RNG.standard_normal(int(0.02 * SR)), 800, 4000) * 0.8
    e0, e1 = int(1.05 * SR), int(2.05 * SR); u = np.linspace(0, 1, e1 - e0); fl = 0.6 + 0.4 * np.sin(2 * np.pi * 34 * T(e1 - e0))
    s[e0:e1] += lp(RNG.standard_normal(e1 - e0), 1400) * np.sin(np.pi * u) ** 1.2 * fl * 1.1
    return s * g
def plink(g=1.0):   # one drop into an empty tin cup
    t = T(int(0.9 * SR)); f = 1450 * (1 + 0.25 * np.exp(-t * 40)); ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) * np.exp(-t * 7) + 0.4 * np.sin(2.7 * ph) * np.exp(-t * 14) + bp(RNG.standard_normal(len(t)), 2000, 8000) * np.exp(-t * 90) * 0.4) * g
def ash_steps(d, g=1.0):   # soft crunch of boots in ash
    n = int(d * SR); s = np.zeros(n); k = 0.05
    while k < d - 0.2:
        L = int(0.18 * SR); tt = np.arange(L) / SR; add(s, lp(bp(RNG.standard_normal(L), 300, 3000), 2200) * np.exp(-tt * 18) * (1 - np.exp(-tt * 300)), k, 0.6 + 0.3 * RNG.random()); k += 0.55 + 0.05 * RNG.random()
    return s * g
def pulse(buf, t0, t1, bt=0.3, g=1.0):   # low 8th-note pulse D–D–F–D | C–C–D–Bb
    NOTE = {"D2": 73.42, "F2": 87.31, "C2": 65.41, "Bb1": 58.27}; seq = ["D2", "D2", "F2", "D2", "C2", "C2", "D2", "Bb1"]; k = 0; t = t0
    while t < t1:
        f = NOTE[seq[(k // 2) % 8]]; tt = T(int(bt * SR)); ph = 2 * np.pi * f * tt; s = (np.sin(ph) + 0.6 * np.sin(2 * ph) + 0.35 * np.sin(3 * ph) + 0.2 * np.sin(4 * ph)) * np.exp(-tt * 7)
        add(buf, s, t, g * (1.0 if k % 2 == 0 else 0.7)); t += bt; k += 1

SFX = []
HOT = {"impact-bass-1": 0.3, "impact-bass-2": 0.3, "subdrop": 0.4}
def sfx(f, t0, vol=0.4, dur=None, fade=0.0): SFX.append((f, round(max(0, t0), 3), vol * HOT.get(f, 1.0), dur, fade))
SYN = []
def syn(fn, t0, g=1.0): SYN.append((fn, t0, g))
def plan_sfx():
    # hook: frame 1 hits – braam + sub + respirator, then the torch clicks on in your face
    sfx("fs_braam", -0.22, 0.34); sfx("fs_sub", 0.0, 0.26); sfx("impact-bass-1", 0.0, 0.5); syn(lambda: mask_breath(1.0), 0.1, 0.22); sfx("wind", 0.0, 0.25, REW[0] + 0.2, 0.3)
    syn(lambda: torch_click(1.0), GLARE - 0.03, 0.5); sfx("fs_hitwhoosh", GLARE - 0.69, 0.32); sfx("tinnitus", GLARE + 0.05, 0.12, 1.8, 0.8); sfx("impact-bass-2", GLARE, 0.45)
    syn(lambda: mask_breath(1.0), L0("l01") - 1.0, 0.25); sfx("heartbeat", L0("l01") - 0.2, 0.32, 2.6, 0.4); sfx("fs_braam2", L1("l01") - 0.3, 0.3); sfx("impact-bass-1", L1("l01") - 0.25, 0.45)
    sfx("rewind", REW[0] - 0.05, 0.35, REW[1] - REW[0] + 0.1, 0.1); sfx("glitch", REW[0], 0.3)
    # Tag 100: the lock clicks, the door opens – you pull it shut again
    for j in range(3): syn(lambda: beep_sq(1800, 0.08), CLICK - 0.6 + j * 0.2, 0.16)
    sfx("fs_vault", CLICK - 0.88, 0.45); sfx("fs_lock", CLICK + 0.1, 0.4); sfx("fs_hiss", OPEN - 0.05, 0.36); sfx("creak", OPEN + 0.1, 0.45)
    sfx("creak", CLOSE, 0.45); sfx("fs_slam", SLAM - 0.34, 0.62); sfx("fs_lock", SLAM + 0.2, 0.4); sfx("fs_sub", SLAM, 0.25)
    sfx("fs_tune", wt("l03", "So") - 0.1, 0.2, 1.6, 0.3); sfx("fs_static", wt("l03", "So"), 0.12, L1("l03") - wt("l03", "So") + 0.3, 0.3)
    # Tag 101: the last drop, 100 days of water are gone
    sfx("heartslow", L0("l04"), 0.3, 2.6, 0.4); syn(lambda: plink(1.0), HIT, 0.3); sfx("drip", HIT - 0.02, 0.35); sfx("fs_sub", HIT, 0.22); sfx("error", HIT + 0.15, 0.3)
    for i in range(0, 100, 4): syn(lambda i=i: tick(1.0, 1200 + i * 8), L0("l05") + 0.05 + i * 0.012, 0.2)
    sfx("fs_hitwhoosh", X101 - 0.69, 0.36); sfx("impact-bass-2", X101, 0.55); sfx("fs_braam2", X101, 0.32); sfx("alarm", X101 + 0.1, 0.12, 1.2, 0.5)
    # out of the bunker, Kevin in the pocket
    sfx("stairs", L0("l06"), 0.35); sfx("wind", L0("l06") + 0.2, 0.2, 2.0, 0.6)
    syn(lambda: skitter(0.9), wt("l06", "Kevin") + 0.15, 0.32); sfx("pop", wt("l06", "Kevin") + 0.35, 0.45); sfx("pop", wt("l07", "nicht") - 0.05, 0.4)
    # outside: ash, wind – then nothing
    sfx("whoosh-cinematic", L0("l08") - 0.35, 0.4); sfx("wind", L0("l08"), 0.32, 3.0, 1.2); syn(lambda: ash_steps(2.6), L0("l08") + 0.2, 0.18); sfx("tinnitus", wt("l08", "kein") - 0.1, 0.1, 2.6, 1.0)
    # tracks, the chair, 100 strokes
    sfx("revswell", wt("l09", "Fußspuren") - 0.9, 0.35); sfx("fs_hitwhoosh", wt("l09", "Fußspuren") - 0.6, 0.35); sfx("heartbeat", wt("l09", "Fußspuren"), 0.35, 4.0, 0.6)
    syn(lambda: ash_steps(5.4), L0("l09"), 0.14); sfx("impact-bass-1", wt("l10", "Bunkertür"), 0.5); sfx("fs_sub", wt("l10", "Bunkertür"), 0.22)
    sfx("creak", wt("l11", "Stuhl") - 0.1, 0.3); sfx("fs_chalk", wt("l11", "Striche"), 0.3, 0.6, 0.1); sfx("fs_braam2", wt("l11", "Striche"), 0.26)
    sfx("fs_hitwhoosh", wt("l12", "gewartet") - 0.69, 0.4); sfx("impact-bass-2", wt("l12", "gewartet"), 0.55); sfx("fs_sub", wt("l12", "gewartet"), 0.3); sfx("heartslow", wt("l12", "gewartet") + 0.3, 0.35, 2.6, 0.5)
    # three lights, three gas masks
    sfx("fs_riser", L0("l13") - 2.2, 0.24, 2.2, 0.1)
    for k in ON3: syn(lambda: torch_click(1.0), k - 0.02, 0.6); sfx("impact-bass-1", k, 0.42)
    syn(lambda: mask_breath(1.0), wt("l13", "Gestalten") - 0.2, 0.3); sfx("fs_braam", wt("l13", "Gasmasken") - 0.22, 0.4); sfx("fs_subdrop", wt("l13", "Gasmasken"), 0.4)
    syn(lambda: mask_breath(1.0), L1("l14") - 0.1, 0.22); sfx("pour", OFFER + 0.2, 0.3, 1.2, 0.4); sfx("fs_sparkle", OFFER + 0.3, 0.3)
    # Kevin hides and trembles
    syn(lambda: skitter(1.2), L0("l15") + 0.2, 0.4); sfx("heartbeat", TREMBLE, 0.4, 2.0, 0.4); sfx("fs_whoosh", L0("l15") - 0.2, 0.3)
    # vote
    sfx("fs_riserhit", ENDCARD - 1.75, 0.36); sfx("fs_braam", ENDCARD - 0.22, 0.28)
    sfx("fs_hitwhoosh", wt("l16", "JA") - 0.69, 0.28); sfx("fs_hitwhoosh", wt("l16", "NEIN") - 0.69, 0.28)
    sfx("fs_riser", ENDHOLD - 3.72, 0.26); sfx("fs_braam2", ENDHOLD - 0.5, 0.3); sfx("fs_sub", ENDHOLD, 0.28)
    for a, s in STAMPS[1:]: sfx("fs_whoosh", a - 0.25, 0.4); sfx("impact-bass-1", a, 0.4)
    for p in PUNCH: sfx("fs_woosh", p - 0.35, 0.16)
    for s in SCENES[1:]: sfx("whoosh2", s["s"] - 0.1, 0.14)

def mask_voice(seg):   # Callum through a gas mask: band-limited, hollow chamber resonance, slight grit
    rms0 = np.sqrt(np.mean(seg ** 2)) + 1e-9; y = bp(seg, 260, 3200, 3)
    for d, k in ((int(0.0017 * SR), 0.5), (int(0.0029 * SR), 0.3)): z = y.copy(); z[d:] += k * y[:-d]; y = z
    y = np.tanh(1.8 * y / (np.max(np.abs(y)) + 1e-9)); y = lp(y, 2900, 2)
    return y * (rms0 / (np.sqrt(np.mean(y ** 2)) + 1e-9)) * 1.05

def voice_eq():
    src = os.path.join(HERE, "assets", "audio", "voice.wav"); out = os.path.join(HERE, "assets", "audio", "voice_eq.wav")
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-loglevel", "error", "-i", src, "-af", "acompressor=threshold=-30dB:ratio=3.5:attack=4:release=140:makeup=2.2,equalizer=f=140:t=q:w=1:g=1.5,equalizer=f=3200:t=q:w=1.2:g=1.8,aecho=0.8:0.4:35:0.08,alimiter=limit=0.95:level=false",
                    "-ar", str(SR), "-ac", "1", out], check=True)
    v, vsr = sf.read(out, dtype="float32"); v = v.astype(np.float64); assert vsr == SR
    for lid in ("l01", "l14"):
        a, b = int((L0(lid) - 0.05) * SR), int((L1(lid) + 0.15) * SR); f = int(0.03 * SR); w = np.ones(b - a); w[:f] = np.linspace(0, 1, f); w[-f:] = np.linspace(1, 0, f)
        v[a:b] = v[a:b] * (1 - w) + mask_voice(v[a:b]) * w
    pk = float(np.max(np.abs(v)))
    if pk > 0.98: v *= 0.98 / pk
    sf.write(out, v.astype(np.float32), SR)
    return MB.load(out)

def mix_bed():
    voice = voice_eq()
    n = int((DUR + 0.5) * SR); t = T(n); music = np.zeros(n); fx = np.zeros(n, np.float32); sy = np.zeros(n)
    def ramp(a, b, d=0.6): return np.clip((t - a) / d, 0, 1) * np.clip((b - t) / d, 0, 1)
    # orchestral suspense (Freesound 387223 / 387221, CC0): loop 1 from Tag 100, loop 3 from the footprints on
    m1 = MB.load(os.path.join(HERE, "assets", "music", "suspense1.mp3")); m3 = MB.load(os.path.join(HERE, "assets", "music", "suspense3.mp3"))
    def lay(x, src0, dst0, dur, g, fi=0.8, fo=1.2):
        seg = x[int(src0 * SR):int((src0 + dur) * SR)].astype(np.float64).copy(); L = len(seg)
        e = np.ones(L); fi_, fo_ = int(fi * SR), int(fo * SR); e[:fi_] = np.linspace(0, 1, fi_); e[-fo_:] *= np.linspace(1, 0, fo_); add(music, seg * e, dst0, g)
    lay(m1, 0.0, REW[1], L0("l08") - REW[1] + 0.8, 0.55, 0.3, 1.0)
    lay(m3, 0.0, wt("l09", "Fußspuren") - 0.6, DUR - wt("l09", "Fußspuren") + 0.8, 0.55, 1.0, 1.5)
    drone = (np.sin(2 * np.pi * 55 * t) + 0.6 * np.sin(2 * np.pi * 55.4 * t) + 0.45 * np.sin(2 * np.pi * 82.4 * t + np.sin(2 * np.pi * 0.09 * t))) * 0.05
    music += drone * (ramp(0, REW[0], 0.3) + 0.4)
    hi = (np.sin(2 * np.pi * 1760 * t) + np.sin(2 * np.pi * 1771 * t)) * 0.004 * (ramp(0, REW[0], 0.2) + ramp(L0("l12"), L1("l13"), 0.8)); music += hi
    pulse(music, wt("l09", "Fußspuren"), L0("l13") - 0.1, 0.3, 0.05)
    k = 0; seq = [523.25, 659.25, 783.99, 659.25]; tt = wt("l06", "Kevin")
    while tt < L1("l07"): add(music, pluck(seq[k % 4]), tt, 0.035); tt += 0.25; k += 1
    # silence where it hurts: "kein einziges Geräusch", the three clicks, the gas masks
    cut = np.ones(n); cut[int((wt("l08", "Und") - 0.1) * SR):int((L1("l08") + 0.2) * SR)] = 0.08; cut[int((ON3[0] - 0.4) * SR):int((wt("l13", "Gasmasken") - 0.1) * SR)] = 0.25
    cut[int((SLAM - 0.05) * SR):int((SLAM + 0.5) * SR)] = 0.3
    music *= lp(cut, 6)
    cache = {}
    for f, st, vol, dur, fade in SFX:
        if f not in cache: cache[f] = MB.load(os.path.join(HERE, "assets", "sfx", f + ".mp3"))
        clip = cache[f]
        if st < 0: clip = clip[int(-st * SR):]; st = 0.0
        MB.place(fx, clip, st, vol, dur, fade)
    for fn, t0, g in SYN: add(sy, fn(), t0, g)
    fxc = np.ones(n); fxc[int((wt("l08", "kein") - 0.05) * SR):int((L1("l08") + 0.1) * SR)] = 0.35; fx = fx * lp(fxc, 6).astype(np.float32)
    act_ = MB.voice_activity(voice, n, release=0.9)
    bed = BED_GAIN * (MB.duck(music.astype(np.float32), act_, 0.45) + 0.9 * MB.duck((fx + sy).astype(np.float32), act_, 0.3))
    bed = MB.protect_dialogue(bed, voice, gap_db=12.0)
    # hit control: no effect may get louder than the speech level + 11 dB (short-term RMS)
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
    bed = np.where(np.abs(bed) > 0.7, np.sign(bed) * (0.7 + 0.28 * np.tanh((np.abs(bed) - 0.7) / 0.28)), bed)
    sf.write(os.path.join(HERE, "assets", "audio", "bed.wav"), np.stack([bed, bed], 1), SR)
    ondisk, _ = sf.read(os.path.join(HERE, "assets", "audio", "bed.wav"), dtype="float32")
    print("  speech gap (bed.wav vs voice):", MB.speech_gap_report(voice, ondisk.mean(1)))

def world_file():
    js = "\n".join(open(os.path.join(HERE, p)).read() for p in ("work/_prims.js", "work/_base.js", "work/_bunker.js", "work/_scenes.js", "work/_render.js"))
    D_ = dict(SCENES=SCENES, CAPG=CAPG, DAYS=DAYS, RES=RES, STAMPS=STAMPS, CARDS=CARDS, QUAKES=QUAKES, PUNCH=PUNCH, FLASHES=FLASHES, REW=REW, OVL=OVL, SPK=SPK, SPKL=SPKL)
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
    <div class="fp" style="font-family:Montserrat;font-weight:900">ÄÖÜß TAG KEVIN „“</div><div class="fp" style="font-family:Montserrat;font-weight:800">100 Tage im Bunker</div><div class="fp" style="font-family:Montserrat;font-weight:700">Rückblende</div>
    <div class="fp" style="font-family:Montserrat;font-weight:600">Wasser</div><div class="fp" style="font-family:'JetBrains Mono';font-weight:700">TAG 101 ◀◀</div>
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
    <title>Folge 27 – 100 Tage im Bunker, Teil 2 (Tag 101)</title>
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
