"""Folge 20 – Talent. Obsession. Discipline. (English, music + sound only, after the user's reference "The alarm rang for all three.")
Gym version: the bar waited for all three; only one picked it up every day. Canvas world (stepped 3D gym, white stick figures) + one mixed audio bed.
Run with the uv venv:  /home/user/venvs/cb/bin/python build_hf.py [--no-audio] [--cover]
"""
import json, math, os, sys
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "pipeline"))
import mixbed as MB  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
COVER = "--cover" in sys.argv
F = lambda v: f"{v:.3f}"
DUR = 53.5
COVER_T = 47.0
WHITE = "rgba(255,255,255,A)"; GOLD = "rgba(255,225,150,A)"
def S(x, y, z): return {"sum": 1, "o": [x, y, z]}
def F2(x, y, z, i=2): return {"f": i, "o": [x, y, z]}
W0 = ([-13.22, 13.4, -15.46], [1.48, 2.9, 4.24])

# ---------------------------------------------------------------- story schedule (gym days 1-4, then the hill behind the golden door)
WORLDS = [[0, "hill"], [2.15, "gym"], [25.7, "hill"]]
EV = dict(hookEnd=2.85, rw0=0.9, labelsOff=48.8, flagsOff=42.6, namePop=[3.0, 3.45, 3.9], walkFade=999,
          rings=[5.0, 11.9, 16.1, 21.9], lightning=[],
          door=[[0, 1], [2.15, 1], [2.6, 0], [21.8, 0], [22.4, 1], [DUR, 1]],
          drops=[[18.75, 1, 0.48, 0.06]], burnout=19.0, injured=[19.05, 25.6], burned=[30.6, 34.4], shock=[], rays=[[0, 0]],
          others=[[0, 1], [31.0, 1], [32.0, 0], [DUR, 0]],
          goldBurst=[[0, 1], [0.9, 1], [1.4, 0.3], [45.1, 0.3], [45.45, 1.6], [46.8, 1.0], [DUR, 1.0]], goldBooms=[0.02, 45.4])
DAYS = [[0, 365, 365, 0], [0.9, 365, 1, 1.8], [11.6, 1, 2, 0], [15.8, 2, 3, 0], [21.6, 3, 4, 0], [25.9, 4, 9, 0.4],
        [31.5, 9, 48, 0.45], [34.5, 48, 120, 0.45], [37.5, 120, 280, 0.45], [40.5, 280, 365, 0.6]]
SKY = [[0, "dawn"], [0.9, "dawn"], [2.15, "night"], [4.4, "day"], [11.6, "night"], [11.85, "rain"], [15.8, "snow"], [21.6, "night"],
       [25.7, "dusk"], [28.0, "day"], [31.5, "night"], [34.5, "rain"], [37.5, "snow"], [40.5, "dawn"]]
SEAT = [-3.4 + 0.6 * 0.62, 2.4 - 0.8 * 0.62]
FIG = [
    [[0, 2.15, "hspot", {"rock": True, "seat": True, "pose": "phone", "head": [0.6, -0.8]}], [2.15, 2.8, "move", {"from": "sleep", "to": "sit"}],
     [2.8, 5.5, "sit"], [5.5, 6.0, "up"], [6.0, 7.9, "lift", {"n": 2}], [7.9, 8.4, "down", {"to": "phone"}], [8.4, 12.1, "sit", {"phone": True}],
     [12.1, 12.7, "move", {"from": "phone", "to": "sleep"}], [12.7, 16.3, "sleep"], [16.3, 16.8, "move", {"from": "sleep", "to": "sit"}], [16.8, 17.3, "up"],
     [17.3, 18.6, "selfie", {"flash": 18.0}], [18.6, 19.1, "down", {"to": "phone"}], [19.1, 22.0, "sit", {"phone": True}], [22.0, 22.5, "move", {"from": "phone", "to": "sleep"}], [22.5, 25.7, "sleep"],
     [25.7, 27.4, "hspot", {"at": [-1.3, 1.2], "pose": "stand", "head": [0.2, 1]}], [27.4, 28.9, "hgo", {"from": [-1.3, 1.2], "to": SEAT}],
     [28.9, 29.4, "hspot", {"rock": True, "seat": True, "from": "stand", "pose": "phone", "head": [0.6, -0.8]}], [29.4, DUR, "hspot", {"rock": True, "seat": True, "pose": "phone", "head": [0.6, -0.8]}]],
    [[0, 2.15, "hspot", {"s": 0.06, "side": 0.9, "pose": "hurt", "head": [0, -1]}], [2.15, 2.8, "move", {"from": "hurt", "to": "sit"}],
     [2.8, 5.2, "sit"], [5.2, 5.5, "up"], [5.5, 8.6, "lift", {"n": 6, "frantic": True, "sweat": 0.6}], [8.6, 9.1, "stand"], [9.1, 10.8, "lift", {"n": 3, "frantic": True, "sweat": 0.7}],
     [10.8, 11.2, "down"], [11.2, 12.0, "sit"], [12.0, 12.3, "up"], [12.3, 12.8, "stand"], [12.8, 15.3, "lift", {"n": 5, "frantic": True, "shake": 0.5, "sweat": 0.9}],
     [15.3, 15.7, "down"], [15.7, 16.3, "sit"], [16.3, 16.6, "up"], [16.6, 17.4, "stand"], [17.4, 19.4, "fail", {"drop": 18.75}], [19.4, 25.7, "hurt"],
     [25.7, 27.6, "hspot", {"s": 0.03, "side": 0.9, "pose": "stand", "head": [0, 1]}], [27.6, 29.4, "hwalk", {"s0": 0.03, "s1": 0.36, "run": True, "side": 0.9}],
     [29.4, 30.5, "htumble", {"s0": 0.36, "s1": 0.06, "side": 0.9}], [30.5, DUR, "hspot", {"s": 0.06, "side": 0.9, "pose": "hurt", "head": [0, -1]}]],
    [[0, 2.15, "sover"], [2.15, 2.8, "rewind"], [2.8, 5.6, "sit"], [5.6, 6.2, "up"], [6.2, 10.9, "lift", {"n": 3, "shake": 1.0, "sweat": 0.8}], [10.9, 11.4, "down"],
     [11.4, 12.2, "sit"], [12.2, 12.8, "up"], [12.8, 12.9, "stand"], [12.9, 15.4, "lift", {"n": 2, "shake": 0.7, "sweat": 0.6}], [15.4, 15.9, "down"], [15.9, 16.5, "sit"],
     [16.5, 17.1, "up"], [17.1, 17.2, "stand"], [17.2, 21.0, "lift", {"n": 3, "shake": 0.5, "sweat": 0.5}], [21.0, 22.3, "stand"], [22.3, 25.7, "walk", {"speed": 1.4}],
     [25.7, 28.0, "hspot", {"s": 0.02, "side": -0.3, "pose": "stand", "head": [0, 1]}], [28.0, 31.5, "hwalk", {"s0": 0.02, "s1": 0.13, "side": -0.3}],
     [31.5, 34.5, "hwalk", {"s0": 0.2, "s1": 0.31}], [34.5, 37.5, "hwalk", {"s0": 0.41, "s1": 0.51}], [37.5, 40.5, "hwalk", {"s0": 0.67, "s1": 0.79}],
     [40.5, 42.8, "hwalk", {"s0": 0.9, "s1": 1.0}], [42.8, 43.6, "sstand"], [43.6, 45.4, "sclean"], [45.4, DUR, "sover", {"shake": 0.15}]],
]
KG = [[[0, 60]],
      [[0, 140], [2.4, 60], [8.7, 70], [8.9, 80], [12.4, 90], [12.6, 100], [16.7, 120], [16.9, 130], [17.1, 140]],
      [[0, 180], [2.2, 150], [2.35, 120], [2.5, 100], [2.6, 80], [2.7, 60], [12.8, 62.5], [17.1, 65], [40.0, 60], [42.9, 100], [43.15, 140], [43.4, 180]]]
