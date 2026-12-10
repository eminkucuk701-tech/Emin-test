"""Folge 5 cover: caption-free frame (bee half turned to dust) + title band.  python3 make_cover.py FRAME.png OUT.png"""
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
    g.add_color_stop_rgba(0.0, 0, 0, 0, 0.88); g.add_color_stop_rgba(0.48, 0, 0, 0, 0.55); g.add_color_stop_rgba(0.62, 0, 0, 0, 0.0)
    g.add_color_stop_rgba(0.85, 0, 0, 0, 0.0); g.add_color_stop_rgba(1.0, 0, 0, 0, 0.6)
    ctx.set_source(g); ctx.paint()
    E.rrect(ctx, 120, 300, 384, 70, 35, "#E5372C", shadow=0.35)
    E.circle(ctx, 157, 335, 11, "#FFFFFF")
    E.text(ctx, "INSEKTEN: 0", 322, 335, 34, "black", "#FFFFFF", shadow=0)
    E.text(ctx, "Was passiert, wenn", 504, 470, 72, "black", "#FFFFFF", stroke=0)
    E.text(ctx, "ALLE INSEKTEN", 504, 585, 94, "black", "#FFD60A")
    E.text(ctx, "VERSCHWINDEN?", 504, 690, 88, "black", "#FFD60A")
    E.rrect(ctx, 175, 1470, 550, 110, 55, "#FFFFFF", shadow=0.4)
    E.text(ctx, "Tag 1 bis heute", 450, 1525, 58, "black", "#14213D", shadow=0)

E.still(draw, 0, out)
print("cover", out)
