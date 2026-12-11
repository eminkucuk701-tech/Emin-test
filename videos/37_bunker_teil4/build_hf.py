"""Folge 37 – "100 Tage im Bunker – Teil 4: Was, wenn du dich jetzt umdrehst?" Same format as Folge 34–36 (the user's reference @simulator_universe, "What if you fell off a cruise ship?"):
strict first-person low-poly 3D, your hands with the torch, a small serif sentence in the lower middle with one red word, a HERZFREQUENZ block at the left that climbs with
the drama, no narrator (only atmosphere, actions, a heartbeat and the whisper from the end of Teil 3), a DRAMATISIERUNG end card with the A/B vote, loop back to frame 0.
Story: Teil 3 ended with "Endlich bist du da." behind you and the vote A Umdrehen / B Rennen – the comments chose A. Facts and sources: POST.md.
Run:  PYTHONPATH=../../pipeline /home/user/venvs/cb/bin/python build_hf.py [--no-audio] [--cover]
"""
import math, os, sys
import numpy as np
import soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, "..", "portfolio", "common"))
import spotlib as SL  # noqa: E402
MB = SL.MB; SR = SL.SR

CAPS = [("eyes", "Am Ende des Gangs: zwei Augen. Sie blinzeln nicht.", "zwei Augen.", "ZWEI AUGEN"),
        ("step", "Sie kommen näher. Schritt für Schritt.", "näher.", "ER KOMMT"),
        ("flicker", "Deine Lampe flackert. Dann wird es schwarz.", "schwarz.", "KEIN LICHT"),
        ("light", "Du schlägst auf die Lampe. Er steht direkt vor dir.", "direkt vor dir.", "VOR DIR"),
        ("man", "Ein alter Mann. Er trägt deine Mütze.", "deine Mütze.", "WER IST DAS?"),
        ("shh", "Er legt den Finger auf die Lippen. Leise.", "Leise.", "PSST"),
        ("kevin", "Kevin krabbelt zu ihm rüber. Als würde er ihn kennen.", "kennen.", "KEVIN?!"),
        ("chalk", "Mit Kreide schreibt er an die Wand: NICHT NACH OBEN.", "NICHT NACH OBEN.", "WARNUNG"),
        ("steps", "Über euch: Schritte. Direkt auf der Luke.", "Schritte.", "OBEN"),
        ("wheel", "Das Rad dreht sich. Jemand will rein.", "will rein.", "DIE LUKE"),
        ("run", "Er packt deinen Arm. Ihr rennt.", "rennt.", "RENNEN"),
        ("door", "Am Ende: eine Stahltür. Daneben tausende Striche.", "tausende Striche.", "NOTAUSSTIEG"),
        ("hatch", "Hinter euch fliegt die Luke auf. Grelles Licht.", "Luke", "SIE KOMMEN")]
TXT = dict(hr="HERZFREQUENZ", series="100 TAGE IM BUNKER · TEIL 4", t1=["Was, wenn du dich", ""], t2=["jetzt umdrehst?", "umdrehst?"], dram="DRAMATISIERUNG · ENDE VON TEIL 4",
           e1="A: Durch die Tür", e2="B: Zurück zum Licht",
           fact="Fakt: Schutzräume bekommen in der Regel einen Notausstieg – einen zweiten Weg nach draußen.",
           q=["A oder B? Die Mehrheit entscheidet Teil 5.", "A oder B?"])
for c in CAPS: assert c[2] in c[1], c

# ---------------------------------------------------------------- timeline: the hook (5.8 s), then one sentence = one shot (4.55 s each, like the reference's pacing)
SC = [("turn", 0.0)]
STEP = 4.55
t = 5.8
for sid, *_ in CAPS: SC.append((sid, round(t, 3))); t += STEP
END0 = round(t, 3); SC.append(("end", END0)); LOOP0 = round(END0 + 4.5, 3); SC.append(("turn", LOOP0)); DUR = round(LOOP0 + 0.5, 3)
S = {sid: s for sid, s in SC[:-1]}
BPM = [[3.0, 154], [3.9, 158], [4.6, 170], [S["eyes"], 168], [S["step"], 174], [S["flicker"], 178], [S["flicker"] + 2.6, 186], [S["light"] + 0.9, 198], [S["man"], 186], [S["shh"], 176],
       [S["kevin"], 162], [S["chalk"], 170], [S["steps"], 178], [S["wheel"], 186], [S["run"], 192], [S["door"], 188], [S["hatch"] + 0.6, 199], [END0, 194], [LOOP0, 190]]