FADE = [[[0, 0.35], [2.0, 0.35], [2.6, 1], [25.7, 1], [29, 0.9], [31.5, 0.6], [37, 0.4], [DUR, 0.35]],
        [[0, 0.35], [2.0, 0.35], [2.6, 1], [25.7, 1], [30.6, 1], [33, 0.6], [37, 0.4], [DUR, 0.35]], [[0, 1], [DUR, 1]]]
BULK = [[[0, 1]], [[0, 1]], [[0, 1.5], [2.15, 1.5], [2.7, 1.0], [25.7, 1.0], [28, 1.05], [31.5, 1.15], [34.5, 1.25], [37.5, 1.38], [40.5, 1.5], [DUR, 1.5]]]
GLOW = [[[0, 0]], [[0, 0], [2.2, 0], [2.8, 0.7], [18.7, 0.9], [18.95, 0], [27.5, 0], [27.7, 0.8], [29.4, 0.8], [29.6, 0], [DUR, 0]],
        [[0, 1.0], [2.6, 0.55], [40.5, 0.7], [45.4, 1.0], [DUR, 1.0]]]
LIGHTS = [[[0, 0], [2.8, 0.6], [8.4, 0.6], [9.4, 0.25], [22, 0.25], [23, 0.05], [DUR, 0.05]],
          [[0, 0], [2.8, 0.6], [19, 0.6], [20, 0.15], [DUR, 0.15]], [[0, 1], [2.6, 0.6], [DUR, 0.7]]]
