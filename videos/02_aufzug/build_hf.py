"""Folge 2 – HyperFrames builder.

Reads the voice timeline (word timings) and writes the HyperFrames project:
index.html (root: scene hosts + audio) and compositions/*.html (one scene per file).
Run:  python3 build_hf.py [timeline.json]
"""
import json, os, re, sys, html

HERE = os.path.dirname(os.path.abspath(__file__))
TLF = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "assets", "audio", "timeline.json")
TL = json.load(open(TLF))
LINES = {l["id"]: l for l in TL["lines"]}
WORDS = TL["words"]
for w in WORDS:
    w["t0"] = max(w["t0"], LINES[w["line"]]["t0"] - 0.02)
    w["t1"] = max(w["t1"], w["t0"] + 0.08)
DUR = round(TL["duration"], 2)

def L0(i): return round(LINES[i]["t0"], 3)
def L1(i): return round(LINES[i]["t1"], 3)
def wt(lid, sub, nth=0, edge="t0"):
    hits = [w for w in WORDS if w["line"] == lid and sub.lower() in w["src"].lower()]
    return round(hits[nth][edge] if len(hits) > nth else L0(lid), 3)

YEL, RED, GRN, INK = "#FFD60A", "#E5372C", "#1FA65A", "#14213D"
SKY = "#BFE0F0"
F = lambda v: f"{v:.3f}"

# ------------------------------------------------------------------ world geometry
def floor_y(i): return 1700 - 210 * i        # top of slab i (floor of level i)
CAR_TOP0 = floor_y(0) - 172                   # car top when parked at level 0
def car_y(level): return -210 * level         # GSAP y offset of the car
CABLE_TOP = 240
def cable_scale(level): return (CAR_TOP0 + car_y(level) - CABLE_TOP) / (CAR_TOP0 - CABLE_TOP)

def cam(s, wx, wy, sx=450, sy=700):
    return dict(scale=s, x=round(sx - wx * s, 1), y=round(sy - wy * s, 1))

CLOSE1 = cam(1.6, 520, 1390)
HOOK = cam(1.78, 520, 1390)
WIDE = cam(0.56, 540, 950, 400, 658)
GAMOW = cam(1.6, 380, 1390)
STERN = cam(1.6, 520, 1390 - 840)
CLOSE1B = cam(1.25, 520, 1390, 450, 730)

# ------------------------------------------------------------------ world timeline events
T = {}
T["hook_arrive"] = 0.55
T["hook_open"] = 0.75
T["l03"] = L0("l03")
T["l04"] = L0("l04")
T["press"] = wt("l04", "oben")
T["l05_arrive"] = wt("l05", "Tür") - 0.25
T["l05_open"] = wt("l05", "aufgeht")
T["l05_down"] = wt("l05", "unten")
T["l06"] = L0("l06")
T["gamow"] = wt("l06", "Gamov")
T["book"] = wt("l06", "aufgefallen")
T["g_first"] = wt("l06", "ersten")
T["l07"] = L0("l07")
T["stern"] = wt("l07", "Stern")
T["s_travel"] = wt("l07", "Marvin") - 0.2
T["s_car"] = wt("l07", "Aufzug")
T["s_up"] = wt("l07", "unten")
T["l08"] = L0("l08")
T["pech"] = wt("l08", "Pech")
T["nein"] = wt("l08", "Nein")
T["l09"] = L0("l09")
T["eg"] = wt("l09", "Erdgeschoss")
T["oben9"] = wt("l09", "oben")
T["zurueck"] = wt("l09", "zurück")
T["l10"] = L0("l10")
T["strecke"] = wt("l10", "Strecke")
T["ueber"] = wt("l10", "über")
T["l11"] = L0("l11")
T["oberhalb"] = wt("l11", "oberhalb")
T["l12"] = L0("l12")
T["kommt12"] = wt("l12", "kommt")
T["unten12"] = wt("l12", "unten")
T["end_world"] = L0("l13")

# car keyframes: (time, level); linear moves between consecutive keys
CAR = [
    (0.0, 2.6), (T["hook_arrive"], 1),
    (T["l03"] + 0.5, 1), (T["l03"] + 1.6, 0), (T["l03"] + 2.2, 0), (T["l04"] + 0.2, 5),
    (T["l05_arrive"] - 0.9, 5), (T["l05_arrive"], 1), (T["l05_down"] + 0.35, 1), (T["l05_down"] + 1.2, 0),
    (T["s_car"] - 1.3, 0), (T["s_car"] - 1.1, 2), (T["s_car"], 5), (T["l08"] + 0.4, 5),
]
# shuttle during l08-l11
t = T["l08"] + 0.4
shuttle = [(T["eg"], 0), (T["oben9"], 6)]
seq_t, lvl = t, 5
CAR.append((T["eg"], 0)); CAR.append((T["oben9"], 6))
cur_t, cur_l = T["oben9"], 6
period = 1.25
while cur_t + period < T["kommt12"] - 1.3:
    cur_l = 0 if cur_l == 6 else 6
    cur_t += period
    CAR.append((round(cur_t, 3), cur_l))
# final: come from top to level 1
if cur_l != 6:
    cur_t += period * 0.6; CAR.append((round(cur_t, 3), 6))
CAR.append((round(T["kommt12"] + 0.35, 3), 1))
CAR = sorted(CAR, key=lambda k: k[0])

DOORS = [(T["hook_open"], T["l03"] + 0.35), (T["l05_open"], T["l05_down"] + 0.25),
         (T["s_car"] + 0.15, T["l08"] + 0.25), (T["kommt12"] + 0.5, T["end_world"] + 1)]

def car_level_at(tq):
    for (ta, la), (tb, lb) in zip(CAR, CAR[1:]):
        if ta <= tq <= tb:
            return la + (lb - la) * ((tq - ta) / (tb - ta) if tb > ta else 1)
    return CAR[-1][1]

