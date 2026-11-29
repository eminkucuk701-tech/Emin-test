"""Folge 7 – prepares the photos for the eye world (run with system python3: PIL only)."""
import json, os
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
HERE = os.path.dirname(os.path.abspath(__file__))
RAW, IMG = os.path.join(HERE, "assets/raw"), os.path.join(HERE, "assets/img")
os.makedirs(IMG, exist_ok=True)
meta = {}
# front view: portrait crop of the macro eye, pupil centred
eye = Image.open(os.path.join(RAW, "eye.jpg")).convert("RGB")          # 1920x1273, pupil (1000,636) r~105, iris r~310
x0 = 1000 - 358; crop = eye.crop((x0, 0, x0 + 716, 1273)).resize((810, 1440), Image.LANCZOS)
crop = crop.filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2))
crop.save(os.path.join(IMG, "eye_front.jpg"), quality=92)
s = 810 / 716
meta["front"] = {"w": 810, "h": 1440, "cx": round((1000 - x0) * s, 1), "cy": round(636 * 1440 / 1273, 1), "rp": round(107 * s, 1), "ri": round(312 * s, 1)}
# skin tone sample for the eyelid
px = crop.resize((1, 1), Image.BOX, box=(250, 60, 560, 160)).getpixel((0, 0)); meta["skin"] = "#%02X%02X%02X" % px
# second eye (many sclera vessels) for "die Hornhaut hat keine Adern"
eb = Image.open(os.path.join(RAW, "eye_b.jpg")).convert("RGB")           # 1280x765, pupil (650,346), iris r~251
bx0 = 650 - 215; cb = eb.crop((bx0, 0, bx0 + 430, 765)).resize((810, 1440), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=2, percent=50, threshold=2))
cb.save(os.path.join(IMG, "eyeb_front.jpg"), quality=92)
sb = 810 / 430
meta["frontb"] = {"w": 810, "h": 1440, "cx": round((650 - bx0) * sb, 1), "cy": round(346 * 1440 / 765, 1), "ri": round(251 * sb, 1)}
# two different real irises (circular crops)
def iris(src, cx, cy, r, name):
    im = Image.open(os.path.join(RAW, src)).convert("RGB").crop((cx - r, cy - r, cx + r, cy + r)).resize((512, 512), Image.LANCZOS)
    m = Image.new("L", (512, 512), 0); ImageDraw.Draw(m).ellipse((4, 4, 508, 508), fill=255); m = m.filter(ImageFilter.GaussianBlur(2))
    im.putalpha(m); im.save(os.path.join(IMG, name))
iris("eye.jpg", 1000, 636, 330, "iris_a.png")
iris("eye_b.jpg", 650, 346, 262, "iris_b.png")
# retina photo (normal fundus), optic disc at (1045,626) r~64 in the 1280 px source
f = Image.open(os.path.join(RAW, "fundus.jpg")).convert("RGB").resize((1024, 1024), Image.LANCZOS)
f = ImageEnhance.Contrast(f).enhance(1.08); f.save(os.path.join(IMG, "fundus.jpg"), quality=92)
meta["fundus"] = {"w": 1024, "cx": round(1045 * 0.8, 1), "cy": round(626 * 0.8, 1), "r": round(64 * 0.8, 1)}
json.dump(meta, open(os.path.join(IMG, "meta.json"), "w"), indent=1)
print(meta)
