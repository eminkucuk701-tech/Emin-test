"""Folge 28 – 100 Tage im Bunker, Teil 2 (Ende B: du bleibst unten). Same look and engine as videos/26_bunker_v3 and 27_bunker_tag101 (night blue, flashlight beams, detailed kid, Kevin).
Story: Tag 100 you stay down – the water runs out – Kevin vanishes behind the shelf – under it a hatch: "Notbrunnen" – water! – Tag 104 it knocks from below (SOS) –
"Wir hören dich pumpen" – Kevin knocks back – it answers. Hook: flash-forward to the knocking hatch, VHS rewind to Tag 100. Ending: comment vote A (Luke auf) / B (Regal davor).
Voices (ElevenLabs eleven_v3): Chris (narrator), Callum (voice from the shaft, filtered like through a pipe).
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

ENDHOLD = round(L1("l22") + 0.25, 3)
DUR = round(L1("l22") + 1.3, 2)
# intro: Teil 1's end card (A or B?) -> door B is picked -> camera dives into B -> you pull the steel door shut (radio flashback) -> SLAM -> "TEIL 2"
SEL = round(wt("n00", "B!") - 0.02, 3)                                      # door B lights up
CUT1 = round(we("n01", "unten.") + 0.05, 3)                                 # end of the dive into panel B
CLOSE, CLOSED = round(CUT1 + 0.08, 3), 2.4                                  # the door creaks shut over the whisper
RAD = [round(wt("n01", "So") - 0.08, 3), round(we("n01", "gesagt") + 0.1, 3)]   # radio flashback: "Bleiben Sie unten."
SLAM = round(L1("n01") + 0.04, 3); HUDIN = round(SLAM + 0.06, 3)
V4 = round(wt("n02", "Vier") - 0.08, 3)                                     # "Vier Tage später" – flash-forward to Tag 104
HOOKK = [round(we("n02", "es.") + 0.03, 3), round(we("n02", "es.") + 0.33, 3), round(we("n02", "es.") + 0.63, 3)]   # three bangs from below
UNDER = [round(wt("l01", "Sondern") - 0.1, 3), round(L1("l01") + 0.02, 3)]
REW = [round(L1("l01") + 0.12, 3), round(L0("l03") - 0.05, 3)]
X101 = round(wt("l04", "leer.") - 0.02, 3)
TSTART = round(L0("l05") - 0.05, 3)
PUSH = round(wt("l09", "schiebst") - 0.15, 3); BACK = round(wt("l09", "Im") - 0.05, 3)
LIT = round(wt("l10", "Notbrunnen") - 0.15, 3)
FLOW = round(wt("l12", "Wasser") - 0.04, 3); DRIP = round(wt("l12", "Erst") + 0.25, 3)
NIGHTK = [round(we("l14", "es.") + 0.03, 3), round(we("l14", "es.") + 0.3, 3)]
_D = [wt("l15", "Drei", k) for k in range(3)] + [round(L1("l15") + 0.4, 3)]
MORSE_T = []
for g in range(3):
    a, b = _D[g] + 0.08, _D[g + 1] - 0.08
    for k in range(3): MORSE_T.append([round(a + k * (b - a) / 3, 3), "-" if g == 1 else "."])
SOS = round(L1("l15") + 0.08, 3)
VOICE = [round(L0("l17") - 0.1, 3), round(L1("l17") + 0.3, 3)]
TAPS = [round(wt("l20", "klopft") + 0.02, 3), round(wt("l20", "klopft") + 0.2, 3), round(wt("l20", "klopft") + 0.38, 3)]
ANS = [round(L1("l20") + 0.42, 3), round(L1("l20") + 0.7, 3), round(L1("l20") + 0.98, 3)]
ENDCARD = round(L0("l21") - 0.05, 3)
COVER_T = round(VOICE[0] + 0.9, 3)

SC = []
def scene(s, id, **kw): SC.append(dict(s=round(s, 3), id=id, **kw))
scene(0.0, "p1end", sel=SEL, z0=1.0, z1=1.0, fy=620,
      moves=[[SEL + 0.1, CUT1 - 0.38, 1.32, 1185, 560, "io"], [CUT1 - 0.38, CUT1, 3.4, 1185, 520, "in"]])
scene(CUT1, "pull", close=CLOSE, cd=CLOSED, slam=SLAM, z0=1.22, z1=1.32, fx=1560, fy=640)
scene(RAD[0], "radio", ann=RAD[0], annEnd=RAD[1] + 0.3, z0=1.0, z1=1.14, fy=560)
scene(RAD[1], "pull", close=CLOSE, cd=CLOSED, slam=SLAM, z0=1.36, z1=1.18, fx=1560, fy=660)
scene(wt("n02", "Gute") - 0.1, "facedry", mood="happy", z0=1.0, z1=1.14, fy=760)
scene(V4, "hatch", knocks=HOOKK, lit=999, z0=1.32, z1=1.04, fy=600)
scene(L0("l01") - 0.1, "facedry", mood="scared", dart=1, knock=None, z0=1.0, z1=1.12, fy=760)
scene(UNDER[0], "hatch", knocks=UNDER, lit=999, z0=1.0, z1=1.22, fy=600)
scene(REW[1], "math", x=X101, box="0 LITER", sub="TAG 101", z0=1.0, z1=1.04, fy=540)
scene(wt("l04", "Dein") - 0.05, "math", x=X101, box="0 LITER", sub="TAG 101", base=REW[1], z0=1.1, z1=1.16, fy=560)
scene(TSTART, "count", z0=1.0, z1=1.1, fy=600)
scene(L0("l06") - 0.05, "facedry", mood="sad", dry=1, sweat=1, z0=1.05, z1=1.18, fy=780)
scene(wt("l06", "reißen") - 0.05, "facedry", mood="sad", dry=1, sweat=1, z0=1.45, z1=1.55, fx=960, fy=747)
scene(L0("l07") - 0.05, "kevchill", z0=1.2, z1=1.34, fx=900, fy=780)
scene(L0("l08") - 0.05, "roomkev", z0=1.25, z1=1.38, fx0=1100, fx1=850, fy=850)
scene(L0("l09") - 0.05, "push", push=PUSH, back=BACK, z0=1.1, z1=1.22, fx0=700, fx1=800, fy=820)
scene(L0("l10") - 0.08, "hatch", lit=LIT, scan=1, z0=1.12, z1=1.3, fy=560)
scene(L0("l11") - 0.05, "map", z0=1.0, z1=1.05, fy=680)
scene(L0("l12") - 0.05, "valve", flow=FLOW, drip=DRIP, z0=1.08, z1=1.16, fx=1000, fy=680)
scene(FLOW - 0.02, "valve", flow=FLOW, drip=DRIP, z0=1.18, z1=1.24, fx=1050, fy=720)
scene(L0("l13") - 0.05, "kevdrink", z0=1.15, z1=1.28, fx=1150, fy=760)
scene(L0("l14") - 0.05, "night", knocks=NIGHTK, z0=1.1, z1=1.22, fx0=450, fx1=560, fy=800)
scene(wt("l14", "Aus") - 0.08, "hatch", knocks=[m[0] for m in MORSE_T], z0=1.0, z1=1.1, fy=600)
scene(VOICE[0], "hatch", below=VOICE, voice=VOICE, z0=1.15, z1=1.32, fy=600)
scene(L0("l18") - 0.05, "radio", ann=L0("l18") - 0.05, annEnd=L1("l18") + 0.15, z0=1.0, z1=1.12, fy=560)
scene(L0("l19") - 0.05, "hatch", kev=[L0("l19") + 0.1, L1("l19") - 0.1], taps=TAPS, z0=1.1, z1=1.2, fx=1080, fy=700)
scene(wt("l20", "Und") - 0.05, "hatch", kev=[L0("l19") + 0.1, L1("l19") - 0.1], taps=TAPS, z0=1.45, z1=1.55, fx=1200, fy=747)
scene(ANS[0] - 0.02, "hatch", knocks=ANS, below=[ANS[0], ENDCARD + 0.2], kev=[L0("l19") + 0.1, L1("l19") - 0.1], z0=1.0, z1=1.12, fy=600)
scene(ENDCARD, "choiceb", z0=1.12, z1=1.0, fy=620)
scene(ENDCARD + 0.45, "choiceb", z0=1.45, z1=1.55, fx=735, fy=520)
scene(wt("l21", "B:") - 0.08, "choiceb", z0=1.45, z1=1.55, fx=1185, fy=520)
scene(L0("l22") - 0.05, "choiceb", z0=1.1, z1=1.0, fy=620)
for i, S in enumerate(SC): S["e"] = SC[i + 1]["s"] if i + 1 < len(SC) else DUR
SCENES = SC

V4E = we("n02", "später")
DAYS = [[0, 100], [V4 + 0.05, 100], [V4E, 104], [REW[0], 104], [REW[1], 101], [L0("l06") - 0.4, 101], [L0("l06") + 0.1, 102], [L0("l14") - 0.5, 102], [L0("l14") + 0.1, 104]]
STAMPS = [[HUDIN, "TEIL 2"], [V4, "TAG 104"], [REW[1], "TAG 101"], [L0("l06") - 0.05, "TAG 102"], [L0("l14") - 0.05, "TAG 104"]]
RES = {"water": [[0, 0.02], [V4, 0.02], [V4E, 1.0], [REW[0], 1.0], [REW[1], 0.02], [X101, 0.02], [X101 + 0.3, 0.0], [FLOW, 0.0], [FLOW + 1.6, 1.0]],
       "food": [[0, 0.04], [V4, 0.04], [V4E, 0.0], [REW[0], 0.0], [REW[1], 0.04], [L0("l06"), 0.0]],
       "air": [[0, 0.9], [V4, 0.9], [V4E, 0.82], [REW[0], 0.82], [REW[1], 0.9], [L0("l14"), 0.86]],
       "mind": [[0, 0.42], [V4, 0.42], [V4E, 0.2], [REW[0], 0.2], [REW[1], 0.42], [X101, 0.42], [X101 + 0.5, 0.26], [L0("l06"), 0.26], [L0("l06") + 0.6, 0.12], [FLOW, 0.12], [FLOW + 1.0, 0.72],
                [L0("l14"), 0.72], [L0("l14") + 1.2, 0.4], [VOICE[0], 0.4], [VOICE[0] + 1.0, 0.14], [ANS[0], 0.14], [ANS[0] + 0.5, 0.05]]}
TIMER = [[TSTART, 72.0], [L0("l06") - 0.4, 69.2], [L0("l06") + 0.2, 48.0], [FLOW, 33.6]]
TWIN = [TSTART, FLOW, FLOW + 1.8]
QUAKES = [[SEL, 0.4, 0.4], [CUT1, 0.45, 0.4]] + [[k, 0.75, 0.45] for k in HOOKK] + [[UNDER[0], 0.55, 0.4], [UNDER[1], 0.8, 0.5], [SLAM, 0.85, 0.6],
          [X101, 0.7, 0.5], [wt("l06", "reißen"), 0.3, 0.35], [PUSH + 0.3, 0.2, 1.2], [LIT, 0.3, 0.35], [FLOW, 0.6, 0.5]] + [[k, 0.5, 0.4] for k in NIGHTK] + \
         [[m[0], 0.3 if m[1] == "." else 0.5, 0.3] for m in MORSE_T] + [[SOS, 0.6, 0.45], [VOICE[0], 0.4, 0.5]] + [[k, 0.95, 0.6] for k in ANS] + \
         [[ENDCARD, 0.5, 0.5], [ENDHOLD, 0.6, 0.7]] + [[a, 0.28, 0.3] for a, s in STAMPS[1:]]
QUAKES.sort()
PUNCH = [wt("n00", "B!"), wt("n02", "später"), wt("l01", "Tür"), wt("l03", "hunderteins."), wt("l04", "leer."), wt("l05", "drei"), wt("l07", "prächtig"), wt("l08", "verschwindet"), wt("l09", "Luke"),
         wt("l10", "Notbrunnen"), wt("l11", "fünftausend"), wt("l12", "Ventil"), wt("l13", "trinkt"), wt("l14", "Schacht"), wt("l17", "pumpen"), wt("l18", "Egal"), wt("l19", "krabbelt"),
         wt("l22", "Schreib"), wt("l22", "Mehrheit")]

KEYW = {}
for lid, sl in SCRIPT.items():
    for k in sl.get("keys", []): KEYW.setdefault(lid, set()).add(k.lower())
def caption_groups():
    ws = [w for w in WORDS if w["w"] and w["line"] != "n00"]; groups, cur = [], []   # "Tür B!" is the big word on the end card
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
SPK = {"l17": "#9BE0A0"}
SPKL = {"l17": "AUS DEM SCHACHT"}
CARDS = [[RAD[0] + 0.05, SLAM - 0.05, "RÜCKBLENDE · TAG 3: „BLEIBEN SIE UNTEN.“"],
         [wt("l05", "drei") - 0.1, L1("l05") + 0.4, "FAUSTREGEL: ETWA 3 TAGE OHNE WASSER"],
         [L0("l11") + 0.1, L1("l11") + 0.3, "QUELLE: BBK · RUND 5.200 NOTBRUNNEN"],
         [L0("l18") - 0.05, L1("l18") + 0.25, "RÜCKBLENDE · TAG 3: „EGAL, WAS SIE HÖREN.“"]]
KEYC = "#FFD23F"
OVL = [[0.0, SEL, "A ODER B?", 1330, 150, KEYC, "still", 0], [0.0, SEL, "SCHREIB ES IN DIE KOMMENTARE", 1448, 50, "#FFFFFF", "still", 0],
       [SEL, L0("n01") - 0.06, "TÜR B!", 1330, 170, KEYC, "slam", -0.03],
       [wt("n02", "klopft") - 0.03, L0("l01") - 0.12, "ES KLOPFT.", 600, 124, "#FFFFFF", "slam", -0.03],
       [wt("l01", "unter") - 0.03, REW[0] + 0.2, "VON UNTEN?!", 600, 124, "#FF5A45", "slam", 0.03],
       [wt("l07", "prächtig") - 0.05, L1("l07") + 0.3, "KEVIN: 100 %", 600, 104, KEYC, "slam", 0.04],
       [wt("l09", "Luke") - 0.03, L1("l09") + 0.25, "EINE LUKE?!", 1440, 116, "#FFFFFF", "slam", -0.03],
       [FLOW, L1("l12") + 0.35, "WASSER!", 600, 150, "#6FB7F0", "slam", 0.03],
       [wt("l13", "trinkt") - 0.05, L1("l13") + 0.3, "SCHLÜRF.", 600, 120, KEYC, "pop", -0.04],
       [SOS, VOICE[0] + 0.15, "SOS", 600, 200, "#FF5A45", "slam", -0.03],
       [ANS[0] - 0.02, ENDCARD - 0.1, "ES ANTWORTET.", 600, 110, "#FF5A45", "slam", 0.03]]
MORSE = {"a": MORSE_T[0][0] - 0.05, "b": SOS, "s": MORSE_T}
FLASHES = [[SEL, 0.55, "rgba(255,236,170,A)"], [CUT1, 0.7, "rgba(255,255,255,A)"], [V4, 0.5, "rgba(255,255,255,A)"], [UNDER[1], 0.6, "rgba(255,255,255,A)"], [REW[1], 0.5, "rgba(255,255,255,A)"], [SLAM, 0.5, "rgba(255,255,255,A)"], [X101, 0.5, "rgba(255,60,40,A)"],
           [FLOW, 0.6, "rgba(170,215,255,A)"], [SOS, 0.45, "rgba(255,60,40,A)"], [VOICE[0], 0.35, "rgba(255,226,170,A)"], [ENDCARD, 0.6, "rgba(255,255,255,A)"], [ENDHOLD, 0.5, "rgba(255,236,190,A)"]] + \
          [[k, 0.75, "rgba(255,255,255,A)"] for k in ANS] + [[k, 0.4, "rgba(255,255,255,A)"] for k in HOOKK]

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
HB = ["fs_hatchbang@0.09:0.6", "fs_hatchbang@1.08:1.6", "fs_hatchbang@1.73:2.2"]   # three single bangs from below (Freesound 637480)
KN = "fs_metalknock@0.29:0.47"                                                      # one light knock (Freesound 639658)
def sfx(f, t0, vol=0.4, dur=None, fade=0.0): SFX.append((f, round(max(0, t0), 3), vol * HOT.get(f.split("@")[0], 1.0), dur, fade))
SYN = []
def syn(fn, t0, g=1.0): SYN.append((fn, t0, g))
def plan_sfx():
    # intro: Teil 1's end card – suspense ticks, door B is picked, the camera dives into B
    sfx("hum", 0.0, 0.08, SEL + 0.4, 0.3); sfx("fs_sub", 0.0, 0.22); sfx("fs_braam", -0.22, 0.26)
    for j in range(3): syn(lambda j=j: tick(1.0, 900 + j * 300), 0.05 + j * 0.22, 0.32)
    sfx("impact-bass-1", SEL, 0.55); sfx("ding1", SEL + 0.02, 0.28); sfx("fs_sparkle", SEL + 0.05, 0.22); sfx("pop", SEL, 0.3)
    sfx("revswell", CUT1 - 0.95, 0.22); sfx("impact-bass-2", CUT1, 0.45); sfx("fs_sub", CUT1, 0.22)
    # you pull the steel door shut – radio flashback "Bleiben Sie unten" – SLAM – TEIL 2
    sfx("creak", CLOSE + 0.05, 0.3); sfx("fs_hiss", CLOSE, 0.18, 1.2, 0.5)
    sfx("fs_tune", RAD[0] - 0.12, 0.16, 1.0, 0.3); sfx("fs_static", RAD[0], 0.08, RAD[1] - RAD[0] + 0.2, 0.3)
    sfx("creak", RAD[1] + 0.05, 0.28)
    sfx("fs_slam", SLAM - 0.34, 0.62); sfx("fs_lock", SLAM + 0.2, 0.4); sfx("fs_sub", SLAM, 0.25); sfx("impact-bass-2", SLAM, 0.4); sfx("fs_braam2", SLAM + 0.02, 0.24)
    sfx("fs_breath", wt("n02", "Gute") - 0.25, 0.18, 1.2, 0.4)
    # flash-forward: Tag 104 – three bangs from below
    sfx("fs_braam", V4 - 0.22, 0.3); sfx("fs_sub", V4, 0.24)
    for i, k in enumerate(HOOKK): sfx(HB[i % 3], k, 0.95)
    sfx("fs_ratchet", HOOKK[2] + 0.1, 0.16, 0.5, 0.2); sfx("hum", V4, 0.08, REW[0] - V4, 0.4)
    sfx("heartbeat", L0("l01") - 0.1, 0.3, 2.4, 0.4)
    sfx(HB[1], UNDER[0], 0.8); sfx(HB[0], UNDER[1], 1.0); sfx("impact-bass-2", UNDER[1], 0.5); sfx("fs_braam2", UNDER[1], 0.3); sfx("fs_sub", UNDER[1], 0.24)
    sfx("rewind", REW[0] - 0.05, 0.35, REW[1] - REW[0] + 0.1, 0.1); sfx("glitch", REW[0], 0.3)
    # Tag 101: the water is gone, 72:00:00 starts to run
    for i in range(0, 100, 4): syn(lambda i=i: tick(1.0, 1200 + i * 8), REW[1] + 0.1 + i * 0.012, 0.2)
    sfx("fs_hitwhoosh", X101 - 0.69, 0.36); sfx("impact-bass-2", X101, 0.55); sfx("fs_braam2", X101, 0.32); sfx("alarm", X101 + 0.1, 0.12, 1.2, 0.5); syn(lambda: plink(1.0), X101 + 0.12, 0.25)
    sfx("clockfast", TSTART + 0.1, 0.22, L0("l06") - TSTART - 0.1, 0.3); sfx("heartslow", TSTART + 0.3, 0.3, 2.6, 0.5)
    # Tag 102: cracked lips – Kevin is doing great
    sfx("fs_breath", L0("l06") + 0.3, 0.22, 2.0, 0.6)
    sfx("fs_sparkle", wt("l07", "prächtig") - 0.1, 0.32); sfx("pop", L0("l07") + 0.1, 0.4)
    # Kevin vanishes behind the shelf – you push it away – a hatch
    syn(lambda: skitter(1.6), L0("l08") + 0.2, 0.35)
    sfx("fs_drag", PUSH, 0.42, 1.45, 0.3); sfx("creak", PUSH + 0.1, 0.25); syn(lambda: tick(1.0, 700), PUSH + 1.25, 0.4)
    sfx("impact-bass-1", wt("l09", "Luke"), 0.45); sfx("fs_braam2", wt("l09", "Luke") - 0.1, 0.24); sfx("revswell", LIT - 0.9, 0.3)
    syn(lambda: torch_click(1.0), LIT - 0.05, 0.45); sfx("fs_sparkle", LIT + 0.15, 0.26)
    # map: 5,200 emergency wells pop up
    for k in range(26): syn(lambda k=k: tick(1.0, 900 + k * 45), L0("l11") + 0.2 + k * 0.077, 0.16)
    sfx("ding1", L0("l11") + 2.3, 0.3)
    # the valve: first nothing – then water
    sfx("fs_squeak", L0("l12") + 0.05, 0.35); sfx("fs_ratchet", L0("l12") + 0.5, 0.22, 0.8, 0.2); syn(lambda: plink(1.0), DRIP + 0.43, 0.3)
    sfx("fs_hitwhoosh", FLOW - 0.69, 0.34); sfx("impact-bass-2", FLOW, 0.45); sfx("fs_faucet", FLOW, 0.5, 2.6, 0.6); sfx("fs_splash", FLOW + 0.2, 0.35); sfx("tapfill", FLOW + 0.3, 0.28, 1.8, 0.5)
    sfx("fs_sparkle", FLOW + 0.1, 0.3); sfx("fs_gulp", L0("l13") + 0.25, 0.5)
    # Tag 104, night: knocking from the shaft, then SOS
    syn(lambda: torch_click(1.0), L0("l14") + 0.15, 0.4); sfx("heartbeat", L0("l14") + 0.4, 0.3, 4.0, 0.6)
    for k in NIGHTK: sfx(HB[2], k, 0.8)
    for i, (k, ty) in enumerate(MORSE_T): sfx(KN if ty == "." else HB[i % 3], k, 0.32 if ty == "." else 0.7, 0.45 if ty == "-" else None, 0.08 if ty == "-" else 0.0)
    sfx("fs_braam", SOS - 0.22, 0.34); sfx("impact-bass-2", SOS, 0.45); sfx("tinnitus", SOS + 0.05, 0.1, 1.4, 0.6)
    # the voice from the shaft – light comes through the holes
    sfx("fs_hiss", VOICE[0] - 0.3, 0.14, VOICE[1] - VOICE[0] + 0.6, 0.5); sfx("electric", VOICE[0], 0.12, 1.2, 0.5); sfx("fs_riser", VOICE[0] - 2.0, 0.2, 2.0, 0.1)
    # radio flashback
    sfx("fs_tune", L0("l18") - 0.1, 0.2, 1.4, 0.3); sfx("fs_static", L0("l18"), 0.1, L1("l18") - L0("l18") + 0.2, 0.3)
    # Kevin crawls to the hatch and knocks back – silence – it answers
    syn(lambda: skitter(1.4), L0("l19") + 0.1, 0.4)
    for k in TAPS: syn(lambda: tick(1.0, 2600), k, 0.5)
    sfx("fs_braam", ANS[0] - 0.22, 0.4)
    for i, k in enumerate(ANS): sfx(HB[i], k, 1.0); sfx("impact-bass-1", k, 0.45)
    sfx("fs_subdrop", ANS[2], 0.4)
    # vote
    sfx("whoosh-cinematic", ENDCARD - 0.3, 0.35); sfx("fs_braam2", ENDCARD, 0.26)
    sfx("fs_hitwhoosh", wt("l21", "A:") - 0.69, 0.28); sfx("fs_hitwhoosh", wt("l21", "B:") - 0.69, 0.28)
    sfx("fs_riser", ENDHOLD - 3.72, 0.26); sfx("fs_braam2", ENDHOLD - 0.5, 0.3); sfx("fs_sub", ENDHOLD, 0.28)
    for a, s in STAMPS[1:]: sfx("fs_whoosh", a - 0.25, 0.4); sfx("impact-bass-1", a, 0.4)
    for p in PUNCH: sfx("fs_woosh", p - 0.35, 0.16)
    for s in SCENES[1:]: sfx("whoosh2", s["s"] - 0.1, 0.14)

def pipe_voice(seg):   # Callum from deep down a steel shaft: band-limited, metallic comb resonance, short pipe echoes
    rms0 = np.sqrt(np.mean(seg ** 2)) + 1e-9; y = bp(seg, 280, 2900, 3)
    for d_ms, k in ((4.3, 0.45), (7.1, 0.3), (11.7, 0.2)):
        d = int(d_ms / 1000 * SR); z = y.copy(); z[d:] += k * y[:-d]; y = z
    out = y.copy(); yl = lp(y, 1800)
    for d_ms, k in ((48, 0.35), (96, 0.18), (150, 0.09)):
        d = int(d_ms / 1000 * SR); out[d:] += k * yl[:-d]
    out = np.tanh(1.5 * out / (np.max(np.abs(out)) + 1e-9)); out = lp(out, 2600, 2)
    return out * (rms0 / (np.sqrt(np.mean(out ** 2)) + 1e-9)) * 1.05

def voice_eq():
    src = os.path.join(HERE, "assets", "audio", "voice.wav"); out = os.path.join(HERE, "assets", "audio", "voice_eq.wav")
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-loglevel", "error", "-i", src, "-af", "acompressor=threshold=-30dB:ratio=3.5:attack=4:release=140:makeup=2.2,equalizer=f=140:t=q:w=1:g=1.5,equalizer=f=3200:t=q:w=1.2:g=1.8,aecho=0.8:0.4:35:0.08,alimiter=limit=0.95:level=false",
                    "-ar", str(SR), "-ac", "1", out], check=True)
    v, vsr = sf.read(out, dtype="float32"); v = v.astype(np.float64); assert vsr == SR
    for lid in ("l17",):
        a, b = int((L0(lid) - 0.05) * SR), int((L1(lid) + 0.3) * SR); f = int(0.03 * SR); w = np.ones(b - a); w[:f] = np.linspace(0, 1, f); w[-f:] = np.linspace(1, 0, f)
        v[a:b] = v[a:b] * (1 - w) + pipe_voice(v[a:b]) * w
    pk = float(np.max(np.abs(v)))
    if pk > 0.98: v *= 0.98 / pk
    sf.write(out, v.astype(np.float32), SR)
    return MB.load(out)

def load_sfx(f, cache):
    if f in cache: return cache[f]
    base, _, rg = f.partition("@"); x = MB.load(os.path.join(HERE, "assets", "sfx", base + ".mp3"))
    if rg:
        a, b = (float(v) for v in rg.split(":")); x = x[int(a * SR):int(b * SR)].copy(); fo = int(0.04 * SR); x[-fo:] *= np.linspace(1, 0, fo).astype(x.dtype)
    cache[f] = x; return x

def mix_bed():
    voice = voice_eq()
    n = int((DUR + 0.5) * SR); t = T(n); music = np.zeros(n); fx = np.zeros(n, np.float32); sy = np.zeros(n)
    def ramp(a, b, d=0.6): return np.clip((t - a) / d, 0, 1) * np.clip((b - t) / d, 0, 1)
    # orchestral suspense (Freesound 387223 / 387221, CC0): loop 1 from Tag 100 to the hatch, loop 3 from the night of Tag 104
    m1 = MB.load(os.path.join(HERE, "assets", "music", "suspense1.mp3")); m3 = MB.load(os.path.join(HERE, "assets", "music", "suspense3.mp3"))
    def lay(x, src0, dst0, dur, g, fi=0.8, fo=1.2):
        seg = x[int(src0 * SR):int((src0 + dur) * SR)].astype(np.float64).copy(); L = len(seg)
        e = np.ones(L); fi_, fo_ = int(fi * SR), int(fo * SR); e[:fi_] = np.linspace(0, 1, fi_); e[-fo_:] *= np.linspace(1, 0, fo_); add(music, seg * e, dst0, g)
    lay(m1, 0.0, REW[1], FLOW - REW[1] + 0.6, 0.55, 0.3, 0.9)
    lay(m3, 0.0, L0("l14") - 0.6, DUR - L0("l14") + 1.0, 0.55, 1.0, 1.5)
    drone = (np.sin(2 * np.pi * 55 * t) + 0.6 * np.sin(2 * np.pi * 55.4 * t) + 0.45 * np.sin(2 * np.pi * 82.4 * t + np.sin(2 * np.pi * 0.09 * t))) * 0.05
    music += drone * (ramp(V4, REW[0], 0.3) + 0.4 + 0.3 * ramp(0, CUT1, 0.3))
    hi = (np.sin(2 * np.pi * 1760 * t) + np.sin(2 * np.pi * 1771 * t)) * 0.004 * (ramp(V4, REW[0], 0.2) + ramp(VOICE[0], ANS[0], 0.8)); music += hi
    pulse(music, L0("l14") + 0.2, VOICE[0], 0.3, 0.05)
    k = 0; seq = [523.25, 659.25, 783.99, 659.25]; tt = L0("l07")   # Kevin's pluck motif
    while tt < L1("l07"): add(music, pluck(seq[k % 4]), tt, 0.035); tt += 0.25; k += 1
    k = 0; seq = [392.0, 493.88, 587.33, 783.99, 987.77]; tt = FLOW + 0.1   # relief: rising major arpeggio when the water comes
    while tt < L1("l13"): add(music, pluck(seq[k % 5]), tt, 0.04); tt += 0.18; k += 1
    k = 0; tt = L0("l13")
    while tt < L1("l13"): add(music, pluck([523.25, 659.25, 783.99, 659.25][k % 4]), tt, 0.03); tt += 0.25; k += 1
    # silence where it hurts: "Erst nichts", before the knock-back, the answer
    cut = np.ones(n); cut[int((wt("l12", "Erst") - 0.1) * SR):int(FLOW * SR)] = 0.2; cut[int((wt("l20", "Und") - 0.3) * SR):int((ANS[0] - 0.02) * SR)] = 0.05
    cut[int((SLAM - 0.05) * SR):int((SLAM + 0.5) * SR)] = 0.3
    music *= lp(cut, 6)
    cache = {}
    for f, st, vol, dur, fade in SFX:
        clip = load_sfx(f, cache)
        if st < 0: clip = clip[int(-st * SR):]; st = 0.0
        MB.place(fx, clip, st, vol, dur, fade)
    for fn, t0, g in SYN: add(sy, fn(), t0, g)
    fxc = np.ones(n); fxc[int((wt("l20", "Und") - 0.3) * SR):int((ANS[0] - 0.05) * SR)] = 0.45; fx = fx * lp(fxc, 6).astype(np.float32)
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
    js = "\n".join(open(os.path.join(HERE, p)).read() for p in ("work/_prims.js", "work/_base.js", "work/_bunker.js", "work/_scenes.js", "work/_scenes28.js", "work/_render.js"))
    D_ = dict(SCENES=SCENES, CAPG=CAPG, DAYS=DAYS, RES=RES, STAMPS=STAMPS, CARDS=CARDS, QUAKES=QUAKES, PUNCH=PUNCH, FLASHES=FLASHES, REW=REW, OVL=OVL, SPK=SPK, SPKL=SPKL, TIMER=TIMER, TWIN=TWIN, MORSE=MORSE)
    consts = "".join(f"const {k} = {json.dumps(v, ensure_ascii=False)};\n" for k, v in D_.items())
    consts += f"const ENDCARD = {ENDCARD};\nconst ENDHOLD = {ENDHOLD};\nconst HUDIN = {HUDIN};\nconst CUT1 = {CUT1};\nconst SEL = {SEL};\nconst DUR = {DUR};\nconst COVER = {'true' if COVER else 'false'};\nconst COVER_T = {COVER_T};\n"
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
    <div class="fp" style="font-family:Montserrat;font-weight:600">Wasser</div><div class="fp" style="font-family:'JetBrains Mono';font-weight:700">TAG 104 ◀◀ 72:00:00 ≈</div>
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
    <title>Folge 28 – 100 Tage im Bunker, Teil 2 (Ende B)</title>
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
    missing = sorted({f.split("@")[0] for f, *_ in SFX if f.split("@")[0] not in have})
    if missing: raise SystemExit(f"missing sfx: {missing}")
    if "--no-audio" not in sys.argv and not COVER: mix_bed()
    os.makedirs(os.path.join(HERE, "compositions"), exist_ok=True)
    open(os.path.join(HERE, "compositions", "world.html"), "w").write(world_file())
    open(os.path.join(HERE, "index.html"), "w").write(index_file())
    print("built", DUR, "s,", len(SCENES), "scenes,", len(CAPG), "caption groups,", len(SFX), "sfx")
    for S in SCENES: print(f"  {S['s']:7.2f}–{S['e']:7.2f}  {S['id']}")
