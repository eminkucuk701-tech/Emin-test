#!/usr/bin/env python3
"""Schneidet ein langes Video in 9:16-Clips mit Untertiteln.

  clip.py prep  <Datei|Drive-/Dropbox-/Direktlink> <Arbeitsordner> [--lang de] [--model large-v3-turbo]
      -> source.*, transcript.json (Wortzeiten), transcript.txt (zum Auswählen der Momente)
  clip.py render <Arbeitsordner> [--jobs 2]
      liest <Arbeitsordner>/clips.json:
        [{"name": "01-hook", "start": 12.3, "end": 55.0, "hook": "Text oben (optional)",
          "fixes": {"falsch erkannt": "richtig"}}]
      -> <Arbeitsordner>/out/<name>.mp4 (1080x1920, 30 fps, -14 LUFS)

YouTube-Links werden hier bewusst nicht geladen (YouTube-Nutzungsbedingungen); die gehen über Opus Clip.
"""
import argparse, json, os, re, shutil, subprocess, sys, time, urllib.request
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np

os.environ.setdefault("OPENCV_LOG_LEVEL", "ERROR")
W, H, FPS = 1080, 1920, 30
CACHE = Path(os.environ.get("CLIPPER_CACHE", Path.home() / ".cache/clipper"))
ASSETS = {
    "yunet.onnx": "https://huggingface.co/opencv/face_detection_yunet/resolve/main/face_detection_yunet_2023mar.onnx",
    "fonts/Poppins-ExtraBold.ttf": "https://raw.githubusercontent.com/google/fonts/main/ofl/poppins/Poppins-ExtraBold.ttf",
}
MIN_S, MAX_S = 30.0, 60.0


def asset(name):
    p = CACHE / name
    if not p.exists():
        p.parent.mkdir(parents=True, exist_ok=True)
        tmp = p.with_suffix(".part%d" % os.getpid())
        urllib.request.urlretrieve(ASSETS[name], tmp)
        tmp.replace(p)
    return p


def probe(path):
    pr = subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(path)],
                        capture_output=True, text=True)
    if pr.returncode:
        sys.exit("Das ist keine lesbare Videodatei (vielleicht ist der Link nicht öffentlich?)")
    r = json.loads(pr.stdout)
    v = next((s for s in r["streams"] if s["codec_type"] == "video"), None)
    if v is None:
        sys.exit("Keine Videospur gefunden (vielleicht ist der Link nicht öffentlich?)")
    if not any(s["codec_type"] == "audio" for s in r["streams"]):
        sys.exit("Keine Tonspur gefunden, ohne Sprache kann ich keine Momente auswählen")
    w, h = v["width"], v["height"]
    rot = next((abs(int(d.get("rotation", 0))) for d in v.get("side_data_list", []) if "rotation" in d), 0)
    if rot in (90, 270):
        w, h = h, w
    return w, h, float(r["format"]["duration"])


# ---------------------------------------------------------------- prep
def fetch(src, work):
    if re.search(r"(youtube\.com|youtu\.be)", src):
        sys.exit("YouTube-Link: bitte über Opus Clip einreichen (opusclip_submit_project), "
                 "oder die Originaldatei bzw. einen Drive-/Dropbox-Link verwenden.")
    if not re.match(r"https?://", src):
        p = Path(src).resolve()
        if not p.exists():
            sys.exit(f"Datei nicht gefunden: {p}")
        return p
    dst = work / "source.mp4"
    if "drive.google.com" in src:
        import gdown
        m = re.search(r"/d/([\w-]{10,})|[?&]id=([\w-]{10,})", src)
        if not m:
            sys.exit("Google Drive: bitte den Link zur einzelnen Videodatei, nicht zum Ordner")
        try:
            ok = gdown.download(id=m[1] or m[2], output=str(dst))
        except Exception as e:
            ok = print(e)
        if not ok:
            sys.exit("Google Drive: Download fehlgeschlagen. Ist die Datei für 'Jeder mit dem Link' freigegeben?")
    else:
        if "dropbox.com" in src:
            src = re.sub(r"([?&])dl=0", r"\1dl=1", src)
            if "dl=1" not in src:
                src += ("&" if "?" in src else "?") + "dl=1"
        subprocess.run(["curl", "-fL", "--retry", "3", "-o", str(dst), "--", src], check=True)
    return dst