OB = [-3.9, 4.6, -1.9]; DL = [-3.6, 1.2, -3.9]; WIDE = ([-12.0, 12.4, -14.3], [1.48, 2.8, 4.2])
CAMK = [
    [0.0, S(2.2, 0.5, 4.3), S(0, 1.55, 0), 46, "lin"], [0.9, S(-2.2, 0.8, 4.0), S(0, 1.6, 0), 44, "in"],
    [1.45, [-9, 24, 50], [0, 7, 16], 50, "lin"], [1.95, [1.6, 2.4, 6.5], [0, 1.4, -0.6], 46, "out"], [2.15, [1.6, 2.4, 6.5], [0, 1.4, -0.6], 46, "out"],
    [2.15, [-2.0, 1.8, -0.6], [-2.6, 1.3, 2.2], 44, "out"], [2.85, W0[0], W0[1], 27], [4.4, [-11.6, 11.9, -13.6], [1.45, 2.7, 4.2], 27],
    [6.4, [-11.0, 11.2, -14.0], [1.4, 2.6, 4.2], 27], [7.1, OB, [1.0, 2.2, 3.75], 34], [8.3, [-3.5, 4.3, -1.5], [1.0, 2.1, 3.75], 34],
    [9.0, DL, [0.35, 1.0, 0.2], 38], [10.6, [-3.2, 1.0, -3.5], [0.35, 1.05, 0.2], 38], [11.6, WIDE[0], WIDE[1], 27],
    [15.6, [8.0, 10.5, -15.0], [0.8, 2.4, 4.0], 28], [16.6, [-9.0, 9.0, -11.0], [1.0, 2.2, 3.8], 30], [17.5, [-9.0, 9.0, -11.0], [1.0, 2.2, 3.8], 30, "out"],
    [17.9, [-2.6, 3.4, -0.6], [1.0, 2.0, 3.75], 38, "lin"], [19.6, [-2.0, 3.0, 0.4], [1.0, 1.7, 3.75], 40], [20.4, [-2.0, 3.0, 0.4], [1.0, 1.7, 3.75], 40],
    [21.4, WIDE[0], WIDE[1], 27], [22.4, [-11.0, 11.0, -13.0], [0.5, 2.2, 3.0], 28], [23.4, [1.4, 2.6, -4.4], [-2.6, 1.2, 2.2], 42, "in"],
    [25.65, [-2.3, 1.6, 0.9], [-2.6, 1.3, 3.0], 50],
    [25.7, [1.6, 2.2, -0.4], [0, 4.6, 16], 54], [26.8, [1.2, 3.2, 0.4], [0, 5.5, 16], 50], [28.2, [-24, 18, -26], [0, 7, 18], 46],
    [28.9, F2(-5, 3, -3, 1), F2(0, 0.8, 0, 1), 40, "lin"], [30.6, F2(-5, 3.2, -2.4, 1), F2(0, 0.6, 0, 1), 40], [31.45, F2(-4.5, 2.2, -3.5), F2(0, 1.2, 1), 42],
    [31.5, F2(-1.6, 0.3, 3.0), F2(0, 1.7, 0), 52, "lin"], [34.5, F2(-2.2, 0.6, 2.4), F2(0, 1.6, 0), 52],
    [34.5, F2(3, 13, -7), F2(0, 0, 2), 50, "lin"], [37.5, F2(2, 16, -9), F2(0, 0, 2), 50],
    [37.5, F2(-4.4, 1.5, 1.0), F2(0, 1.2, 0.3), 42, "lin"], [40.5, F2(-4.0, 1.3, 1.8), F2(0, 1.2, 0.5), 42],
    [40.5, F2(0.9, 1.8, -5.4), F2(0, 2.6, 6), 52, "lin"], [42.8, F2(0.6, 1.5, -4.6), F2(0, 2.6, 6), 52],
    [42.8, S(2.8, 0.8, 4.6), S(0, 1.35, 0), 44, "lin"], [45.4, S(2.2, 0.5, 4.0), S(0, 1.6, 0), 46, "lin"], [46.5, S(-0.6, 0.6, 4.4), S(0, 1.6, 0), 46, "lin"],
    [47.6, S(-3.3, 0.9, 3.3), S(0, 1.6, 0), 46], [50.0, S(-6, 6.5, 11), S(0, 1.0, 0), 40], [DUR, S(-6.6, 7.2, 12), S(0, 1.0, 0), 40]]
ROLL = [[0, -4], [0.9, 3], [1.45, -8], [2.1, 0], [17.8, 0], [17.95, -6], [20.3, -6], [21.0, 0], [45.4, 0], [46.0, 3], [48, 0], [DUR, 0]]
PUNCH = [[0.02, 0.14], [3.0, 0.06], [3.45, 0.06], [3.9, 0.06], [18.98, 0.1], [25.7, 0.08], [31.5, 0.05], [34.5, 0.05], [37.5, 0.05], [40.5, 0.06],
         [42.9, 0.04], [43.15, 0.05], [43.4, 0.06], [45.4, 0.16], [49.5, 0.06]]
SHAKES = [[0.0, 0.6, 20], [18.98, 0.5, 16], [30.5, 0.3, 8], [45.4, 0.8, 24]]
FLASHES = [[0.0, 0.8, GOLD], [2.15, 0.9, "rgba(255,240,210,A)"], [18.98, 0.4, "rgba(255,30,40,A)"], [25.6, 1.0, GOLD], [45.4, 0.9, GOLD], [49.5, 0.3, GOLD]]
TEXTS = [[3.0, "THE BAR WAITED FOR ALL THREE.", "l1", 25.4], [26.2, "THE TOP WAITED FOR ALL THREE.", "l1", None], [46.2, "ONE PICKED IT UP EVERY DAY.", "l2", None], [49.5, "PICK IT UP.", "l3", None]]

# ---------------------------------------------------------------- audio
SR = MB.SR
RNG = np.random.default_rng(20)
def T(n): return np.arange(n) / SR
def lp(x, fc, o=2): return sosfilt(butter(o, fc, "low", fs=SR, output="sos"), x)
def hp(x, fc, o=2): return sosfilt(butter(o, fc, "high", fs=SR, output="sos"), x)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], "band", fs=SR, output="sos"), x)
def mid(n): return 440 * 2 ** ((n - 69) / 12)
def add(buf, x, t0, g=1.0):
    i0 = int(max(0, t0) * SR); L = min(len(x), len(buf) - i0)
    if L > 0: buf[i0:i0 + L] += x[:L] * g
def pluck(f, dur=1.4, bright=1.0):
    t = T(int(dur * SR)); s = np.zeros_like(t)
    for h, a in [(1, 1), (2, 0.45 * bright), (3, 0.18 * bright), (4, 0.08 * bright)]: s += a * np.exp(-t * (2.2 + h * 1.2)) * np.sin(2 * np.pi * f * h * t)
    return s * np.minimum(1, t / 0.004)
def pad(freqs, dur, att=0.6, rel=0.8):
    t = T(int(dur * SR)); s = np.zeros_like(t)
    for f in freqs:
        for d in (-0.3, 0.3): s += np.sign(np.sin(2 * np.pi * (f + d) * t)) * 0.25 + np.sin(2 * np.pi * (f + d) * t)
    s = lp(s, 1400) / max(1, len(freqs)); env = np.minimum(1, t / att) * np.minimum(1, (dur - t) / rel); return s * np.clip(env, 0, 1)
def kick(g=1.0):
    t = T(int(0.45 * SR)); f = 45 + 110 * np.exp(-t * 28); ph = 2 * np.pi * np.cumsum(f) / SR; return (np.sin(ph) * np.exp(-t * 7) + 0.3 * lp(RNG.standard_normal(len(t)), 900) * np.exp(-t * 60)) * g
