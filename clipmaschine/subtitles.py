"""Wort-für-Wort-Untertitel als ASS: feste Wortpositionen, Schlüsselwörter farbig und größer, Gesichter frei."""
import re
import struct
from functools import lru_cache

from PIL import ImageFont

from .config import FONT, H, W
from .cut import clean

WHITE, YELLOW, GREEN = "&H00FFFFFF", "&H0000E6FF", "&H0066FF3C"
SIZE, KEY = 96, 1.18
SAFE_X = 70                                    # rechts sitzen bei TikTok die Knöpfe, darunter der Text
YS = (1330, 1400, 1260, 1450, 1190, 1120, 1050)
BOTTOM = 1540


@lru_cache(4096)
def _w(text, px):
    return ImageFont.truetype(str(FONT), 200).getlength(text) * px / 200


@lru_cache(1)
def _fs():
    """libass misst die Schriftgröße über usWinAscent+usWinDescent der Schrift, PIL über das Geviert."""
    d = FONT.read_bytes()
    tab = {d[12 + 16 * i:16 + 16 * i]: struct.unpack(">I", d[20 + 16 * i:24 + 16 * i])[0]
           for i in range(struct.unpack(">H", d[4:6])[0])}
    up, down = struct.unpack(">HH", d[tab[b"OS/2"] + 74:tab[b"OS/2"] + 78])
    return (up + down) / struct.unpack(">H", d[tab[b"head"] + 18:tab[b"head"] + 20])[0]


def esc(s):
    return s.replace("\\", "").replace("{", "(").replace("}", ")").replace("\n", " ")


def ts(t):
    c = int(round(max(t, 0) * 100))
    return f"{c//360000}:{c//6000%60:02d}:{c//100%60:02d}.{c%100:02d}"


def color_of(word, keywords):
    c = clean(word)
    if re.search(r"\d", word):
        return GREEN
    return YELLOW if c and c in keywords else None


def group(words, max_words=4, max_chars=22):
    out, cur = [], []
    for i, x in enumerate(words):
        cur.append(x)
        nxt = words[i + 1] if i + 1 < len(words) else None
        n = sum(len(y["w"]) + 1 for y in cur)
        if nxt is None or len(cur) >= max_words or n + len(nxt["w"]) > max_chars or nxt["s"] - x["e"] > 0.4 \
                or re.search(r"[.!?…]$", x["w"]) or (x["w"].endswith(",") and len(cur) >= 2):
            out.append(cur)
            cur = []
    return out


def show(w):
    return esc(re.sub(r"[.,;:…]+$", "", w).upper()) or esc(w)


def layout(g, keywords, y, size=SIZE):
    """[(Text, x, y, Größe, Farbe)] und umschließendes Rechteck; bricht in höchstens zwei Zeilen um."""
    items = []
    for x in g:
        col = color_of(x["w"], keywords)
        items.append([show(x["w"]), col, size * (KEY if col else 1)])
    limit = W - 2 * SAFE_X
    while True:
        gap = _w(" ", size) * 1.3
        ws = [_w(t, s) for t, _, s in items]
        total = sum(ws) + gap * (len(ws) - 1)
        rows = [list(range(len(items)))]
        if total > limit * 0.86 and len(items) > 1:
            cut = min(range(1, len(items)), key=lambda k: abs(sum(ws[:k]) - sum(ws[k:])))
            rows = [list(range(cut)), list(range(cut, len(items)))]
        wide = max(sum(ws[i] for i in r) + gap * (len(r) - 1) for r in rows)
        if wide <= limit:
            break
        k = limit / wide * 0.98
        size *= k
        for it in items:
            it[2] *= k
    lh = size * 1.22
    out = []
    for r, row in enumerate(rows):
        x = (W - sum(ws[i] for i in row) - gap * (len(row) - 1)) / 2
        cy = y + (r - (len(rows) - 1) / 2) * lh
        for i in row:
            out.append((items[i][0], x + ws[i] / 2, cy, items[i][2], items[i][1]))
            x += ws[i] + gap
    hh = lh * len(rows) / 2 + 4
    return out, (W / 2 - wide / 2 - 8, y - hh, W / 2 + wide / 2 + 8, y + hh)


def overlap(r, faces):
    """Anteil des Gesichts, den das Rechteck verdeckt (größter Wert über alle Gesichter)."""
    best = 0.0
    for f in faces:
        ix, iy = min(r[2], f[2]) - max(r[0], f[0]), min(r[3], f[3]) - max(r[1], f[1])
        if ix > 0 and iy > 0:
            best = max(best, ix * iy / max(1.0, (f[2] - f[0]) * (f[3] - f[1])))
    return best


