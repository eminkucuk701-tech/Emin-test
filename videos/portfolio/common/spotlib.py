"""Shared builder for the portfolio spots (9:16 canvas world + voice + music/SFX bed).
A spot's build_hf.py fills a Spot() and calls build(spot)."""
import json, os, sys, subprocess
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "pipeline"))
import mixbed as MB  # noqa: E402

SR = MB.SR
COMMON = os.path.dirname(os.path.abspath(__file__))
RNG = np.random.default_rng(7)


class Spot:
    def __init__(self, here):
        self.here = here
        TL = json.load(open(os.path.join(here, "assets", "audio", "timeline.json")))
        self.script = {l["id"]: l for l in json.load(open(os.path.join(here, "script.json")))["lines"]}
        self.words = TL["words"]
        paras = json.load(open(os.path.join(here, "script_p.json")))["lines"]
        self.lines = {}
        for p in paras:   # paragraphs -> sentence ids
            pw = [w for w in self.words if w["line"] == p["id"]]; i = 0
            for lid in p["members"]:
                n = len(self.script[lid]["text"].split()); chunk = pw[i:i + n]; i += n
                for w in chunk: w["line"] = lid
                self.lines[lid] = {"t0": chunk[0]["t0"], "t1": chunk[-1]["t1"] + 0.05}
            assert i == len(pw), (p["id"], i, len(pw))
        for i in range(len(self.words) - 2):   # "7 Uhr 40." -> "07:40."
            a, b, c = self.words[i:i + 3]
            if b["src"] == "Uhr" and a["w"].isdigit() and c["w"].rstrip(".").isdigit():
                a["w"] = f"{int(a['w']):02d}:{int(c['w'].rstrip('.')):02d}" + ("." if c["w"].endswith(".") else ""); a["t1"] = c["t1"]; b["w"] = ""; c["w"] = ""
        self.scenes, self.ovl, self.quakes, self.punch, self.flashes = [], [], [], [], []
        self.sfx, self.syn = [], []
        self.music = []          # (file, src_start, dst_start, dur, gain)
        self.consts = {}
        self.endhold = 1.4
        self.cover_t = 0.5
        self.cover = []
        self.title = "Spot"
        self.voice_fx = []       # (t0, t1, kind)
        self.voice_src = "voice.wav"   # voice file in assets/audio the mix starts from

    # timing helpers
    def L0(self, i): return round(self.lines[i]["t0"], 3)
    def L1(self, i): return round(self.lines[i]["t1"], 3)
    def _hit(self, lid, sub, nth=0):
        hits = [w for w in self.words if w["line"] == lid and sub.lower() in w["src"].lower()]
        if len(hits) <= nth: raise SystemExit(f"word '{sub}' not in {lid}")
        return hits[nth]
    def wt(self, lid, sub, nth=0): return round(self._hit(lid, sub, nth)["t0"], 3)
    def we(self, lid, sub, nth=0): return round(self._hit(lid, sub, nth)["t1"], 3)
    @property
    def last(self): return max(v["t1"] for v in self.lines.values())
    @property
    def dur(self): return round(self.last + self.endhold, 2)

    def scene(self, s, id, **kw): self.scenes.append(dict(s=round(s, 3), id=id, **kw))
    def text(self, a, b, s, y, size=120, color="#FFFFFF", style="slam", rot=0.0): self.ovl.append([round(a, 3), round(b, 3), s, y, size, color, style, rot])
    def quake(self, t, amp=0.6, d=0.35): self.quakes.append([round(t, 3), amp, d])
    def hit(self, t): self.punch.append(round(t, 3))
    def flash(self, t, a=0.6, col="rgba(255,255,255,A)"): self.flashes.append([round(t, 3), a, col])
    def fx(self, f, t0, vol=0.4, dur=None, fade=0.0): self.sfx.append((f, round(t0, 3), vol, dur, fade))
    def synth(self, fn, t0, g=1.0): self.syn.append((fn, t0, g))

    def captions(self):
        KEYW = {}
        for lid, sl in self.script.items():
            for k in sl.get("keys", []): KEYW.setdefault(lid, set()).add(k.lower())
        ws = [w for w in self.words if w["w"]]; groups, cur = [], []
        for w in ws:
            if cur and (len(cur) >= 3 or cur[-1]["line"] != w["line"] or cur[-1]["w"][-1] in ".?!:,"
                        or sum(len(x["w"]) + 1 for x in cur) + len(w["w"]) > 15 or w["t0"] - cur[-1]["t1"] > 0.25):
                groups.append(cur); cur = []
            cur.append(w)
        if cur: groups.append(cur)
        out = []
        for i, g in enumerate(groups):
            t0 = max(0.05, g[0]["t0"] - 0.04); nxt = groups[i + 1][0]["t0"] - 0.04 if i + 1 < len(groups) else g[-1]["t1"] + 0.6
            out.append(dict(t0=round(t0, 3), t1=round(min(nxt, g[-1]["t1"] + 0.45, self.last + 0.3), 3),
                            w=[dict(w=x["w"], t0=round(x["t0"], 3), t1=round(x["t1"], 3), key=x["src"].lower() in KEYW.get(x["line"], set()), line=x["line"]) for x in g]))
        return out