def snare(g=1.0):
    t = T(int(0.3 * SR)); return (bp(RNG.standard_normal(len(t)), 1200, 7000) * np.exp(-t * 16) * 0.7 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 22) * 0.5) * g
def hat(g=1.0):
    t = T(int(0.07 * SR)); return hp(RNG.standard_normal(len(t)), 7000) * np.exp(-t * 70) * 0.35 * g
def tom(f=95, g=1.0):
    t = T(int(0.7 * SR)); ff = f * (1 + 0.6 * np.exp(-t * 18)); return np.sin(2 * np.pi * np.cumsum(ff) / SR) * np.exp(-t * 5) * g
def clank(f0=310, g=1.0, dur=0.9):
    t = T(int(dur * SR)); s = np.zeros_like(t)
    for r, a, d in [(1, 1, 0.35), (2.71, 0.6, 0.22), (5.18, 0.35, 0.12), (8.3, 0.2, 0.07)]: s += a * np.exp(-t / d) * np.sin(2 * np.pi * f0 * r * t)
    s += bp(RNG.standard_normal(len(t)), 1500, 8000) * np.exp(-t * 60) * 0.8; return s * g * 0.5
def thunk(g=1.0):
    t = T(int(0.5 * SR)); f = 60 + 90 * np.exp(-t * 30); return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) + lp(RNG.standard_normal(len(t)), 600) * np.exp(-t * 25) * 0.6) * g
def boom(g=1.0, dur=2.5):
    t = T(int(dur * SR)); f = 30 + 70 * np.exp(-t * 6); return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.6) + lp(RNG.standard_normal(len(t)), 300) * np.exp(-t * 4) * 0.5) * g
def beeps(g=1.0):   # gym timer: beep beep beep beeeep
    out = np.zeros(int(1.2 * SR))
    for k, (st, d, f) in enumerate([(0, 0.09, 1760), (0.22, 0.09, 1760), (0.44, 0.09, 1760), (0.66, 0.38, 2093)]):
        t = T(int(d * SR)); s = (np.sign(np.sin(2 * np.pi * f * t)) * 0.4 + np.sin(2 * np.pi * f * t)) * np.minimum(1, t / 0.004) * np.minimum(1, (d - t) / 0.01); add(out, lp(s, 6000), st)
    return out * g
def tickroll(t0, t1, n, g=0.25):
    out = []
    for k in range(n):
        u = k / max(1, n - 1); out.append((t0 + (t1 - t0) * (1 - (1 - u) ** 1.6), g))
    return out
def tick(g=1.0):
    t = T(int(0.03 * SR)); return hp(RNG.standard_normal(len(t)), 3000) * np.exp(-t * 200) * g

SFX = []
def sfx(f, t0, vol=0.4, dur=None, fade=0.0): SFX.append((f, round(max(0, t0), 3), vol, dur, fade))
SYN = []   # synthesised events (callable, t, gain)
def syn(fn, t0, g=1.0): SYN.append((fn, t0, g))
STG = [0.6, 0.8, 1.0]   # back stations sound a bit further away

def rep_times(seg):
    t0, t1, kind, o = (seg + [{}])[:4]; d = t1 - t0; a = min(0.35, d * 0.15); z = a; n = o.get("n", 1); mid_ = d - a - z
    return [(t0 + a + (k + 0.42) * mid_ / n, t0 + a + (k + 0.9) * mid_ / n) for k in range(n)], t0 + a
def land_of(td, v0): return td + math.sqrt(max(0, 2 * (v0 - 0.225) / 9.8))
def shimmer(dur=1.6, base=1760):
    t = T(int(dur * SR)); s = np.zeros_like(t)
    for k, r in enumerate([1, 1.5, 2, 2.5, 3, 4]):
        st = k * 0.05; tt = np.clip(t - st, 0, None); s += np.sin(2 * np.pi * base * r * tt) * np.exp(-tt * 3.5) * (t >= st) * (0.5 / (1 + k * 0.3))
    return s
def step(g=1.0):
    t = T(int(0.12 * SR)); return (bp(RNG.standard_normal(len(t)), 250, 1800) * np.exp(-t * 45) * 0.7 + np.sin(2 * np.pi * 110 * t) * np.exp(-t * 40) * 0.3) * g
