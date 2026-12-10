// Folge 7 – Bau dir ein Auge. Brighter studio look, real photos where possible. Every pixel is a function of t.
// Injected by build_hf.py: K, SHOTS (camera + view), LABELS, PROGRESS, PARTS, KEYS, SHAKES, DUR, META.
const W = 1080, H = 1920;
const cv = document.getElementById("w-canvas");
const MAIN = cv.getContext("2d");
const WC = document.createElement("canvas"); WC.width = W; WC.height = H; const WCTX = WC.getContext("2d");
let ctx = MAIN;
window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {};
let markReady; window.__hf.buildReady["world"] = new Promise((r) => { markReady = r; });
const IMG = {};
const NAMES = ["eye_front.jpg", "eyeb_front.jpg", "eye_b_land.jpg", "iris_a.png", "iris_b.png", "fundus.jpg", "scene.jpg"];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, u) => a + (b - a) * u;
const eio = (u) => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
const eout = (u) => 1 - Math.pow(1 - clamp(u), 3);
const backOut = (u) => { u = clamp(u); const c = 1.8; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
const on = (t, a, d = 0.35) => eout((t - a) / d);
function rnd(i) { let x = (i | 0) ^ 0x9E3779B9; x = Math.imul(x ^ (x >>> 16), 0x85EBCA6B); x = Math.imul(x ^ (x >>> 13), 0xC2B2AE35); x ^= x >>> 16; return (x >>> 0) / 4294967296; }
const hash = (i) => rnd(i) * 2 - 1;
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let x = Math.imul(seed ^ seed >>> 15, 1 | seed); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
function shake(t, t0, d = 0.4, amp = 12) { const u = (t - t0) / d; if (u < 0 || u > 1) return [0, 0]; const f = Math.floor(t * 60), k = (1 - u) * amp; return [hash(f * 3 + 1) * k, hash(f * 5 + 2) * k]; }
const D2R = Math.PI / 180;

// ---------------------------------------------------------------- text
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function txt(s, x, y, size, color = "#FFFFFF", o = {}) {
  ctx.save(); ctx.globalAlpha = o.alpha ?? 1; ctx.font = `${o.weight || 900} ${size}px Poppins`; ctx.textAlign = o.align || "center"; ctx.textBaseline = "middle";
  if (o.glow) { ctx.shadowColor = o.glow; ctx.shadowBlur = o.glowR || 30; }
  if (o.stroke) { ctx.lineJoin = "round"; ctx.lineWidth = o.stroke; ctx.strokeStyle = o.strokeColor || "#000"; ctx.strokeText(s, x, y); }
  ctx.fillStyle = color; ctx.fillText(s, x, y); ctx.restore();
}
function label3d(s, x, y, t, t0, dur, col, size = 78, rot = -0.05) {
  const d = t - t0; if (d < 0 || d > dur) return;
  const a = d > dur - 0.2 ? (dur - d) / 0.2 : 1, sc = backOut(d / 0.35) * (1 + 0.03 * Math.sin(d * 6));
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); ctx.rotate(rot + 0.02 * Math.sin(d * 3)); ctx.scale(sc, sc);
  ctx.font = `900 ${size}px Poppins`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
  const depth = Math.round(size * 0.11);
  for (let i = depth; i >= 1; i--) { ctx.fillStyle = col[2]; ctx.fillText(s, i * 0.8, i); }
  ctx.lineWidth = size * 0.14; ctx.strokeStyle = "rgba(0,0,0,.55)"; ctx.strokeText(s, 0, 0);
  const g = ctx.createLinearGradient(0, -size * 0.5, 0, size * 0.5); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]);
  ctx.fillStyle = g; ctx.fillText(s, 0, 0);
  ctx.globalAlpha = clamp(a) * 0.5; ctx.fillStyle = "#FFFFFF"; ctx.save(); ctx.beginPath(); ctx.rect(-2000, -size * 0.5, 4000, size * 0.32); ctx.clip(); ctx.fillText(s, 0, 0); ctx.restore();
  ctx.restore();
}
const COL = { cyan: ["#D2FDFF", "#22C3EE", "#0B4A63"], pink: ["#FFD0DE", "#FF4D7E", "#6E0F2C"], gold: ["#FFF3B8", "#FFB800", "#6B4300"],
  lime: ["#E8FFC2", "#6EE83D", "#245A0B"], white: ["#FFFFFF", "#DCE6F2", "#33415C"], red: ["#FFB3B3", "#FF2D3A", "#5E0610"], blue: ["#D2E2FF", "#4D8BFF", "#0F2A66"] };

// ---------------------------------------------------------------- background: brighter medical studio
const BOKEH = (() => { const r = rng(21), a = []; for (let i = 0; i < 40; i++) a.push([r() * W, r() * H, 10 + r() * 50, r() * 6.28, 0.3 + r() * 0.7]); return a; })();
function background(t) {
  const g = ctx.createRadialGradient(W / 2, 700, 80, W / 2, 760, 1450);
  g.addColorStop(0, "#8DB8D2"); g.addColorStop(0.42, "#4F7B9C"); g.addColorStop(1, "#1A2E44");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const f = ctx.createLinearGradient(0, 1150, 0, H); f.addColorStop(0, "rgba(10,20,35,0)"); f.addColorStop(1, "rgba(10,20,35,.45)"); ctx.fillStyle = f; ctx.fillRect(0, 1150, W, H - 1150);
  ctx.save(); ctx.globalCompositeOperation = "screen";
  for (const [x, y, r, p, a] of BOKEH) { const yy = (y - t * 12 * a + 2400) % (H + 200) - 100, xx = x + Math.sin(t * 0.4 + p) * 30; const bg = ctx.createRadialGradient(xx, yy, 0, xx, yy, r); bg.addColorStop(0, `rgba(255,255,255,${0.10 * a})`); bg.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = bg; ctx.fillRect(xx - r, yy - r, 2 * r, 2 * r); }
  ctx.restore();
}

