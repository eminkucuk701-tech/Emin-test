"""Folge 11 – What if the Moon came 1,000 km closer every day? (English) HyperFrames builder (canvas world + HUD + captions + ducked audio bed).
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




K = dict(
    rings=wt("l00", "rings"), gone=wt("l00", "gone"),
    every=wt("l01", "Every"), day1=wt("l02", "Day"), d100=wt("l03", "Day"), bigger=wt("l03", "bigger"), higher3=wt("l03", "higher"),
    d200=wt("l04", "Day"), wide=wt("l04", "wide"), nine=wt("l04", "nine"), floods=wt("l04", "floods"),
    ground=wt("l05", "ground"), three=wt("l05", "three"),
    d300=wt("l06", "Day"), hundred=wt("l06", "hundred"), ocean=wt("l06", "ocean"),
    d366=wt("l07", "Day"), twenty=wt("l07", "twenty"), cracks=wt("l07", "cracks"),
    ripping=wt("l08", "ripping"), roche=wt("l08", "Roche"),
    d375=wt("l09", "Day"), billions=wt("l09", "Billions"), ringw=wt("l09", "ring"),
    years=wt("l10", "years"), meteors=wt("l10", "meteors"), never=wt("l10", "never"),
    saturn=wt("l11", "Saturn"), here=wt("l11", "here"),
)
IDS = [l["id"] for l in TL["lines"]]
for i in IDS:
    K[i] = L0(i)
DUR = round(L1("l11") + 0.5, 2)

SHOTS = [
    dict(s=0, fx=540, fy=700, k0=1.05, k1=1.16),
    dict(s=K["gone"] - 0.25, fx=540, fy=560, k0=1.15, k1=1.25, hard=True),
    dict(s=L0("l01") - 0.05, fx=540, fy=760, k0=1.0, k1=1.04),
    dict(s=L0("l02") - 0.08, fx=540, fy=760, k0=1.0, k1=1.06),
    dict(s=K["d100"] - 0.08, fx=540, fy=760, k0=1.6, k1=1.7, moon=True, hard=True),
    dict(s=K["higher3"] - 0.6, fx=540, fy=1290, k0=1.6, k1=1.7, hard=True),
    dict(s=K["d200"] - 0.08, fx=540, fy=760, k0=1.0, k1=1.06),
    dict(s=K["wide"] - 0.25, fx=540, fy=760, k0=1.5, k1=1.6, moon=True, hard=True),
    dict(s=K["floods"] - 0.25, fx=540, fy=1180, k0=1.7, k1=1.8, hard=True, tilt=0.03),
    dict(s=L0("l05") - 0.08, fx=540, fy=900, k0=1.15, k1=1.2, tilt=0.02),
    dict(s=K["d300"] - 0.08, fx=540, fy=760, k0=1.0, k1=1.08),
    dict(s=K["ocean"] - 0.3, fx=500, fy=1050, k0=1.6, k1=1.7, hard=True, tilt=-0.04),
    dict(s=K["d366"] - 0.08, fx=540, fy=700, k0=1.0, k1=1.1),
    dict(s=K["cracks"] - 0.15, fx=540, fy=560, k0=1.4, k1=1.5, moon=True, slow=0.5, hard=True),
    dict(s=K["ripping"] - 0.1, fx=540, fy=640, k0=1.0, k1=1.1),
    dict(s=K["roche"] - 0.12, fx=540, fy=470, k0=1.45, k1=1.55, hard=True),
    dict(s=K["d375"] - 0.08, fx=540, fy=700, k0=1.05, k1=1.15),
    dict(s=K["meteors"] - 0.2, fx=700, fy=420, k0=1.45, k1=1.55, hard=True),
    dict(s=K["never"] - 0.25, fx=540, fy=800, k0=1.0, k1=1.06),
    dict(s=L0("l11") - 0.08, fx=540, fy=700, k0=1.1, k1=1.2),
]
DAYS = [[0, 380, 0.01], [L0("l02") - 0.1, 1, 0.01], [K["d100"], 100, 0.7], [K["d200"], 200, 0.7], [K["d300"], 300, 0.7], [K["d366"], 366, 0.7],
        [K["ripping"] - 0.2, 370, 2.6], [K["d375"], 375, 0.6], [K["years"], 380, 1.0]]
DAYCARDS = [[K["day1"] - 0.05, "Day 1"], [K["d100"] - 0.05, "Day 100"], [K["d200"] - 0.05, "Day 200"], [K["d300"] - 0.05, "Day 300"], [K["d366"] - 0.05, "Day 366"], [K["d375"] - 0.05, "Day 375"]]
CARDS = []
KEYS = sorted(round(w["t0"], 3) for w in WORDS if w["key"])
LABELS = [dict(s="ROCHE LIMIT", x=540, y=900, t=K["roche"], d=1.1, c="#FF8A3A", size=110, rot=-0.06)]
IFRAMES = [K["gone"], K["cracks"], K["ripping"]]
RADIAL = [[0, K["gone"], 0.45], [K["cracks"], K["cracks"] + 0.8, 0.9], [K["ripping"], K["roche"], 0.7]]
GLITCHES = [K["gone"], K["cracks"], K["ripping"], K["floods"], K["ocean"]] + [c[0] for c in DAYCARDS]
IMPACTS = [[K["gone"], 540, 400], [K["cracks"], 540, 380], [K["ripping"], 540, 400], [K["d375"], 540, 700]] + [[c[0], 540, 640] for c in DAYCARDS]
SHAKES = [[K["gone"], 0.5, 18], [K["cracks"], 0.6, 20], [K["ripping"], 0.8, 16], [K["floods"], 0.4, 10], [K["ocean"], 0.5, 12], [K["d300"], 0.4, 8]] + [[c[0], 0.25, 6] for c in DAYCARDS]
FLASHES = [[K["gone"], 0.6], [K["cracks"], 0.7], [K["d375"] - 0.05, 0.4]] + [[c[0], 0.25] for c in DAYCARDS]

def world_file():
    js = open(os.path.join(HERE, "scenes.js")).read() + "\n" + open(os.path.join(HERE, "lib.js")).read() + "\nstart();\n"
    consts = (f"const K = {json.dumps(K)};\nconst SHOTS = {json.dumps(SHOTS)};\nconst LABELS = {json.dumps(LABELS, ensure_ascii=False)};\n"
              f"const CARDS = {json.dumps(CARDS, ensure_ascii=False)};\n"
              f"const DAYS = {json.dumps(DAYS)};\nconst DAYCARDS = {json.dumps(DAYCARDS)};\nconst IFRAMES = {json.dumps(IFRAMES)};\nconst RADIAL = {json.dumps(RADIAL)};\nconst GLITCHES = {json.dumps(GLITCHES)};\nconst IMPACTS = {json.dumps(IMPACTS)};\nconst KEYS = {json.dumps(KEYS)};\n"
              f"const SHAKES = {json.dumps(SHAKES)};\nconst FLASHES = {json.dumps(FLASHES)};\nconst DUR = {DUR};\nconst COVER = {'true' if COVER else 'false'};\n")
    return f"""<template>
  <style>
  #root{{position:absolute;inset:0;overflow:hidden;background:#060A18;font-family:"Oswald",sans-serif}}
  #w-canvas{{position:absolute;left:0;top:0;width:1080px;height:1920px}}
  .fw1{{position:absolute;left:0;top:0;opacity:0;font-family:"League Gothic";font-size:20px}}
  .fw2{{position:absolute;left:0;top:0;opacity:0;font-family:"Oswald";font-weight:700;font-size:20px}}
  .fw3{{position:absolute;left:0;top:0;opacity:0;font-family:"Playfair Display";font-weight:900;font-size:20px}}
  </style>
  <div id="root" data-composition-id="world" data-width="1080" data-height="1920">
    <canvas id="w-canvas" width="1080" height="1920"></canvas>
    <div class="fw1">◀ ↕ 1,000</div><div class="fw2">ÄÖÜ</div><div class="fw3">Day 100</div>
  </div>
  <script>
{consts}
{js}
  </script>
