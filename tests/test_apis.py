"""Claude- und Opus-Anbindung gegen lokale Testserver, dazu die Weboberfläche."""
import json
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer

import pytest
from conftest import talk

from clipmaschine import analyze, ingest, pipeline
from clipmaschine.config import ClipError

TR = {"language": "de", "words": talk(100), "lines": [{"i": k * 10, "j": k * 10 + 10, "s": k * 5.0, "e": k * 5 + 4.5, "loud": k == 2,
                                                       "text": f"Satz {k}."} for k in range(10)]}
GOOD = {"zusammenfassung": "x", "momente": [{
    "start_zeile": 0, "end_zeile": 7, "art": "Humor", "thema": "t", "begruendung": "b", "bewertung": dict.fromkeys(analyze.WEIGHTS, 7),
    "titel": "T", "caption": "C?", "hashtags": ["a"], "schluesselwoerter": ["Satz"], "zoom_stellen": [], "korrekturen": []}]}


@pytest.fixture
def web(monkeypatch):
    seen, answers = [], []

    class Handler(BaseHTTPRequestHandler):
        def _do(self):
            body = self.rfile.read(int(self.headers.get("Content-Length") or 0))
            seen.append((self.command, self.path, dict(self.headers), json.loads(body) if body else None))
            code, ctype, data = answers.pop(0)
            self.send_response(code)
            self.send_header("Content-Type", ctype)
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)
        do_GET = do_POST = do_DELETE = _do

        def log_message(self, *a):
            pass
    s = HTTPServer(("127.0.0.1", 0), Handler)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    monkeypatch.setenv("NO_PROXY", "127.0.0.1")
    monkeypatch.setenv("no_proxy", "127.0.0.1")
    yield f"http://127.0.0.1:{s.server_port}", seen, answers
    s.shutdown()


def sse(text, stop="end_turn"):
    ev = [{"type": "message_start", "message": {"id": "m", "type": "message", "role": "assistant", "model": "x", "content": [],
                                                "stop_reason": None, "stop_sequence": None, "usage": {"input_tokens": 9, "output_tokens": 1}}},
          {"type": "content_block_start", "index": 0, "content_block": {"type": "text", "text": ""}},
          {"type": "content_block_delta", "index": 0, "delta": {"type": "text_delta", "text": text}},
          {"type": "content_block_stop", "index": 0},
          {"type": "message_delta", "delta": {"stop_reason": stop, "stop_sequence": None}, "usage": {"output_tokens": 5}},
          {"type": "message_stop"}]
    return 200, "text/event-stream", "".join(f"event: {e['type']}\ndata: {json.dumps(e)}\n\n" for e in ev).encode()


def test_claude_request_and_answer(web, monkeypatch):
    url, seen, answers = web
    monkeypatch.setenv("ANTHROPIC_BASE_URL", url)
    monkeypatch.setenv("ANTHROPIC_API_KEY", "test")
    answers += [sse('{"zusammenfassung": "abge', "max_tokens"), sse(json.dumps(GOOD))]      # erst abgeschnitten, dann gut
    an = analyze.with_claude(TR, "Titel", 3, lambda m: None)
    assert an.momente[0].titel == "T" and len(seen) == 2
    b = seen[0][3]
    assert b["model"] and b["output_config"]["effort"] and b["output_config"]["format"]["type"] == "json_schema"
    assert b["thinking"] == {"type": "adaptive"} and b["fallbacks"] == "default" and "temperature" not in b
    assert "2|10.0-14.5*| Satz 2." in b["messages"][0]["content"]


def test_claude_errors_are_readable(web, monkeypatch):
    url, _, answers = web
    monkeypatch.setenv("ANTHROPIC_BASE_URL", url)
    monkeypatch.setenv("ANTHROPIC_API_KEY", "test")
    answers.append((401, "application/json", b'{"type":"error","error":{"type":"authentication_error","message":"no"}}'))
    with pytest.raises(ClipError, match="abgelehnt"):
        analyze.with_claude(TR, "T", 3, lambda m: None)
    answers.append(sse("", "refusal"))
    with pytest.raises(ClipError):
        analyze.with_claude(TR, "T", 3, lambda m: None)


def test_without_key_falls_back(monkeypatch, tmp_path):
    monkeypatch.setenv("HOME", str(tmp_path))
    assert analyze.with_claude(TR, "T", 3, lambda m: None) is None


