"""Folge 17 – What if the Earth started spinning faster? (English, music + sound only, low-poly 3D city after the user's reference)
HyperFrames builder: canvas world (3D city, sky, HUD, captions, space, end card) + one mixed audio bed.
Run with the uv venv (numpy, scipy, soundfile):  /home/user/venvs/cb/bin/python build_hf.py [--no-audio] [--cover]
"""
import json, math, os, sys
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "pipeline"))
import mixbed as MB  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
DUR = 77.5
COVER = "--cover" in sys.argv
F = lambda v: f"{v:.3f}"

EV = dict(wave=44.9, wind0=16.8, awning0=29.6, snap0=30.4, hop0=37.6, flood0=41.8, flood1=45.6, chunk0=46.0, float0=55.0, lift0=59.2, space0=66.0, end0=70.0)
SPIN = [[0, 1037], [13, 1037], [28, 2074], [33.4, 5200], [37.6, 10300], [46, 14200], [54.6, 17670], [DUR, 17670]]
SUNP = [[0, 900], [13, 900], [17, 35], [21, 4.5], [25.2, 5.5], [29.2, 3.6], [33.4, 1.8], [37.6, 1.2], [46, 0.85], [55, 0.7], [DUR, 0.7]]
def _theta0(target_t=22.3, target=0.32):
    th, dt = 0.0, 0.01
    for k in range(int(target_t / dt)):
        th += 2 * math.pi * dt / key_at(SUNP, k * dt, True)
    return (target - th) % (2 * math.pi)
CAPS = [
    (0.3, 4.6, ["What if the Earth", "started spinning faster?"], True),
    (5.0, 8.4, ["You are standing on the equator."], False),
    (8.8, 12.6, ["The ground here moves east", "at 1,037 miles an hour."], False),
    (13.0, 16.4, ["Now it starts to speed up."], False),
    (16.8, 20.6, ["The ground does.", "The air does not."], False),
    (21.0, 24.8, ["The sun races across the sky."], False),
    (25.2, 28.8, ["A day now lasts 12 hours."], False),
    (29.2, 33.0, ["The wind is already stronger", "than any hurricane."], False),
    (33.4, 37.2, ["Day. Night. Day. Night."], False),
    (37.6, 41.4, ["You weigh a third less."], False),
    (41.8, 45.6, ["The oceans rush", "toward the equator."], False),
    (46.0, 49.8, ["Buildings start to pull apart."], False),
    (50.2, 54.6, ["At 17,670 miles an hour…"], False),
    (55.0, 58.8, ["…you weigh nothing."], False),
    (59.2, 63.4, ["There is nothing left", "to hold you down."], False),
    (63.8, 69.2, ["And you keep rising."], False),
]
CAPS_JS = [dict(t0=a, t1=b, lines=l, title=ti) for a, b, l, ti in CAPS]
FADES = [[0.0, 0.3, 1.0, 0.0], [66.0, 66.6, 1.0, 0.0], [69.3, 70.0, 0.0, 1.0]]
SHAKES = [[16.8, 0.6, 14], [29.8, 0.5, 18], [30.6, 0.4, 14], [33.4, 0.5, 10], [44.85, 1.0, 30], [46.0, 0.6, 18], [48.3, 0.5, 16], [55.0, 0.5, 12]]
FLASHES = [[44.9, 0.45], [55.0, 0.3]]

S = []
def shot(s, view, e=None, t=None, **kw):
    S.append(dict(s=round(s, 3), view=view, e=e or [0, 0, 0], t=t or [1, 0, 0], **kw))
