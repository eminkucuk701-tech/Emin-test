"""Folge 4 – weltweiter Stromausfall. HyperFrames builder (canvas world + HUD + captions + dense SFX)."""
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
def L1(i): return round(LINES[i]["t1"], 3)
def wt(lid, sub, nth=0):
    hits = [w for w in WORDS if w["line"] == lid and sub.lower() in w["src"].lower()]
    if len(hits) <= nth:
        raise SystemExit(f"word '{sub}' not in {lid}")
    return round(hits[nth]["t0"], 3)

K = dict(
    out=wt("l01", "aus") + 0.1, acht=wt("l02", "Acht"), menschen=wt("l02", "Menschen"), dunkel=wt("l02", "dunkel"),
    ampeln=wt("l03", "Ampeln"), zuege=wt("l03", "Züge"), netz=wt("l05", "Netz"), schwach=wt("l05", "schwächer"),
    geld=wt("l07", "Geldautomat"), karte=wt("l07", "Kartenzahlung"), tank=wt("l07", "Tankstelle"), zapf=wt("l07", "Zapfsäulen"),
    pumpen=wt("l08", "Pumpen"), staedte=wt("l10", "dunkel"), hundert=wt("l10", "hundert"), milch=wt("l11", "Milchstraße"),
    kranken=wt("l13", "Krankenhäuser"), knapp=wt("l14", "knapp"), kraft=wt("l15", "Strom"), starten=wt("l16", "starten"),
    stueck=wt("l16", "Stück"), april=wt("l17", "April"), passiert=wt("l17", "passiert"), sechzig=wt("l18", "sechzig"),
    zehnS=wt("l18", "zehn"), tip1=L0("l19") + 0.2, tip2=wt("l19", "Vorräte"), tip3=wt("l19", "Liter"), lichtAus=wt("l21", "aus") - 0.05,
    hudOff=L0("l15") - 0.05,
)
K["cards"] = [["SEKUNDE 1", L0("l03") + 0.02], ["MINUTE 10", L0("l05") + 0.02], ["STUNDE 2", L0("l07") + 0.02],
              ["STUNDE 6", L0("l08") + 0.02], ["NACHT", L0("l09") + 0.02], ["TAG 2", L0("l13") + 0.02], ["TAG 3", L0("l14") + 0.02]]
K["shakes"] = [[K["out"], 0.6, 16], [K["dunkel"], 0.4, 8], [K["ampeln"], 0.35, 10], [K["zuege"] + 0.2, 0.5, 8],
               [K["knapp"] - 0.05, 0.35, 12], [K["passiert"], 0.5, 12], [K["lichtAus"], 0.6, 16]]
SC = [dict(id="hook", s=0), dict(id="dark", s=L0("l02") - 0.05), dict(id="street", s=L0("l03") - 0.05), dict(id="elevator", s=L0("l04") - 0.05),
      dict(id="phone", s=L0("l05") - 0.05), dict(id="tower", s=L0("l06") - 0.05), dict(id="money", s=L0("l07") - 0.05),
      dict(id="water", s=L0("l08") - 0.05), dict(id="night", s=L0("l09") - 0.05), dict(id="orbit", s=L0("l10") - 0.05),
      dict(id="milky", s=L0("l11") - 0.05), dict(id="day2", s=L0("l13") - 0.05), dict(id="day3", s=L0("l14") - 0.05),
      dict(id="plant", s=L0("l15") - 0.05), dict(id="restart", s=L0("l16") - 0.05), dict(id="iberia", s=L0("l17") - 0.05),
      dict(id="tips", s=L0("l19") - 0.05), dict(id="cta", s=L0("l20") - 0.05)]
