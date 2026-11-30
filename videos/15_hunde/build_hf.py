"""Folge 15 – Jeder Hund pinkelt an deinen Zaun (Deutsch, Low-Poly-3D nach Nutzer-Referenz) HyperFrames builder (canvas world + HUD + captions + ducked audio bed).
Run with the uv venv (numpy, soundfile):  /home/user/venvs/cb/bin/python build_hf.py
"""
import json, os, sys, html, subprocess
import numpy as np
import soundfile as sf
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "pipeline"))
import mixbed as MB  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
TL = json.load(open(os.path.join(HERE, "assets", "audio", "timeline.json")))
SCRIPT = {l["id"]: l for l in json.load(open(os.path.join(HERE, "script.json")))["lines"]}
LINES = {l["id"]: l for l in TL["lines"]}
WORDS = TL["words"]
for w in WORDS:
    w["t0"] = max(w["t0"], LINES[w["line"]]["t0"] - 0.02); w["t1"] = max(w["t1"], w["t0"] + 0.08)
    sl = SCRIPT[w["line"]]
    w["cls"] = ("red" if w["src"] in sl.get("red", []) else "cool" if w["src"] in sl.get("cool", []) else "hot") if w["key"] else ""
F = lambda v: f"{v:.3f}"
def L0(i): return round(LINES[i]["t0"], 3)
def L1(i): return round(LINES[i]["t1"], 3)
def wt(lid, sub, nth=0):
    hits = [w for w in WORDS if w["line"] == lid and sub.lower() in w["src"].lower()]
    if len(hits) <= nth:
        raise SystemExit(f"word '{sub}' not in {lid}")
    return round(hits[nth]["t0"], 3)








K = dict(jeden=wt("l00", "Jeden"), schild=wt("l01", "Schild"), hundeklo=wt("l01", "Hundeklo"), auto=wt("l02", "Auto"), vierzig=wt("l03", "vierzig"), kakteen=wt("l03", "Kakteen"),
         dogge=wt("l04", "Dogge"), kilo=wt("l04", "Kilo"), toilette=wt("l05", "Hundetoilette"), alle=wt("l06", "alle"), stadt=wt("l06", "Stadt"), schlange=wt("l07", "Schlange"), bielefeld=wt("l07", "Bielefeld"),
         hundepark=wt("l08", "Hundepark"), hektar=wt("l08", "Hektar"), springbrunnen=wt("l08", "Springbrunnen"), haus9=wt("l09", "Haus"), weg=wt("l09", "Weg"), haus10=wt("l10", "Haus"), park=wt("l10", "Park"),
         endlich=wt("l11", "Endlich"), zaun11=wt("l11", "Zaun"), haus12=wt("l12", "Haus"), einfachste=wt("l13", "einfachste"))
IDS = [l["id"] for l in TL["lines"]]
for i in IDS:
    K[i] = L0(i)
DUR = round(L1("l13") + 0.9, 2)
S = []
def shot(s, view, e, t, **kw):
    S.append(dict(s=round(s, 3), view=view, e=e, t=t, **kw))
