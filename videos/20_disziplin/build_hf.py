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
DUR = 52.5
COVER_T = 44.4
CAMP = dict(e=[-13.22, 13.4, -15.46], t=[1.48, 2.9, 4.24], fov=27)

# ---------------------------------------------------------------- story schedule
EV = dict(hookEnd=2.1, rw0=1.0, labels=2.4, walkFade=49.6, hideL1=999,
          rings=[4.0, 12.0, 17.4, 23.3, 27.3, 30.6, 33.45, 36.05, 39.0],
          lightning=[23.4, 25.7],
          door=[[0, 0], [46.4, 0], [46.9, 1], [DUR, 1]],
          drops=[[19.95, 1, 0.48, 0.06], [46.0, 2, 2.12, 0.04]],
          burnout=20.05, injured=[20.1, 27.5], shock=[0.02, 42.7],
          rays=[[0, 0.8], [0.9, 0.8], [1.3, 0], [42.6, 0], [42.75, 1], [45.9, 1], [46.3, 0]],
          others=[[0, 1], [39.0, 1], [40.2, 0], [46.6, 0], [47.6, 1], [DUR, 1]])
DAYS = [[0, 365, 365, 0], [1.0, 365, 1, 1.05], [11.6, 1, 2, 0], [17.0, 2, 3, 0], [23.0, 3, 4, 0], [27.0, 4, 9, 0.45],
        [30.4, 9, 48, 0.5], [33.4, 48, 120, 0.5], [36.0, 120, 280, 0.5], [38.6, 280, 365, 0.6]]
SKY = [[0, "dawn"], [1.0, "night"], [1.18, "day"], [1.36, "rain"], [1.54, "snow"], [1.72, "day"], [1.9, "night"],
       [3.4, "day"], [11.5, "night"], [11.8, "rain"], [17.0, "snow"], [23.0, "storm"], [27.0, "rain"], [30.4, "night"], [33.4, "day"], [36.0, "snow"], [38.6, "dawn"]]
