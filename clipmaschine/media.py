"""Dünne Hülle um ffmpeg/ffprobe."""
import json
import subprocess
from dataclasses import dataclass

import numpy as np

from .config import ClipError


@dataclass
class Info:
    w: int
    h: int
    duration: float
    fps: float
    vcodec: str
    acodec: str | None


def probe(path):
    p = subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(path)],
                       capture_output=True, text=True)
    if p.returncode:
        raise ClipError("Das ist keine lesbare Videodatei. Vielleicht ist der Link nicht öffentlich?")
    r = json.loads(p.stdout)
    v = next((s for s in r["streams"] if s["codec_type"] == "video"), None)
    a = next((s for s in r["streams"] if s["codec_type"] == "audio"), None)
    if v is None:
        raise ClipError("In der Datei ist keine Videospur.")
    w, h = v["width"], v["height"]
    rot = next((abs(int(d["rotation"])) for d in v.get("side_data_list", []) if "rotation" in d), 0)
    if rot in (90, 270):
        w, h = h, w
    n, d = (v.get("avg_frame_rate") or "0/1").split("/")
    return Info(w, h, float(r["format"].get("duration") or 0), float(n) / float(d) if float(d) else 0,
                v["codec_name"], a["codec_name"] if a else None)


def frames(path, t0, dur, fps, w, h, vf="", gray=False):
    """Bilder nacheinander als Array (h, w[, 3]); vf läuft vor der Skalierung."""
    ch = 1 if gray else 3
    chain = ",".join(x for x in (vf, f"fps={fps}", f"scale={w}:{h}:flags=bicubic") if x)
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-ss", f"{t0:.3f}", "-t", f"{dur:.3f}", "-i", str(path), "-an", "-sn",
                          "-vf", chain, "-pix_fmt", "gray" if gray else "bgr24", "-f", "rawvideo", "-"],
                         stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
    size = w * h * ch
    try:
        while True:
            b = p.stdout.read(size)
            if len(b) < size:
                break
            yield np.frombuffer(b, np.uint8).reshape((h, w) if gray else (h, w, 3))
    finally:
        p.stdout.close()
        p.kill()
        p.wait()


def audio(path, t0=None, dur=None, sr=16000, ch=1):
    cmd = ["ffmpeg", "-v", "error"]
    if t0 is not None:
        cmd += ["-ss", f"{t0:.3f}", "-t", f"{dur:.3f}"]
    p = subprocess.run(cmd + ["-i", str(path), "-map", "0:a:0", "-ac", str(ch), "-ar", str(sr), "-f", "f32le", "-"],
                       capture_output=True)
    if p.returncode:
        raise ClipError("Das Video hat keine lesbare Tonspur.")
    a = np.frombuffer(p.stdout, np.float32)
    return a if ch == 1 else a[:len(a) // ch * ch].reshape(-1, ch)


def letterbox(path, info, samples=10):
    """Eingebrannte schwarze Balken oder Randlinien im Original finden -> (x, y, w, h) des echten Bilds."""
    w, h = info.w // 2 * 2, info.h // 2 * 2
    peak = np.zeros((h, w), np.uint8)
    for i in range(samples):
        for f in frames(path, info.duration * (i + 0.5) / samples, 0.2, 10, w, h, gray=True):
            peak = np.maximum(peak, f)
            break
    rows = np.where(np.percentile(peak, 97, axis=1) > 24)[0]
    cols = np.where(np.percentile(peak, 97, axis=0) > 24)[0]
    if len(rows) < h * 0.4 or len(cols) < w * 0.3:
        return 0, 0, w, h

    def inner(idx, n):
        a, b = int(idx[0]), int(idx[-1]) + 1
        return (a + 3) // 2 * 2 if a else 0, (b - 2) // 2 * 2 if b < n else n        # weiche Kante mit wegschneiden
    (x0, x1), (y0, y1) = inner(cols, w), inner(rows, h)
    return x0, y0, x1 - x0, y1 - y0