def plan_sfx():
    # hook: gold stinger on frame 1, rewind flight down the hill, through the door into the dark gym
    syn(lambda: boom(1.0, 2.5), 0.0, 0.9); sfx("impact-bass-2", 0.0, 0.7); syn(lambda: shimmer(1.8), 0.02, 0.35); sfx("sparkle", 0.05, 0.4)
    sfx("rewind", 0.9, 0.5, 1.25, 0.1); sfx("whoosh-cinematic", 1.15, 0.35, 1.0, 0.3); sfx("whoosh", 1.85, 0.4); sfx("whoosh2", 2.08, 0.4); sfx("glitch", 2.15, 0.3)
    syn(lambda: boom(0.7, 1.4), 2.15, 0.5)
    for tt, g in tickroll(0.9, 2.7, 30, 0.2): syn(lambda: tick(1.0), tt, g)
    for tp in EV["namePop"]: sfx("whoosh2", tp - 0.08, 0.3); sfx("impact-bass-1", tp, 0.32)
    for t0, txt, kind, _ in TEXTS:
        if kind == "l1":
            for k in range(len(txt)):
                if txt[k] != " ": syn(lambda: tick(1.0), t0 + k * 0.032, 0.06)
    for r in EV["rings"]: syn(lambda: beeps(1.0), r, 0.26)
    # gym reps + plates
    for i, segs in enumerate(FIG):
        for seg in segs:
            if seg[2] == "lift":
                reps, ts = rep_times(seg); syn(lambda: thunk(0.6), ts, 0.25 * STG[i])
                for top, bot in reps: syn(lambda: clank(330 + 20 * i, 0.5, 0.5), top, 0.2 * STG[i]); syn(lambda: thunk(1.0), bot, 0.42 * STG[i]); syn(lambda: clank(250, 0.6, 0.6), bot, 0.16 * STG[i])
                if seg[3].get("frantic"): sfx("panting", seg[1] + 0.05, 0.2 * STG[i], 1.25, 0.3)
    for i, K in enumerate(KG):
        for tc, kg in K[1:]:
            if tc < 3 or 39 < tc < 42.5: continue
            gold = tc > 42.5
            syn(lambda g=gold: clank(200 if g else 300, 1.0, 1.2 if g else 0.8), tc, (0.6 if gold else 0.28) * STG[i]); syn(lambda: thunk(0.6), tc, 0.25 * STG[i])
            if gold: syn(lambda: shimmer(1.0, 1320 + 220 * (tc - 42.9) * 4), tc, 0.22); sfx("impact-bass-1", tc, 0.22 + 0.1 * (tc - 42.9) * 4)
    # Talent / Obsession in the gym
    sfx("notif", 8.45, 0.25); sfx("snore", 13.0, 0.12, 3.2, 0.6); sfx("shutter", 18.0, 0.4); sfx("notif", 19.2, 0.2)
    land = land_of(18.75, 0.48); sfx("heartfast", 17.5, 0.3, 1.3, 0.3); sfx("smash", land, 0.5); syn(lambda: boom(0.8, 1.6), land, 0.6); syn(lambda: clank(200, 1.0, 1.2), land, 0.55); sfx("impact-bass-1", land, 0.5); sfx("heartbeat", land + 0.3, 0.32, 3.0, 0.6)
    sfx("rainbed", 11.85, 0.14, 3.9, 0.6); sfx("wind", 15.8, 0.12, 5.6, 0.8)
    # golden door + walk through it
    sfx("revswell", 19.0, 0.25); syn(lambda: shimmer(2.2, 1320), 21.9, 0.3); sfx("sparkle", 22.1, 0.3)
    for k in range(8): syn(lambda: step(1.0), 22.4 + k * math.pi / 7.2, 0.3)
    sfx("whoosh-cinematic", 25.1, 0.4, 1.2, 0.4); sfx("impact-bass-2", 25.62, 0.55); syn(lambda: boom(0.9, 2.0), 25.62, 0.6); syn(lambda: shimmer(2.0, 1760), 25.65, 0.3)
    # hill
    for t0 in (25.7, 33.5, 41.3): sfx("wind", t0, 0.1, 7.8, 1.0)
    for seg in FIG[2]:
        if seg[2] == "hwalk":
            k = 0
            while seg[0] + k * math.pi / 7.2 < seg[1] - 0.1: syn(lambda: step(1.0), seg[0] + 0.1 + k * math.pi / 7.2, 0.25); k += 1
    k = 0
    while 27.6 + k * math.pi / 11 < 29.4: syn(lambda: step(1.0), 27.6 + k * math.pi / 11, 0.25); k += 1
    for k in range(7): syn(lambda: thunk(0.8), 29.45 + k * 0.15, 0.3)
    sfx("smash", 30.45, 0.35); syn(lambda: boom(0.6, 1.2), 30.45, 0.4); sfx("stamp", 30.6, 0.45); sfx("heartbeat", 30.8, 0.25, 2.6, 0.6)
    for t0, a, b, d in DAYS[5:]:
        sfx("whoosh2", t0 - 0.06, 0.3); syn(lambda: boom(0.5, 1.0), t0, 0.18)
        for tt, g in tickroll(t0, t0 + d, min(16, b - a), 0.18): syn(lambda: tick(1.0), tt, g)
    sfx("rain", 34.5, 0.2, 3.0, 0.4); sfx("wind", 37.5, 0.2, 3.0, 0.5)
    # summit
    sfx("whoosh", 44.4, 0.3); syn(lambda: clank(240, 1.0, 1.0), 44.6, 0.45); sfx("whoosh2", 45.05, 0.35)
    syn(lambda: boom(1.0, 3.0), 45.4, 1.0); sfx("impact-bass-2", 45.4, 0.75); sfx("riserhit", 45.35, 0.3, 1.2, 0.3); syn(lambda: shimmer(2.5, 1760), 45.42, 0.45); sfx("sparkle", 45.45, 0.5); sfx("cheer", 45.6, 0.3, 2.9, 1.0)
    syn(lambda: boom(0.9, 2.5), 49.5, 0.7); sfx("impact-bass-2", 49.5, 0.5); syn(lambda: shimmer(2.5, 1320), 49.52, 0.3)
    return land, 45.4

USE_TRACK = True
BEAT = 60 / 124
CH = [[62, 66, 69, 74], [61, 64, 69, 73], [59, 62, 66, 71], [59, 62, 67, 71]]   # D A Bm G
BASS = [38, 33, 35, 31]
LEAD = [[78, 81, 86, 81, 78, 81, 76, 78], [76, 81, 85, 81, 76, 81, 74, 76], [74, 78, 83, 78, 74, 78, 73, 74], [74, 79, 83, 79, 74, 79, 81, 83]]
def saw(f, n, ph=0.0): t = T(n); return 2 * ((f * t + ph) % 1.0) - 1
def supersaw(notes, dur, fc=4200, att=0.02, rel=0.25):
    n = int(dur * SR); s = np.zeros(n)
    for m in notes:
        for k, d in enumerate([-0.18, -0.08, 0, 0.08, 0.18]): s += saw(mid(m + d * 0.1), n, k * 0.137) * (0.6 if d else 1.0)
    s = hp(lp(s / (len(notes) * 4.2), fc, 2), 160); t = T(n); env = np.minimum(1, t / att) * np.clip((dur - t) / rel, 0, 1); return s * env
