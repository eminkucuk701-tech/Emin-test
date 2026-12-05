"""Folge 21 – Um 2:07 schreibt dir dein Navi (German creepy second-person story after the user's reference "Stell dir vor, dein Handy weckt dich um 3:07")
HyperFrames builder: canvas world (dark grey + red, stick figures, navi messages, rule cards, KLOPF) + Callum voice + drone/engine/SFX bed.
Run with the uv venv:  /home/user/venvs/cb/bin/python build_hf.py [--no-audio] [--cover]
"""
import json, os, sys, subprocess, math
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "pipeline"))
import mixbed as MB  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
TL = json.load(open(os.path.join(HERE, "assets", "audio", "timeline.json")))
SCRIPT = {l["id"]: l for l in json.load(open(os.path.join(HERE, "script.json")))["lines"]}
WORDS = TL["words"]
PARAS = json.load(open(os.path.join(HERE, "script_p.json")))["lines"]
LINES = {}
for _p in PARAS:   # voice recorded as paragraphs; map words back to sentence ids
    _pw = [w for w in WORDS if w["line"] == _p["id"]]; _i = 0
    for _lid in _p["members"]:
        _n = len(SCRIPT[_lid]["text"].split()); _chunk = _pw[_i:_i + _n]; _i += _n
        for w in _chunk: w["line"] = _lid
        LINES[_lid] = {"id": _lid, "t0": _chunk[0]["t0"], "t1": _chunk[-1]["t1"] + 0.05}
    assert _i == len(_pw), (_p["id"], _i, len(_pw))
COVER = "--cover" in sys.argv
F = lambda v: f"{v:.3f}"
def L0(i): return round(LINES[i]["t0"], 3)
def L1(i): return round(LINES[i]["t1"], 3)
def wt(lid, sub, nth=0):
    hits = [w for w in WORDS if w["line"] == lid and sub.lower() in w["src"].lower()]
    if len(hits) <= nth: raise SystemExit(f"word '{sub}' not in {lid}")
    return round(hits[nth]["t0"], 3)
HOOKEND = 2.05
ENDCARD = round(L0("l36") - 0.05, 3)
DUR = round(L1("l36") + 3.0, 2)
COVER_T = 0.6
HK = [w for w in WORDS if w["line"] == "l25"]; HS0 = HK[0]["t0"] - 0.06; HS1 = HK[-1]["t1"] + 0.15; HOOK_AT = 0.22; HOOK_TEMPO = 1.22
KN = [round(L1("l24") + 0.45 + k * 0.62, 3) for k in range(3)]

SC = []
def scene(s, id, **kw): SC.append(dict(s=round(s, 3), id=id, **kw))
scene(0.0, "cold", knocks=[0.06, 0.5, 0.94])
scene(HOOKEND, "road")
scene(L0("l01") - 0.05, "dash", navi=wt("l01", "Navi"))
scene(L0("l02") - 0.05, "navi", mode="lock", notif=L0("l02") + 0.15, clock="2:07")
scene(L0("l03") - 0.05, "navi", mode="contact", hl=wt("l03", "Nummer"))
scene(L0("l04") - 0.05, "navi", mode="chat", msgs=[[L0("l04"), "Halt nicht an."], [L0("l05"), "Ich bin du.|Eine Nacht später.", True]], typing=[L0("l04") + 0.6, L0("l05")])
scene(L0("l06") - 0.05, "driver")
scene(L0("l07") - 0.05, "mirror")
scene(L0("l09") - 0.05, "lamp", on=wt("l09", "Laterne"), turn=wt("l11", "Kopf"), eyes=wt("l11", "Scheinwerfer"), off=wt("l12", "aus"))
scene(L0("l13") - 0.05, "navi", mode="chat", vib=wt("l13", "piept"), msgs=[[wt("l13", "piept"), "Drei Regeln.|Halt dich daran.", True]])
scene(L0("l14") - 0.05, "rule", n=1, flash=wt("l15", "Licht"))
scene(L0("l16") - 0.05, "rule", n=2)
scene(L0("l19") - 0.05, "rule", n=3)
scene(L0("l21") - 0.05, "engine", off=wt("l22", "aus"))
scene(L0("l23") - 0.05, "steps", stop=L1("l24") - 0.1)
scene(L1("l24") + 0.2, "knock", knocks=KN)
scene(L0("l25") - 0.05, "faceout")
scene(L0("l26") - 0.05, "face")
scene(L0("l27") - 0.05, "navi", mode="chat", vib=wt("l27", "piept"), msgs=[[wt("l28", "Nicht"), "Nicht."], [wt("l28", "Das"), "Das bin nicht ich.", True]])
scene(L0("l29") - 0.05, "navi", mode="photo", photo=wt("l29", "Foto"), msgs=[[L0("l29") - 0.04, "Schau, wo ich sitze.", True]])
scene(L0("l32") - 0.05, "split", msgs=[[L0("l32") - 1.0, "Das bin nicht ich.", True]])
scene(L0("l34") - 0.05, "options", msgs=[[L0("l34") - 1.0, "Das bin nicht ich.", True]], optA=wt("l35", "Navi"), optB=wt("l35", "Scheibe"))
scene(ENDCARD, "end")
SCENES = SC