shot(0.0, "street", [0.4, 8.6, 11.8], [34, 1.5, -3], e1=[1.0, 8.5, 11.5], calm=True)
shot(13.0, "street", [4, 7.6, 11.4], [22, 0.5, 0], e1=[5, 7.4, 11.2])
shot(21.0, "street", [0.4, 8.5, 11.8], [30, 22, -6], t1=[30, 27, -6], fov=72)
shot(29.2, "street", [8, 6.5, 9.6], [30, 8, -12], e1=[7.4, 6.4, 9.4])
shot(33.4, "street", [0.4, 8.6, 11.8], [40, 4, -4], e1=[1.2, 8.5, 11.5])
shot(37.6, "street", [3, 4.2, 9.2], [19, 2.2, 0], e1=[3.6, 4.1, 9.0])
shot(41.8, "street", [0.5, 9.0, 11.8], [60, 0.5, 0], e1=[0.5, 9.3, 11.8])
shot(46.0, "street", [34, 7, 9.2], [60, 15, -10], e1=[35, 7.2, 9.0], fov=64)
shot(50.2, "street", [0.4, 8.6, 11.8], [36, 3.5, -3], e1=[0.6, 8.6, 11.7], calm=True)
shot(55.0, "street", [0.4, 8.6, 11.8], [32, 6, -3], e1=[0, 8.8, 11.8], t1=[30, 14, -3])
shot(59.2, "street", [0.4, 8.6, 11.8], [30, 12, -3], e1=[10, 380, 46], t1=[24, 0, -24], acc=2.2, toSpace=True)
shot(66.0, "space")
shot(70.0, "end")
SHOTS = S

# ---------------------------------------------------------------- audio
SR = MB.SR
def T(n): return np.arange(n) / SR
def lp(x, fc, o=2): return sosfilt(butter(o, fc, "low", fs=SR, output="sos"), x)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], "band", fs=SR, output="sos"), x)
RNG = np.random.default_rng(17)
def key_at(K, t, log):
    if t <= K[0][0]: return K[0][1]
    for (a, va), (b, vb) in zip(K, K[1:]):
        if t <= b:
            u = (t - a) / (b - a)
            return math.exp((1 - u) * math.log(va) + u * math.log(vb)) if log else va + (vb - va) * u * u * (3 - 2 * u)
    return K[-1][1]
def wind_mph(t):
    v = key_at(SPIN, t, True)
    return 9 + min(2450, 2600 * (1 - math.exp(-(v - 1037) / 5200))) if v >= 1040 else 12
THETA0 = _theta0()
def load(n): return MB.load(os.path.join(HERE, "assets", "sfx", n + ".mp3"))
CACHE = {}
def put(dst, name, t0, g=1.0, dur=None, fade=0.05):
    if name not in CACHE: CACHE[name] = load(name)
    MB.place(dst, CACHE[name], t0, g, dur, fade)
def putx(dst, clip, t0, g=1.0):
    i0 = int(t0 * SR); L = min(len(clip), len(dst) - i0)
    if L > 0: dst[i0:i0 + L] += g * clip[:L]
def loop(dst, name, a, b, g, fi=0.5, fo=0.8):
    clip = CACHE.setdefault(name, load(name)); i0, i1 = int(a * SR), int(b * SR); L = i1 - i0
    while len(clip) < L: clip = np.concatenate([clip, clip])
    env = np.ones(L); f1, f2 = int(fi * SR), int(fo * SR); env[:f1] *= np.linspace(0, 1, f1); env[-f2:] *= np.linspace(1, 0, f2)
    dst[i0:i1] += g * clip[:L] * env

