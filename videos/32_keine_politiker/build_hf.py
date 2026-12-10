"""Folge 32 – „Was, wenn es keine Politiker mehr gibt?" Explainer on the portfolio spot framework (videos/portfolio/common), look of the user's reference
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


sp = Explainer(HERE); sp.title = "Keine Politiker mehr? (Folge 32)"; sp.endhold = 1.5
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
    k0, k1 = kidx[0], kidx[-1] + 1   # a multi-word key ("30 Milliarden") becomes one token: never broken across lines, one underline
    toks = show[:k0] + [" ".join(show[k0:k1])] + show[k1:]; wts = wts[:k0 + 1] + wts[k1:]
    SENT.append(dict(id=sid, toks=toks, key=[i == k0 for i in range(len(toks))], wt=wts))
    KT[sid] = wts[k0]
SI = {s["id"]: i for i, s in enumerate(SENT)}
sp.consts = {"sent": SENT, "cover": "--covermode" in sys.argv}   # --covermode: frame with the thumbnail title instead of the sentence

# ---- scenes: one per sentence
SC = [("s01", "vanish", {}), ("s02", "seats", {}), ("s03", "chair", {}), ("s04", "phone", {}), ("s05", "door", {}), ("s06", "bus", dict(p=wt("s06", "pünktlich."))),
      ("s07", "services", dict(a=wt("s07", "Krankenhaus,"), b=wt("s07", "Polizei,"), c=wt("s07", "Müllabfuhr:"))), ("s08", "dienst", {}), ("s09", "belgien", {}),
      ("s10", "jahr", {}), ("s11", "haushalt", {}), ("s12", "noetig", {}), ("s13", "flut", {}), ("s14", "hilfe", {}), ("s15", "niemand", {}),
      ("s16", "sitzt", {}), ("s17", "gewaehlt", {}), ("s18", "markt", {}), ("s19", "wahl", dict(a=wt("s19", "stimmen"))), ("s20", "erfunden", {}), ("s21", "cta", dict(j=wt("s21", "Ja"), n=wt("s21", "nein?")))]
for n, (sid, fn, kw) in enumerate(SC):
    kw = dict(kw); kw.setdefault("k", KT[sid])
    sp.scene(0.0 if n == 0 else L0(sid) - 0.1, fn, si=SI[sid], **kw)
LOOP = round(sp.last + 0.55, 3)   # loop back to frame 0: the full hall before the vanish, sentence 1 not yet spoken
sp.scene(LOOP, "vanish", si=0, dim=1, vt0=-(sp.dur - LOOP), k=LOOP + 0.3)
S = {s["id"]: s for s in sp.scenes[:-1]}
for s in sp.scenes[:-1]: sp.hit(s["k"])

# ---- sound: tense music that turns hopeful at the market square, real CC0 ambience under every 3D scene, one effect per visible action
#      (never a broadband hit on a key word; spotlib ducks everything under the voice and keeps the bed >= 11 dB below it)
import numpy as np  # noqa: E402
MS = S["markt"]["s"]; NB = S["niemand"]["s"] + 1.35
sp.music.append(("suspense1.mp3", 0.0, 0.0, NB + 0.6, 0.40))                       # tension until the phone rings in the empty hall
sp.music.append(("suspense3.mp3", 4.0, S["sitzt"]["s"] - 0.1, MS - S["sitzt"]["s"] + 0.6, 0.44))   # darker: the strongman
sp.music.append(("war_around_us_cc0.mp3", 25.0, MS - 0.1, sp.dur - MS + 0.1, 0.42))  # hopeful: people organise themselves
def bed(f, t0, t1, g, off=0.0, fin=0.2, fout=0.3):   # looped ambience, levelled to -19 dBFS RMS, soft edges
    def mk():
        x = SL.MB.load(os.path.join(HERE, "assets", "sfx", f + ".mp3")).astype(np.float64); x = x[int(off * SL.SR) % max(1, len(x) - SL.SR):]
        need = int((t1 - t0) * SL.SR); seg = x.copy(); cf = int(0.3 * SL.SR)
        while len(seg) < need: seg = np.concatenate([seg[:-cf], seg[-cf:] * np.linspace(1, 0, cf) + x[:cf] * np.linspace(0, 1, cf), x[cf:]])
        seg = seg[:need]; seg *= 10 ** (-19 / 20) / (np.sqrt(np.mean(seg ** 2)) + 1e-9)
        fi, fo = max(1, int(fin * SL.SR)), max(1, int(fout * SL.SR)); seg[:fi] *= np.linspace(0, 1, fi); seg[-fo:] *= np.linspace(1, 0, fo); return seg
    sp.synth(mk, t0, g)
for i, s in enumerate(sp.scenes[1:-1]): sp.fx(("whoosh", "whoosh2", "swish")[i % 3], s["s"] - 0.16, 0.24)
sc = lambda i: S[i]["s"]
# s01–s03: the full hall vanishes, the empty seats, the empty chair
bed("amb_crowd", 0.0, 1.5, 0.45, fin=0.12, fout=0.6); sp.fx("disintegrate", 0.15, 0.28);   # nothing before the first word (voice starts at 0.09 s) sp.fx("vanish", 0.7, 0.28); sp.fx("switch", 0.93, 0.45); sp.fx("subdrop", 1.0, 0.4)
bed("hum", 1.2, sc("phone") + 0.1, 0.55); bed("wind", 1.2, sc("phone") + 0.1, 0.25, off=2.0)
sp.fx("fs_paper", sc("seats") + 0.3, 0.3); sp.fx("fs_paper", sc("seats") + 1.6, 0.25); sp.fx("impact-bass-1", S["seats"]["k"] + 0.05, 0.4)
sp.fx("creak", sc("chair") + 0.5, 0.4); sp.fx("heartslow", sc("chair") + 1.0, 0.4); sp.fx("fs_braam", S["chair"]["k"] + 0.35, 0.3)
# s04–s06: 07:00, the phone explodes, out on the street, the bus is on time
sp.fx("alarmring", sc("phone") + 0.02, 0.28, dur=1.0, fade=0.3); sp.fx("vibrate", sc("phone") + 0.1, 0.45); sp.fx("vibrate", sc("phone") + 0.75, 0.45)
for i, d in enumerate((0.3, 0.75, 1.15, 1.9, 2.05, 2.2)): sp.fx("notif", sc("phone") + d if d < 1.5 else S["phone"]["k"] + d - 1.75, 0.38)
sp.fx("door", sc("door") + 0.05, 0.45); sp.fx("fs_steps", sc("door") + 0.5, 0.35); bed("birds", sc("door"), sc("bus") + 0.1, 0.6); bed("amb_city", sc("door"), sc("services") + 0.1, 0.45, off=4.0)
sp.fx("trainbrake", S["bus"]["p"] - 1.1, 0.22, dur=1.6, fade=0.4); sp.fx("fs_hiss", S["bus"]["p"] + 0.15, 0.4)
# s07–s08: hospital, police, bin lorry – the state keeps running
sp.fx("fs_siren", S["services"]["a"] - 0.2, 0.26, dur=3.2, fade=0.8); sp.fx("honk", S["services"]["b"] + 0.5, 0.25); sp.fx("fs_clang", S["services"]["c"] + 0.55, 0.35); sp.fx("thud", S["services"]["c"] + 0.95, 0.35)
bed("amb_city", sc("services"), sc("dienst") + 0.1, 0.5, off=12.0); bed("amb_crowd", sc("dienst") - 0.1, sc("belgien") + 0.1, 0.65, off=8.0)
# s09–s10: Belgium time-lapse, then fast-forward a year
bed("amb_city", sc("belgien") - 0.1, sc("jahr") + 0.1, 0.55, off=2.0); bed("birds", sc("belgien"), sc("jahr"), 0.3, off=4.0); sp.fx("clockfast", sc("belgien") + 0.2, 0.3)
sp.fx("rewind", sc("jahr") + 0.05, 0.3, dur=2.0, fade=0.5); sp.fx("vhs", sc("jahr") + 0.1, 0.3); bed("wind", sc("jahr"), sc("haushalt") + 0.1, 0.45, off=5.0)
# s11–s12: the budget draft gets no vote, only the essentials get paid
bed("hum", sc("haushalt") - 0.1, sc("flut") + 0.1, 0.5, off=3.0); sp.fx("pageflip", sc("haushalt") + 0.25, 0.35); sp.fx("stamp", S["haushalt"]["k"] + 0.12, 0.45); sp.fx("impact-bass-2", S["haushalt"]["k"] + 0.1, 0.35)
bed("typing", sc("noetig"), sc("flut"), 0.25)
for d in (0.36, 0.98, 1.58): sp.fx("stamp", sc("noetig") + d + 0.02, 0.4)
# s13–s15: the flood, the 2021 flashback, nobody can decide
bed("rainbed", sc("flut") - 0.1, sc("hilfe") + 0.1, 0.8); sp.fx("flood", sc("flut") + 0.1, 0.5); sp.fx("thunder2", S["flut"]["k"] + 0.05, 0.45); sp.fx("waterhit", sc("flut") + 1.45, 0.5); sp.fx("splash", sc("flut") + 1.5, 0.35)
bed("amb_crowd", sc("hilfe") - 0.1, sc("hilfe") + 2.3, 0.55, off=20.0); sp.fx("gavel", sc("hilfe") + 0.25, 0.4); sp.fx("clap", sc("hilfe") + 1.6, 0.35)
sp.fx("chaching", sc("hilfe") + 2.38, 0.35); sp.fx("coins", sc("hilfe") + 2.7, 0.3); sp.fx("coins", sc("hilfe") + 3.2, 0.25)
sp.fx("crane", sc("hilfe") + 4.0, 0.35); sp.fx("dig", sc("hilfe") + 4.5, 0.35); sp.fx("dig", sc("hilfe") + 5.1, 0.3); bed("wind", sc("hilfe") + 3.9, sc("niemand") + 0.1, 0.35)
bed("rainbed", sc("niemand") - 0.1, NB + 0.1, 0.8, off=3.0); sp.fx("waves2", sc("niemand"), 0.35, dur=1.4, fade=0.3); sp.fx("thunder", sc("niemand") + 0.5, 0.35)
bed("hum", NB - 0.05, sc("gewaehlt") + 0.1, 0.45); bed("rainbed", NB - 0.05, sc("markt"), 0.25, off=6.0)
for d in (0.0, 0.9, 1.8, 2.7): sp.fx("alarmring", NB + d, 0.3, dur=0.5, fade=0.08)   # the desk phone rings into the empty hall
# s16–s17: someone sits down in the empty chair; nobody elected him
sp.fx("thunder", sc("sitzt") + 0.55, 0.4); sp.fx("fs_steps", sc("sitzt") + 0.9, 0.4); sp.fx("fs_steps", sc("sitzt") + 1.75, 0.35); sp.fx("creak", S["sitzt"]["k"] + 0.05, 0.4); sp.fx("thunder2", S["sitzt"]["k"] + 0.3, 0.45)
bed("heartbeat", sc("gewaehlt"), sc("markt") + 0.05, 0.6); sp.fx("fs_braam", S["gewaehlt"]["k"] + 0.25, 0.35); sp.fx("tinnitus", S["gewaehlt"]["k"] + 0.3, 0.12, dur=1.0, fade=0.5)
# s18–s20: the market square, the vote, politicians reinvented
bed("amb_crowd", sc("markt") - 0.1, sc("erfunden") + 0.1, 0.75, off=30.0); bed("birds", sc("markt"), sc("erfunden"), 0.35, off=2.0); bed("fountain", sc("markt"), sc("wahl"), 0.4)
sp.fx("swish", S["wahl"]["a"] + 0.05, 0.3); sp.fx("fs_paper", S["wahl"]["a"] + 0.1, 0.3); sp.fx("thud", S["wahl"]["k"] + 0.25, 0.4); sp.fx("clap", S["wahl"]["k"] + 0.5, 0.3)
sp.fx("switch", sc("erfunden") + 0.1, 0.45); sp.fx("sparkle", sc("erfunden") + 0.4, 0.3); sp.fx("tdcheer", S["erfunden"]["k"] + 0.25, 0.3, dur=2.4, fade=0.8)
# s21 + loop: the empty seat, yes or no – then the full hall again (frame 0)
bed("hum", sc("cta") - 0.1, LOOP + 0.1, 0.35, off=1.0); bed("amb_crowd", sc("cta"), LOOP + 0.1, 0.35, off=44.0); sp.fx("heartslow", sc("cta") + 0.2, 0.4)
sp.fx("impact-bass-1", S["cta"]["j"] + 0.05, 0.3); sp.fx("impact-bass-1", S["cta"]["n"] + 0.05, 0.3)
sp.fx("fs_riserhit", LOOP - 0.3, 0.28); bed("amb_crowd", LOOP - 0.1, sp.dur, 0.6, fout=0.02)   # the hall fills again: loops into frame 0

JS = ("work/_engine.js", "work/_people.js", "work/_world.js", "work/_sets.js", "work/_sets2.js", "work/_scenes.js", "work/_scenes2.js", "work/_text.js")
SL.build(sp, js_files=JS)
wf = os.path.join(HERE, "compositions", "world.html"); h = open(wf).read()   # no fade to black at the end: the last frame loops into frame 0
assert "if (t > DUR - 0.3) {" in h; open(wf, "w").write(h.replace("if (t > DUR - 0.3) {", "if (false) {"))
print("key words:", {k: round(v, 2) for k, v in KT.items()})