FIG = [
    [[0, 1.0, "sleep"], [1.0, 2.1, "move", {"from": "sleep", "to": "sit"}], [2.1, 4.6, "sit"], [4.6, 5.2, "up"], [5.2, 7.4, "lift", {"n": 2}],
     [7.4, 8.0, "down", {"to": "phone"}], [8.0, 12.2, "sit", {"phone": True}], [12.2, 12.8, "move", {"from": "phone", "to": "sleep"}], [12.8, 17.6, "sleep"],
     [17.6, 18.1, "move", {"from": "sleep", "to": "sit"}], [18.1, 18.6, "up"], [18.6, 20.0, "selfie", {"flash": 19.3}], [20.0, 20.6, "down", {"to": "phone"}],
     [20.6, 23.5, "sit", {"phone": True}], [23.5, 24.0, "move", {"from": "phone", "to": "sleep"}], [24.0, DUR, "sleep"]],
    [[0, 1.0, "sad"], [1.0, 2.1, "move", {"from": "sad", "to": "sit"}], [2.1, 4.3, "sit"], [4.3, 4.6, "up"], [4.6, 8.5, "lift", {"n": 7, "frantic": True, "sweat": 0.6}],
     [8.5, 9.1, "stand"], [9.1, 10.9, "lift", {"n": 3, "frantic": True, "sweat": 0.7}], [10.9, 11.3, "down"], [11.3, 12.1, "sit"], [12.1, 12.4, "up"], [12.4, 12.9, "stand"],
     [12.9, 16.0, "lift", {"n": 6, "frantic": True, "shake": 0.5, "sweat": 0.9}], [16.0, 16.5, "down"], [16.5, 17.6, "sit"], [17.6, 17.9, "up"], [17.9, 18.6, "stand"],
     [18.6, 20.6, "fail", {"drop": 19.95}], [20.6, 27.7, "hurt"], [27.7, 28.3, "move", {"from": "hurt", "to": "stand"}], [28.3, 28.9, "stand"],
     [28.9, 29.5, "down", {"to": "sad"}], [29.5, DUR, "sad"]],
    [[0, 1.0, "over"], [1.0, 2.1, "rewind"], [2.1, 4.9, "sit"], [4.9, 5.6, "up"], [5.6, 10.6, "lift", {"n": 3, "shake": 1.0, "sweat": 0.8}], [10.6, 11.2, "down"],
     [11.2, 12.3, "sit"], [12.3, 12.9, "up"], [12.9, 13.0, "stand"], [13.0, 16.3, "lift", {"n": 2, "shake": 0.7, "sweat": 0.6}], [16.3, 16.9, "down"], [16.9, 17.8, "sit"],
     [17.8, 18.4, "up"], [18.4, 18.5, "stand"], [18.5, 22.4, "lift", {"n": 3, "shake": 0.5, "sweat": 0.5}], [22.4, 23.0, "down"], [23.0, 23.6, "sit"], [23.6, 24.1, "up"],
     [24.1, 24.2, "stand"], [24.2, 26.5, "lift", {"n": 2, "shake": 0.4, "sweat": 0.4}], [26.5, 28.0, "stand"], [28.0, 30.2, "lift", {"n": 2, "shake": 0.3, "sweat": 0.3}],
     [30.2, 31.1, "stand"], [31.1, 33.1, "lift", {"n": 2, "shake": 0.3, "sweat": 0.3}], [33.1, 33.6, "stand"], [33.6, 35.8, "lift", {"n": 2, "shake": 0.3, "sweat": 0.3}],
     [35.8, 36.2, "stand"], [36.2, 38.4, "lift", {"n": 2, "shake": 0.4, "sweat": 0.4}], [38.4, 40.6, "stand"], [40.6, 42.7, "clean"], [42.7, 46.0, "over", {"shake": 0.2}],
     [46.0, 46.8, "drop"], [46.8, DUR, "walk", {"dist": 4.4, "speed": 1.2}]],
]
KG = [[[0, 60]],
      [[0, 140], [1.45, 60], [8.6, 70], [8.85, 80], [12.5, 90], [12.7, 100], [18.0, 120], [18.2, 130], [18.4, 140]],
      [[0, 180], [1.15, 150], [1.35, 120], [1.55, 100], [1.75, 80], [1.9, 60], [12.9, 62.5], [18.4, 65], [24.0, 67.5], [27.6, 80], [30.8, 100], [33.5, 120],
       [36.1, 150], [39.4, 160], [39.7, 170], [40.0, 180]]]
FADE = [[[0, 0.35], [1.2, 0.35], [2.0, 1], [27, 1], [28, 0.8], [30.4, 0.8], [31, 0.55], [36, 0.5], [37, 0.35], [DUR, 0.35]],
        [[0, 0.35], [1.2, 0.35], [2.0, 1], [27, 1], [29.5, 0.75], [31, 0.5], [36, 0.45], [37, 0.33], [DUR, 0.33]],
        [[0, 1], [DUR, 1]]]
BULK = [[[0, 1]], [[0, 1]], [[0, 1.5], [1.1, 1.5], [2.0, 1.0], [27, 1.0], [28, 1.05], [31, 1.15], [33.6, 1.25], [36.2, 1.38], [38.6, 1.5], [DUR, 1.5]]]
GLOW = [[[0, 0]], [[0, 0], [1.6, 0], [2.1, 0.7], [19.9, 0.9], [20.1, 0], [DUR, 0]], [[0, 1.0], [2.0, 0.55], [42.6, 0.7], [42.75, 1.0], [DUR, 1.0]]]
LIGHTS = [[[0, 0], [2.1, 0.6], [8.0, 0.6], [9.0, 0.25], [24, 0.25], [25, 0.05], [DUR, 0.05]],
          [[0, 0], [2.1, 0.6], [20, 0.6], [21, 0.15], [DUR, 0.05]],
          [[0, 1], [2, 0.6], [38.6, 0.7], [42.7, 1], [DUR, 1]]]
