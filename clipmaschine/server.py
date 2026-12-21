"""Lokale Weboberfläche. Aufträge laufen nacheinander, jeder in einem eigenen Prozess."""
import os
import re
import shutil
import subprocess
import sys
import threading
import time
from pathlib import Path
from urllib.parse import urlparse

from fastapi import FastAPI, File, Form, Request, UploadFile
from fastapi.responses import FileResponse, HTMLResponse, JSONResponse
from pydantic import BaseModel
from starlette.concurrency import run_in_threadpool
from starlette.middleware.trustedhost import TrustedHostMiddleware

from . import export, pipeline
from .config import MAX_CLIPS, OUTPUT, ROOT, WORK, ClipError

app = FastAPI(title="Clip-Maschine", docs_url=None, redoc_url=None, openapi_url=None)
app.add_middleware(TrustedHostMiddleware, allowed_hosts=["127.0.0.1", "localhost"])
STATIC = Path(__file__).parent / "static"
VIDEO = {".mp4", ".mov", ".mkv", ".webm", ".m4v", ".avi"}
LOCK = threading.Lock()
PROC: dict[str, subprocess.Popen] = {}


@app.middleware("http")
async def same_origin(request: Request, call_next):
    """Andere Webseiten dürfen keine Aufträge auf diesem Rechner starten."""
    o = request.headers.get("origin")
    if request.method != "GET" and o and urlparse(o).netloc != request.headers.get("host"):
        return JSONResponse({"error": "Nicht erlaubt."}, 403)
    return await call_next(request)


@app.exception_handler(ClipError)
async def clip_error(_, e):
    return JSONResponse({"error": str(e)}, 400)


def jobs():
    out = []
    for p in sorted(WORK.glob("*/job.json"), reverse=True):
        try:
            out.append(pipeline.load(p.parent.name))
        except (ValueError, ClipError):
            continue
    return out


def alive(jid):
    p = PROC.get(jid)
    return p is not None and p.poll() is None


def worker():
    while True:
        with LOCK:
            if not any(p.poll() is None for p in PROC.values()):
                wait = [j for j in jobs() if j["status"] == "wartet"]
                if wait:
                    j = min(wait, key=lambda j: j.get("queued", j["created"]))
                    log = open(WORK / j["id"] / "log.txt", "ab")
                    PROC[j["id"]] = subprocess.Popen([sys.executable, "-m", "clipmaschine", "weiter", j["id"]],
                                                     cwd=ROOT, stdout=log, stderr=log)
                    log.close()
        time.sleep(1)


def view(j):
    """Zustand für die Oberfläche; ein Auftrag ohne laufenden Prozess gilt als unterbrochen."""
    if j["status"] == "läuft" and not alive(j["id"]) and not pipeline.beating(j["id"]):
        j = {**j, "status": "unterbrochen", "message": "Unterbrochen. Der Zwischenstand ist gespeichert."}
    keep = ("id", "source", "title", "channel", "credit", "status", "progress", "message", "stage", "found", "clips", "rejected",
            "error", "output", "mode", "duration", "created")
    return {k: j.get(k) for k in keep}


class NewJob(BaseModel):
    url: str
    credit: str = ""
    lang: str = ""
    count: int = MAX_CLIPS
    start: float | None = None
    end: float | None = None
    rights: bool = False


@app.get("/", response_class=HTMLResponse)
def index():
    return FileResponse(STATIC / "index.html", headers={"Cache-Control": "no-cache"})


@app.get("/static/{name}")
def static(name: str):
    p = {"app.js": STATIC / "app.js", "style.css": STATIC / "style.css",
         "font.ttf": Path(__file__).parent / "assets" / "Poppins-ExtraBold.ttf"}.get(name)
    return FileResponse(p, headers={"Cache-Control": "no-cache"}) if p else JSONResponse({"error": "Nicht gefunden"}, 404)


@app.get("/api/status")
def status():
    return {"ki": bool(os.environ.get("ANTHROPIC_API_KEY") or os.environ.get("ANTHROPIC_AUTH_TOKEN")
                       or (Path.home() / ".config" / "anthropic").exists()),
            "opus": bool(os.environ.get("OPUS_API_KEY")), "ordner": str(OUTPUT)}


@app.get("/api/jobs")
def list_jobs():
    return [view(j) for j in jobs()[:30]]


