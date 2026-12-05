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


// ---------------------------------------------------------------- photo plates
const PW = 1215, PH = 2160;
const IMG = {};
const NAMES = ["earth", "hemi_full", "hemi_empty", "crowd", "alarm", "train", "hosp", "brussels", "capitol", "shutdown", "money", "flood", "sandbags", "lands_wide", "lands_crowd", "lands_hands"];
function plate(name, t, S, alpha = 1, filter = null) {   // Ken Burns: plate centred, zoom k, pan x/y
  const im = IMG[name]; if (!im) return; const u = clamp((t - S.s) / Math.max(0.1, S.e - S.s)), e = eio(u);
  const k = lerp(S.k0 ?? 1.0, S.k1 ?? 1.08, e), ox = lerp(S.x0 || 0, S.x1 || 0, e), oy = lerp(S.y0 || 0, S.y1 || 0, e);
  ctx.save(); ctx.globalAlpha = alpha; if (filter) ctx.filter = filter;
  ctx.translate(540 + ox, 960 + oy); ctx.scale(k * (1080 / PW) * 1.0, k * (1080 / PW) * 1.0); ctx.translate(-PW / 2, -PH / 2);
  ctx.drawImage(im, 0, 0, PW, PH); ctx.restore();
  return { k, ox, oy };
}
function plateTiles(name, t, S, prog, reverse) {   // tile disintegration (prog 0 = intact, 1 = gone)
  const im = IMG[name]; if (!im) return; const u = clamp((t - S.s) / Math.max(0.1, S.e - S.s)), e = eio(u);
  const k = lerp(S.k0 ?? 1.0, S.k1 ?? 1.08, e) * (1080 / PW), ox = lerp(S.x0 || 0, S.x1 || 0, e), oy = lerp(S.y0 || 0, S.y1 || 0, e);
  const C = 18, R = 32, tw = PW / C, th = PH / R;
  ctx.save(); ctx.translate(540 + ox, 960 + oy); ctx.scale(k, k); ctx.translate(-PW / 2, -PH / 2);
  for (let j = 0; j < R; j++) for (let i = 0; i < C; i++) {
    const n = rnd(i * 97 + j * 13), delay = (i / C) * 0.55 + n * 0.3 + (1 - j / R) * 0.1, p = clamp((prog - delay) / 0.35);
    const q = reverse ? 1 - p : p; if (q >= 1) continue;
    const dx = q * q * (500 + 400 * n), dy = -q * q * (300 + 500 * rnd(i + j * 5)), rot = q * (2 + 4 * n) * (n > 0.5 ? 1 : -1), sc = 1 - q * 0.7;
    ctx.save(); ctx.globalAlpha = 1 - q; ctx.translate(i * tw + tw / 2 + dx, j * th + th / 2 + dy); ctx.rotate(rot); ctx.scale(sc, sc);
    ctx.drawImage(im, i * tw, j * th, tw, th, -tw / 2 - 0.5, -th / 2 - 0.5, tw + 1, th + 1);
    if (q > 0.02) { ctx.globalAlpha = (1 - q) * 0.8; ctx.strokeStyle = "rgba(255,170,90,.9)"; ctx.lineWidth = 2; ctx.strokeRect(-tw / 2, -th / 2, tw, th); }
    ctx.restore();
    if (q > 0.05 && q < 0.9) for (let m = 0; m < 2; m++) { const pp = clamp(q * 1.3 - m * 0.2); ctx.fillStyle = `rgba(220,200,180,${0.6 * (1 - pp)})`; ctx.fillRect(i * tw + tw * rnd(i + m * 7 + j) + dx * 1.3 + pp * 200, j * th + th * rnd(j + m) + dy * 1.3 - pp * 120, 5, 5); }
  }
  ctx.restore();
}

