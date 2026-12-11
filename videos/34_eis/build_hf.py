"""Folge 34 – "What if you fell through the ice?" Remake of the format of the user's reference (@simulator_universe, "What if you fell off a cruise ship?"):
strict first-person low-poly 3D at night, hands with red sleeves, a small serif sentence in the lower middle with one red word, a HEART RATE block at the left
that climbs with the drama, no narrator (only atmosphere, actions and a heartbeat), a DRAMATIZATION end card, loop back to frame 0.
New story: you follow your dog onto a frozen lake, break through and get yourself out (real self-rescue steps, 1-10-1 rule). Facts and sources: POST.md.
Run:  PYTHONPATH=../../pipeline python3 build_hf.py [--de] [--no-audio] [--cover]   (--de: German text, everything else identical)
"""
import math, os, subprocess, sys
import numpy as np
import soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, "..", "portfolio", "common"))
import spotlib as SL  # noqa: E402
MB = SL.MB; SR = SL.SR

# ---------------------------------------------------------------- timeline: one sentence = one shot (4.55 s each, like the reference's pacing)
SC = [("walk", 0.0), ("under", 2.7)]
CAPS = [("gasp", "The cold hits like a wall. You can't stop gasping.", "cold", "THROUGH THE ICE"),
        ("breathe", "Don't fight it. Give it one minute. Breathe.", "Breathe.", "COLD SHOCK"),
        ("turn", "Turn around. The ice you walked on held you.", "Turn around.", "THE WAY BACK"),
        ("snap", "You grab the edge. It snaps.", "snaps.", "THE EDGE BREAKS"),
        ("heavy", "Your boots fill with water. They pull you down.", "down.", "SINKING"),
        ("dog", "Your dog is still out there. Barking.", "dog", "ALONE ON THE ICE"),
        ("minutes", "About ten minutes. Then your arms quit.", "ten minutes.", "TIME IS RUNNING OUT"),
        ("kick", "Stop pulling. Arms flat. Kick like you're swimming.", "Kick", "KICK"),
        ("slide", "You slide out. Inch by inch.", "out.", "OUT OF THE WATER"),
        ("crack", "Don't stand up. Roll.", "Roll.", "THE ICE IS CRACKING"),
        ("roll", "Roll until the cracking stops.", "stops.", "ROLLING"),
        ("light", "A flashlight on the shore. Someone heard the barking.", "flashlight", "SOMEONE IS COMING"),
        ("dog2", "Your dog never fell in. It's lighter than you.", "lighter", "SAFE")]
TXT = dict(hr="HEART RATE", t1=["What if you fell", ""], t2=["through the ice?", "ice?"], dram="DRAMATIZATION", e1="FALLING THROUGH", e2="THE ICE",
           fact="Experts call it 1-10-1: one minute to control your breathing, ten minutes to move, about an hour before you pass out.",
           q=["Would you go out on the ice for your dog?", "dog?"])
