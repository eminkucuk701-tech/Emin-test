// Folge 6 – Bau dir ein Herz. One canvas, every pixel is a function of t.
// Injected by build_hf.py: K (anchor times), SHOTS (camera framing per beat), LABELS, BEATS, PROGRESS, DUR.
const W = 1080, H = 1920;
const cv = document.getElementById("w-canvas");
const MAIN = cv.getContext("2d");
const WC = document.createElement("canvas"); WC.width = 1080; WC.height = 1920; const WCTX = WC.getContext("2d");
let ctx = MAIN;   // drawing target: the world layer is drawn off-screen, then composited (camera blur on fast moves)
window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {};
let markReady; window.__hf.buildReady["world"] = new Promise((r) => { markReady = r; });

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, u) => a + (b - a) * u;
const eio = (u) => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
const eout = (u) => 1 - Math.pow(1 - clamp(u), 3);
const backOut = (u) => { u = clamp(u); const c = 1.8; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
const on = (t, a, d = 0.35) => eout((t - a) / d);           // 0 -> 1 from time a
function rnd(i) { let x = (i | 0) ^ 0x9E3779B9; x = Math.imul(x ^ (x >>> 16), 0x85EBCA6B); x = Math.imul(x ^ (x >>> 13), 0xC2B2AE35); x ^= x >>> 16; return (x >>> 0) / 4294967296; }
const hash = (i) => rnd(i) * 2 - 1;
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let x = Math.imul(seed ^ seed >>> 15, 1 | seed); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
function shake(t, t0, d = 0.4, amp = 12) { const u = (t - t0) / d; if (u < 0 || u > 1) return [0, 0]; const f = Math.floor(t * 60), k = (1 - u) * amp; return [hash(f * 3 + 1) * k, hash(f * 5 + 2) * k]; }

// ---------------------------------------------------------------- geometry (heart space, origin = heart centre, front view, anatomical right = viewer left)
function cubic(p0, p1, p2, p3, n) { const out = []; for (let i = 0; i < n; i++) { const u = i / n, v = 1 - u; out.push([v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0], v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]]); } return out; }
function chain(start, segs, n) { let p = start, pts = []; for (const [a, b, c] of segs) { pts = pts.concat(cubic(p, a, b, c, n)); p = c; } return pts; }
const VENT = chain([-205, -95], [[[-250, 40], [-150, 230], [70, 322]], [[175, 255], [255, 110], [235, -70]], [[210, -150], [-170, -165], [-205, -95]]], 60);  // 180 pts
const RVC = chain([-178, -92], [[[-210, 30], [-120, 200], [28, 280]], [[-10, 175], [-42, 20], [-38, -112]], [[-90, -120], [-150, -112], [-178, -92]]], 40);
const LVC = chain([22, -116], [[[18, 10], [35, 160], [62, 238]], [[120, 200], [160, 80], [158, -82]], [[120, -122], [60, -126], [22, -116]]], 40);
const ONEC = chain([-178, -92], [[[-210, 30], [-120, 200], [62, 250]], [[150, 200], [190, 80], [180, -82]], [[100, -128], [-120, -128], [-178, -92]]], 40);
const SEPT = cubic([-12, -132], [-36, 10], [8, 180], [62, 300], 40).concat([[62, 300]]);
const ATR = { r: [-165, -168, 128, 100], l: [150, -172, 112, 88] };
// muscle sheet -> sack morph source: rectangle sampled with the same point count as VENT
const SHEET = (() => { const n = VENT.length, pts = [], w = 560, h = 150, per = 2 * (w + h); for (let i = 0; i < n; i++) { let d = (i / n) * per + w * 0.15; d %= per; let x, y; if (d < w) { x = -w / 2 + d; y = -h / 2; } else if (d < w + h) { x = w / 2; y = -h / 2 + (d - w); } else if (d < 2 * w + h) { x = w / 2 - (d - w - h); y = h / 2; } else { x = -w / 2; y = h / 2 - (d - 2 * w - h); } pts.push([x, y]); } return pts; })();

function polyPath(pts) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); }
function linePath(pts, upto = 1) { const n = Math.max(2, Math.floor(pts.length * clamp(upto))); ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < n; i++) ctx.lineTo(pts[i][0], pts[i][1]); }
function morph(a, b, u) { return a.map((p, i) => [lerp(p[0], b[i][0], u), lerp(p[1], b[i][1], u)]); }

// ---------------------------------------------------------------- beats
function pulse(t, b) { const d = t - b; if (d < -0.02 || d > 0.55) return 0; if (d < 0.11) return eout((d + 0.02) / 0.13); return 1 - eio((d - 0.11) / 0.42); }
function vbeat(t) { let c = 0; for (const b of BEATS) { if (b > t + 0.1) break; c = Math.max(c, pulse(t, b)); } return c; }
function abeat(t) { let c = 0; for (const b of BEATS) { if (b - 0.17 > t + 0.1) break; c = Math.max(c, pulse(t, b - 0.17)); } return c; }
function lastBeat(t) { let lb = -9; for (const b of BEATS) { if (b > t) break; lb = b; } return lb; }

// ---------------------------------------------------------------- text helpers
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function txt(s, x, y, size, color = "#FFFFFF", o = {}) {
  ctx.save(); ctx.globalAlpha = o.alpha ?? 1; ctx.font = `${o.weight || 900} ${size}px Poppins`; ctx.textAlign = o.align || "center"; ctx.textBaseline = "middle";
  if (o.glow) { ctx.shadowColor = o.glow; ctx.shadowBlur = o.glowR || 30; }
  if (o.stroke) { ctx.lineJoin = "round"; ctx.lineWidth = o.stroke; ctx.strokeStyle = o.strokeColor || "#000"; ctx.strokeText(s, x, y); }
  ctx.fillStyle = color; ctx.fillText(s, x, y); ctx.restore();
}
// extruded "3D" label that pops in, holds, then flies out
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
  ctx.globalAlpha = clamp(a) * 0.55; ctx.fillStyle = "#FFFFFF"; ctx.save(); ctx.beginPath(); ctx.rect(-2000, -size * 0.5, 4000, size * 0.32); ctx.clip(); ctx.fillText(s, 0, 0); ctx.restore();
  ctx.restore();
}
const COL = { cyan: ["#B8FBFF", "#22D3EE", "#0B5563"], pink: ["#FFC2D4", "#FF4D7E", "#6E0F2C"], gold: ["#FFF1A8", "#FFB800", "#6B4300"],
  lime: ["#E3FFB8", "#7CFF4D", "#245A0B"], white: ["#FFFFFF", "#D9E2F2", "#3A4560"], red: ["#FFB3B3", "#FF2D3A", "#5E0610"], blue: ["#C7DBFF", "#4D8BFF", "#0F2A66"] };

