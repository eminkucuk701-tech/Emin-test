"""OUTPUT/<Video>/ mit Clips, captions.txt, clip_metadata.json und Covern."""
import json
import re
import shutil
import zipfile

from .analyze import LABELS
from .config import OUTPUT


def slug(title):
    s = re.sub(r"[^\w\-]+", "_", title, flags=re.UNICODE).strip("_")[:70]
    return s or "Video"


def stamp(t):
    t = int(round(t))
    return f"{t//3600:02d}:{t//60%60:02d}:{t%60:02d}"


def post_text(m, credit):
    return m["caption"].strip() + (f"\n\n🎥 {credit.strip()}" if credit.strip() else "")


def write(job, clips, ranking, rejected):
    base = OUTPUT / slug(job["title"])
    d, k = base, 2
    while d.exists() and (d / ".job").exists() and (d / ".job").read_text() != job["id"]:
        d, k = base.with_name(f"{base.name}_{k}"), k + 1
    d.mkdir(parents=True, exist_ok=True)
    (d / ".job").write_text(job["id"])
    for old in [*d.glob("clip_*.mp4"), *(d / "thumbnail_covers").glob("clip_*.jpg")]:
        old.unlink()
    (d / "thumbnail_covers").mkdir(exist_ok=True)
    meta, txt = [], []
    for n, c in enumerate(clips, 1):
        m, name = c["moment"], f"clip_{n:02d}"
        shutil.copyfile(c["file"], d / f"{name}.mp4")
        shutil.copyfile(c["cover"], d / "thumbnail_covers" / f"{name}.jpg")
        off = job.get("offset", 0)
        e = {"datei": f"{name}.mp4", "cover": f"thumbnail_covers/{name}.jpg", "titel": m["titel"],
             "caption": post_text(m, job["credit"]), "hashtags": ["#" + t for t in m["hashtags"]],
             "score": m["score"], "bewertung": {LABELS[k]: v for k, v in m["bewertung"].items()},
             "art": m["art"], "thema": m["thema"], "begruendung": m["begruendung"], "dauer": c["report"]["dauer"],
             "start": round(m["start"] + off, 2), "ende": round(m["end"] + off, 2),
             "zeitstempel": f"{stamp(m['start'] + off)} – {stamp(m['end'] + off)}",
             "qualitaet": {k: v for k, v in c["quality"].items() if not k.startswith("_")},
             "bearbeitung": {k: v for k, v in c["report"].items() if k != "woerter"}, "versuche": c["tries"]}
        meta.append(e)
        txt.append(f"CLIP {n:02d}\n\nTitel:\n{e['titel']}\n\nCaption:\n{e['caption']}\n\nHashtags:\n{' '.join(e['hashtags'])}\n\n"
                   f"Viral-Potenzial:\n{e['score']}/100\n\nZeitstempel im Originalvideo:\n{e['zeitstempel']}\n")
    (d / "captions.txt").write_text(("\n" + "-" * 40 + "\n\n").join(txt), encoding="utf-8")
    info = {"video": job["title"], "quelle": job["source"], "sprache": job.get("language"), "auswahl": job["mode"],
            "hinweis": "Der Score ist eine interne Einschätzung und keine Vorhersage der Reichweite.", "clips": meta,
            "aussortiert": [{"titel": r["moment"]["titel"], "score": r["moment"]["score"],
                             "gruende": [r["quality"][k]["hinweis"] for k in r["failed"]]} for r in rejected],
            "rangliste": [{"titel": m["titel"], "score": m["score"], "status": m["status"], "thema": m["thema"],
                           "zeit": f"{stamp(m['start'] + job.get('offset', 0))}" if "start" in m else None} for m in ranking]}
    (d / "clip_metadata.json").write_text(json.dumps(info, ensure_ascii=False, indent=2), encoding="utf-8")
    return d, info


def make_zip(d, dst):
    tmp = dst.with_suffix(".part")
    with zipfile.ZipFile(tmp, "w", zipfile.ZIP_STORED) as z:
        for p in sorted(d.rglob("*")):
            if p.is_file() and p.name != ".job":
                z.write(p, f"{d.name}/{p.relative_to(d)}")
    tmp.replace(dst)
    return dst