# ------------------------------------------------------------------ world.html
def world_html():
    els = []
    A = els.append
    # ground and sky details
    A('<div id="w-cloud1" class="cloud" style="left:150px;top:60px;width:260px;height:70px"></div>')
    A('<div id="w-cloud2" class="cloud" style="left:700px;top:120px;width:200px;height:56px"></div>')
    A('<div class="abs" style="left:-600px;top:1724px;width:2400px;height:44px;background:#7A9A55"></div>')
    A('<div class="abs" style="left:-600px;top:1768px;width:2400px;height:2600px;background:#8B7B65"></div>')
    # building shell
    A('<div class="abs" style="left:110px;top:230px;width:860px;height:1494px;background:#8C857C"></div>')
    for i in range(7):
        top = floor_y(i + 1) + 24
        A(f'<div class="abs room" style="left:124px;top:{top}px;width:832px;height:{floor_y(i) - top}px"></div>')
        # windows left and right
        for wx in ((150, 236) if i not in (1, 5) else (150,)):
            A(f'<div class="abs win" style="left:{wx}px;top:{top + 40}px;width:70px;height:96px"></div>')
        for wx in (780, 870):
            A(f'<div class="abs win" style="left:{wx}px;top:{top + 40}px;width:62px;height:96px"></div>')
    for i in range(8):
        A(f'<div class="abs slab" style="left:110px;top:{floor_y(i)}px;width:860px;height:24px"></div>')
    # roof parapet + machine room
    A('<div class="abs slab" style="left:96px;top:200px;width:888px;height:34px"></div>')
    A('<div class="abs" style="left:590px;top:120px;width:160px;height:84px;background:#8C857C"></div>')
    A('<div class="abs" style="left:606px;top:136px;width:128px;height:52px;background:#5B6577"></div>')
    # shaft
    A('<div class="abs" style="left:600px;top:204px;width:140px;height:1520px;background:#3A4250"></div>')
    A('<div class="abs" style="left:606px;top:204px;width:6px;height:1520px;background:#5B6577"></div>')
    A('<div class="abs" style="left:728px;top:204px;width:6px;height:1520px;background:#5B6577"></div>')
    # highlights in shaft (grow from floor 1)
    A(f'<div id="w-hl-up" class="abs" style="left:600px;top:{floor_y(6) - 186}px;width:140px;height:{floor_y(1) - (floor_y(6) - 186)}px;background:{YEL};opacity:0"></div>')
    A(f'<div id="w-hl-dn" class="abs" style="left:600px;top:{floor_y(1)}px;width:140px;height:{floor_y(0) - floor_y(1) + 24}px;background:#9AA3AE;opacity:0"></div>')
    # cable + car
    A(f'<div id="w-cable" class="abs" style="left:668px;top:{CABLE_TOP}px;width:4px;height:{CAR_TOP0 - CABLE_TOP}px;background:#1E232C"></div>')
    A(f'''<div id="w-car" class="abs" style="left:610px;top:{CAR_TOP0}px;width:120px;height:170px">
      <div class="abs" style="inset:0;background:#C3CBD3;border:5px solid #8E98A3"></div>
      <div class="abs" style="left:12px;top:12px;width:96px;height:146px;background:#FFE58A"></div>
      <div class="abs" style="left:12px;top:12px;width:96px;height:146px;overflow:hidden">
        <div id="w-door-l" class="abs door" style="left:0;top:0;width:47px;height:146px"></div>
        <div id="w-door-r" class="abs door" style="left:49px;top:0;width:47px;height:146px"></div>
      </div></div>''')
    # floor labels
    names = ["EG", "1", "2", "3", "4", "5", "6"]
    for i, n in enumerate(names):
        cy = floor_y(i) - 93
        A(f'<div id="w-fl{i}" class="abs flabel" style="left:116px;top:{cy - 52}px">{n}</div>')
    # call panels + hall lanterns on level 1 and 5
    for lv in (1, 5):
        fy = floor_y(lv)
        A(f'''<div class="abs panel" style="left:540px;top:{fy - 132}px">
          <div id="w-btn-up{lv}" class="btn"></div><div class="btn"></div></div>''')
        A(f'<div class="abs lantern" style="left:520px;top:{fy - 200}px"></div>')
        A(f'<div id="w-arr-dn{lv}" class="abs arrow dn" style="left:520px;top:{fy - 200}px">▼</div>')
        A(f'<div id="w-arr-up{lv}" class="abs arrow up" style="left:520px;top:{fy - 200}px">▲</div>')
        # office door + plate
        A(f'<div class="abs odoor" style="left:290px;top:{fy - 150}px"></div>')
        nm = "Prof. G. Gamow" if lv == 1 else "Prof. M. Stern"
        A(f'<div id="w-plate{lv}" class="abs plate" data-layout-ignore style="left:260px;top:{fy - 196}px">{nm}</div>')
    # DU on level 1
    A(f'''<div id="w-du" class="abs" style="left:430px;top:{floor_y(1) - 172}px;width:84px;height:172px">
      <div class="abs" style="left:4px;top:162px;width:76px;height:16px;border-radius:50%;background:rgba(0,0,0,.22)"></div>
      <div class="abs" style="left:8px;top:74px;width:68px;height:94px;border-radius:30px;background:{YEL}"></div>
      <div id="w-du-arm" class="abs" style="left:58px;top:92px;width:46px;height:16px;border-radius:8px;background:#E8C200"></div>
      <div class="abs" style="left:12px;top:8px;width:60px;height:60px;border-radius:50%;background:#FFD9B5"></div>
      <div class="abs" style="left:12px;top:2px;width:60px;height:30px;border-radius:30px 30px 6px 6px;background:#5A3B22"></div>
      <div id="w-du-eyes" class="abs" style="left:26px;top:34px;width:34px;height:10px">
        <div class="abs eye" style="left:0;top:0"></div><div class="abs eye" style="left:24px;top:0"></div></div>
      <div id="w-du-m-n" class="abs" style="left:34px;top:52px;width:16px;height:4px;border-radius:2px;background:#1B1B1B"></div>
      <div id="w-du-m-a" class="abs" style="left:32px;top:50px;width:20px;height:10px;border:4px solid #1B1B1B;border-bottom:0;border-radius:12px 12px 0 0;opacity:0"></div>
      <div id="w-du-brow" class="abs" style="left:24px;top:24px;width:38px;height:6px;opacity:0">
        <div class="abs" style="left:0;top:0;width:14px;height:4px;background:#1B1B1B;transform:rotate(18deg)"></div>
        <div class="abs" style="left:24px;top:0;width:14px;height:4px;background:#1B1B1B;transform:rotate(-18deg)"></div></div>
      <div id="w-du-tag" class="abs dutag" style="left:2px;top:-66px">DU</div>
    </div>''')
    world = "\n".join(els)

    hud = f'''
    <div id="w-tally" class="abs hudrow" style="left:120px;top:340px;width:660px;opacity:0">
      <span class="tchip">▼</span><span class="tchip">▼</span><span class="tchip">▼</span><span class="tlabel">jedes Mal</span></div>
    <div id="w-stamp-dn" class="abs bigarrow" style="left:560px;top:340px;color:{RED};opacity:0">▼</div>
    <div id="w-stamp-up" class="abs bigarrow" style="left:560px;top:340px;color:{GRN};opacity:0">▲</div>
    <div id="w-chip-g" class="abs namechip" style="left:120px;top:340px;opacity:0"><b>Prof. George Gamow</b><span>Büro: 1. Stock</span></div>
    <div id="w-chip-book" class="abs bookchip" style="left:120px;top:478px;opacity:0">„Puzzle-Math“ · 1958</div>
    <div id="w-chip-s" class="abs namechip" style="left:120px;top:340px;opacity:0"><b>Prof. Marvin Stern</b><span>Büro: 5. Stock</span></div>
    <div id="w-pech" class="abs pech" style="left:420px;top:330px;opacity:0">PECH?<i id="w-pech-x"></i></div>
    <div id="w-lab-up" class="abs sidechip yl" style="left:662px;top:430px;opacity:0"><b>5 Etagen</b><span>über dir</span></div>
    <div id="w-lab-dn" class="abs sidechip gy" style="left:662px;top:690px;opacity:0"><b>1 Etage</b><span>unter dir</span></div>
    '''

    js = []
    J = js.append
    J(f'gsap.set("#w-cam", {{transformOrigin:"0 0", x:{HOOK["x"]}, y:{HOOK["y"]}, scale:{HOOK["scale"]}}});')
    J(f'tl.to("#w-cam", {{x:{CLOSE1["x"]}, y:{CLOSE1["y"]}, scale:{CLOSE1["scale"]}, duration:0.9, ease:"expo.out"}}, 0.05);')
    def camto(c, t0, d, ease="power2.inOut"):
        J(f'tl.to("#w-cam", {{x:{c["x"]}, y:{c["y"]}, scale:{c["scale"]}, duration:{F(d)}, ease:"{ease}"}}, {F(t0)});')
    camto(WIDE, T["l03"] - 0.05, 1.0)
    camto(CLOSE1, T["l04"] - 0.05, 0.8)
    camto(GAMOW, T["l06"] - 0.05, 0.7)
    camto(STERN, T["s_travel"], 0.9)
    camto(WIDE, T["l08"] - 0.05, 1.0)
    camto(CLOSE1B, T["l12"] - 0.05, 1.4)
    # clouds drift (world ambience)
    J(f'tl.fromTo("#w-cloud1", {{x:0}}, {{x:120, duration:{F(DUR)}, ease:"none"}}, 0);')
    J(f'tl.fromTo("#w-cloud2", {{x:0}}, {{x:-90, duration:{F(DUR)}, ease:"none"}}, 0);')
    # car + cable
    J(f'gsap.set("#w-car", {{y:{car_y(CAR[0][1])}}});')
    J(f'gsap.set("#w-cable", {{transformOrigin:"50% 0%", scaleY:{cable_scale(CAR[0][1]):.4f}}});')
    for (ta, la), (tb, lb) in zip(CAR, CAR[1:]):
        if tb - ta <= 0.001 or la == lb:
            continue
        J(f'tl.to("#w-car", {{y:{car_y(lb):.1f}, duration:{F(tb - ta)}, ease:"none"}}, {F(ta)});')
        J(f'tl.to("#w-cable", {{scaleY:{cable_scale(lb):.4f}, duration:{F(tb - ta)}, ease:"none"}}, {F(ta)});')
    J('gsap.set(["#w-door-l","#w-door-r"], {x:0});')
    for (to, tc) in DOORS:
        J(f'tl.to("#w-door-l", {{x:-44, duration:0.35, ease:"power2.out"}}, {F(to)});')
        J(f'tl.to("#w-door-r", {{x:44, duration:0.35, ease:"power2.out"}}, {F(to)});')
        if tc < DUR:
            J(f'tl.to(["#w-door-l","#w-door-r"], {{x:0, duration:0.3, ease:"power2.in"}}, {F(tc)});')
    # hall lanterns: level 1 shows ▼ when the car comes from above, level 5 ▲ when from below
    J('gsap.set(["#w-arr-up1","#w-arr-dn5","#w-arr-up5"], {opacity:0}); gsap.set("#w-arr-dn1", {opacity:1});')
    for k in range(4):  # blink in the hook
        J(f'tl.set("#w-arr-dn1", {{opacity:1}}, {F(0.0 + k * 0.36)}); tl.set("#w-arr-dn1", {{opacity:0.25}}, {F(0.18 + k * 0.36)});')
    J(f'tl.set("#w-arr-dn1", {{opacity:1}}, {F(1.45)}); tl.set("#w-arr-dn1", {{opacity:0}}, {F(T["l03"] + 0.4)});')
    J(f'tl.set("#w-arr-dn1", {{opacity:1}}, {F(T["l05_arrive"] - 0.6)}); tl.set("#w-arr-dn1", {{opacity:0}}, {F(T["l05_down"] + 0.4)});')
    J(f'tl.set("#w-arr-up5", {{opacity:1}}, {F(T["s_car"] - 0.8)}); tl.set("#w-arr-up5", {{opacity:0}}, {F(T["l08"] + 0.3)});')
    J(f'tl.set("#w-arr-dn1", {{opacity:1}}, {F(T["kommt12"] - 0.4)});')
    # call button press

    J(f'tl.fromTo("#w-du-arm", {{rotation:0, transformOrigin:"0% 50%"}}, {{rotation:-38, duration:0.18, ease:"power2.out"}}, {F(T["press"] - 0.2)});')
    J(f'tl.to("#w-du-arm", {{rotation:0, duration:0.25, ease:"power2.inOut"}}, {F(T["press"] + 0.25)});')
    J(f'tl.set("#w-btn-up1", {{backgroundColor:"{GRN}"}}, {F(T["press"] - 0.02)});')
    J(f'tl.set("#w-btn-up1", {{backgroundColor:"#E9EDF1"}}, {F(T["l05_down"] + 0.3)});')
    # DU face: annoyed in hook and when the car arrives the wrong way
    def annoyed(t0, t1):
        J(f'tl.set("#w-du-m-n", {{opacity:0}}, {F(t0)}); tl.set("#w-du-m-a", {{opacity:1}}, {F(t0)}); tl.set("#w-du-brow", {{opacity:1}}, {F(t0)});')
        J(f'tl.set("#w-du-m-n", {{opacity:1}}, {F(t1)}); tl.set("#w-du-m-a", {{opacity:0}}, {F(t1)}); tl.set("#w-du-brow", {{opacity:0}}, {F(t1)});')
    annoyed(0.9, T["l03"] + 0.3)
    annoyed(T["l05_open"] + 0.1, T["l06"])
    annoyed(T["kommt12"] + 0.6, DUR)
    J(f'tl.fromTo("#w-du-eyes", {{y:0}}, {{y:-6, duration:0.25, ease:"power2.out"}}, {F(T["oberhalb"] - 0.1)});')
    J(f'tl.to("#w-du-eyes", {{y:0, duration:0.25, ease:"power2.out"}}, {F(T["l12"])});')
    # floor labels pop on "Erdgeschoss und sechs Stockwerke"
    tfl0 = wt("l03", "Erdgeschoss") - 0.05
    tfl6 = wt("l03", "Stockwerke") + 0.2
    for i in range(7):
        ti = tfl0 + (tfl6 - tfl0) * i / 6
        J(f'tl.fromTo("#w-fl{i}", {{scale:0, opacity:0}}, {{scale:1, opacity:1, duration:0.35, ease:"back.out(1.6)"}}, {F(ti)});')
    for i in range(7):
        J(f'tl.to("#w-fl{i}", {{opacity:0, duration:0.2, ease:"power2.in"}}, {F(T["l04"] - 0.05)});')
        J(f'tl.to("#w-fl{i}", {{opacity:1, duration:0.3, ease:"power2.out"}}, {F(T["l08"] + 0.35 + i * 0.04)});')
        J(f'tl.to("#w-fl{i}", {{opacity:0, duration:0.2, ease:"power2.in"}}, {F(T["l12"] - 0.05)});')
    J('gsap.set("#w-du-tag", {transformOrigin:"50% 100%"});')
    for (tt, sc) in ((T["l03"] - 0.05, 1.7), (T["l04"] - 0.05, 1.0), (T["l08"] - 0.05, 1.7), (T["l12"] - 0.05, 1.15)):
        J(f'tl.to("#w-du-tag", {{scale:{sc}, duration:0.8, ease:"power2.inOut"}}, {F(tt)});')
    # plates
    J(f'tl.fromTo("#w-plate1", {{scale:0.6, opacity:0}}, {{scale:1, opacity:1, duration:0.35, ease:"back.out(1.6)"}}, {F(T["gamow"] - 0.05)});')
    J(f'tl.fromTo("#w-plate5", {{scale:0.6, opacity:0}}, {{scale:1, opacity:1, duration:0.35, ease:"back.out(1.6)"}}, {F(T["stern"] - 0.05)});')
    # highlights
    J(f'tl.fromTo("#w-hl-up", {{scaleY:0, opacity:1, transformOrigin:"50% 100%"}}, {{scaleY:1, opacity:1, duration:0.9, ease:"power2.out"}}, {F(T["strecke"] - 0.2)});')
    J(f'tl.fromTo("#w-hl-dn", {{opacity:0}}, {{opacity:1, duration:0.3, ease:"power2.out"}}, {F(T["ueber"] + 0.3)});')
    J(f'tl.to(["#w-hl-up","#w-hl-dn"], {{opacity:0, duration:0.3, ease:"power2.in"}}, {F(T["l12"] + 0.6)});')
    # HUD
    def pop_in(sel, t0, t1, frm="scale:0.7", to="scale:1"):
        J(f'tl.fromTo("{sel}", {{{frm}, opacity:0}}, {{{to}, opacity:1, duration:0.35, ease:"back.out(1.6)"}}, {F(t0)});')
        J(f'tl.to("{sel}", {{opacity:0, duration:0.2, ease:"power2.in"}}, {F(t1)});')
    pop_in("#w-tally", wt("l05", "jedes") - 0.05, T["l05_down"] - 0.1, "y:-20", "y:0")
    pop_in("#w-stamp-dn", T["l05_down"] - 0.02, T["l06"] - 0.15, "scale:2.2", "scale:1")
    pop_in("#w-chip-g", T["gamow"] - 0.05, T["s_travel"], "x:-30", "x:0")
    pop_in("#w-chip-book", T["book"], T["s_travel"], "x:-30", "x:0")
    pop_in("#w-chip-s", T["stern"] - 0.05, T["l08"] - 0.1, "x:-30", "x:0")
    pop_in("#w-stamp-up", T["s_up"] - 0.02, T["l08"] - 0.1, "scale:2.2", "scale:1")
    pop_in("#w-pech", T["pech"] - 0.05, T["l09"] - 0.1, "scale:1.8", "scale:1")
    J(f'tl.fromTo("#w-pech-x", {{scaleX:0, transformOrigin:"0% 50%"}}, {{scaleX:1, duration:0.2, ease:"power2.out"}}, {F(T["nein"])});')
    pop_in("#w-lab-up", T["ueber"] - 0.05, T["l12"] + 0.4, "x:30", "x:0")
    pop_in("#w-lab-dn", wt("l10", "dir") + 0.15, T["l12"] + 0.4, "x:30", "x:0")
    J(f'tl.fromTo("#w-stamp-dn", {{scale:2.2, opacity:0}}, {{scale:1, opacity:1, duration:0.35, ease:"back.out(1.6)", immediateRender:false}}, {F(T["unten12"] - 0.02)});')
    return world, hud, "\n    ".join(js)