def lead_pluck(f, dur=0.45):
    n = int(dur * SR); t = T(n); s = np.zeros(n)
    for h in range(1, 9): s += np.sin(2 * np.pi * f * h * t) * np.exp(-t * (6 + h * 3.2)) / h
    s += 0.3 * np.sin(2 * np.pi * f * 2.001 * t) * np.exp(-t * 9)
    return s * np.minimum(1, t / 0.003)
def bass_note(f, dur):
    n = int(dur * SR); t = T(n); s = lp(saw(f, n), 380) * 0.6 + np.sin(2 * np.pi * f * t) * 0.7; return s * np.minimum(1, t / 0.005) * np.clip((dur - t) / 0.03, 0, 1)
def clap(g=1.0):
    t = T(int(0.25 * SR)); s = np.zeros_like(t)
    for k, d in enumerate([0, 0.011, 0.022]): s += bp(RNG.standard_normal(len(t)), 900, 5000) * np.exp(-np.clip(t - d, 0, None) * (60 if k < 2 else 14)) * (t >= d)
    return s * 0.6 * g
def crash(dur=2.0): t = T(int(dur * SR)); return hp(RNG.standard_normal(len(t)), 4000) * np.exp(-t * 2.2) * 0.35
def riser(dur):
    t = T(int(dur * SR)); u = t / dur; f = 300 + 2600 * u ** 2; s = bp(RNG.standard_normal(len(t)), 500, 7000) * u ** 2 * 0.25 + np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.05 * u; return s