ZK = [[0, 1.75, 2], [0.9, 1.65, 2], [1.95, 1.0, -1], [18.6, 1.0, -1], [19.2, 1.32, 1], [21.6, 1.32, 1], [22.3, 1.0, -1], [39.0, 1.0, -1], [41.6, 1.5, 2], [45.8, 1.5, 2], [47.2, 1.0, -1], [DUR, 1.0, -1]]
PUNCH = [[0.02, 0.12], [20.11, 0.1], [39.4, 0.04], [39.7, 0.05], [40.0, 0.06], [42.7, 0.14], [46.36, 0.1], [48.4, 0.06]]
SHAKES = [[0.0, 0.6, 20], [20.11, 0.5, 16], [42.7, 0.7, 22], [46.36, 0.5, 18], [23.4, 0.3, 5], [25.7, 0.3, 5]]
WHITE = "rgba(255,255,255,A)"
FLASHES = [[0.0, 0.7, WHITE], [20.11, 0.4, "rgba(255,30,40,A)"], [42.7, 0.8, WHITE], [46.36, 0.3, WHITE], [23.4, 0.25, WHITE], [25.7, 0.25, WHITE]]
TEXTS = [[2.25, "THE BAR WAITED FOR ALL THREE.", "l1"], [43.6, "ONE PICKED IT UP EVERY DAY.", "l2"], [48.4, "PICK IT UP.", "l3"]]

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
def plan_sfx():
    # hook
    syn(lambda: boom(1.0), 0.0, 0.9); sfx("impact-bass-2", 0.0, 0.7); sfx("glitch", 0.0, 0.25); syn(lambda: clank(260, 1.0, 1.2), 0.0, 0.5)
    sfx("rewind", 1.0, 0.55, 1.15, 0.1)
    for tt, g in tickroll(1.0, 2.05, 26, 0.22): syn(lambda: tick(1.0), tt, g)
    sfx("whoosh", 1.95, 0.35)
    sfx("clocktick", 2.1, 0.25, 1.4, 0.3)
    for k in range(len(TEXTS[0][1])):
        if TEXTS[0][1][k] != " ": syn(lambda: tick(1.0), TEXTS[0][0] + k * 0.035, 0.07)
    for r in EV["rings"]: syn(lambda: beeps(1.0), r, 0.28)
    # reps: bar off the floor + plates rattle at the top + floor contact
    for i, segs in enumerate(FIG):
        for seg in segs:
            if seg[2] == "lift":
                reps, ts = rep_times(seg); syn(lambda: thunk(0.6), ts, 0.25 * STG[i])
                for top, bot in reps: syn(lambda: clank(330 + 20 * i, 0.5, 0.5), top, 0.2 * STG[i]); syn(lambda: thunk(1.0), bot, 0.45 * STG[i]); syn(lambda: clank(250, 0.6, 0.6), bot, 0.18 * STG[i])
            if seg[2] == "lift" and seg[3].get("frantic"):
                sfx("panting", seg[1] + 0.05, 0.22 * STG[i], 1.25, 0.3)
    # plates loaded
    for i, K in enumerate(KG):
        for k, (tc, kg) in enumerate(K[1:], 1):
            if tc < 2.1: continue
            big = tc > 39
            syn(lambda b=big: clank(220 if b else 300, 1.0, 1.1 if b else 0.8), tc, (0.55 if big else 0.3) * STG[i]); syn(lambda: thunk(0.6), tc, 0.25 * STG[i])
            if big: sfx("impact-bass-1", tc, 0.25 + 0.08 * (tc - 39.4))
    # Talent
    sfx("notif", 8.05, 0.25); sfx("snore", 13.2, 0.12, 3.6, 0.6); sfx("shutter", 19.3, 0.4); sfx("notif", 20.7, 0.2); sfx("snore", 24.6, 0.1, 3.6, 0.6); sfx("snore", 31.5, 0.07, 3.6, 0.6)
    # Obsession fails
    sfx("heartfast", 18.7, 0.3, 1.3, 0.3); land = 19.95 + math.sqrt(2 * (0.48 - 0.225) / 9.8)
    sfx("smash", land, 0.5); syn(lambda: boom(0.8, 1.6), land, 0.6); syn(lambda: clank(200, 1.0, 1.2), land, 0.55); sfx("impact-bass-1", land, 0.5); sfx("heartbeat", land + 0.3, 0.35, 3.3, 0.6)
    # weather
    sfx("rainbed", 11.8, 0.16, 5.2, 0.6); sfx("wind", 17.0, 0.14, 6.0, 0.8); sfx("rain", 23.0, 0.18, 4.0, 0.5); sfx("thunder", 23.4, 0.45); sfx("thunder2", 25.7, 0.4, 1.3, 0.6)
    sfx("rainbed", 27.0, 0.16, 3.4, 0.5); sfx("wind", 36.0, 0.12, 2.6, 0.6)
    # day counter
    for t0, a, b, d in DAYS[2:]:
        sfx("whoosh2", t0 - 0.05, 0.22)
        if d > 0:
            for tt, g in tickroll(t0, t0 + d, min(18, b - a), 0.2): syn(lambda: tick(1.0), tt, g)
        else: syn(lambda: tick(1.0), t0, 0.35)
    # finale
    sfx("riser", 40.4, 0.3, 2.35, 0.05); sfx("whoosh", 41.25, 0.3); syn(lambda: clank(240, 1.0, 1.0), 41.85, 0.5); syn(lambda: thunk(1.0), 41.85, 0.4); sfx("whoosh2", 42.4, 0.35)
    syn(lambda: boom(1.0, 3.0), 42.7, 1.0); sfx("impact-bass-2", 42.7, 0.75); sfx("riserhit", 42.65, 0.3, 1.2, 0.3)
    land2 = 46.0 + math.sqrt(2 * (2.12 - 0.225) / 9.8)
    syn(lambda: boom(1.0, 2.0), land2, 0.8); sfx("smash", land2, 0.45); syn(lambda: clank(180, 1.0, 1.4), land2, 0.6); sfx("impact-bass-1", land2, 0.5)
    sfx("whoosh-cinematic", 46.3, 0.25, 2.5, 0.8)
    for k in range(9): syn(lambda: thunk(0.35), 46.85 + k * math.pi / 7.2, 0.25)
    syn(lambda: boom(0.9, 2.5), 48.4, 0.7); sfx("impact-bass-2", 48.4, 0.5)
    return land, land2

