"""Folge 7 cover: caption-free hook frame (real eye with the 3D title) + two chips.  python3 make_cover.py FRAME.png OUT.png"""
import os, sys
import cairo
from PIL import Image
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "pipeline"))
import engine as E  # noqa: E402

frame, out = sys.argv[1], sys.argv[2]
im = Image.open(frame).convert("RGBA").resize((1080, 1920), Image.LANCZOS)
bg = E.pil_to_surface(im)

def draw(ctx, t):
    ctx.set_source_surface(bg, 0, 0); ctx.paint()      # frame 0.3 s already carries the 3D title "BAU DIR EIN HERZ"
    g = cairo.LinearGradient(0, 1250, 0, 1920)
    g.add_color_stop_rgba(0.0, 0, 0, 0, 0.0); g.add_color_stop_rgba(0.35, 0, 0, 0, 0.55); g.add_color_stop_rgba(1.0, 0, 0, 0, 0.75)
    ctx.set_source(g); ctx.paint()
    E.rrect(ctx, 150, 1385, 600, 112, 56, "#FFD60A", shadow=0.4)
    E.text(ctx, "in unter 1 Minute", 450, 1441, 56, "black", "#14213D", shadow=0)
    E.rrect(ctx, 220, 1520, 460, 92, 46, "#FF2D4A", shadow=0.4)
    E.text(ctx, "Achte auf Teil 5!", 450, 1566, 44, "black", "#FFFFFF", shadow=0)

E.still(draw, 0, out)
print("cover", out)
