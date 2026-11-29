"""Reusable audio bed tools for narrated shorts: decode, place clips, duck under the voice, protect dialogue.

    from mixbed import load, place, voice_activity, duck, protect_dialogue, speech_gap_report

Rules learned on Folge 6 (the user heard the hook voice drowned out):
- Mix everything except the voice into ONE bed file, then set the voice on top. The bed is ducked by the voice
  envelope (attack 40 ms, release 350 ms): music about -8 dB, effects about -4 dB.
- Then a dialogue-protection limiter keeps the bed at least GAP dB under the voice on every 20 ms frame
  (60 ms look-ahead, 200 ms release). Target: median gap >= 15 dB, 5th percentile >= 8 dB on clearly voiced frames.
- Broadband effects (whoosh, glitch, splash) belong in the gaps between sentences; low booms may sit under words.
"""
import subprocess
import numpy as np

SR = 44100


def load(path, sr=SR):
    raw = subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", str(sr), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()


def place(dst, clip, t, gain=1.0, dur=None, fade=0.0, sr=SR):
    L = len(clip) if dur is None else min(len(clip), int(dur * sr))
    y = clip[:L].copy()
    if fade:
        fo = min(L, int(fade * sr)); y[-fo:] *= np.linspace(1, 0, fo)
    i0 = int(max(0, t) * sr); j = min(len(dst), i0 + L)
    if j > i0:
        dst[i0:j] += gain * y[:j - i0]


def voice_activity(voice, n, sr=SR, thresh_db=-38, attack=0.04, release=0.35):
    """0..1 envelope (length n) that rises while the voice speaks."""
    hop = int(0.01 * sr); fr = len(voice) // hop
    rms = np.sqrt(np.mean(voice[:fr * hop].reshape(fr, hop) ** 2, axis=1) + 1e-12)
    act = (20 * np.log10(rms) > thresh_db).astype(np.float32)
    sm = np.zeros_like(act); a_up, a_dn = 1 - np.exp(-0.01 / attack), 1 - np.exp(-0.01 / release)
    for i in range(1, fr):
        k = a_up if act[i] > sm[i - 1] else a_dn
        sm[i] = sm[i - 1] + k * (act[i] - sm[i - 1])
    return np.interp(np.arange(n), np.arange(fr) * hop, sm, right=0).astype(np.float32)


def duck(track, env, depth):
    """depth 0..1: 0.6 is about -8 dB at full voice activity."""
    return track * (1 - depth * env)


def protect_dialogue(bed, voice, gap_db=12.0, sr=SR, lookahead=3, release=0.2):
    n = len(bed); h = int(0.02 * sr); nf = min(len(voice), n) // h
    vl = 20 * np.log10(np.sqrt(np.mean(voice[:nf * h].reshape(nf, h) ** 2, axis=1)) + 1e-9)
    bl = 20 * np.log10(np.sqrt(np.mean(bed[:nf * h].reshape(nf, h) ** 2, axis=1)) + 1e-9)
    want = np.where(vl > -40, np.minimum(0, (vl - gap_db) - bl), 0.0)
    for sh in range(1, lookahead + 1):
        want = np.minimum(want, np.concatenate([want[sh:], np.zeros(sh)]))
    gr = np.zeros(nf); r = 1 - np.exp(-0.02 / release)
    for i in range(nf):
        prev = gr[i - 1] if i else 0.0
        gr[i] = want[i] if want[i] < prev else prev + r * (want[i] - prev)
    g = np.interp(np.arange(n), np.arange(nf) * h + h / 2, 10 ** (gr / 20), left=1, right=1).astype(np.float32)
    return bed * g


def speech_gap_report(voice, bed, sr=SR, hop_ms=20):
    hop = int(hop_ms / 1000 * sr); n = min(len(voice), len(bed)) // hop
    db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
    V = np.array([db(voice[i * hop:(i + 1) * hop]) for i in range(n)]); B = np.array([db(bed[i * hop:(i + 1) * hop]) for i in range(n)])
    m = V > -28; d = V[m] - B[m]
    return {"median_gap_db": round(float(np.median(d)), 1), "p5_gap_db": round(float(np.percentile(d, 5)), 1),
            "share_below_9db": round(float((d < 9).mean() * 100), 1)}
