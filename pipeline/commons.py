#!/usr/bin/env python3
"""Search Wikimedia Commons for freely licensed photos (PD, CC0, CC BY; no share-alike) and build a contact sheet.

    python3 pipeline/commons.py "Apis mellifera flower" OUTDIR --n 16 --prefix bee [--allow-sa]
        -> OUTDIR/<prefix>_results.json + OUTDIR/<prefix>_sheet.jpg
    Download with:  python3 pipeline/openverse.py get OUTDIR/<prefix>_results.json INDEX DEST.jpg
"""
import argparse, io, json, os, re, sys, urllib.parse

sys.path.insert(0, os.path.dirname(__file__))
from openverse import fetch  # noqa: E402

API = "https://commons.wikimedia.org/w/api.php"


def clean(html):
    return re.sub(r"<[^>]+>", "", html or "").strip()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("query"); ap.add_argument("outdir")
    ap.add_argument("--n", type=int, default=16)
    ap.add_argument("--prefix", default="")
    ap.add_argument("--allow-sa", action="store_true")
    ap.add_argument("--min-width", type=int, default=1200)
    a = ap.parse_args()
    q = {"action": "query", "format": "json", "generator": "search", "gsrsearch": a.query + " filetype:bitmap",
         "gsrnamespace": "6", "gsrlimit": str(min(50, a.n * 3)), "prop": "imageinfo",
         "iiprop": "url|size|extmetadata", "iiurlwidth": "400"}
    data = json.loads(fetch(API + "?" + urllib.parse.urlencode(q)))
    pages = sorted((data.get("query") or {}).get("pages", {}).values(), key=lambda p: p.get("index", 0))
    keep = []
    for p in pages:
        ii = (p.get("imageinfo") or [{}])[0]
        md = ii.get("extmetadata") or {}
        lic = clean((md.get("LicenseShortName") or {}).get("value", ""))
        l = lic.lower()
        ok = ("public domain" in l or l.startswith("pd") or "cc0" in l or
              (l.startswith("cc by") and ("sa" not in l or a.allow_sa)))
        if not ok or ii.get("width", 0) < a.min_width:
            continue
        keep.append({"title": p["title"].replace("File:", ""), "url": ii.get("url"), "thumbnail": ii.get("thumburl"),
                     "creator": clean((md.get("Artist") or {}).get("value", ""))[:120], "license": lic,
                     "license_version": "", "foreign_landing_url": ii.get("descriptionurl"),
                     "width": ii.get("width"), "height": ii.get("height"), "source": "wikimedia_commons"})
        if len(keep) >= a.n:
            break
    pre = a.prefix or a.query.replace(" ", "_")[:20]
    os.makedirs(a.outdir, exist_ok=True)
    json.dump(keep, open(os.path.join(a.outdir, f"{pre}_results.json"), "w"), indent=1, ensure_ascii=False)
    from PIL import Image, ImageDraw
    tw, th, cols = 320, 240, 4
    rows = (len(keep) + cols - 1) // cols or 1
    sheet = Image.new("RGB", (cols * tw, rows * (th + 26)), (20, 20, 20))
    d = ImageDraw.Draw(sheet)
    for i, r in enumerate(keep):
        x, y = (i % cols) * tw, (i // cols) * (th + 26)
        try:
            im = Image.open(io.BytesIO(fetch(r["thumbnail"], timeout=20, tries=2))).convert("RGB")
            im.thumbnail((tw - 6, th - 6))
            sheet.paste(im, (x + (tw - im.width) // 2, y + (th - im.height) // 2))
        except Exception as e:  # noqa: BLE001
            d.text((x + 10, y + 100), f"err {e}"[:40], fill=(255, 80, 80))
        d.text((x + 6, y + th + 4), f"#{i} {r['license'][:10]} {r['width']}x{r['height']} {r['title'][:16]}",
               fill=(255, 255, 0))
    sp = os.path.join(a.outdir, f"{pre}_sheet.jpg")
    sheet.save(sp, quality=85)
    for i, r in enumerate(keep):
        print(i, r["license"], r["width"], r["height"], r["title"][:70], "|", r["creator"][:40])
    print("sheet:", sp)


if __name__ == "__main__":
    main()