DE = "--de" in sys.argv   # German version: same pictures, sound and timing, German text (key word must match the sentence's tokens exactly)
if DE:
    CAPS = [("gasp", "Die Kälte trifft dich wie eine Wand. Du kannst nur noch keuchen.", "Kälte", "DURCHS EIS GEBROCHEN"),
            ("breathe", "Nicht dagegen ankämpfen. Gib ihr eine Minute. Atme.", "Atme.", "KÄLTESCHOCK"),
            ("turn", "Dreh dich um. Wo du hergelaufen bist, hat das Eis gehalten.", "Dreh dich um.", "DER WEG ZURÜCK"),
            ("snap", "Du greifst nach der Kante. Sie bricht ab.", "bricht ab.", "DIE KANTE BRICHT"),
            ("heavy", "Deine Stiefel laufen voll. Sie ziehen dich nach unten.", "nach unten.", "DU SINKST"),
            ("dog", "Dein Hund ist noch da draußen. Er bellt.", "Hund", "ALLEIN AUF DEM EIS"),
            ("minutes", "Etwa zehn Minuten. Dann machen deine Arme schlapp.", "zehn Minuten.", "DIE ZEIT LÄUFT AB"),
            ("kick", "Nicht ziehen. Arme flach. Strampeln wie beim Schwimmen.", "Strampeln", "STRAMPELN"),
            ("slide", "Du rutschst raus. Zentimeter für Zentimeter.", "raus.", "RAUS AUS DEM WASSER"),
            ("crack", "Steh nicht auf. Roll dich weg.", "Roll", "DAS EIS KNACKT"),
            ("roll", "Roll weiter, bis es nicht mehr knackt.", "nicht mehr", "ROLLEN"),
            ("light", "Eine Taschenlampe am Ufer. Jemand hat das Bellen gehört.", "Taschenlampe", "HILFE KOMMT"),
            ("dog2", "Dein Hund ist nie eingebrochen. Er ist leichter als du.", "leichter", "IN SICHERHEIT")]
    TXT = dict(hr="HERZFREQUENZ", t1=["Was, wenn du", ""], t2=["durchs Eis brichst?", "Eis"], dram="DRAMATISIERUNG", e1="DURCHS EIS", e2="GEBROCHEN",
               fact="Experten nennen es 1-10-1: eine Minute, um die Atmung zu kontrollieren, zehn Minuten zum Bewegen, etwa eine Stunde bis zur Bewusstlosigkeit.",
               q=["Würdest du für deinen Hund aufs Eis gehen?", "Hund"])
for c in CAPS: assert c[2] in c[1], c
STEP = 4.55
t = 5.8
for sid, *_ in CAPS: SC.append((sid, round(t, 3))); t += STEP
END0 = round(t, 3); SC.append(("end", END0)); LOOP0 = round(END0 + 4.5, 3); SC.append(("walk", LOOP0)); DUR = round(LOOP0 + 0.5, 3)
S = {sid: s for sid, s in SC[:-1]}
KEY = {"snap": S["snap"] + 1.9, "crack": S["crack"] + 1.25}
BPM = [[5.8, 112], [S["breathe"], 134], [S["breathe"] + 3.6, 127], [S["turn"] + 3, 139], [KEY["snap"], 150], [S["heavy"], 158], [S["dog"], 166], [S["minutes"], 170],
       [S["kick"], 176], [S["slide"], 182], [S["crack"], 186], [KEY["crack"] + 0.4, 192], [S["roll"] + 3, 188], [S["light"] + 2, 178], [S["dog2"] + 1.5, 164], [END0, 152]]


class Spot0:   # what SL.world_file / SL.index_file need (no voice in this format)
    def __init__(self):
        self.here = HERE; self.title = ("Was, wenn du durchs Eis brichst? (Folge 34)" if DE else "What if you fell through the ice? (Folge 34)"); self.dur = DUR; self.last = END0; self.cover_t = 0.4; self.cover = []
        self.scenes, self.ovl, self.quakes, self.punch, self.flashes, self.sfx, self.syn = [], [], [], [], [], [], []
    def captions(self): return []


sp = Spot0()
for i, (sid, s) in enumerate(SC):
    kw = dict(s=s, id=sid, z0=1.0, z1=1.04)
    if sid in KEY: kw["k"] = KEY[sid]
    if i == len(SC) - 1: kw["s"] = LOOP0
    sp.scenes.append(kw)
sp.scenes[-1]["vt0"] = -0.5
DUNKS = [[KEY["snap"] + 0.22, KEY["snap"] + 0.95], [S["heavy"] + 2.55, S["heavy"] + 3.3]]
SPLASH = [2.5, 5.8, KEY["snap"] + 0.05]
sp.consts = dict(cap={c[0]: [c[1], c[2]] for c in CAPS}, st={c[0]: c[3] for c in CAPS}, txt=TXT, bpm=BPM, hud0=5.8, end0=END0, loop0=LOOP0, title1=2.45, dunks=DUNKS, splash=SPLASH, cover="--cover" in sys.argv)
for q in [(2.2, 0.35, 0.4), (2.55, 1.0, 0.6), (5.8, 0.7, 0.5), (KEY["snap"], 1.0, 0.6), (S["heavy"] + 2.55, 0.5, 0.4), (KEY["crack"], 1.0, 0.7), (S["roll"] + 0.1, 0.3, 0.4)]: sp.quakes.append([round(q[0], 3), q[1], q[2]])
for sid, *_ in CAPS: sp.punch.append(round(S[sid] + 0.55, 3))
sp.flashes += [[2.62, 0.7, "rgba(235,248,255,A)"], [5.8, 0.5, "rgba(235,248,255,A)"], [KEY["crack"], 0.45, "rgba(235,248,255,A)"]]

