"""Folge 14 – Hochwasser im zweiten Stock (Deutsch, Zeichentrick nach Nutzer-Referenz) HyperFrames builder (canvas world + HUD + captions + ducked audio bed).
Run with the uv venv (numpy, soundfile):  /home/user/venvs/cb/bin/python build_hf.py
"""
import json, os, sys, html, subprocess
import numpy as np
import soundfile as sf
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "pipeline"))
import mixbed as MB  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
TL = json.load(open(os.path.join(HERE, "assets", "audio", "timeline.json")))
SCRIPT = {l["id"]: l for l in json.load(open(os.path.join(HERE, "script.json")))["lines"]}
LINES = {l["id"]: l for l in TL["lines"]}
WORDS = TL["words"]
for w in WORDS:
    w["t0"] = max(w["t0"], LINES[w["line"]]["t0"] - 0.02); w["t1"] = max(w["t1"], w["t0"] + 0.08)
    sl = SCRIPT[w["line"]]
    w["cls"] = ("red" if w["src"] in sl.get("red", []) else "cool" if w["src"] in sl.get("cool", []) else "hot") if w["key"] else ""
F = lambda v: f"{v:.3f}"
def L0(i): return round(LINES[i]["t0"], 3)
def L1(i): return round(LINES[i]["t1"], 3)
def wt(lid, sub, nth=0):
    hits = [w for w in WORDS if w["line"] == lid and sub.lower() in w["src"].lower()]
    if len(hits) <= nth:
        raise SystemExit(f"word '{sub}' not in {lid}")
    return round(hits[nth]["t0"], 3)







K = dict(
    zweiten=wt("l00", "zweiten"), auto=wt("l00", "Auto"), crash=round(wt("l00", "kracht") + 0.06, 3), acht=wt("l01", "Acht"), fluss=wt("l01", "Fluss"),
    kreischen=wt("l02", "kreischen"), handys=wt("l02", "Handys"), extreme=wt("l03", "Extreme"), gefahr=wt("l03", "Gefahr"), hoehere=wt("l03", "höhere"), meiden=wt("l03", "Meiden"), keller3=wt("l03", "Keller"),
    kreuzung=wt("l04", "Kreuzung"), knoechel=wt("l04", "knöcheltief"), wagner1=wt("l05", "Wagner"), rennt=wt("l05", "rennt"), tiefgarage=wt("l05", "Tiefgarage"), retten=wt("l05", "retten"),
    strom=wt("l06", "Strom"), toeten=wt("l06", "töten"), sicherungen=wt("l06", "Sicherungen"), alle=wt("l06", "Alle"),
    trink=wt("l07", "Trinkwasser"), heizoel=wt("l07", "Heizöl"), benzin=wt("l07", "Benzin"), abwasser=wt("l07", "Abwasser"),
    badewanne=wt("l08", "Badewanne"), liter=wt("l08", "150"), topf=wt("l08", "Topf"), flasche=wt("l08", "Flasche"),
    drei=wt("l09", "drei"), erdgeschoss=wt("l09", "Erdgeschoss"), verschwunden=wt("l09", "verschwunden"),
    fuenfzehn=wt("l10", "Fünfzehn"), umwerfen=wt("l10", "umwerfen"), dreissig=wt("l10", "Dreißig"), auto10=wt("l10", "Auto"),
    wagner2=wt("l11", "Wagner"), nicht=wt("l11", "nicht"),
    eins=wt("l12", "eins"), zwei=wt("l12", "zwei"), drei2=wt("l12", "drei"), dach=wt("l12", "Dach."),
    tag=wt("l13", "Tag"), regen=wt("l13", "Regen"), wnicht=wt("l13", "nicht"),
    klopft=wt("l14", "klopft"), tuer=wt("l14", "Tür"), wagner3=wt("l15", "Wagner"), nass=wt("l15", "Klatschnass"), leben=wt("l15", "Leben"),
    laken=wt("l16", "Laken"), hubi=wt("l16", "Hubschrauber"), einen=wt("l17", "einen"), zweit=wt("l17", "zweit"), teil=wt("l18", "Teil"),
)
IDS = [l["id"] for l in TL["lines"]]
for i in IDS:
    K[i] = L0(i)
DUR = round(L1("l18") + 0.7, 2)

