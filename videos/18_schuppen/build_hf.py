"""Folge 18 – Why do you get dandruff? (English, ElevenLabs "Brian", warm macro-illustration explainer after the user's reference)
HyperFrames builder: canvas world (2D macro scenes + low-poly character scenes, karaoke captions) + ducked audio bed.
Run with the uv venv:  /home/user/venvs/cb/bin/python build_hf.py [--no-audio] [--cover]
"""
import json, os, sys, subprocess
import numpy as np
import soundfile as sf
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "pipeline"))
import mixbed as MB  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
TL = json.load(open(os.path.join(HERE, "assets", "audio", "timeline.json")))
SCRIPT = {l["id"]: l for l in json.load(open(os.path.join(HERE, "script.json")))["lines"]}
WORDS = TL["words"]
# the voice was recorded as continuous paragraphs (script_p.json); map every word back to its sentence id of script.json
PARAS = json.load(open(os.path.join(HERE, "script_p.json")))["lines"]
LINES = {}
for _p in PARAS:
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
DUR = round(L1("l20") + 1.0, 2)

SC = []
def scene(s, id, **kw): SC.append(dict(s=round(s, 3), id=id, **kw))
scene(0.0, "hook")
scene(L0("l02") - 0.05, "compare")
scene(L0("l03") - 0.05, "scalp", mag=wt("l04", "living") - 0.1, mult=wt("l04", "now"))
scene(L0("l05") - 0.05, "cross", v="intro", ev=dict(skin=wt("l06", "skin"), hair=wt("l06", "hair"), oil=wt("l06", "oil"), yeast=wt("l07", "yeast"), mal=wt("l07", "Malassezia"),
      every=wt("l08", "everyone"), eats=wt("l08", "eats"), acid=wt("l09", "acid")))
scene(L0("l10") - 0.05, "cross", v="red", ev=dict(irr=wt("l10", "irritates"), twice=wt("l11", "twice")), cut=True)
scene(L0("l12") - 0.05, "cross", v="peel", ev=dict(clump=wt("l12", "clump")), cut=True)
scene(wt("l12", "big") - 0.05, "flake")
scene(L0("l13") - 0.08, "bath", cam=[[2.3, 1.85, 3.9], [0, 1.2, -0.6], [1.9, 1.8, 3.3]], fov=50)
scene(L0("l14") - 0.05, "cross", v="feed")
scene(wt("l14", "Skip") - 0.05, "table", days=wt("l14", "Skip"), table=wt("l14", "set") - 0.05)
scene(L0("l15") - 0.05, "winter")
scene(L0("l16") - 0.05, "shampoo", t0=L0("l16"))
scene(L0("l17") - 0.05, "timer")
scene(L0("l18") - 0.05, "flake", tag=["SKIN THAT LEFT", "too early", wt("l18", "They") - L0("l18")])
scene(L0("l19") - 0.08, "bed", cam=[[2.3, 1.75, 2.5], [-0.4, 0.95, -1.4], [1.9, 1.65, 2.0]], fov=52)
scene(L0("l20") - 0.05, "phone")
SCENES = SC
for s, n in zip(SC, SC[1:] + [dict(s=DUR)]): s["e"] = n["s"]

KEYW = {}
for lid, sl in SCRIPT.items():
    for k in sl.get("keys", []): KEYW.setdefault(lid, set()).add(k.lower())
def caption_groups():
    groups, cur = [], []
    for w in WORDS:
        if cur and (len(cur) >= 3 or cur[-1]["line"] != w["line"] or cur[-1]["w"][-1] in ".?!,"
                    or sum(len(x["w"]) + 1 for x in cur) + len(w["w"]) > 19 or w["t0"] - cur[-1]["t1"] > 0.25):
            groups.append(cur); cur = []
        cur.append(w)
    if cur: groups.append(cur)
    out = []
    for i, g in enumerate(groups):
        t0 = max(0.05, g[0]["t0"] - 0.05); nxt = groups[i + 1][0]["t0"] - 0.05 if i + 1 < len(groups) else g[-1]["t1"] + 0.6
        out.append(dict(t0=round(t0, 3), t1=round(min(nxt, g[-1]["t1"] + 0.5, DUR - 0.05), 3),
                        w=[dict(w=x["w"], t0=round(x["t0"], 3), t1=round(x["t1"], 3), key=x["src"].lower() in KEYW.get(x["line"], set())) for x in g]))
    return out
