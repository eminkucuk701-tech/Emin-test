"""Virtuelle Kamera: wer ist im Bild, wie nah, wann Split-Screen."""
from dataclasses import dataclass, field

import cv2
import numpy as np

from .config import H, W
from .faces import FPS

SWITCH_COST = 45.0       # so viel "Sprech-Vorsprung" (Score x Bilder) braucht ein Wechsel -> keine Hektik
RELEVANT = 0.07          # Gesichter unter 7 % Bildhöhe steuern die Kamera nicht
FACE_Y = 0.36            # Augenhöhe im Ausschnitt
LOW = 0.62               # reicht das Gesicht meist tiefer, ist darunter kein Platz für Untertitel
LOW_PIC = 0.70           # dann füllt das Kamerabild nur den oberen Teil und läuft unten weich aus


@dataclass
class Seg:
    a: int
    b: int
    mode: str                       # face | both | split | fit
    ids: tuple = ()
    path: list = field(default_factory=list)   # je Teilbild (n, 3): Mitte x, Mitte y, Höhe des Ausschnitts (relativ)
    pic: int = 0                    # Bildhöhe in Pixeln, wenn unten Platz für Untertitel bleibt (0 = ganzes Format)


def _smooth(x, sigma):
    r = int(sigma * 3)
    if r < 1 or len(x) < 3:
        return x
    k = np.exp(-0.5 * (np.arange(-r, r + 1) / sigma) ** 2)
    return np.convolve(np.pad(x, r, mode="edge"), k / k.sum(), "valid")