// ---------------------------------------------------------------- real front photo with a live pupil (radial warp of the iris)
const SRC = {}, WARP = {};
function prepPhoto(name) {
  const im = IMG[name], c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight;
  const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(im, 0, 0); SRC[name] = { c, data: g.getImageData(0, 0, c.width, c.height) };
}
function pupilPatch(name, M, scale) {     // returns a canvas (2ri x 2ri) with the pupil radius scaled by `scale`
  const key = name + Math.round(scale * 100);
  if (WARP[key]) return WARP[key];
  const S = SRC[name].data, sw = S.width, ri = Math.round(M.ri), size = 2 * ri, rp = M.rp, rpT = rp * scale;
  const c = document.createElement("canvas"); c.width = size; c.height = size; const g = c.getContext("2d"); const out = g.createImageData(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = x - ri, dy = y - ri, r = Math.hypot(dx, dy), o = (y * size + x) * 4;
    if (r > ri) { out.data[o + 3] = 0; continue; }
    const rs = r <= rpT ? r * rp / rpT : rp + (r - rpT) * (ri - rp) / (ri - rpT);
    const k = r > 0 ? rs / r : 0, sx = M.cx + dx * k, sy = M.cy + dy * k;
    const x0 = Math.floor(sx), y0 = Math.floor(sy), fx = sx - x0, fy = sy - y0, i00 = (y0 * sw + x0) * 4, i10 = i00 + 4, i01 = i00 + sw * 4, i11 = i01 + 4;
    for (let ch = 0; ch < 3; ch++) out.data[o + ch] = (S.data[i00 + ch] * (1 - fx) + S.data[i10 + ch] * fx) * (1 - fy) + (S.data[i01 + ch] * (1 - fx) + S.data[i11 + ch] * fx) * fy;
    out.data[o + 3] = r > ri - 8 ? 255 * (ri - r) / 8 : 255;
  }
  g.putImageData(out, 0, 0);
  const keys = Object.keys(WARP); if (keys.length > 40) delete WARP[keys[0]];
  WARP[key] = c; return c;
}
// draws the plate so that its pupil sits at eye-space (0,0); 1 plate px = s eye units
function photoEye(name, M, t, o = {}) {
  const s = o.s ?? 1.25, im = IMG[name];
  ctx.save(); ctx.scale(s, s); ctx.translate(-M.cx, -M.cy);
  if (o.filter) ctx.filter = o.filter;
  ctx.drawImage(im, 0, 0);
  if (o.pupil && Math.abs(o.pupil - 1) > 0.01) ctx.drawImage(pupilPatch(name, M, o.pupil), M.cx - Math.round(M.ri), M.cy - Math.round(M.ri));
  ctx.filter = "none";
  if (o.dry > 0) {   // dull, crackled cornea
    ctx.save(); ctx.beginPath(); ctx.arc(M.cx, M.cy, M.ri, 0, 7); ctx.clip();
    ctx.globalAlpha = 0.55 * o.dry; ctx.fillStyle = "#C9B9A8"; ctx.globalCompositeOperation = "saturation"; ctx.fillRect(0, 0, 810, 1440);
    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 0.5 * o.dry; ctx.strokeStyle = "#F4EEE6"; ctx.lineWidth = 2;
    for (let k = 0; k < 26; k++) { ctx.beginPath(); let x = M.cx + hash(k * 3) * M.ri * 0.8, y = M.cy + hash(k * 7) * M.ri * 0.8; ctx.moveTo(x, y); for (let j = 0; j < 5; j++) { x += hash(k * 11 + j) * 40; y += hash(k * 13 + j) * 40; ctx.lineTo(x, y); } ctx.stroke(); }
    ctx.restore();
  }
  if (o.shine > 0) {   // fresh tear film: a sweeping glint
    ctx.save(); ctx.beginPath(); ctx.arc(M.cx, M.cy, M.ri, 0, 7); ctx.clip(); ctx.globalCompositeOperation = "screen";
    const sx = lerp(M.cx - M.ri * 1.4, M.cx + M.ri * 1.4, o.shine); const g = ctx.createLinearGradient(sx - 120, 0, sx + 120, 0);
    g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.5, "rgba(255,255,255,.55)"); g.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, 810, 1440); ctx.restore();
  }
  if (o.lid > 0) {   // upper eyelid coming down (blink)
    const yT = lerp(-200, M.cy + 330, o.lid);
    ctx.save(); ctx.beginPath(); ctx.moveTo(-50, -50); ctx.lineTo(860, -50); ctx.lineTo(860, yT - 90); ctx.quadraticCurveTo(405, yT + 120, -50, yT - 90); ctx.closePath();
    const g = ctx.createLinearGradient(0, yT - 500, 0, yT + 60); g.addColorStop(0, META.skin); g.addColorStop(0.85, "#E3B9A2"); g.addColorStop(1, "#B98472");
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = "#3A2620"; ctx.lineWidth = 10; ctx.stroke();
    ctx.strokeStyle = "#2A1A14"; ctx.lineWidth = 4; for (let k = 0; k < 46; k++) { const u = k / 45, x = lerp(-30, 840, u), yy = (yT - 90) + (1 - Math.pow(2 * u - 1, 2)) * 105; ctx.beginPath(); ctx.moveTo(x, yy); ctx.quadraticCurveTo(x + 6, yy + 40, x + 14 + hash(k) * 8, yy + 70); ctx.stroke(); }
    ctx.restore();
  }
  ctx.restore();
}

