"""Folge 3 – Marienkäfer wächst 1 cm/s. HyperFrames builder (canvas world + captions + audio)."""
import json, os, sys, html, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
TL = json.load(open(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "assets", "audio", "timeline.json")))
LINES = {l["id"]: l for l in TL["lines"]}
WORDS = TL["words"]
for w in WORDS:
    w["t0"] = max(w["t0"], LINES[w["line"]]["t0"] - 0.02); w["t1"] = max(w["t1"], w["t0"] + 0.08)
DUR = round(TL["duration"], 2)
YEL = "#FFD60A"
F = lambda v: f"{v:.3f}"
def L0(i): return round(LINES[i]["t0"], 3)
def wt(lid, sub, nth=0):
    hits = [w for w in WORDS if w["line"] == lid and sub.lower() in w["src"].lower()]
    if len(hits) <= nth:
        raise SystemExit(f"word '{sub}' not in {lid}")
    return round(hits[nth]["t0"], 3)

K = dict(
    flashIn=wt("l02", "Tag") - 0.1, flashOut=L0("l03") - 0.1, rewind1=L0("l03") - 0.2, groundIn=L0("l04") + 0.3,
    breathIn=L0("l06") - 0.1, breathGrow=wt("l07", "größer"), breathLack=wt("l07", "innen") - 0.2, breathOut=L0("l08") - 0.05,
    cubeIn=L0("l14") - 0.15, cube8=wt("l14", "achtmal"), cube4=wt("l14", "viermal"), cubeOut=L0("l15") - 0.05,
    karman=wt("l18", "Weltall") - 0.4, moonIn=L0("l19") - 0.1, years=wt("l19", "zwölfhundert"), moonOut=L0("l20") + 0.25,
    megaIn=L0("l20") - 0.1, mega300=wt("l20", "dreihundert"), mega70=wt("l21", "siebzig"), megaO2=wt("l21", "Sauerstoff"),
    megaOut=L0("l22") - 0.05, rewind2=L0("l22") - 0.15, ctaIn=L0("l22") + 0.15,
)
r1 = K["rewind1"] + 0.6
s4 = 2 + (L0("l04") - r1)
SIMK = [
    [0, 0, "lin"], [K["flashIn"], K["flashIn"], "log"], [K["flashIn"] + 0.8, 86400, "lin"], [K["rewind1"], 86400, "log"],
    [r1, 2, "lin"], [L0("l04"), s4, "log"], [wt("l04", "Handy"), 15, "lin"], [wt("l08", "siebzehn"), 17, "lin"],
    [wt("l09", "weiter") - 0.2, 17.3, "log"], [wt("l10", "sechzig"), 60, "log"], [wt("l11", "Augen") - 0.2, 180, "log"],
    [wt("l12", "Meter"), 600, "lin"], [L0("l15"), 680, "log"], [wt("l15", "Meter"), 3600, "log"], [wt("l16", "Meter"), 86400, "log"],
    [wt("l17", "Wolken"), 864000, "log"], [wt("l18", "Weltall"), 1e7, "lin"], [K["rewind2"], 1e7, "log"],
    [K["rewind2"] + 0.6, 0.0, "lin"], [DUR, DUR - (K["rewind2"] + 0.6), "lin"],
]
REFS = [
    dict(kind="burj", h=82800, w=82800, label="Burj Khalifa · 828 m", a=K["flashIn"] + 0.3, b=K["flashOut"]),
    dict(kind="img", name="phone", h=16, w=16, label="Handy · 15 cm", a=wt("l04", "Handy") - 0.35, b=L0("l06") + 0.3),
    dict(kind="titan", h=17, w=17, label="Rekord: Titanenkäfer · 17 cm", lx=540, a=wt("l08", "größte") - 0.2, b=wt("l10", "sechzig")),
    dict(kind="img", name="dog", h=70, w=70, label="Schäferhund · 60 cm", a=wt("l10", "Schäferhund") - 0.35, b=wt("l11", "Augen") + 0.8),
    dict(kind="person", h=180, w=60, label="DU · 1,80 m", a=wt("l11", "Augen") - 0.6, b=wt("l12", "Auto") + 0.6),
    dict(kind="img", name="car", h=450, w=450, label="Auto · 4,5 m", a=wt("l12", "Auto") - 0.35, b=L0("l14")),
    dict(kind="img", name="whale", h=3000, w=3000, label="Blauwal · 30 m", a=wt("l15", "Blauwal") - 0.35, b=wt("l16", "Burj") + 0.6),
    dict(kind="burj", h=82800, w=82800, label="Burj Khalifa · 828 m", a=wt("l16", "Burj") - 0.45, b=wt("l17", "Wolken") + 0.8),
    dict(kind="mountain", h=884900, w=884900, label="Mount Everest · 8.849 m", a=wt("l17", "zehn") - 0.2, b=wt("l18", "Weltall") + 0.5),
]

