"""Einen Clip fertig rendern: Bildausschnitt, Farbe, Untertitel, Ton."""
import re
import subprocess
import wave

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

from . import audio, faces, media, reframe, subtitles
from .config import ASSETS, FONT, FPS, H, W, ClipError
from .cut import Timeline, clean

BLEND = 4               # weicher Übergang an entfernten Pausen (Bilder)


def clip_words(words, tl, fixes=()):
    """Wörter des Clips in Clipzeit, Hörfehler korrigiert, weggeschnittene Füllwörter entfernt."""
    fx = {clean(f["falsch"]): f["richtig"] for f in fixes if clean(f["falsch"]) and " " not in f["falsch"].strip()}
    out = []
    for w in words:
        mid = (w["s"] + w["e"]) / 2
        if not any(a - 0.02 <= mid <= b + 0.02 for a, b in tl.keep):
            continue
        t = w["w"]
        if clean(t) in fx:
            m = re.match(r"^(\W*)(.*?)(\W*)$", t, re.S)
            t = m[1] + fx[clean(t)].strip() + m[3]
        out.append({"w": t, "s": tl.to_out(w["s"]), "e": max(tl.to_out(w["e"]), tl.to_out(w["s"]) + 0.05)})
    return out


def find_phrase(phrase, words):
    """Zeitbereich (Originalzeit) einer wörtlichen Stelle."""
    p = [clean(x) for x in phrase.split() if clean(x)]
    c = [clean(w["w"]) for w in words]
    for i in range(len(c) - len(p) + 1):
        if p and c[i:i + len(p)] == p:
            return words[i]["s"], words[i + len(p) - 1]["e"]


def grade(samples):
    """Behutsame Farbkorrektur: Schwarz-/Weißpunkt und Helligkeit anhand mehrerer Bilder."""
    y = np.concatenate([cv2.cvtColor(s, cv2.COLOR_BGR2GRAY).ravel()[::7] for s in samples]).astype(float)
    lo, hi = np.percentile(y, 0.5), np.percentile(y, 99.5)
    lo, hi = min(lo, 14.0), max(hi, 225.0)
    med = np.clip((np.median(y) - lo) / (hi - lo), 0.02, 0.98)
    gamma = float(np.clip(np.log(med) / np.log(0.36), 0.92, 1.18))     # >1 = zu dunkel -> leicht aufhellen
    x = np.clip((np.arange(256) - lo) / (hi - lo), 0, 1) ** (1 / gamma)
    x = x + 0.035 * np.sin(2 * np.pi * (x - 0.5)) * (x > 0) * (x < 1)  # sanfte Kontrastkurve
    return np.clip(x * 255 + .5, 0, 255).astype(np.uint8), {"schwarz": round(lo), "weiss": round(hi), "gamma": round(gamma, 2)}


def analyse(src, crop, tl):
    x, y, w, h = crop
    vf = f"crop={w}:{h}:{x}:{y}"
    t0, t1 = tl.keep[0][0], tl.keep[-1][1]
    return faces.analyse(src, vf, w, h, t0, t1 - t0 + 0.2)


