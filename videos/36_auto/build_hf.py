"""Folge 36 – "Was, wenn dein Auto ins Wasser stürzt?" Same format as Folge 34/35 (the user's reference @simulator_universe, "What if you fell off a cruise ship?"):
strict first-person low-poly 3D at night, hands with red sleeves, a small serif sentence in the lower middle with one red word, a HERZFREQUENZ block at the left
that climbs with the drama, no narrator (only atmosphere, actions and a heartbeat), a DRAMATISIERUNG end card, loop back to frame 0. German text.
Story: driving along a river at night in the rain, a deer, the swerve, through the guardrail into the river. Door, belt, window, hammer, out – someone stopped on the road. Facts and sources: POST.md.
Run:  PYTHONPATH=../../pipeline /home/user/venvs/cb/bin/python build_hf.py [--no-audio] [--cover]
"""
import math, os, sys
import numpy as np
import soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, "..", "portfolio", "common"))
import spotlib as SL  # noqa: E402
MB = SL.MB; SR = SL.SR

CAPS = [("float", "Wasser schlägt gegen die Scheibe. Das Auto schwimmt. Noch.", "Noch.", "IM WASSER"),
        ("minute", "Du hast ungefähr eine Minute, bevor es sinkt.", "eine Minute,", "DIE ZEIT LÄUFT"),
        ("door", "Dein erster Reflex: die Tür. Sie bewegt sich nicht.", "Tür.", "TÜR BLOCKIERT"),
        ("pressure", "Draußen drückt das Wasser dagegen. Hunderte Kilo.", "Hunderte Kilo.", "WASSERDRUCK"),
        ("belt", "Zuerst: Gurt lösen. Sofort.", "Gurt", "ABSCHNALLEN"),
        ("window", "Dann das Fenster. Nicht die Tür.", "Fenster.", "FENSTER AUF"),
        ("fail", "Nichts passiert. Der Fensterheber streikt.", "streikt.", "KEIN STROM"),
        ("knee", "Das Wasser steigt dir über die Knie. Eiskalt.", "Eiskalt.", "WASSER STEIGT"),
        ("hammer", "Der Nothammer. Nicht in die Mitte. In die Ecke.", "In die Ecke.", "NOTHAMMER"),
        ("shatter", "Die Scheibe zerspringt. Der Fluss schießt herein.", "zerspringt.", "SCHEIBE KAPUTT"),
        ("breath", "Ein letzter Atemzug unterm Dach. Dann raus durchs Fenster.", "Atemzug", "RAUS!"),
        ("sink", "Unter dir versinkt das Auto. Die Scheinwerfer brennen noch.", "versinkt", "AUFTAUCHEN"),
        ("surface", "Du atmest. Oben auf der Straße hat jemand angehalten.", "atmest.", "GERETTET")]
TXT = dict(hr="HERZFREQUENZ", t1=["Was, wenn dein Auto", ""], t2=["ins Wasser stürzt?", "Wasser"], dram="DRAMATISIERUNG", e1="MIT DEM AUTO", e2="INS WASSER",
           fact="Experten raten: abschnallen, Fenster öffnen, sofort raus. Die Tür geht gegen den Wasserdruck kaum auf.",
           q=["Hast du einen Nothammer im Auto?", "Nothammer"])
for c in CAPS: assert c[2] in c[1], c

# ---------------------------------------------------------------- timeline: one sentence = one shot (4.55 s each, like the reference's pacing)
SC = [("walk", 0.0), ("crash", 2.7)]
STEP = 4.55
t = 5.8
for sid, *_ in CAPS: SC.append((sid, round(t, 3))); t += STEP
END0 = round(t, 3); SC.append(("end", END0)); LOOP0 = round(END0 + 4.5, 3); SC.append(("walk", LOOP0)); DUR = round(LOOP0 + 0.5, 3)
S = {sid: s for sid, s in SC[:-1]}
BPM = [[5.8, 166], [S["minute"], 172], [S["door"], 177], [S["pressure"], 183], [S["belt"], 178], [S["window"], 180], [S["fail"] + 1.5, 188], [S["knee"], 184], [S["hammer"], 187],
       [S["shatter"] + 1, 196], [S["breath"] + 2.3, 192], [S["sink"], 184], [S["surface"] + 1, 158], [END0, 136]]


class Spot0:   # what SL.world_file / SL.index_file need (no voice in this format)
    def __init__(self):
        self.here = HERE; self.title = "Was, wenn dein Auto ins Wasser stürzt? (Folge 36)"; self.dur = DUR; self.last = END0; self.cover_t = 0.4; self.cover = []
        self.scenes, self.ovl, self.quakes, self.punch, self.flashes, self.sfx, self.syn = [], [], [], [], [], [], []
    def captions(self): return []


