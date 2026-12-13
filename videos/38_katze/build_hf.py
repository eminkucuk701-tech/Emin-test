"""Folge 38 – "Was, wenn deine Katze dich um 3 Uhr weckt?" Same first-person low-poly format as Folge 34–37 (the user's MASTER PROMPT: strict POV with your hands,
small serif sentence with one red word, HERZFREQUENZ block at the left, DRAMATISIERUNG end card, loop to frame 0) – this time with a narrator (ElevenLabs Chris, eleven_v3),
because the user asked for a fitting voice that reads the text. Topic from the market analysis of 13.12.2026: animated AI stories with a cute recurring animal (an orange cat)
are the most viewed AI niche of 2026. Story: Mio wakes you at 3 a.m., smoke under the door, the smoke alarm has no battery, the door is hot, you seal the gap, Mio hides under
the bed, you shout from the window, the fire brigade's ladder. Facts and sources: POST.md.
Run:  PYTHONPATH=../../pipeline /home/user/venvs/cb/bin/python build_hf.py [--no-audio] [--cover]
"""
import json, os, subprocess, sys
import numpy as np
import soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, "..", "portfolio", "common"))
import spotlib as SL  # noqa: E402
MB = SL.MB; SR = SL.SR

# ---------------------------------------------------------------- voice timeline: paragraphs -> sentence ids (one sentence = one scene)
TL = json.load(open(os.path.join(HERE, "assets", "audio", "timeline.json")))
SCRIPT = {l["id"]: l for l in json.load(open(os.path.join(HERE, "script.json")))["lines"]}
WORDS = TL["words"]; LINES = {}
for _p in json.load(open(os.path.join(HERE, "script_p.json")))["lines"]:
    _pw = [w for w in WORDS if w["line"] == _p["id"]]; _i = 0
    for _lid in _p["members"]:
        _n = len(SCRIPT[_lid]["text"].split()); _c = _pw[_i:_i + _n]; _i += _n
        for w in _c: w["line"] = _lid
        LINES[_lid] = (_c[0]["t0"], _c[-1]["t1"])
    assert _i == len(_pw), _p["id"]
def wt(lid, sub, nth=0):
    h = [w for w in WORDS if w["line"] == lid and sub.lower() in w["src"].lower()]
    if len(h) <= nth: raise SystemExit(f"word '{sub}' not in {lid}")
    return round(h[nth]["t0"], 3)

# caption key word (red) and HUD status per scene
CAPS = {"s01": ("Katze", "AUFGEWACHT"), "s02": ("faucht", "MIO FAUCHT"), "s03": ("Schlaf", "KEIN GERUCH"), "s04": ("grauer Rauch", "RAUCH"),
        "s05": ("Stumm.", "KEIN ALARM"), "s06": ("heiß.", "HEISS"), "s07": ("Feuer", "NICHT ÖFFNEN"), "s08": ("Atemzug", "SPALT ZU"),
        "s09": ("Mio ist weg.", "MIO WEG"), "s10": ("zwei Augen.", "GEFUNDEN"), "s11": ("Feuer!", "HILFE!"), "s12": ("Leiter", "FEUERWEHR"),
        "s13": ("schon draußen.", "DRAUSSEN"), "s14": ("Rauchmelder?", "GERETTET")}
for k, (key, _) in CAPS.items(): assert key in SCRIPT[k]["text"], k
TXT = dict(hr="HERZFREQUENZ", series="03:00 UHR NACHTS", t1=["Was, wenn deine Katze", "Katze"], t2=["dich nachts weckt?", ""], dram="DRAMATISIERUNG",
           fact="Fakt: Rund 70 % der Brandopfer werden nachts im Schlaf überrascht – im Schlaf riecht man keinen Rauch.",
           q=["Hängt bei dir ein Rauchmelder?", "Rauchmelder?"])

