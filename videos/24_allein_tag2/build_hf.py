"""Folge 24 – „Allein auf der Welt – Tag 2" (Teil 2 zu Folge 22). Full 9:16 canvas film built on the spot engine.
Voices (ElevenLabs eleven_v3): Chris (narrator), Callum (stranger on the radio, filtered), Alice (Mama: note + radio).
Run: python3 build_hf.py [--cover] [--no-audio]"""
import json, os, sys
import numpy as np
import soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, "..", "portfolio", "common"))
import spotlib as SL  # noqa: E402

AUD = os.path.join(HERE, "assets", "audio")


# ---------------------------------------------------------------- voice FX: radio voices (stranger + Mama on the radio)
def voice_fx():
    dry, v = os.path.join(AUD, "voice.wav"), os.path.join(AUD, "voice_fx.wav")   # voice.wav stays untouched
    x, sr = SL.MB.load(dry).astype(np.float32), SL.SR   # 48 kHz voice -> mixer rate
    meta = {m["id"]: m for m in json.load(open(os.path.join(AUD, "timeline.json")))["lines"]}
    rng = np.random.default_rng(3)
    for pid, lo, hi, drive, noise in (("p1", 380, 3000, 3.0, 0.012), ("p8", 380, 3000, 3.0, 0.012), ("p10", 300, 3600, 1.8, 0.008)):
        a, b = int((meta[pid]["t0"] - 0.05) * sr), int((meta[pid]["t1"] + 0.05) * sr); seg = x[a:b].astype(np.float64)
        rms0 = np.sqrt(np.mean(seg ** 2)) + 1e-9
        y = SL.bp(seg, lo, hi, 4); y = np.tanh(drive * y / (np.max(np.abs(y)) + 1e-9)) ; y = SL.bp(y, lo, hi, 2)
        y = y * (rms0 / (np.sqrt(np.mean(y ** 2)) + 1e-9)) * 1.06 + SL.hp(rng.standard_normal(len(y)), 2500) * noise
        f = int(0.03 * sr); w = np.ones(len(y)); w[:f] = np.linspace(0, 1, f); w[-f:] = np.linspace(1, 0, f)
        x[a:b] = (seg * (1 - w) + y * w).astype(np.float32)
    sf.write(v, x, sr)


if "--cover" not in sys.argv and "--no-audio" not in sys.argv: voice_fx()

sp = SL.Spot(HERE); sp.title = "Allein auf der Welt – Tag 2"
sp.voice_src = "voice_fx.wav"
L0, L1, wt, we = sp.L0, sp.L1, sp.wt, sp.we
act = lambda lid: [[w["t0"], w["t1"]] for w in sp.words if w["line"] == lid]

# ---------------------------------------------------------------- scenes
sp.scene(0.0, "summit", sos=0.0, z0=1.2, z1=1.0, fy=1050)
sp.scene(L0("l01") - 0.08, "radio", kn=wt("l01", "knackt"), sos=0.0, z0=1.0, z1=1.14, fy=880)
sp.scene(L0("l02") - 0.12, "face", mood="scared", bg="dark", radio=1, act=act("l02"), z0=1.0, z1=1.12, fy=860)
sp.scene(L0("l03") - 0.3, "rewind", z0=1.0, z1=1.05)
sp.scene(wt("l04", "Zuerst") - 0.1, "cellar", z0=1.0, z1=1.14, fy=880)
sp.scene(L0("l05") - 0.05, "tape", z0=1.0, z1=1.1, fy=900)
sp.scene(L0("l06") - 0.05, "tape", close=1, loop=wt("l06", "Endlosschleife"), z0=1.0, z1=1.07, fy=900)
note_lines = lambda timed: [["Geh zum Turm.", -200] + (timed[0] if timed else [0, 0]) + ["#24324A", 120],
                            ["Und geh nach", -90] + (timed[1] if timed else [0, 0]) + ["#24324A", 120],
                            ["3:12 nie", 20] + (timed[2] if timed else [0, 0]) + ["#C7463F", 120],
                            ["mehr raus!", 130] + (timed[3] if timed else [0, 0]) + ["#C7463F", 120],
                            ["– Mama ♥", 320] + (timed[4] if timed else [0, 0]) + ["#24324A", 100]]
