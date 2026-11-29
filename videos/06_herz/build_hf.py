"""Folge 6 – Bau dir ein Herz. HyperFrames builder (canvas world + labels + HUD/ECG + captions + heartbeat track + SFX).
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
    roll=wt("l01", "Roll"), muskel=wt("l01", "Muskel"), sack=wt("l01", "Sack"), herz=wt("l01", "Herz"),
    druck=wt("l02", "Drückst"), schiesst=wt("l02", "schießt"), zurueck=wt("l02", "zurück"),
    ventile=wt("l03", "Ventile"), richtung=wt("l03", "Richtung"),
    herzklappen=wt("l04", "Herzklappen"), zuschlagen=wt("l04", "Zuschlagen"), herzschlagW=wt("l04", "Herzschlag"),
    lungeA=L0("l05"), lungeW=wt("l05", "Lunge"), koerper=wt("l05", "Körper"),
    wand=wt("l06", "Wand"), pumpen=wt("l06", "Pumpen"),
    linke=wt("l07", "linke"), dreimal=wt("l07", "dreimal"),
    voll=wt("l08", "voll"), vorkammern=wt("l08", "Vorkammern"), vorhoefe=wt("l08", "Vorhöfe"),
    taktfehlt=L0("l09"), oben=wt("l10", "oben"), generator=wt("l10", "Stromgenerator"), sinus=wt("l10", "Sinusknoten"),
    hunderttausend=wt("l11", "hunderttausend"), l12=L0("l12"),
    exterior=L0("l12") - 0.06, verhungert=wt("l12", "verhungert"),
    adern=wt("l13", "Adern"), krone=wt("l13", "Krone"), kranz=wt("l13", "Herzkranzgefäße"),
    verstopft=wt("l14", "Verstopft"), infarkt=wt("l14", "Herzinfarkt"), recover=L0("l15") - 0.1,
    lunge=L0("l15"), reibt=wt("l15", "reibt"),
    beutel=wt("l16", "Beutel"), herzbeutel=wt("l16", "Herzbeutel"),
    anschliessen=wt("l17", "Adern"), glueck=wt("l17", "Glückwunsch"), gebaut=wt("l17", "gebaut"),
    drei=wt("l18", "drei"), pause=wt("l18", "Pause"),
)
DUR = round(L1("l18") + 0.45, 2)

# heartbeats: first beat when the sack becomes a heart, a manual squeeze, valve demo, then 70 bpm with a pause
P = 0.857
BEATS = [0.05, 0.907, 1.764, 2.62, K["herz"] + 0.05, K["schiesst"] - 0.12, K["ventile"] + 0.55, K["richtung"] + 0.1, K["herzklappen"] + 0.55, K["zuschlagen"] - 0.3]
t = K["herzschlagW"] - 0.05
while t < K["taktfehlt"] - 0.2:
    BEATS.append(round(t, 3)); t += P
t = K["sinus"] + 0.02
while t < K["verstopft"] - 0.1:
    BEATS.append(round(t, 3)); t += P
t = K["recover"] + 0.15
while t < DUR - 0.3:
    BEATS.append(round(t, 3)); t += P
BEATS = sorted(round(b, 3) for b in BEATS)

PROGRESS = [[K["herz"], 10], [K["herzklappen"], 22], [K["pumpen"], 36], [K["vorhoefe"], 48], [K["sinus"], 62],
            [K["kranz"], 76], [K["herzbeutel"], 90], [K["glueck"], 100]]
PARTS = [[K["herz"], 1], [K["herzklappen"], 2], [K["pumpen"], 3], [K["vorhoefe"], 4], [K["sinus"], 5], [K["kranz"], 6],
         [K["herzbeutel"], 7], [K["glueck"], 8]]
KEYS = sorted(round(w["t0"], 3) for w in WORDS if w["key"] and not (K["herzklappen"] - 0.3 < w["t0"] < K["lungeA"]))
SHAKES = [[K["teil"] + 0.05, 0.5, 16], [K["zurueck"], 0.3, 8], [K["zuschlagen"] + 0.03, 0.3, 10], [K["herzschlagW"], 0.3, 8], [K["sinus"], 0.5, 18],
          [K["verstopft"], 0.4, 10], [K["infarkt"], 0.5, 16], [K["glueck"], 0.4, 10], [K["pause"], 0.4, 10]]
X0 = 450
SHOTS = [
    dict(s=0, x=X0, y=880, k=1.18, dy=-20),
    dict(s=K["teil"] - 0.02, x=X0, y=860, k=0.72),
    dict(s=K["roll"] - 0.05, x=X0, y=720, k=1.1),
    dict(s=L0("l02") - 0.05, x=X0, y=740, k=1.1),
    dict(s=L0("l03") - 0.05, x=X0 + 20, y=930, k=1.55),
    dict(s=L0("l04") - 0.05, x=X0, y=800, k=1.0),
    dict(s=L0("l05") - 0.05, x=X0, y=790, k=1.0, dy=-10),
    dict(s=L0("l06") - 0.05, x=X0, y=730, k=1.15),
    dict(s=L0("l07") - 0.05, x=X0, y=690, k=1.4, rot=-0.04),
    dict(s=L0("l08") - 0.05, x=X0, y=790, k=1.05),
    dict(s=L0("l09") - 0.05, x=X0, y=810, k=1.0),
    dict(s=K["oben"] - 0.1, x=X0 + 232 * 1.7, y=760 + 228 * 1.7, k=1.7),
    dict(s=K["sinus"] - 0.05, x=X0, y=820, k=1.0),
    dict(s=L0("l12") - 0.06, x=X0, y=800, k=1.05, rot=0.03),
    dict(s=L0("l14") - 0.06, x=X0 - 14 * 1.6, y=700 - 70 * 1.6, k=1.6),
    dict(s=L0("l15") - 0.06, x=X0 + 10, y=800, k=0.72),
    dict(s=L0("l16") - 0.06, x=X0, y=810, k=0.9),
    dict(s=L0("l17") - 0.06, x=X0, y=880, k=0.8),
    dict(s=L0("l18") - 0.06, x=X0, y=930, k=0.6, torso=1),
]
LABELS = [
    dict(s="MUSKEL", x=450, y=560, t=K["muskel"], d=1.3, c="pink"),
    dict(s="HERZ 1.0", x=450, y=520, t=K["herz"], d=0.9, c="gold"),
    dict(s="ZURÜCK!", x=450, y=520, t=K["zurueck"] - 0.05, d=0.75, c="red", rot=0.06),
    dict(s="VENTILE", x=450, y=530, t=K["ventile"], d=1.3, c="cyan"),
    dict(s="HERZKLAPPEN", x=450, y=470, t=K["herzklappen"], d=1.7, c="cyan", size=70),
    dict(s="BA-DUMM!", x=620, y=560, t=K["herzschlagW"], d=0.8, c="pink", rot=0.08),
    dict(s="LUNGE", x=255, y=560, t=K["lungeW"], d=1.3, c="blue", size=62),
    dict(s="KÖRPER", x=645, y=560, t=K["koerper"], d=0.9, c="red", size=62),
    dict(s="2 PUMPEN", x=450, y=520, t=K["pumpen"], d=0.9, c="gold"),
    dict(s="3× DICKER", x=450, y=520, t=K["dreimal"], d=1.0, c="gold"),
    dict(s="VORHÖFE", x=450, y=500, t=K["vorhoefe"], d=1.0, c="pink"),
    dict(s="KEIN TAKT", x=450, y=600, t=K["taktfehlt"] + 0.1, d=1.4, c="red"),
    dict(s="ZAP!", x=690, y=860, t=K["sinus"] - 0.03, d=0.55, c="cyan", rot=0.12, size=96),
    dict(s="SINUSKNOTEN", x=450, y=580, t=K["sinus"] + 0.3, d=1.25, c="cyan", size=70),
    dict(s="KEIN SAUERSTOFF", x=450, y=540, t=K["verhungert"], d=1.6, c="red", size=58),
    dict(s="HERZKRANZGEFÄSSE", x=450, y=540, t=K["kranz"], d=1.1, c="gold", size=56),
    dict(s="TEIL 6!", x=450, y=470, t=K["verstopft"] - 0.05, d=1.1, c="red", size=70),
    dict(s="HERZINFARKT!", x=450, y=560, t=K["infarkt"], d=1.0, c="red", size=72),
    dict(s="REIBUNG!", x=450, y=540, t=K["reibt"], d=1.1, c="pink"),
    dict(s="HERZBEUTEL", x=450, y=540, t=K["herzbeutel"], d=1.1, c="cyan", size=72),
    dict(s="GLÜCKWUNSCH!", x=450, y=540, t=K["glueck"], d=1.6, c="lime", size=70),
]

def world_file():
    js = open(os.path.join(HERE, "world.js")).read()
    consts = (f"const K = {json.dumps(K)};\nconst SHOTS = {json.dumps(SHOTS)};\nconst LABELS = {json.dumps(LABELS, ensure_ascii=False)};\n"
              f"const BEATS = {json.dumps(BEATS)};\nconst PROGRESS = {json.dumps(PROGRESS)};\nconst PARTS = {json.dumps(PARTS)};\nconst KEYS = {json.dumps(KEYS)};\nconst SHAKES = {json.dumps(SHAKES)};\nconst DUR = {DUR};\n")
    return f"""<template>
  <style>
  #root{{position:absolute;inset:0;overflow:hidden;background:#05040F;font-family:"Poppins",sans-serif}}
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
        out.append((g, round(t0, 3), round(min(nxt, g[-1]["t1"] + 0.4, DUR - 0.3), 3)))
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

