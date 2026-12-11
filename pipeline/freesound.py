"""Search Freesound (CC0 only) and download HQ previews.

The cloud proxy injects the API token for freesound.org, so no key is needed here.
Usage: python3 freesound.py "query" outdir [--n 3] [--max 4] [--min 0] [--sort rating_desc]
Prints id, name, duration, file for every downloaded sound.
"""
import argparse, json, os, re, urllib.parse, urllib.request

ap = argparse.ArgumentParser()
ap.add_argument("query"); ap.add_argument("outdir")
ap.add_argument("--n", type=int, default=3)
ap.add_argument("--max", type=float, default=4.0)
ap.add_argument("--min", type=float, default=0.0)
ap.add_argument("--sort", default="rating_desc")
ap.add_argument("--prefix", default="")
a = ap.parse_args()
os.makedirs(a.outdir, exist_ok=True)
flt = f'license:"Creative Commons 0" duration:[{a.min} TO {a.max}]'
q = urllib.parse.urlencode({"query": a.query, "filter": flt, "sort": a.sort,
                            "fields": "id,name,duration,previews,num_downloads,avg_rating", "page_size": a.n})
UA = {"User-Agent": "curl/8.5.0"}   # the proxy refuses the default Python-urllib agent (403)
data = json.load(urllib.request.urlopen(urllib.request.Request(f"https://freesound.org/apiv2/search/text/?{q}", headers=UA)))
for r in data["results"]:
    url = r["previews"]["preview-hq-mp3"]
    slug = re.sub(r"[^a-z0-9]+", "_", r["name"].lower())[:40].strip("_")
    fn = os.path.join(a.outdir, f"{a.prefix}{r['id']}_{slug}.mp3")
    if not os.path.exists(fn):
        open(fn, "wb").write(urllib.request.urlopen(urllib.request.Request(url, headers=UA)).read())
    print(f"{r['id']}\t{r['duration']:.2f}s\tdl={r['num_downloads']}\t{r['name']}\t{fn}")
