"""Folge 6 cover: caption-free frame (finished heart) + title band.  python3 make_cover.py FRAME.png OUT.png"""
import os, sys
import cairo
from PIL import Image
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "pipeline"))
import engine as E  # noqa: E402

frame, out = sys.argv[1], sys.argv[2]
im = Image.open(frame).convert("RGBA").resize((1080, 1920), Image.LANCZOS)
bg = E.pil_to_surface(im)

def draw(ctx, t):
    ctx.set_source_surface(bg, 0, 0); ctx.paint()
    g = cairo.LinearGradient(0, 0, 0, 1920)
    g.add_color_stop_rgba(0.0, 0, 0, 0, 0.9); g.add_color_stop_rgba(0.27, 0, 0, 0, 0.6); g.add_color_stop_rgba(0.36, 0, 0, 0, 0.0)
    g.add_color_stop_rgba(0.85, 0, 0, 0, 0.0); g.add_color_stop_rgba(1.0, 0, 0, 0, 0.6)
    ctx.set_source(g); ctx.paint()
    E.text(ctx, "BAU DIR EIN", 504, 330, 84, "black", "#FFFFFF")
    E.text(ctx, "HERZ", 504, 470, 190, "black", "#FF4D7E", stroke=10, stroke_fill="#2A0410")
    E.rrect(ctx, 205, 1470, 500, 110, 55, "#FFD60A", shadow=0.4)
    E.text(ctx, "in 58 Sekunden", 455, 1525, 56, "black", "#14213D", shadow=0)

E.still(draw, 0, out)
print("cover", out)