sp = Spot0()
for i, (sid, s) in enumerate(SC):
    kw = dict(s=s, id=sid, z0=1.0, z1=1.04)
    if i == len(SC) - 1: kw["s"] = LOOP0
    sp.scenes.append(kw)
sp.scenes[-1]["vt0"] = -0.5
sp.consts = dict(cap={c[0]: [c[1], c[2]] for c in CAPS}, st={c[0]: c[3] for c in CAPS}, txt=TXT, bpm=BPM, hud0=5.8, end0=END0, loop0=LOOP0, title1=2.45, cover="--cover" in sys.argv)
for q in [(0.3, 0.3, 0.3), (1.0, 1.0, 0.5), (1.98, 1.0, 0.7), (2.7, 0.5, 0.6), (S["door"] + 0.5, 0.3, 0.4), (S["shatter"] + 0.55, 0.7, 0.35), (S["shatter"] + 0.95, 1.0, 0.8), (S["surface"], 0.6, 0.5)]: sp.quakes.append([round(q[0], 3), q[1], q[2]])
for sid, *_ in CAPS: sp.punch.append(round(S[sid] + 0.55, 3))
sp.flashes += [[1.0, 0.25, "rgba(255,250,240,A)"], [S["shatter"] + 0.95, 0.3, "rgba(230,245,250,A)"]]

# ---------------------------------------------------------------- sound: no narrator – wind, skis, the avalanche roar, then the silence of the burial (only breath and heart),
# muffled steps, panting and digging above you, the hole opens, the night comes back
RNG = np.random.default_rng(36)
N = int((DUR + 0.6) * SR)
amb, fx, outer, mus = np.zeros(N), np.zeros(N), np.zeros(N), np.zeros(N)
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
def thump(g=1.0, f=52):   # heartbeat "lub-dub"
    tt = T(0.42); a = np.sin(2 * np.pi * f * tt) * np.exp(-tt * 28) * np.minimum(1, tt / 0.004); b = np.sin(2 * np.pi * (f * 0.85) * tt) * np.exp(-tt * 34) * 0.7
    x = a.copy(); s = int(0.17 * SR); x[s:] += b[:len(x) - s]; return SL.lp(x, 180) * g
def breathn(d, f0=900, f1=2600, g=1.0, att=0.25):   # breath noise (inhale/exhale) – no words
    tt = T(d); x = SL.bp(RNG.standard_normal(len(tt)), f0, f1); env = np.minimum(1, tt / max(0.01, att * d)) * np.clip((d - tt) / (0.45 * d), 0, 1); return x * env * g / 4
def boom(g=1.0, f0=38): tt = T(1.6); return np.sin(2 * np.pi * (f0 + 50 * np.exp(-tt * 7)) * tt) * np.exp(-tt * 2.6) * np.minimum(1, tt / 0.01) * g
def crunch(d=0.25, g=1.0): tt = T(d); x = SL.bp(RNG.standard_normal(len(tt)), 700, 5000) * (np.abs(np.sin(tt * 90)) ** 3); return x * np.sin(np.pi * tt / d) * g / 2

