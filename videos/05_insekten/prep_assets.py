"""Folge 5 – prepares every image the canvas world loads.

Run with the uv venv (numpy, scipy, PIL):  /home/user/venvs/cb/bin/python prep_assets.py
Inputs: assets/raw/*.jpg (downloaded photos, credits in assets/raw/credits.json),
        work/*_cut.png (HyperFrames remove-background output for the sprite photos).
Outputs: assets/img/*.jpg|webp|png + assets/img/meta.json (sprite sizes, insect boxes in plate pixels).
"""
import json, os, subprocess, urllib.request
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__))
RAW, WORK, IMG = (os.path.join(HERE, d) for d in ("assets/raw", "work", "assets/img"))
os.makedirs(IMG, exist_ok=True)
PW, PH = 1215, 2160          # portrait plate (1.125 × 1080×1920, room for a slow zoom)
META = {"sprites": {}, "insects": {}}
rng = np.random.default_rng(5)


def load(n):
    return Image.open(os.path.join(RAW, n + ".jpg")).convert("RGB")


def portrait(im, cx, cy=0.5, zoom=1.0):
    """9:16 crop centred on (cx, cy) (fractions), zoom > 1 crops tighter."""
    W, H = im.size
    ch = H / zoom; cw = ch * 9 / 16
    if cw > W:
        cw = W / zoom; ch = cw * 16 / 9
    x0 = min(max(cx * W - cw / 2, 0), W - cw); y0 = min(max(cy * H - ch / 2, 0), H - ch)
    box = (x0, y0, x0 + cw, y0 + ch)
    return im.resize((PW, PH), Image.LANCZOS, box=box), box


def crop_alpha(cut_png, raw_size, box):
    a = Image.open(cut_png).split()[-1].resize(raw_size, Image.BILINEAR)
    return np.asarray(a.resize((PW, PH), Image.BILINEAR, box=box), np.float32) / 255.0


def hsv(im):
    a = np.asarray(im.convert("HSV"), np.float32) / 255.0
    return a[..., 0], a[..., 1], a[..., 2]


def keep_big(mask, min_area=0, n=1, grow=0):
    m = ndi.binary_dilation(mask, iterations=grow) if grow else mask
    lab, k = ndi.label(m)
    if k == 0:
        return mask
    areas = ndi.sum(np.ones_like(lab), lab, index=np.arange(1, k + 1))
    order = np.argsort(areas)[::-1]
    keep = np.zeros(k + 1, bool)
    for j in order[:n]:
        if areas[j] >= min_area:
            keep[j + 1] = True
    return keep[lab] & mask


