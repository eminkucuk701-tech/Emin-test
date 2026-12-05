"""Folge 5 – Was passiert, wenn alle Insekten verschwinden? HyperFrames builder (canvas world + HUD + captions + dense SFX)."""
import json, os, sys, html, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
TL = json.load(open(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "assets", "audio", "timeline.json")))
LINES = {l["id"]: l for l in TL["lines"]}
WORDS = TL["words"]
for w in WORDS:
    w["t0"] = max(w["t0"], LINES[w["line"]]["t0"] - 0.02); w["t1"] = max(w["t1"], w["t0"] + 0.08)
YEL = "#FFD60A"
F = lambda v: f"{v:.3f}"
def L0(i): return round(LINES[i]["t0"], 3)
def L1(i): return round(LINES[i]["t1"], 3)
def wt(lid, sub, nth=0):
    hits = [w for w in WORDS if w["line"] == lid and sub.lower() in w["src"].lower()]
    if len(hits) <= nth:
        raise SystemExit(f"word '{sub}' not in {lid}")
    return round(hits[nth]["t0"], 3)

K = dict(
    verschwinden=wt("l01", "verschwinden"), erde=wt("l01", "Erde"), zehn=wt("l02", "zehn"), einfach=wt("l02", "Einfach"), weg=wt("l02", "weg"),
    mueckenA=wt("l03", "Mücken"), mehr=wt("l03", "mehr"), oder=wt("l03", "oder"),
    stille=wt("l04", "Stille"), summen=wt("l04", "Summen"), zirpen=wt("l04", "Zirpen"),
    kueken=wt("l05", "Küken"), insektenB=wt("l05", "Insekten"),
    kot=wt("l07", "Kot"), liegen=wt("l07", "liegen"), stinkt=wt("l07", "stinkt"),
    apfel=wt("l08", "Apfelbäume"), keine=wt("l08", "keine"), biene=wt("l08", "Biene"), kommt=wt("l08", "kommt"),
    chinas=wt("l10", "Chinas"), passiert=wt("l10", "passiert"),
    drei=wt("l11", "Drei"), vier=wt("l11", "vier"), ganz=wt("l11", "ganz"),
    kakao=wt("l12", "Kakao"), winzigen=wt("l12", "winzigen"), bestaeubt=wt("l12", "bestäubt"),
    mueckenC=wt("l13", "Mücken"), kaum=wt("l13", "kaum"), schoko=wt("l13", "Schokolade"),
    krass=wt("l14", "Krasseste"), angefangen=wt("l14", "angefangen"),
    verschwanden=wt("l15", "verschwanden"), drei2=wt("l15", "drei"),
    naechste=wt("l16", "nächste"), slap=round(L1("l16") - 0.02, 3),
    hudOn=L0("l03") - 0.06, hudOff=L0("l10") - 0.06,
)
K["dabs"] = [round(wt("l09", "Bauern") + 0.55, 3), wt("l09", "bestäuben"), round(wt("l09", "jede") + 0.05, 3), wt("l09", "Hand")]
K["vanish0"] = round(wt("l11", "Nutzpflanzen") + 0.2, 3); K["vanishStep"] = 0.19
K["windT"] = round(K["vanish0"] + 9 * K["vanishStep"] + 0.1, 3)
DUR = round(K["slap"] + 0.3, 2)
CARDS = [["TAG 1", L0("l03") + 0.02], ["TAG 2", L0("l04") + 0.02], ["WOCHE 1", L0("l05") + 0.02], ["WOCHE 3", L0("l07") + 0.02],
         ["FRÜHLING", L0("l08") + 0.02], ["HEUTE", L0("l14") + 0.02]]
SHAKES = [[K["erde"] + 0.35, 0.5, 10], [K["weg"], 0.45, 16], [K["oder"] + 0.3, 0.35, 8], [K["stinkt"], 0.5, 7], [K["biene"], 0.3, 6],
          [K["schoko"] - 0.1, 0.4, 10], [L0("l14"), 0.5, 14], [K["angefangen"] - 0.05, 0.4, 12], [K["drei2"], 0.45, 12], [K["slap"], 0.3, 26]]
