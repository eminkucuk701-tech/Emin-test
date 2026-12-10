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
const NAMES = ["fans_jets", "stadium_full", "empty_nfl", "dusk", "tv", "money", "sb_day", "sb_lv", "wings", "bets", "game", "meadow_night", "payton", "cadets", "showroom", "thorpe"];
function plate(name, t, S, alpha = 1, filter = null) {   // Ken Burns: plate centred, zoom k, pan x/y
  const im = IMG[name]; if (!im || !im.width) return; const u = clamp((t - S.s) / Math.max(0.1, S.e - S.s)), e = eio(u);
  const k = lerp(S.k0 ?? 1.0, S.k1 ?? 1.08, e), ox = lerp(S.x0 || 0, S.x1 || 0, e), oy = lerp(S.y0 || 0, S.y1 || 0, e);
  ctx.save(); ctx.globalAlpha = alpha; if (filter) ctx.filter = filter;
  ctx.translate(540 + ox, 960 + oy); ctx.scale(k * (1080 / PW), k * (1080 / PW)); ctx.translate(-PW / 2, -PH / 2);
  ctx.drawImage(im, 0, 0, PW, PH); ctx.restore();
}
function plateTiles(name, t, S, prog, reverse) {   // tile disintegration (prog 0 = intact, 1 = gone)
  const im = IMG[name]; if (!im || !im.width) return; const u = clamp((t - S.s) / Math.max(0.1, S.e - S.s)), e = eio(u);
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
function dim(a) { ctx.fillStyle = `rgba(4,6,12,${a})`; ctx.fillRect(-300, -300, W + 600, H + 600); }

// ---------------------------------------------------------------- drawn props
function football(x, y, s, rot, spin) {   // American football seen from the side; spin moves the laces around the ball
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const g = ctx.createLinearGradient(0, -62, 0, 62); g.addColorStop(0, "#A0522D"); g.addColorStop(0.45, "#7A3B1A"); g.addColorStop(1, "#3E1C0C");
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-118, 0); ctx.bezierCurveTo(-80, -70, 80, -70, 118, 0); ctx.bezierCurveTo(80, 70, -80, 70, -118, 0); ctx.fill();
  ctx.strokeStyle = "rgba(30,12,4,.7)"; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = "rgba(255,220,180,.25)"; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(-10, -26, 70, 14, -0.05, Math.PI * 1.05, Math.PI * 1.9); ctx.stroke();
  const ly = -46 * Math.cos(spin), vis = Math.cos(spin) > -0.2;
  if (vis) { ctx.strokeStyle = "#F4F0E6"; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-40, ly * 0.92); ctx.lineTo(40, ly * 0.92); ctx.stroke(); ctx.lineWidth = 5; for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(k * 11, ly * 0.92 - 9); ctx.lineTo(k * 11, ly * 0.92 + 9); ctx.stroke(); } }
  ctx.restore();
}
function fxBall(t, S) {   // a football spirals straight at the camera and hits the lens at K.hit
  const t0 = S.s + 0.05; if (t > K.hit || t < t0) return; const u = clamp((t - t0) / (K.hit - t0)), e = u * u * u;
  const s = lerp(0.12, 4.2, e), x = lerp(700, 545, e), y = lerp(560, 860, e) - Math.sin(u * Math.PI) * 120;
  for (let gI = 3; gI >= 1; gI--) { const ug = Math.max(0, u - gI * 0.035), eg = ug * ug * ug; ctx.save(); ctx.globalAlpha = 0.18; football(lerp(700, 545, eg), lerp(560, 860, eg) - Math.sin(ug * Math.PI) * 120, lerp(0.12, 4.2, eg), -0.5, ug * 40); ctx.restore(); }
  football(x, y, s, -0.5 + u * 0.3, u * 40);
}
function screenCrack(t) {   // cracked "phone glass" after the hit, stays until the stadium disintegrates
  if (t < K.hit || t > K.dis + 0.35) return; const g = clamp((t - K.hit) / 0.06), cx = 560, cy = 880;
  ctx.save(); ctx.globalAlpha = clamp((K.dis + 0.35 - t) / 0.3); ctx.lineCap = "round"; ctx.lineJoin = "round";
  for (let i = 0; i < 16; i++) { const a0 = i / 16 * 6.283 + rnd(i) * 0.3; let x = cx, y = cy, a = a0; const len = (500 + 900 * rnd(i + 3)) * g;
    ctx.beginPath(); ctx.moveTo(x, y); let d = 0; while (d < len) { const st = 40 + 60 * rnd(i * 31 + d | 0); a += (rnd(i * 7 + d | 0) - 0.5) * 0.5; x += Math.cos(a) * st; y += Math.sin(a) * st; d += st; ctx.lineTo(x, y); }
    ctx.strokeStyle = "rgba(0,0,0,.45)"; ctx.lineWidth = 7; ctx.stroke(); ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 2.5; ctx.stroke(); }
  for (let r = 0; r < 3; r++) { const R = (70 + r * 120) * g; ctx.beginPath(); for (let i = 0; i <= 16; i++) { const a = i / 16 * 6.283 + rnd(i) * 0.3, rr2 = R * (0.8 + 0.4 * rnd(i + r * 17)); const px = cx + Math.cos(a) * rr2, py = cy + Math.sin(a) * rr2; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = 2; ctx.stroke(); }
  const gl = ctx.createRadialGradient(cx, cy, 0, cx, cy, 160); gl.addColorStop(0, "rgba(255,255,255,.75)"); gl.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = gl; circle(cx, cy, 160); ctx.fill();
  ctx.restore();
}
function stadiumIcon(x, y, on, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (on > 0) { const gl = ctx.createRadialGradient(0, 0, 10, 0, 0, 80); gl.addColorStop(0, `rgba(255,240,190,${0.55 * on})`); gl.addColorStop(1, "rgba(255,240,190,0)"); ctx.fillStyle = gl; circle(0, 0, 80); ctx.fill(); }
  ctx.fillStyle = on > 0 ? mixc("#3A3F4A", "#C9CED8", on) : "#2A2E36"; ctx.beginPath(); ctx.ellipse(0, 0, 46, 32, 0, 0, 6.283); ctx.fill();
  ctx.fillStyle = on > 0 ? mixc("#1C3A22", "#3FAF4E", on) : "#16241A"; rr(-26, -14, 52, 28, 6); ctx.fill();
  ctx.strokeStyle = on > 0 ? `rgba(255,255,255,${0.7 * on})` : "rgba(255,255,255,.08)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(0, 14); ctx.stroke();
  for (const [lx, ly] of [[-44, -30], [44, -30], [-44, 30], [44, 30]]) { ctx.fillStyle = on > 0 ? `rgba(255,250,220,${on})` : "#333"; circle(lx, ly, 5); ctx.fill(); }
  ctx.restore();
}
function fxStadiums32(t, S) {   // 32 stadiums light up, then go dark one by one
  dim(0.72); if (t < K.d32 - 0.15) return;
  for (let i = 0; i < 32; i++) { const c = i % 8, r = Math.floor(i / 8), x = 162 + c * 108, y = 560 + r * 112;
    const pop = backOut(clamp((t - K.d32 + 0.15 - i * 0.012) / 0.3)); if (pop <= 0) continue;
    const off = clamp((t - (K.total + 0.05 + rnd(i + 40) * 0.45)) / 0.06); stadiumIcon(x, y, 1 - off, 0.98 * pop); }
  const after = t > K.silence - 0.05;
  txt(after ? "0 GAMES TODAY" : "32 STADIUMS", 540, 450, LG(78), after ? "#FF4438" : "#FFFFFF", { ls: 4, stroke: 8, strokeColor: "rgba(0,0,0,.7)", glow: after ? "rgba(255,60,60,.6)" : null, glowR: 20 });
}
function fxTvGlow(t, S) { ctx.save(); ctx.globalCompositeOperation = "screen"; ctx.fillStyle = `rgba(80,140,255,${0.08 + 0.06 * Math.sin(t * 23) * Math.sin(t * 7)})`; ctx.fillRect(-200, -200, W + 400, H + 400); ctx.restore(); }
function fxTvOff(t, S) {   // CRT switch-off: the picture collapses to a line, then a dot
  if (t < K.tv) return; const u = clamp((t - K.tv) / 0.22), v = clamp((t - K.tv - 0.22) / 0.16);
  const h = lerp(1920, 4, eio(u)), w = lerp(1080, 0, eio(v));
  ctx.save(); ctx.fillStyle = `rgba(255,255,255,${0.7 * u})`; ctx.fillRect(540 - w / 2, 960 - h / 2, w, h); ctx.fillStyle = "#000";
  ctx.fillRect(-400, -400, W + 800, 960 - h / 2 + 400); ctx.fillRect(-400, 960 + h / 2, W + 800, H); ctx.fillRect(-400, 960 - h / 2 - 2, 540 - w / 2 + 400, h + 4); ctx.fillRect(540 + w / 2, 960 - h / 2 - 2, W, h + 4);
  if (v > 0) { const a = 1 - clamp((t - K.tv - 0.38) / 0.4); const gl = ctx.createRadialGradient(540, 960, 0, 540, 960, 40); gl.addColorStop(0, `rgba(255,255,255,${a})`); gl.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = gl; circle(540, 960, 40); ctx.fill(); }
  ctx.restore();
}
function tvIcon(x, y, col, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; rr(-28, -20, 56, 38, 6); ctx.fill(); ctx.fillStyle = "rgba(0,0,0,.35)"; rr(-22, -15, 44, 28, 4); ctx.fill(); ctx.fillStyle = col; ctx.fillRect(-3, 18, 6, 6); ctx.fillRect(-12, 23, 24, 4); ctx.restore(); }
function fxTop100(t, S) {   // America's 100 most-watched broadcasts of 2023: 93 were NFL games
  dim(0.84); txt("AMERICA'S TOP 100 TV BROADCASTS · 2023", 540, 420, OS(30, 700), "#AEE3FF", { ls: 2, stroke: 6, strokeColor: "rgba(0,0,0,.6)" });
  const fill = clamp((t - K.d93 + 0.25) / 1.1);
  for (let i = 0; i < 100; i++) { const c = i % 10, r = Math.floor(i / 10), x = 162 + c * 84, y = 490 + r * 54; const pop = clamp((t - S.s - 0.1 - i * 0.004) / 0.15); if (pop <= 0) continue;
    const nfl = i < Math.floor(fill * 93) + (fill >= 1 ? 0 : 0) && i < 93; tvIcon(x, y, nfl ? (t > K.nfl4 - 0.05 && Math.floor(t * 8) % 2 ? "#FFB020" : "#FF4438") : "#4A5262", 0.95 * pop); }
  if (fill > 0) { const v = Math.round(fill * 93), b = fill >= 1 ? 1 + 0.2 * Math.max(0, 1 - (t - K.d93 - 0.85) / 0.25) : 1;
    ctx.save(); ctx.translate(540, 760); ctx.scale(b, b); ctx.fillStyle = "rgba(10,8,12,.86)"; rr(-230, -120, 460, 250, 22); ctx.fill(); ctx.strokeStyle = "#FF4438"; ctx.lineWidth = 6; rr(-230, -120, 460, 250, 22); ctx.stroke();
    txt(String(v), -45, -22, LG(170), "#FFFFFF", { glow: "#FF4438", glowR: 30 }); txt("/100", 110, 8, LG(70), "#FFB0A8"); txt("WERE NFL GAMES", 0, 88, LG(52), "#FF4438", { ls: 4 }); ctx.restore(); }
}
function counterBox(t, t0, dur, value, prefix, label, y, col, final) {   // big rolling counter with a label underneath
  const a = on(t, t0 - 0.15, 0.15); if (a <= 0) return; const u = clamp((t - t0) / dur), v = Math.round(eio(u) * value);
  const s = final != null && u >= 1 ? final : prefix + v.toLocaleString("en-US"); const b = u >= 1 ? 1 + 0.18 * Math.max(0, 1 - (t - t0 - dur) / 0.25) : 1;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(540, y); ctx.scale(b, b); ctx.font = LG(120); const w = Math.max(560, ctx.measureText(s).width + 90);
  ctx.fillStyle = "rgba(8,8,12,.8)"; rr(-w / 2, -105, w, 230, 22); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 6; rr(-w / 2, -105, w, 230, 22); ctx.stroke();
  txt(s, 0, -20, LG(120), "#FFFFFF", { glow: col, glowR: 28 }); txt(label, 0, 80, OS(30, 700), col, { ls: 3 }); ctx.restore();
}
function fxDeals(t, S) { dim(0.42); counterBox(t, K.d110 - 0.15, 1.15, 110000000000, "$", "NFL TV DEALS · 11 YEARS", 760, "#FFD23F"); }
function fxDealsGone(t, S) { ctx.save(); ctx.globalAlpha = clamp(1 - (t - K.gone2) / 0.6); txt("$110,000,000,000", 540, 740, LG(120), "#FF4438", { glow: "rgba(255,60,60,.7)", glowR: 30 }); ctx.strokeStyle = "#FF4438"; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(150, 750); ctx.lineTo(930, 730); ctx.stroke(); ctx.restore(); }
function fxViewers(t, S) { dim(0.35); counterBox(t, K.d125 - 0.1, 0.95, 125000000, "", "PEOPLE WATCHING · SUPER BOWL LX", 760, "#5CE1FF"); }
function fxNoSignal(t, S) {   // test pattern + static where the game should be
  if (t < K.nothing - 0.03) return; const cols = ["#C0C0C0", "#C0C000", "#00C0C0", "#00C000", "#C000C0", "#C00000", "#0000C0"], j = (hash(Math.floor(t * 30)) * 6) | 0;
  ctx.save(); ctx.translate(j, 0); for (let i = 0; i < 7; i++) { ctx.fillStyle = cols[i]; ctx.fillRect(-20 + i * 160, -200, 162, 1500); }
  const lo = ["#0000C0", "#111", "#C000C0", "#111", "#00C0C0", "#111", "#C0C0C0"]; for (let i = 0; i < 7; i++) { ctx.fillStyle = lo[i]; ctx.fillRect(-20 + i * 160, 1300, 162, 140); }
  ctx.fillStyle = "#101010"; ctx.fillRect(-200, 1440, W + 400, 800); ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.35; for (let k = 0; k < 900; k++) { const f = Math.floor(t * 30); ctx.fillStyle = rnd(k * 3 + f * 7) > 0.5 ? "#FFF" : "#000"; ctx.fillRect(rnd(k + f * 11) * W, rnd(k * 5 + f) * H, 3 + rnd(k) * 6, 2); } ctx.restore();
  ctx.fillStyle = "rgba(0,0,0,.85)"; rr(250, 700, 580, 150, 12); ctx.fill(); txt("NO SIGNAL", 540, 778, LG(110), "#FFFFFF", { ls: 8 });
}
function fxWings(t, S) { dim(0.3); counterBox(t, K.d148 - 0.1, 0.95, 1480000000, "", "CHICKEN WINGS 🍗", 760, "#FFA51F"); }
function fxBets(t, S) { dim(0.38); counterBox(t, K.d176 - 0.1, 0.95, 1760000000, "$", "LEGAL BETS · SUPER BOWL LX", 760, "#7CFF4D"); }
function fxRewind(t, S) {   // VHS rewind lines over a frozen frame
  ctx.save(); for (let i = 0; i < 6; i++) { const y = ((t * 2600 + i * 360) % (H + 200)) - 100; ctx.fillStyle = "rgba(255,255,255,.18)"; ctx.fillRect(-200, y, W + 400, 10 + 14 * rnd(i)); } ctx.restore();
  txt("◀◀ REWIND", 300, 440, OS(48, 700), "#FFFFFF", { ls: 4, stroke: 6, strokeColor: "rgba(0,0,0,.6)" });
}
function fxVHS(t, S) {   // 1987 tape look: scanlines, tracking band, VCR text
  ctx.save(); ctx.fillStyle = "rgba(0,0,0,.16)"; for (let y = 0; y < H; y += 4) ctx.fillRect(-200, y, W + 400, 2);
  const by = ((t * 380) % (H + 300)) - 150; ctx.fillStyle = "rgba(255,255,255,.10)"; ctx.fillRect(-200, by, W + 400, 26); for (let k = 0; k < 40; k++) { ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fillRect(rnd(k + Math.floor(t * 30) * 13) * W, by + rnd(k * 3) * 26, 30 + rnd(k) * 80, 2); }
  ctx.restore(); txt("PLAY ▶", 210, 430, OS(44, 700), "#FFFFFF", { ls: 3, alpha: Math.floor(t * 2) % 2 ? 1 : 0.6, glow: "rgba(255,255,255,.5)", glowR: 8 });
  txt("OCT. 4 1987", 790, 1560, OS(44, 700), "#FFE680", { ls: 2, glow: "rgba(255,230,120,.5)", glowR: 8 });
}
function fxGold(t, S) {   // gold glow + sparks when he wins
  if (t < K.won - 0.05) return; const a = clamp((t - K.won + 0.05) / 0.25);
  ctx.save(); ctx.globalCompositeOperation = "screen"; const g = ctx.createRadialGradient(540, 700, 50, 540, 700, 900); g.addColorStop(0, `rgba(255,200,60,${0.35 * a})`); g.addColorStop(1, "rgba(255,200,60,0)"); ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400);
  for (let i = 0; i < 70; i++) { const p = ((t - K.won) * 0.6 + rnd(i)) % 1; ctx.fillStyle = `rgba(255,${200 + 55 * rnd(i + 2) | 0},120,${(1 - p) * a})`; circle(rnd(i + 5) * W, H - p * (H + 100), 3 + 5 * rnd(i + 9)); ctx.fill(); } ctx.restore();
}
function iconHelmet(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const g = ctx.createLinearGradient(0, -110, 0, 90); g.addColorStop(0, "#4FA3FF"); g.addColorStop(1, "#1C4F9C"); ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(-110, 40); ctx.bezierCurveTo(-120, -90, 40, -140, 100, -40); ctx.lineTo(110, 20); ctx.lineTo(40, 30); ctx.lineTo(30, 80); ctx.lineTo(-70, 80); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#FFFFFF"; ctx.fillRect(-100, -30, 150, 12); ctx.strokeStyle = "#D8DCE4"; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(40, 0); ctx.lineTo(140, 0); ctx.lineTo(140, 70); ctx.lineTo(40, 70); ctx.moveTo(90, 0); ctx.lineTo(90, 70); ctx.moveTo(40, 35); ctx.lineTo(140, 35); ctx.stroke();
  ctx.fillStyle = "#0E2A55"; circle(-20, 20, 18); ctx.fill(); ctx.restore(); }