def pullpush(arr, hole, src=None):
    """Fill hole pixels smoothly from their surroundings (pull-push pyramid); src limits which pixels contribute."""
    ok = ~hole if src is None else (src & ~hole)
    c = arr * ok[..., None]; w = ok.astype(np.float32)
    levels = []
    while min(c.shape[:2]) > 3:
        levels.append((c, w))
        h2, w2 = (c.shape[0] + 1) // 2 * 2, (c.shape[1] + 1) // 2 * 2
        cp = np.zeros((h2, w2, 3), np.float32); cp[:c.shape[0], :c.shape[1]] = c
        wp = np.zeros((h2, w2), np.float32); wp[:w.shape[0], :w.shape[1]] = w
        c = cp.reshape(h2 // 2, 2, w2 // 2, 2, 3).sum((1, 3)); w = wp.reshape(h2 // 2, 2, w2 // 2, 2).sum((1, 3))
    est = c / np.maximum(w, 1e-6)[..., None]
    est[w <= 0] = arr[ok].mean(0)
    for c, w in reversed(levels):
        up = ndi.zoom(est, (c.shape[0] / est.shape[0], c.shape[1] / est.shape[1], 1), order=1)[:c.shape[0], :c.shape[1]]
        a = np.clip(w, 0, 1)[..., None]
        est = a * (c / np.maximum(w, 1e-6)[..., None]) + (1 - a) * up
    return est


def plate_and_insect(name, im, mask, feather=2.5, fill_grow=10, blur=3.0, noise=3.0, regions=None, texture=None):
    """Writes <name>_plate.jpg (insect removed) and <name>_bug.webp (insect only, cropped) + box in META.
    regions: optional list of (source_mask, target_mask) pairs; each part of the hole is filled only from its source."""
    arr = np.asarray(im, np.float32)
    hole = ndi.binary_dilation(mask, iterations=fill_grow)
    if regions:
        fill = np.zeros_like(arr)
        for src, tgt in regions:
            f = pullpush(arr, hole, src)
            fill[tgt] = f[tgt]
    else:
        fill = pullpush(arr, hole)
    fill = ndi.gaussian_filter(fill, (blur, blur, 0))
    fill += rng.normal(0, noise, fill.shape).astype(np.float32)
    if texture is not None:   # (y0, y1): borrow fine grain from a clean band, mirror-tiled over the frame
        band = arr[texture[0]:texture[1]]
        tile = np.concatenate([band, band[::-1]] * (PH // (2 * len(band)) + 2))[:PH]
        fill += 1.8 * (tile - ndi.gaussian_filter(tile, (5, 5, 0)))
    soft = ndi.gaussian_filter(hole.astype(np.float32), 4)[..., None]
    out = arr * (1 - soft) + fill * soft
    Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save(os.path.join(IMG, name + "_plate.jpg"), quality=90)
    alpha = ndi.gaussian_filter(mask.astype(np.float32), feather)
    alpha = np.clip(alpha * 1.6, 0, 1)
    ys, xs = np.where(alpha > 0.02)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    rgba = np.dstack([arr, alpha * 255]).astype(np.uint8)[y0:y1, x0:x1]
    Image.fromarray(rgba, "RGBA").save(os.path.join(IMG, name + "_bug.webp"), quality=92)
    META["insects"][name] = {"x": int(x0), "y": int(y0), "w": int(x1 - x0), "h": int(y1 - y0)}
    # debug view
    dbg = arr.copy(); dbg[mask] = dbg[mask] * 0.4 + np.array([255, 0, 255]) * 0.6
    Image.fromarray(dbg.astype(np.uint8)).resize((PW // 3, PH // 3)).save(os.path.join(WORK, name + "_maskview.jpg"))


def save_plate(name, im, q=88):
    im.save(os.path.join(IMG, name + ".jpg"), quality=q)


# ------------------------------------------------------------------ hook: bee on echinacea
raw = load("beeflower")
im, box = portrait(raw, 0.60, 0.5)
al = crop_alpha(os.path.join(WORK, "beeflower_cut.png"), raw.size, box)
h, s, v = hsv(im)
flower = ((s > 0.72) & ((h < 0.12) | (h > 0.93)) & (v > 0.30)) | ((h > 0.16) & (h < 0.45) & (s > 0.38))
bee = (al > 0.45) & ~flower
bee = keep_big(bee, n=1, grow=4)
bee = ndi.binary_fill_holes(ndi.binary_closing(bee, iterations=4))
bg = (al < 0.3)
plate_and_insect("beeflower", im, bee, regions=[(bg, np.ones_like(bee))])

# ------------------------------------------------------------------ mosquito on skin (CDC)
raw = load("mosquito")
im, box = portrait(raw, 0.47, 0.5)
h, s, v = hsv(im)
skin = (((h < 0.09) | (h > 0.95)) & (s > 0.12) & (s < 0.58) & (v > 0.50))
bokeh = (h > 0.11) & (h < 0.48) & (s > 0.28)
mos = ~skin & ~bokeh
blood = ((h < 0.04) | (h > 0.93)) & (s > 0.58)
mos |= blood
mos = ndi.binary_opening(mos, iterations=1)
mos = keep_big(mos, n=1, grow=6)
mos = ndi.binary_fill_holes(ndi.binary_closing(mos, iterations=6))
skin_s = ndi.binary_opening(skin, iterations=3)
rows = np.arange(PH)[:, None]
run = np.cumprod(ndi.binary_closing(skin_s, iterations=6)[::-1], axis=0).sum(0)   # skin rows contiguous with the bottom edge
first = ndi.median_filter(PH - run, size=201, mode="nearest")
below = rows >= first[None, :]
legs = (h < 0.14) & (v < 0.85) & ~below
mos = keep_big(mos | legs, n=1, grow=4)
mos = ndi.binary_fill_holes(ndi.binary_closing(mos, iterations=3))
plate_and_insect("mosquito", im, mos, feather=1.6, fill_grow=12, blur=6.0,
                 regions=[(bokeh & ~below, ~below), (skin & below, below)])

# ------------------------------------------------------------------ dung beetle with ball (beetle only)
raw = load("dung")
im, box = portrait(raw, 0.36, 0.5)
h, s, v = hsv(im)
dark = ndi.binary_dilation(((s < 0.17) & (v < 0.70)) | (v < 0.28), iterations=3)
lab, k = ndi.label(dark)
cms = ndi.center_of_mass(dark, lab, range(1, k + 1))
target = (PH * 0.33, PW * 0.42)
areas = ndi.sum(dark, lab, range(1, k + 1))
best = 1 + int(np.argmin([((cy - target[0]) ** 2 + (cx - target[1]) ** 2) if a > 4000 else 1e18
                          for (cy, cx), a in zip(cms, areas)]))
beetle = ndi.binary_erosion(lab == best, iterations=2)
beetle = ndi.binary_fill_holes(ndi.binary_closing(beetle, iterations=4))
plate_and_insect("dung", im, beetle, feather=1.8, fill_grow=8, blur=4.0, noise=1.5, texture=(20, 470))

# ------------------------------------------------------------------ chocolate bar: smooth the embossed brand, cut out the bar
raw = load("choc")
im, box = portrait(raw, 0.42, 0.5)
h, s, v = hsv(im)
bar = keep_big(((s > 0.2) & (v < 0.82)) | (v < 0.45), n=1, grow=3)
bar = ndi.binary_fill_holes(ndi.binary_closing(bar, iterations=5))
smooth = im.filter(ImageFilter.MedianFilter(25)).filter(ImageFilter.GaussianBlur(2))
inner = ndi.binary_erosion(bar, iterations=6)
m = ndi.gaussian_filter(inner.astype(np.float32), 3)[..., None]
im = Image.fromarray((np.asarray(im, np.float32) * (1 - m) + np.asarray(smooth, np.float32) * m).astype(np.uint8))
plate_and_insect("choc", im, bar, feather=1.5, fill_grow=6, blur=4.0, noise=2.0)

# ------------------------------------------------------------------ plain photo plates
for n, cx, cy, z in [("meadow", 0.48, 0.5, 1.0), ("meadow2", 0.5, 0.5, 1.0), ("apple", 0.43, 0.5, 1.0),
                     ("cacao", 0.73, 0.5, 1.0), ("nest", 0.5, 0.5, 1.0), ("nest_empty", 0.5, 0.5, 1.0)]:
    p, _ = portrait(load(n), cx, cy, z)
    save_plate(n, p)
# apple close-up for the hand-pollination shot (tight crop on the upper blossoms)
p, _ = portrait(load("apple"), 0.47, 0.32, 2.0); save_plate("apple_close", p)
# Malaise trap from the Krefeld study (lower panel of the figure), kept as a framed photo
mal = load("malaise"); W, H = mal.size
mal.crop((0, int(H * 0.52), W, H)).save(os.path.join(IMG, "malaise.jpg"), quality=90)

# ------------------------------------------------------------------ sprites (cut out on black/white)
SPR = {"s_bee": 560, "s_bumble": 520, "s_wasp": 520, "s_moth": 480, "s_fly": 480, "s_lady": 360,
       "s_butterfly1": 520, "s_butterfly2": 520, "brush": 900}
for n, size in SPR.items():
    p = os.path.join(WORK, n + "_cut.png")
    if not os.path.exists(p):
        continue
    im = Image.open(p).convert("RGBA")
    a = np.asarray(im)[..., 3]
    ys, xs = np.where(a > 20)
    im = im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    im.thumbnail((size, size), Image.LANCZOS)
    im.save(os.path.join(IMG, n + ".webp"), quality=92)
    META["sprites"][n] = {"w": im.width, "h": im.height}

# ------------------------------------------------------------------ Fluent 3D food icons (MIT)
FOOD = {"apple": "Red apple", "cherries": "Cherries", "peach": "Peach", "avocado": "Avocado", "blueberries": "Blueberries",
        "kiwi": "Kiwi fruit", "watermelon": "Watermelon", "melon": "Melon", "cucumber": "Cucumber",
        "bread": "Bread", "rice": "Cooked rice", "corn": "Ear of corn"}
for k, name in FOOD.items():
    dst = os.path.join(IMG, f"f_{k}.png")
    if os.path.exists(dst):
        continue
    fn = name.lower().replace(" ", "_").replace("-", "_") + "_3d.png"
    url = f"https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/{urllib.request.quote(name)}/3D/{fn}"
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "AlltagSimuliertVideoBot/1.0"}), timeout=30) as r:
        data = r.read()
    open(dst, "wb").write(data)
    Image.open(dst).convert("RGBA").resize((256, 256), Image.LANCZOS).save(dst)

json.dump(META, open(os.path.join(IMG, "meta.json"), "w"), indent=1)
print(json.dumps(META, indent=1))
