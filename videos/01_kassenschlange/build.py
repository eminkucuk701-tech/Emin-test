"""Video 01 – "Warum du IMMER in der falschen Schlange stehst".

python3 build.py [--still t1,t2,...] [--sheet] [--render] [--cover] [--mix]
Needs work/timeline.json + work/voice.wav from pipeline/assemble_voice.py.
"""
import sys, os, json, math, random, argparse, subprocess
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "pipeline"))
from engine import *  # noqa
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
WORK = os.environ.get("WORK", "/home/user/work/v01")
TL = json.load(open(os.path.join(WORK, "timeline.json")))
LINES = {l["id"]: l for l in TL["lines"]}
WORDS = TL["words"]
for _w in WORDS:
    _w["t0"] = max(_w["t0"], LINES[_w["line"]]["t0"] - 0.02)
    _w["t1"] = max(_w["t1"], _w["t0"] + 0.08)
DUR = TL["duration"]
CHUNKS = build_chunks(WORDS)

YEL, RED, GRN, BLU = "#FFD60A", "#FF453A", "#32D74B", "#4F8EF7"
PAL = ["#4F8EF7", "#F25F5C", "#5CC8A1", "#A78BFA", "#F7A64F", "#56CCF2", "#EB6FA9", "#8BD450"]

def L0(i): return LINES[i]["t0"]
def L1(i): return LINES[i]["t1"]

def wt(lid, sub, nth=0, edge="t0"):
    hits = [w for w in WORDS if w["line"] == lid and sub.lower() in w["src"].lower()]
    return hits[nth][edge] if len(hits) > nth else L0(lid)

SFX = []  # (time, name, gain_db)
def sfx(t, name, g=0.0):
    SFX.append((t, name, g))

# ------------------------------------------------------------------ building blocks
REG_X, GAP = 150, 104

def served(t, comps, hop=0.3):
    return sum(ease_in_out((t - c) / hop) for c in comps if t > c)

def register(ctx, x, y, label, alpha=1.0, sc=1.0, glow=False):
    if alpha <= 0.01 or sc <= 0.01:
        return
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc)
    rrect(ctx, -66, -74, 132, 96, 20, "#33456B", alpha, shadow=0.35)
    rrect(ctx, -66, -74, 132, 24, 12, "#4A5F8F", alpha)
    rrect(ctx, -50, -128, 64, 52, 10, "#1B2235", alpha)
    rrect(ctx, -44, -122, 52, 38, 7, "#5CE1E6" if not glow else "#32D74B", alpha * 0.9)
    rrect(ctx, -66, -6, 132, 16, 6, "#141A28", alpha)
    circle(ctx, 44, -104, 25, YEL, alpha)
    text(ctx, label, 44, -106, 32, "black", "#111111", alpha=alpha, shadow=0)
    ctx.restore()

def lane(ctx, t, y, label, comps=(), n=8, du=None, faces=None, alpha=1.0, sc=0.82, du_face="neutral",
         start_x=None, hop=0.3, reg_alpha=None, du_override=None, colors_seed=0, strip=True):
    if alpha <= 0.01:
        return
    if strip:
        rrect(ctx, 64, y - 150, 952, 178, 32, "#FFFFFF", 0.05 * alpha)
    register(ctx, REG_X, y, label, alpha if reg_alpha is None else reg_alpha)
    s = served(t, comps, hop)
    x0 = REG_X + 132 if start_x is None else start_x
    moving = any(0 < t - c < hop for c in comps)
    for k in range(n):
        rel = k - s
        x = x0 + GAP * rel
        if x > 1140:
            continue
        a, yo = alpha, 0.0
        if rel < 0:
            a *= clamp(1 + rel * 1.4)
            yo = rel * 60
            x = x0 + GAP * rel * 0.6
        bob = -abs(math.sin(math.pi * (s % 1))) * 16 if moving else 0
        is_du = du is not None and k == du
        col = YEL if is_du else PAL[(k * 3 + colors_seed) % len(PAL)]
        face = du_face if is_du else (faces[k] if faces and k < len(faces) else "neutral")
        if is_du and du_override:
            x, yy = du_override
            person(ctx, x, yy, sc, col, face, a, tag="DU")
            continue
        person(ctx, x, y + yo + bob, sc, col, face, a, tag="DU" if is_du else None)

def du_pos(t, y, k, comps, x0=REG_X + 132, hop=0.3):
    return x0 + GAP * (k - served(t, comps, hop)), y

def badge(ctx, s, cx, cy, size=46, bg=YEL, fg="#111111", alpha=1.0, sc=1.0, pad=28, icon=None):
    if alpha <= 0.01 or sc <= 0.01:
        return
    w = text_width(s, size) + 2 * pad + (size * 1.25 if icon else 0)
    h = size * 1.75
    ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc)
    rrect(ctx, -w / 2, -h / 2, w, h, h / 2, bg, alpha, shadow=0.35)
    if icon:
        emoji(ctx, icon, -w / 2 + pad + size * 0.55, 0, size * 1.25, alpha=alpha)
        text(ctx, s, size * 0.62, -2, size, "black", fg, alpha=alpha, shadow=0)
    else:
        text(ctx, s, 0, -2, size, "black", fg, alpha=alpha, shadow=0)
    ctx.restore()

def card(ctx, cx, cy, w, h, color="#1F2A44", alpha=1.0, sc=1.0, border=None):
    if sc <= 0.01 or alpha <= 0.01:
        return
    ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc)
    rrect(ctx, -w / 2, -h / 2, w, h, 36, color, alpha, shadow=0.4, stroke=border, lw=6)
    ctx.restore()

def counter_text(ctx, val, cx, cy, size, color, suffix="", alpha=1.0, sc=1.0, kind="anton"):
    text(ctx, f"{val}{suffix}", cx, cy, size, kind, color, stroke=8, stroke_fill="#000000", alpha=alpha, scale=sc)

def burst(ctx, t, t0, cx, cy, color=YEL, n=10, r0=60, r1=190, d=0.45):
    p = prog(t, t0, d)
    if p <= 0 or p >= 1:
        return
    e = ease_out_cubic(p)
    for i in range(n):
        a = 2 * math.pi * i / n + 0.3
        rr0, rr1 = lerp(r0, r1, e * 0.6), lerp(r0, r1, e)
        line(ctx, cx + math.cos(a) * rr0, cy + math.sin(a) * rr0, cx + math.cos(a) * rr1, cy + math.sin(a) * rr1,
             color, 10 * (1 - p) + 2, 1 - p)

def rays(ctx, t, cx, cy, color=YEL, alpha=0.12, n=14, r=900):
    for i in range(n):
        a0 = 2 * math.pi * i / n + t * 0.4
        ctx.move_to(cx, cy); ctx.arc(cx, cy, r, a0, a0 + math.pi / n); ctx.close_path()
        ctx.set_source_rgba(*hexc(color, alpha)); ctx.fill()

def stamp(ctx, s, cx, cy, t, t0, size=120, color=RED, rot=-0.12, fg="#FFFFFF"):
    if t < t0:
        return
    p = prog(t, t0, 0.22)
    sc = lerp(2.2, 1.0, ease_out_cubic(p))
    text(ctx, s, cx, cy, size, "black", fg, stroke=12, stroke_fill=color, scale=sc, rot=rot, alpha=clamp(p * 3))

