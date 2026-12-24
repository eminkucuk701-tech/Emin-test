"""Direkt posten: Plan, Limits und Schutz vor doppelten Posts."""
import json
from datetime import datetime, timedelta, timezone

import pytest
from test_apis import web  # noqa: F401

from clipmaschine import ingest, posten
from clipmaschine.__main__ import main
from clipmaschine.config import ClipError

NOW = datetime(2026, 12, 24, 11, 30, tzinfo=timezone.utc)          # 12:30 in Berlin
OK = (200, "application/json", json.dumps({"data": [
    {"postAccountId": "A1", "platform": "TIKTOK_BUSINESS", "extUserName": "Test"},
    {"postAccountId": "A2", "platform": "YOUTUBE", "extUserName": "Test"}]}).encode())


def answer(i):
    return 201, "application/json", json.dumps({"data": {"scheduleId": f"S{i}"}}).encode()


@pytest.fixture
def repo(tmp_path, monkeypatch, web):  # noqa: F811
    url, seen, answers = web
    monkeypatch.setattr(posten, "CAPTIONS", tmp_path / "c")
    monkeypatch.setattr(posten, "POSTS", tmp_path / "p")
    monkeypatch.setattr(ingest, "OPUS_URL", url)
    monkeypatch.setattr(posten.time, "sleep", lambda s: None)
    monkeypatch.setenv("OPUS_API_KEY", "geheim")
    (tmp_path / "c").mkdir()
    (tmp_path / "c" / "P1.md").write_text("# Titel\n\n" + "\n\n".join(
        f"**{i}. Clip {i} (neu)** (Clip c-{i}, 30 s, Score 9)\n```\nHook {i}? 👇\n\n🎥 Name\n#a #b\n```" for i in range(1, 6)), encoding="utf-8")
    return tmp_path, seen, answers


def test_plan_sends_nothing(repo, capsys):
    main(["posten", "P1", "--credit", "@x"])
    assert not repo[1] and not (repo[0] / "p").exists() and "5 Clips" in capsys.readouterr().out


def test_posts_once_and_can_be_cancelled(repo, capsys):
    tmp, seen, answers = repo
    answers += [OK, *map(answer, (1, 2, 3))]
    main(["posten", "P1", "--credit", "@x.y", "--ja", "--rechte", "--ohne", "2", "--nur", "1-4"])
    assert [s[:2] for s in seen] == [("GET", "/api/social-accounts?q=mine")] + [("POST", "/api/publish-schedules")] * 3
    b = seen[1][3]
    assert (b["projectId"], b["clipId"], b["postAccountId"]) == ("P1", "c-1", "A1")
    assert b["postDetail"]["title"] == b["postDetail"]["custom"]["description"] == "Hook 1? 👇\n\n🎥 @x.y\n#a #b"
    assert seen[1][2]["Authorization"] == "Bearer geheim" and b["publishAt"].endswith(".000Z")
    seen.clear()
    main(["posten", "P1", "--credit", "@x", "--ja", "--rechte", "--nur", "1,3,4"])
    assert not seen and "nichts zu tun" in capsys.readouterr().out
    answers += [(200, "application/json", b"")] * 3
    main(["posten", "P1", "--absagen"])
    assert [s[:2] for s in seen] == [("DELETE", f"/api/publish-schedules/S{i}") for i in (1, 2, 3)]
    assert {e["status"] for e in posten.load("P1").values()} == {"abgesagt"}


@pytest.mark.parametrize("code,status,again", [(400, "fehler", True), (502, "unklar", False)])
def test_error_stops_and_unclear_is_never_repeated(repo, code, status, again):
    _, seen, answers = repo
    answers += [OK, answer(1), (code, "text/plain", b"kaputt")]
    args = ["posten", "P1", "--credit", "@x", "--ja", "--rechte", "--nur", "1-3"]
    with pytest.raises(ClipError, match="Clip 2"):
        main(args)
    assert [e["status"] for e in posten.load("P1").values()] == ["geplant", status]
    seen.clear()
    answers += [OK, answer(2), answer(3)]
    main(args)
    assert [s[3]["clipId"] for s in seen[1:]] == (["c-2", "c-3"] if again else ["c-3"])


def test_needs_tag_permission_and_limit(repo):
    for args in (["--ja", "--rechte"], ["--credit", "@x", "--ja"], ["--credit", "@x", "--pro-tag", "16"]):
        with pytest.raises(ClipError):
            main(["posten", "P1", *args])
    assert not repo[1]


@pytest.mark.parametrize("per_day,at_once", [(3, False), (4, False), (12, False), (15, False), (15, True), (12, True)])
def test_slots_respect_limit_and_other_posts(per_day, at_once):
    taken = [NOW + timedelta(hours=h) for h in (3, 5.5, 26)]
    got = posten.slots(40, per_day, NOW, taken, at_once)
    every = sorted(got + taken)
    assert len(got) == 40 and got == sorted(got) and got[0] > NOW
    assert min(b - a for a, b in zip(every, every[1:])) >= timedelta(minutes=10)
    assert max(sum(a <= b < a + timedelta(hours=24) for b in every) for a in every) <= per_day


def test_best_times_in_berlin():
    got = [t.astimezone(posten.TZ).strftime("%d %H:%M") for t in posten.slots(6, 4, NOW, [])]
    assert got == ["24 16:00", "24 18:00", "25 10:00", "25 12:00", "25 16:00", "25 18:00"]


def test_real_caption_files_are_readable():
    n = len(posten.read_captions("P3122400BZ0X"))
    assert n == 32


def test_short_gap_fills_the_day_limit_first():
    got = posten.slots(31, 15, NOW, [NOW], True, 2)
    assert got[13] - got[0] == timedelta(minutes=26) and got[14] - NOW > timedelta(hours=24)
    assert max(sum(a <= b < a + timedelta(hours=24) for b in [NOW, *got]) for a in [NOW, *got]) == 15
