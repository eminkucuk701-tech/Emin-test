"""Folge 13 – What if the NFL disappeared? (English, real photos) HyperFrames builder (canvas world + HUD + captions + ducked audio bed).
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
    nfl=wt("l00", "NFL"), dis=wt("l00", "disappeared"),
    superbowl=wt("l01", "Super"), sunday=wt("l01", "Sunday"), touchdowns=wt("l01", "touchdowns"), gone=wt("l01", "Gone"), overnight=wt("l01", "Overnight"),
    week=wt("l02", "Week"), d32=wt("l02", "Thirty"), total=wt("l02", "Total"), silence=wt("l02", "silence"),
    crash=wt("l03", "crash"), sports=wt("l03", "sports"), tv=wt("l03", "TV"),
    d2023=wt("l04", "2023"), d93=wt("l04", "93"), d100=wt("l04", "100"), nfl4=wt("l04", "NFL"),
    deals=wt("l05", "deals"), d110=wt("l05", "110"), gone2=wt("l05", "gone"),
    feb=wt("l06", "February"), sb=wt("l06", "Super"), d125=wt("l06", "125"), nothing=wt("l06", "nothing"),
    d148=wt("l07", "1.48"), wings=wt("l07", "wings"), d176=wt("l07", "1.76"), bets=wt("l07", "bets"), poof=wt("l07", "Poof"),
    twist=wt("l08", "twist"), football=wt("l08", "football"), need=wt("l08", "need"),
    y1987=wt("l09", "1987"), strike=wt("l09", "strike"), replacements=wt("l09", "replacements"), sean=wt("l09", "Sean"), won=wt("l09", "won"),
    month=wt("l10", "Month"), college=wt("l10", "College"), sunday2=wt("l10", "Sunday"),
    billionaires=wt("l11", "billionaires"), money=wt("l11", "money"), owners=wt("l11", "New", 0), teams=wt("l11", "New", 1), league=wt("l11", "new", 2), leaguew=wt("l11", "league"),
    began=wt("l12", "began"), y1920=wt("l12", "1920"), nfl5=wt("l12", "NFL"), founded=wt("l12", "founded"), car=wt("l12", "car"), dealership=wt("l12", "dealership"), ohio=wt("l12", "Ohio"),
    congrats=wt("l13", "Congratulations"), invented=wt("l13", "invented"),
    watch=wt("l14", "watch"), comments=wt("l14", "comments"),
)
K["hit"] = 0.72
IDS = [l["id"] for l in TL["lines"]]
for i in IDS:
    K[i] = L0(i)
DUR = round(L1("l14") + 0.6, 2)

S = []
def shot(s, img, **kw):
    S.append(dict(s=round(s, 3), img=img, **kw))
VHSF = "sepia(0.45) saturate(1.5) contrast(1.15) blur(1.8px)"
SEPF = "sepia(0.85) contrast(1.12) brightness(0.95)"
shot(0, "fans_jets", k0=1.0, k1=1.12, fx=["ball"])
shot(K["nfl"] - 0.08, "stadium_full", k0=1.05, k1=1.18)
shot(K["dis"] - 0.08, "stadium_full", tiles=True, under="empty_nfl", t0=K["dis"] - 0.03, td=0.9, k0=1.15, k1=1.2)
shot(K["superbowl"] - 0.1, "empty_nfl", k0=1.25, k1=1.32, x0=-60, x1=-90)
shot(K["sunday"] - 0.1, "empty_nfl", k0=1.5, k1=1.56, x0=120, x1=150, tilt=0.03)
shot(K["touchdowns"] - 0.1, "empty_nfl", k0=1.02, k1=1.1)
shot(K["gone"] - 0.08, "stadium_full", k0=1.3, k1=1.38, filter="grayscale(1) brightness(0.55) contrast(1.25)")
shot(K["overnight"] - 0.1, "dusk", k0=1.0, k1=1.1)
shot(K["week"] - 0.08, "empty_nfl", k0=1.1, k1=1.2, fx=["stadiums"])
shot(L0("l03") - 0.08, "game", k0=1.0, k1=1.12, fx=["tvglow"])
shot(K["sports"] - 0.15, "tv", k0=1.1, k1=1.25, y0=300, y1=280, fx=["tvglow", "tvoff"])
shot(L0("l04") - 0.08, "game", k0=1.2, k1=1.25, filter="blur(5px)", fx=["top100"])
shot(L0("l05") - 0.08, "money", k0=1.05, k1=1.12, fx=["deals"])
shot(K["gone2"] - 0.08, "money", tiles=True, under="none", t0=K["gone2"] - 0.03, td=0.8, k0=1.12, k1=1.15, fx=["dealsgone"])
shot(K["feb"] - 0.08, "sb_day", k0=1.05, k1=1.15)
shot(K["sb"] - 0.1, "sb_lv", k0=1.0, k1=1.1, fx=["viewers"])
shot(K["nothing"] - 0.08, "sb_lv", k0=1.1, k1=1.12, fx=["nosignal"])
shot(L0("l07") - 0.08, "wings", k0=1.05, k1=1.15, fx=["wings"])
shot(K["d176"] - 0.15, "bets", k0=1.05, k1=1.12, fx=["bets"])
shot(K["poof"] - 0.08, "bets", tiles=True, under="none", t0=K["poof"] - 0.03, td=0.7, k0=1.12, k1=1.14)
shot(L0("l08") - 0.08, "sb_day", freeze=True, k0=1.22, k1=1.22, fx=["rewind"])
shot(K["football"] - 0.12, "empty_nfl", k0=1.15, k1=1.25, fx=["bigball", "streaks"])
shot(L0("l09") - 0.08, "meadow_night", k0=1.0, k1=1.12, filter=VHSF, fx=["vhs"])
shot(K["strike"] - 0.1, "meadow_night", k0=1.4, k1=1.5, x0=80, x1=110, filter=VHSF, fx=["vhs"])
shot(K["replacements"] - 0.12, "meadow_night", k0=1.9, k1=2.0, y0=-420, y1=-440, filter=VHSF, fx=["vhs"])
shot(K["sean"] - 0.1, "payton", k0=1.05, k1=1.2, y0=40, y1=0, fx=["gold"])
shot(L0("l10") - 0.08, "cadets", k0=1.0, k1=1.12)
shot(K["college"] - 0.1, "cadets", k0=1.35, k1=1.45, x0=-80, x1=-110, tilt=-0.03)
shot(L0("l11") - 0.08, "money", k0=1.3, k1=1.4, tilt=0.03, fx=["moneyrain"])
shot(K["owners"] - 0.15, "dusk", k0=1.1, k1=1.2, fx=["icons"])
shot(K["leaguew"] + 0.3, "sb_lv", k0=1.05, k1=1.18, fx=["fireworks"])
shot(L0("l12") - 0.08, "showroom", k0=1.0, k1=1.1, filter=SEPF, fx=["sepia"])
shot(K["nfl5"] - 0.1, "thorpe", k0=1.0, k1=1.1, filter=SEPF, fx=["sepia"])
shot(K["car"] - 0.12, "showroom", k0=1.4, k1=1.5, x0=-60, x1=-80, filter=SEPF, fx=["sepia"])
shot(K["congrats"] - 0.1, "stadium_full", tiles=True, under="empty_nfl", rev=True, t0=K["congrats"] - 0.05, td=1.3, k0=1.05, k1=1.15, fx=["confetti"])
shot(K["invented"] - 0.1, "stadium_full", k0=1.2, k1=1.3, fx=["confetti", "fireworks"])
shot(L0("l14") - 0.08, "sb_lv", k0=1.1, k1=1.2, fx=["poll"])
for j, sh in enumerate(S):
    sh["e"] = S[j + 1]["s"] if j + 1 < len(S) else DUR
    sh["hard"] = j % 3 != 0
SHOTS = S
CHIPS = [[L0("l02") - 0.1, "WEEK 1"], [L0("l06") - 0.1, "FEBRUARY"], [L0("l10") - 0.1, "MONTH 3"]]
DAYCARDS = [[K["week"] - 0.05, "WEEK 1"], [K["feb"] - 0.05, "FEBRUARY"], [K["month"] - 0.05, "MONTH 3"]]
CARDS = [[K["y1987"] - 0.05, "1987", "vhs", 1.0], [K["y1920"] - 0.05, "1920", "sepia", 1.15]]
KEYS = sorted(round(w["t0"], 3) for w in WORDS if w["key"])
LABELS = [dict(s="NO SUPER BOWL", x=540, y=760, t=K["superbowl"], d=0.72, c="#FF4438", size=120),
          dict(s="NO SUNDAY GAMES", x=540, y=760, t=K["sunday"], d=0.9, c="#FF4438", size=110, rot=0.06),
          dict(s="NO TOUCHDOWNS", x=540, y=760, t=K["touchdowns"], d=0.52, c="#FF4438", size=110),
          dict(s="GONE", x=540, y=760, t=K["gone"], d=0.62, c="#FFFFFF", size=200, rot=-0.04),
          dict(s="GONE", x=540, y=930, t=K["gone2"], d=0.95, c="#FF4438", size=160, rot=0.05),
          dict(s="POOF", x=540, y=760, t=K["poof"], d=0.7, c="#FFFFFF", size=180, rot=-0.05),
          dict(s="NO NFL NEEDED", x=540, y=990, t=K["need"] - 0.05, d=1.1, c="#FFD23F", size=110),
          dict(s="STRIKE!", x=540, y=860, t=K["strike"], d=1.4, c="#FF4438", size=170),
          dict(s="REPLACEMENT PLAYERS", x=540, y=860, t=K["replacements"], d=0.95, c="#FFD23F", size=90),
          dict(s="SUPER BOWL CHAMPION", x=540, y=920, t=K["won"], d=1.7, c="#FFC93C", size=95, rot=-0.05),
          dict(s="CANTON, OHIO", x=540, y=860, t=K["dealership"], d=1.4, c="#F2E2B8", size=120),
          dict(s="NFL: INVENTED AGAIN", x=540, y=820, t=K["invented"] - 0.1, d=1.7, c="#FFD23F", size=100, rot=-0.05)]
IFRAMES = [K["hit"], K["dis"], K["gone"], K["poof"]]
GLITCHES = [K["dis"], K["gone"], K["crash"], K["gone2"], K["nothing"], K["poof"], K["twist"], K["strike"], K["congrats"]] + [c[0] for c in DAYCARDS]
IMPACTS = [[K["hit"], 560, 880], [K["dis"], 540, 760], [K["gone"], 540, 760], [K["d93"] + 0.85, 540, 760], [K["d110"] + 1.0, 540, 760], [K["gone2"], 540, 760],
           [K["poof"], 540, 760], [K["won"], 540, 700], [K["league"], 540, 880], [K["congrats"], 540, 760]] + [[c[0], 540, 640] for c in DAYCARDS] + [[c[0], 540, 650] for c in CARDS]
SHAKES = [[K["hit"], 0.5, 24], [K["dis"], 0.5, 14], [K["gone"], 0.4, 14], [K["gone2"], 0.4, 12], [K["poof"], 0.4, 12], [K["strike"], 0.3, 10], [K["won"], 0.3, 8], [K["congrats"], 0.4, 10]] + [[c[0], 0.25, 6] for c in DAYCARDS]
FLASHES = [[K["hit"], 0.9], [K["dis"], 0.6], [K["gone"], 0.5], [K["twist"] - 0.25, 0.4], [K["won"], 0.5], [K["congrats"], 0.5], [K["y1920"] - 0.05, 0.4]] + [[c[0], 0.3] for c in DAYCARDS]

def world_file():
    js = open(os.path.join(HERE, "scenes.js")).read() + "\n" + open(os.path.join(HERE, "lib.js")).read() + "\nstart();\n"
    consts = (f"const K = {json.dumps(K)};\nconst SHOTS = {json.dumps(SHOTS)};\nconst LABELS = {json.dumps(LABELS, ensure_ascii=False)};\n"
              f"const CARDS = {json.dumps(CARDS, ensure_ascii=False)};\n"
              f"const CHIPS = {json.dumps(CHIPS)};\nconst DAYCARDS = {json.dumps(DAYCARDS)};\nconst IFRAMES = {json.dumps(IFRAMES)};\nconst GLITCHES = {json.dumps(GLITCHES)};\nconst IMPACTS = {json.dumps(IMPACTS)};\nconst KEYS = {json.dumps(KEYS)};\n"
              f"const SHAKES = {json.dumps(SHAKES)};\nconst FLASHES = {json.dumps(FLASHES)};\nconst DUR = {DUR};\nconst COVER = {'true' if COVER else 'false'};\n")
    return f"""<template>
  <style>
  #root{{position:absolute;inset:0;overflow:hidden;background:#060A18;font-family:"Oswald",sans-serif}}
  #w-canvas{{position:absolute;left:0;top:0;width:1080px;height:1920px}}
  .fw1{{position:absolute;left:0;top:0;opacity:0;font-family:"League Gothic";font-size:20px}}
  .fw2{{position:absolute;left:0;top:0;opacity:0;font-family:"Oswald";font-weight:700;font-size:20px}}
  .fw3{{position:absolute;left:0;top:0;opacity:0;font-family:"Playfair Display";font-weight:900;font-size:20px}}
  </style>
  <div id="root" data-composition-id="world" data-width="1080" data-height="1920">
    <canvas id="w-canvas" width="1080" height="1920"></canvas>
    <div class="fw1">✓ ♥ 👇 $ ◀ ▶ 🏈 🍗</div><div class="fw2">ÄÖÜ</div>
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
    # hook: whistle, kick, the ball flies into the lens and cracks it, stadium roar dies at "disappeared"
    sfx("whistle", 0.0, 0.35); sfx("roar", 0.0, 0.38, K["dis"] + 0.1, 0.2); sfx("kick", 0.05, 0.5); sfx("whoosh-cinematic", 0.35, 0.3); sfx("riser", 0.1, 0.15, 0.85, 0.2)
    sfx("glass", K["hit"] - 0.02, 0.55); sfx("glass2", K["hit"], 0.3); sfx("impact-bass-1", K["hit"], 0.45); sfx("boom", K["hit"], 0.25)
    sfx("airhorn", K["nfl"] - 0.05, 0.2); sfx("swish", K["nfl"] - 0.12, 0.25)
    sfx("disintegrate", K["dis"] - 0.05, 0.45); sfx("disint2", K["dis"], 0.3); sfx("sand", K["dis"] + 0.2, 0.3); sfx("subdrop", K["dis"], 0.45); sfx("impact-bass-2", K["dis"], 0.35)
    for k in ("superbowl", "sunday", "touchdowns"):
        sfx("stamp", K[k] - 0.02, 0.5); sfx("swish", K[k] - 0.15, 0.22)
    sfx("glitch", K["gone"], 0.3); sfx("subdrop", K["gone"], 0.4); sfx("vaporize", K["gone"] + 0.05, 0.3)
    sfx("newssting", K["overnight"] - 0.15, 0.35)
    sfx("impact-bass-2", K["week"] - 0.05, 0.3); sfx("whoosh", K["week"] - 0.2, 0.25)
    sfx("electric", K["d32"] - 0.1, 0.25); sfx("powerdown", K["total"] + 0.05, 0.35, 1.0, 0.3); sfx("thud", K["silence"] - 0.05, 0.3); sfx("heartslow", K["silence"] + 0.1, 0.25)
    sfx("whoosh2", L0("l03") - 0.15, 0.25); sfx("glitch", K["crash"], 0.25); sfx("error", K["crash"] + 0.02, 0.2); sfx("tvoff", K["tv"] - 0.02, 0.55)
    sfx("whoosh3", L0("l04") - 0.15, 0.25); sfx("clockfast", K["d93"] - 0.3, 0.22, 1.2, 0.3); sfx("chime", K["d93"] + 0.85, 0.3); sfx("impact-bass-1", K["nfl4"] - 0.03, 0.3)
    sfx("chaching", K["deals"] - 0.1, 0.3); sfx("clockfast", K["d110"] - 0.2, 0.22, 1.2, 0.3); sfx("impact-bass-2", K["d110"] + 1.0, 0.3)
    sfx("disintegrate", K["gone2"] - 0.05, 0.4); sfx("subdrop", K["gone2"], 0.4); sfx("boom", K["gone2"], 0.3)
    sfx("impact-bass-1", K["feb"] - 0.05, 0.3); sfx("whoosh", K["feb"] - 0.2, 0.25); sfx("tdcheer", K["sb"] - 0.1, 0.3, 2.6, 0.6); sfx("fireworks", K["sb"] + 0.2, 0.22)
    sfx("clockfast", K["d125"] - 0.2, 0.2, 1.0, 0.3); sfx("static", K["nothing"] - 0.05, 0.4, 1.4, 0.3); sfx("error", K["nothing"], 0.2)
    sfx("sizzle", K["d148"] - 0.1, 0.35, 1.9, 0.4); sfx("clockfast", K["d148"] - 0.1, 0.18, 1.0, 0.3); sfx("pop", K["wings"] - 0.05, 0.3)
    sfx("coins", K["d176"] - 0.1, 0.35); sfx("chaching", K["bets"] - 0.1, 0.3)
    sfx("vaporize", K["poof"] - 0.03, 0.45); sfx("disint2", K["poof"], 0.3); sfx("subdrop", K["poof"], 0.4); sfx("boom", K["poof"], 0.3)
    sfx("rewind", L0("l08") - 0.1, 0.35); sfx("vhs", L0("l08"), 0.2); sfx("glitch", K["twist"], 0.25)
    sfx("kick", K["football"] - 0.08, 0.45); sfx("whoosh2", K["football"] - 0.12, 0.3); sfx("tackle", K["need"] - 0.05, 0.35); sfx("stamp", K["need"] - 0.07, 0.4)
    sfx("vhs", L0("l09") - 0.1, 0.35); sfx("impact-bass-1", K["y1987"] - 0.05, 0.3); sfx("tick", K["y1987"] + 0.2, 0.15, 1.2, 0.3)
    sfx("stamp", K["strike"] - 0.03, 0.5); sfx("boo", K["strike"] + 0.05, 0.3, 2.0, 0.5); sfx("whistle", K["replacements"] - 0.1, 0.3); sfx("tackle", K["replacements"] + 0.2, 0.3)
    sfx("shutter", K["sean"] - 0.12, 0.45); sfx("whoosh", K["sean"] - 0.2, 0.25)
    sfx("riserhit", K["won"] - 0.3, 0.3); sfx("tdcheer", K["won"], 0.32, 2.2, 0.6); sfx("fireworks", K["won"] + 0.1, 0.22); sfx("chime", K["won"], 0.3)
    sfx("impact-bass-2", K["month"] - 0.05, 0.3); sfx("whoosh", K["month"] - 0.2, 0.25); sfx("snare", K["college"] - 0.3, 0.3); sfx("roar", K["college"] - 0.05, 0.28, 1.9, 0.5); sfx("airhorn", K["sunday2"] - 0.05, 0.2)
    sfx("chaching", K["billionaires"] - 0.1, 0.3); sfx("coins", K["money"] - 0.05, 0.25)
    for k in ("owners", "teams", "league"):
        sfx("impact-bass-1", K[k] - 0.03, 0.28); sfx("swish", K[k] - 0.12, 0.25)
    sfx("fireworks", K["leaguew"] - 0.05, 0.3); sfx("crackle", K["leaguew"] + 0.3, 0.22)
    sfx("rewind", L0("l12") - 0.12, 0.3); sfx("projector", L0("l12"), 0.3, 5.6, 0.6); sfx("klaxon", K["y1920"] - 0.05, 0.35); sfx("impact-bass-2", K["y1920"] - 0.05, 0.25)
    sfx("shutter", K["nfl5"] - 0.12, 0.35); sfx("stamp", K["dealership"] - 0.03, 0.45); sfx("klaxon", K["ohio"] + 0.1, 0.25)
    sfx("rewind", K["congrats"] - 0.15, 0.3); sfx("disint2", K["congrats"], 0.25); sfx("roar", K["congrats"] + 0.1, 0.32, 2.6, 0.7); sfx("airhorn", K["congrats"] + 0.3, 0.2); sfx("fireworks", K["invented"], 0.3); sfx("stamp", K["invented"] - 0.12, 0.4)
    sfx("pop", L0("l14") - 0.03, 0.3); sfx("pop", K["watch"] - 0.12, 0.3); sfx("chime", K["comments"], 0.3)

SR = MB.SR
def load(p): return MB.load(p)

def mix_bed():
    voice = load(os.path.join(HERE, "assets", "audio", "voice.wav"))
    n = int((DUR + 0.5) * SR)
    music = np.zeros(n, np.float32); fx = np.zeros(n, np.float32)
    drone = load(os.path.join(HERE, "assets", "audio", "drone.mp3")); pulse = load(os.path.join(HERE, "assets", "audio", "pulse.mp3"))
    light = load(os.path.join(HERE, "assets", "audio", "music_light.mp3"))
    for trk, g, a, b in [(drone, 0.13, 0, L1("l09") + 0.3), (pulse, 0.08, L0("l01"), L1("l11")), (light, 0.12, L0("l13") - 0.4, DUR)]:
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
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <title>Episode 13 – What if the NFL disappeared</title>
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
