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


// ---------------------------------------------------------------- state: day counter, moon, tides
const MOON0 = 384400;
function dayAt(t) { let d = DAYS[0][1], prev = d, last = -9, dur = 0.6; for (const k of DAYS) if (t >= k[0]) { prev = d; d = k[1]; last = k[0]; dur = k[2] || 0.6; } return lerp(prev, d, eio((t - last) / dur)); }
function moonDist(D) { return Math.max(9000, MOON0 - 1000 * D); }
function ratio(D) { return MOON0 / moonDist(D); }
function moonR(D) { return 56 * Math.pow(ratio(Math.min(D, 366)), 0.82); }
function moonC(D) { const u = clamp((ratio(Math.min(D, 366)) - 1) / 19); return [lerp(730, 540, u), lerp(470, 380, Math.sqrt(u))]; }
function tideLevel(D) { const P = [[0, 1430], [100, 1350], [200, 1180], [300, 960], [366, 880], [372, 1150], [380, 1320]]; let y = P[0][1]; for (let i = 1; i < P.length; i++) if (D >= P[i - 1][0]) { const [d0, y0] = P[i - 1], [d1, y1] = P[i]; y = D >= d1 ? y1 : lerp(y0, y1, (D - d0) / (d1 - d0)); } return y; }
function tideAmp(D) { return D < 375 ? clamp((D - 60) / 300) * 70 : 10; }