IDS = [f"s{i:02d}" for i in range(1, 15)]
SC = [("s01", 0.0)] + [(k, round(LINES[k][0] - 0.12, 3)) for k in IDS[1:]]
END0 = round(LINES["s14"][0] - 0.12, 3); LOOP0 = round(LINES["s14"][1] + 2.75, 3); DUR = round(LOOP0 + 0.5, 3)
S = dict(SC)
EV = dict(swipe=wt("s01", "schlägt"), hiss=wt("s02", "faucht"), phone=wt("s03", "nichts") + 0.35, rauch=wt("s04", "Unter"), stumm=wt("s05", "Stumm"),
          batt=wt("s05", "Batterie") - 0.05, heiss=wt("s06", "heiß"), open=wt("s07", "öffnest"), also=wt("s07", "Also"), spalt=wt("s08", "Decke"),
          fenster=wt("s09", "Fenster"), aber=wt("s09", "Aber"), augen=wt("s10", "zwei"), raus=wt("s11", "raus"), lehn=wt("s11", "lehnst"), feuer=wt("s11", "Feuer"),
          leiter=wt("s12", "Leiter"), aber2=wt("s13", "Aber"))
BPM = [[0.0, 64], [EV["swipe"], 64], [EV["swipe"] + 0.6, 118], [S["s02"], 122], [EV["hiss"] + 0.5, 138], [S["s04"], 142], [EV["rauch"] + 1.0, 158], [S["s05"], 160],
       [S["s06"], 166], [EV["heiss"] + 0.3, 182], [S["s07"], 180], [S["s08"], 172], [S["s09"], 176], [EV["aber"] + 0.5, 188], [S["s10"], 184], [S["s11"], 186],
       [EV["feuer"] + 0.3, 197], [S["s12"], 178], [S["s13"], 160], [END0, 142], [LOOP0, 126]]


class Spot0:   # what SL.world_file / SL.index_file need
    def __init__(self):
        self.here = HERE; self.title = "Was, wenn deine Katze dich weckt? (Folge 38)"; self.dur = DUR; self.last = END0; self.cover_t = 0.3; self.cover = []
        self.scenes, self.ovl, self.quakes, self.punch, self.flashes, self.sfx, self.syn = [], [], [], [], [], [], []
    def captions(self): return []


sp = Spot0()
for sid, s in SC: sp.scenes.append(dict(s=s, id=sid, z0=1.0, z1=1.04))
sp.scenes.append(dict(s=LOOP0, id="s01", z0=1.0, z1=1.04, vt0=-0.5))
sp.consts = dict(cap={k: [SCRIPT[k]["text"], CAPS[k][0]] for k in IDS}, st={k: CAPS[k][1] for k in IDS}, txt=TXT, bpm=BPM, hud0=0.6, end0=END0, loop0=LOOP0,
                 title1=2.0, ev=EV, cover="--cover" in sys.argv)
for q in [(0.06, 0.5, 0.3), (EV["swipe"] + 0.05, 1.0, 0.5), (EV["hiss"], 0.35, 0.4), (EV["stumm"], 0.4, 0.3), (EV["heiss"], 0.9, 0.5), (EV["open"] + 0.6, 1.0, 0.9),
          (EV["also"], 0.5, 0.3), (EV["aber"], 0.6, 0.4), (EV["feuer"], 1.0, 0.7), (EV["leiter"], 0.35, 0.5), (EV["aber2"], 0.4, 0.3)]:
    sp.quakes.append([round(q[0], 3), q[1], q[2]])
for k in IDS[1:]: sp.punch.append(round(S[k] + 0.4, 3))
sp.flashes += [[EV["swipe"] + 0.05, 0.12, "rgba(255,250,240,A)"], [EV["heiss"], 0.18, "rgba(255,120,60,A)"], [EV["feuer"], 0.12, "rgba(255,250,240,A)"]]

# ---------------------------------------------------------------- sound
RNG = np.random.default_rng(38)
N = int((DUR + 0.6) * SR)
amb, fx, mus = np.zeros(N), np.zeros(N), np.zeros(N)
def ld(f): x = MB.load(os.path.join(HERE, "assets", "sfx", f + ".mp3")).astype(np.float64); return x * 0.9 / (np.max(np.abs(x)) + 1e-9)
def put(buf, x, t0, g=1.0):
    i0 = int(round(t0 * SR)); x = x[max(0, -i0):]; i0 = max(0, i0); n = min(len(x), N - i0)
    if n > 0: buf[i0:i0 + n] += x[:n] * g
