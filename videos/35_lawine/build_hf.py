"""Folge 35 – "Was, wenn dich eine Lawine verschüttet?" Same format as Folge 34 (the user's reference @simulator_universe, "What if you fell off a cruise ship?"):
strict first-person low-poly 3D at night, hands with red sleeves, a small serif sentence in the lower middle with one red word, a HERZFREQUENZ block at the left
that climbs with the drama, no narrator (only atmosphere, actions and a heartbeat), a DRAMATISIERUNG end card, loop back to frame 0. German text.
Story: skiing down a moonlit slope, the slab breaks above you, you swim, make an air pocket, one arm up, buried – an avalanche dog finds your hand. Facts and sources: POST.md.
Run:  PYTHONPATH=../../pipeline /home/user/venvs/cb/bin/python build_hf.py [--no-audio] [--cover]
"""
import math, os, sys
import numpy as np
import soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, "..", "portfolio", "common"))
import spotlib as SL  # noqa: E402
MB = SL.MB; SR = SL.SR

CAPS = [("swim", "Kämpf! Schwimm mit Armen und Beinen nach oben.", "Kämpf!", "IN DER LAWINE"),
        ("slow", "Sie wird langsamer. Jetzt die Hände vors Gesicht.", "vors Gesicht.", "ATEMHÖHLE"),
        ("arm", "Eine Hand streckst du nach oben. So weit es geht.", "nach oben.", "ZEICHEN SETZEN"),
        ("stop", "Dann steht alles still. Der Schnee wird hart wie Beton.", "Beton.", "VERSCHÜTTET"),
        ("dark", "Du kannst dich nicht bewegen. Keinen Zentimeter.", "nicht bewegen.", "EINGESCHLOSSEN"),
        ("pocket", "Vor deinem Mund: ein kleiner Hohlraum. Deine Luft.", "Luft.", "DEINE ATEMHÖHLE"),
        ("breathe", "Atme langsam. Panik verbraucht deine Luft.", "langsam.", "LUFT SPAREN"),
        ("minutes", "Die ersten zehn Minuten entscheiden. Dann wird es knapp.", "zehn Minuten", "DIE ZEIT LÄUFT"),
        ("hand", "Deine Hand oben spürt kalte Luft. Sie ist draußen.", "draußen.", "DEINE HAND"),
        ("steps", "Über dir: Schritte. Ein Hecheln.", "Hecheln.", "JEMAND SUCHT"),
        ("dig", "Etwas gräbt. Schnee rieselt dir ins Gesicht.", "gräbt.", "GEFUNDEN?"),
        ("snout", "Eine Schnauze. Ein Lawinenhund hat deine Hand gefunden.", "Lawinenhund", "GEFUNDEN"),
        ("out", "Du atmest wieder frei. Acht Minuten nach der Lawine.", "frei.", "GERETTET")]
TXT = dict(hr="HERZFREQUENZ", t1=["Was, wenn dich eine", ""], t2=["Lawine verschüttet?", "Lawine"], dram="DRAMATISIERUNG", e1="VON EINER LAWINE", e2="VERSCHÜTTET",
           fact="Experten raten: Hände vors Gesicht für eine Atemhöhle, eine Hand nach oben. Wer schnell gefunden wird, hat die besten Chancen.",
           q=["Würdest du abseits der Piste fahren?", "abseits"])
for c in CAPS: assert c[2] in c[1], c

# ---------------------------------------------------------------- timeline: one sentence = one shot (4.55 s each, like the reference's pacing)
SC = [("walk", 0.0), ("tumble", 2.7)]
STEP = 4.55
t = 5.8
for sid, *_ in CAPS: SC.append((sid, round(t, 3))); t += STEP
END0 = round(t, 3); SC.append(("end", END0)); LOOP0 = round(END0 + 4.5, 3); SC.append(("walk", LOOP0)); DUR = round(LOOP0 + 0.5, 3)
S = {sid: s for sid, s in SC[:-1]}
BPM = [[5.8, 158], [S["slow"], 166], [S["arm"], 172], [S["stop"], 180], [S["dark"], 186], [S["pocket"], 178], [S["breathe"], 172], [S["breathe"] + 3.8, 146], [S["minutes"], 150],
       [S["minutes"] + 4, 166], [S["hand"], 170], [S["steps"], 178], [S["dig"] + 2.2, 191], [S["snout"] + 1, 176], [S["out"] + 1, 154], [END0, 132]]