S = []
def shot(s, view, **kw):
    kw.setdefault("fx", 540); kw.setdefault("fy", 760); kw.setdefault("k0", 1.0); kw.setdefault("k1", 1.08)
    S.append(dict(s=round(s, 3), view=view, **kw))
shot(0, "phone", k0=1.9, k1=1.05)
shot(0.55, "window", mode="night", fy=720, k0=1.0, k1=1.18)
shot(K["crash"] - 0.04, "window", mode="night", fx=560, fy=760, k0=1.3, k1=1.38, tilt=-0.02)
shot(K["l01"] - 0.1, "window", mode="night", fx=560, fy=760, k0=1.38, k1=1.38, freeze=True)
shot(K["l01"] + 0.75, "window", mode="sunset", fy=760, k0=1.0, k1=1.1)
shot(L0("l02") - 0.08, "building", phones=True, you=True, lit=0.7, fy=780, k0=0.96, k1=1.05)
shot(K["handys"] - 0.1, "building", phones=True, you=True, lit=0.7, fx=360, fy=660, k0=1.5, k1=1.6)
shot(L1("l02") - 0.02, "phone", k0=1.7, k1=1.0)
shot(L0("l03") - 0.05, "phone", k0=1.0, k1=1.06)
shot(K["meiden"] - 0.1, "phone", fy=820, k0=1.25, k1=1.3, tilt=0.02)
shot(L0("l04") - 0.08, "crossing", k0=1.0, k1=1.15)
shot(L0("l05") - 0.08, "hall", k0=1.0, k1=1.1)
shot(K["retten"] - 0.35, "hall", fy=900, k0=1.35, k1=1.45)
shot(L0("l06") - 0.08, "fuse", k0=1.0, k1=1.06)
shot(K["sicherungen"] - 0.15, "fuse", fy=780, k0=1.25, k1=1.32, tilt=-0.02)
shot(L0("l07") - 0.08, "card_water", k0=1.0, k1=1.05)
shot(K["heizoel"] - 0.15, "card_water", fy=880, k0=1.15, k1=1.2)
shot(L0("l08") - 0.08, "bath", fy=900, k0=1.0, k1=1.1)
shot(K["topf"] - 0.2, "kitchen", fy=900, k0=1.0, k1=1.1)
shot(L0("l09") - 0.08, "building", level=[0.0, 1.0], you=True, lit=0.25, fy=820, k0=0.95, k1=1.05)
shot(L0("l10") - 0.08, "card_depth", k0=1.0, k1=1.05)
shot(K["dreissig"] - 0.12, "card_depth", fx=740, fy=800, k0=1.3, k1=1.35)
shot(L0("l11") - 0.08, "garage", fy=1150, k0=1.0, k1=1.18)
shot(L0("l12") - 0.08, "card_rules", fy=640, k0=1.15, k1=1.18)
shot(K["zwei"] - 0.2, "card_rules", fy=860, k0=1.15, k1=1.18)
shot(K["drei2"] - 0.2, "card_rules", fy=900, k0=1.05, k1=1.08)
shot(L0("l13") - 0.08, "window", mode="morning", k0=1.0, k1=1.1)
shot(L0("l14") - 0.08, "door", fy=800, k0=1.0, k1=1.06)
shot(L0("l15") - 0.08, "peephole", k0=1.0, k1=1.12)
shot(L0("l16") - 0.08, "facade", fy=800, k0=0.92, k1=1.0)
shot(L0("l17") - 0.08, "facade", two=True, fx=560, fy=680, k0=1.0, k1=1.15)
shot(L0("l18") - 0.1, "teil2", k0=1.0, k1=1.04)
SHOTS = S
LEVELS = [[0, 3.1], [K["l01"] + 0.75, 0.0], [K["kreuzung"] - 0.2, 0.1], [K["l09"], 1.4], [K["erdgeschoss"], 3.0], [K["l13"], 3.3]]
DAYCHIPS = [[0, "TAG 1 · 04:12"], [K["l01"] + 0.75, "TAG 0 · 20:12"], [K["l02"], "TAG 0 · 20:20"], [K["l05"], "TAG 0 · 20:31"], [K["l09"], "TAG 1 · 03:00"], [K["l13"], "TAG 1 · 07:40"], [K["l16"], "TAG 1 · 11:05"]]
BADGES = [dict(n=1, s="PROBLEM: STROM", t0=L0("l06") - 0.05, t1=L1("l06") + 0.1), dict(n=2, s="PROBLEM: TRINKWASSER", t0=L0("l07") - 0.05, t1=L1("l08") + 0.1)]
DAYCARDS = [[K["tag"] - 0.05, "TAG 1"]]
KEYS = sorted(round(w["t0"], 3) for w in WORDS if w["key"])
LABELS = [dict(s="STROM", x=540, y=1010, t=K["strom"], d=0.62, c="#FFD23F", size=210),
          dict(s="LEBENSGEFAHR", x=540, y=1010, t=K["toeten"], d=1.0, c="#FF4438", size=110),
          dict(s="STROM AUS", x=540, y=1010, t=K["alle"] + 0.05, d=0.75, c="#FFD23F", size=110, rot=0.05),
          dict(s="UNTER WASSER", x=540, y=600, t=K["verschwunden"], d=0.85, c="#5CE1FF", size=120),
          dict(s="VERMISST", x=540, y=760, t=K["nicht"], d=1.2, c="#FF4438", size=160),
          dict(s="LEBT!", x=540, y=1010, t=K["leben"], d=0.9, c="#2FD27A", size=150, rot=-0.06),
          dict(s="1 PLATZ · 2 MENSCHEN", x=540, y=1010, t=K["zweit"] - 0.05, d=1.0, c="#FFD23F", size=90)]