# crossfade: a reference leaves when the next one arrives (no stacked labels)
seq = REFS[1:]
for cur, nxt in zip(seq, seq[1:]):
    cur["b"] = min(cur["b"], nxt["a"] + 0.3)

def world_file():
    js = open(os.path.join(HERE, "world.js")).read()
    consts = f"const K = {json.dumps(K)};\nconst SIMK = {json.dumps(SIMK)};\nconst REFS = {json.dumps(REFS, ensure_ascii=False)};\nconst DUR = {DUR};\n"
    return f"""<template>
  <style>
  #root{{position:absolute;inset:0;overflow:hidden;background:#BFE0F0;font-family:"Poppins",sans-serif}}
  #w-canvas{{position:absolute;left:0;top:0;width:1080px;height:1920px}}
  #hud{{position:absolute;left:120px;top:300px;width:660px;display:flex;gap:20px}}
  .hbox{{flex:1;background:rgba(11,18,32,.82);border-radius:26px;padding:12px 22px 14px;display:flex;flex-direction:column;align-items:flex-start}}
  .hl{{font:800 28px/1.1 "Poppins",sans-serif;color:#9FB3D9;letter-spacing:.06em}}
  .hv{{font:900 60px/1.05 "Poppins",sans-serif;color:{YEL};font-variant-numeric:tabular-nums;white-space:nowrap}}
  </style>
  <div id="root" data-composition-id="world" data-width="1080" data-height="1920">
    <canvas id="w-canvas" width="1080" height="1920"></canvas>
    <div id="hud"><div class="hbox"><span class="hl">ZEIT</span><span id="h-time" class="hv">0:00</span></div>
      <div class="hbox"><span class="hl">GRÖSSE</span><span id="h-size" class="hv">1 cm</span></div></div>
  </div>
  <script>
{consts}
{js}
  </script>
</template>
"""

def caption_groups():
    groups, cur = [], []
    for w in WORDS:
        if cur and (len(cur) >= 3 or cur[-1]["line"] != w["line"] or cur[-1]["w"][-1] in ".?!:,"
                    or sum(len(x["w"]) + 1 for x in cur) + len(w["w"]) > 14 or w["t0"] - cur[-1]["t1"] > 0.15):
            groups.append(cur); cur = []
        cur.append(w)
    if cur:
        groups.append(cur)
    out = []
    for i, g in enumerate(groups):
        t0 = max(0.12, g[0]["t0"] - 0.04)
        nxt = groups[i + 1][0]["t0"] - 0.04 if i + 1 < len(groups) else g[-1]["t1"] + 0.6
        out.append((g, round(t0, 3), round(min(nxt, g[-1]["t1"] + 0.4), 3)))
    return out