def series_tag(ctx, t):
    rrect(ctx, 60, 300, 330, 58, 29, "#000000", 0.35)
    circle(ctx, 92, 329, 9, RED, 0.6 + 0.4 * math.sin(t * 6))
    text(ctx, "ALLTAG SIMULIERT", 238, 327, 30, "black", "#FFFFFF", shadow=0)

# ------------------------------------------------------------------ scenes
SCENES = []
def scene(lid, bg=("#14213D", "#0A0F1F")):
    def deco(fn):
        SCENES.append({"id": lid, "fn": fn, "bg": bg})
        return fn
    return deco

LANES_Y = (500, 690, 880)

@scene("l01")
def s01(ctx, t, u):
    t0 = L0("l01")
    c_fast1 = [t0 + 0.25 + 0.62 * i for i in range(12)]
    c_fast3 = [t0 + 0.5 + 0.7 * i for i in range(12)]
    lane(ctx, t, LANES_Y[0], "1", c_fast1, n=12, colors_seed=1)
    lane(ctx, t, LANES_Y[1], "2", [], n=8, du=2, du_face="angry" if u > 1.1 else "neutral", colors_seed=4)
    lane(ctx, t, LANES_Y[2], "3", c_fast3, n=12, colors_seed=6)
    # problem at register 2
    k = pop(t, t0 + 0.35)
    emoji(ctx, "warning", REG_X + 132, LANES_Y[1] - 210 + wobble(t, 2.2, 6), 78 * k)
    # angry emoji above DU
    k2 = pop(t, t0 + 1.5)
    x, y = du_pos(t, LANES_Y[1], 2, [])
    emoji(ctx, "steam", x + 70, y - 230 + wobble(t, 3, 5), 110 * k2, rot=wobble(t, 4, 0.1))
    for i in range(3):
        burst(ctx, t, t0 + 1.5, x + 70, y - 230, RED, 8, 40, 120)

@scene("l02", bg=("#2B1236", "#0E0716"))
def s02(ctx, t, u):
    tp, tm = wt("l02", "Pech"), wt("l02", "Mathe")
    k = pop(t, L0("l02") - 0.05)
    a_d = out(t, tm - 0.1, 0.15)
    spin = 0.5 * math.sin(t * 7) * (1 - prog(t, tp, 0.3))
    emoji(ctx, "dice", 540, 600, 340 * k, rot=spin, alpha=a_d)
    text(ctx, "PECH?", 540, 360, 90, "black", "#FFFFFF", stroke=8, alpha=a_d * fade(t, L0("l02")), scale=k)
    cross(ctx, 540, 600, 170, RED, 30, a_d, prog(t, tp, 0.25))
    if t >= tm - 0.1:
        p = prog(t, tm - 0.1, 0.3)
        for i, sym in enumerate(["÷", "×", "%", "1/3", "+", "="]):
            ang = i * 1.05 + t * 0.6
            rr = 300 + 30 * math.sin(t * 2 + i)
            text(ctx, sym, 540 + math.cos(ang) * rr, 640 + math.sin(ang) * rr * 0.8, 90, "black", "#FFFFFF",
                 alpha=0.25 * p)
        sc = lerp(2.6, 1.0, ease_out_back(p, 1.4))
        shake = (1 - prog(t, tm, 0.35)) * 14
        text(ctx, "MATHE", 540 + random.uniform(-shake, shake), 600 + random.uniform(-shake, shake), 190, "black",
             YEL, stroke=14, scale=sc, alpha=clamp(p * 3))
        emoji(ctx, "abacus", 540, 820, 170 * pop(t, tm + 0.1), rot=wobble(t, 1, 0.08))
        burst(ctx, t, tm, 540, 600, YEL, 14, 200, 420, 0.5)
sfx(0, "amb", -20)

@scene("l03")
def s03(ctx, t, u):
    tk = wt("l03", "Kassen"); ts = wt("l03", "Schlangen"); tm = wt("l03", "mittlere"); td = wt("l03", "Du")
    for i, y in enumerate(LANES_Y):
        k = pop(t, L0("l03") + 0.1 + i * 0.16)
        register(ctx, REG_X, y, str(i + 1), 1.0, k)
        if k > 0:
            rrect(ctx, 64, y - 150, 952 * ease_out_cubic(prog(t, L0("l03") + i * 0.16, 0.4)), 178, 32, "#FFFFFF", 0.05)
    for i, y in enumerate(LANES_Y):
        p = ease_out_cubic(prog(t, ts - 0.15 + i * 0.12, 0.5))
        if p > 0:
            n = 4 if i != 1 else 2
            for kk in range(n):
                person(ctx, REG_X + 132 + GAP * kk + (1 - p) * 900, y, 0.82, PAL[(kk * 3 + i * 3) % 8], "neutral")
    # DU drops into lane 2
    pd = prog(t, td, 0.45)
    if t >= td:
        yy = lerp(LANES_Y[1] - 700, LANES_Y[1], ease_out_cubic(pd))
        sq = max(0, 1 - abs(pd - 0.7) * 6) if pd > 0.5 else 0
        person(ctx, REG_X + 132 + GAP * 2, yy, 0.82, YEL, "neutral", tag="DU", squash=sq)
    if t >= tm:
        arrow(ctx, REG_X + 132 + GAP * 2 + 170, LANES_Y[1] - 120, REG_X + 132 + GAP * 2 + 70, LANES_Y[1] - 80, YEL, 9,
              26, fade(t, tm))
for _i in range(3):
    pass

@scene("l04")
def s04(ctx, t, u):
    t0 = L0("l04")
    c1 = [t0 + 0.6 + 0.9 * i for i in range(8)]
    c2 = [t0 + 0.9 + 1.1 * i for i in range(8)]
    c3 = [t0 + 0.4 + 1.0 * i for i in range(8)]
    lane(ctx, t, LANES_Y[0], "1", c1, n=10, colors_seed=0)
    lane(ctx, t, LANES_Y[1], "2", c2, n=10, du=2, colors_seed=3)
    lane(ctx, t, LANES_Y[2], "3", c3, n=10, colors_seed=6)
    k = pop(t, wt("l04", "Chance"))
    card(ctx, 540, 395, 420, 120, "#000000", 0.55 * min(1, k), sc=k)
    if k > 0:
        v = int((t * 37) % 100)
        counter_text(ctx, v, 500, 392, 100, YEL, " %", sc=k)
        emoji(ctx, "thinking", 720, 392, 90 * k, rot=wobble(t, 1.5, 0.15))

@scene("l05", bg=("#10243A", "#07101C"))
def s05(ctx, t, u):
    t0 = L0("l05"); td = wt("l05", "Drittel"); tp = wt("l05", "dreiunddreißig")
    cx, cy, r = 540, 600, 230
    for i in range(3):
        k = pop(t, t0 + i * 0.13)
        a0 = -math.pi / 2 + i * 2 * math.pi / 3
        col = YEL if i == 0 else ["#2E3A55", "#3B4B6E"][i - 1]
        off = 34 * ease_out_back(prog(t, td, 0.35)) if i == 0 else 0
        mid = a0 + math.pi / 3
        pie(ctx, cx + math.cos(mid) * off, cy + math.sin(mid) * off, r * k, a0 + 0.02, a0 + 2 * math.pi / 3 - 0.02, col)
    if t >= td:
        text(ctx, "1/3", cx + 95, cy - 70, 84, "black", "#111111", alpha=fade(t, td), scale=pop(t, td), shadow=0)
    if t >= tp:
        p = ease_out_cubic(prog(t, tp, 0.7))
        counter_text(ctx, int(round(33 * p)), 540, 900, 150, YEL, " %", sc=pop(t, tp))
        burst(ctx, t, tp + 0.7, 540, 900, YEL, 12, 120, 260)