SC = [dict(id="hook", s=0), dict(id="swarm", s=round(K["verschwinden"] + 0.6, 3)), dict(id="mosquito", s=L0("l03") - 0.06),
      dict(id="silence", s=L0("l04") - 0.06), dict(id="birds", s=L0("l05") - 0.06), dict(id="empty", s=L0("l06") - 0.04),
      dict(id="dung", s=L0("l07") - 0.06), dict(id="blossom", s=L0("l08") - 0.06), dict(id="hand", s=L0("l09") - 0.06),
      dict(id="china", s=L0("l10") - 0.06), dict(id="crops", s=L0("l11") - 0.06), dict(id="cacao", s=L0("l12") - 0.06),
      dict(id="choc", s=L0("l13") - 0.06), dict(id="twist", s=L0("l14") - 0.06), dict(id="krefeld", s=L0("l15") - 0.06),
      dict(id="end", s=L0("l16") - 0.06)]
META = json.load(open(os.path.join(HERE, "assets", "img", "meta.json")))
MAP = json.load(open(os.path.join(HERE, "assets", "img", "map.json")))

def world_file():
    js = open(os.path.join(HERE, "world.js")).read()
    consts = (f"const K = {json.dumps(K)};\nconst SC = {json.dumps(SC)};\nconst CARDS = {json.dumps(CARDS, ensure_ascii=False)};\n"
              f"const SHAKES = {json.dumps(SHAKES)};\nconst DUR = {DUR};\nconst META = {json.dumps(META)};\n"
              f"const MAP = {json.dumps(MAP, separators=(',', ':'))};\n")
    return f"""<template>
  <style>
  #root{{position:absolute;inset:0;overflow:hidden;background:#000;font-family:"Poppins",sans-serif}}
  #w-canvas{{position:absolute;left:0;top:0;width:1080px;height:1920px}}
  #hud{{position:absolute;left:120px;top:300px;width:660px;display:flex;flex-direction:row;align-items:center;gap:12px;opacity:0}}
  #h-pill{{background:#E5372C;color:#fff;font:900 28px/1 "Poppins",sans-serif;padding:14px 16px;border-radius:999px;letter-spacing:.03em;white-space:nowrap}}
  #h-period{{background:rgba(5,8,14,.78);color:{YEL};font:900 36px/1.1 "Poppins",sans-serif;padding:8px 18px;border-radius:18px;white-space:nowrap}}
  </style>
  <div id="root" data-composition-id="world" data-width="1080" data-height="1920">
    <canvas id="w-canvas" width="1080" height="1920"></canvas>
    <div id="hud"><span id="h-pill">● INSEKTEN: 0</span><span id="h-period">Tag 1</span></div>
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
        if w["t0"] >= DUR - 0.05:
            break
        if cur and (len(cur) >= 3 or cur[-1]["line"] != w["line"] or cur[-1]["w"][-1] in ".?!:,"
                    or sum(len(x["w"]) + 1 for x in cur) + len(w["w"]) > 14 or w["t0"] - cur[-1]["t1"] > 0.15):
            groups.append(cur); cur = []
        cur.append(w)
    if cur:
        groups.append(cur)
    out = []
    for i, g in enumerate(groups):
        t0 = max(0.12, g[0]["t0"] - 0.04)
        nxt = groups[i + 1][0]["t0"] - 0.04 if i + 1 < len(groups) else min(DUR - 0.02, g[-1]["t1"] + 0.6)
        out.append((g, round(t0, 3), round(min(nxt, g[-1]["t1"] + 0.4, K["slap"] + 0.04), 3)))
    return out

def captions_file():
    divs, js = [], []
    for i, (g, t0, t1) in enumerate(caption_groups()):
        words = " ".join(f'<span class="{"k" if w["key"] else ""}">{html.escape(w["w"])}</span>' for w in g)
        longest = max(len(w["w"]) for w in g)
        fs = min(80, int(600 / (0.64 * longest)))
        style = f' style="font-size:{fs}px"' if fs < 80 else ""
        divs.append(f'<div id="c-g{i}" class="cg"{style}>{words}</div>')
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
def sfx(f, t0, vol=0.4, dur=None, fade=0.0):
    SFX.append((f"s{len(SFX):02d}-{f}", f, round(max(0, t0), 3), vol, dur, fade))

def plan_sfx():
    wh = ["whoosh", "whoosh2", "whoosh3"]
    # hook: alive meadow, close bee, then everything turns to dust and the world goes silent
    quiet = L0("l02") - 0.02
    sfx("beebuzz", 0, 0.75, K["verschwinden"] + 0.25, 0.25)
    sfx("meadow", 0, 0.55, quiet, 0.08); sfx("bumble", 0, 0.32, quiet, 0.08)
    sfx("disintegrate", K["verschwinden"] - 0.05, 0.6); sfx("sand", K["verschwinden"], 0.28, 1.2, 0.4)
    sfx("whoosh-cinematic", K["verschwinden"] + 0.45, 0.3)
    sfx("vanish", K["erde"] - 0.05, 0.6)
    for k in range(4):
        sfx("vaporize", K["erde"] + 0.08 + k * 0.17, 0.28)
    sfx("sand", K["erde"] + 0.1, 0.25, 1.0, 0.4)
    sfx("impact-bass-1", quiet, 0.55); sfx("tinnitus", quiet, 0.09, 2.2, 1.2)
    sfx("impact-bass-2", K["weg"] - 0.02, 0.5); sfx("glitch", K["weg"], 0.3)
    # timestamp cards
    for s, tt in CARDS:
        sfx("impact-bass-2", tt, 0.42); sfx("glitch", tt + 0.02, 0.3)
    # Tag 1: mosquito
    sfx("mosquito", L0("l03") - 0.06, 0.5, K["mueckenA"] - L0("l03") + 0.1, 0.1)
    sfx("disintegrate", K["mueckenA"] - 0.1, 0.45); sfx("pop", K["mehr"], 0.42); sfx("sparkle", K["mehr"] + 0.05, 0.25)
    sfx("scratch", K["oder"] + 0.28, 0.55); sfx("heartbeat", K["oder"] + 0.4, 0.45)
    # Tag 2: silence – only tinnitus and a heartbeat
    sfx("tinnitus", L0("l04"), 0.1, L1("l04") - L0("l04") + 0.2, 0.8)
    sfx("static", K["stille"] - 0.2, 0.18); sfx("heartbeat", K["stille"] + 0.3, 0.5)
    sfx("pop", K["summen"], 0.32); sfx("pop", K["zirpen"], 0.32)
    # Woche 1: chicks begging, then cut to the empty nest
    sfx("chicks", L0("l05") - 0.06, 0.55, L0("l06") - L0("l05") + 0.02, 0.05)
    sfx("impact-bass-1", K["insektenB"] + 0.25, 0.35)
    sfx("wind", L0("l06") - 0.04, 0.4, L1("l06") - L0("l06") + 0.3, 0.4)
    # Woche 3: dung beetle turns to dust, time-lapse, stink
    sfx("disintegrate", K["kot"] - 0.08, 0.42); sfx("tick", K["liegen"] - 0.45, 0.3, 1.6, 0.3)
    sfx("squelch", K["stinkt"] - 0.05, 0.5); sfx("impact-bass-1", K["stinkt"], 0.3)
    # Frühling: blossoms, scanner, zero bees
    sfx("wind", L0("l08") - 0.06, 0.28, L1("l08") - L0("l08") + 0.3, 0.6); sfx("sparkle", K["apfel"], 0.22)
    sfx("static", K["keine"] - 0.1, 0.18); sfx("impact-bass-2", K["biene"], 0.35); sfx("pop", K["biene"] + 0.02, 0.3)
    # hand pollination with a brush
    sfx(wh[0], L0("l09") - 0.05, 0.35)
    for td in K["dabs"]:
        sfx("brush", td - 0.12, 0.55); sfx("pop", td, 0.18)
    # China map
    sfx("whoosh-cinematic", L0("l10") - 0.1, 0.3); sfx("pop", K["chinas"] - 0.15, 0.42); sfx("sparkle", K["passiert"], 0.25)
    # 3 von 4 crops vanish
    sfx("pop", K["drei"] - 0.05, 0.4); sfx("pop", K["vier"] - 0.05, 0.35)
    for k in range(9):
        sfx("vaporize" if k % 2 else "puff", K["vanish0"] + k * K["vanishStep"], 0.32)
    sfx("sparkle", K["windT"], 0.25)
    # Kakao, midge under the lens, puff
    sfx(wh[1], L0("l12") - 0.05, 0.35); sfx("pop", K["kakao"], 0.38)
    sfx(wh[2], K["winzigen"] - 0.3, 0.3); sfx("mosquito", K["winzigen"] - 0.1, 0.18, 0.7, 0.2); sfx("puff", K["bestaeubt"] + 0.05, 0.4)
    # Schokolade: chip flips red, bar cracks and crumbles
    sfx("glitch", K["mueckenC"] - 0.05, 0.35); sfx("crack", K["kaum"] - 0.05, 0.6); sfx("crumble", K["schoko"] - 0.1, 0.5)
    sfx("disintegrate", K["schoko"] - 0.05, 0.4)
    # twist: reverse swell into the slam, Germany map, stamp
    sfx("revswell", L0("l14") - 3.35, 0.32); sfx("impact-bass-1", L0("l14") + 0.0, 0.55)
    sfx("pop", L0("l14") + 0.3, 0.35); sfx("sdhit", K["angefangen"] - 0.05, 0.4)
    # Krefeld: polaroid, chart, -76 %
    sfx("shutter", L0("l15") - 0.02, 0.5); sfx("riser", K["verschwanden"] - 0.2, 0.18, 1.6, 0.3)
    sfx("impact-bass-2", K["drei2"] - 0.03, 0.5); sfx("glitch", K["drei2"], 0.3)
    # ending: mosquito buzz grows, hand comes down, slap, black -> loop
    sfx("mosquito", L0("l16") - 0.06, 0.55, K["slap"] - L0("l16") + 0.06, 0.0)
    sfx(wh[0], K["slap"] - 0.2, 0.45); sfx("smack", K["slap"], 0.8); sfx("clap", K["slap"], 0.6)

def index_file(dur_sfx):
    au = [f'      <audio id="a-voice" class="clip" src="assets/audio/voice.wav" data-start="0" data-duration="{F(DUR)}" data-track-index="3" data-volume="1"></audio>',
          f'      <audio id="a-drone" class="clip" src="assets/audio/drone.mp3" data-start="{F(L0("l02") - 0.02)}" data-duration="{F(K["slap"] - L0("l02") + 0.02)}" data-track-index="4" data-volume="0.15" data-fade-in="0.6" data-fade-out="0.3"></audio>',
          f'      <audio id="a-pulse" class="clip" src="assets/audio/pulse.mp3" data-start="{F(L0("l05") - 0.06)}" data-duration="{F(L0("l16") - L0("l05"))}" data-track-index="5" data-volume="0.06" data-fade-in="0.5" data-fade-out="0.8"></audio>']
    lanes = []
    for (sid, f, st, vol, dur, fade) in sorted(SFX, key=lambda s: s[2]):
        d = dur_sfx.get(f, 1.0) if dur is None else min(dur, dur_sfx.get(f, 1.0) * 3)
        d = min(d, round(dur_sfx.get(f, 1.0) - 0.05, 3), round(DUR - st - 0.01, 3))
        if d <= 0.02:
            continue
        lane = next((i for i, e in enumerate(lanes) if e <= st), None)
        if lane is None:
            lanes.append(0); lane = len(lanes) - 1
        lanes[lane] = st + d
        fa = f' data-fade-out="{fade}"' if fade else ''
        au.append(f'      <audio id="{sid}" class="clip" src="assets/sfx/{f}.mp3" data-start="{F(st)}" data-duration="{F(d)}" data-track-index="{6 + lane}" data-volume="{vol}"{fa}></audio>')
    return f"""<!doctype html>
<html lang="de">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <title>Folge 5 – Insekten verschwinden</title>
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
    missing = sorted({f for _, f, *_ in SFX if f not in d})
    if missing:
        raise SystemExit(f"missing sfx: {missing}")
    os.makedirs(os.path.join(HERE, "compositions"), exist_ok=True)
    open(os.path.join(HERE, "compositions", "world.html"), "w").write(world_file())
    open(os.path.join(HERE, "compositions", "captions.html"), "w").write(captions_file())
    open(os.path.join(HERE, "index.html"), "w").write(index_file(d))
    print("built", DUR, "s,", len(SFX), "sfx,", len(caption_groups()), "caption groups")