# ---------------------------------------------------------------- heartbeat + ECG track (sample-accurate, one file)
SR = 44100
def load(path):
    raw = subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()

def beats_track():
    lub = load(os.path.join(HERE, "assets", "sfx", "lubdub.mp3")); blip = load(os.path.join(HERE, "assets", "sfx", "blip.mp3"))
    out = np.zeros(int((DUR + 1) * SR), np.float32)
    def put(x, t, g):
        i = int(max(0, t) * SR); j = min(len(out), i + len(x)); out[i:j] += g * x[:j - i]
    for b in BEATS:
        put(lub, b - 0.04, 0.9)
        if b >= K["sinus"] - 0.05:
            put(blip, b + 0.02, 0.32)
    peak = np.max(np.abs(out)) or 1
    out = out / peak * 0.89
    sf.write(os.path.join(HERE, "assets", "audio", "beats.wav"), out, SR)

SFX = []
def sfx(f, t0, vol=0.4, dur=None, fade=0.0):
    SFX.append((f"s{len(SFX):02d}-{f}", f, round(max(0, t0), 3), vol, dur, fade))

def plan_sfx():
    # muscle sheet rolls into a sack
    sfx("impact-bass-1", 0, 0.4); sfx("sparkle", 0.02, 0.15)
    sfx("pop", K["minute"] - 0.1, 0.28); sfx("tick", K["minute"], 0.12, 1.1, 0.4)
    sfx("impact-bass-2", K["teil"] + 0.05, 0.4); sfx("sparkle", K["teil"] + 0.1, 0.12)
    sfx("whoosh2", L1("l00") - 0.02, 0.4)
    sfx("elastic", K["roll"] + 0.1, 0.2); sfx("slime", K["roll"] + 0.5, 0.22); sfx("squish", K["sack"], 0.35)
    for L in LABELS:
        sfx("pop", L["t"] - 0.02, 0.3)
    sfx("sparkle", K["herz"], 0.25)
    # squeeze, jet, back-flow
    sfx("squish", K["druck"], 0.5); sfx("splash2", K["schiesst"] - 0.05, 0.5); sfx("liquid", K["zurueck"] - 0.7, 0.3, 1.2, 0.4)
    sfx("waterhit", K["zurueck"], 0.4)
    # valves drop in
    sfx("slide", K["ventile"] - 0.1, 0.4); sfx("click", K["ventile"] + 0.05, 0.6); sfx("click", K["ventile"] + 0.22, 0.6)
    sfx("whoosh", L0("l04") - 0.1, 0.35)
    for b in [x for x in BEATS if K["herzklappen"] - 0.3 < x < K["lungeA"]]:
        sfx("click", b + 0.32, 0.55)
    sfx("whoosh2", K["lungeW"] - 0.15, 0.3); sfx("whoosh3", K["koerper"] - 0.15, 0.3)
    # septum, thick wall, atria
    sfx("grip", K["wand"] - 0.1, 0.45); sfx("impact-bass-2", K["pumpen"], 0.35)
    sfx("impact-bass-2", K["dreimal"], 0.35)
    sfx("slime", K["vorkammern"] - 0.05, 0.4); sfx("squish", K["vorkammern"] + 0.15, 0.45); sfx("squish", K["vorkammern"] + 0.3, 0.45)
    # no pacemaker: everything stops, flatline
    sfx("powerdown", K["taktfehlt"] - 0.25, 0.35); sfx("flatline", K["taktfehlt"] + 0.1, 0.16, K["sinus"] - K["taktfehlt"] - 0.15, 0.1)
    sfx("whoosh-cinematic", K["oben"] - 0.4, 0.25); sfx("electric", K["generator"] - 0.1, 0.35)
    for k in range(5):
        sfx("spark", K["generator"] + 0.1 + k * 0.33, 0.35)
    sfx("surge", K["sinus"] - 0.08, 0.55); sfx("impact-bass-1", K["sinus"], 0.5); sfx("spark2", K["sinus"] + 0.02, 0.45)
    sfx("tick", K["hunderttausend"] - 0.1, 0.25, 0.9, 0.2)
    # starving muscle, coronaries grow
    sfx("glitch", K["verhungert"], 0.3); sfx("whoosh-cinematic", K["adern"] - 0.5, 0.25); sfx("liquid", K["adern"], 0.25, 1.5, 0.5)
    sfx("sparkle", K["kranz"], 0.3)
    # infarct
    sfx("impact-bass-1", K["verstopft"], 0.45); sfx("alarm", K["verstopft"] + 0.1, 0.3, K["recover"] - K["verstopft"], 0.3)
    sfx("glitch", K["infarkt"], 0.35); sfx("impact-bass-2", K["infarkt"], 0.4)
    sfx("whoosh", K["recover"], 0.35)
    # lungs rub, pericardium wraps
    for b in [x for x in BEATS if K["reibt"] - 0.3 < x < K["beutel"]]:
        sfx("grip", b, 0.32)
    sfx("whoosh2", K["beutel"] - 0.2, 0.35); sfx("splash", K["beutel"] + 0.1, 0.45)
    # vessels, success, final count
    sfx("slime", K["anschliessen"], 0.35); sfx("liquid", K["anschliessen"] + 0.2, 0.25, 1.2, 0.4)
    sfx("chime", K["glueck"], 0.55); sfx("cheer", K["glueck"] + 0.05, 0.35); sfx("pop", K["glueck"] + 0.1, 0.35)
    sfx("riserhit", K["drei"] - 0.25, 0.35); sfx("impact-bass-1", K["pause"], 0.35)

