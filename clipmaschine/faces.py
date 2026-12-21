"""Gesichter finden, verfolgen und erkennen, wer gerade spricht (LR-ASD: Lippenbewegung gegen Ton)."""
import os
from dataclasses import dataclass, field

import cv2
import numpy as np

from . import media
from .config import ASSETS

FPS = 25                 # Takt, mit dem das Sprechermodell trainiert ist
STEP = 3                 # Gesichtssuche in jedem dritten Bild
MIN_FACE = 0.05          # kleinste Gesichtshöhe relativ zur Bildhöhe


@dataclass
class Track:
    a: int                                   # erstes Bild
    box: np.ndarray                          # (n, 4): cx, cy, w, h relativ zum Bild
    score: np.ndarray = field(default=None)  # (n,): > 0 heißt "spricht"

    @property
    def b(self):
        return self.a + len(self.box)

    def at(self, i):
        return self.box[min(max(i - self.a, 0), len(self.box) - 1)]


@dataclass
class Vision:
    n: int                   # Bilder bei 25 fps
    shots: list              # [(a, b), ...]
    tracks: list


# ------------------------------------------------------------------ Ton-Merkmale (wie python_speech_features)
def mfcc(sig, sr=16000, numcep=13, nfilt=26, nfft=512):
    sig = np.append(sig[0], sig[1:] - 0.97 * sig[:-1])
    fl, fs = 400, 160
    n = 1 + max(0, int(np.ceil((len(sig) - fl) / fs)))
    sig = np.append(sig, np.zeros(max(0, (n - 1) * fs + fl - len(sig))))
    fr = np.lib.stride_tricks.sliding_window_view(sig, fl)[::fs][:n]
    ps = np.abs(np.fft.rfft(fr, nfft)) ** 2 / nfft
    energy = np.maximum(ps.sum(1), np.finfo(float).eps)
    mel = np.linspace(0, 2595 * np.log10(1 + sr / 2 / 700), nfilt + 2)
    b = np.floor((nfft + 1) * 700 * (10 ** (mel / 2595) - 1) / sr).astype(int)
    fb = np.zeros((nfilt, nfft // 2 + 1))
    for j in range(nfilt):
        for i in range(b[j], b[j + 1]):
            fb[j, i] = (i - b[j]) / (b[j + 1] - b[j])
        for i in range(b[j + 1], b[j + 2]):
            fb[j, i] = (b[j + 2] - i) / (b[j + 2] - b[j + 1])
    feat = np.log(np.maximum(ps @ fb.T, np.finfo(float).eps))
    k = np.arange(numcep)[:, None]
    dct = np.cos(np.pi * k * (2 * np.arange(nfilt) + 1) / (2 * nfilt)) * np.sqrt(2 / nfilt)
    dct[0] /= np.sqrt(2)
    c = feat @ dct.T * (1 + 11 * np.sin(np.pi * np.arange(numcep) / 22))
    c[:, 0] = np.log(energy)
    return c.astype(np.float32)


# ------------------------------------------------------------------ Gesichter
def _tracks(dets, shots):
    """Einzelfunde (alle STEP Bilder) zu durchgehenden Spuren verbinden, nie über einen Schnitt hinweg."""
    out = []
    for a, b in shots:
        open_ = []
        for i in range(a, b):
            if i not in dets:
                continue
            found = list(dets[i])
            for tr in sorted(open_, key=lambda t: -t[-1][0]):
                j, last = tr[-1]
                if i - j > FPS:
                    continue
                best = min(found, key=lambda d: abs(d[0] - last[0]) + abs(d[1] - last[1]), default=None)
                if best is not None and abs(best[0] - last[0]) < 0.6 * max(last[2], best[2]) \
                        and abs(best[1] - last[1]) < 0.6 * max(last[3], best[3]) and 0.55 < best[3] / last[3] < 1.8:
                    tr.append((i, best))
                    found.remove(best)
            open_ += [[(i, d)] for d in found]
        for tr in open_:
            if len(tr) < 4:
                continue
            idx = np.array([t[0] for t in tr])
            box = np.array([t[1] for t in tr], float)
            # erstes/letztes Stück bis zum Schnitt halten, wenn nur ein paar Bilder fehlen
            s = a if idx[0] - a <= 2 * STEP else idx[0]
            e = b if b - idx[-1] <= 3 * STEP else idx[-1] + 1
            full = np.stack([np.interp(np.arange(s, e), idx, box[:, k]) for k in range(4)], 1)
            out.append(Track(int(s), _median(full, 7)))
    return out


def _median(x, k):
    p = np.pad(x, ((k // 2, k // 2), (0, 0)), mode="edge")
    return np.median(np.lib.stride_tricks.sliding_window_view(p, k, axis=0), axis=-1)


def _session():
    import onnxruntime as ort
    o = ort.SessionOptions()
    o.log_severity_level = 3
    o.intra_op_num_threads = max(1, (os.cpu_count() or 2) // 2)
    return ort.InferenceSession(str(ASSETS / "lr_asd.onnx"), o, providers=["CPUExecutionProvider"])


def speaking_scores(crops, feat, start):
    """crops: (n,112,112) grau; feat: MFCC des ganzen Clips; Mittel über mehrere Fensterlängen."""
    global _SESSION
    if "_SESSION" not in globals():
        _SESSION = _session()
    n = len(crops)
    f = feat[start * 4:(start + n) * 4]
    if len(f) < n * 4:
        f = np.pad(f, ((0, n * 4 - len(f)), (0, 0)), mode="edge")
    total = np.zeros(n)
    for sec in (2, 3, 5):
        k = sec * FPS
        for i in range(0, n, k):
            j = min(n, i + k)
            if j - i < 8:                    # Reststück: mit Vorlauf rechnen
                i0 = max(0, j - k)
            else:
                i0 = i
            s = _SESSION.run(None, {"mfcc": f[None, i0 * 4:j * 4], "faces": crops[None, i0:j].astype(np.float32)})[0][0]
            total[i:j] += s[i - i0:]
    return total / 3


def analyse(src, vf, sw, sh, t0, dur):
    aw = 640
    ah = max(2, round(sh * aw / sw / 2) * 2)
    det = cv2.FaceDetectorYN.create(str(ASSETS / "yunet.onnx"), "", (aw, ah), 0.65, 0.3)
    dets, cuts, prev, n = {}, [0], None, 0
    for i, f in enumerate(media.frames(src, t0, dur, FPS, aw, ah, vf)):
        small = cv2.resize(f, (64, 36), interpolation=cv2.INTER_AREA)
        hist = cv2.calcHist([small], [0, 1, 2], None, [6, 6, 6], [0, 256] * 3).ravel() / (64 * 36)
        if prev is not None:
            diff = 0.5 * np.abs(hist - prev[0]).sum() + np.abs(small.astype(int) - prev[1]).mean() / 60
            if diff > 0.75 and i - cuts[-1] > 6:
                cuts.append(i)
        prev = (hist, small.astype(int))
        if i % STEP == 0 or i == cuts[-1]:
            _, d = det.detect(f)
            dets[i] = [] if d is None else [((x + w / 2) / aw, (y + h / 2) / ah, w / aw, h / ah)
                                            for x, y, w, h in d[:, :4].tolist() if h / ah >= MIN_FACE]
        n = i + 1
    shots = [(a, b) for a, b in zip(cuts, cuts[1:] + [n]) if b > a]
    tracks = _tracks(dets, shots)
    if not tracks:
        return Vision(n, shots, [])

    # zweiter Durchlauf in höherer Auflösung: Mundregion je Spur für das Sprechermodell
    bw = min(1280, sw // 2 * 2)
    bh = max(2, round(sh * bw / sw / 2) * 2)
    crops = [np.empty((len(t.box), 112, 112), np.uint8) for t in tracks]
    for i, f in enumerate(media.frames(src, t0, dur, FPS, bw, bh, vf, gray=True)):
        for t, c in zip(tracks, crops):
            if t.a <= i < t.b:
                cx, cy, w, h = t.box[i - t.a]
                bs = max(w * bw, h * bh) / 2 * 1.4          # Rand wie im Original (cropScale 0.4)
                yc = cy * bh + bs / 1.4 * 0.4
                m = np.array([[224 / (2 * bs), 0, 112 - cx * bw * 224 / (2 * bs) - 56],
                              [0, 224 / (2 * bs), 112 - yc * 224 / (2 * bs) - 56]])
                c[i - t.a] = cv2.warpAffine(f, m, (112, 112), flags=cv2.INTER_LINEAR, borderValue=110)
    pcm = media.audio(src, t0, dur) * 32767
    feat = mfcc(pcm.astype(np.float64)) if len(pcm) > 400 else np.zeros((n * 4, 13), np.float32)
    for t, c in zip(tracks, crops):
        s = speaking_scores(c, feat, t.a)
        k = min(9, len(s) // 2 * 2 - 1)
        t.score = np.convolve(np.pad(s, k // 2, mode="edge"), np.ones(k) / k, "valid") if k >= 3 else s
    return Vision(n, shots, tracks)
