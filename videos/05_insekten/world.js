// Folge 5 – Was passiert, wenn alle Insekten verschwinden? One canvas; every pixel is a function of t.
// Injected by build_hf.py: K (anchor times), SC (scene list), CARDS, SHAKES, DUR, META (sprite sizes, insect boxes), MAP.
const W = 1080, H = 1920, PW = 1215, PH = 2160;
// the first seek waits for this promise (dissolve fields + swarm are built after the images load)
window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {};
let markReady; window.__hf.buildReady["world"] = new Promise((r) => { markReady = r; });
const cv = document.getElementById("w-canvas");
const ctx = cv.getContext("2d");
const IMG = {};
const SPR = ["s_bee", "s_bumble", "s_wasp", "s_moth", "s_fly", "s_lady", "s_butterfly1", "s_butterfly2"];
const FOODS = ["apple", "bread", "cherries", "peach", "avocado", "blueberries", "rice", "kiwi", "watermelon", "corn", "melon", "cucumber"];
const WIND = { bread: "Weizen", rice: "Reis", corn: "Mais" };
const NAMES = ["beeflower_plate.jpg", "beeflower_bug.webp", "meadow.jpg", "meadow2.jpg", "mosquito_plate.jpg", "mosquito_bug.webp",
  "nest.jpg", "nest_empty.jpg", "dung_plate.jpg", "dung_bug.webp", "apple.jpg", "apple_close.jpg", "brush.webp", "cacao.jpg",
  "choc_plate.jpg", "choc_bug.webp", "malaise.jpg", ...SPR.map((s) => s + ".webp"), ...FOODS.map((f) => `f_${f}.png`)];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, u) => a + (b - a) * u;
const eio = (u) => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
const eout = (u) => 1 - Math.pow(1 - clamp(u), 3);
const ein = (u) => Math.pow(clamp(u), 3);
const backOut = (u) => { u = clamp(u); const c = 1.7; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
const win = (t, a, b, fi = 0.2, fo = 0.2) => clamp((t - a) / fi) * (1 - clamp((t - (b - fo)) / fo));
function rnd(i) { let x = (i | 0) ^ 0x9E3779B9; x = Math.imul(x ^ (x >>> 16), 0x85EBCA6B); x = Math.imul(x ^ (x >>> 13), 0xC2B2AE35); x ^= x >>> 16; return (x >>> 0) / 4294967296; }
const hash = (i) => rnd(i) * 2 - 1;
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let x = Math.imul(seed ^ seed >>> 15, 1 | seed); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
function vnoise(x, y, s) {  // smooth value noise 0..1
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const h = (a, b) => rnd(a * 7919 + b * 104729 + s * 15485863);
  const sx = xf * xf * (3 - 2 * xf), sy = yf * yf * (3 - 2 * yf);
  return lerp(lerp(h(xi, yi), h(xi + 1, yi), sx), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), sx), sy);
}
function shake(t, t0, d = 0.45, amp = 14) {
  const u = (t - t0) / d; if (u < 0 || u > 1) return [0, 0];
  const f = Math.floor(t * 60), k = (1 - u) * amp;
  return [hash(f * 3 + 1) * k, hash(f * 5 + 2) * k];
}