def captions_file():
    divs, js = [], []
    for i, (g, t0, t1) in enumerate(caption_groups()):
        words = " ".join(f'<span class="{"k" if w["key"] else ""}">{html.escape(w["w"])}</span>' for w in g)
        divs.append(f'<div id="c-g{i}" class="cg">{words}</div>')
        fi = min(0.16, max(0.05, (t1 - t0) * 0.4)); fo = max(t1 - 0.08, t0 + fi + 0.01)
        js.append(f'tl.fromTo("#c-g{i}", {{opacity:0, scale:0.8}}, {{opacity:1, scale:1, duration:{F(fi)}, ease:"back.out(2.2)"}}, {F(t0)});')
        js.append(f'tl.to("#c-g{i}", {{opacity:0, duration:{F(max(0.02, t1 - fo))}, ease:"power2.in"}}, {F(fo)});')
        js.append(f'tl.set("#c-g{i}", {{opacity:0, visibility:"hidden"}}, {F(t1)});')
    return f"""<template>
  <style>
  #root{{position:absolute;inset:0;pointer-events:none}}
  .cg{{position:absolute;left:136px;top:1046px;width:628px;height:188px;display:flex;flex-wrap:wrap;justify-content:center;align-content:center;column-gap:22px;
      font:900 80px/1.08 "Poppins",sans-serif;color:#FFFFFF;-webkit-text-stroke:13px #000000;paint-order:stroke fill;opacity:0;overflow:visible;transform-origin:50% 50%}}
  .cg .k{{color:{YEL}}}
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
def sfx(name, f, t0, vol=0.4):
    SFX.append((name, f, round(max(0, t0), 3), vol))

def plan_sfx():
    wh = ["whoosh", "whoosh2", "whoosh3"]
    sfx("s-flash", "whoosh-cinematic", K["flashIn"], 0.45)
    sfx("s-rew1", "rewind", K["rewind1"], 0.5)
    for i, r in enumerate(REFS[1:]):
        if r["kind"] == "titan":
            sfx("s-titan", "pop", r["a"] + 0.15, 0.45)
        else:
            sfx(f"s-ref{i}", wh[i % 3], r["a"] - 0.1, 0.38)
    sfx("s-breath", "whoosh2", K["breathIn"] - 0.05, 0.32)
    sfx("s-cube", "whoosh3", K["cubeIn"] - 0.05, 0.32)
    sfx("s-cube8", "pop", K["cube8"], 0.5); sfx("s-cube4", "pop", K["cube4"], 0.5)
    sfx("s-riser", "riser", wt("l18", "Weltall") - 2.6, 0.32)
    sfx("s-impact", "impact-bass-1", wt("l18", "Weltall") - 0.06, 0.55)
    sfx("s-moon", "whoosh-cinematic", K["moonIn"], 0.4); sfx("s-years", "pop", K["years"], 0.45)
    sfx("s-mega", "whoosh", K["megaIn"] - 0.05, 0.32); sfx("s-mega70", "pop", K["mega70"], 0.45); sfx("s-megao2", "pop", K["megaO2"], 0.45)
    sfx("s-rew2", "rewind", K["rewind2"], 0.5); sfx("s-cta", "pop", K["ctaIn"] + 0.05, 0.45)

def index_file(dur_sfx):
    au = [f'      <audio id="a-voice" class="clip" src="assets/audio/voice.wav" data-start="0" data-duration="{F(DUR)}" data-track-index="3" data-volume="1"></audio>',
          f'      <audio id="a-music" class="clip" src="assets/audio/music.mp3" data-start="0" data-duration="{F(DUR)}" data-track-index="4" data-volume="0.15" data-fade-in="0.2" data-fade-out="1.5"></audio>']
    lanes = []
    for (sid, f, st, vol) in sorted(SFX, key=lambda s: s[2]):
        d = min(dur_sfx.get(f, 1.0), round(DUR - st - 0.01, 3))
        lane = next((i for i, e in enumerate(lanes) if e <= st), None)
        if lane is None:
            lanes.append(0); lane = len(lanes) - 1
        lanes[lane] = st + d
        au.append(f'      <audio id="{sid}" class="clip" src="assets/sfx/{f}.mp3" data-start="{F(st)}" data-duration="{F(d)}" data-track-index="{5 + lane}" data-volume="{vol}"></audio>')
    return f"""<!doctype html>
<html lang="de">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <title>Folge 3 – Marienkäfer</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #BFE0F0; }}
      #root {{ position: relative; width: 1080px; height: 1920px; overflow: hidden; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{F(DUR)}" data-width="1080" data-height="1920">
      <div id="world" data-composition-id="world" data-composition-src="compositions/world.html" data-start="0" data-duration="{F(DUR)}" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920" style="z-index:1"></div>
      <div id="captions" data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="{F(DUR)}" data-track-index="2" data-track-kind="captions" data-width="1080" data-height="1920" style="z-index:20"></div>
{chr(10).join(au)}
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
"""

if __name__ == "__main__":
    d = {}
    for f in os.listdir(os.path.join(HERE, "assets", "sfx")):
        out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                              os.path.join(HERE, "assets", "sfx", f)], capture_output=True, text=True).stdout.strip()
        d[f.rsplit(".", 1)[0]] = round(float(out), 3)
    plan_sfx()
    os.makedirs(os.path.join(HERE, "compositions"), exist_ok=True)
    open(os.path.join(HERE, "compositions", "world.html"), "w").write(world_file())
    open(os.path.join(HERE, "compositions", "captions.html"), "w").write(captions_file())
    open(os.path.join(HERE, "index.html"), "w").write(index_file(d))
    print("built", DUR, "s,", len(SFX), "sfx,", len(caption_groups()), "caption groups")