def _box(x, k):
    """Gleitender Mittelwert über k Bilder, Länge bleibt gleich."""
    k = min(k, len(x)) | 1
    return np.convolve(np.pad(x.astype(float), k // 2, mode="edge"), np.ones(k) / k, "valid")[:len(x)]


def _deadzone(x, size):
    """Kamera steht still, bis sich die Person wirklich bewegt."""
    out, c = np.empty_like(x), x[0]
    for i, v in enumerate(x):
        if abs(v - c) > size:
            c = v - np.sign(v - c) * size
        out[i] = c
    return out


def choose_speaker(scores, switch=SWITCH_COST):
    """Viterbi: je Bild eine Person, Wechsel kosten etwas. scores: (n, k), nicht sichtbar = -6."""
    n, k = scores.shape
    s = np.clip(scores, -6, 3)
    cost, back = s[0].copy(), np.zeros((n, k), int)
    for t in range(1, n):
        best = int(cost.argmax())
        stay = cost >= cost[best] - switch
        back[t] = np.where(stay, np.arange(k), best)
        cost = np.where(stay, cost, cost[best] - switch) + s[t]
    path = np.empty(n, int)
    path[-1] = int(cost.argmax())
    for t in range(n - 1, 0, -1):
        path[t - 1] = back[t][path[t]]
    return path


def _runs(x):
    e = np.flatnonzero(np.diff(x)) + 1
    b = [0, *e.tolist(), len(x)]
    return [(p, q, x[p]) for p, q in zip(b, b[1:])]


def plan(vis, sw, sh, emphasis=(), out_w=W, out_h=H):
    """emphasis: [(t0, t1)] in Sekunden ab Clipbeginn -> sanfter Zoom."""
    cw = sh * out_w / out_h / sw                                    # Breite eines 9:16-Ausschnitts (relativ)
    segs = []
    if sw / sh <= out_w / out_h * 1.08:                             # schon Hochkant
        return [Seg(0, max(vis.n, 1), "fit")]
    for a, b in vis.shots:
        n = b - a
        tr = [(i, t) for i, t in enumerate(vis.tracks) if t.a < b and t.b > a and np.median(t.box[:, 3]) >= RELEVANT]
        seen = np.zeros(n, bool)
        for _, t in tr:
            seen[max(t.a, a) - a:min(t.b, b) - a] = True
        if seen.mean() < 0.35:
            segs.append(Seg(a, b, "fit"))
            continue
        sc = np.full((n, len(tr)), -6.0)
        for k, (_, t) in enumerate(tr):
            p, q = max(t.a, a), min(t.b, b)
            size = np.clip(np.median(t.box[:, 3]) / 0.25, 0, 1.2)   # wenn keiner spricht, zählt die Größe ein wenig
            sc[p - a:q - a, k] = np.clip(t.score[p - t.a:q - t.a], -3, 3) + 0.6 * size
        who = choose_speaker(sc)
        parts = [[p + a, q + a, "face", (int(tr[k][0]),)] for p, q, k in _runs(who)]
        parts = _split_zones(parts, sc, tr, a, b, cw)
        segs += [Seg(*p) for p in parts]
    segs = _merge_short(segs)
    for k, s in enumerate(segs):                        # sehr kurze Einstellung ohne Gesicht: ruhig bleiben, kein Layoutwechsel
        if s.mode == "fit" and s.b - s.a < 1.2 * FPS and len(segs) > 1:
            s.mode = "still"
    zoom = _emphasis_curve(vis.n, emphasis)
    for s in segs:
        _camera(s, vis, sw, sh, cw, zoom, out_w, out_h)
    if _sits_low(vis, segs, sw, sh, out_w, out_h):      # für den ganzen Clip gleich, damit das Layout nicht springt
        for s in segs:
            if s.mode in ("face", "both", "still"):
                s.pic, s.path = round(out_h * LOW_PIC / 2) * 2, []
                _camera(s, vis, sw, sh, cw, zoom, out_w, out_h)
    return segs


def _sits_low(vis, segs, sw, sh, out_w, out_h):
    """Typisch für Streamer-Kameras: Die Person sitzt tief, Untertitel würden Mund und Kinn verdecken."""
    low = []
    for s in segs:
        if s.mode in ("face", "both"):
            for i in range(s.a, s.b, 5):
                f = faces_out(vis, segs, (i + .5) / FPS, sw, sh, out_w, out_h)
                if f:
                    low.append(max(r[3] for r in f))
    return len(low) > 3 and float(np.percentile(low, 60)) > LOW * out_h


def _close(t1, t2, p, q, cw):
    x1 = np.median([t1.at(i)[0] for i in range(p, q, 5)])
    x2 = np.median([t2.at(i)[0] for i in range(p, q, 5)])
    w = np.median(t1.box[:, 2]) + np.median(t2.box[:, 2])
    return abs(x1 - x2) + w * 0.65 < cw * 0.92


def _split_zones(parts, sc, tr, a, b, cw):
    """Zwei Personen reden durcheinander oder schnell abwechselnd -> beide zeigen."""
    n = b - a
    if sc.shape[1] < 2:
        return parts
    vis2 = sc > -5.9
    order = np.argsort(-np.where(vis2, sc, -1.0).mean(0))
    i, j = int(order[0]), int(order[1])
    both = vis2[:, i] & vis2[:, j]
    talk = (sc[:, i] > 0.7) & (sc[:, j] > 0.7) & both
    busy = _box(talk, 2 * FPS) > 0.55
    # schnelle Wechsel: wer liegt vorn, ohne Wechselkosten
    lead = np.sign(_smooth(sc[:, i] - sc[:, j], 5)) * both
    flips = _box(np.abs(np.diff(lead, prepend=lead[0])) > 1, 6 * FPS) * min(6 * FPS, n)
    busy |= (flips >= 3) & both
    mode = "both" if both.any() and _close(tr[i][1], tr[j][1], a, b, cw) else "split"
    if mode == "both":
        busy |= both                                   # passen beide ins Bild, dann einfach beide zeigen
    ids = (int(tr[i][0]), int(tr[j][0]))
    if mode == "split":                                # linke Person nach oben
        ids = tuple(sorted(ids, key=lambda k: np.median(next(t for q, t in tr if q == k).box[:, 0])))
    lab = np.empty(n, object)
    for p, q, m, d in parts:
        for t in range(p - a, q - a):
            lab[t] = (m, d)
    for p, q, v in _runs(busy.astype(int)):
        if v and q - p >= 2.5 * FPS:
            for t in range(p, q):
                lab[t] = (mode, ids)
    out, s = [], 0
    for t in range(1, n + 1):
        if t == n or lab[t] != lab[s]:
            out.append([a + s, a + t, *lab[s]])
            s = t
    return out


def _merge_short(segs, least=int(0.8 * FPS)):
    """Mini-Stücke innerhalb einer Einstellung dem Nachbarn geben."""
    out = []
    for s in segs:
        if out and s.b - s.a < least and s.mode == "face" and out[-1].b == s.a and out[-1].mode == "face":
            out[-1].b = s.b
        elif out and out[-1].mode == s.mode == "fit":
            out[-1].b = s.b
        else:
            out.append(s)
    return out


def _emphasis_curve(n, emphasis, amount=0.09):
    z = np.zeros(max(n, 1))
    last = -99.0
    for t0, t1 in sorted(emphasis):
        if t0 - last < 5:                               # höchstens alle 5 s ein Zoom
            continue
        z[int(t0 * FPS):int(max(t1, t0 + 1.2) * FPS)] = amount
        last = t1
    return 1 + _smooth(z, 0.22 * FPS)


def _boxes(vis, k, a, b):
    """Gesichtsposition je Bild. Vor dem ersten Fund wird von der letzten bekannten Person dorthin geschwenkt."""
    tr = vis.tracks[k]
    x = np.array([tr.at(i) for i in range(a, b)])
    m = tr.a - a
    if m > 5:
        shot = next(p for p, q in vis.shots if p <= a < q)
        prev = [o for o in vis.tracks if shot <= o.a and o.b <= tr.a and np.median(o.box[:, 3]) >= RELEVANT]
        if prev:
            o = max(prev, key=lambda o: o.b)
            lo = max(o.b, a) - a
            for c in range(4):
                x[:m, c] = np.interp(np.arange(m), [lo, m], [o.box[-1][c], tr.box[0][c]])
    return x


def _camera(s, vis, sw, sh, cw, zoom, out_w, out_h):
    n = s.b - s.a
    zmax = max(1.0, min(1.5, sh / 700))                 # nicht so weit zoomen, dass es matschig wird
    z = zoom[s.a:s.b] if len(zoom) >= s.b else np.ones(n)
    if s.mode == "fit":
        s.path = [np.stack([np.full(n, .5), np.full(n, .5), np.ones(n)], 1)]
        return
    if s.mode == "still":
        hh = min(1.0, 1 / cw) * (.92 if s.pic else 1)
        s.path = [np.stack([np.full(n, .5), np.full(n, .5), np.full(n, hh)], 1)]
        return
    boxes = [_boxes(vis, k, s.a, s.b) for k in s.ids]
    if s.mode == "both":
        l = np.minimum(*[x[:, 0] - x[:, 2] / 2 for x in boxes])
        r = np.maximum(*[x[:, 0] + x[:, 2] / 2 for x in boxes])
        t = np.minimum(*[x[:, 1] - x[:, 3] / 2 for x in boxes])
        d = np.maximum(*[x[:, 1] + x[:, 3] / 2 for x in boxes])
        boxes = [np.stack([(l + r) / 2, (t + d) / 2, r - l, d - t], 1)]
    part_h = out_h / 2 if s.mode == "split" else s.pic or out_h
    for x in boxes:
        fh = float(np.median(x[:, 3]))
        if s.mode == "split":
            hh = np.clip(fh * 3.0, 0.42, 1.0)
        elif s.mode == "both":
            hh = np.clip(float(np.percentile(x[:, 2], 90)) * 1.25 / cw, 1 / zmax, 1.0)
        else:
            hh = np.clip(fh / 0.21, 1 / zmax, 1.0)
        if s.pic:                                        # oberen Rand weglassen, dort liegen oft Stream-Banner
            hh = min(hh, .92)
        hh = np.full(n, hh) / z
        ratio = out_w / part_h * sh / sw                 # Breite des Ausschnitts = hh * ratio
        hh = np.minimum(hh, 1 / ratio)
        dz = 0.10 * float(hh.mean()) * ratio
        cx = _smooth(_deadzone(_smooth(x[:, 0], 4), dz), 0.4 * FPS)
        cy = _smooth(_deadzone(_smooth(x[:, 1], 6), 0.05 * float(hh.mean())), 0.5 * FPS)
        # Person darf trotz Totzone nie an den Rand geraten
        cx = np.clip(cx, x[:, 0] - 0.22 * hh * ratio, x[:, 0] + 0.22 * hh * ratio)
        cx = _smooth(cx, 3)
        fy = 0.42 if s.mode == "split" else FACE_Y
        cy = cy + (0.5 - fy) * hh
        cx = np.clip(cx, hh * ratio / 2, 1 - hh * ratio / 2)
        cy = np.clip(cy, hh / 2, 1 - hh / 2)
        s.path.append(np.stack([cx, cy, hh], 1))


def seg_at(segs, t):
    i = t * FPS
    for s in segs:
        if i < s.b - 1e-6:
            return s
    return segs[-1]


def _views(s, t, out_h=H):
    """[(cx, cy, h, y0, Teilhöhe)] zum Zeitpunkt t (weich zwischen den 25-fps-Stützstellen)."""
    p = np.clip(t * FPS - s.a, 0, s.b - s.a - 1)
    i = int(p)
    f = p - i
    ph = s.pic or out_h // len(s.path)
    out = []
    for k, path in enumerate(s.path):
        v = path[i] * (1 - f) + path[min(i + 1, len(path) - 1)] * f
        out.append((*v, k * ph, ph))
    return out


def fit_rect(sw, sh, out_w=W, out_h=H):
    """Lage des ganzen Bildes im Hochformat (Breite, Höhe, x, y); Querformat leicht vergrößert."""
    s = max(out_w / sw, min(out_h / sh, out_w * 1.3 / sw)) if sw / sh > out_w / out_h else out_h / sh
    if sw / sh <= out_w / out_h * 1.08:
        s = max(out_w / sw, out_h / sh)
    w, h = sw * s, sh * s
    return w, h, (out_w - w) / 2, (out_h - h) / 2


def compose(f, segs, t, out_w=W, out_h=H):
    sh, sw = f.shape[:2]
    s = seg_at(segs, t)
    if s.mode == "fit":
        w, h, x, y = fit_rect(sw, sh, out_w, out_h)
        m = np.array([[w / sw, 0, x], [0, h / sh, y]])
        if h >= out_h - 2:
            return cv2.warpAffine(f, m, (out_w, out_h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
        k = max(out_w / sw, out_h / sh) / 8
        bg = cv2.resize(f, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
        y0, x0 = (bg.shape[0] - out_h // 8) // 2, (bg.shape[1] - out_w // 8) // 2
        bg = cv2.GaussianBlur(bg[max(y0, 0):max(y0, 0) + out_h // 8, max(x0, 0):max(x0, 0) + out_w // 8], (0, 0), 7)
        out = cv2.convertScaleAbs(cv2.resize(bg, (out_w, out_h), interpolation=cv2.INTER_CUBIC), alpha=0.6)
        y1, y2 = round(y), round(y + h)
        out[y1:y2] = cv2.warpAffine(f, np.array([[w / sw, 0, x], [0, h / sh, y - y1]]), (out_w, y2 - y1),
                                    flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
        return out
    out = np.empty((out_h, out_w, 3), np.uint8)
    for cx, cy, hh, y0, ph in _views(s, t, out_h):
        k = ph / (hh * sh)
        m = np.array([[k, 0, out_w / 2 - cx * sw * k], [0, k, ph / 2 - cy * sh * k]])
        out[y0:y0 + ph] = cv2.warpAffine(f, m, (out_w, ph), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    if s.pic:
        _fade_out(out, s.pic)
    if s.mode == "split":
        out[out_h // 2 - 3:out_h // 2 + 3] = 255
    return out


def _fade_out(out, y, blend=150):
    """Unter dem Bild weich weiterlaufen lassen: unterster Streifen gedehnt, stark unscharf, nach unten dunkler."""
    h, w = out.shape[:2]
    rest = h - y
    small = cv2.resize(out[y - 110:y], (w // 12, (rest + blend) // 12), interpolation=cv2.INTER_AREA)
    small = cv2.GaussianBlur(small, (0, 0), 7)
    soft = cv2.resize(small, (w, rest + blend), interpolation=cv2.INTER_CUBIC).astype(np.float32)
    k = np.linspace(1, .5, rest + blend, dtype=np.float32)[:, None, None]
    soft = soft * k + 14 * (1 - k)
    a = np.clip(np.arange(rest + blend, dtype=np.float32) / blend, 0, 1)[:, None, None]
    a = a * a * (3 - 2 * a)
    pic = out[y - blend:].astype(np.float32)
    pic[blend:] = soft[blend:]
    out[y - blend:] = np.clip(pic * (1 - a) + soft * a, 0, 255).astype(np.uint8)


def faces_out(vis, segs, t, sw, sh, out_w=W, out_h=H):
    """Rechtecke (x0, y0, x1, y1) aller sichtbaren Gesichter im fertigen Bild."""
    s, i, res = seg_at(segs, t), int(t * FPS), []
    for tr in vis.tracks:
        if not tr.a <= i < tr.b:
            continue
        cx, cy, w, h = tr.at(i)
        if s.mode == "fit":
            fw, fh, x, y = fit_rect(sw, sh, out_w, out_h)
            res.append((x + (cx - w / 2) * fw, y + (cy - h / 2) * fh, x + (cx + w / 2) * fw, y + (cy + h / 2) * fh))
            continue
        for vx, vy, hh, y0, ph in _views(s, t, out_h):
            k = ph / (hh * sh)
            x0, x1 = (out_w / 2 + ((cx + d * w / 2) - vx) * sw * k for d in (-1, 1))
            ya, yb = (y0 + ph / 2 + ((cy + d * h / 2) - vy) * sh * k for d in (-1, 1))
            ya, yb, x0, x1 = max(ya, y0), min(yb, y0 + ph), max(x0, 0), min(x1, out_w)
            if yb - ya > 8 and x1 - x0 > 8:
                res.append((x0, ya, x1, yb))
    return res