@scene("l06")
def s06(ctx, t, u):
    t0 = L0("l06")
    tz = wt("l06", "zwei"); ts = wt("l06", "schneller")
    xs = (220, 540, 860)
    for i, x in enumerate(xs):
        k = pop(t, t0 + i * 0.12)
        card(ctx, x, 560, 280, 330, "#1F2A44", 1.0, sc=k, border="#2E3B5E")
        if k <= 0:
            continue
        text(ctx, f"Einkauf {i + 1}", x, 430, 34, "black", "#9FB3D9", scale=k, shadow=0)
        # mini lanes
        for j in range(3):
            yy = 500 + j * 52
            ww = [0.55, 0.85, 0.35][(j + i) % 3] if i < 2 else [0.9, 0.4, 0.6][j]
            pw = ease_out_cubic(prog(t, t0 + 0.3 + i * 0.12, 0.9)) * ww
            rrect(ctx, x - 110, yy - 14, 220, 28, 14, "#0E1424", 1.0)
            rrect(ctx, x - 110, yy - 14, max(28, 220 * pw), 28, 14, YEL if j == 1 else "#56CCF2", 1.0)
        tm = tz + i * 0.32
        if i < 2:
            cross(ctx, x, 655, 34, RED, 16, 1.0, prog(t, tm, 0.22))
        else:
            if t >= tm:
                emoji(ctx, "check", x, 655, 82 * pop(t, tm))
    if t >= ts:
        k = pop(t, ts)
        text(ctx, "2 von 3", 540, 860, 130, "black", RED, stroke=12, scale=k)
        text(ctx, "verloren", 540, 960, 64, "black", "#FFFFFF", stroke=8, scale=k, alpha=fade(t, ts + 0.1))

@scene("l07")
def s07(ctx, t, u):
    t0 = L0("l07"); tv = wt("l07", "verlierst"); tz = wt("l07", "vier")
    ys = [420 + i * 118 for i in range(5)]
    for i, y in enumerate(ys):
        k = pop(t, t0 + 0.05 + i * 0.09)
        if k <= 0:
            continue
        rrect(ctx, 64, y - 90, 952, 108, 26, "#FFFFFF", 0.05)
        register(ctx, 130, y + 4, str(i + 1), 1.0, 0.62 * k)
        speed = [1.0, 1.3, 0.35, 0.9, 1.15][i]
        s = max(0, (t - t0 - 0.4)) * speed
        for kk in range(7):
            x = 230 + 76 * (kk - s % 1 * (1 if speed > 0 else 0)) if False else 230 + 76 * kk - 76 * (s % 1)
            col = YEL if (i == 2 and kk == 1) else PAL[(kk + i * 2) % 8]
            person(ctx, x, y + 6, 0.5 * k, col, "angry" if (i == 2 and t > tv) else "neutral",
                   tag=None)
        if i == 2:
            text(ctx, "DU", 230 + 76 - 76 * (s % 1), y - 92, 30, "black", YEL, stroke=5)
    if t >= tz:
        k = pop(t, tz)
        rrect(ctx, 290, 600, 500, 190, 40, "#000000", 0.6 * min(1, k))
        text(ctx, "80 %", 540, 690, 150, "anton", RED, stroke=10, scale=k)
        stamp(ctx, "VERLOREN", 540, 830, t, tz + 0.35, 80, RED)

@scene("l08", bg=("#2A1033", "#0D0612"))
def s08(ctx, t, u):
    t0 = L0("l08"); tg = wt("l08", "Gehirn")
    for i in range(3):
        rr = 150 + ((t - t0) * 160 + i * 90) % 280
        ring(ctx, 540, 620, rr, "#EB6FA9", 6, alpha=0.35 * (1 - (rr - 150) / 280))
    k = pop(t, t0 - 0.08, 0.4) * (0.75 + 0.25 * pop(t, tg - 0.05, 0.3))
    emoji(ctx, "brain", 540, 620 + wobble(t, 0.8, 10), 400 * k, rot=wobble(t, 0.6, 0.06))
    emoji(ctx, "sparkles", 760, 430, 120 * pop(t, tg + 0.2), rot=wobble(t, 1, 0.2))
    emoji(ctx, "sparkles", 320, 800, 90 * pop(t, tg + 0.3), rot=wobble(t, 1.2, 0.2))
    burst(ctx, t, tg, 540, 620, "#EB6FA9", 14, 220, 400)

def memory_meter(ctx, t, cx, cy, level, color, label="ERINNERUNG", alpha=1.0, w=520):
    rrect(ctx, cx - w / 2 - 10, cy - 70, w + 20, 130, 30, "#000000", 0.45 * alpha)
    text(ctx, label, cx - w / 2 + 120, cy - 34, 34, "black", "#B9C6E4", alpha=alpha, shadow=0)
    rrect(ctx, cx - w / 2 + 10, cy, w - 20, 38, 19, "#0E1424", alpha)
    rrect(ctx, cx - w / 2 + 10, cy, max(38, (w - 20) * clamp(level)), 38, 19, color, alpha)
    text(ctx, f"{int(round(100 * clamp(level)))} %", cx + w / 2 - 70, cy - 34, 36, "black", color, alpha=alpha, shadow=0)

@scene("l09")
def s09(ctx, t, u):
    t0 = L0("l09"); tg = wt("l09", "gewinnst"); tn = wt("l09", "gar")
    k = pop(t, t0)
    person(ctx, 330, 860, 1.25 * k, YEL, "happy", tag=None)
    emoji(ctx, "trophy", 330, 560, 150 * pop(t, tg), rot=wobble(t, 1.2, 0.08))
    emoji(ctx, "brain", 770, 680, 230 * pop(t, t0 + 0.15), alpha=0.9)
    lvl = 0.12 * ease_out_cubic(prog(t, tg, 0.4)) * (1 - ease_in_out(prog(t, tn, 0.5)))
    memory_meter(ctx, t, 540, 400, lvl, "#56CCF2", alpha=fade(t, t0 + 0.1))
    emoji(ctx, "sleepy", 880, 520, 110 * pop(t, tn), rot=wobble(t, 0.7, 0.12))
    if t > tn:
        text(ctx, "z", 940 + 20 * math.sin(t * 3), 430 - (t - tn) * 60 % 90, 50, "black", "#B9C6E4", alpha=0.8)