shot(0, "street", [-1.6, 1.4, 10.5], [-2.7, 0.9, 4.6], e1=[-2.3, 1.15, 8.4], t1=[-2.9, 0.8, 4.6])
shot(K["jeden"] - 0.15, "street", [3, 3.6, 17], [-3, 1, 3], e1=[1.5, 3.2, 15])
shot(L0("l01") - 0.08, "street", [2.6, 1.8, 10.2], [-1, 1.2, 4.5], e1=[1.4, 1.6, 8.6])
shot(L0("l02") - 0.08, "street", [13.5, 2.0, 7.5], [7.0, 0.7, 0.2], e1=[12, 1.6, 6.2])
shot(L0("l03") - 0.08, "street", [-2, 6.5, 17], [-3.5, 0.4, 4.2], e1=[-3, 5, 13.5])
shot(L0("l04") - 0.08, "street", [-0.5, 1.1, 14], [-5.5, 1.7, 5], e1=[-0.5, 0.9, 12.5], t1=[-3.2, 1.9, 5])
shot(L0("l05") - 0.08, "street", [-8.6, 3, 12.5], [-15, 0.8, 5.3], e1=[-10, 2.4, 10.6])
shot(L0("l06") - 0.08, "street", [-9, 2.6, 12.5], [-40, 0.6, 8.5], e1=[-10, 3.4, 13.5])
shot(L0("l07") - 0.08, "aerial", [-12, 26, 30], [-60, 0, 9], e1=[-52, 26, 30], t1=[-110, 0, 9], fov=60)
shot(L0("l08") - 0.08, "street", [0, 42, -32], [0, 0, 22], e1=[5, 30, -18], t1=[0, 0, 28])
shot(K["springbrunnen"] - 0.2, "street", [11, 6, 21], [0, 2.2, 34], e1=[8, 5, 24])
shot(L0("l09") - 0.08, "street", [7, 7.5, 16], [0, 2.2, -8], e1=[6, 6.5, 12])
shot(L0("l10") - 0.08, "street", [36, 21, -26], [6, 5, 12], e1=[40, 23, -10])
shot(L0("l11") - 0.08, "street", [-1.6, 1.6, 11.5], [-1.6, 1.0, 3])
shot(K["zaun11"] - 0.35, "window", [0, 2.0, -7.6], [0, 2.0, 0.3], happy=True)
shot(L0("l12") - 0.08, "street", [-4, 15, 8], [9, 1.5, 34], e1=[-1, 12, 12])
shot(L0("l13") - 0.1, "window", [0.4, 2.0, -6.6], [0, 2.0, 0.3], happy=True, thumbs=True)
SHOTS = S
COSTS = [[0, "0 €", None], [K["schild"], "19 €", "+19 €"], [K["kakteen"], "1.259 €", "+1.240 €"], [K["toilette"], "48.300 €", "+47.041 €"], [K["hundepark"], "2,4 Mio. €", "+2,35 Mio. €"],
         [K["springbrunnen"], "2,9 Mio. €", "+500.000 €"], [K["park"], "7,9 Mio. €", "+5 Mio. €"]]
KEYS = sorted(round(w["t0"], 3) for w in WORDS if w["key"])
SHAKES = [[K["weg"] + 0.02, 0.35, 10], [K["l04"] + 0.35, 0.2, 7], [K["l04"] + 0.8, 0.2, 8], [K["l04"] + 1.25, 0.2, 9], [K["kilo"], 0.3, 10], [K["weg"], 0.4, 12], [K["l10"] + 2.5, 0.4, 10], [K["schild"], 0.15, 5]]
FLASHES = [[K["weg"], 0.25], [K["l10"] + 2.55, 0.3], [K["springbrunnen"], 0.15]]

def world_file():
    js = "\n".join(open(os.path.join(HERE, p)).read() for p in ("work/_prims.js", "work/_engine.js", "work/_world.js", "work/_render.js"))
    consts = (f"const K = {json.dumps(K)};\nconst SHOTS = {json.dumps(SHOTS)};\nconst COSTS = {json.dumps(COSTS, ensure_ascii=False)};\nconst KEYS = {json.dumps(KEYS)};\n"
              f"const SHAKES = {json.dumps(SHAKES)};\nconst FLASHES = {json.dumps(FLASHES)};\nconst DUR = {DUR};\nconst COVER = {'true' if COVER else 'false'};\n")
    return f"""<template>
  <style>
  #root{{position:absolute;inset:0;overflow:hidden;background:#6DBE4F;font-family:"Montserrat",sans-serif}}
  #w-canvas{{position:absolute;left:0;top:0;width:1080px;height:1920px}}
  .fw1{{position:absolute;left:0;top:0;opacity:0;font-family:"Montserrat";font-weight:800;font-size:20px}}
  .fw2{{position:absolute;left:0;top:0;opacity:0;font-family:"Montserrat";font-weight:900;font-size:20px}}
  .fw3{{position:absolute;left:0;top:0;opacity:0;font-family:"Montserrat";font-weight:700;font-size:20px}}
  </style>
  <div id="root" data-composition-id="world" data-width="1080" data-height="1920">
    <canvas id="w-canvas" width="1080" height="1920"></canvas>
    <div class="fw1">ÄÖÜß € 🐕 ♥</div><div class="fw2">ÄÖÜ</div><div class="fw3">KOSTEN</div>
  </div>
  <script>
{consts}
{js}
  </script>
</template>
"""