CAPG = caption_groups()
KEYS = sorted(w["t0"] for g in CAPG for w in g["w"] if w["key"])
FLASHES = [[1.18, 0.35]]

SFX = []
def sfx(f, t0, vol=0.4, dur=None, fade=0.0): SFX.append((f, round(max(0, t0), 3), vol, dur, fade))
def plan_sfx():
    sfx("wind", 0.0, 0.25, 1.4, 0.4); sfx("sparkle", 0.1, 0.25); sfx("whoosh-cinematic", 0.95, 0.45); sfx("impact-bass-1", 1.18, 0.5)
    sfx("whoosh", 2.8, 0.25); sfx("slime", 3.0, 0.2, 0.6, 0.1)
    for k in range(6): sfx("pop", 3.95 + k * 0.1, 0.2)
    sfx("whoosh2", L0("l02") - 0.1, 0.25); sfx("stamp", L0("l02") + 1.5, 0.35); sfx("ding1", wt("l02", "exactly"), 0.25)
    sfx("whoosh3", L0("l03") - 0.1, 0.25); sfx("riser", L0("l03") + 0.2, 0.18, 1.4, 0.2); sfx("squish", wt("l04", "living") - 0.05, 0.4); sfx("slime", wt("l04", "now"), 0.3); sfx("impact-bass-2", wt("l04", "now"), 0.3)
    sfx("whoosh", L0("l05") - 0.1, 0.25)
    for n in ("skin", "hair", "oil"): sfx("click", wt("l06", n), 0.3)
    sfx("squish", wt("l07", "yeast"), 0.3); sfx("ding2", wt("l07", "Malassezia"), 0.3); sfx("slime", wt("l08", "eats"), 0.25, 1.2, 0.3); sfx("tick", wt("l08", "all"), 0.2)
    sfx("chime", wt("l09", "acid"), 0.25); sfx("impact-bass-1", wt("l10", "irritates"), 0.35); sfx("riser", wt("l11", "panics") - 0.2, 0.25, 1.2, 0.1); sfx("clockfast", wt("l11", "twice"), 0.25, 1.4, 0.3)
    sfx("whoosh2", L0("l12") - 0.1, 0.25); sfx("pop", wt("l12", "clump"), 0.3); sfx("whoosh3", wt("l12", "big") - 0.1, 0.3); sfx("sparkle", wt("l12", "see"), 0.3)
    sfx("whoosh", L0("l13") - 0.15, 0.25); sfx("slime", L0("l13") + 0.2, 0.15, 1.2, 0.2)
    sfx("whoosh2", L0("l14") - 0.1, 0.2); sfx("click", wt("l14", "Skip"), 0.3); sfx("click", wt("l14", "Skip") + 0.4, 0.25); sfx("click", wt("l14", "Skip") + 0.8, 0.25); sfx("ding1", wt("l14", "table"), 0.35)
    sfx("wind", L0("l15") - 0.05, 0.25, 1.0, 0.3); sfx("notif", wt("l15", "stress"), 0.3); sfx("notif", wt("l15", "stress") + 0.25, 0.25)
    sfx("splash", L0("l16") + 0.1, 0.25)
    for k in range(7): sfx("pop", L0("l16") + 1.65 + k * 0.2, 0.28)
    sfx("tick", L0("l17") + 0.3, 0.3); sfx("clockfast", L0("l17") + 0.3, 0.25, 1.6, 0.2); sfx("ding2", L0("l17") + 1.95, 0.3)
    sfx("whoosh3", L0("l18") - 0.1, 0.25); sfx("sparkle", L0("l18") + 1.0, 0.25)
    sfx("whoosh", L0("l19") - 0.15, 0.25); sfx("tap", wt("l19", "Send"), 0.3)
    sfx("whoosh2", L0("l20") - 0.1, 0.25); sfx("tap", L0("l20") + 1.2, 0.4); sfx("pop", L0("l20") + 1.45, 0.35)

