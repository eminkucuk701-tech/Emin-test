"""Tiny motion-graphics engine for 9:16 explainer videos (pycairo + PIL + ffmpeg).

Everything is drawn in code: flat vector shapes, Fluent Emoji 3D sprites (MIT),
PIL-rendered text sprites (Poppins/Anton, OFL), word-synced captions.
"""
import math, os, subprocess, functools
import numpy as np
import cairo
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H, FPS = 1080, 1920, 30
ASSETS = os.environ.get("VIDEO_ASSETS", "/home/user/work/assets")
FONTS = {"black": "Poppins-Black.ttf", "xbold": "Poppins-ExtraBold.ttf",
         "bold": "Poppins-Bold.ttf", "semi": "Poppins-SemiBold.ttf", "anton": "Anton-Regular.ttf"}

# ---------------------------------------------------------------- math / easing
def clamp(x, a=0.0, b=1.0):
    return a if x < a else b if x > b else x

def lerp(a, b, t):
    return a + (b - a) * t

def prog(t, t0, d):
    return clamp((t - t0) / d) if d > 0 else float(t >= t0)

def ease_out_cubic(t):
    t = clamp(t); return 1 - (1 - t) ** 3

def ease_in_cubic(t):
    t = clamp(t); return t ** 3

def ease_in_out(t):
    t = clamp(t); return t * t * (3 - 2 * t)

def ease_out_back(t, s=1.9):
    t = clamp(t) - 1; return t * t * ((s + 1) * t + s) + 1

def ease_out_elastic(t):
    t = clamp(t)
    if t in (0, 1):
        return t
    return 2 ** (-10 * t) * math.sin((t * 10 - 0.75) * (2 * math.pi) / 3) + 1

def pop(t, t0, d=0.32):
    """0 before t0, overshooting scale 0->1 after."""
    return 0.0 if t < t0 else ease_out_back(prog(t, t0, d))

def fade(t, t0, d=0.2):
    return ease_out_cubic(prog(t, t0, d))

def out(t, t1, d=0.2):
    """1 until t1, then fades to 0."""
    return 1 - ease_in_cubic(prog(t, t1, d))

def wobble(t, f=1.3, a=1.0, ph=0.0):
    return a * math.sin(2 * math.pi * f * t + ph)

def hexc(h, a=1.0):
    h = h.lstrip("#")
    return (int(h[0:2], 16) / 255, int(h[2:4], 16) / 255, int(h[4:6], 16) / 255, a)

def mix(c1, c2, t):
    a, b = hexc(c1), hexc(c2)
    return "#%02x%02x%02x" % tuple(int(255 * lerp(a[i], b[i], clamp(t))) for i in range(3))

# ---------------------------------------------------------------- surfaces
_keep = []