WORLD_CSS = f"""
#root{{position:absolute;inset:0;overflow:hidden;background:{SKY};font-family:"Poppins",sans-serif}}
#w-cam{{position:absolute;left:0;top:0;width:1080px;height:1920px}}
.abs{{position:absolute}}
.cloud{{position:absolute;background:#FFFFFF;border-radius:40px;opacity:.85}}
.room{{background:#F4EEE3}}
.slab{{background:#A79F95}}
.win{{background:#D6ECF7;border:4px solid #8C857C}}
.door{{background:#AEB7C0;border-right:2px solid #8E98A3}}
.flabel{{width:104px;height:104px;border-radius:50%;background:{INK};color:#FFFFFF;font:900 52px/104px "Poppins",sans-serif;text-align:center;opacity:0}}
.panel{{width:44px;height:84px;background:#B9C1C9;border:3px solid #8E98A3;border-radius:8px;display:flex;flex-direction:column;align-items:center;justify-content:space-evenly}}
.btn{{width:24px;height:24px;border-radius:50%;background:#E9EDF1;border:3px solid #7D8792}}
.lantern{{width:84px;height:56px;background:#1E232C;border-radius:8px}}
.arrow{{width:84px;height:56px;font:900 40px/56px "Poppins",sans-serif;text-align:center}}
.arrow.dn{{color:{RED}}} .arrow.up{{color:{GRN}}}
.odoor{{width:96px;height:150px;background:#9C6B43;border:5px solid #6F4A2C}}
.plate{{width:156px;height:38px;background:#FFFFFF;border:3px solid #6F4A2C;color:{INK};font:800 17px/32px "Poppins",sans-serif;text-align:center;opacity:0}}
.eye{{width:9px;height:9px;border-radius:50%;background:#1B1B1B}}
.dutag{{width:80px;height:50px;border-radius:14px;background:{YEL};color:#111;font:900 30px/50px "Poppins",sans-serif;text-align:center;box-shadow:0 6px 0 rgba(0,0,0,.18)}}
.hudrow{{display:flex;gap:14px;align-items:center}}
.tchip{{width:84px;height:84px;border-radius:20px;background:{RED};color:#fff;font:900 48px/84px "Poppins",sans-serif;text-align:center;box-shadow:0 8px 0 rgba(0,0,0,.18)}}
.tlabel{{font:900 46px/1 "Poppins",sans-serif;color:{INK};margin-left:8px}}
.bigarrow{{width:240px;height:240px;font:900 220px/240px "Poppins",sans-serif;text-align:center;-webkit-text-stroke:10px #14213D;paint-order:stroke fill}}
.namechip{{background:#FFFFFF;border-radius:24px;padding:18px 28px;box-shadow:0 8px 0 rgba(0,0,0,.18);display:flex;flex-direction:column}}
.namechip b{{font:900 46px/1.1 "Poppins",sans-serif;color:{INK}}}
.namechip span{{font:800 34px/1.3 "Poppins",sans-serif;color:#56617D}}
.bookchip{{background:{INK};color:#FFFFFF;border-radius:18px;padding:12px 22px;font:800 34px/1.2 "Poppins",sans-serif}}
.pech{{font:900 96px/1 "Poppins",sans-serif;color:#FFFFFF;-webkit-text-stroke:10px {INK};paint-order:stroke fill;transform-origin:50% 50%}}
#w-pech-x{{position:absolute;left:-10px;top:46px;width:330px;height:16px;background:{RED};border-radius:8px}}
.sidechip{{border-radius:20px;padding:12px 20px;display:flex;flex-direction:column;box-shadow:0 8px 0 rgba(0,0,0,.18)}}
.sidechip b{{font:900 38px/1.05 "Poppins",sans-serif;white-space:nowrap}} .sidechip span{{font:800 28px/1.2 "Poppins",sans-serif;white-space:nowrap}}
.sidechip.yl{{background:{YEL};color:#111}} .sidechip.gy{{background:#5B6577;color:#fff}}
"""