LIGHTNING = [0.75, 1.95, round(K["kreischen"] + 0.3, 3), round(L0("l04") + 0.9, 3), round(L0("l09") + 0.1, 3), round(K["verschwunden"] - 0.3, 3), round(L0("l11") + 0.25, 3), round(L0("l11") + 1.3, 3)]
ALARMS = [[0, 0.55], [L1("l02"), round(L0("l03") - 0.05, 3)]]
WIPES = [round(L0("l04") - 0.08, 3), round(L0("l09") - 0.08, 3), round(L0("l11") - 0.08, 3), round(L0("l16") - 0.08, 3), round(L0("l18") - 0.1, 3)]
IFRAMES = [K["crash"], K["toeten"], K["verschwunden"], K["nicht"], K["klopft"]]
GLITCHES = [K["kreischen"], K["gefahr"], K["toeten"], K["alle"], K["abwasser"], K["verschwunden"], K["umwerfen"], K["nicht"], K["wnicht"], K["klopft"], K["zweit"]]
IMPACTS = [[K["crash"], 560, 700], [K["gefahr"], 540, 760], [K["toeten"], 540, 760], [K["verschwunden"], 540, 900], [K["nicht"], 540, 1100], [K["tag"] - 0.05, 540, 640], [K["leben"], 540, 760], [K["zweit"], 540, 700]]
SHAKES = [[K["crash"], 0.6, 26], [0.0, 0.5, 14], [K["kreischen"], 0.6, 8], [K["gefahr"], 0.3, 10], [K["toeten"], 0.4, 14], [K["verschwunden"], 0.5, 14], [K["umwerfen"], 0.3, 10], [K["nicht"], 0.4, 12],
          [K["klopft"], 0.2, 8], [K["klopft"] + 0.22, 0.2, 8], [K["klopft"] + 0.44, 0.2, 8], [K["zweit"], 0.3, 8]]
FLASHES = [[0.0, 0.8], [0.55, 0.5], [K["crash"], 0.95], [L1("l02"), 0.6], [K["toeten"], 0.4], [K["l01"] + 0.75, 0.5], [K["tag"] - 0.05, 0.3], [K["leben"], 0.3]]