class Spot0:   # what SL.world_file / SL.index_file need (no voice in this format)
    def __init__(self):
        self.here = HERE; self.title = "100 Tage im Bunker – Teil 4 (Folge 37)"; self.dur = DUR; self.last = END0; self.cover_t = 0.4; self.cover = []
        self.scenes, self.ovl, self.quakes, self.punch, self.flashes, self.sfx, self.syn = [], [], [], [], [], [], []
    def captions(self): return []


sp = Spot0()
for i, (sid, s) in enumerate(SC):
    kw = dict(s=s, id=sid, z0=1.0, z1=1.04)
    if i == len(SC) - 1: kw["s"] = LOOP0
    sp.scenes.append(kw)
sp.scenes[-1]["vt0"] = -0.5
sp.consts = dict(cap={c[0]: [c[1], c[2]] for c in CAPS}, st={**{c[0]: c[3] for c in CAPS}, "turn": "HINTER DIR", "end": "SIE KOMMEN"}, txt=TXT, bpm=BPM, hud0=3.0, end0=END0, loop0=LOOP0, title1=2.45, cover="--cover" in sys.argv)
for q in [(0.05, 0.25, 0.3), (1.95, 0.8, 0.5), (3.9, 0.6, 0.4), (S["light"] + 0.6, 0.5, 0.3), (S["light"] + 0.85, 1.0, 0.6), (S["steps"] + 0.45, 0.4, 0.3), (S["steps"] + 1.05, 0.4, 0.3), (S["steps"] + 1.65, 0.5, 0.3),
          (S["steps"] + 2.5, 0.5, 0.3), (S["steps"] + 3.1, 0.6, 0.3), (S["steps"] + 3.7, 0.6, 0.3), (S["wheel"] + 0.5, 0.4, 0.4), (S["hatch"] + 0.55, 1.0, 0.8)]: sp.quakes.append([round(q[0], 3), q[1], q[2]])
for sid, *_ in CAPS: sp.punch.append(round(S[sid] + 0.55, 3))
sp.flashes += [[S["light"] + 0.85, 0.2, "rgba(255,250,240,A)"]]

