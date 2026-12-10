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
SC = [("s01", "island", dict(z0=1.14, z1=1.0)), ("s02", "korsika", dict(kopf=wt("s02", "Kopf"))), ("s04", "mehr", dict(z0=1.0, z1=1.08)), ("s05", "acht", {}), ("s06", "babys", {}),
      ("s07", "sterben", {}), ("s08", "jahr", dict(j=wt("s08", "Jahr."))), ("s09", "essen", {}), ("s10", "hunger", {}), ("s11", "muell", {}), ("s12", "wasser", {}),
      ("s13", "trink", dict(k=wt("s13", "vierte"), w=wt("s13", "Trinkwasser"))), ("s14", "erde", {}), ("s15", "erden", {}), ("s16", "juli", {}), ("s17", "kurve", dict(z0=1.0, z1=1.04)),
      ("s18", "frage", dict(z0=1.0, z1=1.1)), ("s19", "schrumpf", {}), ("s20", "kinder", dict(b=wt("s20", "Neunzehnhundertneunzig"))), ("s21", "zahl", {}),
      ("s22", "teilen", dict(v=wt("s22", "verbrauchen"))), ("s23", "voll", {})]
for n, (sid, fn, kw) in enumerate(SC):
    kw = dict(kw); kw.setdefault("k", KT[sid])
    sp.scene(0.0 if n == 0 else L0(sid) - 0.1, fn, si=SI[sid], **kw)
LOOP = round(sp.last + 0.55, 3)   # loop back to frame 0: the island fly-in, sentence 1 not yet spoken
sp.scene(LOOP, "island", si=0, dim=1, vt0=-(sp.dur - LOOP), z0=1.08, z1=1.14)
S = {s["id"]: s for s in sp.scenes[:-1]}
for s in sp.scenes[:-1]: sp.hit(s["k"])
sp.quake(L0("s09") - 0.05, 0.25, 0.3); sp.quake(L0("s12") - 0.05, 0.25, 0.3); sp.quake(L0("s14") - 0.05, 0.25, 0.3)
sp.quake(L0("s18"), 0.5, 0.45); sp.quake(S["voll"]["k"] + 0.1, 0.8, 0.45); sp.quake(S["zahl"]["k"] + 0.1, 0.35, 0.3)
sp.flash(S["voll"]["k"] + 0.1, 0.35, "rgba(255,200,61,A)")

# ---- sound: music bed + one effect per visible action (never a broadband hit on a key word)
A, B = L0("s18") - 0.05, L0("s19") - 0.15   # deliberate silence before the twist: music fades out, comes back on "schrumpfen"
sp.music.append(("war_around_us_cc0.mp3", 25.0, 0.0, A, 0.42)); sp.music.append(("war_around_us_cc0.mp3", 25.0 + B, B, sp.dur - B, 0.46))
for i, s in enumerate(sp.scenes[1:]): sp.fx(("whoosh", "whoosh2", "swish")[i % 3], s["s"] - 0.16, 0.3)
sp.fx("fs_riserhit", -0.2, 0.35); sp.fx("fs_whoosh", 0.0, 0.35)
for k in range(14): sp.synth(lambda k=k: SL.tick(0.5, 1500 + 90 * (k % 5)), 0.35 + k * 0.11, 0.6)   # people landing on the island
sp.fx("shutter", S["korsika"]["k"] - 0.3, 0.35); sp.fx("fs_sparkle", S["korsika"]["k"] + 0.75, 0.35)
for g in range(1, 10): sp.fx("pop", S["mehr"]["s"] + g * 0.2, 0.22 + 0.02 * g)
for k in range(20): sp.synth(lambda k=k: SL.tick(0.45, 2200), S["acht"]["s"] + 0.1 + k * 0.08, 0.5)
sp.fx("fs_achieve", S["acht"]["k"] + 0.55, 0.3)
for k in range(6): sp.fx("clocktick", S["babys"]["s"] + k * 0.5, 0.35)
for k in range(9): sp.fx("fs_pop", S["babys"]["s"] + 0.05 + k * 0.25, 0.3)
sp.fx("puff", S["sterben"]["k"] + 0.25, 0.45); sp.fx("ding1", S["sterben"]["k"] + 0.5, 0.3)
for k in range(12): sp.synth(lambda k=k: SL.tick(0.4, 1800), S["jahr"]["s"] + 0.05 + k * 0.12, 0.5)
sp.fx("fs_paper", S["jahr"]["s"] + 0.2, 0.4); sp.fx("stamp", S["jahr"]["j"] + 0.02, 0.45)
for n in ("essen", "wasser", "erde"): sp.fx("chime", S[n]["s"] + 0.08, 0.35); sp.fx("boing", S[n]["k"] + 0.05, 0.22)
for k in range(8): sp.fx("fs_plop", S["hunger"]["k"] + 0.1 + k * 0.09, 0.3)
sp.fx("swish", S["muell"]["k"] + 0.15, 0.4); sp.fx("fs_slam", S["muell"]["k"] + 0.8, 0.35)
for k in range(3): sp.fx("drip", S["wasser"]["s"] + 0.6 + k * 0.55, 0.45)
sp.fx("fs_splash", S["wasser"]["k"] + 0.3, 0.3)
sp.fx("fs_pop", S["trink"]["k"] + 0.05, 0.45); sp.fx("ding1", S["trink"]["w"] + 0.35, 0.3); sp.fx("glitch", S["trink"]["k"] + 0.2, 0.2)
sp.fx("fs_sparkle", S["erden"]["k"] + 0.1, 0.4)
for k in range(10): sp.synth(lambda k=k: SL.tick(0.35, 1400), S["juli"]["s"] + 0.15 + k * 0.15, 0.5)
sp.fx("impact-bass-1", S["juli"]["k"] + 0.25, 0.5)
sp.fx("riser", S["kurve"]["s"] - 0.1, 0.35, dur=S["kurve"]["k"] - S["kurve"]["s"] + 0.3, fade=0.1); sp.fx("riserhit", S["kurve"]["k"] + 0.3, 0.3); sp.fx("fs_pop", S["kurve"]["k"] + 1.0, 0.35)
sp.fx("subdrop", L0("s18") - 0.05, 0.55); sp.fx("heartbeat", L0("s18") + 0.3, 0.35)
sp.fx("fs_whoosh", S["schrumpf"]["s"] + 0.05, 0.35); sp.fx("subdrop", S["schrumpf"]["k"] + 0.35, 0.4)
for k in range(4): sp.fx("fs_pop", S["kinder"]["s"] + 0.15 + k * 0.1, 0.3)
for k in range(5): sp.fx("fs_pop", S["kinder"]["b"] + k * 0.1, 0.3)
sp.fx("fs_slam", S["zahl"]["k"] + 0.12, 0.4)
sp.fx("fs_pop", S["teilen"]["v"] + 0.05, 0.35); sp.fx("fs_sparkle", S["teilen"]["k"] + 0.15, 0.45)
sp.fx("stamp", S["voll"]["k"] + 0.08, 0.6); sp.fx("impact-bass-2", S["voll"]["k"] + 0.1, 0.45)
sp.fx("fs_riserhit", LOOP - 0.1, 0.3)
SL.build(sp)
wf = os.path.join(HERE, "compositions", "world.html"); h = open(wf).read()   # no fade to black at the end: the last frame loops into frame 0
assert "if (t > DUR - 0.3) {" in h; open(wf, "w").write(h.replace("if (t > DUR - 0.3) {", "if (false) {"))
print("key words:", {k: round(v, 2) for k, v in KT.items()})
