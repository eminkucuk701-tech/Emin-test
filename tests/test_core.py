import json

import numpy as np
import pytest
from conftest import talk

from clipmaschine import analyze, cut, export, quality, reframe, render, subtitles, transcribe
from clipmaschine.config import H, W, ClipError
from clipmaschine.faces import Track, Vision

SR = 16000


def pcm(words, total, noise=0.001):
    a = np.random.default_rng(0).normal(0, noise, int(total * SR)).astype(np.float32)
    for w in words:
        i, j = int(w["s"] * SR), int(w["e"] * SR)
        a[i:j] += 0.2 * np.sin(np.arange(j - i) * 0.1)
    return a


def moment(a, b, hook=8, thema="t", **kw):
    sc = dict.fromkeys(analyze.WEIGHTS, 7) | {"hook": hook}
    return analyze.Moment(**{**dict(start_zeile=a, end_zeile=b, art="Humor", thema=thema, begruendung="", bewertung=sc, titel="Titel",
                                    caption="Text", hashtags=["#Gym Tok", "gymtok", "fyp"], schluesselwoerter=[], zoom_stellen=[],
                                    korrekturen=[]), **kw})


# ---------------------------------------------------------------- Schnitt
def test_timeline_maps_both_ways_and_removes_pause():
    w = talk(10, every=5, pause=2.0)
    tl = cut.timeline(w, cut.Loudness(pcm(w, 12)))
    assert len(tl.keep) == 2
    assert tl.dur < w[-1]["e"] - w[0]["s"] - 1
    for t in np.linspace(0.01, tl.dur - 0.01, 50):
        assert tl.to_out(tl.to_src(t)) == pytest.approx(t, abs=1e-6)
    assert all(not (p + .04 < t < q - .04) for a, b in tl.keep for t in (a, b) for p, q in [(x["s"], x["e"]) for x in w])


def test_loud_pause_is_kept():
    w = talk(10, every=5, pause=1.4)
    a = pcm(w, 12)
    i, j = int(w[4]["e"] * SR), int(w[5]["s"] * SR)
    a[i:j] += 0.2 * np.sin(np.arange(j - i) * 0.3)              # Gelächter
    assert len(cut.timeline(w, cut.Loudness(a)).keep) == 1


@pytest.mark.parametrize("a,b", [(0, 2), (0, 30), (3, 10), (28, 30)])
def test_fit_always_30_to_60_at_sentence_ends(a, b):
    w = talk(300)
    audio = pcm(w, w[-1]["e"] + 2)
    lines = transcribe.lines_of(w, audio)
    f = cut.fit(lines, w, a, min(b, len(lines) - 1), cut.Loudness(audio), len(audio) / SR)
    assert f and 30 <= f[4].dur <= 60
    assert w[f[3] - 1]["w"].endswith(".")


def test_weak_start_is_dropped():
    w = talk(120)
    w[0]["w"], w[1]["w"] = "Ja,", "ähm"
    audio = pcm(w, w[-1]["e"] + 2)
    lines = transcribe.lines_of(w, audio)
    assert cut.fit(lines, w, 0, 9, cut.Loudness(audio), 99)[2] == 2


# ---------------------------------------------------------------- Auswahl
def test_rank_removes_overlap_and_sorts():
    w = talk(900)
    audio = pcm(w, w[-1]["e"] + 2)
    tr = {"language": "de", "words": w, "lines": transcribe.lines_of(w, audio)}
    an = analyze.Analysis(zusammenfassung="", momente=[moment(0, 9, 6), moment(2, 11, 9), moment(40, 49, 7), moment(60, 69, 8, "x"),
                                                       moment(99, 90, 10, "y")])
    r = analyze.rank(an, tr, cut.Loudness(audio), len(audio) / SR, want=2)
    assert [m["score"] for m in r] == sorted((m["score"] for m in r), reverse=True)
    ok = [m for m in r if m["status"] in ("ausgewählt", "Reserve")]
    assert sum(m["status"] == "ausgewählt" for m in r) == 2
    assert any("überschneidet" in m["status"] for m in r)
    for x in ok:
        for y in ok:
            assert x is y or min(x["end"], y["end"]) - max(x["start"], y["start"]) <= 3
    assert all(5 <= len(m["hashtags"]) <= 8 and len(set(m["hashtags"])) == len(m["hashtags"]) for m in r)


def test_rank_rejects_boring_video():
    w = talk(300)
    audio = pcm(w, w[-1]["e"] + 2)
    tr = {"language": "de", "words": w, "lines": transcribe.lines_of(w, audio)}
    m = moment(0, 9)
    m.bewertung = analyze.Scores(**dict.fromkeys(analyze.WEIGHTS, 3))
    with pytest.raises(ClipError):
        analyze.rank(analyze.Analysis(zusammenfassung="", momente=[m]), tr, cut.Loudness(audio), 200)


