// Folge 3 world: one canvas, everything is a function of t (scene-local seconds).
// K (anchors), SIMK (voice-time -> simulated seconds), REFS and DUR are injected by build_hf.py.
const W = 1080, H = 1920, GY = 1000, BX = 330, RX = 680, BEETLE_PX = 380;
const cv = document.getElementById("w-canvas");
const ctx = cv.getContext("2d");
const IMG = {};
const NAMES = ["ladybug", "beetle", "phone", "finger", "dog", "car", "whale", "cloud", "moon"];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, u) => a + (b - a) * u;
const eio = (u) => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
const eout = (u) => 1 - Math.pow(1 - clamp(u), 3);
const backOut = (u) => { u = clamp(u); const c = 1.7; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
const win = (t, a, b, fi = 0.25, fo = 0.25) => clamp((t - a) / fi) * (1 - clamp((t - (b - fo)) / fo));
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let x = Math.imul(seed ^ seed >>> 15, 1 | seed); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }

function simAt(t) {
  if (t <= SIMK[0][0]) return SIMK[0][1];
  for (let i = 0; i < SIMK.length - 1; i++) {
    const [ta, sa, mode] = SIMK[i], [tb, sb] = SIMK[i + 1];
    if (t <= tb) {
      const u = tb > ta ? (t - ta) / (tb - ta) : 1;
      if (mode === "lin") return lerp(sa, sb, u);
      const la = Math.log(Math.max(sa, 0.01)), lb = Math.log(Math.max(sb, 0.01));
      return Math.exp(lerp(la, lb, eio(u)));
    }
  }
  return SIMK[SIMK.length - 1][1];
}
const sizeCm = (sim) => 1 + sim;

function fmtTime(s) {
  s = Math.max(0, s);
  if (s < 3600) { const m = Math.floor(s / 60), ss = Math.floor(s % 60); return `${m}:${String(ss).padStart(2, "0")}`; }
  if (s < 86400) { const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = Math.floor(s % 60); return `${h}:${String(m).padStart(2, "0")}:${String(ss).padStart(2, "0")}`; }
  const d = Math.floor(s / 86400); return d === 1 ? "1 Tag" : `${d} Tage`;
}
function fmtSize(c) {
  const de = (v, d) => v.toLocaleString("de-DE", { maximumFractionDigits: d, minimumFractionDigits: 0 });
  if (c < 100) return `${de(c, c < 10 ? 1 : 0)} cm`;
  if (c < 1e5) return `${de(c / 100, c < 1000 ? 2 : (c < 10000 ? 1 : 0))} m`;
  return `${de(c / 1e5, c < 1e6 ? 2 : (c < 1e7 ? 1 : 0))} km`;
}