# ---------------------------------------------------------------- sound: no narrator – wind, ice, water, breath, dog, heartbeat at the shown BPM, a low drone
RNG = np.random.default_rng(34)
N = int((DUR + 0.6) * SR)
amb, fx, mus = np.zeros(N), np.zeros(N), np.zeros(N)
def ld(f): return MB.load(os.path.join(HERE, "assets", "sfx", f + ".mp3")).astype(np.float64)
def put(buf, x, t0, g=1.0):
    i0 = int(round(t0 * SR)); x = x[max(0, -i0):]; i0 = max(0, i0); n = min(len(x), N - i0)
    if n > 0: buf[i0:i0 + n] += x[:n] * g
def fxp(f, t0, g=0.5, dur=None, fade=0.05, off=0.0):
    x = ld(f)[int(off * SR):]
    if dur: x = x[:int(dur * SR)].copy(); fo = max(1, int(fade * SR)); x[-fo:] *= np.linspace(1, 0, fo)
    put(fx, x, t0, g)
def bed(buf, f, t0, t1, g, off=0.0, fin=0.3, fout=0.4, rms=-20):
    x = ld(f); x = x[int(off * SR) % max(1, len(x) - SR):]; need = int((t1 - t0) * SR); seg = x.copy(); cf = int(0.4 * SR)
    while len(seg) < need: seg = np.concatenate([seg[:-cf], seg[-cf:] * np.linspace(1, 0, cf) + x[:cf] * np.linspace(0, 1, cf), x[cf:]])
    seg = seg[:need]; seg *= 10 ** (rms / 20) / (np.sqrt(np.mean(seg ** 2)) + 1e-9)
    fi, fo = max(1, int(fin * SR)), max(1, int(fout * SR)); seg[:fi] *= np.linspace(0, 1, fi); seg[-fo:] *= np.linspace(1, 0, fo); put(buf, seg, t0, g)
T = lambda d: np.arange(int(d * SR)) / SR
def chirp(f0, f1, d, g=1.0):   # "singing ice": dispersive descending whistle with a tail
    tt = T(d); ph = 2 * np.pi * (f0 * tt + (f1 - f0) / (2 * d) * tt ** 2); x = np.sin(ph) * np.exp(-tt * 3.0) * np.minimum(1, tt / 0.004)
    x = np.convolve(x, RNG.standard_normal(int(0.25 * SR)) * np.exp(-np.arange(int(0.25 * SR)) / SR * 14) * 0.08, "full")[:len(x) + int(0.25 * SR)]
    return x * g / (np.max(np.abs(x)) + 1e-9)
def thump(g=1.0, f=52):   # heartbeat "lub-dub"
    tt = T(0.42); a = np.sin(2 * np.pi * f * tt) * np.exp(-tt * 28) * np.minimum(1, tt / 0.004); b = np.sin(2 * np.pi * (f * 0.85) * tt) * np.exp(-tt * 34) * 0.7
    x = a.copy(); s = int(0.17 * SR); x[s:] += b[:len(x) - s]; return SL.lp(x, 180) * g
def breathn(d, f0=900, f1=2600, g=1.0, att=0.25):   # breath noise (inhale/exhale) – no words
    tt = T(d); x = SL.bp(RNG.standard_normal(len(tt)), f0, f1); env = np.minimum(1, tt / max(0.01, att * d)) * np.clip((d - tt) / (0.45 * d), 0, 1); return x * env * g / 4
def scrape(d, g=1.0):
    tt = T(d); x = SL.bp(RNG.standard_normal(len(tt)), 1800, 6000) * (0.5 + 0.5 * np.abs(np.sin(tt * 60))); return x * np.sin(np.pi * tt / d) * g / 4
