"""Folge 31 – „Was, wenn es zu viele Menschen gibt?" Explainer built on the portfolio spot framework (videos/portfolio/common).
Rules (user prompt): every sentence = its own scene with its own animation, something new every 2–3 s, the sentence big at the top
with the key word coloured, one font (Montserrat), three colours (night blue / cream white / signal yellow), a still of every scene checked before the render.
Voice: ElevenLabs eleven_v3, Chris. Facts and sources: POST.md.
Run:  PYTHONPATH=../../pipeline /home/user/venvs/cb/bin/python build_hf.py [--no-audio]
"""
import os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, "..", "portfolio", "common"))
import spotlib as SL  # noqa: E402


class Explainer(SL.Spot):
    def captions(self): return []   # no bottom captions: the whole sentence stands at the top (hudSpot in work/_scenes.js)


sp = Explainer(HERE); sp.title = "Zu viele Menschen? (Folge 31)"; sp.endhold = 1.5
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
    k0, k1 = kidx[0], kidx[-1] + 1   # a multi-word key ("8 Milliarden") becomes one token: never broken across lines, one underline
    toks = show[:k0] + [" ".join(show[k0:k1])] + show[k1:]; wts = wts[:k0 + 1] + wts[k1:]
    SENT.append(dict(id=sid, toks=toks, key=[i == k0 for i in range(len(toks))], wt=wts))
    KT[sid] = wts[k0]
SI = {s["id"]: i for i, s in enumerate(SENT)}
sp.consts = {"sent": SENT, "cover": "--covermode" in sys.argv}   # --covermode: frame with the thumbnail title instead of the sentence

# ---- scenes: one per sentence
SC = [("s01", "island", dict(z0=1.0, z1=1.02)), ("s02", "korsika", dict(kopf=wt("s02", "Kopf"), z0=1.0, z1=1.0)), ("s04", "mehr", dict(z0=1.0, z1=1.03)), ("s05", "acht", {}), ("s06", "babys", {}),
      ("s07", "sterben", dict(w=wt("s07", "sterben."))), ("s08", "jahr", dict(j=wt("s08", "Jahr."))), ("s09", "essen", {}), ("s10", "hunger", {}), ("s11", "muell", {}), ("s12", "wasser", {}),
      ("s13", "trink", dict(k=wt("s13", "vierte"), w=wt("s13", "Trinkwasser"))), ("s14", "erde", {}), ("s15", "erden", {}), ("s16", "juli", {}), ("s17", "kurve", dict(z0=1.0, z1=1.03)),
      ("s18", "frage", dict(z0=1.0, z1=1.06)), ("s19", "schrumpf", {}), ("s20", "kinder", dict(b=wt("s20", "Neunzehnhundertneunzig"))), ("s21", "zahl", {}),
      ("s22", "teilen", dict(v=wt("s22", "verbrauchen"))), ("s23", "voll", {})]
for n, (sid, fn, kw) in enumerate(SC):
    kw = dict(kw); kw.setdefault("k", KT[sid])
    sp.scene(0.0 if n == 0 else L0(sid) - 0.1, fn, si=SI[sid], **kw)
LOOP = round(sp.last + 0.55, 3)   # loop back to frame 0: the island fly-in, sentence 1 not yet spoken
sp.scene(LOOP, "island", si=0, dim=1, vt0=-(sp.dur - LOOP), z0=1.0, z1=1.0)
S = {s["id"]: s for s in sp.scenes[:-1]}
for s in sp.scenes[:-1]: sp.hit(s["k"])
sp.quake(L0("s09") - 0.05, 0.25, 0.3); sp.quake(L0("s12") - 0.05, 0.25, 0.3); sp.quake(L0("s14") - 0.05, 0.25, 0.3)
sp.quake(L0("s18"), 0.5, 0.45); sp.quake(S["voll"]["k"] + 0.1, 0.8, 0.45); sp.quake(S["zahl"]["k"] + 0.1, 0.35, 0.3)
sp.flash(S["voll"]["k"] + 0.1, 0.35, "rgba(255,200,61,A)")