COLORS = {"hot": "#FFD23F", "red": "#FFD23F", "cool": "#FFD23F"}

def caption_groups():
    groups, cur = [], []
    for w in WORDS:
        if cur and (len(cur) >= 1 or cur[-1]["line"] != w["line"] or cur[-1]["w"][-1] in ".?!:,"
                    or sum(len(x["w"]) + 1 for x in cur) + len(w["w"]) > 15 or w["t0"] - cur[-1]["t1"] > 0.15):
            groups.append(cur); cur = []
        cur.append(w)
    if cur:
        groups.append(cur)
    out = []
    for i, g in enumerate(groups):
        t0 = max(0.1, g[0]["t0"] - 0.04)
        nxt = groups[i + 1][0]["t0"] - 0.04 if i + 1 < len(groups) else g[-1]["t1"] + 0.6
        out.append((g, round(t0, 3), round(min(nxt, g[-1]["t1"] + 0.4, DUR - 0.05), 3)))
    return out

def captions_file():
    divs, js = [], []
    for i, (g, t0, t1) in enumerate(caption_groups()):
        words = " ".join(f'<span id="c-g{i}-{j}" class="w {w["cls"]}">{html.escape(w["w"].rstrip(".,:;"))}</span>' for j, w in enumerate(g))
        total = sum(len(w["w"]) for w in g) + len(g) - 1
        fs = min(92, int(860 / (0.62 * max(total, 1))))
        style = f' style="font-size:{fs}px"' if fs < 92 else ""
        divs.append(f'<div id="c-g{i}" class="cg"{style}>{words}</div>')
        fi = min(0.12, max(0.04, (t1 - t0) * 0.35)); fo = max(t1 - 0.07, t0 + fi + 0.01)
        js.append(f'tl.fromTo("#c-g{i}", {{opacity:0, scale:0.86, y:14}}, {{opacity:1, scale:1, y:0, duration:{F(fi)}, ease:"back.out(2)"}}, {F(t0)});')
        js.append(f'tl.to("#c-g{i}", {{opacity:0, duration:{F(max(0.02, t1 - fo))}, ease:"power2.in"}}, {F(fo)});')
        js.append(f'tl.set("#c-g{i}", {{opacity:0, visibility:"hidden"}}, {F(t1)});')
        for j, w in enumerate(g):
            wt0 = max(t0, w["t0"] - 0.02)
            js.append(f'tl.fromTo("#c-g{i}-{j}", {{scale:1}}, {{scale:1.1, duration:0.07, ease:"power2.out"}}, {F(wt0)});')
            js.append(f'tl.to("#c-g{i}-{j}", {{scale:1, duration:0.16, ease:"power2.inOut"}}, {F(wt0 + 0.08)});')
    css_cls = "".join(f".cg .{k}{{color:{v}}}" for k, v in COLORS.items())
    return f"""<template>
  <style>
  #root{{position:absolute;inset:0;pointer-events:none}}
  .cg{{position:absolute;left:90px;top:1030px;width:900px;height:188px;display:flex;flex-wrap:wrap;justify-content:center;align-content:center;column-gap:30px;
      font:800 92px/1.0 "Montserrat",sans-serif;letter-spacing:0;color:#FFFFFF;-webkit-text-stroke:9px #111111;paint-order:stroke fill;
      text-shadow:0 6px 0 rgba(0,0,0,.45);opacity:0;overflow:visible;transform-origin:50% 50%}}
  .cg .w{{display:inline-block;transform-origin:50% 60%}}
  {css_cls}
  </style>
  <div id="root" data-composition-id="captions" data-width="1080" data-height="1920">
    {''.join(divs)}
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    {chr(10).join('    ' + j for j in js)}
    window.__timelines["captions"] = tl;
  </script>
</template>
"""