// ---------------------------------------------------------------- shot overlays
const CAPS = [[0.37, 0.43], [0.52, 0.36], [0.47, 0.47], [0.56, 0.5], [0.43, 0.52], [0.6, 0.41], [0.5, 0.33], [0.4, 0.38], [0.64, 0.55], [0.35, 0.5], [0.55, 0.45], [0.46, 0.4]];
function fxDots(t, S) { const gone = t > K.vanished - 0.05 ? clamp((t - K.vanished + 0.05) / 0.5) : 0, gone2 = t > K.gone - 0.05 ? 1 : 0;
  for (let i = 0; i < CAPS.length; i++) { const [u, v] = CAPS[i], x = 540 + (u - 0.5) * 900, y = 760 + (v - 0.45) * 900, d = clamp(gone * 1.6 - rnd(i) * 0.6); if (d >= 1 || gone2) { if (gone2 && t < K.gone + 0.6) { const q = (t - K.gone) / 0.6; ctx.strokeStyle = `rgba(255,60,60,${1 - q})`; ctx.lineWidth = 3; circle(x, y, 10 + 60 * q); ctx.stroke(); } continue; }
    const pulse = 0.6 + 0.4 * Math.sin(t * 6 + i); ctx.save(); ctx.globalAlpha = 1 - d; ctx.fillStyle = "#FF3B3B"; ctx.shadowColor = "#FF3B3B"; ctx.shadowBlur = 20; circle(x, y, 9 * (1 + d * 2)); ctx.fill(); ctx.strokeStyle = `rgba(255,80,80,${0.6 * pulse})`; ctx.lineWidth = 3; circle(x, y, 20 + 10 * pulse); ctx.stroke(); ctx.restore(); } }
function fxFireworks(t, S) { ctx.save(); ctx.globalCompositeOperation = "screen"; for (let b = 0; b < 5; b++) { const t0 = S.s + 0.2 + b * 0.45, d = t - t0; if (d < 0 || d > 1.4) continue; const cx = 200 + rnd(b * 3) * 680, cy = 300 + rnd(b * 5) * 400, col = ["255,210,90", "255,90,120", "120,200,255", "180,255,140", "255,160,60"][b];
  for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283, r = eout(d / 1.0) * (180 + 60 * rnd(i + b)); ctx.fillStyle = `rgba(${col},${1 - d / 1.4})`; circle(cx + Math.cos(a) * r, cy + Math.sin(a) * r + d * d * 80, 4); ctx.fill(); } } ctx.restore();
  for (let i = 0; i < 60; i++) { const p = ((t - S.s) * 0.5 + rnd(i)) % 1; ctx.fillStyle = ["#FFD23F", "#FF4D7E", "#22C3EE", "#7CFF4D"][i % 4]; ctx.save(); ctx.translate(rnd(i + 3) * W, -40 + p * (H + 80)); ctx.rotate(t * 3 + i); ctx.fillRect(-6, -3, 12, 6); ctx.restore(); } }
