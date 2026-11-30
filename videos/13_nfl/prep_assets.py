"""Folge 13 – portrait plates (1215×2160, 1.125× the frame, room for Ken Burns moves) from the downloaded photos.

Run:  python3 prep_assets.py      (inputs assets/raw/*.jpg + credits.json, outputs assets/img/*.jpg)
"""
import os
from PIL import Image, ImageEnhance, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
RAW, IMG = os.path.join(HERE, "assets", "raw"), os.path.join(HERE, "assets", "img")
os.makedirs(IMG, exist_ok=True)
PW, PH = 1215, 2160
# name: (focus x, focus y, zoom, colour boost)
PLATES = {
    "fans_jets": (0.45, 0.5, 1.0, 1.15), "stadium_full": (0.55, 0.5, 1.0, 1.1), "empty_nfl": (0.5, 0.5, 1.0, 1.05),
    "dusk": (0.52, 0.5, 1.0, 1.15), "tv": (0.45, 0.5, 1.0, 1.05), "game": (0.3, 0.5, 1.0, 1.05), "sb_day": (0.72, 0.5, 1.0, 1.15),
    "sb_lv": (0.5, 0.5, 1.0, 1.15), "wings": (0.45, 0.5, 1.0, 1.15), "bets": (0.3, 0.5, 1.0, 1.1), "meadow_night": (0.5, 0.5, 1.0, 1.1),
    "payton": (0.55, 0.5, 1.0, 1.05), "cadets": (0.5, 0.45, 1.0, 1.05), "showroom": (0.42, 0.5, 1.0, 1.0), "thorpe": (0.5, 0.5, 1.0, 1.0),
}


def portrait(im, cx, cy, zoom):
    W, H = im.size
    ch = H / zoom; cw = ch * PW / PH
    if cw > W:
        cw = W / zoom; ch = cw * PH / PW
    x0 = min(max(cx * W - cw / 2, 0), W - cw); y0 = min(max(cy * H - ch / 2, 0), H - ch)
    return im.resize((PW, PH), Image.LANCZOS, box=(x0, y0, x0 + cw, y0 + ch))


for name, (cx, cy, zoom, sat) in PLATES.items():
    im = Image.open(os.path.join(RAW, name + ".jpg")).convert("RGB")
    out = portrait(im, cx, cy, zoom)
    out = ImageEnhance.Color(out).enhance(sat)
    out = ImageEnhance.Contrast(out).enhance(1.06)
    if min(im.size) < 1500:
        out = out.filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=3))
    if name == "meadow_night":   # hide the modern stadium sign (shown in the 1987 VHS part): continue the floodlight row over it
        out.paste(out.crop((195, 1104, 512, 1170)), (550, 1104))
    out.save(os.path.join(IMG, name + ".jpg"), quality=90)
    print(name, im.size, "->", out.size)