SR = MB.SR
def mix_bed():
    voice = MB.load(os.path.join(HERE, "assets", "audio", "voice.wav"))
    n = int((DUR + 0.5) * SR); music = np.zeros(n, np.float32); fx = np.zeros(n, np.float32)
    mus = MB.load(os.path.join(HERE, "assets", "audio", "music_light.mp3"))
    while len(mus) < n: mus = np.concatenate([mus, mus])
    env = np.ones(n, np.float32); fi, fo = int(0.3 * SR), int(0.8 * SR); env[:fi] = np.linspace(0, 1, fi); env[-fo:] = np.linspace(1, 0, fo)
    music[:] = 0.3 * mus[:n] * env
    cache = {}
    for f, st, vol, dur, fade in SFX:
        if f not in cache: cache[f] = MB.load(os.path.join(HERE, "assets", "sfx", f + ".mp3"))
        MB.place(fx, cache[f], st, vol, dur, fade)
    act = MB.voice_activity(voice, n, release=0.9)
    bed = MB.duck(music, act, 0.55) + 0.85 * MB.duck(fx, act, 0.35)
    bed = MB.protect_dialogue(bed, voice, gap_db=12.0)
    peak = float(np.max(np.abs(bed))) or 1
    if peak > 0.95: bed *= 0.95 / peak
    sf.write(os.path.join(HERE, "assets", "audio", "bed.wav"), np.stack([bed, bed], 1), SR)
    ondisk, _ = sf.read(os.path.join(HERE, "assets", "audio", "bed.wav"), dtype="float32")
    print("  speech gap (bed.wav vs voice):", MB.speech_gap_report(voice, ondisk.mean(1)))
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-loglevel", "error", "-i", os.path.join(HERE, "assets", "audio", "voice.wav"), "-af",
                    "equalizer=f=3000:t=q:w=1.2:g=2.5,equalizer=f=180:t=q:w=1:g=-1.5", os.path.join(HERE, "assets", "audio", "voice_eq.wav")], check=True)

def world_file():
    js = "\n".join(open(os.path.join(HERE, p)).read() for p in ("work/_prims.js", "work/_engine.js", "work/_people.js", "work/_scenes.js", "work/_chars.js", "work/_render.js"))
    consts = (f"const SCENES = {json.dumps(SCENES)};\nconst CAPG = {json.dumps(CAPG, ensure_ascii=False)};\nconst KEYS = {json.dumps(KEYS)};\nconst FLASHES = {json.dumps(FLASHES)};\n"
              f"const DUR = {DUR};\nconst COVER = {'true' if COVER else 'false'};\n")
    return f"""<template>
  <style>
  #root{{position:absolute;inset:0;overflow:hidden;background:#15100C}}
  #w-canvas{{position:absolute;left:0;top:0;width:1080px;height:1920px}}
  .fp{{position:absolute;left:0;top:0;opacity:0;font-size:20px;font-family:Inter}}
  </style>
  <div id="root" data-composition-id="world" data-width="1080" data-height="1920">
    <canvas id="w-canvas" width="1080" height="1920"></canvas>
    <div class="fp" style="font-weight:500">Why do</div><div class="fp" style="font-weight:600">flakes</div><div class="fp" style="font-weight:700">DANDRUFF</div><div class="fp" style="font-weight:800">5:00</div>
  </div>
  <script>
{consts}
{js}
  </script>
</template>
"""

def index_file():
    return f"""<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <title>Folge 18 – Why do you get dandruff?</title>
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