KEYW = {}
for lid, sl in SCRIPT.items():
    for k in sl.get("keys", []): KEYW.setdefault(lid, set()).add(k.lower())
def caption_groups():
    groups, cur = [], []
    for w in WORDS:
        if cur and (len(cur) >= 3 or cur[-1]["line"] != w["line"] or cur[-1]["w"][-1] in ".?!:,"
                    or sum(len(x["w"]) + 1 for x in cur) + len(w["w"]) > 17 or w["t0"] - cur[-1]["t1"] > 0.25):
            groups.append(cur); cur = []
        cur.append(w)
    if cur: groups.append(cur)
    out = []
    for i, g in enumerate(groups):
        t0 = max(0.05, g[0]["t0"] - 0.04); nxt = groups[i + 1][0]["t0"] - 0.04 if i + 1 < len(groups) else g[-1]["t1"] + 0.6
        out.append(dict(t0=round(t0, 3), t1=round(min(nxt, g[-1]["t1"] + 0.45, DUR - 0.05), 3),
                        w=[dict(w=x["w"], t0=round(x["t0"], 3), t1=round(x["t1"], 3), key=x["src"].lower() in KEYW.get(x["line"], set())) for x in g]))
    return out
CAPG = caption_groups()
CLOCK = [[0, "02:07", 0], [L0("l14") - 0.05, "02:09", 0], [L0("l21") - 0.05, "02:31", 1]]
RULES = [[L0("l14") - 0.02, L1("l15") + 0.15, 1, "MACH NIEMALS", "DAS LICHT AN"], [L0("l16") - 0.02, L1("l18") + 0.15, 2, "WENN ES KLOPFT,", "MACH NICHT AUF"],
         [L0("l19") - 0.02, L1("l20") + 0.15, 3, "UM 02:33 AUF", "DIE RÜCKBANK"]]
KLOPFS = [[0.06, 1.45], [0.5, 1.45], [0.94, 1.45]] + [[k, L0("l25") - 0.08] for k in KN]
LABELS = [[L0("l02"), L1("l05"), "NACHRICHT VON: ICH"], [L0("l25"), L1("l25") + 0.1, "DEINE STIMME · DURCH DIE SCHEIBE"], [L0("l27"), L1("l28"), "NACHRICHT VON: ICH"],
          [L0("l29"), L1("l31"), "FOTO VON: ICH"]]
SHAKES = [[0.06, 0.25, 18], [0.5, 0.25, 18], [0.94, 0.25, 18], [wt("l11", "Scheinwerfer"), 0.35, 10], [wt("l22", "aus"), 0.5, 10],
          [KN[0], 0.3, 16], [KN[1], 0.3, 16], [KN[2], 0.3, 18], [L0("l26"), 0.4, 12], [wt("l29", "Foto"), 0.3, 10], [ENDCARD, 0.5, 16]]