def pil_to_surface(im):
    im = im.convert("RGBA")
    arr = np.asarray(im).astype(np.uint16)
    a = arr[..., 3:4]
    rgb = (arr[..., :3] * a // 255).astype(np.uint8)
    bgra = np.dstack([rgb[..., 2], rgb[..., 1], rgb[..., 0], arr[..., 3].astype(np.uint8)])
    h, w = bgra.shape[:2]
    stride = cairo.ImageSurface.format_stride_for_width(cairo.FORMAT_ARGB32, w)
    buf = bytearray(stride * h)
    view = np.frombuffer(buf, dtype=np.uint8).reshape(h, stride)
    view[:, : w * 4] = bgra.reshape(h, w * 4)
    surf = cairo.ImageSurface.create_for_data(buf, cairo.FORMAT_ARGB32, w, h, stride)
    _keep.append(buf)
    return surf

@functools.lru_cache(maxsize=None)
def sprite(name):
    p = name if os.path.isabs(name) else os.path.join(ASSETS, "emoji", name + ".png")
    return pil_to_surface(Image.open(p))

@functools.lru_cache(maxsize=None)
def font(kind, size):
    return ImageFont.truetype(os.path.join(ASSETS, "fonts", FONTS[kind]), size)

@functools.lru_cache(maxsize=4096)
def text_sprite(text, size, kind="black", fill="#FFFFFF", stroke=0, stroke_fill="#000000", shadow=0.55):
    f = font(kind, size)
    x0, y0, x1, y1 = f.getbbox(text, stroke_width=stroke)
    asc, desc = f.getmetrics()
    pad = stroke + 24
    w, h = (x1 - x0) + 2 * pad, asc + desc + 2 * stroke + 2 * pad
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    org = (pad - x0, pad + stroke)
    if shadow:
        sh = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        ImageDraw.Draw(sh).text((org[0], org[1] + max(4, size // 14)), text, font=f, fill=(0, 0, 0, int(255 * shadow)),
                                stroke_width=stroke, stroke_fill=(0, 0, 0, int(255 * shadow)))
        im = Image.alpha_composite(im, sh.filter(ImageFilter.GaussianBlur(max(3, size // 12))))
    d = ImageDraw.Draw(im)
    d.text(org, text, font=f, fill=fill, stroke_width=stroke, stroke_fill=stroke_fill)
    return pil_to_surface(im)

def text_width(text, size, kind="black"):
    return font(kind, size).getlength(text)

# ---------------------------------------------------------------- drawing
def blit(ctx, surf, cx, cy, scale=1.0, rot=0.0, alpha=1.0):
    if scale <= 0.002 or alpha <= 0.002:
        return
    w, h = surf.get_width(), surf.get_height()
    ctx.save()
    ctx.translate(cx, cy)
    if rot:
        ctx.rotate(rot)
    ctx.scale(scale, scale)
    ctx.set_source_surface(surf, -w / 2, -h / 2)
    ctx.get_source().set_filter(cairo.FILTER_GOOD)
    if alpha >= 0.999:
        ctx.paint()
    else:
        ctx.paint_with_alpha(alpha)
    ctx.restore()

def emoji(ctx, name, cx, cy, size, rot=0.0, alpha=1.0):
    s = sprite(name)
    blit(ctx, s, cx, cy, size / s.get_width(), rot, alpha)

def text(ctx, s, cx, cy, size=80, kind="black", fill="#FFFFFF", stroke=0, stroke_fill="#000000",
         scale=1.0, rot=0.0, alpha=1.0, shadow=0.55):
    blit(ctx, text_sprite(s, size, kind, fill, stroke, stroke_fill, shadow), cx, cy, scale, rot, alpha)

def rrect_path(ctx, x, y, w, h, r):
    r = min(r, w / 2, h / 2)
    ctx.new_sub_path()
    ctx.arc(x + w - r, y + r, r, -math.pi / 2, 0)
    ctx.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
    ctx.arc(x + r, y + h - r, r, math.pi / 2, math.pi)
    ctx.arc(x + r, y + r, r, math.pi, 1.5 * math.pi)
    ctx.close_path()

def rrect(ctx, x, y, w, h, r, color, alpha=1.0, shadow=0.0, stroke=None, lw=4):
    if shadow:
        rrect_path(ctx, x, y + 10, w, h, r)
        ctx.set_source_rgba(0, 0, 0, shadow * alpha); ctx.fill()
    rrect_path(ctx, x, y, w, h, r)
    ctx.set_source_rgba(*hexc(color, alpha)); ctx.fill_preserve() if stroke else ctx.fill()
    if stroke:
        ctx.set_source_rgba(*hexc(stroke, alpha)); ctx.set_line_width(lw); ctx.stroke()

def circle(ctx, cx, cy, r, color, alpha=1.0):
    ctx.arc(cx, cy, max(0.1, r), 0, 2 * math.pi)
    ctx.set_source_rgba(*hexc(color, alpha)); ctx.fill()

def ring(ctx, cx, cy, r, color, lw=8, alpha=1.0, a0=-math.pi / 2, a1=None):
    a1 = a0 + 2 * math.pi if a1 is None else a1
    ctx.new_path(); ctx.arc(cx, cy, r, a0, a1)
    ctx.set_source_rgba(*hexc(color, alpha)); ctx.set_line_width(lw)
    ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.stroke()

def pie(ctx, cx, cy, r, a0, a1, color, alpha=1.0):
    ctx.move_to(cx, cy); ctx.arc(cx, cy, r, a0, a1); ctx.close_path()
    ctx.set_source_rgba(*hexc(color, alpha)); ctx.fill()

def line(ctx, x0, y0, x1, y1, color, lw=6, alpha=1.0, dash=None):
    ctx.new_path(); ctx.move_to(x0, y0); ctx.line_to(x1, y1)
    ctx.set_source_rgba(*hexc(color, alpha)); ctx.set_line_width(lw)
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    if dash:
        ctx.set_dash(dash)
    ctx.stroke(); ctx.set_dash([])

def arrow(ctx, x0, y0, x1, y1, color, lw=10, head=28, alpha=1.0):
    line(ctx, x0, y0, x1, y1, color, lw, alpha)
    a = math.atan2(y1 - y0, x1 - x0)
    ctx.new_path(); ctx.move_to(x1 + math.cos(a) * 6, y1 + math.sin(a) * 6)
    ctx.line_to(x1 - head * math.cos(a - 0.5), y1 - head * math.sin(a - 0.5))
    ctx.line_to(x1 - head * math.cos(a + 0.5), y1 - head * math.sin(a + 0.5))
    ctx.close_path(); ctx.set_source_rgba(*hexc(color, alpha)); ctx.fill()

def cross(ctx, cx, cy, s, color="#FF3B30", lw=22, alpha=1.0, p=1.0):
    """Animated X: p in 0..1 draws the two strokes."""
    p1, p2 = clamp(p * 2), clamp(p * 2 - 1)
    if p1 > 0:
        line(ctx, cx - s, cy - s, cx - s + 2 * s * p1, cy - s + 2 * s * p1, color, lw, alpha)
    if p2 > 0:
        line(ctx, cx + s, cy - s, cx + s - 2 * s * p2, cy - s + 2 * s * p2, color, lw, alpha)

def person(ctx, cx, cy, s=1.0, color="#4F8EF7", face="neutral", alpha=1.0, tag=None, squash=0.0):
    """Flat 'pill' person standing on (cx, cy) = feet."""
    if alpha <= 0.01 or s <= 0.01:
        return
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s * (1 + squash * 0.12), s * (1 - squash * 0.12))
    ctx.save(); ctx.scale(1, 0.28); circle(ctx, 0, 0, 40, "#000000", 0.28 * alpha); ctx.restore()
    rrect(ctx, -34, -96, 68, 92, 30, color, alpha)
    rrect(ctx, -34, -96, 68, 30, 15, mix(color, "#FFFFFF", 0.18), alpha * 0.55)
    circle(ctx, 0, -126, 30, "#FFD9B5", alpha)
    circle(ctx, 0, -138, 30, mix(color, "#000000", 0.55), alpha) if face != "bald" else None
    circle(ctx, 0, -122, 27, "#FFD9B5", alpha)
    ey = -124
    if face == "angry":
        line(ctx, -17, ey - 12, -5, ey - 6, "#1B1B1B", 4, alpha); line(ctx, 17, ey - 12, 5, ey - 6, "#1B1B1B", 4, alpha)
    for ex in (-10, 10):
        circle(ctx, ex, ey, 4.2, "#1B1B1B", alpha)
    if face == "happy":
        ctx.new_path(); ctx.arc(0, -114, 9, 0.15 * math.pi, 0.85 * math.pi)
        ctx.set_source_rgba(*hexc("#1B1B1B", alpha)); ctx.set_line_width(3.5); ctx.stroke()
    elif face in ("angry", "sad"):
        ctx.new_path(); ctx.arc(0, -104, 8, 1.2 * math.pi, 1.8 * math.pi)
        ctx.set_source_rgba(*hexc("#1B1B1B", alpha)); ctx.set_line_width(3.5); ctx.stroke()
    else:
        line(ctx, -6, -110, 6, -110, "#1B1B1B", 3.5, alpha)
    ctx.restore()
    if tag:
        y = cy - 205 * s
        rrect(ctx, cx - 44, y - 30, 88, 54, 16, "#FFD60A", alpha, shadow=0.3)
        ctx.new_path(); ctx.move_to(cx - 12, y + 23); ctx.line_to(cx + 12, y + 23); ctx.line_to(cx, y + 38); ctx.close_path()
        ctx.set_source_rgba(*hexc("#FFD60A", alpha)); ctx.fill()
        text(ctx, tag, cx, y - 2, 34, "black", "#111111", alpha=alpha, shadow=0)

# ---------------------------------------------------------------- background
@functools.lru_cache(maxsize=8)
def _bg_tile(c1, c2, dot):
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W + 240, H + 240)
    ctx = cairo.Context(surf)
    g = cairo.LinearGradient(0, 0, 0, H + 240)
    g.add_color_stop_rgb(0, *hexc(c1)[:3]); g.add_color_stop_rgb(1, *hexc(c2)[:3])
    ctx.set_source(g); ctx.paint()
    for yy in range(0, H + 240, 60):
        for xx in range(0, W + 240, 60):
            circle(ctx, xx + (30 if (yy // 60) % 2 else 0), yy, 2.6, dot, 0.10)
    rg = cairo.RadialGradient((W + 240) / 2, (H + 240) * 0.42, 200, (W + 240) / 2, (H + 240) * 0.42, 1300)
    rg.add_color_stop_rgba(0, 1, 1, 1, 0.05); rg.add_color_stop_rgba(1, 0, 0, 0, 0.45)
    ctx.set_source(rg); ctx.paint()
    return surf

def background(ctx, t, c1="#14213D", c2="#0A0F1F", dot="#FFFFFF"):
    tile = _bg_tile(c1, c2, dot)
    ox = -120 + 60 * ((t * 12) % 60) / 60
    oy = -120 + 60 * ((t * 18) % 60) / 60
    ctx.set_source_surface(tile, ox - 30, oy - 30); ctx.paint()

# ---------------------------------------------------------------- captions
def build_chunks(words, max_words=3, max_chars=17):
    """words: [{'w','t0','t1','key','line'}] -> chunks [{'words':[...], 't0','t1'}]."""
    chunks, cur = [], []
    for i, w in enumerate(words):
        if cur and (len(cur) >= max_words or sum(len(x["w"]) + 1 for x in cur) + len(w["w"]) > max_chars
                    or cur[-1]["line"] != w["line"] or cur[-1]["w"][-1] in ".?!:,"):
            chunks.append(cur); cur = []
        cur.append(w)
    if cur:
        chunks.append(cur)
    out_ = []
    for i, c in enumerate(chunks):
        t0 = c[0]["t0"] - 0.04
        nxt = chunks[i + 1][0]["t0"] - 0.04 if i + 1 < len(chunks) else c[-1]["t1"] + 0.6
        t1 = min(nxt, c[-1]["t1"] + 0.45)
        out_.append({"words": c, "t0": t0, "t1": t1})
    return out_

def draw_captions(ctx, t, chunks, cx=490, cy=1130, size=88, maxw=640, key_color="#FFD60A"):
    for ch in chunks:
        if not (ch["t0"] <= t < ch["t1"]):
            continue
        ws = ch["words"]
        sp = text_width(" ", size) + 24
        rows, row, rw = [], [], 0
        for w in ws:
            ww = text_width(w["w"], size)
            if row and rw + sp + ww > maxw:
                rows.append((row, rw)); row, rw = [], 0
            rw = rw + (sp if row else 0) + ww; row.append((w, ww))
        rows.append((row, rw))
        k = ease_out_back(prog(t, ch["t0"], 0.16), 2.4)
        sc = 0.78 + 0.22 * k
        lh = size * 1.12
        y0 = cy - (len(rows) - 1) * lh / 2
        for ri, (row, rw) in enumerate(rows):
            x = cx - rw / 2
            for w, ww in row:
                active = t >= w["t0"] - 0.02
                col = key_color if w.get("key") else "#FFFFFF"
                bump = 1.0 + 0.07 * (1 - prog(t, w["t0"], 0.14)) if active else 1.0
                a = 1.0 if active else 0.92
                wx = cx + (x + ww / 2 - cx) * sc
                wy = cy + (y0 + ri * lh - cy) * sc
                text(ctx, w["w"], wx, wy, size, "black", col, stroke=10, stroke_fill="#000000",
                     scale=sc * bump, alpha=a, shadow=0.6)
                x += ww + sp

# ---------------------------------------------------------------- render
def render(draw_frame, duration, out_path, audio_path=None, crf=18, preset="medium", start=0.0):
    n = int(round(duration * FPS))
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{W}x{H}",
           "-r", str(FPS), "-i", "-"]
    if audio_path:
        cmd += ["-ss", f"{start:.3f}", "-t", f"{duration:.3f}", "-i", audio_path]
    cmd += ["-c:v", "libx264", "-preset", preset, "-crf", str(crf), "-pix_fmt", "yuv420p",
            "-profile:v", "high", "-r", str(FPS)]
    if audio_path:
        cmd += ["-c:a", "aac", "-b:a", "192k", "-ar", "48000"]
    cmd += ["-movflags", "+faststart", out_path]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    f0 = int(round(start * FPS))
    for i in range(n):
        ctx = cairo.Context(surf)
        ctx.set_source_rgb(0, 0, 0); ctx.paint()
        draw_frame(ctx, (f0 + i) / FPS)
        surf.flush()
        p.stdin.write(surf.get_data())
    p.stdin.close(); p.wait()
    return out_path

def still(draw_frame, t, path):
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    ctx = cairo.Context(surf); ctx.set_source_rgb(0, 0, 0); ctx.paint()
    draw_frame(ctx, t); surf.flush(); surf.write_to_png(path)
    return path
