"""Folge 10 – Der Bär und die Kettensäge. HyperFrames builder (canvas world + HUD + captions + ducked audio bed).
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
    kettensaege=wt("l00", "Kettensäge"), wut=wt("l00", "Wut"), zehn=wt("l01", "Zehn"),
    aus=wt("l02", "Ausgeschaltet"), harmlos=wt("l02", "harmlos"),
    stupst=wt("l03", "stupst"), ritzt=wt("l03", "ritzt"), winziger=wt("l03", "winziger"),
    denkt=wt("l04", "denkt"), angegriffen=wt("l04", "angegriffen"),
    schlaegt=wt("l05", "schlägt"), kippt=wt("l05", "kippt"), tiefer=wt("l05", "tiefer"),
    beisst=wt("l06", "beißt"), reisst=wt("l06", "reißt"), erwischt=wt("l06", "erwischt"), starter=wt("l06", "Starterseil"),
    bruellt=wt("l07", "brüllt"), kaempft=wt("l07", "kämpft"), schlimmer=wt("l07", "schlimmer"),
    saege8=wt("l08", "Säge"), reaktion=wt("l08", "Reaktion"),
    treibsand=wt("l09", "Treibsand"), zappelt=wt("l09", "zappelt"), fester=wt("l09", "fester"), ruhig=wt("l09", "ruhig"), huefte=wt("l09", "Hüfte"),
    jeden=wt("l10", "jeden"), hupt=wt("l10", "hupt"), kratzer=wt("l10", "Kratzer"), ego=wt("l10", "Ego"),
    zurueck=wt("l11", "zurück"), dicht=wt("l11", "dicht"), steigst=wt("l11", "steigst"),
    nerven=wt("l12", "Nerven"), zeit=wt("l12", "Zeit"), fuehrer=wt("l12", "Führerschein"),
    zaehl=wt("l13", "zähl"), bis=wt("l13", "bis"), drei=wt("l13", "drei"), der=wt("l13", "Der"), weiter=wt("l13", "weitergehen"),
    kampf=wt("l14", "Kampf"), schick=wt("l14", "Schick"),
)
IDS = [l["id"] for l in TL["lines"]]
for i in IDS:
    K[i] = L0(i)
DUR = round(L1("l14") + 0.5, 2)

EYE = (463, 842)
SHOTS = [
    dict(s=0, view="cold", fx=930, fy=640, k0=3.0, k1=2.5, hard=True),
    dict(s=0.42, view="cold", fx=540, fy=760, k0=1.35, k1=1.1, hard=True),
    dict(s=2.75, view="cold", fx=470, fy=560, k0=1.9, k1=2.15, hard=True),
    dict(s=L0("l02") - 0.08, view="forest", fx=560, fy=820, k0=0.95, k1=1.0),
    dict(s=K["aus"] - 0.12, view="forest", fx=860, fy=850, k0=2.1, k1=2.3, hard=True),
    dict(s=K["harmlos"] + 0.45, view="forest", fx=520, fy=840, k0=1.1, k1=1.16, hard=True),
    dict(s=L0("l03") - 0.08, view="poke", fx=480, fy=960, k0=1.0, k1=1.2, fx1=400, fy1=990, ease="io"),
    dict(s=K["ritzt"] - 0.08, view="poke", fx=470, fy=1070, k0=2.6, k1=2.9, slow=0.35, hard=True),
    dict(s=K["ritzt"] + 0.6, view="poke", fx=330, fy=1060, k0=1.3, k1=1.36, hard=True),
    dict(s=L0("l04") - 0.08, view="think", fx=560, fy=760, k0=1.0, k1=1.05),
    dict(s=K["angegriffen"] - 0.42, view="think", fx=EYE[0], fy=EYE[1], k0=1.6, k1=1.65, hard=True),
    dict(s=K["angegriffen"] - 0.16, view="think", fx=EYE[0], fy=EYE[1], k0=2.3, k1=2.35, hard=True),
    dict(s=K["angegriffen"] + 0.08, view="think", fx=EYE[0], fy=EYE[1], k0=3.3, k1=3.5, hard=True),
    dict(s=L0("l05") - 0.08, view="hit", fx=520, fy=900, k0=1.0, k1=1.1, tilt=-0.04),
    dict(s=K["tiefer"] - 0.1, view="hit", fx=800, fy=1000, k0=1.8, k1=1.9, tilt=0.05, hard=True),
    dict(s=L0("l06") - 0.08, view="bite", fx=480, fy=900, k0=1.0, k1=1.15),
    dict(s=K["erwischt"] - 0.06, view="bite", fx=200, fy=990, k0=1.8, k1=2.2, slow=0.45, hard=True),
    dict(s=L0("l07") - 0.08, view="roar", fx=540, fy=760, k0=1.05, k1=1.12),
    dict(s=K["bruellt"] + 0.32, view="roar", fx=940, fy=650, k0=2.6, k1=2.8, hard=True, tilt=0.06),
    dict(s=K["bruellt"] + 0.7, view="roar", fx=470, fy=560, k0=2.1, k1=2.25, hard=True, tilt=-0.05),
    dict(s=K["kaempft"] - 0.12, view="roar", fx=540, fy=780, k0=1.0, k1=1.14),
    dict(s=L0("l08") - 0.08, view="compare", fx=540, fy=720, k0=1.0, k1=1.04),
    dict(s=L0("l09") - 0.08, view="sand", fx=540, fy=820, k0=1.0, k1=1.04),
    dict(s=K["zappelt"] - 0.1, view="sand", fx=290, fy=880, k0=1.7, k1=1.8, hard=True, tilt=-0.03),
    dict(s=K["ruhig"] - 0.1, view="sand", fx=800, fy=880, k0=1.7, k1=1.75, hard=True),
    dict(s=K["huefte"] - 0.25, view="sand", fx=540, fy=840, k0=1.05, k1=1.08, hard=True),
    dict(s=L0("l10") - 0.08, view="road", fx=460, fy=900, k0=1.0, k1=1.04),
    dict(s=K["hupt"] - 0.1, view="road", fx=180, fy=960, k0=1.8, k1=1.9, hard=True),
    dict(s=K["ego"] - 0.4, view="road", fx=740, fy=700, k0=1.9, k1=2.0, hard=True),
    dict(s=K["zurueck"] - 0.3, view="road", fx=460, fy=900, k0=1.05, k1=1.1, hard=True),
    dict(s=K["dicht"] - 0.1, view="road", fx=640, fy=990, k0=1.45, k1=1.6, tilt=0.06, hard=True),
    dict(s=K["steigst"] - 0.1, view="road", fx=300, fy=830, k0=1.6, k1=1.7, hard=True, tilt=-0.04),
    dict(s=L0("l12") - 0.08, view="cost", fx=540, fy=760, k0=1.0, k1=1.05),
    dict(s=K["fuehrer"] - 0.1, view="cost", fx=540, fy=930, k0=1.4, k1=1.45, hard=True),
    dict(s=L0("l13") - 0.08, view="three", fx=540, fy=760, k0=1.0, k1=1.06),
    dict(s=K["der"] - 0.12, view="three", fx=540, fy=840, k0=1.0, k1=1.08),
    dict(s=L0("l14") - 0.08, view="end", fx=540, fy=760, k0=1.0, k1=1.08),
]
IFRAMES = [0.42, K["schlaegt"], K["bruellt"], K["kaempft"], K["steigst"], K["fuehrer"]]
RADIAL = [[0, K["wut"], 0.8], [K["angegriffen"] + 0.08, K["angegriffen"] + 0.6, 1.0], [K["bruellt"], K["schlimmer"] + 0.4, 1.0], [K["steigst"], K["steigst"] + 0.5, 0.7], [K["drei"], K["drei"] + 0.4, 0.5]]
CARDS = [dict(s="JEDEN TAG", t=K["jeden"] - 0.05, d=0.9)]
BPM = [[0, 188], [L0("l02") - 0.1, 72], [K["ritzt"], 88], [K["denkt"], 122], [K["schlaegt"], 150], [K["beisst"], 172], [K["bruellt"], 206],
       [L0("l08"), 110], [L0("l09"), 92], [K["zappelt"], 140], [K["ruhig"], 84], [K["hupt"], 108], [K["zurueck"], 142], [K["steigst"], 178],
       [K["zaehl"], 125], [K["drei"], 82], [K["der"], 70]]
BPM_END = DUR
KEYS = sorted(round(w["t0"], 3) for w in WORDS if w["key"])
LABELS = [dict(s="WUT", x=540, y=1000, t=K["wut"], d=0.75, c="#FF4438", size=160, rot=-0.1), dict(s="ANGRIFF?!", x=540, y=1000, t=K["angegriffen"] + 0.1, d=0.6, c="#FF4438", size=120, rot=-0.06)]
GLITCHES = [K["wut"], K["angegriffen"], K["schlaegt"], K["starter"], K["bruellt"], K["kaempft"], K["reaktion"], K["fuehrer"], K["steigst"]] + [c["t"] for c in CARDS]
IMPACTS = [[0.42, 540, 760], [K["angegriffen"] + 0.08, 540, 760], [K["zaehl"], 540, 730], [K["bis"], 540, 730], [K["drei"], 540, 730], [0.25, 760, 600], [K["schlaegt"], 640, 760], [K["bruellt"], 700, 640], [K["steigst"], 480, 820], [K["fuehrer"], 540, 980], [K["schick"], 540, 560], [K["jeden"], 540, 560]]
SHAKES = [[0, 0.4, 16], [K["wut"], 0.3, 10], [K["angegriffen"], 0.3, 10], [K["schlaegt"], 0.4, 16], [K["kippt"], 0.3, 8], [K["tiefer"], 0.3, 8], [K["reisst"], 0.3, 10],
          [K["bruellt"], 0.6, 24], [K["hupt"], 0.3, 8], [K["zurueck"], 0.3, 8], [K["steigst"], 0.4, 12], [K["fuehrer"], 0.3, 10]]
FLASHES = [[0.14, 0.55], [K["wut"], 0.6], [L0("l02") - 0.1, 0.4], [K["schlaegt"], 0.4], [K["bruellt"] - 0.05, 0.9], [K["fuehrer"] + 0.1, 0.4], [K["schick"] - 0.1, 0.4]]

def world_file():
    js = open(os.path.join(HERE, "scenes.js")).read() + "\n" + open(os.path.join(HERE, "lib.js")).read() + "\nstart();\n"
    consts = (f"const K = {json.dumps(K)};\nconst SHOTS = {json.dumps(SHOTS)};\nconst LABELS = {json.dumps(LABELS, ensure_ascii=False)};\n"
              f"const CARDS = {json.dumps(CARDS, ensure_ascii=False)};\n"
              f"const IFRAMES = {json.dumps(IFRAMES)};\nconst RADIAL = {json.dumps(RADIAL)};\nconst GLITCHES = {json.dumps(GLITCHES)};\nconst IMPACTS = {json.dumps(IMPACTS)};\nconst BPM = {json.dumps(BPM)};\nconst BPM_END = {BPM_END};\nconst KEYS = {json.dumps(KEYS)};\n"
              f"const SHAKES = {json.dumps(SHAKES)};\nconst FLASHES = {json.dumps(FLASHES)};\nconst DUR = {DUR};\nconst COVER = {'true' if COVER else 'false'};\n")
    return f"""<template>
  <style>
  #root{{position:absolute;inset:0;overflow:hidden;background:#14100E;font-family:"Oswald",sans-serif}}
  #w-canvas{{position:absolute;left:0;top:0;width:1080px;height:1920px}}
  .fw1{{position:absolute;left:0;top:0;opacity:0;font-family:"League Gothic";font-size:20px}}
  .fw2{{position:absolute;left:0;top:0;opacity:0;font-family:"Oswald";font-weight:700;font-size:20px}}
  </style>
  <div id="root" data-composition-id="world" data-width="1080" data-height="1920">
    <canvas id="w-canvas" width="1080" height="1920"></canvas>
    <div class="fw1">ÄÖÜ ♥ ◀</div><div class="fw2">ÄÖÜ</div>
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
    SFX.append((f"s{len(SFX):02d}-{f}", f, round(max(0, t0), 3), vol, dur, fade))