def music(n):
    m = np.zeros(n); pads = np.zeros(n); kicks = []
    def K(tt, g=1.0): add(m, kick(1.0), tt, 0.36 * g); kicks.append(tt)
    def groove(t0, t1, level, full=True, four=True, lead=True, chordfc=4200):
        bar = 4 * BEAT; nb = int(math.ceil((t1 - t0) / bar))
        for b in range(nb):
            tb = t0 + b * bar; ci = b % 4
            if tb >= t1: break
            add(pads, supersaw(CH[ci], min(bar, t1 - tb) + 0.05, chordfc), tb, 0.8 * level)
            for k in range(8):
                tt = tb + k * BEAT / 2
                if tt >= t1: break
                if k % 2 == 1: add(m, bass_note(mid(BASS[ci]), BEAT / 2 - 0.02), tt, 0.2 * level)
                if lead: add(m, lead_pluck(mid(LEAD[ci][k])), tt, 0.32 * level)
                add(m, hat(1.0), tt, (0.42 if k % 2 else 0.28) * level)
            for q in range(4):
                tt = tb + q * BEAT
                if tt >= t1: break
                if four or q in (0, 2): K(tt, level)
                if full and q in (1, 3): add(m, clap(1.0), tt, 0.42 * level)
                if full: add(m, hp(RNG.standard_normal(int(0.18 * SR)), 6000) * np.exp(-T(int(0.18 * SR)) * 14) * 0.2, tt + BEAT / 2, level)
    def stab(tt, ci, g=1.0, dur=0.6): add(pads, supersaw(CH[ci], dur, 5000, 0.005, 0.4), tt, 0.9 * g)
    def piano_chords(t0, t1, level=1.0):
        bar = 4 * BEAT; b = 0
        while t0 + b * bar < t1:
            tb = t0 + b * bar; ci = b % 4
            for k in range(8):
                tt = tb + k * BEAT / 2
                if tt >= t1: break
                if k % 2 == 1 or k == 0:
                    for nn in CH[ci]: add(m, pluck(mid(nn), 0.9, 0.7), tt, 0.09 * level)
            add(m, bass_note(mid(BASS[ci]), bar * 0.95), tb, 0.18 * level); b += 1
    # hook stinger + rewind swell
    stab(0.0, 0, 1.3, 1.6); add(m, crash(2.4), 0.0, 1.0); K(0.0, 1.2)
    rc = crash(1.25)[::-1]; add(m, rc, 0.9, 0.9)
    # intro: name pops on D, A, Bm
    add(pads, pad([mid(50), mid(57), mid(62)], 1.6, 0.4, 0.4), 2.85, 0.5)
    for tp, ci in zip(EV["namePop"], [0, 1, 2]): stab(tp, ci, 1.0, 0.42); K(tp, 0.9); add(m, clap(1.0), tp, 0.3)
    add(m, riser(0.5), 3.9, 0.6)
    # groove A (gym days): half-time, then four on the floor
    piano_chords(4.4, 17.4, 1.0)
    for b in range(int((17.4 - 4.4) / BEAT)):
        tt = 4.4 + b * BEAT
        if tt < 11.6 and b % 2 == 0: K(tt, 0.7)
        elif tt >= 11.6: K(tt, 0.75)
        if tt >= 8.2 and b % 2 == 1: add(m, clap(1.0), tt, 0.22)
        add(m, hat(1.0), tt + BEAT / 2, 0.22)
    # injury: drop out to a pad + heartbeat feel, hopeful piano comes back
    add(pads, pad([mid(47), mid(54), mid(61), mid(64)], 4.2, 0.2, 1.0), 17.4, 0.45)
    for k, nn in enumerate([69, 71, 74, 76, 78, 76]): add(m, pluck(mid(nn), 1.4, 0.6), 19.8 + k * BEAT, 0.08)
    # build into the golden door: arps up, kicks, snare roll, riser, gap
    for k in range(int((25.55 - 21.6) / (BEAT / 4))):
        tt = 21.6 + k * BEAT / 4; ci = int((tt - 21.6) / (4 * BEAT)) % 4; nn = CH[ci][k % 4] + 12 * ((k // 4) % 2)
        add(m, lead_pluck(mid(nn), 0.25), tt, 0.05 + 0.07 * (tt - 21.6) / 4)
    for b in range(int((25.55 - 22.6) / BEAT)): K(22.6 + b * BEAT, 0.7)
    tt = 24.0
    while tt < 25.5:
        step = BEAT / 2 if tt < 24.8 else BEAT / 4 if tt < 25.2 else BEAT / 8; add(m, snare(1.0), tt, 0.12 + 0.2 * (tt - 24.0) / 1.5); tt += step
    add(m, riser(2.0), 23.55, 0.9)
    # drop: the hill reveal + climb
    groove(25.7, 40.5, 1.0); add(m, crash(2.5), 25.7, 1.0)
    for tc in (31.5, 34.5, 37.5): add(m, crash(1.6), tc, 0.8); add(m, crash(0.6)[::-1], tc - 0.6, 0.5)
    # breakdown + build to the summit lift
    add(pads, pad([mid(50), mid(57), mid(62), mid(66)], 4.9, 0.3, 0.6), 40.5, 0.5)
    for k in range(int((45.3 - 40.5) / (BEAT / 2))): add(m, pluck(mid(CH[(k // 8) % 4][k % 4] + 12), 0.8, 0.7), 40.5 + k * BEAT / 2, 0.06)
    for b in range(int((43.6 - 40.5) / BEAT)): K(40.5 + b * BEAT, 0.5)
    tt = 43.6
    while tt < 45.32:
        step = BEAT / 2 if tt < 44.4 else BEAT / 4 if tt < 44.9 else BEAT / 8; add(m, snare(1.0), tt, 0.12 + 0.22 * (tt - 43.6) / 1.7); tt += step
    add(m, riser(1.8), 43.55, 1.0)
    # final drop + "PICK IT UP" hit + outro
    groove(45.4, 49.5, 1.15, lead=True, chordfc=5200); add(m, crash(2.5), 45.4, 1.1)
    add(pads, pad([mid(50), mid(57), mid(62), mid(66), mid(69)], 4.2, 0.02, 2.6), 49.5, 0.7); stab(49.5, 0, 1.2, 2.2); add(m, crash(3.0), 49.5, 0.9); K(49.5, 1.2)
    for k, nn in enumerate([74, 78, 81, 86, 81, 78, 74, 78]): add(m, pluck(mid(nn), 1.2, 0.7), 50.2 + k * BEAT / 2, 0.06)
    # sidechain the pads to the kicks (pumping energy)
    env = np.ones(n)
    for kt in kicks:
        i0 = int(kt * SR); L = min(int(0.32 * SR), n - i0)
        if L > 0: env[i0:i0 + L] = np.minimum(env[i0:i0 + L], 1 - 0.65 * np.exp(-np.arange(L) / SR / 0.09))
    m += pads * env
    ir_t = T(int(1.6 * SR)); ir = RNG.standard_normal(len(ir_t)) * np.exp(-ir_t / 0.35); ir = lp(ir, 6000); ir /= np.sqrt(np.sum(ir ** 2))
    return m * 0.9 + fftconvolve(m, ir)[:n] * 0.16

# ---------------------------------------------------------------- real CC0 track, edited on its beats to the picture
# "Uplifting Dramatic Soundtrack - War Around Us" by MusicByMisterbates (Freesound #608811, CC0), ~99.4 BPM
TRACK = os.path.join(HERE, "assets", "music", "war_around_us_cc0.mp3")
TBEAT = 60 / 99.38
EDIT = [  # (video t0, video t1, track t0, mode)
    (0.0, 0.9, 85.26, "fwd"), (0.9, 2.15, 86.16, "rev2"), (2.85, 17.4, 6.91, "fwd"), (17.4, 21.6, 46.88, "fwd"),
    (21.6, 25.55, 4.85, "build"), (25.7, 45.33, 52.85, "fwd"), (45.4, 49.5, 82.27, "fwd"), (49.5, DUR + 0.5, 88.89, "fwd")]
def track_music(n):
    src = MB.load(TRACK); out = np.zeros(n); xf = int(0.04 * SR)
    for v0, v1, s0, mode in EDIT:
        L = int((v1 - v0) * SR)
        if mode == "rev2":
            a = int((s0 - 2 * (v1 - v0)) * SR); seg = src[a:int(s0 * SR)][::-1][::2].astype(float)
            seg = seg[:L] * np.linspace(1.0, 0.0, min(L, len(seg)))[:len(seg[:L])]
            seg = lp(seg, 3000)
        else:
            a = int(s0 * SR); seg = src[a:a + L].astype(float)
            if mode == "build":
                u = np.linspace(0, 1, len(seg)); seg = seg * (0.35 + 0.65 * u ** 1.5)
                seg = seg - lp(seg, 120) * 0.6
        seg = seg.copy(); f = min(xf, len(seg) // 4)
        if f: seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
        add(out, seg, v0, 1.0)
    return out
def build_fx(n):   # unpitched build-ups on the track's beat grid + crashes (no clashing notes)
    m = np.zeros(n)
    def roll(start, end, beat0):
        tt = start
        while tt < end:
            p = (tt - start) / (end - start); step = TBEAT / 2 if p < 0.45 else TBEAT / 4 if p < 0.78 else TBEAT / 8
            add(m, snare(1.0), tt, 0.1 + 0.22 * p); tt += step
    b0 = 21.6 + (6.66 - 4.85); k = 0
    while b0 + k * TBEAT < 25.5: add(m, kick(1.0), b0 + k * TBEAT, 0.3 + 0.03 * k); k += 1
    roll(23.41, 25.5, 23.41); add(m, riser(2.2), 23.3, 0.8)
    roll(43.55, 45.3, 43.55); add(m, riser(1.9), 43.4, 0.9)
    for tc, g in ((0.0, 1.0), (25.7, 1.0), (45.4, 1.1), (49.5, 0.8)): add(m, crash(2.4), tc, g)
    for tc in (31.5, 34.5, 37.5): add(m, crash(1.2), tc, 0.45)
    add(m, crash(1.25)[::-1], 0.9, 0.6)
    return m

def mix_bed():
    land, land2 = plan_sfx()
    n = int((DUR + 0.5) * SR); fx = np.zeros(n, np.float32); sy = np.zeros(n)
    cache = {}
    for f, st, vol, dur, fade in SFX:
        if f not in cache: cache[f] = MB.load(os.path.join(HERE, "assets", "sfx", f + ".mp3"))
        MB.place(fx, cache[f], st, vol, dur, fade)
    for fn, t0, g in SYN: add(sy, fn(), t0, g)
    mus = track_music(n) * 0.85 + build_fx(n) if USE_TRACK else music(n)
    bed = mus + sy + fx
    # glue compression: lift quiet stretches, tame loud ones (±7 dB, 0.4 s RMS)
    from scipy.ndimage import uniform_filter1d as _uf
    rms = np.sqrt(_uf(bed ** 2, int(0.4 * SR)) + 1e-9); ldb = 20 * np.log10(rms); gdb = np.clip((-17 - ldb) * 0.45, -7, 7); gdb = _uf(gdb, int(0.3 * SR))
    bed = bed * 10 ** (gdb / 20)
    # soft-knee limiter
    env = np.abs(bed); k = 0.6; over = env > k; gr = np.ones(n); gr[over] = (k + (env[over] - k) * 0.35) / env[over]
    gr = np.minimum.accumulate(gr[::-1])[::-1] if False else gr
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    gr = uniform_filter1d(minimum_filter1d(gr, int(0.01 * SR)), int(0.005 * SR))
    bed = bed * gr; bed[-int(0.6 * SR):] *= np.linspace(1, 0, int(0.6 * SR))
    peak = float(np.max(np.abs(bed))) or 1; bed *= 0.95 / peak
    sf.write(os.path.join(HERE, "assets", "audio", "bed.wav"), np.stack([bed, bed], 1).astype(np.float32), SR)
    print("  bed peak", round(peak, 3), "land", round(land, 3), round(land2, 3))

def world_file():
    js = "\n".join(open(os.path.join(HERE, p)).read() for p in ("work/_prims.js", "work/_engine.js", "work/_gym.js", "work/_hill.js", "work/_render.js"))
    D = dict(EV=EV, WORLDS=WORLDS, DAYS=DAYS, SKY=SKY, FIG=FIG, KG=KG, FADE=FADE, BULK=BULK, GLOW=GLOW, LIGHTS=LIGHTS, CAMK=CAMK, ROLL=ROLL, PUNCH=PUNCH, SHAKES=SHAKES, FLASHES=FLASHES, TEXTS=TEXTS)
    consts = "".join(f"const {k} = {json.dumps(v)};\n" for k, v in D.items()) + f"const DUR = {DUR};\nconst COVER = {'true' if COVER else 'false'};\nconst COVER_T = {COVER_T};\n"
    return f"""<template>
  <style>
  @font-face{{font-family:"Chakra Petch";font-weight:600;src:url("assets/fonts/ChakraPetch-SemiBold.ttf") format("truetype")}}
  @font-face{{font-family:"Chakra Petch";font-weight:700;src:url("assets/fonts/ChakraPetch-Bold.ttf") format("truetype")}}
  #root{{position:absolute;inset:0;overflow:hidden;background:#08080A}}
  #w-canvas{{position:absolute;left:0;top:0;width:1080px;height:1920px}}
  .fp{{position:absolute;left:0;top:0;opacity:0;font-size:20px;font-family:"Chakra Petch"}}
  </style>
  <div id="root" data-composition-id="world" data-width="1080" data-height="1920">
    <canvas id="w-canvas" width="1080" height="1920"></canvas>
    <div class="fp" style="font-weight:600">THE BAR WAITED</div><div class="fp" style="font-weight:700">DISCIPLINE 365 KG</div>
  </div>
  <script>
{consts}
{js}
  </script>
</template>
"""

def index_file():
    return f"""<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <title>Folge 20 – Talent. Obsession. Discipline.</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #08080A; }}
      #root {{ position: relative; width: 1080px; height: 1920px; overflow: hidden; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{F(DUR)}" data-width="1080" data-height="1920">
      <div id="world" data-composition-id="world" data-composition-src="compositions/world.html" data-start="0" data-duration="{F(DUR)}" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920" style="z-index:1"></div>
      <audio id="a-bed" class="clip" src="assets/audio/bed.wav" data-start="0" data-duration="{F(DUR)}" data-track-index="3" data-volume="1"></audio>
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
"""

if __name__ == "__main__":
    if "--no-audio" not in sys.argv and not COVER:
        mix_bed()
        have = {f.rsplit(".", 1)[0] for f in os.listdir(os.path.join(HERE, "assets", "sfx"))}
        missing = sorted({f for f, *_ in SFX if f not in have})
        if missing: raise SystemExit(f"missing sfx: {missing}")
    os.makedirs(os.path.join(HERE, "compositions"), exist_ok=True)
    open(os.path.join(HERE, "compositions", "world.html"), "w").write(world_file())
    open(os.path.join(HERE, "index.html"), "w").write(index_file())
    print("built", DUR, "s")
