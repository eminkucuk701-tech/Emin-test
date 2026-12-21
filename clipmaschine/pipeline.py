"""Ablauf mit gespeicherten Zwischenständen: jeder Schritt wird nach einem Abbruch übersprungen, wenn er fertig ist."""
import hashlib
import json
import os
import pickle
import re
import shutil
import threading
import time
import uuid
from concurrent.futures import ThreadPoolExecutor

from . import analyze, export, ingest, media, quality, render, transcribe
from .config import MAX_CLIPS, MIN_SCORE, WORK, ClipError
from .cut import Loudness, fit

STAGES = {"import": (0, 12), "transkript": (12, 40), "analyse": (40, 50), "clips": (50, 97), "export": (97, 100)}


def dump(path, obj):
    tmp = path.with_name(f".{path.name}.{os.getpid()}.{threading.get_ident()}")
    tmp.write_text(json.dumps(obj, ensure_ascii=False, indent=1), encoding="utf-8")
    tmp.replace(path)


def new_job(source, credit="", lang=None, count=MAX_CLIPS, rng=None, title=None, rights=False):
    if not rights:
        raise ClipError("Bitte bestätige zuerst, dass du die Rechte oder die Erlaubnis für dieses Video hast.")
    source = source.strip()
    if not source:
        raise ClipError("Bitte einen Link einfügen oder eine Datei auswählen.")
    if rng and not 0 <= rng[0] < (rng[1] or 1e9):
        raise ClipError("Der Abschnitt ist ungültig: Das Ende muss nach dem Anfang liegen.")
    jid = time.strftime("%Y%m%d-%H%M%S-") + uuid.uuid4().hex[:4]
    (WORK / jid).mkdir(parents=True)
    job = {"id": jid, "source": source, "title": title or "", "channel": "", "credit": credit.strip(), "lang": lang or None,
           "count": min(max(int(count), 1), 15), "range": rng, "status": "wartet", "progress": 0, "message": "Wartet …",
           "stage": "import", "found": 0, "clips": [], "created": time.time(), "error": None, "output": None, "mode": None,
           "rights_confirmed": True}
    dump(WORK / jid / "job.json", job)
    return job


def load(jid):
    if not re.fullmatch(r"[\w-]+", jid) or not (WORK / jid / "job.json").exists():
        raise ClipError("Dieser Auftrag existiert nicht.")
    return json.loads((WORK / jid / "job.json").read_text(encoding="utf-8"))


def beating(jid):
    """Arbeitet gerade ein Prozess an diesem Auftrag? Er berührt dafür alle paar Sekunden eine Datei."""
    try:
        return time.time() - (WORK / jid / "alive").stat().st_mtime < 20
    except OSError:
        return False


