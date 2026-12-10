"""Folge 30 – 100 Tage im Bunker, Teil 3 (A: Luke auf). Same look and engine as videos/26_bunker_v3 and 28_bunker_b (night blue, flashlight beams, detailed kid, Kevin).
Story: Hook – your hand reaches for the hatch wheel, it turns by itself – recap (yesterday's knocking, Teil 2's end card, A is picked) – Tag 105 the hatch flies open: nobody –
ladder, wet hand prints – you climb down with Kevin (canary fact: Kevin is your warning bird) – a tunnel 20 m down, 105 chalk strokes, the chalk still rolling – a transmitter:
the "stay down" broadcast from Tag 3 came from down here – Kevin crawls into a matchbox with his name on it – the hatch slams shut above you, the wheel turns from above –
behind you someone whispers "Endlich bist du da." – vote A (Umdrehen) / B (Rennen), Tag 106.
Voices (ElevenLabs eleven_v3): Chris (narrator), Callum (whisper; his Tag-3 radio line is reused from videos/26_bunker_v3, so it is the same voice viewers heard in Teil 1).
Run with the uv venv:  PYTHONPATH=../../pipeline /home/user/venvs/cb/bin/python build_hf.py [--no-audio] [--cover]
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

ENDHOLD = round(L1("n18") + 0.45, 3)
DUR = round(L1("n18") + 1.3, 2)
# hook: the wheel twitches on "Aber", spins by itself on "dreht"
TWITCH = round(wt("n01", "Aber") - 0.12, 3); SPIN = round(wt("n01", "dreht") - 0.1, 3); SELBST = wt("n01", "selbst")
REW = [round(L1("n01") + 0.03, 3), round(L0("n02") + 0.12, 3)]                    # VHS rewind to yesterday
KNK = [round(wt("n02", "klopfte") + 0.05, 3), round(wt("n02", "klopfte") + 0.3, 3), round(wt("n02", "es", 0) + 0.12, 3)]
P2S = round(wt("n02", "Du") - 0.12, 3)                                            # Teil 2's end card
SELA = round(wt("n02", "Luke") - 0.03, 3)                                         # A lights up
CUTA = round(we("n02", "auf.") + 0.12, 3)                                         # end of the dive into panel A
POP = round(wt("n03", "springt") + 0.08, 3)                                       # the hatch flies open
DARK = round(wt("n03", "niemand") - 0.25, 3)
SLAM = round(wt("n15", "knallt") + 0.06, 3); TURN = round(wt("n15", "dreht") - 0.05, 3)
EYES = round(L0("c01") - 0.12, 3)
ENDCARD = round(L0("n17") - 0.06, 3)
JOLT = round(L1("n18") + 0.02, 3)
HUDIN = 0.0
CUT1, SEL = CUTA, SELA
COVER_T = round(SPIN + 0.55, 3)

SC = []
def scene(s, id, **kw): SC.append(dict(s=round(s, 3), id=id, **kw))
W0 = dict(twitch=TWITCH, spin=SPIN)
scene(0.0, "wheel", **W0, z0=1.32, z1=1.5, fx=1000, fy=690)
scene(SELBST - 0.06, "wheel", **W0, z0=2.0, z1=2.25, fx=960, fy=560)
scene(REW[1] - 0.02, "hatch", knocks=KNK, lit=999, z0=1.0, z1=1.12, fy=600)
scene(P2S, "p2end", sel=SELA, z0=1.0, z1=1.0, fy=620,
      moves=[[SELA + 0.1, CUTA - 0.36, 1.32, 735, 560, "io"], [CUTA - 0.36, CUTA, 3.4, 735, 560, "in"]])
scene(CUTA, "open", w=dict(spin=CUTA - 1.6), pop=POP, dark=DARK, light=0.16, z0=1.08, z1=1.0, fy=640)
scene(wt("n03", "Und") - 0.06, "open", w=dict(spin=CUTA - 1.6), pop=POP, dark=DARK, light=0.16, z0=1.25, z1=2.3, fx=960, fy=640)
scene(L0("n04") - 0.05, "shaft", wet=wt("n04", "nasse") - 0.1, fresh=wt("n04", "frisch") - 0.1, z0=1.0, z1=1.1, fy=640)
scene(wt("n04", "Ganz") - 0.08, "shaft", wet=0, fresh=wt("n04", "frisch") - 0.1, z0=1.75, z1=1.95, fx=1157, fy=1110)
scene(L0("n05") - 0.05, "climb", z0=1.0, z1=1.1, fy=760)
scene(wt("n05", "Kevin") - 0.06, "climb", z0=1.9, z1=2.05, fx=1010, fy=930)
scene(L0("n06") - 0.05, "canary", fall=wt("n06", "Fiel") + 0.12, gas=wt("n06", "giftig") - 0.1, z0=1.0, z1=1.08, fx=980, fy=560)
scene(wt("n06", "Fiel") - 0.05, "canary", fall=wt("n06", "Fiel") + 0.12, gas=wt("n06", "giftig") - 0.1, z0=1.45, z1=1.55, fx=1140, fy=640)
scene(L0("n07") - 0.3, "kevhat", z0=1.0, z1=1.14, fx=1080, fy=880)
scene(L0("n08") - 0.05, "tunnel", marks=wt("n08", "Wand") - 0.15, z0=1.0, z1=1.18, fy=600)
scene(wt("n08", "Striche") - 0.08, "tunnel", marks=wt("n08", "Wand") - 0.15, z0=1.7, z1=1.85, fx=1870, fy=480)
scene(L0("n09") - 0.05, "wall", c0=L0("n09"), c1=we("n09", "Stück."), fresh=wt("n09", "Genau") - 0.1, z0=1.0, z1=1.06, fy=560)
scene(wt("n09", "Genau") - 0.06, "wall", c0=L0("n09"), c1=we("n09", "Stück."), fresh=wt("n09", "Genau") - 0.1, nocount=True, z0=1.6, z1=1.75, fx=1230, fy=470)
scene(L0("n10") - 0.05, "chalk", z0=1.15, z1=1.32, fx=880, fy=700)
scene(L0("n11") - 0.05, "transmitter", play=[L0("r01") - 0.12, L1("r01") + 0.15], z0=1.0, z1=1.05, fx=945, fy=600)
scene(L0("r01") - 0.12, "transmitter", play=[L0("r01") - 0.12, L1("r01") + 0.15], z0=1.35, z1=1.48, fx=1170, fy=560)
scene(L0("n12") - 0.05, "transmitter", play=[L0("r01") - 0.12, L1("r01") + 0.15], z0=1.35, z1=1.45, fx=700, fy=640,
      moves=[[wt("n12", "Sondern") - 0.1, wt("n12", "hier") + 0.1, 1.25, 1310, 80, "io"]])
scene(L0("n14") - 0.05, "matchbox", z0=1.0, z1=1.12, fx=980, fy=650)
scene(wt("n14", "Darauf") - 0.06, "matchbox", z0=1.85, z1=2.0, fx=708, fy=660)
scene(L0("n15") - 0.05, "up", slam=SLAM, turn=TURN, z0=1.05, z1=1.45, fx=960, fy=560)
scene(L0("n16") - 0.05, "behind", eyes=EYES, z0=1.05, z1=1.18, fx=1000, fy=700)
scene(EYES + 0.05, "behind", eyes=EYES, look=-1.2, mood="scared", z0=1.5, z1=1.62, fx=700, fy=520)
scene(ENDCARD, "choicec", eyes=wt("n17", "Umdrehen") + 0.3, z0=1.12, z1=1.0, fy=620)
scene(ENDCARD + 0.4, "choicec", eyes=wt("n17", "Umdrehen") + 0.3, z0=1.45, z1=1.55, fx=735, fy=520)
scene(wt("n17", "B:") - 0.08, "choicec", eyes=wt("n17", "Umdrehen") + 0.3, z0=1.45, z1=1.55, fx=1185, fy=520)
scene(L0("n18") - 0.05, "choicec", eyes=wt("n17", "Umdrehen") + 0.3, z0=1.1, z1=1.0, fy=620)
scene(JOLT, "eyes", z0=1.0, z1=1.0, fy=600)
scene(JOLT + 0.42, "choicec", eyes=0, z0=1.04, z1=1.0, fy=620)
for i, S in enumerate(SC): S["e"] = SC[i + 1]["s"] if i + 1 < len(SC) else DUR
SCENES = SC

DAYS = [[0, 105], [REW[0], 105], [REW[1], 104], [P2S, 104], [CUTA - 0.05, 104], [CUTA + 0.4, 105]]
STAMPS = [[REW[1] + 0.02, "GESTERN", "#FFFFFF"], [wt("n03", "Tag"), "TAG 105", "#FF5A45"], [wt("n08", "Zwanzig"), "−20 M", "#FFD23F"]]
DEPTH = [[L0("n05"), 0], [L1("n05") + 0.4, 9], [L0("n06") + 2.0, 13], [L0("n08") - 0.3, 18], [wt("n08", "Meter"), 20]]
DWIN = [L0("n05") - 0.05, L1("n10") + 0.2]
RES = {"water": [[0, 0.92]],
       "food": [[0, 0.04]],
       "air": [[0, 0.9], [L0("n05"), 0.9], [L0("n08"), 0.62], [L0("n11"), 0.55]],
       "mind": [[0, 0.4], [SPIN, 0.4], [SPIN + 0.8, 0.22], [DARK, 0.22], [DARK + 0.6, 0.16], [wt("n04", "frisch"), 0.16], [wt("n04", "frisch") + 0.5, 0.1], [L0("n07"), 0.1], [L0("n07") + 0.6, 0.3],
                [L0("n09"), 0.3], [L0("n09") + 1.2, 0.12], [wt("n12", "hier"), 0.12], [wt("n12", "hier") + 0.5, 0.05], [SLAM, 0.05], [SLAM + 0.4, 0.02]]}
QUAKES = [[TWITCH, 0.25, 0.3], [SPIN, 0.5, 0.5], [SELBST, 0.8, 0.55]] + [[SPIN + 0.15 + k * 0.22, 0.22, 0.2] for k in range(int((REW[0] - SPIN) / 0.22))] + \
         [[k, 0.7, 0.45] for k in KNK] + [[SELA, 0.4, 0.4], [CUTA, 0.45, 0.4], [POP, 1.0, 0.65], [wt("n04", "frisch"), 0.3, 0.35], [wt("n06", "Fiel") + 0.35, 0.3, 0.3],
         [wt("n08", "Striche"), 0.35, 0.35], [L1("n09") - 0.2, 0.3, 0.3], [L0("r01"), 0.4, 0.45], [wt("n12", "hier"), 0.6, 0.45], [wt("n14", "Kevin", 1), 0.35, 0.35],
         [SLAM, 1.0, 0.7], [TURN, 0.4, 0.5], [EYES, 0.45, 0.5], [ENDCARD, 0.5, 0.5], [JOLT, 0.85, 0.5], [JOLT + 0.42, 0.5, 0.5]] + [[a, 0.28, 0.3] for a, *_ in STAMPS]
QUAKES.sort()
PUNCH = [wt("n01", "Rad"), wt("n02", "unten"), wt("n02", "Luke"), wt("n03", "hundertfünf"), wt("n04", "Handabdrücke"), wt("n05", "Kevin"), wt("n06", "Kanarienvögel"),
         wt("n06", "giftig"), wt("n07", "Kevin"), wt("n08", "Striche"), wt("n09", "Hundertfünf"), wt("n10", "rollt"), wt("n11", "Funkgerät"), wt("n12", "nie"),
         wt("n14", "Streichholzschachtel"), wt("n15", "knallt"), wt("n18", "Schreib"), wt("n18", "Mehrheit")]

KEYW = {}
for lid, sl in SCRIPT.items():
    for k in sl.get("keys", []): KEYW.setdefault(lid, set()).add(k.lower())
def caption_groups():
    ws = [w for w in WORDS if w["w"]]; groups, cur = [], []
    for w in ws:
        if cur and (len(cur) >= 3 or cur[-1]["line"] != w["line"] or cur[-1]["w"][-1] in ".?!:,"
                    or sum(len(x["w"]) + 1 for x in cur) + len(w["w"]) > 15 or w["t0"] - cur[-1]["t1"] > 0.25
                    or (w["w"].lower() == "tag" and cur[-1]["w"].lower() not in ("für", "am", "ab"))):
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
SPK = {"r01": "#FF8A70", "c01": "#9BE0A0"}
SPKL = {"r01": "DURCHSAGE VON TAG 3", "c01": "HINTER DIR"}
CARDS = [[REW[1] + 0.1, P2S - 0.05, "RÜCKBLENDE · TAG 104"],
         [L0("n06") + 0.05, L1("n06") + 0.3, "FAKT: IN BRITISCHEN GRUBEN BIS 1986"],
         [L0("n11") + 0.1, L0("r01") - 0.2, "DIESE STIMME KAM IN TEIL 1 AUS DEM RADIO"]]
KEYC = "#FFD23F"
OVL = [[SELBST - 0.03, REW[0] + 0.05, "VON SELBST?!", 600, 132, "#FF5A45", "slam", -0.03],
       [wt("n03", "niemand") - 0.03, L1("n03") + 0.35, "NIEMAND.", 600, 150, "#FFFFFF", "slam", 0.03],
       [wt("n04", "frisch") - 0.05, L1("n04") + 0.3, "NOCH NASS.", 600, 130, "#6FB7F0", "slam", -0.03],
       [wt("n07", "Kevin") - 0.05, L1("n07") + 0.4, "WARN-KAKERLAKE", 560, 96, KEYC, "pop", -0.04],
       [wt("n10", "rollt") - 0.05, L1("n10") + 0.3, "SIE ROLLT NOCH.", 600, 112, "#FFFFFF", "slam", 0.03],
       [wt("n12", "hier") - 0.03, L1("n12") + 0.4, "VON HIER UNTEN?!", 980, 100, "#FF5A45", "slam", -0.03],
       [wt("n14", "Kevin", 1) - 0.03, L1("n14") + 0.3, "KEVIN?!", 560, 180, KEYC, "slam", 0.04],
       [wt("n15", "oben") - 0.03, L1("n15") + 0.35, "VON OBEN.", 600, 150, "#FF5A45", "slam", -0.03]]
FLASHES = [[SELBST, 0.5, "rgba(255,170,90,A)"], [REW[1], 0.5, "rgba(255,255,255,A)"], [SELA, 0.55, "rgba(255,236,170,A)"], [CUTA, 0.7, "rgba(255,255,255,A)"], [POP, 0.75, "rgba(255,255,255,A)"],
           [wt("n08", "Zwanzig"), 0.4, "rgba(255,255,255,A)"], [wt("n12", "hier"), 0.5, "rgba(255,60,40,A)"], [SLAM, 0.6, "rgba(255,255,255,A)"], [EYES, 0.3, "rgba(200,230,255,A)"],
           [ENDCARD, 0.6, "rgba(255,255,255,A)"], [JOLT, 0.8, "rgba(255,255,255,A)"], [JOLT + 0.42, 0.5, "rgba(255,236,190,A)"]] + [[k, 0.4, "rgba(255,255,255,A)"] for k in KNK]

# ---------------------------------------------------------------- audio
SR = MB.SR
BED_GAIN = float(os.environ.get("BED_GAIN", "3.2"))
def T(n): return np.arange(n) / SR
def lp(x, fc, o=2): return sosfilt(butter(o, fc, "low", fs=SR, output="sos"), x)
def hp(x, fc, o=2): return sosfilt(butter(o, fc, "high", fs=SR, output="sos"), x)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], "band", fs=SR, output="sos"), x)
RNG = np.random.default_rng(30)
def add(buf, x, t0, g=1.0):
    i0 = int(max(0, t0) * SR); L = min(len(x), len(buf) - i0)
    if L > 0: buf[i0:i0 + L] += x[:L] * g
def env_ad(n, a=0.005, r=0.01):
    e = np.ones(n); na, nr = max(1, int(a * SR)), max(1, int(r * SR)); e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr); return e
def pluck(f, g=1.0):
    t = T(int(0.5 * SR)); return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 11) * (1 - np.exp(-t * 900)) * g
def tick(g=1.0, f=1600): t = T(int(0.025 * SR)); return np.sin(2 * np.pi * f * t) * np.exp(-t * 220) * g
def skitter(d, g=1.0):
    n = int(d * SR); s = np.zeros(n); k = 0.0
    while k < d - 0.01: add(s, bp(RNG.standard_normal(int(0.006 * SR)), 3000, 9000), k, 0.5 + 0.5 * RNG.random()); k += 0.018 + 0.02 * RNG.random()
    return s * g
def plink(g=1.0):   # one drop into deep water, with a shaft echo
    t = T(int(1.6 * SR)); f = 1250 * (1 + 0.3 * np.exp(-t * 40)); ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * np.exp(-t * 9) + 0.4 * np.sin(2.7 * ph) * np.exp(-t * 16); out = s.copy()
    for d_ms, k in ((140, 0.45), (290, 0.25), (450, 0.12)):
        d = int(d_ms / 1000 * SR); out[d:] += k * lp(s, 1800)[:-d]
    return out * g
def chalk_roll(d, g=1.0):   # a chalk stick rolling on concrete, slowing down
    n = int(d * SR); tt = T(n); rate = 18 * (1 - tt / d) ** 1.3 + 1.5; ph = np.cumsum(rate) / SR
    am = 0.55 + 0.45 * np.abs(np.sin(np.pi * ph)); return bp(RNG.standard_normal(n), 900, 5000, 2) * am * (1 - tt / d) ** 0.8 * g
def chirp(g=1.0):   # synthetic little bird call (two quick upward sweeps)
    out = np.zeros(int(0.32 * SR))
    for k in range(2):
        t = T(int(0.11 * SR)); f = 2600 + 1800 * (t / 0.11) ** 0.7; ph = 2 * np.pi * np.cumsum(f) / SR; add(out, np.sin(ph) * np.sin(np.pi * t / 0.11) ** 2, k * 0.15)
    return out * g
def pulse(buf, t0, t1, bt=0.3, g=1.0):   # low 8th-note pulse D–D–F–D | C–C–D–Bb
    NOTE = {"D2": 73.42, "F2": 87.31, "C2": 65.41, "Bb1": 58.27}; seq = ["D2", "D2", "F2", "D2", "C2", "C2", "D2", "Bb1"]; k = 0; t = t0
    while t < t1:
        f = NOTE[seq[(k // 2) % 8]]; tt = T(int(bt * SR)); ph = 2 * np.pi * f * tt; s = (np.sin(ph) + 0.6 * np.sin(2 * ph) + 0.35 * np.sin(3 * ph) + 0.2 * np.sin(4 * ph)) * np.exp(-tt * 7)
        add(buf, s, t, g * (1.0 if k % 2 == 0 else 0.7)); t += bt; k += 1

SFX = []
HOT = {"impact-bass-1": 0.3, "impact-bass-2": 0.3, "subdrop": 0.4}
HB = ["fs_hatchbang@0.09:0.6", "fs_hatchbang@1.08:1.6", "fs_hatchbang@1.73:2.2"]   # single bangs (Freesound 637480)
KN = "fs_metalknock@0.29:0.47"                                                      # one light knock (Freesound 639658)
LAD = ["fs_ladder1", "fs_ladder2", "fs_ladder4"]
def sfx(f, t0, vol=0.4, dur=None, fade=0.0): SFX.append((f, round(max(0, t0), 3), vol * HOT.get(f.split("@")[0], 1.0), dur, fade))
SYN = []
def syn(fn, t0, g=1.0): SYN.append((fn, t0, g))
def plan_sfx():
    # hook: breath, the hand reaches, the wheel twitches – then screeches round by itself, sparks
    sfx("hum", 0.0, 0.08, REW[0], 0.3); sfx("fs_sub", 0.0, 0.22); sfx("fs_breath", 0.0, 0.2, 1.4, 0.4)
    sfx(KN, TWITCH, 0.5); sfx("fs_squeal@0.0:0.6", TWITCH + 0.02, 0.25)
    sfx("fs_squeal", SPIN, 0.55); sfx("fs_squeal2", SPIN + 0.9, 0.9); sfx("fs_ratchet", SPIN + 0.05, 0.3, REW[0] - SPIN, 0.3); sfx("fs_spark", SPIN + 0.15, 0.3, 2.0, 0.4)
    sfx("fs_braam", SELBST - 0.22, 0.34); sfx("impact-bass-2", SELBST, 0.55); sfx("fs_sub", SELBST, 0.3)
    # rewind to yesterday: three knocks from below – Teil 2's end card – A is picked – the camera dives into A
    sfx("rewind", REW[0] - 0.05, 0.35, REW[1] - REW[0] + 0.1, 0.1); sfx("glitch", REW[0], 0.3)
    for i, k in enumerate(KNK): sfx(HB[i % 3], k, 0.9)
    sfx("hum", P2S, 0.07, CUTA - P2S, 0.3); sfx("impact-bass-1", SELA, 0.55); sfx("ding1", SELA + 0.02, 0.28); sfx("fs_sparkle", SELA + 0.05, 0.22); sfx("pop", SELA, 0.3)
    sfx("revswell", CUTA - 0.95, 0.22); sfx("impact-bass-2", CUTA, 0.45); sfx("fs_sub", CUTA, 0.22)
    # Tag 105: the wheel still screeching, the hatch flies open with a burst of air – below: nobody
    sfx("fs_ratchet", CUTA, 0.3, POP - CUTA + 0.1, 0.1); sfx("fs_squeal", CUTA + 0.1, 0.25); sfx("fs_vault", POP - 0.5, 0.4)
    sfx("fs_gate", POP - 0.05, 0.42); sfx(HB[0], POP, 0.9); sfx("fs_hiss", POP, 0.5, 1.4, 0.6); sfx("impact-bass-2", POP, 0.55); sfx("fs_braam2", POP + 0.02, 0.3); sfx("fs_sub", POP, 0.28)
    sfx("tinnitus", DARK + 0.1, 0.07, 2.0, 0.8); syn(lambda: plink(1.0), wt("n03", "niemand") + 0.55, 0.3)
    # the shaft: drops falling far down, wet hand prints
    syn(lambda: plink(1.0), L0("n04") + 0.5, 0.25); syn(lambda: plink(1.0), L0("n04") + 1.6, 0.2); sfx("wind", L0("n04"), 0.1, 4.5, 1.0)
    sfx("heartbeat", wt("n04", "nasse"), 0.28, 2.6, 0.5); sfx("fs_sparkle", wt("n04", "frisch") - 0.05, 0.22); sfx("drip", wt("n04", "frisch") + 0.35, 0.4)
    # climbing down: metal rungs, Kevin's legs
    k = L0("n05") + 0.05; i = 0
    while k < L1("n05") + 0.2: sfx(LAD[i % 3], k, 0.55); k += 0.42; i += 1
    syn(lambda: skitter(0.7), wt("n05", "Kevin") + 0.05, 0.3); sfx("fs_rumble", L0("n05"), 0.1, 3.0, 0.8)
    # canary fact: chirps – it falls – gas
    sfx("fs_canary", L0("n06") + 0.1, 0.35, 1.8, 0.4); syn(lambda: chirp(1.0), L0("n06") + 0.9, 0.12)
    sfx("pop", wt("n06", "Fiel") + 0.45, 0.35); sfx("fs_subdrop", wt("n06", "Fiel") + 0.4, 0.3); sfx("fs_hiss", wt("n06", "giftig") - 0.1, 0.2, 1.6, 0.6)
    sfx("fs_sparkle", wt("n07", "Kevin") - 0.1, 0.3); sfx("pop", L0("n07"), 0.35); syn(lambda: skitter(0.5), L0("n07") + 0.3, 0.25)
    # the tunnel: chalk strokes, 105, the chalk still rolling
    sfx("wind", L0("n08"), 0.12, 3.5, 1.0); sfx("fs_rumble", L0("n08"), 0.12, 4.0, 1.0); sfx("fs_chalk", wt("n08", "Striche") - 0.1, 0.5)
    for i in range(0, 105, 3): syn(lambda i=i: tick(1.0, 900 + i * 9), L0("n09") + i / 105 * (we("n09", "Stück.") - L0("n09")), 0.16)
    sfx("ding1", we("n09", "Stück.") + 0.02, 0.3); sfx("impact-bass-1", we("n09", "Stück."), 0.4); sfx("heartslow", wt("n09", "Genau") - 0.2, 0.3, 2.4, 0.5)
    syn(lambda: chalk_roll(1.8), L0("n10") - 0.05, 0.35); sfx("tinnitus", L0("n10"), 0.06, 1.5, 0.6)
    # the transmitter: static, the tape starts, the Tag-3 broadcast – it came from down here
    sfx("fs_tune", wt("n11", "rauscht") - 0.1, 0.22, 1.4, 0.3); sfx("fs_static", wt("n11", "rauscht"), 0.08, L1("r01") - wt("n11", "rauscht") + 0.3, 0.3)
    sfx("switch", L0("r01") - 0.35, 0.5); sfx("fs_tape@0.0:1.2", L0("r01") - 0.3, 0.25)
    sfx("fs_braam", wt("n12", "hier") - 0.22, 0.34); sfx("impact-bass-2", wt("n12", "hier"), 0.5); sfx("fs_sub", wt("n12", "hier"), 0.25)
    # the matchbox
    syn(lambda: skitter(1.6), L0("n14") + 0.2, 0.32); sfx("fs_matchbox@0.0:1.5", L0("n14") + 1.2, 2.5); sfx("fs_subdrop", wt("n14", "Kevin", 1), 0.35); sfx("tinnitus", wt("n14", "Kevin", 1), 0.06, 1.4, 0.5)
    # the hatch slams shut above – the wheel turns, from above
    sfx("fs_slam", SLAM - 0.34, 0.65); sfx(HB[1], SLAM, 0.8); sfx("fs_lock", SLAM + 0.25, 0.4); sfx("impact-bass-2", SLAM, 0.55); sfx("fs_braam2", SLAM + 0.02, 0.3); sfx("fs_sub", SLAM, 0.3)
    sfx("fs_squeal", TURN, 0.45); sfx("fs_ratchet", TURN + 0.05, 0.28, 2.0, 0.5)
    # behind you
    sfx("heartbeat", L0("n16") - 0.2, 0.32, 3.2, 0.6); sfx("fs_breath", EYES - 0.6, 0.14, 1.4, 0.5); sfx("fs_riser", EYES - 2.0, 0.16, 2.0, 0.1)
    # vote – last jolt
    sfx("whoosh-cinematic", ENDCARD - 0.3, 0.35); sfx("fs_braam2", ENDCARD, 0.26)
    sfx("fs_hitwhoosh", wt("n17", "A:") - 0.69, 0.26); sfx("fs_hitwhoosh", wt("n17", "B:") - 0.69, 0.26)
    sfx("fs_riser", JOLT - 2.0, 0.22, 2.0, 0.1); sfx("fs_braam", JOLT - 0.22, 0.4); sfx("impact-bass-1", JOLT, 0.55); sfx("glitch", JOLT, 0.3); sfx("fs_sub", JOLT + 0.42, 0.28)
    for a, *_ in STAMPS: sfx("fs_whoosh", a - 0.25, 0.4); sfx("impact-bass-1", a, 0.4)
    for p in PUNCH: sfx("fs_woosh", p - 0.35, 0.16)
    for s in SCENES[1:]: sfx("whoosh2", s["s"] - 0.1, 0.14)

def radio_voice(seg, lo=330, hi=3200, drive=2.6, noise=0.01):   # the Tag-3 broadcast, now coming out of the transmitter down here
    rms0 = np.sqrt(np.mean(seg ** 2)) + 1e-9; y = bp(seg, lo, hi, 4); y = np.tanh(drive * y / (np.max(np.abs(y)) + 1e-9)); y = bp(y, lo, hi, 2)
    return y * (rms0 / (np.sqrt(np.mean(y ** 2)) + 1e-9)) * 1.06 + hp(RNG.standard_normal(len(seg)), 2500) * noise
def tunnel_whisper(seg):   # close whisper with a little tunnel tail
    rms0 = np.sqrt(np.mean(seg ** 2)) + 1e-9; y = hp(seg, 140); out = y.copy()
    for d_ms, k in ((70, 0.25), (150, 0.14), (260, 0.07)):
        d = int(d_ms / 1000 * SR); out[d:] += k * lp(y, 2500)[:-d]
    return out * (rms0 / (np.sqrt(np.mean(out ** 2)) + 1e-9)) * 1.05

def voice_eq():
    src = os.path.join(HERE, "assets", "audio", "voice.wav"); out = os.path.join(HERE, "assets", "audio", "voice_eq.wav")
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-loglevel", "error", "-i", src, "-af", "acompressor=threshold=-30dB:ratio=3.5:attack=4:release=140:makeup=2.2,equalizer=f=140:t=q:w=1:g=1.5,equalizer=f=3200:t=q:w=1.2:g=1.8,aecho=0.8:0.4:35:0.08,alimiter=limit=0.95:level=false",
                    "-ar", str(SR), "-ac", "1", out], check=True)
    v, vsr = sf.read(out, dtype="float32"); v = v.astype(np.float64); assert vsr == SR
    for lid, fn in (("r01", radio_voice), ("c01", tunnel_whisper)):
        a, b = int((L0(lid) - 0.05) * SR), int((L1(lid) + 0.3) * SR); f = int(0.03 * SR); w = np.ones(b - a); w[:f] = np.linspace(0, 1, f); w[-f:] = np.linspace(1, 0, f)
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
    # orchestral suspense (Freesound 387223 / 387221, CC0): loop 1 from Tag 105 into the tunnel, loop 3 from the transmitter to the end
    m1 = MB.load(os.path.join(HERE, "assets", "music", "suspense1.mp3")); m3 = MB.load(os.path.join(HERE, "assets", "music", "suspense3.mp3"))
    def lay(x, src0, dst0, dur, g, fi=0.8, fo=1.2):
        seg = x[int(src0 * SR):int((src0 + dur) * SR)].astype(np.float64).copy(); L = len(seg)
        e = np.ones(L); fi_, fo_ = int(fi * SR), int(fo * SR); e[:fi_] = np.linspace(0, 1, fi_); e[-fo_:] *= np.linspace(1, 0, fo_); add(music, seg * e, dst0, g)
    lay(m1, 0.0, CUTA, L0("n11") - CUTA + 0.6, 0.55, 0.3, 0.9)
    lay(m3, 0.0, L0("n11") - 0.6, DUR - L0("n11") + 1.0, 0.55, 1.0, 1.5)
    drone = (np.sin(2 * np.pi * 55 * t) + 0.6 * np.sin(2 * np.pi * 55.4 * t) + 0.45 * np.sin(2 * np.pi * 82.4 * t + np.sin(2 * np.pi * 0.09 * t))) * 0.05
    music += drone * (0.5 + ramp(0, REW[0], 0.3) + 0.5 * ramp(L0("n15"), ENDCARD, 0.5))
    hi = (np.sin(2 * np.pi * 1760 * t) + np.sin(2 * np.pi * 1771 * t)) * 0.004 * (ramp(SPIN, REW[0], 0.2) + ramp(L0("n16"), ENDCARD, 0.6)); music += hi
    pulse(music, L0("n05"), L0("n08"), 0.3, 0.05); pulse(music, L0("n11"), L0("n14"), 0.27, 0.045)
    for a, b in ((L0("n07"), L1("n07") + 0.4), (L0("n14"), wt("n14", "Darauf"))):   # Kevin's pluck motif
        k = 0; seq = [523.25, 659.25, 783.99, 659.25]; tt = a
        while tt < b: add(music, pluck(seq[k % 4]), tt, 0.035); tt += 0.25; k += 1
    # silence where it hurts: "niemand", the chalk, before the whisper
    cut = np.ones(n); cut[int((wt("n03", "niemand") - 0.1) * SR):int((L0("n04") + 0.3) * SR)] = 0.2; cut[int(L0("n10") * SR):int(L1("n10") * SR)] = 0.35
    cut[int((L0("n16") + 0.2) * SR):int((L1("c01") + 0.2) * SR)] = 0.08; cut[int((SLAM - 0.05) * SR):int((SLAM + 0.5) * SR)] = 0.3
    music *= lp(cut, 6)
    cache = {}
    for f, st, vol, dur, fade in SFX:
        clip = load_sfx(f, cache)
        if st < 0: clip = clip[int(-st * SR):]; st = 0.0
        MB.place(fx, clip, st, vol, dur, fade)
    for fn, t0, g in SYN: add(sy, fn(), t0, g)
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
    js = "\n".join(open(os.path.join(HERE, p)).read() for p in ("work/_prims.js", "work/_base.js", "work/_bunker.js", "work/_scenes.js", "work/_scenes28.js", "work/_scenes30.js", "work/_render.js"))
    D_ = dict(SCENES=SCENES, CAPG=CAPG, DAYS=DAYS, RES=RES, STAMPS=STAMPS, CARDS=CARDS, QUAKES=QUAKES, PUNCH=PUNCH, FLASHES=FLASHES, REW=REW, OVL=OVL, SPK=SPK, SPKL=SPKL, DEPTH=DEPTH, DWIN=DWIN)
    consts = "".join(f"const {k} = {json.dumps(v, ensure_ascii=False)};\n" for k, v in D_.items())
    consts += (f"const ENDCARD = {ENDCARD};\nconst ENDHOLD = {ENDHOLD};\nconst HUDIN = {HUDIN};\nconst CUT1 = {CUT1};\nconst SEL = {SEL};\nconst P2S = {P2S};\nconst CUTA = {CUTA};\n"
               f"const DUR = {DUR};\nconst COVER = {'true' if COVER else 'false'};\nconst COVER_T = {COVER_T};\nconst TIMER = [];\nconst TWIN = [-1, -1, -1];\nconst MORSE = {{\"a\": -9, \"b\": -9, \"s\": []}};\n")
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
    <div class="fp" style="font-family:Montserrat;font-weight:900">ÄÖÜß TAG KEVIN „“ −</div><div class="fp" style="font-family:Montserrat;font-weight:800">100 Tage im Bunker</div><div class="fp" style="font-family:Montserrat;font-weight:700">Rückblende</div>
    <div class="fp" style="font-family:Montserrat;font-weight:600">Wasser</div><div class="fp" style="font-family:'JetBrains Mono';font-weight:700">TAG 105 ◀◀ −20 M</div><div class="fp" style="font-family:Caveat;font-weight:700">KEVIN Durchsage – Tag 3</div>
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
    <title>Folge 30 – 100 Tage im Bunker, Teil 3 (A: Luke auf)</title>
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