@scene("l10", bg=("#3A0D16", "#12060A"))
def s10(ctx, t, u):
    t0 = L0("l10"); tv = wt("l10", "vorbeizieht"); ta = wt("l10", "ärgerst"); th = wt("l10", "hängen")
    yA, yB = 640, 880
    cA = [tv - 0.2 + 0.18 * i for i in range(10)]
    lane(ctx, t, yA, "1", cA, n=12, colors_seed=2, hop=0.18)
    lane(ctx, t, yB, "2", [], n=7, du=1, du_face="angry" if t > ta else "neutral", colors_seed=5)
    if tv - 0.3 < t < tv + 1.2:
        for i in range(5):
            yy = yA - 60 - i * 22
            xx = 900 - ((t - tv + 0.3) * 1400 + i * 120) % 1000
            line(ctx, xx, yy, xx + 140, yy, "#FFFFFF", 5, 0.25)
    x, y = du_pos(t, yB, 1, [])
    k = pop(t, ta)
    emoji(ctx, "steam", x + 80, y - 240, 120 * k, rot=wobble(t, 4, 0.12))
    burst(ctx, t, ta, x + 80, y - 240, RED, 10, 50, 140)
    lvl = 0.15 + 0.85 * ease_out_cubic(prog(t, ta, 1.2 if th - ta > 1.2 else th - ta + 0.2))
    memory_meter(ctx, t, 540, 400, lvl, RED, alpha=fade(t, t0 + 0.2))
    if t >= th:
        stamp(ctx, "BLEIBT HÄNGEN", 540, 520, t, th, 74, RED, rot=-0.06)

@scene("l11")
def s11(ctx, t, u):
    t0 = L0("l11"); tw = wt("l11", "wechselst"); tp = wt("l11", "plötzlich")
    tps = [wt("l11", "Preis"), wt("l11", "Karte"), wt("l11", "Kleingeld")]
    y1, y2 = 560, 820
    c2 = [tp + 0.15 + 0.4 * i for i in range(10)]
    lane(ctx, t, y1, "1", [], n=6, colors_seed=1, alpha=1 - 0.6 * fade(t, tps[0]))
    lane(ctx, t, y2, "2", c2, n=10, colors_seed=4, alpha=1 - 0.6 * fade(t, tps[0]))
    # DU jump from lane 2 (k=2 slot) to the end of lane 1
    p = ease_in_out(prog(t, tw - 0.05, 0.5))
    xa, ya = REG_X + 132 + GAP * 2, y2
    xb, yb = REG_X + 132 + GAP * 6, y1
    if p <= 0:
        x, y = xa, ya
    else:
        x = lerp(xa, xb, p); y = lerp(ya, yb, p) - math.sin(math.pi * p) * 220
    person(ctx, x, y, 0.82, YEL, "angry" if t > tp else "happy", tag="DU",
           alpha=1 - 0.5 * fade(t, tps[0]))
    if tp <= t < tp + 0.12:
        rrect(ctx, 0, 0, W, H, 0, RED, 0.18)
    labels = [("label", "Preis fehlt"), ("card", "Karte geht nicht"), ("coin", "Kleingeld …")]
    for i, (ic, lb) in enumerate(labels):
        ti = tps[i]
        k = pop(t, ti)
        if k <= 0:
            continue
        yy = 430 + i * 190
        rr = [-0.04, 0.03, -0.02][i]
        ctx.save(); ctx.translate(540, yy); ctx.rotate(rr); ctx.scale(max(k, 1e-3), max(k, 1e-3))
        rrect(ctx, -330, -75, 660, 150, 34, "#FFFFFF", 1.0, shadow=0.45)
        emoji(ctx, ic, -240, 0, 110)
        text(ctx, lb, 50, -4, 58, "black", "#111111", shadow=0)
        emoji(ctx, "warning", 290, -70, 70)
        ctx.restore()

@scene("l12", bg=("#10243A", "#07101C"))
def s12(ctx, t, u):
    t0 = L0("l12"); tn = wt("l12", "nichts"); td = wt("l12", "Drittel")
    emoji(ctx, "switch", 300, 600, 230 * pop(t, t0 - 0.08), rot=(t - t0) * 2.5)
    text(ctx, "=", 540, 590, 160, "black", "#FFFFFF", stroke=10, scale=pop(t, tn))
    k = pop(t, tn + 0.15)
    for i in range(3):
        a0 = -math.pi / 2 + i * 2 * math.pi / 3
        pie(ctx, 780, 600, 150 * k, a0 + 0.03, a0 + 2 * math.pi / 3 - 0.03, YEL if i == 0 else "#33456B")
    if t >= td:
        text(ctx, "immer noch 1/3", 540, 880, 104, "black", YEL, stroke=12, scale=pop(t, td))

@scene("l13", bg=("#3A2A05", "#120C02"))
def s13(ctx, t, u):
    t0 = L0("l13"); tt = wt("l13", "Trick")
    rays(ctx, t, 540, 600, YEL, 0.10 * fade(t, t0))
    k = pop(t, t0 - 0.08, 0.45)
    emoji(ctx, "bulb", 540, 580 + wobble(t, 0.9, 12), 360 * k, rot=wobble(t, 0.7, 0.07))
    if t >= tt:
        text(ctx, "DER TRICK", 540, 880, 140, "black", YEL, stroke=14, scale=lerp(2.2, 1, ease_out_back(prog(t, tt, 0.3))),
             alpha=clamp(prog(t, tt, 0.1) * 2))
        burst(ctx, t, tt, 540, 580, YEL, 16, 220, 430)

@scene("l14")
def s14(ctx, t, u):
    t0 = L0("l14"); tk = wt("l14", "Kassendaten"); ta = wt("l14", "ausgewertet")
    emoji(ctx, "teacher", 290, 640, 320 * pop(t, t0 - 0.08), rot=wobble(t, 0.8, 0.04))
    badge(ctx, "USA", 290, 430, 40, BLU, "#FFFFFF", sc=pop(t, wt("l14", "USA")))
    k = pop(t, tk - 0.1)
    if k > 0:
        ctx.save(); ctx.translate(740, 640); ctx.scale(max(k, 1e-3), max(k, 1e-3))
        rrect(ctx, -200, -260, 400, 520, 30, "#F4F1EA", 1.0, shadow=0.45)
        ctx.rectangle(-200, -200, 400, 440); ctx.clip()
        rnd = random.Random(7)
        rows = [(f"Kunde {i + 1}", rnd.randint(36, 58), rnd.randint(3, 42)) for i in range(40)]
        scroll = (t - tk) * 120
        for i, (nm, sec, it) in enumerate(rows):
            yy = -170 + i * 56 - scroll
            if -220 < yy < 260:
                text(ctx, nm, -95, yy, 30, "bold", "#333333", shadow=0)
                text(ctx, f"{it} Teile", 30, yy, 26, "semi", "#666666", shadow=0)
                text(ctx, f"{sec}s", 140, yy, 30, "black", "#C0392B", shadow=0)
        ctx.reset_clip()
        rrect(ctx, -200, -260, 400, 64, 30, "#33456B", 1.0)
        text(ctx, "KASSENDATEN", 0, -228, 34, "black", "#FFFFFF", shadow=0)
        ctx.restore()
    if t >= ta:
        p = prog(t, ta, 0.9)
        emoji(ctx, "magnifier", lerp(600, 880, ease_in_out(p)), lerp(520, 760, ease_in_out(p)), 170 * pop(t, ta))