def music(n):
    t = T(n); m = np.zeros(n); beat = 0.6
    chords = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]   # Am F C G
    arp = [0, 1, 2, 1, 2, 1, 0, 1]
    # night/intro drone
    m += np.sin(2 * np.pi * mid(33) * t) * 0.05 * np.clip((t - 2.0) / 1.0, 0, 1) * np.clip((40.6 - t) / 0.5, 0, 1)
    # piano ostinato from sunrise, pads underneath
    start = 3.4; bar = 4 * beat
    for b in range(int((DUR - start) / bar) + 1):
        tb = start + b * bar; ch = chords[b % 4]
        if 38.6 <= tb < 42.6: continue
        if tb < 46.8 or tb > 42.6:
            for k in range(8):
                tt = tb + k * beat / 2
                if tt >= DUR - 0.6 or (38.6 <= tt < 42.7): continue
                nn = ch[arp[k]] + (12 if k in (2, 4) else 0); g = 0.11 if tt < 27 else 0.13
                add(m, pluck(mid(nn), 1.2, 0.8), tt, g)
        if tb + bar < DUR: add(m, pad([mid(c - 12) for c in ch], bar + 0.4, 0.5, 0.5), tb, 0.06 if tb < 27 else 0.08)
        add(m, np.sin(2 * np.pi * mid(ch[0] - 24) * T(int(bar * SR))) * np.minimum(1, T(int(bar * SR)) / 0.05) * 0.12, tb, 1.0 if tb > 17 else 0.6)
    # tension at day 365: heartbeat-like low pulses while the plates go on
    for k in range(7): add(m, kick(0.8), 38.7 + k * beat, 0.55)
    # drums: light from day 3, full from day 9, double-time drop at the lift
    for k in range(int(DUR / (beat / 2))):
        tt = k * beat / 2; on_beat = k % 2 == 0; bi = (k // 2) % 4
        if 17.0 <= tt < 27.0 and on_beat and bi in (0, 2): add(m, kick(1.0), tt, 0.32)
        if 23.0 <= tt < 27.0 and on_beat and bi == 3: add(m, tom(90), tt, 0.25)
        if 27.0 <= tt < 38.6:
            if on_beat: add(m, kick(1.0), tt, 0.38)
            if on_beat and bi in (1, 3): add(m, snare(1.0), tt, 0.26)
            add(m, hat(1.0), tt, 0.5 if on_beat else 0.3)
        if 42.7 <= tt < 46.0:
            add(m, kick(1.0), tt, 0.45); add(m, hat(1.0), tt, 0.4)
            if bi in (1, 3) and on_beat: add(m, snare(1.0), tt, 0.32)
            if not on_beat: add(m, tom(70 if bi % 2 else 85), tt, 0.3)
    # intro after the hook: dark pad + first piano notes under the typed line
    add(m, pad([mid(45), mid(52), mid(57)], 1.6, 0.25, 0.6), 2.0, 0.09)
    for k, nn in enumerate([69, 72, 76]): add(m, pluck(mid(nn), 1.4, 0.7), 2.3 + k * 0.3, 0.09)
    # riser into day 365, epic chord at the lift and at "PICK IT UP"
    rs = T(int(2.0 * SR)); add(m, lp(RNG.standard_normal(len(rs)), 3000) * (rs / 2.0) ** 2 * 0.12, 36.6)
    add(m, pad([mid(45), mid(52), mid(57), mid(60), mid(64)], 3.6, 0.05, 1.2), 42.7, 0.2)
    add(m, pad([mid(41), mid(48), mid(53), mid(57), mid(60)], 2.0, 0.3, 1.5), 46.3, 0.12)
    add(m, pad([mid(45), mid(52), mid(57), mid(60), mid(64)], 4.0, 0.03, 2.5), 48.4, 0.18)
    ir_t = T(int(1.8 * SR)); ir = RNG.standard_normal(len(ir_t)) * np.exp(-ir_t / 0.45); ir = lp(ir, 5000); ir /= np.sqrt(np.sum(ir ** 2))
    return m * 0.85 + fftconvolve(m, ir)[:n] * 0.22

def mix_bed():
    land, land2 = plan_sfx()
    n = int((DUR + 0.5) * SR); fx = np.zeros(n, np.float32); sy = np.zeros(n)
    cache = {}
    for f, st, vol, dur, fade in SFX:
        if f not in cache: cache[f] = MB.load(os.path.join(HERE, "assets", "sfx", f + ".mp3"))
        MB.place(fx, cache[f], st, vol, dur, fade)
    for fn, t0, g in SYN: add(sy, fn(), t0, g)
    mus = music(n)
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
    js = "\n".join(open(os.path.join(HERE, p)).read() for p in ("work/_prims.js", "work/_engine.js", "work/_gym.js", "work/_render.js"))
    D = dict(EV=EV, DAYS=DAYS, SKY=SKY, FIG=FIG, KG=KG, FADE=FADE, BULK=BULK, GLOW=GLOW, LIGHTS=LIGHTS, ZK=ZK, PUNCH=PUNCH, SHAKES=SHAKES, FLASHES=FLASHES, TEXTS=TEXTS, CAMP=CAMP)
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