# ---------------------------------------------------------------- audio helpers (synths)
def T(n): return np.arange(n) / SR
def lp(x, fc, o=2): return sosfilt(butter(o, fc, "low", fs=SR, output="sos"), x)
def hp(x, fc, o=2): return sosfilt(butter(o, fc, "high", fs=SR, output="sos"), x)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], "band", fs=SR, output="sos"), x)
def add(buf, x, t0, g=1.0):
    i0 = int(max(0, t0) * SR); L = min(len(x), len(buf) - i0)
    if L > 0: buf[i0:i0 + L] += x[:L] * g
def env_ad(n, a=0.005, r=0.01):
    e = np.ones(n); na, nr = max(1, int(a * SR)), max(1, int(r * SR)); e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr); return e
def tone(f, d, g=1.0): t = T(int(d * SR)); return np.sin(2 * np.pi * f * t) * env_ad(len(t), 0.005, 0.03) * g
def tick(g=1.0, f=1600): t = T(int(0.025 * SR)); return np.sin(2 * np.pi * f * t) * np.exp(-t * 220) * g
def pluck(f, g=1.0, d=0.5): t = T(int(d * SR)); return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 9) * (1 - np.exp(-t * 900)) * g
def buzz(d, f=118, g=1.0):   # small electric motor (lint shaver)
    t = T(int(d * SR)); ph = 2 * np.pi * np.cumsum(f * (1 + 0.01 * np.sin(2 * np.pi * 7 * t))) / SR
    s = sum(np.sin(k * ph) / k for k in range(1, 14)) * (0.85 + 0.15 * np.sin(2 * np.pi * 31 * t)) + hp(RNG.standard_normal(len(t)), 3000) * 0.15
    return bp(s, 150, 6000) * env_ad(len(t), 0.03, 0.08) * g
def bubbles(d, g=1.0):   # gurgling radiator
    n = int(d * SR); s = np.zeros(n); k = 0.0
    while k < d - 0.08:
        f = 300 + 700 * RNG.random(); L = int((0.03 + 0.05 * RNG.random()) * SR); tt = np.arange(L) / SR
        add(s, np.sin(2 * np.pi * f * (1 + 3 * tt) * tt) * np.exp(-tt * 60), k, 0.4 + 0.6 * RNG.random()); k += 0.04 + 0.12 * RNG.random()
    return lp(s, 2500) * g
def hiss(d=1.5, g=1.0): t = T(int(d * SR)); return hp(RNG.standard_normal(len(t)), 2500) * np.minimum(1, t / 0.05) * np.minimum(1, (d - t) / 0.2) * g
def boom(g=1.0): t = T(int(1.5 * SR)); return (np.sin(2 * np.pi * (40 + 60 * np.exp(-t * 8)) * t) * np.exp(-t * 3)) * g
def whoosh(d=0.45, g=1.0):
    t = T(int(d * SR)); u = t / d; return bp(RNG.standard_normal(len(t)), 400, 5000) * np.sin(np.pi * u) ** 2 * g


