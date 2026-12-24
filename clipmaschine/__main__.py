"""python -m clipmaschine            startet die Oberfläche im Browser
python -m clipmaschine run LINK   macht alles in der Konsole"""
import argparse
import os
import shutil
import sys
import webbrowser
from threading import Timer

from . import pipeline, posten
from .config import ClipError


def rng(s):
    def sec(x):
        t = 0.0
        for p in x.strip().split(":"):
            t = t * 60 + float(p)
        return t
    a, b = s.split("-")
    return [sec(a), sec(b)]


def main(argv=None):
    p = argparse.ArgumentParser(prog="clipmaschine", description="Macht aus langen Videos fertige TikTok-Clips.")
    sub = p.add_subparsers(dest="cmd")
    s = sub.add_parser("start", help="Oberfläche im Browser starten (Standard)")
    s.add_argument("--port", type=int, default=8787)
    s.add_argument("--kein-browser", action="store_true")
    for name, h in (("run", "Video komplett verarbeiten"), ("transkript", "nur Transkript erstellen (für eine eigene Analyse)")):
        r = sub.add_parser(name, help=h)
        r.add_argument("quelle")
        r.add_argument("--rechte", action="store_true", help="ich habe die Rechte bzw. die Erlaubnis für dieses Video")
        r.add_argument("--credit", default="", help="Creator markieren, z. B. @ardasaatci1")
        r.add_argument("--titel")
        r.add_argument("--sprache")
        r.add_argument("--clips", type=int, default=pipeline.MAX_CLIPS)
        r.add_argument("--abschnitt", type=rng, help="nur ein Teil, z. B. 5:00-15:00")
        r.add_argument("--analyse", help="fertige Analyse (JSON) statt Claude-API")
    w = sub.add_parser("weiter", help="unterbrochenen Auftrag fortsetzen")
    w.add_argument("id")
    w.add_argument("--analyse")
    posten.arguments(sub.add_parser("posten", help="fertige Opus-Clips mit Caption direkt auf TikTok einplanen"))
    sub.add_parser("check", help="Einrichtung prüfen")
    a = p.parse_args(argv)
    if a.cmd in ("run", "transkript", "weiter"):
        jid = a.id if a.cmd == "weiter" else pipeline.new_job(
            a.quelle, a.credit, a.sprache, a.clips, a.abschnitt, a.titel, a.rechte)["id"]
        print(f"Auftrag {jid}")
        j = pipeline.Run(jid, echo=True).go("transkript" if a.cmd == "transkript" else None, a.analyse)
        if j["status"] == "fehler":
            raise ClipError(f"{j['error']}\nFortsetzen: python -m clipmaschine weiter {jid}")
        print(j["output"] or pipeline.WORK / jid / "transcript.txt")
    elif a.cmd == "posten":
        posten.run(a)
    elif a.cmd == "check":
        check()
    else:
        import uvicorn
        port = getattr(a, "port", 8787)
        for t in ("ffmpeg", "ffprobe", "curl"):
            if not shutil.which(t):
                raise ClipError(f"{t} fehlt. Bitte installieren (siehe README).")
        url = f"http://127.0.0.1:{port}"
        print(f"Clip-Maschine läuft: {url}   (Beenden mit Strg+C)")
        if not getattr(a, "kein_browser", False):
            Timer(1.2, webbrowser.open, [url]).start()
        uvicorn.run("clipmaschine.server:app", host="127.0.0.1", port=port, log_level="warning")


def check():
    from .config import MODEL
    ok = True
    for t in ("ffmpeg", "ffprobe", "curl"):
        print(("ok    " if shutil.which(t) else "FEHLT ") + t)
        ok &= bool(shutil.which(t))
    k = bool(os.environ.get("ANTHROPIC_API_KEY") or os.environ.get("ANTHROPIC_AUTH_TOKEN"))
    print(("ok    " if k else "?     ") + f"Claude-Zugang ({MODEL})" + ("" if k else ": kein Schlüssel in der .env; ohne Zugang gibt es nur die Basis-Auswahl"))
    k = bool(os.environ.get("OPUS_API_KEY"))
    print(("ok    " if k else "fehlt ") + "OPUS_API_KEY" + ("" if k else ": YouTube-Links gehen nicht, Dateien und Drive/Dropbox schon"))
    if not ok:
        raise ClipError("Bitte die fehlenden Programme installieren (siehe README).")


if __name__ == "__main__":
    try:
        main()
    except ClipError as e:
        sys.exit(f"Fehler: {e}")
    except KeyboardInterrupt:
        sys.exit("\nAbgebrochen. Der Zwischenstand ist gespeichert.")