def world_file():
    js = "\n".join(open(os.path.join(HERE, p)).read() for p in ("work/_prims.js", "work/_car.js", "work/_scenes.js", "work/_render.js"))
    consts = (f"const K = {json.dumps(K)};\nconst SHOTS = {json.dumps(SHOTS)};\nconst LABELS = {json.dumps(LABELS, ensure_ascii=False)};\n"
              f"const BADGES = {json.dumps(BADGES, ensure_ascii=False)};\nconst DAYCARDS = {json.dumps(DAYCARDS, ensure_ascii=False)};\nconst DAYCHIPS = {json.dumps(DAYCHIPS, ensure_ascii=False)};\n"
              f"const LEVELS = {json.dumps(LEVELS)};\nconst LIGHTNING = {json.dumps(LIGHTNING)};\nconst ALARMS = {json.dumps(ALARMS)};\nconst WIPES = {json.dumps(WIPES)};\nconst IFRAMES = {json.dumps(IFRAMES)};\nconst GLITCHES = {json.dumps(GLITCHES)};\n"
              f"const IMPACTS = {json.dumps(IMPACTS)};\nconst KEYS = {json.dumps(KEYS)};\nconst SHAKES = {json.dumps(SHAKES)};\nconst FLASHES = {json.dumps(FLASHES)};\nconst DUR = {DUR};\nconst COVER = {'true' if COVER else 'false'};\n")
    return f"""<template>
  <style>
  #root{{position:absolute;inset:0;overflow:hidden;background:#1B2440;font-family:"Oswald",sans-serif}}
  #w-canvas{{position:absolute;left:0;top:0;width:1080px;height:1920px}}
  .fw1{{position:absolute;left:0;top:0;opacity:0;font-family:"League Gothic";font-size:20px}}
  .fw2{{position:absolute;left:0;top:0;opacity:0;font-family:"Oswald";font-weight:700;font-size:20px}}
  </style>
  <div id="root" data-composition-id="world" data-width="1080" data-height="1920">
    <canvas id="w-canvas" width="1080" height="1920"></canvas>
    <div class="fw1">ÄÖÜß ◀ ⚠ ⇧ ⛽</div><div class="fw2">ÄÖÜß ·</div>
  </div>
  <script>
{consts}
{js}
  </script>
</template>
"""

COLORS = {"hot": "#FFA51F", "red": "#FF4438", "cool": "#5CE1FF"}

def caption_groups():
    groups, cur = [], []
    for w in WORDS:
        if cur and (len(cur) >= 3 or cur[-1]["line"] != w["line"] or cur[-1]["w"][-1] in ".?!:,"
                    or sum(len(x["w"]) + 1 for x in cur) + len(w["w"]) > 15 or w["t0"] - cur[-1]["t1"] > 0.15):
            groups.append(cur); cur = []
        cur.append(w)
    if cur:
        groups.append(cur)
    out = []
    for i, g in enumerate(groups):
        t0 = max(0.1, g[0]["t0"] - 0.04)
        nxt = groups[i + 1][0]["t0"] - 0.04 if i + 1 < len(groups) else g[-1]["t1"] + 0.6
        out.append((g, round(t0, 3), round(min(nxt, g[-1]["t1"] + 0.4, DUR - 0.05), 3)))
    return out

