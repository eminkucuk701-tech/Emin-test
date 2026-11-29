"""Folge 9 – Stell dir vor, du kannst nie wieder schlafen. HyperFrames builder (canvas world + HUD + captions + ducked audio bed).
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
    nie=wt("l00", "nie"), schlafen0=wt("l00", "schlafen"), dritten=wt("l00x", "dritten"), passiert=wt("l00x", "passiert"),
    praktisch=wt("l01", "praktisch"), acht=wt("l01", "Acht"), vier=wt("l01", "Vier"),
    haken=wt("l03", "Haken"),
    siebzehn=wt("l04", "siebzehn"), halben=wt("l04", "halben"), promille=wt("l04", "Promille"),
    vierundzwanzig=wt("l05", "vierundzwanzig"), ganzen=wt("l05", "ganzen"), schluck=wt("l05", "Schluck"),
    sekunden=wt("l06", "Sekundenschlaf"), gehirn1=wt("l06", "Gehirn"), ab=wt("l06", "ab,"),
    hundert=wt("l07", "hundert"), zwei2=wt("l07", "zwei"), fuenfzig=wt("l07", "fünfzig"), blind=wt("l07", "blind"),
    tage2=wt("l08", "zwei"), muell=wt("l08", "Müll"), spuelt=wt("l08", "spült"), schlaf8=wt("l08", "Schlaf"),
    heiss=wt("l08b", "Heißhunger"), hungerh=wt("l08b", "Hungerhormone"),
    katze=wt("l08c", "Katze"), sechzehn=wt("l08c", "sechzehn"), bessere=wt("l08c", "bessere"),
    drei=wt("l09", "drei"), dinge=wt("l09", "Dinge"), nicht9=wt("l09", "nicht"), gestalten=wt("l09", "Gestalten"),
    rekord=wt("l10", "Rekord"), randy=wt("l10", "Randy"), elf=wt("l10", "elf"),
    gereizt=wt("l11", "gereizt"), vergass=wt("l11", "vergaß"), schlief=wt("l11", "schlief"), vierzehn=wt("l11", "vierzehn"),
    nie2=wt("l12", "nie"), zurueck=wt("l12", "zurückkommt"),
    teil=wt("l13", "Teil"),
)
IDS = [l["id"] for l in TL["lines"]]
for i in IDS:
    K[i] = L0(i)
DUR = round(L1("l13") + 0.45, 2)

SHOTS = [
    dict(s=0, view="eye", fx=540, fy=760, k0=1.0, k1=1.22),
    dict(s=1.72, view="montage", fx=540, fy=760, k0=1.0, k1=1.0),
    dict(s=L0("l00x") - 0.04, view="tease", fx=540, fy=760, k0=1.0, k1=1.15),
    dict(s=L0("l01") - 0.1, view="bed", fx=540, fy=740, k0=1.05, k1=1.18),
    dict(s=K["acht"] - 0.15, view="list", fx=540, fy=720, k0=1.0, k1=1.06),
    dict(s=L0("l03") - 0.06, view="hook", fx=540, fy=720, k0=1.0, k1=1.1),
    dict(s=L0("l04") - 0.06, view="prom", fx=540, fy=760, k0=1.0, k1=1.1),
    dict(s=L0("l06") - 0.06, view="drive", fx=540, fy=760, k0=1.0, k1=1.08),
    dict(s=L0("l07") - 0.06, view="top", fx=540, fy=760, k0=1.0, k1=1.06),
    dict(s=L0("l08") - 0.06, view="brain", fx=540, fy=740, k0=1.0, k1=1.12),
    dict(s=L0("l08b") - 0.06, view="hunger", fx=540, fy=740, k0=1.0, k1=1.1),
    dict(s=L0("l08c") - 0.06, view="cat", fx=540, fy=760, k0=1.0, k1=1.15),
    dict(s=L0("l09") - 0.06, view="halluc", fx=540, fy=740, k0=1.0, k1=1.16),
    dict(s=L0("l10") - 0.06, view="record", fx=540, fy=760, k0=1.0, k1=1.08),
    dict(s=L0("l11") - 0.06, view="after", fx=540, fy=740, k0=1.0, k1=1.08),
    dict(s=L0("l12") - 0.06, view="dark", fx=420, fy=760, k0=1.0, k1=1.3),
    dict(s=L0("l13") - 0.08, view="eyeend", fx=540, fy=760, k0=1.0, k1=1.12),
]
MONT_T0, MONT_D = 1.72, 0.29
MONT = [["drive", K["ab"] + 0.95], ["brain", K["muell"] + 0.6], ["halluc", K["gestalten"] + 0.1], ["record", K["elf"] + 0.3]]
CARDS = [dict(s="17 STUNDEN", t=L0("l04") - 0.03, d=0.95), dict(s="24 STUNDEN", t=L0("l05") - 0.03, d=0.9),
         dict(s="2 TAGE", t=L0("l08") - 0.03, d=0.95), dict(s="3 TAGE", t=L0("l09") - 0.03, d=0.95), dict(s="11 TAGE", t=K["elf"] - 0.05, d=0.9)]
HUD = [[L0("l04") - 0.05, "TAG 1", "WACH: 17 STUNDEN"], [L0("l05") - 0.05, "TAG 2", "WACH: 24 STUNDEN"], [L0("l06") - 0.05, "TAG 2", "WACH: 30 STUNDEN"],
       [L0("l08") - 0.05, "TAG 3", "WACH: 48 STUNDEN"], [L0("l09") - 0.05, "TAG 4", "WACH: 72 STUNDEN"], [L0("l10") - 0.05, "1964", "WACH: 264 STUNDEN"],
       [K["schlief"] - 0.2, "1964", "SCHLAF: 14 STUNDEN"]]
HUD_END = round(L1("l11") + 0.1, 3)
BLINKS = [[K["sekunden"] + 0.3, 0.6], [K["ab"] - 0.05, 0.45]]
LABELS = [dict(s="SEKUNDENSCHLAF", x=540, y=760, t=K["sekunden"] + 0.42, d=0.6, c="#FF4438", size=96),
          dict(s="REKORD!", x=760, y=880, t=K["rekord"] + 0.1, d=1.0, c="#E8B23A", size=96, rot=-0.12)]
KEYS = sorted(round(w["t0"], 3) for w in WORDS if w["key"])
SHAKES = [[0, 0.35, 14], [K["dritten"], 0.3, 10], [K["passiert"] + 0.2, 0.5, 22], [K["ab"] + 1.1, 0.5, 20], [K["gestalten"] + 0.1, 0.5, 18], [L0("l10") + 0.64, 0.3, 10], [K["teil"], 0.4, 12], [K["haken"], 0.3, 8], [K["sekunden"] + 0.3, 0.3, 10], [K["blind"], 0.3, 8], [K["dinge"], 0.5, 6], [K["nie2"], 0.4, 8], [K["schluck"], 0.25, 6]]
FLASHES = [[0, 0.6], [1.72, 0.5], [2.01, 0.4], [2.30, 0.4], [2.59, 0.4], [K["passiert"] + 0.25, 0.7], [L0("l03") - 0.06, 0.3], [K["ab"] + 1.12, 0.9], [K["gestalten"] + 0.15, 0.6], [L0("l10") + 0.64, 0.8], [L0("l13") - 0.08, 0.5]]
GLITCHES = [K["dritten"], K["passiert"] + 0.2, K["haken"], K["sekunden"] + 0.3, K["nicht9"], K["gestalten"] + 0.1, K["nie2"], K["teil"]] + [c["t"] for c in CARDS]
IMPACTS = [0.02, K["dritten"], K["passiert"] + 0.25, K["haken"], K["ab"] + 1.12, K["gestalten"] + 0.15, L0("l10") + 0.64, K["teil"]] + [c["t"] for c in CARDS]
ENERGY = [[L0("l04") - 0.05, 85], [L0("l05") - 0.05, 68], [L0("l06") - 0.05, 52], [L0("l08") - 0.05, 36], [L0("l09") - 0.05, 18], [L0("l10") - 0.05, 4], [K["schlief"] + 0.4, 100]]

def world_file():
    js = open(os.path.join(HERE, "scenes.js")).read() + "\n" + open(os.path.join(HERE, "lib.js")).read() + "\nstart();\n"
    consts = (f"const K = {json.dumps(K)};\nconst SHOTS = {json.dumps(SHOTS)};\nconst LABELS = {json.dumps(LABELS, ensure_ascii=False)};\n"
              f"const CARDS = {json.dumps(CARDS, ensure_ascii=False)};\nconst HUD = {json.dumps(HUD, ensure_ascii=False)};\nconst HUD_END = {HUD_END};\nconst BLINKS = {json.dumps(BLINKS)};\n"
              f"const MONT = {json.dumps(MONT)};\nconst MONT_T0 = {MONT_T0}, MONT_D = {MONT_D};\nconst GLITCHES = {json.dumps(GLITCHES)};\nconst IMPACTS = {json.dumps(IMPACTS)};\nconst ENERGY = {json.dumps(ENERGY)};\nconst KEYS = {json.dumps(KEYS)};\n"
              f"const SHAKES = {json.dumps(SHAKES)};\nconst FLASHES = {json.dumps(FLASHES)};\nconst DUR = {DUR};\nconst COVER = {'true' if COVER else 'false'};\n")
    return f"""<template>
  <style>
  #root{{position:absolute;inset:0;overflow:hidden;background:#10131E;font-family:"Oswald",sans-serif}}
  #w-canvas{{position:absolute;left:0;top:0;width:1080px;height:1920px}}
  .fw1{{position:absolute;left:0;top:0;opacity:0;font-family:"League Gothic";font-size:20px}}
  .fw2{{position:absolute;left:0;top:0;opacity:0;font-family:"Oswald";font-weight:700;font-size:20px}}
  </style>
  <div id="root" data-composition-id="world" data-width="1080" data-height="1920">
    <canvas id="w-canvas" width="1080" height="1920"></canvas>
    <div class="fw1">ÄÖÜ 60° ‰ ∞</div><div class="fw2">ÄÖÜ 60° ‰</div>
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
    # cold open: eye + racing counter, montage, tease, rewind
    sfx("subdrop", 0, 0.5); sfx("impact-bass-1", 0, 0.45); sfx("heartfast", 0.05, 0.35, 1.8, 0.3); sfx("clockfast", 0.1, 0.25, 1.6, 0.3); sfx("riser", 0.4, 0.15, 1.3, 0.3)
    for i, ct in enumerate([1.72, 2.01, 2.30, 2.59]):
        sfx("swish", ct - 0.08, 0.3); sfx("impact-bass-2" if i % 2 else "thud", ct, 0.35); sfx("glitch", ct + 0.02, 0.15)
    sfx("horn", 1.75, 0.2, 0.3, 0.1); sfx("ghost", 2.25, 0.2, 0.4, 0.1); sfx("flash", 2.6, 0.3)
    sfx("ghost", K["dritten"] - 0.8, 0.28, 2.0, 0.5); sfx("impact-bass-1", K["dritten"], 0.4); sfx("glitch", K["dritten"] + 0.05, 0.25)
    sfx("revswell", K["passiert"] - 0.9, 0.25, 1.0, 0.2); sfx("subdrop", K["passiert"] + 0.25, 0.5); sfx("impact-bass-2", K["passiert"] + 0.25, 0.5)
    sfx("vhs", K["passiert"] + 0.35, 0.35, L0("l01") - K["passiert"] - 0.4, 0.15); sfx("rewind", K["passiert"] + 0.4, 0.3)
    sfx("crickets", L0("l01") - 0.1, 0.2, 2.2, 0.5); sfx("clockfast", L0("l01"), 0.3, 1.2, 0.3); sfx("pop", K["praktisch"] - 0.2, 0.3)
    sfx("swish", K["acht"] - 0.25, 0.3)
    for k in ("acht", "vier"):
        sfx("thud", K[k] - 0.08, 0.4); sfx("chime", K[k] + 0.2, 0.18); sfx("tick", K[k] + 0.05, 0.12, 0.5, 0.2)
    sfx("whoosh-cinematic", L0("l03") - 0.3, 0.25); sfx("impact-bass-2", K["haken"], 0.45); sfx("glitch", K["haken"] + 0.2, 0.18)
    for card in CARDS:
        sfx("impact-bass-1", card["t"], 0.32); sfx("whoosh3", card["t"] - 0.15, 0.25)
    sfx("riser", K["siebzehn"], 0.12, 1.2, 0.3); sfx("pop", K["halben"] - 0.05, 0.25)
    sfx("canopen", K["ganzen"] - 0.1, 0.3); sfx("error", K["schluck"] - 0.05, 0.25)
    sfx("carint", L0("l06") - 0.1, 0.25, L1("l07") - L0("l06") + 0.3, 0.6)
    sfx("heartslow", K["sekunden"] + 0.3, 0.4); sfx("tinnitus", K["sekunden"] + 0.35, 0.16, 1.0, 0.4)
    sfx("switch", K["ab"] - 0.05, 0.3); sfx("powerdown", K["ab"], 0.2, 0.8, 0.3)
    sfx("horn", K["ab"] + 0.62, 0.35, 1.2, 0.3); sfx("screech", K["ab"] + 0.98, 0.35); sfx("impact-bass-1", K["ab"] + 1.12, 0.4); sfx("swish", K["ab"] + 1.08, 0.3)
    sfx("whoosh", L0("l07") - 0.12, 0.3); sfx("tick", K["zwei2"], 0.15, 1.4, 0.3); sfx("horn", K["blind"] + 0.25, 0.3, 1.4, 0.5)
    for i in range(6):
        sfx("squish", K["muell"] - 0.6 + i * 0.25, 0.2)
    sfx("notif", K["muell"] + 0.15, 0.35); sfx("error", K["muell"] + 0.3, 0.2); sfx("drip", K["spuelt"], 0.3); sfx("drip", K["spuelt"] + 0.4, 0.25)
    sfx("whoosh2", L0("l08b") - 0.12, 0.3); sfx("canopen", K["heiss"] - 0.2, 0.2)
    for i in range(10):
        sfx("thud" if i % 2 else "pop", K["heiss"] + 0.15 + i * 0.12, 0.2)
    sfx("riserhit", K["hungerh"] - 0.25, 0.22)
    sfx("whoosh3", L0("l08c") - 0.12, 0.25); sfx("purr", K["katze"] - 0.1, 0.35, 3.0, 0.5); sfx("meow", K["bessere"] + 0.4, 0.3)
    sfx("ghost", K["drei"] - 0.1, 0.3); sfx("heartfast", K["dinge"] - 0.2, 0.3, 3.2, 0.5); sfx("glitch", K["dinge"] + 0.5, 0.2)
    sfx("revswell", K["gestalten"] - 0.85, 0.25, 0.95, 0.2); sfx("subdrop", K["gestalten"] + 0.12, 0.5); sfx("impact-bass-2", K["gestalten"] + 0.12, 0.45)
    sfx("swish", L0("l10") - 0.05, 0.35); sfx("whoosh-cinematic", L0("l10"), 0.25); sfx("flash", L0("l10") + 0.62, 0.45); sfx("impact-bass-1", L0("l10") + 0.64, 0.35); sfx("typewriter", L0("l10") + 0.8, 0.22); sfx("pop", K["rekord"] - 0.05, 0.3)
    for i in range(6):
        sfx("pageflip", K["elf"] - 0.9 + i * 0.17, 0.2, 0.3, 0.05)
    sfx("impact-bass-2", K["gereizt"] - 0.05, 0.3); sfx("rewind", K["vergass"], 0.25)
    sfx("whoosh2", K["schlief"] - 0.3, 0.25); sfx("snore", K["schlief"] + 0.1, 0.25, 2.0, 0.4); sfx("clockfast", K["schlief"], 0.18, 1.6, 0.3)
    sfx("chime", K["schlief"] + 2.0, 0.3); sfx("surge", K["schlief"] + 0.4, 0.25)
    sfx("whoosh-cinematic", L0("l12") - 0.3, 0.25); sfx("heartfast", L0("l12"), 0.3, 2.8, 0.6); sfx("riserhit", K["nie2"] - 0.25, 0.3); sfx("tinnitus", K["zurueck"], 0.14, 1.2, 0.5)
    sfx("impact-bass-1", L0("l13") - 0.08, 0.45); sfx("riserhit", K["teil"] - 0.3, 0.3); sfx("subdrop", K["teil"], 0.45); sfx("glitch", K["teil"] + 0.05, 0.2)

SR = MB.SR
def load(p): return MB.load(p)

def mix_bed():
    voice = load(os.path.join(HERE, "assets", "audio", "voice.wav"))
    n = int((DUR + 0.5) * SR)
    music = np.zeros(n, np.float32); fx = np.zeros(n, np.float32)
    light = load(os.path.join(HERE, "assets", "audio", "music_light.mp3")); drone = load(os.path.join(HERE, "assets", "audio", "drone.mp3"))
    pulse = load(os.path.join(HERE, "assets", "audio", "pulse.mp3"))
    for trk, g, a, b in [(drone, 0.15, 0, L0("l01") - 0.1), (pulse, 0.09, L0("l01") - 0.1, L1("l08c") + 0.2), (light, 0.06, L0("l01") - 0.1, L1("l08c") + 0.2), (drone, 0.17, L0("l09") - 0.3, DUR), (pulse, 0.06, L0("l10"), L1("l11"))]:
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
    <title>Folge 9 – Nie wieder schlafen</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #10131E; }}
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