# ---------------------------------------------------------------- sound: no narrator – the whisper from Teil 3, tunnel drone and drips, steps, the dying torch, the slap, chalk,
# steps on the hatch, the wheel, running, the door, the hatch flying open; a heartbeat at the shown BPM and a drone that rises with it
RNG = np.random.default_rng(37)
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
    HO = S["hatch"] + 0.55   # the hatch flies open
    # the whisper first (the last line of Teil 3), then the place: low drone, drips, distant water
    fxp("whisper", 0.03, 1.0); put(fx, SL.lp(ld("whisper"), 2500) * 0.18, 0.13)
    bed(amb, "fs_rumble", 0.0, DUR + 0.5, 0.9, fin=0.05, fout=0.05, rms=-31); bed(amb, "hum", 0.0, DUR + 0.5, 0.5, fin=0.05, fout=0.05, rms=-36)
    for k in range(30): put(amb, ld("drip") * 0.5, 0.9 + k * 2.17 + RNG.random() * 0.8)
    # A: whip round, the eyes light up
    fxp("fs_whoosh", 1.78, 0.75); fxp("swish", 1.95, 0.5); put(fx, breathn(0.5, 500, 2200, att=0.2), 2.2, 0.6); fxp("gasp_s", 2.3, 0.5)
    fxp("fs_braam", 3.88, 0.6); fxp("fs_sub", 3.88, 0.6); put(fx, boom(0.6, 38), 3.88); fxp("tinnitus", 4.1, 0.18, dur=4.0, fade=1.5)
    # B/C: they stare, then the steps come; you breathe fast
    fxp("breath_scared", S["eyes"] + 0.5, 0.45, dur=4.0, fade=0.5); fxp("fs_hiss", S["eyes"] + 2.4, 0.25, dur=1.6, fade=0.5)
    fxp("fs_steps", S["step"] + 0.1, 0.7, dur=4.4, fade=0.3); fxp("breath_fast", S["step"] + 0.8, 0.4, dur=3.6, fade=0.5)
    # D: the torch flickers and dies – clicks, buzz, then black and silence (only the heart and a breath close to you)
    f0 = S["flicker"]
    for a in (0.35, 0.95, 1.12, 1.7, 1.92, 2.45): fxp("click", f0 + a, 0.6, dur=0.2)
    fxp("flicker", f0 + 0.3, 0.5, dur=2.3, fade=0.2); put(fx, SL.buzz(2.2, 120, 0.25), f0 + 0.3, 0.25); fxp("powerdown", f0 + 2.35, 0.5, dur=0.9, fade=0.3)
    fxp("fs_breath", f0 + 3.0, 0.7, dur=1.5, fade=0.4)
    # E: you slap the torch – light – he is right in front of you
    L0 = S["light"]; fxp("fs_knock", L0 + 0.6, 0.8, dur=0.3); fxp("click", L0 + 0.8, 0.7, dur=0.2)
    fxp("impact-bass-2", L0 + 0.85, 0.9); fxp("fs_braam2", L0 + 0.85, 0.7); put(fx, boom(1.0, 34), L0 + 0.85); fxp("gasp_big", L0 + 0.95, 0.8)
    # F/G: an old man – he raises his hands, breathes, shh
    fxp("swish", S["man"] + 0.2, 0.35); fxp("fs_breath", S["man"] + 1.2, 0.45, dur=2.5, fade=0.5)
    fxp("swish", S["shh"] + 0.25, 0.3); put(fx, shh(1.4), S["shh"] + 1.0, 0.55)
    # H: Kevin crawls over – tiny skitters, a squeak
    for k in range(20): put(fx, SL.tick(0.25, 4200 + 300 * (k % 3)), S["kevin"] + 0.95 + k * 0.11, 0.18)
    fxp("fs_squeak", S["kevin"] + 3.3, 0.25, dur=0.6)
    # I: chalk on concrete
    fxp("fs_chalk", S["chalk"] + 0.3, 0.8, dur=2.3, fade=0.2); fxp("fs_chalk", S["chalk"] + 2.6, 0.8, dur=1.2, fade=0.2); fxp("fs_hitwhoosh" if False else "swish", S["chalk"] + 3.7, 0.3)
    # J: steps on the hatch 20 m above – heavy muffled clanks, grit trickling
    for a in (0.45, 1.05, 1.65, 2.5, 3.1, 3.7): put(fx, SL.lp(ld("fs_metalknock"), 900) * 0.9, S["steps"] + a); put(fx, boom(0.35, 46), S["steps"] + a); put(fx, crunch(0.6, 0.25), S["steps"] + a + 0.05)
    # K: the wheel turns – squeal, ratchet
    fxp("fs_squeal", S["wheel"] + 0.5, 0.7, dur=2.2, fade=0.4); fxp("fs_ratchet", S["wheel"] + 1.2, 0.5, dur=2.5, fade=0.4); fxp("fs_squeal2", S["wheel"] + 2.8, 0.6, dur=1.7, fade=0.4)
    fxp("fs_riser", S["wheel"] + 0.6, 0.35, dur=4.0, fade=0.3)
    # L: run – footsteps, panting, whoosh
    fxp("fs_run", S["run"] + 0.0, 0.85, dur=4.6, fade=0.3); fxp("fs_pant", S["run"] + 0.3, 0.5, dur=4.2, fade=0.4); fxp("whoosh2", S["run"] + 0.05, 0.4)
    # M: the steel door – the lever, the lock; thousands of strokes
    fxp("fs_lock", S["door"] + 0.9, 0.6); fxp("fs_vault", S["door"] + 1.6, 0.4, dur=2.0, fade=0.5); fxp("breath_scared", S["door"] + 1.0, 0.35, dur=3.0, fade=0.5)
    fxp("fs_riser", S["door"] + 1.5, 0.45, dur=3.2, fade=0.1)
    # N: the hatch flies open far behind you – bang, light, a rising tone; someone stands in it
    fxp("fs_whoosh", S["hatch"] + 0.02, 0.5); fxp("fs_hatchbang", HO, 1.0); fxp("fs_slam", HO + 0.02, 0.7); put(fx, boom(1.0, 32), HO); fxp("fs_sub", HO, 0.7)
    fxp("surge", HO + 0.1, 0.45, dur=3.0, fade=1.0); fxp("gasp_big", HO + 0.3, 0.6); fxp("fs_braam2", S["hatch"] + 2.3, 0.45)
    # whooshes on cuts
    for sid, s in SC[1:-1]:
        if sid not in ("light", "end", "door"): fxp("swish", s - 0.12, 0.14)
    # heartbeat at the shown BPM (alone in the black)
    bp = lambda tt: np.interp(tt, [b[0] for b in BPM], [b[1] for b in BPM])
    tb = 0.35
    while tb < LOOP0 + 0.3:
        v = bp(tb); g = 0.25 + 0.5 * (v - 140) / 60; g *= 1.5 if (f0 + 2.6 < tb < S["light"] + 0.85) else 1.0; put(fx, thump(1.0), tb, g); tb += 60.0 / v
    # drone that rises with the BPM; it drops out in the black
    tt = np.arange(N) / SR; vv = bp(tt); amp = np.clip(tt / 0.3, 0, 1) * np.clip((DUR - tt) / 0.3, 0, 1)
    hole = 1 - np.clip((tt - f0 - 2.5) / 0.2, 0, 1) * np.clip((S["light"] + 0.85 - tt) / 0.05, 0, 1)
    f0d = 46 * (1 + 0.06 * (vv - 150) / 50); ph = 2 * np.pi * np.cumsum(f0d) / SR
    dr = (np.sin(ph) + 0.6 * np.sin(ph * 1.5 + 0.3 * np.sin(tt * 0.3)) + 0.4 * np.sin(ph * 2.003)) * (0.45 + 0.55 * np.clip((vv - 150) / 50, 0, 1))
    mus[:] = SL.lp(dr * amp * hole, 800) * 0.12
    amb[:] *= (0.3 + 0.7 * hole)
    mix = amb * 0.9 + outer + fx + mus
    pk = np.max(np.abs(mix)); mix = np.tanh(mix / pk * 1.4) / np.tanh(1.4) * 0.95
    sf.write(os.path.join(HERE, "assets", "audio", "mix.wav"), np.stack([mix, mix], 1).astype(np.float32), SR)
    print("audio written", round(len(mix) / SR, 2), "s")