@app.post("/api/jobs")
def create(n: NewJob):
    if not re.match(r"https?://\S+$", n.url.strip()):
        raise ClipError("Das ist kein gültiger Link. Er muss mit https:// beginnen.")
    rng = None
    if n.start is not None or n.end is not None:
        rng = [n.start or 0.0, n.end]
    from .ingest import is_platform
    if is_platform(n.url) and not os.environ.get("OPUS_API_KEY"):
        raise ClipError("Für YouTube-Links fehlt noch der Opus-Clip-API-Schlüssel (OPUS_API_KEY in der Datei .env, siehe README). "
                        "Ohne Schlüssel kannst du die Videodatei hochladen oder einen Google-Drive-/Dropbox-Link einfügen.")
    return view(pipeline.new_job(n.url, n.credit, n.lang, n.count, rng, rights=n.rights))


@app.post("/api/upload")
async def upload(file: UploadFile = File(...), credit: str = Form(""), lang: str = Form(""), count: int = Form(MAX_CLIPS),
                 rights: bool = Form(False)):
    ext = Path(file.filename or "").suffix.lower()
    if ext not in VIDEO:
        raise ClipError("Bitte eine Videodatei auswählen (mp4, mov, mkv, webm).")
    job = pipeline.new_job("upload", credit, lang, count, None, Path(file.filename).stem, rights)
    # erst nach dem vollständigen Hochladen in die Warteschlange
    job.update(status="lädt hoch", message="Datei wird übernommen …")
    d = WORK / job["id"]
    pipeline.dump(d / "job.json", job)

    def copy():
        with open(d / "source.part", "wb") as f:
            shutil.copyfileobj(file.file, f, 1 << 22)
        (d / "source.part").replace(d / "source.mp4")
    try:
        await run_in_threadpool(copy)
    except OSError as e:
        shutil.rmtree(d, ignore_errors=True)
        raise ClipError(f"Die Datei konnte nicht gespeichert werden: {e.strerror}") from None
    job.update(source=f"Datei: {Path(file.filename).name}", status="wartet", message="Wartet …")
    pipeline.dump(d / "job.json", job)
    return view(job)


@app.get("/api/jobs/{jid}")
def get(jid: str):
    return view(pipeline.load(jid))


@app.post("/api/jobs/{jid}/resume")
def resume(jid: str):
    with LOCK:
        j = pipeline.load(jid)
        if alive(jid) or pipeline.beating(jid):
            raise ClipError("Der Auftrag läuft noch.")
        j.update(status="wartet", message="Wartet …", error=None, queued=time.time())
        pipeline.dump(WORK / jid / "job.json", j)
    return view(j)


@app.post("/api/jobs/{jid}/stop")
def stop(jid: str):
    with LOCK:
        j = pipeline.load(jid)
        if alive(jid):
            PROC[jid].terminate()
            try:
                PROC[jid].wait(10)
            except subprocess.TimeoutExpired:
                PROC[jid].kill()
                PROC[jid].wait()
            (WORK / jid / "alive").unlink(missing_ok=True)
            j = pipeline.load(jid)
        elif pipeline.beating(jid):
            raise ClipError("Dieser Auftrag läuft in einem anderen Fenster. Bitte dort mit Strg+C beenden.")
        if j["status"] in ("läuft", "wartet"):
            j.update(status="unterbrochen", message="Angehalten. Der Zwischenstand ist gespeichert.")
            pipeline.dump(WORK / jid / "job.json", j)
    return view(j)


def _out(jid):
    j = pipeline.load(jid)
    if not j.get("output") or not Path(j["output"]).is_dir():
        raise ClipError("Für diesen Auftrag gibt es noch keine fertigen Clips.")
    return Path(j["output"])


@app.get("/api/jobs/{jid}/zip")
def zipped(jid: str):
    d = _out(jid)
    z = WORK / jid / "clips.zip"
    if not z.exists():
        export.make_zip(d, z)
    return FileResponse(z, filename=f"{d.name}.zip")


@app.get("/api/jobs/{jid}/file/{name}")
def file(jid: str, name: str, dl: bool = False):
    d = _out(jid)
    if not re.fullmatch(r"clip_\d\d\.(mp4|jpg)|captions\.txt|clip_metadata\.json", name):
        raise ClipError("Datei nicht gefunden.")
    p = d / "thumbnail_covers" / name if name.endswith(".jpg") else d / name
    if not p.exists():
        raise ClipError("Datei nicht gefunden.")
    return FileResponse(p, filename=f"{d.name}_{name}" if dl else None)


threading.Thread(target=worker, daemon=True).start()