BEATS_GAIN = 0.22
FX_GAIN = 0.75

def mix_bed():
    """Everything except the voice in one file: music + SFX + heartbeat track, ducked under the voice."""
    voice = load(os.path.join(HERE, "assets", "audio", "voice.wav"))
    n = int((DUR + 0.5) * SR)
    music = np.zeros(n, np.float32); fx = np.zeros(n, np.float32)
    m = load(os.path.join(HERE, "assets", "audio", "music.mp3"))
    stop, resume = K["taktfehlt"] + 0.05, K["sinus"] - 0.05
    def seg(dst, src, t0, t1, off, g, fin=0.6, fout=0.4):
        i0, i1 = int(t0 * SR), min(n, int(t1 * SR)); s0 = int(off * SR); L = min(i1 - i0, len(src) - s0)
        if L <= 0: return
        env = np.ones(L, np.float32); fi, fo = int(fin * SR), int(fout * SR)
        env[:fi] *= np.linspace(0, 1, min(fi, L)); env[-fo:] *= np.linspace(1, 0, min(fo, L))
        dst[i0:i0 + L] += g * src[s0:s0 + L] * env
    seg(music, m, 0, stop, 0, 0.13, 0.05, 0.3); seg(music, m, resume, DUR, resume, 0.13, 0.3, 0.4)
    cache = {}
    for (sid, f, st, vol, dur, fade) in SFX:
        if f not in cache:
            cache[f] = load(os.path.join(HERE, "assets", "sfx", f + ".mp3"))
        MB.place(fx, cache[f], st, vol, dur, fade)
    beats = load(os.path.join(HERE, "assets", "audio", "beats.wav")); fx[:min(n, len(beats))] += BEATS_GAIN * beats[:n]
    env = MB.voice_activity(voice, n)                                     # attack 40 ms, release 350 ms
    bed = MB.duck(music, env, 0.6) + FX_GAIN * MB.duck(fx, env, 0.4)       # music about -8 dB, effects about -4 dB under the voice
    bed = MB.protect_dialogue(bed, voice, gap_db=12.0)                     # bed at least 12 dB under the voice on every 20 ms frame
    peak = float(np.max(np.abs(bed))) or 1
    if peak > 0.95: bed *= 0.95 / peak
    sf.write(os.path.join(HERE, "assets", "audio", "bed.wav"), np.stack([bed, bed], 1), SR)
    ondisk, _ = sf.read(os.path.join(HERE, "assets", "audio", "bed.wav"), dtype="float32")
    print("  speech gap (bed.wav vs voice):", MB.speech_gap_report(voice, ondisk.mean(1)))
    # report: loud broadband effects sitting on words
    words = [(w["t0"], w["t1"]) for w in WORDS]
    for (sid, f, st, vol, dur, fade) in SFX:
        if vol >= 0.3 and f not in ("impact-bass-1", "impact-bass-2", "pop", "click"):
            hit = [round(a0, 2) for a0, a1 in words if st < a1 and st + 0.3 > a0]
            if hit: print(f"  note: {f}@{st} vol {vol} overlaps words at {hit[:3]}")
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-loglevel", "error", "-i", os.path.join(HERE, "assets", "audio", "voice.wav"), "-af",
                    "equalizer=f=3000:t=q:w=1.2:g=2.5,equalizer=f=180:t=q:w=1:g=-1.5", os.path.join(HERE, "assets", "audio", "voice_eq.wav")], check=True)

def index_file(dur_sfx):
    au = [f'      <audio id="a-voice" class="clip" src="assets/audio/voice_eq.wav" data-start="0" data-duration="{F(DUR)}" data-track-index="3" data-volume="1"></audio>',
          f'      <audio id="a-bed" class="clip" src="assets/audio/bed.wav" data-start="0" data-duration="{F(DUR)}" data-track-index="4" data-volume="1"></audio>']
    return f"""<!doctype html>
<html lang="de">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <title>Folge 6 – Bau dir ein Herz</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #05040F; }}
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
    beats_track()
    mix_bed()
    os.makedirs(os.path.join(HERE, "compositions"), exist_ok=True)
    open(os.path.join(HERE, "compositions", "world.html"), "w").write(world_file())
    open(os.path.join(HERE, "compositions", "captions.html"), "w").write(captions_file())
    open(os.path.join(HERE, "index.html"), "w").write(index_file(d))
    print("built", DUR, "s,", len(SFX), "sfx,", len(BEATS), "beats,", len(caption_groups()), "caption groups")
