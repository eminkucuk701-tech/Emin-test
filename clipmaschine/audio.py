"""Ton: schneiden, Rauschen senken, Stimme klarer, -14 LUFS."""
import re
import subprocess

import numpy as np

from . import media
from .config import LUFS

SR = 48000


def assemble(src, tl):
    parts, fade = [], int(0.008 * SR)
    ramp = np.linspace(0, 1, fade)[:, None]
    for a, b in tl.keep:
        x = media.audio(src, a, b - a, SR, 2).copy()
        n = round((b - a) * SR)
        x = x[:n] if len(x) >= n else np.pad(x, ((0, n - len(x)), (0, 0)))
        if n > 2 * fade:
            x[:fade] *= ramp
            x[-fade:] *= ramp[::-1]
        parts.append(x)
    return np.concatenate(parts).astype(np.float32)


def snr(x):
    m = x.mean(1)
    n = int(0.05 * SR)
    f = m[:len(m) // n * n].reshape(-1, n)
    db = 20 * np.log10(np.sqrt((f ** 2).mean(1)) + 1e-7)
    return float(np.percentile(db, 90) - np.percentile(db, 5)), float(np.percentile(db, 5))


def _run(x, af):
    p = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-af", af,
                        "-f", "f32le", "-ar", str(SR), "-ac", "2", "-"], input=x.tobytes(), capture_output=True, check=True)
    y = np.frombuffer(p.stdout, np.float32).reshape(-1, 2)
    return y[:len(x)] if len(y) >= len(x) else np.pad(y, ((0, len(x) - len(y)), (0, 0)))


def loudness(x):
    p = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-",
                        "-af", "ebur128=peak=true", "-f", "null", "-"], input=x.tobytes(), capture_output=True)
    t = p.stderr.decode(errors="ignore")
    t = t[t.rindex("Summary:"):]
    return float(re.search(r"I:\s+(-?[\d.]+|-inf)", t)[1]), float(re.search(r"Peak:\s+(-?[\d.]+|-inf)", t)[1])


def master(x, ceiling=0.78):
    ratio, floor = snr(x)
    f = ["highpass=f=75"]
    denoise = ratio < 38 and floor > -72
    if denoise:                                     # nur wenn wirklich Grundrauschen da ist, und behutsam
        f.append(f"afftdn=nr={10 if ratio > 25 else 14}:nf={max(-80, min(-25, floor - 3)):.0f}:tn=1")
    f += ["equalizer=f=3200:t=q:w=1.1:g=1.5", "acompressor=threshold=-22dB:ratio=2.5:attack=12:release=160"]
    y = _run(x, ",".join(f))
    gain = 0.0
    for _ in range(3):
        z = _run(y, f"volume={gain:.2f}dB,alimiter=limit={ceiling:.3f}:level=false:attack=4:release=70")
        lufs, peak = loudness(z)
        if abs(lufs - LUFS) < 0.4 or not np.isfinite(lufs):
            break
        gain += LUFS - lufs
    return z, {"lufs": round(lufs, 1), "peak": round(peak, 1), "snr": round(ratio), "denoise": denoise}