// ---------------------------------------------------------------- the eye in cross-section (front/cornea on the left, light from the left)
const R = 260;
const COR = { cx: -138.3, r: 166.7, a0: 116.6 * D2R, a1: 243.4 * D2R };
function sclera(open, alpha = 1) {   // white wall with a front opening of +-open degrees
  const o = open * D2R;
  ctx.save(); ctx.globalAlpha = alpha; ctx.beginPath();
  ctx.arc(0, 0, R, Math.PI + o, Math.PI - o + 2 * Math.PI, false); ctx.arc(0, 0, R - 20, Math.PI - o + 2 * Math.PI, Math.PI + o, true); ctx.closePath();
  const g = ctx.createRadialGradient(-80, -110, 40, 0, 0, R + 10); g.addColorStop(0, "#FFFFFF"); g.addColorStop(0.75, "#E9EEF2"); g.addColorStop(1, "#B7C3CE");
  ctx.fillStyle = g; ctx.shadowColor = "rgba(10,25,45,.35)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 14; ctx.fill(); ctx.shadowColor = "transparent";
  ctx.beginPath(); ctx.arc(0, 0, R - 21, Math.PI + o, Math.PI - o + 2 * Math.PI, false); ctx.lineWidth = 6; ctx.strokeStyle = "#7A2E2A"; ctx.stroke();   // choroid
  ctx.restore();
}
function vitreous(level, dark, t) {   // clear gel filling up to `level` (0..1)
  if (level <= 0) { ctx.save(); ctx.beginPath(); ctx.arc(0, 0, R - 24, 0, 7); ctx.fillStyle = "rgba(20,35,50,.25)"; ctx.fill(); ctx.restore(); return; }
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, R - 24, 0, 7); ctx.clip();
  ctx.fillStyle = "rgba(20,35,50,.25)"; ctx.fillRect(-R, -R, 2 * R, 2 * R);
  const top = lerp(R, -R, level);
  ctx.beginPath(); ctx.moveTo(-R, R); ctx.lineTo(-R, top);
  for (let x = -R; x <= R; x += 12) ctx.lineTo(x, top + Math.sin(x * 0.03 + t * 7) * 8 * (1 - level * 0.85));
  ctx.lineTo(R, R); ctx.closePath();
  const g = ctx.createLinearGradient(0, -R, 0, R); g.addColorStop(0, "rgba(200,235,250,.55)"); g.addColorStop(1, "rgba(120,180,215,.55)");
  ctx.fillStyle = g; ctx.fill();
  ctx.globalCompositeOperation = "screen"; const hl = ctx.createRadialGradient(-80, -90, 10, -80, -90, 200); hl.addColorStop(0, "rgba(255,255,255,.35)"); hl.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = hl; ctx.fillRect(-R, -R, 2 * R, 2 * R);
  ctx.globalCompositeOperation = "source-over";
  if (dark > 0) { ctx.fillStyle = `rgba(4,8,14,${0.88 * dark})`; ctx.fillRect(-R, -R, 2 * R, 2 * R); }
  ctx.restore();
}
function cornea(c) {   // clear dome bulging out of the front opening
  if (c <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(c * 1.5);
  const cx = lerp(-213, COR.cx, c), r = lerp(1, COR.r, c);
  ctx.beginPath(); ctx.arc(-138.3, 0, COR.r, COR.a0, COR.a1); ctx.lineTo(-213, -149); ctx.closePath();
  ctx.save(); ctx.translate(-213, 0); ctx.scale(c, 1); ctx.translate(213, 0);
  ctx.beginPath(); ctx.arc(-138.3, 0, COR.r, COR.a0, COR.a1); ctx.closePath();
  ctx.fillStyle = "rgba(190,230,250,.22)"; ctx.fill();
  ctx.beginPath(); ctx.arc(-138.3, 0, COR.r, COR.a0, COR.a1); ctx.lineWidth = 14; ctx.strokeStyle = "rgba(220,245,255,.85)"; ctx.stroke();
  ctx.beginPath(); ctx.arc(-138.3, 0, COR.r - 4, COR.a0 + 0.25, COR.a0 + 0.75); ctx.lineWidth = 5; ctx.strokeStyle = "rgba(255,255,255,.95)"; ctx.stroke();
  ctx.restore(); ctx.restore(); void cx; void r;
}
function irisSection(p, a) {   // two coloured bars behind the cornea; p = pupil half-height
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  for (const sd of [-1, 1]) { const y0 = sd * p, y1 = sd * 150; const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, "#3B2A1E"); g.addColorStop(0.4, "#6F8FA6"); g.addColorStop(1, "#4B6274");
    ctx.fillStyle = g; rr(-214, Math.min(y0, y1), 16, Math.abs(y1 - y0), 6); ctx.fill(); }
  ctx.restore();
}
function lens(th, a) {   // th 0..1 thickness (accommodation)
  if (a <= 0) return;
  const rx = lerp(20, 38, th), ry = 92;
  ctx.save(); ctx.globalAlpha = a;
  for (const sd of [-1, 1]) { ctx.strokeStyle = "rgba(240,235,225,.7)"; ctx.lineWidth = 2; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(-172 + k * 6, sd * ry * 0.98); ctx.lineTo(-190 + k * 3, sd * 140); ctx.stroke(); }
    ctx.fillStyle = "#B4505A"; ctx.beginPath(); ctx.ellipse(-192, sd * 146, 22, 14, 0, 0, 7); ctx.fill(); }
  ctx.beginPath(); ctx.ellipse(-172, 0, rx, ry, 0, 0, 7);
  const g = ctx.createRadialGradient(-182, -30, 4, -172, 0, ry); g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(0.5, "rgba(250,235,200,.65)"); g.addColorStop(1, "rgba(220,190,140,.75)");
  ctx.fillStyle = g; ctx.shadowColor = "rgba(255,240,200,.6)"; ctx.shadowBlur = 20; ctx.fill(); ctx.shadowBlur = 0; ctx.lineWidth = 2; ctx.strokeStyle = "rgba(180,150,110,.8)"; ctx.stroke();
  ctx.restore();
}
function retina(g, gap) {   // light-sensitive lining on the back wall, grows from the back outwards
  if (g <= 0) return;
  const span = 118 * g * D2R;
  ctx.save();
  const seg = (a0, a1) => { ctx.beginPath(); ctx.arc(0, 0, R - 27, a0, a1); ctx.lineWidth = 12; ctx.strokeStyle = "#F08A5D"; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, R - 33, a0, a1); ctx.lineWidth = 3; ctx.strokeStyle = "#FFC7A3"; ctx.stroke(); };
  const gp = gap ? 7 * D2R : 0, ga = 12 * D2R;
  if (gap && span > ga + gp) { seg(-span, ga - gp); seg(ga + gp, span); } else seg(-span, span);
  ctx.strokeStyle = "rgba(120,40,30,.55)"; ctx.lineWidth = 2;
  for (let a = -span; a <= span; a += 2.4 * D2R) { if (gap && Math.abs(a - ga) < gp) continue; ctx.beginPath(); ctx.moveTo(Math.cos(a) * (R - 22), Math.sin(a) * (R - 22)); ctx.lineTo(Math.cos(a) * (R - 33), Math.sin(a) * (R - 33)); ctx.stroke(); }
  ctx.restore();
}
const NERVE = (() => { const a = []; for (let i = 0; i <= 40; i++) { const u = i / 40; a.push([lerp(250, 760, u), lerp(54, 120, u) + Math.sin(u * 3) * 20]); } return a; })();
function nerve(g, t) {
  if (g <= 0) return;
  const n = Math.max(2, Math.floor(NERVE.length * g));
  const path = () => { ctx.beginPath(); ctx.moveTo(NERVE[0][0], NERVE[0][1]); for (let i = 1; i < n; i++) ctx.lineTo(NERVE[i][0], NERVE[i][1]); };
  ctx.save(); ctx.lineCap = "round"; path(); ctx.lineWidth = 78; ctx.strokeStyle = "#C9A774"; ctx.stroke(); path(); ctx.lineWidth = 62; ctx.strokeStyle = "#F2DDB0"; ctx.stroke();
  path(); ctx.lineWidth = 18; ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.stroke();
  for (let k = 0; k < 6; k++) { const u = ((t * 0.9 + k / 6) % 1) * g, i = Math.floor(u * (NERVE.length - 1)); const [x, y] = NERVE[i];
    const rg = ctx.createRadialGradient(x, y, 0, x, y, 30); rg.addColorStop(0, "rgba(140,250,255,.95)"); rg.addColorStop(1, "rgba(140,250,255,0)"); ctx.fillStyle = rg; ctx.fillRect(x - 30, y - 30, 60, 60); }
  ctx.restore();
}
function rays(mode, a, t) {   // light from the left: "spread" (no lens: blurry), "focus" (sharp spot on the retina)
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = "screen"; ctx.lineCap = "round";
  const ys = [-80, -40, 0, 40, 80], tx = R - 30;
  ys.forEach((y, i) => {
    const fy = mode === "focus" ? 0 : mode === "dark" ? y * 0.6 : -y * 1.5;
    const g = ctx.createLinearGradient(-700, 0, tx, 0); g.addColorStop(0, "rgba(255,240,170,0)"); g.addColorStop(0.3, "rgba(255,240,170,.85)"); g.addColorStop(1, "rgba(255,220,120,.9)");
    ctx.strokeStyle = g; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-700, y); ctx.lineTo(-250, y); ctx.lineTo(mode === "dark" ? -200 : tx, mode === "dark" ? y : fy); ctx.stroke();
  });
  if (mode === "focus") { const rg = ctx.createRadialGradient(tx, 0, 0, tx, 0, 46); rg.addColorStop(0, "rgba(255,250,210,1)"); rg.addColorStop(1, "rgba(255,230,140,0)"); ctx.fillStyle = rg; ctx.fillRect(tx - 50, -50, 100, 100); }
  if (mode === "spread") { ctx.fillStyle = "rgba(255,230,150,.35)"; ctx.beginPath(); ctx.ellipse(tx, 0, 26, 130, 0, 0, 7); ctx.fill(); }
  ctx.restore();
}
function section(t) {
  const sA = t < K.kugel - 0.15 ? 0 : backOut((t - K.kugel + 0.15) / 0.5);
  if (sA <= 0) return;
  ctx.save(); ctx.scale(sA, sA);
  const open = 35 * eio((t - K.fenster + 0.1) / 0.5);
  const dark = t > K.dunkel - 0.6 ? clamp((t - K.dunkel + 0.6) / 0.4) * (1 - clamp((t - K.fenster - 0.2) / 0.5)) : 0;
  vitreous(eio((t - K.gel + 0.2) / 0.9), dark, t);
  const hasLens = t >= K.linse - 0.1, hasRet = t >= K.lichtzellen - 0.2;
  const proj = t >= K.achtung - 0.1;
  if (!proj) rays(hasLens ? "focus" : (open > 1 ? "spread" : "dark"), t > K.fenster ? on(t, K.fenster, 0.4) : (t > K.dunkel - 0.4 ? 0.8 : 0), t);
  retina(eio((t - K.lichtzellen + 0.2) / 1.0), t >= K.rausgeht - 1 || t >= K.kabel);
  if (t > K.sensor - 0.1 && t < K.lichtzellen) { ctx.save(); ctx.setLineDash([14, 12]); ctx.lineDashOffset = -t * 40; ctx.strokeStyle = `rgba(255,255,255,${0.8 * on(t, K.sensor - 0.1, 0.3)})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, R - 30, -1.9, 1.9); ctx.stroke(); ctx.restore(); }
  sclera(open);
  nerve(eio((t - K.kabel + 0.1) / 1.2), t);
  irisSection(t >= K.blende ? 34 : 60, t >= K.verschwommen - 0.5 ? 1 : 0);
  lens(hasLens ? 0.5 + 0.5 * Math.sin(clamp((t - K.dicker + 0.1) / 0.9) * Math.PI * 1.5) * (t > K.dicker - 0.1 ? 1 : 0) : 0, hasLens ? backOut((t - K.linse + 0.1) / 0.4) : 0);
  cornea(eio((t - K.fenster + 0.1) / 0.6));
  if (proj) projection(t);
  ctx.restore();
}
function projection(t) {   // the scene in front of the eye lands upside down on the retina
  const a = on(t, K.achtung - 0.1, 0.35), im = IMG["scene.jpg"], cw = 200, ch = 260;
  ctx.save(); ctx.globalAlpha = a;
  ctx.save(); ctx.translate(-560, 0); ctx.fillStyle = "#FFFFFF"; ctx.shadowColor = "rgba(0,0,0,.35)"; ctx.shadowBlur = 24; ctx.fillRect(-cw / 2 - 10, -ch / 2 - 10, cw + 20, ch + 20); ctx.shadowBlur = 0;
  ctx.drawImage(im, 260, 300, 700, 910, -cw / 2, -ch / 2, cw, ch); ctx.restore();
  ctx.globalCompositeOperation = "screen"; ctx.lineCap = "round";
  const top = [-560, -ch / 2], bot = [-560, ch / 2], L = [-172, 0], hit = (p) => { const k = (R - 32 - L[0]) / (L[0] - p[0]); return [R - 32, L[1] + (L[1] - p[1]) * k]; };
  for (const [p, col] of [[top, "rgba(255,120,120,.9)"], [bot, "rgba(120,190,255,.9)"]]) { const h = hit(p); ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(L[0], L[1]); ctx.lineTo(h[0], h[1]); ctx.stroke(); }
  ctx.globalCompositeOperation = "source-over";
  const ih = Math.abs(hit(top)[1]) * 2, iw = 46;
  ctx.save(); ctx.translate(R - 50, 0); ctx.rotate(Math.PI); ctx.globalAlpha = a * 0.95; ctx.drawImage(im, 260, 300, 700, 910, -iw / 2, -ih / 2, iw, ih); ctx.restore();
  ctx.restore();
}
function muscles(t) {   // exterior side view with the six outer eye muscles
  const rot = t > K.muskeln + 0.3 ? 0.32 * Math.sin((t - K.muskeln - 0.3) * 4.2) * clamp((t - K.muskeln - 0.3) / 0.4) : 0;
  const apex = [600, 20];
  const att = [[-70, -252, 1], [-70, 252, 1], [-150, -20, 0.55], [-120, 40, 0.35], [40, -246, 0.8], [60, 240, 0.8]];
  const drawBand = (p, w, a, i) => { const s = backOut((t - K.sechs - i * 0.09) / 0.35); if (s <= 0) return; const x = lerp(apex[0], p[0], s), y = lerp(apex[1], p[1], s);
    ctx.save(); ctx.globalAlpha = a; const g = ctx.createLinearGradient(apex[0], apex[1], x, y); g.addColorStop(0, "#8E2B2B"); g.addColorStop(1, "#E06A62");
    ctx.fillStyle = g; ctx.beginPath(); const nx = -(y - apex[1]), ny = x - apex[0], L = Math.hypot(nx, ny) || 1; ctx.moveTo(apex[0] + nx / L * 10, apex[1] + ny / L * 10); ctx.lineTo(x + nx / L * w, y + ny / L * w); ctx.lineTo(x - nx / L * w, y - ny / L * w); ctx.lineTo(apex[0] - nx / L * 10, apex[1] - ny / L * 10); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(255,200,190,.35)"; ctx.lineWidth = 2; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(apex[0], apex[1]); ctx.lineTo(x + nx / L * w * k / 2.5, y + ny / L * w * k / 2.5); ctx.stroke(); } ctx.restore(); };
  // muscles behind the ball
  drawBand([-110, 30], 26, 0.55, 3);
  ctx.save(); ctx.rotate(rot);
  ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); const g = ctx.createRadialGradient(-90, -110, 30, 0, 0, R + 20); g.addColorStop(0, "#FFFFFF"); g.addColorStop(0.7, "#E7EDF2"); g.addColorStop(1, "#AEBBC8");
  ctx.fillStyle = g; ctx.shadowColor = "rgba(10,25,45,.35)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 14; ctx.fill(); ctx.shadowColor = "transparent";
  ctx.strokeStyle = "rgba(190,60,60,.35)"; ctx.lineWidth = 2; for (let k = 0; k < 9; k++) { ctx.beginPath(); let x = 60 + hash(k) * 120, y = hash(k * 3) * 200; ctx.moveTo(x, y); for (let j = 0; j < 5; j++) { x += -14 + hash(k * 7 + j) * 10; y += hash(k * 5 + j) * 24; ctx.lineTo(x, y); } ctx.stroke(); }
  ctx.save(); ctx.translate(-R + 12, 0); ctx.scale(0.28, 1); ctx.beginPath(); ctx.arc(0, 0, 150, 0, 7); const ig = ctx.createRadialGradient(0, 0, 20, 0, 0, 150); ig.addColorStop(0, "#1A1410"); ig.addColorStop(0.3, "#4B3A2A"); ig.addColorStop(0.55, "#7E98AC"); ig.addColorStop(1, "#3E5466"); ctx.fillStyle = ig; ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.arc(-138.3, 0, COR.r, COR.a0, COR.a1); ctx.lineWidth = 10; ctx.strokeStyle = "rgba(230,248,255,.8)"; ctx.stroke();
  ctx.restore();
  nerve(1, t);
  att.forEach((p, i) => { if (i === 3) return; const pr = [p[0] * Math.cos(rot) - p[1] * Math.sin(rot), p[0] * Math.sin(rot) + p[1] * Math.cos(rot)]; drawBand(pr, i < 4 ? 30 : 20, p[2] === 0.55 ? 0.8 : 1, i); });
}

// ---------------------------------------------------------------- hook: exploded view of the 8 parts
function badge(n, x, y, a, hot) {
  if (a <= 0.01) return; const sc = backOut(a);
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  ctx.fillStyle = hot ? "#FF2D4A" : "#FFFFFF"; ctx.shadowColor = hot ? "rgba(255,40,70,.9)" : "rgba(0,0,0,.35)"; ctx.shadowBlur = hot ? 40 : 14;
  ctx.beginPath(); ctx.arc(0, 0, hot ? 66 : 48, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
  ctx.fillStyle = hot ? "#FFFFFF" : "#14213D"; ctx.font = `900 ${hot ? 80 : 56}px Poppins`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(String(n), 0, 3);
  if (hot) { ctx.font = "900 92px Poppins"; ctx.lineWidth = 12; ctx.strokeStyle = "#000"; ctx.strokeText("?", 96, -40); ctx.fillStyle = "#FFD60A"; ctx.fillText("?", 96, -40); }
  ctx.restore();
}
function exploded(t, e, fade) {
  const E = eout(e) * 1.2;
  ctx.save(); ctx.globalAlpha = fade;
  ctx.save(); vitreous(1, 0, t); sclera(35); ctx.restore();                                 // 1 ball + gel
  ctx.save(); ctx.translate(-260 * E, -40 * E); cornea(1); ctx.restore();                    // 2 cornea
  ctx.save(); ctx.translate(-150 * E, 260 * E); irisSection(34, 1); ctx.restore();           // 3 iris
  ctx.save(); ctx.translate(-60 * E, -300 * E); lens(0.5, 1); ctx.restore();                  // 4 lens
  ctx.save(); ctx.translate(200 * E, -200 * E); retina(1, false); ctx.restore();             // 5 retina
  ctx.save(); ctx.translate(120 * E, 230 * E); nerve(0.55, t); ctx.restore();                 // 6 nerve
  ctx.save(); ctx.translate(300 * E, 30 * E); ctx.fillStyle = "#D2584F"; ctx.beginPath(); ctx.ellipse(260, -40, 120, 26, -0.2, 0, 7); ctx.fill(); ctx.restore();   // 7 muscle
  ctx.save(); ctx.translate(-200 * E, -330 * E); ctx.fillStyle = META.skin; ctx.beginPath(); ctx.ellipse(-60, -200, 130, 50, 0, Math.PI, 0); ctx.fill(); ctx.strokeStyle = "#3A2620"; ctx.lineWidth = 8; ctx.stroke(); ctx.restore();   // 8 lid
  const ba = (i) => clamp((e - 0.2 - i * 0.05) / 0.25);
  badge(1, 0, 0, ba(0), false); badge(2, -330 - 260 * E, -40 * E, ba(1), false); badge(3, -205 - 150 * E, 150 + 260 * E, ba(2), false);
  badge(4, -172 - 60 * E, -300 * E - 120, ba(3), false); badge(5, 200 + 200 * E, -200 * E - 60, ba(4), true);
  badge(6, 480 + 120 * E, 100 + 230 * E, ba(5), false); badge(7, 560 + 300 * E, -40 + 30 * E, ba(6), false); badge(8, -60 - 200 * E, -260 - 330 * E, ba(7), false);
  ctx.restore();
}

// ---------------------------------------------------------------- other screens
function twins(t, t0) {
  const a = on(t, t0, 0.3);
  ctx.save(); ctx.globalAlpha = a;
  [["iris_a.png", -170, "Auge A"], ["iris_b.png", 170, "Auge B"]].forEach(([n, x, lab], i) => {
    const s = backOut((t - t0 - i * 0.12) / 0.45), r = 150;
    ctx.save(); ctx.translate(x, 0); ctx.scale(s, s); ctx.rotate((t - t0) * (i ? -0.1 : 0.1));
    ctx.shadowColor = "rgba(0,0,0,.4)"; ctx.shadowBlur = 30; ctx.beginPath(); ctx.arc(0, 0, r + 8, 0, 7); ctx.fillStyle = "#FFFFFF"; ctx.fill(); ctx.shadowBlur = 0;
    ctx.drawImage(IMG[n], -r, -r, 2 * r, 2 * r); ctx.restore();
    txt(lab, x, 200, 34, "#FFFFFF", { stroke: 7, strokeColor: "#0A1420", alpha: clamp((t - t0 - 0.3) / 0.3) });
  });
  if (t > K.einzigartig - 0.1) txt("≠", 0, 0, 140, "#FFD60A", { stroke: 14, strokeColor: "#000", alpha: on(t, K.einzigartig - 0.1, 0.25) });
  ctx.restore();
}
function fundusView(t, t0) {
  const F = META.fundus, r = 430, s = (2 * r) / F.w, a = on(t, t0, 0.3);
  ctx.save(); ctx.globalAlpha = a; ctx.scale(lerp(0.9, 1.05, clamp((t - t0) / 5)), lerp(0.9, 1.05, clamp((t - t0) / 5)));
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.save(); ctx.clip(); ctx.drawImage(IMG["fundus.jpg"], -r, -r, 2 * r, 2 * r);
  const dx = (F.cx - F.w / 2) * s, dy = (F.cy - F.w / 2) * s, dr = F.r * s;
  const fill = clamp((t - K.malt + 0.1) / 0.8);
  if (fill > 0) { ctx.save(); ctx.globalAlpha = a * fill; ctx.filter = "blur(14px)"; ctx.beginPath(); ctx.arc(dx, dy, dr * 1.25, 0, 7); ctx.clip(); ctx.drawImage(IMG["fundus.jpg"], -r - dr * 2.6, -r, 2 * r, 2 * r); ctx.restore(); }
  ctx.restore();
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.lineWidth = 10; ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.stroke();
  if (t > K.blinder - 0.15) { const p = 1 + 0.12 * Math.sin(t * 8); ctx.strokeStyle = fill > 0.5 ? "#7CFF4D" : "#FFD60A"; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(dx, dy, dr * 1.5 * p * backOut((t - K.blinder + 0.15) / 0.4), 0, 7); ctx.stroke(); }
  ctx.restore();
}

// ---------------------------------------------------------------- HUD
function hud(t) {
  const a = on(t, K.minute - 0.1, 0.35); if (a <= 0.01) return;
  let p = 0, lastT = -9; for (const [pt, val] of PROGRESS) if (t >= pt) { p = val; lastT = pt; }
  let prev = 0; for (const [pt, val] of PROGRESS) if (pt < lastT) prev = val;
  const shown = lerp(prev, p, eout((t - lastT) / 0.5));
  let part = 0; for (const [pt, n] of PARTS) if (t >= pt) part = n;
  const done = t >= K.glueck, remain = Math.max(0, 60 - ((done ? K.glueck : t) - K.minute));
  const pop = backOut((t - K.minute + 0.1) / 0.4);
  ctx.save(); ctx.globalAlpha = a; ctx.translate(450, 333); ctx.scale(pop, pop); ctx.translate(-450, -333);
  ctx.fillStyle = "rgba(10,22,38,.78)"; rr(120, 294, 660, 78, 39); ctx.fill();
  ctx.strokeStyle = done ? "rgba(124,255,77,.8)" : "rgba(255,255,255,.35)"; ctx.lineWidth = 2; rr(120, 294, 660, 78, 39); ctx.stroke();
  const col = done ? "#7CFF4D" : "#FFFFFF";
  ctx.save(); ctx.translate(166, 334); ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 2, 20, 0, 7); ctx.stroke(); ctx.fillStyle = col; ctx.fillRect(-5, -26, 10, 7);
  ctx.rotate(-Math.PI / 2 + (remain / 60) * 2 * Math.PI); ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(13, 2); ctx.stroke(); ctx.restore();
  txt(`${Math.floor(remain / 60)}:${String(Math.floor(remain % 60)).padStart(2, "0")}`, 200, 334, 38, col, { align: "left" });
  const bx = 318, bw = 280; ctx.fillStyle = "rgba(255,255,255,.18)"; rr(bx, 322, bw, 22, 11); ctx.fill();
  const g = ctx.createLinearGradient(bx, 0, bx + bw, 0); g.addColorStop(0, "#22C3EE"); g.addColorStop(1, "#7CFF4D");
  ctx.fillStyle = g; rr(bx, 322, Math.max(22, bw * shown / 100), 22, 11); ctx.fill();
  const flash = clamp(1 - (t - lastT) / 0.45);
  if (flash > 0) { ctx.globalAlpha = a * flash; ctx.shadowColor = "#FFFFFF"; ctx.shadowBlur = 26; ctx.fillStyle = "#FFFFFF"; rr(bx, 322, bw * shown / 100, 22, 11); ctx.fill(); ctx.shadowBlur = 0; ctx.globalAlpha = a;
    txt(`+${Math.round(p - prev)} %`, bx + bw * shown / 100, 300 - 30 * (1 - flash), 28, "#FFD60A", { alpha: flash, stroke: 6, strokeColor: "#000" }); }
  txt(`TEIL ${part}/8`, 760, 334, 28, part === 5 ? "#FF4D5E" : done ? "#7CFF4D" : "#8FE9FF", { align: "right" });
  ctx.restore();
}
function confetti(t, t0) {
  const d = t - t0; if (d < 0 || d > 2.4) return;
  ctx.save(); const cols = ["#FF4D7E", "#FFB800", "#22D3EE", "#7CFF4D", "#FFFFFF"];
  for (let i = 0; i < 120; i++) { const an = -Math.PI / 2 + hash(i) * 1.3, sp = 700 + rnd(i * 3) * 900; const x = 450 + Math.cos(an) * sp * d, y = 820 + Math.sin(an) * sp * d + 900 * d * d;
    ctx.save(); ctx.translate(x, y); ctx.rotate(d * 8 + i); ctx.globalAlpha = 1 - d / 2.4; ctx.fillStyle = cols[i % 5]; ctx.fillRect(-7, -4, 14, 8); ctx.restore(); }
  ctx.restore();
}

// ---------------------------------------------------------------- camera + frame
const TR = 0.42;
function shotIndex(t) { let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1].s) i++; return i; }
function shotState(i, t) { const A = SHOTS[i], B = SHOTS[i + 1]; const drift = B ? clamp((t - A.s) / (B.s - A.s)) : clamp((t - A.s) / 3);
  return { x: A.x + (A.dx || 0) * drift, y: A.y + (A.dy || 0) * drift, k: A.k * (1 + (A.zoom ?? 0.04) * drift), rot: A.rot || 0 }; }
function camAt(t) {
  const i = shotIndex(t), cur = shotState(i, t), u = t - SHOTS[i].s, A = SHOTS[i];
  if (i > 0 && u < TR) {
    const P = SHOTS[i - 1];
    if (P.view === A.view) { const prev = shotState(i - 1, A.s), m = 1 - Math.pow(1 - u / TR, 4), v = 4 * Math.pow(1 - u / TR, 3) / TR;
      return { i, u, view: A.view, x: lerp(prev.x, cur.x, m), y: lerp(prev.y, cur.y, m), k: lerp(prev.k, cur.k, m), rot: lerp(prev.rot, cur.rot, m), blur: clamp(v * 0.05) * 14 }; }
    return { i, u, view: A.view, ...cur, k: cur.k * lerp(1.1, 1, eout(u / 0.3)), blur: 16 * (1 - clamp(u / 0.25)) };   // new world: blur swap
  }
  return { i, u, view: A.view, ...cur, blur: 0 };
}
function punch(t) { let p = 0; for (const kt of KEYS) { const d = t - kt; if (d < 0) break; if (d < 0.32) p = Math.max(p, d < 0.06 ? d / 0.06 : 1 - (d - 0.06) / 0.26); } return p; }
function ring(t, cx, cy, k) {   // light pulse when a part is added
  ctx.save(); ctx.globalCompositeOperation = "screen";
  for (const [pt] of PARTS) { const d = t - pt; if (d < 0 || d > 0.8) continue; const r = (280 + d * 700) * k, a = 0.45 * (1 - d / 0.8);
    const g = ctx.createRadialGradient(cx, cy, r * 0.84, cx, cy, r); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.85, `rgba(255,255,255,${a})`); g.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill(); }
  ctx.restore();
}
function render(t) {
  const cam = camAt(t);
  let sx = 0, sy = 0; for (const [st, dd, amp] of SHAKES) { const s2 = shake(t, st, dd, amp); sx += s2[0]; sy += s2[1]; }
  const k = cam.k * (1 + 0.045 * punch(t)), cx = cam.x + sx, cy = cam.y + sy;
  ctx = WCTX; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; ctx.filter = "none";
  background(t);
  ring(t, cx, cy, k);
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(cam.rot); ctx.scale(k, k);
  const v = cam.view;
  if (v === "photo") {
    const M = META.front;
    const glare = t > K.sonne - 0.4 && t < K.zusammen + 0.6 ? clamp((t - K.sonne + 0.4) / 0.5) * (1 - clamp((t - K.zusammen) / 0.6)) : 0;
    let pupil = 1 + 0.06 * Math.sin(t * 1.7);
    if (t > K.zusammen - 0.15 && t < K.iris + 1.4) pupil = lerp(1.25, 0.52, eio((t - K.zusammen + 0.15) / 0.6));
    if (t >= K.iris + 1.4 && t < K.trocknet - 1) pupil = 0.52;
    if (t > K.blende - 0.5 && t < K.zusammen - 0.15) pupil = lerp(1, 1.25, clamp((t - K.blende + 0.5) / 0.5));
    const dry = t > K.trocknet - 0.2 && t < K.wischer + 0.2 ? clamp((t - K.trocknet + 0.2) / 0.5) : 0;
    const bl = t - K.wischer, lid = bl > -0.05 && bl < 0.35 ? (bl < 0.12 ? eio((bl + 0.05) / 0.17) : 1 - eio((bl - 0.12) / 0.23)) : 0;
    const shine = bl > 0.25 && bl < 1.2 ? (bl - 0.25) / 0.95 : 0;
    photoEye("eye_front.jpg", M, t, { s: 1.8, pupil, dry, lid, shine, filter: glare > 0 ? `brightness(${(1 + 0.9 * glare).toFixed(2)}) contrast(${(1 - 0.25 * glare).toFixed(2)})` : null });
  } else if (v === "photob") {   // whole eye with the red vessels on the white, cornea clear; blurred copy fills the frame
    const im = IMG["eye_b_land.jpg"], pcx = 650, pcy = 346, sc = 0.98;
    ctx.save(); ctx.filter = "blur(26px) brightness(0.55)"; ctx.drawImage(im, -pcx * 2.8, -pcy * 2.8 - 40, im.naturalWidth * 2.8, im.naturalHeight * 2.8); ctx.restore();
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 40; ctx.drawImage(im, -pcx * sc, -pcy * sc, im.naturalWidth * sc, im.naturalHeight * sc); ctx.restore();
    const rr2 = 251 * sc, a = on(t, K.adern - 0.1, 0.3);
    ctx.save(); ctx.globalAlpha = a; ctx.setLineDash([18, 14]); ctx.lineDashOffset = -t * 30; ctx.strokeStyle = "#7CFF4D"; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, rr2 + 6, 0, 7); ctx.stroke(); ctx.restore();
    if (t > K.adern + 0.2) { const b = on(t, K.adern + 0.2, 0.3); ctx.save(); ctx.globalAlpha = b; ctx.strokeStyle = "#FF4D5E"; ctx.lineWidth = 6;
      for (const [x, y] of [[-360, 90], [430, -10], [380, 150]]) { ctx.beginPath(); ctx.arc(x, y, 46, 0, 7); ctx.stroke(); } ctx.restore(); }
    if (t > K.sauerstoff - 0.2) { ctx.save(); for (let i = 0; i < 26; i++) { const ph = ((t - K.sauerstoff + 0.2) * 0.5 + rnd(i)) % 1, an = hash(i * 5) * 1.2 - Math.PI / 2 - 0.4, rr0 = lerp(rr2 * 1.9, rr2 * 0.9, ph);
      const x = Math.cos(an + hash(i) * 2) * rr0, y = Math.sin(an + hash(i) * 2) * rr0; ctx.globalAlpha = (1 - ph) * on(t, K.sauerstoff - 0.2, 0.3);
      ctx.fillStyle = "rgba(220,245,255,.92)"; ctx.beginPath(); ctx.arc(x, y, 30, 0, 7); ctx.fill(); ctx.fillStyle = "#1F6B8C"; ctx.font = "900 24px Poppins"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("O₂", x, y + 1); } ctx.restore(); }
  } else if (v === "zoompupil") {
    const z = Math.pow(7, eio(cam.u / Math.max(0.2, SHOTS[cam.i + 1].s - SHOTS[cam.i].s)));
    ctx.save(); ctx.scale(z, z); photoEye("eye_front.jpg", META.front, t, { s: 1.8, pupil: 1.1 }); ctx.restore();
  } else if (v === "explode") {
    const e = clamp((t - K.teil + 0.05) / 0.7), fade = 1 - clamp((t - SHOTS[cam.i + 1].s + 0.3) / 0.3);
    exploded(t, e, fade);
  } else if (v === "section") section(t);
  else if (v === "twins") twins(t, SHOTS[cam.i].s);
  else if (v === "fundus") fundusView(t, SHOTS[cam.i].s);
  else if (v === "muscles") muscles(t);
  ctx.restore();
  // composite with camera blur (+ the "verschwommen" beat)
  ctx = MAIN; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
  const fuzzy = v === "section" && t > K.verschwommen - 0.5 && t < K.linse + 0.6 ? clamp((t - K.verschwommen + 0.5) / 0.4) * (1 - clamp((t - K.linse) / 0.6)) * 9 : 0;
  const bl = cam.blur + fuzzy;
  ctx.filter = bl > 0.4 ? `blur(${bl.toFixed(1)}px)` : "none"; ctx.drawImage(WC, 0, 0); ctx.filter = "none";
  // glare flare in screen space
  if (v === "photo" && t > K.sonne - 0.4 && t < K.zusammen + 0.6) {
    const gl = clamp((t - K.sonne + 0.4) / 0.5) * (1 - clamp((t - K.zusammen) / 0.6));
    ctx.save(); ctx.globalCompositeOperation = "screen"; const sg = ctx.createRadialGradient(140, 420, 10, 140, 420, 900); sg.addColorStop(0, `rgba(255,250,225,${0.95 * gl})`); sg.addColorStop(0.35, `rgba(255,230,170,${0.45 * gl})`); sg.addColorStop(1, "rgba(255,230,170,0)");
    ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H);
    for (let i = 1; i <= 4; i++) { const x = lerp(140, 760, i / 5), y = lerp(420, 1200, i / 5); ctx.fillStyle = `rgba(180,230,255,${0.18 * gl})`; ctx.beginPath(); ctx.arc(x, y, 30 + i * 22, 0, 7); ctx.fill(); }
    ctx.restore();
  }
  if (t >= K.teil - 0.05 && t < K.teil + 0.1) { ctx.fillStyle = `rgba(255,255,255,${0.7 * (1 - (t - K.teil + 0.05) / 0.15)})`; ctx.fillRect(0, 0, W, H); }
  // titles and labels
  if (t < K.zoom + 0.05) { label3d("BAU DIR EIN", 450, 470, t, -0.5, K.zoom + 0.55, COL.white, 70, -0.04); label3d("AUGE", 450, 590, t, -0.45, K.zoom + 0.5, COL.cyan, 150, -0.04); }
  for (const L of LABELS) label3d(L.s, L.x, L.y, t, L.t, L.d, COL[L.c], L.size || 78, L.rot ?? -0.05);
  if (v === "section" && t > K.achtung - 0.1 && t < K.kabel - 0.3) {   // the brain flips the image
    const a = on(t, K.gehirn1 - 0.2, 0.3) * (1 - clamp((t - K.kabel + 0.6) / 0.3)); if (a > 0.01) {
      ctx.save(); ctx.globalAlpha = a; ctx.translate(735, 610); ctx.scale(backOut((t - K.gehirn1 + 0.2) / 0.4), backOut((t - K.gehirn1 + 0.2) / 0.4));
      ctx.fillStyle = "rgba(255,255,255,.95)"; ctx.shadowColor = "rgba(0,0,0,.35)"; ctx.shadowBlur = 24; ctx.beginPath(); ctx.arc(0, 0, 120, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
      for (const [bx, by, br] of [[-130, 120, 18], [-150, 160, 10]]) { ctx.beginPath(); ctx.arc(bx, by, br, 0, 7); ctx.fill(); }
      ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 104, 0, 7); ctx.clip(); ctx.rotate(Math.PI * (1 - eio((t - K.dreht + 0.05) / 0.6))); ctx.drawImage(IMG["scene.jpg"], 260, 300, 700, 910, -80, -104, 160, 208); ctx.restore();
      txt("GEHIRN", 0, 150, 30, "#FFFFFF", { stroke: 7, strokeColor: "#0A1420" }); ctx.restore(); }
  }
  confetti(t, K.glueck);
  hud(t);
  const vg = ctx.createRadialGradient(W / 2, H * 0.42, 420, W / 2, H * 0.42, 1300); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,.38)"); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
}

const loadImg = (n) => new Promise((res) => { const im = new Image(); im.onload = () => res(); im.onerror = () => res(); im.src = `assets/img/${n}`; IMG[n] = im; });
Promise.all([...NAMES.map(loadImg), document.fonts.load("900 40px Poppins"), document.fonts.load("800 40px Poppins")]).then(() => {
  prepPhoto("eye_front.jpg");
  for (const sc of [0.52, 1, 1.1, 1.25]) pupilPatch("eye_front.jpg", META.front, sc);
  const tl = gsap.timeline({ paused: true });
  const st = { t: 0 };
  tl.fromTo(st, { t: 0 }, { t: DUR, duration: DUR, ease: "none", onUpdate: () => render(st.t) }, 0);
  render(0);
  window.__timelines["world"] = tl;
  markReady();
});