# ---- sound: music bed + real CC0 ambience under every 3D scene + one effect per visible action (never a broadband hit on a key word)
import numpy as np  # noqa: E402
A, B = L0("s18") - 0.05, L0("s19") - 0.15   # deliberate silence before the twist: music fades out, comes back on "schrumpfen"
sp.music.append(("war_around_us_cc0.mp3", 25.0, 0.0, A, 0.42)); sp.music.append(("war_around_us_cc0.mp3", 25.0 + B, B, sp.dur - B, 0.46))
def bed(f, t0, t1, g, off=0.0, fin=0.2, fout=0.3):   # looped ambience, levelled to -19 dBFS RMS, soft edges
    def mk():
        x = SL.MB.load(os.path.join(HERE, "assets", "sfx", f + ".mp3")).astype(np.float64); x = x[int(off * SL.SR) % max(1, len(x) - SL.SR):]
        need = int((t1 - t0) * SL.SR); seg = x.copy(); cf = int(0.3 * SL.SR)
        while len(seg) < need: seg = np.concatenate([seg[:-cf], seg[-cf:] * np.linspace(1, 0, cf) + x[:cf] * np.linspace(0, 1, cf), x[cf:]])
        seg = seg[:need]; seg *= 10 ** (-19 / 20) / (np.sqrt(np.mean(seg ** 2)) + 1e-9)
        fi, fo = max(1, int(fin * SL.SR)), max(1, int(fout * SL.SR)); seg[:fi] *= np.linspace(0, 1, fi); seg[-fo:] *= np.linspace(1, 0, fo); return seg
    sp.synth(mk, t0, g)