def test_youtube_goes_through_opus_and_resume_costs_nothing(web, monkeypatch, tmp_path):
    url, seen, answers = web
    monkeypatch.setattr(ingest, "OPUS_URL", url)
    monkeypatch.setenv("OPUS_API_KEY", "geheim")
    ok = (200, "application/json", json.dumps([{"id": "P1.c", "durationMs": 9, "uriForExport": f"{url}/v.mp4"}]).encode())
    answers += [(200, "application/json", b'{"id":"P1","projectId":"P1"}'), (200, "application/json", b"[]"), ok, (500, "text/plain", b"")]
    state, src = {}, "https://www.youtube.com/watch?v=abc"
    dst = tmp_path / "source.mp4"

    def fake(u, d, log):
        d.write_bytes(b"video")
    monkeypatch.setattr(ingest, "download", fake)
    monkeypatch.setattr(ingest.time, "sleep", lambda s: None)
    ingest.import_platform(src, dst, state, lambda: None, lambda m: None, "de", [300, 900])
    assert dst.read_bytes() == b"video" and state["opus_project"] == "P1"
    m, path, h, body = seen[0]
    assert (m, path, h["Authorization"]) == ("POST", "/api/clip-projects", "Bearer geheim")
    assert body["videoUrl"] == src and body["curationPref"] == {"skipCurate": True, "range": {"startSec": 300, "endSec": 900}}
    assert body["renderPref"]["enableCaption"] is False
    answers[:] = [ok]
    ingest.import_platform(src, dst, state, lambda: None, lambda m: None)
    assert sum(s[0] == "POST" for s in seen) == 1


def test_opus_credit_error(web, monkeypatch, tmp_path):
    url, _, answers = web
    monkeypatch.setattr(ingest, "OPUS_URL", url)
    monkeypatch.setenv("OPUS_API_KEY", "x")
    answers.append((403, "application/json", b'{"code":"API_MONTHLY_CAP_REACHED"}'))
    with pytest.raises(ClipError, match="Guthaben"):
        ingest.import_platform("https://youtu.be/a", tmp_path / "s", {}, lambda: None, lambda m: None)


def test_rights_are_required():
    with pytest.raises(ClipError, match="Rechte"):
        pipeline.new_job("https://example.com/v.mp4")


@pytest.fixture
def client(monkeypatch):
    monkeypatch.setattr(threading.Thread, "start", lambda self: None)         # kein Hintergrund-Arbeiter im Test
    from fastapi.testclient import TestClient

    from clipmaschine import server
    monkeypatch.setattr(server, "WORK", pipeline.WORK)
    monkeypatch.setattr(threading.Thread, "start", ORIGINAL_START)
    return TestClient(server.app, base_url="http://127.0.0.1:8787")


ORIGINAL_START = threading.Thread.start


def test_server_rules(client):
    ok = {"url": "https://example.com/v.mp4", "rights": True}
    assert client.get("/").status_code == 200
    assert client.post("/api/jobs", json={**ok, "rights": False}).status_code == 400
    assert client.post("/api/jobs", json={**ok, "url": "file:///etc/passwd"}).status_code == 400
    assert "OPUS_API_KEY" in client.post("/api/jobs", json={**ok, "url": "https://youtu.be/x"}).json()["error"]
    assert client.post("/api/jobs", json=ok, headers={"Origin": "https://boese.example"}).status_code == 403
    assert client.get("/api/jobs", headers={"Host": "boese.example"}).status_code == 400
    j = client.post("/api/jobs", json=ok, headers={"Origin": "http://127.0.0.1:8787"}).json()
    assert j["status"] == "wartet"
    assert client.get(f"/api/jobs/{j['id']}/file/clip_01.mp4").status_code == 400
    assert client.get("/api/jobs/..%2F..%2Fetc").status_code in (400, 404)
    assert client.post(f"/api/jobs/{j['id']}/stop").json()["status"] == "unterbrochen"
    assert client.post(f"/api/jobs/{j['id']}/resume").json()["status"] == "wartet"


def test_upload(client):
    r = client.post("/api/upload", files={"file": ("a.txt", b"x")}, data={"rights": "true"})
    assert r.status_code == 400
    j = client.post("/api/upload", files={"file": ("Mein Video.mp4", b"123")}, data={"rights": "true", "credit": "@a"}).json()
    assert j["title"] == "Mein Video" and j["status"] == "wartet"
    assert (pipeline.WORK / j["id"] / "source.mp4").read_bytes() == b"123"