FLASHES = [[0.06, 0.7, "rgba(255,255,255,A)"], [KN[0], 0.3, "rgba(229,32,46,A)"], [KN[1], 0.3, "rgba(229,32,46,A)"], [KN[2], 0.4, "rgba(229,32,46,A)"],
           [wt("l29", "Foto"), 0.7, "rgba(255,255,255,A)"], [ENDCARD, 0.5, "rgba(229,32,46,A)"]]
GLITCH = [1.45, 1.7, 1.92, HOOKEND, L0("l07") - 0.05, L0("l09") - 0.05, wt("l11", "Scheinwerfer"), L0("l14") - 0.05, L0("l21") - 0.05, L0("l25") - 0.05, L0("l26") - 0.05, L0("l29") - 0.05, L0("l34") - 0.05, ENDCARD]
NOCAP = ENDCARD

# ---------------------------------------------------------------- audio
SR = MB.SR
def T(n): return np.arange(n) / SR
def lp(x, fc, o=2): return sosfilt(butter(o, fc, "low", fs=SR, output="sos"), x)
def hp(x, fc, o=2): return sosfilt(butter(o, fc, "high", fs=SR, output="sos"), x)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], "band", fs=SR, output="sos"), x)
RNG = np.random.default_rng(21)
def add(buf, x, t0, g=1.0):
    i0 = int(max(0, t0) * SR); L = min(len(x), len(buf) - i0)
    if L > 0: buf[i0:i0 + L] += x[:L] * g
def glass_knock(g=1.0):
    t = T(int(0.35 * SR)); s = bp(RNG.standard_normal(len(t)), 700, 3500) * np.exp(-t * 70) * 0.8
    for f, d in [(1650, 0.05), (2480, 0.035), (980, 0.07)]: s += np.sin(2 * np.pi * f * t) * np.exp(-t / d) * 0.35
    s += np.sin(2 * np.pi * (90 + 60 * np.exp(-t * 40)) * t) * np.exp(-t * 18) * 0.7; return s * g
def step(g=1.0):
    t = T(int(0.16 * SR)); return (bp(RNG.standard_normal(len(t)), 300, 2500) * np.exp(-t * 35) * 0.6 + np.sin(2 * np.pi * 95 * t) * np.exp(-t * 30) * 0.4) * g
def chime(g=1.0):
    t = T(int(0.9 * SR)); s = np.zeros_like(t)
    for f, st in [(1318.5, 0), (1975.5, 0.11)]: tt = np.clip(t - st, 0, None); s += np.sin(2 * np.pi * f * tt) * np.exp(-tt * 6) * (t >= st)
    return s * 0.4 * g