class Spot0:   # what SL.world_file / SL.index_file need (no voice in this format)
    def __init__(self):
        self.here = HERE; self.title = "Was, wenn dich eine Lawine verschüttet? (Folge 35)"; self.dur = DUR; self.last = END0; self.cover_t = 0.4; self.cover = []
        self.scenes, self.ovl, self.quakes, self.punch, self.flashes, self.sfx, self.syn = [], [], [], [], [], [], []
    def captions(self): return []


sp = Spot0()
for i, (sid, s) in enumerate(SC):
    kw = dict(s=s, id=sid, z0=1.0, z1=1.04)
    if i == len(SC) - 1: kw["s"] = LOOP0
    sp.scenes.append(kw)
sp.scenes[-1]["vt0"] = -0.5
DIG_OPEN = S["dig"] + 2.2
sp.consts = dict(cap={c[0]: [c[1], c[2]] for c in CAPS}, st={c[0]: c[3] for c in CAPS}, txt=TXT, bpm=BPM, hud0=5.8, end0=END0, loop0=LOOP0, title1=2.45, cover="--cover" in sys.argv)
for q in [(0.55, 0.7, 0.4), (1.25, 0.4, 0.5), (2.3, 1.0, 0.5), (2.7, 1.0, 0.6), (5.8, 0.6, 0.5), (S["stop"], 1.0, 0.5), (DIG_OPEN, 0.6, 0.4)]: sp.quakes.append([round(q[0], 3), q[1], q[2]])
for sid, *_ in CAPS: sp.punch.append(round(S[sid] + 0.55, 3))
sp.flashes += [[2.62, 0.5, "rgba(240,246,255,A)"], [DIG_OPEN, 0.35, "rgba(255,248,230,A)"]]

