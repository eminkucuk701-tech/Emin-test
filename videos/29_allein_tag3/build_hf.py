"""Folge 29 – Allein auf der Welt, Tag 3. Same look and engine as videos/26_bunker_v3 … 28_bunker_b (night blue, flashlight beams, detailed kid).
Story: opens on Tag 2's end card (FUNK / MAMA / KEKS) – KEKS lights up – the camera dives into Keks – flash-forward 03:11 in a U-Bahn tunnel:
"Ich sehe dein Licht." – but your light is off – rewind to 23:11: Keks pulls you away from the station, his tag says "Folge ihm." in Mama's writing –
the stranger: "Falsche Richtung." – torch off – 02:30 into the U-Bahn – something blinks: a radio on Mama's channel and a tape recorder –
PLAY: "Schatz? Glaub ihm nicht." – a recording, labelled "Für Tag 3" – she knew – 03:11 Keks growls again – "Ich sehe dein Licht." –
03:12 all tunnel lamps go on and someone stands at the far end. Ending: comment vote RENNEN / RUFEN / KEKS.
Voices: Chris (narrator; r0/r1 reused from Tag 2), Callum (the stranger on the radio, c1/c3 reused from Tag 2), Alice (Mama, m1 = Tag 2's take, now a tape).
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
def act(lid): return [[round(LINES[lid]["t0"] - 0.03, 3), round(LINES[lid]["t1"], 3)]]

ENDHOLD = round(L1("l31") + 0.25, 3)
DUR = round(L1("l31") + 1.2, 2)
# intro: Tag 2's end card -> KEKS is picked -> the camera dives into the little Keks on the card -> fast-forward to 03:11
SEL = round(wt("n01", "Keks.") - 0.02, 3)
CUT1 = round(we("n02", "Hund.") + 0.05, 3)
HUDIN = round(CUT1 + 0.02, 3)
FFW = [round(CUT1 - 0.03, 3), round(L0("n04") - 0.02, 3)]
OFF1 = round(wt("n07", "aus.") - 0.06, 3)                       # "Aber dein Licht ist aus." – only the eyes are left
REW = [round(L1("n07") + 0.12, 3), round(L0("l01") - 0.04, 3)]
FLIP = round(wt("l05", "Hundemarke:") + 0.1, 3); WRITE = round(wt("l06", "Mamas") - 0.05, 3)
OFF2 = round(wt("l09", "aus.") - 0.06, 3)                       # torch off
T230 = round(L0("l10") - 0.05, 3)
PRESS = round(wt("l16", "Play.") - 0.12, 3); PLAY = round(wt("l16", "Play.") + 0.08, 3)
LABEL = round(wt("l19", "Für") - 0.1, 3)
T311 = round(L0("l21") - 0.05, 3)
LAMPS = round(wt("l24", "gehen") - 0.05, 3); LAMPSF = round(LAMPS + 0.36, 3)
FIG = round(wt("l25", "steht") - 0.1, 3)
ENDCARD = round(wt("l27", "Rennen?") - 0.12, 3)
POPS = [round(wt("l27", "Rennen?") - 0.05, 3), round(wt("l28", "Rufen?") - 0.05, 3), round(wt("l29", "Keks") - 0.05, 3)]
CLOSER = round(L0("l31") - 0.08, 3); BACK = round(wt("l31", "Tag") - 0.08, 3)   # one last jolt: the figure is closer
COVER_T = round(LAMPSF + 0.6, 3)

KID = [800, 1040, 1.15]; KEK = [1170, 1012, 0.85, 1]
SC = []
def scene(s, id, **kw): SC.append(dict(s=round(s, 3), id=id, **kw))
scene(0.0, "t2end", sel=SEL, z0=1.0, z1=1.0, fy=600,
      moves=[[SEL + 0.1, CUT1 - 0.38, 1.35, 700, 690, "io"], [CUT1 - 0.38, CUT1, 3.6, 690, 688, "in"]])
scene(CUT1, "keks", bg="tunnel", mood="growl", glowEyes=1, z0=1.3, z1=1.12, fx=1000, fy=600)
scene(L0("n05") - 0.05, "tunnel", keks=KEK, kmood="growl", glowEyes=1, kid=KID, radioGlow=1, z0=1.12, z1=1.2, fy=820)
scene(L0("n06") - 0.05, "keks", bg="tunnel", mood="growl", glowEyes=1, z0=1.15, z1=1.32, fx=1000, fy=610)
scene(L0("c01") - 0.1, "radio", bg="tunnel", talk=act("c01"), ch="23", z0=1.05, z1=1.18, fy=560)
scene(L0("n07") - 0.05, "face", bg="tunnel", mood="scared", radio=1, sweat=1, z0=1.0, z1=1.1, fy=700)
scene(wt("n07", "ist") - 0.05, "dark", off=OFF1, bg="tunnel", z0=1.1, z1=1.2, fy=650)
scene(REW[1], "street", sign=1500, z0=1.0, z1=1.06, fy=640)
scene(L0("l02") - 0.05, "keks", bg="city", walk=1, leash=1, z0=1.15, z1=1.28, fx=980, fy=560)
scene(wt("l02", "weg") - 0.08, "street", sign=1450, x0=300, z0=1.12, z1=1.0, fy=620)
scene(L0("l04") - 0.05, "keks", bg="city", sniff=1, walk=1, scent=1, leash=1, z0=1.12, z1=1.24, fx=1040, fy=780)
scene(L0("l05") - 0.05, "tag", flip=FLIP, write=WRITE, z0=1.0, z1=1.1, fy=600)
scene(L0("l07") - 0.05, "tag", flip=FLIP, write=WRITE, z0=1.3, z1=1.45, fy=640)
scene(L0("c02") - 0.1, "radio", bg="city", talk=act("c02"), ch="23", z0=1.22, z1=1.05, fy=560)
scene(L0("l08") - 0.05, "face", bg="city", mood="scared", dart=1, sweat=1, z0=1.0, z1=1.15, fy=720)
scene(wt("l09", "Taschenlampe") - 0.05, "dark", off=OFF2, bg="city", z0=1.0, z1=1.1, fy=650)
scene(T230, "ubahn", blink=1, z0=1.0, z1=1.08, fy=700)
scene(wt("l11", "U-Bahn.") - 0.1, "ubahn", blink=1, z0=1.25, z1=1.6, fx=960, fy=900)
scene(L0("l12") - 0.05, "tunnel", blink=1, keks=[1150, 1012, 0.85, 0], ksniff=1, kmood="calm", kid=KID, z0=1.12, z1=1.3, fy=800)
scene(L0("l13") - 0.05, "tunnel", crate=1, keks=[1420, 1012, 0.8, 1], kmood="calm", z0=1.35, z1=1.5, fx=960, fy=860)
scene(wt("l13", "Auf") - 0.05, "radio", bg="tunnel", ch="23", z0=1.1, z1=1.2, fy=560)
scene(L0("l15") - 0.05, "tunnel", crate=1, z0=1.6, z1=1.78, fx=1000, fy=880)
scene(L0("l16") - 0.05, "tape", press=PRESS, play=PLAY, z0=1.0, z1=1.1, fy=600)
scene(L0("m01") - 0.05, "tape", play=PLAY, z0=1.15, z1=1.32, fy=620)
scene(L0("l17") - 0.05, "face", bg="tunnel", mood="wide", radio=1, z0=1.0, z1=1.12, fy=700)
scene(L0("l18") - 0.05, "face", bg="tunnel", mood="sad", tear=1, radio=1, z0=1.2, z1=1.35, fy=720)
scene(L0("l19") - 0.05, "tape", play=PLAY, label=LABEL, z0=1.2, z1=1.3, fx=1150, fy=560, moves=[[LABEL, LABEL + 0.5, 2.1, 1150, 550, "io"]])
scene(L0("l20") - 0.05, "face", bg="tunnel", mood="wide", sweat=1, radio=1, push=0.06, z0=1.0, z1=1.0, fy=720)
scene(T311, "tunnel", keks=KEK, kmood="growl", glowEyes=1, kid=KID, radioGlow=1, z0=1.12, z1=1.2, fy=820)
scene(L0("l22") - 0.05, "keks", bg="tunnel", mood="growl", glowEyes=1, z0=1.25, z1=1.45, fx=1000, fy=610)
scene(L0("c03") - 0.1, "radio", bg="tunnel", talk=act("c03"), ch="23", z0=1.0, z1=1.25, fy=560)
scene(L1("c03") + 0.15, "face", bg="tunnel", mood="scared", radio=1, sweat=1, dart=1, z0=1.1, z1=1.3, fy=720)
scene(L0("l24") - 0.05, "tunnel", lamps=LAMPS, keks=KEK, kmood="growl", kid=KID, fig=FIG, z0=1.12, z1=1.16, fy=810)
scene(FIG - 0.05, "tunnel", lampsOn=1, keks=KEK, kmood="growl", kid=KID, fig=FIG, z0=1.15, z1=2.2, fx=960, fy=560)
scene(L0("l26") - 0.05, "face", bg="tunnel", lampsOn=1, mood="scared", sweat=1, z0=1.0, z1=1.15, fy=720)
scene(ENDCARD, "choice3", pops=POPS, z0=1.0, z1=1.03, fy=600)
scene(CLOSER, "tunnel", lampsOn=1, keks=KEK, kmood="growl", kid=KID, fig=0, figd0=5.2, figd=3.6, z0=1.25, z1=1.4, fx=960, fy=720)   # it came closer
scene(BACK, "choice3", pops=[0, 0, 0], z0=1.03, z1=1.0, fy=600)
for i, S in enumerate(SC): S["e"] = SC[i + 1]["s"] if i + 1 < len(SC) else DUR
SCENES = SC

# HUD clock in minutes since Tag 2's midnight (03:11 = 27:11 = 1631)
CLOCK = [[0, 1084], [FFW[0], 1084], [FFW[1], 1631], [REW[0], 1631], [REW[1], 1391], [L1("l09"), 1430], [T230 - 0.35, 1430], [T230 + 0.1, 1590],
         [T311 - 0.4, 1608], [T311 + 0.05, 1631], [L0("l23") - 0.3, 1631], [L0("l23") + 0.05, 1632]]
MEN = [[0, "2"], [wt("l18", "nie"), "1?"], [wt("l25", "jemand."), "2?"]]
STAMPS = [[CUT1 + 0.02, "TAG 3"], [wt("n04", "elf.") - 0.03, "03:11"], [REW[1], "23:11"], [T230, "02:30"], [T311, "03:11"], [wt("l23", "zwölf.") - 0.03, "03:12"]]
QUAKES = [[SEL, 0.4, 0.4], [CUT1, 0.5, 0.4], [wt("n06", "knurrt"), 0.35, 0.6], [OFF1, 0.55, 0.5], [REW[1], 0.4, 0.4], [WRITE, 0.25, 0.3], [L0("c02") - 0.03, 0.6, 0.5],
          [wt("l08", "sieht"), 0.35, 0.4], [OFF2, 0.4, 0.4], [wt("l12", "blinkt"), 0.3, 0.35], [PLAY, 0.25, 0.3], [L0("m01"), 0.3, 0.4], [wt("l17", "Aufnahme."), 0.45, 0.45],
          [wt("l18", "nie"), 0.4, 0.4], [LABEL + 0.4, 0.3, 0.35], [wt("l20", "Vorher."), 0.55, 0.5], [wt("l22", "knurrt"), 0.4, 0.6], [L0("c03") - 0.03, 0.6, 0.5],
          [LAMPS, 0.4, 0.3], [LAMPSF, 0.95, 0.7], [wt("l25", "jemand."), 0.8, 0.6], [ENDCARD, 0.5, 0.5], [CLOSER, 0.7, 0.5], [BACK, 0.4, 0.4], [ENDHOLD, 0.6, 0.7]] + \
         [[p, 0.35, 0.35] for p in POPS] + [[a, 0.28, 0.3] for a, s in STAMPS[1:]]
QUAKES.sort()
PUNCH = [wt("n01", "Keks."), wt("n04", "elf."), wt("n06", "knurrt"), wt("n07", "aus."), wt("l01", "vorher."), wt("l02", "weg"), wt("l04", "Spur."), wt("l06", "Mamas"), wt("l07", "Folge"),
         wt("l08", "sieht"), wt("l10", "Halb"), wt("l11", "U-Bahn."), wt("l12", "blinkt"), wt("l13", "Mamas"), wt("l15", "Kassettenrekorder."), wt("l16", "Play."), wt("l17", "Aufnahme."),
         wt("l18", "nie"), wt("l19", "drei."), wt("l20", "Vorher."), wt("l22", "knurrt"), wt("l23", "zwölf."), wt("l24", "an."), wt("l25", "jemand."), wt("l31", "vier.")] + POPS

KEYW = {}
for lid, sl in SCRIPT.items():
    for k in sl.get("keys", []): KEYW.setdefault(lid, set()).add(k.lower())
def caption_groups():
    ws = [w for w in WORDS if w["w"] and w["line"] not in ("n00", "n01")]; groups, cur = [], []   # "Wem folgst du?" / "KEKS!" are big words on the end card
    for w in ws:
        if cur and (len(cur) >= 3 or cur[-1]["line"] != w["line"] or cur[-1]["w"][-1] in ".?!:,"
                    or sum(len(x["w"]) + 1 for x in cur) + len(w["w"]) > 15 or w["t0"] - cur[-1]["t1"] > 0.25
                    or (w["w"].lower() == "tag" and cur[-1]["w"].lower() not in ("für", "am", "ab"))):   # keep "TAG 4." together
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
SPK = {"c01": "#9BE0A0", "c02": "#9BE0A0", "c03": "#9BE0A0", "m01": "#F5A3B8"}
SPKL = {"c01": "FUNK · FREMDER", "c02": "FUNK · FREMDER", "c03": "FUNK · FREMDER", "m01": "MAMA?"}
CARDS = [[L0("l04") - 0.05, L1("l04") + 0.45, "SCHÄTZUNG: HUNDENASE BIS ZU 100.000× FEINER"],
         [L0("m01") + 0.1, L1("m01") + 0.3, "DIESELBEN WORTE WIE IN TAG 2"]]
KEYC = "#FFD23F"
OVL = [[0.0, SEL, "WEM FOLGST DU?", 1440, 104, "#FFFFFF", "still", 0],
       [SEL, L0("n02") - 0.06, "KEKS!", 1440, 170, KEYC, "slam", -0.03],
       [wt("n06", "knurrt") - 0.03, L1("n06") + 0.35, "GRRRR…", 1440, 130, "#FF5A45", "slam", 0.03],
       [wt("n07", "aus.") + 0.12, REW[0] + 0.15, "WIE SIEHT|ER DICH?!", 620, 104, "#FF5A45", "slam", -0.03],
       [OFF2 + 0.02, L1("l09") + 0.3, "KLICK.", 620, 110, "#FFFFFF", "pop", 0.04],
       [PLAY, L0("m01") - 0.05, "▶ PLAY", 1440, 120, "#9BE0A0", "slam", -0.03],
       [wt("l18", "nie") - 0.03, L1("l18") + 0.3, "NIE?!", 600, 150, "#FF5A45", "slam", 0.03],
       [wt("l20", "Vorher.") - 0.03, L1("l20") + 0.35, "VORHER?!", 600, 140, "#FF5A45", "slam", -0.03],
       [wt("l25", "jemand.") - 0.03, L0("l26") - 0.05, "WER IST DAS?!", 1440, 118, "#FF5A45", "slam", 0.03],
       [CLOSER + 0.03, BACK, "ES KOMMT NÄHER.", 1440, 104, "#FF5A45", "slam", -0.03]]
FLASHES = [[SEL, 0.55, "rgba(255,236,170,A)"], [CUT1, 0.7, "rgba(255,255,255,A)"], [wt("n04", "elf.") - 0.03, 0.4, "rgba(255,255,255,A)"], [REW[1], 0.5, "rgba(255,255,255,A)"],
           [L0("c02") - 0.03, 0.5, "rgba(255,60,40,A)"], [wt("l12", "blinkt"), 0.3, "rgba(255,60,40,A)"], [PLAY, 0.3, "rgba(170,255,170,A)"], [wt("l17", "Aufnahme."), 0.4, "rgba(255,255,255,A)"],
           [wt("l20", "Vorher."), 0.45, "rgba(255,60,40,A)"], [L0("c03") - 0.03, 0.4, "rgba(255,60,40,A)"], [LAMPS, 0.6, "rgba(255,250,230,A)"], [LAMPS + 0.16, 0.5, "rgba(255,250,230,A)"],
           [LAMPSF, 0.85, "rgba(255,255,255,A)"], [wt("l25", "jemand."), 0.5, "rgba(255,60,40,A)"], [ENDCARD, 0.6, "rgba(255,255,255,A)"], [CLOSER, 0.6, "rgba(255,60,40,A)"], [BACK, 0.4, "rgba(255,255,255,A)"], [ENDHOLD, 0.5, "rgba(255,236,190,A)"]] + \
          [[p, 0.35, "rgba(255,255,255,A)"] for p in POPS]

# ---------------------------------------------------------------- audio
SR = MB.SR
BED_GAIN = float(os.environ.get("BED_GAIN", "3.2"))
def T(n): return np.arange(n) / SR
def lp(x, fc, o=2): return sosfilt(butter(o, fc, "low", fs=SR, output="sos"), x)
def hp(x, fc, o=2): return sosfilt(butter(o, fc, "high", fs=SR, output="sos"), x)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], "band", fs=SR, output="sos"), x)
RNG = np.random.default_rng(29)
def add(buf, x, t0, g=1.0):
    i0 = int(max(0, t0) * SR); L = min(len(x), len(buf) - i0)
    if L > 0: buf[i0:i0 + L] += x[:L] * g
def env_ad(n, a=0.005, r=0.01):
    e = np.ones(n); na, nr = max(1, int(a * SR)), max(1, int(r * SR)); e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr); return e
def beep(f, d, g=1.0):
    t = T(int(d * SR)); return np.sin(2 * np.pi * f * t) * env_ad(len(t), 0.003, 0.02) * g
def pluck(f, g=1.0):
    t = T(int(0.5 * SR)); return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 11) * (1 - np.exp(-t * 900)) * g
def tick(g=1.0, f=1600): t = T(int(0.025 * SR)); return np.sin(2 * np.pi * f * t) * np.exp(-t * 220) * g
def torch_click(g=1.0):   # flashlight switch: two-stage plastic click
    t = T(int(0.09 * SR)); s = bp(RNG.standard_normal(len(t)), 1800, 7000) * np.exp(-t * 260)
    s2 = np.zeros_like(s); i = int(0.035 * SR); s2[i:] = bp(RNG.standard_normal(len(t) - i), 1200, 5000) * np.exp(-np.arange(len(t) - i) / SR * 320) * 0.7; return (s + s2) * g
def sniff(g=1.0):   # three quick dog sniffs
    s = np.zeros(int(0.6 * SR))
    for k in range(3):
        L = int(0.07 * SR); u = np.linspace(0, 1, L); add(s, bp(RNG.standard_normal(L), 1800, 6500) * np.sin(np.pi * u) ** 1.5, 0.02 + k * 0.13, 0.9 - 0.15 * k)
    return s * g
def tape_motor(d, g=1.0):   # cassette: hiss + faint motor whine
    t = T(int(d * SR)); return (hp(RNG.standard_normal(len(t)), 3500) * 0.5 + np.sin(2 * np.pi * 52 * t) * 0.25 + np.sin(2 * np.pi * 1180 * t) * 0.03) * env_ad(len(t), 0.05, 0.2) * g
def pulse(buf, t0, t1, bt=0.3, g=1.0):   # low 8th-note pulse D–D–F–D | C–C–D–Bb
    NOTE = {"D2": 73.42, "F2": 87.31, "C2": 65.41, "Bb1": 58.27}; seq = ["D2", "D2", "F2", "D2", "C2", "C2", "D2", "Bb1"]; k = 0; t = t0
    while t < t1:
        f = NOTE[seq[(k // 2) % 8]]; tt = T(int(bt * SR)); ph = 2 * np.pi * f * tt; s = (np.sin(ph) + 0.6 * np.sin(2 * ph) + 0.35 * np.sin(3 * ph) + 0.2 * np.sin(4 * ph)) * np.exp(-tt * 7)
        add(buf, s, t, g * (1.0 if k % 2 == 0 else 0.7)); t += bt; k += 1

SFX = []
HOT = {"impact-bass-1": 0.3, "impact-bass-2": 0.3, "subdrop": 0.4}
def sfx(f, t0, vol=0.4, dur=None, fade=0.0): SFX.append((f, round(max(0, t0), 3), vol * HOT.get(f.split("@")[0], 1.0), dur, fade))
SYN = []
def syn(fn, t0, g=1.0): SYN.append((fn, t0, g))
def radio_in(a, b):   # squelch in, static under the voice, squelch out
    sfx("fs_squelch", a - 0.22, 0.5); sfx("fs_static", a, 0.07, b - a + 0.1, 0.2); sfx("fs_squelch", b + 0.03, 0.4)
def plan_sfx():
    # intro: Tag 2's end card – suspense ticks, KEKS is picked (he barks), the camera dives in
    sfx("hum", 0.0, 0.08, SEL + 0.4, 0.3); sfx("fs_sub", 0.0, 0.22); sfx("fs_braam", -0.22, 0.26)
    for j in range(4): syn(lambda j=j: tick(1.0, 900 + j * 250), 0.05 + j * 0.3, 0.3)
    sfx("impact-bass-1", SEL, 0.55); sfx("ding1", SEL + 0.02, 0.28); sfx("fs_sparkle", SEL + 0.05, 0.22); sfx("pop", SEL, 0.3); sfx("fs_bark", SEL + 0.3, 0.45)
    sfx("revswell", CUT1 - 0.95, 0.22); sfx("impact-bass-2", CUT1, 0.45); sfx("fs_sub", CUT1, 0.22)
    # fast-forward to 03:11 – the tunnel – Keks growls into the dark – the stranger on the radio
    sfx("rewind", FFW[0], 0.3, FFW[1] - FFW[0] + 0.05, 0.08); sfx("glitch", FFW[0], 0.28); sfx("clocktick", L0("n04"), 0.2, 1.3, 0.3)
    sfx("wind", L0("n04"), 0.12, REW[0] - L0("n04"), 0.6); sfx("drip", L0("n05") + 0.15, 0.35); sfx("drip", L0("n05") + 1.0, 0.25); sfx("fs_rumble", L0("n05"), 0.1, 3.0, 0.8)
    sfx("fs_growl", wt("n06", "knurrt") - 0.25, 0.95); sfx("fs_growl", wt("n06", "knurrt") + 0.72, 0.8); sfx("fs_sub", wt("n06", "knurrt"), 0.3)
    radio_in(L0("c01"), L1("c01")); sfx("heartbeat", L0("c01"), 0.3, 3.6, 0.5)
    sfx("fs_braam", OFF1 - 0.22, 0.36); sfx("impact-bass-2", OFF1, 0.45); sfx("tinnitus", OFF1 + 0.05, 0.1, REW[0] - OFF1 + 0.2, 0.4)
    sfx("rewind", REW[0] - 0.05, 0.35, REW[1] - REW[0] + 0.1, 0.1); sfx("glitch", REW[0], 0.3)
    # 23:11 – the street: Keks pulls you away from the station, he follows a trail
    sfx("wind", REW[1], 0.18, L1("l09") - REW[1], 0.6); sfx("fs_steps", REW[1] + 0.05, 0.3, 2.6, 0.3); sfx("fs_pant", REW[1] + 0.2, 0.35, 1.25, 0.2); sfx("fs_pant", REW[1] + 1.5, 0.3, 1.25, 0.2)
    sfx("fs_siren", REW[1] + 0.3, 0.05, 3.0, 1.0)
    syn(lambda: sniff(1.0), wt("l04", "Spur.") - 0.2, 0.55); syn(lambda: sniff(1.0), L1("l04") + 0.05, 0.45)
    # the tag: flip – Mama's handwriting appears
    sfx("chime", FLIP + 0.1, 0.22); sfx("fs_whoosh", FLIP - 0.1, 0.3); sfx("fs_chalk", WRITE + 0.02, 0.25, 0.7, 0.2); sfx("fs_sparkle", WRITE + 0.1, 0.3)
    sfx("fs_braam2", wt("l07", "Folge") - 0.05, 0.22)
    # the stranger: "Falsche Richtung." – he sees you – torch off
    sfx("fs_braam", L0("c02") - 0.25, 0.4); sfx("impact-bass-2", L0("c02") - 0.03, 0.5); radio_in(L0("c02"), L1("c02"))
    sfx("heartbeat", L0("l08"), 0.35, 2.4, 0.4); sfx("tinnitus", L0("l08") + 0.1, 0.08, 1.6, 0.5)
    syn(lambda: torch_click(1.0), OFF2, 0.6); sfx("fs_sub", OFF2, 0.25)
    # 02:30 – down into the U-Bahn – something blinks
    sfx("stairs", T230 + 0.2, 0.3); sfx("fs_pant", T230 + 0.6, 0.25, 1.25, 0.2); sfx("drip", L0("l12") + 0.1, 0.3); sfx("fs_rumble", L0("l11"), 0.12, 4.0, 0.8)
    for k in range(4): syn(lambda: beep(1320, 0.09), wt("l12", "blinkt") - 0.05 + k * 1.0, 0.22)
    # the find: radio on Mama's channel, a tape recorder – PLAY – Mama
    sfx("fs_wtalk", L0("l13") + 0.05, 0.4); sfx("fs_tuning", wt("l13", "Auf"), 0.16, 1.6, 0.4); sfx("electric", L0("l13"), 0.08, 2.0, 0.5)
    sfx("click", L0("l15") + 0.2, 0.3); sfx("revswell", PRESS - 0.8, 0.22)
    sfx("switch", PRESS + 0.1, 0.7); sfx("click", PLAY - 0.02, 0.45); syn(lambda: tape_motor(L1("l20") - PLAY + 0.2), PLAY, 0.05)
    sfx("fs_braam", wt("l17", "Aufnahme.") - 0.22, 0.38); sfx("impact-bass-1", wt("l17", "Aufnahme."), 0.45)
    sfx("impact-bass-2", wt("l18", "nie"), 0.4); sfx("tinnitus", wt("l18", "nie") + 0.05, 0.08, 1.4, 0.4)
    sfx("fs_sparkle", LABEL + 0.1, 0.3); sfx("chime", LABEL + 0.3, 0.2)
    sfx("fs_braam2", wt("l20", "Vorher.") - 0.05, 0.32); sfx("fs_subdrop", wt("l20", "Vorher."), 0.35)
    # 03:11 again – growl – "Ich sehe dein Licht." – silence – 03:12 – all lamps on – someone at the end of the tunnel
    sfx("clocktick", T311 + 0.1, 0.22, 1.4, 0.3); sfx("fs_growl", wt("l22", "knurrt") - 0.25, 0.95); sfx("fs_growl", wt("l22", "knurrt") + 0.7, 0.85)
    radio_in(L0("c03"), L1("c03")); sfx("heartbeat", L0("c03"), 0.42, 3.6, 0.4)
    sfx("fs_riser", LAMPS - 2.2, 0.22, 2.2, 0.1)
    sfx("breaker", LAMPS, 0.7); sfx("flicker", LAMPS, 0.3, 0.5, 0.15); sfx("fs_spark", LAMPS + 0.16, 0.3, 0.6, 0.2); sfx("breaker", LAMPS + 0.22, 0.5)
    sfx("surge", LAMPSF - 0.2, 0.4); sfx("impact-bass-2", LAMPSF, 0.55); sfx("fs_braam", LAMPSF - 0.22, 0.4); sfx("hum", LAMPSF, 0.12, ENDCARD - LAMPSF, 0.4); sfx("electric", LAMPSF, 0.1, 2.5, 0.5)
    sfx("fs_braam2", wt("l25", "jemand.") - 0.05, 0.36); sfx("fs_subdrop", wt("l25", "jemand."), 0.4); sfx("tinnitus", wt("l25", "jemand.") + 0.1, 0.08, 1.4, 0.5)
    sfx("heartbeat", L0("l26"), 0.4, 3.6, 0.5); sfx("fs_growl", L0("l26") + 0.1, 0.5)
    # vote
    sfx("whoosh-cinematic", ENDCARD - 0.3, 0.35); sfx("fs_braam2", ENDCARD, 0.26)
    for i, p in enumerate(POPS): sfx("fs_hitwhoosh", p - 0.69, 0.28); sfx("pop", p, 0.35)
    sfx("fs_braam", CLOSER - 0.22, 0.4); sfx("impact-bass-2", CLOSER, 0.5); sfx("fs_steps", CLOSER + 0.05, 0.4, 0.8, 0.2); sfx("fs_growl", CLOSER + 0.1, 0.6); sfx("fs_hitwhoosh", BACK - 0.69, 0.3)
    sfx("fs_run", POPS[0] + 0.05, 0.18, 0.7, 0.2); sfx("fs_bark", POPS[2] + 0.2, 0.45)
    sfx("fs_riser", ENDHOLD - 3.72, 0.26); sfx("fs_braam2", ENDHOLD - 0.5, 0.3); sfx("fs_sub", ENDHOLD, 0.28)
    for a, s in STAMPS: sfx("fs_whoosh", a - 0.25, 0.4); sfx("impact-bass-1", a, 0.4)
    for p in PUNCH: sfx("fs_woosh", p - 0.35, 0.14)
    for s in SCENES[1:]: sfx("whoosh2", s["s"] - 0.1, 0.13)

def radio_voice(seg, lo=380, hi=3000, drive=3.0, noise=0.012):   # handheld radio, as in Tag 2
    rms0 = np.sqrt(np.mean(seg ** 2)) + 1e-9; y = bp(seg, lo, hi, 4); y = np.tanh(drive * y / (np.max(np.abs(y)) + 1e-9)); y = bp(y, lo, hi, 2)
    return y * (rms0 / (np.sqrt(np.mean(y ** 2)) + 1e-9)) * 1.06 + hp(RNG.standard_normal(len(seg)), 2500) * noise
def tape_voice(seg):   # cassette played back in a tunnel: band-limited, wow & flutter, hiss, a little room
    rms0 = np.sqrt(np.mean(seg ** 2)) + 1e-9; n = len(seg); tt = T(n)
    pos = np.arange(n) + (0.0025 * np.sin(2 * np.pi * 0.6 * tt) + 0.0006 * np.sin(2 * np.pi * 7.5 * tt)) * SR; y = np.interp(pos, np.arange(n), seg)
    y = bp(y, 260, 4200, 3); y = np.tanh(1.6 * y / (np.max(np.abs(y)) + 1e-9)); out = y.copy()
    for d_ms, k in ((61, 0.22), (127, 0.12)):
        d = int(d_ms / 1000 * SR); out[d:] += k * lp(y, 2000)[:-d]
    return out * (rms0 / (np.sqrt(np.mean(out ** 2)) + 1e-9)) * 1.04 + hp(RNG.standard_normal(n), 4000) * 0.008

def voice_eq():
    src = os.path.join(HERE, "assets", "audio", "voice.wav"); out = os.path.join(HERE, "assets", "audio", "voice_eq.wav")
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-loglevel", "error", "-i", src, "-af", "acompressor=threshold=-30dB:ratio=3.5:attack=4:release=140:makeup=2.2,equalizer=f=140:t=q:w=1:g=1.5,equalizer=f=3200:t=q:w=1.2:g=1.8,aecho=0.8:0.4:35:0.08,alimiter=limit=0.95:level=false",
                    "-ar", str(SR), "-ac", "1", out], check=True)
    v, vsr = sf.read(out, dtype="float32"); v = v.astype(np.float64); assert vsr == SR
    for lid, fn in (("c01", radio_voice), ("c02", radio_voice), ("c03", radio_voice), ("m01", tape_voice)):
        a, b = int((L0(lid) - 0.05) * SR), int((L1(lid) + 0.2) * SR); f = int(0.03 * SR); w = np.ones(b - a); w[:f] = np.linspace(0, 1, f); w[-f:] = np.linspace(1, 0, f)
        v[a:b] = v[a:b] * (1 - w) + fn(v[a:b]) * w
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
    # orchestral suspense (Freesound 387223 / 387221, CC0): loop 1 from 23:11 to the tape, loop 3 from 03:11 to the end
    m1 = MB.load(os.path.join(HERE, "assets", "music", "suspense1.mp3")); m3 = MB.load(os.path.join(HERE, "assets", "music", "suspense3.mp3"))
    def lay(x, src0, dst0, dur, g, fi=0.8, fo=1.2):
        seg = x[int(src0 * SR):int((src0 + dur) * SR)].astype(np.float64).copy(); L = len(seg)
        e = np.ones(L); fi_, fo_ = int(fi * SR), int(fo * SR); e[:fi_] = np.linspace(0, 1, fi_); e[-fo_:] *= np.linspace(1, 0, fo_); add(music, seg * e, dst0, g)
    lay(m1, 0.0, REW[1], PLAY - REW[1] + 0.4, 0.55, 0.3, 0.9)
    lay(m3, 0.0, T311 - 0.6, DUR - T311 + 1.0, 0.55, 1.0, 1.5)
    drone = (np.sin(2 * np.pi * 55 * t) + 0.6 * np.sin(2 * np.pi * 55.4 * t) + 0.45 * np.sin(2 * np.pi * 82.4 * t + np.sin(2 * np.pi * 0.09 * t))) * 0.05
    music += drone * (ramp(CUT1, REW[0], 0.3) + 0.4 + 0.3 * ramp(0, CUT1, 0.3) + ramp(L0("l17"), T311, 0.5))
    hi = (np.sin(2 * np.pi * 1760 * t) + np.sin(2 * np.pi * 1771 * t)) * 0.004 * (ramp(CUT1, REW[0], 0.2) + ramp(L0("c03"), LAMPSF, 0.5)); music += hi
    pulse(music, L0("l17") + 0.1, T311 + 0.2, 0.3, 0.05)
    k = 0; seq = [523.25, 659.25, 783.99, 659.25]; tt = SEL   # Keks' little motif when his card lights up
    while tt < CUT1 - 0.2: add(music, pluck(seq[k % 4]), tt, 0.03); tt += 0.25; k += 1
    # silence where it hurts: the light is off, torch off, Mama's voice, before 03:12
    cut = np.ones(n)
    for a, b, g in ((OFF1 - 0.05, REW[0], 0.15), (OFF2, T230 - 0.1, 0.2), (PLAY, L1("m01") + 0.1, 0.25), (L1("c03") + 0.05, LAMPS, 0.08), (wt("l25", "jemand.") - 0.05, L0("l26"), 0.3)):
        cut[int(a * SR):int(b * SR)] = g
    music *= lp(cut, 6)
    cache = {}
    for f, st, vol, dur, fade in SFX:
        clip = load_sfx(f, cache)
        if st < 0: clip = clip[int(-st * SR):]; st = 0.0
        MB.place(fx, clip, st, vol, dur, fade)
    for fn, t0, g in SYN: add(sy, fn(), t0, g)
    fxc = np.ones(n); fxc[int((L1("c03") + 0.05) * SR):int((LAMPS - 0.02) * SR)] = 0.5; fx = fx * lp(fxc, 6).astype(np.float32)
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
    js = "\n".join(open(os.path.join(HERE, p)).read() for p in ("work/_prims.js", "work/_base.js", "work/_bunker.js", "work/_scenes.js", "work/_scenes29.js", "work/_render.js"))
    D_ = dict(SCENES=SCENES, CAPG=CAPG, CLOCK=CLOCK, MEN=MEN, STAMPS=STAMPS, CARDS=CARDS, QUAKES=QUAKES, PUNCH=PUNCH, FLASHES=FLASHES, REW=REW, FFW=FFW, OVL=OVL, SPK=SPK, SPKL=SPKL)
    consts = "".join(f"const {k} = {json.dumps(v, ensure_ascii=False)};\n" for k, v in D_.items())
    consts += f"const ENDCARD = {ENDCARD};\nconst ENDHOLD = {ENDHOLD};\nconst HUDIN = {HUDIN};\nconst CUT1 = {CUT1};\nconst SEL = {SEL};\nconst DUR = {DUR};\nconst COVER = {'true' if COVER else 'false'};\nconst COVER_T = {COVER_T};\n"
    return f"""<template>
  <style>
  @font-face{{font-family:"Montserrat";font-weight:100 900;src:url("assets/fonts/Montserrat.ttf") format("truetype")}}
  @font-face{{font-family:"JetBrains Mono";font-weight:700;src:url("assets/fonts/JetBrainsMono-Bold.ttf") format("truetype")}}
  @font-face{{font-family:"Caveat";font-weight:400 700;src:url("assets/fonts/Caveat.ttf") format("truetype")}}
  #root{{position:absolute;inset:0;overflow:hidden;background:#000}}
  #w-canvas{{position:absolute;left:0;top:0;width:1080px;height:1920px}}
  .fp{{position:absolute;left:0;top:0;opacity:0;font-size:20px}}
  </style>
  <div id="root" data-composition-id="world" data-width="1080" data-height="1920">
    <canvas id="w-canvas" width="1080" height="1920"></canvas>
    <div class="fp" style="font-family:Montserrat;font-weight:900">ÄÖÜß TAG KEKS „“ ▶</div><div class="fp" style="font-family:Montserrat;font-weight:800">Allein auf der Welt</div><div class="fp" style="font-family:Montserrat;font-weight:700">Hauptbahnhof</div>
    <div class="fp" style="font-family:Montserrat;font-weight:600">Funk</div><div class="fp" style="font-family:'JetBrains Mono';font-weight:700">03:12 ◀◀ ▶▶ FF REW CH</div><div class="fp" style="font-family:Caveat;font-weight:700">Folge ihm. Für Tag 3 ♥ – Mama</div>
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
    <title>Folge 29 – Allein auf der Welt, Tag 3</title>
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