// ---------------------------------------------------------------- world drawing
const STARS = (() => { const r = rng(17), a = []; for (let i = 0; i < 140; i++) a.push([r() * W, r() * 1000, 0.6 + r() * 1.8, r()]); return a; })();
const CRATERS = (() => { const r = rng(23), a = []; for (let i = 0; i < 16; i++) { const ang = r() * 6.283, d = Math.sqrt(r()) * 0.8; a.push([Math.cos(ang) * d, Math.sin(ang) * d, 0.05 + r() * 0.14]); } return a; })();
const BUILD = (() => { const r = rng(41), a = []; let x = -60; while (x < W + 60) { const w = 70 + r() * 90, h = 160 + r() * 360, c = ["#2A3550", "#24304A", "#30395A", "#1E2840"][Math.floor(r() * 4)]; a.push([x, w, h, c, r()]); x += w + 4; } return a; })();
function sky(t, D, glow) {
  const g = ctx.createLinearGradient(0, -400, 0, 1150); g.addColorStop(0, mixc("#060A1A", "#1A2148", glow)); g.addColorStop(1, mixc("#1A2A50", "#5A6A9A", glow)); ctx.fillStyle = g; ctx.fillRect(-400, -400, W + 800, 1550);
  for (const [x, y, s, p] of STARS) { ctx.fillStyle = `rgba(255,255,255,${(0.35 + 0.5 * Math.sin(t * 2 + p * 9)) * (1 - glow * 0.8)})`; ctx.fillRect(x, y, s, s); }
}
function moon(t, D, crack, frag) {
  const [cx, cy] = moonC(D), r = moonR(D);
  ctx.save(); ctx.globalCompositeOperation = "screen"; const g = ctx.createRadialGradient(cx, cy, r * 0.8, cx, cy, r * 2.6); g.addColorStop(0, "rgba(220,230,255,.45)"); g.addColorStop(1, "rgba(220,230,255,0)"); ctx.fillStyle = g; ctx.fillRect(cx - r * 3, cy - r * 3, r * 6, r * 6); ctx.restore();
  if (frag > 0) { // pieces drift from the Moon onto the future ring
    const rc = Math.cos(-0.16), rs = Math.sin(-0.16);
    for (let i = 0; i < 40; i++) { const u0 = Math.PI * (1.04 + 0.92 * rnd(i)), rx = 880 + 120 * rnd(i + 3), ry = rx * 0.19;
      const ex = Math.cos(u0) * rx, ey = Math.sin(u0) * ry, tx = 540 + ex * rc - ey * rs, ty = 760 + ex * rs + ey * rc;
      const a = rnd(i + 11) * 6.283, d0 = r * (0.15 + 0.6 * rnd(i + 5)), sx0 = cx + Math.cos(a) * d0, sy0 = cy + Math.sin(a) * d0;
      const m = eio(clamp(frag * 1.25 - rnd(i + 2) * 0.25)), px = lerp(sx0, tx, m), py = lerp(sy0, ty, m) - Math.sin(m * Math.PI) * 120, s0 = r * (0.06 + 0.12 * rnd(i + 9)), s = lerp(s0, 6 + 10 * rnd(i), m);
      ctx.save(); ctx.translate(px, py); ctx.rotate(frag * (2 + i)); ctx.fillStyle = "#C8CCD6"; ctx.beginPath(); for (let k = 0; k < 7; k++) { const aa = k / 7 * 6.283, rr2 = s * (0.7 + 0.3 * rnd(i * 7 + k)); ctx.lineTo(Math.cos(aa) * rr2, Math.sin(aa) * rr2); } ctx.closePath(); ctx.fill();
      ctx.strokeStyle = `rgba(255,140,60,${1 - m})`; ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); }
    if (frag > 0.6) return;
    ctx.globalAlpha = 1 - frag / 0.6;
  }
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.clip();
  const mg = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r); mg.addColorStop(0, "#F4F6FA"); mg.addColorStop(1, "#AEB4C2"); ctx.fillStyle = mg; ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r);
  ctx.fillStyle = "rgba(120,128,148,.45)"; for (const [x, y, s] of [[-0.3, -0.2, 0.35], [0.25, 0.1, 0.28], [-0.05, 0.4, 0.22]]) { ctx.beginPath(); ctx.ellipse(cx + x * r, cy + y * r, s * r, s * r * 0.8, 0.4, 0, 7); ctx.fill(); }
  for (const [x, y, s] of CRATERS) { ctx.strokeStyle = "rgba(90,96,112,.5)"; ctx.lineWidth = Math.max(1, r * 0.012); ctx.beginPath(); ctx.arc(cx + x * r, cy + y * r, s * r, 0, 7); ctx.stroke(); ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.beginPath(); ctx.arc(cx + x * r - s * r * 0.2, cy + y * r - s * r * 0.2, s * r * 0.6, 0, 7); ctx.fill(); }
  if (crack > 0) { ctx.strokeStyle = "#FF8A3A"; ctx.shadowColor = "#FF5A1A"; ctx.shadowBlur = 30; ctx.lineCap = "round";
    for (let i = 0; i < 9; i++) { const a0 = i / 9 * 6.283 + 0.3; let x = cx, y = cy; ctx.lineWidth = Math.max(2, r * 0.02) * (1 + crack); ctx.beginPath(); ctx.moveTo(x, y); const L = r * 1.1 * clamp(crack * 1.4 - i * 0.04); for (let k = 1; k <= 6; k++) { const a = a0 + hash(i * 13 + k) * 0.5; x = cx + Math.cos(a) * L * k / 6; y = cy + Math.sin(a) * L * k / 6; ctx.lineTo(x, y); } ctx.stroke(); } }
  ctx.restore(); ctx.globalAlpha = 1;
}
function ring(t, a) {   // Saturn-like ring across the sky
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(540, 760); ctx.rotate(-0.16);
  ctx.globalCompositeOperation = "screen";
  for (const [rx, ry, w, c] of [[980, 190, 70, "rgba(255,236,210,.20)"], [930, 176, 40, "rgba(255,240,220,.30)"], [870, 160, 24, "rgba(255,250,235,.38)"], [1040, 204, 18, "rgba(230,220,255,.22)"]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, Math.PI * 1.02, Math.PI * 1.98); ctx.stroke(); }
  for (let i = 0; i < 260; i++) { const u = Math.PI * (1.02 + 0.96 * rnd(i)), rr2 = 880 + rnd(i + 3) * 160, sh = (u + t * 0.02) ; const x = Math.cos(sh) * rr2, y = Math.sin(sh) * rr2 * 0.19; ctx.fillStyle = `rgba(255,250,240,${0.3 + 0.5 * rnd(i + 9)})`; ctx.fillRect(x, y, 2 + rnd(i) * 3, 2); }
  ctx.restore();
}
function meteors(t, a, t0) { if (a <= 0) return; for (let i = 0; i < 9; i++) { const p = ((t - t0) * 0.7 + rnd(i)) % 1, x0 = rnd(i + 3) * W * 1.4 - 100, y0 = -100 + rnd(i + 7) * 300, x = x0 - p * 700, y = y0 + p * 900;
  ctx.save(); ctx.globalAlpha = a * Math.sin(p * Math.PI); const g = ctx.createLinearGradient(x, y, x + 260, y - 330); g.addColorStop(0, "rgba(255,230,180,1)"); g.addColorStop(1, "rgba(255,120,40,0)"); ctx.strokeStyle = g; ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 260, y - 330); ctx.stroke(); ctx.fillStyle = "#FFF6E0"; circle(x, y, 7); ctx.fill(); ctx.restore(); } }