</template>
"""

COLORS = {"hot": "#FFA51F", "red": "#FF4438", "cool": "#5CE1FF"}

def caption_groups():
    groups, cur = [], []
    for w in WORDS:
        if cur and (len(cur) >= 3 or cur[-1]["line"] != w["line"] or cur[-1]["w"][-1] in ".?!:,"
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
        fs = min(112, int(620 / (0.4 * max(total, 1))))
        style = f' style="font-size:{fs}px"' if fs < 112 else ""
        divs.append(f'<div id="c-g{i}" class="cg"{style}>{words}</div>')
        fi = min(0.12, max(0.04, (t1 - t0) * 0.35)); fo = max(t1 - 0.07, t0 + fi + 0.01)
        js.append(f'tl.fromTo("#c-g{i}", {{opacity:0, scale:0.86, y:14}}, {{opacity:1, scale:1, y:0, duration:{F(fi)}, ease:"back.out(2)"}}, {F(t0)});')
        js.append(f'tl.to("#c-g{i}", {{opacity:0, duration:{F(max(0.02, t1 - fo))}, ease:"power2.in"}}, {F(fo)});')
        js.append(f'tl.set("#c-g{i}", {{opacity:0, visibility:"hidden"}}, {F(t1)});')
        for j, w in enumerate(g):
            wt0 = max(t0, w["t0"] - 0.02)
            js.append(f'tl.fromTo("#c-g{i}-{j}", {{scale:1}}, {{scale:1.1, duration:0.07, ease:"power2.out"}}, {F(wt0)});')
            js.append(f'tl.to("#c-g{i}-{j}", {{scale:1, duration:0.16, ease:"power2.inOut"}}, {F(wt0 + 0.08)});')
            if not w["cls"]:
                js.append(f'tl.set("#c-g{i}-{j}", {{color:"#FFE14A"}}, {F(wt0)});')
                js.append(f'tl.set("#c-g{i}-{j}", {{color:"#FFFFFF"}}, {F(min(t1, max(wt0 + 0.12, w["t1"])))});')
    css_cls = "".join(f".cg .{k}{{color:{v}}}" for k, v in COLORS.items())
    return f"""<template>
  <style>
  #root{{position:absolute;inset:0;pointer-events:none}}
  .cg{{position:absolute;left:136px;top:1046px;width:628px;height:188px;display:flex;flex-wrap:wrap;justify-content:center;align-content:center;column-gap:30px;
      font:400 112px/1.0 "League Gothic",sans-serif;letter-spacing:2px;text-transform:uppercase;color:#FFFFFF;-webkit-text-stroke:10px #1A0A0A;paint-order:stroke fill;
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
    SFX.append((f"s{len(SFX):02d}-{f}", f, round(max(0, t0), 3), vol, dur, fade))

def plan_sfx():
    sfx("subdrop", 0, 0.4); sfx("impact-bass-1", 0, 0.35); sfx("wind", 0, 0.18, K["gone"], 0.5)
    for t0 in (0.25, 0.95, 1.7):
        sfx("fireball", t0, 0.3)
    sfx("riser", K["gone"] - 1.3, 0.2, 1.2, 0.3)
    sfx("explosion", K["gone"] - 0.05, 0.5); sfx("smash", K["gone"], 0.4); sfx("boom", K["gone"], 0.4); sfx("impact-bass-2", K["gone"], 0.45); sfx("glitch", K["gone"] + 0.05, 0.2)
    sfx("vhs", L0("l01"), 0.3, L0("l02") - L0("l01") - 0.1, 0.15); sfx("rewind", L0("l01") + 0.05, 0.3); sfx("clockfast", L0("l01") + 0.4, 0.2, 2.0, 0.4)
    sfx("waves", L0("l02") - 0.1, 0.3, L1("l03") - L0("l02") + 0.4, 0.6); sfx("city", L0("l02") - 0.1, 0.18, L1("l04") - L0("l02"), 0.6)
    for ct, _ in DAYCARDS:
        sfx("whoosh3", ct - 0.18, 0.25); sfx("impact-bass-1", ct, 0.32); sfx("tick", ct + 0.05, 0.12, 0.5, 0.2)
    sfx("riserhit", K["bigger"] - 0.25, 0.2); sfx("splash", K["higher3"] - 0.1, 0.35)
    sfx("waves2", L0("l04") - 0.1, 0.32, L1("l06") - L0("l04") + 0.3, 0.6); sfx("pop", K["wide"] - 0.05, 0.25)
    sfx("siren", K["floods"] - 0.3, 0.22, 2.6, 0.6); sfx("splash", K["floods"], 0.4)
    sfx("rumble", K["ground"] - 0.3, 0.4, 3.0, 0.6)
    for i in range(3):
        sfx("thud", K["ground"] + i * 1.5, 0.3)
    sfx("rumble", K["d300"], 0.35, 4.0, 0.8); sfx("splash", K["ocean"], 0.45); sfx("siren", K["ocean"] - 0.6, 0.2, 2.0, 0.5)
    sfx("riser", K["twenty"] - 0.6, 0.2, 1.4, 0.3); sfx("heartslow", K["twenty"], 0.3)
    sfx("revswell", K["cracks"] - 0.9, 0.3, 1.0, 0.2); sfx("crack", K["cracks"], 0.5); sfx("boom", K["cracks"] + 0.05, 0.45); sfx("subdrop", K["cracks"], 0.45)
    sfx("smash", K["ripping"], 0.45); sfx("explosion", K["ripping"] + 0.1, 0.4); sfx("crush", K["ripping"] + 0.4, 0.35); sfx("rumble", K["ripping"], 0.3, 2.5, 0.6)
    sfx("impact-bass-2", K["roche"], 0.4); sfx("glitch", K["roche"] + 0.05, 0.2)
    sfx("riserhit2", K["d375"] - 0.6, 0.35); sfx("chime", K["ringw"], 0.3); sfx("chime", K["ringw"] + 0.4, 0.2)
    for i, t0 in enumerate([K["meteors"] - 0.2, K["meteors"] + 0.4, K["meteors"] + 1.0, K["never"] + 0.3]):
        sfx("fireball", t0, 0.3); sfx("explosion", t0 + 0.6, 0.12)
    sfx("whoosh2", L0("l11") - 0.12, 0.25); sfx("chime", K["saturn"], 0.3); sfx("riserhit", K["here"] - 0.3, 0.25)

SR = MB.SR
def load(p): return MB.load(p)

def mix_bed():
    voice = load(os.path.join(HERE, "assets", "audio", "voice.wav"))
    n = int((DUR + 0.5) * SR)
    music = np.zeros(n, np.float32); fx = np.zeros(n, np.float32)
    drone = load(os.path.join(HERE, "assets", "audio", "drone.mp3")); pulse = load(os.path.join(HERE, "assets", "audio", "pulse.mp3"))
    light = load(os.path.join(HERE, "assets", "audio", "music_light.mp3"))
    for trk, g, a, b in [(drone, 0.13, 0, L1("l08") + 0.3), (pulse, 0.07, L0("l03"), L1("l08")), (light, 0.13, L0("l09") - 0.5, DUR)]:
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
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <title>Episode 11 – What if the Moon came closer every day</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #060A18; }}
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