def build_audio():
    W0, U0, U1 = 2.0, S["breath"] + 2.3, S["surface"]   # impact / under water (you) / surface
    # ambience: rain outside, rain on the roof inside, the engine; later the river around the car
    bed(amb, "rain_out", 0.0, W0 + 0.1, 0.55, fin=0.02, fout=0.1, rms=-22); bed(amb, "rain_loop", 0.0, U0, 0.9, fin=0.02, fout=0.3, rms=-24)
    bed(amb, "engine", 0.0, W0, 0.6, fin=0.02, fout=0.1, rms=-26)
    bed(fx, "wipers", 0.0, S["minute"], 0.5, fin=0.02, fout=0.4, rms=-26)
    bed(amb, "lapping", 2.7, U0, 0.8, fin=0.4, fout=0.2, rms=-24); bed(amb, "uw_rumble", 2.4, U0, 0.4, fin=1.0, fout=0.3, rms=-26)
    bed(outer, "rain_out", U1, DUR + 0.5, 0.9, off=6.0, fin=0.05, fout=0.05, rms=-21); bed(outer, "rain_out", LOOP0, DUR + 0.5, 0.4, off=0.0, fin=0.1, fout=0.01, rms=-22)
    bed(outer, "hazard", U1 + 1.2, END0 + 4.4, 0.5, fin=0.6, fout=0.4, rms=-26)
    bed(amb, "uw_amb", U0, U1, 1.0, fin=0.1, fout=0.05, rms=-20)
    # A: the deer, the squeal, the guardrail, the fall, the river
    fxp("skid_crash", 0.15, 0.8, off=0.6); fxp("metal_hit", 0.98, 0.7); fxp("crash_glass", 1.0, 0.45, dur=1.0, fade=0.4); put(fx, boom(0.7, 40), 1.0)
    fxp("whoosh2", 1.15, 0.5); fxp("fs_braam", 1.3, 0.45); fxp("splash_big", 1.96, 1.0); fxp("dunk", 2.0, 0.7); put(fx, boom(1.0, 32), 1.98); fxp("fs_sub", 1.98, 0.5)
    # B/C: sloshing, bubbles, a gasp
    fxp("slap", 2.75, 0.6); fxp("bubbles", 2.9, 0.5, dur=3.0, fade=0.6); fxp("gasp_big", 2.9, 0.6); fxp("slap", 4.4, 0.45); fxp("splash_s", 5.0, 0.4)
    fxp("breath_fast", S["float"] + 0.4, 0.45, dur=3.8, fade=0.6); fxp("slap", S["float"] + 1.6, 0.4); fxp("slap", S["float"] + 3.2, 0.35)
    # D: water seeping in, the warning chime
    fxp("pour", S["minute"] + 0.3, 0.55); fxp("pour", S["minute"] + 2.6, 0.45); fxp("bubbles_t", S["minute"] + 1.0, 0.4)
    for n in range(5): put(fx, SL.tick(0.6, 1320), S["minute"] + 0.5 + n * 0.62, 0.35); put(fx, SL.tick(0.6, 990), S["minute"] + 0.8 + n * 0.62, 0.3)
    # E: the door – the handle clicks, you shove, nothing
    for k in range(4): fxp("door_handle", S["door"] + 0.45 + k * 1.5, 0.75); put(fx, thump(0.8, 70), S["door"] + 0.6 + k * 1.5, 0.6); put(fx, breathn(0.5, 400, 1600, att=0.3), S["door"] + 0.7 + k * 1.5, 0.45)
    # F: pressure – a creak, gurgling, bubbles
    put(fx, creak(1.6), S["pressure"] + 0.4, 0.5); fxp("bubbles", S["pressure"] + 0.8, 0.5, dur=3.2, fade=0.6); fxp("pour", S["pressure"] + 1.8, 0.35)
    # G: the belt
    fxp("belt", S["belt"] + 1.38, 0.9); fxp("swish", S["belt"] + 1.42, 0.4); put(fx, breathn(0.6, 500, 2000), S["belt"] + 0.3, 0.4)
    # H/I: the window switch – click, a weak hum, then nothing; the electrics crackle
    fxp("button", S["window"] + 0.95, 0.8); put(fx, SL.buzz(0.9, 180, 0.3), S["window"] + 1.05, 0.35)
    f0 = S["fail"]
    for k in range(9):
        tt = f0 + (k * 2 * math.pi) / 7.0
        if tt < S["knee"] - 0.2: fxp("button", tt, 0.6)
    put(fx, crackle(1.6), f0 + 0.6, 0.45); fxp("bubbles_t", f0 + 1.8, 0.35)
    # J: the cold – scared breath, pouring water
    fxp("breath_scared", S["knee"] + 0.2, 0.6, dur=4.0, fade=0.5); fxp("pour", S["knee"] + 0.5, 0.45); fxp("lapping", S["knee"] + 1.0, 0.3, dur=3.0, fade=0.5)
    # K: the hammer comes up
    fxp("swish", S["hammer"] + 0.3, 0.45); fxp("whoosh", S["hammer"] + 1.1, 0.3)
    # L: the strike, the cracks, the burst
    sh = S["shatter"]; fxp("swish", sh + 0.35, 0.5); fxp("glass_c", sh + 0.55, 0.9); fxp("glass_a", sh + 0.6, 0.6); put(fx, thump(1.0, 90), sh + 0.55, 0.8)
    fxp("crash_glass", sh + 0.95, 0.8); fxp("glass_b", sh + 0.97, 0.7); fxp("splash_big", sh + 0.95, 0.9); fxp("rush", sh + 0.95, 1.0, dur=3.6, fade=0.8); put(fx, boom(0.8, 36), sh + 0.95)
    # M: the last breath, under
    fxp("gasp_big", S["breath"] + 1.6, 0.8); fxp("dunk", U0 - 0.05, 0.6); fxp("bubbles", U0, 0.6, dur=4.0, fade=0.6)
    # N: sinking car below, bubbles, strokes
    fxp("bubbles", S["sink"] + 0.4, 0.5, dur=3.5, fade=0.6); fxp("uw_rumble", S["sink"], 0.4, dur=4.5, fade=0.6)
    for k in range(4): fxp("whoosh", S["sink"] + 0.3 + k * 0.95, 0.18)
    # O: the surface – splash, a huge breath, rain, the hazard lights, someone calls (no words: only the footsteps on gravel)
    fxp("surface", U1 - 0.05, 0.9); fxp("gasp_big", U1 + 0.2, 0.9); fxp("splash_s", U1 + 0.9, 0.4); fxp("breath_fast", U1 + 1.2, 0.4, dur=3.0, fade=0.6)
    # whooshes on cuts
    for sid, s in SC[2:-1]:
        if sid not in ("breath", "sink"): fxp("swish", s - 0.12, 0.14)
    # heartbeat at the shown BPM
    bp = lambda tt: np.interp(tt, [b[0] for b in BPM], [b[1] for b in BPM])
    tb = 0.5
    while tb < END0 + 3.0:
        v = bp(tb) if tb > 5.8 else 120; g = (0.25 + 0.5 * (v - 120) / 76) * (1.4 if U0 < tb < U1 else 1.0) * (0.4 if tb < W0 else 1.0); put(fx, thump(1.0), tb, g); tb += 60.0 / v
    # drone that rises with the BPM; a warm chord at the surface
    tt = np.arange(N) / SR; vv = bp(tt); amp = np.clip(tt / 0.4, 0, 1) * np.clip((DUR - tt) / 0.3, 0, 1)
    f0d = 49 * (1 + 0.06 * (vv - 140) / 50); ph = 2 * np.pi * np.cumsum(f0d) / SR
    dr = (np.sin(ph) + 0.6 * np.sin(ph * 1.5 + 0.3 * np.sin(tt * 0.3)) + 0.4 * np.sin(ph * 2.003)) * (0.45 + 0.55 * np.clip((vv - 130) / 66, 0, 1))
    warm = np.clip((tt - U1 - 0.5) / 2.0, 0, 1) * np.clip((LOOP0 + 0.2 - tt) / 0.6, 0, 1)
    wp = sum(np.sin(2 * np.pi * f * tt) for f in (146.8, 185.0, 220.0, 293.7)) * 0.25
    mus[:] = SL.lp(dr * amp * (1 - warm), 900) * 0.11 + SL.lp(wp * warm, 1500) * 0.07
    # under water everything outside is muffled
    m = np.clip((tt - U0) / 0.1, 0, 1) * np.clip((U1 - tt) / 0.08, 0, 1)
    for buf in (amb, outer):
        lpd = SL.lp(buf.copy(), 420, 4); buf[:] = buf * (1 - m) + lpd * 1.4 * m
    mix = amb * 0.85 + outer + fx + mus
    pk = np.max(np.abs(mix)); mix = np.tanh(mix / pk * 1.4) / np.tanh(1.4) * 0.95
    sf.write(os.path.join(HERE, "assets", "audio", "mix.wav"), np.stack([mix, mix], 1).astype(np.float32), SR)
    print("audio written", round(len(mix) / SR, 2), "s")