def fxp(f, t0, g=0.5, dur=None, fade=0.05, off=0.0, buf=None):
    x = ld(f)[int(off * SR):]
    if dur: x = x[:int(dur * SR)].copy(); fo = max(1, int(fade * SR)); x[-fo:] *= np.linspace(1, 0, fo)
    put(fx if buf is None else buf, x, t0, g)
def bed(buf, f, t0, t1, g, off=0.0, fin=0.3, fout=0.4, rms=-20):
    x = ld(f); x = x[int(off * SR) % max(1, len(x) - SR):]; need = int((t1 - t0) * SR); seg = x.copy(); cf = int(0.4 * SR)
    while len(seg) < need: seg = np.concatenate([seg[:-cf], seg[-cf:] * np.linspace(1, 0, cf) + x[:cf] * np.linspace(0, 1, cf), x[cf:]])
    seg = seg[:need]; seg *= 10 ** (rms / 20) / (np.sqrt(np.mean(seg ** 2)) + 1e-9)
    fi, fo = max(1, int(fin * SR)), max(1, int(fout * SR)); seg[:fi] *= np.linspace(0, 1, fi); seg[-fo:] *= np.linspace(1, 0, fo); put(buf, seg, t0, g)
T = lambda d: np.arange(int(d * SR)) / SR
def thump(g=1.0, f=52):
    tt = T(0.42); a = np.sin(2 * np.pi * f * tt) * np.exp(-tt * 28) * np.minimum(1, tt / 0.004); b = np.sin(2 * np.pi * (f * 0.85) * tt) * np.exp(-tt * 34) * 0.7
    x = a.copy(); s = int(0.17 * SR); x[s:] += b[:len(x) - s]; return SL.lp(x, 180) * g
def boom(g=1.0, f0=38): tt = T(1.6); return np.sin(2 * np.pi * (f0 + 50 * np.exp(-tt * 7)) * tt) * np.exp(-tt * 2.6) * np.minimum(1, tt / 0.01) * g
def sizzle(d=0.5, g=1.0): tt = T(d); x = SL.bp(RNG.standard_normal(len(tt)), 2500, 9000); return x * np.exp(-tt * 5) * g / 3

def voice_eq():
    src = os.path.join(HERE, "assets", "audio", "voice.wav"); out = os.path.join(HERE, "assets", "audio", "voice_eq.wav")
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-loglevel", "error", "-i", src, "-af",
                    "acompressor=threshold=-30dB:ratio=3.5:attack=4:release=140:makeup=2.2,equalizer=f=140:t=q:w=1:g=1.5,equalizer=f=3200:t=q:w=1.2:g=2.5,alimiter=limit=0.95:level=false",
                    "-ar", str(SR), "-ac", "1", out], check=True)
    return MB.load(out).astype(np.float64)