function iconTrophy(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const g = ctx.createLinearGradient(-80, 0, 80, 0); g.addColorStop(0, "#B8892B"); g.addColorStop(0.5, "#FFE08A"); g.addColorStop(1, "#B8892B"); ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(-80, -110); ctx.lineTo(80, -110); ctx.bezierCurveTo(80, -10, 40, 20, 15, 30); ctx.lineTo(15, 80); ctx.lineTo(-15, 80); ctx.lineTo(-15, 30); ctx.bezierCurveTo(-40, 20, -80, -10, -80, -110); ctx.fill();
  ctx.lineWidth = 14; ctx.strokeStyle = "#D9A93A"; ctx.beginPath(); ctx.arc(-85, -60, 34, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke(); ctx.beginPath(); ctx.arc(85, -60, 34, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
  ctx.fillStyle = "#6B4A12"; rr(-60, 80, 120, 40, 6); ctx.fill(); ctx.restore(); }
function iconRich(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = "#1A1A22"; ctx.beginPath(); ctx.ellipse(0, 120, 120, 70, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(-120, 120, 240, 60); ctx.fillStyle = "#FFFFFF"; poly([[-24, 60], [24, 60], [0, 130]]); ctx.fill(); ctx.fillStyle = "#D93A3A"; poly([[-8, 70], [8, 70], [4, 120], [-4, 120]]); ctx.fill(); ctx.fillStyle = "#E3B48E"; circle(0, 30, 62); ctx.fill(); ctx.fillStyle = "#1A1A22"; rr(-56, -110, 112, 90, 8); ctx.fill(); rr(-90, -26, 180, 16, 8); ctx.fill(); ctx.fillStyle = "#C8A040"; rr(-56, -44, 112, 14, 4); ctx.fill(); ctx.fillStyle = "#3E6A2E"; circle(150, 120, 60); ctx.fill(); txt("$", 150, 124, LG(70), "#BFE3A0"); ctx.restore(); }
function fxIcons(t, S) { dim(0.8);
  const items = [[K.owners, iconRich, "NEW OWNERS", 290, 560, 0.85], [K.teams, iconHelmet, "NEW TEAMS", 790, 620, 1.1], [K.league, iconTrophy, "NEW LEAGUE", 540, 880, 1.15]];
  for (const [kt, fn, lab, x, y, sc] of items) { if (t < kt - 0.1) continue; const b = backOut((t - kt + 0.1) / 0.3); ctx.save(); ctx.translate(x, y); ctx.scale(b, b); ctx.fillStyle = "rgba(255,255,255,.13)"; circle(0, 0, 170); ctx.fill(); fn(0, -20, sc * 0.9, t); ctx.restore(); txt(lab, x, y + 150, LG(52), "#FFFFFF", { ls: 3, alpha: clamp(b), stroke: 8, strokeColor: "rgba(0,0,0,.7)" }); } }
function fxMoneyRain(t, S) { for (let i = 0; i < 26; i++) { const p = ((t - S.s) * 0.5 + rnd(i)) % 1; ctx.save(); ctx.translate(rnd(i + 4) * W, -100 + p * (H + 200)); ctx.rotate(Math.sin(p * 8 + i) * 0.8); ctx.fillStyle = "#9FC58A"; rr(-60, -28, 120, 56, 4); ctx.fill(); ctx.strokeStyle = "#5E8A4A"; ctx.lineWidth = 3; rr(-50, -20, 100, 40, 4); ctx.stroke(); txt("$", 0, 2, LG(36), "#3E6A2E"); ctx.restore(); } }
function fxFireworks(t, S) { ctx.save(); ctx.globalCompositeOperation = "screen"; for (let b = 0; b < 6; b++) { const t0 = S.s + 0.1 + b * 0.3, d = t - t0; if (d < 0 || d > 1.4) continue; const cx = 180 + rnd(b * 3) * 720, cy = 280 + rnd(b * 5) * 420, col = ["255,210,90", "255,90,120", "120,200,255", "180,255,140", "255,160,60", "255,255,255"][b];
  for (let i = 0; i < 44; i++) { const a = i / 44 * 6.283, r = eout(d / 1.0) * (170 + 70 * rnd(i + b)); ctx.fillStyle = `rgba(${col},${1 - d / 1.4})`; circle(cx + Math.cos(a) * r, cy + Math.sin(a) * r + d * d * 80, 4); ctx.fill(); } } ctx.restore(); }
function fxStreaks(t, S) { ctx.save(); ctx.globalCompositeOperation = "screen"; for (let i = 0; i < 26; i++) { const y = 200 + rnd(i) * 1500, x = ((rnd(i + 7) * 2600 - (t - S.s) * 3200) % 2600 + 2600) % 2600 - 600; ctx.fillStyle = `rgba(255,255,255,${0.12 + 0.2 * rnd(i + 3)})`; ctx.fillRect(x, y, 300 + 400 * rnd(i + 5), 3 + 4 * rnd(i)); } ctx.restore(); }
function fxSepia(t, S) {   // 1920 film: flicker, scratches, dust, heavy vignette
  const f = Math.floor(t * 24); ctx.fillStyle = `rgba(40,25,10,${0.08 + 0.08 * rnd(f)})`; ctx.fillRect(-200, -200, W + 400, H + 400);
  ctx.save(); for (let k = 0; k < 3; k++) { if (rnd(f * 3 + k) < 0.5) continue; const x = rnd(f * 5 + k) * W; ctx.strokeStyle = "rgba(255,245,220,.35)"; ctx.lineWidth = 1 + 2 * rnd(k + f); ctx.beginPath(); ctx.moveTo(x, -50); ctx.lineTo(x + 20 * hash(f + k), H + 50); ctx.stroke(); }
  for (let k = 0; k < 14; k++) { ctx.fillStyle = rnd(k + f * 9) > 0.5 ? "rgba(255,245,220,.5)" : "rgba(20,10,0,.5)"; circle(rnd(k * 7 + f) * W, rnd(k * 11 + f * 3) * H, 1 + 3 * rnd(k + f * 2)); ctx.fill(); }
  const vg = ctx.createRadialGradient(540, 900, 300, 540, 900, 1100); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(20,10,0,.75)"); ctx.fillStyle = vg; ctx.fillRect(-200, -200, W + 400, H + 400); ctx.restore();
}
function fxConfetti(t, S) { for (let i = 0; i < 90; i++) { const p = ((t - S.s) * 0.55 + rnd(i)) % 1; ctx.fillStyle = ["#FFD23F", "#FF4D7E", "#22C3EE", "#7CFF4D", "#FFFFFF"][i % 5]; ctx.save(); ctx.translate(rnd(i + 3) * W + Math.sin(t * 2 + i) * 30, -40 + p * (H + 80)); ctx.rotate(t * 4 + i); ctx.fillRect(-7, -3, 14, 7); ctx.restore(); } }
function fxPoll(t, S) { dim(0.55); const a = backOut((t - S.s - 0.05) / 0.35), b = backOut((t - K.watch + 0.1) / 0.35);
  txt("WOULD YOU WATCH IT?", 540, 420, LG(80), "#FFFFFF", { ls: 4, alpha: clamp(a), stroke: 8, strokeColor: "rgba(0,0,0,.7)" });
  ctx.save(); ctx.translate(540, 580); ctx.scale(a, a); ctx.fillStyle = "#2FBF6A"; rr(-390, -70, 370, 140, 30); ctx.fill(); txt("YES 🏈", -205, 4, LG(84), "#FFFFFF", { ls: 3 }); ctx.restore();
  if (t > K.watch - 0.1) { ctx.save(); ctx.translate(540, 580); ctx.scale(b, b); ctx.fillStyle = "#E0393E"; rr(20, -70, 370, 140, 30); ctx.fill(); txt("NO WAY", 205, 4, LG(84), "#FFFFFF", { ls: 3 }); ctx.restore(); }
  txt("TELL ME 👇", 540, 760, OS(42, 700), "#FFFFFF", { ls: 3, alpha: on(t, K.comments - 0.5, 0.3) }); }
function fxBigBall(t, S) { dim(0.5); const u = clamp((t - S.s) / 2.0), sc = lerp(2.3, 2.9, eio(u));
  const gl = ctx.createRadialGradient(540, 760, 50, 540, 760, 520); gl.addColorStop(0, "rgba(255,190,90,.35)"); gl.addColorStop(1, "rgba(255,190,90,0)"); ctx.fillStyle = gl; circle(540, 760, 520); ctx.fill();
  football(540, 760, sc, -0.35 + Math.sin(t * 2.2) * 0.06, t * 14); }
const FX = { bigball: fxBigBall, ball: fxBall, stadiums: fxStadiums32, tvglow: fxTvGlow, tvoff: fxTvOff, top100: fxTop100, deals: fxDeals, dealsgone: fxDealsGone, viewers: fxViewers, nosignal: fxNoSignal,
  wings: fxWings, bets: fxBets, rewind: fxRewind, vhs: fxVHS, gold: fxGold, icons: fxIcons, moneyrain: fxMoneyRain, fireworks: fxFireworks, streaks: fxStreaks, sepia: fxSepia, confetti: fxConfetti, poll: fxPoll };

// ---------------------------------------------------------------- overlays (screen space)
function newsHud(t) {
  if (t < K.overnight - 0.2 || t > K.l13 - 0.1) return; if (t > K.l09 - 0.1 && t < K.l10 - 0.1) return; if (t > K.l12 - 0.1) return;
  const a = clamp((t - K.overnight + 0.2) / 0.25);
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = "#E0262E"; rr(110, 300, 120, 52, 8); ctx.fill(); ctx.fillStyle = "#FFFFFF"; circle(138, 326, 9 * (0.7 + 0.3 * Math.sin(t * 6))); ctx.fill(); txt("LIVE", 182, 328, OS(28, 700), "#FFFFFF", { ls: 2 });
  ctx.fillStyle = "rgba(8,10,18,.78)"; rr(238, 300, 470, 52, 8); ctx.fill(); txt("AMERICA WITHOUT THE NFL", 473, 328, OS(24, 700), "#FFFFFF", { ls: 1 });
  let chip = null; for (const c of CHIPS) if (t >= c[0]) chip = c[1];
  if (chip) { ctx.font = LG(52); const w = ctx.measureText(chip).width + 44; ctx.fillStyle = "#FFD23F"; rr(970 - w, 296, w, 60, 10); ctx.fill(); txt(chip, 970 - w / 2, 328, LG(52), "#14100A", { ls: 3 }); }
  ctx.fillStyle = "#E0262E"; ctx.fillRect(0, 1262, 210, 52); txt("BREAKING", 105, 1289, OS(26, 700), "#FFFFFF", { ls: 2 });
  ctx.fillStyle = "rgba(8,10,18,.85)"; ctx.fillRect(210, 1262, W - 210, 52);
  ctx.save(); ctx.beginPath(); ctx.rect(210, 1262, W - 210, 52); ctx.clip(); const s = "NFL GONE  ·  32 STADIUMS EMPTY  ·  TV NETWORKS IN PANIC  ·  SUPER BOWL CANCELLED  ·  SPORTS BARS EMPTY  ·  FANTASY LEAGUES FROZEN  ·  ";
  ctx.font = OS(26, 600); const sw = ctx.measureText(s).width; const off = (t * 160) % sw; ctx.fillStyle = "#FFFFFF"; ctx.textBaseline = "middle"; ctx.textAlign = "left"; ctx.fillText(s + s + s, 230 - off, 1289); ctx.restore();
  ctx.restore();
}
function dayCard(t) { for (const [ct, s] of DAYCARDS) { const d = t - ct; if (d < 0 || d > 0.85) continue; const a = clamp(d / 0.05) * clamp((0.85 - d) / 0.2), sc = d < 0.12 ? lerp(2.4, 1, eout(d / 0.12)) : 1;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(540, 640); ctx.scale(sc, sc); ctx.font = LG(150); const w = ctx.measureText(s).width + 80; ctx.fillStyle = "rgba(10,10,14,.85)"; rr(-w / 2, -95, w, 190, 16); ctx.fill(); ctx.strokeStyle = "#FFD23F"; ctx.lineWidth = 6; rr(-w / 2, -95, w, 190, 16); ctx.stroke(); txt(s, 0, 6, LG(150), "#FFFFFF", { ls: 6 }); ctx.restore(); } }
function vintageCards(t) { for (const [ct, s, kind, dd] of CARDS) { const d = t - ct; if (d < 0 || d > dd) continue; const a = clamp(d / 0.06) * clamp((dd - d) / 0.25), sc = d < 0.14 ? lerp(2.0, 1, eout(d / 0.14)) : 1;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(540, 650); ctx.scale(sc, sc);
  if (kind === "vhs") { ctx.fillStyle = "rgba(0,0,170,.82)"; rr(-230, -110, 460, 220, 6); ctx.fill(); txt(s, 0, 8, OS(150, 700), "#FFFFFF", { ls: 10, glow: "rgba(255,255,255,.6)", glowR: 14 }); }
  else { ctx.fillStyle = "rgba(40,26,12,.85)"; rr(-250, -120, 500, 240, 4); ctx.fill(); ctx.strokeStyle = "#E8D2A0"; ctx.lineWidth = 4; rr(-232, -102, 464, 204, 2); ctx.stroke(); ctx.lineWidth = 1.5; rr(-220, -90, 440, 180, 2); ctx.stroke(); txt(s, 0, 10, LG(170), "#F2E2B8", { ls: 12 }); }
  ctx.restore(); } }
function punch(t) { let p = 0; for (const kt of KEYS) { const d = t - kt; if (d < 0) break; if (d < 0.3) p = Math.max(p, d < 0.05 ? d / 0.05 : 1 - (d - 0.05) / 0.25); } return p; }
function glitchAmt(t, i) { if (typeof COVER !== "undefined" && COVER) return 0; let g = 0; const din = t - SHOTS[i].s; if (i > 0 && din < 0.14) g = 0.8 * (1 - din / 0.14); for (const gt of GLITCHES) { const d = t - gt; if (d >= 0 && d < 0.22) g = Math.max(g, 1 - d / 0.22); } return g; }
function shockwaves(t) { for (const [st, x, y] of IMPACTS) { const d = t - st; if (d < 0 || d > 0.55) continue; const u = d / 0.55, r = 80 + 900 * eout(u); ctx.save(); ctx.strokeStyle = `rgba(255,255,255,${0.7 * (1 - u)})`; ctx.lineWidth = 18 * (1 - u) + 2; circle(x, y, r); ctx.stroke(); ctx.restore(); } }
function impactFrame(t) { for (const ft of IFRAMES) { const d = t - ft; if (d < 0 || d >= 0.1) continue; RCX.globalCompositeOperation = "source-over"; RCX.filter = "none"; RCX.drawImage(MAIN.canvas, 0, 0);
  ctx.save(); ctx.filter = d < 0.05 ? "grayscale(1) contrast(5) invert(1)" : "grayscale(1) contrast(6)"; ctx.drawImage(RC, 0, 0); ctx.filter = "none"; ctx.restore(); } }
function coverOverlay() {
  const g = ctx.createLinearGradient(0, 960, 0, 1920); g.addColorStop(0, "rgba(6,6,10,0)"); g.addColorStop(0.3, "rgba(6,6,10,.78)"); g.addColorStop(1, "rgba(6,6,10,.94)"); ctx.fillStyle = g; ctx.fillRect(0, 960, W, 960);
  txt("WHAT IF THE", 540, 1130, LG(120), "#FFFFFF", { ls: 4, stroke: 12, strokeColor: "#08080C" });
  ctx.save(); ctx.font = LG(260); ctx.letterSpacing = "8px"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round"; ctx.lineWidth = 20; ctx.strokeStyle = "#08080C"; ctx.strokeText("NFL", 540, 1320);
  const tg = ctx.createLinearGradient(0, 1210, 0, 1430); tg.addColorStop(0, "#FFE27A"); tg.addColorStop(1, "#FF9F1C"); ctx.shadowColor = "#FF9F1C"; ctx.shadowBlur = 40; ctx.fillStyle = tg; ctx.fillText("NFL", 540, 1320); ctx.restore();
  txt("DISAPPEARED?", 540, 1500, LG(130), "#FF4438", { ls: 6, stroke: 12, strokeColor: "#08080C" });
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
  if (S.tiles) { plate(S.under, tt, S, 1, S.ufilter || null); plateTiles(S.img, tt, S, S.rev ? 1 - clamp((t - S.t0) / S.td) : clamp((t - S.t0) / S.td), false); }
  else plate(S.img, tt, S, 1, S.filter || null);
  for (const f of (S.fx || [])) FX[f](t, S);
  ctx = MAIN; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "#06060A"; ctx.fillRect(0, 0, W, H);
  const bl = i > 0 && din < 0.1 ? 10 * (1 - din / 0.1) : 0; ctx.filter = bl > 0.4 ? `blur(${bl.toFixed(1)}px)` : "none"; ctx.drawImage(WC, 0, 0); ctx.filter = "none";
  if (S.freeze && t > S.s + 0.05) { ctx.save(); ctx.globalCompositeOperation = "saturation"; ctx.fillStyle = "rgba(128,128,128,.85)"; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  const ga = glitchAmt(t, i); if (ga > 0.02) rgbSplit(ga, t);
  impactFrame(t); leaks(t); shockwaves(t); screenCrack(t);
  newsHud(t); dayCard(t); vintageCards(t);
  for (const L of LABELS) stamp(L.s, L.x, L.y, t, L.t, L.d, L.c, L.size || 110, L.rot ?? -0.08);
  for (const [ft, fa] of FLASHES) if (t >= ft && t < ft + 0.16) { ctx.fillStyle = `rgba(255,255,255,${fa * (1 - (t - ft) / 0.16)})`; ctx.fillRect(0, 0, W, H); }
  if (typeof COVER !== "undefined" && COVER) coverOverlay();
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