def creak(d=1.5):   # metal/plastic groan under pressure
    tt = T(d); f = 70 + 30 * np.sin(tt * 3.1) + 12 * np.sin(tt * 17); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.5 + 0.5 * np.abs(np.sin(tt * 23)))
    return SL.bp(x + 0.3 * RNG.standard_normal(len(tt)), 80, 900) * np.sin(np.pi * tt / d) * 0.8
def crackle(d=1.5):   # electrical crackle
    tt = T(d); x = RNG.standard_normal(len(tt)) * (RNG.random(len(tt)) > 0.985); return SL.bp(x, 1500, 7000) * np.clip((d - tt) / d, 0, 1) * 3

if "--no-audio" not in sys.argv and "--cover" not in sys.argv: build_audio()
elif not os.path.exists(os.path.join(HERE, "assets", "audio", "mix.wav")): sf.write(os.path.join(HERE, "assets", "audio", "mix.wav"), np.zeros((int(DUR * SR), 2), np.float32), SR)
JS = ("work/_engine.js", "work/_people.js", "work/_world.js", "work/_auto.js")
os.makedirs(os.path.join(HERE, "compositions"), exist_ok=True)
for i, sc in enumerate(sp.scenes): sc["e"] = sp.scenes[i + 1]["s"] if i + 1 < len(sp.scenes) else DUR
w = SL.world_file(sp, JS, "--cover" in sys.argv)
for s in sp.scenes: s.pop("e", None)
assert "if (t > DUR - 0.3) {" in w; w = w.replace("if (t > DUR - 0.3) {", "if (false) {")   # loop: no fade to black
open(os.path.join(HERE, "compositions", "world.html"), "w").write(w)
open(os.path.join(HERE, "index.html"), "w").write(SL.index_file(sp))
print("built", DUR, "s:", ", ".join(f"{sid}@{s}" for sid, s in SC))