// ---------------------------------------------------------------- background: violet lab + hologram torso
const DUST = (() => { const r = rng(9), a = []; for (let i = 0; i < 70; i++) a.push([r() * W, r() * H, 2 + r() * 7, r() * 6.28, 0.2 + r() * 0.6]); return a; })();
function background(t, cam) {
  const g = ctx.createRadialGradient(W / 2, 760, 60, W / 2, 760, 1300);
  g.addColorStop(0, "#2A1150"); g.addColorStop(0.45, "#140A33"); g.addColorStop(1, "#05040F");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // perspective floor grid
  ctx.save(); ctx.strokeStyle = "rgba(120,90,255,.10)"; ctx.lineWidth = 2;
  for (let i = -10; i <= 10; i++) { ctx.beginPath(); ctx.moveTo(W / 2 + i * 40, 1180); ctx.lineTo(W / 2 + i * 260, H); ctx.stroke(); }
  for (let j = 0; j < 9; j++) { const y = 1180 + Math.pow(j / 8, 1.8) * 740 + ((t * 30) % 40) * (j / 8); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.restore();
  // hologram torso + ribs, moves with the camera (parallax)
  ctx.save(); ctx.translate(cam.x, cam.y); ctx.scale(cam.k * 0.9, cam.k * 0.9); ctx.translate(-30, 40);
  ctx.globalAlpha = 0.16 + 0.1 * (cam.torso || 0); ctx.strokeStyle = "#7CE7FF"; ctx.lineWidth = 3 / cam.k;
  ctx.beginPath(); ctx.moveTo(-120, -720); ctx.bezierCurveTo(-130, -620, -420, -620, -470, -520); ctx.bezierCurveTo(-520, -300, -470, 200, -420, 700); ctx.moveTo(120, -720); ctx.bezierCurveTo(130, -620, 420, -620, 470, -520); ctx.bezierCurveTo(520, -300, 470, 200, 420, 700); ctx.stroke();
  for (let k = 0; k < 7; k++) { const y = -470 + k * 105; ctx.beginPath(); ctx.moveTo(-20, y); ctx.bezierCurveTo(-200, y - 40, -380, y + 10, -400, y + 90); ctx.moveTo(20, y); ctx.bezierCurveTo(200, y - 40, 380, y + 10, 400, y + 90); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(0, -520); ctx.lineTo(0, 260); ctx.lineWidth = 10 / cam.k; ctx.stroke();
  ctx.restore();
  // floating blood cells (bokeh)
  ctx.save();
  for (const [x, y, r, p, a] of DUST) { const yy = (y - t * 22 * a + 2000) % H, xx = x + Math.sin(t * 0.6 + p) * 20; ctx.globalAlpha = 0.18 * a; ctx.fillStyle = "#FF5C8A"; ctx.beginPath(); ctx.arc(xx, yy, r, 0, 7); ctx.fill(); }
  ctx.restore();
}

// ---------------------------------------------------------------- heart drawing
function shade(pts, t, o = {}) {   // glossy muscle fill for a closed polygon
  ctx.save();
  polyPath(pts);
  const g = ctx.createRadialGradient(-90, -130, 20, -20, 40, 520);
  const sat = o.pale ?? 0;
  g.addColorStop(0, sat > 0 ? `rgb(${Math.round(lerp(255, 225, sat))},${Math.round(lerp(122, 190, sat))},${Math.round(lerp(140, 196, sat))})` : "#FF7A8C");
  g.addColorStop(0.45, sat > 0 ? `rgb(${Math.round(lerp(220, 170, sat))},${Math.round(lerp(42, 120, sat))},${Math.round(lerp(72, 130, sat))})` : "#DC2B4B");
  g.addColorStop(1, sat > 0 ? `rgb(${Math.round(lerp(110, 90, sat))},${Math.round(lerp(14, 70, sat))},${Math.round(lerp(40, 80, sat))})` : "#6E0C24");
  ctx.shadowColor = "rgba(255,40,90,.55)"; ctx.shadowBlur = 70; ctx.fillStyle = g; ctx.fill();
  ctx.shadowBlur = 0; ctx.clip();
  // muscle fibres
  ctx.strokeStyle = "rgba(255,210,220,.10)"; ctx.lineWidth = 3;
  for (let k = -14; k < 16; k++) { ctx.beginPath(); for (let s = -1; s <= 1.001; s += 0.05) { const x = s * 360, y = k * 26 + Math.sin(s * 3 + k) * 14 + x * 0.42; if (s === -1) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.stroke(); }
  // edge darkening + specular
  ctx.lineWidth = 60; ctx.strokeStyle = "rgba(40,0,15,.35)"; ctx.filter = "blur(18px)"; polyPath(pts); ctx.stroke(); ctx.filter = "none";
  const sp = ctx.createRadialGradient(-100, -70, 5, -100, -70, 150); sp.addColorStop(0, "rgba(255,255,255,.45)"); sp.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = sp; ctx.save(); ctx.translate(-100, -70); ctx.rotate(-0.6); ctx.scale(0.55, 1); ctx.translate(100, 70); ctx.fillRect(-300, -300, 400, 460); ctx.restore();
  ctx.restore();
  ctx.save(); polyPath(pts); ctx.lineWidth = 4; ctx.strokeStyle = "rgba(255,190,220,.35)"; ctx.stroke(); ctx.restore();   // rim
}
function atriumPath(a, c) { const [x, y, rx, ry] = a, s = 1 - 0.1 * c; ctx.beginPath(); ctx.ellipse(x, y + 8 * c, rx * s, ry * s, 0, 0, 7); }
function bloodFill(pts, col, t, seed, clipOnly) {
  ctx.save(); polyPath(pts);
  const g = ctx.createLinearGradient(0, -150, 0, 300);
  if (col === "blue") { g.addColorStop(0, "#5B7CFF"); g.addColorStop(1, "#1C2A8C"); }
  else if (col === "mix") { g.addColorStop(0, "#B44BD8"); g.addColorStop(1, "#4A1670"); }
  else { g.addColorStop(0, "#FF3D55"); g.addColorStop(1, "#8C0A22"); }
  ctx.fillStyle = g; ctx.fill(); ctx.clip();
  // cells drifting
  const r = rng(seed); ctx.globalAlpha = 0.55;
  for (let i = 0; i < 40; i++) { const x0 = r() * 460 - 230, y0 = r() * 480 - 160, sp = 20 + r() * 40, ph = r() * 6.28; const x = x0 + Math.sin(t * 1.3 + ph) * 18, y = ((y0 - t * sp + 600) % 480) - 160;
    ctx.fillStyle = col === "blue" ? "#9DB4FF" : col === "mix" ? "#E3A3FF" : "#FF9AAA"; ctx.beginPath(); ctx.ellipse(x, y, 9, 6, ph, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
  ctx.lineWidth = 26; ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.filter = "blur(10px)"; polyPath(pts); ctx.stroke(); ctx.filter = "none";
  ctx.restore();
}
function valveIcon(x, y, ang, open, s = 1, stub = true) {   // tube mouth with two pearly leaflets; open = folded up, closed = meeting in a V
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  if (stub) { const g = ctx.createLinearGradient(-52, 0, 52, 0); g.addColorStop(0, "#7A0F25"); g.addColorStop(0.35, "#E0405C"); g.addColorStop(1, "#5E0A1C");
    ctx.fillStyle = g; rr(-52, -96, 104, 104, 22); ctx.fill(); ctx.fillStyle = "#2A0410"; ctx.beginPath(); ctx.ellipse(0, -96, 44, 14, 0, 0, 7); ctx.fill(); }
  ctx.fillStyle = "#3A0712"; rr(-46, -10, 92, 20, 10); ctx.fill();
  const u = open ? 1 : 0;
  for (const sd of [-1, 1]) {
    ctx.save(); ctx.translate(sd * 44, 0); ctx.rotate(sd * lerp(-0.3, 1.45, u));
    const g = ctx.createLinearGradient(0, -14, 0, 14); g.addColorStop(0, "#FFFDF6"); g.addColorStop(1, "#D4BFA6");
    ctx.fillStyle = g; ctx.strokeStyle = "#7A5A48"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -9); ctx.quadraticCurveTo(-sd * 30, -18, -sd * 46, -4); ctx.quadraticCurveTo(-sd * 30, 12, 0, 9); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}
function tube(pts, w, c0, c1, grow = 1, flow = null, t = 0) {
  ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
  linePath(pts, grow); ctx.lineWidth = w + 10; ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.stroke();
  linePath(pts, grow); ctx.lineWidth = w; ctx.strokeStyle = c0; ctx.stroke();
  linePath(pts, grow); ctx.lineWidth = w * 0.45; ctx.strokeStyle = c1; ctx.stroke();
  if (flow) { linePath(pts, grow); ctx.setLineDash([18, 34]); ctx.lineDashOffset = -t * 160; ctx.lineWidth = w * 0.25; ctx.strokeStyle = flow; ctx.stroke(); }
  ctx.restore();
}
const AORTA = cubic([28, -140], [24, -300], [90, -390], [190, -360], 30).concat(cubic([190, -360], [260, -340], [262, -250], [250, -170], 20));
const PULM = cubic([-46, -135], [-60, -250], [-120, -310], [-220, -320], 30);
const PULM2 = cubic([-90, -270], [-40, -330], [30, -330], [80, -300], 20);
const CAVA = cubic([-215, -420], [-218, -330], [-210, -270], [-195, -225], 24);
const COR = [ // coronary paths (left main + LAD + circumflex, right coronary, branches)
  { p: cubic([8, -132], [-12, -60], [8, 120], [62, 300], 40), w: 14, d: 0 },
  { p: cubic([20, -128], [100, -140], [190, -110], [236, 10], 30), w: 12, d: 0.15 },
  { p: cubic([-26, -128], [-120, -140], [-220, -60], [-170, 170], 34), w: 12, d: 0.1 },
  { p: cubic([0, 20], [60, 40], [120, 80], [150, 170], 20), w: 7, d: 0.45 },
  { p: cubic([-200, 0], [-140, 40], [-80, 90], [-40, 190], 20), w: 7, d: 0.5 },
  { p: cubic([180, -60], [190, 40], [160, 140], [120, 230], 20), w: 7, d: 0.55 },
  { p: cubic([-10, -40], [-80, -20], [-130, 30], [-150, 90], 16), w: 6, d: 0.6 },
];
const LUNGL = chain([-300, -430], [[[-420, -420], [-600, 0], [-590, 330]], [[-580, 440], [-420, 470], [-300, 420]], [[-250, 400], [-300, 220], [-262, 120]], [[-232, 20], [-250, -150], [-300, -430]]], 30);
const LUNGR = LUNGL.map(([x, y]) => [-x + 50, y]);
function lung(pts, t, side) {
  const br = 1 + 0.03 * Math.sin(t * 2.2);
  ctx.save(); ctx.scale(br, br); polyPath(pts);
  const g = ctx.createRadialGradient(side * 380, -50, 20, side * 380, 0, 420); g.addColorStop(0, "#FFC1D1"); g.addColorStop(0.6, "#F07AA0"); g.addColorStop(1, "#7A2148");
  ctx.fillStyle = g; ctx.shadowColor = "rgba(255,120,170,.4)"; ctx.shadowBlur = 40; ctx.fill(); ctx.shadowBlur = 0; ctx.clip();
  const r = rng(side > 0 ? 3 : 4); ctx.fillStyle = "rgba(120,20,60,.18)"; for (let i = 0; i < 140; i++) { ctx.beginPath(); ctx.arc(r() * 700 - 350 + side * 200, r() * 760 - 340, 6 + r() * 14, 0, 7); ctx.fill(); }
  ctx.restore();
}

// ---------------------------------------------------------------- ECG strip + HUD (canvas)
function ecgVal(tt) {
  if (tt < K.sinus) return 0;
  if (tt > K.verstopft && tt < K.recover) { return 0.35 * Math.sin(tt * 37) + 0.25 * Math.sin(tt * 23 + 1) + 0.18 * hash(Math.floor(tt * 50)); }
  const b = lastBeat(tt + 0.02), d = tt - b + 0.02;
  if (b < 0) return 0;
  const P = 0.12 * Math.exp(-Math.pow((d + 0.15) / 0.035, 2)), Q = -0.12 * Math.exp(-Math.pow((d - 0.0) / 0.012, 2));
  const R = 1.0 * Math.exp(-Math.pow((d - 0.025) / 0.012, 2)), S = -0.25 * Math.exp(-Math.pow((d - 0.05) / 0.012, 2)), T = 0.22 * Math.exp(-Math.pow((d - 0.28) / 0.05, 2));
  return P + Q + R + S + T;
}
function ecgStrip(t, a) {
  if (a <= 0.01) return;
  const x0 = 140, x1 = 760, y = 452, hgt = 52;
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = "rgba(4,10,18,.72)"; rr(x0 - 20, y - 52, x1 - x0 + 40, 104, 22); ctx.fill();
  ctx.strokeStyle = "rgba(124,255,180,.15)"; ctx.lineWidth = 1; for (let gx = x0; gx <= x1; gx += 31) { ctx.beginPath(); ctx.moveTo(gx, y - 42); ctx.lineTo(gx, y + 42); ctx.stroke(); }
  const flat = t > K.taktfehlt && t < K.sinus;
  ctx.strokeStyle = flat ? "#FF4D5E" : "#7CFFB2"; ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 16; ctx.lineWidth = 4; ctx.beginPath();
  const span = 2.4;
  for (let i = 0; i <= 120; i++) { const u = i / 120, tt = t - span + u * span, v = ecgVal(tt); const px = lerp(x0, x1, u), py = y - v * hgt * 0.8; if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
  ctx.stroke(); ctx.shadowBlur = 0;
  ctx.fillStyle = flat ? "#FF4D5E" : "#7CFFB2"; ctx.beginPath(); ctx.arc(x1, y - ecgVal(t) * hgt * 0.8, 6, 0, 7); ctx.fill();
  const bpm = flat ? "– –" : (t > K.verstopft && t < K.recover ? "???" : "70");
  txt(`♥ ${bpm}`, x1 - 6, y - 32, 22, flat ? "#FF4D5E" : "#7CFFB2", { align: "right", weight: 800 });
  ctx.restore();
}
function hud(t) {
  const a = on(t, K.minute - 0.1, 0.35); if (a <= 0.01) return;
  let p = 0, lastT = -9; for (const [pt, val] of PROGRESS) if (t >= pt) { p = val; lastT = pt; }
  let prev = 0; for (const [pt, val] of PROGRESS) if (pt < lastT) prev = val;
  const shown = lerp(prev, p, eout((t - lastT) / 0.5));
  let part = 0; for (const [pt, n] of PARTS) if (t >= pt) part = n;
  const done = t >= K.glueck;
  const remain = Math.max(0, 60 - ((done ? K.glueck : t) - K.minute));
  const pop = backOut((t - K.minute + 0.1) / 0.4);
  ctx.save(); ctx.globalAlpha = a; ctx.translate(450, 333); ctx.scale(pop, pop); ctx.translate(-450, -333);
  ctx.fillStyle = "rgba(6,8,22,.82)"; rr(120, 294, 660, 78, 39); ctx.fill();
  ctx.strokeStyle = done ? "rgba(124,255,77,.7)" : "rgba(124,231,255,.35)"; ctx.lineWidth = 2; rr(120, 294, 660, 78, 39); ctx.stroke();
  // stopwatch
  const low = remain < 10 && !done, tick = (t * 2) % 1 < 0.5;
  const col = done ? "#7CFF4D" : low && tick ? "#FF4D5E" : "#FFFFFF";
  ctx.save(); ctx.translate(166, 334); ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 2, 20, 0, 7); ctx.stroke();
  ctx.fillStyle = col; ctx.fillRect(-5, -26, 10, 7); ctx.rotate(-Math.PI / 2 + (remain / 60) * 2 * Math.PI); ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(13, 2); ctx.stroke(); ctx.restore();
  const mm = Math.floor(remain / 60), ss = Math.floor(remain % 60);
  txt(`${mm}:${String(ss).padStart(2, "0")}`, 200, 334, 38, col, { align: "left", weight: 900 });
  // progress bar
  const bx = 318, bw = 280; ctx.fillStyle = "rgba(255,255,255,.12)"; rr(bx, 322, bw, 22, 11); ctx.fill();
  const g = ctx.createLinearGradient(bx, 0, bx + bw, 0); g.addColorStop(0, "#FF4D7E"); g.addColorStop(1, "#FFB800");
  ctx.fillStyle = g; rr(bx, 322, Math.max(22, bw * shown / 100), 22, 11); ctx.fill();
  const flash = clamp(1 - (t - lastT) / 0.45);
  if (flash > 0) { ctx.globalAlpha = a * flash; ctx.shadowColor = "#FFD60A"; ctx.shadowBlur = 30; ctx.fillStyle = "#FFF3B0"; rr(bx, 322, bw * shown / 100, 22, 11); ctx.fill(); ctx.shadowBlur = 0; ctx.globalAlpha = a;
    txt(`+${Math.round(p - prev)} %`, bx + bw * shown / 100, 300 - 30 * (1 - flash), 28, "#FFD60A", { alpha: flash, stroke: 6, strokeColor: "#000" }); }
  txt(part ? `TEIL ${part}/8` : "TEIL 0/8", 760, 334, 28, part === 6 ? "#FF4D5E" : done ? "#7CFF4D" : "#7CE7FF", { align: "right", weight: 900 });
  ctx.restore();
}
// ---------------------------------------------------------------- the heart at time t (in heart space)
function heart(t) {
  const c = vbeat(t), ca = abeat(t);
  const exterior = t >= K.exterior;
  const hasAtria = t >= K.vorkammern - 0.1, atrA = backOut((t - K.vorkammern + 0.1) / 0.5);
  const hasSept = t >= K.wand - 0.15, septG = eio((t - K.wand + 0.15) / 0.6);
  const hunger = t > K.verhungert - 0.2 && t < K.adern + 1.2 ? clamp((t - K.verhungert + 0.2) / 0.5) * (1 - clamp((t - K.adern - 0.2) / 1.0)) : 0;
  // morph from flat muscle sheet into the sack
  const mu = eio((t - K.roll) / 1.6);
  let outline = mu < 1 ? morph(SHEET, VENT, mu) : VENT;
  const sx = 1 - 0.075 * c, sy = 1 - 0.05 * c;
  outline = outline.map(([x, y]) => [x * sx, (y + 100) * sy - 100]);
  const cav = (pts) => pts.map(([x, y]) => [x * sx, (y + 100) * sy - 100]);
  // lungs behind
  if (t >= K.lunge - 0.2) { const la = eout((t - K.lunge + 0.2) / 0.5); ctx.save(); ctx.globalAlpha = la; ctx.translate(-40 * (1 - la), 0); lung(LUNGL, t, -1); ctx.restore(); ctx.save(); ctx.globalAlpha = la; ctx.translate(40 * (1 - la), 0); lung(LUNGR, t, 1); ctx.restore(); }
  // great vessels behind the heart
  if (t >= K.anschliessen - 0.1) {
    const g = eio((t - K.anschliessen + 0.1) / 0.9);
    tube(CAVA, 54, "#3456D8", "#6C8BFF", g, "rgba(200,215,255,.6)", t);
    tube(PULM, 58, "#3B5BE0", "#7A96FF", g, "rgba(200,215,255,.6)", t); tube(PULM2, 40, "#3B5BE0", "#7A96FF", clamp(g * 1.4 - 0.4), null, t);
    tube(AORTA, 70, "#D41A3A", "#FF6B80", g, "rgba(255,220,225,.7)", t);
  }
  // atria
  if (hasAtria) {
    ctx.save(); ctx.translate(0, 0); const s = atrA; ctx.scale(1, 1);
    for (const key of ["l", "r"]) { const A = ATR[key]; ctx.save(); ctx.translate(A[0], A[1]); ctx.scale(s, s); ctx.translate(-A[0], -A[1]);
      atriumPath(A, ca); const g = ctx.createRadialGradient(A[0] - 30, A[1] - 30, 10, A[0], A[1], A[2] * 1.3); g.addColorStop(0, "#FF8FA0"); g.addColorStop(1, "#8A1230");
      ctx.fillStyle = g; ctx.shadowColor = "rgba(255,40,90,.45)"; ctx.shadowBlur = 40; ctx.fill(); ctx.shadowBlur = 0;
      if (!exterior) { atriumPath([A[0], A[1] + 6, A[2] - 24, A[3] - 22], ca); const bg = ctx.createLinearGradient(0, A[1] - 60, 0, A[1] + 60); if (key === "r") { bg.addColorStop(0, "#5B7CFF"); bg.addColorStop(1, "#1C2A8C"); } else { bg.addColorStop(0, "#FF3D55"); bg.addColorStop(1, "#8C0A22"); } ctx.fillStyle = bg; ctx.fill(); }
      ctx.restore(); }
    ctx.restore();
  }
  // ventricles
  shade(outline, t, { pale: hunger * 0.85 });
  if (!exterior && mu >= 1) {
    if (!hasSept || septG < 1) bloodFill(cav(ONEC), t < K.lungeW - 0.1 ? "red" : "mix", t, 11);
    if (hasSept) {
      ctx.save(); ctx.globalAlpha = septG; bloodFill(cav(RVC), "blue", t, 12); bloodFill(cav(LVC), "red", t, 13); ctx.restore();
      // septum wall growing
      ctx.save(); const sp = cav(SEPT); linePath(sp, septG); ctx.lineCap = "round"; ctx.lineWidth = 46; ctx.strokeStyle = "#C3223F"; ctx.stroke(); linePath(sp, septG); ctx.lineWidth = 14; ctx.strokeStyle = "rgba(255,150,170,.5)"; ctx.stroke(); ctx.restore();
    }
  }
  if (exterior) {   // groove + surface vessels
    ctx.save(); const sp = cav(SEPT); linePath(sp, 1); ctx.lineWidth = 10; ctx.strokeStyle = "rgba(90,10,30,.45)"; ctx.stroke(); ctx.restore();
    if (t >= K.adern - 0.1) {
      for (let i = 0; i < COR.length; i++) {
        const C = COR[i], g = eio((t - K.adern + 0.1 - C.d) / 0.8); if (g <= 0) continue;
        const pts = cav(C.p);
        ctx.save(); ctx.lineCap = "round"; ctx.shadowColor = "rgba(255,180,60,.8)"; ctx.shadowBlur = 18;
        linePath(pts, g); ctx.lineWidth = C.w + 6; ctx.strokeStyle = "#6E1A10"; ctx.stroke();
        linePath(pts, g); ctx.lineWidth = C.w; ctx.strokeStyle = "#FF8A3D"; ctx.stroke(); ctx.shadowBlur = 0;
        linePath(pts, g); ctx.lineWidth = C.w * 0.35; ctx.strokeStyle = "#FFE0A0"; ctx.stroke();
        if (i < 3) { linePath(pts, g); ctx.setLineDash([10, 26]); ctx.lineDashOffset = -t * 120; ctx.lineWidth = C.w * 0.4; ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.stroke(); }
        ctx.restore();
      }
      // infarct: clot on the LAD, tissue below turns dark
      const inf = t > K.verstopft - 0.05 && t < K.recover + 0.6 ? clamp((t - K.verstopft + 0.05) / 0.4) * (1 - clamp((t - K.recover) / 0.6)) : 0;
      if (inf > 0) {
        const [cx, cy] = cav([[14, 70]])[0];
        ctx.save(); polyPath(outline); ctx.clip();
        const g = ctx.createRadialGradient(cx + 20, cy + 150, 20, cx + 20, cy + 150, 230); g.addColorStop(0, `rgba(40,10,60,${0.85 * inf})`); g.addColorStop(1, "rgba(40,10,60,0)");
        ctx.fillStyle = g; ctx.fillRect(-400, -400, 800, 800); ctx.restore();
        ctx.save(); ctx.fillStyle = "#1A0508"; ctx.shadowColor = "rgba(255,0,40,.9)"; ctx.shadowBlur = 25 * inf; ctx.beginPath(); ctx.arc(cx, cy, 15 * backOut((t - K.verstopft) / 0.3), 0, 7); ctx.fill(); ctx.restore();
        if (Math.floor(t * 6) % 2 === 0) { ctx.save(); ctx.strokeStyle = `rgba(255,40,60,${0.9 * inf})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, 44, 0, 7); ctx.stroke(); ctx.restore(); }
      }
    }
  }
  // two destinations: lungs (blue, viewer left) and body (red, viewer right)
  if (!exterior && t > K.lungeW - 0.2 && t < K.wand + 0.4) {
    const a = on(t, K.lungeW - 0.2, 0.3) * (1 - clamp((t - K.wand - 0.1) / 0.3));
    const arrow = (x0, y0, x1, y1, col, a2) => { const g = eout(a2); const xe = lerp(x0, x1, g), ye = lerp(y0, y1, g);
      ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 16; ctx.lineCap = "round"; ctx.shadowColor = col; ctx.shadowBlur = 20;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + xe) / 2, y0 - 60, xe, ye); ctx.stroke();
      const an = Math.atan2(ye - (y0 - 60), xe - (x0 + xe) / 2); ctx.beginPath(); ctx.moveTo(xe + Math.cos(an) * 26, ye + Math.sin(an) * 26); ctx.lineTo(xe + Math.cos(an + 2.4) * 30, ye + Math.sin(an + 2.4) * 30); ctx.lineTo(xe + Math.cos(an - 2.4) * 30, ye + Math.sin(an - 2.4) * 30); ctx.closePath(); ctx.fill(); ctx.restore(); };
    arrow(-46, -150, -250, -300, "#5B8CFF", (t - K.lungeW + 0.2) / 0.5);
    arrow(30, -150, 240, -300, "#FF3D55", (t - K.koerper + 0.2) / 0.5);
  }
  // wall thickness markers: right ventricle thin, left ventricle about three times thicker
  if (!exterior && t > K.linke - 0.2 && t < K.voll) {
    const a = on(t, K.linke - 0.2, 0.3) * (1 - clamp((t - K.voll + 0.3) / 0.3));
    const mark = (x0, x1, y, lab, col) => { ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 6; ctx.shadowColor = col; ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.moveTo(x0, y - 18); ctx.lineTo(x0, y + 18); ctx.moveTo(x1, y - 18); ctx.lineTo(x1, y + 18); ctx.stroke();
      ctx.shadowBlur = 0; ctx.font = "900 44px Poppins"; ctx.textAlign = "center"; ctx.lineWidth = 8; ctx.strokeStyle = "#000"; ctx.strokeText(lab, (x0 + x1) / 2, y - 44); ctx.fillText(lab, (x0 + x1) / 2, y - 44); ctx.restore(); };
    mark(-232 * sx, -200 * sx, 30, "1×", "#9DB4FF");
    mark(150 * sx, 250 * sx, 30, "3×", "#FFD60A");
  }
  // friction against the lungs before the pericardium exists
  if (t > K.reibt - 0.4 && t < K.beutel) {
    const lb = lastBeat(t), d = t - lb;
    if (d >= 0 && d < 0.5) { ctx.save(); ctx.globalCompositeOperation = "lighter";
      for (const side of [-1, 1]) for (let k = 0; k < 16; k++) { const an = (side < 0 ? Math.PI : 0) + hash(k * 13 + Math.floor(lb * 10)) * 1.2, sp = 120 + rnd(k * 7) * 260;
        const x = side * 252 + Math.cos(an) * sp * d, y = -10 + hash(k * 5) * 90 + Math.sin(an) * sp * d; ctx.globalAlpha = 1 - d / 0.5; ctx.fillStyle = k % 2 ? "#FFE08A" : "#FFFFFF"; ctx.fillRect(x, y, 5, 5); }
      ctx.restore(); }
  }
  // valves on the sack openings (cutaway stage)
  if (!exterior && t >= K.ventile - 0.1 && t < K.exterior) {
    const sc = backOut((t - K.ventile + 0.1) / 0.4), lb = lastBeat(t), d = t - lb, ejecting = d >= 0 && d < 0.32;
    if (!hasSept) { valveIcon(-10, -128, 0, ejecting, sc * 1.05); }
    else { valveIcon(-46, -130, -0.08, ejecting, sc * 0.82); valveIcon(30, -134, 0.08, ejecting, sc * 0.82); }
    if (!hasAtria) valveIcon(-150, -100, -0.75, !ejecting, sc * 0.9);
    else { valveIcon(-118, -108, 0.1, !ejecting, sc * 0.75, false); valveIcon(108, -114, -0.1, !ejecting, sc * 0.75, false); }
    if (t > K.richtung - 0.15 && t < K.herzklappen - 0.2) {   // one-way arrows
      const a = on(t, K.richtung - 0.15, 0.25) * (1 - clamp((t - K.herzklappen + 0.5) / 0.3)), ph = (t * 1.6) % 1;
      ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = "#FFFFFF"; ctx.shadowColor = "#FFFFFF"; ctx.shadowBlur = 16;
      const arr = (x, y, an) => { ctx.save(); ctx.translate(x, y); ctx.rotate(an); ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(-14, -20); ctx.lineTo(-6, 0); ctx.lineTo(-14, 20); ctx.closePath(); ctx.fill(); ctx.restore(); };
      for (let k = 0; k < 3; k++) { const v = (ph + k / 3) % 1; arr(lerp(-300, -170, v), lerp(-250, -125, v), 0.75); arr(-10, lerp(-150, -330, v), -Math.PI / 2); }
      ctx.restore();
    }
  }
  // sinus node + electric wave
  if (t >= K.generator - 0.1) {
    const [nx, ny] = [-232, -228]; const g = backOut((t - K.generator + 0.1) / 0.4);
    ctx.save(); ctx.translate(nx, ny); ctx.scale(g, g);
    const fl = 0.7 + 0.3 * Math.sin(t * 40) * Math.sin(t * 17);
    const rg = ctx.createRadialGradient(0, 0, 2, 0, 0, 46); rg.addColorStop(0, `rgba(230,255,255,${fl})`); rg.addColorStop(0.3, "rgba(80,230,255,.7)"); rg.addColorStop(1, "rgba(80,230,255,0)");
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, 46, 0, 7); ctx.fill();
    ctx.strokeStyle = "rgba(200,250,255,.9)"; ctx.lineWidth = 3;
    for (let k = 0; k < 4; k++) { const f = Math.floor(t * 24) + k * 7; ctx.beginPath(); ctx.moveTo(0, 0); let x = 0, y = 0; const an = rnd(f) * 6.28; for (let j = 0; j < 5; j++) { x += Math.cos(an + hash(f + j) * 0.8) * 14; y += Math.sin(an + hash(f * 3 + j) * 0.8) * 14; ctx.lineTo(x, y); } ctx.stroke(); }
    ctx.restore();
    if (t >= K.sinus - 0.05) {   // conduction wave on every beat: atria, then down the septum
      const lb = lastBeat(t + 0.2), d = t - (lb - 0.2);
      if (d >= 0 && d < 0.55) {
        ctx.save(); polyPath(outline); for (const key of ["l", "r"]) { const A = ATR[key]; ctx.moveTo(A[0] + A[2], A[1]); ctx.ellipse(A[0], A[1], A[2], A[3], 0, 0, 7); } ctx.clip(); ctx.globalCompositeOperation = "lighter";
        const r1 = d < 0.15 ? d / 0.15 * 260 : 260; const wa = d < 0.15 ? 1 : 1 - (d - 0.15) / 0.4;
        const gA = ctx.createRadialGradient(nx, ny, r1 * 0.6, nx, ny, r1 + 40); gA.addColorStop(0, "rgba(80,230,255,0)"); gA.addColorStop(0.8, `rgba(120,240,255,${0.55 * wa})`); gA.addColorStop(1, "rgba(80,230,255,0)");
        ctx.fillStyle = gA; ctx.fillRect(-500, -500, 1000, 800);
        if (d > 0.2) { const u = clamp((d - 0.2) / 0.25), sp = cav(SEPT), n = Math.floor(sp.length * u); ctx.strokeStyle = `rgba(150,245,255,${0.9 * (1 - clamp((d - 0.45) / 0.1))})`; ctx.lineWidth = 10; ctx.shadowColor = "#7CF5FF"; ctx.shadowBlur = 30; ctx.beginPath(); for (let i = 0; i < Math.max(2, n); i++) { const [x, y] = sp[i]; if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.stroke(); }
        ctx.restore();
      }
    }
  }
  // pericardium
  if (t >= K.beutel - 0.15) {
    const g = eout((t - K.beutel + 0.15) / 0.6);
    ctx.save(); const s = lerp(1.6, 1.0, g) * (1 - 0.03 * c);
    ctx.scale(s, s); ctx.globalAlpha = g;
    ctx.beginPath(); ctx.ellipse(0, 10, 310, 400, -0.18, 0, 7);
    const pg = ctx.createRadialGradient(-120, -160, 20, 0, 0, 430); pg.addColorStop(0, "rgba(220,240,255,.28)"); pg.addColorStop(0.7, "rgba(150,200,255,.10)"); pg.addColorStop(1, "rgba(150,200,255,.30)");
    ctx.fillStyle = pg; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = "rgba(210,235,255,.65)"; ctx.stroke();
    ctx.clip(); const sh = ((t * 0.6) % 1.4) - 0.2; const lg = ctx.createLinearGradient(-400, -400 + sh * 900, 400, -200 + sh * 900); lg.addColorStop(0, "rgba(255,255,255,0)"); lg.addColorStop(0.5, "rgba(255,255,255,.22)"); lg.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = lg; ctx.fillRect(-400, -500, 800, 1000);
    ctx.restore();
  }
}

// ---------------------------------------------------------------- inserts and effects in screen space
function valveCloseup(t, a) {
  if (a <= 0.01) return;
  const cx = 450, cy = 760, R = 230 * backOut(a);
  ctx.save(); ctx.globalAlpha = clamp(a * 1.5);
  ctx.fillStyle = "rgba(5,4,15,.6)"; ctx.fillRect(0, 0, W, H);
  ctx.beginPath(); ctx.arc(cx, cy, R + 26, 0, 7); const rim = ctx.createRadialGradient(cx - 60, cy - 60, 20, cx, cy, R + 30); rim.addColorStop(0, "#FF8FA0"); rim.addColorStop(1, "#7A0F25"); ctx.fillStyle = rim; ctx.fill();
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fillStyle = "#2A0410"; ctx.fill(); ctx.save(); ctx.clip();
  // open amount: open while the ventricle contracts, slams shut after
  const lb = lastBeat(t), d = t - lb; const open = d >= 0 && d < 0.32 ? Math.sin(clamp(d / 0.32) * Math.PI) : 0;
  for (let k = 0; k < 3; k++) {
    const a0 = -Math.PI / 2 + k * (2 * Math.PI / 3), a1 = a0 + 2 * Math.PI / 3, am = (a0 + a1) / 2;
    const tipR = lerp(0, R * 0.78, open);
    const tx = cx + Math.cos(am) * tipR, ty = cy + Math.sin(am) * tipR;
    const g = ctx.createRadialGradient(cx + Math.cos(am) * R * 0.5, cy + Math.sin(am) * R * 0.5, 10, cx, cy, R); g.addColorStop(0, "#FFFDF7"); g.addColorStop(1, "#C9B49B");
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a0) * R, cy + Math.sin(a0) * R);
    ctx.arc(cx, cy, R, a0, a1); ctx.quadraticCurveTo(cx + Math.cos(a1) * R * 0.4 + (tx - cx) * 0.6, cy + Math.sin(a1) * R * 0.4 + (ty - cy) * 0.6, tx, ty);
    ctx.quadraticCurveTo(cx + Math.cos(a0) * R * 0.4 + (tx - cx) * 0.6, cy + Math.sin(a0) * R * 0.4 + (ty - cy) * 0.6, cx + Math.cos(a0) * R, cy + Math.sin(a0) * R); ctx.fill();
    ctx.strokeStyle = "rgba(120,80,60,.5)"; ctx.lineWidth = 3; ctx.stroke();
  }
  if (open > 0.05) { ctx.globalCompositeOperation = "lighter"; const jg = ctx.createRadialGradient(cx, cy, 5, cx, cy, R * 0.8 * open); jg.addColorStop(0, `rgba(255,60,90,${0.8 * open})`); jg.addColorStop(1, "rgba(255,60,90,0)"); ctx.fillStyle = jg; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R); }
  ctx.restore(); ctx.restore();
}
function bloodJet(t) {   // squeeze: blood shoots out of the open top, then falls back in
  const t0 = K.schiesst - 0.15, t1 = K.zurueck + 0.4; if (t < t0 || t > t1 + 0.8) return;
  ctx.save();
  for (let i = 0; i < 90; i++) {
    const launch = t0 + rnd(i) * 0.35, d = t - launch; if (d < 0) continue;
    const vx = hash(i * 7) * 120, vy = -(520 + rnd(i * 3) * 380), gy = 900;
    let x = vx * d, y = -130 + vy * d + 0.5 * gy * d * d;
    if (y > -110 && d > 0.4) continue;   // back inside
    const s = 6 + rnd(i * 5) * 9; ctx.fillStyle = i % 4 ? "#FF2D4A" : "#FF8FA0"; ctx.beginPath(); ctx.ellipse(x, y, s, s * 0.8, 0, 0, 7); ctx.fill();
  }
  ctx.restore();
}
function confetti(t, t0) {
  const d = t - t0; if (d < 0 || d > 2.4) return;
  ctx.save(); const cols = ["#FF4D7E", "#FFB800", "#22D3EE", "#7CFF4D", "#FFFFFF"];
  for (let i = 0; i < 120; i++) { const an = -Math.PI / 2 + hash(i) * 1.3, sp = 700 + rnd(i * 3) * 900; const x = 450 + Math.cos(an) * sp * d, y = 820 + Math.sin(an) * sp * d + 900 * d * d;
    ctx.save(); ctx.translate(x, y); ctx.rotate(d * 8 + i); ctx.globalAlpha = 1 - d / 2.4; ctx.fillStyle = cols[i % 5]; ctx.fillRect(-7, -4, 14, 8); ctx.restore(); }
  ctx.restore();
}
function counter(t) {
  if (t > K.hunderttausend - 0.1 && t < K.l12 - 0.1) {
    const v = Math.round(100000 * eout((t - K.hunderttausend + 0.1) / 0.9));
    txt(`${v.toLocaleString("de-DE")}×`, 450, 600, 96, "#7CF5FF", { stroke: 12, strokeColor: "#04121A", glow: "rgba(80,230,255,.6)" });
    txt("pro Tag", 450, 680, 40, "#FFFFFF", { stroke: 7, strokeColor: "#000", weight: 800 });
  }
  if (t > K.drei - 0.1) {
    const v = Math.round(3e9 * eout((t - K.drei + 0.1) / 1.2));
    const pp = lerp(1.3, 1, eout((t - K.drei + 0.1) / 0.3));
    ctx.save(); ctx.translate(450, 540); ctx.scale(pp, pp);
    txt(v.toLocaleString("de-DE"), 0, 0, 74, "#FFD60A", { stroke: 11, strokeColor: "#000", glow: "rgba(255,200,60,.6)" }); ctx.restore();
    txt("Herzschläge – ohne Pause", 450, 615, 38, "#FFFFFF", { stroke: 7, strokeColor: "#000", weight: 800, alpha: clamp((t - K.drei) / 0.3) });
  }
}

// ---------------------------------------------------------------- hook: the finished heart flies apart into its 8 numbered parts
function badge(n, x, y, a, hot) {
  if (a <= 0.01) return; const sc = backOut(a);
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  ctx.fillStyle = hot ? "#FF2D4A" : "#FFFFFF"; ctx.shadowColor = hot ? "rgba(255,40,70,.9)" : "rgba(255,255,255,.6)"; ctx.shadowBlur = hot ? 40 : 18;
  ctx.beginPath(); ctx.arc(0, 0, hot ? 70 : 50, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
  ctx.fillStyle = hot ? "#FFFFFF" : "#14213D"; ctx.font = `900 ${hot ? 84 : 58}px Poppins`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(String(n), 0, 3);
  if (hot) { ctx.font = "900 96px Poppins"; ctx.lineWidth = 12; ctx.strokeStyle = "#000"; ctx.strokeText("?", 100, -40); ctx.fillStyle = "#FFD60A"; ctx.fillText("?", 100, -40); }
  ctx.restore();
}
function exploded(t, e, fade) {
  const c = vbeat(t), sx = 1 - 0.075 * c, sy = 1 - 0.05 * c;
  const outline = VENT.map(([x, y]) => [x * sx, (y + 100) * sy - 100]);
  const Ef = eout(e), E = Ef * 1.3, sp = 1 + 0.15 * E;
  ctx.save(); ctx.globalAlpha = fade;
  // lungs slide out
  ctx.save(); ctx.globalAlpha = fade * (1 - Ef); ctx.translate(-420 * E, 0); lung(LUNGL, t, -1); ctx.restore();
  ctx.save(); ctx.globalAlpha = fade * (1 - Ef); ctx.translate(420 * E, 0); lung(LUNGR, t, 1); ctx.restore();
  // 8 vessels fly up
  ctx.save(); ctx.translate(40 * E, -330 * E); ctx.rotate(0.25 * E); tube(CAVA, 54, "#3456D8", "#6C8BFF", 1, null, t); tube(PULM, 58, "#3B5BE0", "#7A96FF", 1, null, t); tube(PULM2, 40, "#3B5BE0", "#7A96FF", 1, null, t); tube(AORTA, 70, "#D41A3A", "#FF6B80", 1, null, t); ctx.restore();
  // 4 atria fly to the top corners
  for (const key of ["l", "r"]) { const A = ATR[key], dx = key === "r" ? -150 : 190; ctx.save(); ctx.translate(dx * E, -230 * E); ctx.rotate((key === "r" ? -0.4 : 0.4) * E);
    atriumPath(A, 0); const g = ctx.createRadialGradient(A[0] - 30, A[1] - 30, 10, A[0], A[1], A[2] * 1.3); g.addColorStop(0, "#FF8FA0"); g.addColorStop(1, "#8A1230"); ctx.fillStyle = g; ctx.shadowColor = "rgba(255,40,90,.45)"; ctx.shadowBlur = 40; ctx.fill(); ctx.restore(); }
  // 1 muscle body drops a little
  ctx.save(); ctx.translate(0, 70 * E); shade(outline, t); ctx.restore();
  // 3 septum slides out to the right
  ctx.save(); ctx.translate(330 * E, 60 * E); ctx.rotate(0.3 * E); const spt = SEPT; linePath(spt, 1); ctx.lineCap = "round"; ctx.lineWidth = 46; ctx.strokeStyle = "#C3223F"; ctx.stroke(); linePath(spt, 1); ctx.lineWidth = 14; ctx.strokeStyle = "rgba(255,150,170,.6)"; ctx.stroke(); ctx.restore();
  // 2 valves pop off
  ctx.save(); ctx.translate(-300 * E, 120 * E); ctx.rotate(-0.6 * E); valveIcon(-46, -130, -0.1, false, 0.95); valveIcon(30, -134, 0.1, false, 0.95); ctx.restore();
  // 6 coronaries lift off as a crown
  ctx.save(); ctx.translate(0, -60 * E); ctx.scale(sp, sp);
  for (const C of COR) { ctx.save(); ctx.lineCap = "round"; ctx.shadowColor = "rgba(255,180,60,.8)"; ctx.shadowBlur = 18; linePath(C.p, 1); ctx.lineWidth = C.w + 6; ctx.strokeStyle = "#6E1A10"; ctx.stroke(); linePath(C.p, 1); ctx.lineWidth = C.w; ctx.strokeStyle = "#FF8A3D"; ctx.stroke(); ctx.shadowBlur = 0; linePath(C.p, 1); ctx.lineWidth = C.w * 0.35; ctx.strokeStyle = "#FFE0A0"; ctx.stroke(); ctx.restore(); }
  ctx.restore();
  // 5 sinus node shoots off
  ctx.save(); ctx.translate(-232 - 120 * E, -228 - 260 * E); const rg = ctx.createRadialGradient(0, 0, 2, 0, 0, 50); rg.addColorStop(0, "rgba(230,255,255,1)"); rg.addColorStop(0.35, "rgba(80,230,255,.8)"); rg.addColorStop(1, "rgba(80,230,255,0)"); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, 50, 0, 7); ctx.fill(); ctx.restore();
  // 7 pericardium bubble balloons and fades
  ctx.save(); const ps = 1 + 0.5 * Ef; ctx.scale(ps, ps); ctx.globalAlpha = fade * clamp(1 - Ef * 1.6) * 0.9; ctx.beginPath(); ctx.ellipse(0, 10, 310, 400, -0.18, 0, 7); ctx.fillStyle = "rgba(170,215,255,.14)"; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = "rgba(210,235,255,.65)"; ctx.stroke(); ctx.restore();
  // number badges
  const ba = (i) => clamp((e - 0.25 - i * 0.05) / 0.25);
  badge(1, 0, 150 + 70 * E, ba(0), false);
  badge(2, -300 * E - 8, -132 + 120 * E, ba(1), false);
  badge(3, 330 * E + 20, 80 + 60 * E, ba(2), false);
  badge(4, -150 * E - 165, -168 - 230 * E, ba(3), false);
  badge(5, -232 - 120 * E + 70, -228 - 260 * E - 40, ba(4), false);
  badge(6, 160 * sp, -60 * E - 40, ba(5), true);
  badge(7, -280 * (1 + 0.3 * Ef), 250, ba(6) * (1 - Ef * 0.4), false);
  badge(8, 170 + 40 * E, -330 * E - 190, ba(7), false);
  ctx.restore();
}
function beatRings(t, cx, cy, k) {
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (const b of BEATS) { const d = t - b; if (d < 0) break; if (d > 0.9) continue;
    const r = (230 + d * 620) * k, a = 0.32 * (1 - d / 0.9);
    const g = ctx.createRadialGradient(cx, cy, r * 0.82, cx, cy, r); g.addColorStop(0, "rgba(255,60,110,0)"); g.addColorStop(0.85, `rgba(255,80,130,${a})`); g.addColorStop(1, "rgba(255,60,110,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill(); }
  ctx.restore();
}

// ---------------------------------------------------------------- frame
const TR = 0.42;   // camera transition: fast eased move between framings, blurred while it moves
function shotState(i, t) {
  const A = SHOTS[i], B = SHOTS[i + 1];
  const drift = B ? clamp((t - A.s) / (B.s - A.s)) : clamp((t - A.s) / 3);
  return { x: A.x + (A.dx || 0) * drift, y: A.y + (A.dy || 0) * drift, k: A.k * (1 + 0.035 * drift), rot: A.rot || 0, torso: A.torso || 0 };
}
function camAt(t) {
  let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1].s) i++;
  const cur = shotState(i, t), u = t - SHOTS[i].s;
  if (i > 0 && u < TR) {
    const prev = shotState(i - 1, SHOTS[i].s), m = 1 - Math.pow(1 - u / TR, 4);
    const v = 4 * Math.pow(1 - u / TR, 3) / TR;   // derivative of the ease, for blur
    return { i, u, x: lerp(prev.x, cur.x, m), y: lerp(prev.y, cur.y, m), k: lerp(prev.k, cur.k, m), rot: lerp(prev.rot, cur.rot, m), torso: cur.torso, blur: clamp(v * 0.05) * 16 * (Math.abs(prev.k - cur.k) + Math.hypot(prev.x - cur.x, prev.y - cur.y) / 400 > 0.15 ? 1 : 0.3) };
  }
  return { i, u, ...cur, blur: 0 };
}
function punch(t) { let p = 0; for (const kt of KEYS) { const d = t - kt; if (d < 0) break; if (d < 0.32) p = Math.max(p, d < 0.06 ? d / 0.06 : 1 - (d - 0.06) / 0.26); } return p; }
function render(t) {
  const cam = camAt(t);
  let sx = 0, sy = 0; for (const [st, dd, amp] of SHAKES) { const s2 = shake(t, st, dd, amp); sx += s2[0]; sy += s2[1]; }
  const bump = 1 + 0.018 * vbeat(t) + 0.045 * punch(t);
  const camP = { ...cam, x: cam.x + sx, y: cam.y + sy, k: cam.k * bump };
  // world layer (off-screen)
  ctx = WCTX; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; ctx.filter = "none";
  background(t, camP);
  beatRings(t, camP.x, camP.y + 40 * camP.k, camP.k);
  ctx.save(); ctx.translate(camP.x, camP.y); ctx.rotate(cam.rot); ctx.scale(camP.k, camP.k);
  if (t < K.roll) {
    const e = clamp((t - K.teil + 0.05) / 0.7), fade = 1 - clamp((t - K.roll + 0.35) / 0.3);
    if (e <= 0) heart(DUR - 0.9 + t); else exploded(DUR - 0.9 + t, e, fade);
  } else { heart(t); bloodJet(t); }
  ctx.restore();
  // composite with motion blur on camera moves
  ctx = MAIN; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
  ctx.filter = cam.blur > 0.4 ? `blur(${cam.blur.toFixed(1)}px)` : "none"; ctx.drawImage(WC, 0, 0); ctx.filter = "none";
  valveCloseup(t, t > K.herzklappen - 0.25 && t < K.lungeA - 0.1 ? clamp((t - K.herzklappen + 0.25) / 0.3) * (1 - clamp((t - K.lungeA + 0.4) / 0.3)) : 0);
  if (t > K.verstopft && t < K.recover) { const f = 0.5 + 0.5 * Math.sin(t * 18); ctx.fillStyle = `rgba(255,0,40,${0.16 * f})`; ctx.fillRect(0, 0, W, H); }
  if (t > K.taktfehlt && t < K.sinus) { ctx.fillStyle = `rgba(0,0,10,${0.35 * on(t, K.taktfehlt, 0.4)})`; ctx.fillRect(0, 0, W, H); }
  if (t >= K.sinus && t < K.sinus + 0.12) { ctx.fillStyle = `rgba(160,245,255,${0.7 * (1 - (t - K.sinus) / 0.12)})`; ctx.fillRect(0, 0, W, H); }
  if (t >= K.teil + 0.05 && t < K.teil + 0.17) { ctx.fillStyle = `rgba(255,255,255,${0.6 * (1 - (t - K.teil - 0.05) / 0.12)})`; ctx.fillRect(0, 0, W, H); }
  counter(t);
  // hook title, visible from frame 0
  if (t < K.teil + 0.1) label3d("BAU DIR EIN", 450, 470, t, -0.5, K.teil + 0.6, COL.white, 70, -0.04);
  if (t < K.teil + 0.1) label3d("HERZ", 450, 590, t, -0.45, K.teil + 0.55, COL.pink, 150, -0.04);
  for (const L of LABELS) label3d(L.s, L.x, L.y, t, L.t, L.d, COL[L.c], L.size || 78, L.rot ?? -0.05);
  confetti(t, K.glueck);
  ecgStrip(t, t > K.taktfehlt - 0.1 ? on(t, K.taktfehlt - 0.1, 0.3) : 0);
  hud(t);
  const vg = ctx.createRadialGradient(W / 2, H * 0.42, 380, W / 2, H * 0.42, 1250); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,.6)"); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
}

Promise.all([document.fonts.load("900 40px Poppins"), document.fonts.load("800 40px Poppins"), document.fonts.load("700 40px Poppins")]).then(() => {
  const tl = gsap.timeline({ paused: true });
  const st = { t: 0 };
  tl.fromTo(st, { t: 0 }, { t: DUR, duration: DUR, ease: "none", onUpdate: () => render(st.t) }, 0);
  render(0);
  window.__timelines["world"] = tl;
  markReady();
});
