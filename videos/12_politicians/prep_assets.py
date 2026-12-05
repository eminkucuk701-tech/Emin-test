"""Folge 12 – portrait plates (1215×2160, 1.125× the frame, room for Ken Burns moves) from the downloaded photos.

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
    "hemi_full": (0.5, 0.55, 1.0, 1.1), "hemi_empty": (0.5, 0.55, 1.0, 1.05), "crowd": (0.5, 0.5, 1.0, 1.15),
    "alarm": (0.45, 0.5, 1.0, 1.1), "train": (0.62, 0.5, 1.0, 1.1), "hosp": (0.5, 0.5, 1.0, 1.0),
    "brussels": (0.5, 0.5, 1.0, 1.1), "capitol": (0.5, 0.45, 1.0, 1.1), "shutdown": (0.33, 0.45, 1.0, 1.05),
    "money": (0.5, 0.5, 1.0, 1.15), "flood": (0.5, 0.5, 1.0, 1.1), "sandbags": (0.45, 0.5, 1.0, 1.1),
    "vote": (0.5, 0.45, 1.0, 1.1), "meeting": (0.5, 0.5, 1.0, 1.0),
    "lands_wide": (0.5, 0.62, 1.0, 1.1), "lands_crowd": (0.42, 0.68, 1.3, 1.1), "lands_hands": (0.32, 0.66, 1.55, 1.1),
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
    out.save(os.path.join(IMG, name + ".jpg"), quality=90)
    print(name, im.size, "->", out.size)

# Earth: the whole night globe on black space (no crop)
im = Image.open(os.path.join(RAW, "earth.jpg")).convert("RGB")
plate = Image.new("RGB", (PW, PH), (2, 3, 8))
s = PW * 1.25 / im.width
g = im.resize((int(im.width * s), int(im.height * s)), Image.LANCZOS)
plate.paste(g, ((PW - g.width) // 2, int(PH * 0.42 - g.height / 2)))
plate.save(os.path.join(IMG, "earth.jpg"), quality=90)
print("earth", im.size, "-> plate")