function city(t, D, lights, bob) {
  const base = 1150 + bob;
  for (const [x, w, h, c, s] of BUILD) { ctx.fillStyle = c; ctx.fillRect(x, base - h, w, h + 400); if (s > 0.6) { ctx.fillRect(x + w * 0.4, base - h - 40, 6, 40); }
    for (let yy = base - h + 18; yy < base - 20; yy += 26) for (let xx = x + 10; xx < x + w - 14; xx += 20) { const k = rnd(Math.floor(xx * 3 + yy * 7)); if (k < 0.45) continue; const on = k > 1 - lights * 0.55; ctx.fillStyle = on ? (k > 0.9 ? "#FFE6A0" : "#F2C46A") : "rgba(0,0,0,.25)"; ctx.fillRect(xx, yy, 10, 14); } }
  // promenade
  ctx.fillStyle = "#3A4258"; ctx.fillRect(-400, base, W + 800, 160); ctx.fillStyle = "#4E5670"; ctx.fillRect(-400, base, W + 800, 12);
  ctx.fillStyle = "rgba(240,230,200,.6)"; for (let x = -40; x < W + 40; x += 160) ctx.fillRect(x, base + 82, 80, 8);
  for (const lx of [100, 380, 660, 940]) { ctx.fillStyle = "#1E2436"; ctx.fillRect(lx - 4, base - 150, 8, 150); ctx.fillRect(lx - 4, base - 150, 40, 6); if (lights > 0.2) { ctx.save(); ctx.globalCompositeOperation = "screen"; const g = ctx.createRadialGradient(lx + 34, base - 140, 2, lx + 34, base - 140, 120); g.addColorStop(0, `rgba(255,220,150,${0.6 * lights})`); g.addColorStop(1, "rgba(255,220,150,0)"); ctx.fillStyle = g; ctx.fillRect(lx - 100, base - 260, 260, 260); ctx.restore(); } }
  // palm trees
  for (const px of [240, 820]) { ctx.strokeStyle = "#2A2420"; ctx.lineWidth = 14; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(px, base); ctx.quadraticCurveTo(px + 20, base - 120, px + 10, base - 230); ctx.stroke(); ctx.fillStyle = "#1E3A2E"; for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * 0.55 + Math.sin(t * 2 + k) * 0.06 * (1 + D / 120); ctx.save(); ctx.translate(px + 10, base - 230); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(55, 0, 60, 12, 0, 0, 7); ctx.fill(); ctx.restore(); } }
  // sea wall
  ctx.fillStyle = "#5A6278"; ctx.fillRect(-400, base + 160, W + 800, 40); ctx.fillStyle = "#6E7690"; ctx.fillRect(-400, base + 160, W + 800, 8);
}
function sea(t, D, moonX, moonY, lum) {
  const lvl = tideLevel(D) + Math.sin(t * 4.2) * tideAmp(D) * 0.5, amp = 6 + tideAmp(D) * 0.35;
  const top = (x) => lvl + Math.sin(x * 0.012 + t * 3) * amp + Math.sin(x * 0.031 - t * 5) * amp * 0.4;
  ctx.beginPath(); ctx.moveTo(-400, H + 400); for (let x = -400; x <= W + 400; x += 20) ctx.lineTo(x, top(x)); ctx.lineTo(W + 400, H + 400); ctx.closePath();
  const g = ctx.createLinearGradient(0, lvl - 60, 0, H); g.addColorStop(0, "rgba(40,70,110,.92)"); g.addColorStop(1, "rgba(10,20,40,.98)"); ctx.fillStyle = g; ctx.fill();
  ctx.save(); ctx.clip(); ctx.globalCompositeOperation = "screen"; for (let i = 0; i < 40; i++) { const y = lvl + 20 + i * 22, w = 30 + i * 5 * lum + rnd(i + Math.floor(t * 6)) * 60; ctx.fillStyle = `rgba(230,236,255,${0.35 * lum * (1 - i / 40)})`; ctx.fillRect(moonX - w / 2 + Math.sin(t * 3 + i) * 10, y, w, 4); } ctx.restore();
  // foam crest
  ctx.strokeStyle = `rgba(230,240,255,${0.35 + 0.4 * clamp(D / 200)})`; ctx.lineWidth = 5; ctx.beginPath(); for (let x = -400; x <= W + 400; x += 20) { const y = top(x); x === -400 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke();
  if (D > 150 && D < 372) { const sp = clamp((D - 150) / 150); for (let i = 0; i < 30; i++) { const p = (t * 1.3 + rnd(i)) % 1, x = rnd(i + 2) * W, y = top(x) - p * 260 * sp + 300 * p * p * sp; ctx.fillStyle = `rgba(220,235,255,${(1 - p) * 0.8})`; circle(x, y, 4 + rnd(i) * 6); ctx.fill(); } }
}
function scene(t) {
  const cold = t < K.l01, rew = !cold && t < K.l02 - 0.1;
  let Dv, crack = 0, frag = 0, ringA = 0;
  if (cold) { const shat = t >= K.gone - 0.2; Dv = shat ? 366 : 380; ringA = shat ? 0 : 1; frag = shat ? clamp((t - K.gone + 0.2) / 1.0) : 0; crack = shat ? 1 : 0; }
  else if (rew) { Dv = lerp(366, 1, eio((t - K.l01) / (K.l02 - 0.1 - K.l01))); }
  else { Dv = dayAt(t); crack = t > K.cracks - 0.15 ? clamp((t - K.cracks + 0.15) / 0.9) : 0; frag = t > K.ripping - 0.3 ? clamp((t - K.ripping + 0.3) / 3.6) : 0; ringA = t > K.l09 - 0.6 ? clamp((t - K.l09 + 0.6) / 1.6) : 0; }
  if (typeof COVER !== "undefined" && COVER) crack = Math.max(crack, 0.85);
  const glow = clamp(clamp((ratio(Math.min(Dv, 366)) - 1) / 10) * (frag > 0.6 ? 0.4 : 1) + ringA * 0.35);
  sky(t, Dv, glow);
  ring(t, ringA);
  const showMoon = cold ? frag > 0 : !(ringA > 0.99);
  if (showMoon) moon(t, Math.min(Dv, 366), crack, frag);
  const met = cold ? (frag > 0 ? 0.6 : 1) : Math.max(t > K.l10 - 0.3 ? 1 - clamp((t - K.l11 - 0.5) / 1.5) * 0.6 : 0, frag > 0.3 ? 0.6 : 0);
  meteors(t, met, 0);
  const lights = cold ? 0.15 : 1 - clamp((Dv - 280) / 80) * 0.85;
  const bob = !cold && t > K.ground - 0.3 && t < K.l06 ? Math.sin((t - K.ground) * 4.2) * 24 : (Dv > 300 && Dv < 372 ? Math.sin(t * 9) * 4 : 0);
  city(t, Dv, lights, bob);
  const [mx] = moonC(Math.min(Dv, 366)); sea(t, cold && ringA > 0 ? 380 : Dv, mx, 0, clamp(0.4 + glow));
  if (!cold && t > K.ground - 0.2 && t < K.l06 - 0.1) { const a = on(t, K.ground - 0.2, 0.3); ctx.save(); ctx.globalAlpha = a; txt("↕ 3 M", 880, 900 + bob, LG(70), "#FFD23F", { stroke: 10, strokeColor: "#0A0E1A" }); ctx.restore(); }
}

// ---------------------------------------------------------------- overlays
function hud(t) {
  if (t < K.l02 - 0.3) return; const D = dayAt(t), years = t > K.years - 0.1;
  const a = clamp((t - K.l02 + 0.3) / 0.25); ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = "rgba(6,10,24,.55)"; rr(110, 290, 520, 170, 16); ctx.fill();
  txt(D >= 366 && t > K.cracks ? "MOON BREAKING APART" : "MOON APPROACHING", 140, 322, OS(22, 700), D >= 366 && t > K.cracks ? "#FF8A5A" : "#9FB4E8", { align: "left", ls: 4 });
  const label = years ? `Year ${1 + Math.floor(clamp((t - K.years) / 2.5) * 4)}` : `Day ${Math.round(D)}`;
  txt(label, 136, 384, '700 76px "Playfair Display"', "#FFFFFF", { align: "left" });
  const dist = moonDist(D), dtxt = D >= 366 && t > K.cracks ? "ROCHE LIMIT REACHED" : `${Math.round(dist).toLocaleString("en-US")} KM AWAY`;
  txt(dtxt, 140, 436, OS(24, 600), "#FFFFFF", { align: "left", ls: 2, alpha: 0.85 });
  // tide multiplier chip
  const tm = Math.pow(ratio(Math.min(D, 366)), 3); const s = t > K.l09 ? "TIDES: CALM" : `TIDES ×${tm < 10 ? tm.toFixed(1) : Math.round(tm)}`;
  ctx.font = OS(26, 700); const w = ctx.measureText(s).width + 40; ctx.fillStyle = tm > 50 && t < K.l09 ? "rgba(140,20,20,.75)" : "rgba(6,10,24,.55)"; rr(950 - w, 300, w, 56, 12); ctx.fill(); txt(s, 950 - w / 2, 330, OS(26, 700), "#FFFFFF", { ls: 2 });
  ctx.restore();
}
function rewindFx(t) { const a0 = K.l01, a1 = K.l02 - 0.15; if (t < a0 || t > a1) return; const u = (t - a0) / (a1 - a0);
  ctx.fillStyle = `rgba(20,24,40,${0.35 + 0.3 * u})`; ctx.fillRect(0, 0, W, H); const f = Math.floor(t * 30);
  for (let i = 0; i < 40; i++) { const y = rnd(f * 41 + i) * H, h = 2 + rnd(f + i * 3) * 6; ctx.fillStyle = `rgba(255,255,255,${0.12 + 0.3 * rnd(i + f)})`; ctx.fillRect(0, y, W, h); }
  txt("◀◀", 210, 470, LG(110), "#FFFFFF", { glow: "#FFFFFF", glowR: 12 }); txt("BACK TO DAY 1", 620, 472, LG(70), "#FFFFFF", { ls: 3 });
  const d = Math.round(lerp(375, 1, eio(u))); txt(`DAY ${d}`, 540, 600, LG(110), "#FFFFFF", { ls: 6 }); }
function punch(t) { let p = 0; for (const kt of KEYS) { const d = t - kt; if (d < 0) break; if (d < 0.3) p = Math.max(p, d < 0.05 ? d / 0.05 : 1 - (d - 0.05) / 0.25); } return p; }
function glitchAmt(t, cam) { if (typeof COVER !== "undefined" && COVER) return 0; let g = 0; const din = t - SHOTS[cam.i].s; if (cam.i > 0 && din < 0.16) g = 1 - din / 0.16; for (const gt of GLITCHES) { const d = t - gt; if (d >= 0 && d < 0.22) g = Math.max(g, 1 - d / 0.22); } return g; }
function shockwaves(t) { for (const [st, x, y] of IMPACTS) { const d = t - st; if (d < 0 || d > 0.55) continue; const u = d / 0.55, r = 80 + 900 * eout(u); ctx.save(); ctx.strokeStyle = `rgba(255,255,255,${0.7 * (1 - u)})`; ctx.lineWidth = 18 * (1 - u) + 2; circle(x, y, r); ctx.stroke(); ctx.restore(); } }
function radial(t) { let s = 0; for (const [a, b, k] of RADIAL) if (t >= a && t <= b) s = Math.max(s, k * clamp((t - a) / 0.08) * clamp((b - t) / 0.15)); if (s <= 0.01) return;
  const f = Math.floor(t * 30); ctx.save(); ctx.fillStyle = `rgba(255,255,255,${0.5 * s})`;
  for (let i = 0; i < 46; i++) { const a = rnd(f * 53 + i) * 6.283, r0 = 430 + rnd(i * 7 + f) * 280, r1 = 1500, w = 0.006 + rnd(i + f * 3) * 0.014; ctx.beginPath(); ctx.moveTo(540 + Math.cos(a - w) * r1, 760 + Math.sin(a - w) * r1); ctx.lineTo(540 + Math.cos(a) * r0, 760 + Math.sin(a) * r0); ctx.lineTo(540 + Math.cos(a + w) * r1, 760 + Math.sin(a + w) * r1); ctx.fill(); }
  ctx.restore(); }
function impactFrame(t) { for (const ft of IFRAMES) { const d = t - ft; if (d < 0 || d >= 0.1) continue; RCX.globalCompositeOperation = "source-over"; RCX.filter = "none"; RCX.drawImage(MAIN.canvas, 0, 0);
  ctx.save(); ctx.filter = d < 0.05 ? "grayscale(1) contrast(5) invert(1)" : "grayscale(1) contrast(6)"; ctx.drawImage(RC, 0, 0); ctx.filter = "none"; ctx.restore(); } }
function dayCard(t) { for (const [ct, s] of DAYCARDS) { const d = t - ct; if (d < 0 || d > 0.85) continue; const a = clamp(d / 0.05) * clamp((0.85 - d) / 0.2), sc = d < 0.12 ? lerp(2.4, 1, eout(d / 0.12)) : 1;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(540, 640); ctx.scale(sc, sc); txt(s, 0, 0, '900 150px "Playfair Display"', "#FFFFFF", { glow: "rgba(160,190,255,.9)", glowR: 40, stroke: 10, strokeColor: "rgba(6,10,24,.7)" }); ctx.restore(); } }
function coverOverlay() {
  const g = ctx.createLinearGradient(0, 980, 0, 1920); g.addColorStop(0, "rgba(6,10,24,0)"); g.addColorStop(0.3, "rgba(6,10,24,.75)"); g.addColorStop(1, "rgba(6,10,24,.93)"); ctx.fillStyle = g; ctx.fillRect(0, 980, W, 940);
  txt("WHAT IF THE MOON CAME", 540, 1170, LG(104), "#FFFFFF", { ls: 3, stroke: 12, strokeColor: "#060A18" });
  ctx.save(); ctx.font = LG(165); ctx.letterSpacing = "2px"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round"; ctx.lineWidth = 16; ctx.strokeStyle = "#060A18"; ctx.strokeText("1,000 KM CLOSER", 540, 1335);
  const tg = ctx.createLinearGradient(0, 1240, 0, 1440); tg.addColorStop(0, "#FFFFFF"); tg.addColorStop(1, "#9FC4FF"); ctx.shadowColor = "#7FA8FF"; ctx.shadowBlur = 40; ctx.fillStyle = tg; ctx.fillText("1,000 KM CLOSER", 540, 1335); ctx.restore();
  txt("EVERY DAY?", 540, 1500, LG(104), "#FFD23F", { ls: 4, stroke: 12, strokeColor: "#060A18" });
}

// ---------------------------------------------------------------- camera + render
function shotIndex(t) { let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1].s) i++; return i; }
function camAt(t) {
  const i = shotIndex(t), A = SHOTS[i], B = SHOTS[i + 1], end = B ? B.s : DUR, u = clamp((t - A.s) / (end - A.s)), e = A.ease === "io" ? eio(u) : u;
  let fx = lerp(A.fx, A.fx1 ?? A.fx, e), fy = lerp(A.fy, A.fy1 ?? A.fy, e); const k = lerp(A.k0, A.k1, e);
  if (A.moon) { const D = dayAt(t), [mx, my] = moonC(Math.min(D, 366)); fx = mx; fy = my + 160; }
  const din = t - A.s, dout = end - t; let blur = 0, z = 1; const tin = A.hard ? 0.1 : 0.24;
  if (i > 0 && din < tin) { const q = 1 - din / tin; blur = (A.hard ? 10 : 16) * q * q; z = 1 + 0.07 * q * q; }
  if (B && !B.hard && dout < 0.12) { const q = 1 - dout / 0.12; blur = Math.max(blur, 9 * q); z *= 1 + 0.05 * q; }
  return { i, fx, fy, k: k * z, blur, vt: A.slow ? A.s + (t - A.s) * A.slow : t, tilt: A.tilt || 0, slow: A.slow || 0 };
}
function render(t) {
  const cam = camAt(t);
  ctx = WCTX; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = "none"; ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "#060A18"; ctx.fillRect(0, 0, W, H);
  let sx = 0, sy = 0; for (const [st, d, amp] of SHAKES) { const [a, b] = shake(t, st, d, amp); sx += a; sy += b; }
  const D = dayAt(t); if (D > 250 && D < 372 && t > K.l01) { const k2 = clamp((D - 250) / 100) * 5; sx += hash(Math.floor(t * 50)) * k2; sy += hash(Math.floor(t * 50) + 7) * k2; }
  const kk = cam.k * (1 + 0.045 * punch(t));
  ctx.translate(540 + sx, 720 + sy); ctx.rotate(cam.tilt); ctx.scale(kk, kk); ctx.translate(-cam.fx, -cam.fy);
  scene(cam.vt);
  ctx = MAIN; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
  const bl = cam.blur; ctx.filter = bl > 0.4 ? `blur(${bl.toFixed(1)}px)` : "none"; ctx.drawImage(WC, 0, 0); ctx.filter = "none";
  const ga = glitchAmt(t, cam); if (ga > 0.02) rgbSplit(ga, t);
  if (cam.slow) { ctx.save(); ctx.globalCompositeOperation = "saturation"; ctx.fillStyle = "rgba(128,128,128,.35)"; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  radial(t); impactFrame(t); leaks(t); rewindFx(t);
  shockwaves(t); dayCard(t); hud(t);
  for (const L of LABELS) stamp(L.s, L.x, L.y, t, L.t, L.d, L.c, L.size || 110, L.rot ?? -0.08);
  for (const [ft, fa] of FLASHES) if (t >= ft && t < ft + 0.16) { ctx.fillStyle = `rgba(255,255,255,${fa * (1 - (t - ft) / 0.16)})`; ctx.fillRect(0, 0, W, H); }
  if (typeof COVER !== "undefined" && COVER) coverOverlay();
  const vg = ctx.createRadialGradient(W / 2, H * 0.4, 380, W / 2, H * 0.4, 1250); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,10,.45)"); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = 0.05; ctx.globalCompositeOperation = "overlay"; const f = Math.floor(t * 24); const ox = -Math.floor(rnd(f) * 256), oy = -Math.floor(rnd(f + 1) * 256);
  for (let y = oy; y < H; y += 256) for (let x = ox; x < W; x += 256) ctx.drawImage(GRAIN, x, y); ctx.restore();
}
function start() {
  Promise.all([document.fonts.load('80px "League Gothic"'), document.fonts.load("700 30px Oswald"), document.fonts.load("600 30px Oswald"), document.fonts.load('700 76px "Playfair Display"'), document.fonts.load('900 76px "Playfair Display"')]).then(() => {
    const tl = gsap.timeline({ paused: true }); const st = { t: 0 };
    tl.fromTo(st, { t: 0 }, { t: DUR, duration: DUR, ease: "none", onUpdate: () => render(st.t) }, 0);
    render(0); window.__timelines["world"] = tl; markReady();
  });
}