# ---------------------------------------------------------------- sound: no narrator – wind, skis, the avalanche roar, then the silence of the burial (only breath and heart),
# muffled steps, panting and digging above you, the hole opens, the night comes back
RNG = np.random.default_rng(35)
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
    W0, C0, C1 = S["tumble"], S["stop"], DIG_OPEN + 1.2   # avalanche starts / burial (cave) / the hole is open
    # ambience: wind on the slope; the avalanche roar; cave: almost nothing
    bed(amb, "wind_howl", 0.0, W0 + 0.3, 0.8, fin=0.02); bed(amb, "wind_synth", 0.0, W0, 0.3, fin=0.02)
    bed(amb, "wind_howl", S["swim"], C0 + 0.1, 0.45, off=5.0, fin=0.2, fout=0.05)
    bed(outer, "wind_howl", C0, END0 + 4.6, 0.75, off=9.0, fin=0.05, fout=0.6, rms=-21); bed(amb, "wind_howl", LOOP0, DUR + 0.5, 0.8, fin=0.15, fout=0.01)
    # A: skis carving, WUMM, the crack, the roar builds
    fxp("ski_pass", 0.0, 0.55, dur=1.0, off=1.6, fade=0.3); fxp("ski_loop", 0.0, 0.4, dur=0.9, fade=0.3)
    put(fx, boom(0.9, 34), 0.52); fxp("snow_hit", 0.52, 0.6); fxp("fs_sub", 0.55, 0.45); fxp("swish", 0.72, 0.4); fxp("snow_crunch", 1.0, 0.5)
    fxp("snow_hit", 1.25, 0.5); put(fx, boom(0.7, 30), 1.25); fxp("rumble_long", 1.1, 0.9, dur=4.0, fade=0.6)
    x = ld("aval_a")[:int(8 * SR)].copy(); x *= np.clip(np.arange(len(x)) / SR / 1.4, 0, 1) ** 2; put(fx, x, 1.25, 0.95)
    fxp("whoosh2", 2.25, 0.5); fxp("fs_braam", 2.4, 0.45)
    # B: tumbling – roar, debris, impacts, scared breath
    bed(amb, "landslide", W0, S["slow"] + 2.5, 1.0, off=3.0, fin=0.05, fout=1.8, rms=-15); fxp("aval_b", W0, 0.8); fxp("rocks", W0 + 0.4, 0.5)
    for k in range(7): put(fx, thump(0.8, 70 + 10 * (k % 3)), W0 + 0.15 + k * 0.42, 0.7); fxp("snow_hit", W0 + 0.3 + k * 0.44, 0.35)
    fxp("breath_scared", W0 + 0.6, 0.55, dur=2.4, fade=0.4)
    # C: swimming in the flow – strokes, fast breath
    fxp("breath_fast", S["swim"] + 0.2, 0.6, dur=4.2, fade=0.5)
    for k in range(5): fxp("whoosh" if k % 2 else "swish", S["swim"] + 0.3 + k * 0.8, 0.3)
    # D/E: it slows, snow piles up, the arm goes up, the snow closes over you
    for k in range(8): put(fx, crunch(0.3), S["slow"] + 1.2 + k * 0.42, 0.55)
    fxp("snow_crunch", S["slow"] + 2.2, 0.5); fxp("snow_crunch", S["slow"] + 3.4, 0.55); put(fx, breathn(0.5, 600, 2200), S["slow"] + 0.6, 0.5); put(fx, breathn(0.6, 600, 2000), S["slow"] + 2.6, 0.45)
    fxp("swish", S["arm"] + 0.3, 0.45); [put(fx, crunch(0.35), S["arm"] + 0.9 + k * 0.5, 0.6) for k in range(6)]
    fxp("snow_hit", S["arm"] + 3.9, 0.5)
    # F: the silence – one settle, then only you
    fxp("snow_hit", C0, 0.6); put(fx, boom(0.5, 30), C0); fxp("fs_sub", C0, 0.35)
    # G..I: strain, close breathing that slows down
    for k in range(3): put(fx, breathn(0.8, 300, 1400, att=0.6) * (1 + 0.5 * np.sin(np.arange(int(0.8 * SR)) / SR * 2 * np.pi * 11)), S["dark"] + 0.4 + k * 1.4, 0.5); put(fx, crunch(0.2), S["dark"] + 0.7 + k * 1.4, 0.35)
    tb = S["pocket"] + 0.2
    while tb < S["minutes"] - 0.3:
        u = np.clip((tb - S["breathe"]) / STEP, 0, 1); per = 0.7 + (2.0 - 0.7) * (u * u * (3 - 2 * u)) if tb > S["breathe"] else 0.75
        put(fx, breathn(per * 0.42, 700, 2400, att=0.4), tb, 0.55); put(fx, breathn(per * 0.5, 350, 1400), tb + per * 0.45, 0.42); tb += per
    # J: the watch ticks, the lamp flickers
    for n in range(18): put(fx, SL.tick(0.5, 2200 if n % 2 else 1800), S["minutes"] + 0.25 + n * 0.25, 0.25)
    put(fx, SL.buzz(0.8, 118, 0.25), S["minutes"] + 2.6, 0.5)
    for n in range(3): put(fx, breathn(1.0, 500, 1800, att=0.5), S["minutes"] + 0.4 + n * 1.4, 0.4)
    # K: fingertips in the air – faint wind above, a scratch
    for n in range(4): put(fx, crunch(0.18), S["hand"] + 0.6 + n * 1.0, 0.35)
    # L: steps above, panting, sniffing (all muffled through the snow)
    for k in [0.35, 0.95, 1.55, 2.15, 2.75, 3.35, 3.95]: fxp("snow_crunch", S["steps"] + k - 0.03, 0.75, buf=outer); put(outer, thump(0.6, 60), S["steps"] + k, 0.5)
    fxp("dog_pant", S["steps"] + 1.0, 0.9, buf=outer); fxp("dog_sniff", S["steps"] + 2.6, 0.7, buf=outer, dur=2.0, fade=0.4)
    # M: digging – muffled, then the hole opens
    fxp("digging", S["dig"] + 0.1, 0.8, buf=outer, dur=4.4, fade=0.3); fxp("shovel", DIG_OPEN - 0.4, 0.6, buf=outer); fxp("snow_hit", DIG_OPEN, 0.55); fxp("whoosh2", DIG_OPEN - 0.1, 0.35)
    # N: the snout – sniffing close, a whine, a short bark
    fxp("dog_sniff", S["snout"] + 0.2, 0.75, dur=2.5, fade=0.4); fxp("dog_whine", S["snout"] + 2.3, 0.4, dur=1.2, fade=0.3); fxp("bark", S["snout"] + 3.5, 0.3)
    put(fx, breathn(0.7, 700, 2600, att=0.2), S["snout"] + 1.0, 0.6); fxp("gasp_big", S["snout"] + 2.9, 0.35)
    # O: out – boots, the happy dog, a deep breath
    fxp("boots_snow", S["out"] + 0.2, 0.6, dur=3.5, fade=0.6); fxp("dog_play", S["out"] + 1.4, 0.45); fxp("gasp_big", S["out"] + 0.1, 0.5); fxp("dog_pant", S["out"] + 2.6, 0.5, dur=1.8, fade=0.4)
    # whooshes on cuts (not into the silence)
    for sid, s in SC[2:-1]:
        if sid not in ("stop", "dark", "pocket", "breathe", "minutes"): fxp("swish", s - 0.12, 0.16)
    # heartbeat at the shown BPM – loud in the cave
    bp = lambda tt: np.interp(tt, [b[0] for b in BPM], [b[1] for b in BPM])
    tb = 0.6
    while tb < END0 + 3.0:
        v = bp(tb) if tb > 5.8 else 130; g = (0.25 + 0.5 * (v - 120) / 70) * (1.5 if C0 < tb < C1 else 1.0) * (0.5 if tb < W0 else 1.0); put(fx, thump(1.0), tb, g); tb += 60.0 / v
    # drone that rises with the BPM; a warm chord when the hole opens
    tt = np.arange(N) / SR; vv = bp(tt); amp = np.clip(tt / 0.4, 0, 1) * np.clip((DUR - tt) / 0.3, 0, 1)
    f0 = 52 * (1 + 0.06 * (vv - 140) / 50); ph = 2 * np.pi * np.cumsum(f0) / SR
    dr = (np.sin(ph) + 0.6 * np.sin(ph * 1.5 + 0.3 * np.sin(tt * 0.3)) + 0.4 * np.sin(ph * 2.003)) * (0.45 + 0.55 * np.clip((vv - 130) / 60, 0, 1))
    warm = np.clip((tt - DIG_OPEN - 0.3) / 2.0, 0, 1) * np.clip((LOOP0 + 0.2 - tt) / 0.6, 0, 1)
    wp = sum(np.sin(2 * np.pi * f * tt) for f in (146.8, 185.0, 220.0, 293.7)) * 0.25
    mus[:] = SL.lp(dr * amp * (1 - warm), 900) * 0.11 + SL.lp(wp * warm, 1500) * 0.07
    # the world outside is muffled while you are buried: low-pass (and quieter) from C0, opening up when the hole is dug
    m = np.clip((tt - C0 + 0.05) / 0.1, 0, 1) * np.clip((C1 - tt) / 1.4, 0, 1)
    for buf in (amb, outer):
        lpd = SL.lp(buf.copy(), 380, 4); buf[:] = buf * (1 - m) + lpd * 1.5 * m
    amb[:] *= 1 - 0.55 * np.clip((tt - S["arm"] - 2.5) / 1.5, 0, 1) * np.clip((C0 - tt) / 0.05, 0, 1)   # the roar dies as the snow closes over you
    mix = amb * 0.8 + outer + fx + mus
    pk = np.max(np.abs(mix)); mix = np.tanh(mix / pk * 1.4) / np.tanh(1.4) * 0.95
    sf.write(os.path.join(HERE, "assets", "audio", "mix.wav"), np.stack([mix, mix], 1).astype(np.float32), SR)
    print("audio written", round(len(mix) / SR, 2), "s")

if "--no-audio" not in sys.argv and "--cover" not in sys.argv: build_audio()
elif not os.path.exists(os.path.join(HERE, "assets", "audio", "mix.wav")): sf.write(os.path.join(HERE, "assets", "audio", "mix.wav"), np.zeros((int(DUR * SR), 2), np.float32), SR)
JS = ("work/_engine.js", "work/_people.js", "work/_world.js", "work/_lawine.js")
os.makedirs(os.path.join(HERE, "compositions"), exist_ok=True)
for i, sc in enumerate(sp.scenes): sc["e"] = sp.scenes[i + 1]["s"] if i + 1 < len(sp.scenes) else DUR
w = SL.world_file(sp, JS, "--cover" in sys.argv)
for s in sp.scenes: s.pop("e", None)
assert "if (t > DUR - 0.3) {" in w; w = w.replace("if (t > DUR - 0.3) {", "if (false) {")   # loop: no fade to black
open(os.path.join(HERE, "compositions", "world.html"), "w").write(w)
open(os.path.join(HERE, "index.html"), "w").write(SL.index_file(sp))
print("built", DUR, "s:", ", ".join(f"{sid}@{s}" for sid, s in SC))