class Run:
    def __init__(self, jid, echo=False):
        self.dir, self.job, self.lock, self.echo = WORK / jid, load(jid), threading.RLock(), echo

    def save(self):
        with self.lock:
            dump(self.dir / "job.json", self.job)

    def step(self, stage, part, msg):
        a, b = STAGES[stage]
        with self.lock:
            j = self.job
            j["stage"], j["progress"] = stage, max(j["progress"], round(a + (b - a) * min(1, part), 1))
            if self.echo and msg != j["message"]:
                print(f"[{j['progress']:5.1f} %] {msg}", flush=True)
            j["message"] = msg
            self.save()

    def go(self, stop_after=None, analysis=None):
        j = self.job
        for _ in range(22):                     # nach einem harten Abbruch verfällt das Lebenszeichen nach 20 s
            if not beating(j["id"]):
                break
            time.sleep(1)
        else:
            raise ClipError("Dieser Auftrag läuft schon in einem anderen Fenster.")
        j.update(status="läuft", error=None, progress=0)
        self.save()
        stop = threading.Event()

        def beat():
            while not stop.is_set():
                (self.dir / "alive").touch()
                stop.wait(5)
        pulse = threading.Thread(target=beat, daemon=True)
        pulse.start()
        try:
            self._go(stop_after, analysis)
        except ClipError as e:
            j.update(status="fehler", error=str(e), message=str(e))
        except Exception as e:
            j.update(status="fehler", error=f"Unerwarteter Fehler: {type(e).__name__}: {e}", message="Unerwarteter Fehler")
            self.save()
            raise
        finally:
            stop.set()
            pulse.join()
            (self.dir / "alive").unlink(missing_ok=True)
            self.save()
        return j

    # ---------------------------------------------------------------- Schritte
    def _source(self):
        j = self.job
        if not j["title"]:
            j["title"], j["channel"] = ingest.title_of(j["source"])
        self.step("import", 0, "Video wird geholt …")
        need = 3 * 1024 ** 3
        if shutil.disk_usage(self.dir).free < need:
            raise ClipError("Zu wenig freier Speicherplatz (mindestens 3 GB nötig).")
        src = ingest.fetch(j["source"], self.dir, j, self.save, lambda m: self.step("import", .3, m), j["lang"], j["range"])
        info = media.probe(src)
        if not info.acodec:
            raise ClipError("Das Video hat keine Tonspur. Ohne Sprache kann ich keine Momente auswählen.")
        if info.duration < 32:
            raise ClipError("Das Video ist kürzer als 32 Sekunden. Daraus lassen sich keine Clips schneiden.")
        # Opus liefert bei einem Abschnitt nur diesen: Zeitstempel im Originalvideo entsprechend verschieben
        j["offset"] = j["range"][0] if j["range"] and ingest.is_platform(j["source"]) else 0
        if "crop" not in j:
            j["crop"] = list(media.letterbox(src, info))
        j["duration"], j["size"] = round(info.duration, 1), [info.w, info.h]
        self.step("import", 1, f"Video da: {info.w}x{info.h}, {info.duration / 60:.1f} Minuten")
        return src

    def _transcript(self, pcm):
        f = self.dir / "transcript.json"
        if f.exists():
            return json.loads(f.read_text(encoding="utf-8"))
        self.step("transkript", 0, "Sprache wird erkannt …")
        tr = transcribe.transcribe(pcm, self.job["lang"], lambda p: self.step("transkript", p, f"Sprache wird erkannt … {p:.0%}"))
        r = self.job["range"]
        if r and not self.job["offset"]:                  # eigene Datei: nur den gewünschten Abschnitt berücksichtigen
            w = [x for x in tr["words"] if r[0] <= x["s"] and x["e"] <= (r[1] or 1e9)]
            if not w:
                raise ClipError("Im gewählten Abschnitt wird nicht gesprochen.")
            tr["words"], tr["lines"] = w, transcribe.lines_of(w, pcm)
        dump(f, tr)
        (self.dir / "transcript.txt").write_text(transcribe.as_text(tr) + "\n", encoding="utf-8")
        return tr

    def _analysis(self, tr, given):
        f = self.dir / "analysis.json"
        if given:
            try:
                an = analyze.Analysis.model_validate_json(open(given, encoding="utf-8").read())
            except ValueError as e:
                raise ClipError(f"Die Analyse-Datei passt nicht zum erwarteten Aufbau: {e}") from None
            f.write_text(an.model_dump_json(indent=1), encoding="utf-8")
            (self.dir / "ranking.json").unlink(missing_ok=True)
            shutil.rmtree(self.dir / "clips", ignore_errors=True)
            self.job["mode"] = "KI"
            return an
        if f.exists():
            return analyze.Analysis.model_validate_json(f.read_text(encoding="utf-8"))
        self.step("analyse", .1, "Die KI liest das ganze Video und sucht die stärksten Momente …")
        an = analyze.with_claude(tr, self.job["title"], self.job["count"], lambda m: self.step("analyse", .7, m))
        self.job["mode"] = "KI" if an else "Basis"
        if an is None:
            self.step("analyse", .5, "Kein Claude-Zugang eingerichtet: einfache Basis-Auswahl ohne Inhaltsverständnis")
            return analyze.heuristic(tr)                   # nicht speichern: mit Schlüssel später neu analysieren
        f.write_text(an.model_dump_json(indent=1), encoding="utf-8")
        return an

    def _go(self, stop_after, given):
        j = self.job
        src = self._source()
        pcm = media.audio(src)
        tr = self._transcript(pcm)
        j["language"] = tr["language"]
        self.step("transkript", 1, f"Transkript fertig: {len(tr['words'])} Wörter, Sprache {tr['language']}")
        if stop_after == "transkript":
            j["status"], j["message"] = "transkript fertig", "Transkript fertig, wartet auf die Analyse"
            return
        loud = Loudness(pcm)
        del pcm
        an = self._analysis(tr, given)
        ranking = analyze.rank(an, tr, loud, j["duration"], j["count"], MIN_SCORE if j["mode"] == "KI" else 0)
        dump(self.dir / "ranking.json", ranking)
        pick = [m for m in ranking if m["status"] == "ausgewählt"]
        spare = [m for m in ranking if m["status"] == "Reserve"]
        j["found"] = len(pick)
        self.step("analyse", 1, f"{len(ranking)} Momente bewertet, {len(pick)} ausgewählt")

        part = {}

        def one(m):
            key = f"{m['start']:.2f}"

            def prog(p, msg):
                part[key] = p
                self.step("clips", sum(part.values()) / max(len(pick), len(part)), msg)
            return self._clip(src, tr, loud, m, prog)
        good, bad = [], []
        workers = int(os.environ.get("CLIP_JOBS", "2" if (os.cpu_count() or 2) >= 4 else "1"))
        with ThreadPoolExecutor(workers) as ex:
            todo = pick
            while todo:
                for r in ex.map(one, todo):
                    (bad if r["failed"] else good).append(r)
                todo, spare = spare[:len(pick) - len(good)], spare[len(pick) - len(good):]
        good.sort(key=lambda r: -r["moment"]["score"])
        if not good:
            why = "; ".join(sorted({r["quality"][k]["hinweis"] for r in bad for k in r["failed"]}))
            raise ClipError(f"Kein Clip hat die Qualitätskontrolle bestanden: {why}")
        self.step("export", .2, "Clips werden gespeichert …")
        d, info = export.write(j, good, ranking, bad)
        (self.dir / "clips.zip").unlink(missing_ok=True)
        j.update(status="fertig", output=str(d), clips=info["clips"], rejected=info["aussortiert"], finished=time.time())
        self.step("export", 1, f"Fertig: {len(good)} Clip{'s' * (len(good) != 1)}" + (f", {len(bad)} aussortiert" if bad else ""))

    def _clip(self, src, tr, loud, m, prog):
        # Kennung enthält Texte und Schnitt: nach einer neuen Analyse wird kein alter Clip wiederverwendet
        sig = hashlib.sha1(json.dumps({k: v for k, v in m.items() if k != "status"}, sort_keys=True).encode()).hexdigest()[:8]
        d = self.dir / "clips" / f"{m['start']:.2f}-{m['end']:.2f}-{sig}"
        d.mkdir(parents=True, exist_ok=True)
        done = d / "result.json"
        name = f"„{m['titel']}“"
        if done.exists():
            prog(1, f"{name} war schon fertig")
            return json.loads(done.read_text(encoding="utf-8"))
        lines, words, dur = tr["lines"], tr["words"], self.job["duration"]
        opts, best = {"tight": False, "shift": 0.0, "hook": True}, None
        a, b = m["a"], m["b"]
        for n in range(1, 4):
            f = fit(lines, words, a, b, loud, dur, tight=opts["tight"]) or fit(lines, words, a, b, loud, dur, tight=True)
            if f is None:
                break
            m = {**m, "a": f[0], "b": f[1], "wi": f[2], "wj": f[3], "start": f[4].keep[0][0], "end": f[4].keep[-1][1]}
            tl = f[4]
            pk = d / f"vision-{m['start']:.2f}-{m['end']:.2f}.pkl"
            prog(.05, f"{name}: Gesichter und Sprecher werden erkannt …")
            if pk.exists():
                vis = pickle.loads(pk.read_bytes())
            else:
                vis = render.analyse(src, self.job["crop"], tl)
                pk.write_bytes(pickle.dumps(vis))
            out = d / f"versuch{n}.mp4"
            rep = render.render(src, self.job["crop"], m, words[m["wi"]:m["wj"]], tl, vis, out, d, opts,
                                lambda p: prog(.35 + .45 * p, f"{name}: wird geschnitten … {p:.0%}"))
            prog(.85, f"{name}: Qualitätskontrolle …")
            q = quality.check(out, rep, m, lines, words, tl, tr["language"])
            bad = quality.failed(q)
            r = {"moment": m, "file": str(out), "cover": str(out.with_suffix(".jpg")), "report": rep, "quality": q,
                 "failed": bad, "tries": n}
            if best is None or len(bad) < len(best["failed"]):
                best = r
            if not bad:
                break
            # passende Verbesserung wählen; gibt es keine, ist ein weiterer Versuch zwecklos
            change = False
            if "untertitel_synchron" in bad and abs(q["_versatz"]) > 0.05:
                opts["shift"] -= q["_versatz"]
                change = True
            if "lautstaerke" in bad and q["_spitze"] > -0.3:     # AAC erzeugt manchmal Spitzen: Begrenzer tiefer setzen
                opts["ceiling"] = opts.get("ceiling", 0.78) * 10 ** (-(q["_spitze"] + 1.5) / 20)
                change = True
            if "laenge" in bad and not opts["tight"]:
                opts["tight"] = change = True
            if "einstieg" in bad and m["bewertung"]["hook"] >= 5 and a < b:
                a, change = m["a"] + 1, True
            if "schnitt_sauber" in bad:
                if m["b"] > m["a"] and fit(lines, words, m["a"], m["b"] - 1, loud, dur):
                    a, b, change = m["a"], m["b"] - 1, True
            if not change:
                break
            prog(.35, f"{name}: wird verbessert ({', '.join(q[k]['hinweis'] for k in bad)}) …")
        if best is None:
            raise ClipError(f"{name} ließ sich nicht schneiden.")
        dump(done, best)
        prog(1, f"{name}: {'fertig' if not best['failed'] else 'aussortiert'}")
        return best