SFX = []
def sfx(f, t0, vol=0.4, dur=None, fade=0.0):
    SFX.append((f"s{len(SFX):03d}-{f}", f, round(max(0, t0), 3), vol, dur, fade))

def plan_sfx():
    sfx("bark", 0.05, 0.45); sfx("tapfill", 0.4, 0.3, 2.2, 0.4); sfx("whoosh", 0.0, 0.2)
    for i in range(5):
        tt = K["jeden"] - 0.1 + i * 0.22; sfx("bark" if i % 2 else "bark2", tt, 0.32, 0.6, 0.1); sfx("pour", tt + 0.1, 0.18, 0.5, 0.1)
    sfx("whoosh2", L0("l01") - 0.15, 0.25); sfx("dig", K["schild"] - 0.25, 0.4); sfx("thud", K["schild"], 0.45); sfx("chaching", K["schild"] + 0.05, 0.35)
    sfx("swish", L0("l02") - 0.15, 0.25); sfx("bark2", L0("l02") + 0.2, 0.35, 0.8, 0.1); sfx("tapfill", K["auto"] - 0.3, 0.3, 1.6, 0.3)
    for i in range(12):
        sfx("pop", K["kakteen"] - 0.3 + i * 0.085, 0.28)
    sfx("chaching", K["kakteen"] + 0.05, 0.35)
    sfx("giant", L0("l04") + 0.2, 0.5, 1.6, 0.2); sfx("bigbark", K["dogge"] + 0.05, 0.5); sfx("impact-bass-1", K["kilo"], 0.35); sfx("splash", K["kilo"] + 0.3, 0.35)
    sfx("whoosh3", L0("l05") - 0.15, 0.25); sfx("boing", K["toilette"] - 0.12, 0.4); sfx("chaching", K["toilette"] + 0.05, 0.35)
    sfx("dogs", L0("l06") - 0.1, 0.38, 4.2, 0.6); sfx("dogs2", L0("l06") + 1.4, 0.3)
    sfx("whoosh-cinematic", L0("l07") - 0.2, 0.3); sfx("honk", K["bielefeld"] - 0.2, 0.3); sfx("dogs2", K["schlange"], 0.25)
    sfx("whoosh", L0("l08") - 0.15, 0.3); sfx("riser", L0("l08"), 0.2, 1.0, 0.2); sfx("chaching", K["hundepark"] + 0.05, 0.4); sfx("fountain", K["springbrunnen"] - 0.1, 0.3, 2.6, 0.6); sfx("chime", K["springbrunnen"], 0.25)
    sfx("impact-bass-2", K["weg"] - 0.03, 0.45); sfx("thud", K["weg"], 0.4); sfx("glitch", K["weg"], 0.15)
    sfx("crane", L0("l10") - 0.05, 0.38, 2.6, 0.4); sfx("chaching", K["park"] + 0.05, 0.4); sfx("thud", K["l10"] + 2.5, 0.5); sfx("boom", K["l10"] + 2.5, 0.2)
    sfx("chime", K["endlich"] - 0.05, 0.3); sfx("pop", K["zaun11"] - 0.3, 0.25)
    sfx("dogs", L0("l12") - 0.1, 0.35, 2.4, 0.5); sfx("tapfill", K["haus12"] - 0.2, 0.3, 1.6, 0.4); sfx("bark", K["haus12"] + 0.3, 0.3)
    sfx("boing", K["einfachste"] - 0.05, 0.35); sfx("pop", L1("l13") + 0.1, 0.25)

SR = MB.SR
def load(p): return MB.load(p)

