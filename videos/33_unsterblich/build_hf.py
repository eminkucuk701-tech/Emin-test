"""Folge 33 – „Was, wenn Menschen nicht mehr sterben?" Explainer on the portfolio spot framework (videos/portfolio/common), look of the user's reference
(@simulator_universe, "What if you fell off a cruise ship?"): realistic low-poly 3D world with a moving handheld camera, light, weather, a HUD at the left.
Rules (user prompt 10.12.2026): every sentence = its own scene with its own animation, something new every 2–3 s, the sentence big at the top with the key word coloured,
one font (Crimson Pro), three colours (cream white / signal red / night blue), a still of every scene checked before the render.
Voice: ElevenLabs eleven_v3, Chris. Facts and sources: POST.md.
Run:  PYTHONPATH=../../pipeline /home/user/venvs/cb/bin/python build_hf.py [--no-audio] [--covermode]
"""
import os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, "..", "portfolio", "common"))
import spotlib as SL  # noqa: E402


class Explainer(SL.Spot):
    def captions(self): return []   # no bottom captions: the whole sentence stands at the top (hudSpot in work/_text.js)


sp = Explainer(HERE); sp.title = "Niemand stirbt mehr? (Folge 33)"; sp.endhold = 1.5
L0, L1, wt, we = sp.L0, sp.L1, sp.wt, sp.we
nrm = lambda s: re.sub(r"[^0-9a-zäöüß]", "", s.lower())

# ---- sentence data for the top block: display tokens (digits) mapped onto the spoken words (number words)
SENT, KT = [], {}
for sid, ln in sp.script.items():
    say, show = [w for w in sp.words if w["line"] == sid], ln["show"].split()
    m, j = [], 0
    for i, tok in enumerate(show):
        j = min(j, len(say) - 1); m.append(j)
        if nrm(tok) == nrm(say[j]["src"]): j += 1; continue
        nxt = nrm(show[i + 1]) if i + 1 < len(show) else None
        hit = next((k for k in range(j + 1, min(len(say), j + 6)) if nxt and nrm(say[k]["src"]) == nxt), None)
        j = hit if hit is not None else j + 1
    kt = ln["key"].split()
    kidx = next(list(range(i, i + len(kt))) for i in range(len(show) - len(kt) + 1) if all(nrm(show[i + q]) == nrm(kt[q]) for q in range(len(kt))))
    wts = [round(say[m[i]]["t0"], 3) for i in range(len(show))]
    k0, k1 = kidx[0], kidx[-1] + 1   # a multi-word key ("130 Millionen") becomes one token: never broken across lines, one underline
    toks = show[:k0] + [" ".join(show[k0:k1])] + show[k1:]; wts = wts[:k0 + 1] + wts[k1:]
    SENT.append(dict(id=sid, toks=toks, key=[i == k0 for i in range(len(toks))], wt=wts))
    KT[sid] = wts[k0]
SI = {s["id"]: i for i, s in enumerate(SENT)}
sp.consts = {"sent": SENT, "cover": "--covermode" in sys.argv}   # --covermode: frame with the thumbnail title instead of the sentence

# ---- scenes: one per sentence
SC = [("s01", "ecg", {}), ("s02", "ward", {}), ("s03", "brief", {}), ("s04", "party", {}), ("s05", "bestatter", {}), ("s06", "jahr", dict(p=wt("s06", "Dann"))),
      ("s07", "altern", {}), ("s08", "babys", {}), ("s09", "niemand", {}), ("s10", "erde", {}), ("s11", "klinik", {}), ("s12", "krank", {}), ("s13", "wohnung", {}),
      ("s14", "rentner", {}), ("s15", "kasse", {}), ("s16", "oma", {}), ("s17", "rente85", {}), ("s18", "du", {}), ("s19", "ewig", {}), ("s20", "qualle", {}),
      ("s21", "jung", {}), ("s22", "cta", dict(j=wt("s22", "Ja"), n=wt("s22", "nein?")))]
for n, (sid, fn, kw) in enumerate(SC):
    kw = dict(kw); kw.setdefault("k", KT[sid])
    sp.scene(0.0 if n == 0 else L0(sid) - 0.1, fn, si=SI[sid], **kw)
