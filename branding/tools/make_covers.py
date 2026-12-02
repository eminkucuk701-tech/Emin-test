"""Unified cover set for the @zummitdenken profile grid (1080×1920, key content inside the 3:4 grid crop y 240–1680).
Layout: picture on top, blurred/darkened lower panel hides burned-in captions, badge + 2 huge lines + small subline."""
import os, sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont

S = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1]
FONT = "/home/user/Emin-test/videos/24_allein_tag2/assets/fonts/Montserrat.ttf"
YEL, RED, CYA, ORA, PNK = "#FFD23F", "#FF4D4D", "#5BC8FF", "#FF8A3D", "#FF7A93"


def font(size, w=900):
    f = ImageFont.truetype(FONT, size)
    try: f.set_variation_by_axes([w])
    except Exception: pass
    return f


# name, background, (zoom, cx, cy), badge, badge colour, line1, line2, colour2, subline
COVERS = [
    ("01_trailer_starte_hier", "art_trailer.png", (1.0, 540, 960), None, YEL, "STARTE", "HIER", YEL, "Allein auf der Welt"),
    ("02_allein_tag1", "art_tag1.png", (1.0, 540, 960), "TAG 1", YEL, "DU BIST DER", "LETZTE MENSCH", YEL, "Allein auf der Welt"),
    ("03_allein_tag2", "art_tag2.png", (1.0, 540, 960), "TAG 2", YEL, "JEMAND", "ANTWORTET", YEL, "Allein auf der Welt"),
    ("04_navi", "bg_21_navi.png", (1.15, 540, 760), "02:07 UHR", RED, "DEIN NAVI", "SCHREIBT DIR", RED, "Von deiner eigenen Nummer"),
    ("05_nachbar", "bg_19_nachbar.png", (1.2, 540, 820), "03:12 UHR", RED, "UM 3:12", "KLINGELT ES", RED, "Dein Nachbar ist verreist"),
    ("06_flut", "bg_14_flut.png", (1.1, 540, 760), "ÜBERLEBEN", CYA, "DAS WASSER", "STEIGT", CYA, "Du wohnst im 2. Stock"),
    ("07_baer", "bg_10_baer.png", (1.1, 540, 760), "PSYCHOLOGIE", ORA, "BÄR VS.", "KETTENSÄGE", ORA, "Wer ist wirklich schuld?"),
    ("08_wach", "bg_09_wach.png", (1.1, 540, 700), "WAS WÄRE WENN", YEL, "264 STUNDEN", "OHNE SCHLAF", YEL, "Bis zu welchem Tag schaffst du es?"),
    ("09_hitze", "bg_08_hitze.png", (1.05, 540, 820), "ÜBERLEBEN", ORA, "60 GRAD", "IN DEUTSCHLAND", ORA, "Was würdest du tun?"),
    ("10_auge", "bg_07_auge.png", (1.05, 540, 860), "IN 58 SEKUNDEN", CYA, "BAU DIR", "EIN AUGE", CYA, "Achte auf Teil 5"),
    ("11_herz", "bg_06_herz.png", (1.1, 540, 800), "IN 59 SEKUNDEN", PNK, "BAU DIR", "EIN HERZ", PNK, "Achte auf Teil 6"),
    ("12_insekten", "bg_05_insekten.png", (1.15, 540, 1250), "WAS WÄRE WENN", YEL, "ALLE INSEKTEN", "SIND WEG", YEL, "Am Ende trifft es die Schokolade"),
    ("13_stromausfall", "bg_04_stromausfall.png", (1.15, 540, 1110), "STROMAUSFALL", YEL, "STROM WEG.", "FÜR IMMER.", YEL, "Wie lange würdest du überleben?"),
    ("14_kaefer", "bg_03_kaefer.png", (1.15, 540, 1110), "WAS WÄRE WENN", RED, "+1 CM", "JEDE SEKUNDE", RED, "Nach einem Tag: 864 Meter"),
]


def zoom(im, z, cx, cy):
    if z == 1.0 and cx == 540 and cy == 960: return im
    w, h = im.size; nw, nh = int(w / z), int(h / z)
    x0 = max(0, min(w - nw, int(cx - nw / 2))); y0 = max(0, min(h - nh, int(cy - nh / 2)))
    return im.crop((x0, y0, x0 + nw, y0 + nh)).resize((w, h), Image.LANCZOS)


def text_line(s, maxw, maxsize, fill, stroke=18):
    size = maxsize
    while size > 60:
        f = font(size); b = f.getbbox(s, stroke_width=stroke)
        if b[2] - b[0] <= maxw: break
        size -= 4
    f = font(size); b = f.getbbox(s, stroke_width=stroke); w, h = b[2] - b[0] + 20, b[3] - b[1] + 20
    lay = Image.new("RGBA", (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    d.text((10 - b[0], 10 - b[1]), s, font=f, fill=fill, stroke_width=stroke, stroke_fill="#111111")
    return lay


def paste_center(base, lay, cx, cy, rot=0.0):
    if rot: lay = lay.rotate(rot, resample=Image.BICUBIC, expand=True)
    base.alpha_composite(lay, (int(cx - lay.width / 2), int(cy - lay.height / 2)))


def badge(base, s, col, cy):
    f = font(44); b = f.getbbox(s); w, h = b[2] - b[0] + 64, 78
    lay = Image.new("RGBA", (w + 12, h + 12), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    d.rounded_rectangle([6, 6, 6 + w, 6 + h], radius=39, fill=col, outline="#111111", width=6)
    dark = "#1C2433" if col in (YEL, CYA, ORA, PNK) else "#FFFFFF"
    d.text((6 + 32 - b[0], 6 + (h - (b[3] - b[1])) / 2 - b[1]), s, font=f, fill=dark)
    paste_center(base, lay, 540, cy, 1.5)


def make(name, bg, zm, bdg, bcol, l1, l2, c2, sub):
    im = Image.open(os.path.join(S, bg)).convert("RGB").resize((1080, 1920))
    im = zoom(im, *zm).convert("RGBA")
    # lower panel: blur + darken from y 900 down (hides burned-in captions, gives text contrast)
    blur = im.filter(ImageFilter.GaussianBlur(28)); mask = Image.new("L", im.size, 0); md = ImageDraw.Draw(mask)
    for y in range(860, 1920): md.line([(0, y), (1080, y)], fill=int(255 * min(1, (y - 860) / 160)))
    im = Image.composite(blur, im, mask)
    shade = Image.new("RGBA", im.size, (0, 0, 0, 0)); sd = ImageDraw.Draw(shade)
    for y in range(820, 1920): sd.line([(0, y), (1080, y)], fill=(8, 10, 20, int(225 * min(1, (y - 820) / 300))))
    for y in range(0, 420): sd.line([(0, y), (1080, y)], fill=(8, 10, 20, int(120 * (1 - y / 420))))
    im.alpha_composite(shade)
    if bdg: badge(im, bdg, bcol, 1000)
    paste_center(im, text_line(l1, 1000, 190, "#FFFFFF"), 540, 1135, 2.0)
    paste_center(im, text_line(l2, 1010, 200, c2), 540, 1300, 2.0)
    if sub: paste_center(im, text_line(sub, 900, 50, "#E8ECF4", stroke=8), 540, 1445, 0)
    im.convert("RGB").save(os.path.join(OUT, name + ".png"))


os.makedirs(OUT, exist_ok=True)
for c in COVERS: make(*c)
print(len(COVERS), "covers")