def mix_bed():
    voice = load(os.path.join(HERE, "assets", "audio", "voice.wav"))
    n = int((DUR + 0.5) * SR)
    music = np.zeros(n, np.float32); fx = np.zeros(n, np.float32)
    drone = load(os.path.join(HERE, "assets", "audio", "drone.mp3")); pulse = load(os.path.join(HERE, "assets", "audio", "pulse.mp3"))
    light = load(os.path.join(HERE, "assets", "audio", "music_light.mp3"))
    for trk, g, a, b in [(light, 0.2, 0, DUR), (pulse, 0.05, L0("l04"), L1("l10"))]:
        i0, i1 = int(a * SR), min(n, int(b * SR)); L = min(i1 - i0, len(trk)); env = np.ones(L, np.float32); fi, fo = int(0.5 * SR), int(0.6 * SR)
        env[:fi] *= np.linspace(0, 1, fi); env[-fo:] *= np.linspace(1, 0, fo)
        music[i0:i0 + L] += g * trk[:L] * env
    cache = {}
    for (sid, f, st, vol, dur, fade) in SFX:
        if f not in cache:
            cache[f] = load(os.path.join(HERE, "assets", "sfx", f + ".mp3"))
        MB.place(fx, cache[f], st, vol, dur, fade)
    act = MB.voice_activity(voice, n)
    bed = MB.duck(music, act, 0.6) + 0.8 * MB.duck(fx, act, 0.4)
    bed = MB.protect_dialogue(bed, voice, gap_db=12.0)
    peak = float(np.max(np.abs(bed))) or 1
    if peak > 0.95: bed *= 0.95 / peak
    sf.write(os.path.join(HERE, "assets", "audio", "bed.wav"), np.stack([bed, bed], 1), SR)
    ondisk, _ = sf.read(os.path.join(HERE, "assets", "audio", "bed.wav"), dtype="float32")
    print("  speech gap (bed.wav vs voice):", MB.speech_gap_report(voice, ondisk.mean(1)))
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-loglevel", "error", "-i", os.path.join(HERE, "assets", "audio", "voice.wav"), "-af",
                    "equalizer=f=3000:t=q:w=1.2:g=2.5,equalizer=f=180:t=q:w=1:g=-1.5", os.path.join(HERE, "assets", "audio", "voice_eq.wav")], check=True)

def index_file():
    au = [f'      <audio id="a-voice" class="clip" src="assets/audio/voice_eq.wav" data-start="0" data-duration="{F(DUR)}" data-track-index="3" data-volume="1"></audio>',
          f'      <audio id="a-bed" class="clip" src="assets/audio/bed.wav" data-start="0" data-duration="{F(DUR)}" data-track-index="4" data-volume="1"></audio>']
    return f"""<!doctype html>
<html lang="de">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <title>Folge 15 – Jeder Hund pinkelt an deinen Zaun</title>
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
      <div id="captions"{' data-hidden="true"' if COVER else ''} data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="{F(DUR)}" data-track-index="2" data-track-kind="captions" data-width="1080" data-height="1920" style="z-index:20"></div>
{chr(10).join(au)}
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
"""

COVER = "--cover" in sys.argv

if __name__ == "__main__":
    plan_sfx()
    have = {f.rsplit(".", 1)[0] for f in os.listdir(os.path.join(HERE, "assets", "sfx"))}
    missing = sorted({f for _, f, *_ in SFX if f not in have})
    if missing:
        raise SystemExit(f"missing sfx: {missing}")
    if "--no-audio" not in sys.argv and not COVER:
        mix_bed()
    os.makedirs(os.path.join(HERE, "compositions"), exist_ok=True)
    open(os.path.join(HERE, "compositions", "world.html"), "w").write(world_file())
    open(os.path.join(HERE, "compositions", "captions.html"), "w").write(captions_file())
    open(os.path.join(HERE, "index.html"), "w").write(index_file())
    print("built", DUR, "s,", len(SFX), "sfx,", len(caption_groups()), "caption groups")