def plan_sfx():
    # cold open: running saw, roar, freeze on "Wut", VHS rewind
    sfx("subdrop", 0, 0.45); sfx("impact-bass-1", 0, 0.45); sfx("chainrun", 0, 0.32, K["wut"], 0.05); sfx("roar2", 0.15, 0.22); sfx("electric", 0.2, 0.12, 2.5, 0.4)
    sfx("impact-bass-2", K["wut"], 0.5); sfx("glitch", K["wut"] + 0.02, 0.25); sfx("chainstop", K["wut"], 0.2)
    sfx("vhs", K["wut"] + 0.35, 0.35, L0("l02") - K["wut"] - 0.4, 0.15); sfx("rewind", K["wut"] + 0.4, 0.3)
    # calm forest
    sfx("birds", L0("l02") - 0.1, 0.25, L1("l03") - L0("l02") + 0.2, 0.6); sfx("pop", K["aus"] - 0.1, 0.25); sfx("chime", K["harmlos"], 0.2)
    for i in range(4):
        sfx("thud", L0("l02") + 0.3 + i * 0.45, 0.12)
    sfx("sniff", K["harmlos"] + 0.3, 0.3); sfx("sniff", K["stupst"] - 0.35, 0.3); sfx("spark", K["ritzt"], 0.4); sfx("growl", K["ritzt"] + 0.25, 0.18, 1.2, 0.4); sfx("pop", K["winziger"] - 0.05, 0.25)
    sfx("heartslow", L0("l04") - 0.05, 0.3); sfx("growl", K["denkt"], 0.3, 1.6, 0.4); sfx("riserhit", K["angegriffen"] - 0.25, 0.3); sfx("glitch", K["angegriffen"] + 0.05, 0.2)
    sfx("whip", K["schlaegt"] - 0.1, 0.35); sfx("punch", K["schlaegt"], 0.45); sfx("impact-bass-2", K["schlaegt"], 0.35); sfx("thud", K["kippt"], 0.4); sfx("spark", K["tiefer"], 0.4); sfx("spark", K["tiefer"] + 0.12, 0.3)
    sfx("growl", K["beisst"] - 0.1, 0.35, 1.4, 0.3); sfx("whip", K["reisst"], 0.3); sfx("pullcord", K["erwischt"], 0.4); sfx("riser", K["erwischt"] - 0.2, 0.18, 1.4, 0.3); sfx("heartfast", K["erwischt"], 0.25, 1.4, 0.3)
    # engine roars
    sfx("pullcord", K["bruellt"] - 0.45, 0.4); sfx("chainstart", K["bruellt"] - 0.25, 0.5); sfx("chainrun", K["bruellt"] + 1.6, 0.35, L1("l07") - K["bruellt"] - 1.2, 0.3)
    sfx("subdrop", K["bruellt"], 0.5); sfx("impact-bass-1", K["bruellt"], 0.45); sfx("roar", K["bruellt"] + 0.35, 0.3)
    for i in range(7):
        sfx("punch" if i % 2 else "whip", K["kaempft"] - 0.1 + i * 0.22, 0.25)
    sfx("alarm", K["kaempft"], 0.2, 1.6, 0.4); sfx("spark", K["schlimmer"], 0.3)
    sfx("chainstop", L0("l08") - 0.1, 0.35); sfx("impact-bass-2", K["reaktion"], 0.35); sfx("whoosh-cinematic", K["reaktion"] - 0.5, 0.2)
    # quicksand
    sfx("whoosh2", L0("l09") - 0.12, 0.3)
    for i in range(5):
        sfx("squelch", K["zappelt"] + i * 0.3, 0.35)
    sfx("chime", K["ruhig"], 0.25); sfx("pop", K["huefte"] - 0.1, 0.25)
    # traffic
    sfx("city", L0("l10") - 0.1, 0.22, L1("l11") - L0("l10") + 0.3, 0.5); sfx("impact-bass-1", K["jeden"] - 0.05, 0.35); sfx("whoosh3", K["jeden"] - 0.2, 0.25)
    sfx("honk", K["hupt"] - 0.02, 0.4); sfx("error", K["kratzer"], 0.2); sfx("glitch", K["kratzer"] + 0.05, 0.15)
    sfx("honk2", K["zurueck"] - 0.25, 0.4); sfx("swish", K["dicht"] - 0.15, 0.3); sfx("cardoor", K["steigst"] + 0.1, 0.4); sfx("impact-bass-2", K["steigst"], 0.3)
    sfx("powerdown", K["nerven"], 0.22, 0.8, 0.3); sfx("powerdown", K["zeit"], 0.22, 0.8, 0.3); sfx("siren", K["fuehrer"] - 0.5, 0.25, 2.0, 0.5); sfx("thud", K["fuehrer"] + 0.1, 0.4)
    for k in ("zaehl", "bis", "drei"):
        sfx("tick", K[k] - 0.03, 0.3, 0.3, 0.05)
    sfx("chime", K["drei"] + 0.15, 0.3); sfx("birds", K["der"] - 0.2, 0.2, 3.0, 0.5); sfx("sniff", K["der"] + 0.2, 0.2)
    sfx("whoosh2", L0("l14") - 0.12, 0.25); sfx("riserhit", K["schick"] - 0.3, 0.3); sfx("chime", K["schick"] + 0.1, 0.25)
    # v2 extras: hard cuts, impact frames, zoom steps, slow motion, rips and bursts
    for sh in SHOTS[1:]:
        if sh.get("hard"):
            sfx("swish", sh["s"] - 0.06, 0.22)
    for ft in IFRAMES:
        sfx("boom", ft, 0.35)
    for k, dt in enumerate([-0.42, -0.16, 0.08]):
        sfx("impact-bass-1" if k < 2 else "subdrop", K["angegriffen"] + dt, 0.35 + 0.1 * k)
    sfx("scratch", K["wut"] - 0.02, 0.35)
    sfx("revswell", K["ritzt"] - 0.1, 0.25, 0.7, 0.2); sfx("heartslow", K["ritzt"], 0.3)
    sfx("revswell", K["erwischt"] - 0.1, 0.25, 1.0, 0.2); sfx("heartslow", K["erwischt"] + 0.1, 0.3)
    sfx("woodsplit", K["tiefer"], 0.4)
    sfx("electric", K["nerven"] + 0.45, 0.25, 0.6, 0.2); sfx("electric", K["zeit"] + 0.45, 0.25, 0.6, 0.2)
    sfx("tear", K["fuehrer"] + 0.25, 0.5)
    for k in ("zaehl", "bis", "drei"):
        sfx("impact-bass-2", K[k], 0.25)
    for i in range(5):
        sfx("squelch", K["zappelt"] + 1.5 + i * 0.3, 0.25)

SR = MB.SR
def load(p): return MB.load(p)

def mix_bed():
    voice = load(os.path.join(HERE, "assets", "audio", "voice.wav"))
    n = int((DUR + 0.5) * SR)
    music = np.zeros(n, np.float32); fx = np.zeros(n, np.float32)
    drone = load(os.path.join(HERE, "assets", "audio", "drone.mp3")); pulse = load(os.path.join(HERE, "assets", "audio", "pulse.mp3"))
    for trk, g, a, b in [(drone, 0.13, 0, K["wut"]), (drone, 0.12, L0("l02"), DUR), (pulse, 0.08, L0("l04") - 0.1, L1("l08")), (pulse, 0.07, L0("l10"), L1("l12"))]:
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
    <title>Folge 10 – Der Bär und die Kettensäge</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #14100E; }}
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