def world_file():
    world, hud, js = world_html()
    return f"""<template>
  <style>{WORLD_CSS}</style>
  <div id="root" data-composition-id="world" data-width="1080" data-height="1920">
    <div id="w-cam" data-layout-allow-overflow>
{world}
    </div>
{hud}
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    {js}
    window.__timelines["world"] = tl;
  </script>
</template>
"""

# ------------------------------------------------------------------ ring.html (l13-l15)
RING_START = L0("l13") - 0.15
RING_END = L0("l16") + 0.4
def ring_file():
    t = lambda x: F(x - RING_START)
    cx, cy, r = 450, 700, 290
    import math
    C = 2 * math.pi * r
    arc10 = C * 10 / 12
    def pt(p, rr=r):
        th = math.radians(90 + 30 * p)
        return cx + rr * math.cos(th), cy + rr * math.sin(th)
    ticks = []
    for p in range(12):
        x0, y0 = pt(p, r - 30); x1, y1 = pt(p, r + 30)
        ticks.append(f'<line x1="{x0:.1f}" y1="{y0:.1f}" x2="{x1:.1f}" y2="{y1:.1f}" stroke="#14213D" stroke-width="6" stroke-linecap="round"/>')
    lab = []
    for lv, txt in ((0, "EG"), (6, "6")):
        x, y = pt(lv, r - 82)
        lab.append(f'<div class="rl" style="left:{x - 50:.0f}px;top:{y - 30:.0f}px">{txt}</div>')
    du1 = pt(1, r + 92); du5 = pt(5, r + 92)
    tp = wt("l13", "sechs"); tf = wt("l13", "fünf"); t83 = wt("l14", "Dreiundachtzig")
    tf2 = wt("l14", "fünf"); tstern = L0("l15"); tum = wt("l15", "umgekehrt"); tunten = wt("l15", "unten")
    # elevator icon travels the ring: 1 lap per 2.4 s
    lap = 2.4
    laps = (RING_END - RING_START) / lap
    js = f"""
    tl.fromTo("#r-track", {{width:140, height:900, x:0, y:0, borderRadius:70}}, {{width:{2*r}, height:{2*r}, borderRadius:{r}, duration:0.7, ease:"power3.out"}}, 0);
    tl.fromTo("#r-svg", {{opacity:0}}, {{opacity:1, duration:0.2, ease:"power2.out"}}, 0.62);
    tl.set("#r-track", {{opacity:0}}, 0.8);
    tl.fromTo("#r-orbit", {{rotation:90}}, {{rotation:{90 + 360 * laps:.1f}, duration:{F(RING_END - RING_START)}, ease:"none"}}, 0);
    tl.fromTo("#r-orbit", {{opacity:0}}, {{opacity:1, duration:0.2}}, 0.7);
    tl.fromTo("#r-lab-top", {{opacity:0, y:-20}}, {{opacity:1, y:0, duration:0.35, ease:"back.out(1.6)"}}, {t(tp - 0.1)});
    tl.fromTo("#r-du1", {{scale:0, opacity:0}}, {{scale:1, opacity:1, duration:0.35, ease:"back.out(1.6)"}}, {t(RING_START + 0.75)});
    tl.fromTo("#r-arc-up", {{attr:{{"stroke-dasharray":"0 {C:.1f}"}}}}, {{attr:{{"stroke-dasharray":"{arc10:.1f} {C:.1f}"}}, duration:1.1, ease:"power2.inOut"}}, {t(tf - 0.1)});
    tl.fromTo("#r-arc-dn", {{attr:{{"stroke-dasharray":"0 {C:.1f}"}}}}, {{attr:{{"stroke-dasharray":"{C - arc10:.1f} {C:.1f}"}}, duration:0.5, ease:"power2.inOut"}}, {t(tf + 0.9)});
    tl.fromTo("#r-56", {{scale:0.6, opacity:0}}, {{scale:1, opacity:1, duration:0.35, ease:"back.out(1.6)"}}, {t(tf2 - 0.05)});
    const pct = {{v:0}};
    tl.fromTo(pct, {{v:0}}, {{v:83, duration:0.8, ease:"power2.out", onUpdate:() => {{ const e = document.querySelector("#r-pct"); if (e) e.textContent = Math.round(pct.v) + " %"; }}}}, {t(t83 - 0.1)});
    tl.fromTo("#r-pctwrap", {{scale:0.5, opacity:0}}, {{scale:1, opacity:1, duration:0.4, ease:"back.out(1.6)"}}, {t(t83 - 0.1)});
    tl.to("#r-56", {{opacity:0, duration:0.15}}, {t(t83 - 0.12)});
    // Stern: flip to the 5th floor
    tl.to(["#r-arc-up","#r-arc-dn","#r-du1","#r-lab-top"], {{opacity:0, duration:0.25, ease:"power2.in"}}, {t(tstern)});
    tl.to("#r-pctwrap", {{opacity:0, duration:0.2}}, {t(tstern)});
    tl.fromTo("#r-du5", {{scale:0, opacity:0}}, {{scale:1, opacity:1, duration:0.35, ease:"back.out(1.6)"}}, {t(tstern + 0.15)});
    tl.fromTo("#r-arc-s", {{attr:{{"stroke-dasharray":"0 {C:.1f}"}}}}, {{attr:{{"stroke-dasharray":"{arc10:.1f} {C:.1f}"}}, duration:1.0, ease:"power2.inOut"}}, {t(tum - 0.1)});
    tl.fromTo("#r-lab-bot", {{opacity:0, y:20}}, {{opacity:1, y:0, duration:0.35, ease:"back.out(1.6)"}}, {t(tum)});
    tl.fromTo("#r-pct2wrap", {{scale:0.5, opacity:0}}, {{scale:1, opacity:1, duration:0.4, ease:"back.out(1.6)"}}, {t(tunten - 0.1)});
    """
    rot_up = 90 + 30 * 1
    rot_dn = 90 + 30 * 11
    rot_s = 90 + 30 * 7
    return f"""<template>
  <style>
  #root{{position:absolute;inset:0;overflow:hidden;background:{SKY};font-family:"Poppins",sans-serif}}
  .abs{{position:absolute}}
  #r-track{{position:absolute;left:{cx}px;top:{cy}px;border:34px solid #3A4250;box-sizing:border-box;transform:translate(-50%,-50%)}}
  #r-track-wrap{{position:absolute;inset:0}}
  .rl{{position:absolute;width:100px;height:60px;font:900 40px/60px "Poppins",sans-serif;color:{INK};text-align:center}}
  .du{{position:absolute;width:96px;height:56px;border-radius:16px;background:{YEL};color:#111;font:900 30px/56px "Poppins",sans-serif;text-align:center;box-shadow:0 6px 0 rgba(0,0,0,.18)}}
  .chip{{position:absolute;border-radius:22px;padding:12px 24px;font:900 40px/1.1 "Poppins",sans-serif;box-shadow:0 8px 0 rgba(0,0,0,.18)}}
  #r-pctwrap,#r-pct2wrap{{position:absolute;left:{cx - 220}px;top:{cy - 95}px;width:440px;height:190px;text-align:center}}
  .pct{{font:900 150px/190px "Poppins",sans-serif;-webkit-text-stroke:10px {INK};paint-order:stroke fill}}
  #r-56{{position:absolute;left:{cx - 200}px;top:{cy - 70}px;width:400px;height:140px;text-align:center;font:900 96px/140px "Poppins",sans-serif;color:{INK}}}
  #r-orbit{{position:absolute;left:{cx}px;top:{cy}px;width:0;height:0}}
  #r-car{{position:absolute;left:{r - 34}px;top:-24px;width:68px;height:48px;border-radius:10px;background:#C3CBD3;border:5px solid #8E98A3}}
  #r-car i{{position:absolute;left:8px;top:6px;width:42px;height:26px;background:#FFE58A;border-radius:4px}}
  </style>
  <div id="root" data-composition-id="ring" data-width="1080" data-height="1920">
    <div id="r-track-wrap"><div id="r-track"></div></div>
    <svg id="r-svg" class="abs" style="left:0;top:0" width="1080" height="1920" viewBox="0 0 1080 1920">
      <circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="#3A4250" stroke-width="34"/>
      <circle id="r-arc-up" cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{YEL}" stroke-width="34" stroke-dasharray="0 {C:.1f}" transform="rotate({rot_up} {cx} {cy})"/>
      <circle id="r-arc-dn" cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="#9AA3AE" stroke-width="34" stroke-dasharray="0 {C:.1f}" transform="rotate({rot_dn} {cx} {cy})"/>
      <circle id="r-arc-s" cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{GRN}" stroke-width="34" stroke-dasharray="0 {C:.1f}" transform="rotate({rot_s} {cx} {cy})"/>
      {''.join(ticks)}
    </svg>
    {''.join(lab)}
    <div id="r-orbit"><div id="r-car"><i></i></div></div>
    <div id="r-du1" class="du" style="left:{du1[0] - 48:.0f}px;top:{du1[1] - 28:.0f}px">DU</div>
    <div id="r-du5" class="du" style="left:{du5[0] - 48:.0f}px;top:{du5[1] - 28:.0f}px;opacity:0">DU</div>
    <div id="r-lab-top" class="chip" style="left:{cx - 170}px;top:300px;background:{YEL};color:#111;opacity:0">über dir: 5 von 6</div>
    <div id="r-lab-bot" class="chip" style="left:{cx - 180}px;top:1010px;background:{GRN};color:#fff;opacity:0">unter dir: 5 von 6</div>
    <div id="r-56" style="opacity:0">5 von 6</div>
    <div id="r-pctwrap" style="opacity:0"><span id="r-pct" class="pct" style="color:{YEL}">0 %</span></div>
    <div id="r-pct2wrap" style="opacity:0"><span class="pct" style="color:{GRN}">83 %</span></div>
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    {js}
    window.__timelines["ring"] = tl;
  </script>
</template>
"""