TIMEK = [[K["out"], 0, "lin"], [L0("l03"), 1, "lin"], [L0("l05"), 40, "roll"], [L0("l05") + 0.5, 600, "lin"], [L0("l07"), 650, "roll"],
         [L0("l07") + 0.5, 7200, "lin"], [L0("l08"), 7260, "roll"], [L0("l08") + 0.5, 21600, "lin"], [L0("l09"), 21640, "roll"],
         [L0("l09") + 0.6, 30600, "lin"], [L0("l13"), 30700, "roll"], [L0("l13") + 0.5, 86400, "lin"], [L0("l14"), 86460, "roll"],
         [L0("l14") + 0.5, 172800, "lin"], [L0("l15"), 172860, "lin"]]

def world_file():
    js = open(os.path.join(HERE, "world.js")).read()
    consts = (f"const K = {json.dumps(K)};\nconst SC = {json.dumps(SC)};\nconst TIMEK = {json.dumps(TIMEK)};\nconst DUR = {DUR};\n")
    return f"""<template>
  <style>
  #root{{position:absolute;inset:0;overflow:hidden;background:#000;font-family:"Poppins",sans-serif}}
  #w-canvas{{position:absolute;left:0;top:0;width:1080px;height:1920px}}
  #hud{{position:absolute;left:120px;top:300px;width:660px;display:flex;flex-direction:row;align-items:center;gap:12px;opacity:0}}
  #h-pill{{background:#E5372C;color:#fff;font:900 28px/1 "Poppins",sans-serif;padding:14px 16px;border-radius:999px;letter-spacing:.03em;white-space:nowrap}}
  #h-clock{{background:rgba(5,8,14,.78);color:{YEL};font:900 40px/1.1 "Poppins",sans-serif;padding:8px 18px;border-radius:18px;font-variant-numeric:tabular-nums;white-space:nowrap}}
  </style>
  <div id="root" data-composition-id="world" data-width="1080" data-height="1920">
    <canvas id="w-canvas" width="1080" height="1920"></canvas>
    <div id="hud"><span id="h-pill">● STROMAUSFALL</span><span id="h-clock">Tag 1 · 00:00:00</span></div>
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
    # ambience: city + hum until the blackout, crickets at night
    sfx("city", 0, 0.35, K["out"] + 0.2, 0.2); sfx("hum", 0, 0.25, K["out"] + 0.1, 0.1)
    sfx("powerdown", K["out"] - 0.35, 0.6); sfx("breaker", K["out"], 0.6); sfx("flicker", K["out"], 0.35, 0.7)
    sfx("impact-bass-1", K["out"] + 0.45, 0.5)
    sfx("whoosh-cinematic", K["acht"] - 0.3, 0.35); sfx("powercut", K["menschen"], 0.4); sfx("heartbeat", K["dunkel"] - 0.1, 0.55)
    # timestamp cards
    for i, (s, tt) in enumerate(K["cards"]):
        sfx("impact-bass-2", tt, 0.45); sfx("glitch", tt + 0.02, 0.35)
    sfx("switch", K["ampeln"], 0.6); sfx("tvoff", K["ampeln"] + 0.05, 0.4)
    sfx("horn1", K["ampeln"] + 0.6, 0.35); sfx("horn2", K["ampeln"] + 1.3, 0.3)
    sfx("trainbrake", K["zuege"] - 0.05, 0.45)
    sfx("alarmbell", L0("l04") + 0.1, 0.3, 2.4, 0.4); sfx("flicker", L0("l04"), 0.2, 1.2)
    sfx("vibrate", wt("l05", "Akku"), 0.55); sfx("glitch", K["netz"], 0.5); sfx("glitch", K["netz"] + 0.9, 0.4); sfx("pop", K["schwach"], 0.4)
    sfx("static", wt("l06", "Minuten"), 0.4); sfx("powercut", L1("l06") - 0.6, 0.35)
    sfx("error", K["geld"] + 0.3, 0.45); sfx(wh[0], K["karte"] - 0.15, 0.35); sfx("error", K["karte"] + 0.2, 0.4)
    sfx(wh[1], K["tank"] - 0.15, 0.35); sfx("tvoff", K["zapf"] - 0.05, 0.45)
    for k in range(5):
        sfx("drip", L0("l08") + 0.5 + k * 0.62 * (1 + k * 0.25), 0.6)
    sfx("cutpower", K["pumpen"] - 0.2, 0.4)
    sfx("crickets", L0("l09"), 0.45, L0("l13") - L0("l09"), 0.8); sfx("siren", L0("l10") + 0.3, 0.15, 6.0, 1.0)
    sfx("powercut", K["staedte"], 0.35)
    sfx("riser", K["milch"] - 2.2, 0.25); sfx("sparkle", K["milch"], 0.45)
    sfx("hum", L0("l13"), 0.2, K["kranken"] - L0("l13"), 0.3); sfx("generator", K["kranken"] - 0.1, 0.35, 5.0, 0.4)
    sfx(wh[2], L0("l14") - 0.1, 0.3); sfx("impact-bass-1", K["knapp"] - 0.05, 0.5)
    sfx("electric", K["kraft"] - 0.1, 0.45)
    sfx("surge", K["starten"] - 0.05, 0.45); sfx("riser", K["stueck"] - 2.5, 0.3)
    for k in range(4):
        sfx("breaker", K["stueck"] - 0.3 + k * 0.4, 0.5)
    sfx("whoosh-cinematic", L0("l17") - 0.1, 0.35); sfx("impact-bass-2", K["april"] - 0.05, 0.45)
    sfx("powerdown", K["passiert"] - 0.3, 0.45); sfx("pop", K["sechzig"], 0.45); sfx("pop", K["zehnS"], 0.45)
    for tt in (K["tip1"], K["tip1"] + 0.35, K["tip2"], K["tip3"]):
        sfx("pop", tt, 0.45)
    sfx("pop", L0("l20"), 0.45)
    sfx("powerdown", K["lichtAus"] - 0.35, 0.6); sfx("breaker", K["lichtAus"], 0.6)

def index_file(dur_sfx):
    au = [f'      <audio id="a-voice" class="clip" src="assets/audio/voice.wav" data-start="0" data-duration="{F(DUR)}" data-track-index="3" data-volume="1"></audio>',
          f'      <audio id="a-drone" class="clip" src="assets/audio/drone.mp3" data-start="0" data-duration="{F(DUR)}" data-track-index="4" data-volume="0.13" data-fade-in="1.0" data-fade-out="1.5"></audio>',
          f'      <audio id="a-pulse" class="clip" src="assets/audio/pulse.mp3" data-start="{F(K["out"])}" data-duration="{F(K["hudOff"] - K["out"])}" data-track-index="5" data-volume="0.07" data-fade-in="0.4" data-fade-out="1.0"></audio>']
    lanes = []
    for (sid, f, st, vol, dur, fade) in sorted(SFX, key=lambda s: s[2]):
        d = dur_sfx.get(f, 1.0) if dur is None else min(dur, dur_sfx.get(f, 1.0) * 3)
        d = min(d, round(DUR - st - 0.01, 3))
        lane = next((i for i, e in enumerate(lanes) if e <= st), None)
        if lane is None:
            lanes.append(0); lane = len(lanes) - 1
        lanes[lane] = st + d
        loop = ' loop' if dur is not None and dur > dur_sfx.get(f, 1.0) else ''
        fa = f' data-fade-out="{fade}"' if fade else ''
        au.append(f'      <audio id="{sid}" class="clip" src="assets/sfx/{f}.mp3" data-start="{F(st)}" data-duration="{F(d)}" data-track-index="{6 + lane}" data-volume="{vol}"{fa}></audio>')
    return f"""<!doctype html>
<html lang="de">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <title>Folge 4 – Stromausfall</title>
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
    os.makedirs(os.path.join(HERE, "compositions"), exist_ok=True)
    open(os.path.join(HERE, "compositions", "world.html"), "w").write(world_file())
    open(os.path.join(HERE, "compositions", "captions.html"), "w").write(captions_file())
    open(os.path.join(HERE, "index.html"), "w").write(index_file(d))
    print("built", DUR, "s,", len(SFX), "sfx,", len(caption_groups()), "caption groups")