sp.scene(L0("l07") - 0.05, "note", find=1, hand=note_lines(None), z0=1.0, z1=1.08, fy=900)
tw = [[L0("l08") - 0.05, we("l08", "Turm")], [wt("l08", "Und"), we("l08", "nach")], [wt("l08", "drei"), we("l08", "nie")], [wt("l08", "mehr"), we("l08", "raus")], [we("l08", "raus") + 0.05, we("l08", "raus") + 0.5]]
sp.scene(L0("l08") - 0.1, "note", write=1, hand=note_lines(tw), ul=wt("l08", "nie"), z0=1.0, z1=1.07, fy=880)
sp.scene(L0("l09") - 0.08, "msg", z0=1.06, z1=1.16, fy=900)
sp.scene(L0("l10") - 0.05, "walk", eyes=wt("l10", "nicht"), z0=1.0, z1=1.07, fy=1050)
sp.scene(L0("l11") - 0.05, "dogmeet", walk0=L0("l10") - 0.05, z0=1.04, z1=1.0, fy=1100)
sp.scene(wt("l11", "Auf") - 0.1, "tag", word=wt("l11", "Keks."), z0=1.0, z1=1.12, fy=1000)
sp.scene(L0("l12") - 0.1, "cookies", passt=wt("l12", "Passt"), z0=1.0, z1=1.07, fy=1100)
sp.scene(L0("l13") - 0.1, "towerup", z0=1.0, z1=1.0, fy0=1350, fy1=820)
press = [wt("l13", "Aufzug") - 0.05, wt("l13", "Aufzug") + 0.3, wt("l13", "tot")]
sp.scene(wt("l13", "Der", 1) - 0.1, "lift", press=press, z0=1.0, z1=1.08, fy=1000)
sp.scene(L0("l14") - 0.1, "stairs", z0=1.0, z1=1.04)
sp.scene(L0("l15") - 0.08, "top", hl=[wt("l15", "Autobatterie"), wt("l15", "Zeitschaltuhr"), wt("l15", "Lampe")], z0=1.06, z1=1.0, fy=1000)
sp.scene(L0("l16") - 0.08, "sos", z0=1.0, z1=1.1, fy=950)
sp.scene(L0("l17") - 0.08, "coffee", warm=wt("l18", "warm"), z0=1.0, z1=1.2, fy=1050)
sp.scene(L0("l19") - 0.08, "ch9", fact=wt("l19", "Notrufkanal"), tl0=wt("l19", "Funkgerät"), tl1=L1("l19"), z0=1.0, z1=1.06, fy=950)
sp.scene(L0("l20") - 0.08, "face", mood="wide", bg="dark", mic=1, press=wt("l20", "Taste"), dots=L1("l20") + 0.05, z0=1.0, z1=1.1, fy=860)
sp.scene(L0("l21") - 0.15, "answer", act=act("l21"), hbf=wt("l21", "Hauptbahnhof"), z0=1.0, z1=1.16, fy=900)
sp.scene(L0("l22") - 0.08, "growl", z0=1.0, z1=1.12, fy=1000)
sp.scene(L0("l23") - 0.08, "dial", z0=1.0, z1=1.1, fy=900)
sp.scene(L0("l24") - 0.15, "face", mood="wide", mood2="shout", m2=L1("l24") - 0.02, bg="warm", radio=1, act=act("l24"), z0=1.0, z1=1.22, fy=800)
lebt, mama = wt("l25", "lebt"), wt("l25", "Mama")
sp.scene(wt("l25", "Sie") - 0.1, "count", roll=[[0, 1], [wt("l25", "Sie") + 0.1, 1], [lebt - 0.05, 1], [lebt + 0.35, 2]], wem=wt("l26", "Wem"), z0=1.0, z1=1.04, fy=960)
cards = [wt("l27", "Funk"), wt("l27", "Mama"), wt("l27", "Keks")]
sp.scene(L0("l27") - 0.15, "choice", cards=cards, cta=L0("l28") - 0.1, cta2=wt("l28", "Mehrheit"), z0=1.0, z1=1.02, fy=960)