# ------------------------------------------------------------------ moral.html (l16)
MORAL_START = L0("l16") - 0.12
MORAL_END = L0("l17") - 0.12
def moral_file():
    ws = [w for w in WORDS if w["line"] == "l16"]
    # line 1: "Also: Der Aufzug hasst dich nicht." line 2: rest
    split = next(i for i, w in enumerate(ws) if w["src"].endswith("nicht.")) + 1
    rows = [ws[:split], ws[split:]]
    spans, js = [], []
    k = 0
    for ri, row in enumerate(rows):
        parts = []
        for w in row:
            cls = "mw key" if w["key"] else "mw"
            parts.append(f'<span id="m-w{k}" class="{cls}">{html.escape(w["w"])}</span>')
            js.append(f'tl.fromTo("#m-w{k}", {{opacity:0.18}}, {{opacity:1, duration:0.12, ease:"power2.out"}}, {F(w["t0"] - MORAL_START)});')
            k += 1
        spans.append(f'<p class="mrow r{ri}">' + " ".join(parts) + "</p>")
    jsx = "\n    ".join(js)
    return f"""<template>
  <style>
  #root{{position:absolute;inset:0;overflow:hidden;background:{YEL};font-family:"Poppins",sans-serif}}
  #m-text{{position:absolute;left:120px;top:330px;width:660px}}
  .mrow{{margin:0 0 36px 0;font:900 84px/1.08 "Poppins",sans-serif;color:{INK}}}
  .mrow.r1{{font-size:96px}}
  .mw.key{{color:#FFFFFF;-webkit-text-stroke:8px {INK};paint-order:stroke fill}}
  #m-shaft{{position:absolute;left:820px;top:330px;width:70px;height:760px;background:#3A4250;border-radius:12px}}
  #m-car{{position:absolute;left:827px;top:350px;width:56px;height:80px;background:#C3CBD3;border:5px solid #8E98A3;box-sizing:border-box}}
  #m-du{{position:absolute;left:720px;top:1000px;width:80px;height:50px;border-radius:14px;background:#FFFFFF;color:#111;font:900 26px/50px "Poppins",sans-serif;text-align:center}}
  </style>
  <div id="root" data-composition-id="moral" data-width="1080" data-height="1920">
    <div id="m-text">{''.join(spans)}</div>
    <div id="m-shaft"></div><div id="m-car"></div><div id="m-du">DU</div>
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    tl.fromTo("#root", {{clipPath:"circle(0% at 450px 700px)"}}, {{clipPath:"circle(150% at 450px 700px)", duration:0.45, ease:"power2.inOut"}}, 0);
    tl.fromTo("#m-car", {{y:600}}, {{y:0, duration:0.9, ease:"power2.inOut"}}, 0.3);
    {jsx}
    window.__timelines["moral"] = tl;
  </script>
</template>
"""