def captions_file():
    divs, js = [], []
    for i, (g, t0, t1) in enumerate(caption_groups()):
        words = " ".join(f'<span id="c-g{i}-{j}" class="w {w["cls"]}">{html.escape(w["w"].rstrip(".,:;"))}</span>' for j, w in enumerate(g))
        total = sum(len(w["w"]) for w in g) + len(g) - 1
        fs = min(112, int(620 / (0.4 * max(total, 1))))
        style = f' style="font-size:{fs}px"' if fs < 112 else ""
        divs.append(f'<div id="c-g{i}" class="cg"{style}>{words}</div>')
        fi = min(0.12, max(0.04, (t1 - t0) * 0.35)); fo = max(t1 - 0.07, t0 + fi + 0.01)
        js.append(f'tl.fromTo("#c-g{i}", {{opacity:0, scale:0.86, y:14}}, {{opacity:1, scale:1, y:0, duration:{F(fi)}, ease:"back.out(2)"}}, {F(t0)});')
        js.append(f'tl.to("#c-g{i}", {{opacity:0, duration:{F(max(0.02, t1 - fo))}, ease:"power2.in"}}, {F(fo)});')
        js.append(f'tl.set("#c-g{i}", {{opacity:0, visibility:"hidden"}}, {F(t1)});')
        for j, w in enumerate(g):
            wt0 = max(t0, w["t0"] - 0.02)
            js.append(f'tl.fromTo("#c-g{i}-{j}", {{scale:1}}, {{scale:1.1, duration:0.07, ease:"power2.out"}}, {F(wt0)});')
            js.append(f'tl.to("#c-g{i}-{j}", {{scale:1, duration:0.16, ease:"power2.inOut"}}, {F(wt0 + 0.08)});')
            if not w["cls"]:
                js.append(f'tl.set("#c-g{i}-{j}", {{color:"#FFE14A"}}, {F(wt0)});')
                js.append(f'tl.set("#c-g{i}-{j}", {{color:"#FFFFFF"}}, {F(min(t1, max(wt0 + 0.12, w["t1"])))});')
    css_cls = "".join(f".cg .{k}{{color:{v}}}" for k, v in COLORS.items())
    return f"""<template>
  <style>
  #root{{position:absolute;inset:0;pointer-events:none}}
  .cg{{position:absolute;left:136px;top:1046px;width:628px;height:188px;display:flex;flex-wrap:wrap;justify-content:center;align-content:center;column-gap:30px;
      font:400 112px/1.0 "League Gothic",sans-serif;letter-spacing:2px;text-transform:uppercase;color:#FFFFFF;-webkit-text-stroke:10px #1A0A0A;paint-order:stroke fill;
      text-shadow:0 6px 0 rgba(0,0,0,.45);opacity:0;overflow:visible;transform-origin:50% 50%}}
  .cg .w{{display:inline-block;transform-origin:50% 60%}}
  {css_cls}
  </style>
  <div id="root" data-composition-id="captions" data-width="1080" data-height="1920">
    {''.join(divs)}
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    {chr(10).join('    ' + j for j in js)}
    window.__timelines["captions"] = tl;
  </script>
</template>
"""

SFX = []
def sfx(f, t0, vol=0.4, dur=None, fade=0.0):
    SFX.append((f"s{len(SFX):03d}-{f}", f, round(max(0, t0), 3), vol, dur, fade))