function fxRing(t, S) { const d = t - K.alarm; if (d < -0.1) return; for (let i = 0; i < 3; i++) { const p = ((t * 2.2 + i / 3) % 1); ctx.strokeStyle = `rgba(255,255,255,${0.8 * (1 - p)})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(520, 820, 160 + p * 260, -2.4, -0.7); ctx.stroke(); ctx.beginPath(); ctx.arc(520, 820, 160 + p * 260, Math.PI + 0.7, Math.PI + 2.4); ctx.stroke(); } }
function fxStreaks(t, S) { ctx.save(); ctx.globalCompositeOperation = "screen"; for (let i = 0; i < 26; i++) { const y = 200 + rnd(i) * 1500, x = ((rnd(i + 7) * 2600 - (t - S.s) * 3200) % 2600 + 2600) % 2600 - 600; ctx.fillStyle = `rgba(255,255,255,${0.12 + 0.2 * rnd(i + 3)})`; ctx.fillRect(x, y, 300 + 400 * rnd(i + 5), 3 + 4 * rnd(i)); } ctx.restore(); }
function fxGrid(t, S) {   // millions of civil servants: icon grid filling the screen
  ctx.fillStyle = "rgba(6,10,20,.78)"; ctx.fillRect(0, 0, W, H);
  const n = Math.floor(clamp((t - S.s - 0.2) / 2.2) * 320);
  for (let i = 0; i < n; i++) { const c = i % 16, r = Math.floor(i / 16), x = 90 + c * 60, y = 540 + r * 46; if (y > 960) break; const pop = clamp((t - S.s - 0.2 - i / 320 * 2.2) / 0.15);
    ctx.save(); ctx.globalAlpha = pop; ctx.fillStyle = i % 37 === 0 ? "#FFD23F" : "#8FD3FF"; circle(x, y - 12, 8); ctx.fill(); rr(x - 11, y - 2, 22, 22, [10, 10, 2, 2]); ctx.fill(); ctx.restore(); }
  const pr = clamp((t - S.s - 0.2) / 2.2), roll = Math.floor(t * 24);
  const label = pr < 1 ? Math.floor(1000000 + 8999999 * Math.abs(hash(roll))).toLocaleString("en-US") : "MILLIONS";
  const pb = pr < 1 ? 1 : 1 + 0.25 * Math.max(0, 1 - (t - S.s - 2.4) / 0.25);
  ctx.save(); ctx.translate(540, 1035); ctx.scale(pb, pb); txt(label, 0, 0, LG(110), "#FFFFFF", { glow: "#3AB6FF", glowR: 26, stroke: 10, strokeColor: "rgba(0,0,0,.6)" }); ctx.restore();
  txt("CIVIL SERVANTS KEEP WORKING", 540, 470, OS(34, 700), "#AEE3FF", { ls: 3, stroke: 6, strokeColor: "rgba(0,0,0,.6)" });
}
function fxCounter541(t, S) { const v = Math.round(eio(clamp((t - K.d541 + 0.2) / 1.2)) * 541), a = on(t, K.d541 - 0.25, 0.2);
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = "rgba(6,10,20,.72)"; rr(240, 560, 600, 260, 22); ctx.fill(); ctx.strokeStyle = "#FFD23F"; ctx.lineWidth = 5; rr(240, 560, 600, 260, 22); ctx.stroke();
  txt(String(v), 540, 680, LG(190), "#FFFFFF", { glow: "#FFB000", glowR: 30 }); txt("DAYS WITHOUT A NEW GOVERNMENT", 540, 785, OS(24, 700), "#FFD23F", { ls: 2 }); ctx.restore();
  if (t > K.running - 0.1) { const b = backOut((t - K.running + 0.1) / 0.35); ctx.save(); ctx.translate(540, 480); ctx.scale(b, b); ctx.fillStyle = "#2FBF6A"; rr(-210, -42, 420, 84, 42); ctx.fill(); txt("✓ STILL RUNNING", 0, 3, LG(56), "#FFFFFF", { ls: 3 }); ctx.restore(); } }
function fxMoneyFall(t, S) { for (let i = 0; i < 30; i++) { const p = ((t - S.s) * 0.45 + rnd(i)) % 1, frozen = t > K.stops ? 1 : 0, pp = frozen ? ((K.stops - S.s) * 0.45 + rnd(i)) % 1 : p;
  ctx.save(); ctx.translate(rnd(i + 4) * W, -100 + pp * (H + 200)); ctx.rotate(Math.sin(pp * 8 + i) * 0.8); ctx.fillStyle = "#9FC58A"; rr(-60, -28, 120, 56, 4); ctx.fill(); ctx.strokeStyle = "#5E8A4A"; ctx.lineWidth = 3; rr(-50, -20, 100, 40, 4); ctx.stroke(); txt("$", 0, 2, LG(36), "#3E6A2E"); ctx.restore(); }
  if (t > K.stops - 0.05) { ctx.save(); ctx.globalCompositeOperation = "saturation"; ctx.fillStyle = `rgba(128,128,128,${0.8 * on(t, K.stops - 0.05, 0.2)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); } }
function fxRain(t, S) { ctx.save(); ctx.strokeStyle = "rgba(200,220,255,.35)"; ctx.lineWidth = 2; for (let i = 0; i < 160; i++) { const x = ((rnd(i) * W + t * 200) % (W + 200)) - 100, y = ((rnd(i + 9) * H + t * 2400) % (H + 200)) - 100; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 18, y + 60); ctx.stroke(); } ctx.restore(); ctx.fillStyle = "rgba(20,30,50,.25)"; ctx.fillRect(0, 0, W, H); }
function fxQuestion(t, S) { const a = backOut((t - S.s - 0.1) / 0.35); ctx.save(); ctx.translate(820, 560); ctx.rotate(0.1 + Math.sin(t * 5) * 0.05); ctx.scale(a, a); txt("?", 0, 0, LG(320), "#FFD23F", { stroke: 16, strokeColor: "rgba(0,0,0,.7)", glow: "rgba(255,210,60,.6)", glowR: 30 }); ctx.restore(); }
function fxSpot(t, S) { const g = ctx.createRadialGradient(540, 760, 40, 540, 760, 330); g.addColorStop(0, "rgba(0,0,6,0)"); g.addColorStop(1, "rgba(0,0,6,.78)"); ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400);
  ctx.save(); ctx.globalCompositeOperation = "screen"; ctx.fillStyle = "rgba(255,240,200,.12)"; poly([[470, -100], [610, -100], [760, 900], [320, 900]]); ctx.fill(); ctx.restore(); }