for i, s in enumerate(sp.scenes[1:]): sp.fx(("whoosh", "whoosh2", "swish")[i % 3], s["s"] - 0.16, 0.26)
sp.fx("fs_riserhit", -0.2, 0.35); sp.fx("fs_whoosh", 0.0, 0.35)
bed("waves", 0.0, S["korsika"]["s"] + 0.2, 0.9, fin=0.02)                        # island in the sea
for k in range(14): sp.synth(lambda k=k: SL.tick(0.5, 1500 + 90 * (k % 5)), 0.35 + k * 0.11, 0.5)   # people landing on the island
bed("amb_crowd", S["korsika"]["s"] - 0.1, S["acht"]["s"] + 0.15, 0.95)           # shoulder to shoulder, then the crowd doubles
sp.fx("shutter", S["korsika"]["k"] - 0.3, 0.3); sp.fx("fs_sparkle", S["korsika"]["k"] + 0.75, 0.3)
for g in range(1, 10): sp.fx("pop", S["mehr"]["s"] + g * 0.2, 0.18 + 0.02 * g)
bed("amb_city", S["acht"]["s"] - 0.1, S["babys"]["s"] + 0.1, 0.9)                 # scramble crossing
for k in range(20): sp.synth(lambda k=k: SL.tick(0.45, 2200), S["acht"]["s"] + 0.1 + k * 0.08, 0.4)
sp.fx("fs_achieve", S["acht"]["k"] + 0.55, 0.28)
sp.fx("baby_cry", S["babys"]["s"] + 0.25, 0.22); sp.fx("baby_cry", S["babys"]["s"] + 1.55, 0.16)   # maternity ward
for k in range(5): sp.fx("clocktick", S["babys"]["s"] + k * 0.5, 0.3)
for k in range(10): sp.fx("fs_pop", S["babys"]["s"] + 0.1 + k * 0.25, 0.2)
bed("rainbed", S["sterben"]["s"] - 0.1, S["jahr"]["s"] + 0.1, 0.75)               # rain on the window, candles go out
sp.fx("candle_out", S["sterben"]["w"] + 0.03, 0.45); sp.fx("candle_out2", S["sterben"]["w"] + 0.43, 0.4)
bed("amb_city", S["jahr"]["s"] - 0.1, S["essen"]["s"] + 0.1, 0.8, off=9.0)       # time-lapse city
for k in range(12): sp.synth(lambda k=k: SL.tick(0.4, 1800), S["jahr"]["s"] + 0.05 + k * 0.12, 0.4)
sp.fx("stamp", S["jahr"]["j"] + 0.02, 0.4)
bed("wind", S["essen"]["s"] - 0.1, S["hunger"]["s"] + 0.1, 0.85); sp.fx("chime", S["essen"]["s"] + 0.08, 0.3)   # wheat field
bed("rainbed", S["hunger"]["s"] - 0.1, S["muell"]["s"] + 0.1, 1.1, off=1.5); bed("amb_crowd", S["hunger"]["s"], S["muell"]["s"], 0.3, off=20.0)   # queue in the rain
bed("amb_citynight", S["muell"]["s"] - 0.1, S["wasser"]["s"] + 0.1, 0.85)          # alley behind the supermarket
sp.fx("swish", S["muell"]["k"] + 0.12, 0.35); sp.fx("fs_slam", S["muell"]["k"] + 0.62, 0.35)
sp.fx("drip", S["wasser"]["s"] + 0.2, 0.4); sp.fx("fs_splash", S["wasser"]["s"] + 0.95, 0.32); sp.fx("bubbles", S["wasser"]["s"] + 1.0, 0.45, fade=0.3)
bed("cicadas", S["trink"]["s"] - 0.1, S["erde"]["s"] + 0.1, 0.8)                   # village pump in the heat
sp.fx("pour", S["trink"]["s"] + 0.25, 0.35); sp.fx("pour", S["trink"]["s"] + 1.35, 0.3); sp.fx("ding1", S["trink"]["w"] + 0.35, 0.26)
bed("space_drone", S["erde"]["s"] - 0.1, S["juli"]["s"] + 0.1, 0.8)               # the planet from space
sp.fx("chime", S["erde"]["s"] + 0.08, 0.3); sp.fx("fs_sparkle", S["erden"]["k"] + 0.1, 0.35)
bed("birds", S["juli"]["s"] - 0.1, S["juli"]["k"] + 0.4, 0.7); bed("chainsaw", S["juli"]["s"] + 0.1, S["juli"]["k"] - 0.1, 0.22)   # the forest falls
for i, d in enumerate((0.55, 1.3, 1.95)): sp.fx("treefall%d" % (i + 1), S["juli"]["s"] + d, 0.38, dur=2.2, fade=0.6)
for k in range(10): sp.synth(lambda k=k: SL.tick(0.35, 1400), S["juli"]["s"] + 0.15 + k * 0.15, 0.35)
sp.fx("impact-bass-1", S["juli"]["k"] + 0.25, 0.5)
bed("amb_crowd", S["kurve"]["s"] - 0.1, S["frage"]["s"], 0.55, off=31.0); bed("rainbed", S["kurve"]["s"] - 0.1, S["frage"]["s"], 0.35)
sp.fx("riser", S["kurve"]["s"] - 0.1, 0.32, dur=S["kurve"]["k"] - S["kurve"]["s"] + 0.3, fade=0.1); sp.fx("riserhit", S["kurve"]["k"] + 0.3, 0.3); sp.fx("fs_pop", S["kurve"]["k"] + 1.0, 0.3)
sp.fx("subdrop", L0("s18") - 0.05, 0.55); sp.fx("heartbeat", L0("s18") + 0.3, 0.35)   # frozen world: only the heartbeat
bed("amb_crowd", S["schrumpf"]["s"], S["kinder"]["s"] + 0.1, 0.45, off=12.0, fin=0.4)
sp.fx("fs_whoosh", S["schrumpf"]["s"] + 0.05, 0.3); sp.fx("subdrop", S["schrumpf"]["k"] + 0.35, 0.4)
bed("birds", S["kinder"]["s"] - 0.1, S["zahl"]["s"] + 0.1, 0.6, off=3.0)          # families in the garden
for k in range(4): sp.fx("fs_pop", S["kinder"]["s"] + 0.15 + k * 0.1, 0.26)
for k in range(5): sp.fx("fs_pop", S["kinder"]["b"] + k * 0.1, 0.26)
bed("waves", S["zahl"]["s"] - 0.1, S["teilen"]["s"] + 0.1, 0.75, off=3.0); sp.fx("fs_slam", S["zahl"]["k"] + 0.12, 0.38)
bed("amb_crowd", S["teilen"]["s"] - 0.1, S["voll"]["s"] + 0.1, 0.45, off=40.0)   # the long shared table
sp.fx("fs_pop", S["teilen"]["v"] + 0.05, 0.3); sp.fx("fs_sparkle", S["teilen"]["k"] + 0.15, 0.4)
bed("space_drone", S["voll"]["s"] - 0.1, LOOP + 0.1, 0.8, off=6.0)
sp.fx("stamp", S["voll"]["k"] + 0.08, 0.55); sp.fx("impact-bass-2", S["voll"]["k"] + 0.1, 0.45)
sp.fx("fs_riserhit", LOOP - 0.1, 0.3); bed("waves", LOOP - 0.1, sp.dur, 0.9, fout=0.02)   # back to the island: loops into frame 0
JS = ("work/_engine.js", "work/_people.js", "work/_sets.js", "work/_world.js", "work/_scenes.js", "work/_text.js")   # v2: low-poly 3D world with people + text/HUD layer
SL.build(sp, js_files=JS)
wf = os.path.join(HERE, "compositions", "world.html"); h = open(wf).read()   # no fade to black at the end: the last frame loops into frame 0
assert "if (t > DUR - 0.3) {" in h; open(wf, "w").write(h.replace("if (t > DUR - 0.3) {", "if (false) {"))
print("key words:", {k: round(v, 2) for k, v in KT.items()})
