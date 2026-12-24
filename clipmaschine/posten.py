"""Fertige Opus-Clips mit Caption und Hashtags direkt auf TikTok bringen (offizielle Opus-Clip-API).

Die Texte stehen in videos/captions/<Projekt>.md, der Stand jedes Posts in videos/posts/<Projekt>.json.
Ohne --ja wird nur der Plan gezeigt. Jeder Clip geht höchstens einmal raus: Der Eintrag wird vor dem Senden
gespeichert, und was unklar endet, wird nicht wiederholt."""
import json
import re
import time
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

from .config import ROOT, ClipError
from .ingest import _opus

CAPTIONS, POSTS = ROOT / "videos" / "captions", ROOT / "videos" / "posts"
TZ = ZoneInfo("Europe/Berlin")
BEST = ["10:00", "12:00", "18:00", "16:00", "20:00", "14:00"]     # beste Zeiten des Kontos zuerst
LIMIT = 15                                                         # TikTok über Opus Clip: 15 Posts pro Tag
LEAD = timedelta(minutes=5)
BLOCK = re.compile(r"^\*\*(\d+)\. (.+?)\*\* \((?:Clip ([\w-]+), )?.*?\)\n+```\n(.*?)\n```", re.M | re.S)


def arguments(p):
    p.add_argument("projekt", help="Opus-Projektnummer, z. B. P3122400BZ0X")
    p.add_argument("--ja", action="store_true", help="Freigabe: alle gezeigten Clips wirklich einplanen")
    p.add_argument("--rechte", action="store_true", help="der Creator hat die Clips erlaubt")
    p.add_argument("--credit", help="Markierung in allen Captions ersetzen, z. B. @rohatce")
    p.add_argument("--nur", type=numbers, help="nur diese Nummern, z. B. 1-5,8")
    p.add_argument("--ohne", type=numbers, default=set(), help="diese Nummern weglassen")
    p.add_argument("--pro-tag", type=int, help="Posts pro Tag, höchstens 15 (Standard 4, bei --sofort 12)")
    p.add_argument("--sofort", action="store_true", help="gleich anfangen, in kurzem Abstand")
    p.add_argument("--abstand", type=int, default=15, help="Minuten zwischen zwei Clips bei --sofort (mindestens 1, Standard 15)")
    p.add_argument("--status", action="store_true", help="nur den gespeicherten Stand zeigen")
    p.add_argument("--absagen", action="store_true", help="alle noch nicht geposteten Clips dieses Projekts absagen")


def numbers(s):
    out = set()
    for part in s.split(","):
        a, _, b = part.partition("-")
        out |= set(range(int(a), int(b or a) + 1))
    return out


def read_captions(pid, credit=None):
    path = CAPTIONS / f"{pid}.md"
    if not re.fullmatch(r"\w+", pid) or not path.exists():
        raise ClipError(f"Für {pid} gibt es noch keine Captions ({path.name} fehlt).")
    clips = [{"n": int(n), "titel": t, "clip": c, "text": x} for n, t, c, x in BLOCK.findall(path.read_text(encoding="utf-8"))]
    if not clips:
        raise ClipError(f"In {path.name} steht kein lesbarer Clip.")
    for c in clips:
        if credit:
            c["text"] = re.sub(r"^🎥 .*$", lambda _: "🎥 " + credit, c["text"], flags=re.M)
        if not c["clip"]:
            raise ClipError(f"Clip {c['n']} in {path.name} hat keine Opus-Clipnummer.")
        if not re.search(r"^🎥 .*@[\w.]+", c["text"], re.M):
            raise ClipError(f"Clip {c['n']}: Der Creator ist nicht mit @ markiert. Mit --credit @name nachtragen.")
        if len(c["text"]) > 2200:
            raise ClipError(f"Clip {c['n']}: Die Caption ist zu lang für TikTok.")
    if len({c["clip"] for c in clips}) != len(clips):
        raise ClipError(f"In {path.name} steht ein Clip doppelt.")
    return clips


def load(pid):
    path = POSTS / f"{pid}.json"
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else {}


