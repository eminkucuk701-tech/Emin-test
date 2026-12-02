"""Portfolio spot 1 – FlauschFix lint shaver (fictional brand), TikTok-Shop product demo. Voice: ElevenLabs Sarah (eleven_v3)."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, "..", "common"))
import spotlib as SL  # noqa: E402

sp = SL.Spot(HERE); sp.title = "FlauschFix – Fusselrasierer (Beispielvideo)"
L0, L1, wt = sp.L0, sp.L1, sp.wt
STOP = wt("l00", "Stopp"); SW = wt("l02", "zehn") - 0.1
sp.scene(0.0, "trash", stop=STOP, z0=1.08, z1=1.0, fy=900)
sp.scene(L0("l01") - 0.05, "macro", z0=1.0, z1=1.1, fy=900)
sp.scene(L0("l02") - 0.05, "shave", sw=SW, z0=1.0, z1=1.06, fy=920)
sp.scene(L0("l03") - 0.05, "product", c1=wt("l03", "Klingen"), c2=wt("l03", "USB"), c3=wt("l03", "leer"), z0=1.0, z1=1.06)
sp.scene(L0("l04") - 0.05, "grid", ticks=[wt("l04", "Wolle"), wt("l04", "Baumwolle"), wt("l04", "Sofas"), wt("l04", "Autositzen")], z0=1.0, z1=1.04, fy=900)
sp.scene(L0("l05") - 0.05, "split", after=wt("l05", "Nachher"), z0=1.0, z1=1.05, fy=940)
sp.scene(L0("l06") - 0.05, "price", cross=wt("l06", "sechzig"), pop=wt("l06", "neunzehn"), z0=1.0, z1=1.04, fy=880)
sp.scene(L0("l07") - 0.05, "cta", tap=wt("l07", "Warenkorb") + 0.1, z0=1.0, z1=1.04, fy=900)
sp.consts = {"key": "#FF5C7A", "capy": 1420}
sp.text(STOP - 0.03, STOP + 1.3, "STOPP!", 330, 200, "#FF5C7A", "slam", -0.06)
for t in (STOP, wt("l01", "Fusseln"), wt("l02", "Schau"), wt("l03", "leer"), wt("l05", "Nachher"), wt("l06", "neunzehn"), wt("l07", "Warenkorb")): sp.hit(t)
sp.quake(STOP, 0.7, 0.4); sp.quake(wt("l06", "neunzehn"), 0.4, 0.3); sp.flash(STOP, 0.5)
# sound
sp.music.append(("ukulele.mp3", 0.0, 0.0, sp.dur, 0.5))
sp.fx("scratch", STOP - 0.12, 0.6); sp.fx("boing", L0("l01") - 0.1, 0.25)
for s in sp.scenes[1:]: sp.fx("whoosh2", s["s"] - 0.12, 0.35)
sp.fx("swish", L0("l01") - 0.05, 0.3)
for k in range(3): sp.synth(lambda: SL.buzz(0.75), SW + k * 0.75, 0.22)
sp.fx("fs_sparkle", SW + 2.2, 0.45); sp.fx("fs_sparkle", wt("l05", "Nachher"), 0.4)
for k in ("c1", "c2", "c3"): sp.fx("fs_pop", sp.scenes[3][k], 0.5)
sp.fx("puff", sp.scenes[3]["c3"] + 0.3, 0.45)
for t in sp.scenes[4]["ticks"]: sp.fx("fs_plop", t, 0.5)
sp.fx("swish", wt("l05", "Nachher") - 0.4, 0.35)
sp.fx("scratch", wt("l06", "sechzig") + 0.1, 0.25); sp.fx("fs_cash", wt("l06", "neunzehn") - 0.15, 0.6); sp.fx("fs_achieve", wt("l06", "neunzehn") + 0.2, 0.35)
sp.fx("fs_pop", wt("l07", "Warenkorb") + 0.1, 0.55); sp.fx("chime", L1("l07") + 0.1, 0.35)
sp.cover = [["STOPP!", 300, 210, "#FF5C7A"], ["WIRF DEN PULLI", 470, 84, "#FFFFFF"], ["NICHT WEG", 570, 84, "#FFFFFF"]]
sp.cover_t = 0.9
SL.build(sp)