# ---------------------------------------------------------------- HUD, captions
ck = lambda h, m=0: h * 60 + m
sp.consts = {"capy": 1380, "key": "#FFD23F",
             "spk": {"l02": "#8FD8FF", "l21": "#8FD8FF", "l08": "#FFB3C7", "l24": "#FFB3C7"},
             "spkl": {"l02": "FREMDE STIMME · FUNK", "l21": "FREMDE STIMME · FUNK", "l08": "MAMAS ZETTEL", "l24": "MAMA · FUNK"},
             "hud": {"show": L0("l03") - 0.2, "dog": wt("l11", "Hund"),
                     "clock": [[0, ck(18)], [L0("l03"), ck(18)], [L1("l03") - 0.4, ck(6)], [L0("l05"), ck(6, 2)], [L1("l08"), ck(6, 19)], [L0("l10") - 0.1, ck(7, 40)], [L1("l12"), ck(9, 5)],
                               [L0("l13") - 0.1, ck(12)], [L0("l14"), ck(12, 2)], [L1("l14"), ck(12, 41)], [L0("l15"), ck(12, 42)], [L1("l18"), ck(12, 44)], [wt("l19", "Funkgerät"), ck(12, 45)],
                               [L1("l19"), ck(17, 59)], [L0("l21"), ck(18)], [sp.dur, ck(18, 4)]],
                     "people": [[0, 0], [we("l21", "Licht"), 0], [we("l21", "Licht") + 0.35, 1], [lebt - 0.05, 1], [lebt + 0.35, 2]]}}

# ---------------------------------------------------------------- text slams (≤5 words each)
sp.text(0.03, 2.95, "TAG 2", 330, 96, "#FFFFFF", "slam", -0.02)
sp.text(0.03, 2.95, "JEMAND|ANTWORTET!", 560, 128, "#FFD23F", "slam", -0.03)
sp.text(L1("l02") - 0.2, L0("l03") - 0.3, "WER IST DAS?!", 560, 132, "#FF4D4D", "slam", 0.04)
sp.text(wt("l03", "Zwölf") - 0.02, L1("l03"), "−12 STUNDEN", 470, 118, "#FFFFFF", "slam", -0.02)
sp.text(wt("l04", "Keller"), L1("l04") + 0.2, "TÜR B", 430, 110, "#FFD98C", "pop", 0.03)
sp.text(L0("l09") - 0.02, L1("l09") + 0.2, "03:12", 560, 230, "#FF4D4D", "slam", -0.04)
sp.text(wt("l10", "nicht") - 0.03, L1("l10") + 0.15, "NICHT ALLEIN?!", 560, 112, "#FF4D4D", "slam", 0.03)
sp.text(wt("l12", "Passt") - 0.03, L1("l12") + 0.3, "PASST.", 820, 150, "#FFD23F", "slam", -0.05)
sp.text(wt("l13", "tot") - 0.03, L0("l14") - 0.14, "TOT.", 600, 180, "#FF4D4D", "slam", 0.04)
sp.text(wt("l15", "niemand") - 0.03, wt("l15", "Nur") + 0.2, "NIEMAND.", 560, 150, "#FFFFFF", "slam", -0.03)
sp.text(wt("l16", "SOS") - 0.03, L1("l16") + 0.25, "S·O·S", 420, 150, "#FFD23F", "slam", 0.0)
sp.text(wt("l18", "warm") - 0.03, wt("l19", "Daneben") + 0.3, "NOCH WARM!", 560, 140, "#FF8A3D", "slam", -0.04)
sp.text(wt("l21", "Allein") - 0.03, wt("l21", "Und") - 0.1, "ALLEIN.", 640, 140, "#FF4D4D", "slam", 0.03)
sp.text(wt("l21", "Hund") - 0.03, L1("l21") + 0.35, "OHNE KEKS?!", 640, 124, "#FFD23F", "slam", -0.04)
sp.text(wt("l22", "knurrt") - 0.03, L1("l22") + 0.2, "GRRRR…", 520, 160, "#FF4D4D", "slam", 0.05)
sp.text(L1("l24") - 0.05, wt("l25", "Sie") - 0.12, "MAMA?!", 560, 200, "#FFB3C7", "slam", -0.04)
sp.text(wt("l26", "Wem") - 0.03, L1("l26") + 0.4, "WEM FOLGST DU?", 600, 112, "#FFFFFF", "slam", 0.02)