@scene("l15")
def s15(ctx, t, u):
    t0 = L0("l15"); t3 = wt("l15", "drei")
    by = 760
    rrect(ctx, 100, by - 10, 880, 70, 20, "#1A2133", 1.0, shadow=0.4)
    off = (t * 220) % 60
    for i in range(18):
        xx = 110 + i * 60 - off
        if 100 < xx < 970:
            line(ctx, xx, by + 2, xx, by + 48, "#2C3754", 6)
    rrect(ctx, 120, by - 150, 150, 150, 26, "#33456B", 1.0, shadow=0.4)
    rrect(ctx, 150, by - 125, 90, 60, 10, "#FF453A", 0.9)
    items = ["bread", "milk", "banana", "apple", "cheese", "bread", "banana", "milk"]
    tc = t0 + 0.25
    for i, it in enumerate(items):
        arrive = tc + i * 0.55
        x = 270 + (arrive - t) * 420
        if x > 1100:
            continue
        if t > arrive:
            x = 270 - (t - arrive) * 900
            if x < 130:
                continue
        emoji(ctx, it, x, by - 50, 120)
    n_scanned = sum(1 for i in range(len(items)) if t > tc + i * 0.55)
    for i in range(len(items)):
        ti = tc + i * 0.55
        if ti < t < ti + 0.7:
            p = prog(t, ti, 0.7)
            text(ctx, "+3 s", 300, by - 190 - p * 120, 60, "black", YEL, stroke=8, alpha=1 - p)
    emoji(ctx, "stopwatch", 400, 430, 170 * pop(t, t0))
    counter_text(ctx, 3 * n_scanned, 640, 430, 130, "#FFFFFF", " s", sc=pop(t, t0 + 0.1))
    if t >= t3:
        badge(ctx, "1 Teil ≈ 3 Sek.", 540, 950, 54, YEL, sc=pop(t, t3))

@scene("l16")
def s16(ctx, t, u):
    t0 = L0("l16"); tf = wt("l16", "fünfzig")
    steps = [("wave", "Begrüßen", wt("l16", "Begrüßen")), ("card", "Bezahlen", wt("l16", "bezahlen")),
             ("bag", "Einpacken", wt("l16", "einpacken"))]
    cx, cy, r = 540, 520, 165
    k = pop(t, t0)
    circle(ctx, cx, cy, (r + 30) * k, "#0E1424")
    p = ease_out_cubic(prog(t, t0 + 0.1, max(0.4, tf - t0 + 0.3)))
    ring(ctx, cx, cy, r * k, "#2C3754", 26)
    if p > 0:
        ring(ctx, cx, cy, r * k, RED, 26, a1=-math.pi / 2 + 2 * math.pi * 0.8 * p)
    counter_text(ctx, int(round(48 * p)), cx, cy - 6, 140, "#FFFFFF", " s", sc=k)
    text(ctx, "pro Person", cx, cy + 92, 36, "black", "#9FB3D9", alpha=fade(t, tf), shadow=0)
    for i, (ic, lb, ts) in enumerate(steps):
        kk = pop(t, ts)
        x = [210, 540, 870][i]
        if kk <= 0:
            continue
        ctx.save(); ctx.translate(x, 860); ctx.scale(max(kk, 1e-3), max(kk, 1e-3))
        rrect(ctx, -140, -95, 280, 190, 34, "#1F2A44", 1.0, shadow=0.4, stroke="#2E3B5E", lw=5)
        emoji(ctx, ic, 0, -25, 100)
        text(ctx, lb, 0, 55, 38, "black", "#FFFFFF", shadow=0)
        ctx.restore()

@scene("l17")
def s17(ctx, t, u):
    t0 = L0("l17"); tp = wt("l17", "Person"); ts = wt("l17", "siebzehn"); tb = wt("l17", "Band")
    n_items = int(clamp((t - ts) / max(0.6, tb - ts + 0.2)) * 17) if t > ts else 0
    balance = clamp(n_items / 17)
    tilt = 0.32 * (1 - balance) if t > tp else 0
    tilt += wobble(t, 1.4, 0.02) * (1 - prog(t, tb + 0.4, 0.6))
    px, py = 540, 600
    k = pop(t, t0)
    ctx.save(); ctx.translate(px, py); ctx.scale(max(k, 1e-3), max(k, 1e-3))
    ctx.new_path(); ctx.move_to(0, 0); ctx.line_to(-80, 300); ctx.line_to(80, 300); ctx.close_path()
    ctx.set_source_rgba(*hexc("#33456B")); ctx.fill()
    rrect(ctx, -140, 290, 280, 30, 15, "#33456B")
    ctx.rotate(-tilt)
    rrect(ctx, -380, -14, 760, 28, 14, "#9FB3D9")
    circle(ctx, 0, 0, 24, YEL)
    for side in (-1, 1):
        sx = side * 340
        ctx.save(); ctx.translate(sx, 0); ctx.rotate(tilt)
        line(ctx, 0, 0, -90, 150, "#9FB3D9", 4); line(ctx, 0, 0, 90, 150, "#9FB3D9", 4)
        rrect(ctx, -120, 145, 240, 22, 11, "#C9D6F0")
        if side < 0 and t > tp:
            person(ctx, 0, 145, 0.95 * pop(t, tp), PAL[0], "neutral")
        if side > 0:
            names = ["bread", "milk", "banana", "apple", "cheese"]
            for i in range(n_items):
                row, col = divmod(i, 5)
                emoji(ctx, names[i % 5], -88 + col * 44, 120 - row * 40, 58)
        ctx.restore()
    ctx.restore()
    if t > ts:
        counter_text(ctx, n_items, 880, 380, 110, YEL, "", sc=1.0)
        text(ctx, "Teile", 880, 460, 40, "black", "#FFFFFF")
        text(ctx, "1", 200, 380, 110, "anton", YEL, stroke=8)
        text(ctx, "Person", 200, 460, 40, "black", "#FFFFFF")
    if t > tb + 0.1:
        badge(ctx, "1 Person = 17 Teile", 540, 965, 54, YEL, sc=pop(t, tb + 0.1))

def fmt_time(s):
    return f"{int(s) // 60}:{int(s) % 60:02d}"

@scene("l18")
def s18(ctx, t, u):
    t0 = L0("l18"); tw = wt("l18", "Wagen"); tl = wt("l18", "Leute")
    yA, yB = 560, 860
    a1, b1 = 1.0, 1.0
    rrect(ctx, 64, yA - 150, 952, 178, 32, "#FFFFFF", 0.05)
    rrect(ctx, 64, yB - 150, 952, 178, 32, "#FFFFFF", 0.05)
    register(ctx, REG_X, yA, "A"); register(ctx, REG_X, yB, "B")
    kA = pop(t, tw - 0.2)
    person(ctx, REG_X + 140, yA, 0.82 * kA, PAL[2], "happy")
    emoji(ctx, "cart", REG_X + 280, yA - 55, 150 * kA)
    for i in range(4):
        kb = pop(t, tl - 0.15 + i * 0.08)
        person(ctx, REG_X + 140 + i * 105, yB, 0.82 * kb, PAL[(i * 2 + 1) % 8], "neutral")
        emoji(ctx, ["banana", "milk", "apple", "bread"][i], REG_X + 175 + i * 105, yB - 70, 52 * kb)
    tc = t0 + 0.4
    sA = 164 * ease_in_out(prog(t, tc, 2.2)); sB = 250 * ease_in_out(prog(t, tc, 3.3))
    for (y, s, done, tot) in ((yA, sA, t > tc + 2.2, 164), (yB, sB, t > tc + 3.3, 250)):
        rrect(ctx, 700, y - 135, 280, 104, 26, "#000000", 0.5)
        emoji(ctx, "stopwatch", 745, y - 83, 70)
        text(ctx, fmt_time(s), 880, y - 86, 72, "anton", GRN if (done and tot == 164) else ("#FFFFFF" if not done else RED))
    if t > tc + 2.2:
        emoji(ctx, "trophy", 640, yA - 85, 110 * pop(t, tc + 2.2))
        burst(ctx, t, tc + 2.2, 640, yA - 85, GRN, 10, 50, 140)
    if t > tc + 3.3:
        cross(ctx, 640, yB - 85, 36, RED, 16, 1.0, prog(t, tc + 3.3, 0.2))