def build_audio():
    E = EV
    # room at night, later fire crackle behind the door (grows), the street outside
    bed(amb, "roomtone", 0.0, DUR + 0.5, 0.8, fin=0.05, fout=0.05, rms=-36)
    bed(amb, "fire", E["rauch"] - 1.0, E["aber2"] + 0.2, 0.9, fin=3.0, fout=0.3, rms=-33)
    bed(amb, "fire", E["heiss"] - 0.5, E["aber2"] + 0.2, 0.8, off=7.0, fin=0.5, fout=0.3, rms=-30)
    fxp("siren", E["feuer"] - 0.6, 0.0)   # (placed below with a ramp)
    sir = ld("siren"); need = int((DUR + 0.3 - (E["feuer"] + 0.2)) * SR); seg = np.tile(sir, need // len(sir) + 2)[:need]
    ramp = np.clip(np.arange(need) / (2.5 * SR), 0, 1) * 0.55; ramp[int((E["aber2"] - E["feuer"]) * SR):] *= 0.7; put(amb, SL.lp(seg, 3500) * ramp * 0.5, E["feuer"] + 0.2)
    # 1: Mio slaps you (two swipes), meow
    put(fx, boom(0.6, 40), 0.05); fxp("fs_sub", 0.05, 0.5); fxp("slap", 0.25, 0.55); fxp("meow", 0.6, 0.6)
    fxp("slap", E["swipe"] + 0.05, 0.8); fxp("impact-bass-2", E["swipe"] + 0.05, 0.6); fxp("gasp_s", E["swipe"] + 0.3, 0.5); fxp("rustle", E["swipe"] + 0.6, 0.5)
    # 2: she jumps off you and hisses at the door
    fxp("bedcreak", S["s02"] + 0.1, 0.5); fxp("rustle2", S["s02"] + 0.2, 0.4); fxp("hiss", E["hiss"] - 0.05, 0.75); fxp("hiss2", E["hiss"] + 1.4, 0.55); fxp("fs_braam", E["hiss"], 0.35)
    # 3: you sniff – nothing; the phone light clicks on
    fxp("fs_breath", S["s03"] + 0.1, 0.4, dur=1.2, fade=0.3); fxp("click", E["phone"], 0.7, dur=0.25); fxp("swish", E["phone"] + 0.2, 0.25)
    # 4: smoke under the door – low riser, hiss of smoke
    fxp("fs_riser", E["rauch"] - 0.6, 0.35, dur=2.8, fade=0.3); put(fx, sizzle(2.0, 0.25), E["rauch"]); fxp("tinnitus", E["rauch"] + 1.4, 0.12, dur=2.5, fade=1.0)
    # 5: the smoke alarm – silent; the drawer with the battery
    fxp("chirp", E["stumm"] - 0.7, 0.35); fxp("drawer", E["batt"] + 0.05, 0.7); fxp("swish", E["batt"] - 0.05, 0.3)
    # 6: the back of your hand on the hot door
    fxp("rustle", S["s06"] + 0.2, 0.35); fxp("door_handle", E["heiss"] - 0.75, 0.25, dur=0.4); put(fx, sizzle(0.6, 0.6), E["heiss"]); fxp("gasp_big", E["heiss"] + 0.1, 0.55); fxp("fs_braam2", E["heiss"], 0.45)
    # 7: the vision – the door opens, the fire bursts in; snap back
    fxp("fs_whoosh", E["open"] + 0.45, 0.7); put(fx, boom(1.0, 32), E["open"] + 0.6); fxp("fs_sub", E["open"] + 0.6, 0.6); bed(fx, "fire", E["open"] + 0.55, E["also"], 1.0, off=3.0, fin=0.05, fout=0.15, rms=-18)
    fxp("swish", E["also"] - 0.1, 0.5); fxp("fs_knock", E["also"] + 0.05, 0.5, dur=0.3)
    # 8: the blanket into the gap, a cough
    fxp("rustle", E["spalt"] - 0.3, 0.6); fxp("rustle2", E["spalt"] + 0.5, 0.5); fxp("cough", wt("s08", "Ein") - 0.6, 0.45)
    # 9: the window latch, the window opens – outside air; whip back to the empty bed
    fxp("latch", E["fenster"] + 0.05, 0.7); fxp("swish", E["fenster"] + 0.6, 0.35); fxp("fs_whoosh", E["aber"] - 0.15, 0.5); fxp("fs_braam", E["aber"] + 0.9, 0.4)
    # 10: under the bed – two eyes, a tiny scared meow
    fxp("meow_s", E["augen"] + 0.4, 0.45); fxp("purr", wt("s10", "zittert") - 0.2, 0.25, dur=2.0, fade=0.6)
    # 11: you pull her out, lean out and shout
    fxp("rustle2", E["raus"], 0.5); fxp("meow", E["raus"] + 0.25, 0.4); fxp("swish", E["lehn"], 0.35); fxp("fs_riser", E["lehn"] - 0.4, 0.35, dur=2.0, fade=0.1)
    fxp("impact-bass-2", E["feuer"], 0.7); put(fx, boom(0.8, 36), E["feuer"])
    # 12: blue lights, the ladder extends (metal clanks)
    for k in range(7): fxp("ladder", E["leiter"] - 0.2 + k * 0.28, 0.4)
    fxp("metal_hit", wt("s12", "hoch") + 0.25, 0.45)
    # 13: behind you the gap glows – then outside on the ladder
    fxp("fs_whoosh", E["aber2"] - 0.1, 0.45); fxp("ladder", E["aber2"] + 0.3, 0.4); fxp("ladder", E["aber2"] + 0.75, 0.4)
    # 14: safe – purring cat in your arms
    fxp("purr", END0 + 0.3, 0.45, dur=7.5, fade=1.5); fxp("meow_s", LOOP0 - 1.2, 0.3)
    for sid, s in SC[1:]:
        if sid not in ("s07", "s14"): fxp("swish", s - 0.1, 0.12)
    # heartbeat at the shown BPM (quiet under the voice), a low drone that rises with it
    bp = lambda tt: np.interp(tt, [b[0] for b in BPM], [b[1] for b in BPM])
    tb = 0.3
    while tb < LOOP0 + 0.3:
        v = bp(tb); put(fx, thump(1.0), tb, 0.18 + 0.32 * max(0.0, (v - 110) / 90)); tb += 60.0 / v
    tt = np.arange(N) / SR; vv = bp(tt); amp = np.clip(tt / 0.2, 0, 1) * np.clip((DUR - tt) / 0.3, 0, 1)
    f0d = 49 * (1 + 0.05 * (vv - 130) / 60); ph = 2 * np.pi * np.cumsum(f0d) / SR
    dr = (np.sin(ph) + 0.6 * np.sin(ph * 1.5 + 0.3 * np.sin(tt * 0.3)) + 0.4 * np.sin(ph * 2.003)) * (0.35 + 0.65 * np.clip((vv - 110) / 80, 0, 1))
    calm = 1 - 0.6 * np.clip((tt - END0) / 1.5, 0, 1)
    mus[:] = SL.lp(dr * amp * calm, 800) * 0.1
    # mix: bed ducked under the voice, dialogue protected, hits capped
    voice = voice_eq(); n = N; v = np.zeros(n); v[:min(n, len(voice))] = voice[:n]
    act = MB.voice_activity(v.astype(np.float32), n, release=0.9)
    bedm = MB.duck((amb + mus).astype(np.float32), act, 0.45) + MB.duck(fx.astype(np.float32), act, 0.25)
    bedm = MB.protect_dialogue(bedm.astype(np.float32), v.astype(np.float32), gap_db=13.0).astype(np.float64)
    mix = v + bedm * 0.9
    pk = np.max(np.abs(mix)); mix = np.tanh(mix / pk * 1.2) / np.tanh(1.2) * 0.95
    sf.write(os.path.join(HERE, "assets", "audio", "mix.wav"), np.stack([mix, mix], 1).astype(np.float32), SR)
    r = MB.speech_gap_report(v.astype(np.float32), (bedm * 0.9).astype(np.float32))
    print("audio written", round(len(mix) / SR, 2), "s", r)

if "--no-audio" not in sys.argv and "--cover" not in sys.argv: build_audio()
elif not os.path.exists(os.path.join(HERE, "assets", "audio", "mix.wav")): sf.write(os.path.join(HERE, "assets", "audio", "mix.wav"), np.zeros((int(DUR * SR), 2), np.float32), SR)
JS = ("work/_engine.js", "work/_people.js", "work/_world.js", "work/_katze.js")
os.makedirs(os.path.join(HERE, "compositions"), exist_ok=True)
for i, sc in enumerate(sp.scenes): sc["e"] = sp.scenes[i + 1]["s"] if i + 1 < len(sp.scenes) else DUR
w = SL.world_file(sp, JS, "--cover" in sys.argv)
for s in sp.scenes: s.pop("e", None)
assert "if (t > DUR - 0.3) {" in w; w = w.replace("if (t > DUR - 0.3) {", "if (false) {")   # loop: no fade to black
open(os.path.join(HERE, "compositions", "world.html"), "w").write(w)
open(os.path.join(HERE, "index.html"), "w").write(SL.index_file(sp))
print("built", DUR, "s:", ", ".join(f"{sid}@{s}" for sid, s in SC), "| ev", EV)