LOOP = round(sp.last + 0.55, 3)   # loop back to frame 0: the monitor beats, slows and flatlines (ASYSTOLIE) – exactly frame 0
VT0 = -(sp.dur - LOOP)
sp.scene(LOOP, "ecg", si=0, dim=1, vt0=VT0, k=LOOP + 0.3)
S = {s["id"]: s for s in sp.scenes[:-1]}
for s in sp.scenes[:-1]: sp.hit(s["k"])

# ---- sound: real CC0 ambience under every 3D scene, one effect per visible action, synthesized monitor beeps in sync with the ECG trace.
#      Nothing before the first word (voice starts at 0.09 s). spotlib ducks everything under the voice and keeps the bed >= 11 dB below it.
import math  # noqa: E402
import numpy as np  # noqa: E402
sc = lambda i: S[i]["s"]
kk = lambda i: S[i]["k"]
M32 = 0xFFFFFFFF
def rnd(i):   # port of rnd() in _prims.js (integer hash), to place sounds exactly on the random visual events
    x = ((i & M32) ^ 0x9E3779B9) & M32; x = ((x ^ (x >> 16)) * 0x85EBCA6B) & M32; x = ((x ^ (x >> 13)) * 0xC2B2AE35) & M32; x ^= x >> 16; return x / 4294967296
sp.music.append(("war_around_us_cc0.mp3", 25.0, 0.09, sc("jahr") + 0.6 - 0.09, 0.40))                       # Tag 1: the world celebrates
sp.music.append(("suspense1.mp3", 0.0, sc("jahr") - 0.1, sc("du") - sc("jahr") + 0.6, 0.40))               # ten years later: it tips over
sp.music.append(("suspense3.mp3", 4.0, sc("du") - 0.1, sc("qualle") - sc("du") + 0.6, 0.44))               # and who pays? you. forever.
sp.music.append(("war_around_us_cc0.mp3", 50.0, sc("qualle") - 0.1, LOOP + 0.3 - sc("qualle") + 0.1, 0.36))   # fades out into the flatline of the loop  # wonder: the immortal jellyfish
def bed(f, t0, t1, g, off=0.0, fin=0.2, fout=0.3):   # looped ambience, levelled to -19 dBFS RMS, soft edges
    def mk():
        x = SL.MB.load(os.path.join(HERE, "assets", "sfx", f + ".mp3")).astype(np.float64); x = x[int(off * SL.SR) % max(1, len(x) - SL.SR):]
        need = int((t1 - t0) * SL.SR); seg = x.copy(); cf = int(0.3 * SL.SR)
        while len(seg) < need: seg = np.concatenate([seg[:-cf], seg[-cf:] * np.linspace(1, 0, cf) + x[:cf] * np.linspace(0, 1, cf), x[cf:]])
        seg = seg[:need]; seg *= 10 ** (-19 / 20) / (np.sqrt(np.mean(seg ** 2)) + 1e-9)
        fi, fo = max(1, int(fin * SL.SR)), max(1, int(fout * SL.SR)); seg[:fi] *= np.linspace(0, 1, fi); seg[-fo:] *= np.linspace(1, 0, fo); return seg
    sp.synth(mk, t0, g)
def tone(d, f=960.0, a=0.2, att=0.004, rel=0.05):   # patient-monitor tone
    n = int(d * SL.SR); tt = np.arange(n) / SL.SR; x = a * (np.sin(2 * np.pi * f * tt) + 0.12 * np.sin(4 * np.pi * f * tt))
    return x * np.minimum(1, tt / att) * np.clip((d - tt) / rel, 0, 1)
beep = lambda t0, g=1.0: sp.synth(lambda: tone(0.12, rel=0.07), t0, g)
flat = lambda t0, t1, g=1.0, rel=0.08: sp.synth(lambda: tone(t1 - t0, a=0.15, rel=rel), t0, g)
for i, s in enumerate(sp.scenes[1:-1]):
    if s["id"] != "qualle": sp.fx(("whoosh", "whoosh2", "swish")[i % 3], s["s"] - 0.16, 0.24)
