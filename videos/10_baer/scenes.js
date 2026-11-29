// Folge 10 – Der Bär und die Kettensäge. Parable format (style of the user's reference "Schlange und Säge").
// Injected by build_hf.py: K, SHOTS, LABELS, CARDS, HUD, SHAKES, FLASHES, DUR, COVER. Shared drawing helpers live in lib.js.
const W = 1080, H = 1920;
const cv = document.getElementById("w-canvas");
const MAIN = cv.getContext("2d");
const WC = document.createElement("canvas"); WC.width = W; WC.height = H; const WCTX = WC.getContext("2d");
let ctx = MAIN;
window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {};
let markReady; window.__hf.buildReady["world"] = new Promise((r) => { markReady = r; });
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
function mixc(a, b, u) { const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16); const r = lerp(pa >> 16, pb >> 16, u), g = lerp((pa >> 8) & 255, (pb >> 8) & 255, u), bl = lerp(pa & 255, pb & 255, u); return `rgb(${r | 0},${g | 0},${bl | 0})`; }
const LG = (s) => `${s}px "League Gothic"`;
const OS = (s, w = 600) => `${w} ${s}px Oswald`;
const BG = (c0, c1) => { ctx.fillStyle = vgrad(-400, H + 400, [[0, c0], [1, c1]]); ctx.fillRect(-400, -400, W + 800, H + 800); };


function timeCard(s, t, t0, d) {
  const u = t - t0; if (u < 0 || u > d) return; const a = clamp(u / 0.06) * clamp((d - u) / 0.15), sc = u < 0.12 ? lerp(2.6, 1, eout(u / 0.12)) : 1 + 0.025 * Math.sin((u - 0.12) * 14) * Math.exp(-(u - 0.12) * 4);
  ctx.save(); ctx.globalAlpha = a; ctx.translate(540, 560); ctx.scale(sc, sc); ctx.font = LG(120); ctx.letterSpacing = "4px"; const w = ctx.measureText(s).width + 90;
  ctx.fillStyle = "rgba(12,14,22,.92)"; rr(-w / 2, -80, w, 160, 14); ctx.fill(); ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 6; rr(-w / 2, -80, w, 160, 14); ctx.stroke();
  txt(s, 0, 6, LG(120), "#FFFFFF", { ls: 4 }); ctx.restore();
}

const RC = document.createElement("canvas"); RC.width = W; RC.height = H; const RCX = RC.getContext("2d");
const CC = document.createElement("canvas"); CC.width = W; CC.height = H; const CCX = CC.getContext("2d");
function rgbSplit(g, t) {
  const dx = 4 + 22 * g, jy = Math.floor(t * 30) % 2 ? 3 : -3;
  for (const [c, cx, col] of [[RC, RCX, "#FF0000"], [CC, CCX, "#00FFFF"]]) { cx.globalCompositeOperation = "source-over"; cx.drawImage(MAIN.canvas, 0, 0); cx.globalCompositeOperation = "multiply"; cx.fillStyle = col; cx.fillRect(0, 0, W, H); }
  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = "lighter"; ctx.drawImage(RC, dx, jy); ctx.drawImage(CC, -dx, -jy); ctx.globalCompositeOperation = "source-over";
  if (g > 0.5) { const n = 5; for (let i = 0; i < n; i++) { const y = rnd(Math.floor(t * 20) * 7 + i) * H, h = 20 + rnd(i + Math.floor(t * 20)) * 60, o = (rnd(i * 3 + Math.floor(t * 20)) - 0.5) * 80 * g; ctx.drawImage(MAIN.canvas, 0, y, W, h, o, y, W, h); } }
}

function leaks(t) { for (let i = 1; i < SHOTS.length; i++) { if (SHOTS[i].hard) continue; const d = t - SHOTS[i].s + 0.1; if (d < 0 || d > 0.45) continue; const u = d / 0.45, x = lerp(-400, 1500, u); ctx.save(); ctx.globalCompositeOperation = "screen"; const g = ctx.createLinearGradient(x - 300, 0, x + 300, H); const c = i % 2 ? "255,170,90" : "120,180,255"; g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(0.5, `rgba(${c},${0.45 * Math.sin(u * Math.PI)})`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); } }


