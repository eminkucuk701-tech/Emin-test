"""Schnitt: Satzgrenzen, Pausen, Länge 30-60 s. Rechnet Original- in Clipzeit um."""
import re
from bisect import bisect_right
from dataclasses import dataclass

import numpy as np

from .config import MAX_S, MIN_S

FILLER = {"äh", "ähm", "öh", "öhm", "hm", "hmm", "ehm", "uh", "um", "uhm", "eh"}
WEAK_START = FILLER | {"ja", "also", "okay", "ok", "und", "genau", "naja", "halt", "well", "so", "and", "yeah"}


def clean(w):
    return re.sub(r"[^\w]", "", w).lower()


@dataclass
class Timeline:
    keep: list                                   # [(Original von, bis)]

    def __post_init__(self):
        self.off, t = [], 0.0
        for a, b in self.keep:
            self.off.append(t)
            t += b - a
        self.dur = t

    def to_src(self, t):
        i = max(0, bisect_right(self.off, t) - 1)
        return min(self.keep[i][0] + t - self.off[i], self.keep[i][1])

    def to_out(self, s):
        for (a, b), o in zip(self.keep, self.off):
            if s < a:
                return o
            if s <= b:
                return o + s - a
        return self.dur


class Loudness:
    """Pegel in 50-ms-Schritten über das ganze Video."""
    HOP = 0.05

    def __init__(self, pcm, sr=16000):
        n = int(self.HOP * sr)
        f = pcm[:len(pcm) // n * n].reshape(-1, n)
        self.db = 20 * np.log10(np.sqrt((f ** 2).mean(1)) + 1e-6)

    def mean(self, a, b):
        x = self.db[int(a / self.HOP):max(int(b / self.HOP), int(a / self.HOP) + 1)]
        return 10 * np.log10(np.mean(10 ** (x / 10))) if len(x) else -90.0


def timeline(words, loud, max_gap=0.45, lead=0.12, tail=0.28, lo=0.0, hi=1e9):
    """Pausen kürzen und Füllwörter entfernen. Laute Pausen (Lachen, Reaktion) bleiben."""
    ref = float(np.median([loud.mean(w["s"], w["e"]) for w in words]))
    words = [w for i, w in enumerate(words) if clean(w["w"]) not in FILLER or
             (i and w["s"] - words[i - 1]["e"] < 0.08 and i + 1 < len(words) and words[i + 1]["s"] - w["e"] < 0.08)]
    keep, a = [], max(words[0]["s"] - lead, lo)
    for x, y in zip(words, words[1:]):
        gap = y["s"] - x["e"]
        limit = 1.6 if loud.mean(x["e"], y["s"]) > ref - 9 else max_gap
        if gap > limit + 0.1:
            keep.append((a, x["e"] + min(tail, limit * 0.6)))
            a = y["s"] - lead
    keep.append((a, min(words[-1]["e"] + 0.35, hi)))
    out = []
    for p, q in keep:
        if out and p - out[-1][1] < 0.05:
            out[-1] = (out[-1][0], q)
        else:
            out.append((round(p, 3), round(max(q, p + 0.05), 3)))
    return Timeline(out)


def bounds(words, i, j, dur):
    """Platz vor dem ersten und nach dem letzten Wort, ohne Nachbarwörter anzuschneiden."""
    lo = words[i - 1]["e"] if i else 0.0
    hi = words[j]["s"] if j < len(words) else dur
    return min(lo, words[i]["s"]), max(hi, words[j - 1]["e"])


def fit(lines, words, a, b, loud, dur, tight=False):
    """Zeilen a..b (einschließlich) so anpassen, dass der fertige Clip 30-60 s hat.

    Gibt (a, b, wi, wj, Timeline) oder None zurück; gekürzt wird nur an Satzgrenzen."""
    gap = 0.3 if tight else 0.45

    def make(a, b):
        i, j = lines[a]["i"], lines[b]["j"]
        while j - i > 8 and clean(words[i]["w"]) in WEAK_START and \
                (words[i]["w"][-1:] in ",.!?" or clean(words[i]["w"]) in FILLER):
            i += 1                                               # schwacher Einstieg ("Ja, also, ...") weg
        lo, hi = bounds(words, i, j, dur)
        return i, j, timeline(words[i:j], loud, max_gap=gap, lo=lo, hi=hi)
    for _ in range(80):
        i, j, tl = make(a, b)
        if tl.dur > MAX_S - 0.3:
            if b - a < 1:
                return None
            # lieber hinten kürzen (der Einstieg ist der Hook), außer der Rest würde zu kurz
            if make(a, b - 1)[2].dur >= MIN_S + 0.3:
                b -= 1
            elif make(a + 1, b)[2].dur >= MIN_S + 0.3:
                a += 1
            else:
                return None
        elif tl.dur < MIN_S + 0.3:
            nxt = b + 1 < len(lines) and lines[b + 1]["s"] - lines[b]["e"] < 4
            prv = a > 0 and lines[a]["s"] - lines[a - 1]["e"] < 4
            if nxt and make(a, b + 1)[2].dur <= MAX_S - 0.3:
                b += 1
            elif prv and make(a - 1, b)[2].dur <= MAX_S - 0.3:
                a -= 1
            else:
                return None
        else:
            return a, b, i, j, tl
    return None
