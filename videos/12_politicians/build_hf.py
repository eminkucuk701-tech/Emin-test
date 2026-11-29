"""Folge 12 – What if every politician vanished? (English, real photos) HyperFrames builder (canvas world + HUD + captions + ducked audio bed).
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
    every=wt("l00", "every"), vanished=wt("l00", "vanished"),
    presidents=wt("l01", "presidents"), chancellors=wt("l01", "chancellors"), parliaments=wt("l01", "parliaments"), gone=wt("l01", "Gone"), overnight=wt("l01", "Overnight"),
    day1=wt("l02", "Day"), millions=wt("l02", "Millions"), celebrate=wt("l02", "celebrate"),
    twist=wt("l03", "twist"), alarm=wt("l03", "alarm"), trains=wt("l03", "Trains"), hospitals=wt("l03", "Hospitals"),
    servants=wt("l04", "servants"), d541=wt("l05", "541"), running=wt("l05", "running"),
    week=wt("l06", "Week"), money=wt("l06", "money"), stops=wt("l06", "stops"), budget=wt("l06", "budget"),
    y2018=wt("l07", "2018"), shut=wt("l07", "shut"), d35=wt("l07", "35"), k800=wt("l07", "800,000"), unpaid=wt("l07", "unpaid"),
    month=wt("l08", "Month"), flood=wt("l08", "flood"), army=wt("l08", "army"), billions=wt("l08", "billions"), nobody=wt("l08", "Nobody"),
    empty=wt("l09", "empty"), generals=wt("l09", "Generals"), billionaires=wt("l09", "Billionaires"), influencers=wt("l09", "Influencers"),
    power=wt("l10", "Power"), never=wt("l10", "never"),
    meet=wt("l11", "meet"), argue=wt("l11", "argue"), vote=wt("l11", "vote"),
    congrats=wt("l12", "Congratulations"), invented=wt("l12", "invented"),
    better=wt("l13", "Better"), worse=wt("l13", "worse"), comments=wt("l13", "comments"),
)
IDS = [l["id"] for l in TL["lines"]]
for i in IDS:
    K[i] = L0(i)
DUR = round(L1("l13") + 0.5, 2)

S = []
def shot(s, img, **kw):
    S.append(dict(s=round(s, 3), img=img, **kw))
shot(0, "earth", k0=1.0, k1=1.2, fx=["dots"])
shot(K["every"] - 0.1, "hemi_full", k0=1.05, k1=1.18, y0=20, y1=-20)
shot(K["vanished"] - 0.08, "hemi_full", tiles=True, under="hemi_empty", t0=K["vanished"] - 0.05, td=1.0, k0=1.12, k1=1.2)
shot(K["presidents"] - 0.1, "hemi_empty", k0=1.25, k1=1.32, x0=-80, x1=-110)
shot(K["chancellors"] - 0.1, "hemi_empty", k0=1.45, k1=1.5, x0=120, x1=150, tilt=0.03)
shot(K["parliaments"] - 0.1, "hemi_empty", k0=1.02, k1=1.1)
shot(K["gone"] - 0.08, "earth", k0=1.3, k1=1.38, fx=["dots"])
shot(K["overnight"] - 0.1, "capitol", k0=1.0, k1=1.1)
shot(K["day1"] - 0.08, "crowd", k0=1.05, k1=1.18, fx=["fireworks"])
shot(K["twist"] - 0.25, "crowd", freeze=True, k0=1.18, k1=1.18)
shot(K["alarm"] - 0.15, "alarm", k0=1.0, k1=1.15, fx=["ring"], shake=6)
shot(K["trains"] - 0.12, "train", k0=1.05, k1=1.15, x0=-40, x1=40, fx=["streaks"])
shot(K["hospitals"] - 0.12, "hosp", k0=1.0, k1=1.2)
shot(L0("l04") - 0.08, "train", k0=1.2, k1=1.25, fx=["grid"], filter="blur(6px)")
shot(L0("l05") - 0.08, "brussels", k0=1.0, k1=1.12, fx=["c541"])
shot(K["week"] - 0.08, "money", k0=1.05, k1=1.12)
shot(K["stops"] - 0.3, "money", k0=1.25, k1=1.28, fx=["money"], tilt=-0.03)
shot(L0("l06") + 2.0, "hemi_empty", k0=1.1, k1=1.2, y0=-30, y1=-60)
shot(K["y2018"] - 0.12, "capitol", k0=1.15, k1=1.25, y0=-40, y1=-60)
shot(K["shut"] - 0.12, "shutdown", k0=1.02, k1=1.12)
shot(K["k800"] - 0.12, "capitol", k0=1.35, k1=1.45, filter="grayscale(0.6) contrast(1.1)")
shot(K["month"] - 0.08, "flood", k0=1.0, k1=1.15, fx=["rain"])
shot(K["army"] - 0.6, "sandbags", k0=1.05, k1=1.15, fx=["q"])
shot(K["billions"] - 0.5, "money", k0=1.4, k1=1.5, fx=["q"], tilt=0.03)
shot(K["nobody"] - 0.1, "hemi_empty", k0=1.3, k1=1.4, filter="brightness(0.6) saturate(0.5)")
shot(L0("l09") - 0.08, "hemi_empty", k0=1.15, k1=1.6, fx=["spot"])
shot(K["generals"] - 0.15, "hemi_empty", k0=1.6, k1=1.65, fx=["spot", "icons"])
shot(L0("l10") - 0.08, "earth", k0=1.15, k1=1.3, fx=["vacuum"], shake=5)
shot(L0("l11") - 0.08, "lands_wide", k0=1.0, k1=1.16, y0=10, y1=-40)
shot(K["meet"] - 0.15, "lands_crowd", k0=1.04, k1=1.14, x0=-20, x1=20)
shot(K["vote"] - 0.12, "lands_hands", k0=1.05, k1=1.2, tilt=-0.02)
shot(K["congrats"] - 0.1, "hemi_full", tiles=True, under="hemi_empty", rev=True, t0=K["congrats"] - 0.05, td=1.3, k0=1.05, k1=1.15, fx=["confetti"])
shot(L0("l13") - 0.08, "earth", k0=1.1, k1=1.2, fx=["poll"])
for j, sh in enumerate(S):
    sh["e"] = S[j + 1]["s"] if j + 1 < len(S) else DUR
    sh["hard"] = j % 3 != 0
SHOTS = S
CHIPS = [[L0("l02") - 0.1, "DAY 1"], [L0("l06") - 0.1, "WEEK 3"], [L0("l08") - 0.1, "MONTH 2"], [L0("l10") - 0.1, "MONTH 4"]]
DAYCARDS = [[K["day1"] - 0.05, "DAY 1"], [K["week"] - 0.05, "WEEK 3"], [K["month"] - 0.05, "MONTH 2"]]
CARDS = []
KEYS = sorted(round(w["t0"], 3) for w in WORDS if w["key"])
LABELS = [dict(s="NO PRESIDENTS", x=540, y=760, t=K["presidents"], d=0.95, c="#FF4438", size=110),
          dict(s="NO CHANCELLORS", x=540, y=760, t=K["chancellors"], d=1.1, c="#FF4438", size=110, rot=0.06),
          dict(s="NO PARLIAMENTS", x=540, y=760, t=K["parliaments"], d=0.85, c="#FF4438", size=110),
          dict(s="GONE", x=540, y=760, t=K["gone"], d=0.85, c="#FFFFFF", size=200, rot=-0.04),
          dict(s="NO BUDGET", x=540, y=820, t=K["budget"] - 0.05, d=0.9, c="#FF4438", size=130),
          dict(s="35 DAYS SHUTDOWN", x=540, y=820, t=K["d35"] - 0.05, d=1.3, c="#FF4438", size=100),
          dict(s="800,000 UNPAID", x=540, y=820, t=K["k800"], d=1.6, c="#FFD23F", size=120),
          dict(s="WHO DECIDES?", x=540, y=880, t=K["army"] - 0.05, d=1.0, c="#FFD23F", size=110),
          dict(s="NOBODY", x=540, y=820, t=K["nobody"], d=1.0, c="#FF4438", size=190),
          dict(s="POWER VACUUM", x=540, y=820, t=K["power"], d=1.4, c="#FF4438", size=120),
          dict(s="POLITICIANS: INVENTED AGAIN", x=540, y=820, t=K["invented"] - 0.1, d=1.5, c="#FFD23F", size=80, rot=-0.05)]
IFRAMES = [K["vanished"], K["gone"], K["nobody"]]
GLITCHES = [K["vanished"], K["gone"], K["twist"], K["stops"], K["nobody"], K["power"], K["generals"], K["billionaires"], K["influencers"]] + [c[0] for c in DAYCARDS]
IMPACTS = [[K["vanished"], 540, 760], [K["gone"], 540, 760], [K["d541"] + 1.0, 540, 690], [K["d35"], 540, 820], [K["nobody"], 540, 820], [K["vote"], 600, 700], [K["congrats"], 540, 760]] + [[c[0], 540, 640] for c in DAYCARDS]
SHAKES = [[K["vanished"], 0.5, 16], [K["gone"], 0.4, 14], [K["stops"], 0.3, 10], [K["d35"], 0.3, 10], [K["nobody"], 0.5, 16], [K["power"], 0.4, 12], [K["vote"], 0.3, 8]] + [[c[0], 0.25, 6] for c in DAYCARDS]
FLASHES = [[K["vanished"], 0.6], [K["gone"], 0.5], [K["twist"] - 0.25, 0.4], [K["congrats"], 0.5]] + [[c[0], 0.3] for c in DAYCARDS]

def world_file():
    js = open(os.path.join(HERE, "scenes.js")).read() + "\n" + open(os.path.join(HERE, "lib.js")).read() + "\nstart();\n"
    consts = (f"const K = {json.dumps(K)};\nconst SHOTS = {json.dumps(SHOTS)};\nconst LABELS = {json.dumps(LABELS, ensure_ascii=False)};\n"
              f"const CARDS = {json.dumps(CARDS, ensure_ascii=False)};\n"
              f"const CHIPS = {json.dumps(CHIPS)};\nconst DAYCARDS = {json.dumps(DAYCARDS)};\nconst IFRAMES = {json.dumps(IFRAMES)};\nconst GLITCHES = {json.dumps(GLITCHES)};\nconst IMPACTS = {json.dumps(IMPACTS)};\nconst KEYS = {json.dumps(KEYS)};\n"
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
    <div class="fw1">✓ ♥ 👇 $</div><div class="fw2">ÄÖÜ</div>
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
    sfx("subdrop", 0, 0.4); sfx("impact-bass-1", 0, 0.3); sfx("riser", 0.2, 0.18, 2.0, 0.3); sfx("heartfast", 0.1, 0.22, 2.2, 0.4)
    sfx("whoosh-cinematic", K["every"] - 0.3, 0.25)
    sfx("disintegrate", K["vanished"] - 0.1, 0.45); sfx("disint2", K["vanished"], 0.3); sfx("sand", K["vanished"] + 0.2, 0.3); sfx("boom", K["vanished"], 0.4); sfx("impact-bass-2", K["vanished"], 0.4)
    for k in ("presidents", "chancellors", "parliaments"):
        sfx("stamp", K[k] - 0.02, 0.5); sfx("swish", K[k] - 0.15, 0.25)
    sfx("glitch", K["gone"], 0.3); sfx("subdrop", K["gone"], 0.4); sfx("vaporize", K["gone"] + 0.05, 0.3)
    sfx("newssting", K["overnight"] - 0.15, 0.35)
    sfx("cheer", K["day1"] - 0.1, 0.35, 2.6, 0.5); sfx("fireworks", K["day1"] + 0.3, 0.3); sfx("crackle", K["celebrate"], 0.25)
    sfx("rewind", K["twist"] - 0.3, 0.3); sfx("glitch", K["twist"], 0.2)
    sfx("alarmring", K["alarm"] - 0.1, 0.35); sfx("trainhorn", K["trains"] - 0.1, 0.25, 1.4, 0.4); sfx("whoosh2", K["trains"] - 0.15, 0.3)
    sfx("whoosh3", K["hospitals"] - 0.15, 0.25); sfx("typing", L0("l04"), 0.18, 3.2, 0.5); sfx("tick", L0("l04") + 0.3, 0.12, 2.0, 0.4)
    sfx("clockfast", K["d541"] - 0.2, 0.25, 1.4, 0.3); sfx("impact-bass-1", K["d541"] + 1.0, 0.3); sfx("chime", K["running"], 0.3)
    sfx("chaching", K["money"] - 0.1, 0.3); sfx("powerdown", K["stops"], 0.3, 1.0, 0.3); sfx("glitch", K["stops"] + 0.05, 0.2); sfx("stamp", K["budget"] - 0.05, 0.5)
    sfx("whoosh", K["y2018"] - 0.15, 0.25); sfx("stamp", K["d35"] - 0.05, 0.5); sfx("impact-bass-2", K["d35"], 0.3); sfx("clockfast", K["k800"] - 0.2, 0.2, 1.2, 0.3); sfx("stamp", K["k800"], 0.4)
    sfx("rain", K["month"] - 0.1, 0.3, 2.6, 0.5); sfx("siren", K["flood"] - 0.2, 0.22, 2.2, 0.5); sfx("splash", K["flood"], 0.3)
    sfx("heli", K["army"] - 0.6, 0.25); sfx("pop", K["army"] - 0.05, 0.25); sfx("chaching", K["billions"] - 0.2, 0.25)
    sfx("boom", K["nobody"], 0.45); sfx("subdrop", K["nobody"], 0.4); sfx("glitch", K["nobody"] + 0.05, 0.25)
    sfx("revswell", K["empty"] - 0.8, 0.25, 0.9, 0.2); sfx("heartslow", L0("l09"), 0.3)
    for k in ("generals", "billionaires", "influencers"):
        sfx("impact-bass-1", K[k] - 0.03, 0.3); sfx("swish", K[k] - 0.12, 0.25)
    sfx("rumble", L0("l10") - 0.1, 0.3, 2.2, 0.5); sfx("riserhit", K["power"] - 0.3, 0.3)
    sfx("whoosh2", L0("l11") - 0.12, 0.25); sfx("gavel", K["argue"], 0.3); sfx("stamp", K["vote"] - 0.03, 0.4); sfx("impact-bass-2", K["vote"], 0.3)
    sfx("rewind", K["congrats"] - 0.15, 0.3); sfx("disint2", K["congrats"], 0.25); sfx("cheer", K["congrats"] + 0.2, 0.3, 2.4, 0.5); sfx("fireworks", K["invented"], 0.3)
    sfx("pop", K["better"] - 0.05, 0.3); sfx("pop", K["worse"] - 0.05, 0.3); sfx("chime", K["comments"], 0.3)

SR = MB.SR
def load(p): return MB.load(p)

def mix_bed():
    voice = load(os.path.join(HERE, "assets", "audio", "voice.wav"))
    n = int((DUR + 0.5) * SR)
    music = np.zeros(n, np.float32); fx = np.zeros(n, np.float32)
    drone = load(os.path.join(HERE, "assets", "audio", "drone.mp3")); pulse = load(os.path.join(HERE, "assets", "audio", "pulse.mp3"))
    light = load(os.path.join(HERE, "assets", "audio", "music_light.mp3"))
    for trk, g, a, b in [(drone, 0.13, 0, L1("l10") + 0.3), (pulse, 0.08, L0("l02"), L1("l10")), (light, 0.12, L0("l11") - 0.4, DUR)]:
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
    <title>Episode 12 – What if every politician vanished</title>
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