def render(src, crop, moment, words, tl: Timeline, vis, out, tmp, opts, progress=lambda p: None):
    """Schreibt out (mp4) und gibt den Bericht für die Qualitätskontrolle zurück."""
    x, y, w, h = crop
    vf = f"crop={w}:{h}:{x}:{y}"
    t0, t1 = tl.keep[0][0], tl.keep[-1][1]
    cw = clip_words(words, tl, moment["korrekturen"])
    emph = [find_phrase(p, words) for p in moment["zoom_stellen"]]
    segs = reframe.plan(vis, w, h, [(a - t0, b - t0) for a, b in filter(None, emph) if b > t0])

    def src_t(t):
        return tl.to_src(t) - t0
    kw = set(moment["schluesselwoerter"]) | {f["richtig"] for f in moment["korrekturen"]
                                              if clean(f["falsch"]) in map(clean, moment["schluesselwoerter"])}
    text, rep = subtitles.build(cw, tl.dur, kw, moment["titel"] if opts.get("hook", True) else None,
                                lambda t: reframe.faces_out(vis, segs, src_t(t), w, h),
                                lambda t: reframe.seg_at(segs, src_t(t)).mode == "split", shift=opts.get("shift", 0.0))
    ass = tmp / f"{out.stem}.ass"
    ass.write_text(text, encoding="utf-8")

    snd, arep = audio.master(audio.assemble(src, tl), opts.get("ceiling", 0.78))
    wav = tmp / f"{out.stem}.wav"
    with wave.open(str(wav), "wb") as f:
        f.setnchannels(2), f.setsampwidth(2), f.setframerate(audio.SR)
        f.writeframes((np.clip(snd, -1, 1) * 32767).astype("<i2").tobytes())

    samples = []
    for k in range(6):
        for fr in media.frames(src, t0 + (t1 - t0) * (k + .5) / 6, 0.2, 10, 320, max(2, round(h * 320 / w / 2) * 2), vf):
            samples.append(fr)
            break
    lut, crep = grade(samples)

    n = int(tl.dur * FPS)
    q = str(ass).replace("\\", "/").replace(":", "\\:").replace("'", "\\'")
    fd = str(ASSETS).replace("\\", "/").replace(":", "\\:").replace("'", "\\'")
    enc = subprocess.Popen(
        ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
         "-i", str(wav), "-vf", f"eq=saturation=1.05,unsharp=5:5:0.35:3:3:0,ass='{q}':fontsdir='{fd}'",
         "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-maxrate", "16M", "-bufsize", "32M", "-pix_fmt", "yuv420p",
         "-profile:v", "high", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
         "-c:a", "aac", "-b:a", "256k", "-cutoff", "18000", "-t", f"{n / FPS:.3f}", "-movflags", "+faststart", str(out)],
        stdin=subprocess.PIPE, stderr=subprocess.PIPE)
    it, idx, cur = media.frames(src, t0, t1 - t0 + 0.3, FPS, w, h, vf), -1, None
    piece, ghost, left, last = 0, None, 0, None
    best, cover = -1.0, None
    try:
        for i in range(n):
            t = i / FPS
            want = int((tl.to_src(t) - t0) * FPS + .5)
            while idx < want:
                f = next(it, None)
                if f is None:
                    break
                cur, idx = f, idx + 1
            if cur is None:
                raise ClipError("Das Video lässt sich an dieser Stelle nicht lesen.")
            g = cv2.LUT(reframe.compose(cur, segs, src_t(t)), lut)
            p = sum(o <= t + 1e-6 for o in tl.off) - 1
            if p != piece:
                piece, ghost, left = p, last, BLEND
            raw = g
            if left and ghost is not None:
                g = cv2.addWeighted(ghost, left / (BLEND + 1), g, 1 - left / (BLEND + 1), 0)
                left -= 1
            last = raw
            enc.stdin.write(g.tobytes())
            if i % 10 == 0 and t > 0.4:
                v = _cover_value(raw, reframe.faces_out(vis, segs, src_t(t), w, h))
                if v > best:
                    best, cover = v, raw.copy()
            if i % 60 == 0:
                progress(i / n)
        enc.stdin.close()
        err = enc.stderr.read().decode(errors="ignore")
        if enc.wait():
            raise ClipError(f"ffmpeg konnte den Clip nicht schreiben: {err[-300:]}")
    except BrokenPipeError:
        raise ClipError(f"ffmpeg ist abgebrochen: {enc.stderr.read().decode(errors='ignore')[-300:]}") from None
    finally:
        it.close()
        if enc.poll() is None:
            enc.kill()
    if cover is None:
        cover = last
    make_cover(cover, moment["titel"], out.with_suffix(".jpg"))
    layouts = {}
    for s in segs:
        layouts[s.mode] = round(layouts.get(s.mode, 0) + (s.b - s.a) / reframe.FPS, 1)
    return {"dauer": round(n / FPS, 2), "untertitel": rep, "ton": arep, "farbe": crep, "layouts": layouts,
            "sprecherwechsel": max(0, sum(s.mode == "face" for s in segs) - 1), "woerter": cw,
            "pausen_entfernt": round((t1 - t0) - tl.dur, 1)}


def _cover_value(f, fc):
    if not fc:
        return 0.0
    r = max(fc, key=lambda r: (r[2] - r[0]) * (r[3] - r[1]))
    c = f[int(r[1]):int(r[3]), int(r[0]):int(r[2])]
    if min(c.shape[:2]) < 40:
        return 0.0
    g = cv2.cvtColor(cv2.resize(c, (160, 200)), cv2.COLOR_BGR2GRAY)
    return float(cv2.Laplacian(g, cv2.CV_64F).var()) ** .5 * min(1.0, (r[3] - r[1]) / 380)


def make_cover(frame, title, path):
    im = Image.fromarray(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)).convert("RGBA")
    sh = np.zeros((H, W), np.uint8)
    yy = np.arange(H)
    sh[:] = (np.clip((yy - 1000) / 500, 0, 1) * 170).astype(np.uint8)[:, None]
    im = Image.composite(Image.new("RGBA", im.size, (0, 0, 0, 255)), im, Image.fromarray(sh))
    d, px = ImageDraw.Draw(im), 116
    while True:                                       # Titel in höchstens 4 Zeilen, innerhalb des 3:4-Ausschnitts im Profil
        rows = subtitles.wrap(title.upper(), px, W - 160)
        font = ImageFont.truetype(str(FONT), px)
        if (len(rows) <= 4 and max(font.getlength(r) for r in rows) <= W - 140) or px < 60:
            break
        px -= 6
    lh = px * 1.12
    y = 1600 - lh * len(rows)
    for k, r in enumerate(rows):
        d.text((W / 2, y + k * lh), r, font=font, anchor="ma", fill=(255, 230, 0) if k == len(rows) - 1 else "white",
               stroke_width=9, stroke_fill="black")
    im.convert("RGB").save(path, quality=92)