def muffle(a, b):   # under water: low-pass everything that is not the under-water bed
    i0, i1 = int(a * SR), int(b * SR)
    for buf in (amb, fx):
        seg = buf[i0:i1].copy(); lpd = SL.lp(seg, 420, 4); k = np.ones(len(seg)); r = min(len(seg) // 2, int(0.06 * SR)); k[:r] = np.linspace(1, 0, r); k[-r:] = np.linspace(0, 1, r)
        buf[i0:i1] = seg * k + lpd * 1.4 * (1 - k)

def build_audio():
    U0, U1 = S["under"], S["gasp"]
    # ambience: wind everywhere (strong on the open ice), lapping water while you are in the hole, under-water beds
    bed(amb, "wind_howl", 0.0, U0 + 0.15, 0.85, fin=0.02); bed(amb, "wind_synth", 0.0, U0 + 0.1, 0.35, fin=0.02)
    bed(amb, "uw_amb", U0, U1 + 0.05, 1.0, fin=0.05, fout=0.05, rms=-17); bed(amb, "uw_rumble", U0, U1, 0.6, fin=0.05, fout=0.1)
    bed(amb, "wind_howl", U1, END0 + 4.6, 0.62, off=6.0, fin=0.05, fout=0.6); bed(amb, "lapping", U1, S["kick"] + 4.5, 0.55, fin=0.05)
    bed(amb, "wind_howl", LOOP0, DUR + 0.5, 0.85, off=0.0, fin=0.15, fout=0.01)
    # A: steps on snow, the ice sings, cracks, you drop through
    fxp("snowsteps", 0.0, 0.55, dur=1.95, off=0.4, fade=0.1); put(fx, chirp(3800, 260, 0.9), 0.02, 0.32); put(fx, chirp(4200, 400, 0.7), 1.15, 0.22)
    fxp("lake_imp", 0.6, 0.35); fxp("barks_rev", 0.55, 0.3); fxp("bark", 1.25, 0.18)
    fxp("ice_crack", 1.5, 0.6); fxp("ice_crack_long", 1.62, 0.55, dur=0.9, fade=0.3); fxp("ice_break", 2.18, 0.7); fxp("ice_break2", 2.3, 0.5)
    fxp("impact-bass-1", 2.5, 0.5); fxp("splash_big", 2.48, 0.85); fxp("dive", 2.62, 0.35)
    fxp("bubbles_t", U0 + 0.05, 0.55); fxp("bubbles", U0 + 1.6, 0.4); fxp("heartslow", U0 + 0.4, 0.45)
    # C: surface – the big gasp, slapping, rapid gasps
    fxp("surface", U1 - 0.25, 0.6); fxp("gasp_big", U1 + 0.02, 0.7); fxp("slap", U1 + 0.25, 0.5); fxp("slap", U1 + 1.9, 0.35)
    for k in range(7): put(fx, breathn(0.32, 900, 3000, att=0.15), U1 + 0.9 + k * 0.55, 0.55 if k % 2 == 0 else 0.35); put(fx, breathn(0.3, 500, 1800), U1 + 1.18 + k * 0.55, 0.3)
    fxp("gasp_s", U1 + 1.0, 0.4); fxp("gasp_s", U1 + 2.1, 0.35)
    # D: breathing slows (inhale/exhale pairs, period 0.65 -> 1.7 s)
    tb = S["breathe"] + 0.2
    while tb < S["turn"] - 0.4:
        u = (tb - S["breathe"]) / STEP; per = 0.65 + (1.7 - 0.65) * (u * u * (3 - 2 * u)); put(fx, breathn(per * 0.42, 800, 2600, att=0.4), tb, 0.45); put(fx, breathn(per * 0.5, 400, 1500), tb + per * 0.45, 0.32); tb += per
    # E: turning in the water
    fxp("slap", S["turn"] + 0.4, 0.3); fxp("swish", S["turn"] + 0.5, 0.25); fxp("slap", S["turn"] + 2.2, 0.25)
    # F: grab the edge, push – snap, under, up
    k = KEY["snap"]; fxp("slap", S["snap"] + 0.35, 0.35); put(fx, breathn(0.5, 600, 2000), S["snap"] + 1.1, 0.45); fxp("ice_crack_s", k - 0.45, 0.5); fxp("ice_break", k, 0.85); fxp("ice_crack", k + 0.05, 0.5)
    fxp("impact-bass-2", k, 0.45); fxp("splash_s", k + 0.12, 0.7); fxp("dunk", k + 0.22, 0.6); fxp("bubbles_t", k + 0.3, 0.45); fxp("surface", k + 0.75, 0.5); fxp("gasp_big", k + 0.98, 0.55)
    # G: sinking, the legs, a dunk
    g0 = S["heavy"]; fxp("uw_rumble", g0 + 1.2, 0.45, dur=2.2, fade=0.5); fxp("fs_sub", g0 + 1.6, 0.4); fxp("dunk", g0 + 2.55, 0.55); fxp("bubbles", g0 + 2.6, 0.45); fxp("surface", g0 + 3.15, 0.5); fxp("gasp_big", g0 + 3.35, 0.5)
    # H: the dog barks (in sync with its head)
    for n in range(6):
        lt = 0.224 + 0.898 * n
        if lt < STEP - 0.3 and math.sin(lt * 1.6) > -0.3: fxp("bark" if n % 2 else "barks_rev", S["dog"] + lt - 0.03, 0.45, dur=0.6 if n % 2 == 0 else None, fade=0.15)
    fxp("dog_whine", S["dog"] + 3.1, 0.25, dur=1.2, fade=0.4)
    # I: ten minutes – a ticking clock, shivering breath
    for n in range(9): put(fx, SL.tick(0.5, 1700 if n % 2 else 1300), S["minutes"] + 0.4 + n * 0.5, 0.35)
    for n in range(4): put(fx, breathn(0.7, 500, 1600, att=0.5) * (1 + 0.6 * np.sin(np.arange(int(0.7 * SR)) / SR * 2 * np.pi * 16)), S["minutes"] + 0.3 + n * 1.1, 0.35)
    # J: kicks – a splash on every kick
    for i, kt in enumerate([0.5, 1.05, 1.6, 2.15, 2.7, 3.2, 3.7, 4.2]): fxp("splash_s" if i % 2 else "slap", S["kick"] + kt - 0.02, 0.32 if i % 2 else 0.28, dur=0.6, fade=0.2)
    put(fx, breathn(0.4, 700, 2400), S["kick"] + 1.3, 0.35); put(fx, breathn(0.4, 700, 2400), S["kick"] + 2.9, 0.35)
    # K: sliding: wet scrapes, drips
    for n in range(7): put(fx, scrape(0.28), S["slide"] + 0.05 + n * 0.625, 0.45); put(fx, scrape(0.22), S["slide"] + 0.36 + n * 0.625, 0.35)
    for n in range(10): put(fx, SL.tick(0.25, 2400 + 300 * (n % 3)) * 0.6, S["slide"] + 0.2 + n * 0.41, 0.4)
    # L: silence, then the ice bursts
    c0 = KEY["crack"]; fxp("ice_crack_s", S["crack"] + 0.15, 0.35); put(fx, chirp(3000, 300, 0.8), S["crack"] + 0.5, 0.25)
    fxp("ice_crack_long", c0 - 0.05, 0.85, dur=2.6, fade=0.6); fxp("ice_break2", c0, 0.6); fxp("impact-bass-1", c0, 0.6); fxp("fs_braam", c0 + 0.1, 0.35); put(fx, chirp(4500, 200, 1.1), c0 + 0.2, 0.35)
    # M: rolling – a whoosh and a thud for every half turn
    for n in range(4): fxp("whoosh" if n % 2 else "whoosh2", S["roll"] + 0.2 + n * 0.95, 0.35); put(fx, thump(0.5, 70), S["roll"] + 0.55 + n * 0.95, 0.6)
    fxp("ice_crack_s", S["roll"] + 0.3, 0.3)
    # N: the torch clicks on, distant barking, footsteps on the bank
    fxp("torch_click", S["light"] + 0.15, 0.55); fxp("barks_rev", S["light"] + 1.0, 0.3); fxp("bark", S["light"] + 2.4, 0.2); fxp("snowsteps", S["light"] + 0.6, 0.25, dur=3.5, off=2.0, fade=0.6)
    # O: paws racing over the ice, happy bark, whine
    for n in range(18): put(fx, SL.tick(0.4, 900 + 200 * (n % 3)), S["dog2"] + 0.1 + n * 0.12, 0.25 + 0.03 * n / 18 * 10)
    fxp("dog_play", S["dog2"] + 2.5, 0.5); fxp("dog_whine", S["dog2"] + 3.5, 0.3, dur=1.0, fade=0.4)
    # whooshes on cuts
    for sid, s in SC[2:-1]:
        if sid not in ("snap",): fxp("swish", s - 0.12, 0.18)
    # heartbeat at the shown BPM (gets louder with the BPM), 5.8 s .. end card
    bp = lambda tt: np.interp(tt, [b[0] for b in BPM], [b[1] for b in BPM])
    tb = U0 + 0.3
    while tb < END0 + 3.0:
        v = bp(tb) if tb > 5.8 else 96; g = 0.25 + 0.5 * (v - 110) / 80; put(fx, thump(1.0), tb, g * (0.6 if tb < 5.8 else 1)); tb += 60.0 / v
    # drone: low detuned tension pad that rises with the BPM, opens into a warm chord on the rescue
    tt = np.arange(N) / SR; vv = bp(tt); amp = np.clip((tt - 0.0) / 0.4, 0, 1) * np.clip((DUR - tt) / 0.3, 0, 1)
    f0 = 55 * (1 + 0.06 * (vv - 112) / 80); ph = 2 * np.pi * np.cumsum(f0) / SR
    dr = (np.sin(ph) + 0.6 * np.sin(ph * 1.5 + 0.3 * np.sin(tt * 0.3)) + 0.4 * np.sin(ph * 2.003)) * (0.5 + 0.5 * (vv - 112) / 80)
    warm = np.clip((tt - S["light"] - 1.0) / 2.0, 0, 1) * np.clip((LOOP0 + 0.2 - tt) / 0.6, 0, 1)
    wp = sum(np.sin(2 * np.pi * f * tt) for f in (146.8, 185.0, 220.0, 293.7)) * 0.25
    dark = np.where((tt > S["crack"] + 0.6) & (tt < KEY["crack"]), 0.15, 1.0)   # the silence before the crack
    mus[:] = SL.lp(dr * amp * (1 - warm) * dark, 900) * 0.12 + SL.lp(wp * warm, 1500) * 0.07
    for a, b in [[U0 + 0.02, U1 - 0.05]] + DUNKS: muffle(a, b)
    duckc = np.ones(N); i0, i1 = int((S["crack"] + 0.6) * SR), int(KEY["crack"] * SR); duckc[i0:i1] = 0.25; amb[:] *= SL.lp(duckc, 5)
    mix = amb * 0.8 + fx + mus
    pk = np.max(np.abs(mix)); mix = np.tanh(mix / pk * 1.4) / np.tanh(1.4) * 0.95
    sf.write(os.path.join(HERE, "assets", "audio", "mix.wav"), np.stack([mix, mix], 1).astype(np.float32), SR)
    print("audio written", round(len(mix) / SR, 2), "s")

if "--no-audio" not in sys.argv and "--cover" not in sys.argv: build_audio()
JS = ("work/_engine.js", "work/_people.js", "work/_world.js", "work/_ice.js")
os.makedirs(os.path.join(HERE, "compositions"), exist_ok=True)
for i, sc in enumerate(sp.scenes): sc["e"] = sp.scenes[i + 1]["s"] if i + 1 < len(sp.scenes) else DUR
w = SL.world_file(sp, JS, "--cover" in sys.argv)
for s in sp.scenes: s.pop("e", None)
assert "if (t > DUR - 0.3) {" in w; w = w.replace("if (t > DUR - 0.3) {", "if (false) {")   # loop: no fade to black
open(os.path.join(HERE, "compositions", "world.html"), "w").write(w)
open(os.path.join(HERE, "index.html"), "w").write(SL.index_file(sp))
print("built", DUR, "s:", ", ".join(f"{sid}@{s}" for sid, s in SC))
