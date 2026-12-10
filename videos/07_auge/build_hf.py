"""Folge 7 – Bau dir ein Auge. HyperFrames builder (canvas world + labels + HUD + captions + ducked audio bed).
Run with the uv venv (numpy, soundfile):  /home/user/venvs/cb/bin/python build_hf.py
"""
import json, os, sys, html, subprocess
import numpy as np
import soundfile as sf
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "pipeline"))
import mixbed as MB  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
TL = json.load(open(os.path.join(HERE, "assets", "audio", "timeline.json")))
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
    minute=wt("l00", "Minute"), teil=wt("l00", "Teil"),
    kugel=wt("l01", "Kugel"), gel=wt("l01", "Gel"), auge1=wt("l01", "Auge"),
    dunkel=wt("l02", "stockdunkel"), fenster=wt("l03", "Fenster"), hornhaut=wt("l03", "Hornhaut"),
    adern=wt("l04", "Adern"), sauerstoff=wt("l04", "Sauerstoff"), luft=wt("l04", "Luft"),
    sonne=wt("l05", "Sonne"), geblendet=wt("l05", "geblendet"),
    blende=wt("l06", "Blende"), zusammen=wt("l06", "zusammenzieht"), iris=wt("l06", "Iris"),
    einzigartig=wt("l07", "einzigartig"), zwillinge=wt("l07", "Zwillingen"),
    verschwommen=wt("l08", "verschwommen"), linse=wt("l09", "Linse"), dicker=wt("l09", "dicker"), flacher=wt("l09", "flacher"),
    sensor=wt("l10", "Sensor"), lichtzellen=wt("l10", "Lichtzellen"), netzhaut=wt("l10", "Netzhaut"),
    achtung=wt("l11", "Achtung"), kopf=wt("l11", "Kopf"), gehirn1=wt("l11", "Gehirn"), dreht=wt("l11", "dreht"),
    kabel=wt("l12", "Kabel"), sehnerv=wt("l12", "Sehnerv"),
    rausgeht=wt("l13", "rausgeht"), blinder=wt("l13", "blinder"), malt=wt("l13", "malt"),
    sechs=wt("l14", "sechs"), muskeln=wt("l14", "Muskeln"),
    trocknet=wt("l15", "trocknet"), wischer=wt("l15", "Scheibenwischer"), augenlid=wt("l15", "Augenlid"),
    glueck=wt("l16", "Glückwunsch"), wort=wt("l16", "Wort"),
)
K["zoom"] = round(K["teil"] - 0.6, 3)
DUR = round(L1("l16") + 0.4, 2)

PROGRESS = [[K["auge1"], 12], [K["hornhaut"], 25], [K["iris"], 38], [K["linse"], 50], [K["netzhaut"], 63],
            [K["sehnerv"], 76], [K["muskeln"], 88], [K["augenlid"], 96], [K["glueck"], 100]]
PARTS = [[K["auge1"], 1], [K["hornhaut"], 2], [K["iris"], 3], [K["linse"], 4], [K["netzhaut"], 5], [K["sehnerv"], 6],
         [K["muskeln"], 7], [K["augenlid"], 8]]