SFX = []
def sfx(f, t0, vol=0.4, dur=None, fade=0.0): SFX.append((f, round(max(0, t0), 3), vol, dur, fade))
SYN = []
def syn(fn, t0, g=1.0): SYN.append((fn, t0, g))
def plan_sfx():
    for k in (0.06, 0.5, 0.94): syn(lambda: glass_knock(1.0), k, 0.75)
    sfx("impact-bass-2", 0.06, 0.6); sfx("tinnitus", 0.1, 0.08, 1.4, 0.4); sfx("glitch", 1.45, 0.3); sfx("rewind", 1.35, 0.4, 0.75, 0.1); sfx("whoosh", 1.95, 0.35)
    sfx("carint", HOOKEND, 0.18, 6.0, 1.0)
    sfx("click", wt("l01", "Navi") - 0.02, 0.4); syn(lambda: chime(1.0), wt("l01", "Navi"), 0.35)
    sfx("notif", L0("l02") + 0.15, 0.45); sfx("click", wt("l03", "Nummer"), 0.3); sfx("notif", L0("l04"), 0.35); sfx("notif", L0("l05"), 0.4); sfx("impact-bass-1", L0("l05"), 0.25)
    sfx("whoosh2", L0("l07") - 0.08, 0.3)
    sfx("switch", wt("l09", "Laterne"), 0.5); sfx("hum", wt("l09", "Laterne"), 0.12, 3.0, 0.6); sfx("heartbeat", wt("l10", "etwas"), 0.35, 3.0, 0.5)
    sfx("creak", wt("l11", "Kopf"), 0.3); sfx("impact-bass-1", wt("l11", "Scheinwerfer"), 0.55); sfx("glitch", wt("l11", "Scheinwerfer"), 0.3)
    sfx("switch", wt("l12", "aus"), 0.45); sfx("subdrop", wt("l12", "aus") - 0.1, 0.35)
    sfx("vibrate", wt("l13", "piept"), 0.55); syn(lambda: chime(1.0), wt("l13", "piept"), 0.3)
    for lid in ("l14", "l16", "l19"): sfx("whoosh2", L0(lid) - 0.08, 0.3); sfx("impact-bass-1", L0(lid), 0.5)
    sfx("click", wt("l15", "Licht"), 0.5); syn(lambda: glass_knock(0.5), wt("l17", "klopft"), 0.4); sfx("clocktick", wt("l20", "Rückbank"), 0.25, 2.2, 0.4)
    sfx("static", L0("l21"), 0.2, 0.5, 0.15); sfx("impact-bass-1", L0("l21"), 0.4); sfx("powerdown", wt("l22", "aus") - 0.1, 0.5); sfx("cutpower", wt("l22", "aus"), 0.3)
    k = 0
    while L0("l23") + 0.1 + k * 0.42 < L1("l24") - 0.1: syn(lambda: step(1.0), L0("l23") + 0.1 + k * 0.42, 0.45 + 0.04 * k); k += 1
    sfx("heartslow", L1("l24") - 0.2, 0.4, 2.6, 0.3)
    for i, kk in enumerate(KN): syn(lambda: glass_knock(1.0), kk, 0.9); sfx("impact-bass-1", kk, 0.25 + 0.1 * i)
    sfx("impact-bass-2", L0("l26"), 0.55); sfx("tinnitus", L0("l26"), 0.1, 2.2, 0.6)
    sfx("vibrate", wt("l27", "piept"), 0.55); sfx("notif", wt("l28", "Nicht"), 0.35); sfx("notif", wt("l28", "Das"), 0.4)
    sfx("shutter", wt("l29", "Foto"), 0.6); sfx("impact-bass-1", wt("l29", "Foto"), 0.45); sfx("subdrop", wt("l31", "Rückbank") - 0.1, 0.45); sfx("ghost", wt("l31", "Rückbank") + 0.2, 0.25, 2.0, 0.6)
    sfx("whoosh-cinematic", L0("l34") - 0.3, 0.3, 2.0, 0.4); sfx("riserhit", ENDCARD - 1.25, 0.35, 1.6, 0.1)
    sfx("impact-bass-2", ENDCARD, 0.7); sfx("glitch", ENDCARD, 0.35); sfx("subdrop", ENDCARD - 0.15, 0.4)