// ---------------------------------------------------------------- drawing helpers
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function txt(s, x, y, size, color = "#FFFFFF", o = {}) {
  ctx.save();
  ctx.globalAlpha = (o.alpha ?? 1);
  ctx.font = `${o.weight || 900} ${size}px Poppins`;
  ctx.textAlign = o.align || "center"; ctx.textBaseline = "middle";
  if (o.glow) { ctx.shadowColor = o.glow; ctx.shadowBlur = o.glowR || 30; }
  if (o.stroke) { ctx.lineJoin = "round"; ctx.lineWidth = o.stroke; ctx.strokeStyle = o.strokeColor || "#000"; ctx.strokeText(s, x, y); }
  ctx.fillStyle = color; ctx.fillText(s, x, y);
  ctx.restore();
}
function chip(s, x, y, size, bg, fg, alpha = 1, scale = 1, icon = null) {
  if (alpha <= 0.01 || scale <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.font = `900 ${size}px Poppins`; const iw = icon ? size * 1.15 : 0;
  const w = ctx.measureText(s).width + size * 1.1 + iw, h = size * 1.65;
  ctx.fillStyle = "rgba(0,0,0,.35)"; rr(-w / 2, -h / 2 + 8, w, h, h / 2); ctx.fill();
  ctx.fillStyle = bg; rr(-w / 2, -h / 2, w, h, h / 2); ctx.fill();
  if (icon) icon(-w / 2 + size * 0.55 + iw / 2, 0, size * 0.42, fg);
  ctx.fillStyle = fg; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(s, iw / 2, 2); ctx.restore();
}
function checkIcon(x, y, r, c) { ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = r * 0.42; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(x - r * 0.8, y); ctx.lineTo(x - r * 0.2, y + r * 0.62); ctx.lineTo(x + r * 0.9, y - r * 0.7); ctx.stroke(); ctx.restore(); }
function crossIcon(x, y, r, c) { ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = r * 0.42; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x - r * 0.7, y - r * 0.7); ctx.lineTo(x + r * 0.7, y + r * 0.7); ctx.moveTo(x + r * 0.7, y - r * 0.7); ctx.lineTo(x - r * 0.7, y + r * 0.7); ctx.stroke(); ctx.restore(); }
function stamp(s, x, y, t, t0, size = 92, color = "#E5372C", rot = -0.08) {
  if (t < t0) return; const u = clamp((t - t0) / 0.22);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(lerp(2.0, 1, eout(u)), lerp(2.0, 1, eout(u))); ctx.globalAlpha = clamp(u * 3);
  ctx.font = `900 ${size}px Poppins`; const w = ctx.measureText(s).width + 60, h = size * 1.35;
  ctx.fillStyle = "rgba(0,0,0,.35)"; rr(-w / 2, -h / 2, w, h, 18); ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 10; rr(-w / 2, -h / 2, w, h, 18); ctx.stroke();
  ctx.fillStyle = color; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(s, 0, 4); ctx.restore();
}
function timeCard(s, t, t0) {  // big timestamp slam with RGB split
  const d = t - t0; if (d < 0 || d > 1.0) return;
  const a = d < 0.75 ? 1 : 1 - (d - 0.75) / 0.25;
  const sc = lerp(1.6, 1, eout(d / 0.18));
  const off = d < 0.25 ? (1 - d / 0.25) * 16 : 0;
  ctx.save(); ctx.translate(W / 2 - 90, 690); ctx.scale(sc, sc);
  txt(s, -off, 0, 128, "rgba(255,40,60,.85)", { alpha: a * 0.8 });
  txt(s, off, 0, 128, "rgba(40,200,255,.85)", { alpha: a * 0.8 });
  txt(s, 0, 0, 128, "#FFFFFF", { alpha: a, stroke: 10, strokeColor: "#000" });
  ctx.restore();
}
function vignette(a = 0.65) {
  const g = ctx.createRadialGradient(W / 2, H * 0.45, 300, W / 2, H * 0.45, 1250);
  g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, `rgba(0,0,0,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
const GRAIN = [0, 1, 2, 3].map((k) => { const c = document.createElement("canvas"); c.width = 360; c.height = 640; const g = c.getContext("2d"); const d = g.createImageData(360, 640); const r = rng(100 + k); for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (r() - 0.5) * 120; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); return c; });
function grain(t, a = 0.09) { ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = "overlay"; ctx.imageSmoothingEnabled = false; ctx.drawImage(GRAIN[Math.floor(t * 24) % 4], 0, 0, W, H); ctx.restore(); }
// bleak grade after the insects are gone
const BLEAK = "saturate(0.72) contrast(1.06) brightness(0.94)";

// photo plate (1215×2160, centred), slow zoom s0→s1 over [t0,t1], handheld drift; returns the transform for overlays
function plate(name, t, s0, s1, t0, t1, o = {}) {
  const u = clamp((t - t0) / Math.max(0.01, t1 - t0)); const k = lerp(s0, s1, o.ease ? eio(u) : u);
  const hx = o.still ? 0 : 5 * Math.sin(t * 0.9 + 0.3) + 3 * Math.sin(t * 2.1), hy = o.still ? 0 : 4 * Math.sin(t * 1.3 + 1);
  const w = PW * k, h = PH * k, x = (W - w) / 2 + (o.ox || 0) + hx, y = (H - h) / 2 + (o.oy || 0) + hy;
  ctx.save(); if (o.filter) ctx.filter = o.filter; ctx.globalAlpha = o.alpha ?? 1; ctx.drawImage(IMG[name], x, y, w, h); ctx.restore();
  return { x, y, k };
}
const at = (P, fx, fy) => [P.x + fx * PW * P.k, P.y + fy * PH * P.k];

// ---------------------------------------------------------------- dissolve ("zu Staub zerfallen")
const DIS = {};
function makeDissolve(name, img, dx, dy, nPart = 2200, seed = 1) {
  const w = img.naturalWidth, h = img.naturalHeight;
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d", { willReadFrequently: true });
  g.drawImage(img, 0, 0); const src = g.getImageData(0, 0, w, h); const out = g.createImageData(w, h);
  const th = new Float32Array(w * h); const L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const pr = (x, y) => ux * x / w + uy * y / h;
  const c0 = Math.min(pr(0, 0), pr(w, 0), pr(0, h), pr(w, h)), c1 = Math.max(pr(0, 0), pr(w, 0), pr(0, h), pr(w, h));
  for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) {   // 2×2 blocks keep the build fast
    const base = (pr(x, y) - c0) / (c1 - c0);
    const n = vnoise(x / 38, y / 38, seed) * 0.65 + vnoise(x / 11, y / 11, seed + 9) * 0.35;
    const v = clamp(base * 0.72 + n * 0.28);
    th[y * w + x] = v; if (x + 1 < w) th[y * w + x + 1] = v;
    if (y + 1 < h) { th[(y + 1) * w + x] = v; if (x + 1 < w) th[(y + 1) * w + x + 1] = v; }
  }
  const r = rng(seed * 31 + 7), parts = [];
  let tries = 0;
  while (parts.length < nPart && tries < nPart * 40) {
    tries++; const x = Math.floor(r() * w), y = Math.floor(r() * h), i = (y * w + x) * 4;
    if (src.data[i + 3] < 140) continue;
    parts.push({ x, y, r: src.data[i], g: src.data[i + 1], b: src.data[i + 2], th: th[y * w + x], s: r(), v: r(), q: r() });
  }
  DIS[name] = { w, h, src, out, th, parts, c, g, img, last: -9 };
}
// p runs from 0 (intact) to 1 (gone); particles live in seconds after their pixel went
function drawDissolve(name, t, t0, dur, x, y, k, o = {}) {
  const D = DIS[name], e = 0.07;
  const p = (t - t0) / dur * (1 + e) - e * 0.5;
  if (p <= -e) { ctx.save(); if (o.filter) ctx.filter = o.filter; ctx.drawImage(D.img, x, y, D.w * k, D.h * k); ctx.restore(); return; }
  if (p < 1 + e) {
    if (D.last !== p) {
      const s = D.src.data, out = D.out.data, th = D.th;
      for (let i = 0, j = 0; i < th.length; i++, j += 4) {
        const a = s[j + 3]; if (a === 0) { out[j + 3] = 0; continue; }
        const dd = th[i] - p;
        if (dd < 0) { out[j + 3] = 0; continue; }
        if (dd < e) { const q = 1 - dd / e; out[j] = lerp(s[j], 255, q); out[j + 1] = lerp(s[j + 1], 196, q); out[j + 2] = lerp(s[j + 2], 120, q * 0.6); out[j + 3] = a * (0.55 + 0.45 * (1 - q)); }
        else { out[j] = s[j]; out[j + 1] = s[j + 1]; out[j + 2] = s[j + 2]; out[j + 3] = a; }
      }
      D.g.putImageData(D.out, 0, 0); D.last = p;
    }
    ctx.save(); if (o.filter) ctx.filter = o.filter; ctx.drawImage(D.c, x, y, D.w * k, D.h * k); ctx.restore();
  }
  // dust
  const wx = o.wind ?? 1, wy = o.lift ?? -0.55;
  ctx.save();
  for (const q of D.parts) {
    const tb = t0 + (q.th + e * 0.5) / (1 + e) * dur, age = t - tb, life = 0.75 + 0.7 * q.s;
    if (age <= 0 || age > life) continue;
    const u = age / life, sp = (260 + 420 * q.v) * (o.speed ?? 1);
    const px = x + q.x * k + (wx * sp * age + Math.sin(age * 6 + q.q * 9) * 26 * u) * (0.6 + k * 0.4);
    const py = y + q.y * k + (wy * sp * age - 90 * age * age + Math.cos(age * 5 + q.s * 7) * 18 * u) * (0.6 + k * 0.4);
    const sz = (1.5 + 4.5 * q.q) * (1 - u * 0.6) * Math.max(0.7, k);
    const hot = clamp(1 - age / 0.18);
    ctx.globalAlpha = (1 - u) * 0.95;
    ctx.fillStyle = `rgb(${Math.round(lerp(q.r, 255, hot))},${Math.round(lerp(q.g, 190, hot))},${Math.round(lerp(q.b, 110, hot))})`;
    ctx.fillRect(px, py, sz, sz);
  }
  ctx.restore();
}

// ---------------------------------------------------------------- swarm of real insects (cut-out macro photos)
const AVG = {};
let SWARM = [];
function buildSwarm() {
  for (const n of SPR) {   // average colour per sprite for its dust burst
    const im = IMG[n + ".webp"], c = document.createElement("canvas"); c.width = 24; c.height = 24; const g = c.getContext("2d", { willReadFrequently: true });
    g.drawImage(im, 0, 0, 24, 24); const d = g.getImageData(0, 0, 24, 24).data; let r = 0, gg = 0, b = 0, a = 0;
    for (let i = 0; i < d.length; i += 4) { const w = d[i + 3] / 255; r += d[i] * w; gg += d[i + 1] * w; b += d[i + 2] * w; a += w; }
    AVG[n] = [r / a, gg / a, b / a];
  }
  const kinds = ["s_bee", "s_bee", "s_bee", "s_bee", "s_bumble", "s_bumble", "s_wasp", "s_fly", "s_fly", "s_moth", "s_butterfly1", "s_butterfly2"];
  const r = rng(77);
  for (let i = 0; i < 70; i++) {
    const kind = kinds[Math.floor(r() * kinds.length)];
    const z = 0.18 + 0.82 * Math.pow(r(), 1.6);
    const mult = kind.startsWith("s_butterfly") ? 1.25 : kind === "s_lady" ? 0.55 : kind === "s_moth" ? 0.9 : 1;
    SWARM.push({ kind, z, size: lerp(38, 200, z * z) * mult, x0: -40 + r() * (W + 80), y0: lerp(260, 1500, r()), ax: 40 + r() * 140, ay: 30 + r() * 90,
      fx: 1.2 + r() * 2.6, fy: 1.6 + r() * 3, p1: r() * 6.28, p2: r() * 6.28, vx: (r() - 0.5) * 160, seed: i * 13 + 5, flap: 9 + r() * 7 });
  }
  SWARM.sort((a, b) => a.z - b.z);
}
function insectPos(q, t) {
  const x = q.x0 + q.ax * Math.sin(q.fx * t + q.p1) + q.vx * t;
  const y = q.y0 + q.ay * Math.sin(q.fy * t + q.p2) + 14 * Math.sin(t * 23 + q.seed);
  const dx = q.ax * q.fx * Math.cos(q.fx * t + q.p1) + q.vx, dy = q.ay * q.fy * Math.cos(q.fy * t + q.p2);
  return [x, y, dx, dy];
}
function drawInsect(q, t, alpha = 1, scale = 1) {
  const im = IMG[q.kind + ".webp"]; if (!im) return;
  const [x, y, dx, dy] = insectPos(q, t);
  const ar = im.naturalHeight / im.naturalWidth, w = q.size * scale, h = w * ar;
  ctx.save(); ctx.globalAlpha = alpha;
  const blur = q.z < 0.45 ? (0.45 - q.z) * 7 : q.z > 0.9 ? (q.z - 0.9) * 40 : 0;
  if (blur > 0.3) ctx.filter = `blur(${blur.toFixed(1)}px)`;
  ctx.translate(x, y);
  if (q.kind === "s_bee" || q.kind === "s_wasp" || q.kind === "s_lady") ctx.rotate(Math.atan2(dy, dx) + Math.PI / 2);
  else if (q.kind === "s_bumble" || q.kind === "s_fly") { if (dx > 0) ctx.scale(-1, 1); ctx.rotate(0.12 * Math.sin(t * 7 + q.seed)); }
  else { ctx.rotate(0.15 * Math.sin(t * 2 + q.seed)); ctx.scale(0.3 + 0.7 * Math.abs(Math.sin(t * q.flap + q.seed)), 1); }
  ctx.drawImage(im, -w / 2, -h / 2, w, h);
  ctx.restore();
  if (q.kind !== "s_lady" && !q.kind.startsWith("s_butterfly") && q.kind !== "s_moth") {  // motion smear along the flight path
    const sp = Math.hypot(dx, dy), ux = dx / (sp || 1), uy = dy / (sp || 1), len = Math.min(0.06 * sp, w * 0.35);
    ctx.save(); if (blur > 0.3) ctx.filter = `blur(${(blur + 1).toFixed(1)}px)`;
    for (const f of [0.5, 1]) { ctx.globalAlpha = alpha * 0.16; ctx.save(); ctx.translate(x - ux * len * f, y - uy * len * f);
      if (q.kind === "s_bee" || q.kind === "s_wasp") ctx.rotate(Math.atan2(dy, dx) + Math.PI / 2); else if (dx > 0) ctx.scale(-1, 1);
      ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore(); }
    ctx.restore();
  }
}
function insectVanish(q, t, tv) {   // fade + dust burst at tv
  const d = t - tv;
  if (d < 0) { drawInsect(q, t); return; }
  if (d < 0.14) drawInsect(q, t, 1 - d / 0.14, 1 - 0.25 * d / 0.14);
  if (d > 1.0) return;
  const [x, y] = insectPos(q, Math.min(t, tv)), c = AVG[q.kind], n = 8 + Math.floor(q.z * 18);
  ctx.save();
  for (let k = 0; k < n; k++) {
    const a = rnd(q.seed * 97 + k) * 6.28, sp = (40 + rnd(q.seed + k * 7) * 220) * (0.4 + q.z);
    const px = x + Math.cos(a) * sp * d + 260 * d * (0.4 + q.z), py = y + Math.sin(a) * sp * d - 120 * d;
    const hot = clamp(1 - d / 0.15);
    ctx.globalAlpha = (1 - d) * 0.9;
    ctx.fillStyle = `rgb(${Math.round(lerp(c[0], 255, hot))},${Math.round(lerp(c[1], 200, hot))},${Math.round(lerp(c[2], 120, hot))})`;
    const s = (1.5 + rnd(k + q.seed) * 4) * (0.5 + q.z);
    ctx.fillRect(px, py, s, s);
  }
  if (d < 0.12) { const g = ctx.createRadialGradient(x, y, 0, x, y, 40 * (0.5 + q.z)); g.addColorStop(0, `rgba(255,236,190,${0.7 * (1 - d / 0.12)})`); g.addColorStop(1, "rgba(255,236,190,0)"); ctx.fillStyle = g; ctx.fillRect(x - 60, y - 60, 120, 120); }
  ctx.restore();
}

// ---------------------------------------------------------------- map (Natural Earth outlines)
function drawMap(set, cx, cy, sc, hi, t, o = {}) {
  ctx.fillStyle = "#060A12"; ctx.fillRect(0, 0, W, H);
  const cosl = Math.cos(cy * Math.PI / 180), oy = o.oy ?? 760;
  const P = (lon, lat) => [W / 2 + (lon - cx) * sc * cosl, oy - (lat - cy) * sc];
  // graticule
  ctx.strokeStyle = "rgba(120,160,220,.08)"; ctx.lineWidth = 1.5;
  for (let lon = Math.floor((cx - 60) / 5) * 5; lon < cx + 60; lon += 5) { const [x] = P(lon, cy); ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let lat = Math.floor((cy - 40) / 5) * 5; lat < cy + 40; lat += 5) { const [, y] = P(cx, lat); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  for (const c of MAP[set]) {
    const isHi = c.iso === hi;
    ctx.beginPath();
    for (const ring of c.rings) { for (let i = 0; i < ring.length; i += 2) { const [x, y] = P(ring[i], ring[i + 1]); if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.closePath(); }
    if (isHi) {
      const pulse = 0.75 + 0.25 * Math.sin(t * 5);
      ctx.save(); ctx.shadowColor = "rgba(229,55,44,.9)"; ctx.shadowBlur = 40 * pulse; ctx.fillStyle = "#5A1416"; ctx.fill(); ctx.restore();
      ctx.strokeStyle = "#FF5A4E"; ctx.lineWidth = 4; ctx.stroke();
    } else { ctx.fillStyle = "#1A2335"; ctx.fill(); ctx.strokeStyle = "#2E3B55"; ctx.lineWidth = 1.5; ctx.stroke(); }
  }
  return P;
}
function pin(x, y, t, t0, label) {
  if (t < t0) return;
  const u = backOut((t - t0) / 0.4);
  for (let k = 0; k < 3; k++) { const ph = ((t - t0) * 0.9 + k / 3) % 1; ctx.strokeStyle = `rgba(255,214,10,${0.8 * (1 - ph)})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, 14 + ph * 90, 0, 7); ctx.stroke(); }
  ctx.save(); ctx.translate(x, y); ctx.scale(u, u); ctx.shadowColor = "#FFD60A"; ctx.shadowBlur = 30; ctx.fillStyle = "#FFD60A"; ctx.beginPath(); ctx.arc(0, 0, 14, 0, 7); ctx.fill(); ctx.restore();
  if (label) chip(label, x, y - 80, 40, "#FFFFFF", "#111", clamp((t - t0 - 0.1) / 0.25), backOut((t - t0 - 0.1) / 0.4));
}