# ---------------------------------------------------------------- camera punches, shakes, flashes
for lid, w, n in [("l00", "Tag", 0), ("l01", "knackt", 0), ("l02", "Licht", 0), ("l03", "Zwölf", 0), ("l04", "Keller", 0), ("l05", "Kassettenrekorder", 0), ("l06", "Endlosschleife", 0),
                  ("l07", "Zettel", 0), ("l08", "Turm", 0), ("l08", "drei", 0), ("l09", "drei", 0), ("l10", "tot", 0), ("l10", "allein", 0), ("l11", "Hund", 0), ("l11", "Keks.", 0),
                  ("l12", "Kekse", 0), ("l12", "Passt", 0), ("l13", "Fernsehturm", 0), ("l13", "tot", 0), ("l14", "tausend", 0), ("l15", "niemand", 0), ("l15", "Autobatterie", 0),
                  ("l15", "Zeitschaltuhr", 0), ("l15", "Lampe", 0), ("l16", "SOS", 0), ("l17", "Kaffee", 0), ("l18", "warm", 0), ("l19", "neun", 0), ("l19", "Notrufkanal", 0),
                  ("l20", "Taste", 0), ("l21", "Licht", 0), ("l21", "Hauptbahnhof", 0), ("l21", "Allein", 0), ("l21", "Hund", 0), ("l22", "knurrt", 0), ("l23", "anderen", 0),
                  ("l24", "Schatz", 0), ("l25", "Mama", 0), ("l25", "lebt", 0), ("l26", "Nacht", 0), ("l27", "Funk", 0), ("l27", "Hauptbahnhof", 0), ("l27", "Mama", 0), ("l27", "Signal", 0), ("l27", "Keks", 0), ("l27", "Richtung", 0),
                  ("l28", "Kommentare", 0), ("l28", "Mehrheit", 0)]:
    sp.hit(wt(lid, w, n))
for t, a, d in [(0.02, 0.95, 0.6), (wt("l01", "knackt"), 0.45, 0.35), (L1("l02") - 0.2, 0.55, 0.4), (L0("l03") - 0.3, 0.4, 0.3), (L0("l09"), 0.65, 0.45), (wt("l10", "nicht"), 0.35, 0.3),
                (wt("l13", "tot"), 0.35, 0.3), (wt("l15", "niemand"), 0.45, 0.35), (wt("l18", "warm"), 0.6, 0.45), (we("l21", "Licht"), 0.4, 0.3), (wt("l21", "Allein"), 0.5, 0.35),
                (wt("l21", "Hund"), 0.45, 0.35), (L0("l22") - 0.1, 0.5, 1.6), (L1("l24") - 0.02, 1.0, 0.7), (lebt, 0.4, 0.3), (wt("l26", "Wem"), 0.3, 0.3)] + [(c, 0.25, 0.25) for c in cards] + [(L1("l28") + 0.05, 0.5, 0.4)]:
    sp.quake(t, a, d)
sp.flash(0.0, 0.85); sp.flash(L1("l02") - 0.2, 0.45, "rgba(255,60,60,A)"); sp.flash(L0("l03") - 0.3, 0.5); sp.flash(L0("l09"), 0.5, "rgba(255,60,60,A)")
sp.flash(wt("l18", "warm"), 0.45, "rgba(255,150,60,A)"); sp.flash(L1("l24") - 0.02, 0.85); sp.flash(lebt, 0.3); sp.flash(L1("l28") + 0.05, 0.4)

