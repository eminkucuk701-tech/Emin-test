"""Folge 5 – country outlines (Natural Earth 1:50m, public domain) for the China and Germany map shots -> assets/img/map.json"""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
src = json.load(open(os.path.join(HERE, "work/ne/c50.geojson")))
BOXES = {"asia": (55, 5, 150, 58), "europe": (-12, 40, 30, 60)}
out = {k: [] for k in BOXES}
for f in src["features"]:
    p = f["properties"]; iso = p.get("ADM0_A3") or p.get("ISO_A3")
    g = f["geometry"]; polys = g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]
    for key, (x0, y0, x1, y1) in BOXES.items():
        rings = []
        for poly in polys:
            ring = poly[0]
            xs = [c[0] for c in ring]; ys = [c[1] for c in ring]
            if max(xs) < x0 or min(xs) > x1 or max(ys) < y0 or min(ys) > y1:
                continue
            if max(max(xs) - min(xs), max(ys) - min(ys)) < (1.2 if key == "asia" else 0.5):
                continue
            pts, last = [], None
            for x, y in ring:
                q = (round(x, 1), round(y, 1))
                if last is None or abs(q[0] - last[0]) + abs(q[1] - last[1]) > 0.15:
                    pts.append(q); last = q
            if len(pts) > 3:
                rings.append([v for q in pts for v in q])
        if rings:
            out[key].append({"iso": iso, "rings": rings})
json.dump(out, open(os.path.join(HERE, "assets/img/map.json"), "w"), separators=(",", ":"))
print({k: (len(v), sum(len(r) for c in v for r in c["rings"]) // 2) for k, v in out.items()},
      os.path.getsize(os.path.join(HERE, "assets/img/map.json")))
