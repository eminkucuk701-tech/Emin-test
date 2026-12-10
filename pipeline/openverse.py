#!/usr/bin/env python3
"""Search Openverse (CC0 / public domain / CC BY images) and build a contact sheet.

    python3 pipeline/openverse.py search "honey bee" OUTDIR --n 12 [--license cc0,pdm] [--prefix bee]
        -> OUTDIR/<prefix>_results.json + OUTDIR/<prefix>_sheet.jpg (numbered thumbnails)
    python3 pipeline/openverse.py get OUTDIR/<prefix>_results.json INDEX DEST.jpg
        -> downloads the full-size image and appends its credit to OUTDIR/credits.json

Openverse and Wikimedia rate-limit anonymous clients without a descriptive User-Agent.
"""
import argparse, io, json, os, re, sys, time, urllib.error, urllib.parse, urllib.request

UA = "AlltagSimuliertVideoBot/1.0 (educational short videos)"
API = "https://api.openverse.org/v1/images/"


def fetch(url, timeout=30, tries=5):
    last = None
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            last = e
            wait = int(e.headers.get("Retry-After") or 0) if e.code == 429 else 0
            time.sleep(min(max(wait, 8 + 10 * i), 60))
        except Exception as e:  # noqa: BLE001
            last = e
            time.sleep(2 + 3 * i)
    raise last


def search(args):
    q = {"q": args.query, "license": args.license, "page_size": str(args.n)}
    if args.source:
        q["source"] = args.source
    if args.aspect:
        q["aspect_ratio"] = args.aspect
    if args.size:
        q["size"] = args.size
    data = json.loads(fetch(API + "?" + urllib.parse.urlencode(q)))
    res = data.get("results", [])
    os.makedirs(args.outdir, exist_ok=True)
    keep = []
    for r in res:
        keep.append({k: r.get(k) for k in ("id", "title", "url", "thumbnail", "creator", "license",
                                           "license_version", "license_url", "foreign_landing_url",
                                           "width", "height", "source", "attribution")})
    pre = args.prefix or args.query.replace(" ", "_")[:20]
    with open(os.path.join(args.outdir, f"{pre}_results.json"), "w") as f:
        json.dump(keep, f, indent=1, ensure_ascii=False)
    # contact sheet
    from PIL import Image, ImageDraw
    tw, th, cols = 320, 240, 4
    rows = (len(keep) + cols - 1) // cols or 1
    sheet = Image.new("RGB", (cols * tw, rows * (th + 26)), (20, 20, 20))
    d = ImageDraw.Draw(sheet)
    for i, r in enumerate(keep):
        x, y = (i % cols) * tw, (i // cols) * (th + 26)
        try:
            im = Image.open(io.BytesIO(fetch(r["thumbnail"] or r["url"], timeout=20, tries=2))).convert("RGB")
            im.thumbnail((tw - 6, th - 6))
            sheet.paste(im, (x + (tw - im.width) // 2, y + (th - im.height) // 2))
        except Exception as e:  # noqa: BLE001
            d.text((x + 10, y + 100), f"err {e}"[:40], fill=(255, 80, 80))
        d.text((x + 6, y + th + 4), f"#{i} {r['license']} {r['width']}x{r['height']} {(r['title'] or '')[:22]}",
               fill=(255, 255, 0))
    sp = os.path.join(args.outdir, f"{pre}_sheet.jpg")
    sheet.save(sp, quality=85)
    for i, r in enumerate(keep):
        print(i, r["license"], r["width"], r["height"], (r["title"] or "")[:60], "|", r["creator"])
    print("sheet:", sp)


def get(args):
    res = json.load(open(args.results))
    r = res[args.index]
    url = r["url"]
    if "upload.wikimedia.org" in (url or ""):
        url = url.split("?")[0]
    ow = r.get("width") or 0
    width = args.width if ow > args.width else (1920 if ow > 1920 else (1280 if ow > 1280 else 0))
    if r.get("source") == "wikimedia_commons" and width:
        # Wikimedia throttles original downloads; ask the API for a standard-size thumbnail URL
        # (it also handles TIFF/PNG sources, whose thumbnails have different names).
        q = {"action": "query", "format": "json", "titles": "File:" + r["title"], "prop": "imageinfo",
             "iiprop": "url", "iiurlwidth": str(width)}
        info = json.loads(fetch("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(q)))
        page = next(iter(info["query"]["pages"].values()))
        url = page["imageinfo"][0].get("thumburl") or url
    raw = fetch(url, timeout=60)
    os.makedirs(os.path.dirname(os.path.abspath(args.dest)), exist_ok=True)
    with open(args.dest, "wb") as f:
        f.write(raw)
    cpath = os.path.join(os.path.dirname(os.path.abspath(args.dest)), "credits.json")
    credits = json.load(open(cpath)) if os.path.exists(cpath) else {}
    credits[os.path.basename(args.dest)] = {k: r.get(k) for k in ("title", "creator", "license", "license_version",
                                                                 "foreign_landing_url", "source")}
    json.dump(credits, open(cpath, "w"), indent=1, ensure_ascii=False)
    print("saved", args.dest, len(raw), "bytes", r["license"], r["creator"])


def main():
    ap = argparse.ArgumentParser()
    sp = ap.add_subparsers(dest="cmd", required=True)
    s = sp.add_parser("search")
    s.add_argument("query"); s.add_argument("outdir")
    s.add_argument("--n", type=int, default=12)
    s.add_argument("--license", default="cc0,pdm")
    s.add_argument("--source", default="")
    s.add_argument("--aspect", default="")
    s.add_argument("--size", default="")
    s.add_argument("--prefix", default="")
    g = sp.add_parser("get")
    g.add_argument("results"); g.add_argument("index", type=int); g.add_argument("dest")
    g.add_argument("--width", type=int, default=3840, help="Wikimedia thumbnail width (standard steps)")
    a = ap.parse_args()
    search(a) if a.cmd == "search" else get(a)


if __name__ == "__main__":
    sys.exit(main())