// ---------------------------------------------------------------- drawing helpers
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function label(text, x, y, size = 40, fill = "#FFFFFF", align = "center", alpha = 1, ink = false) {
  if (alpha <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alpha; ctx.font = `900 ${size}px Poppins`; ctx.textAlign = align; ctx.textBaseline = "middle";
  if (!ink) { ctx.lineJoin = "round"; ctx.lineWidth = size * 0.22; ctx.strokeStyle = "#0B1220"; ctx.strokeText(text, x, y); }
  ctx.fillStyle = ink ? "#14213D" : fill; ctx.fillText(text, x, y); ctx.restore();
}
function chip(text, x, y, size, bg, fg, alpha = 1, scale = 1) {
  if (alpha <= 0.01 || scale <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.font = `900 ${size}px Poppins`; const w = ctx.measureText(text).width + size * 1.2, h = size * 1.7;
  ctx.fillStyle = "rgba(0,0,0,.18)"; rr(-w / 2, -h / 2 + 8, w, h, h / 2); ctx.fill();
  ctx.fillStyle = bg; rr(-w / 2, -h / 2, w, h, h / 2); ctx.fill();
  ctx.fillStyle = fg; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(text, 0, 2); ctx.restore();
}
function img(name, cx, bottom, w, h, alpha = 1, rot = 0) {
  if (alpha <= 0.01 || w < 0.5) return;
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(cx, bottom - h / 2); if (rot) ctx.rotate(rot);
  ctx.drawImage(IMG[name], -w / 2, -h / 2, w, h); ctx.restore();
}
function person(cx, bottom, hpx, alpha = 1) {  // the yellow DU figure, hpx = total height
  if (alpha <= 0.01 || hpx < 2) return;
  const s = hpx / 172; ctx.save(); ctx.globalAlpha = alpha; ctx.translate(cx, bottom); ctx.scale(s, s);
  ctx.fillStyle = "rgba(0,0,0,.22)"; ctx.beginPath(); ctx.ellipse(0, -4, 40, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#FFD60A"; rr(-34, -100, 68, 96, 30); ctx.fill();
  ctx.fillStyle = "#FFD9B5"; ctx.beginPath(); ctx.arc(0, -132, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#5A3B22"; ctx.beginPath(); ctx.arc(0, -140, 30, Math.PI, 0); ctx.fill();
  ctx.fillStyle = "#1B1B1B"; ctx.beginPath(); ctx.arc(-10, -130, 4.5, 0, 7); ctx.arc(10, -130, 4.5, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -120, 12, 0.2 * Math.PI, 0.8 * Math.PI); ctx.strokeStyle = "#1B1B1B"; ctx.lineWidth = 5; ctx.stroke();
  ctx.restore();
}
function burj(cx, bottom, hpx, alpha = 1) {
  if (alpha <= 0.01 || hpx < 2) return;
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = "#8FA3B8";
  const tiers = [[0, 0.22, 0.13], [0.22, 0.42, 0.105], [0.42, 0.58, 0.08], [0.58, 0.72, 0.058], [0.72, 0.82, 0.04], [0.82, 0.88, 0.026]];
  for (const [a, b, w] of tiers) { ctx.fillRect(cx - (w * hpx) / 2, bottom - b * hpx, w * hpx, (b - a) * hpx + 1); }
  ctx.beginPath(); ctx.moveTo(cx - 0.006 * hpx, bottom - 0.88 * hpx); ctx.lineTo(cx, bottom - hpx); ctx.lineTo(cx + 0.006 * hpx, bottom - 0.88 * hpx); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.25)"; for (const [a, b, w] of tiers) ctx.fillRect(cx - (w * hpx) / 2, bottom - b * hpx, (w * hpx) * 0.3, (b - a) * hpx);
  ctx.restore();
}
function mountain(cx, bottom, hpx, alpha = 1) {
  if (alpha <= 0.01 || hpx < 2) return;
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.fillStyle = "#6E7F95"; ctx.beginPath(); ctx.moveTo(cx - hpx * 1.25, bottom); ctx.lineTo(cx - hpx * 0.18, bottom - hpx * 0.86);
  ctx.lineTo(cx, bottom - hpx); ctx.lineTo(cx + hpx * 0.32, bottom - hpx * 0.7); ctx.lineTo(cx + hpx * 1.4, bottom); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#F4F7FB"; ctx.beginPath(); ctx.moveTo(cx - hpx * 0.32, bottom - hpx * 0.74); ctx.lineTo(cx - hpx * 0.18, bottom - hpx * 0.86);
  ctx.lineTo(cx, bottom - hpx); ctx.lineTo(cx + hpx * 0.2, bottom - hpx * 0.8); ctx.lineTo(cx + hpx * 0.08, bottom - hpx * 0.76);
  ctx.lineTo(cx - hpx * 0.08, bottom - hpx * 0.8); ctx.lineTo(cx - hpx * 0.2, bottom - hpx * 0.72); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function titan(cx, bottom, hpx, alpha) {  // dashed record line + brown beetle
  if (alpha <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alpha; ctx.filter = "sepia(1) saturate(1.6) hue-rotate(-20deg) brightness(.75)";
  ctx.drawImage(IMG.beetle, cx - hpx / 2, bottom - hpx, hpx, hpx); ctx.filter = "none";
  ctx.setLineDash([18, 14]); ctx.strokeStyle = "#E5372C"; ctx.lineWidth = 7; ctx.beginPath();
  ctx.moveTo(120, bottom - hpx); ctx.lineTo(960, bottom - hpx); ctx.stroke(); ctx.restore();
}

// sky colour by visible height F (cm)
function skyColors(F) {
  const l = Math.log10(Math.max(F, 1));
  const top = l < 5 ? [191, 224, 240] : l < 6.5 ? mixc([191, 224, 240], [64, 120, 190], (l - 5) / 1.5) : mixc([64, 120, 190], [5, 8, 20], clamp((l - 6.5) / 0.8));
  const bot = l < 6 ? [214, 236, 246] : mixc([214, 236, 246], [40, 70, 130], clamp((l - 6) / 1.4));
  return [top, bot];
}
function mixc(a, b, u) { u = clamp(u); return a.map((v, i) => Math.round(lerp(v, b[i], u))); }
const css = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;

const STARS = (() => { const r = rng(7); return Array.from({ length: 140 }, () => [r() * W, r() * H * 0.62, r() * 2.2 + 0.6]); })();
function stars(alpha) { if (alpha <= 0.01) return; ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = "#FFFFFF"; for (const [x, y, r] of STARS) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); } ctx.restore(); }
const CLOUDS = (() => { const r = rng(3); return Array.from({ length: 9 }, () => [(r() - 0.4) * 9e5, 1.2e5 + r() * 2.2e5, 2.5e5 + r() * 2e5]); })();

// ---------------------------------------------------------------- world (ground view)
function drawWorld(t, sim) {
  const S = sizeCm(sim);
  const flash = t > K.flashIn && t < K.flashOut + 0.6;
  const endLoop = t > K.rewind2 + 0.35;
  const start = (t < K.groundIn && !flash) || endLoop;
  const F = Math.max(S * 1.6, start ? 3.2 : 0);
  const p = (GY - 420) / F;  // px per cm
  const [top, bot] = skyColors(F);
  const g = ctx.createLinearGradient(0, 0, 0, GY); g.addColorStop(0, css(top)); g.addColorStop(1, css(bot));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  stars(clamp((Math.log10(F) - 6.6) / 0.5));
  // clouds (1-3 km)
  const ca = clamp((Math.log10(F) - 4.9) / 0.4) * (1 - clamp((Math.log10(F) - 7.2) / 0.4));
  if (ca > 0.01) for (const [dx, alt, w] of CLOUDS) img("cloud", BX + dx * p, GY - alt * p, w * p, w * p * 0.65, ca * 0.95);
  // karman line
  const ka = win(t, K.karman - 0.3, K.moonIn + 0.3, 0.4, 0.3);
  if (ka > 0.01) {
    const y = GY - 1e7 * p;
    ctx.save(); ctx.globalAlpha = ka; ctx.setLineDash([22, 16]); ctx.strokeStyle = "#7FD4FF"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(60, y); ctx.lineTo(1020, y); ctx.stroke(); ctx.restore();
    label("Grenze zum Weltall · 100 km", 540, y - 46, 40, "#7FD4FF", "center", ka);
  }
  // finger at the start (beetle sits on the fingertip)
  const fa = flash ? 0 : (endLoop ? clamp((t - (K.rewind2 + 0.35)) / 0.3) : 1 - clamp((t - (K.groundIn - 0.5)) / 0.5));
  if (fa > 0.01) {
    const fh = 18 * p, fw = fh;  // emoji box ~ a hand of 18 cm; fingertip sits at (0.62 w, 0.04 h)
    const drop = endLoop ? 0 : clamp((t - (K.groundIn - 0.5)) / 0.5) * 500;
    img("finger", BX - 0.2 * fw, GY - 0.085 * fh + fh + drop, fw, fh, fa);
  }
  // ground
  const ga = endLoop ? 1 - clamp((t - (K.rewind2 + 0.35)) / 0.3) : (start ? clamp((t - (K.groundIn - 0.6)) / 0.6) : 1);
  const gl = Math.log10(F);
  const grass = gl < 6.2 ? "#7A9A55" : css(mixc([122, 154, 85], [70, 110, 160], (gl - 6.2) / 0.8));
  ctx.save(); ctx.globalAlpha = ga; ctx.fillStyle = grass; ctx.fillRect(0, GY, W, 34);
  ctx.fillStyle = gl < 6.2 ? "#8B7B65" : css(mixc([139, 123, 101], [32, 60, 110], (gl - 6.2) / 0.8)); ctx.fillRect(0, GY + 34, W, H - GY - 34); ctx.restore();
  // references
  for (const r of REFS) {
    const a = win(t, r.a, r.b, 0.3, 0.35);
    if (a <= 0.01) continue;
    const pop = backOut((t - r.a) / 0.45);
    const hpx = r.h * p, wpx = r.w * p;
    const x = r.x !== undefined ? r.x : RX;
    if (r.kind === "img") img(r.name, x, GY, wpx * pop, hpx * pop, a);
    else if (r.kind === "person") person(x, GY, hpx * pop, a);
    else if (r.kind === "burj") burj(x, GY, hpx * pop, a);
    else if (r.kind === "mountain") mountain(x, GY, hpx, a);
    else if (r.kind === "titan") titan(x, GY, hpx, a);
    const ly = Math.max(470, GY - Math.max(hpx, 0) * (r.kind === "mountain" ? 1 : pop) - 52);
    label(r.label, r.lx !== undefined ? r.lx : x, ly, 38, "#FFFFFF", "center", a);
  }
  // the ladybug
  const bh = S * p, wob = Math.sin(t * 5.3) * 0.03;
  img("ladybug", BX, GY + 2, bh * 1.06, bh, 1, wob);
}

// ---------------------------------------------------------------- moon view
function drawMoon(t, a) {
  if (a <= 0.01) return;
  ctx.save(); ctx.globalAlpha = a;
  const z = lerp(2.6, 1, eout((t - K.moonIn) / 0.9));
  ctx.fillStyle = "#04060F"; ctx.fillRect(0, 0, W, H); stars(1);
  ctx.translate(450, 760); ctx.scale(z, z); ctx.translate(-450, -760);
  const ex = 450, ey = 990, er = 34;
  ctx.fillStyle = "#2F7FD6"; ctx.beginPath(); ctx.arc(ex, ey, er, 0, 7); ctx.fill();
  ctx.fillStyle = "#4CAF6A"; ctx.beginPath(); ctx.ellipse(ex - 10, ey - 6, 12, 16, 0.4, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(ex + 14, ey + 10, 9, 7, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#E5372C"; ctx.fillRect(ex - 2, ey - er - 10, 4, 10);
  ctx.drawImage(IMG.moon, 450 - 50, 520 - 50, 100, 100);
  const d = clamp((t - (K.moonIn + 0.5)) / 1.6);
  ctx.setLineDash([10, 12]); ctx.strokeStyle = "#FFD60A"; ctx.lineWidth = 5; ctx.beginPath();
  ctx.moveTo(ex, ey - er - 14); ctx.lineTo(ex, lerp(ey - er - 14, 580, d)); ctx.stroke(); ctx.setLineDash([]);
  ctx.restore();
  label("Erde", 510, 990, 40, "#FFFFFF", "left", a);
  label("Mond", 520, 520, 40, "#FFFFFF", "left", a);
  label("384.400 km", 480, 690, 38, "#FFD60A", "left", a * clamp((t - (K.moonIn + 1.0)) / 0.3));
  const yrs = win(t, K.years - 0.1, K.moonOut + 0.3, 0.3, 0.3);
  chip("≈ 1.218 Jahre", 450, 820, 58, "#FFD60A", "#111111", a * yrs, backOut((t - K.years + 0.1) / 0.4));
}

// ---------------------------------------------------------------- inserts
function panel(a, s) {
  ctx.save(); ctx.globalAlpha = a * 0.55; ctx.fillStyle = "#0B1220"; ctx.fillRect(0, 0, W, H); ctx.restore();
  ctx.save(); ctx.globalAlpha = a; ctx.translate(540, 730); ctx.scale(s, s); ctx.translate(-540, -730);
  ctx.fillStyle = "rgba(0,0,0,.25)"; rr(80, 470, 920, 560, 44); ctx.fill();
  ctx.fillStyle = "#FFFFFF"; rr(80, 456, 920, 560, 44); ctx.fill(); ctx.restore();
}
function insBreath(t, a) {
  if (a <= 0.01) return;
  const s = lerp(0.85, 1, eout((t - K.breathIn) / 0.35));
  panel(a, s);
  ctx.save(); ctx.globalAlpha = a; ctx.translate(540, 730); ctx.scale(s, s); ctx.translate(-540, -730);
  const cx = 420, cy = 760, r = lerp(130, 210, eio((t - K.breathGrow) / 1.6));
  ctx.fillStyle = "#FDE7E7"; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
  const lack = clamp((t - K.breathLack) / 0.6);
  const rg = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
  rg.addColorStop(0, `rgba(90,20,30,${0.65 * lack})`); rg.addColorStop(Math.max(0.05, 1 - 125 / r), `rgba(90,20,30,${0.35 * lack})`); rg.addColorStop(1, "rgba(90,20,30,0)");
  ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
  ctx.strokeStyle = "#E23B3B"; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
  const N = 9;
  for (let i = 0; i < N; i++) {
    const ang = (i / N) * Math.PI * 2 + 0.3;
    const ox = cx + Math.cos(ang) * r, oy = cy + Math.sin(ang) * r;
    ctx.strokeStyle = "#C98282"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(ox, oy);
    ctx.lineTo(cx + Math.cos(ang) * r * 0.15, cy + Math.sin(ang) * r * 0.15); ctx.stroke();
    ctx.fillStyle = "#8C1D1D"; ctx.beginPath(); ctx.arc(ox, oy, 8, 0, 7); ctx.fill();
    for (let k = 0; k < 3; k++) {
      const ph = ((t * 0.9 + k / 3 + i * 0.37) % 1);
      const dist = ph * 125;
      const pa = (1 - clamp((dist - 95) / 30)) * a;
      const px = ox - Math.cos(ang) * dist, py = oy - Math.sin(ang) * dist;
      ctx.globalAlpha = pa; ctx.fillStyle = "#2F80ED"; ctx.beginPath(); ctx.arc(px, py, 9, 0, 7); ctx.fill(); ctx.globalAlpha = a;
    }
  }
  ctx.restore();
  label("Atemröhren", 790, 560, 42, "#FFFFFF", "center", a * clamp((t - K.breathIn - 0.2) / 0.3), true);
  chip("O₂", 790, 680, 46, "#2F80ED", "#FFFFFF", a, 1);
  label("kommt nicht", 790, 820, 42, "#FFFFFF", "center", a * lack, true);
  label("bis innen", 790, 875, 42, "#FFFFFF", "center", a * lack, true);
}
function cube(x, y, s, n, a) {  // iso cube made of n x n x n small cubes, front-bottom corner at (x,y)
  const c = s / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = n - 1; k >= 0; k--) {
    const ox = x + (i - j) * c * 0.87, oy = y - (i + j) * c * 0.5 - k * c;
    ctx.globalAlpha = a;
    ctx.fillStyle = "#E23B3B"; ctx.beginPath(); ctx.moveTo(ox, oy - c); ctx.lineTo(ox + c * 0.87, oy - c * 1.5); ctx.lineTo(ox, oy - c * 2); ctx.lineTo(ox - c * 0.87, oy - c * 1.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#B52B2B"; ctx.beginPath(); ctx.moveTo(ox, oy - c); ctx.lineTo(ox - c * 0.87, oy - c * 1.5); ctx.lineTo(ox - c * 0.87, oy - c * 0.5); ctx.lineTo(ox, oy); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#8C1D1D"; ctx.beginPath(); ctx.moveTo(ox, oy - c); ctx.lineTo(ox + c * 0.87, oy - c * 1.5); ctx.lineTo(ox + c * 0.87, oy - c * 0.5); ctx.lineTo(ox, oy); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 2; ctx.stroke();
  }
  ctx.globalAlpha = 1;
}
function insCube(t, a) {
  if (a <= 0.01) return;
  const s = lerp(0.85, 1, eout((t - K.cubeIn) / 0.35));
  panel(a, s);
  ctx.save(); ctx.translate(540, 730); ctx.scale(s, s); ctx.translate(-540, -730);
  const big = clamp((t - K.cube8) / 0.4), leg = clamp((t - K.cube4) / 0.4);
  cube(300, 985, lerp(80, 150, eout(big)), big > 0.02 ? 2 : 1, a);
  ctx.globalAlpha = a; ctx.fillStyle = "#3A4250";
  const q = lerp(80, 160, eout(leg));
  ctx.fillRect(720 - q / 2, 985 - q, q, q);
  if (leg > 0.02) { ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(720, 985 - q); ctx.lineTo(720, 985); ctx.moveTo(720 - q / 2, 985 - q / 2); ctx.lineTo(720 + q / 2, 985 - q / 2); ctx.stroke(); }
  ctx.restore(); ctx.globalAlpha = 1;
  label("Gewicht", 300, 520, 44, "#FFFFFF", "center", a, true);
  label("Beinkraft", 720, 520, 44, "#FFFFFF", "center", a, true);
  chip("× 8", 300, 605, 64, "#E5372C", "#FFFFFF", a * big, backOut((t - K.cube8) / 0.4));
  chip("× 4", 720, 605, 64, "#1FA65A", "#FFFFFF", a * leg, backOut((t - K.cube4) / 0.4));
}
function dragonfly(cx, cy, span, a, hue) {
  ctx.save(); ctx.globalAlpha = a; ctx.translate(cx, cy);
  const L = span * 0.72;
  ctx.fillStyle = hue === "old" ? "rgba(160,215,255,.55)" : "rgba(190,230,255,.6)"; ctx.strokeStyle = "#5B7FA6"; ctx.lineWidth = Math.max(1.5, span / 260);
  for (const [sx, sy, rot] of [[-1, -1, -0.12], [1, -1, 0.12], [-1, 1, 0.22], [1, 1, -0.22]]) {
    ctx.save(); ctx.rotate(sy * 0.05); ctx.beginPath(); ctx.ellipse(sx * span * 0.26, sy * span * 0.035 - span * 0.02, span * 0.25, span * 0.055, rot, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  ctx.fillStyle = hue === "old" ? "#2E8B7A" : "#3C6FB6"; rr(-span * 0.022, -span * 0.08, span * 0.044, span * 0.5, span * 0.02); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -span * 0.1, span * 0.04, 0, 7); ctx.fill();
  ctx.restore();
}
function insMega(t, a) {
  if (a <= 0.01) return;
  const s = lerp(0.85, 1, eout((t - K.megaIn) / 0.35));
  panel(a, s);
  ctx.save(); ctx.translate(540, 730); ctx.scale(s, s); ctx.translate(-540, -730);
  const sp = clamp((t - K.mega70) / 0.5);
  const big = lerp(300, 520, eout(sp));
  dragonfly(400, 650, big, a, "old");
  dragonfly(830, 650, 520 * 16 / 70, a * sp, "new");
  ctx.restore();
  chip("vor 300 Mio. Jahren", 540, 520, 40, "#14213D", "#FFFFFF", a * clamp((t - K.mega300) / 0.3), backOut((t - K.mega300) / 0.4));
  if (sp > 0.01) {
    ctx.save(); ctx.globalAlpha = a * sp; ctx.strokeStyle = "#E5372C"; ctx.lineWidth = 6; ctx.beginPath();
    ctx.moveTo(140, 790); ctx.lineTo(660, 790); ctx.moveTo(140, 770); ctx.lineTo(140, 810); ctx.moveTo(660, 770); ctx.lineTo(660, 810); ctx.stroke(); ctx.restore();
    label("70 cm", 255, 845, 56, "#FFFFFF", "center", a * sp, true);
    label("heute: 16 cm", 830, 720, 34, "#FFFFFF", "center", a * sp, true);
  }
  const o2 = clamp((t - K.megaO2) / 0.5);
  if (o2 > 0.01) {
    chip("damals ~35 % O₂", 330, 950, 38, "#2F80ED", "#FFFFFF", a * o2, backOut((t - K.megaO2) / 0.4));
    chip("heute 21 %", 730, 950, 38, "#5B6577", "#FFFFFF", a * o2, backOut((t - K.megaO2 - 0.15) / 0.4));
  }
}
function rewindFx(t, t0, a = 1) {
  const u = (t - t0) / 0.7;
  if (u < 0 || u > 1) return;
  const al = Math.sin(Math.PI * u) * a;
  ctx.save(); ctx.globalAlpha = al * 0.35; ctx.fillStyle = "#FFFFFF"; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = al; ctx.fillStyle = "#14213D";
  for (const dx of [0, 70]) { ctx.beginPath(); ctx.moveTo(470 + dx, 700); ctx.lineTo(540 + dx, 650); ctx.lineTo(540 + dx, 750); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}

// ---------------------------------------------------------------- frame
const hTime = document.getElementById("h-time"), hSize = document.getElementById("h-size"), hud = document.getElementById("hud");
function render(t) {
  const sim = simAt(t);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, W, H);
  const moonA = win(t, K.moonIn, K.moonOut, 0.5, 0.4);
  if (moonA < 0.999) drawWorld(t, sim);
  drawMoon(t, moonA);
  chip("VORSCHAU · 1 TAG", 450, 520, 40, "#E5372C", "#FFFFFF", win(t, K.flashIn + 0.2, K.flashOut, 0.2, 0.2), 1);
  rewindFx(t, K.rewind1);
  rewindFx(t, K.rewind2);
  insBreath(t, win(t, K.breathIn, K.breathOut, 0.3, 0.3));
  insCube(t, win(t, K.cubeIn, K.cubeOut, 0.3, 0.3));
  insMega(t, win(t, K.megaIn, K.megaOut, 0.3, 0.3));
  chip("Schick's weiter ➜", 450, 560, 56, "#FFFFFF", "#14213D", win(t, K.ctaIn, DUR + 1, 0.3, 0.1), backOut((t - K.ctaIn) / 0.45));
  hTime.textContent = fmtTime(sim);
  hSize.textContent = fmtSize(sizeCm(sim));
}

const loadImg = (n) => new Promise((res) => { const im = new Image(); im.onload = () => res(); im.onerror = () => res(); im.src = `assets/img/${n}.svg`; IMG[n] = im; });
Promise.all([...NAMES.map(loadImg), document.fonts.load("900 40px Poppins"), document.fonts.load("800 40px Poppins")]).then(() => {
  const tl = gsap.timeline({ paused: true });
  const st = { t: 0 };
  tl.fromTo(st, { t: 0 }, { t: DUR, duration: DUR, ease: "none", onUpdate: () => render(st.t) }, 0);
  render(0);
  window.__timelines["world"] = tl;
});