# s01 frame 0: flatline + alarm; the line comes back on "kein Mensch", whip pan, the patient sits up, the light flickers on
flat(0.09, 0.9, 0.9); beep(0.95); beep(1.783, 0.8)
sp.fx("whoosh2", 1.18, 0.3); sp.fx("switch", 1.36, 0.5); sp.fx("switch", 1.44, 0.4); sp.fx("creak", 1.3, 0.3)
bed("rainbed", 0.09, sc("brief") + 0.1, 0.35, fin=0.05); bed("hum", 1.4, sc("brief") + 0.1, 0.45)
# s02 the long ward: row by row patients sit up, the ceiling lights switch on
bed("amb_crowd", sc("ward") + 0.35, sc("brief") + 0.1, 0.45, off=6.0, fin=1.2)
for i in range(13): sp.fx("switch", sc("ward") + 0.4 + i * 0.2, 0.32 if i % 2 else 0.4)
sp.fx("impact-bass-1", kk("ward") + 0.05, 0.4, dur=0.9, fade=0.6)
# s03 your hallway at night: the letter comes through the slot
bed("amb_citynight", sc("brief"), sc("party") + 0.1, 0.35); sp.fx("letterbox", sc("brief") + 0.1, 0.55); sp.fx("fs_steps", sc("brief") + 1.4, 0.3)
sp.fx("heartslow", kk("brief") + 0.1, 0.35); sp.fx("fs_braam", kk("brief") + 0.4, 0.25)
# s04 day 1: the whole world celebrates – fireworks and a cheering street
bed("crowdcheer_t", sc("party"), sc("bestatter") + 0.1, 0.6, fin=0.1, fout=0.4); sp.fx("kidscheer_t", sc("party") + 0.3, 0.25, dur=2.2, fade=0.6)
for j, (t0, x, y, z) in enumerate(((0.05, -6, 19, -34), (0.4, 7, 23, -42), (0.75, -2, 26, -50), (1.05, 9, 18, -30), (1.35, -9, 22, -40), (1.6, 3, 28, -55), (1.85, -5, 20, -36), (2.1, 6, 24, -46))):
    if t0 > 0.3: sp.fx("fw_mortar", sc("party") + t0 - 0.45, 0.18, dur=0.5, fade=0.2)
    sp.fx(("fw_crackle", "fw_burst_t")[j % 2], sc("party") + t0 - 0.1, 0.32, dur=1.4, fade=0.5)
# s05 the undertaker on holiday: summer street, the URLAUB sign swings
bed("cicadas", sc("bestatter"), sc("jahr") + 0.1, 0.4); bed("birds", sc("bestatter"), sc("jahr") + 0.1, 0.45, off=3.0)
sp.fx("creak", sc("bestatter") + 0.05, 0.35); sp.fx("creak", kk("bestatter") - 0.08, 0.3); sp.fx("ding1", sc("bestatter") + 0.55, 0.12)
# s06 fast-forward ten years
bed("amb_city", sc("jahr"), S["jahr"]["p"] + 0.1, 0.4, off=4.0); bed("birds", sc("jahr"), S["jahr"]["p"], 0.35)
sp.fx("rewind_t", S["jahr"]["p"] - 0.02, 0.28, dur=2.0, fade=0.6); sp.fx("vhs", S["jahr"]["p"], 0.3); sp.fx("clockfast", S["jahr"]["p"] + 0.1, 0.3)
bed("wind", S["jahr"]["p"], sc("altern") + 0.1, 0.4, off=5.0)
# s07 the mirror: every flicker of the light makes him ten years older
bed("hum", sc("altern") - 0.1, sc("babys") + 0.1, 0.4, off=2.0); bed("drip", sc("altern"), sc("babys"), 0.3)
for a, _ in ((0.95, 40), (1.45, 50), (1.95, 60), (2.45, 70), (2.95, 80), (3.3, 95)): sp.fx("switch", sc("altern") + a, 0.45); sp.fx("clocktick", sc("altern") + a + 0.02, 0.3, dur=0.15)
# s08 the maternity ward: one cot after another gets a newborn
bed("hum", sc("babys") - 0.1, sc("niemand") + 0.1, 0.35, off=5.0); sp.fx("baby_cry_t", sc("babys") + 0.3, 0.32); sp.fx("baby_cry_t", sc("babys") + 1.7, 0.26)
births = sorted(0.2 + 2.5 * ((r * 7 + c + rnd((r * 7 + c) * 3) * 6) / 111) ** 0.62 for r in range(15) for c in range(7))
last = -1
for b in births:
    if b - last >= 0.11: sp.fx("pop", sc("babys") + b - 0.1, 0.22); last = b