KEYS = sorted(round(w["t0"], 3) for w in WORDS if w["key"])
SHAKES = [[K["teil"], 0.5, 16], [K["geblendet"], 0.4, 10], [K["achtung"], 0.4, 12], [K["kopf"], 0.35, 10], [K["glueck"], 0.4, 10]]
X0 = 450
SHOTS = [
    dict(s=0, view="photo", x=X0, y=800, k=1.0, zoom=0.06),
    dict(s=K["zoom"], view="zoompupil", x=X0, y=800, k=1.0, zoom=0),
    dict(s=K["teil"] - 0.05, view="explode", x=X0 - 50, y=820, k=0.82, zoom=0.02),
    dict(s=L0("l01") - 0.05, view="section", x=X0 + 30, y=780, k=1.25),
    dict(s=L0("l02") - 0.05, view="section", x=X0 + 30, y=760, k=1.35),
    dict(s=L0("l03") - 0.05, view="section", x=X0 + 200, y=780, k=1.45),
    dict(s=L0("l04") - 0.05, view="photob", x=X0, y=800, k=1.0, zoom=0.07),
    dict(s=L0("l05") - 0.05, view="photo", x=X0, y=800, k=1.0, zoom=0.05),
    dict(s=K["blende"] - 0.15, view="photo", x=X0, y=800, k=1.35, zoom=0.05),
    dict(s=L0("l07") - 0.05, view="twins", x=X0, y=760, k=1.15, zoom=0.05),
    dict(s=L0("l08") - 0.05, view="section", x=X0 + 30, y=780, k=1.2),
    dict(s=L0("l09") - 0.05, view="section", x=X0 + 230, y=790, k=1.55),
    dict(s=L0("l10") - 0.05, view="section", x=X0 - 160, y=780, k=1.45),
    dict(s=L0("l11") - 0.05, view="section", x=X0 + 200, y=800, k=0.88),
    dict(s=L0("l12") - 0.05, view="section", x=X0 - 100, y=760, k=0.95),
    dict(s=L0("l13") - 0.05, view="fundus", x=X0, y=760, k=1.0, zoom=0.03),
    dict(s=L0("l14") - 0.05, view="muscles", x=X0 - 60, y=790, k=0.88),
    dict(s=L0("l15") - 0.05, view="photo", x=X0, y=800, k=1.2, zoom=0.05),
    dict(s=L0("l16") - 0.05, view="photo", x=X0, y=800, k=0.95, zoom=0.06),
]
LABELS = [
    dict(s="AUGAPFEL", x=450, y=480, t=K["auge1"], d=1.1, c="cyan"),
    dict(s="0 LICHT", x=450, y=480, t=K["dunkel"], d=1.0, c="white"),
    dict(s="HORNHAUT", x=450, y=480, t=K["hornhaut"], d=1.2, c="cyan"),
    dict(s="0 ADERN", x=450, y=480, t=K["adern"], d=1.1, c="lime"),
    dict(s="ZU HELL!", x=450, y=520, t=K["geblendet"], d=0.9, c="gold", rot=0.06),
    dict(s="IRIS", x=450, y=480, t=K["iris"], d=1.0, c="cyan", size=96),
    dict(s="EINZIGARTIG", x=450, y=480, t=K["einzigartig"], d=1.5, c="gold", size=68),
    dict(s="VERSCHWOMMEN", x=450, y=480, t=K["verschwommen"], d=0.9, c="white", size=66),
    dict(s="LINSE", x=450, y=480, t=K["linse"], d=1.1, c="cyan", size=90),
    dict(s="NETZHAUT", x=450, y=480, t=K["netzhaut"], d=0.9, c="pink"),
    dict(s="TEIL 5!", x=450, y=480, t=K["achtung"], d=1.0, c="red", size=84),
    dict(s="AUF DEM KOPF!", x=450, y=480, t=K["kopf"], d=1.0, c="gold", size=64),
    dict(s="SEHNERV", x=450, y=480, t=K["sehnerv"], d=1.0, c="cyan"),
    dict(s="BLINDER FLECK", x=450, y=480, t=K["blinder"], d=1.4, c="gold", size=66),
    dict(s="ZUGEMALT", x=450, y=480, t=K["malt"] + 0.2, d=1.0, c="lime", size=70),
    dict(s="6 MUSKELN", x=450, y=480, t=K["muskeln"], d=1.1, c="pink"),
    dict(s="AUGENLID", x=450, y=480, t=K["augenlid"], d=0.9, c="cyan"),
    dict(s="GLÜCKWUNSCH!", x=450, y=480, t=K["glueck"], d=1.6, c="lime", size=70),
]
META = json.load(open(os.path.join(HERE, "assets", "img", "meta.json")))