@scene("l19", bg=("#0F2A1E", "#06120C"))
def s19(ctx, t, u):
    t0 = L0("l19"); tm = wt("l19", "Leute"); tn = wt("l19", "Teile")
    k = pop(t, t0)
    card(ctx, 290, 640, 440, 560, "#123D2A", 1.0, sc=k, border=GRN)
    if k > 0:
        kk = pop(t, tm - 0.1)
        person(ctx, 210, 760, 1.0 * kk, PAL[2], "happy")
        emoji(ctx, "cart", 360, 690, 150 * kk)
        text(ctx, "1 Person", 290, 450, 58, "black", "#FFFFFF", scale=k)
        text(ctx, "viele Teile", 290, 840, 40, "black", "#9FE3B4", scale=k, shadow=0)
        emoji(ctx, "check", 290, 360, 100 * pop(t, tm + 0.2))
    k2 = pop(t, t0 + 0.12)
    card(ctx, 790, 640, 440, 560, "#3D1216", 1.0, sc=k2, border=RED)
    if k2 > 0:
        for i in range(3):
            kp = pop(t, t0 + 0.2 + i * 0.1)
            person(ctx, 690 + i * 100, 760, 0.72 * kp, PAL[(i * 2 + 1) % 8], "neutral")
            emoji(ctx, ["banana", "milk", "apple"][i], 715 + i * 100, 670, 50 * kp)
        text(ctx, "3 Personen", 790, 450, 58, "black", "#FFFFFF", scale=k2)
        text(ctx, "wenig Teile", 790, 840, 40, "black", "#F4A3A3", scale=k2, shadow=0)
        cross(ctx, 790, 640, 120, RED, 26, 1.0, prog(t, tn + 0.1, 0.25))

def snake_point(i, t_shift=0.0):
    """Position along a serpentine queue feeding registers on the left."""
    path = [(300, 700), (980, 700), (980, 820), (300, 820), (300, 940), (980, 940)]
    segs = list(zip(path, path[1:]))
    lens = [math.dist(a, b) for a, b in segs]
    d = (i + t_shift) * 92
    for (a, b), Lg in zip(segs, lens):
        if d <= Lg:
            f = d / Lg
            return lerp(a[0], b[0], f), lerp(a[1], b[1], f)
        d -= Lg
    return path[-1]

def single_queue(ctx, t, t_start, rate=0.75, n=16, alpha=1.0, crown_t=None):
    regs = [(200, 505), (480, 505), (760, 505)]
    for i, (x, y) in enumerate(regs):
        register(ctx, x, y, str(i + 1), alpha)
    s = max(0.0, (t - t_start) / rate)
    for k in range(n):
        rel = k - s
        if rel < 0:
            # walking to a register
            reg = regs[k % 3]
            f = clamp(-rel * 1.2)
            x0, y0 = snake_point(0)
            x = lerp(x0, reg[0] + 110, f); y = lerp(y0, reg[1] + 20, f)
            a = alpha * (1 - clamp(-rel - 0.9) * 3)
            if a <= 0:
                continue
            person(ctx, x, y, 0.62, PAL[k % 8], "happy", a)
            continue
        x, y = snake_point(rel)
        person(ctx, x, y, 0.62, YEL if k == 5 else PAL[k % 8], "neutral", alpha, tag="DU" if k == 5 else None)
    # guide ropes
    for yy in (760, 880):
        line(ctx, 330, yy, 950, yy, "#5CE1E6", 5, 0.35 * alpha, dash=[18, 14])

@scene("l20", bg=("#10243A", "#07101C"))
def s20(ctx, t, u):
    t0 = L0("l20"); ta = wt("l20", "allerbesten"); te = wt("l20", "einzige")
    single_queue(ctx, t, te, alpha=fade(t, t0, 0.3))
    emoji(ctx, "crown", 540, 345, 120 * pop(t, ta), rot=wobble(t, 1, 0.1))

@scene("l21", bg=("#10243A", "#07101C"))
def s21(ctx, t, u):
    t0 = L0("l21")
    single_queue(ctx, t, L0("l20") + 0.5)
    chips = [("Keiner überholt", wt("l21", "überholt")), ("Kein Pech", wt("l21", "Pech")),
             ("Schneller", wt("l21", "schneller"))]
    for i, (lb, ts) in enumerate(chips):
        k = pop(t, ts)
        badge(ctx, lb, [270, 640, 540][i], [330, 330, 985][i], 40, GRN if i < 2 else YEL, "#0B0F1A", sc=k,
              icon="check" if i < 2 else "rocket")

@scene("l22")
def s22(ctx, t, u):
    tf = wt("l22", "Flughäfen"); tp = wt("l22", "Postfilialen")
    t0 = L0("l22")
    for j, (ic, lb, ts, x) in enumerate((("airplane", "Flughafen", tf, 300), ("postbox", "Post", tp, 780))):
        card(ctx, x, 620, 400, 500, "#1F2A44", 1.0, sc=pop(t, t0 - 0.08 + j * 0.1), border="#2E3B5E")
        k = pop(t, ts)
        if k <= 0:
            text(ctx, "?", x, 580, 160, "black", "#3B4B6E", scale=pop(t, t0 - 0.08 + j * 0.1), shadow=0)
            continue
        emoji(ctx, ic, x, 540 + wobble(t, 0.8, 8), 230 * k)
        text(ctx, lb, x, 740, 58, "black", "#FFFFFF", scale=k)
        # tiny serpentine icon
        ctx.save(); ctx.translate(x - 110, 800); ctx.scale(max(k, 1e-3), max(k, 1e-3))
        p = prog(t, ts + 0.2, 0.8)
        pts = [(0, 0), (220, 0), (220, 30), (0, 30), (0, 60), (220, 60)]
        ctx.new_path(); ctx.move_to(*pts[0])
        total = 0
        for a, b in zip(pts, pts[1:]):
            seg = math.dist(a, b)
            if total + seg <= p * 700:
                ctx.line_to(*b)
            else:
                f = clamp((p * 700 - total) / seg)
                ctx.line_to(lerp(a[0], b[0], f), lerp(a[1], b[1], f)); break
            total += seg
        ctx.set_source_rgba(*hexc(YEL)); ctx.set_line_width(8); ctx.stroke()
        ctx.restore()
    if t >= tp + 0.4:
        badge(ctx, "Eine Schlange für alle", 540, 960, 46, YEL, sc=pop(t, tp + 0.4))