# ---------------------------------------------------------------- music: orchestral suspense (CC0) + synthesized music-box lullaby on cassette
def lullaby(d):   # Brahms "Guten Abend, gut' Nacht" (public domain) as a worn music box on tape, looping
    N = {"C4": 261.6, "D4": 293.7, "E4": 329.6, "F4": 349.2, "G4": 392.0, "A4": 440.0, "B4": 493.9, "C5": 523.3}
    mel = [("E4", .5), ("E4", .5), ("G4", 2), ("E4", .5), ("E4", .5), ("G4", 2), ("E4", .5), ("G4", .5), ("C5", 1), ("B4", 1.5), ("A4", .5), ("A4", 1), ("G4", 1),
           ("D4", .5), ("E4", .5), ("F4", 1), ("D4", 1), ("D4", .5), ("E4", .5), ("F4", 2), ("D4", .5), ("F4", .5), ("B4", .5), ("A4", .5), ("G4", 1), ("B4", 1), ("C5", 3)]
    bt = 0.42; n = int(d * SL.SR); s = np.zeros(n); t0 = 0.0
    while t0 < d:
        for nt, b in mel:
            f = N[nt]; L = int(1.6 * SL.SR); tt = np.arange(L) / SL.SR
            tone = (np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(2 * np.pi * 2 * f * tt) * np.exp(-tt * 6) + 0.18 * np.sin(2 * np.pi * 3.01 * f * tt) * np.exp(-tt * 9)) * np.exp(-tt * 3.2) * (1 - np.exp(-tt * 800))
            SL.add(s, tone * 0.22, t0); t0 += b * bt
            if t0 >= d: break
        t0 += bt
    tt = np.arange(n) / SL.SR; wob = 1 + 0.004 * np.sin(2 * np.pi * 0.7 * tt) + 0.0015 * np.sin(2 * np.pi * 5.3 * tt)
    idx = np.clip(np.cumsum(wob) - 1, 0, n - 1); s = np.interp(idx, np.arange(n), s)
    s = SL.lp(SL.hp(s, 250), 3200) + SL.hp(SL.RNG.standard_normal(n), 3000) * 0.006
    return s * np.minimum(1, tt / 0.3) * np.minimum(1, (d - tt) / 0.6)

tape0, tape1 = L0("l05") - 0.1, L1("l08") + 0.4
sp.music.append(("suspense1.mp3", 0.0, 0.0, tape0 + 0.6, 0.55))
sp.music.append((lambda: lullaby(tape1 - tape0), tape0, 1.0))
sp.music.append(("suspense1.mp3", 20.0, tape1 - 0.3, L1("l20") - (tape1 - 0.3) + 0.2, 0.55))
sp.music.append(("suspense3.mp3", 0.0, L0("l21") - 0.15, L1("l23") - L0("l21") + 0.25, 0.6))
sp.music.append(("suspense3.mp3", 40.0, wt("l25", "Sie") - 0.2, sp.dur - wt("l25", "Sie") + 0.4, 0.6))