# s09 nobody leaves: the exit sign dies on "niemand"
bed("amb_crowd", sc("niemand") - 0.1, sc("erde") + 0.1, 0.55, off=14.0); sp.fx("switch", kk("niemand") + 0.06, 0.55); sp.fx("fs_sub", kk("niemand") + 0.08, 0.4)
# s10 the Earth at night
bed("space_drone_t", sc("erde") - 0.1, sc("klinik") + 0.1, 0.6); sp.fx("impact-bass-2", kk("erde") + 0.05, 0.4, dur=0.9, fade=0.6)
# s11 the emergency room overflows
bed("rainbed", sc("klinik") - 0.1, sc("krank") + 0.1, 0.75); sp.fx("fs_siren", sc("klinik"), 0.28, dur=2.0, fade=0.6); sp.fx("thunder", sc("klinik") + 0.4, 0.35); sp.fx("honk", sc("klinik") + 1.3, 0.18)
# s12 the sick stay sick – for decades (time-lapse); the monitor keeps beating (64 /min, global time)
FF = kk("krank") - 1.1
bed("hum", sc("krank") - 0.1, sc("wohnung") + 0.1, 0.4, off=1.0); bed("rainbed", sc("krank") - 0.1, FF + 0.2, 0.4, off=2.0)
for nb in range(200):
    tb = (nb + 0.315) * 0.9375
    if sc("krank") + 0.05 < tb < sc("wohnung") - 0.1: beep(tb, 0.55)
sp.fx("clockfast", FF, 0.35); sp.fx("vhs", FF, 0.25); sp.fx("rewind_t", FF - 0.02, 0.2, dur=1.4, fade=0.5)
# s13 the dream flat: a queue, the old tenant waves – BELEGT
bed("amb_city", sc("wohnung") - 0.1, sc("rentner") + 0.1, 0.45, off=10.0); bed("birds", sc("wohnung"), sc("rentner"), 0.35, off=6.0); bed("amb_crowd", sc("wohnung"), sc("rentner"), 0.3, off=30.0)
sp.fx("stamp", kk("wohnung") - 0.03, 0.38); sp.fx("impact-bass-1", kk("wohnung") + 0.05, 0.3, dur=0.9, fade=0.6)
# s14 21 million pensioners on a market square
bed("amb_crowd", sc("rentner") - 0.1, sc("kasse") + 0.1, 0.6, off=20.0); bed("birds", sc("rentner"), sc("kasse"), 0.35, off=9.0); bed("fountain", sc("rentner"), sc("kasse"), 0.3)
sp.fx("impact-bass-1", kk("rentner") + 0.05, 0.4, dur=0.9, fade=0.6)
# s15 the pension counter: the queue never ends
bed("hum", sc("kasse") - 0.1, sc("oma") + 0.1, 0.4, off=4.0); bed("amb_crowd", sc("kasse"), sc("oma"), 0.35, off=40.0)
for q in range(1, 6): sp.fx("ding1", sc("kasse") + q * 0.62, 0.16)
# s16 Oma's 150th birthday
bed("amb_crowd", sc("oma") - 0.1, sc("rente85") + 0.1, 0.35, off=50.0); sp.fx("popper", kk("oma") - 0.03, 0.3); sp.fx("kidscheer_t", kk("oma") + 0.1, 0.32, dur=2.4, fade=0.8)
# s17 85 years of pension: the letters pile up
bed("clocktick", sc("rente85"), sc("du") + 0.1, 0.35)
for q in range(6): sp.fx(("fs_paper", "pageflip")[q % 2], sc("rente85") + 0.2 + q * 0.45, 0.22)
# s18 and who pays? you.
bed("hum", sc("du") - 0.1, sc("ewig") + 0.1, 0.4, off=6.0); sp.fx("fs_paper", sc("du") + 0.1, 0.3); bed("heartbeat", kk("du") - 0.03, sc("ewig") + 0.1, 0.6)
sp.fx("impact-bass-2", kk("du") + 0.02, 0.4, dur=0.9, fade=0.6); sp.fx("fs_braam", kk("du") + 0.4, 0.28); sp.fx("tinnitus", kk("du") + 0.3, 0.1, dur=1.0, fade=0.5)
# s19 every month, forever: calendar pages tear off faster and faster
lastr, q = -1, 0
for k in range(400):
    tk = math.log(k + 2) / 2.55
    if tk > kk("ewig") - sc("ewig") + 0.2: break
    if tk - lastr >= 0.07: sp.fx(("rip1", "rip2")[q % 2], sc("ewig") + tk - (0.25 if q % 2 == 0 else 0.05), 0.4 if q % 2 == 0 else 0.25, dur=0.5, fade=0.2); lastr, q = tk, q + 1