# ------------------------------------------------------------------ multi.html (l17)
MULTI_START = L0("l17") - 0.12
MULTI_END = L0("l18") + 0.35
def multi_file():
    t = lambda x: F(x - MULTI_START)
    tm = wt("l17", "Aufzügen"); ts = wt("l17", "Effekt"); tb = wt("l17", "bleibt")
    shafts = []
    xs = [450, 330, 570, 210, 690, 90 + 30, 810 - 30]
    for i in range(6):
        x = [450, 380, 520, 240, 660, 310][i]
    # layout: stage 1 = 1 shaft, stage 2 = 2 shafts, stage 3 = 6 shafts
    pos1 = [(450,)]
    pos2 = [380, 520]
    pos6 = [195, 300, 405, 510, 615, 720]
    html_s = []
    js = []
    for i in range(6):
        html_s.append(f'<div id="mu-s{i}" class="sh" style="opacity:{1 if i == 0 else 0}"><div id="mu-c{i}" class="cb"></div></div>')
    # stage positions (left px of shaft center)
    def place(i, x, t0, show=True):
        js.append(f'tl.to("#mu-s{i}", {{x:{x - 450}, opacity:{1 if show else 0}, duration:0.45, ease:"power2.inOut"}}, {t0});')

    for i, x in enumerate(pos2):
        place(i, x, t(tm - 0.1))
    for i, x in enumerate(pos6):
        place(i, x, t(ts - 0.15))
    # cars move up/down at different phases (finite tweens)
    import math
    span = MULTI_END - MULTI_START
    for i in range(6):
        ph = [0.0, 0.45, 0.2, 0.7, 0.33, 0.58][i]
        dur = [1.4, 1.1, 1.6, 1.25, 1.5, 1.2][i]
        n = int(span / dur) + 2
        js.append(f'tl.fromTo("#mu-c{i}", {{y:{-ph * 560:.0f}}}, {{y:{-560 + ph * 0:.0f}, duration:{F(dur)}, ease:"none", yoyo:true, repeat:{n}}}, 0);')
    js.append(f'tl.fromTo("#mu-p1", {{scale:0.6, opacity:0}}, {{scale:1, opacity:1, duration:0.35, ease:"back.out(1.6)"}}, 0.05);')
    js.append(f'tl.to("#mu-p1", {{opacity:0, duration:0.15}}, {t(max(tm - 0.12, MULTI_START + 0.45))});')
    js.append(f'tl.fromTo("#mu-p2", {{scale:0.6, opacity:0}}, {{scale:1, opacity:1, duration:0.35, ease:"back.out(1.6)"}}, {t(tm)});')
    js.append(f'tl.to("#mu-p2", {{opacity:0, duration:0.15}}, {t(max(ts - 0.12, tm + 0.4))});')
    js.append(f'tl.fromTo("#mu-p3", {{scale:0.6, opacity:0}}, {{scale:1, opacity:1, duration:0.35, ease:"back.out(1.6)"}}, {t(ts)});')
    js.append(f'tl.fromTo("#mu-ok", {{scale:0, opacity:0}}, {{scale:1, opacity:1, duration:0.35, ease:"back.out(1.6)"}}, {t(tb - 0.05)});')
    jsx = "\n    ".join(js)
    return f"""<template>
  <style>
  #root{{position:absolute;inset:0;overflow:hidden;background:{SKY};font-family:"Poppins",sans-serif}}
  .sh{{position:absolute;left:410px;top:470px;width:80px;height:580px;background:#3A4250;border-radius:10px}}
  .cb{{position:absolute;left:8px;top:500px;width:64px;height:72px;background:#C3CBD3;border:5px solid #8E98A3;box-sizing:border-box}}
  .pc{{position:absolute;left:120px;top:300px;width:660px;text-align:center}}
  .pc b{{display:block;font:900 130px/1 "Poppins",sans-serif;color:{INK}}}
  .pc span{{display:block;font:800 40px/1.4 "Poppins",sans-serif;color:#3A4250}}
  #mu-ok{{position:absolute;left:650px;top:300px;width:120px;height:120px;border-radius:50%;background:{GRN};color:#fff;font:900 76px/120px "Poppins",sans-serif;text-align:center}}
  #mu-floor{{position:absolute;left:120px;top:1052px;width:660px;height:12px;background:#7A9A55;border-radius:6px}}
  </style>
  <div id="root" data-composition-id="multi" data-width="1080" data-height="1920">
    {''.join(html_s)}
    <div id="mu-floor"></div>
    <div id="mu-p1" class="pc" style="opacity:0"><b>83 %</b><span>1 Aufzug</span></div>
    <div id="mu-p2" class="pc" style="opacity:0"><b>72 %</b><span>2 Aufzüge</span></div>
    <div id="mu-p3" class="pc" style="opacity:0"><b>&gt; 50 %</b><span>viele Aufzüge</span></div>
    <div id="mu-ok" style="opacity:0">✓</div>
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    {jsx}
    window.__timelines["multi"] = tl;
  </script>
</template>
"""