# ---------------------------------------------------------------- sound effects (every action has a sound, every cut a whoosh)
fx, syn = sp.fx, sp.synth
for i, s in enumerate(sp.scenes[1:]): fx("fs_whoosh" if i % 2 else "whoosh2", s["s"] - 0.12, 0.32)
# hook
fx("fs_braam", 0.0, 0.5, 1.6, 0.8); fx("fs_sub", 0.0, 0.8); fx("impact-bass-1", 0.0, 0.7); fx("fs_static", 0.0, 0.14, 0.8, 0.3); fx("wind", 0.0, 0.35, 3.3, 0.4)
for k in (0, .25, .5, 1.0, 1.5, 2.0, 2.75, 3.0): syn(lambda: SL.tick(1.0, 900), k + 0.01, 0.25)
fx("fs_squelch", wt("l01", "knackt") - 0.05, 0.6); fx("static", wt("l01", "knackt"), 0.3, 1.4, 0.4)
fx("fs_wtalk", L0("l02") - 0.3, 0.45); fx("fs_transmit", L0("l02") - 0.05, 0.16, 1.5, 0.3); fx("fs_squelch", L1("l02") + 0.02, 0.45); fx("heartbeat", L0("l02") - 0.3, 0.35)
fx("fs_hitwhoosh", L1("l02") - 0.4, 0.55); fx("impact-bass-2", L1("l02") - 0.2, 0.6)
# rewind
fx("rewind", L0("l03") - 0.35, 0.55, 2.4, 0.3); fx("glitch", L0("l03") - 0.35, 0.4); fx("clockfast", L0("l03"), 0.3, 2.3, 0.3); fx("stamp", wt("l03", "Zwölf"), 0.45)
# cellar + cassette + note
c0 = wt("l04", "Zuerst") - 0.1
fx("creak", c0 + 0.1, 0.5); fx("stairs", c0 + 0.2, 0.3); fx("drip", c0 + 0.6, 0.3); fx("hum", c0, 0.12, 2.4, 0.4); fx("pop", wt("l04", "Keller"), 0.4)
fx("click", L0("l05") - 0.12, 0.6); fx("fs_sparkle", wt("l06", "Endlosschleife"), 0.4); fx("pop", wt("l06", "Endlosschleife"), 0.45)
fx("fs_paper", L0("l07") + 0.5, 0.5); fx("fs_paper", L0("l08") - 0.1, 0.25, 1.0, 0.3)
# 03:12
fx("glitch", L0("l09") - 0.12, 0.5); fx("impact-bass-2", L0("l09"), 0.7); fx("fs_braam2", L0("l09"), 0.5); fx("heartbeat", L0("l09") + 0.3, 0.4)
# walk, dog, cookies
fx("wind", L0("l10"), 0.28, 3.4, 0.5); fx("fs_steps", L0("l10") + 0.1, 0.22, 2.5, 0.3)
fx("revswell", wt("l10", "nicht") - 0.7, 0.35); fx("fs_hitwhoosh", wt("l10", "nicht") - 0.3, 0.45); fx("heartbeat", wt("l10", "nicht"), 0.45)
fx("fs_bark", wt("l11", "Hund") - 0.3, 0.7); fx("fs_pant", wt("l11", "Hund") + 0.2, 0.35, 1.2, 0.2); fx("ding2", wt("l11", "Hund") + 0.05, 0.35)
fx("chime", wt("l11", "Auf") - 0.05, 0.25); fx("ding1", wt("l11", "Keks.") - 0.05, 0.5); fx("fs_sparkle", wt("l11", "Keks."), 0.4)
fx("fs_crunch", L0("l12") + 0.1, 0.55, 2.8, 0.3); fx("fs_bite", L0("l12") + 0.15, 0.45); fx("boing", wt("l12", "Passt") - 0.05, 0.45); fx("fs_bark2", L1("l12") - 0.05, 0.3)
# tower, lift, stairs
fx("whoosh-cinematic", L0("l13") - 0.35, 0.5); fx("wind", L0("l13"), 0.3, 2.3, 0.4)
for p in press: fx("click", p, 0.6)
fx("impact-bass-1", wt("l13", "tot"), 0.55)
fx("fs_steps", L0("l14") - 0.1, 0.4); fx("fs_steps", L0("l14") + 1.2, 0.4); fx("clockfast", L0("l14"), 0.28, 2.4, 0.3); fx("fs_pant", L0("l14") + 0.8, 0.3, 1.2, 0.2); fx("ding2", L1("l14") - 0.05, 0.35)
# top room, SOS, coffee
fx("door", L0("l15") - 0.15, 0.35); fx("fs_hitwhoosh", wt("l15", "niemand") - 0.3, 0.5); fx("impact-bass-2", wt("l15", "niemand"), 0.55); fx("electric", wt("l15", "Nur"), 0.15, 3.0, 0.5)
for w in ("Autobatterie", "Zeitschaltuhr", "Lampe"): fx("pop", wt("l15", w), 0.5)
s0 = L0("l16") - 0.08
for k, d in zip((0, .25, .5, 1.0, 1.5, 2.0, 2.75, 3.0, 3.25), (.13, .13, .13, .38, .38, .38, .13, .13, .13)):
    syn((lambda d=d: SL.tone(760, d, 1.0)), s0 + k, 0.12); fx("switch", s0 + k, 0.18)