def plan_sfx():
    # cold open: alarm blast on frame 1, then the car drifts at the window and crashes into it
    sfx("alarmstab", 0.0, 0.62); sfx("impact-bass-2", 0.0, 0.45); sfx("glitch", 0.5, 0.25); sfx("whoosh-cinematic", 0.5, 0.35)
    for a, b in [(0.55, K["l01"] - 0.1), (L0("l02"), L1("l05")), (L0("l09"), L1("l11") + 0.3), (L0("l13"), K["regen"] + 0.6)]:
        t = a
        while t < b - 0.3:
            sfx("rainbed", t, 0.16, min(5.3, b - t), 0.4); t += 5.2
    for lt in LIGHTNING:
        sfx("thunder", lt - 0.05, 0.35); sfx("thunder2", lt + 0.2, 0.18)
    sfx("flood", 0.55, 0.28, 3.8, 0.5); sfx("riser", 0.7, 0.22, K["crash"] - 0.75, 0.1); sfx("heartfast", 0.6, 0.22, K["crash"] - 0.6, 0.2)
    sfx("glass", K["crash"] - 0.02, 0.62); sfx("glass2", K["crash"], 0.45); sfx("impact-bass-1", K["crash"] - 0.02, 0.55); sfx("boom", K["crash"], 0.4); sfx("splash", K["crash"] + 0.05, 0.45); sfx("subdrop", K["crash"], 0.35)
    sfx("rewind", K["l01"] - 0.12, 0.4); sfx("vhs", K["l01"] - 0.05, 0.25); sfx("whoosh-cinematic", K["l01"] + 0.6, 0.3); sfx("chime", K["l01"] + 0.8, 0.2)
    # the alarm: every phone in the house, full blast in the pause after "gleichzeitig"
    sfx("alarmcb", K["kreischen"] - 0.05, 0.55); sfx("impact-bass-2", K["kreischen"] - 0.03, 0.35); sfx("siren", K["kreischen"] + 0.4, 0.15, 3.0, 0.5)
    sfx("impact-bass-1", L1("l02"), 0.45); sfx("glitch", L1("l02"), 0.3); sfx("alarmcb", L0("l03") + 1.4, 0.32, 3.4, 1.0)
    sfx("stamp", K["gefahr"] - 0.03, 0.45); sfx("swish", K["meiden"] - 0.15, 0.25)
    for w in WIPES:
        sfx("splash", w - 0.12, 0.45); sfx("whoosh2", w - 0.25, 0.3)
    sfx("flood", K["kreuzung"] - 0.3, 0.32, 3.0, 0.5); sfx("splash", K["knoechel"], 0.3)
    sfx("whoosh3", L0("l05") - 0.15, 0.25); sfx("swish", K["rennt"] - 0.1, 0.3); sfx("heartslow", K["tiefgarage"], 0.25); sfx("pop", K["retten"] - 0.05, 0.2)
    sfx("electric", K["strom"] - 0.05, 0.4); sfx("impact-bass-2", K["strom"], 0.3); sfx("electric", K["toeten"] - 0.1, 0.5); sfx("impact-bass-2", K["toeten"], 0.4); sfx("boom", K["toeten"], 0.3)
    n = 12
    for i in range(n):
        sfx("click", K["sicherungen"] + i * ((K["alle"] - K["sicherungen"] + 0.25) / n), 0.42)
    sfx("powerdown", K["alle"] + 0.1, 0.45, 1.0, 0.3)
    sfx("whoosh", L0("l07") - 0.15, 0.25); sfx("pop", K["trink"] + 0.3, 0.3); sfx("error", K["trink"] + 0.35, 0.22)
    for k in ("heizoel", "benzin", "abwasser"):
        sfx("pop", K[k] - 0.05, 0.32)
    sfx("glitch", K["abwasser"] + 0.05, 0.2)
    sfx("tapfill", K["badewanne"] - 0.1, 0.35, 3.0, 0.6); sfx("chime", K["liter"] + 0.6, 0.25); sfx("pour", K["topf"] - 0.05, 0.3); sfx("pour", K["flasche"] - 0.05, 0.3)
    sfx("rumble", L0("l09") - 0.1, 0.35, 2.4, 0.5); sfx("flood", L0("l09"), 0.35, 2.6, 0.5); sfx("subdrop", K["verschwunden"], 0.5); sfx("boom", K["verschwunden"], 0.3); sfx("splash", K["verschwunden"] - 0.05, 0.4); sfx("revswell", K["verschwunden"] + 0.1, 0.25, 0.8, 0.2)
    sfx("whoosh", L0("l10") - 0.15, 0.25); sfx("flood", K["fuenfzehn"], 0.2, 2.2, 0.5); sfx("thud", K["umwerfen"], 0.4); sfx("splash", K["umwerfen"] + 0.05, 0.3); sfx("whoosh2", K["dreissig"] - 0.1, 0.3); sfx("splash", K["auto10"], 0.3)
    sfx("heartslow", L0("l11"), 0.35); sfx("electric", K["nicht"] - 0.4, 0.2); sfx("subdrop", K["nicht"], 0.45); sfx("impact-bass-1", K["nicht"], 0.3)
    for k in ("eins", "zwei", "drei2"):
        sfx("stamp", K[k] - 0.05, 0.45); sfx("swish", K[k] - 0.2, 0.22)
    sfx("impact-bass-2", K["tag"] - 0.05, 0.3); sfx("whoosh", K["tag"] - 0.2, 0.25); sfx("glitch", K["wnicht"], 0.25); sfx("subdrop", K["wnicht"], 0.35)
    sfx("knock", K["klopft"] - 0.02, 0.7); sfx("knock", K["klopft"] + 0.4, 0.5); sfx("heartfast", K["tuer"], 0.25, 1.4, 0.3)
    sfx("creak", L0("l15") - 0.1, 0.35); sfx("splash", K["nass"], 0.2); sfx("riserhit", K["leben"] - 0.3, 0.3); sfx("chime", K["leben"], 0.3)
    sfx("swish", K["laken"] - 0.1, 0.3); sfx("heli", K["hubi"] - 0.9, 0.45, 4.2, 0.6)
    sfx("impact-bass-1", K["zweit"] - 0.03, 0.35); sfx("heartfast", K["einen"], 0.25, 1.6, 0.3)
    sfx("boom", K["teil"] - 0.05, 0.3); sfx("riserhit", L0("l18") - 0.2, 0.25)

SR = MB.SR
def load(p): return MB.load(p)