def test_score_range():
    assert sum(analyze.WEIGHTS.values()) == pytest.approx(1)
    assert analyze.score(dict.fromkeys(analyze.WEIGHTS, 10)) == 100
    assert analyze.score(dict.fromkeys(analyze.WEIGHTS, 1)) == 10


# ---------------------------------------------------------------- Untertitel
def test_subtitles_avoid_faces_and_stay_inside():
    w = talk(30, t=0.1)
    w[3]["w"], w[5]["w"], w[7]["w"] = "Donaudampfschifffahrtsgesellschaftskapitän", "100", "Pointe."
    face = (300, 1150, 780, 1500)                               # Gesicht genau dort, wo sonst der Text steht
    text, rep = subtitles.build(w, 20, ["pointe"], "Ein Hook-Titel, der auf zwei Zeilen passt", lambda t: [face], lambda t: False)
    assert rep["face_overlap"] < 0.01 and rep["hook_shown"]
    caps = [ln for ln in text.splitlines() if ",Cap," in ln]
    assert len(caps) == len(w)
    assert subtitles.GREEN in next(ln for ln in caps if ln.endswith("100"))
    assert subtitles.YELLOW in next(ln for ln in caps if ln.endswith("POINTE"))
    for g in subtitles.group(w):
        items, r = subtitles.layout(g, set(), 1330)
        assert r[0] >= 40 and r[2] <= W - 40


def test_word_appears_when_spoken():
    w = talk(12, t=0.5)
    text, _ = subtitles.build(w, 12, [], None, lambda t: [], lambda t: False)
    starts = [ln.split(",")[1] for ln in text.splitlines() if ",Cap," in ln]
    assert starts == [subtitles.ts(x["s"]) for x in w]


def test_ass_injection_is_harmless():
    text, _ = subtitles.build([{"w": r"{\pos(0,0)}x\N", "s": 0, "e": 1}], 2, [], None, lambda t: [], lambda t: False)
    assert r"{\pos(0,0)}" not in text.split("Events")[1].replace(r"{\pos(540", "")


# ---------------------------------------------------------------- Kamera
def vision(*tracks, n=500, shots=None):
    out = []
    for cx, score in tracks:
        box = np.tile([cx, 0.35, 0.1, 0.2], (n, 1)).astype(float)
        out.append(Track(0, box, np.array(score, float)))
    return Vision(n, shots or [(0, n)], out)


def test_camera_follows_speaker():
    a = np.r_[np.full(250, 3.0), np.full(250, -3.0)]
    v = vision((0.2, a), (0.8, -a))
    segs = reframe.plan(v, 1920, 1080)
    assert [s.ids for s in segs] == [(0,), (1,)]
    assert abs(segs[0].b - 250) < 15
    f = reframe.faces_out(v, segs, 5, 1920, 1080)
    assert any(abs((x0 + x1) / 2 - W / 2) < 60 for x0, _, x1, _ in f)


def test_short_interjection_does_not_cut():
    a = np.full(500, 2.0)
    b = np.full(500, -2.0)
    a[200:212], b[200:212] = -2, 2
    assert len(reframe.plan(vision((0.2, a), (0.8, b)), 1920, 1080)) == 1


def test_both_talking_gives_split_or_wide():
    t = np.full(500, 2.5)
    assert {s.mode for s in reframe.plan(vision((0.15, t), (0.85, t)), 1920, 1080)} == {"split"}
    assert {s.mode for s in reframe.plan(vision((0.44, t), (0.56, t)), 1920, 1080)} == {"both"}


def test_no_face_gives_fit_and_no_black():
    segs = reframe.plan(Vision(100, [(0, 100)], []), 1920, 1080)
    assert segs[0].mode == "fit"
    out = reframe.compose(np.full((1080, 1920, 3), 200, np.uint8), segs, 1.0)
    assert out.shape == (H, W, 3) and out.min() > 60