def save(pid, state):
    POSTS.mkdir(parents=True, exist_ok=True)
    tmp = POSTS / f"{pid}.tmp"
    tmp.write_text(json.dumps(state, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    tmp.replace(POSTS / f"{pid}.json")


def booked():
    """Zeiten aller schon eingeplanten Posts, auch aus anderen Projekten."""
    out = []
    for f in POSTS.glob("*.json"):
        out += [datetime.fromisoformat(e["zeit"]) for e in json.loads(f.read_text(encoding="utf-8")).values()
                if e["status"] in ("geplant", "unklar")]
    return out


def slots(count, per_day, now, taken, at_once=False, gap=15):
    """Freie Zeiten: nie zwei Posts gleichzeitig, in keinem 24-Stunden-Fenster mehr als per_day."""
    if at_once:
        start = now.replace(second=0, microsecond=0) + LEAD + timedelta(minutes=1)
        cand = (start + timedelta(minutes=gap * i) for i in range(100000))
    else:
        times = BEST[:per_day] if per_day <= len(BEST) else [
            f"{m // 60:02d}:{m % 60:02d}" for m in (9 * 60 + round(i * 13 * 60 / (per_day - 1)) for i in range(per_day))]
        day = now.astimezone(TZ).date()
        cand = (datetime.combine(day + timedelta(days=d), datetime.strptime(t, "%H:%M").time(), TZ).astimezone(timezone.utc)
                for d in range(3650) for t in sorted(times))
    used, out, near, full = list(taken), [], timedelta(minutes=min(10, gap) if at_once else 10), timedelta(hours=24, minutes=30 if at_once else 0)
    for t in cand:
        if len(out) == count:
            break
        if t < now + LEAD or any(abs(t - u) < near for u in used):
            continue
        window = sorted([u for u in used if abs(t - u) < full] + [t])
        if any(sum(a <= b < a + full for b in window) > per_day for a in window):
            continue
        used.append(t)
        out.append(t)
    return out


def show(t):
    return datetime.fromisoformat(t).astimezone(TZ).strftime("%d.%m. %H:%M")


def key():
    import os
    return os.environ.get("OPUS_API_KEY") or "vom-proxy-ersetzt"      # Claude-Sitzung: der Proxy setzt den echten Schlüssel ein


def account():
    data = _opus("GET", "/api/social-accounts?q=mine", key()).get("data") or []
    tiktok = [a for a in data if a.get("platform") == "TIKTOK_BUSINESS"]
    if len(tiktok) != 1:
        raise ClipError(f"In Opus Clip sind {len(tiktok)} TikTok-Konten verbunden, erwartet ist genau eins.")
    return tiktok[0]


def send(pid, plan, state, pause=1.2):
    acc = account()
    print(f"TikTok-Konto: {acc.get('extUserName')} {acc.get('extUserProfileLink') or ''}")
    for c, t in plan:
        e = state[c["clip"]] = {"n": c["n"], "titel": c["titel"], "zeit": t.isoformat(), "status": "unklar"}
        save(pid, state)
        body = {"projectId": pid, "clipId": c["clip"], "postAccountId": acc["postAccountId"],
                "publishAt": t.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.000Z"),
                "postDetail": {"title": c["text"], "custom": {"description": c["text"]}}}
        if acc.get("subAccountId"):
            body["subAccountId"] = acc["subAccountId"]
        try:
            r = _opus("POST", "/api/publish-schedules", key(), body)
            e["id"] = (r.get("data") or r).get("scheduleId")
            if not e["id"]:
                raise ClipError("Opus Clip hat keine Bestätigungsnummer geschickt.")
            e["status"] = "geplant"
        except ClipError as err:
            if err.code and err.code < 500:             # klar abgelehnt: darf später noch einmal versucht werden
                e["status"], e["fehler"] = "fehler", str(err)
            raise ClipError(f"Clip {c['n']} „{c['titel']}“: {err}\nHier angehalten, alles davor ist eingeplant.") from None
        finally:
            save(pid, state)
        print(f"eingeplant  {show(e['zeit'])}  {c['n']}. {c['titel']}")
        time.sleep(pause)


def cancel(pid, state, now, pause=1.2):
    n = 0
    for e in state.values():
        if e["status"] == "geplant" and datetime.fromisoformat(e["zeit"]) > now + LEAD:   # Opus sendet schon Minuten vorher
            _opus("DELETE", f"/api/publish-schedules/{e['id']}", key())
            e["status"] = "abgesagt"
            save(pid, state)
            n += 1
            time.sleep(pause)
    print(f"{n} Posts abgesagt.")


def run(a, now=None):
    now, state = now or datetime.now(timezone.utc), load(a.projekt)
    if a.status:
        for e in sorted(state.values(), key=lambda e: e["zeit"]):
            print(f"{e['status']:9} {show(e['zeit'])}  {e['n']}. {e['titel']}")
        print("" if state else "Noch nichts eingeplant.")
        return
    if a.absagen:
        cancel(a.projekt, state, now)
        return
    per_day = a.pro_tag or (12 if a.sofort else 4)
    if not 1 <= per_day <= LIMIT:
        raise ClipError(f"Möglich sind 1 bis {LIMIT} Posts pro Tag, mehr lässt TikTok nicht zu.")
    open_ = [c for c in read_captions(a.projekt, a.credit) if (not a.nur or c["n"] in a.nur) and c["n"] not in a.ohne
             and state.get(c["clip"], {}).get("status") not in ("geplant", "unklar")]
    if not open_:
        print("Alles schon eingeplant, nichts zu tun.")
        return
    plan = list(zip(open_, slots(len(open_), per_day, now, booked(), a.sofort, max(1, a.abstand))))
    if not a.ja:
        for c, t in plan:
            print(f"{show(t.isoformat())}  {c['n']}. {c['titel']}")
        print(f"\n{len(plan)} Clips, höchstens {per_day} in 24 Stunden. Noch ist nichts eingeplant (Freigabe mit --ja).")
        return
    if not a.rechte:
        raise ClipError("Bitte mit --rechte bestätigen, dass der Creator die Clips erlaubt hat.")
    send(a.projekt, plan, state)
    print(f"\nFertig: {len(plan)} Clips sind eingeplant und gehen automatisch raus.")
