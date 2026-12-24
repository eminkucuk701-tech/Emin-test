"""Video holen: Datei, Google Drive, Dropbox, Direktlink - oder YouTube & Co. über die offizielle Opus-Clip-API.

YouTube-Videos werden hier bewusst nicht selbst heruntergeladen (YouTube-Nutzungsbedingungen)."""
import json
import os
import re
import subprocess
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

from .config import OPUS_URL, ClipError

PLATFORMS = re.compile(r"(youtube\.com|youtu\.be|twitch\.tv|vimeo\.com|rumble\.com|facebook\.com|loom\.com)$")


def host(src):
    return (urllib.parse.urlparse(src).hostname or "").lower()


def is_platform(src):
    return bool(PLATFORMS.search(host(src)))


def title_of(src):
    """Titel und Kanal über die öffentliche oEmbed-Schnittstelle, sonst der Dateiname."""
    if "youtu" in host(src):
        try:
            u = "https://www.youtube.com/oembed?" + urllib.parse.urlencode({"url": src, "format": "json"})
            with urllib.request.urlopen(u, timeout=15) as r:
                d = json.load(r)
            return d.get("title") or "YouTube Video", d.get("author_name") or ""
        except (OSError, ValueError):
            return "YouTube Video", ""
    name = Path(urllib.parse.unquote(urllib.parse.urlparse(src).path if "://" in src else src)).stem
    return (name if name and name not in ("view", "uc", "source") else "Video"), ""


def _opus(method, path, key, body=None):
    req = urllib.request.Request(OPUS_URL + path, method=method, data=json.dumps(body).encode() if body else None,
                                 headers={"Authorization": f"Bearer {key}", "Accept": "application/json",
                                          "Content-Type": "application/json", "User-Agent": "clip-maschine/1.0"})
    for attempt in range(5):
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                return json.loads(r.read() or b"{}")
        except urllib.error.HTTPError as e:
            text = e.read().decode(errors="ignore")[:300]
            if e.code == 401:
                raise ClipError("Opus Clip lehnt den API-Schlüssel ab. Bitte OPUS_API_KEY in der .env prüfen.", e.code) from None
            if e.code == 403:
                raise ClipError(f"Opus Clip erlaubt das nicht (Guthaben oder Limit aufgebraucht?): {text}", e.code) from None
            if e.code != 429 and e.code < 500 or attempt == 4 or (method == "POST" and e.code != 429):
                raise ClipError(f"Opus Clip meldet Fehler {e.code}: {text}", e.code) from None
        except (urllib.error.URLError, TimeoutError) as e:
            # ein POST könnte trotz Abbruch angekommen sein und Guthaben gekostet haben: nicht wiederholen
            if attempt == 4 or method == "POST":
                raise ClipError(f"Opus Clip ist nicht erreichbar: {e}") from None
        time.sleep(5 * 2 ** attempt)


def import_platform(src, dst, state, save, log, lang=None, rng=None, poll=20, timeout=3 * 3600):
    key = os.environ.get("OPUS_API_KEY")
    if not key and not state.get("opus_project"):
        raise ClipError("Für YouTube-Links braucht die Clip-Maschine deinen Opus-Clip-API-Schlüssel (OPUS_API_KEY in der "
                        "Datei .env). Ohne Schlüssel: Videodatei hochladen oder einen Google-Drive-/Dropbox-Link nutzen.")
    if not state.get("opus_project"):
        cur = {"skipCurate": True}
        if rng:
            cur["range"] = {"startSec": rng[0], **({"endSec": rng[1]} if rng[1] else {})}
        body = {"videoUrl": src, "curationPref": cur,
                "renderPref": {"layoutAspectRatio": "landscape", "enableCaption": False, "enableEmoji": False}}
        if lang:
            body["importPref"] = {"sourceLang": lang}
        r = _opus("POST", "/api/clip-projects", key, body)
        pid = r.get("projectId") or r.get("id")
        if not pid:
            raise ClipError("Opus Clip hat keine Projektnummer zurückgegeben.")
        state["opus_project"] = pid                 # sofort merken: beim Fortsetzen kostet es kein zweites Mal
        save()
    q = urllib.parse.urlencode({"q": "findByProjectId", "projectId": state["opus_project"], "pageNum": 1, "pageSize": 10})
    t = time.time()
    while True:
        r = _opus("GET", f"/api/exportable-clips?{q}", key)
        clips = r if isinstance(r, list) else r.get("data") or r.get("clips") or []
        ready = [c for c in clips if c.get("uriForExport")]
        if ready:
            best = max(ready, key=lambda c: c.get("durationMs") or 0)
            download(best["uriForExport"], dst, log)
            return
        if time.time() - t > timeout:
            raise ClipError("Opus Clip ist nach 3 Stunden noch nicht fertig. Später auf „Fortsetzen“ klicken.")
        log(f"Opus Clip importiert das Video … ({int(time.time() - t) // 60} min)")
        time.sleep(poll)


def download(url, dst, log):
    log("Video wird geladen …")
    tmp = dst.with_suffix(".part")
    p = subprocess.run(["curl", "-fL", "-sS", "--proto", "=http,https", "--proto-redir", "=http,https", "--retry", "3",
                        "-o", str(tmp), "--", url], capture_output=True, text=True)
    if p.returncode:
        raise ClipError(f"Download fehlgeschlagen: {p.stderr.strip()[-200:]}")
    tmp.replace(dst)


def fetch(src, work, state, save, log, lang=None, rng=None):
    """Gibt den Pfad zur Videodatei zurück."""
    dst = work / "source.mp4"
    if dst.exists():
        return dst
    if not re.match(r"https?://", src):
        p = Path(src).expanduser().resolve()
        if not p.is_file():
            raise ClipError(f"Datei nicht gefunden: {p}")
        return p
    if is_platform(src):
        import_platform(src, dst, state, save, log, lang, rng)
    elif "drive.google.com" in host(src) or "docs.google.com" in host(src):
        import gdown
        m = re.search(r"/d/([\w-]{10,})|[?&]id=([\w-]{10,})", src)
        if not m:
            raise ClipError("Google Drive: bitte den Link zur einzelnen Videodatei nehmen, nicht zum Ordner.")
        log("Video wird von Google Drive geladen …")
        try:
            ok = gdown.download(id=m[1] or m[2], output=str(dst) + ".part", quiet=True)
        except Exception:                            # gdown wirft je nach Fall sehr verschiedene Fehler
            ok = None
        if not ok:
            raise ClipError("Google Drive: Download fehlgeschlagen. Ist die Datei für „Jeder mit dem Link“ freigegeben?")
        Path(str(dst) + ".part").replace(dst)
    else:
        if "dropbox.com" in host(src):
            src = re.sub(r"([?&])dl=0", r"\1dl=1", src)
            if "dl=1" not in src:
                src += ("&" if "?" in src else "?") + "dl=1"
        download(src, dst, log)
    return dst