def lofi(d, bpm=84, g=1.0, chords=((261.6, 329.6, 392.0, 493.9), (220.0, 261.6, 329.6, 392.0), (174.6, 220.0, 261.6, 329.6), (196.0, 246.9, 293.7, 349.2))):
    """Simple warm lo-fi loop: soft electric-piano chords, kick, rim, hats, vinyl noise."""
    n = int(d * SR); s = np.zeros(n); bt = 60 / bpm; k = 0
    while k * bt < d:
        t0 = k * bt
        if k % 4 == 0:
            ch = chords[(k // 4) % len(chords)]
            for f in ch:
                L = int(bt * 4 * SR); tt = np.arange(L) / SR
                ep = (np.sin(2 * np.pi * f * tt) + 0.25 * np.sin(4 * np.pi * f * tt) * np.exp(-tt * 3)) * np.exp(-tt * 0.9) * (1 - np.exp(-tt * 60))
                add(s, ep * 0.12, t0)
        if k % 2 == 0:
            L = int(0.25 * SR); tt = np.arange(L) / SR; add(s, np.sin(2 * np.pi * (50 + 70 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 14) * 0.6, t0)
        else:
            L = int(0.08 * SR); add(s, bp(RNG.standard_normal(L), 1500, 4000) * np.exp(-np.arange(L) / SR * 50) * 0.25, t0 + 0.01)
        for h in (0.0, 0.5):
            L = int(0.04 * SR); add(s, hp(RNG.standard_normal(L), 7000) * np.exp(-np.arange(L) / SR * 120) * 0.08, t0 + h * bt + 0.012)
        k += 1
    s += hp(RNG.standard_normal(n), 3000) * 0.004 + (RNG.random(n) > 0.9996) * 0.15
    return lp(s, 6000) * g


def soft_corporate(d, bpm=96, g=1.0):
    """Calm, trustworthy bed: piano arpeggio + pad + light pulse (C – G – Am – F)."""
    n = int(d * SR); s = np.zeros(n); bt = 60 / bpm
    prog = [(130.8, 196.0, 261.6, 329.6), (98.0, 196.0, 246.9, 293.7), (110.0, 220.0, 261.6, 329.6), (87.3, 174.6, 220.0, 261.6)]
    k = 0
    while k * bt < d:
        ch = prog[(k // 8) % 4]; t0 = k * bt
        f = ch[1 + (k % 3)] * 2 if k % 2 else ch[1 + (k % 3)]
        L = int(1.2 * SR); tt = np.arange(L) / SR
        add(s, (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(4 * np.pi * f * tt) * np.exp(-tt * 4)) * np.exp(-tt * 2.5) * (1 - np.exp(-tt * 300)) * 0.12, t0)
        if k % 8 == 0:
            L = int(8 * bt * SR); tt = np.arange(L) / SR; pad = sum(np.sin(2 * np.pi * x * tt) for x in ch) * np.minimum(1, tt / 0.6) * np.minimum(1, (8 * bt - tt) / 0.6)
            add(s, lp(pad, 900) * 0.035, t0)
            add(s, np.sin(2 * np.pi * ch[0] / 2 * tt) * np.exp(-tt * 0.6) * 0.12, t0)
        if k % 2 == 0:
            L = int(0.05 * SR); add(s, hp(RNG.standard_normal(L), 6000) * np.exp(-np.arange(L) / SR * 90) * 0.05, t0)
        k += 1
    return s * g


# ---------------------------------------------------------------- mix
def voice_eq(sp):
    src = os.path.join(sp.here, "assets", "audio", sp.voice_src); out = os.path.join(sp.here, "assets", "audio", "voice_eq.wav")
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-loglevel", "error", "-i", src, "-af",
                    "acompressor=threshold=-30dB:ratio=3:attack=4:release=140:makeup=2,equalizer=f=140:t=q:w=1:g=1.5,equalizer=f=3200:t=q:w=1.2:g=2,alimiter=limit=0.95:level=false",
                    "-ar", str(SR), "-ac", "1", out], check=True)
    return MB.load(out)


def mix(sp):
    voice = voice_eq(sp)
    n = int((sp.dur + 0.5) * SR); music = np.zeros(n); fx = np.zeros(n, np.float32); sy = np.zeros(n)
    for item in sp.music:
        if callable(item[0]):
            fn, dst, g = item; add(music, fn(), dst, g); continue
        f, s0, dst, d, g = item; x = MB.load(os.path.join(sp.here, "assets", "music", f)).astype(np.float64)
        need = int(d * SR); seg = x[int(s0 * SR):]
        while len(seg) < need:   # loop with a short crossfade
            cf = int(0.4 * SR); nxt = x[int(s0 * SR):]; seg = np.concatenate([seg[:-cf], seg[-cf:] * np.linspace(1, 0, cf) + nxt[:cf] * np.linspace(0, 1, cf), nxt[cf:]])
        seg = seg[:need].copy(); fo = int(1.0 * SR); seg[-fo:] *= np.linspace(1, 0, fo); seg[:int(0.05 * SR)] *= np.linspace(0, 1, int(0.05 * SR)); add(music, seg, dst, g)
    cache = {}
    for f, st, vol, dur, fade in sp.sfx:
        if f not in cache:
            p = os.path.join(sp.here, "assets", "sfx", f + ".mp3")
            cache[f] = MB.load(p)
        clip = cache[f]
        if st < 0: clip = clip[int(-st * SR):]; st = 0.0
        MB.place(fx, clip, st, vol, dur, fade)
    for fn, t0, g in sp.syn: add(sy, fn(), t0, g)
    act = MB.voice_activity(voice, n, release=0.7)
    bed = 2.2 * MB.duck(music.astype(np.float32), act, 0.55) + MB.duck((fx + sy).astype(np.float32), act, 0.25)
    bed = MB.protect_dialogue(bed, voice, gap_db=11.0)
    hop = int(0.01 * SR); nv = min(len(voice), n) // hop
    vrms = 20 * np.log10(np.sqrt(np.mean(voice[:nv * hop].reshape(nv, hop) ** 2, axis=1)) + 1e-9)
    vsp = np.convolve(10 ** (vrms / 10), np.ones(40) / 40, "same"); vmed = float(np.median(10 * np.log10(vsp[vrms > -30] + 1e-12)))
    target = 10 ** ((vmed + 10.0) / 20); nb = len(bed) // hop
    env = np.sqrt(np.convolve(np.mean(bed[:nb * hop].reshape(nb, hop) ** 2, axis=1), np.ones(5) / 5, "same")) + 1e-9
    want = np.minimum(1.0, target / env); gsm = np.ones(nb); gcur = 1.0
    for i in range(nb):
        gcur = want[i] if want[i] < gcur else gcur + (want[i] - gcur) * 0.04
        gsm[i] = gcur
    bed = (bed * np.interp(np.arange(len(bed)), np.arange(nb) * hop + hop / 2, gsm)).astype(np.float32)
    bed = np.where(np.abs(bed) > 0.7, np.sign(bed) * (0.7 + 0.28 * np.tanh((np.abs(bed) - 0.7) / 0.28)), bed)
    out = np.zeros(n, np.float32); L = min(n, len(voice)); out[:L] = voice[:L]; mixd = out + bed
    pk = float(np.max(np.abs(mixd)))
    if pk > 0.97: mixd *= 0.97 / pk
    sf.write(os.path.join(sp.here, "assets", "audio", "mix.wav"), np.stack([mixd, mixd], 1), SR)
    print("  speech gap:", MB.speech_gap_report(voice, bed), " speech level", round(vmed, 1))


def world_file(sp, js_files, cover):
    js = "\n".join(open(p).read() for p in [os.path.join(COMMON, "_prims.js"), os.path.join(COMMON, "_base.js")] + [os.path.join(sp.here, f) for f in js_files] + [os.path.join(COMMON, "_spot.js")])
    for i, S in enumerate(sp.scenes): S["e"] = sp.scenes[i + 1]["s"] if i + 1 < len(sp.scenes) else sp.dur
    D = dict(SCENES=sp.scenes, CAPG=sp.captions(), OVL=sp.ovl, QUAKES=sorted(sp.quakes), PUNCH=sorted(sp.punch), FLASHES=sp.flashes, COVERTXT=sp.cover, SPOTK=sp.consts)
    consts = "".join(f"const {k} = {json.dumps(v, ensure_ascii=False)};\n" for k, v in D.items())
    consts += f"const DUR = {sp.dur};\nconst LAST = {round(sp.last, 3)};\nconst COVER = {'true' if cover else 'false'};\nconst COVER_T = {sp.cover_t};\n"
    fonts = os.path.join(sp.here, "assets", "fonts"); extra = ""   # project-local fonts (variable TTFs), used when present
    for fam, fn, wr in (("Montserrat", "Montserrat.ttf", "100 900"), ("Caveat", "Caveat.ttf", "400 700"), ("Crimson Pro", "CrimsonPro.ttf", "200 900")):
        if os.path.exists(os.path.join(fonts, fn)): extra += f'  @font-face{{font-family:"{fam}";font-weight:{wr};src:url("assets/fonts/{fn}") format("truetype")}}\n'
    return f"""<template>
  <style>
{extra}  @font-face{{font-family:"JetBrains Mono";font-weight:700;src:url("assets/fonts/JetBrainsMono-Bold.ttf") format("truetype")}}
  #root{{position:absolute;inset:0;overflow:hidden;background:#000}}
  #w-canvas{{position:absolute;left:0;top:0;width:1080px;height:1920px}}
  .fp{{position:absolute;left:0;top:0;opacity:0;font-size:20px}}
  </style>
  <div id="root" data-composition-id="world" data-width="1080" data-height="1920">
    <canvas id="w-canvas" width="1080" height="1920"></canvas>
    <div class="fp" style="font-family:Montserrat;font-weight:900">ÄÖÜß STOPP €</div><div class="fp" style="font-family:Montserrat;font-weight:800">Werner Haustechnik</div><div class="fp" style="font-family:Montserrat;font-weight:700">Café Morgenrot</div>
    <div class="fp" style="font-family:Montserrat;font-weight:600">Warenkorb</div><div class="fp" style="font-family:'JetBrains Mono';font-weight:700">07:40 19,99</div><div class="fp" style="font-family:Caveat;font-weight:700">Geh zum Turm</div><div class="fp" style="font-family:'Crimson Pro';font-weight:700">Über 630 Sitze</div>
  </div>
  <script>
{consts}
{js}
  </script>
</template>
"""


def index_file(sp):
    F = lambda v: f"{v:.3f}"
    return f"""<!doctype html>
<html lang="de">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <title>{sp.title}</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #000; }}
      #root {{ position: relative; width: 1080px; height: 1920px; overflow: hidden; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{F(sp.dur)}" data-width="1080" data-height="1920">
      <div id="world" data-composition-id="world" data-composition-src="compositions/world.html" data-start="0" data-duration="{F(sp.dur)}" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920" style="z-index:1"></div>
      <audio id="a-mix" class="clip" src="assets/audio/mix.wav" data-start="0" data-duration="{F(sp.dur)}" data-track-index="3" data-volume="1"></audio>
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
"""


def build(sp, js_files=("work/_scenes.js",)):
    cover = "--cover" in sys.argv
    have = {f.rsplit(".", 1)[0] for f in os.listdir(os.path.join(sp.here, "assets", "sfx"))}
    missing = sorted({f for f, *_ in sp.sfx if f not in have})
    if missing: raise SystemExit(f"missing sfx: {missing}")
    if "--no-audio" not in sys.argv and not cover: mix(sp)
    os.makedirs(os.path.join(sp.here, "compositions"), exist_ok=True)
    open(os.path.join(sp.here, "compositions", "world.html"), "w").write(world_file(sp, js_files, cover))
    open(os.path.join(sp.here, "index.html"), "w").write(index_file(sp))
    print("built", sp.dur, "s,", len(sp.scenes), "scenes,", len(sp.sfx) + len(sp.syn), "sounds")
    for i, S in enumerate(sp.scenes): print(f"  {S['s']:6.2f}  {S['id']}")