// ---------------------------------------------------------------- props: bear, chainsaw, scenery
const FUR = "#7A4A2A", FUR2 = "#5E3820", MUZ = "#C08A5A";
function eyeBear(x, y, r, angry, t) {
  ctx.fillStyle = angry > 0.5 ? "#FF2A2A" : "#FFFFFF"; circle(x, y, r); ctx.fill();
  if (angry > 0.5) { ctx.save(); ctx.globalAlpha = angry; ctx.shadowColor = "#FF2A2A"; ctx.shadowBlur = 20; circle(x, y, r); ctx.fill(); ctx.restore(); }
  ctx.fillStyle = "#140A06"; circle(x + r * 0.2, y, r * 0.55); ctx.fill();
  if (angry > 0.1) { ctx.strokeStyle = FUR2; ctx.lineWidth = r * 0.7; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x - r * 1.3, y - r * (1.2 + 0.2 * angry)); ctx.lineTo(x + r * 1.3, y - r * (1.2 - 0.9 * angry)); ctx.stroke(); }
}
function bearHead(x, y, s, t, o = {}) {   // facing right
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.tilt || 0);
  ctx.fillStyle = FUR; circle(-30, -58, 26); ctx.fill(); circle(30, -62, 26); ctx.fill(); ctx.fillStyle = MUZ; circle(-30, -58, 12); ctx.fill(); circle(30, -62, 12); ctx.fill();
  ctx.fillStyle = FUR; circle(0, 0, 70); ctx.fill();
  ctx.fillStyle = MUZ; ctx.beginPath(); ctx.ellipse(56, 18, 48, 34, 0.1, 0, 7); ctx.fill();
  const m = o.mouth || 0; if (m > 0.05) { ctx.fillStyle = "#4A0E10"; ctx.beginPath(); ctx.ellipse(70, 42, 34, 26 * m, 0.1, 0, 7); ctx.fill(); ctx.fillStyle = "#FFFFFF"; for (const dx of [50, 88]) { poly([[dx - 6, 42 - 22 * m], [dx + 6, 42 - 22 * m], [dx, 42 - 8 * m]]); ctx.fill(); poly([[dx - 6, 42 + 22 * m], [dx + 6, 42 + 22 * m], [dx, 42 + 8 * m]]); ctx.fill(); } }
  if (o.tongue) { ctx.fillStyle = "#E86A7A"; ctx.beginPath(); ctx.ellipse(92, 50 + 6 * Math.sin(t * 9), 16, 24, 0.5, 0, 7); ctx.fill(); }
  ctx.fillStyle = "#140A06"; ctx.beginPath(); ctx.ellipse(98, 4, 16, 12, 0, 0, 7); ctx.fill();
  eyeBear(26, -18, 10, o.angry || 0, t);
  ctx.restore();
}
function bear4(x, y, s, t, o = {}) {   // on all fours, facing right; y = ground
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s);
  ctx.fillStyle = "rgba(20,10,0,.3)"; ctx.beginPath(); ctx.ellipse(10, 0, 210, 18, 0, 0, 7); ctx.fill();
  const ph = o.walk ?? null, sw = ph === null ? 0 : Math.sin(ph) * 0.4;
  for (const [lx, sg, back] of [[-120, 1, 1], [60, -1, 1], [-80, -1, 0], [100, 1, 0]]) { const a = sw * sg; ctx.save(); ctx.translate(lx, -110); ctx.rotate(a + (lx > 0 && o.swipe ? -o.swipe * 1.6 : 0)); ctx.fillStyle = back ? FUR2 : FUR; rr(-26, 0, 52, 112, 24); ctx.fill(); ctx.fillStyle = "#2A1A10"; rr(-28, 96, 56, 20, 10); ctx.fill();
    if (lx === 100 && o.paw) { ctx.fillStyle = "#3A2418"; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-18 + k * 12, 112); ctx.lineTo(-14 + k * 12, 132); ctx.lineTo(-10 + k * 12, 112); ctx.fill(); } }
    if (lx === 100 && o.scratch) { ctx.strokeStyle = "#E01E2A"; ctx.lineWidth = 6; ctx.lineCap = "round"; for (let k = 0; k < Math.ceil(o.scratch * 3); k++) { ctx.beginPath(); ctx.moveTo(-14, 60 + k * 14); ctx.lineTo(14, 52 + k * 14); ctx.stroke(); } }
    ctx.restore(); }
  ctx.fillStyle = FUR; ctx.beginPath(); ctx.ellipse(0, -160, 175, 100, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(-50, -215, 110, 60, -0.15, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.08)"; ctx.beginPath(); ctx.ellipse(-30, -215, 120, 30, -0.1, 0, 7); ctx.fill();
  ctx.fillStyle = FUR2; circle(-172, -180, 18); ctx.fill();
  const hy = o.sniff ? -120 : -200; bearHead(160, hy, 1, t, o);
  if (o.sniff) for (let i = 0; i < 3; i++) { const p = (t * 2 + i / 3) % 1; ctx.strokeStyle = `rgba(255,255,255,${0.6 * (1 - p)})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(290 + p * 40, -120, 10 + p * 18, -0.8, 0.8); ctx.stroke(); }
  ctx.restore();
}
function bearUp(x, y, s, t, o = {}) {   // reared on hind legs, front view-ish; arms reach to o.hand points (local coords)
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = "rgba(20,10,0,.3)"; ctx.beginPath(); ctx.ellipse(0, 0, 150, 16, 0, 0, 7); ctx.fill();
  ctx.fillStyle = FUR2; rr(-80, -120, 62, 124, 28); ctx.fill(); rr(18, -120, 62, 124, 28); ctx.fill();
  ctx.fillStyle = FUR; ctx.beginPath(); ctx.ellipse(0, -270, 120, 180, 0, 0, 7); ctx.fill(); ctx.fillStyle = MUZ; ctx.beginPath(); ctx.ellipse(0, -240, 70, 110, 0, 0, 7); ctx.fill();
  const hl = o.handL || [-150, -330], hr = o.handR || [150, -330];
  ctx.strokeStyle = FUR; ctx.lineWidth = 54; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-90, -360); ctx.lineTo(hl[0], hl[1]); ctx.moveTo(90, -360); ctx.lineTo(hr[0], hr[1]); ctx.stroke();
  ctx.fillStyle = "#2A1A10"; circle(hl[0], hl[1], 30); ctx.fill(); circle(hr[0], hr[1], 30); ctx.fill();
  ctx.save(); ctx.translate(0, -470); const sh = o.shake ? Math.sin(t * 40) * 0.08 : 0; ctx.rotate(sh);
  ctx.fillStyle = FUR; circle(-52, -56, 28); ctx.fill(); circle(52, -56, 28); ctx.fill(); ctx.fillStyle = MUZ; circle(-52, -56, 13); ctx.fill(); circle(52, -56, 13); ctx.fill();
  ctx.fillStyle = FUR; circle(0, 0, 80); ctx.fill(); ctx.fillStyle = MUZ; ctx.beginPath(); ctx.ellipse(0, 30, 46, 36, 0, 0, 7); ctx.fill();
  const m = o.mouth || 0; if (m > 0.05) { ctx.fillStyle = "#4A0E10"; ctx.beginPath(); ctx.ellipse(0, 48, 32, 26 * m, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#FFFFFF"; for (const dx of [-16, 16]) { poly([[dx - 6, 48 - 22 * m], [dx + 6, 48 - 22 * m], [dx, 48 - 8 * m]]); ctx.fill(); } }
  ctx.fillStyle = "#140A06"; ctx.beginPath(); ctx.ellipse(0, 14, 16, 12, 0, 0, 7); ctx.fill();
  eyeBear(-30, -14, 11, o.angry || 0, t); eyeBear(30, -14, 11, o.angry || 0, t);
  ctx.restore(); ctx.restore();
}
function chainsaw(x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s * (o.flip ? -1 : 1), s);
  const run = o.run || 0, vib = run ? Math.sin(t * 80) * 2.5 * run : 0; ctx.translate(vib, -vib * 0.6);
  // guide bar + chain
  ctx.fillStyle = "#B8BEC6"; rr(60, -40, 360, 56, 28); ctx.fill(); ctx.fillStyle = "#8A9098"; rr(60, -6, 360, 12, 6); ctx.fill();
  ctx.fillStyle = "#3A3C42"; const off = (t * 900 * run) % 26;
  for (let xx = 70 - off; xx < 420; xx += 26) { if (xx < 66) continue; poly([[xx, -40], [xx + 12, -52], [xx + 20, -40]]); ctx.fill(); poly([[xx, 16], [xx + 12, 28], [xx + 20, 16]]); ctx.fill(); }
  ctx.strokeStyle = "#2A2C30"; ctx.lineWidth = 6; rr(60, -40, 360, 56, 28); ctx.stroke();
  if (o.monster) { const m = o.monster; ctx.save(); ctx.globalAlpha = m; ctx.fillStyle = "#FF2A2A"; ctx.shadowColor = "#FF2A2A"; ctx.shadowBlur = 16; circle(330, -14, 12); ctx.fill(); circle(372, -14, 12); ctx.fill(); ctx.restore(); }
  // body
  ctx.fillStyle = "#F07A1A"; rr(-130, -70, 210, 120, 26); ctx.fill(); ctx.fillStyle = "#C8580E"; rr(-130, 20, 210, 30, [0, 0, 26, 26]); ctx.fill();
  ctx.fillStyle = "#2A2A2E"; rr(-110, -88, 150, 40, 14); ctx.fill(); ctx.fillStyle = "#FFFFFF"; ctx.font = LG(30); ctx.textAlign = "left"; ctx.fillText("WALD-X", -100, -60);
  ctx.strokeStyle = "#1E1E22"; ctx.lineWidth = 16; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-70, -80); ctx.lineTo(-70, -140); ctx.lineTo(40, -140); ctx.lineTo(60, -70); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-130, -40); ctx.lineTo(-200, -40); ctx.lineTo(-200, 30); ctx.lineTo(-130, 30); ctx.stroke();
  // starter cord
  const cp = o.cord || 0; ctx.strokeStyle = "#E8E2D0"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-120, -10); ctx.lineTo(-150 - 240 * cp, -10 + 60 * cp); ctx.stroke();
  ctx.fillStyle = "#1E1E22"; rr(-170 - 240 * cp, -26 + 60 * cp, 24, 32, 6); ctx.fill();
  // exhaust smoke
  if (run > 0) for (let i = 0; i < 10; i++) { const p = (t * 1.8 + i / 10) % 1; ctx.fillStyle = `rgba(90,90,96,${0.45 * (1 - p) * run})`; circle(-140 - p * 160 + Math.sin(i + t * 3) * 20, -40 - p * 180, 20 + p * 50); ctx.fill(); }
  ctx.restore();
}
function forest(t, mood = 0) {   // mood 0 calm morning, 1 dusty rage
  ctx.fillStyle = vgrad(-400, 900, [[0, mixc("#9FD3E8", "#C8603A", mood)], [1, mixc("#F2E3B0", "#F2A060", mood)]]); ctx.fillRect(-400, -400, W + 800, 1300);
  ctx.save(); ctx.globalCompositeOperation = "screen"; for (let i = 0; i < 6; i++) { ctx.fillStyle = `rgba(255,240,200,${0.1 + 0.04 * Math.sin(t + i)})`; poly([[100 + i * 160, -400], [180 + i * 160, -400], [-100 + i * 220, 1000], [-260 + i * 220, 1000]]); ctx.fill(); } ctx.restore();
  for (const [yb, c, n, h] of [[760, mixc("#5E8A6A", "#5A3A30", mood), 9, 380], [860, mixc("#3E6A4A", "#3A2420", mood), 7, 460]]) { ctx.fillStyle = c; for (let i = 0; i < n; i++) { const x = -60 + i * (W + 120) / (n - 1) + (rnd(i + yb) - 0.5) * 60, hh = h * (0.8 + 0.4 * rnd(i * 3 + yb)); poly([[x, yb - hh], [x + 90, yb], [x - 90, yb]]); ctx.fill(); poly([[x, yb - hh * 0.7], [x + 110, yb + 40], [x - 110, yb + 40]]); ctx.fill(); } }
  ctx.fillStyle = mixc("#6E8A3E", "#6A4A2A", mood); ctx.fillRect(-400, 880, W + 800, H);
  ctx.fillStyle = mixc("#5E7A34", "#5A3A22", mood); for (let i = 0; i < 40; i++) { const x = rnd(i) * W, y = 900 + rnd(i + 40) * 700; ctx.beginPath(); ctx.ellipse(x, y, 30, 8, 0, 0, 7); ctx.fill(); }
}
function stump(x, y) { ctx.fillStyle = "#7A5032"; rr(x - 110, y - 120, 220, 130, 16); ctx.fill(); ctx.fillStyle = "#D9B07A"; ctx.beginPath(); ctx.ellipse(x, y - 120, 110, 34, 0, 0, 7); ctx.fill(); ctx.strokeStyle = "#B08050"; ctx.lineWidth = 4; for (const r of [20, 45, 75]) { ctx.beginPath(); ctx.ellipse(x, y - 120, r, r * 0.3, 0, 0, 7); ctx.stroke(); } }
function sparksAt(x, y, t, n = 30, a = 1, dir = -0.6) { for (let i = 0; i < n; i++) { const p = (t * 3 + rnd(i)) % 1, an = dir + hash(i * 7) * 0.9, sp = 300 + rnd(i + 3) * 500; ctx.fillStyle = `rgba(255,${190 + (i % 3) * 25},90,${a * (1 - p)})`; circle(x + Math.cos(an) * sp * p, y + Math.sin(an) * sp * p + 300 * p * p, 4 + (i % 3)); ctx.fill(); } }
function comic(s, x, y, size, t, t0, col = "#FFD23F", rot = -0.12) { const d = t - t0; if (d < 0) return; const sc = d < 0.12 ? lerp(2.4, 1, eout(d / 0.12)) : 1 + 0.04 * Math.sin(d * 30) * Math.exp(-d * 3);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.fillStyle = "#FFFFFF"; ctx.beginPath(); for (let i = 0; i < 24; i++) { const r = i % 2 ? size * 1.6 : size * 2.3, an = i / 24 * 6.283; ctx.lineTo(Math.cos(an) * r * 1.5, Math.sin(an) * r); } ctx.fill();
  ctx.strokeStyle = "#1A0A0A"; ctx.lineWidth = 8; ctx.stroke(); txt(s, 0, 6, LG(size * 1.7), col, { stroke: 14, strokeColor: "#1A0A0A", ls: 3 }); ctx.restore(); }
function fightCloud(x, y, s, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + t * 2, r = 180 + 30 * Math.sin(t * 9 + i); ctx.fillStyle = i % 2 ? "#E8D8C0" : "#D8C4A8"; circle(Math.cos(a) * r, Math.sin(a) * r * 0.7, 90 + 20 * Math.sin(t * 11 + i)); ctx.fill(); }
  ctx.fillStyle = "#F2E6D2"; circle(0, 0, 200); ctx.fill();
  for (let i = 0; i < 4; i++) { const a = t * 6 + i * 1.6; ctx.save(); ctx.translate(Math.cos(a) * 170, Math.sin(a) * 110); ctx.rotate(a); ctx.fillStyle = FUR; rr(-24, -60, 48, 120, 24); ctx.fill(); ctx.fillStyle = "#2A1A10"; circle(0, 60, 28); ctx.fill(); ctx.restore(); }
  ctx.save(); ctx.translate(Math.cos(t * 5) * 120, Math.sin(t * 7) * 60); ctx.rotate(t * 4); chainsaw(0, 0, 0.45, t, { run: 1 }); ctx.restore();
  for (let i = 0; i < 6; i++) { const a = t * 3 + i; ctx.fillStyle = "#FFD23F"; ctx.save(); ctx.translate(Math.cos(a) * 240, Math.sin(a * 1.3) * 170 - 40); ctx.rotate(t * 5 + i); ctx.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 10 : 26, an = k / 10 * 6.283; ctx.lineTo(Math.cos(an) * r, Math.sin(an) * r); } ctx.fill(); ctx.restore(); }
  for (let i = 0; i < 10; i++) { const p = (t * 1.5 + rnd(i)) % 1, a = rnd(i + 4) * 6.283; ctx.fillStyle = `rgba(122,74,42,${1 - p})`; ctx.beginPath(); ctx.ellipse(Math.cos(a) * (200 + 300 * p), Math.sin(a) * (140 + 200 * p), 14, 6, a, 0, 7); ctx.fill(); }
  ctx.restore(); sparksAt(x + 120 * s, y - 40 * s, t, 24, 1, -1.2);
}
function ringHL(x, y, r, t, t0, col = "#FFD23F") { const d = t - t0; if (d < 0) return; const a = Math.min(1, d / 0.15), pulse = 1 + 0.08 * Math.sin(d * 10); ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 30; ctx.lineWidth = 9; circle(x, y, r * pulse); ctx.stroke(); ctx.restore(); }
function smallChip(s, x, y, a, col = "#FFD23F", bg = "rgba(14,10,6,.88)") { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha = a; ctx.font = LG(54); const w = ctx.measureText(s).width + 50; ctx.fillStyle = bg; rr(x - w / 2, y - 38, w, 76, 12); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 4; rr(x - w / 2, y - 38, w, 76, 12); ctx.stroke(); txt(s, x, y + 3, LG(54), col, { ls: 3 }); ctx.restore(); }
function car(x, y, s, col, t, o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s);
  ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.beginPath(); ctx.ellipse(0, 0, 230, 14, 0, 0, 7); ctx.fill();
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-220, -30); ctx.lineTo(-220, -90); ctx.quadraticCurveTo(-210, -110, -170, -112); ctx.lineTo(-110, -118); ctx.lineTo(-60, -180); ctx.lineTo(80, -180); ctx.lineTo(140, -118); ctx.lineTo(200, -110); ctx.quadraticCurveTo(228, -100, 228, -60); ctx.lineTo(228, -30); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#2E3A50"; poly([[-100, -120], [-55, -168], [8, -168], [8, -120]]); ctx.fill(); poly([[22, -120], [22, -168], [74, -168], [124, -120]]); ctx.fill();
  if (o.driver) { ctx.fillStyle = "#E9B48E"; circle(60, -140, 18); ctx.fill(); if (o.angry) { ctx.strokeStyle = "#1A0A0A"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(56, -150); ctx.lineTo(72, -144); ctx.stroke(); } }
  for (const wx of [-140, 140]) { ctx.fillStyle = "#1A1A1E"; circle(wx, -30, 40); ctx.fill(); ctx.fillStyle = "#AAB0B8"; circle(wx, -30, 18); ctx.fill(); }
  ctx.fillStyle = "#FFF2C0"; rr(212, -92, 16, 18, 4); ctx.fill(); ctx.fillStyle = "#FF3B30"; rr(-222, -92, 10, 18, 3); ctx.fill();
  ctx.restore(); }
function road(t, speed = 1) { ctx.fillStyle = vgrad(-400, 820, [[0, "#9FC8E8"], [1, "#F2E2C0"]]); ctx.fillRect(-400, -400, W + 800, 1220);
  ctx.fillStyle = "#8AA0B8"; for (let i = 0; i < 8; i++) { const x = ((i * 220 - t * 60 * speed) % 1800 + 1800) % 1800 - 300, h = 200 + rnd(i) * 220; ctx.fillRect(x, 820 - h, 150, h); }
  ctx.fillStyle = "#6E8A4E"; ctx.fillRect(-400, 820, W + 800, 60); ctx.fillStyle = "#3E4250"; ctx.fillRect(-400, 880, W + 800, 420); ctx.fillStyle = "#2E323E"; ctx.fillRect(-400, 1300, W + 800, H);
  ctx.fillStyle = "rgba(240,240,220,.85)"; const off = (t * 1400 * speed) % 240; for (let x = -400 - off; x < W + 400; x += 240) ctx.fillRect(x, 1080, 120, 14);
  if (speed > 0.5) { ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 4; for (let i = 0; i < 8; i++) { const y = 900 + rnd(i) * 380, x = ((rnd(i + 5) * W - t * 2400) % W + W) % W; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 160, y); ctx.stroke(); } }
}

// ---------------------------------------------------------------- scenes
function sceneCold(t) {
  const tt = t > K.wut ? K.wut : t;
  forest(tt, 1);
  for (let i = 0; i < 40; i++) { const p = (tt * 0.6 + rnd(i)) % 1; ctx.fillStyle = `rgba(230,190,120,${0.5 * (1 - p)})`; circle(rnd(i + 3) * W, 900 - p * 700, 3 + rnd(i) * 5); ctx.fill(); }
  bearUp(470, 1060, 1.15, tt, { angry: 1, mouth: 0.7 + 0.3 * Math.sin(tt * 12), shake: true, handL: [40, -330], handR: [190, -360] });
  chainsaw(560, 700, 1.0, tt, { run: 1, rot: -0.15 + Math.sin(tt * 14) * 0.08 });
  sparksAt(940, 640, tt, 40, 1, -0.9);
  comic("WRUMMM!", 760, 600, 44, tt, 0.25, "#FF5A2A", 0.12);
}
function sceneForest(t) {
  forest(t, 0); stump(800, 1000); chainsaw(870, 870, 0.62, t, { flip: true });
  const u = clamp((t - K.l02 + 0.1) / 2.4); bear4(lerp(-200, 380, eout(u)), 1060, 0.85, t, { walk: u < 1 ? t * 7 : null, sniff: u >= 1 });
  smallChip("AUS", 800, 700, on(t, K.aus - 0.1, 0.25), "#5CE1FF");
  if (t > K.harmlos - 0.1) { const a = backOut((t - K.harmlos + 0.1) / 0.35); ctx.save(); ctx.translate(960, 700); ctx.scale(a, a); ctx.fillStyle = "#2FBF6A"; circle(0, 0, 40); ctx.fill(); ctx.strokeStyle = "#FFF"; ctx.lineWidth = 9; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-16, 2); ctx.lineTo(-4, 14); ctx.lineTo(18, -12); ctx.stroke(); ctx.restore(); }
}
function scenePoke(t) {
  forest(t, 0); stump(820, 1210);
  chainsaw(900, 1040, 1.05, t, { flip: true });
  const reach = eout((t - K.stupst + 0.1) / 0.45), back = eout((t - K.ritzt - 0.15) / 0.3), bx = lerp(40, 170, reach) - 60 * back;
  bear4(bx, 1250, 1.45, t, { paw: true, swipe: reach * (1 - back), scratch: t > K.ritzt ? 1 : 0 });
  if (t > K.ritzt - 0.05 && t < K.ritzt + 0.4) sparksAt(470, 1060, t, 12, 1 - (t - K.ritzt) / 0.45, -1.6);
  ringHL(bx + 145, 1185, 95, t, K.winziger - 0.1);
  smallChip("WINZIGER KRATZER", 330, 860, on(t, K.winziger - 0.05, 0.2));
}
function sceneThink(t) {
  forest(t, 0.35);
  const ang = on(t, K.denkt - 0.1, 0.4);
  bearHead(380, 900, 3.2, t, { angry: ang, mouth: 0.25 * ang });
  // thought bubble with the imagined monster saw
  const a = backOut((t - K.denkt + 0.1) / 0.4); if (t > K.denkt - 0.1) { ctx.save(); ctx.translate(760, 470); ctx.scale(a, a); ctx.fillStyle = "#FFFFFF"; ctx.beginPath(); ctx.ellipse(0, 0, 260, 170, 0, 0, 7); ctx.fill(); circle(-200, 200, 34); ctx.fill(); circle(-260, 260, 18); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 250, 160, 0, 0, 7); ctx.clip(); chainsaw(-60, 40, 0.55, t, { monster: on(t, K.angegriffen - 0.2, 0.3), rot: Math.sin(t * 9) * 0.05 }); ctx.restore(); ctx.restore(); }
  if (t > K.angegriffen) comic("ANGRIFF?!", 330, 590, 36, t, K.angegriffen, "#FF4438", -0.08);
}
function sceneHit(t) {
  forest(t, 0.55); stump(760, 1120);
  const rot = eio((t - K.kippt + 0.05) / 0.35) * 1.1;
  chainsaw(820 + 60 * rot, 960 + 90 * rot, 0.85, t, { rot, flip: true });
  const sw = t > K.schlaegt - 0.15 && t < K.schlaegt + 0.5 ? Math.sin(clamp((t - K.schlaegt + 0.15) / 0.65) * Math.PI) : 0;
  bear4(150, 1180, 1.25, t, { angry: 1, mouth: 0.5, paw: true, swipe: sw, scratch: t > K.tiefer - 0.05 ? 1 : 0.34 });
  if (t > K.schlaegt) comic("WUMMS!", 640, 860, 40, t, K.schlaegt, "#FFD23F", 0.1);
  if (t > K.tiefer - 0.05 && t < K.tiefer + 0.5) sparksAt(760, 980, t, 26, 1 - (t - K.tiefer) / 0.55, -1.2);
  if (t > K.tiefer - 0.05 && t < K.tiefer + 1.0) { const d = t - K.tiefer + 0.05; for (let i = 0; i < 22; i++) { const a = -Math.PI / 2 + hash(i * 5) * 1.3, sp = 400 + rnd(i) * 600; ctx.save(); ctx.translate(780 + Math.cos(a) * sp * d, 1010 + Math.sin(a) * sp * d + 1400 * d * d); ctx.rotate(d * 12 + i); ctx.fillStyle = i % 2 ? "#D9B07A" : "#B08050"; ctx.globalAlpha = clamp(1 - d); rr(-14, -5, 28, 10, 3); ctx.fill(); ctx.restore(); } }
}
function sceneBite(t) {
  forest(t, 0.7);
  const pull = eio((t - K.reisst + 0.05) / 0.4), cord = t > K.erwischt - 0.1 ? eio((t - K.erwischt + 0.1) / 0.9) : 0;
  chainsaw(560 - 40 * pull, 900, 1.15, t, { cord, rot: -0.1 * pull + Math.sin(t * 20) * 0.03 * pull });
  bearHead(300 - 50 * pull, 850, 2.0, t, { angry: 1, mouth: t > K.beisst - 0.05 ? 0.9 : 0.3, tilt: -0.1 * pull });
  if (cord > 0) { const cx = 560 - 40 * pull - (150 + 240 * cord) * 1.15, cy = 900 + (-10 + 60 * cord) * 1.15; ctx.fillStyle = "#2A1A10"; circle(cx - 30, cy + 10, 34); ctx.fill(); ctx.strokeStyle = FUR; ctx.lineWidth = 56; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(cx - 30, cy + 10); ctx.lineTo(cx - 200, cy + 300); ctx.stroke(); }
  ringHL(560 - 40 * pull - (160 + 240 * cord) * 1.15, 900 + (-10 + 60 * cord) * 1.15, 70, t, K.starter - 0.1, "#FF4438");
}
function sceneRoar(t) {
  forest(t, 1);
  const st = K.bruellt - 0.05;
  if (t < K.kaempft - 0.1) {
    bearUp(470, 1080, 1.1, t, { angry: 1, mouth: 0.9, shake: true, handL: [60, -320], handR: [200, -350] });
    chainsaw(560, 720, 1.0, t, { run: on(t, st, 0.15), rot: -0.2 + Math.sin(t * 16) * 0.12 });
    if (t > st) { sparksAt(950, 650, t, 40, 1, -0.9); comic("WRUMMM!", 720, 580, 48, t, st, "#FF5A2A", 0.1); }
    if (t > st && t < st + 0.6) { ctx.save(); const u = (t - st) / 0.6; ctx.fillStyle = `rgba(110,110,116,${0.8 * (1 - u)})`; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; circle(400 + Math.cos(a) * 400 * u, 760 + Math.sin(a) * 300 * u, 80 + 120 * u); ctx.fill(); } ctx.restore(); }
  } else fightCloud(540, 780, 1.25, t);
}
function sceneCompare(t) {
  BG("#14100E", "#0A0806");
  ctx.save(); ctx.beginPath(); rr(90, 450, 900, 280, 18); ctx.clip(); ctx.translate(540, 590); ctx.scale(0.55, 0.55); ctx.translate(-540, -1060); forest(t, 0); bear4(300, 1250, 1.45, t, { sniff: true, paw: true, scratch: 0.34 }); ctx.restore();
  ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.lineWidth = 4; rr(90, 450, 900, 280, 18); ctx.stroke(); txt("KLEINER KRATZER", 540, 418, LG(56), "#FFFFFF", { ls: 3 });
  if (t > K.reaktion - 0.6) { const a = on(t, K.reaktion - 0.6, 0.25); ctx.save(); ctx.globalAlpha = a; ctx.beginPath(); rr(90, 800, 900, 230, 18); ctx.clip(); ctx.fillStyle = "#C8603A"; ctx.fillRect(90, 800, 900, 230); fightCloud(540, 915, 0.55, t); ctx.restore();
    ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = "#FF4438"; ctx.lineWidth = 6; rr(90, 800, 900, 230, 18); ctx.stroke(); ctx.restore(); txt("GROSSE REAKTION", 540, 768, LG(64), "#FF4438", { ls: 3, alpha: a }); }
}
function personQS(x, y, depth, flail, t, calm) {   // person standing in quicksand; depth 0 (knees) .. 1 (chest)
  const sink = lerp(160, 370, depth);
  ctx.save(); ctx.beginPath(); ctx.rect(x - 260, -400, 520, y + 400 - 10); ctx.clip();
  const a = flail ? Math.sin(t * 14) * 1.1 : 0;
  person(x, y + sink, 1.5, t, { shirt: calm ? "#2BA4A0" : "#D9534F", pants: "#34405F", armL: calm ? -1.45 : -2.2 + a, armR: calm ? 1.45 : 2.2 - a, cap: calm ? null : null, sweat: flail });
  ctx.restore();
  ctx.fillStyle = "#C9A46A"; ctx.beginPath(); ctx.ellipse(x, y, 250, 52, 0, 0, 7); ctx.fill();
  if (flail) { for (let i = 0; i < 14; i++) { const p = (t * 2.2 + rnd(i)) % 1, a = -Math.PI / 2 + hash(i * 3) * 1.2; ctx.fillStyle = `rgba(190,150,90,${1 - p})`; circle(x + Math.cos(a) * 260 * p, y - 30 + Math.sin(a) * 220 * p + 300 * p * p, 7); ctx.fill(); }
    for (let i = 0; i < 5; i++) { const p = (t * 1.3 + i / 5) % 1; ctx.strokeStyle = `rgba(120,90,50,${1 - p})`; ctx.lineWidth = 3; circle(x - 120 + i * 60, y - 4 - p * 10, 6 + p * 10); ctx.stroke(); } } ctx.strokeStyle = "rgba(120,90,50,.6)"; ctx.lineWidth = 4; for (let k = 1; k <= 3; k++) { const r = ((t * 0.8 + k / 3) % 1) * (flail ? 1 : 0.4); ctx.beginPath(); ctx.ellipse(x, y, 80 + 160 * r, 16 + 34 * r, 0, 0, 7); ctx.stroke(); }
}
function sceneSand(t) {
  ctx.fillStyle = vgrad(-400, 900, [[0, "#F6C77A"], [1, "#FBE6B8"]]); ctx.fillRect(-400, -400, W + 800, 1300); ctx.fillStyle = "#E2B878"; ctx.fillRect(-400, 860, W + 800, H);
  ctx.fillStyle = "#FFE6A0"; circle(860, 360, 70); ctx.fill();
  const dl = clamp((t - K.zappelt + 0.2) / 1.6), flail = t > K.zappelt - 0.2;
  personQS(290, 1000, 0.2 + 0.8 * eio(dl), flail, t, false); personQS(800, 1000, t > K.ruhig - 0.2 ? lerp(0.2, 0.45, eio((t - K.ruhig + 0.2) / 1.2)) : 0.2, false, t, true);
  smallChip("ZAPPELN", 290, 690, on(t, K.zappelt - 0.1, 0.25), "#FF4438"); smallChip("RUHIG", 800, 690, on(t, K.ruhig - 0.1, 0.25), "#2FBF6A");
  if (t > K.huefte - 0.2) { const a = on(t, K.huefte - 0.2, 0.3); ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = "#2FBF6A"; ctx.lineWidth = 5; ctx.setLineDash([14, 10]); ctx.beginPath(); ctx.moveTo(600, 900); ctx.lineTo(1000, 900); ctx.stroke(); ctx.restore(); txt("MAX. HÜFTE", 800, 862, LG(40), "#2FBF6A", { alpha: a }); }
  if (t > K.fester - 0.1) { const a = on(t, K.fester - 0.1, 0.3); txt("FESTGESAUGT", 290, 760, LG(48), "#FF4438", { alpha: a, stroke: 8, strokeColor: "#FFF3D8" }); }
}
function sceneRoad(t) {
  const tail = t > K.dicht - 0.2 ? eio((t - K.dicht + 0.2) / 0.6) : 0, out = t > K.steigst - 0.1;
  road(t, out ? 0 : 1);
  const behind = K.hupt - 0.6;
  if (t < K.zurueck - 0.3) { car(640, 1040, 0.95, "#3A7BD5", t, { driver: true }); car(140, 1040, 0.95, "#D93A3A", t, { driver: true, angry: true });
    if (t > K.hupt - 0.05) comic("HUP!", 280, 850, 34, t, K.hupt, "#FFD23F", -0.1);
    if (t > K.ego - 0.4) { const a = backOut((t - K.ego + 0.4) / 0.4); ctx.save(); ctx.translate(740, 640); ctx.scale(a, a); ctx.fillStyle = "#FFFFFF"; ctx.beginPath(); ctx.moveTo(0, -80); ctx.lineTo(80, -50); ctx.lineTo(70, 40); ctx.lineTo(0, 90); ctx.lineTo(-70, 40); ctx.lineTo(-80, -50); ctx.closePath(); ctx.fill(); txt("EGO", 0, 4, LG(56), "#2C3B60");
      if (t > K.kratzer) { ctx.strokeStyle = "#E01E2A"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-10, -78); ctx.lineTo(8, -40); ctx.lineTo(-6, -10); ctx.lineTo(10, 30); ctx.stroke(); } ctx.restore(); ringHL(740, 640, 120, t, K.kratzer); }
  } else {
    const gap = lerp(500, 280, tail);
    const sh = out ? 140 : 0; car(1140 - gap + sh, 1040, 0.95, "#D93A3A", t, { driver: !out }); car(1140 - 2 * gap - 120 + sh, 1040, 0.95, "#3A7BD5", t, { driver: !out, angry: true });
    if (t < K.dicht) comic("HUP!", 520, 850, 34, t, K.zurueck, "#FFD23F", 0.1);
    if (out) { const a = on(t, K.steigst - 0.1, 0.3); person(250, 1040, 1.05, t, { shirt: "#3A7BD5", pants: "#2A2E3A", armL: -2.4 + Math.sin(t * 12) * 0.4, armR: 2.6, sweat: true }); comic("!!", 250, 600, 30, t, K.steigst + 0.1, "#FF4438"); }
  }
}
function battery(x, y, w, h, v, label, a) { ctx.save(); ctx.globalAlpha = a; txt(label, x + w / 2, y - 40, LG(52), "#FFFFFF", { ls: 4 }); ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 8; rr(x, y, w, h, 14); ctx.stroke(); ctx.fillStyle = "#FFFFFF"; rr(x + w + 6, y + h * 0.3, 18, h * 0.4, 6); ctx.fill();
  const col = v > 0.5 ? "#2FBF6A" : v > 0.2 ? "#FFC93A" : "#FF3B30"; ctx.fillStyle = col; const segs = 5; for (let i = 0; i < segs; i++) { if (v * segs > i + 0.05) { ctx.globalAlpha = a * clamp(v * segs - i); rr(x + 12 + i * (w - 24) / segs, y + 12, (w - 24) / segs - 8, h - 24, 6); ctx.fill(); } } ctx.restore(); }
function sceneCost(t) {
  BG("#14141C", "#0A0A10");
  const n = 1 - eio((t - K.nerven + 0.1) / 0.6), z = 1 - eio((t - K.zeit + 0.1) / 0.6);
  const bf = 1 - on(t, K.fuehrer - 0.2, 0.25); battery(340, 500, 400, 120, n, "NERVEN", on(t, K.l12 - 0.1, 0.25) * bf); battery(340, 720, 400, 120, z, "ZEIT", on(t, K.l12 + 0.1, 0.25) * bf);
  for (const [bt, by] of [[K.nerven + 0.45, 560], [K.zeit + 0.45, 780]]) { const d = t - bt; if (d < 0 || d > 0.7) continue; sparksAt(540, by, t, 30, 1 - d / 0.7, -1.57); ctx.save(); ctx.globalAlpha = 1 - d / 0.7; ctx.strokeStyle = "#FF3B30"; ctx.lineWidth = 6; circle(540, by, 60 + 400 * d); ctx.stroke(); ctx.restore(); }
  if (t > K.fuehrer - 0.3) { const a = backOut((t - K.fuehrer + 0.3) / 0.4), rip = eio((t - K.fuehrer - 0.25) / 0.6);
    for (const side of [-1, 1]) { ctx.save(); ctx.translate(540 + side * 160 * rip, 950 + 120 * rip * rip); ctx.rotate(-0.05 + side * 0.5 * rip); ctx.scale(a * 0.72, a * 0.72);
      ctx.beginPath(); if (side < 0) { ctx.moveTo(-240, -140); ctx.lineTo(0, -140); for (let k = 0; k <= 8; k++) ctx.lineTo(k % 2 ? 14 : -10, -140 + k * 35); ctx.lineTo(-240, 140); } else { ctx.moveTo(240, -140); ctx.lineTo(0, -140); for (let k = 0; k <= 8; k++) ctx.lineTo(k % 2 ? 14 : -10, -140 + k * 35); ctx.lineTo(240, 140); } ctx.closePath(); ctx.clip();
      ctx.fillStyle = "#F2B8C6"; rr(-220, -120, 440, 240, 18); ctx.fill(); ctx.fillStyle = "#1E3A8A"; rr(-220, -120, 440, 50, [18, 18, 0, 0]); ctx.fill(); txt("FÜHRERSCHEIN", 0, -94, LG(40), "#FFFFFF", { ls: 3 });
      ctx.fillStyle = "#C8A0AA"; rr(-190, -50, 120, 150, 8); ctx.fill(); for (let i = 0; i < 4; i++) { ctx.fillStyle = "rgba(60,30,40,.35)"; ctx.fillRect(-40, -40 + i * 36, 220 - i * 30, 14); } ctx.restore(); }
    if (t > K.fuehrer + 0.25) comic("RITSCH!", 540, 730, 34, t, K.fuehrer + 0.25, "#FF4438", 0.08); }
  if (t > K.fuehrer - 0.3) { const f = Math.floor(t * 6) % 2; ctx.save(); ctx.globalCompositeOperation = "screen"; const g = ctx.createRadialGradient(f ? 0 : W, 300, 10, f ? 0 : W, 300, 700); g.addColorStop(0, f ? "rgba(60,120,255,.6)" : "rgba(255,40,40,.5)"); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = g; ctx.fillRect(-400, -400, W + 800, H + 800); ctx.restore(); }
}
function sceneThree(t) {
  if (t < K.der - 0.15) { BG("#1E3A5A", "#0E1A2A");
    const nums = [[K.zaehl, "1"], [K.bis, "2"], [K.drei, "3"]]; let cur = null; for (const [tt, s] of nums) if (t >= tt - 0.05) cur = [tt, s];
    ctx.strokeStyle = "rgba(255,255,255,.25)"; ctx.lineWidth = 18; circle(540, 720, 230); ctx.stroke();
    const prog = clamp((t - K.zaehl + 0.05) / (K.drei - K.zaehl + 0.6)); ctx.strokeStyle = "#5CE1FF"; ctx.beginPath(); ctx.arc(540, 720, 230, -Math.PI / 2, -Math.PI / 2 + prog * Math.PI * 2); ctx.stroke();
    if (cur) { const d = t - cur[0] + 0.05, sc = d < 0.1 ? lerp(2, 1, eout(d / 0.1)) : 1; ctx.save(); ctx.translate(540, 730); ctx.scale(sc, sc); txt(cur[1], 0, 0, LG(300), "#FFFFFF", { glow: "#5CE1FF", glowR: 30 }); ctx.restore(); }
    else txt("ATME", 540, 730, LG(140), "#AEEFFF", { ls: 6 });
  } else { forest(t, 0); stump(820, 1000); chainsaw(890, 870, 0.62, t, { flip: true }); smallChip("AUS", 820, 700, 1, "#5CE1FF");
    const u = clamp((t - K.der - 0.6) / 2.6); const lick = t < K.der + 0.7;
    bear4(lerp(420, -260, eio(u)), 1060, 0.85, t, { flip: !lick, walk: !lick ? t * 7 : null, tongue: lick, sniff: false }); }
}
function sceneEnd(t) {
  ctx.fillStyle = vgrad(-400, 900, [[0, "#F27A4A"], [1, "#FFD08A"]]); ctx.fillRect(-400, -400, W + 800, 1300); ctx.fillStyle = "#FFE6A0"; circle(540, 820, 120); ctx.fill();
  ctx.fillStyle = "#4A2A30"; for (let i = 0; i < 9; i++) { const x = -60 + i * 150, hh = 300 + rnd(i) * 200; poly([[x, 880 - hh], [x + 90, 880], [x - 90, 880]]); ctx.fill(); } ctx.fillStyle = "#3A2026"; ctx.fillRect(-400, 880, W + 800, H);
  bear4(lerp(560, 760, clamp((t - K.l14) / 4)), 960, 0.45, t, { flip: false, walk: t * 6 });
  ctx.save(); ctx.globalCompositeOperation = "screen"; for (let i = 1; i <= 5; i++) { const x = lerp(540, 200, i / 5), y = lerp(820, 300, i / 5); ctx.fillStyle = `rgba(255,${200 - i * 20},150,${0.18})`; circle(x, y, 20 + i * 14 * (1 + 0.1 * Math.sin(t * 2 + i))); ctx.fill(); } ctx.restore();
  if (t > K.schick - 0.15) { const p = backOut((t - K.schick + 0.15) / 0.4), bob = Math.sin(t * 6) * 10; ctx.save(); ctx.translate(540, 560 + bob); ctx.scale(p, p); ctx.fillStyle = "rgba(255,255,255,.95)"; ctx.shadowColor = "rgba(255,255,255,.8)"; ctx.shadowBlur = 40;
    ctx.beginPath(); ctx.moveTo(-150, 90); ctx.quadraticCurveTo(-140, -40, 30, -40); ctx.lineTo(30, -110); ctx.lineTo(170, 0); ctx.lineTo(30, 110); ctx.lineTo(30, 40); ctx.quadraticCurveTo(-80, 40, -150, 90); ctx.fill(); ctx.restore(); }
}

// ---------------------------------------------------------------- overlays
function bpmAt(t) { let v = BPM[0][1], prev = v, last = -9; for (const [tt, val] of BPM) if (t >= tt) { prev = v; v = val; last = tt; } return lerp(prev, v, eio((t - last) / 0.6)); }
function ecg(t) {
  if (t < 0 || t > BPM_END) return; const bpm = bpmAt(t), hot = clamp((bpm - 100) / 100), a = clamp((BPM_END - t) / 0.3);
  ctx.save(); ctx.globalAlpha = a; const big = clamp((bpm - 175) / 25); if (big > 0) { ctx.translate(540, 333); ctx.scale(1 + 0.22 * big, 1 + 0.22 * big); ctx.translate(-540 + hash(Math.floor(t * 40)) * 8 * big, -333 + hash(Math.floor(t * 40) + 3) * 6 * big); }
  ctx.fillStyle = "rgba(14,6,8,.85)"; rr(250, 290, 580, 86, 14); ctx.fill(); ctx.strokeStyle = mixc("#AA3344", "#FF2A3A", hot); ctx.lineWidth = 3 + 3 * hot * (0.5 + 0.5 * Math.sin(t * 12)); rr(250, 290, 580, 86, 14); ctx.stroke();
  const beat = 60 / bpm, ph = (t % beat) / beat; txt("♥", 290, 333, LG(46), "#FF3B4A", { glow: "#FF3B4A", glowR: 10 + 20 * Math.max(0, 1 - ph * 4) });
  ctx.save(); ctx.beginPath(); ctx.rect(320, 296, 380, 74); ctx.clip(); ctx.strokeStyle = "#FF5A6A"; ctx.lineWidth = 4; ctx.shadowColor = "#FF5A6A"; ctx.shadowBlur = 8; ctx.beginPath();
  for (let x = 0; x <= 380; x += 3) { const tt = t - (380 - x) / 380 * 2.2, p = ((tt % beat) + beat) % beat / beat; let y = 0; if (p < 0.06) y = -4; else if (p < 0.09) y = 6; else if (p < 0.13) y = -30; else if (p < 0.17) y = 14; else if (p > 0.32 && p < 0.42) y = -6; x ? ctx.lineTo(320 + x, 333 + y) : ctx.moveTo(320 + x, 333 + y); } ctx.stroke(); ctx.restore();
  txt(`${Math.round(bpm)}`, 790, 333, LG(56), bpm > 150 ? "#FF4A5A" : "#FFFFFF", { align: "right" }); txt("BPM", 793, 352, OS(14, 700), "#FFB0B8", { align: "left" });
  ctx.restore();
}
function radial(t) { let s = 0; for (const [a, b, k] of RADIAL) if (t >= a && t <= b) s = Math.max(s, k * clamp((t - a) / 0.08) * clamp((b - t) / 0.15)); if (s <= 0.01) return;
  const f = Math.floor(t * 30); ctx.save(); ctx.fillStyle = `rgba(255,255,255,${0.55 * s})`;
  for (let i = 0; i < 46; i++) { const a = rnd(f * 53 + i) * 6.283, r0 = 430 + rnd(i * 7 + f) * 280, r1 = 1500, w = 0.006 + rnd(i + f * 3) * 0.014; ctx.beginPath(); ctx.moveTo(540 + Math.cos(a - w) * r1, 760 + Math.sin(a - w) * r1); ctx.lineTo(540 + Math.cos(a) * r0, 760 + Math.sin(a) * r0); ctx.lineTo(540 + Math.cos(a + w) * r1, 760 + Math.sin(a + w) * r1); ctx.fill(); }
  ctx.restore(); }
function impactFrame(t) { for (const ft of IFRAMES) { const d = t - ft; if (d < 0 || d >= 0.1) continue; RCX.globalCompositeOperation = "source-over"; RCX.filter = "none"; RCX.drawImage(MAIN.canvas, 0, 0);
  ctx.save(); ctx.filter = d < 0.05 ? "grayscale(1) contrast(5) invert(1)" : "grayscale(1) contrast(6)"; ctx.drawImage(RC, 0, 0); ctx.filter = "none"; ctx.restore();
  ctx.save(); ctx.strokeStyle = d < 0.05 ? "#000" : "#FFF"; ctx.lineWidth = 5; for (let i = 0; i < 24; i++) { const a = rnd(i + Math.round(ft * 100)) * 6.283; ctx.beginPath(); ctx.moveTo(540 + Math.cos(a) * 300, 760 + Math.sin(a) * 300); ctx.lineTo(540 + Math.cos(a) * 1400, 760 + Math.sin(a) * 1400); ctx.stroke(); } ctx.restore(); } }
function punch(t) { let p = 0; for (const kt of KEYS) { const d = t - kt; if (d < 0) break; if (d < 0.3) p = Math.max(p, d < 0.05 ? d / 0.05 : 1 - (d - 0.05) / 0.25); } return p; }
function glitchAmt(t, cam) { if (typeof COVER !== "undefined" && COVER) return 0; let g = 0; const din = t - SHOTS[cam.i].s; if (cam.i > 0 && din < 0.16) g = 1 - din / 0.16; for (const gt of GLITCHES) { const d = t - gt; if (d >= 0 && d < 0.22) g = Math.max(g, 1 - d / 0.22); } if (cam.v === "cold" && t < K.wut && t > 0.15) g = Math.max(g, 0.25 + 0.2 * Math.sin(t * 9)); return g; }
function shockwaves(t) { for (const [st, x, y] of IMPACTS) { const d = t - st; if (d < 0 || d > 0.55) continue; const u = d / 0.55, r = 80 + 900 * eout(u); ctx.save(); ctx.strokeStyle = `rgba(255,255,255,${0.7 * (1 - u)})`; ctx.lineWidth = 18 * (1 - u) + 2; circle(x, y, r); ctx.stroke(); ctx.restore(); } }
function rageVignette(t) { const bpm = bpmAt(t); if (bpm < 140) return; const k = clamp((bpm - 140) / 60), beat = Math.pow(Math.max(0, Math.sin(t * bpm / 60 * Math.PI)), 6); const g = ctx.createRadialGradient(540, 760, 320, 540, 760, 1200); g.addColorStop(0, "rgba(140,0,10,0)"); g.addColorStop(1, `rgba(170,0,20,${(0.25 + 0.35 * beat) * k})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
function rewindFx(t) { const a0 = K.wut + 0.35, a1 = K.l02 - 0.1; if (t < a0 || t > a1) return; const u = (t - a0) / (a1 - a0);
  ctx.fillStyle = `rgba(30,30,40,${0.35 + 0.35 * u})`; ctx.fillRect(0, 0, W, H); const f = Math.floor(t * 30);
  for (let i = 0; i < 40; i++) { const y = rnd(f * 41 + i) * H, h = 2 + rnd(f + i * 3) * 6; ctx.fillStyle = `rgba(255,255,255,${0.15 + 0.35 * rnd(i + f)})`; ctx.fillRect(0, y, W, h); }
  ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.fillRect(0, ((t * 1400) % (H + 200)) - 100, W, 90);
  txt("◀◀", 210, 470, LG(110), "#FFFFFF", { glow: "#FFFFFF", glowR: 12 }); txt("10 SEKUNDEN VORHER", 640, 472, LG(64), "#FFFFFF", { ls: 3 });
  const s = Math.max(0, 10 - Math.floor(u * 10)); txt(`-00:${String(s).padStart(2, "0")}`, 540, 600, LG(90), "#FFFFFF", { ls: 6 }); }
function coverOverlay() {
  const g = ctx.createLinearGradient(0, 980, 0, 1920); g.addColorStop(0, "rgba(20,6,4,0)"); g.addColorStop(0.3, "rgba(20,6,4,.75)"); g.addColorStop(1, "rgba(20,6,4,.92)"); ctx.fillStyle = g; ctx.fillRect(0, 980, W, 940);
  txt("DER BÄR UND DIE", 540, 1170, LG(120), "#FFFFFF", { ls: 4, stroke: 12, strokeColor: "#140604" });
  ctx.save(); ctx.font = LG(250); ctx.letterSpacing = "6px"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round"; ctx.lineWidth = 18; ctx.strokeStyle = "#140604"; ctx.strokeText("KETTENSÄGE", 540, 1360);
  const tg = ctx.createLinearGradient(0, 1250, 0, 1470); tg.addColorStop(0, "#FFC23A"); tg.addColorStop(1, "#FF5A1A"); ctx.shadowColor = "#FF5A1A"; ctx.shadowBlur = 40; ctx.fillStyle = tg; ctx.fillText("KETTENSÄGE", 540, 1360); ctx.restore();
  ctx.fillStyle = "rgba(14,10,6,.92)"; rr(250, 1520, 580, 80, 10); ctx.fill(); ctx.strokeStyle = "#FFD23F"; ctx.lineWidth = 4; rr(250, 1520, 580, 80, 10); ctx.stroke(); txt("NICHT DIE SÄGE WAR SCHULD", 540, 1562, OS(34, 700), "#FFFFFF", { ls: 2 });
}

// ---------------------------------------------------------------- camera + render
function shotIndex(t) { let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1].s) i++; return i; }
function camAt(t) {
  const i = shotIndex(t), A = SHOTS[i], B = SHOTS[i + 1], end = B ? B.s : DUR, u = clamp((t - A.s) / (end - A.s)), e = A.ease === "io" ? eio(u) : u;
  const fx = lerp(A.fx, A.fx1 ?? A.fx, e), fy = lerp(A.fy, A.fy1 ?? A.fy, e), k = lerp(A.k0, A.k1, e);
  const din = t - A.s, dout = end - t; let blur = 0, z = 1;
  const tin = A.hard ? 0.1 : 0.24;
  if (i > 0 && din < tin) { const q = 1 - din / tin; blur = (A.hard ? 10 : 16) * q * q; z = 1 + 0.07 * q * q; }
  if (B && !B.hard && dout < 0.12) { const q = 1 - dout / 0.12; blur = Math.max(blur, 9 * q); z *= 1 + 0.05 * q; }
  return { i, v: A.view, fx, fy, k: k * z, blur, vt: A.slow ? A.s + (t - A.s) * A.slow : t, tilt: A.tilt || 0, slow: A.slow || 0 };
}
const SCENES = { cold: sceneCold, forest: sceneForest, poke: scenePoke, think: sceneThink, hit: sceneHit, bite: sceneBite, roar: sceneRoar, compare: sceneCompare, sand: sceneSand, road: sceneRoad, cost: sceneCost, three: sceneThree, end: sceneEnd };
function render(t) {
  const cam = camAt(t), v = cam.v;
  ctx = WCTX; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = "none"; ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "#14100E"; ctx.fillRect(0, 0, W, H);
  let sx = 0, sy = 0; for (const [st, d, amp] of SHAKES) { const [a, b] = shake(t, st, d, amp); sx += a; sy += b; }
  if ((v === "cold" && t < K.wut) || (v === "roar")) { const [a, b] = [hash(Math.floor(t * 60)) * 7, hash(Math.floor(t * 60) + 9) * 7]; sx += a; sy += b; }
  const kk = cam.k * (1 + 0.05 * punch(t));
  ctx.translate(540 + sx, 720 + sy); ctx.rotate(cam.tilt); ctx.scale(kk, kk); ctx.translate(-cam.fx, -cam.fy);
  const vt = v === "cold" && t > K.wut + 0.35 ? Math.max(0, K.wut - (t - K.wut - 0.35) * 2.2) : cam.vt;   // rewind plays the cold open backwards
  (SCENES[v] || sceneForest)(vt);
  ctx = MAIN; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
  const bl = cam.blur; ctx.filter = bl > 0.4 ? `blur(${bl.toFixed(1)}px)` : "none"; ctx.drawImage(WC, 0, 0); ctx.filter = "none";
  if (v === "cold" && t > K.wut - 0.02 && t < K.wut + 0.4) { ctx.save(); ctx.globalCompositeOperation = "saturation"; ctx.fillStyle = "#808080"; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = "multiply"; ctx.fillStyle = "rgba(255,80,70,.9)"; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  const ga = glitchAmt(t, cam); if (ga > 0.02) rgbSplit(ga, t);
  if (cam.slow) { ctx.save(); ctx.globalCompositeOperation = "saturation"; ctx.fillStyle = "rgba(128,128,128,.4)"; ctx.fillRect(0, 0, W, H); ctx.restore(); const g = ctx.createRadialGradient(540, 760, 300, 540, 760, 1100); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.35)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  radial(t); impactFrame(t);
  rageVignette(t); leaks(t); rewindFx(t);
  shockwaves(t);
  for (const C of CARDS) timeCard(C.s, t, C.t, C.d);
  ecg(t);
  for (const L of LABELS) stamp(L.s, L.x, L.y, t, L.t, L.d, L.c, L.size || 110, L.rot ?? -0.08);
  for (const [ft, fa] of FLASHES) if (t >= ft && t < ft + 0.16) { ctx.fillStyle = `rgba(255,255,255,${fa * (1 - (t - ft) / 0.16)})`; ctx.fillRect(0, 0, W, H); }
  if (typeof COVER !== "undefined" && COVER) coverOverlay();
  const vg = ctx.createRadialGradient(W / 2, H * 0.4, 380, W / 2, H * 0.4, 1250); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(10,4,0,.45)"); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = 0.06; ctx.globalCompositeOperation = "overlay"; const f = Math.floor(t * 24); const ox = -Math.floor(rnd(f) * 256), oy = -Math.floor(rnd(f + 1) * 256);
  for (let y = oy; y < H; y += 256) for (let x = ox; x < W; x += 256) ctx.drawImage(GRAIN, x, y); ctx.restore();
}
function start() {
  Promise.all([document.fonts.load('80px "League Gothic"'), document.fonts.load("700 30px Oswald"), document.fonts.load("500 30px Oswald")]).then(() => {
    const tl = gsap.timeline({ paused: true }); const st = { t: 0 };
    tl.fromTo(st, { t: 0 }, { t: DUR, duration: DUR, ease: "none", onUpdate: () => render(st.t) }, 0);
    render(0); window.__timelines["world"] = tl; markReady();
  });
}