def load_audio(path):
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(path), "-map", "0:a:0", "-ac", "1",
                                   "-ar", "16000", "-f", "s16le", "-"])
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768


def trim_pauses(words, audio, hop=0.05):
    """Whisper dehnt Wörter über Sprechpausen; solche Wörter auf den gesprochenen Teil kürzen."""
    for x, y in zip(words, words[1:] + [None]):     # manche Wörter kommen mit Länge 0 zurück
        if x["e"] - x["s"] < 0.06:
            x["e"] = round(x["s"] + 0.06, 2)
            if y and y["s"] < x["e"]:
                y["s"] = x["e"]; y["e"] = max(y["e"], round(y["s"] + 0.06, 2))
    n = int(hop * 16000)
    f = audio[:len(audio) // n * n].reshape(-1, n)
    db = 20 * np.log10(np.sqrt((f ** 2).mean(1)) + 1e-6)
    for x in words:
        i, j = int(x["s"] / hop), min(int(x["e"] / hop), len(db))
        if x["e"] - x["s"] < 0.7 or j - i < 8:
            continue
        ref = np.percentile(db[max(0, i - 60):j + 60], 85)
        quiet = db[i:j] < ref - 12
        best, run = (0, 0), 0
        for k, q in enumerate(quiet):
            run = run + 1 if q else 0
            best = max(best, (run, k + 1))
        if best[0] * hop < 0.25:
            continue
        a, b = i + best[1] - best[0], i + best[1]
        if j - b >= a - i:
            x["s"] = round(min(b * hop, x["e"] - 0.1), 2)
        else:
            x["e"] = round(max(a * hop, x["s"] + 0.1), 2)


def cmd_prep(a):
    from faster_whisper import BatchedInferencePipeline, WhisperModel
    work = Path(a.work); work.mkdir(parents=True, exist_ok=True)
    src = fetch(a.source, work)
    w, h, dur = probe(src)
    print(f"Video: {w}x{h}, {dur/60:.1f} min")
    audio = load_audio(src)
    t = time.time()
    model = BatchedInferencePipeline(WhisperModel(a.model, device="cpu", compute_type="int8",
                                                  cpu_threads=os.cpu_count()))
    segs, info = model.transcribe(audio, language=a.lang, word_timestamps=True, batch_size=8, beam_size=1)
    words = []
    for x in (x for s in segs for x in (s.words or []) if x.word.strip()):
        if words and not x.word.startswith(" ") and abs(x.start - words[-1]["e"]) < 0.3:
            words[-1]["w"] += x.word.strip()        # Teilstück wie "-Schenkel" gehört zum Wort davor
            words[-1]["e"] = round(float(x.end), 2)
        else:
            words.append({"w": x.word.strip(), "s": round(float(x.start), 2), "e": round(float(x.end), 2)})
    if not words:
        sys.exit("Keine Sprache erkannt")
    words.sort(key=lambda x: x["s"])
    trim_pauses(words, audio)
    print(f"Transkript: {len(words)} Wörter, Sprache {info.language}, {time.time()-t:.0f}s")

    # Zeilen an Satzenden/Pausen; laute Zeilen (oft Lachen, Ausrufe) markieren
    lines, cur = [], []
    for i, x in enumerate(words):
        cur.append(x)
        gap = words[i + 1]["s"] - x["e"] if i + 1 < len(words) else 9
        if gap > 0.8 or (re.search(r"[.!?…]$", x["w"]) and len(cur) >= 4) or len(cur) >= 28:
            lines.append(cur); cur = []
    if cur:
        lines.append(cur)
    db = [20 * np.log10(np.sqrt(np.mean(audio[int(l[0]["s"]*16000):int(l[-1]["e"]*16000)+1] ** 2)) + 1e-6)
          for l in lines]
    loud = np.percentile(db, 90)
    with open(work / "transcript.txt", "w") as f:
        for l, d in zip(lines, db):
            f.write(f"[{l[0]['s']:8.2f}-{l[-1]['e']:8.2f}]{'*' if d >= loud else ' '} {' '.join(x['w'] for x in l)}\n")
    json.dump({"source": str(src), "duration": dur, "language": info.language, "words": words},
              open(work / "transcript.json", "w"), ensure_ascii=False)
    print(f"-> {work/'transcript.txt'}  ( * = auffällig laut )")


# ---------------------------------------------------------------- Untertitel
def ts(t):
    c = int(round(max(t, 0) * 100))
    return f"{c//360000}:{c//6000%60:02d}:{c//100%60:02d}.{c%100:02d}"


def esc(s):
    return s.replace("\\", "").replace("{", "(").replace("}", ")").replace("\n", " ")


def wrap(text, n):
    out, line = [], ""
    for w in text.split():
        if line and len(line) + 1 + len(w) > n:
            out.append(line); line = w
        else:
            line = f"{line} {w}".strip()
    return out + [line]


def make_ass(words, t0, dur, hook, split_at, path):
    head = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding
Style: Cap,Poppins ExtraBold,112,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,0,0,0,0,100,100,0,0,1,7,3,5,60,60,0,1
Style: Hook,Poppins ExtraBold,58,&H00101010,&H00101010,&H00FFFFFF,&H00FFFFFF,0,0,0,0,100,100,0,0,3,18,0,5,60,60,0,1

[Events]
Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text
"""
    ev, groups, cur = [], [], []
    for i, x in enumerate(words):
        cur.append(x)
        nxt = words[i + 1] if i + 1 < len(words) else None
        n = sum(len(y["w"]) + 1 for y in cur)
        if (nxt is None or len(cur) == 3 or n + len(nxt["w"]) > 18 or nxt["s"] - x["e"] > 0.5
                or re.search(r"[.!?…,]$", x["w"])):
            groups.append(cur); cur = []
    for gi, g in enumerate(groups):
        g_end = g[-1]["e"] + 0.25
        if gi + 1 < len(groups):
            g_end = min(g_end, groups[gi + 1][0]["s"])
        y = 960 if split_at(g[0]["s"] - t0) else 1330
        size = min(112, int(112 * 18 / max(18, max(len(x["w"]) for x in g))))
        for i, x in enumerate(g):
            s = x["s"]
            e = g[i + 1]["s"] if i + 1 < len(g) else g_end
            if e - s < 0.02:
                continue
            txt = " ".join((r"{\c&H00E5FF&}%s{\c&HFFFFFF&}" if j == i else "%s") % esc(z["w"].upper())
                           for j, z in enumerate(g))
            ev.append(f"Dialogue: 0,{ts(s-t0)},{ts(min(e-t0, dur))},Cap,,0,0,0,,{{\\pos({W//2},{y})\\fs{size}}}{txt}")
    if hook:
        for k, l in enumerate(wrap(esc(hook), 26)):
            ev.append(f"Dialogue: 1,{ts(0)},{ts(min(3.5, dur))},Hook,,0,0,0,,{{\\pos({W//2},{(170 if split_at(0) else 210)+k*92})\\fad(0,250)}}{l}")
    Path(path).write_text(head + "\n".join(ev) + "\n")


# ---------------------------------------------------------------- Bildausschnitt
def analyse(src, t0, dur, sw, sh):
    """Gesichter mit 5 Bildern/s suchen, Schnitte erkennen, je Einstellung ein Layout wählen."""
    import cv2
    aw = 640; ah = int(round(sh * aw / sw / 2)) * 2
    rate = 5
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-ss", f"{t0:.3f}", "-t", f"{dur:.3f}", "-i", src, "-an",
                          "-vf", f"fps={rate},scale={aw}:{ah}", "-pix_fmt", "bgr24", "-f", "rawvideo", "-"],
                         stdout=subprocess.PIPE)
    det = cv2.FaceDetectorYN.create(str(asset("yunet.onnx")), "", (aw, ah), 0.7)
    faces, cuts, prev, k = [], [0], None, 0
    while True:
        b = p.stdout.read(aw * ah * 3)
        if len(b) < aw * ah * 3:
            break
        f = np.frombuffer(b, np.uint8).reshape(ah, aw, 3)
        hist = cv2.calcHist([f], [0, 1, 2], None, [8, 8, 8], [0, 256] * 3).ravel()
        hist /= hist.sum()
        if prev is not None and 0.5 * np.abs(hist - prev).sum() > 0.35:
            cuts.append(k)
        prev = hist
        _, d = det.detect(f)
        faces.append([] if d is None else
                     [((x + w / 2) / aw, (y + h / 2) / ah, h / ah) for x, y, w, h in d[:, :4].tolist()])
        k += 1
    p.wait()
    cuts.append(k)
    cw = (sh * W / H) / sw                      # Breite des 9:16-Ausschnitts relativ zum Bild
    shots = []
    for a, b in zip(cuts, cuts[1:]):
        if b <= a:
            continue
        fr = faces[a:b]
        big = [[x for x in f if x[2] >= 0.12] for f in fr]
        have = [f for f in big if f]
        t_a, t_b = a / rate, b / rate
        if len(have) < 0.4 * len(fr):
            shots.append({"a": t_a, "b": t_b, "mode": "fit"}); continue
        wide = [(min(f), max(f)) for f in big if len(f) >= 2 and max(f)[0] - min(f)[0] > cw * 0.75]
        if len(wide) > 0.6 * len(fr):
            l = np.median([p_[0] for p_ in wide], axis=0); r = np.median([p_[1] for p_ in wide], axis=0)
            shots.append({"a": t_a, "b": t_b, "mode": "split", "l": l.tolist(), "r": r.tolist()}); continue
        # dem größten Gesicht folgen; Sprünge zu anderen Personen nur, wenn sie anhalten
        xs, last = [], None
        for f in big:
            if f:
                last = max(f, key=lambda z: z[2] - (0.25 * abs(z[0] - last) if last is not None else 0))[0]
            xs.append(last)
        first = next(x for x in xs if x is not None)
        xs = np.array([first if x is None else x for x in xs])
        pad = np.pad(xs, 4, mode="edge")
        xs = np.array([np.median(pad[i:i + 9]) for i in range(len(xs))])
        cam, c = [], xs[0]
        for x in xs:                            # Totzone: Kamera steht, bis die Person wirklich wandert
            if abs(x - c) > cw * 0.5:
                c = x                           # großer Sprung = harter Schnitt
            elif abs(x - c) > cw * 0.12:
                c += (x - c) * 0.25
            cam.append(c)
        shots.append({"a": t_a, "b": t_b, "mode": "face", "x": cam, "rate": rate})
    return shots or [{"a": 0, "b": dur, "mode": "fit"}]


def compose(f, shot, t, sw, sh):
    import cv2
    if shot["mode"] == "fit":
        s = max(W / sw, H / sh) / 8
        bg = cv2.resize(f, (max(W // 8, int(sw * s + .5)), max(H // 8, int(sh * s + .5))), interpolation=cv2.INTER_AREA)
        y, x = (bg.shape[0] - H // 8) // 2, (bg.shape[1] - W // 8) // 2
        bg = cv2.GaussianBlur(bg[y:y + H // 8, x:x + W // 8], (0, 0), 6)
        out = (cv2.resize(bg, (W, H), interpolation=cv2.INTER_LINEAR) * 0.55).astype(np.uint8)
        # Mitte leicht vergrößern (bis 1,25x), damit das Bild nicht so klein wirkt
        z = min(1.25, H / (sh * W / sw)); cw = int(sw / z)
        x0 = (sw - cw) // 2; hh = min(H, int(round(sh * W / cw)))
        y0 = (H - hh) // 2
        out[y0:y0 + hh] = cv2.resize(f[:, x0:x0 + cw], (W, hh), interpolation=cv2.INTER_CUBIC)
        return out
    if shot["mode"] == "split":
        out = np.empty((H, W, 3), np.uint8)
        dist = abs(shot["r"][0] - shot["l"][0]) * sw
        cw = min(dist, sw * 0.5, sh * W / (H / 2)); ch = cw * (H / 2) / W
        for i, k in enumerate("lr"):
            cx, cy, _ = shot[k]
            x0 = int(np.clip(cx * sw - cw / 2, 0, sw - cw)); y0 = int(np.clip(cy * sh - ch * 0.42, 0, sh - ch))
            out[i * H // 2:(i + 1) * H // 2] = cv2.resize(f[y0:y0 + int(ch), x0:x0 + int(cw)], (W, H // 2),
                                                          interpolation=cv2.INTER_CUBIC)
        out[H // 2 - 3:H // 2 + 3] = 255
        return out
    p = (t - shot["a"]) * shot["rate"]; i = int(np.clip(p, 0, len(shot["x"]) - 1)); j = min(i + 1, len(shot["x"]) - 1)
    a, b = shot["x"][i], shot["x"][j]
    cwpx = sh * W / H
    x = a if abs(a - b) * sw > cwpx * 0.3 else a + (b - a) * float(np.clip(p - i, 0, 1))
    m = int(sh * 0.012); cwpx *= 1 - 2 * m / sh     # schmale schwarze Ränder wegschneiden
    x0 = int(round(np.clip(x * sw - cwpx / 2, 0, sw - cwpx)))
    return cv2.resize(f[m:sh - m, x0:x0 + int(cwpx)], (W, H), interpolation=cv2.INTER_CUBIC)


# ---------------------------------------------------------------- render
def snap(words, start, end, dur):
    """Auf Wortgrenzen legen, damit kein Wort angeschnitten wird."""
    i = min(range(len(words)), key=lambda k: abs(words[k]["s"] - start))
    j = min(range(i, len(words)), key=lambda k: abs(words[k]["e"] - end))
    lo = words[i - 1]["e"] if i else 0
    hi = words[j + 1]["s"] if j + 1 < len(words) else dur
    s = max(words[i]["s"] - 0.15, min(lo, words[i]["s"]), 0)
    e = min(words[j]["e"] + 0.4, max(hi, words[j]["e"]), dur)
    return s, e, words[i:j + 1]


def render_one(job):
    c, tr, out, force = job
    t_start = time.time()
    src = tr["source"]
    t0, t1, words = snap(tr["words"], c["start"], c["end"], tr["duration"])
    dur = t1 - t0
    fixes = {k.lower(): v for k, v in (c.get("fixes") or {}).items()}

    def fix(w):
        m = re.match(r"^(\W*)(.*?)(\W*)$", w)
        return m[1] + fixes.get(m[2].lower(), m[2]) + m[3]
    words = [dict(x, w=fix(x["w"])) for x in words]
    if not force and not (MIN_S - 0.5 <= dur <= MAX_S + 0.5):
        return f"FEHLER {c['name']}: {dur:.1f}s liegt nicht zwischen 30 und 60 s (nicht gerendert)"
    sw, sh, _ = probe(src)
    vertical = sw / sh <= W / H + 0.02
    shots = [{"a": 0, "b": dur, "mode": "fit"}] if vertical else analyse(src, t0, dur, sw, sh)

    def shot_at(t):
        return next((s for s in shots if s["a"] <= t < s["b"]), shots[-1])
    ass = out / f"{c['name']}.ass"
    make_ass(words, t0, dur, c.get("hook"), lambda t: shot_at(t)["mode"] == "split", ass)
    dst = out / f"{c['name']}.mp4"
    tmp = out / f"{c['name']}.part.mp4"
    asset("fonts/Poppins-ExtraBold.ttf")
    n = int(round(dur * FPS))
    dec = subprocess.Popen(["ffmpeg", "-v", "error", "-ss", f"{t0:.3f}", "-t", f"{dur:.3f}", "-i", src, "-an",
                            "-vf", f"fps={FPS}", "-frames:v", str(n), "-pix_fmt", "bgr24", "-f", "rawvideo", "-"], stdout=subprocess.PIPE)
    pr = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-ss", f"{t0:.3f}", "-t", f"{dur:.3f}", "-i", src, "-vn",
                         "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"],
                        capture_output=True, text=True).stderr
    try:
        q = json.loads(pr[pr.rindex("{"):pr.rindex("}") + 1])
        gain = min(-14 - float(q["input_i"]), 30)
        # fester Pegel + Limiter statt dynamischem loudnorm: trifft -14 LUFS und pumpt nicht
        loud = f"volume={gain:.2f}dB,alimiter=limit=0.82:level=false:attack=3:release=60"
    except ValueError:
        loud = "loudnorm=I=-14:TP=-1.5:LRA=11"
    fade = f"afade=t=in:d=0.03,afade=t=out:st={dur-0.12:.3f}:d=0.12"
    enc = subprocess.Popen(
        ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
         "-ss", f"{t0:.3f}", "-t", f"{dur:.3f}", "-i", src, "-map", "0:v", "-map", "1:a:0",
         "-vf", f"ass={ass.name}:fontsdir={CACHE/'fonts'}", "-af", f"{loud},{fade}", "-ar", "48000",
         "-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k",
         "-movflags", "+faststart", "-t", f"{dur:.3f}", tmp.name], stdin=subprocess.PIPE, cwd=out)
    size, k, frame = sw * sh * 3, 0, None
    while k < n:
        b = dec.stdout.read(size)
        if len(b) == size:
            frame = np.frombuffer(b, np.uint8).reshape(sh, sw, 3)
        elif frame is None:
            break
        enc.stdin.write(compose(frame, shot_at(k / FPS), k / FPS, sw, sh).tobytes())
        k += 1
    enc.stdin.close(); dec.stdout.close(); dec.wait()
    if enc.wait() or k == 0:
        return f"FEHLER {c['name']}: ffmpeg ist abgebrochen"
    tmp.replace(dst)
    modes = ",".join(sorted({s["mode"] for s in shots})) if not vertical else "hochkant"
    return (f"ok {dst}  {dur:.1f}s  {t0:.1f}-{t1:.1f}  Bild:{modes}  {dst.stat().st_size/1e6:.0f} MB  "
            f"({time.time()-t_start:.0f}s)")


def cmd_render(a):
    work = Path(a.work).resolve(); out = work / "out"; out.mkdir(exist_ok=True)
    tr = json.load(open(work / "transcript.json")); clips = json.load(open(work / "clips.json"))
    for i, c in enumerate(clips):
        c["name"] = re.sub(r"[^\w-]+", "-", c.get("name") or f"clip-{i+1:02d}").strip("-")
    if len({c["name"] for c in clips}) < len(clips):
        sys.exit("clips.json: Namen müssen eindeutig sein")
    for n in ASSETS:
        asset(n)
    with ProcessPoolExecutor(a.jobs) as ex:
        res = []
        for r in ex.map(render_one, [(c, tr, out, a.force) for c in clips]):
            print(r, flush=True); res.append(r)
    sys.exit(any(r.startswith("FEHLER") for r in res))


if __name__ == "__main__":
    if not shutil.which("ffmpeg"):
        sys.exit("ffmpeg fehlt")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sp = ap.add_subparsers(dest="cmd", required=True)
    p = sp.add_parser("prep"); p.add_argument("source"); p.add_argument("work")
    p.add_argument("--lang"); p.add_argument("--model", default="large-v3-turbo"); p.set_defaults(fn=cmd_prep)
    p = sp.add_parser("render"); p.add_argument("work"); p.add_argument("--jobs", type=int, default=2)
    p.add_argument("--force", action="store_true", help="auch Clips außerhalb von 30-60 s"); p.set_defaults(fn=cmd_render)
    a = ap.parse_args(); a.fn(a)