def world_file():
    js = open(os.path.join(HERE, "world.js")).read()
    consts = (f"const K = {json.dumps(K)};\nconst SHOTS = {json.dumps(SHOTS)};\nconst LABELS = {json.dumps(LABELS, ensure_ascii=False)};\n"
              f"const PROGRESS = {json.dumps(PROGRESS)};\nconst PARTS = {json.dumps(PARTS)};\nconst KEYS = {json.dumps(KEYS)};\n"
              f"const SHAKES = {json.dumps(SHAKES)};\nconst DUR = {DUR};\nconst META = {json.dumps(META)};\n")
    return f"""<template>
  <style>
  #root{{position:absolute;inset:0;overflow:hidden;background:#1A2E44;font-family:"Poppins",sans-serif}}
  #w-canvas{{position:absolute;left:0;top:0;width:1080px;height:1920px}}
  </style>
  <div id="root" data-composition-id="world" data-width="1080" data-height="1920">
    <canvas id="w-canvas" width="1080" height="1920"></canvas>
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
        out.append((g, round(t0, 3), round(min(nxt, g[-1]["t1"] + 0.4, DUR - 0.05), 3)))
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
    sfx("impact-bass-1", 0, 0.4); sfx("sparkle", 0.02, 0.15)
    sfx("pop", K["minute"] - 0.1, 0.28); sfx("tick", K["minute"], 0.12, 1.0, 0.4)
    sfx("whoosh-cinematic", K["zoom"] - 0.1, 0.3); sfx("impact-bass-2", K["teil"], 0.4); sfx("sparkle", K["teil"] + 0.1, 0.12)
    sfx("whoosh2", L1("l00") - 0.02, 0.4)
    for L in LABELS:
        sfx("pop", L["t"] - 0.02, 0.28)
    for pt, _ in PARTS:
        sfx("chime", pt + 0.05, 0.12)
    sfx("pop", K["kugel"] - 0.1, 0.3); sfx("liquid", K["gel"] - 0.2, 0.25, 1.3, 0.5); sfx("slime", K["gel"] + 0.2, 0.2)
    sfx("whoosh", K["dunkel"] - 0.4, 0.3)
    sfx("slide", K["fenster"] - 0.1, 0.3); sfx("sparkle", K["fenster"] + 0.2, 0.22)
    sfx("whoosh3", L0("l04") - 0.08, 0.3); sfx("sparkle", K["sauerstoff"], 0.2)
    sfx("riser", K["sonne"] - 0.9, 0.18, 1.2, 0.3); sfx("riserhit", K["geblendet"] - 0.25, 0.32)
    sfx("shutter", K["zusammen"] + 0.05, 0.4); sfx("shutter", K["zusammen"] + 0.3, 0.3)
    sfx("whoosh2", L0("l07") - 0.08, 0.3); sfx("impact-bass-2", K["einzigartig"], 0.3)
    sfx("whoosh", L0("l08") - 0.08, 0.3); sfx("glitch", K["verschwommen"] + 0.6, 0.2)
    sfx("click", K["linse"], 0.45); sfx("elastic", K["dicker"], 0.25); sfx("elastic", K["flacher"], 0.25)
    sfx("whoosh3", L0("l10") - 0.08, 0.3); sfx("sparkle", K["lichtzellen"], 0.25)
    sfx("impact-bass-1", K["achtung"], 0.4); sfx("glitch", K["kopf"] + 0.4, 0.25); sfx("whoosh2", K["dreht"], 0.3)
    sfx("electric", K["kabel"], 0.3, 1.6, 0.4); sfx("spark", K["sehnerv"], 0.3)
    sfx("whoosh-cinematic", L0("l13") - 0.3, 0.25); sfx("impact-bass-2", K["blinder"], 0.3); sfx("sparkle", K["malt"] + 0.2, 0.25)
    sfx("whoosh", L0("l14") - 0.08, 0.3)
    for i in range(6):
        sfx("squish", K["sechs"] + i * 0.09, 0.3)
    sfx("grip", K["muskeln"] + 0.35, 0.25)
    sfx("whoosh3", L0("l15") - 0.08, 0.3); sfx("glitch", K["trocknet"] + 0.3, 0.2)
    sfx("whoosh2", K["wischer"] - 0.03, 0.35); sfx("splash", K["wischer"] + 0.15, 0.3); sfx("sparkle", K["wischer"] + 0.3, 0.25)
    sfx("chime", K["glueck"], 0.5); sfx("cheer", K["glueck"] + 0.05, 0.3); sfx("pop", K["glueck"] + 0.1, 0.3)
    sfx("riserhit", K["wort"] - 0.3, 0.25)

SR = MB.SR
def load(p): return MB.load(p)

def mix_bed():
    voice = load(os.path.join(HERE, "assets", "audio", "voice.wav"))
    n = int((DUR + 0.5) * SR)
    music = np.zeros(n, np.float32); fx = np.zeros(n, np.float32)
    m = load(os.path.join(HERE, "assets", "audio", "music.mp3"))
    L = min(n, len(m)); env = np.ones(L, np.float32); fi, fo = int(0.4 * SR), int(0.6 * SR)
    env[:fi] *= np.linspace(0, 1, fi); env[-fo:] *= np.linspace(1, 0, fo)
    music[:L] += 0.13 * m[:L] * env
    cache = {}
    for (sid, f, st, vol, dur, fade) in SFX:
        if f not in cache:
            cache[f] = load(os.path.join(HERE, "assets", "sfx", f + ".mp3"))
        MB.place(fx, cache[f], st, vol, dur, fade)
    act = MB.voice_activity(voice, n)
    bed = MB.duck(music, act, 0.6) + 0.75 * MB.duck(fx, act, 0.4)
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
    <title>Folge 7 – Bau dir ein Auge</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #1A2E44; }}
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
    plan_sfx()
    have = {f.rsplit(".", 1)[0] for f in os.listdir(os.path.join(HERE, "assets", "sfx"))}
    missing = sorted({f for _, f, *_ in SFX if f not in have})
    if missing:
        raise SystemExit(f"missing sfx: {missing}")
    mix_bed()
    os.makedirs(os.path.join(HERE, "compositions"), exist_ok=True)
    open(os.path.join(HERE, "compositions", "world.html"), "w").write(world_file())
    open(os.path.join(HERE, "compositions", "captions.html"), "w").write(captions_file())
    open(os.path.join(HERE, "index.html"), "w").write(index_file())
    print("built", DUR, "s,", len(SFX), "sfx,", len(caption_groups()), "caption groups")