fx("heartslow", L0("l17"), 0.35, 2.5, 0.4); fx("fs_hiss", wt("l18", "warm") - 0.25, 0.35); fx("fs_braam2", wt("l18", "warm"), 0.7); fx("fs_sub", wt("l18", "warm"), 0.7)
# channel 9, push to talk
fx("fs_wtalk", wt("l19", "Funkgerät"), 0.5); fx("fs_tuning", wt("l19", "Funkgerät") + 0.3, 0.2, 2.0, 0.5); fx("clockfast", wt("l19", "Funkgerät") + 0.1, 0.25, 3.8, 0.5); fx("revswell", L1("l19") - 1.4, 0.3)
fx("pop", wt("l19", "Notrufkanal"), 0.5); fx("ding1", wt("l19", "Notrufkanal") + 0.05, 0.35)
fx("switch", wt("l20", "Taste"), 0.6); fx("fs_squelch", wt("l20", "Taste") + 0.08, 0.35); fx("fs_static", L1("l20") + 0.05, 0.08, 0.6, 0.2)
# the stranger answers
fx("fs_squelch", L0("l21") - 0.22, 0.55); fx("fs_transmit", L0("l21") - 0.05, 0.14, 6.6, 0.5); fx("static", L0("l21"), 0.08, 6.4, 0.5)
fx("impact-bass-1", we("l21", "Licht") + 0.05, 0.5); fx("pop", wt("l21", "Hauptbahnhof"), 0.45); fx("fs_hitwhoosh", wt("l21", "Allein") - 0.3, 0.45); fx("impact-bass-2", wt("l21", "Allein"), 0.6)
fx("impact-bass-1", wt("l21", "Hund"), 0.55); fx("fs_squelch", L1("l21") + 0.05, 0.45)
# growl, dial, Mama, climax
fx("fs_growl", L0("l22") - 0.25, 0.95); fx("fs_growl", L0("l22") + 0.75, 0.85); fx("fs_sub", wt("l22", "knurrt"), 0.6)
fx("fs_tuning", L0("l23") + 0.25, 0.4, 2.2, 0.4); fx("fs_riser", L0("l23") - 0.1, 0.45, 2.7, 0.15)
fx("fs_static", L0("l24") - 0.25, 0.08, 1.6, 0.3); fx("heartbeat", L0("l24") - 0.1, 0.35)
fx("fs_braam", L1("l24") - 0.02, 0.95); fx("fs_subdrop", L1("l24") - 0.02, 0.8); fx("impact-bass-1", L1("l24") - 0.02, 0.7)
# counter + choice + CTA
fx("tick", lebt - 0.1, 0.5); fx("tick", lebt + 0.1, 0.5); fx("chime", lebt + 0.3, 0.45); fx("fs_hitwhoosh", wt("l26", "Wem") - 0.3, 0.45); fx("stamp", wt("l26", "Wem"), 0.4)
for c in cards: fx("whoosh2", c - 0.15, 0.4); fx("stamp", c + 0.02, 0.45)
fx("fs_squelch", cards[0] + 0.25, 0.3); fx("chime", cards[1] + 0.2, 0.3); fx("fs_bark", cards[2] + 0.3, 0.5)
for w in ("Hauptbahnhof", "Signal", "Richtung"): fx("swish", wt("l27", w) - 0.1, 0.35)
fx("pop", L0("l28") - 0.05, 0.45); fx("fs_riser", wt("l28", "Mehrheit") - 0.6, 0.35, 2.3, 0.1)
fx("impact-bass-2", L1("l28") + 0.05, 0.7); fx("fs_braam2", L1("l28") + 0.05, 0.5)

sp.cover = [["ALLEIN · TAG 2", 330, 80, "#FFFFFF"], ["JEMAND", 530, 180, "#FFD23F"], ["ANTWORTET!", 700, 136, "#FFD23F"]]
sp.cover_t = 1.05
SL.build(sp)