@scene("l23", bg=("#1B1035", "#0A0616"))
def s23(ctx, t, u):
    t0 = L0("l23"); tw = wt("l23", "wechselt")
    ys = (560, 760, 960)
    for i, y in enumerate(ys):
        register(ctx, REG_X, y, str(i + 1), 1.0, 0.8)
        for kk in range(5):
            if kk == 2:
                continue
            person(ctx, REG_X + 130 + GAP * kk, y, 0.72, PAL[(kk * 3 + i * 2) % 8], "neutral")
    jumps = [t0 + 0.2 + 0.55 * j for j in range(12)]
    seq = [1, 0, 2, 1, 0, 2, 1, 0, 2, 1, 0, 2, 1]
    j = sum(1 for x in jumps if t > x)
    a_l, b_l = seq[max(0, j - 1)] if j > 0 else 1, seq[j]
    p = ease_in_out(prog(t, jumps[j - 1], 0.35)) if j > 0 else 1
    ya, yb = ys[a_l], ys[b_l]
    x = REG_X + 130 + GAP * 2
    if j > 0:
        y = lerp(ya, yb, p) - math.sin(math.pi * p) * 120
    else:
        y = ys[1]
    person(ctx, x, y, 0.72, YEL, "angry", tag="DU")
    k = pop(t, t0)
    ctx.save(); ctx.translate(540, 360); ctx.scale(max(k, 1e-3), max(k, 1e-3))
    rrect(ctx, -330, -70, 660, 140, 70, "#FFFFFF", 1.0, shadow=0.4)
    emoji(ctx, "phone", -250, 0, 100, rot=wobble(t, 2, 0.1))
    text(ctx, "Schick's weiter", 40, -4, 58, "black", "#111111", shadow=0)
    ctx.restore()
    arrow(ctx, 860, 360 + wobble(t, 1.5, 8), 960, 360 + wobble(t, 1.5, 8), YEL, 12, 30, k)

# ------------------------------------------------------------------ timeline
STAGE_DY = 40
SC = []
for i, s in enumerate(SCENES):
    st = 0.0 if i == 0 else L0(s["id"]) - 0.08
    SC.append(dict(s, start=st))
for i, s in enumerate(SC):
    s["end"] = SC[i + 1]["start"] if i + 1 < len(SC) else DUR + 1

def frame(ctx, t):
    sc = next(s for s in SC if s["start"] <= t < s["end"])
    u = t - sc["start"]
    background(ctx, t, *sc["bg"])
    ctx.save()
    z = 1.0 + 0.07 * (1 - ease_out_cubic(u / 0.28)) + 0.012 * u
    if sc["id"] == "l01":
        z = lerp(1.35, 1.0, ease_out_cubic(u / 0.9)) + 0.012 * u
    fx, fy = 540, 680
    if sc["id"] == "l01":
        fx = lerp(REG_X + 132 + GAP * 2, 540, ease_out_cubic(u / 0.9)); fy = lerp(LANES_Y[1] - 80, 680, ease_out_cubic(u / 0.9))
    ctx.translate(540, 680 + STAGE_DY); ctx.scale(z, z); ctx.translate(-fx, -fy)
    random.seed(int(t * FPS))
    sc["fn"](ctx, t, u)
    ctx.restore()
    if u < 0.06 and sc["id"] != "l01":
        rrect(ctx, 0, 0, W, H, 0, "#FFFFFF", 0.10 * (1 - u / 0.06))
    if sc["id"] in ("l01", "l02"):
        series_tag(ctx, t)
    draw_captions(ctx, t, CHUNKS, cy=1170)

# SFX on scene changes + per-scene accents
for i, s in enumerate(SC[1:], 1):
    sfx(s["start"] - 0.05, "whoosh", -10)
def _accents():
    sfx(L0("l01") + 0.0, "boom", -8)
    for c in [L0("l01") + 0.25 + 0.62 * i for i in range(4)]:
        sfx(c, "beep", -20)
    sfx(L0("l01") + 1.5, "pop", -10)
    sfx(wt("l02", "Pech"), "buzz", -12)
    sfx(wt("l02", "Mathe") - 0.05, "boom", -6)
    for i in range(3):
        sfx(L0("l03") + 0.1 + i * 0.16, "pop", -12)
    sfx(wt("l03", "Du"), "whoosh", -12); sfx(wt("l03", "Du") + 0.4, "pop2", -8)
    sfx(wt("l04", "Chance"), "tick", -12)
    sfx(wt("l05", "Drittel"), "pop", -9); sfx(wt("l05", "dreiunddreißig") + 0.7, "ding", -10)
    for i in range(2):
        sfx(wt("l06", "zwei") + i * 0.32, "buzz", -16)
    sfx(wt("l06", "zwei") + 0.64, "ding", -12)
    sfx(wt("l07", "vier"), "buzz", -10)
    sfx(wt("l08", "Gehirn") - 0.1, "riser_short", -14); sfx(wt("l08", "Gehirn"), "pop", -8)
    sfx(wt("l09", "gewinnst"), "ding", -14)
    sfx(wt("l10", "vorbeizieht") - 0.3, "whoosh", -6); sfx(wt("l10", "ärgerst"), "pop2", -8)
    sfx(wt("l10", "hängen"), "boom", -10)
    sfx(wt("l11", "wechselst") - 0.05, "whoosh", -6)
    sfx(wt("l11", "plötzlich") - 0.32, "scratch", -13)
    for w_ in ("Preis", "Karte", "Kleingeld"):
        sfx(wt("l11", w_), "pop", -9)
    sfx(wt("l12", "nichts"), "click", -8); sfx(wt("l12", "Drittel"), "pop", -9)
    sfx(L0("l13") - 0.9, "riser", -14); sfx(wt("l13", "Trick"), "boom", -7); sfx(wt("l13", "Trick"), "ding", -12)
    sfx(wt("l14", "Kassendaten") - 0.1, "pop", -10); sfx(wt("l14", "ausgewertet"), "whoosh", -12)
    for i in range(8):
        sfx(L0("l15") + 0.25 + i * 0.55, "beep", -16)
    sfx(wt("l15", "drei"), "pop", -10)
    for w_ in ("Begrüßen", "bezahlen", "einpacken"):
        sfx(wt("l16", w_), "pop", -9)
    sfx(wt("l16", "fünfzig"), "tick", -10)
    sfx(wt("l17", "Person"), "pop2", -8)
    ts, tb = wt("l17", "siebzehn"), wt("l17", "Band")
    for i in range(17):
        sfx(ts + i * max(0.6, tb - ts + 0.2) / 17, "click", -16)
    sfx(tb + 0.1, "ding", -10)
    tc = L0("l18") + 0.4
    sfx(tc + 2.2, "ding", -8); sfx(tc + 3.3, "buzz", -12)
    sfx(wt("l19", "Leute"), "pop", -8); sfx(wt("l19", "Teile") + 0.15, "buzz", -12)
    sfx(wt("l20", "allerbesten"), "ding", -10)
    for w_ in ("überholt", "Pech", "schneller"):
        sfx(wt("l21", w_), "pop", -9)
    sfx(wt("l22", "Flughäfen"), "pop", -9); sfx(wt("l22", "Postfilialen"), "pop", -9)
    sfx(L0("l23"), "pop2", -8)
    for j in range(8):
        sfx(L0("l23") + 0.2 + 0.55 * j, "whoosh", -16)
    sfx(DUR - 0.9, "cash", -10)