def place(g, keywords, faces, split, last):
    """Höhe wählen: bevorzugt unten mittig, nie auf einem Gesicht; im Split auf der Trennlinie."""
    ys = ((H // 2, H // 2 + 50, H // 2 - 50) + YS) if split else YS
    if last is not None and not split and last in ys:
        ys = (last,) + tuple(y for y in ys if y != last)
    best = None
    for size in (SIZE, SIZE * 0.8):
        for k, y in enumerate(ys):
            items, r = layout(g, keywords, y, size)
            if r[3] > BOTTOM:
                continue
            o = overlap(r, faces)
            if o < 0.01:
                return items, r, y, 0.0
            if best is None or o < best[3] - 0.02:
                best = (items, r, y, o)
    return best


HEAD = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding
Style: Cap,Poppins ExtraBold,96,{WHITE},{WHITE},&H00000000,&H78000000,0,0,0,0,100,100,0,0,1,7,4,5,0,0,0,1
Style: Hook,Poppins ExtraBold,60,&H00101010,&H00101010,&H00FFFFFF,&H00FFFFFF,0,0,0,0,100,100,0,0,3,20,0,5,0,0,0,1

[Events]
Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text
"""


def _greedy(text, px, limit):
    rows, cur = [], ""
    for w in text.split():
        if cur and _w(f"{cur} {w}", px) > limit:
            rows.append(cur)
            cur = w
        else:
            cur = f"{cur} {w}".strip()
    return rows + [cur]


def wrap(text, px, limit):
    """So wenige Zeilen wie nötig, aber möglichst gleich lang (kein einzelnes Wort in der letzten Zeile)."""
    rows = _greedy(text, px, limit)
    while limit > 100:
        limit -= 20
        r = _greedy(text, px, limit)
        if len(r) > len(rows) or max(_w(x, px) for x in r) > limit:
            break
        rows = r
    return rows


def build(words, dur, keywords, hook, faces_at, split_at, shift=0.0):
    """words in Clipzeit. faces_at(t) -> Rechtecke, split_at(t) -> bool. Gibt (ASS-Text, Bericht) zurück."""
    keywords = {clean(k) for kw in keywords for k in kw.split() if len(clean(k)) > 2}
    ev, worst, last, small = [], 0.0, None, SIZE
    hook_box, hook_end = None, min(3.2, dur)
    if hook:
        faces = [f for k in range(17) for f in faces_at(hook_end * k / 16)]
        split = any(split_at(hook_end * k / 4) for k in range(5))
        rows = wrap(esc(hook), 60, W - 240)[:3]
        lh, half = 100, max(_w(r, 60) for r in rows) / 2 + 24
        # oben, sonst auf Brusthöhe über den Untertiteln; nie auf einem Gesicht
        for y0 in (210, 170, 140, *(() if split else (1190 - lh * (len(rows) - 1), 1120 - lh * (len(rows) - 1)))):
            r = (W / 2 - half, y0 - 55, W / 2 + half, y0 + lh * (len(rows) - 1) + 55)
            if overlap(r, faces) < 0.03:
                hook_box = r
                break
        if hook_box:
            for k, row in enumerate(rows):
                ev.append(f"Dialogue: 2,{ts(0)},{ts(hook_end)},Hook,,0,0,0,,{{\\pos({W//2},{y0 + k*lh})\\fs{60*_fs():.0f}\\fad(0,200)}}{row}")
    groups = group(words)
    for gi, g in enumerate(groups):
        a = g[0]["s"]
        end = g[-1]["e"] + 0.35
        if gi + 1 < len(groups):
            end = min(end, groups[gi + 1][0]["s"])
        end = min(max(end, a + 0.12), dur)
        ts_ = [a + (end - a) * k / 6 for k in range(7)]
        faces = [f for t in ts_ for f in faces_at(t)]
        split = split_at((a + end) / 2)
        if hook_box and a < hook_end:
            faces.append(hook_box)
        items, r, y, o = place(g, keywords, faces, split, last)
        last = None if split else y
        worst = max(worst, o)
        small = min(small, min(i[3] for i in items))
        for x, (txt, px, py, size, col) in zip(g, items):
            s = max(0.0, x["s"] + shift)
            e = max(end + shift, s + 0.08)
            fs = size * _fs()
            ev.append(f"Dialogue: {1 if col else 0},{ts(s)},{ts(min(e, dur))},Cap,,0,0,0,,{{\\pos({px:.0f},{py:.0f})\\fs{fs:.0f}"
                      f"\\1c{col or WHITE}&\\fscx72\\fscy72\\t(0,70,\\fscx{114 if col else 107}\\fscy{114 if col else 107})"
                      f"\\t(70,160,\\fscx100\\fscy100)}}{txt}")
    return HEAD + "\n".join(ev) + "\n", {"face_overlap": round(worst, 3), "min_size": round(small), "groups": len(groups),
                                         "hook_shown": bool(hook_box), "words": len(words)}