# ------------------------------------------------------------------ button.html (l18-l19)
BTN_START = L0("l18") - 0.1
def button_file():
    t = lambda x: F(x - BTN_START)
    tz = wt("l18", "zehnmal"); tk = wt("l18", "drücken"); tn = wt("l18", "nichts")
    t19 = L0("l19"); tdrei = wt("l19", "dreimal"); tdr = wt("l19", "drückt")
    presses = [tz - 0.05 + i * 0.13 for i in range(10)]
    js = []
    for i, p in enumerate(presses):
        js.append(f'tl.to("#b-hand", {{x:-34, y:34, duration:0.05, ease:"power2.in"}}, {t(p)});')
        js.append(f'tl.to("#b-hand", {{x:0, y:0, duration:0.07, ease:"power2.out"}}, {t(p + 0.05)});')
        js.append(f'tl.set("#b-count", {{textContent:"{i + 1}×"}}, {t(p + 0.03)});')
    js.append(f'tl.set("#b-light", {{opacity:1}}, {t(presses[0] + 0.03)});')
    js.append(f'tl.fromTo("#b-count", {{opacity:0, scale:0.6}}, {{opacity:1, scale:1, duration:0.2, ease:"back.out(1.6)"}}, {t(presses[0])});')
    js.append(f'tl.fromTo("#b-reg", {{opacity:0, y:-10}}, {{opacity:1, y:0, duration:0.3, ease:"power2.out"}}, {t(presses[1])});')
    js.append(f'tl.fromTo("#b-stamp", {{opacity:0, scale:2.2, rotation:-6}}, {{opacity:1, scale:1, rotation:-6, duration:0.3, ease:"back.out(1.4)"}}, {t(tn - 0.05)});')
    # CTA: wipe to CTA layer
    js.append(f'tl.fromTo("#b-cta", {{clipPath:"inset(100% 0% 0% 0%)"}}, {{clipPath:"inset(0% 0% 0% 0%)", duration:0.45, ease:"power3.inOut"}}, {t(t19 - 0.15)});')
    js.append(f'tl.fromTo("#b-share", {{scale:0.6, opacity:0}}, {{scale:1, opacity:1, duration:0.4, ease:"back.out(1.6)"}}, {t(t19 + 0.2)});')
    for i in range(3):
        p = tdrei + i * 0.28
        js.append(f'tl.to("#b-du-arm", {{rotation:-38, duration:0.08, ease:"power2.in"}}, {t(p)});')
        js.append(f'tl.to("#b-du-arm", {{rotation:0, duration:0.12, ease:"power2.out"}}, {t(p + 0.08)});')
        js.append(f'tl.fromTo("#b-x{i}", {{scale:0, opacity:0}}, {{scale:1, opacity:1, duration:0.2, ease:"back.out(1.6)"}}, {t(p + 0.05)});')
    jsx = "\n    ".join(js)
    return f"""<template>
  <style>
  #root{{position:absolute;inset:0;overflow:hidden;background:#C9D0D8;font-family:"Poppins",sans-serif}}
  .abs{{position:absolute}}
  #b-plate{{position:absolute;left:250px;top:450px;width:400px;height:560px;border-radius:40px;background:#B3BBC4;border:8px solid #8E98A3}}
  #b-btn{{position:absolute;left:300px;top:520px;width:300px;height:300px;border-radius:50%;background:#E9EDF1;border:16px solid #7D8792;box-sizing:border-box;font:900 140px/268px "Poppins",sans-serif;text-align:center;color:#7D8792}}
  #b-light{{position:absolute;left:300px;top:520px;width:300px;height:300px;border-radius:50%;background:{GRN};border:16px solid #137A40;box-sizing:border-box;font:900 140px/268px "Poppins",sans-serif;text-align:center;color:#fff;opacity:0}}
  #b-hand{{position:absolute;left:560px;top:700px;width:300px;height:300px}}
  #b-hand img{{width:300px;height:300px;transform:rotate(-140deg)}}
  #b-count{{position:absolute;left:120px;top:300px;width:660px;text-align:center;font:900 120px/1 "Poppins",sans-serif;color:{INK};opacity:0}}
  #b-reg{{position:absolute;left:250px;top:1018px;width:400px;text-align:center;font:800 36px/1.2 "Poppins",sans-serif;color:#3A4250;opacity:0}}
  #b-stamp{{position:absolute;left:220px;top:600px;width:460px;padding:18px 0;border-radius:28px;background:{RED};border:6px solid #FFFFFF;text-align:center;font:900 78px/1.0 "Poppins",sans-serif;color:#fff;box-shadow:0 10px 0 rgba(0,0,0,.2);opacity:0}}
  #b-cta{{position:absolute;inset:0;background:{SKY}}}
  #b-share{{position:absolute;left:120px;top:330px;width:660px;height:150px;border-radius:75px;background:#FFFFFF;box-shadow:0 10px 0 rgba(0,0,0,.18);display:flex;align-items:center;gap:20px;padding:0 36px;box-sizing:border-box;opacity:0}}
  #b-share img{{width:96px;height:96px}}
  #b-share b{{font:900 54px/1 "Poppins",sans-serif;color:{INK};white-space:nowrap}}
  #b-share i{{font-style:normal;font:900 70px/1 "Poppins",sans-serif;color:{INK};margin-left:auto}}
  .cpanel{{position:absolute;left:560px;top:640px;width:90px;height:170px;background:#B9C1C9;border:5px solid #8E98A3;border-radius:14px}}
  .cbtn{{position:absolute;left:20px;width:50px;height:50px;border-radius:50%;background:#E9EDF1;border:5px solid #7D8792;box-sizing:border-box}}
  .xm{{position:absolute;font:900 54px/1 "Poppins",sans-serif;color:{RED};opacity:0}}
  </style>
  <div id="root" data-composition-id="button" data-width="1080" data-height="1920">
    <div id="b-plate"></div>
    <div id="b-btn">▲</div><div id="b-light">▲</div>
    <div id="b-hand"><img src="assets/emoji/backhand.png" alt=""></div>
    <div id="b-count">1×</div>
    <div id="b-reg">Ruf ist längst gespeichert</div>
    <div id="b-stamp">BRINGT<br>NICHTS</div>
    <div id="b-cta">
      <div id="b-share"><img src="assets/emoji/phone.png" alt=""><b>Schick's weiter</b><i>➜</i></div>
      <div class="cpanel"><div class="cbtn" style="top:24px;background:{GRN}"></div><div class="cbtn" style="top:96px"></div></div>
      <div id="b-du" class="abs" style="left:330px;top:640px;width:180px;height:360px">
        <div class="abs" style="left:16px;top:160px;width:144px;height:200px;border-radius:62px;background:{YEL}"></div>
        <div id="b-du-arm" class="abs" style="left:130px;top:200px;width:110px;height:34px;border-radius:17px;background:#E8C200;transform-origin:0% 50%"></div>
        <div class="abs" style="left:26px;top:16px;width:128px;height:128px;border-radius:50%;background:#FFD9B5"></div>
        <div class="abs" style="left:26px;top:4px;width:128px;height:64px;border-radius:64px 64px 12px 12px;background:#5A3B22"></div>
        <div class="abs" style="left:58px;top:74px;width:18px;height:18px;border-radius:50%;background:#1B1B1B"></div>
        <div class="abs" style="left:104px;top:74px;width:18px;height:18px;border-radius:50%;background:#1B1B1B"></div>
        <div class="abs" style="left:68px;top:110px;width:44px;height:8px;border-radius:4px;background:#1B1B1B"></div>
      </div>
      <div id="b-x0" class="xm" style="left:680px;top:760px">1×</div>
      <div id="b-x1" class="xm" style="left:680px;top:700px">2×</div>
      <div id="b-x2" class="xm" style="left:680px;top:640px">3×</div>
    </div>
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    tl.fromTo("#root", {{clipPath:"inset(0% 0% 100% 0%)"}}, {{clipPath:"inset(0% 0% 0% 0%)", duration:0.4, ease:"power3.inOut"}}, 0);
    {jsx}
    window.__timelines["button"] = tl;
  </script>
</template>
"""

# ------------------------------------------------------------------ captions.html
def caption_groups():
    groups, cur = [], []
    for w in WORDS:
        if w["line"] == "l16":  # the moral scene is its own kinetic caption
            continue
        if cur and (len(cur) >= 3 or cur[-1]["line"] != w["line"] or cur[-1]["w"][-1] in ".?!:,"
                    or sum(len(x["w"]) + 1 for x in cur) + len(w["w"]) > 14
                    or w["t0"] - cur[-1]["t1"] > 0.15):
            groups.append(cur); cur = []
        cur.append(w)
    if cur:
        groups.append(cur)
    out = []
    for i, g in enumerate(groups):
        t0 = max(0.12, g[0]["t0"] - 0.04)
        nxt = groups[i + 1][0]["t0"] - 0.04 if i + 1 < len(groups) else g[-1]["t1"] + 0.6
        t1 = min(nxt, g[-1]["t1"] + 0.4)
        out.append((g, round(t0, 3), round(t1, 3)))
    return out

