"""Portfolio spot 3 – Café Morgenrot (fictional café at the station): POV story with the beanie kid. Voice: ElevenLabs Chris (eleven_v3)."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, "..", "common"))
import spotlib as SL  # noqa: E402

sp = SL.Spot(HERE); sp.title = "Café Morgenrot – POV (Beispielvideo)"
L0, L1, wt = sp.L0, sp.L1, sp.wt
sp.scene(0.0, "platform", z0=1.12, z1=1.0, fy=900)
sp.scene(L0("l01") - 0.05, "tired", z0=1.0, z1=1.08, fy=900)
sp.scene(L0("l02") - 0.05, "front", z0=1.0, z1=1.05, fy=900)
sp.scene(L0("l03") - 0.05, "app", tap=wt("l03", "App"), z0=1.0, z1=1.04, fy=940)
sp.scene(wt("l03", "wenn") - 0.1, "counter", z0=1.0, z1=1.06, fy=900)
sp.scene(L0("l04") - 0.05, "croissant", warm=wt("l04", "warm"), z0=1.0, z1=1.1, fy=920)
sp.scene(L0("l05") - 0.05, "stamps", ten=wt("l05", "uns"), z0=1.0, z1=1.04, fy=900)
sp.scene(L0("l06") - 0.05, "train", arr=L0("l06") - 0.05, board=wt("l06", "Mit"), ok=wt("l06", "Läuft"), z0=1.0, z1=1.04, fy=980)
sp.scene(L0("l07") - 0.05, "end", z0=1.0, z1=1.03)
sp.consts = {"key": "#F5B83D", "capy": 1420}
sp.text(wt("l00", "POV") - 0.03, L1("l00") - 0.2, "POV:", 360, 190, "#FFFFFF", "slam", -0.05)
sp.text(wt("l01", "Jetzt") - 0.03, L1("l01") + 0.4, "JETZT.", 320, 150, "#F5B83D", "slam", 0.04)
for t in (wt("l00", "POV"), wt("l00", "zwölf"), wt("l01", "Jetzt"), wt("l02", "Morgenrot"), wt("l03", "App"), wt("l03", "Cappuccino"), wt("l04", "warm"), wt("l05", "uns"), wt("l06", "Läuft")): sp.hit(t)
sp.quake(wt("l01", "Jetzt"), 0.45, 0.35); sp.quake(wt("l05", "uns"), 0.3, 0.3)
sp.music.append((lambda: SL.lofi(sp.dur + 0.5), 0.0, 0.6))
sp.fx("ding2", 0.05, 0.4)
for k in range(8): sp.synth(lambda: SL.tick(1.0, 1500), 0.4 + k * 0.5, 0.15)
sp.fx("scratch", wt("l01", "Jetzt") - 0.1, 0.45)
for s in sp.scenes[1:]: sp.fx("whoosh2", s["s"] - 0.12, 0.32)
sp.fx("ding1", L0("l02") + 1.7, 0.45); sp.fx("door", L0("l02") + 1.6, 0.25)
sp.fx("click", wt("l03", "App"), 0.5); sp.fx("fs_plop", wt("l03", "App") + 0.25, 0.4)
sp.fx("pour", wt("l03", "wenn"), 0.35); sp.synth(lambda: SL.hiss(1.4), wt("l03", "wenn") + 0.2, 0.08); sp.fx("fs_plop", wt("l03", "Cappuccino"), 0.4)
sp.fx("fs_sparkle", wt("l04", "warm"), 0.4)
for i in range(9): sp.fx("stamp", L0("l05") + 0.25 + i * 0.13, 0.25 + 0.03 * i)
sp.fx("stamp", wt("l05", "uns") - 0.05, 0.6); sp.fx("fs_achieve", wt("l05", "uns"), 0.45)
sp.fx("trainbrake", L0("l06") - 0.2, 0.35); sp.fx("ding2", wt("l06", "Mit") - 0.3, 0.25); sp.fx("chime", wt("l06", "Läuft"), 0.35)
sp.fx("swish", L0("l07") - 0.2, 0.3); sp.fx("chime", L0("l07") + 0.3, 0.3)
sp.cover = [["POV:", 300, 190, "#FFFFFF"], ["DEIN KAFFEE WARTET", 470, 78, "#F5B83D"], ["SCHON AUF DICH", 560, 78, "#FFFFFF"]]
sp.cover_t = 12.4
SL.build(sp)