def shh(d=1.2):   # "psst" – a long shush
    tt = T(d); x = SL.bp(RNG.standard_normal(len(tt)), 2200, 7000); return x * np.minimum(1, tt / 0.08) * np.clip((d - tt) / 0.35, 0, 1) * 0.6

if "--no-audio" not in sys.argv and "--cover" not in sys.argv: build_audio()
elif not os.path.exists(os.path.join(HERE, "assets", "audio", "mix.wav")): sf.write(os.path.join(HERE, "assets", "audio", "mix.wav"), np.zeros((int(DUR * SR), 2), np.float32), SR)
JS = ("work/_engine.js", "work/_people.js", "work/_world.js", "work/_bunker4.js")
os.makedirs(os.path.join(HERE, "compositions"), exist_ok=True)
for i, sc in enumerate(sp.scenes): sc["e"] = sp.scenes[i + 1]["s"] if i + 1 < len(sp.scenes) else DUR
w = SL.world_file(sp, JS, "--cover" in sys.argv)
for s in sp.scenes: s.pop("e", None)
assert "if (t > DUR - 0.3) {" in w; w = w.replace("if (t > DUR - 0.3) {", "if (false) {")   # loop: no fade to black
open(os.path.join(HERE, "compositions", "world.html"), "w").write(w)
open(os.path.join(HERE, "index.html"), "w").write(SL.index_file(sp))
print("built", DUR, "s:", ", ".join(f"{sid}@{s}" for sid, s in SC))