def captions_file():
    gs = caption_groups()
    divs, js = [], []
    for i, (g, t0, t1) in enumerate(gs):
        words = " ".join(f'<span class="{"k" if w["key"] else ""}">{html.escape(w["w"])}</span>' for w in g)
        divs.append(f'<div id="c-g{i}" class="cg">{words}</div>')
        fi = min(0.16, max(0.05, (t1 - t0) * 0.4))
        fo_t = max(t1 - 0.08, t0 + fi + 0.01)
        js.append(f'tl.fromTo("#c-g{i}", {{opacity:0, scale:0.8}}, {{opacity:1, scale:1, duration:{F(fi)}, ease:"back.out(2.2)"}}, {F(t0)});')
        js.append(f'tl.to("#c-g{i}", {{opacity:0, duration:{F(max(0.02, t1 - fo_t))}, ease:"power2.in"}}, {F(fo_t)});')
        js.append(f'tl.set("#c-g{i}", {{opacity:0, visibility:"hidden"}}, {F(t1)});')
    jsx = "\n    ".join(js)
    return f"""<template>
  <style>
  #root{{position:absolute;inset:0;pointer-events:none}}
  .cg{{position:absolute;left:136px;top:1046px;width:628px;height:188px;display:flex;flex-wrap:wrap;justify-content:center;align-content:center;column-gap:22px;
      font:900 80px/1.08 "Poppins",sans-serif;color:#FFFFFF;-webkit-text-stroke:13px #000000;paint-order:stroke fill;opacity:0;overflow:visible;transform-origin:50% 50%}}
  .cg .k{{color:{YEL}}}
  </style>
  <div id="root" data-composition-id="captions" data-width="1080" data-height="1920">
    {''.join(divs)}
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
    {jsx}
    window.__timelines["captions"] = tl;
  </script>
</template>
"""

# ------------------------------------------------------------------ sfx plan
SFX = []  # (id, file, start, volume)
def sfx(name, f, t0, vol=0.6):
    SFX.append((name, f, round(max(0, t0), 3), vol))

def plan_sfx():
    for i, (to, tc) in enumerate(DOORS):
        if to < T["end_world"]:
            sfx(f"s-ding{i}", ["ding1", "ding2"][i % 2], to - 0.02, 0.55)
    whooshes = ["whoosh", "whoosh2", "whoosh3"]
    k = 0
    for tt in (T["l03"] - 0.05, T["l06"] - 0.05, T["s_travel"], T["l08"] - 0.05):
        sfx(f"s-wh{k}", whooshes[k % 3], tt, 0.45); k += 1
    sfx("s-wh-ring", "whoosh-cinematic", RING_START, 0.4)
    sfx("s-wh-moral", whooshes[k % 3], MORAL_START, 0.45); k += 1
    sfx("s-wh-multi", whooshes[k % 3], MULTI_START, 0.45); k += 1
    sfx("s-wh-btn", whooshes[k % 3], BTN_START, 0.45); k += 1
    sfx("s-pop-press", "click", T["press"] - 0.02, 0.6)
    for i, tt in enumerate([T["gamow"], T["stern"], T["ueber"]]):
        sfx(f"s-pop{i}", "pop", tt, 0.5)
    sfx("s-riser", "riser", wt("l14", "Dreiundachtzig") - 2.0, 0.35)
    sfx("s-impact", "impact-bass-1", wt("l14", "Dreiundachtzig") - 0.08, 0.6)
    sfx("s-pop-56", "pop", wt("l14", "fünf") - 0.02, 0.5)
    sfx("s-pop-mu1", "pop", wt("l17", "Aufzügen") - 0.02, 0.5)
    sfx("s-pop-mu2", "pop", wt("l17", "Effekt") - 0.02, 0.5)
    tz = wt("l18", "zehnmal")
    for i in range(10):
        sfx(f"s-cl{i}", "click", tz - 0.05 + i * 0.13 + 0.04, 0.45)
    sfx("s-imp2", "impact-bass-2", wt("l18", "nichts") - 0.05, 0.45)
    td = wt("l19", "dreimal")
    for i in range(3):
        sfx(f"s-cl3{i}", "click", td + i * 0.28 + 0.08, 0.45)

# ------------------------------------------------------------------ index.html
def index_file():
    hosts = [
        ("world", 0, RING_START + 0.1, 1), ("ring", RING_START, RING_END - RING_START, 2), ("moral", MORAL_START, MORAL_END - MORAL_START, 3),
        ("multi", MULTI_START, MULTI_END - MULTI_START, 2), ("button", BTN_START, DUR - BTN_START, 3),
    ]
    hs = []
    z = 1
    for (cid, st, d, tr) in hosts:
        hs.append(f'''      <div id="{cid}" data-composition-id="{cid}" data-composition-src="compositions/{cid}.html" data-start="{F(st)}" data-duration="{F(d)}" data-track-index="{tr}" data-track-kind="graphics" data-width="1080" data-height="1920" style="z-index:{z}"></div>''')
        z += 1
    hs.append(f'''      <div id="captions" data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="{F(DUR)}" data-track-index="4" data-track-kind="captions" data-width="1080" data-height="1920" style="z-index:20"></div>''')
    au = [f'      <audio id="a-voice" class="clip" src="assets/audio/voice.wav" data-start="0" data-duration="{F(DUR)}" data-track-index="5" data-volume="1"></audio>',
          f'      <audio id="a-music" class="clip" src="assets/audio/music.mp3" data-start="0" data-duration="{F(DUR)}" data-track-index="6" data-volume="0.16" data-fade-in="0.3" data-fade-out="1.5"></audio>']
    # sfx lanes: avoid overlaps per lane
    lanes = []
    for (sid, f, st, vol) in sorted(SFX, key=lambda s: s[2]):
        dur = SFX_DUR.get(f, 1.0)
        lane = next((i for i, end in enumerate(lanes) if end <= st), None)
        if lane is None:
            lanes.append(0); lane = len(lanes) - 1
        lanes[lane] = st + dur
        au.append(f'      <audio id="{sid}" class="clip" src="assets/sfx/{f}.mp3" data-start="{F(st)}" data-duration="{F(dur)}" data-track-index="{7 + lane}" data-volume="{vol}"></audio>')
    return f"""<!doctype html>
<html lang="de">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <title>Folge 2 – Aufzug</title>
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: {SKY}; }}
      #root {{ position: relative; width: 1080px; height: 1920px; overflow: hidden; }}
      #bg {{ position: absolute; inset: 0; background: {SKY}; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{F(DUR)}" data-width="1080" data-height="1920">
      <div id="bg"></div>
{chr(10).join(hs)}
{chr(10).join(au)}
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
"""

def probe_durations():
    import subprocess
    d = {}
    for f in os.listdir(os.path.join(HERE, "assets", "sfx")):
        p = os.path.join(HERE, "assets", "sfx", f)
        out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p],
                             capture_output=True, text=True).stdout.strip()
        d[f.rsplit(".", 1)[0]] = round(float(out), 3)
    return d

if __name__ == "__main__":
    SFX_DUR = probe_durations()
    plan_sfx()
    os.makedirs(os.path.join(HERE, "compositions"), exist_ok=True)
    files = {"world": world_file(), "ring": ring_file(), "moral": moral_file(), "multi": multi_file(),
             "button": button_file(), "captions": captions_file()}
    for k, v in files.items():
        open(os.path.join(HERE, "compositions", f"{k}.html"), "w").write(v)
    open(os.path.join(HERE, "index.html"), "w").write(index_file())
    print("built", DUR, "s,", len(SFX), "sfx,", len(caption_groups()), "caption groups")