def voice_eq():
    src = os.path.join(HERE, "assets", "audio", "voice.wav"); out = os.path.join(HERE, "assets", "audio", "voice_eq.wav")
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-loglevel", "error", "-i", src, "-af", "equalizer=f=150:t=q:w=1:g=1.5,equalizer=f=3200:t=q:w=1.2:g=2,aecho=0.8:0.4:35:0.08",
                    "-ar", "48000", out], check=True)
    v, vsr = sf.read(out, dtype="float32")
    if v.ndim > 1: v = v.mean(1)
    # the voice behind the window: muffled, a little hollow
    a, b = int((L0("l25") - 0.1) * vsr), int((L1("l25") + 0.15) * vsr); seg = v[a:b].astype(np.float64)
    seg = sosfilt(butter(2, [280, 2600], "band", fs=vsr, output="sos"), seg) * 1.6; v[a:b] = seg.astype(np.float32)
    # cold-open whisper: the same line, faster, through the glass, laid into the empty lead
    hook = os.path.join(HERE, "work", "hook_eq.wav")
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-loglevel", "error", "-ss", f"{HS0:.3f}", "-t", f"{HS1 - HS0:.3f}", "-i", src, "-af",
                    f"atempo={HOOK_TEMPO},asetrate=48000*0.94,aresample=48000,highpass=f=260,lowpass=f=2800,aecho=0.8:0.6:60|140:0.3|0.18,volume=1.6", "-ar", "48000", "-ac", "1", hook], check=True)
    h, _ = sf.read(hook, dtype="float32")
    if h.ndim > 1: h = h.mean(1)
    i0 = int(HOOK_AT * vsr); L = min(len(h), int((HOOKEND - 0.1 - HOOK_AT) * vsr)); hh = h[:L].copy(); fo = int(0.15 * vsr); hh[-fo:] *= np.linspace(1, 0, fo)
    assert np.max(np.abs(v[i0:i0 + L])) < 1e-3, "lead not empty"
    v[i0:i0 + L] += hh; pk = float(np.max(np.abs(v)))
    if pk > 0.98: v *= 0.98 / pk
    sf.write(out, v, vsr)
    return MB.load(out)

def mix_bed():
    voice = voice_eq()
    n = int((DUR + 0.5) * SR); t = T(n); music = np.zeros(n); fx = np.zeros(n, np.float32); sy = np.zeros(n)
    drone = (np.sin(2 * np.pi * 41.2 * t) + 0.7 * np.sin(2 * np.pi * 43.65 * t) + 0.35 * np.sin(2 * np.pi * 82.4 * t + np.sin(2 * np.pi * 0.11 * t))) * 0.07
    whine = (np.sin(2 * np.pi * 1180 * t) + np.sin(2 * np.pi * 1186 * t)) * 0.004 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.05 * t))
    air = lp(RNG.standard_normal(n), 400) * 0.04
    swell = 0.6 + 0.4 * np.clip((t - L0("l21")) / 20, 0, 1)
    music += (drone + air) * swell + whine
    # engine + road rumble inside the car until the motor dies
    eoff = wt("l22", "aus"); eng_env = np.clip((t - HOOKEND) / 0.6, 0, 1) * np.clip((eoff + 0.6 - t) / 0.9, 0, 1)
    eng = (np.sin(2 * np.pi * 34 * t) * 0.5 + np.sin(2 * np.pi * 68 * t) * 0.25 + np.sin(2 * np.pi * 102 * t) * 0.1) * (1 + 0.1 * np.sin(2 * np.pi * 3.1 * t)) + lp(RNG.standard_normal(n), 220) * 0.6
    music += eng * eng_env * 0.06
    cut = np.ones(n); a0, a1 = int((L1("l24") + 0.15) * SR), int((L0("l25") - 0.05) * SR); cut[a0:a1] = 0.18; cut[int((ENDCARD - 0.08) * SR):int(ENDCARD * SR)] = 0.1
    music *= lp(cut, 8)
    ir_t = T(int(2.0 * SR)); ir = RNG.standard_normal(len(ir_t)) * np.exp(-ir_t / 0.5); ir = lp(ir, 3500); ir /= np.sqrt(np.sum(ir ** 2))
    music = music * 0.85 + fftconvolve(music, ir)[:n] * 0.2
    cache = {}
    for f, st, vol, dur, fade in SFX:
        if f not in cache: cache[f] = MB.load(os.path.join(HERE, "assets", "sfx", f + ".mp3"))
        MB.place(fx, cache[f], st, vol, dur, fade)
    for fn, t0, g in SYN: add(sy, fn(), t0, g)
    act = MB.voice_activity(voice, n, release=0.9)
    bed = MB.duck(music.astype(np.float32), act, 0.45) + 0.9 * MB.duck((fx + sy).astype(np.float32), act, 0.35)
    bed = MB.protect_dialogue(bed, voice, gap_db=11.0)
    peak = float(np.max(np.abs(bed))) or 1
    if peak > 0.95: bed *= 0.95 / peak
    sf.write(os.path.join(HERE, "assets", "audio", "bed.wav"), np.stack([bed, bed], 1), SR)
    ondisk, _ = sf.read(os.path.join(HERE, "assets", "audio", "bed.wav"), dtype="float32")
    print("  speech gap (bed.wav vs voice):", MB.speech_gap_report(voice, ondisk.mean(1)))