def mix():
    n = int((DUR + 0.5) * SR); t = T(n); bed = np.zeros(n)
    # wind roar follows the wind speed (synth) + sampled wind
    wn = np.array([wind_mph(x) for x in np.arange(0, DUR + 0.5, 0.05)]); wn = np.interp(t, np.arange(len(wn)) * 0.05, wn)
    w = np.clip((wn - 10) / 1500, 0, 1)
    gust = 0.75 + 0.25 * np.sin(2 * np.pi * 0.23 * t) * np.sin(2 * np.pi * 0.61 * t + 1)
    noise = RNG.standard_normal(n); lo = lp(noise, 380, 2); mid = bp(noise, 500, 1800, 2); hi = bp(noise, 1800, 5000, 2)
    roar = (lo * (0.2 + 0.8 * w) + mid * (0.05 + 0.6 * w ** 1.3) + hi * 0.25 * w ** 2) * gust * (w ** 0.8)
    cut = np.ones(n); i55 = int(EV["float0"] * SR); cut[i55:] = 0.08; cut[i55 - int(0.08 * SR):i55] = np.linspace(1, 0.08, int(0.08 * SR))
    bed += roar * cut * 0.55
    wl = np.zeros(n); loop(wl, "wind", 12.5, 55.0, 1.0, 1.5, 0.05); bed += wl * (0.08 + 0.35 * w) * cut
    # tension tone (two close sines) and sub drone, rising
    tone_env = np.clip(t / 6, 0, 1) * (0.25 + 0.75 * np.clip((t - 13) / 40, 0, 1)); tone_env[int(66 * SR):] *= np.linspace(1, 0, n - int(66 * SR))
    bed += (np.sin(2 * np.pi * 698 * t) + np.sin(2 * np.pi * 703 * t)) * 0.02 * tone_env
    sub = np.sin(2 * np.pi * 46 * t + 0.3 * np.sin(2 * np.pi * 0.2 * t)) * 0.09 * np.clip((t - 13) / 30, 0, 1) * cut; bed += sub
    # city before the storm
    loop(bed, "city", 0, 19.5, 0.85, 0.3, 3.0); loop(bed, "birds", 0, 15, 0.22, 0.3, 2.0); loop(bed, "wind", 0, 14, 0.12, 0.3, 2.0)
    # sun whooshes at each sunrise once the cycle gets fast
    th, dt, last = THETA0, 0.005, THETA0
    for k in range(int(DUR / dt)):
        tt = k * dt; per = key_at(SUNP, tt, True); th += 2 * math.pi * dt / per
        if math.floor(th / (2 * math.pi)) > math.floor(last / (2 * math.pi)) and 20 < tt < 55: put(bed, "whoosh" if k % 2 else "whoosh2", tt - 0.15, 0.22 + 0.1 * min(1, (tt - 20) / 20))
        last = th
    # storm events
    put(bed, "whoosh-cinematic", 16.6, 0.5); put(bed, "honk", 18.2, 0.25); put(bed, "honk2", 19.4, 0.22); put(bed, "siren", 21.5, 0.1, 6, 1.5)
    put(bed, "screech", 29.5, 0.3); put(bed, "glass", 29.8, 0.4); put(bed, "glass2", 30.3, 0.35); put(bed, "smash", 29.9, 0.35); put(bed, "crush", 30.5, 0.3); put(bed, "creak", 30.9, 0.3)
    put(bed, "impact-bass-1", 29.8, 0.45); put(bed, "glass", 32.2, 0.25)
    put(bed, "rumble", 33.2, 0.35, 8, 1.0); put(bed, "thunder", 35.0, 0.25)
    put(bed, "riser", 36.3, 0.25, 1.4, 0.2)
    # flood: roar approaching, impact at the camera
    fl = np.zeros(n); loop(fl, "flood", 41.6, 55.0, 1.0, 2.6, 0.08); bed += fl * 0.5 * cut
    loop(bed, "waves", 44.5, 55.0, 0.25, 1.0, 0.08); put(bed, "splash", 45.2, 0.55); put(bed, "splash2", 45.5, 0.45); put(bed, "impact-bass-2", 45.2, 0.55)
    # buildings pull apart
    put(bed, "crack", 46.0, 0.5); put(bed, "crumble", 46.3, 0.45); put(bed, "explosion", 48.2, 0.3); put(bed, "crack", 48.3, 0.35); put(bed, "crumble", 49.4, 0.35); put(bed, "rumble", 46.0, 0.35, 9, 0.5)
    put(bed, "riser", 52.6, 0.4, 2.4, 0.05)
    # weightless: sudden near silence, tinnitus, a sub drop
    put(bed, "subdrop", 54.95, 0.6); put(bed, "tinnitus", 55.0, 0.18, 4.5, 1.2)
    # lift off and ascent: rushing air that thins out
    put(bed, "whoosh-cinematic", 59.0, 0.45); air = bp(RNG.standard_normal(n), 300, 2400) * 0.12
    env = np.clip((t - 59.2) / 2.0, 0, 1) * np.clip((66.0 - t) / 3.0, 0, 1); bed += air * env
    put(bed, "riser", 62.6, 0.3, 3.2, 0.5)
    # space: soft drone
    drone = (np.sin(2 * np.pi * 55 * t) + 0.5 * np.sin(2 * np.pi * 82.4 * t) + 0.3 * np.sin(2 * np.pi * 110 * t)) * 0.05
    denv = np.clip((t - 65.6) / 1.2, 0, 1) * np.clip((70.0 - t) / 0.8, 0, 1); bed += drone * denv
    # end card hit
    put(bed, "boom", 70.0, 0.6); put(bed, "impact-bass-1", 70.0, 0.5)
    endf = int(76.6 * SR); bed[endf:] *= np.linspace(1, 0, n - endf)
    ir_t = T(int(1.6 * SR)); ir = RNG.standard_normal(len(ir_t)) * np.exp(-ir_t / 0.35); ir = lp(ir, 4000); ir /= np.sqrt(np.sum(ir ** 2))
    bed = bed * 0.85 + fftconvolve(bed, ir)[:n] * 0.18
    win = int(0.05 * SR); env = np.sqrt(np.convolve(bed ** 2, np.ones(win) / win, mode='same')) + 1e-9; ref = np.percentile(env[int(20 * SR):int(55 * SR)], 60)
    gain = np.minimum(1.0, (ref * 1.6 / env) ** (2 / 3)); gain = np.convolve(gain, np.ones(win) / win, mode='same'); bed = bed * gain
    bed /= np.max(np.abs(bed)) + 1e-9; bed *= 0.9
    sf.write(os.path.join(HERE, "assets", "audio", "bed.wav"), np.stack([bed, bed], 1).astype(np.float32), SR)
    print("  bed written", round(n / SR, 2), "s")