function iconGeneral(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = "#2E3A2A"; ctx.beginPath(); ctx.ellipse(0, 120, 120, 70, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(-120, 120, 240, 60); ctx.fillStyle = "#E3B48E"; circle(0, 30, 62); ctx.fill(); ctx.fillStyle = "#2E3A2A"; rr(-80, -60, 160, 50, [30, 30, 6, 6]); ctx.fill(); rr(-96, -16, 192, 20, 10); ctx.fill(); ctx.fillStyle = "#FFD23F"; for (const dx of [-28, 0, 28]) { ctx.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 5 : 12, a = -Math.PI / 2 + k * Math.PI / 5; ctx.lineTo(dx + Math.cos(a) * r, -36 + Math.sin(a) * r); } ctx.fill(); } for (let k = 0; k < 3; k++) { ctx.fillStyle = ["#D93A3A", "#3A7BD5", "#FFD23F"][k]; ctx.fillRect(-90 + k * 22, 140, 18, 10); } ctx.restore(); }
function iconRich(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = "#1A1A22"; ctx.beginPath(); ctx.ellipse(0, 120, 120, 70, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(-120, 120, 240, 60); ctx.fillStyle = "#FFFFFF"; poly([[-24, 60], [24, 60], [0, 130]]); ctx.fill(); ctx.fillStyle = "#D93A3A"; poly([[-8, 70], [8, 70], [4, 120], [-4, 120]]); ctx.fill(); ctx.fillStyle = "#E3B48E"; circle(0, 30, 62); ctx.fill(); ctx.fillStyle = "#1A1A22"; rr(-56, -110, 112, 90, 8); ctx.fill(); rr(-90, -26, 180, 16, 8); ctx.fill(); ctx.fillStyle = "#C8A040"; rr(-56, -44, 112, 14, 4); ctx.fill(); ctx.fillStyle = "#3E6A2E"; circle(150, 120, 60); ctx.fill(); txt("$", 150, 124, LG(70), "#BFE3A0"); ctx.restore(); }
function iconInfluencer(x, y, s, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 16; circle(0, 20, 150); ctx.stroke(); ctx.fillStyle = "#FF4D7E"; ctx.beginPath(); ctx.ellipse(0, 120, 120, 70, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(-120, 120, 240, 60); ctx.fillStyle = "#E3B48E"; circle(0, 30, 62); ctx.fill(); ctx.fillStyle = "#6A3A2A"; ctx.beginPath(); ctx.arc(0, 18, 66, Math.PI, 0); ctx.fill(); ctx.fillStyle = "#111"; rr(70, -40, 56, 100, 10); ctx.fill(); ctx.fillStyle = "#3AB6FF"; rr(76, -32, 44, 84, 6); ctx.fill(); txt("♥", -150, -120 - 20 * ((t * 1.5) % 1), LG(60), "#FF4D7E"); ctx.restore(); }
function fxIcons(t, S) { ctx.fillStyle = "rgba(6,8,16,.82)"; ctx.fillRect(0, 0, W, H);
  const items = [[K.generals, iconGeneral, "GENERALS", 270, 560], [K.billionaires, iconRich, "BILLIONAIRES", 810, 640], [K.influencers, iconInfluencer, "INFLUENCERS", 520, 900]];
  for (const [kt, fn, lab, x, y] of items) { if (t < kt - 0.08) continue; const b = backOut((t - kt + 0.08) / 0.3); ctx.save(); ctx.translate(x, y); ctx.scale(b, b); ctx.fillStyle = "rgba(255,255,255,.06)"; circle(0, 0, 190); ctx.fill(); fn(0, -40, 0.9, t); ctx.restore(); txt(lab, x, y + 170, LG(54), "#FFFFFF", { ls: 3, alpha: clamp(b), stroke: 8, strokeColor: "rgba(0,0,0,.7)" }); } }
function fxVacuum(t, S) { const g = ctx.createRadialGradient(540, 760, 100, 540, 760, 1100); g.addColorStop(0, "rgba(160,0,20,0)"); g.addColorStop(1, `rgba(170,0,20,${0.5 + 0.2 * Math.sin(t * 8)})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 24; i++) { const p = ((t - S.s) * 0.9 + rnd(i)) % 1, a = rnd(i + 5) * 6.283, r = lerp(900, 60, p); ctx.fillStyle = `rgba(255,220,200,${p * 0.8})`; circle(540 + Math.cos(a) * r, 760 + Math.sin(a) * r, 4 + 4 * p); ctx.fill(); } }
function fxPoll(t, S) { ctx.fillStyle = "rgba(4,6,14,.55)"; ctx.fillRect(0, 0, W, H); const a = backOut((t - S.s - 0.05) / 0.35), b = backOut((t - K.worse + 0.05) / 0.35);
  ctx.save(); ctx.translate(540, 560); ctx.scale(a, a); ctx.fillStyle = "#2FBF6A"; rr(-380, -70, 360, 140, 30); ctx.fill(); txt("BETTER", -200, 4, LG(84), "#FFFFFF", { ls: 3 }); ctx.restore();
  if (t > K.worse - 0.05) { ctx.save(); ctx.translate(540, 560); ctx.scale(b, b); ctx.fillStyle = "#E0393E"; rr(20, -70, 360, 140, 30); ctx.fill(); txt("WORSE", 200, 4, LG(84), "#FFFFFF", { ls: 3 }); ctx.restore(); }
  txt("YOU DECIDE 👇", 540, 740, OS(40, 700), "#FFFFFF", { ls: 3, alpha: on(t, K.comments - 0.4, 0.3) }); }
function fxConfetti(t, S) { for (let i = 0; i < 90; i++) { const p = ((t - S.s) * 0.55 + rnd(i)) % 1; ctx.fillStyle = ["#FFD23F", "#FF4D7E", "#22C3EE", "#7CFF4D", "#FFFFFF"][i % 5]; ctx.save(); ctx.translate(rnd(i + 3) * W + Math.sin(t * 2 + i) * 30, -40 + p * (H + 80)); ctx.rotate(t * 4 + i); ctx.fillRect(-7, -3, 14, 7); ctx.restore(); } }
const FX = { dots: fxDots, fireworks: fxFireworks, ring: fxRing, streaks: fxStreaks, grid: fxGrid, c541: fxCounter541, money: fxMoneyFall, rain: fxRain, q: fxQuestion, spot: fxSpot, icons: fxIcons, vacuum: fxVacuum, poll: fxPoll, confetti: fxConfetti };

// ---------------------------------------------------------------- overlays (screen space)
function newsHud(t) {
  if (t < K.overnight - 0.2 || t > K.l11 + 0.2) return; const a = clamp((t - K.overnight + 0.2) / 0.25) * clamp((K.l11 + 0.2 - t) / 0.25);
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = "#E0262E"; rr(110, 300, 120, 52, 8); ctx.fill(); ctx.fillStyle = "#FFFFFF"; circle(138, 326, 9 * (0.7 + 0.3 * Math.sin(t * 6))); ctx.fill(); txt("LIVE", 182, 328, OS(28, 700), "#FFFFFF", { ls: 2 });
  ctx.fillStyle = "rgba(8,10,18,.78)"; rr(238, 300, 470, 52, 8); ctx.fill(); txt("WORLD WITHOUT POLITICIANS", 473, 328, OS(24, 700), "#FFFFFF", { ls: 1 });
  let chip = null; for (const c of CHIPS) if (t >= c[0]) chip = c[1];
  if (chip) { ctx.font = LG(52); const w = ctx.measureText(chip).width + 44; ctx.fillStyle = "#FFD23F"; rr(970 - w, 296, w, 60, 10); ctx.fill(); txt(chip, 970 - w / 2, 328, LG(52), "#14100A", { ls: 3 }); }
  // ticker
  ctx.fillStyle = "#E0262E"; ctx.fillRect(0, 1262, 210, 52); txt("BREAKING", 105, 1289, OS(26, 700), "#FFFFFF", { ls: 2 });
  ctx.fillStyle = "rgba(8,10,18,.85)"; ctx.fillRect(210, 1262, W - 210, 52);
  ctx.save(); ctx.beginPath(); ctx.rect(210, 1262, W - 210, 52); ctx.clip(); const s = "PARLIAMENTS EMPTY WORLDWIDE  ·  MARKETS CONFUSED  ·  TRAINS RUNNING ON TIME  ·  NO BUDGET FOR NEXT YEAR  ·  WHO IS IN CHARGE?  ·  ";
  ctx.font = OS(26, 600); const sw = ctx.measureText(s).width; const off = (t * 160) % sw; ctx.fillStyle = "#FFFFFF"; ctx.textBaseline = "middle"; ctx.textAlign = "left"; ctx.fillText(s + s + s, 230 - off, 1289); ctx.restore();
  ctx.restore();
}
function dayCard(t) { for (const [ct, s] of DAYCARDS) { const d = t - ct; if (d < 0 || d > 0.85) continue; const a = clamp(d / 0.05) * clamp((0.85 - d) / 0.2), sc = d < 0.12 ? lerp(2.4, 1, eout(d / 0.12)) : 1;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(540, 640); ctx.scale(sc, sc); ctx.font = LG(150); const w = ctx.measureText(s).width + 80; ctx.fillStyle = "rgba(10,10,14,.85)"; rr(-w / 2, -95, w, 190, 16); ctx.fill(); ctx.strokeStyle = "#FFD23F"; ctx.lineWidth = 6; rr(-w / 2, -95, w, 190, 16); ctx.stroke(); txt(s, 0, 6, LG(150), "#FFFFFF", { ls: 6 }); ctx.restore(); } }
function punch(t) { let p = 0; for (const kt of KEYS) { const d = t - kt; if (d < 0) break; if (d < 0.3) p = Math.max(p, d < 0.05 ? d / 0.05 : 1 - (d - 0.05) / 0.25); } return p; }
function glitchAmt(t, i) { if (typeof COVER !== "undefined" && COVER) return 0; let g = 0; const din = t - SHOTS[i].s; if (i > 0 && din < 0.14) g = 0.8 * (1 - din / 0.14); for (const gt of GLITCHES) { const d = t - gt; if (d >= 0 && d < 0.22) g = Math.max(g, 1 - d / 0.22); } return g; }
function shockwaves(t) { for (const [st, x, y] of IMPACTS) { const d = t - st; if (d < 0 || d > 0.55) continue; const u = d / 0.55, r = 80 + 900 * eout(u); ctx.save(); ctx.strokeStyle = `rgba(255,255,255,${0.7 * (1 - u)})`; ctx.lineWidth = 18 * (1 - u) + 2; circle(x, y, r); ctx.stroke(); ctx.restore(); } }
function impactFrame(t) { for (const ft of IFRAMES) { const d = t - ft; if (d < 0 || d >= 0.1) continue; RCX.globalCompositeOperation = "source-over"; RCX.filter = "none"; RCX.drawImage(MAIN.canvas, 0, 0);
  ctx.save(); ctx.filter = d < 0.05 ? "grayscale(1) contrast(5) invert(1)" : "grayscale(1) contrast(6)"; ctx.drawImage(RC, 0, 0); ctx.filter = "none"; ctx.restore(); } }
function coverOverlay() {
  const g = ctx.createLinearGradient(0, 960, 0, 1920); g.addColorStop(0, "rgba(6,6,10,0)"); g.addColorStop(0.3, "rgba(6,6,10,.78)"); g.addColorStop(1, "rgba(6,6,10,.94)"); ctx.fillStyle = g; ctx.fillRect(0, 960, W, 960);
  txt("WHAT IF EVERY", 540, 1150, LG(120), "#FFFFFF", { ls: 4, stroke: 12, strokeColor: "#08080C" });
  ctx.save(); ctx.font = LG(200); ctx.letterSpacing = "4px"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round"; ctx.lineWidth = 18; ctx.strokeStyle = "#08080C"; ctx.strokeText("POLITICIAN", 540, 1320);
  const tg = ctx.createLinearGradient(0, 1230, 0, 1410); tg.addColorStop(0, "#FFE27A"); tg.addColorStop(1, "#FF9F1C"); ctx.shadowColor = "#FF9F1C"; ctx.shadowBlur = 36; ctx.fillStyle = tg; ctx.fillText("POLITICIAN", 540, 1320); ctx.restore();
  txt("VANISHED?", 540, 1480, LG(130), "#FF4438", { ls: 6, stroke: 12, strokeColor: "#08080C" });
}

// ---------------------------------------------------------------- render
function shotIndex(t) { let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1].s) i++; return i; }
function render(t) {
  const i = shotIndex(t), S = SHOTS[i];
  ctx = WCTX; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = "none"; ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "#06060A"; ctx.fillRect(0, 0, W, H);
  let sx = 0, sy = 0; for (const [st, d, amp] of SHAKES) { const [a, b] = shake(t, st, d, amp); sx += a; sy += b; }
  if (S.shake) { sx += hash(Math.floor(t * 50)) * S.shake; sy += hash(Math.floor(t * 50) + 7) * S.shake; }
  const kk = 1 + 0.045 * punch(t), din = t - S.s, zin = i > 0 && din < 0.12 ? 1 + 0.06 * (1 - din / 0.12) : 1;
  ctx.translate(540 + sx, 960 + sy); ctx.rotate(S.tilt || 0); ctx.scale(kk * zin, kk * zin); ctx.translate(-540, -960);
  const tt = S.freeze ? Math.min(t, S.s + 0.05) : t;
  if (S.tiles) { plate(S.under, tt, S); plateTiles(S.img, tt, S, S.rev ? 1 - clamp((t - S.t0) / S.td) : clamp((t - S.t0) / S.td), false); }
  else plate(S.img, tt, S, 1, S.filter || null);
  for (const f of (S.fx || [])) FX[f](t, S);
  ctx = MAIN; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "#06060A"; ctx.fillRect(0, 0, W, H);
  const bl = i > 0 && din < 0.1 ? 10 * (1 - din / 0.1) : 0; ctx.filter = bl > 0.4 ? `blur(${bl.toFixed(1)}px)` : "none"; ctx.drawImage(WC, 0, 0); ctx.filter = "none";
  if (S.freeze && t > S.s + 0.05) { ctx.save(); ctx.globalCompositeOperation = "saturation"; ctx.fillStyle = "rgba(128,128,128,.85)"; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  const ga = glitchAmt(t, i); if (ga > 0.02) rgbSplit(ga, t);
  impactFrame(t); leaks(t); shockwaves(t);
  newsHud(t); dayCard(t);
  for (const L of LABELS) stamp(L.s, L.x, L.y, t, L.t, L.d, L.c, L.size || 110, L.rot ?? -0.08);
  for (const [ft, fa] of FLASHES) if (t >= ft && t < ft + 0.16) { ctx.fillStyle = `rgba(255,255,255,${fa * (1 - (t - ft) / 0.16)})`; ctx.fillRect(0, 0, W, H); }
  if (typeof COVER !== "undefined" && COVER) coverOverlay();
  // cinematic grade: contrast, vignette, grain
  const vg = ctx.createRadialGradient(W / 2, H * 0.42, 420, W / 2, H * 0.42, 1250); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,6,.5)"); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = 0.07; ctx.globalCompositeOperation = "overlay"; const f = Math.floor(t * 24); const ox = -Math.floor(rnd(f) * 256), oy = -Math.floor(rnd(f + 1) * 256);
  for (let y = oy; y < H; y += 256) for (let x = ox; x < W; x += 256) ctx.drawImage(GRAIN, x, y); ctx.restore();
}
function start() {
  const loadImg = (n) => new Promise((res) => { const im = new Image(); im.onload = () => res(); im.onerror = () => res(); im.src = `assets/img/${n}.jpg`; IMG[n] = im; });
  Promise.all([...NAMES.map(loadImg), document.fonts.load('80px "League Gothic"'), document.fonts.load("700 30px Oswald"), document.fonts.load("600 30px Oswald")]).then(() => {
    const tl = gsap.timeline({ paused: true }); const st = { t: 0 };
    tl.fromTo(st, { t: 0 }, { t: DUR, duration: DUR, ease: "none", onUpdate: () => render(st.t) }, 0);
    render(0); window.__timelines["world"] = tl; markReady();
  });
}