@pytest.mark.parametrize("size", [(1920, 1080), (1280, 720), (1440, 1080), (1080, 1080), (1080, 1920), (3840, 1600)])
def test_compose_never_leaves_the_picture(size):
    w, h = size
    walk = vision((0.5, np.full(500, 2.0)))
    walk.tracks[0].box[:, 0] = np.linspace(0.02, 0.98, 500)
    segs = reframe.plan(walk, w, h, [(3, 5), (6, 7), (12, 14)])
    for s in segs:
        for p in s.path:
            ratio = W / (H / len(s.path)) * h / w
            if s.mode != "fit":
                assert (p[:, 0] - p[:, 2] * ratio / 2 > -1e-6).all() and (p[:, 0] + p[:, 2] * ratio / 2 < 1 + 1e-6).all()
                assert (p[:, 1] - p[:, 2] / 2 > -1e-6).all() and (p[:, 1] + p[:, 2] / 2 < 1 + 1e-6).all()
                assert np.abs(np.diff(p[:, 2])).max() < 0.02          # Zoom ohne Ruck
    assert reframe.compose(np.full((h, w, 3), 128, np.uint8), segs, 7.0).min() > 50


# ---------------------------------------------------------------- Kontrolle und Export
def test_compare_finds_offset():
    a = talk(40)
    b = [{**w, "s": w["s"] - 0.25} for w in a]
    ratio, shift, _ = quality.compare(a, b)
    assert ratio == 1 and shift == pytest.approx(0.25)


def test_corrections_and_removed_fillers():
    w = talk(10)
    w[4]["w"] = "Beatseps,"
    tl = cut.Timeline([(0, w[6]["s"] - 0.01), (w[7]["s"], 99)])
    out = render.clip_words(w, tl, [{"falsch": "beatseps", "richtig": "Bizeps"}])
    assert [x["w"] for x in out][4] == "Bizeps," and len(out) == 9


def test_captions_txt_format(folders):
    f = folders / "x.mp4"
    f.write_bytes(b"v")
    m = moment(0, 1).model_dump() | {"score": 81, "start": 65.2, "end": 104.9, "hashtags": ["a", "b", "c", "d", "e"]}
    c = {"moment": m, "file": str(f), "cover": str(f), "tries": 1, "quality": {}, "report": {"dauer": 39.7}}
    job = {"id": "j1", "title": "Mein: Video / Teil 1?", "source": "s", "credit": "@wer", "mode": "KI", "offset": 300}
    d, info = export.write(job, [c], [m | {"status": "ausgewählt"}], [])
    assert d.name == "Mein_Video_Teil_1"
    assert (d / "captions.txt").read_text() == (
        "CLIP 01\n\nTitel:\nTitel\n\nCaption:\nText\n\n🎥 @wer\n\nHashtags:\n#a #b #c #d #e\n\nViral-Potenzial:\n81/100\n\n"
        "Zeitstempel im Originalvideo:\n00:06:05 – 00:06:45\n")
    assert (d / "clip_01.mp4").exists() and (d / "thumbnail_covers" / "clip_01.jpg").exists()
    assert json.loads((d / "clip_metadata.json").read_text())["clips"][0]["score"] == 81
    assert export.write({**job, "id": "j2"}, [c], [], [])[0].name == "Mein_Video_Teil_1_2"      # überschreibt nichts Fremdes


@pytest.mark.parametrize("bar", [(0, 0, 0, 0), (0, 4, 0, 0), (0, 90, 0, 90), (160, 0, 160, 0)])
def test_letterbox_and_quality_see_black_edges(folders, bar):
    import subprocess

    from clipmaschine import media
    l, t, r, b = bar
    f = folders / "b.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-f", "lavfi", "-i", f"testsrc2=s={1280 - l - r}x{720 - t - b}:d=2:r=10", "-vf",
                    f"pad=1280:720:{l}:{t}:black", "-pix_fmt", "yuv420p", str(f)], check=True)
    x, y, w, h = media.letterbox(f, media.probe(f), 4)
    assert l <= x <= l + 4 and t <= y <= t + 4 and 1280 - r - 4 <= x + w <= 1280 - r and 720 - b - 4 <= y + h <= 720 - b
    assert quality._borders(f, 2)[0] == any(bar)


def _sitting(y, h=.3, n=200):
    box = np.tile(np.array([.45, y, h * .45, h]), (n, 1))
    return Vision(n, [(0, n)], [Track(0, box, np.ones(n))])


def test_low_sitting_streamer_leaves_room_for_captions():
    low, ok = (reframe.plan(_sitting(y), 1920, 1080) for y in (.68, .38))
    assert low[0].pic and not ok[0].pic
    x0, y0, x1, y1 = reframe.faces_out(_sitting(.68), low, 2, 1920, 1080)[0]
    assert y1 < 1260 and x0 > 0 and x1 < 1080
    f = np.full((1080, 1920, 3), 90, np.uint8)
    out = reframe.compose(f, low, 2)
    assert out.shape == (1920, 1080, 3) and out.min() > 20 and abs(int(out[1300, 500, 0]) - 90) < 6
