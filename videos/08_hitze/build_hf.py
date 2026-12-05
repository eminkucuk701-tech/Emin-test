"""Folge 8 – Wenn es 60 Grad heiß wird. HyperFrames builder (canvas world + HUD + captions + ducked audio bed).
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
    sechzig=wt("l00", "sechzig"), auto=wt("l00", "Auto"),
    asphalt=wt("l01", "Asphalt"), kaugummi=wt("l01", "Kaugummi"), handys=wt("l01", "Handys"), ab1=wt("l01", "ab,"),
    gleise=wt("l01", "Bahngleise"), verbiegen=wt("l01", "verbiegen"),
    frau=wt("l02", "Frau"), ueberlebte=wt("l02", "überlebte"), sache=wt("l02", "Sache"), nicht=wt("l02", "nicht"),
    v41=wt("l03", "einundvierzig"), mittags=wt("l03", "Mittags"), v52=wt("l03", "zweiundfünfzig"), drei=wt("l03", "drei"), v60=wt("l03", "sechzig"),
    nachbar=wt("l04", "Nachbar"), supermarkt=wt("l04", "Supermarkt"), gewaltiger=wt("l04", "gewaltiger"), fehler=wt("l04", "Fehler"),
    siebzig=wt("l05", "siebzig"), lenkrad=wt("l05", "Lenkrad"), brannte=wt("l05", "brannte"), handy=wt("l05", "Handy"), ab2=wt("l05", "ab."),
    schwarz=wt("l06", "schwarz"), augen=wt("l06", "Augen"),
    luft=wt("l07", "Luft"), heisser=wt("l07", "heißer"), koerper=wt("l07", "Körper"), heizt=wt("l07", "heizt"),
    anders=wt("l08", "anders"), oeffnete=wt("l08", "öffnete"), kein=wt("l08", "kein"), fenster=wt("l08", "Fenster"),
    rollos=wt("l09", "Rollos"), fzu=wt("l09", "Fenster"), zu=wt("l09", "zu."),
    keller1=wt("l10", "Keller"), dach=wt("l10", "Dach"), v48=wt("l10", "achtundvierzig"), keller2=wt("l10", "Keller", 1), v24=wt("l10", "vierundzwanzig"),
    fuenfzehn=wt("l11", "fünfzehn"), wasser=wt("l11", "Wasser"), trinken=wt("l11", "trinken"), tuch=wt("l11", "Tuch"), nacken=wt("l11", "Nacken"),
    ueberstanden=wt("l12", "überstanden"), vier=wt("l12", "vier"), licht=wt("l12", "Licht"), aus=wt("l12", "aus."),
    hahn=wt("l13", "Wasserhahn"), tropfen=wt("l13", "Tropfen"),
    teil=wt("l14", "Teil"), kommentare=wt("l14", "Kommentare"),
)
for i in range(15):
    K[f"l{i:02d}"] = L0(f"l{i:02d}")
K["kap"] = round(L1("l02") + 0.04, 3)
DUR = round(L1("l14") + 0.45, 2)

SHOTS = [
    dict(s=0, view="street", fx=600, fy=820, k0=1.0, k1=1.14),
    dict(s=K["asphalt"] - 0.08, view="asphalt", fx=540, fy=760, k0=1.0, k1=1.1),
    dict(s=K["handys"] - 0.12, view="phone", fx=540, fy=730, k0=1.08, k1=1.0),
    dict(s=K["gleise"] - 0.12, view="rails", fx=540, fy=900, k0=1.0, k1=1.12),
    dict(s=L0("l02") - 0.08, view="building", fx=540, fy=720, fx1=632, fy1=470, k0=0.92, k1=1.42, ease="io"),
    dict(s=K["kap"], view="chapter", fx=632, fy=470, k0=1.42, k1=1.5),
    dict(s=L0("l03") - 0.04, view="clock", fx=540, fy=760, k0=1.0, k1=1.1),
    dict(s=L0("l04") - 0.08, view="neighbor", fx=520, fy=800, k0=1.0, k1=1.12),
    dict(s=L0("l05") - 0.08, view="card_car", fx=540, fy=740, k0=1.0, k1=1.06),
    dict(s=K["lenkrad"] - 0.14, view="card_wheel", fx=540, fy=740, k0=1.0, k1=1.06),
    dict(s=K["handy"] - 0.14, view="card_phone", fx=540, fy=740, k0=1.0, k1=1.06),
    dict(s=L0("l06") - 0.08, view="pov", fx=540, fy=740, k0=1.0, k1=1.1),
    dict(s=L0("l07") - 0.1, view="body", fx=540, fy=740, k0=1.0, k1=1.06),
    dict(s=L0("l08") - 0.08, view="facade", fx=540, fy=760, k0=0.98, k1=1.08),
    dict(s=L0("l09") - 0.08, view="window", fx=540, fy=760, k0=1.0, k1=1.08),
    dict(s=L0("l10") - 0.08, view="cutaway", fx=540, fy=800, k0=0.62, k1=0.62,
         keys=[[L0("l10") - 0.08, 840, 0.6, 540], [K["dach"] - 0.35, 450, 1.15, 560], [K["keller2"] - 0.6, 450, 1.15, 560], [K["keller2"] + 0.05, 1370, 1.15, 560], [L1("l10") + 0.2, 1370, 1.22, 560]]),
    dict(s=L0("l11") - 0.08, view="cellar", fx=560, fy=760, k0=1.0, k1=1.1),
    dict(s=L0("l12") - 0.08, view="cellar", fx=560, fy=680, k0=1.12, k1=1.0),
    dict(s=L0("l13") - 0.08, view="tap", fx=600, fy=720, k0=1.0, k1=1.18),
    dict(s=L0("l14") - 0.08, view="teil2", fx=540, fy=720, k0=1.0, k1=1.05),
]
TEMPS = [[0, 36], [0.25, 44], [0.9, 52], [K["sechzig"], 60], [K["l03"] - 0.1, 38], [K["v41"], 41], [K["v52"], 52], [K["v60"], 60]]
BADGES = [dict(n=1, s="ROLLOS RUNTER", t0=L0("l09") - 0.05, t1=L1("l09") + 0.1),
          dict(n=2, s="AB IN DEN KELLER", t0=L0("l10") - 0.05, t1=L1("l10") + 0.1),
          dict(n=3, s="TRINKEN + NASSES TUCH", t0=L0("l11") - 0.05, t1=L1("l11") + 0.1)]
CHIPS = [dict(s="ALLE 15 MIN", x=790, y=560, c="#5CE1FF", t0=K["fuenfzehn"] - 0.05, t1=L1("l11") + 0.1),
         dict(s="16:00", x=540, y=420, c="#FF4438", t0=K["vier"] - 0.12, t1=L1("l12") + 0.1, g=1)]
LABELS = [dict(s="FEHLER!", x=730, y=560, t=K["fehler"], d=0.85, c="#FF4438", size=150),
          dict(s="DAS WAR DIE SACHE", x=540, y=345, t=K["kein"] + 0.15, d=1.05, c="#FFD23F", size=84, rot=-0.05),
          dict(s="KEIN WASSER", x=540, y=850, t=K["tropfen"], d=0.95, c="#FF4438", size=110)]
SHAKES = [[K["auto"], 0.3, 8], [K["kap"], 0.35, 12], [K["fehler"], 0.4, 14], [K["brannte"], 0.3, 10], [K["aus"], 0.4, 10], [K["tropfen"], 0.3, 6], [K["verbiegen"], 0.5, 9]]
FLASHES = [[K["kap"], 0.55], [K["fehler"] - 0.02, 0.35], [K["l14"] - 0.08, 0.4]]

def world_file():
    js = open(os.path.join(HERE, "world.js")).read()
    consts = (f"const K = {json.dumps(K)};\nconst SHOTS = {json.dumps(SHOTS)};\nconst LABELS = {json.dumps(LABELS, ensure_ascii=False)};\n"
              f"const BADGES = {json.dumps(BADGES, ensure_ascii=False)};\nconst CHIPS = {json.dumps(CHIPS, ensure_ascii=False)};\nconst TEMPS = {json.dumps(TEMPS)};\n"
              f"const SHAKES = {json.dumps(SHAKES)};\nconst FLASHES = {json.dumps(FLASHES)};\nconst DUR = {DUR};\nconst COVER = {'true' if COVER else 'false'};\n")
    return f"""<template>
  <style>
  #root{{position:absolute;inset:0;overflow:hidden;background:#1A0F12;font-family:"Oswald",sans-serif}}
  #w-canvas{{position:absolute;left:0;top:0;width:1080px;height:1920px}}
  .fw1{{position:absolute;left:0;top:0;opacity:0;font-family:"League Gothic";font-size:20px}}
  .fw2{{position:absolute;left:0;top:0;opacity:0;font-family:"Oswald";font-weight:700;font-size:20px}}
  </style>
  <div id="root" data-composition-id="world" data-width="1080" data-height="1920">
    <canvas id="w-canvas" width="1080" height="1920"></canvas>
    <div class="fw1">ÄÖÜ 60°</div><div class="fw2">ÄÖÜ 60°</div>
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
        words = " ".join(f'<span class="{w["cls"]}">{html.escape(w["w"].rstrip(".,:;"))}</span>' for w in g)
        total = sum(len(w["w"]) for w in g) + len(g) - 1
        fs = min(112, int(620 / (0.4 * max(total, 1))))
        style = f' style="font-size:{fs}px"' if fs < 112 else ""
        divs.append(f'<div id="c-g{i}" class="cg"{style}>{words}</div>')
        fi = min(0.12, max(0.04, (t1 - t0) * 0.35)); fo = max(t1 - 0.07, t0 + fi + 0.01)
        js.append(f'tl.fromTo("#c-g{i}", {{opacity:0, scale:0.86, y:14}}, {{opacity:1, scale:1, y:0, duration:{F(fi)}, ease:"back.out(2)"}}, {F(t0)});')
        js.append(f'tl.to("#c-g{i}", {{opacity:0, duration:{F(max(0.02, t1 - fo))}, ease:"power2.in"}}, {F(fo)});')
        js.append(f'tl.set("#c-g{i}", {{opacity:0, visibility:"hidden"}}, {F(t1)});')
    css_cls = "".join(f".cg .{k}{{color:{v}}}" for k, v in COLORS.items())
    return f"""<template>
  <style>
  #root{{position:absolute;inset:0;pointer-events:none}}
  .cg{{position:absolute;left:136px;top:1046px;width:628px;height:188px;display:flex;flex-wrap:wrap;justify-content:center;align-content:center;column-gap:20px;
      font:400 112px/1.0 "League Gothic",sans-serif;letter-spacing:2px;text-transform:uppercase;color:#FFFFFF;-webkit-text-stroke:10px #1A0A0A;paint-order:stroke fill;
      text-shadow:0 6px 0 rgba(0,0,0,.45);opacity:0;overflow:visible;transform-origin:50% 50%}}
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
    # ambience: cicadas + dry wind for every outdoor stretch
    for a, b in [(0, L1("l01")), (L0("l02") - 0.1, K["kap"]), (L0("l03"), L1("l04")), (L0("l08"), L1("l08"))]:
        t = a
        while t < b:
            sfx("cicadas", t, 0.3, min(7.5, b - t + 0.3), 0.4); t += 7.2
    sfx("wind", 0.0, 0.18, 4.5, 1.0); sfx("wind", L0("l03"), 0.16, 5.0, 1.0)
    sfx("impact-bass-1", 0, 0.35); sfx("riser", 0.1, 0.18, 1.4, 0.3); sfx("riserhit", K["sechzig"] - 0.25, 0.3)
    sfx("hiss", K["auto"] + 0.05, 0.3); sfx("sizzle", K["auto"] + 0.2, 0.25)
    sfx("whoosh2", K["asphalt"] - 0.15, 0.3); sfx("sizzle", K["asphalt"] + 0.1, 0.3, 1.6, 0.4)
    sfx("whoosh3", K["handys"] - 0.15, 0.3); sfx("error", K["handys"] + 0.2, 0.25); sfx("powerdown", K["ab1"], 0.22, 1.0, 0.3)
    sfx("whoosh", K["gleise"] - 0.15, 0.3); sfx("creak", K["gleise"] + 0.25, 0.35); sfx("creak", K["verbiegen"] + 0.1, 0.4); sfx("crack", K["verbiegen"] + 0.55, 0.3)
    sfx("whoosh-cinematic", L0("l02") - 0.25, 0.25); sfx("pop", K["sache"] - 0.05, 0.3)
    sfx("impact-bass-2", K["kap"], 0.55); sfx("glitch", K["kap"] + 0.05, 0.2); sfx("tick", K["kap"] + 0.3, 0.12, 0.6, 0.2)
    sfx("whoosh2", L0("l03") - 0.12, 0.3); sfx("clockfast", K["mittags"] - 0.3, 0.25, 1.0, 0.3); sfx("clockfast", K["drei"] - 0.25, 0.25, 0.9, 0.3)
    for kt in (K["v41"], K["v52"], K["v60"]):
        sfx("pop", kt - 0.03, 0.3)
    sfx("riserhit", K["v60"] - 0.25, 0.25)
    sfx("whoosh", L0("l04") - 0.12, 0.3); sfx("door", L0("l04") + 0.1, 0.3); sfx("fly", K["supermarkt"], 0.15)
    sfx("impact-bass-1", K["fehler"], 0.5); sfx("glitch", K["fehler"] + 0.25, 0.2)
    sfx("whoosh3", L0("l05") - 0.12, 0.3); sfx("riser", K["siebzig"] - 0.6, 0.15, 0.8, 0.2); sfx("pop", K["siebzig"] - 0.05, 0.25)
    sfx("whoosh2", K["lenkrad"] - 0.2, 0.28); sfx("sizzle", K["brannte"] - 0.05, 0.4); sfx("hiss", K["brannte"] + 0.1, 0.25)
    sfx("whoosh", K["handy"] - 0.2, 0.28); sfx("vibrate", K["handy"] - 0.1, 0.3); sfx("powerdown", K["ab2"], 0.3, 1.2, 0.3)
    sfx("heartslow", L0("l06") - 0.05, 0.45); sfx("heartslow", L0("l06") + 1.0, 0.5); sfx("tinnitus", K["schwarz"], 0.18, 2.0, 0.8)
    sfx("whoosh-cinematic", L0("l07") - 0.3, 0.25); sfx("pop", K["luft"] - 0.05, 0.25); sfx("pop", K["koerper"] - 0.05, 0.25); sfx("riserhit", K["heizt"] - 0.3, 0.3); sfx("hiss", K["heizt"] + 0.1, 0.25)
    sfx("whoosh2", L0("l08") - 0.12, 0.3)
    for k in range(6):
        sfx("switch", K["anders"] - 0.1 + k * 0.2, 0.25)
    sfx("pop", K["kein"] - 0.03, 0.35); sfx("impact-bass-2", K["kein"] + 0.15, 0.3)
    sfx("whoosh3", L0("l09") - 0.12, 0.3); sfx("shutter", K["rollos"] - 0.05, 0.4, 1.4, 0.3); sfx("door", K["fzu"] + 0.1, 0.2)
    sfx("whoosh", L0("l10") - 0.12, 0.3); sfx("stairs", K["keller1"], 0.35); sfx("stairs", K["keller1"] + 1.6, 0.3); sfx("pop", K["v48"] - 0.05, 0.3); sfx("pop", K["v24"] - 0.05, 0.3)
    sfx("whoosh2", L0("l11") - 0.12, 0.3); sfx("tick", K["fuenfzehn"], 0.12, 0.8, 0.3); sfx("drink", K["trinken"] - 0.3, 0.35); sfx("drip", K["tuch"] + 0.2, 0.3); sfx("drip", K["tuch"] + 0.7, 0.25)
    sfx("whoosh3", L0("l12") - 0.12, 0.25); sfx("glitch", K["vier"] - 0.1, 0.25); sfx("flicker", K["aus"] - 0.3, 0.3, 0.8, 0.2); sfx("powercut", K["aus"] + 0.25, 0.35)
    sfx("tap", K["hahn"] - 0.05, 0.35, 0.8, 0.2); sfx("drip", K["hahn"] + 1.25, 0.35); sfx("impact-bass-2", K["tropfen"], 0.3)
    sfx("impact-bass-1", L0("l14") - 0.08, 0.4); sfx("riserhit", K["teil"] - 0.3, 0.25)

SR = MB.SR
def load(p): return MB.load(p)

def mix_bed():
    voice = load(os.path.join(HERE, "assets", "audio", "voice.wav"))
    n = int((DUR + 0.5) * SR)
    music = np.zeros(n, np.float32); fx = np.zeros(n, np.float32)
    drone = load(os.path.join(HERE, "assets", "audio", "drone.mp3")); pulse = load(os.path.join(HERE, "assets", "audio", "pulse.mp3"))
    for trk, g, a, b in [(drone, 0.16, 0, DUR), (pulse, 0.07, L0("l03"), L1("l05")), (pulse, 0.07, L0("l08"), L1("l11"))]:
        i0, i1 = int(a * SR), min(n, int(b * SR)); L = min(i1 - i0, len(trk)); env = np.ones(L, np.float32); fi, fo = int(0.5 * SR), int(0.6 * SR)
        env[:fi] *= np.linspace(0, 1, fi); env[-fo:] *= np.linspace(1, 0, fo)
        music[i0:i0 + L] += g * trk[:L] * env
    # silence the pulse while the neighbour blacks out and when the light goes out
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
    <title>Folge 8 – Wenn es 60 Grad heiß wird</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #1A0F12; }}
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
