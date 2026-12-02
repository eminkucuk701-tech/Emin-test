"""Portfolio spot 2 – Werner Haustechnik (fictional SHK business): 'Heizung entlüften in 3 Schritten'. Voice: ElevenLabs Alexander."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, "..", "common"))
import spotlib as SL  # noqa: E402

sp = SL.Spot(HERE); sp.title = "Werner Haustechnik – Heizung entlüften (Beispielvideo)"
L0, L1, wt = sp.L0, sp.L1, sp.wt
sp.scene(0.0, "radiator", th=wt("l00", "oben") - 0.1, z0=1.12, z1=1.0, fy=1050)
sp.scene(L0("l01") - 0.05, "air", money=wt("l01", "Geld") - 0.2, z0=1.0, z1=1.05, fy=1000)
sp.scene(L0("l02") - 0.05, "title", z0=1.0, z1=1.05)
sp.scene(L0("l03") - 0.05, "step1", turn=wt("l03", "Thermostat"), z0=1.0, z1=1.1, fx=640, fy=1000)
sp.scene(wt("l03", "Umwälzpumpe") - 0.1, "pump", off=wt("l03", "ausschalten"), wait=wt("l03", "Stunde") - 0.2, z0=1.0, z1=1.06, fy=900)
sp.scene(L0("l04") - 0.05, "valve", open=wt("l04", "öffnen"), hiss=wt("l04", "zischt") - 0.3, water=wt("l05", "Wasser"), close=wt("l05", "zudrehen"), towel=wt("l05", "Tuch"), z0=1.0, z1=1.08, fy=950)
sp.scene(L0("l06") - 0.05, "gauge", zone=wt("l06", "eins"), z0=1.0, z1=1.05, fy=980)
sp.scene(L0("l07") - 0.05, "cold", call=wt("l07", "ruf"), z0=1.0, z1=1.06, fy=1100)
sp.scene(wt("l07", "Werner") - 0.1, "end", h48=wt("l07", "achtundvierzig"), z0=1.0, z1=1.03, fy=960)
sp.consts = {"key": "#FF8A1F", "capy": 1420}
for t in (wt("l00", "warm"), wt("l01", "Geld"), wt("l03", "ausschalten"), wt("l04", "zischt"), wt("l05", "zudrehen"), wt("l06", "Bar"), wt("l07", "kalt")): sp.hit(t)
sp.quake(wt("l01", "Geld"), 0.35, 0.3); sp.quake(wt("l07", "kalt"), 0.4, 0.4)
sp.text(wt("l00", "gluckert") - 0.05, L1("l00") + 0.3, "GLUCK|GLUCK", 640, 110, "#FFFFFF", "pop", -0.05)
sp.music.append((lambda: SL.soft_corporate(sp.dur + 0.5), 0.0, 0.55))
sp.synth(lambda: SL.bubbles(L1("l00") + 0.5), 0.1, 0.5)
sp.fx("swish", L0("l01") - 0.3, 0.3); sp.fx("coins", wt("l01", "Geld") - 0.2, 0.55); sp.fx("chaching", wt("l01", "Geld"), 0.3)
sp.fx("whoosh", L0("l02") - 0.15, 0.4); sp.fx("ding1", L0("l02") + 0.3, 0.3); sp.fx("pop", L0("l02") + 0.55, 0.3); sp.fx("pop", L0("l02") + 0.77, 0.3); sp.fx("pop", L0("l02") + 0.99, 0.3)
for k in range(4): sp.fx("click", wt("l03", "Thermostat") + k * 0.22, 0.4)
sp.fx("whoosh2", wt("l03", "Umwälzpumpe") - 0.2, 0.35); sp.fx("switch", wt("l03", "ausschalten"), 0.7); sp.fx("clockfast", wt("l03", "Stunde") - 0.2, 0.35, 1.6, 0.3)
sp.fx("whoosh2", L0("l04") - 0.2, 0.35); sp.fx("click", wt("l04", "öffnen"), 0.5); sp.fx("fs_air", wt("l04", "zischt") - 0.3, 0.6, 1.6, 0.3)
for k in range(5): sp.fx("fs_drop", wt("l05", "Wasser") + k * 0.3, 0.4)
sp.fx("click", wt("l05", "zudrehen"), 0.5); sp.fx("swish", wt("l05", "Tuch"), 0.3)
sp.fx("whoosh2", L0("l06") - 0.2, 0.35); sp.fx("ding2", wt("l06", "eins"), 0.35)
sp.fx("whoosh", L0("l07") - 0.2, 0.3); sp.fx("cardoor", wt("l07", "Werner") + 0.9, 0.35); sp.fx("honk", wt("l07", "Werner") + 0.5, 0.25); sp.fx("chime", wt("l07", "achtundvierzig"), 0.4)
sp.cover = [["HEIZUNG", 330, 150, "#FFFFFF"], ["GLUCKERT?", 480, 130, "#FF8A1F"], ["SO GEHT'S IN 3 SCHRITTEN", 610, 52, "#FFFFFF"]]
sp.cover_t = 1.5
SL.build(sp)