// ---------------------------------------------------------------- scenes
const S = {};
S.hook = (t, u, d, t0) => {   // macro bee on echinacea, dissolves on "verschwinden"
  const P = plate("beeflower_plate.jpg", t, 1.0, 1.1, 0, d + 0.6);
  const b = META.insects.beeflower;
  drawDissolve("beeflower", t, K.verschwinden, 0.62, P.x + b.x * P.k, P.y + b.y * P.k, P.k, { wind: 1, lift: -0.45 });
};
S.swarm = (t, u, d, t0) => {  // wide meadow full of insects -> wave of dust from left to right
  const k = lerp(1.12, 1.0, eout(u / 0.5));
  const grade = t > K.erde + 0.3 ? `saturate(${lerp(1, 0.75, clamp((t - K.erde - 0.3) / 2.5)).toFixed(3)})` : "none";
  plate("meadow.jpg", t, k, k, 0, 1, { filter: grade });
  for (const q of SWARM) {
    const [x] = insectPos(q, t);
    const tv = K.erde + 0.02 + clamp(x / W, -0.1, 1.1) * 0.5 + rnd(q.seed) * 0.14;
    insectVanish(q, t, tv);
  }
  // counter (10 Trillionen -> 0)
  if (t > K.zehn - 0.05) {
    const a = clamp((t - K.zehn + 0.05) / 0.2), dn = clamp((t - K.einfach) / Math.max(0.2, K.weg - K.einfach + 0.05));
    const v = 1e19 * (1 - ein(dn));
    const big = dn >= 1 ? "0" : "10 Trillionen";
    const pop = dn >= 1 ? lerp(1.5, 1, eout((t - K.weg - 0.05) / 0.2)) : backOut((t - K.zehn + 0.05) / 0.35);
    ctx.save(); ctx.translate(450, 600); ctx.scale(pop, pop);
    txt(big, 0, 0, dn >= 1 ? 190 : 104, dn >= 1 ? "#FF453A" : "#FFD60A", { stroke: 14, strokeColor: "#000", alpha: a, glow: dn >= 1 ? "rgba(255,60,50,.7)" : "rgba(255,200,60,.6)", glowR: 30 });
    ctx.restore();
    const digits = Math.round(v).toLocaleString("de-DE");
    txt(digits, 450, 720, digits.length > 20 ? 34 : 54, "#FFFFFF", { stroke: 7, strokeColor: "#000", alpha: a, weight: 800 });
    txt("Insekten", 450, 790, 46, "#FFFFFF", { stroke: 8, strokeColor: "#000", alpha: a });
  }
};
S.mosquito = (t, u, d, t0) => {
  const frz = t > K.oder ? clamp((t - K.oder) / 0.35) : 0;
  const filter = frz > 0 ? `saturate(${lerp(1, 0.25, frz).toFixed(2)}) contrast(${lerp(1, 1.25, frz).toFixed(2)})` : "none";
  const rb = 12 * clamp((t - K.mueckenA) / 0.6);
  const P = plate("mosquito_plate.jpg", t, 1.0, 1.08 + 0.1 * frz, t0, t0 + d, { filter: (filter === "none" ? "" : filter + " ") + `blur(${rb.toFixed(1)}px)` });
  const b = META.insects.mosquito;
  drawDissolve("mosquito", t, K.mueckenA - 0.08, 0.55, P.x + b.x * P.k, P.y + b.y * P.k, P.k, { wind: -0.8, lift: -0.5, filter });
  const ca = clamp((t - K.mehr) / 0.2);
  chip("Keine Mücken", 450, 470, 50, "#34C759", "#FFFFFF", ca * (1 - frz * 0.6), backOut((t - K.mehr) / 0.4), checkIcon);
  if (frz > 0) { ctx.save(); ctx.globalAlpha = 0.35 * frz * (0.7 + 0.3 * Math.sin(t * 18)); const g = ctx.createRadialGradient(W / 2, H * 0.45, 200, W / 2, H * 0.45, 1100); g.addColorStop(0, "rgba(120,0,0,0)"); g.addColorStop(1, "rgba(160,0,0,1)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }
};
function scope(t, x0, x1, y, amp, flat) {   // oscilloscope line that goes flat
  ctx.save(); ctx.strokeStyle = "rgba(120,255,170,.95)"; ctx.shadowColor = "rgba(80,255,150,.9)"; ctx.shadowBlur = 18; ctx.lineWidth = 5; ctx.beginPath();
  for (let x = x0; x <= x1; x += 6) {
    const n = Math.sin(x * 0.045 + t * 21) * 0.5 + Math.sin(x * 0.11 - t * 37) * 0.3 + Math.sin(x * 0.27 + t * 53) * 0.2;
    const yy = y + n * amp * (1 - flat);
    if (x === x0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
  }
  ctx.stroke(); ctx.restore();
}
S.silence = (t, u, d, t0) => {
  plate("meadow2.jpg", t, 1.06, 1.0, t0, t0 + d, { filter: "saturate(0.55) brightness(0.8) contrast(1.05)", still: true });
  ctx.fillStyle = "rgba(4,10,20,.35)"; ctx.fillRect(0, 0, W, H);
  const flat = clamp((t - K.stille + 0.05) / 0.5);
  ctx.save(); ctx.fillStyle = "rgba(0,0,0,.55)"; rr(140, 520, 620, 200, 30); ctx.fill(); ctx.restore();
  scope(t, 170, 730, 620, 70, flat);
  txt(flat >= 1 ? "0 dB" : "Lautstärke", 450, 555, 26, "rgba(255,255,255,.75)", { weight: 700 });
  const items = [["Kein Summen", K.summen, 830], ["Kein Zirpen", K.zirpen, 930]];
  for (const [s, tt, y] of items) chip(s, 450, y, 46, "#E5372C", "#FFFFFF", clamp((t - tt + 0.05) / 0.2), backOut((t - tt + 0.05) / 0.4), crossIcon);
};
S.birds = (t, u, d, t0) => {
  plate("nest.jpg", t, 1.12, 1.3, t0, t0 + d, { oy: 130, filter: "saturate(0.95)" });
  if (t > K.insektenB - 0.05) {
    chip("Futter: Insekten", 450, 470, 48, "#FFFFFF", "#14213D", clamp((t - K.insektenB + 0.05) / 0.2), backOut((t - K.insektenB + 0.05) / 0.4));
    stamp("WEG", 450, 600, t, K.insektenB + 0.25, 96);
  }
};
S.empty = (t, u, d, t0) => {
  plate("nest_empty.jpg", t, 1.18, 1.05, t0, t0 + d + 0.5, { filter: "saturate(0.45) brightness(0.85) contrast(1.08)" });
  ctx.fillStyle = "rgba(10,14,24,.25)"; ctx.fillRect(0, 0, W, H);
};
S.dung = (t, u, d, t0) => {
  const stink = clamp((t - K.stinkt + 0.1) / 0.5);
  const tl = clamp((t - K.liegen + 0.4) / 1.4);   // time-lapse: darker, mouldy
  const filter = `saturate(${lerp(0.85, 0.6, tl).toFixed(2)}) brightness(${lerp(1, 0.78, tl).toFixed(2)}) sepia(${(0.25 * tl).toFixed(2)}) hue-rotate(${(18 * tl).toFixed(0)}deg)`;
  const wob = stink > 0 ? Math.sin(t * 9) * 6 * stink : 0;
  const P = plate("dung_plate.jpg", t, 1.0, 1.12, t0, t0 + d, { filter, ox: wob });
  const b = META.insects.dung;
  drawDissolve("dung", t, K.kot - 0.05, 0.55, P.x + b.x * P.k, P.y + b.y * P.k, P.k, { wind: 1, lift: -0.6, filter });
  if (t > K.liegen - 0.4) {
    const days = Math.round(lerp(21, 90, eio(clamp((t - K.liegen + 0.4) / 1.6))));
    chip(`Tag ${days}`, 450, 470, 48, "rgba(10,14,24,.85)", "#FFD60A", clamp((t - K.liegen + 0.4) / 0.2), 1);
  }
  if (stink > 0) {   // rising stink haze
    const [cx, cy] = at(P, 0.62, 0.62);
    ctx.save(); ctx.globalCompositeOperation = "screen";
    for (let k = 0; k < 14; k++) {
      const ph = ((t - K.stinkt) * 0.45 + k / 14) % 1, x = cx + Math.sin(k * 2.3 + t * 1.7) * 160 * ph + (rnd(k) - 0.5) * 260, y = cy - ph * 700;
      const r = 70 + ph * 160, g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(150,190,40,${0.22 * stink * (1 - ph)})`); g.addColorStop(1, "rgba(150,190,40,0)"); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    ctx.restore();
    ctx.save(); ctx.strokeStyle = `rgba(170,210,60,${0.75 * stink})`; ctx.lineWidth = 8; ctx.lineCap = "round";
    for (let k = 0; k < 3; k++) { const x0 = cx - 120 + k * 120; ctx.beginPath(); for (let j = 0; j <= 20; j++) { const yy = cy - 140 - j * 16 - ((t * 120) % 16); const xx = x0 + Math.sin(j * 0.7 + t * 6 + k) * 22; if (j === 0) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy); } ctx.stroke(); }
    ctx.restore();
  }
};
S.blossom = (t, u, d, t0) => {
  const sway = Math.sin(t * 1.4) * 8;
  const P = plate("apple.jpg", t, 1.0, 1.1, t0, t0 + d, { ox: sway, filter: BLEAK });
  // petals drifting down (no fruit without pollination)
  ctx.save();
  for (let k = 0; k < 22; k++) {
    const ph = ((t - t0) * (0.18 + rnd(k) * 0.12) + rnd(k + 50)) % 1;
    const x = 120 + rnd(k + 3) * 900 + Math.sin(ph * 9 + k) * 70 + ph * 140, y = -60 + ph * 2000, r = 14 + rnd(k + 9) * 12;
    ctx.save(); ctx.translate(x, y); ctx.rotate(ph * 12 + k); ctx.scale(1, 0.45 + 0.55 * Math.abs(Math.sin(ph * 14 + k)));
    ctx.fillStyle = `rgba(255,${Math.round(220 + rnd(k) * 30)},${Math.round(232 + rnd(k + 1) * 20)},.85)`; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.7, 0, 0, 7); ctx.fill(); ctx.restore();
  }
  ctx.restore();
  // search reticle
  if (t > K.keine - 0.1) {
    const v = clamp((t - K.keine + 0.1) / Math.max(0.5, K.kommt - K.keine + 0.6));
    const x = lerp(260, 700, v) + Math.sin(v * 9) * 60, y = lerp(560, 860, v) + Math.cos(v * 7) * 70;
    ctx.save(); ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, 90, 0, 7); ctx.stroke();
    for (const a of [0, 1.57, 3.14, 4.71]) { ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * 70, y + Math.sin(a) * 70); ctx.lineTo(x + Math.cos(a) * 112, y + Math.sin(a) * 112); ctx.stroke(); }
    ctx.restore();
    chip(t > K.biene ? "Bienen: 0" : "Suche Bienen …", 450, 470, 48, t > K.biene ? "#E5372C" : "rgba(10,14,24,.85)", "#FFFFFF", clamp((t - K.keine + 0.1) / 0.2), t > K.biene ? backOut((t - K.biene) / 0.35) : 1);
  }
};
S.hand = (t, u, d, t0) => {
  const P = plate("apple_close.jpg", t, 1.0, 1.06, t0, t0 + d, { filter: BLEAK });
  const dabs = K.dabs;  // times
  const pts = [[0.40, 0.69], [0.78, 0.28], [0.17, 0.37], [0.74, 0.56]];
  // brush path: hop from blossom to blossom, dab = short press
  let i = 0; while (i + 1 < dabs.length && t >= dabs[i + 1] - 0.25) i++;
  const tPrev = i > 0 ? dabs[i - 1] : t0 - 0.4, tNext = dabs[i];
  const mv = clamp((t - (tPrev + 0.15)) / Math.max(0.1, tNext - tPrev - 0.25));
  const from = i > 0 ? at(P, ...pts[i - 1]) : [1250, 1700], to = at(P, ...pts[i]);
  const press = Math.exp(-Math.pow((t - tNext) / 0.07, 2));
  const bx = lerp(from[0], to[0], eio(mv)), by = lerp(from[1], to[1], eio(mv)) - Math.sin(mv * Math.PI) * 120 + press * 10;
  // pollen puffs at each dab
  ctx.save();
  dabs.forEach((td, j) => {
    const dd = t - td; if (dd < 0 || dd > 1.3) return; const [px, py] = at(P, ...pts[j]);
    for (let k = 0; k < 26; k++) { const a = rnd(j * 50 + k) * 6.28, sp = 40 + rnd(j * 70 + k) * 160; ctx.globalAlpha = (1 - dd / 1.3) * 0.9; ctx.fillStyle = "#FFD23F"; const s = 2 + rnd(k + j) * 4; ctx.fillRect(px + Math.cos(a) * sp * dd, py + Math.sin(a) * sp * dd + 60 * dd * dd, s, s); }
  });
  ctx.restore();
  // brush: local +x points from the bristle tip towards the handle; handle leaves the frame top-right (held off-screen)
  const im = IMG["brush.webp"], bw = 330, bh = bw * im.naturalHeight / im.naturalWidth;
  const tip = [0.96 * bw, 0.70 * bh], base = [0.05 * bw, 0.24 * bh];
  const phi = Math.atan2(base[1] - tip[1], base[0] - tip[0]), L = Math.hypot(base[0] - tip[0], base[1] - tip[1]);
  ctx.save(); ctx.translate(bx, by); ctx.rotate(-0.85 + 0.05 * Math.sin(t * 3));
  const g = ctx.createLinearGradient(0, -30, 0, 30); g.addColorStop(0, "#FF6B7D"); g.addColorStop(0.35, "#D0142F"); g.addColorStop(1, "#5E0613");
  ctx.fillStyle = "rgba(0,0,0,.25)"; rr(L + 40, -18, 1600, 56, 28); ctx.fill();
  ctx.fillStyle = g; rr(L + 40, -27, 1600, 54, 27); ctx.fill();
  const m = ctx.createLinearGradient(0, -36, 0, 36); m.addColorStop(0, "#F4F6F9"); m.addColorStop(0.45, "#A3ACB7"); m.addColorStop(1, "#454B53");
  ctx.fillStyle = m; rr(L - 40, -36, 130, 72, 14); ctx.fill();
  ctx.save(); ctx.rotate(-phi); ctx.drawImage(im, -tip[0], -tip[1], bw, bh); ctx.restore();
  ctx.restore();
  const n = dabs.filter((x) => t >= x).length;
  if (n > 0) chip(`Blüte ${n}`, 450, 470, 48, "rgba(10,14,24,.85)", "#FFD60A", 1, backOut((t - dabs[n - 1]) / 0.3));
};
S.china = (t, u, d, t0) => {
  const z = eio(clamp(u / 1.1));
  const sc = lerp(9, 38, z), cx = lerp(100, 103.85, z), cy = lerp(34, 31.68, z);
  const P = drawMap("asia", cx, cy, sc, "CHN", t);
  const [x, y] = P(103.85, 31.68);
  pin(x, y, t, K.chinas - 0.15, "Maoxian, Sichuan");
  chip("Äpfel: Bestäubung per Hand", 450, 470, 42, "#FFD60A", "#111", clamp((t - K.passiert) / 0.2), backOut((t - K.passiert) / 0.4));
  txt("CHINA", x - 10, y + 150, 64, "rgba(255,120,110,.9)", { alpha: clamp(u / 0.4) * (1 - clamp((t - K.chinas) / 0.4) * 0.5), weight: 900 });
};
S.crops = (t, u, d, t0) => {
  ctx.fillStyle = "#07090F"; ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(450, 700, 40, 450, 700, 700); glow.addColorStop(0, "rgba(255,214,10,.10)"); glow.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
  const hp = backOut((t - K.drei + 0.05) / 0.4);
  if (t > K.drei - 0.05) { ctx.save(); ctx.translate(450, 400); ctx.scale(hp, hp); txt(t > K.vier - 0.05 ? "3 von 4" : "3", 0, 0, 104, "#FFD60A", { stroke: 12, strokeColor: "#000" }); ctx.restore(); }
  const gone = FOODS.filter((f) => !WIND[f]);
  FOODS.forEach((f, i) => {
    const col = i % 4, row = Math.floor(i / 4), x = 195 + col * 170, y = 600 + row * 165;
    const appear = backOut((t - t0 - 0.05 - i * 0.04) / 0.35);
    const gi = gone.indexOf(f), tv = gi >= 0 ? K.vanish0 + gi * K.vanishStep : 1e9;
    const dv = t - tv;
    if (dv < 0) { ctx.save(); ctx.translate(x, y); ctx.scale(appear, appear); ctx.drawImage(IMG[`f_${f}.png`], -66, -66, 132, 132); ctx.restore(); }
    else if (dv < 0.9) {
      if (dv < 0.12) { ctx.save(); ctx.globalAlpha = 1 - dv / 0.12; ctx.translate(x, y); ctx.scale(1 + dv * 2, 1 + dv * 2); ctx.drawImage(IMG[`f_${f}.png`], -66, -66, 132, 132); ctx.restore(); }
      ctx.save(); for (let k = 0; k < 22; k++) { const a = rnd(i * 40 + k) * 6.28, sp = 60 + rnd(i * 90 + k) * 260; ctx.globalAlpha = (1 - dv / 0.9) * 0.85; ctx.fillStyle = ["#FF6B5A", "#FFD60A", "#9BE06B", "#FFFFFF"][k % 4]; const s = 3 + rnd(k * 3 + i) * 5; ctx.fillRect(x + Math.cos(a) * sp * dv, y + Math.sin(a) * sp * dv - 80 * dv, s, s); } ctx.restore();
      ctx.save(); ctx.globalAlpha = 0.25; ctx.strokeStyle = "#FFFFFF"; ctx.setLineDash([8, 10]); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 60, 0, 7); ctx.stroke(); ctx.restore();
    } else { ctx.save(); ctx.globalAlpha = 0.22; ctx.strokeStyle = "#FFFFFF"; ctx.setLineDash([8, 10]); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 60, 0, 7); ctx.stroke(); ctx.restore(); }
    if (WIND[f] && t > K.windT) { const a = clamp((t - K.windT) / 0.25); txt(WIND[f], x, y + 84, 28, "#8FD3FF", { alpha: a, weight: 800, stroke: 5, strokeColor: "#000" }); }
  });
  if (t > K.ganz - 0.1) txt("ganz oder teilweise · 87 von 115 Nutzpflanzen", 450, 478, 24, "rgba(255,255,255,.7)", { weight: 600, alpha: clamp((t - K.ganz + 0.1) / 0.3) });
};
S.cacao = (t, u, d, t0) => {
  const P = plate("cacao.jpg", t, 1.0, 1.14, t0, t0 + d, { filter: BLEAK });
  chip("Kakao", 450, 470, 52, "#7B4A2D", "#FFFFFF", clamp((t - K.kakao + 0.05) / 0.2), backOut((t - K.kakao + 0.05) / 0.4));
  if (t > K.winzigen - 0.25) {
    const a = backOut((t - K.winzigen + 0.25) / 0.4), lx = 610, ly = 820, r = 170;
    ctx.save(); ctx.translate(lx, ly); ctx.scale(a, a);
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.clip();
    ctx.drawImage(IMG["cacao.jpg"], -PW * 0.62 * 2.6, -PH * 0.36 * 2.6, PW * 2.6, PH * 2.6);
    ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.fillRect(-r, -r, 2 * r, 2 * r);
    // midge (Gnitze), drawn ~1:40
    const gone = t - (K.bestaeubt + 0.05);
    if (gone < 0) {
      const mx = Math.sin(t * 5) * 30, my = Math.cos(t * 7) * 18;
      ctx.save(); ctx.translate(mx, my); ctx.rotate(-0.3);
      const fl = Math.abs(Math.sin(t * 60));
      ctx.fillStyle = `rgba(220,230,240,${0.35 + 0.25 * fl})`; ctx.beginPath(); ctx.ellipse(-10, -28, 46, 16, -0.5, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(12, -26, 46, 16, 0.5, 0, 7); ctx.fill();
      ctx.fillStyle = "#2A1E14"; ctx.beginPath(); ctx.ellipse(0, 0, 16, 42, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(0, -44, 13, 0, 7); ctx.fill();
      ctx.strokeStyle = "#2A1E14"; ctx.lineWidth = 3; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(-8, k * 14); ctx.lineTo(-40, k * 22 + 20); ctx.moveTo(8, k * 14); ctx.lineTo(40, k * 22 + 20); ctx.stroke(); }
      ctx.restore();
    } else if (gone < 0.8) {
      for (let k = 0; k < 40; k++) { const an = rnd(k) * 6.28, sp = 40 + rnd(k + 9) * 180; ctx.globalAlpha = 1 - gone / 0.8; ctx.fillStyle = k % 3 ? "#3A2A1C" : "#FFD08A"; ctx.fillRect(Math.cos(an) * sp * gone + 120 * gone, Math.sin(an) * sp * gone - 60 * gone, 4, 4); }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
    ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke();
    ctx.strokeStyle = "#1B1F27"; ctx.lineWidth = 34; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(r * 0.72, r * 0.72); ctx.lineTo(r * 1.35, r * 1.35); ctx.stroke();
    ctx.restore();
    chip("Gnitze · 1–3 mm", lx - 40, ly - r - 70, 36, "#FFFFFF", "#14213D", clamp((t - K.winzigen + 0.1) / 0.2), 1);
  }
};
S.choc = (t, u, d, t0) => {
  const P = plate("choc_plate.jpg", t, 1.04, 1.0, t0, t0 + d, { filter: "brightness(0.92) contrast(1.05)" });
  const b = META.insects.choc;
  drawDissolve("choc", t, K.schoko - 0.1, 0.7, P.x + b.x * P.k, P.y + b.y * P.k, P.k, { wind: 0.6, lift: -0.9, speed: 0.8 });
  // cracks just before it crumbles
  if (t > K.kaum - 0.05 && t < K.schoko + 0.2) {
    const a = clamp((t - K.kaum + 0.05) / 0.15); const [cx, cy] = at(P, 0.6, 0.5);
    ctx.save(); ctx.strokeStyle = `rgba(20,8,4,${0.9 * a})`; ctx.lineWidth = 6; ctx.lineJoin = "round";
    for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(cx, cy); let x = cx, y = cy; const an = k * 1.25 + 0.4; for (let j = 0; j < 6; j++) { x += Math.cos(an + hash(k * 9 + j) * 0.6) * 70 * a; y += Math.sin(an + hash(k * 7 + j) * 0.6) * 70 * a; ctx.lineTo(x, y); } ctx.stroke(); }
    ctx.restore();
  }
  // callback: the green "Keine Mücken" chip flips to red
  const flip = clamp((t - K.mueckenC + 0.05) / 0.18);
  const sx = flip < 0.5 ? 1 - flip * 2 : (flip - 0.5) * 2;
  const ok = flip < 0.5;
  ctx.save(); ctx.translate(450, 470); ctx.scale(Math.max(0.02, sx), 1); ctx.translate(-450, -470);
  chip("Keine Mücken", 450, 470, 50, ok ? "#34C759" : "#E5372C", "#FFFFFF", clamp((t - t0 - 0.02) / 0.15), 1, ok ? checkIcon : crossIcon);
  ctx.restore();
};
S.twist = (t, u, d, t0) => {
  const z = eio(clamp(u / 1.3));
  const P = drawMap("europe", lerp(10, 8.5, z), lerp(50, 51.0, z), lerp(55, 120, z), "DEU", t, { oy: 820 });
  const [x, y] = P(6.56, 51.33);
  pin(x, y, t, t0 + 0.35, "Krefeld");
  stamp("SCHON JETZT", 450, 480, t, K.angefangen - 0.05, 84);
};
S.krefeld = (t, u, d, t0) => {
  ctx.fillStyle = "#07090F"; ctx.fillRect(0, 0, W, H);
  // polaroid of the study's Malaise trap (photo from Hallmann et al. 2017)
  const pa = backOut((t - t0 - 0.05) / 0.45); const im = IMG["malaise.jpg"], iw = 460, ih = iw * im.naturalHeight / im.naturalWidth;
  const cy = 320 + ih / 2;
  ctx.save(); ctx.translate(450, cy); ctx.rotate(-0.04); ctx.scale(pa, pa);
  ctx.fillStyle = "rgba(0,0,0,.4)"; ctx.fillRect(-iw / 2 - 12, -ih / 2 - 6, iw + 32, ih + 84);
  ctx.fillStyle = "#F4F1EA"; ctx.fillRect(-iw / 2 - 18, -ih / 2 - 18, iw + 36, ih + 82);
  ctx.drawImage(im, -iw / 2, -ih / 2, iw, ih);
  txt("Insektenfalle · Krefeld-Studie", 0, ih / 2 + 32, 24, "#14213D", { weight: 800 });
  ctx.restore();
  // chart 1989 -> 2016, 100 % -> 24 % (biomass of flying insects)
  const x0 = 170, x1 = 730, y100 = 765, y0 = 985;
  const pr = clamp((t - K.verschwanden + 0.1) / Math.max(0.6, K.drei2 - K.verschwanden + 0.1));
  ctx.strokeStyle = "rgba(255,255,255,.25)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y0); ctx.stroke();
  const pts = []; for (let i = 0; i <= 40; i++) { const v = i / 40; const pct = 100 - 76 * v + Math.sin(v * 17) * 6 * (1 - v) + (rnd(i) - 0.5) * 5 * (i > 0 && i < 40 ? 1 : 0); pts.push([lerp(x0, x1, v), lerp(y0, y100, pct / 100)]); }
  const n = Math.floor(pr * 40);
  if (n > 0) {
    ctx.save(); const g = ctx.createLinearGradient(0, y100, 0, y0); g.addColorStop(0, "rgba(229,55,44,.45)"); g.addColorStop(1, "rgba(229,55,44,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(pts[0][0], y0); for (let i = 0; i <= n; i++) ctx.lineTo(...pts[i]); ctx.lineTo(pts[n][0], y0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#FF5A4E"; ctx.lineWidth = 7; ctx.shadowColor = "#FF3B30"; ctx.shadowBlur = 20; ctx.beginPath(); for (let i = 0; i <= n; i++) { if (i === 0) ctx.moveTo(...pts[i]); else ctx.lineTo(...pts[i]); } ctx.stroke();
    ctx.fillStyle = "#FFFFFF"; ctx.beginPath(); ctx.arc(...pts[n], 9, 0, 7); ctx.fill(); ctx.restore();
  }
  txt("1989", x0, y0 + 24, 24, "rgba(255,255,255,.8)", { weight: 700 });
  txt(pr > 0.97 ? "2016" : String(Math.round(lerp(1989, 2016, pr))), x1, y0 + 24, 24, "rgba(255,255,255,.8)", { weight: 700 });
  if (t > K.drei2 - 0.05) {
    const v = Math.round(76 * eout((t - K.drei2 + 0.05) / 0.45)), pp = lerp(1.4, 1, eout((t - K.drei2 + 0.05) / 0.2));
    ctx.save(); ctx.translate(565, 770); ctx.scale(pp, pp); txt(`−${v} %`, 0, 0, 104, "#FFD60A", { stroke: 12, strokeColor: "#000", glow: "rgba(255,200,60,.5)" }); ctx.restore();
  }
  txt("Hallmann et al. 2017 · Biomasse Fluginsekten · 63 Schutzgebiete", 450, 700, 20, "rgba(255,255,255,.6)", { weight: 600 });
};
S.end = (t, u, d, t0) => {
  const P = plate("mosquito_plate.jpg", t, 1.05, 1.22, t0, t0 + d, {});
  const b = META.insects.mosquito;
  ctx.drawImage(IMG["mosquito_bug.webp"], P.x + b.x * P.k, P.y + b.y * P.k, DIS.mosquito.w * P.k, DIS.mosquito.h * P.k);
  // out-of-focus hand swinging in from the top right
  const hs = eio(clamp((t - K.naechste) / Math.max(0.3, K.slap - K.naechste)));
  if (hs > 0) {
    const hx = lerp(1250, 560, hs), hy = lerp(-420, 640, hs), sc = lerp(0.8, 2.6, hs * hs);
    ctx.save(); ctx.filter = `blur(${lerp(18, 34, hs).toFixed(0)}px)`; ctx.translate(hx, hy); ctx.rotate(-0.5); ctx.scale(sc, sc);
    ctx.fillStyle = `rgba(${Math.round(lerp(70, 40, hs))},${Math.round(lerp(45, 26, hs))},${Math.round(lerp(38, 22, hs))},${clamp(hs * 1.6)})`;
    ctx.beginPath(); ctx.ellipse(0, 40, 150, 175, 0, 0, 7); ctx.fill();
    for (const [fx, fl] of [[-105, 200], [-38, 245], [32, 235], [98, 195]]) { rr(fx - 30, -100 - fl * 0.55, 60, fl, 30); ctx.fill(); }
    ctx.beginPath(); ctx.ellipse(-170, 70, 40, 110, -0.7, 0, 7); ctx.fill();
    ctx.restore();
    ctx.fillStyle = `rgba(0,0,0,${0.45 * hs * hs})`; ctx.fillRect(0, 0, W, H);
  }
};

// ---------------------------------------------------------------- frame
const hud = document.getElementById("hud"), hPeriod = document.getElementById("h-period");
function render(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; ctx.filter = "none";
  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
  let i = 0; while (i + 1 < SC.length && t >= SC[i + 1].s) i++;
  const sc = SC[i], d = (i + 1 < SC.length ? SC[i + 1].s : DUR) - sc.s, u = t - sc.s;
  let sx = 0, sy = 0; for (const [st, dd, amp] of SHAKES) { const s = shake(t, st, dd, amp); sx += s[0]; sy += s[1]; }
  const z = i > 0 && !sc.noPunch ? lerp(1.07, 1, eout(u / 0.28)) : 1;
  ctx.save(); ctx.translate(W / 2 + sx, H * 0.42 + sy); ctx.scale(z, z); ctx.translate(-W / 2, -H * 0.42);
  S[sc.id](t, u, d, sc.s);
  ctx.restore();
  for (const [s, tt] of CARDS) timeCard(s, t, tt);
  const fl = t - K.slap;
  if (i > 0 && u < 0.09 && !sc.noPunch) { ctx.fillStyle = `rgba(0,0,0,${0.6 * (1 - u / 0.09)})`; ctx.fillRect(0, 0, W, H); }
  if (t < K.slap + 0.06) { vignette(0.6); grain(t, 0.09); }
  if (fl > 0 && fl < 0.06) { ctx.fillStyle = "#FFFFFF"; ctx.fillRect(0, 0, W, H); }
  if (fl >= 0.06) { ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H); }
  const showHud = t >= K.hudOn && t < K.hudOff;
  hud.style.opacity = showHud ? "1" : "0";
  let per = ""; for (const [s, tt] of CARDS) if (t >= tt) per = s;
  hPeriod.textContent = per.charAt(0) + per.slice(1).toLowerCase();
}

const loadImg = (n) => new Promise((res) => { const im = new Image(); im.onload = () => res(); im.onerror = () => res(); im.src = `assets/img/${n}`; IMG[n] = im; });
Promise.all([...NAMES.map(loadImg), document.fonts.load("900 40px Poppins"), document.fonts.load("800 40px Poppins"), document.fonts.load("600 40px Poppins"), document.fonts.load("700 40px Poppins")]).then(() => {
  makeDissolve("beeflower", IMG["beeflower_bug.webp"], 1, -0.35, 2600, 3);
  makeDissolve("mosquito", IMG["mosquito_bug.webp"], -1, -0.2, 2200, 5);
  makeDissolve("dung", IMG["dung_bug.webp"], 1, -0.5, 1400, 7);
  makeDissolve("choc", IMG["choc_bug.webp"], 0.2, -1, 2600, 9);
  buildSwarm();
  const tl = gsap.timeline({ paused: true });
  const st = { t: 0 };
  tl.fromTo(st, { t: 0 }, { t: DUR, duration: DUR, ease: "none", onUpdate: () => render(st.t) }, 0);
  render(0);
  window.__timelines["world"] = tl;
  markReady();
});