# ---------------------------------------------------------------- compositions
def world_file():
    js = "\n".join(open(os.path.join(HERE, p)).read() for p in ("work/_prims.js", "work/_engine.js", "work/_people.js", "work/_city.js", "work/_render.js"))
    consts = (f"const SHOTS = {json.dumps(SHOTS)};\nconst CAPS = {json.dumps(CAPS_JS, ensure_ascii=False)};\nconst SPIN = {json.dumps(SPIN)};\nconst SUNP = {json.dumps(SUNP)};\n"
              f"const THETA0 = {THETA0};\nconst EV = {json.dumps(EV)};\nconst FADES = {json.dumps(FADES)};\nconst SHAKES = {json.dumps(SHAKES)};\nconst FLASHES = {json.dumps(FLASHES)};\nconst DUR = {DUR};\nconst COVER = {'true' if COVER else 'false'};\n")
    return f"""<template>
  <style>
  @font-face {{ font-family: "Crimson Pro"; src: url("assets/fonts/CrimsonPro.ttf") format("truetype"); font-weight: 200 900; font-style: normal; }}
  @font-face {{ font-family: "Crimson Pro"; src: url("assets/fonts/CrimsonPro-Italic.ttf") format("truetype"); font-weight: 200 900; font-style: italic; }}
  #root{{position:absolute;inset:0;overflow:hidden;background:#BCD8F0}}
  #w-canvas{{position:absolute;left:0;top:0;width:1080px;height:1920px}}
  .fp{{position:absolute;left:0;top:0;opacity:0;font-size:20px}}
  </style>
  <div id="root" data-composition-id="world" data-width="1080" data-height="1920">
    <canvas id="w-canvas" width="1080" height="1920"></canvas>
    <div class="fp" style="font-family:'Crimson Pro';font-style:italic">What if …</div><div class="fp" style="font-family:'Crimson Pro'">What if 1,037 mph</div>
    <div class="fp" style="font-family:Inter;font-weight:600">EARTH'S SPIN</div><div class="fp" style="font-family:Inter;font-weight:500">WIND</div>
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
    <title>Folge 17 – What if the Earth started spinning faster?</title>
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