def mix_bed():
    voice = load(os.path.join(HERE, "assets", "audio", "voice.wav"))
    n = int((DUR + 0.5) * SR)
    music = np.zeros(n, np.float32); fx = np.zeros(n, np.float32)
    drone = load(os.path.join(HERE, "assets", "audio", "drone.mp3")); pulse = load(os.path.join(HERE, "assets", "audio", "pulse.mp3"))
    light = load(os.path.join(HERE, "assets", "audio", "music_light.mp3"))
    for trk, g, a, b in [(drone, 0.13, 0, DUR), (pulse, 0.08, L0("l02"), L1("l12")), (light, 0.1, L0("l15") - 0.3, L1("l16") + 0.2)]:
        i0, i1 = int(a * SR), min(n, int(b * SR)); L = min(i1 - i0, len(trk)); env = np.ones(L, np.float32); fi, fo = int(0.5 * SR), int(0.6 * SR)
        env[:fi] *= np.linspace(0, 1, fi); env[-fo:] *= np.linspace(1, 0, fo)
        music[i0:i0 + L] += g * trk[:L] * env
    cache = {}
    for (sid, f, st, vol, dur, fade) in SFX:
        if f not in cache:
            cache[f] = load(os.path.join(HERE, "assets", "sfx", f + ".mp3"))
        MB.place(fx, cache[f], st, vol, dur, fade)
    act = MB.voice_activity(voice, n)
    bed = MB.duck(music, act, 0.6) + 0.8 * MB.duck(fx, act, 0.4)
    bed = MB.protect_dialogue(bed, voice, gap_db=12.0)
    peak = float(np.max(np.abs(bed))) or 1
    if peak > 0.95: bed *= 0.95 / peak
    sf.write(os.path.join(HERE, "assets", "audio", "bed.wav"), np.stack([bed, bed], 1), SR)
    ondisk, _ = sf.read(os.path.join(HERE, "assets", "audio", "bed.wav"), dtype="float32")
    print("  speech gap (bed.wav vs voice):", MB.speech_gap_report(voice, ondisk.mean(1)))
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-loglevel", "error", "-i", os.path.join(HERE, "assets", "audio", "voice.wav"), "-af",
                    "equalizer=f=3000:t=q:w=1.2:g=2.5,equalizer=f=180:t=q:w=1:g=-1.5", os.path.join(HERE, "assets", "audio", "voice_eq.wav")], check=True)

def index_file():
    au = [f'      <audio id="a-voice" class="clip" src="assets/audio/voice_eq.wav" data-start="0" data-duration="{F(DUR)}" data-track-index="3" data-volume="1"></audio>',
          f'      <audio id="a-bed" class="clip" src="assets/audio/bed.wav" data-start="0" data-duration="{F(DUR)}" data-track-index="4" data-volume="1"></audio>']
    return f"""<!doctype html>
<html lang="de">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <title>Folge 14 – Hochwasser im zweiten Stock</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #06060A; }}
      #root {{ position: relative; width: 1080px; height: 1920px; overflow: hidden; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{F(DUR)}" data-width="1080" data-height="1920">
      <div id="world" data-composition-id="world" data-composition-src="compositions/world.html" data-start="0" data-duration="{F(DUR)}" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920" style="z-index:1"></div>
      <div id="captions"{' data-hidden="true"' if COVER else ''} data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="{F(DUR)}" data-track-index="2" data-track-kind="captions" data-width="1080" data-height="1920" style="z-index:20"></div>
{chr(10).join(au)}
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
"""

COVER = "--cover" in sys.argv

if __name__ == "__main__":
    plan_sfx()
    have = {f.rsplit(".", 1)[0] for f in os.listdir(os.path.join(HERE, "assets", "sfx"))}
    missing = sorted({f for _, f, *_ in SFX if f not in have})
    if missing:
        raise SystemExit(f"missing sfx: {missing}")
    if "--no-audio" not in sys.argv and not COVER:
        mix_bed()
    os.makedirs(os.path.join(HERE, "compositions"), exist_ok=True)
    open(os.path.join(HERE, "compositions", "world.html"), "w").write(world_file())
    open(os.path.join(HERE, "compositions", "captions.html"), "w").write(captions_file())
    open(os.path.join(HERE, "index.html"), "w").write(index_file())
    print("built", DUR, "s,", len(SFX), "sfx,", len(caption_groups()), "caption groups")
