"""Folge 19 – Um 3:12 klingelt dein Nachbar (German creepy second-person story after the user's reference "Dein Busfahrer ignoriert deine Haltestelle")
HyperFrames builder: canvas world (dark flat-vector scenes, karaoke captions, red badges) + creepy voice + drone/SFX bed.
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
for _p in PARAS:   # voice recorded as continuous paragraphs; map words back to sentence ids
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
DUR = round(L1("l26") + 3.2, 2)
OFF = 1.8   # cold open: flash-forward to the jumpscare ("Wem schreibst du da?"), then VHS-rewind to 03:12
_hi = next(i for i, w in enumerate(WORDS) if w["src"] == "Wem" and WORDS[i + 1]["src"].startswith("schreibst"))
HOOKW = WORDS[_hi:_hi + 4]; HS0 = HOOKW[0]["t0"] - 0.045; HS1 = HOOKW[-1]["t1"] + 0.2; HOOK_AT = 0.15; RW = 1.12
def hk(x): return round(HOOK_AT + x - HS0, 3)

SC = []
def scene(s, id, **kw): SC.append(dict(s=round(s, 3), id=id, **kw))
scene(0.0, "cold")
scene(OFF, "clock")
scene(L0("l01") - 0.05, "peep")
scene(L0("l03") - 0.05, "papers")
scene(L0("l05") - 0.05, "peep", zoom=0.62, feet=True)
scene(L0("l06") - 0.05, "you", breath=True)
scene(L0("l07") - 0.05, "door", knocks=[wt("l07", "klopft") + 0.05])
scene(L0("l08") - 0.05, "switch")
scene(L0("l09") - 0.05, "peep", fog=L0("l09") + 0.2)
scene(L0("l10") - 0.05, "app", n=1, follow=L0("l11"))
scene(L0("l12") - 0.05, "chat", vib=L0("l12") + 0.1, typing=[L0("l12") + 0.4, L0("l13")], min=3,
      msgs=[[L0("l13"), "Mach nicht auf."], [L0("l14"), "Ich bin seit Montag auf Mallorca."], [L0("l15"), "Wer klingelt da bei dir?", True]])
scene(L0("l16") - 0.05, "peep", tags=[wt("l16", "Brille"), wt("l16", "Bademantel")])
scene(L0("l17") - 0.05, "scare", scare=L0("l17"))
scene(L0("l19") - 0.05, "chat", vib=L0("l19"), min=5, msgs=[[wt("l19", "Ich"), "Ich sehe deine Tür auf meiner Kamera."], [wt("l19", "Kamera") + 0.2, "img"], [wt("l19", "niemand"), "Da steht niemand.", True]])
scene(L0("l20") - 0.05, "door", knocks=[wt("l20", "klopft")])
scene(L0("l21") - 0.05, "peep", zoom=0.95, look=[0, -0.3])
scene(L0("l22") - 0.05, "door", hands=L0("l22") + 0.3)
scene(wt("l22", "Trotzdem") - 0.05, "chat", vib=wt("l22", "vibriert"), min=6, msgs=[[wt("l23", "Geh"), "Geh weg von der Tür. Jetzt.", True]])
scene(L0("l24") - 0.05, "door", lock=wt("l24", "klickt"), noFeet=True)
scene(L0("l25") - 0.05, "app", n=2, alert=wt("l25", "zwei"))
scene(wt("l25", "zwei") + 0.9, "you", phone=True, behind=wt("l25", "zwei") + 1.1)
scene(L0("l26") - 0.05, "split")
scene(wt("l26", "Wem") - 0.05, "poll")
SCENES = SC

KEYW = {}
for lid, sl in SCRIPT.items():
    for k in sl.get("keys", []): KEYW.setdefault(lid, set()).add(k.lower())
def caption_groups():
    groups, cur = [], []
    for w in WORDS:
        if cur and (len(cur) >= 3 or cur[-1]["line"] != w["line"] or cur[-1]["w"][-1] in ".?!:,"
                    or sum(len(x["w"]) + 1 for x in cur) + len(w["w"]) > 18 or w["t0"] - cur[-1]["t1"] > 0.25):
            groups.append(cur); cur = []
        cur.append(w)
    if cur: groups.append(cur)
    out = []
    for i, g in enumerate(groups):
        t0 = max(0.05, g[0]["t0"] - 0.04); nxt = groups[i + 1][0]["t0"] - 0.04 if i + 1 < len(groups) else g[-1]["t1"] + 0.6
        out.append(dict(t0=round(t0, 3), t1=round(min(nxt, g[-1]["t1"] + 0.45, DUR - 0.05), 3),
                        w=[dict(w=x["w"], t0=round(x["t0"], 3), t1=round(x["t1"], 3), key=x["src"].lower() in KEYW.get(x["line"], set())) for x in g]))
    return out
CAPG = [dict(t0=HOOK_AT - 0.03, t1=1.3, w=[dict(w=x["w"], t0=hk(x["t0"]), t1=hk(x["t1"]), key=x["src"].lower().startswith("schreibst")) for x in HOOKW])] + caption_groups()
RED = "#D7263D"
BADGES = [[0.04, RW - 0.02, "WER IST DAS?", RED], [OFF + 0.1, L0("l01") - 0.1, "ES KLINGELT UM 3:12", RED], [L0("l05"), L0("l06") - 0.1, "BARFUSS. IM BADEMANTEL.", "#3A4A7A"],
          [L0("l14"), L0("l16") - 0.1, "ER IST AUF MALLORCA", RED], [wt("l19", "niemand"), L0("l20") - 0.05, "VOR DER TÜR: NIEMAND", RED],
          [wt("l24", "klickt"), L0("l25") - 0.05, "VON SELBST", RED], [wt("l25", "zwei"), L0("l26") - 0.1, "PERSONEN: 2", RED]]
SHAKES = [[0.0, 0.5, 26], [hk(HOOKW[3]["t0"]), 0.3, 10], [RW, 0.6, 6], [wt("l07", "klopft") + 0.05, 0.25, 8], [wt("l07", "klopft") + 0.37, 0.25, 8], [wt("l07", "klopft") + 0.69, 0.25, 8], [L0("l17"), 0.5, 22],
          [wt("l20", "klopft"), 0.3, 12], [wt("l20", "klopft") + 0.32, 0.3, 12], [wt("l20", "klopft") + 0.64, 0.3, 12], [wt("l24", "klickt"), 0.35, 14], [wt("l25", "zwei"), 0.5, 18]]
FLASHES = [[0.0, 0.6, "rgba(255,255,255,A)"], [hk(HOOKW[3]["t0"]), 0.3, "rgba(255,30,40,A)"], [L0("l17"), 0.5, "rgba(255,255,255,A)"], [wt("l24", "klickt"), 0.35, "rgba(255,30,40,A)"], [wt("l25", "zwei"), 0.45, "rgba(255,30,40,A)"]]

# ---------------------------------------------------------------- audio
SR = MB.SR
def T(n): return np.arange(n) / SR
def lp(x, fc, o=2): return sosfilt(butter(o, fc, "low", fs=SR, output="sos"), x)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], "band", fs=SR, output="sos"), x)
RNG = np.random.default_rng(19)
def bell(f0, dur=3.0, amp=1.0):
    t = T(int(dur * SR)); s = np.zeros_like(t)
    for r, a, d in [(1, 1, 1.4), (2.01, 0.5, 0.8), (3.03, 0.25, 0.5), (4.2, 0.15, 0.3)]: s += a * np.exp(-t / d) * np.sin(2 * np.pi * f0 * r * t)
    return s * np.minimum(1, t / 0.004) * amp
def doorbell():
    return np.concatenate([bell(659.3, 0.55, 0.9)[:int(0.5 * SR)], bell(523.3, 2.2, 0.9)])
def breath(dur=1.2):
    t = T(int(dur * SR)); env = np.sin(np.pi * t / dur) ** 2; return bp(RNG.standard_normal(len(t)), 400, 2500) * env * 0.5
SFX = []
def sfx(f, t0, vol=0.4, dur=None, fade=0.0): SFX.append((f, round(max(0, t0), 3), vol, dur, fade))
def plan_sfx():
    # cold open: hard stinger on frame 0, heartbeat under the whisper, tape rewind back to 03:12
    sfx("impact-bass-2", 0.0, 0.75); sfx("glitch", 0.0, 0.35); sfx("static", 0.0, 0.3, 0.45, 0.15); sfx("whoosh", 0.0, 0.2)
    sfx("heartbeat", 0.3, 0.45, 0.9, 0.3); sfx("impact-bass-1", hk(HOOKW[3]["t0"]), 0.3)
    sfx("rewind", RW - 0.04, 0.55, OFF - RW + 0.12, 0.08); sfx("static", OFF - 0.3, 0.35, 0.35, 0.05); sfx("glitch", OFF, 0.3)
    sfx("heartslow", OFF, 0.35, 3.5, 0.5)
    for k in (wt("l07", "klopft") + 0.05, wt("l20", "klopft")):
        for j in range(3): sfx("knock", k + j * 0.32, 0.55, 0.5, 0.05)
    sfx("whoosh", L0("l01") - 0.1, 0.2); sfx("creak", L0("l03") + 0.3, 0.2); sfx("whoosh2", L0("l05") - 0.1, 0.2); sfx("sniff", L0("l06") + 0.1, 0.18)
    sfx("switch", L0("l08") + 1.1, 0.25); sfx("riserhit", L0("l09") - 0.3, 0.15, 1.6, 0.3)
    sfx("click", L0("l10") + 0.2, 0.3); sfx("click", L0("l11") + 0.1, 0.3)
    sfx("vibrate", L0("l12") + 0.1, 0.55); sfx("notif", L0("l13"), 0.35); sfx("notif", L0("l14"), 0.35); sfx("notif", L0("l15"), 0.35); sfx("impact-bass-1", L0("l15"), 0.3)
    sfx("heartbeat", L0("l16"), 0.4, 3.0, 0.4); sfx("subdrop", L0("l17") - 0.1, 0.4); sfx("impact-bass-2", L0("l17"), 0.65); sfx("glitch", L0("l17"), 0.3); sfx("static", L0("l17"), 0.2, 0.5, 0.1)
    sfx("vibrate", L0("l19"), 0.5); sfx("notif", wt("l19", "Ich"), 0.3); sfx("notif", wt("l19", "Kamera") + 0.2, 0.3); sfx("notif", wt("l19", "niemand"), 0.35); sfx("impact-bass-1", wt("l19", "niemand"), 0.4)
    sfx("heartbeat", L0("l21"), 0.45, 4.0, 0.4); sfx("whoosh2", L0("l22") - 0.1, 0.2); sfx("vibrate", wt("l22", "vibriert"), 0.55); sfx("notif", wt("l23", "Geh"), 0.35)
    sfx("switch", wt("l24", "klickt"), 0.6); sfx("click", wt("l24", "klickt") + 0.05, 0.5); sfx("impact-bass-2", wt("l24", "klickt"), 0.5); sfx("door", wt("l24", "selbst"), 0.3, 1.4, 0.3)
    sfx("subdrop", wt("l25", "zwei") - 0.1, 0.5); sfx("impact-bass-1", wt("l25", "zwei"), 0.6); sfx("tinnitus", wt("l25", "zwei"), 0.12, 2.5, 0.8); sfx("ghost", wt("l25", "zwei") + 1.0, 0.3, 2.0, 0.5)
    sfx("whoosh-cinematic", L0("l26") - 0.15, 0.3); sfx("riserhit", wt("l26", "Wem") - 1.2, 0.3, 1.6, 0.1)

def creepy_voice():
    src = os.path.join(HERE, "assets", "audio", "voice.wav"); out = os.path.join(HERE, "assets", "audio", "voice_eq.wav")
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-loglevel", "error", "-i", src, "-af",
                    "asetrate=48000*0.955,aresample=48000,atempo=1.0471,equalizer=f=160:t=q:w=1:g=2.5,equalizer=f=3200:t=q:w=1.2:g=1.5,"
                    "aecho=0.8:0.55:45|95:0.16|0.09,volume=1.0", "-ar", "48000", out], check=True)
    # cold-open whisper: the jumpscare line, deeper and with a long echo, laid into the empty lead of the voice track
    hook = os.path.join(HERE, "work", "hook_eq.wav")
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-loglevel", "error", "-ss", f"{HS0:.3f}", "-t", f"{HS1 - HS0:.3f}", "-i", src, "-af",
                    "afade=t=in:d=0.01,afade=t=out:st=%.3f:d=0.06,apad=pad_dur=1.2,asetrate=48000*0.86,aresample=48000,atempo=1.16279,"
                    "equalizer=f=130:t=q:w=1:g=4,equalizer=f=3000:t=q:w=1:g=2,aecho=0.8:0.6:70|150|290:0.4|0.28|0.16,volume=1.0" % (HS1 - HS0 - 0.06),
                    "-ar", "48000", "-ac", "1", hook], check=True)
    v, vsr = sf.read(out, dtype="float32"); h, _ = sf.read(hook, dtype="float32")
    if v.ndim > 1: v = v.mean(1)
    if h.ndim > 1: h = h.mean(1)
    i0 = int(HOOK_AT * vsr); L = min(len(h), int((RW + 0.25 - HOOK_AT) * vsr)); hh = h[:L].copy(); fo = int(0.25 * vsr); hh[-fo:] *= np.linspace(1, 0, fo)
    assert np.max(np.abs(v[i0:i0 + L])) < 1e-3, "lead not empty"
    v[i0:i0 + L] += hh; pk = float(np.max(np.abs(v)))
    if pk > 0.98: v *= 0.98 / pk
    sf.write(out, v, vsr)
    return MB.load(out)

def mix_bed():
    voice = creepy_voice()
    n = int((DUR + 0.5) * SR); t = T(n); music = np.zeros(n); fx = np.zeros(n, np.float32)
    # dark drone: low beating fifth-less cluster + thin high whine (like the reference) + breathing wind
    drone = (np.sin(2 * np.pi * 55 * t) + 0.8 * np.sin(2 * np.pi * 58.27 * t) + 0.4 * np.sin(2 * np.pi * 110 * t + np.sin(2 * np.pi * 0.1 * t))) * 0.06
    whine = (np.sin(2 * np.pi * 698 * t) + np.sin(2 * np.pi * 702.5 * t)) * 0.008 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.07 * t))
    wind = lp(RNG.standard_normal(n), 500) * 0.05 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.13 * t))
    swell = np.clip((t - L0("l12")) / 30, 0, 1) * 0.5 + 0.5
    music += (drone + wind) * swell + whine
    mel = [76, 72, 69, 71, 72, 69, 68, 69]   # slow, detuned music box (A minor)
    for k, m in enumerate(mel):
        for start in (OFF + 0.9, L0("l26")):
            tt = start + k * 0.62
            if tt < DUR - 0.5:
                b = bell(440 * 2 ** ((m - 69) / 12) * (1 + 0.004 * math.sin(k)), 2.5, 0.12); i0 = int(tt * SR); L = min(len(b), n - i0); music[i0:i0 + L] += b[:L]
    db = doorbell(); i0 = int((OFF + 0.12) * SR); music[i0:i0 + len(db)] += db * 0.55; i1 = int((OFF + 1.25) * SR); music[i1:i1 + len(db)] += db * 0.5
    br = breath(1.3); i2 = int(L0("l09") * SR); music[i2:i2 + len(br)] += br * 0.6
    cut = np.ones(n); cut[int((RW + 0.05) * SR):int(OFF * SR)] = 0.2   # bed drops away under the rewind
    a0, a1 = int((wt("l25", "zwei") - 0.05) * SR), int((wt("l25", "zwei") + 1.6) * SR); cut[a0:a1] = 0.25
    music *= cut
    ir_t = T(int(2.2 * SR)); ir = RNG.standard_normal(len(ir_t)) * np.exp(-ir_t / 0.6); ir = lp(ir, 4000); ir /= np.sqrt(np.sum(ir ** 2))
    music = music * 0.8 + fftconvolve(music, ir)[:n] * 0.25
    cache = {}
    for f, st, vol, dur, fade in SFX:
        if f not in cache: cache[f] = MB.load(os.path.join(HERE, "assets", "sfx", f + ".mp3"))
        MB.place(fx, cache[f], st, vol, dur, fade)
    act = MB.voice_activity(voice, n, release=0.9)
    bed = MB.duck(music.astype(np.float32), act, 0.45) + 0.9 * MB.duck(fx, act, 0.3)
    bed = MB.protect_dialogue(bed, voice, gap_db=11.0)
    peak = float(np.max(np.abs(bed))) or 1
    if peak > 0.95: bed *= 0.95 / peak
    sf.write(os.path.join(HERE, "assets", "audio", "bed.wav"), np.stack([bed, bed], 1), SR)
    ondisk, _ = sf.read(os.path.join(HERE, "assets", "audio", "bed.wav"), dtype="float32")
    print("  speech gap (bed.wav vs voice):", MB.speech_gap_report(voice, ondisk.mean(1)))

def world_file():
    js = "\n".join(open(os.path.join(HERE, p)).read() for p in ("work/_prims.js", "work/_scenes.js", "work/_render.js"))
    consts = (f"const SCENES = {json.dumps(SCENES)};\nconst CAPG = {json.dumps(CAPG, ensure_ascii=False)};\nconst BADGES = {json.dumps(BADGES, ensure_ascii=False)};\n"
              f"const NOCAP = {L0('l26') - 0.05};\nconst VHS = {json.dumps([RW, OFF, round(OFF + 0.3, 3)])};\nconst SHAKES = {json.dumps(SHAKES)};\nconst FLASHES = {json.dumps(FLASHES)};\nconst DUR = {DUR};\nconst COVER = {'true' if COVER else 'false'};\n")
    return f"""<template>
  <style>
  #root{{position:absolute;inset:0;overflow:hidden;background:#06070C}}
  #w-canvas{{position:absolute;left:0;top:0;width:1080px;height:1920px}}
  .fp{{position:absolute;left:0;top:0;opacity:0;font-size:20px;font-family:Montserrat}}
  </style>
  <div id="root" data-composition-id="world" data-width="1080" data-height="1920">
    <canvas id="w-canvas" width="1080" height="1920"></canvas>
    <div class="fp" style="font-weight:900">ÄÖÜß KLOPF</div><div class="fp" style="font-weight:800">Folgen</div><div class="fp" style="font-weight:700">PERSONEN</div><div class="fp" style="font-weight:600">Mallorca</div>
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
    <title>Folge 19 – Um 3:12 klingelt dein Nachbar</title>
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
