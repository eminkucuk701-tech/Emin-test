"""Folge 16 – What if no baby was ever born again? (English, music + sound only, soft low-poly 3D after the user's reference)
HyperFrames builder: canvas world (3D sets, HUD, captions) + one synthesized audio bed.
Run with the uv venv (numpy, scipy, soundfile):  /home/user/venvs/cb/bin/python build_hf.py [--no-audio] [--cover]
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy.signal import fftconvolve, butter, sosfilt
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "pipeline"))
import mixbed as MB  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
DUR = 61.6
COVER = "--cover" in sys.argv
F = lambda v: f"{v:.3f}"

# ---------------------------------------------------------------- story timeline (seconds)
CAPS = [
    (0.25, 3.0, ["What if no baby", "was ever born again?"], True),
    (3.1, 5.0, ["11:59 PM. A baby is born."], False),
    (5.1, 7.0, ["It's you."], False),
    (7.1, 9.0, ["After you, no baby is born."], False),
    (9.1, 11.9, ["Not that day. Not ever."], False),
    (12.4, 14.2, ["Year 10."], False),
    (14.3, 16.2, ["Schools close."], False),
    (16.3, 18.2, ["Playgrounds go quiet."], False),
    (18.3, 20.2, ["Every swing is empty."], False),
    (20.3, 22.4, ["You're the youngest", "person alive."], False),
    (22.7, 24.4, ["Year 50."], False),
    (24.5, 26.6, ["Your family reunion", "has 4 people."], False),
    (26.7, 28.4, ["Nobody is under 50."], False),
    (28.5, 30.2, ["You're 50."], False),
    (30.3, 33.1, ["You still sit", "at the kids' table."], False),
    (33.7, 35.4, ["Year 80."], False),
    (35.5, 37.4, ["Cities go quiet."], False),
    (37.5, 39.4, ["Forests take them back."], False),
    (39.5, 41.4, ["900 million people left."], False),
    (41.5, 43.6, ["Nobody has heard a baby cry", "in 80 years."], False),
    (43.9, 45.6, ["Year 100."], False),
    (45.7, 47.6, ["You're 100."], False),
    (47.7, 49.6, ["You find an old letter."], False),
    (49.9, 52.2, ["It came on Day 1.", "Nobody ever opened it."], False),
    (52.3, 54.2, ["It's signed “S.”"], False),
    (54.3, 61.2, ["The stork just", "took a wrong turn."], False),
]
CAPS_JS = [dict(t0=a, t1=b, lines=l, title=ti) for a, b, l, ti in CAPS]
HUDS = [
    dict(t0=0.0, t1=7.3, label="BIRTHS TODAY", v0=384912, v1=385311, ta=0.0, tb=7.25, mode="int", tiny="PEOPLE ON EARTH · 8.1 BILLION"),
    dict(t0=7.3, t1=12.2, label="BIRTHS TODAY", v0=0, v1=0, ta=0, tb=1, mode="int", tiny="PEOPLE ON EARTH · 8.1 BILLION", fade=False, pop=True),
    dict(t0=12.2, t1=22.5, label="PEOPLE ON EARTH", v0=7.62e9, v1=7.38e9, ta=12.2, tb=22.4, mode="pop", tiny="YEAR 10 · BIRTHS: 0"),
    dict(t0=22.5, t1=33.4, label="PEOPLE ON EARTH", v0=3.94e9, v1=3.71e9, ta=22.5, tb=33.3, mode="pop", tiny="YEAR 50 · YOUNGEST: 50"),
    dict(t0=33.4, t1=43.7, label="PEOPLE ON EARTH", v0=1.06e9, v1=0.9e9, ta=33.4, tb=39.6, mode="pop", tiny="YEAR 80 · BIRTHS: 0"),
    dict(t0=43.7, t1=58.4, label="PEOPLE ON EARTH", v0=21.6e6, v1=21.2e6, ta=43.7, tb=58.3, mode="pop", tiny="YEAR 100 · YOUNGEST: YOU"),
    dict(t0=58.4, t1=DUR, label="BIRTHS TODAY", v0=1, v1=1, ta=0, tb=1, mode="int", tiny="YEAR 100 · DAY 36,525", fade=False, pop=True),
]
FADES = [[0.0, 0.35, 1.0, 0.0], [10.9, 12.2, 0.0, 1.0], [12.2, 12.6, 1.0, 0.0], [32.3, 33.4, 0.0, 1.0], [33.4, 33.8, 1.0, 0.0], [61.15, DUR, 0.0, 1.0]]

S = []
def shot(s, view, e, t, **kw):
    S.append(dict(s=round(s, 3), view=view, e=e, t=t, **kw))
# S1 nursery
shot(0.0, "nursery", [-1.7, 1.75, 3.3], [0.6, 0.85, -3.0], e1=[-1.25, 1.6, 2.0])
shot(3.1, "nursery", [-2.75, 2.12, -1.2], [-4.5, 2.25, -1.2], e1=[-3.2, 2.2, -1.2], fov=50)
shot(5.1, "nursery", [0.48, 1.55, -1.2], [0.3, 0.68, -2.25], e1=[0.42, 1.36, -1.5], bloom=0.2)
shot(7.1, "nursery", [3.7, 2.7, 3.5], [-0.8, 0.6, -2.4], e1=[3.1, 2.55, 2.6])
shot(9.1, "nursery", [-3.1, 1.9, 3.4], [0.3, 0.8, -2.4], e1=[-2.6, 1.75, 2.5])
# S2 street, year 10
shot(12.2, "street", [0.6, 1.6, 14], [0.0, 7.0, -80], e1=[0.6, 1.6, 6])
shot(14.3, "street", [4.6, 2.0, -21.5], [-7, 3.2, -27.3], e1=[4.2, 2.0, -23.4], fov=60)
shot(16.3, "street", [-1.2, 3.0, -9.0], [12.5, 1.3, -22.5], e1=[-0.6, 2.6, -11.5])
shot(18.3, "street", [9.4, 1.3, -16.2], [12.6, 1.35, -22.6], e1=[9.9, 1.25, -17.2])
shot(20.3, "street", [12.6, 1.15, -17.6], [12.6, 1.05, -23.0], e1=[12.6, 1.1, -18.6], kid=True)
# S3 reunion, year 50
shot(22.5, "reunion", [0.35, 1.45, 3.0], [0.0, 1.05, -60], e1=[0.3, 1.4, -2.0], fov=52)
shot(24.5, "reunion", [1.9, 2.4, -73.9], [0.0, 0.5, -55], e1=[1.7, 2.3, -73.3])
shot(26.7, "reunion", [0.0, 1.75, -63.4], [0.0, 1.0, -69.8], e1=[0.0, 1.65, -64.3], toast=True, fov=50)
shot(28.5, "reunion", [-0.5, 1.45, -67.05], [1.0, 1.22, -67.6], e1=[-0.38, 1.4, -67.25])
shot(30.3, "reunion", [5.6, 1.3, -68.3], [4.3, 0.62, -65.9], e1=[5.3, 1.22, -67.8], you=True)
# S4 forest city, year 80
shot(33.4, "forest", [-4, 24, 22], [6, 32, -170], e1=[-3, 31, 10])
shot(35.5, "forest", [0.9, 1.7, 6.5], [-0.6, 1.6, -30], e1=[0.9, 1.6, 3.6], graze=True)
shot(37.5, "forest", [62, 72, 62], [0, 8, -120], e1=[52, 66, 46])
shot(39.5, "forest", [0, 125, 85], [0, 0, -135], e1=[0, 114, 72])
shot(41.5, "forest", [-0.4, 1.05, -1.4], [-2.2, 0.5, -4.2], e1=[-0.9, 0.95, -2.3])
# S5 room, year 100
shot(43.7, "room", [2.3, 1.65, 2.7], [0.1, 1.25, -3.0], e1=[1.9, 1.6, 1.9])
shot(45.7, "room", [1.75, 1.35, -2.6], [0.3, 1.15, -1.55], e1=[1.6, 1.3, -2.38], look=0.55)
shot(47.7, "room", [1.6, 1.18, -0.5], [1.06, 0.58, -1.24], e1=[1.48, 1.06, -0.72])
# S6 letter POV
shot(49.7, "letter", [0.3, 1.2, -1.45], [0.3, 1.04, -3.6], e1=[0.3, 1.2, -1.5], pov=True, stork=[56.2, 59.8], hand=0.6)
SHOTS = S

# ---------------------------------------------------------------- audio (all synthesized here except the CC0 ambiences)
SR = MB.SR
def T(n): return np.arange(n) / SR
def midi(m): return 440.0 * 2 ** ((m - 69) / 12)
def lp(x, fc, order=2): return sosfilt(butter(order, fc, "low", fs=SR, output="sos"), x)
def bp(x, lo, hi, order=2): return sosfilt(butter(order, [lo, hi], "band", fs=SR, output="sos"), x)
RNG = np.random.default_rng(16)

CHORDS = [  # (start, end, midi notes)  key: D major, slow, glassy
    (0.0, 4.0, [50, 57, 61, 64, 66]), (4.0, 7.2, [47, 54, 57, 62, 64]), (7.2, 12.4, [43, 50, 54, 59, 62]),
    (12.2, 16.3, [52, 59, 62, 66, 67]), (16.3, 19.3, [43, 50, 54, 59, 64]), (19.3, 22.6, [45, 52, 59, 61, 64]),
    (22.5, 26.6, [50, 57, 61, 64, 69]), (26.6, 30.3, [42, 49, 57, 61, 64]), (30.3, 33.6, [43, 50, 54, 59, 66]),
    (33.4, 37.5, [47, 54, 57, 61, 64]), (37.5, 41.5, [43, 50, 54, 61, 64]), (41.5, 43.9, [42, 50, 54, 57, 64]),
    (43.7, 47.7, [43, 50, 54, 59, 62]), (47.7, 49.9, [45, 52, 57, 59, 64]),
    (49.7, 54.3, [47, 54, 57, 62, 64]), (54.3, 58.4, [43, 50, 54, 59, 66]), (58.4, DUR, [50, 57, 61, 64, 66, 69]),
]
def pad():
    n = int((DUR + 4) * SR); out = np.zeros(n)
    for a, b, notes in CHORDS:
        i0, i1 = int(a * SR), min(n, int((b + 2.2) * SR)); L = i1 - i0; t = T(L)
        env = np.minimum(1, t / 1.4) * np.clip((b + 2.2 - a - t) / 2.2, 0, 1) ** 1.5
        seg = np.zeros(L)
        for k, m in enumerate(notes):
            f = midi(m)
            for j, dc in enumerate((-7, 0, 7)):
                ff = f * 2 ** (dc / 1200); vib = 1 + 0.0025 * np.sin(2 * np.pi * (4.6 + 0.3 * j) * t + k + j)
                ph = 2 * np.pi * np.cumsum(ff * vib) / SR
                seg += (np.sin(ph) + 0.22 * np.sin(2 * ph) + 0.06 * np.sin(3 * ph)) / (len(notes) * 3)
        out[i0:i1] += seg * env * (0.85 if a < 58 else 1.0)
    out = lp(out, 2600)
    return out
def bell(f0, dur=4.5):
    t = T(int(dur * SR)); s = np.zeros_like(t)
    for r, a, d in [(1, 1.0, 1.7), (2.0, 0.42, 1.0), (2.76, 0.28, 0.7), (4.07, 0.16, 0.45), (5.43, 0.09, 0.3)]:
        s += a * np.exp(-t / d) * np.sin(2 * np.pi * f0 * r * t)
    return s * np.minimum(1, t / 0.004) * 0.5
def boom(dur=2.6):
    t = T(int(dur * SR)); f = 38 + 34 * np.exp(-t / 0.35); ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) * np.exp(-t / 1.1) + 0.15 * lp(RNG.standard_normal(len(t)), 300) * np.exp(-t / 0.08)) * np.minimum(1, t / 0.01)
def swell(f0=220, dur=2.6, rise=1.1):
    t = T(int(dur * SR)); env = np.where(t < rise, (t / rise) ** 2, np.exp(-(t - rise) / 0.5))
    tone = np.sin(2 * np.pi * f0 * t) + 0.5 * np.sin(2 * np.pi * f0 * 1.5 * t) + 0.3 * np.sin(2 * np.pi * f0 * 2 * t)
    return (tone * 0.6 + lp(RNG.standard_normal(len(t)), 900) * 0.25) * env
def beep(f=1046.5, dur=0.1):
    t = T(int(dur * SR)); return np.sin(2 * np.pi * f * t) * np.minimum(1, t / 0.005) * np.minimum(1, (dur - t) / 0.02)
def tick():
    t = T(int(0.05 * SR)); return bp(RNG.standard_normal(len(t)), 1800, 5200) * np.exp(-t / 0.006) * 0.9 + np.sin(2 * np.pi * 780 * t) * np.exp(-t / 0.01) * 0.5
def squeak(dur=0.42):
    t = T(int(dur * SR)); f = 1150 - 280 * (t / dur) + 30 * np.sin(2 * np.pi * 55 * t); ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) + 0.4 * np.sin(2 * ph)) * np.sin(np.pi * t / dur) ** 2 * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * t))
def rustle(dur=0.8):
    t = T(int(dur * SR)); env = np.zeros_like(t)
    for c in RNG.uniform(0, dur, 14): env += np.exp(-np.abs(t - c) / 0.012) * RNG.uniform(0.3, 1)
    return bp(RNG.standard_normal(len(t)), 1500, 7000) * env * np.sin(np.pi * t / dur) * 0.6
def flap():
    t = T(int(0.3 * SR)); return bp(RNG.standard_normal(len(t)), 140, 900) * np.minimum(1, t / 0.03) * np.exp(-np.maximum(0, t - 0.03) / 0.09) * 1.4
def clink():
    t = T(int(0.8 * SR)); return (np.sin(2 * np.pi * 2630 * t) + 0.6 * np.sin(2 * np.pi * 3710 * t) + 0.3 * np.sin(2 * np.pi * 5200 * t)) * np.exp(-t / 0.18) * 0.35
def roomtone(n): return lp(np.cumsum(RNG.standard_normal(n)) * 0.002, 260)

def put(dst, clip, t0, g=1.0):
    i0 = int(t0 * SR); L = min(len(clip), len(dst) - i0)
    if L > 0: dst[i0:i0 + L] += g * clip[:L]
def amb(dst, name, a, b, g, fi=0.6, fo=0.8):
    clip = MB.load(os.path.join(HERE, "assets", "sfx", name + ".mp3"))
    i0, i1 = int(a * SR), int(b * SR); L = i1 - i0
    while len(clip) < L: clip = np.concatenate([clip, clip])
    seg = clip[:L].copy(); env = np.ones(L); f1, f2 = int(fi * SR), int(fo * SR); env[:f1] *= np.linspace(0, 1, f1); env[-f2:] *= np.linspace(1, 0, f2)
    dst[i0:i1] += g * seg * env

def mix():
    n = int((DUR + 0.6) * SR)
    mus = pad()[:n]
    ir_t = T(int(3.2 * SR)); ir = RNG.standard_normal(len(ir_t)) * np.exp(-ir_t / 0.85); ir = lp(ir, 5000); ir /= np.sqrt(np.sum(ir ** 2))
    bells = np.zeros(n)
    BELLS = [(0.3, 74), (3.1, 69), (5.1, 78), (7.1, 74), (9.1, 71), (12.4, 76), (16.3, 74), (20.3, 73), (22.7, 78), (26.7, 76), (30.3, 74), (33.7, 71),
             (37.5, 73), (41.5, 69), (43.9, 74), (47.7, 76), (49.9, 71), (52.3, 74), (54.3, 78), (58.4, 81), (58.75, 86)]
    for t0, m in BELLS: put(bells, bell(midi(m)), t0, 0.5 if t0 not in (58.4, 58.75) else 0.6)
    lows = np.zeros(n)
    for t0 in (5.1, 22.7, 39.5, 54.3, 58.4): put(lows, boom(), t0, 0.85)
    for t0, f0 in ((0.0, 220), (6.0, 196), (11.2, 220), (32.4, 196), (42.6, 220), (48.6, 196), (57.3, 293.7)): put(lows, swell(f0), t0, 0.32)
    music = mus * 0.9 + bells * 0.55
    wet = fftconvolve(music, ir)[:n]
    music = music * 0.62 + wet * 0.5 + lows * 0.9
    fx = np.zeros(n)
    # S1: monitor beeps, clock ticks, midnight chime, room tone
    per = 60 / 142
    for k in range(int(12.2 / per)):
        tt = 0.15 + k * per; g = 0.05 if (3.1 <= tt < 5.1) else (0.11 if 5.1 <= tt < 7.1 else 0.075)
        if tt > 10.9: g *= max(0, 1 - (tt - 10.9) / 1.3)
        put(fx, beep(), tt, g)
    for k in range(8):
        tt = 0.3 + k; put(fx, tick(), tt, 0.32 if 3.1 <= tt < 5.1 else 0.12)
    put(fx, bell(midi(50), 6.0) * 0.8 + bell(midi(62), 6.0) * 0.3, 7.3, 0.55)
    rt = roomtone(int(12.2 * SR)); rt /= np.max(np.abs(rt)) + 1e-9; put(fx, rt * np.minimum(1, np.linspace(1, 0, len(rt)) * 3), 0.0, 0.03)
    # S2: wind, distant city, sparse birds, swing squeaks
    amb(fx, "wind", 12.2, 22.5, 0.16, 0.4, 0.2); amb(fx, "city", 12.2, 16.3, 0.05, 0.4, 0.8); amb(fx, "birds", 16.0, 22.5, 0.05, 1.0, 0.3)
    for k in range(9):
        tt = 16.4 + k * 0.83
        if tt < 22.4: put(fx, squeak(), tt, 0.05 if tt < 18.3 else (0.11 if tt < 20.3 else 0.07))
    # S3: crickets + evening meadow, toast clink
    amb(fx, "crickets", 22.5, 33.0, 0.12, 0.3, 1.2); amb(fx, "meadow", 22.5, 33.0, 0.05, 0.3, 1.2)
    put(fx, clink(), 27.0, 0.6); put(fx, clink(), 27.12, 0.45)
    # S4: forest
    amb(fx, "forest", 33.4, 43.7, 0.22, 0.4, 0.3); amb(fx, "birds", 33.4, 43.7, 0.09, 0.4, 0.3)
    # S5/S6: room tone, slow clock, distant birds; paper; stork wing flaps
    rt2 = roomtone(int(18 * SR)); rt2 /= np.max(np.abs(rt2)) + 1e-9; put(fx, rt2, 43.7, 0.035)
    for k in range(14): put(fx, tick(), 43.9 + k * 1.0, 0.07)
    amb(fx, "birds", 43.7, 61.0, 0.035, 0.6, 1.0)
    put(fx, rustle(0.9), 49.7, 0.55); put(fx, rustle(0.5), 52.3, 0.25)
    for k in range(5):
        tt = 56.45 + k * 0.84; put(fx, flap(), tt, 0.16 * np.sin(np.pi * (k + 0.5) / 5) + 0.04)
    bed = music + fx
    end = int(61.15 * SR); fo = int(0.4 * SR); bed[end:end + fo] *= np.linspace(1, 0, fo); bed[end + fo:] = 0
    bed /= np.max(np.abs(bed)) + 1e-9; bed *= 0.9
    sf.write(os.path.join(HERE, "assets", "audio", "bed.wav"), np.stack([bed, bed], 1).astype(np.float32), SR)
    print("  bed written", round(len(bed) / SR, 2), "s")

# ---------------------------------------------------------------- compositions
def world_file():
    js = "\n".join(open(os.path.join(HERE, p)).read() for p in ("work/_prims.js", "work/_engine.js", "work/_people.js", "work/_sets.js", "work/_render.js"))
    consts = (f"const SHOTS = {json.dumps(SHOTS)};\nconst CAPS = {json.dumps(CAPS_JS, ensure_ascii=False)};\nconst HUDS = {json.dumps(HUDS, ensure_ascii=False)};\n"
              f"const FADES = {json.dumps(FADES)};\nconst DUR = {DUR};\nconst COVER = {'true' if COVER else 'false'};\n")
    return f"""<template>
  <style>
  @font-face {{ font-family: "Crimson Pro"; src: url("assets/fonts/CrimsonPro.ttf") format("truetype"); font-weight: 200 900; font-style: normal; }}
  @font-face {{ font-family: "Crimson Pro"; src: url("assets/fonts/CrimsonPro-Italic.ttf") format("truetype"); font-weight: 200 900; font-style: italic; }}
  #root{{position:absolute;inset:0;overflow:hidden;background:#E6E9EC}}
  #w-canvas{{position:absolute;left:0;top:0;width:1080px;height:1920px}}
  .fp{{position:absolute;left:0;top:0;opacity:0;font-size:20px}}
  </style>
  <div id="root" data-composition-id="world" data-width="1080" data-height="1920">
    <canvas id="w-canvas" width="1080" height="1920"></canvas>
    <div class="fp" style="font-family:'Crimson Pro';font-style:italic">What if “S.”</div><div class="fp" style="font-family:'Crimson Pro'">What if</div>
    <div class="fp" style="font-family:Inter;font-weight:600">PEOPLE ON EARTH</div><div class="fp" style="font-family:Inter;font-weight:700">HR 142</div><div class="fp" style="font-family:Inter;font-weight:500">YEAR</div>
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
    <title>Folge 16 – What if no baby was ever born again?</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #06060A; }}
      #root {{ position: relative; width: 1080px; height: 1920px; overflow: hidden; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{F(DUR)}" data-width="1080" data-height="1920">
      <div id="world" data-composition-id="world" data-composition-src="compositions/world.html" data-start="0" data-duration="{F(DUR)}" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920" style="z-index:1"></div>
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
    if "--no-audio" not in sys.argv and not COVER:
        mix()
    os.makedirs(os.path.join(HERE, "compositions"), exist_ok=True)
    open(os.path.join(HERE, "compositions", "world.html"), "w").write(world_file())
    open(os.path.join(HERE, "index.html"), "w").write(index_file())
    print("built", DUR, "s,", len(SHOTS), "shots,", len(CAPS), "captions")
