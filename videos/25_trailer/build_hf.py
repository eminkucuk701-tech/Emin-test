"""Trailer „Starte hier“ (≈20 s) for the pinned first slot of the TikTok profile. Same look as Folge 24, scenes reused from
videos/24_allein_tag2/work/_scenes.js plus two own scenes in work/_trailer.js. Voice: ElevenLabs Chris (eleven_v3).
Run: python3 build_hf.py [--cover] [--no-audio]"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, "..", "portfolio", "common"))
import spotlib as SL  # noqa: E402

sp = SL.Spot(HERE); sp.title = "Starte hier – Allein auf der Welt"
L0, L1, wt, we = sp.L0, sp.L1, sp.wt, sp.we
r1 = we("l00", "Welt")
sp.scene(0.0, "counter", r0=0.12, r1=r1, z0=1.12, z1=1.0, fy=900)
sp.scene(L0("l02") - 0.1, "summit", sos=0.0, z0=1.15, z1=1.0, fy=1050)
f0 = wt("l03", "Funkspruch") - 0.15
sp.scene(f0, "answer", act=[[f0 + 0.1, f0 + 1.0]], z0=1.0, z1=1.12, fy=900)
k0 = wt("l03", "Hund") - 0.35
sp.scene(k0, "tag", word=wt("l03", "Keks"), z0=1.0, z1=1.1, fy=1000)
m0 = wt("l03", "Mamas") - 0.15
sp.scene(m0, "face", mood="wide", mood2="shout", m2=wt("l03", "Stimme"), bg="warm", radio=1, act=[[m0 + 0.1, m0 + 1.2]], z0=1.0, z1=1.15, fy=820)
c0 = L0("l04") - 0.12
sp.scene(c0, "choice", cards=[c0 + 0.15, c0 + 0.5, c0 + 0.85], cta=None, z0=1.0, z1=1.03, fy=960)
sp.scene(L0("l05") - 0.12, "endcard", folg=wt("l05", "folg"), z0=1.0, z1=1.04, fy=960)

sp.consts = {"capy": 1380, "key": "#FFD23F", "hud": {"show": 999}}
sp.text(we("l00", "Welt") - 0.1, wt("l01", "Nacht") - 0.05, "NUR NOCH DU.", 300, 120, "#FF4D4D", "slam", -0.03)
sp.text(wt("l01", "Nacht") - 0.03, L1("l01") + 0.4, "ÜBER NACHT.", 300, 120, "#FFFFFF", "slam", 0.03)
sp.text(wt("l02", "Tag") - 0.03, f0 - 0.05, "NEUER TAG.", 560, 130, "#FFD23F", "slam", -0.03)
sp.text(wt("l03", "Stimme") - 0.03, c0 - 0.05, "MAMA?!", 560, 190, "#FFB3C7", "slam", -0.04)

for lid, w in [("l00", "Welt"), ("l01", "Weg"), ("l01", "Nacht"), ("l02", "Tag"), ("l03", "Funkspruch"), ("l03", "Keks"), ("l03", "Stimme"),
               ("l04", "entscheidest"), ("l05", "eins"), ("l05", "folg"), ("l05", "drei")]:
    sp.hit(wt(lid, w))
for t, a, d in [(0.02, 0.9, 0.6), (r1, 0.7, 0.45), (wt("l01", "Nacht"), 0.4, 0.3), (f0 + 0.1, 0.4, 0.3), (wt("l03", "Stimme"), 0.6, 0.4), (L0("l05") - 0.1, 0.4, 0.3), (L1("l05") + 0.05, 0.5, 0.4)]:
    sp.quake(t, a, d)
sp.flash(0.034, 0.85);   # frame 0 stays clean: on a personal TikTok account it is the cover
sp.flash(r1, 0.5, "rgba(255,60,60,A)"); sp.flash(wt("l03", "Stimme"), 0.6); sp.flash(L0("l05") - 0.1, 0.35)

sp.music.append(("suspense3.mp3", 0.0, 0.0, sp.dur + 0.3, 0.6))
fx, syn = sp.fx, sp.synth
for i, s in enumerate(sp.scenes[1:]): fx("fs_whoosh" if i % 2 else "whoosh2", s["s"] - 0.12, 0.34)
fx("fs_braam", 0.0, 0.5, 1.6, 0.8); fx("fs_sub", 0.0, 0.8); fx("impact-bass-1", 0.0, 0.7); fx("wind", 0.0, 0.3, 5.0, 0.6)
fx("clockfast", 0.12, 0.35, r1 - 0.1, 0.2); fx("impact-bass-2", r1, 0.7); fx("fs_hitwhoosh", r1 - 0.3, 0.45); fx("heartbeat", r1 + 0.3, 0.35)
fx("stamp", wt("l01", "Nacht"), 0.45); fx("stamp", wt("l02", "Tag"), 0.45)
for k in (0, .25, .5, 1.0, 1.5): syn(lambda: SL.tick(1.0, 900), L0("l02") + k, 0.22)
fx("fs_squelch", f0, 0.5); fx("fs_transmit", f0 + 0.05, 0.14, 1.1, 0.3)
fx("fs_bark", k0 + 0.2, 0.6); fx("ding1", wt("l03", "Keks") - 0.05, 0.45)
fx("fs_static", m0, 0.08, 1.2, 0.3); fx("fs_braam2", wt("l03", "Stimme"), 0.6); fx("fs_sub", wt("l03", "Stimme"), 0.6)
for k in range(3): fx("stamp", c0 + 0.15 + 0.35 * k, 0.45); fx("whoosh2", c0 + 0.05 + 0.35 * k, 0.3)
fx("fs_riser", L0("l05") - 1.6, 0.35, 1.6, 0.1); fx("chime", L0("l05") - 0.05, 0.4); fx("pop", wt("l05", "folg"), 0.5)
fx("impact-bass-2", L1("l05") + 0.05, 0.7); fx("fs_braam2", L1("l05") + 0.05, 0.45)

sp.cover = []
sp.cover_t = 0.0
SL.build(sp, js_files=("../24_allein_tag2/work/_scenes.js", "work/_trailer.js"))