def world_file():
    js = "\n".join(open(os.path.join(HERE, p)).read() for p in ("work/_prims.js", "work/_scenes.js", "work/_render.js"))
    D = dict(SCENES=SCENES, CAPG=CAPG, CLOCK=CLOCK, RULES=RULES, KLOPFS=KLOPFS, LABELS=LABELS, SHAKES=SHAKES, FLASHES=FLASHES, GLITCH=GLITCH)
    consts = "".join(f"const {k} = {json.dumps(v, ensure_ascii=False)};\n" for k, v in D.items())
    consts += f"const NOCAP = {NOCAP};\nconst HOOKEND = {HOOKEND};\nconst ENDCARD = {ENDCARD};\nconst CAPY = 1215;\nconst DUR = {DUR};\nconst COVER = {'true' if COVER else 'false'};\nconst COVER_T = {COVER_T};\n"
    return f"""<template>
  <style>
  @font-face{{font-family:"JetBrains Mono";font-weight:700;src:url("assets/fonts/JetBrainsMono-Bold.ttf") format("truetype")}}
  #root{{position:absolute;inset:0;overflow:hidden;background:#0A0A0D}}
  #w-canvas{{position:absolute;left:0;top:0;width:1080px;height:1920px}}
  .fp{{position:absolute;left:0;top:0;opacity:0;font-size:20px}}
  </style>
  <div id="root" data-composition-id="world" data-width="1080" data-height="1920">
    <canvas id="w-canvas" width="1080" height="1920"></canvas>
    <div class="fp" style="font-family:Montserrat;font-weight:900">ÄÖÜß KLOPF</div><div class="fp" style="font-family:Montserrat;font-weight:600">Nachricht</div><div class="fp" style="font-family:Montserrat;font-weight:800">Ich</div>
    <div class="fp" style="font-family:Montserrat;font-weight:500">jetzt</div><div class="fp" style="font-family:Montserrat;font-weight:700">2:07</div><div class="fp" style="font-family:Oswald;font-weight:700">REGEL KLOPF</div><div class="fp" style="font-family:'JetBrains Mono';font-weight:700">02:07</div>
  </div>
  <script>
{consts}
{js}
  </script>
</template>
"""

def index_file():
    return f"""<!doctype html>
<html lang="de">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <title>Folge 21 – Um 2:07 schreibt dir dein Navi</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #0A0A0D; }}
      #root {{ position: relative; width: 1080px; height: 1920px; overflow: hidden; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{F(DUR)}" data-width="1080" data-height="1920">
      <div id="world" data-composition-id="world" data-composition-src="compositions/world.html" data-start="0" data-duration="{F(DUR)}" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920" style="z-index:1"></div>
      <audio id="a-voice" class="clip" src="assets/audio/voice_eq.wav" data-start="0" data-duration="{F(DUR)}" data-track-index="3" data-volume="1"></audio>
      <audio id="a-bed" class="clip" src="assets/audio/bed.wav" data-start="0" data-duration="{F(DUR)}" data-track-index="4" data-volume="1"></audio>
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
    missing = sorted({f for f, *_ in SFX if f not in have})
    if missing: raise SystemExit(f"missing sfx: {missing}")
    if "--no-audio" not in sys.argv and not COVER: mix_bed()
    os.makedirs(os.path.join(HERE, "compositions"), exist_ok=True)
    open(os.path.join(HERE, "compositions", "world.html"), "w").write(world_file())
    open(os.path.join(HERE, "index.html"), "w").write(index_file())
    print("built", DUR, "s,", len(SCENES), "scenes,", len(CAPG), "caption groups,", len(SFX), "sfx")