sp.fx("impact-bass-1", kk("ewig") + 0.05, 0.4, dur=0.9, fade=0.6); sp.fx("sparkle", kk("ewig") + 0.5, 0.25)
# s20–s21 deep water: the immortal jellyfish, it grows old, sinks, rewinds – young again
sp.fx("fs_splash", S["qualle"]["s"] - 0.23, 0.3); bed("underwater", sc("qualle") - 0.05, sc("cta") + 0.1, 0.7); sp.fx("bubbles_t", sc("qualle") + 0.15, 0.3)
bed("space_drone_t", sc("qualle"), sc("cta") + 0.1, 0.3, off=6.0); sp.fx("sparkle", kk("qualle") + 0.3, 0.25)
sp.fx("bubbles_t", sc("jung") + 0.2, 0.22); sp.fx("rewind_t", kk("jung") - 0.77, 0.3, dur=0.85, fade=0.2); sp.fx("vhs", kk("jung") - 0.75, 0.25); sp.fx("fs_achieve", kk("jung") + 0.1, 0.3)
# s22 the empty bed, the hourglass runs up; yes or no – then the monitor slows into the flatline of frame 0
bed("rainbed", sc("cta") - 0.1, sp.dur, 0.4, off=4.0, fout=0.02); bed("hum", sc("cta") - 0.1, sp.dur, 0.35, off=3.0, fout=0.02)
for nb in range(80):
    tb = nb + 0.315
    if sc("cta") + 0.1 < tb < LOOP - 0.1: beep(tb, 0.6)
sp.fx("impact-bass-1", S["cta"]["j"] + 0.05, 0.3, dur=0.9, fade=0.6); sp.fx("impact-bass-1", S["cta"]["n"] + 0.05, 0.3, dur=0.9, fade=0.6); sp.fx("switch", S["cta"]["n"] + 0.02, 0.4)
sp.fx("whoosh2", LOOP - 0.16, 0.22)
for vb in (-1.55, -0.7168):
    if vb > VT0 + 0.02: beep(LOOP + vb - VT0, 0.45)
flat(LOOP - 0.55 - VT0, sp.dur, 0.38, rel=0.01)   # runs to the last frame and continues in frame 0

JS = ("work/_engine.js", "work/_people.js", "work/_world.js", "work/_sets.js", "work/_sets2.js", "work/_sets3.js", "work/_scenes.js", "work/_scenes2.js", "work/_scenes3.js", "work/_text.js")
SL.build(sp, js_files=JS)
wf = os.path.join(HERE, "compositions", "world.html"); h = open(wf).read()   # no fade to black at the end: the last frame loops into frame 0
assert "if (t > DUR - 0.3) {" in h; open(wf, "w").write(h.replace("if (t > DUR - 0.3) {", "if (false) {"))
print("key words:", {k: round(v, 2) for k, v in KT.items()}, "LOOP", LOOP, "dur", sp.dur)
