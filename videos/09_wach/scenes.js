// Folge 9 – Stell dir vor, du kannst nie wieder schlafen. Time-jump format (style of the user's reference "1000 Jahre verschlafen").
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

// ---------------------------------------------------------------- characters and props
function head(x, y, s, t, o = {}) {   // lying head on a pillow, facing up-right. o.tired 0..1, o.closed, o.eyes (scale)
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = "#E9B48E"; circle(0, 0, 58); ctx.fill();
  ctx.fillStyle = "#3A2418"; ctx.beginPath(); ctx.arc(0, -8, 60, Math.PI * 0.95, Math.PI * 1.9); ctx.fill();
  for (let i = 0; i < 6; i++) { const a = Math.PI * (1.0 + i * 0.16); ctx.beginPath(); ctx.moveTo(Math.cos(a) * 50, Math.sin(a) * 50 - 8); ctx.lineTo(Math.cos(a + 0.12) * 82, Math.sin(a + 0.12) * 82 - 8); ctx.lineTo(Math.cos(a + 0.24) * 50, Math.sin(a + 0.24) * 50 - 8); ctx.fill(); }
  const tired = o.tired || 0, es = o.eyes || 1;
  for (const ex of [6, 34]) {
    if (o.closed) { ctx.strokeStyle = "#2A1A1A"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(ex, 6, 9, 0.2, Math.PI - 0.2); ctx.stroke(); continue; }
    if (tired > 0) { ctx.fillStyle = `rgba(110,60,120,${0.25 + 0.5 * tired})`; ctx.beginPath(); ctx.ellipse(ex, 17, 13, 6 + 3 * tired, 0, 0, Math.PI); ctx.fill(); }
    ctx.fillStyle = tired > 0.6 ? "#FBE3E3" : "#FFFFFF"; ctx.beginPath(); ctx.ellipse(ex, 4, 11 * es, 12 * es, 0, 0, 7); ctx.fill();
    if (tired > 0.6) { ctx.strokeStyle = "rgba(220,60,60,.6)"; ctx.lineWidth = 1.5; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(ex - 10, 2 + k * 4); ctx.lineTo(ex - 4, 4 + k * 3); ctx.stroke(); } }
    const lx = Math.sin(t * 0.7 + ex) * 2; ctx.fillStyle = "#1E1414"; circle(ex + 2 + lx, 5, 5 * es); ctx.fill();
    if (tired > 0.3) { ctx.fillStyle = "#E9B48E"; ctx.fillRect(ex - 13, -10, 26, 6 + 7 * tired); }
  }
  ctx.strokeStyle = "#7A3E2E"; ctx.lineWidth = 4; ctx.beginPath(); o.smile ? ctx.arc(22, 30, 12, 0.2, Math.PI - 0.2) : (ctx.moveTo(12, 36), ctx.lineTo(32, 34)); ctx.stroke();
  ctx.restore();
}
function cat(x, y, s, t, o = {}) {   // curled-up orange cat
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const br = 1 + 0.03 * Math.sin(t * 2.2);
  ctx.fillStyle = "#E8893A"; ctx.beginPath(); ctx.ellipse(0, 0, 90 * br, 52 * br, 0, Math.PI, 0); ctx.lineTo(90, 6); ctx.lineTo(-90, 6); ctx.fill();
  ctx.strokeStyle = "#B8601E"; ctx.lineWidth = 7; for (const dx of [-40, -5, 30]) { ctx.beginPath(); ctx.arc(dx, 0, 34, Math.PI * 1.2, Math.PI * 1.55); ctx.stroke(); }
  ctx.strokeStyle = "#E8893A"; ctx.lineWidth = 20; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(80, 0); ctx.quadraticCurveTo(120, 4, 40 + 6 * Math.sin(t * 1.5), 8); ctx.stroke();
  ctx.fillStyle = "#E8893A"; circle(-78, -22, 36); ctx.fill();
  poly([[-108, -40], [-100, -78], [-80, -52]]); ctx.fill(); poly([[-70, -54], [-52, -82], [-46, -44]]); ctx.fill();
  ctx.fillStyle = "#F7C8A8"; poly([[-102, -46], [-98, -66], [-86, -52]]); ctx.fill();
  ctx.strokeStyle = "#5A2A12"; ctx.lineWidth = 3.5;
  if (o.peek) { ctx.fillStyle = "#FFF3B0"; ctx.beginPath(); ctx.ellipse(-66, -24, 8, 6 * o.peek, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#1A1A1A"; ctx.fillRect(-68, -24 - 5 * o.peek, 3, 10 * o.peek); ctx.beginPath(); ctx.arc(-92, -24, 7, 0.2, Math.PI - 0.2); ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(-92, -24, 7, 0.2, Math.PI - 0.2); ctx.stroke(); ctx.beginPath(); ctx.arc(-66, -24, 7, 0.2, Math.PI - 0.2); ctx.stroke(); }
  ctx.fillStyle = "#C2564A"; poly([[-82, -12], [-74, -12], [-78, -6]]); ctx.fill();
  ctx.restore();
  if (o.z !== false) zzz(x - 90 * s, y - 90 * s, s, t);
}
function zzz(x, y, s, t) { for (let i = 0; i < 3; i++) { const ph = (t * 0.5 + i / 3) % 1; txt("z", x - ph * 50 * s, y - ph * 120 * s, LG((30 + ph * 30) * s), `rgba(170,200,255,${Math.sin(ph * Math.PI)})`); } }
function room(t, mode = "night") {
  const P = { night: ["#2C3B60", "#24304E", "#3A2E36"], day: ["#D9C6A6", "#CDB896", "#8A6248"], dawn: ["#6B6A8E", "#565878", "#4A3A3E"], purple: ["#4B2A6A", "#3A1F55", "#2A1830"], dark: ["#10131E", "#0C0F18", "#0E0A0E"] }[mode];
  ctx.fillStyle = vgrad(-400, 1060, [[0, P[0]], [1, P[1]]]); ctx.fillRect(-400, -400, W + 800, 1460);
  ctx.fillStyle = P[2]; ctx.fillRect(-400, 1060, W + 800, H);
  ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.fillRect(-400, 1060, W + 800, 14);
}
function windowNight(x, y, w, h, t, dawn = 0) {
  ctx.fillStyle = mixc("#0E1838", "#F2A86A", dawn); ctx.fillRect(x, y, w, h);
  if (dawn < 0.9) { ctx.fillStyle = `rgba(255,250,230,${1 - dawn})`; circle(x + w * 0.68, y + h * 0.32, 26); ctx.fill(); for (let i = 0; i < 9; i++) { ctx.fillStyle = `rgba(255,255,255,${(0.6 + 0.4 * Math.sin(t * 3 + i)) * (1 - dawn)})`; ctx.fillRect(x + rnd(i) * w, y + rnd(i + 9) * h * 0.7, 3, 3); } }
  else { ctx.fillStyle = "#FFE7A0"; circle(x + w * 0.3, y + h * 0.85, 34); ctx.fill(); }
  ctx.strokeStyle = "#E8E2D6"; ctx.lineWidth = 14; ctx.strokeRect(x, y, w, h); ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2); ctx.stroke();
}
function led(x, y, w, h, s, col = "#FF3B30", a = 1) {
  ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = "#14161C"; rr(x, y, w, h, 18); ctx.fill(); ctx.strokeStyle = "#3A3E4A"; ctx.lineWidth = 6; rr(x, y, w, h, 18); ctx.stroke();
  txt(s, x + w / 2, y + h / 2 + 4, LG(h * 0.78), col, { glow: col, glowR: 18, ls: 4 }); ctx.restore();
}
function bed(t, o = {}) {   // side view bed with the sleeper; head on the left
  ctx.fillStyle = "#6B4632"; rr(110, 860, 860, 60, 10); ctx.fill(); ctx.fillRect(110, 920, 30, 140); ctx.fillRect(940, 920, 30, 140); rr(90, 700, 46, 360, 12); ctx.fill();
  ctx.fillStyle = "#F2EEE6"; rr(136, 820, 820, 50, 14); ctx.fill();
  ctx.fillStyle = "#FFFFFF"; rr(150, 760, 230, 80, 40); ctx.fill();
  if (o.sitting) { person(330, 870, 0.9, t, { sit: false, shirt: "#7A8494", pants: "#2F4B8F", hair: "#3A2418", armL: -0.6, armR: 0.6 }); }
  else head(260, 770, 1, t, o);
  ctx.fillStyle = "#2F4B8F"; ctx.beginPath(); ctx.moveTo(330, 830); ctx.quadraticCurveTo(360, 760, 520, 770); ctx.quadraticCurveTo(760, 770, 940, 800); ctx.lineTo(950, 880); ctx.lineTo(320, 880); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.beginPath(); ctx.moveTo(360, 800); ctx.quadraticCurveTo(520, 770, 900, 805); ctx.lineTo(900, 815); ctx.quadraticCurveTo(520, 785, 360, 812); ctx.fill();
  if (o.cat !== false) cat(820, 770, 0.62, t, { peek: o.peek });
}

// ---------------------------------------------------------------- scenes
function hoursAt(t) { // the night flies by on the wall clock during "nie wieder einschlafen"
  const u = eio((t - K.l01 - 0.05) / 1.1); return 23 + u * 8; }
function fmtH(h) { const hh = Math.floor(h) % 24, mm = Math.floor((h % 1) * 60); return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`; }
function sceneBed(t) {
  const h = hoursAt(t), dawn = clamp((h - 28.5) / 2.5);
  room(t, "night"); if (dawn > 0) { ctx.fillStyle = `rgba(242,168,106,${0.18 * dawn})`; ctx.fillRect(-400, -400, W + 800, 1460); }
  windowNight(150, 360, 260, 260, t, dawn);
  led(600, 380, 330, 150, fmtH(h));
  ctx.fillStyle = "#5A3A2A"; rr(40, 940, 80, 120, 8); ctx.fill();
  ctx.fillStyle = "#3E4C7A"; ctx.beginPath(); ctx.ellipse(540, 1250, 420, 90, 0, 0, 7); ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,.18)"; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(540, 1250, 360, 66, 0, 0, 7); ctx.stroke();
  ctx.fillStyle = "#C9A27E"; rr(250, 1150, 90, 34, 17); ctx.fill(); rr(355, 1162, 90, 34, 17); ctx.fill();
  bed(t, { tired: clamp((h - 25) / 6) * 0.7, eyes: 1 + 0.15 * on(t, K.l01, 0.2) });
  if (t > K.praktisch - 0.2) { const a = backOut((t - K.praktisch + 0.2) / 0.4); ctx.save(); ctx.translate(360, 640); ctx.scale(a, a); ctx.fillStyle = "#FFFFFF"; circle(0, 0, 50); ctx.fill(); poly([[-20, 40], [-46, 74], [6, 46]]); ctx.fill(); txt("?", 0, 4, LG(76), "#2C3B60"); ctx.restore(); }
}
const LIST = [["+8 STUNDEN", "pro Tag", "acht"], ["+4 MONATE", "pro Jahr", "vier"]];
function icon(kind, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = "round"; ctx.lineJoin = "round";
  if (kind === 0) { ctx.strokeStyle = "#2C3B60"; ctx.lineWidth = 6; circle(0, 0, 22); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(0, 0); ctx.lineTo(10, 6); ctx.stroke(); }
  if (kind === 1) { ctx.fillStyle = "#D93A3A"; rr(-24, -24, 48, 14, 4); ctx.fill(); ctx.strokeStyle = "#2C3B60"; ctx.lineWidth = 5; rr(-24, -24, 48, 48, 6); ctx.stroke(); ctx.fillStyle = "#2C3B60"; ctx.font = LG(26); ctx.textAlign = "center"; ctx.fillText("4", 0, 18); }
  if (kind === 2) { ctx.fillStyle = "#2C3B60"; rr(-28, -14, 56, 30, 14); ctx.fill(); ctx.fillStyle = "#FFFFFF"; ctx.fillRect(-18, -2, 12, 4); ctx.fillRect(-14, -6, 4, 12); circle(14, -2, 4); ctx.fill(); circle(20, 4, 4); ctx.fill(); }
  if (kind === 3) { ctx.strokeStyle = "#2C3B60"; ctx.lineWidth = 5; rr(-26, -18, 52, 34, 4); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-10, 24); ctx.lineTo(10, 24); ctx.stroke(); ctx.fillStyle = "#D93A3A"; poly([[-6, -8], [-6, 8], [8, 0]]); ctx.fill(); }
  if (kind === 4) { ctx.fillStyle = "#E8B23A"; ctx.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 11 : 26, a = -Math.PI / 2 + i * Math.PI / 5; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.fill(); }
  ctx.restore();
}
function sceneList(t) {
  BG("#2C4272", "#141F3C");
  for (let i = 0; i < 18; i++) { const ph = (t * 0.3 + rnd(i)) % 1; ctx.fillStyle = `rgba(160,200,255,${0.25 * Math.sin(ph * Math.PI)})`; circle(rnd(i + 4) * W, H - ph * H * 1.2, 4 + rnd(i + 8) * 8); ctx.fill(); }
  const keys = [K.acht, K.vier];
  for (let i = 0; i < 2; i++) { if (t < keys[i] - 0.08) continue; const u = t - keys[i] + 0.08, sc = u < 0.14 ? lerp(2.2, 1, eout(u / 0.14)) : 1 + 0.04 * Math.max(0, Math.sin((u - 0.14) * 8) * Math.exp(-(u - 0.14) * 3));
    const y = 450 + i * 250; ctx.save(); ctx.translate(540, y + 95); ctx.rotate((i ? 0.03 : -0.03)); ctx.scale(sc, sc); ctx.translate(-540, -(y + 95));
    ctx.fillStyle = "rgba(0,0,0,.3)"; rr(150, y + 12, 780, 190, 24); ctx.fill(); ctx.fillStyle = "#FBF6EC"; rr(140, y, 780, 190, 24); ctx.fill();
    icon(i, 240, y + 95, 2.2);
    const num = i === 0 ? Math.round(8 * eout((u - 0.05) / 0.5)) : Math.round(4 * eout((u - 0.05) / 0.5));
    txt(`+${num}`, 330, y + 92, LG(150), "#2FBF6A", { align: "left" }); txt(i === 0 ? "STUNDEN" : "MONATE", 520, y + 74, LG(70), "#1E2A48", { align: "left", ls: 2 }); txt(LIST[i][1], 520, y + 132, OS(34, 500), "#5A6480", { align: "left" });
    ctx.restore(); }
}
function sceneHook(t) {
  BG("#1E2A4A", "#0C1222");
  const sw = Math.sin((t - K.l03) * 3.2) * 0.35 * Math.exp(-(t - K.l03) * 0.8), drop = eout((t - K.l03 + 0.1) / 0.6);
  ctx.save(); ctx.translate(540, -60); ctx.rotate(sw); const L = lerp(200, 760, drop);
  ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, L); ctx.stroke();
  ctx.translate(0, L); ctx.shadowColor = "#FF4438"; ctx.shadowBlur = 40 * on(t, K.haken, 0.2);
  ctx.strokeStyle = "#D9DEE6"; ctx.lineWidth = 22; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 170); ctx.arc(-60, 170, 60, 0, Math.PI * 0.95); ctx.stroke();
  ctx.fillStyle = "#D9DEE6"; poly([[-120, 176], [-138, 120], [-104, 150]]); ctx.fill(); ctx.strokeStyle = "#D9DEE6"; ctx.lineWidth = 10; circle(0, -10, 16); ctx.stroke();
  ctx.restore();
}
function gauge(x, y, r, v, vmax) {
  ctx.save(); ctx.lineCap = "butt";
  const seg = [["#2FBF6A", 0, 0.33], ["#FFC93A", 0.33, 0.66], ["#FF4438", 0.66, 1]];
  for (const [c, a0, a1] of seg) { ctx.strokeStyle = c; ctx.lineWidth = 46; ctx.beginPath(); ctx.arc(x, y, r, Math.PI + a0 * Math.PI, Math.PI + a1 * Math.PI); ctx.stroke(); }
  for (let k = 0; k <= 3; k++) { const a = Math.PI + (k / 3) * Math.PI; txt((k * 0.5).toFixed(1).replace(".", ","), x + Math.cos(a) * (r - 70), y + Math.sin(a) * (r - 70), LG(40), "#FFFFFF"); }
  const a = Math.PI + clamp(v / vmax) * Math.PI; ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 12; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * (r - 20), y + Math.sin(a) * (r - 20)); ctx.stroke();
  ctx.fillStyle = "#FFFFFF"; circle(x, y, 22); ctx.fill();
  txt(`${v.toFixed(1).replace(".", ",")} ‰`, x, y + 80, LG(110), "#FFFFFF", { glow: "#FF8A3A", glowR: 24 });
  txt("PROMILLE", x, y - r - 60, LG(52), "rgba(255,255,255,.75)", { ls: 6 });
  ctx.restore();
}
function sceneProm(t) {
  BG("#3A2F4A", "#16121E");
  const v = t < K.halben - 0.1 ? 0.12 : t < K.ganzen - 0.1 ? lerp(0.12, 0.5, eout((t - K.halben + 0.1) / 0.5)) : lerp(0.5, 1.0, eout((t - K.ganzen + 0.1) / 0.5));
  gauge(540, 760, 260, v + 0.015 * Math.sin(t * 9), 1.5);
  // beer glass bottom right, crossed on "Schluck"
  const bx = 850, by = 980, fill = v / 1.0; ctx.save(); ctx.translate(bx, by);
  ctx.fillStyle = "rgba(255,255,255,.25)"; poly([[-60, -170], [60, -170], [50, 0], [-50, 0]]); ctx.fill();
  ctx.save(); poly([[-60, -170], [60, -170], [50, 0], [-50, 0]]); ctx.clip(); const fy = -170 * clamp(fill); ctx.fillStyle = "#F2B33A"; ctx.fillRect(-70, fy, 140, -fy); ctx.fillStyle = "#FFF6E0"; ctx.fillRect(-70, fy - 22, 140, 24); ctx.restore();
  ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 6; poly([[-60, -170], [60, -170], [50, 0], [-50, 0]]); ctx.stroke(); ctx.beginPath(); ctx.arc(66, -90, 34, -1.2, 1.2); ctx.stroke();
  const x = on(t, K.schluck - 0.1, 0.25); if (x > 0) { ctx.strokeStyle = "#FF4438"; ctx.lineWidth = 16; ctx.lineCap = "round"; ctx.globalAlpha = x; ctx.beginPath(); ctx.moveTo(-80, -190); ctx.lineTo(-80 + 160 * x, 20 * x - 190 + 190 * x); ctx.moveTo(80, -190); ctx.lineTo(80 - 160 * x, -190 + 210 * x); ctx.stroke(); }
  ctx.restore();
  // tired face bottom left
  ctx.save(); ctx.translate(230, 900); const sway = Math.sin(t * 1.6) * 0.08 * (v / 1.0); ctx.rotate(sway); head(0, 0, 1.3, t, { tired: 0.3 + 0.6 * v, eyes: 1 }); ctx.restore();
}
function sceneDrive(t) {
  const VY = 700; BG("#070B18", "#0B0E18");
  ctx.fillStyle = "#121624"; poly([[-400, H], [W + 400, H], [600, VY], [480, VY]]); ctx.fill();
  const drift = Math.sin((t - K.l06) * 0.9) * 40 * on(t, K.sekunden, 0.5);
  ctx.save(); ctx.translate(drift, 0);
  ctx.fillStyle = "#1C2030"; poly([[-300, 1200], [1380, 1200], [600, VY], [480, VY]]); ctx.fill();
  for (let i = 0; i < 10; i++) { const ph = ((t * 1.6 + i / 10) % 1), z0 = 1 / (0.05 + ph), z1 = 1 / (0.05 + ph + 0.04); const y0 = VY + 500 / z0, y1 = VY + 500 / z1; if (y0 > 1200) continue;
    ctx.fillStyle = "rgba(240,240,220,.85)"; poly([[540 - 10 / z0 * 8, y0], [540 + 10 / z0 * 8, y0], [540 + 10 / z1 * 8, y1], [540 - 10 / z1 * 8, y1]]); ctx.fill(); }
  ctx.save(); ctx.globalCompositeOperation = "screen"; const g = ctx.createRadialGradient(540, 1100, 40, 540, 900, 700); g.addColorStop(0, "rgba(255,240,190,.35)"); g.addColorStop(1, "rgba(255,240,190,0)"); ctx.fillStyle = g; poly([[-100, 1200], [1180, 1200], [620, VY + 10], [460, VY + 10]]); ctx.fill(); ctx.restore();
  for (const [x, ph] of [[520, 0], [575, 0.5]]) { ctx.fillStyle = `rgba(255,40,40,${0.8 + 0.2 * Math.sin(t * 5 + ph)})`; circle(x, VY + 30, 5); ctx.fill(); circle(x + 18, VY + 30, 5); ctx.fill(); }
  const nm = clamp((t - K.ab - 0.6) / 0.52); if (nm > 0 && nm < 1) { const sc = Math.pow(nm, 2.2), x = 560 + 160 * sc, y = VY + 20 + 380 * sc, r = 6 + 120 * sc; ctx.save(); ctx.globalCompositeOperation = "screen";
    for (const dx of [-1, 1]) { const g = ctx.createRadialGradient(x + dx * 90 * sc, y, 0, x + dx * 90 * sc, y, r * 3); g.addColorStop(0, "rgba(255,255,240,1)"); g.addColorStop(0.3, "rgba(255,250,220,.6)"); g.addColorStop(1, "rgba(255,250,220,0)"); ctx.fillStyle = g; ctx.fillRect(x + dx * 90 * sc - r * 3, y - r * 3, r * 6, r * 6); } ctx.restore(); }
  ctx.restore();
  ctx.fillStyle = "#0A0C12"; poly([[-400, -400], [W + 400, -400], [W + 400, 300], [-400, 300]]); ctx.fill(); poly([[-400, 260], [130, 300], [-40, 1180], [-400, 1180]]); ctx.fill(); poly([[W + 400, 260], [950, 300], [1120, 1180], [W + 400, 1180]]); ctx.fill();
  ctx.fillStyle = "#151824"; ctx.beginPath(); ctx.moveTo(-400, 1160); ctx.quadraticCurveTo(540, 1050, W + 400, 1160); ctx.lineTo(W + 400, H + 400); ctx.lineTo(-400, H + 400); ctx.fill();
  ctx.fillStyle = "#0E1018"; rr(400, 1120, 280, 70, 16); ctx.fill(); txt("100", 540, 1158, LG(56), "#7FE3FF", { glow: "#3AB6FF", glowR: 16 });
  wheel(540, 1500, 380, 0, t);
}
function sceneTop(t) {
  BG("#2A3046", "#1A1E2C");
  ctx.fillStyle = "#3A3F52"; ctx.fillRect(300, -400, 480, H + 800); ctx.fillStyle = "#6E7A5A"; ctx.fillRect(-400, -400, 700, H + 800); ctx.fillRect(780, -400, 700, H + 800);
  const scroll = (t * 900) % 200; ctx.fillStyle = "rgba(240,240,220,.8)"; for (let y = -400 + scroll; y < H + 400; y += 200) ctx.fillRect(536, y, 10, 110);
  ctx.fillStyle = "#E8E2D0"; ctx.fillRect(300, -400, 10, H + 800); ctx.fillRect(770, -400, 10, H + 800);
  const blind = t > K.zwei2 - 0.05 && t < K.blind + 0.5 ? 1 : 0, prog = eio((t - K.zwei2 + 0.05) / 1.4);
  const y0 = 1050, y1 = 1050 - 520 * prog;
  if (t > K.zwei2 - 0.05) { ctx.strokeStyle = "#FF4438"; ctx.lineWidth = 6; ctx.setLineDash([16, 10]); ctx.beginPath(); ctx.moveTo(860, y0); ctx.lineTo(860, y1); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = "#FF4438"; ctx.fillRect(840, y0 - 3, 40, 6); ctx.fillRect(840, y1 - 3, 40, 6);
    txt(`${Math.round(55 * prog)} M`, 930, (y0 + y1) / 2, LG(70), "#FFFFFF", { glow: "#FF4438", glowR: 20 }); }
  // car (top view)
  const cy = t > K.zwei2 - 0.05 ? y1 : 1050; ctx.save(); ctx.translate(420, cy);
  ctx.fillStyle = "rgba(0,0,0,.3)"; rr(-58, -110, 128, 230, 30); ctx.fill(); ctx.fillStyle = "#3A7BD5"; rr(-62, -116, 124, 232, 30); ctx.fill();
  ctx.fillStyle = "#1E2A44"; rr(-48, -70, 96, 50, 12); ctx.fill(); rr(-48, 40, 96, 40, 10); ctx.fill(); ctx.fillStyle = "#FFF3C0"; ctx.fillRect(-50, -118, 22, 8); ctx.fillRect(28, -118, 22, 8); ctx.restore();
  if (blind) { ctx.fillStyle = "rgba(0,0,0,.55)"; ctx.fillRect(-400, -400, W + 800, H + 800); }
  const tm = clamp((t - K.zwei2 + 0.05) / 1.4) * 2; if (t > K.zwei2 - 0.05) txt(`${tm.toFixed(1).replace(".", ",")} SEK`, 420, cy + 170, LG(60), "#FFFFFF", { stroke: 8, strokeColor: "#000" });
  ctx.fillStyle = "rgba(10,12,20,.85)"; rr(380, 500, 320, 90, 45); ctx.fill(); txt("100 KM/H", 540, 547, LG(64), "#7FE3FF", { ls: 3 });
}
const TRASH = (() => { const r = rng(91), a = []; for (let i = 0; i < 160; i++) a.push([r(), r(), r(), r()]); return a; })();
function brainPath(x, y, s) { ctx.beginPath(); ctx.ellipse(x, y, 300 * s, 210 * s, 0, 0, 7); ctx.moveTo(x + 180 * s, y + 120 * s); ctx.ellipse(x + 150 * s, y + 150 * s, 120 * s, 70 * s, 0.3, 0, 7); }
function sceneBrain(t) {
  BG("#22305A", "#101830");
  const cx = 540, cy = 720, s = 1;
  ctx.fillStyle = "#C8607A"; ctx.save(); ctx.translate(cx + 120, cy + 180); ctx.rotate(0.4); rr(-30, 0, 60, 170, 30); ctx.fill(); ctx.restore();
  const thr = 1 + 0.025 * Math.max(0, Math.sin(t * 7)); ctx.translate(cx, cy); ctx.scale(thr, thr); ctx.translate(-cx, -cy);
  brainPath(cx, cy, s); ctx.fillStyle = "#F29AB0"; ctx.fill();
  ctx.save(); brainPath(cx, cy, s); ctx.clip();
  ctx.strokeStyle = "#D7708C"; ctx.lineWidth = 10; ctx.lineCap = "round";
  for (let i = 0; i < 9; i++) { const yy = cy - 180 + i * 42; ctx.beginPath(); for (let x = cx - 320; x < cx + 320; x += 20) { const v = yy + Math.sin(x * 0.04 + i * 1.7) * 16; x === cx - 320 ? ctx.moveTo(x, v) : ctx.lineTo(x, v); } ctx.stroke(); }
  const fillU = clamp((t - K.l08 + 0.3) / 2.2), n = Math.floor(TRASH.length * fillU);
  for (let i = 0; i < n; i++) { const [a, b, c, d] = TRASH[i]; const born = K.l08 - 0.3 + i / TRASH.length * 2.2, fly = eout((t - born) / 0.35), ang = c * 6.283;
    const x = cx - 260 + a * 520 + Math.cos(ang) * 700 * (1 - fly), y = cy + 180 - b * 330 * (0.4 + 0.6 * fillU) + Math.sin(t * 2 + i) * 3 + Math.sin(ang) * 700 * (1 - fly); ctx.fillStyle = ["#6B5A4A", "#8A7A5A", "#5A6A4A", "#7A6A6A"][i % 4]; ctx.save(); ctx.translate(x, y); ctx.rotate(c * 6); rr(-10 - d * 8, -8, 20 + d * 16, 16, 5); ctx.fill(); ctx.restore(); }
  ctx.restore();
  ctx.strokeStyle = "#B04C68"; ctx.lineWidth = 6; brainPath(cx, cy, s); ctx.stroke();
  // sleep wash: blue stream bubble that does NOT run (no sleep)
  if (t > K.spuelt - 0.2) { const a = backOut((t - K.spuelt + 0.2) / 0.4); ctx.save(); ctx.translate(205, 470); ctx.scale(a * 0.9, a * 0.9);
    ctx.fillStyle = "rgba(14,20,40,.9)"; circle(0, 0, 110); ctx.fill(); ctx.strokeStyle = "#5CE1FF"; ctx.lineWidth = 5; circle(0, 0, 110); ctx.stroke();
    ctx.fillStyle = "#FFE7A0"; ctx.beginPath(); ctx.arc(-14, -30, 34, 0, 7); ctx.fill(); ctx.fillStyle = "rgba(14,20,40,1)"; ctx.beginPath(); ctx.arc(2, -42, 30, 0, 7); ctx.fill();
    for (let i = 0; i < 4; i++) { const ph = (t * 1.5 + i / 4) % 1; ctx.fillStyle = `rgba(92,225,255,${1 - ph})`; ctx.beginPath(); ctx.ellipse(-40 + ph * 80, 40 + Math.sin(ph * 6) * 6, 14, 8, 0, 0, 7); ctx.fill(); }
    txt("SCHLAF", 0, 80, LG(36), "#AEEFFF", { ls: 3 }); ctx.restore(); }
  txt(`MÜLL ${Math.round(fillU * 100)} %`, 540, 1000, LG(70), "#FFB37A", { ls: 3, alpha: on(t, K.muell - 0.2, 0.3) });
  if (t > K.muell + 0.15) { const u = t - K.muell - 0.15, a = eout(u / 0.25), y = lerp(330, 440, a); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = "rgba(250,250,252,.96)"; rr(170, y, 740, 120, 26); ctx.fill();
    ctx.fillStyle = "#FF3B30"; rr(196, y + 24, 72, 72, 18); ctx.fill(); txt("!", 232, y + 62, LG(64), "#FFFFFF"); txt("SPEICHER VOLL", 290, y + 44, OS(34, 700), "#1A1A1A", { align: "left" }); txt("Gehirn: 0 MB frei · Schlaf erforderlich", 290, y + 86, OS(24, 500), "#555", { align: "left" }); ctx.restore(); }
}
function food(kind, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  if (kind === 0) { ctx.fillStyle = "#E3A24A"; ctx.beginPath(); ctx.arc(0, -10, 60, Math.PI, 0); ctx.fill(); ctx.fillStyle = "#5A3020"; rr(-62, -8, 124, 22, 10); ctx.fill(); ctx.fillStyle = "#6FC24A"; rr(-66, -14, 132, 10, 5); ctx.fill(); ctx.fillStyle = "#E3A24A"; rr(-60, 14, 120, 26, 12); ctx.fill(); }
  if (kind === 1) { ctx.fillStyle = "#E8B060"; poly([[0, -70], [60, 50], [-60, 50]]); ctx.fill(); ctx.fillStyle = "#E04A3A"; for (const [a, b] of [[-10, 0], [15, 25], [-20, 30]]) { circle(a, b, 10); ctx.fill(); } ctx.fillStyle = "#C88A40"; rr(-64, 44, 128, 16, 8); ctx.fill(); }
  if (kind === 2) { ctx.fillStyle = "#D9905A"; circle(0, 0, 50); ctx.fill(); ctx.fillStyle = "#F07AA8"; circle(0, 0, 42); ctx.fill(); ctx.fillStyle = "#3A2E36"; circle(0, 0, 16); ctx.fill(); for (let i = 0; i < 8; i++) { ctx.fillStyle = ["#FFF", "#6FD0FF", "#FFE14A"][i % 3]; ctx.fillRect(Math.cos(i) * 28 - 2, Math.sin(i) * 28 - 6, 4, 12); } }
  ctx.restore();
}
function sceneHunger(t) {
  room(t, "dark");
  ctx.fillStyle = "#2A2E3A"; ctx.fillRect(-400, 1000, W + 800, 80);
  // open fridge with light
  ctx.save(); ctx.globalCompositeOperation = "screen"; const g = ctx.createRadialGradient(330, 700, 40, 330, 760, 760); g.addColorStop(0, "rgba(220,240,255,.55)"); g.addColorStop(1, "rgba(220,240,255,0)"); ctx.fillStyle = g; ctx.fillRect(-400, -400, W + 800, H + 800); ctx.restore();
  ctx.fillStyle = "#D8DEE6"; rr(150, 330, 360, 720, 20); ctx.fill(); ctx.fillStyle = "#F4FAFF"; rr(170, 350, 320, 680, 12); ctx.fill();
  ctx.fillStyle = "#C8D2DC"; for (const y of [520, 690, 860]) ctx.fillRect(170, y, 320, 8);
  food(0, 260, 490, 0.6); food(1, 400, 480, 0.55); food(2, 270, 650, 0.6); food(0, 410, 820, 0.5);
  ctx.fillStyle = "#AAB4C0"; poly([[510, 330], [640, 380], [640, 1000], [510, 1050]]); ctx.fill();
  // guy eating
  person(780, 1060, 1.1, t, { shirt: "#7A8494", pants: "#2F4B8F", hair: "#3A2418", armR: lerp(0.3, 2.7, 0.5 + 0.5 * Math.sin(t * 6)), armL: 0.4 });
  food(1, 840 + 20 * Math.sin(t * 6), 640 - 40 * (0.5 + 0.5 * Math.sin(t * 6)), 0.5, -0.6);
  for (let i = 0; i < 16; i++) { const t0 = K.heiss - 0.2 + i * 0.12, u = t - t0; if (u < 0) continue; const x = 120 + rnd(i * 3) * 840, floorY = 1040 - rnd(i) * 40; let y = -200 + 2600 * u * u; let rot = u * (2 + rnd(i) * 4) * (i % 2 ? 1 : -1);
    if (y > floorY) { const bu = u - Math.sqrt((floorY + 200) / 2600); y = floorY - Math.abs(Math.sin(bu * 9)) * 120 * Math.exp(-bu * 5); rot = rot * 0.2; } food(i % 3, x, y, 0.6 + rnd(i + 5) * 0.3, rot); }
  // hormone meter
  const m = eout((t - K.hungerh + 0.3) / 0.9); ctx.fillStyle = "rgba(10,12,20,.85)"; rr(700, 440, 260, 90, 14); ctx.fill();
  txt("HUNGER", 760, 485, LG(48), "#FFFFFF", { align: "left" }); ctx.fillStyle = "#FF9F1C"; poly([[910, 510], [940, 460], [970, 510]]); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.15)"; rr(700, 550, 260, 26, 13); ctx.fill(); ctx.fillStyle = "#FF9F1C"; rr(700, 550, 260 * lerp(0.35, 1, m), 26, 13); ctx.fill();
}
function sceneCat(t) {
  room(t, "dawn");
  windowNight(640, 360, 260, 260, t, 0.25);
  ctx.fillStyle = "#8A4A6A"; rr(180, 900, 720, 160, 60); ctx.fill(); ctx.fillStyle = "#A85A80"; rr(200, 880, 680, 70, 35); ctx.fill();
  cat(540, 880, 1.5, t, { peek: on(t, K.bessere - 0.2, 0.25) });
  ctx.fillStyle = "#1A1622"; ctx.fillRect(30, 470, 190, 590); ctx.strokeStyle = "#5A4A3E"; ctx.lineWidth = 14; ctx.strokeRect(30, 470, 190, 590);
  ctx.save(); ctx.beginPath(); ctx.rect(37, 477, 176, 576); ctx.clip(); head(150 + 14 * Math.sin(t * 0.8), 640, 1.15, t, { tired: 1 }); ctx.restore();
  const a = on(t, K.sechzehn - 0.1, 0.25); if (a > 0) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = "rgba(10,12,20,.85)"; rr(560, 660, 360, 100, 16); ctx.fill(); txt("16 STUNDEN", 740, 712, LG(68), "#AEEFFF", { ls: 3 }); ctx.restore(); }
}
function sceneHalluc(t) {
  room(t, "purple");
  ctx.save(); ctx.globalAlpha = 0.35; for (let i = 0; i < 12; i++) { ctx.strokeStyle = i % 2 ? "#8A5AD9" : "#5AD9B0"; ctx.lineWidth = 10; ctx.beginPath(); for (let y = -400; y < 1100; y += 20) { const x = 60 + i * 90 + Math.sin(y * 0.012 + t * 2.5 + i) * 30; y === -400 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); } ctx.restore();
  windowNight(150, 360, 240, 240, t, 0);
  const melt = clamp((t - K.l09) / 2); ctx.save(); ctx.translate(780, 450); ctx.transform(1, 0, 0.15 * Math.sin(t * 3), 1 + 0.25 * melt, 0, 0); led(-160, -70, 320, 140, "??:??", "#B07AFF"); ctx.restore();
  // shadow figures with eyes
  for (const [x0, y, s0, ph] of [[870, 760, 1.2, 0], [80, 700, 0.9, 2]]) { const a = on(t, K.dinge - 0.3 + ph * 0.1, 0.5) * (0.6 + 0.4 * Math.sin(t * 2 + ph)), lg = eio((t - K.gestalten + 0.1) / 0.3), s = s0 * (1 + 1.6 * lg), x = lerp(x0, 540, lg); ctx.save(); ctx.globalAlpha = Math.max(a, lg); ctx.fillStyle = "rgba(10,0,20,.85)"; ctx.beginPath(); ctx.ellipse(x, y, 90 * s, 260 * s, 0, 0, 7); ctx.fill(); circle(x, y - 270 * s, 60 * s); ctx.fill();
    ctx.fillStyle = "#FF3B5A"; ctx.shadowColor = "#FF3B5A"; ctx.shadowBlur = 20; circle(x - 20 * s, y - 275 * s, 8 * s); ctx.fill(); circle(x + 20 * s, y - 275 * s, 8 * s); ctx.fill(); ctx.restore(); }
  bed(t, { tired: 1, eyes: 1.35, cat: true });
  ctx.save(); ctx.globalAlpha = 0.5 * on(t, K.dinge, 0.4); cat(300 + Math.sin(t * 2) * 40, 520 + Math.cos(t * 1.7) * 30, 0.5, t, { z: false }); ctx.restore();
}
function sceneRecord(t) {
  BG("#1A1410", "#0C0806");
  const sp = eout((t - K.l10 + 0.06) / 0.7); ctx.save(); ctx.translate(540, 760); ctx.rotate((1 - sp) * Math.PI * 6); ctx.scale(lerp(0.05, 1, sp), lerp(0.05, 1, sp)); ctx.translate(-540, -760);
  ctx.fillStyle = "#E8DCC0"; ctx.fillRect(60, 300, 960, 900);
  const r = rng(3); ctx.fillStyle = "rgba(120,90,50,.08)"; for (let i = 0; i < 400; i++) ctx.fillRect(r() * W, r() * H, 3, 3);
  ctx.fillStyle = "#2A2218"; ctx.fillRect(120, 380, 840, 8); ctx.fillRect(120, 520, 840, 4);
  txt("DIE TAGESZEITUNG", 540, 450, LG(64), "#2A2218", { ls: 8 }); txt("1964", 860, 410, OS(22, 700), "#2A2218");
  const tw = clamp((t - K.l10 - 0.2) / 1.2), head1 = "SCHÜLER BLEIBT", head2 = "11 TAGE WACH";
  txt(head1.slice(0, Math.ceil(head1.length * tw)), 540, 610, LG(110), "#1A140C");
  txt(head2.slice(0, Math.ceil(head2.length * clamp((t - K.l10 - 0.9) / 1.0))), 540, 720, LG(110), "#B02A1A");
  // stylised photo box (generic silhouette, not a likeness)
  ctx.fillStyle = "#B8A888"; ctx.fillRect(160, 790, 360, 250); ctx.fillStyle = "#6A5A44"; circle(340, 880, 60); ctx.fill(); rr(250, 940, 180, 110, [60, 60, 0, 0]); ctx.fill(); ctx.fillStyle = "#4A3E30"; rr(285, 818, 110, 30, 14); ctx.fill();
  ctx.strokeStyle = "#2A2218"; ctx.lineWidth = 3; ctx.strokeRect(160, 790, 360, 250);
  for (let i = 0; i < 5; i++) { ctx.fillStyle = "rgba(42,34,24,.55)"; ctx.fillRect(560, 800 + i * 44, 360 - (i % 2) * 60, 14); }
  // calendar flipping to day 11
  const d = Math.min(11, 1 + Math.floor(clamp((t - K.elf + 0.9) / 1.0) * 10)); if (t > K.elf - 1.0) { const a = on(t, K.elf - 1.0, 0.2);
    ctx.save(); ctx.globalAlpha = a; ctx.translate(800, 1010); ctx.rotate(0.06); ctx.fillStyle = "#FFFFFF"; rr(-110, -110, 220, 220, 14); ctx.fill(); ctx.fillStyle = "#D93A3A"; rr(-110, -110, 220, 56, [14, 14, 0, 0]); ctx.fill();
    txt("TAG", 0, -82, LG(40), "#FFFFFF", { ls: 4 }); txt(String(d), 0, 30, LG(140), "#1A140C"); ctx.restore(); }
  ctx.restore();
}
function sceneAfter(t) {
  const sleepT = K.schlief - 0.2;
  if (t < sleepT) {
    BG("#2C3B60", "#16203C");
    const a1 = backOut((t - K.gereizt + 0.1) / 0.35), a2 = backOut((t - K.vergass + 0.1) / 0.35);
    if (t > K.gereizt - 0.1) { ctx.save(); ctx.translate(320, 680); ctx.scale(a1, a1); ctx.fillStyle = "#E9644A"; circle(0, 0, 130); ctx.fill(); ctx.strokeStyle = "#3A1A10"; ctx.lineWidth = 12; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-70, -40); ctx.lineTo(-20, -20); ctx.moveTo(70, -40); ctx.lineTo(20, -20); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 70, 40, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { const ph = (t * 1.6 + k * 0.5) % 1; ctx.strokeStyle = `rgba(255,255,255,${0.9 * Math.sin(ph * Math.PI)})`; ctx.lineWidth = 9; ctx.beginPath(); for (let j = 0; j <= 10; j++) { const yy = -120 - ph * 90 - j * 9, xx = s * (120 + j * 3) + Math.sin(j * 0.9 + t * 6) * 10; j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); } ctx.restore(); }
    if (t > K.vergass - 0.1) { ctx.save(); ctx.translate(760, 650); ctx.scale(a2, a2); ctx.fillStyle = "#FFFFFF"; circle(0, 0, 140); ctx.fill(); circle(-120, 150, 30); ctx.fill(); circle(-160, 200, 16); ctx.fill();
      for (let i = 0; i < 3; i++) { const fade = clamp(1 - (t - K.vergass - 0.3 - i * 0.25) / 0.4); txt("?", -60 + i * 60, 10, LG(130), `rgba(44,59,96,${fade})`); } ctx.restore(); }
  } else {
    const u = clamp((t - sleepT) / 2.2); room(t, u > 0.6 ? "day" : "night");
    windowNight(150, 360, 260, 260, t, clamp((u - 0.3) / 0.5));
    led(600, 380, 330, 150, fmtH(23 + 14 * eio(u)), "#2FBF6A");
    bed(t, { closed: true, cat: true });
    zzz(260, 700, 1.4, t);
    if (u > 0.95) { const a = backOut((t - sleepT - 2.1) / 0.4); ctx.save(); ctx.translate(540, 1000); ctx.scale(a, a); ctx.fillStyle = "#2FBF6A"; rr(-170, -40, 340, 80, 40); ctx.fill(); txt("WIEDER FIT", 0, 4, LG(56), "#FFFFFF", { ls: 3 }); ctx.restore(); }
  }
}
function sceneDark(t) {
  room(t, "dark");
  windowNight(150, 360, 260, 260, t, 0); ctx.fillStyle = "rgba(0,0,0,.5)"; ctx.fillRect(150, 360, 260, 260);
  led(600, 380, 330, 150, Math.floor(t * 2) % 2 ? "--:--" : "  :  ", "#FF3B30", 0.9);
  bed(t, { tired: 1, eyes: 1.2, cat: false });
  ctx.fillStyle = "rgba(0,0,0,.55)"; ctx.fillRect(-400, -400, W + 800, H + 800);
  // only the eyes glow
  ctx.save(); ctx.globalCompositeOperation = "screen"; for (const ex of [266, 294]) { const g = ctx.createRadialGradient(ex, 774, 2, ex, 774, 40); g.addColorStop(0, "rgba(255,255,255,.9)"); g.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = g; circle(ex, 774, 40); ctx.fill(); } ctx.restore();
}
function sceneTeil2(t) {
  room(t, "night"); windowNight(150, 360, 260, 260, t, 0); led(600, 380, 330, 150, "∞", "#FF3B30");
  bed(t, { tired: 1, eyes: 1.1 });
  ctx.fillStyle = "rgba(10,12,24,.55)"; ctx.fillRect(-400, -400, W + 800, H + 800);
}

const VEINS = (() => { const r = rng(55), a = []; for (let i = 0; i < 26; i++) { const side = i % 2 ? 1 : -1, ang = (r() - 0.5) * 1.6 + (side > 0 ? 0 : Math.PI); let x = Math.cos(ang) * 400, y = Math.sin(ang) * 200; const pts = [[x, y]]; for (let k = 0; k < 7; k++) { x += (-Math.cos(ang) * 40) + (r() - 0.5) * 50; y += (-Math.sin(ang) * 22) + (r() - 0.5) * 40; pts.push([x, y]); } a.push(pts); } return a; })();
function bigEye(t, o = {}) {
  const cx = 540, cy = 760, open = o.open ?? 1, red = o.red || 0;
  ctx.fillStyle = mixc("#E8B08E", "#5A2A2A", red * 0.6); ctx.fillRect(-400, -400, W + 800, H + 800);
  ctx.fillStyle = "rgba(90,40,60,.35)"; ctx.beginPath(); ctx.ellipse(cx, cy + 210, 470, 120, 0, 0, Math.PI); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy, 470, 290 * open, 0, 0, 7); ctx.clip();
  ctx.fillStyle = mixc("#FFF4EE", "#FFC8C0", 0.35 + 0.5 * red); ctx.fillRect(cx - 500, cy - 320, 1000, 640);
  ctx.strokeStyle = `rgba(200,30,40,${0.55 + 0.4 * red})`; ctx.lineCap = "round";
  for (const v of VEINS) { ctx.lineWidth = 5; ctx.beginPath(); v.forEach(([x, y], k) => k ? ctx.lineTo(cx + x, cy + y) : ctx.moveTo(cx + x, cy + y)); ctx.stroke(); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx + v[3][0], cy + v[3][1]); ctx.lineTo(cx + v[3][0] + 30, cy + v[3][1] - 25); ctx.stroke(); }
  const jx = Math.sin(t * 13) * 6 * (o.jitter ?? 1), jy = Math.cos(t * 11) * 4 * (o.jitter ?? 1), ix = cx + jx, iy = cy + jy;
  const g = ctx.createRadialGradient(ix, iy, 40, ix, iy, 170); g.addColorStop(0, "#C8A040"); g.addColorStop(0.45, "#5E8A4A"); g.addColorStop(1, "#2A4A2E"); ctx.fillStyle = g; circle(ix, iy, 170); ctx.fill();
  ctx.strokeStyle = "rgba(20,40,20,.35)"; ctx.lineWidth = 3; for (let i = 0; i < 48; i++) { const a = i / 48 * 6.283; ctx.beginPath(); ctx.moveTo(ix + Math.cos(a) * 70, iy + Math.sin(a) * 70); ctx.lineTo(ix + Math.cos(a + 0.05) * 165, iy + Math.sin(a + 0.05) * 165); ctx.stroke(); }
  ctx.strokeStyle = "#1A2A1A"; ctx.lineWidth = 8; circle(ix, iy, 170); ctx.stroke();
  const pr = (o.pupil ?? 62) + 6 * Math.sin(t * 3); ctx.fillStyle = "#050505"; circle(ix, iy, pr); ctx.fill();
  if (red > 0.3) { ctx.fillStyle = `rgba(255,40,40,${0.5 * red})`; circle(ix, iy, pr * 0.5); ctx.fill(); }
  ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.beginPath(); ctx.ellipse(ix - 55, iy - 60, 34, 24, -0.5, 0, 7); ctx.fill(); circle(ix + 50, iy + 45, 10); ctx.fill();
  ctx.restore();
  ctx.fillStyle = mixc("#D9987A", "#4A2020", red * 0.6);
  ctx.beginPath(); ctx.moveTo(cx - 520, cy - 400); ctx.lineTo(cx + 520, cy - 400); ctx.lineTo(cx + 520, cy); ctx.ellipse(cx, cy, 470, 290 * open, 0, 0, Math.PI, true); ctx.lineTo(cx - 520, cy); ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx - 520, cy + 400); ctx.lineTo(cx + 520, cy + 400); ctx.lineTo(cx + 520, cy); ctx.ellipse(cx, cy, 470, 290 * open, 0, 0, Math.PI, false); ctx.lineTo(cx - 520, cy); ctx.fill();
  ctx.strokeStyle = "#2A1410"; ctx.lineWidth = 7; ctx.lineCap = "round"; for (let i = 0; i < 22; i++) { const a = Math.PI + (i + 0.5) / 22 * Math.PI, x = cx + Math.cos(a) * 470, y = cy + Math.sin(a) * 290 * open; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * 34, y + Math.sin(a) * 50 - 10); ctx.stroke(); }
  ctx.strokeStyle = "rgba(60,20,30,.5)"; ctx.lineWidth = 10; ctx.beginPath(); ctx.ellipse(cx, cy, 470, 290 * open, 0, 0, 7); ctx.stroke();
}
function sceneEye(t) {
  const tw = t > 1.1 && t < 1.3 ? 0.82 : 1;   // eyelid twitch
  bigEye(t, { open: tw, pupil: lerp(90, 52, eout(t / 1.2)) });
}
function sceneEyeEnd(t) { bigEye(t, { red: on(t, K.l13 - 0.1, 0.6), pupil: lerp(52, 110, eout((t - K.teil) / 0.5)), jitter: 1.6 }); }
function sceneMontage(t) {
  const seg = Math.min(MONT.length - 1, Math.floor((t - MONT_T0) / MONT_D)), m = MONT[seg], lt = t - MONT_T0 - seg * MONT_D;
  ctx.save(); const z = 1.15 - 0.1 * lt / MONT_D; ctx.translate(540, 760); ctx.scale(z, z); ctx.translate(-540, -760);
  (SCENES[m[0]])(m[1] + lt); ctx.restore();
}
function sceneTease(t) {
  room(t, "purple"); ctx.fillStyle = "rgba(0,0,0,.45)"; ctx.fillRect(-400, -400, W + 800, H + 800);
  ctx.fillStyle = "#0A0612"; ctx.fillRect(340, 380, 400, 680); ctx.strokeStyle = "#3A2A4A"; ctx.lineWidth = 20; ctx.strokeRect(340, 380, 400, 680);
  const lunge = eio((t - K.passiert + 0.05) / 0.35), app = on(t, K.l00x + 0.2, 1.4), s = lerp(1, 4.2, lunge);
  ctx.save(); ctx.globalAlpha = app; ctx.translate(540, 780); ctx.scale(s, s); ctx.translate(-540, -780);
  ctx.fillStyle = "rgba(4,0,10,.95)"; ctx.beginPath(); ctx.ellipse(540, 860, 120, 300, 0, 0, 7); ctx.fill(); circle(540, 560, 80); ctx.fill();
  ctx.shadowColor = "#FF2A4A"; ctx.shadowBlur = 30; ctx.fillStyle = "#FF2A4A"; circle(512, 552, 10 + 4 * lunge); ctx.fill(); circle(568, 552, 10 + 4 * lunge); ctx.fill(); ctx.restore();
  if (t > K.dritten - 0.05) { const a = backOut((t - K.dritten + 0.05) / 0.3); ctx.save(); ctx.translate(540, 1000); ctx.rotate(-0.06); ctx.scale(a, a); ctx.fillStyle = "rgba(10,0,10,.85)"; rr(-170, -70, 340, 140, 14); ctx.fill(); ctx.strokeStyle = "#FF2A4A"; ctx.lineWidth = 6; rr(-170, -70, 340, 140, 14); ctx.stroke(); txt("TAG 3", 0, 6, LG(110), "#FF4A5A", { ls: 6, glow: "#FF2A4A", glowR: 20 }); ctx.restore(); }
}
// ---------------------------------------------------------------- overlays
function hudState(t) { let s = null; for (const h of HUD) if (t >= h[0]) s = h; return s; }
function hudChip(s, x, y, align, a, pop) {
  ctx.save(); ctx.globalAlpha = a; ctx.font = OS(30, 700); const w = ctx.measureText(s).width + 44; const x0 = align === "left" ? x : x - w;
  ctx.translate(x0 + w / 2, y); ctx.scale(pop, pop); ctx.translate(-(x0 + w / 2), -y);
  ctx.fillStyle = "rgba(12,14,22,.88)"; rr(x0, y - 30, w, 60, 8); ctx.fill(); txt(s, x0 + w / 2, y + 2, OS(30, 700), "#FFFFFF", { ls: 1 }); ctx.restore();
}
function hud(t) {
  const st = hudState(t); if (!st) return; const a = clamp((t - HUD[0][0]) / 0.2) * clamp((HUD_END - t) / 0.2); if (a <= 0) return;
  const pop = 1 + 0.15 * clamp(1 - (t - st[0]) / 0.25);
  hudChip(st[1], 130, 330, "left", a, 1); hudChip(st[2], 950, 330, "right", a, pop);
}
function timeCard(s, t, t0, d) {
  const u = t - t0; if (u < 0 || u > d) return; const a = clamp(u / 0.06) * clamp((d - u) / 0.15), sc = u < 0.12 ? lerp(2.6, 1, eout(u / 0.12)) : 1 + 0.025 * Math.sin((u - 0.12) * 14) * Math.exp(-(u - 0.12) * 4);
  ctx.save(); ctx.globalAlpha = a; ctx.translate(540, 560); ctx.scale(sc, sc); ctx.font = LG(120); ctx.letterSpacing = "4px"; const w = ctx.measureText(s).width + 90;
  ctx.fillStyle = "rgba(12,14,22,.92)"; rr(-w / 2, -80, w, 160, 14); ctx.fill(); ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 6; rr(-w / 2, -80, w, 160, 14); ctx.stroke();
  txt(s, 0, 6, LG(120), "#FFFFFF", { ls: 4 }); ctx.restore();
}
function blink(t) {   // eyelids for the micro-sleeps
  let c = 0; for (const [bt, d] of BLINKS) { const u = t - bt; if (u < 0 || u > d + 0.4) continue; c = Math.max(c, u < 0.18 ? eio(u / 0.18) : u < d ? 1 : 1 - eio((u - d) / 0.4)); }
  if (c <= 0) return; ctx.fillStyle = "#000"; const hgt = H / 2 * c; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, hgt * 0.9); ctx.quadraticCurveTo(W / 2, hgt * 1.15, 0, hgt * 0.9); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(W, H); ctx.lineTo(W, H - hgt * 0.9); ctx.quadraticCurveTo(W / 2, H - hgt * 1.15, 0, H - hgt * 0.9); ctx.fill();
}
function coverOverlay() {
  const g = ctx.createLinearGradient(0, 980, 0, 1920); g.addColorStop(0, "rgba(8,10,20,0)"); g.addColorStop(0.3, "rgba(8,10,20,.75)"); g.addColorStop(1, "rgba(8,10,20,.92)"); ctx.fillStyle = g; ctx.fillRect(0, 980, W, 940);
  txt("STELL DIR VOR, DU", 540, 1150, LG(110), "#FFFFFF", { ls: 4, stroke: 12, strokeColor: "#0A0C14" });
  txt("KANNST NIE WIEDER", 540, 1270, LG(110), "#FFFFFF", { ls: 4, stroke: 12, strokeColor: "#0A0C14" });
  ctx.save(); ctx.font = LG(260); ctx.letterSpacing = "6px"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round"; ctx.lineWidth = 18; ctx.strokeStyle = "#0A0C14"; ctx.strokeText("SCHLAFEN", 540, 1450);
  const tg = ctx.createLinearGradient(0, 1340, 0, 1560); tg.addColorStop(0, "#FFE27A"); tg.addColorStop(1, "#FF9F1C"); ctx.shadowColor = "#FF9F1C"; ctx.shadowBlur = 40; ctx.fillStyle = tg; ctx.fillText("SCHLAFEN", 540, 1450); ctx.restore();
  ctx.fillStyle = "rgba(12,14,22,.92)"; rr(300, 1600, 480, 76, 10); ctx.fill(); ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 4; rr(300, 1600, 480, 76, 10); ctx.stroke(); txt("TAG 1 BIS TAG 11", 540, 1640, OS(36, 700), "#FFFFFF", { ls: 3 });
}

function hookCounter(t) {
  if (t > K.l00x + 0.1) return; const a = clamp((K.l00x + 0.1 - t) / 0.15), n = (typeof COVER !== "undefined" && COVER) ? 264 : Math.floor(264 * eout(t / 1.65)), pop = 1 + 0.12 * Math.max(0, Math.sin(t * 22)) * (t < 1.65 ? 1 : 0);
  ctx.save(); ctx.globalAlpha = a; ctx.translate(540, 360); ctx.scale(pop, pop);
  ctx.fillStyle = "rgba(10,4,6,.82)"; rr(-300, -90, 600, 180, 22); ctx.fill(); ctx.strokeStyle = "#FF3B30"; ctx.lineWidth = 5; rr(-300, -90, 600, 180, 22); ctx.stroke();
  txt("WACH SEIT", 0, -52, OS(30, 700), "#FFB0A8", { ls: 6 }); txt(`${String(n).padStart(3, "0")} STUNDEN`, 0, 22, LG(118), "#FFFFFF", { ls: 4, glow: "#FF2A1A", glowR: 30 });
  ctx.restore();
}
function punch(t) { let p = 0; for (const kt of KEYS) { const d = t - kt; if (d < 0) break; if (d < 0.3) p = Math.max(p, d < 0.05 ? d / 0.05 : 1 - (d - 0.05) / 0.25); } return p; }
function glitchAmt(t, cam) { let g = 0; const din = t - SHOTS[cam.i].s; if (cam.i > 0 && din < 0.16) g = 1 - din / 0.16; for (const gt of GLITCHES) { const d = t - gt; if (d >= 0 && d < 0.22) g = Math.max(g, 1 - d / 0.22); } if (cam.v === "halluc") g = Math.max(g, 0.35 + 0.25 * Math.sin(t * 5)); if (cam.v === "montage") g = Math.max(g, 0.5); return g; }
const RC = document.createElement("canvas"); RC.width = W; RC.height = H; const RCX = RC.getContext("2d");
const CC = document.createElement("canvas"); CC.width = W; CC.height = H; const CCX = CC.getContext("2d");
function rgbSplit(g, t) {
  const dx = 4 + 22 * g, jy = Math.floor(t * 30) % 2 ? 3 : -3;
  for (const [c, cx, col] of [[RC, RCX, "#FF0000"], [CC, CCX, "#00FFFF"]]) { cx.globalCompositeOperation = "source-over"; cx.drawImage(MAIN.canvas, 0, 0); cx.globalCompositeOperation = "multiply"; cx.fillStyle = col; cx.fillRect(0, 0, W, H); }
  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = "lighter"; ctx.drawImage(RC, dx, jy); ctx.drawImage(CC, -dx, -jy); ctx.globalCompositeOperation = "source-over";
  if (g > 0.5) { const n = 5; for (let i = 0; i < n; i++) { const y = rnd(Math.floor(t * 20) * 7 + i) * H, h = 20 + rnd(i + Math.floor(t * 20)) * 60, o = (rnd(i * 3 + Math.floor(t * 20)) - 0.5) * 80 * g; ctx.drawImage(MAIN.canvas, 0, y, W, h, o, y, W, h); } }
}
function shockwaves(t) { for (const st of IMPACTS) { const d = t - st; if (d < 0 || d > 0.55) continue; const u = d / 0.55, r = 80 + 900 * eout(u); ctx.save(); ctx.strokeStyle = `rgba(255,255,255,${0.7 * (1 - u)})`; ctx.lineWidth = 18 * (1 - u) + 2; circle(540, 640, r); ctx.stroke(); ctx.restore(); } }
function sparks(t) { for (const C of CARDS) { const d = t - C.t; if (d < 0 || d > 0.6) continue; for (let i = 0; i < 26; i++) { const a = rnd(i * 7 + Math.round(C.t * 10)) * 6.283, sp = 400 + rnd(i + 3) * 700, x = 540 + Math.cos(a) * sp * d, y = 560 + Math.sin(a) * sp * d + 600 * d * d; ctx.fillStyle = `rgba(255,${200 + (i % 3) * 20},120,${1 - d / 0.6})`; circle(x, y, 5 + (i % 3) * 2); ctx.fill(); } } }
function leaks(t) { for (let i = 1; i < SHOTS.length; i++) { const d = t - SHOTS[i].s + 0.1; if (d < 0 || d > 0.45) continue; const u = d / 0.45, x = lerp(-400, 1500, u); ctx.save(); ctx.globalCompositeOperation = "screen"; const g = ctx.createLinearGradient(x - 300, 0, x + 300, H); const c = i % 2 ? "255,170,90" : "120,180,255"; g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(0.5, `rgba(${c},${0.45 * Math.sin(u * Math.PI)})`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); } }
function energy(t) {
  if (t < HUD[0][0] || t > HUD_END) return; let v = ENERGY[0][1], prev = v, last = -9; for (const [tt, val] of ENERGY) if (t >= tt) { prev = v; v = val; last = tt; }
  const cur = lerp(prev, v, eio((t - last) / 0.8)), a = clamp((t - HUD[0][0]) / 0.2) * clamp((HUD_END - t) / 0.2), low = cur < 25 ? 0.55 + 0.45 * Math.sin(t * 14) : 1;
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = "rgba(12,14,22,.85)"; rr(130, 378, 820, 34, 17); ctx.fill();
  const col = cur > 60 ? "#2FBF6A" : cur > 25 ? "#FFC93A" : "#FF3B30"; ctx.globalAlpha = a * low; ctx.fillStyle = col; rr(136, 384, Math.max(22, 808 * cur / 100), 22, 11); ctx.fill();
  ctx.globalAlpha = a; txt(`AKKU ${Math.round(cur)} %`, 540, 396, OS(20, 700), "#FFFFFF", { ls: 2, stroke: 4, strokeColor: "rgba(0,0,0,.6)" }); ctx.restore();
}
function heartVignette(t, v) { if (!["halluc", "dark", "tease", "eyeend", "eye"].includes(v)) return; const beat = Math.pow(Math.max(0, Math.sin(t * 7.5)), 6); const g = ctx.createRadialGradient(540, 760, 300, 540, 760, 1200); g.addColorStop(0, "rgba(120,0,10,0)"); g.addColorStop(1, `rgba(150,0,20,${0.35 + 0.35 * beat})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
function rewindFx(t) { const a0 = K.passiert + 0.35, a1 = K.l01 - 0.1; if (t < a0 || t > a1) return; const u = (t - a0) / (a1 - a0);
  ctx.fillStyle = `rgba(30,30,40,${0.5 + 0.4 * u})`; ctx.fillRect(0, 0, W, H); const f = Math.floor(t * 30);
  for (let i = 0; i < 40; i++) { const y = (rnd(f * 41 + i) * H), h = 2 + rnd(f + i * 3) * 6; ctx.fillStyle = `rgba(255,255,255,${0.15 + 0.35 * rnd(i + f)})`; ctx.fillRect(0, y, W, h); }
  ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.fillRect(0, ((t * 1400) % (H + 200)) - 100, W, 90);
  txt("◀◀", 200, 360, LG(110), "#FFFFFF", { glow: "#FFFFFF", glowR: 12 }); txt("ZURÜCK ZU TAG 1", 640, 362, LG(64), "#FFFFFF", { ls: 3 }); }
// ---------------------------------------------------------------- camera + render
// ---------------------------------------------------------------- camera + render
function shotIndex(t) { let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1].s) i++; return i; }
function camAt(t) {
  const i = shotIndex(t), A = SHOTS[i], B = SHOTS[i + 1], end = B ? B.s : DUR, u = clamp((t - A.s) / (end - A.s)), e = A.ease === "io" ? eio(u) : u;
  const fx = lerp(A.fx, A.fx1 ?? A.fx, e), fy = lerp(A.fy, A.fy1 ?? A.fy, e), k = lerp(A.k0, A.k1, e);
  const din = t - A.s, dout = end - t; let blur = 0, z = 1;
  if (i > 0 && din < 0.24) { const q = 1 - din / 0.24; blur = 16 * q * q; z = 1 + 0.07 * q * q; }
  if (B && dout < 0.12) { const q = 1 - dout / 0.12; blur = Math.max(blur, 9 * q); z *= 1 + 0.05 * q; }
  return { i, v: A.view, fx, fy, k: k * z, blur };
}
const SCENES = { eye: sceneEye, eyeend: sceneEyeEnd, montage: sceneMontage, tease: sceneTease, bed: sceneBed, list: sceneList, hook: sceneHook, prom: sceneProm, drive: sceneDrive, top: sceneTop, brain: sceneBrain, hunger: sceneHunger, cat: sceneCat, halluc: sceneHalluc, record: sceneRecord, after: sceneAfter, dark: sceneDark, teil2: sceneTeil2 };
function render(t) {
  const cam = camAt(t), v = cam.v;
  ctx = WCTX; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = "none"; ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "#10131E"; ctx.fillRect(0, 0, W, H);
  let sx = 0, sy = 0; for (const [st, d, amp] of SHAKES) { const [a, b] = shake(t, st, d, amp); sx += a; sy += b; }
  const wob = v === "halluc" ? Math.sin(t * 2.3) * 0.03 : v === "prom" ? Math.sin(t * 1.4) * 0.012 : Math.sin(t * 0.6) * 0.004;
  const nmj = t > K.ab + 1.1 && t < K.ab + 1.55 ? Math.sin((t - K.ab - 1.1) * 20) * 0.06 * (1 - (t - K.ab - 1.1) / 0.45) : 0;
  const kk = cam.k * (1 + 0.05 * punch(t));
  ctx.translate(540 + sx, 720 + sy); ctx.rotate(wob + nmj); ctx.scale(kk, kk); ctx.translate(-cam.fx, -cam.fy);
  (SCENES[v] || sceneBed)(t);
  ctx = MAIN; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
  let bl = cam.blur; if (v === "prom") bl += 3 * clamp((t - K.ganzen) / 0.6) * (0.5 + 0.5 * Math.sin(t * 2));
  ctx.filter = bl > 0.4 ? `blur(${bl.toFixed(1)}px)` : "none"; ctx.drawImage(WC, 0, 0); ctx.filter = "none";
  if (v === "prom" && t > K.ganzen) { ctx.globalAlpha = 0.3 * clamp((t - K.ganzen) / 0.5); ctx.drawImage(WC, 18 * Math.sin(t * 1.3), 6); ctx.globalAlpha = 1; }
  if (v === "halluc") { ctx.globalAlpha = 0.35; ctx.globalCompositeOperation = "screen"; ctx.drawImage(WC, 10 * Math.sin(t * 3), 0); ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1; }
  const ga = glitchAmt(t, cam); if (ga > 0.02) rgbSplit(ga, t);
  heartVignette(t, v); leaks(t); rewindFx(t);
  blink(t);
  shockwaves(t);
  for (const C of CARDS) timeCard(C.s, t, C.t, C.d);
  sparks(t);
  hud(t); energy(t); hookCounter(t);
  for (const L of LABELS) stamp(L.s, L.x, L.y, t, L.t, L.d, L.c, L.size || 110, L.rot ?? -0.08);
  if (v === "eyeend" && t > K.l13 - 0.1) { const p = backOut((t - SHOTS[cam.i].s - 0.05) / 0.45); ctx.save(); ctx.translate(540, 620); ctx.rotate(-0.08); ctx.scale(p, p);
    ctx.font = LG(200); ctx.letterSpacing = "6px"; const w = ctx.measureText("TEIL 2").width + 110; ctx.fillStyle = "rgba(14,10,4,.92)"; rr(-w / 2, -130, w, 260, 18); ctx.fill(); ctx.strokeStyle = "#E8B23A"; ctx.lineWidth = 10; rr(-w / 2, -130, w, 260, 18); ctx.stroke();
    txt("TEIL 2", 0, 10, LG(200), "#FFD23F", { ls: 6, glow: "#E8B23A", glowR: 30 }); ctx.restore(); }
  for (const [ft, fa] of FLASHES) if (t >= ft && t < ft + 0.16) { ctx.fillStyle = `rgba(255,255,255,${fa * (1 - (t - ft) / 0.16)})`; ctx.fillRect(0, 0, W, H); }
  if (typeof COVER !== "undefined" && COVER) coverOverlay();
  const vg = ctx.createRadialGradient(W / 2, H * 0.4, 380, W / 2, H * 0.4, 1250); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,10,.45)"); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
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