_accents()

# ------------------------------------------------------------------ audio mix
SFX_FILES = {
    "whoosh": "whoosh_60013_whoosh", "pop": "pop_245645_cartoon_pop_clean", "pop2": "pop_244654_pop_2",
    "cash": "cash_209578_cash_register_purchase", "beep": "beep_202530_scanner_beep_wav",
    "buzz": "buzz_331912_wrong_buzzer", "ding": "ding_878603_correct_answer_ding",
    "scratch": "scratch_71853_record_scratch_wav", "tick": "tick_534094_clock_tick_01_flac",
    "boom": "boom_263892_sub_rush_1", "click": "click_320181_hint_wav",
    "riser": "riser_685256_riser_sound_effect_short_wav", "riser_short": "riser_523088_energy_bounce_1",
    "amb": "amb_237331_supermarket",
}
SR = 48000

def load(path, sr=SR):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", path, "-ac", "2", "-ar", str(sr), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()

def mix_audio(music_file, out_wav):
    n = int((DUR + 0.2) * SR)
    voice = load(os.path.join(WORK, "voice.wav"))[:n]
    bus = np.zeros((n, 2), np.float32)
    bus[: len(voice)] += voice
    # music, looped with crossfade, ducked under voice
    m = load(music_file)
    m_full = np.zeros((n, 2), np.float32)
    pos, xf = 0, int(0.5 * SR)
    while pos < n:
        seg = m[: min(len(m), n - pos)].copy()
        if pos > 0:
            ramp = np.linspace(0, 1, min(xf, len(seg)))[:, None]
            seg[: len(ramp)] *= ramp
            m_full[pos: pos + len(ramp)] *= (1 - ramp)
        m_full[pos: pos + len(seg)] += seg
        pos += len(m) - xf
    env = np.abs(voice[:, 0])
    win = int(0.08 * SR)
    env = np.convolve(env, np.ones(win) / win, mode="same")
    env = np.pad(env, (0, n - len(env)))
    act = np.clip(env / 0.03, 0, 1)
    # smooth release
    k = int(0.25 * SR)
    act = np.maximum(act, np.convolve(act, np.ones(k) / k, mode="same"))
    gain = 10 ** ((-16 - 5 * act) / 20)
    fade_in = np.clip(np.arange(n) / (0.4 * SR), 0, 1)
    fade_out = np.clip((n - np.arange(n)) / (1.2 * SR), 0, 1)
    bus += m_full * (gain * fade_in * fade_out)[:, None]
    cache = {}
    for (t, name, g) in SFX:
        if name not in cache:
            cache[name] = load(os.path.join(ASSETS, "sfx", SFX_FILES[name] + ".mp3"))
        s = cache[name]
        if name == "amb":
            s = s[: int(min(len(s) / SR, L0("l03")) * SR)].copy()
            fo = np.clip((len(s) - np.arange(len(s))) / (0.8 * SR), 0, 1)
            s = s * fo[:, None]
        a = max(0, int(t * SR))
        b = min(n, a + len(s))
        if b > a:
            # normalise sfx peak to -1 dBFS before applying gain
            pk = np.abs(s).max() + 1e-6
            bus[a:b] += s[: b - a] / pk * 0.89 * 10 ** (g / 20)
    import soundfile as sf
    sf.write(os.path.join(WORK, "mix_raw.wav"), bus, SR, subtype="FLOAT")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", os.path.join(WORK, "mix_raw.wav"), "-af",
                    "alimiter=limit=0.89:attack=3:release=50,loudnorm=I=-14:TP=-1.2:LRA=9", "-ar", str(SR),
                    out_wav], check=True)
    return out_wav

# ------------------------------------------------------------------ cover
def cover(path):
    def fr(ctx, t):
        background(ctx, 0, "#14213D", "#0A0F1F")
        tt = L0("l01") + 2.6
        ctx.save(); ctx.translate(0, 360)
        lane(ctx, tt, 500, "1", [L0("l01") + 0.3 + 0.62 * i for i in range(12)], n=12, colors_seed=1)
        lane(ctx, tt, 690, "2", [], n=8, du=2, du_face="angry", colors_seed=4)
        lane(ctx, tt, 880, "3", [L0("l01") + 0.5 + 0.7 * i for i in range(12)], n=12, colors_seed=6)
        x, y = du_pos(tt, 690, 2, [])
        emoji(ctx, "steam", x + 70, y - 230, 120)
        ctx.restore()
        text(ctx, "Warum DU immer", 540, 390, 92, "black", "#FFFFFF", stroke=10)
        text(ctx, "in der FALSCHEN", 540, 500, 92, "black", YEL, stroke=10)
        text(ctx, "Schlange stehst", 540, 610, 92, "black", "#FFFFFF", stroke=10)
        badge(ctx, "Es ist Mathe!", 540, 1430, 56, RED, "#FFFFFF")
    return still(fr, 0, path)

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--still", default="")
    ap.add_argument("--sheet", action="store_true")
    ap.add_argument("--render", action="store_true")
    ap.add_argument("--cover", action="store_true")
    ap.add_argument("--mix", default="")
    ap.add_argument("--part", default="")
    a = ap.parse_args()
    os.makedirs(os.path.join(WORK, "stills"), exist_ok=True)
    if a.still:
        for tt in a.still.split(","):
            print(still(frame, float(tt), os.path.join(WORK, "stills", f"f_{float(tt):06.2f}.png")))
    if a.sheet:
        from PIL import Image
        ts = np.arange(0.0, DUR, 1.0)
        thumbs = []
        for tt in ts:
            p = still(frame, float(tt), os.path.join(WORK, "stills", "tmp.png"))
            thumbs.append(Image.open(p).convert("RGB").resize((180, 320)))
        cols = 10
        rows = math.ceil(len(thumbs) / cols)
        sheet = Image.new("RGB", (cols * 180, rows * 320), "black")
        for i, im in enumerate(thumbs):
            sheet.paste(im, ((i % cols) * 180, (i // cols) * 320))
        sheet.save(os.path.join(WORK, "sheet.png")); print(os.path.join(WORK, "sheet.png"))
    if a.mix:
        print(mix_audio(a.mix, os.path.join(WORK, "mix.wav")))
    if a.cover:
        print(cover(os.path.join(WORK, "cover.png")))
    if a.part:
        i, nparts = map(int, a.part.split("/"))
        seg = DUR / nparts
        st = i * seg
        d = seg if i < nparts - 1 else DUR - st
        st_f = round(st * FPS) / FPS
        d_f = round((st + d) * FPS) / FPS - st_f
        render(frame, d_f, os.path.join(WORK, f"part{i}.mp4"), None, start=st_f)
        print("PART_DONE", i)
    if a.render:
        render(frame, DUR, os.path.join(WORK, "video_silent.mp4"))
