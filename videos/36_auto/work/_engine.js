
// ---------------------------------------------------------------- tiny flat-shaded 3D engine (canvas 2D): perspective camera, low-poly meshes, painter's sort, ground shadows
// Folge 32: + coloured point lights (lamps, blue lights, phone screens, moon beams), emissive faces, ground light pools
let CAM = null, GALPHA = 1;
let LIGHT = (() => { const v = [-0.45, 0.9, 0.5], l = Math.hypot(...v); return v.map((c) => c / l); })();
const v3 = { sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  lerp: (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)] };
function setCam(e, t, fovDeg = 55) { const fwd = v3.norm(v3.sub(t, e)), right = v3.norm(v3.cross(fwd, [0, 1, 0])), up = v3.cross(right, fwd);
  CAM = { e, fwd, right, up, f: 960 / Math.tan(fovDeg * Math.PI / 360) }; }
function toView(p) { const d = v3.sub(p, CAM.e); return [v3.dot(d, CAM.right), v3.dot(d, CAM.up), v3.dot(d, CAM.fwd)]; }
let PCY = 1080; function proj(v) { return [540 + CAM.f * v[0] / v[2], PCY - CAM.f * v[1] / v[2]]; }
function projW(p) { const v = toView(p); return v[2] > 0.3 ? [...proj(v), CAM.f / v[2]] : null; }
let GROUND = [], FACES = [], OVER = [];
let SHADOWCOL = "rgba(40,44,60,.2)", SHADOWA = 0.2;
let HAZE = [214, 232, 244]; let FOG = { near: 30, far: 240, max: 0.8 }; let AMB = 0.8, DIF = 0.26;
function shadeRGB(hex, l) { const n = parseInt(hex.slice(1), 16); return [Math.min(255, (n >> 16) * l), Math.min(255, ((n >> 8) & 255) * l), Math.min(255, (n & 255) * l)]; }
function fogCol(hex, l, f, lc) { const n = parseInt(hex.slice(1), 16), b = [n >> 16, (n >> 8) & 255, n & 255], k = lc || [0, 0, 0];
  const c = [0, 1, 2].map((i) => Math.min(255, b[i] * (l + k[i]))); return `rgb(${lerp(c[0], HAZE[0], f) | 0},${lerp(c[1], HAZE[1], f) | 0},${lerp(c[2], HAZE[2], f) | 0})`; }
let PLIGHTS = [];   // {p, c:[r,g,b], i, r}: coloured point lights, reset per frame by env()
function plight(p, c, i = 1, r = 4) { PLIGHTS.push({ p, c, i, r }); }
function shadeCol(hex, l) { const n = parseInt(hex.slice(1), 16); return `rgb(${Math.min(255, (n >> 16) * l) | 0},${Math.min(255, ((n >> 8) & 255) * l) | 0},${Math.min(255, (n & 255) * l) | 0})`; }
const NEAR = 0.08;
function clipNear(v) { const out = []; for (let i = 0; i < v.length; i++) { const a = v[i], b = v[(i + 1) % v.length], ia = a[2] >= NEAR, ib = b[2] >= NEAR; if (ia) out.push(a);
  if (ia !== ib) { const k = (NEAR - a[2]) / (b[2] - a[2]); out.push([a[0] + k * (b[0] - a[0]), a[1] + k * (b[1] - a[1]), NEAR]); } } return out; }
function face(pts, col, o = {}) {
  let v = pts.map(toView); if (v.every((q) => q[2] < NEAR)) return; if (v.some((q) => q[2] < NEAR)) { v = clipNear(v); if (v.length < 3) return; }
  let n = v3.norm(v3.cross(v3.sub(pts[1], pts[0]), v3.sub(pts[2], pts[0])));
  const facing = v3.dot(n, v3.sub(CAM.e, pts[0])); if (!o.both && facing <= 0) return; if (o.both && facing < 0) n = v3.mul(n, -1);
  const l = o.flat || o.emit ? (o.lum || 1) : clamp(AMB + DIF * Math.max(0, v3.dot(n, LIGHT)) - 0.05 * Math.max(0, -v3.dot(n, LIGHT)), 0, 1.12) * (o.lum || 1);
  let lc = null;
  if (PLIGHTS.length && !o.emit && (!o.ground || o.lit)) { let cx = 0, cy = 0, cz = 0; for (const q of pts) { cx += q[0]; cy += q[1]; cz += q[2]; } cx /= pts.length; cy /= pts.length; cz /= pts.length; lc = [0, 0, 0];
    for (const L of PLIGHTS) { const dx = L.p[0] - cx, dy = L.p[1] - cy, dz = L.p[2] - cz, d2 = dx * dx + dy * dy + dz * dz, d = Math.sqrt(d2) || 1, nd = (n[0] * dx + n[1] * dy + n[2] * dz) / d;
      const w = o.flat ? 0.6 : 0.2 + 0.8 * Math.max(0, nd); if (w <= 0) continue; const att = L.i * w / (1 + d2 / (L.r * L.r)); lc[0] += L.c[0] * att; lc[1] += L.c[1] * att; lc[2] += L.c[2] * att; } }
  const z = v.reduce((s, q) => s + q[2], 0) / v.length; (o.ground ? GROUND : FACES).push({ s: v.map(proj), col, l, lc, z, a: (o.alpha ?? 1) * GALPHA, bias: o.bias || 0, fog: clamp((z - FOG.near) / FOG.far) * FOG.max * (o.emit ? 0.35 : 1), zs: o.zs || 0, tex: o.tex });
}
function flush() {
  GROUND.sort((a, b) => (a.bias - b.bias) || (b.z - a.z)); FACES.sort((a, b) => (b.z + b.zs) - (a.z + a.zs));
  for (const L of [GROUND, FACES]) {
    for (const F of L) { if (F.fn) { ctx.globalAlpha = 1; F.fn(); continue; } ctx.globalAlpha = F.a; ctx.fillStyle = F.a < 1 && !F.lc ? F.col : fogCol(F.col, F.l, F.fog, F.lc); ctx.beginPath(); ctx.moveTo(F.s[0][0], F.s[0][1]); for (let i = 1; i < F.s.length; i++) ctx.lineTo(F.s[i][0], F.s[i][1]); ctx.closePath(); ctx.fill();
      if (F.a >= 1) { ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 1.2; ctx.stroke(); }
      if (F.tex) { const T2 = F.tex, vz = [T2.p00, T2.p10, T2.p01].map((q) => toView(q)[2]); if (Math.min(...vz) > 2.5 && Math.min(...vz) > 0.3 * Math.max(...vz)) { ctx.save(); ctx.clip(); ctx.globalAlpha = T2.a * (1 - F.fog); if (affineTo(T2.p00, T2.p10, T2.p01, T2.w, T2.h)) T2.draw(); ctx.restore(); } } } ctx.globalAlpha = 1; }
  GROUND = []; FACES = [];
  for (const fn of OVER) fn(); OVER = [];
}
function rotY(p, a) { const c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[2] * s, p[1], p[0] * s + p[2] * c]; }
function xf(local, pos, ry) { return v3.add(rotY(local, ry || 0), pos); }
function shadow(pos, w, d, h, ry) {   // projected footprint on the ground
  const ly = Math.max(0.35, LIGHT[1]), k = h / ly, sx = -LIGHT[0] * k, sz = -LIGHT[2] * k, c = [[-w / 2, 0, -d / 2], [w / 2, 0, -d / 2], [w / 2, 0, d / 2], [-w / 2, 0, d / 2]].map((p) => xf(p, pos, ry));
  const hull = [c[0], c[1], [c[1][0] + sx, 0.02, c[1][2] + sz], [c[2][0] + sx, 0.02, c[2][2] + sz], [c[3][0] + sx, 0.02, c[3][2] + sz], c[3]].map((p) => [p[0], 0.02, p[2]]);
  face([hull[0], hull[5], hull[4], hull[3], hull[2], hull[1]], SHADOWCOL, { ground: true, alpha: SHADOWA, both: true, bias: 9 });
}
function boxSeg(pos, w, h, d, col, o = {}, seg = 1) {   // long box split into pieces (correct depth sorting next to small objects)
  if (w >= d) { const n = Math.max(1, Math.ceil(w / seg)), pw = w / n; for (let i = 0; i < n; i++) box(xf([-w / 2 + pw * (i + 0.5), 0, 0], pos, o.ry || 0), pw + 0.002, h, d, col, { ...o, shadow: false }); }
  else { const n = Math.max(1, Math.ceil(d / seg)), pd = d / n; for (let i = 0; i < n; i++) box(xf([0, 0, -d / 2 + pd * (i + 0.5)], pos, o.ry || 0), w, h, pd + 0.002, col, { ...o, shadow: false }); }
  if (o.shadow !== false) shadow(pos, w, d, h + (o.y0 || 0), o.ry || 0);
}
function cylX(c, r, len, col, n = 8) {   // cylinder along local x (wheels), c = centre
  for (let i = 0; i < n; i++) { const a = i / n * 6.283, b = (i + 1) / n * 6.283, P = (x, t) => [c[0] + x, c[1] + Math.sin(t) * r, c[2] + Math.cos(t) * r];
    face([P(-len / 2, a), P(len / 2, a), P(len / 2, b), P(-len / 2, b)], col, { both: true }); }
  for (const sx of [-1, 1]) { const pts = []; for (let i = 0; i < n; i++) { const a = (sx > 0 ? i : n - i) / n * 6.283; pts.push([c[0] + sx * len / 2, c[1] + Math.sin(a) * r, c[2] + Math.cos(a) * r]); } face(pts, "#9A9EA6", { both: true }); }
}
function blob(c, r, col, n = 6) {   // low-poly round crown / bush (two stacked frusta + caps)
  const ring = (y, rr2, off) => { const p = []; for (let i = 0; i < n; i++) { const a = (i + off) / n * 6.283; p.push([c[0] + Math.cos(a) * rr2, c[1] + y, c[2] + Math.sin(a) * rr2]); } return p; };
  const r0 = ring(-r * 0.75, r * 0.55, 0), r1 = ring(0, r, 0.5), r2 = ring(r * 0.75, r * 0.55, 0);
  const B = { both: true }; for (let i = 0; i < n; i++) { const j = (i + 1) % n; face([r0[i], r1[i], r1[j]], col, B); face([r0[i], r1[j], r0[j]], col, B); face([r1[i], r2[i], r2[j]], col, B); face([r1[i], r2[j], r1[j]], col, B); }
  face(r2.slice().reverse(), col, B);
}
function wallGrid(pos, w, h, d, col, ry = 0, cell = 1.3) {   // four walls split into a grid (correct sorting next to windows, doors and dogs)
  const P = (a, b, c) => xf([a, b, c], pos, ry), x = w / 2, z = d / 2, nx = Math.ceil(w / cell), nz = Math.ceil(d / cell), ny = Math.ceil(h / cell);
  for (let j = 0; j < ny; j++) { const y0 = h * j / ny, y1 = h * (j + 1) / ny;
    for (let i = 0; i < nx; i++) { const a = -x + w * i / nx, b = -x + w * (i + 1) / nx; face([P(a, y0, -z), P(a, y1, -z), P(b, y1, -z), P(b, y0, -z)], col); face([P(a, y0, z), P(b, y0, z), P(b, y1, z), P(a, y1, z)], col); }
    for (let i = 0; i < nz; i++) { const a = -z + d * i / nz, b = -z + d * (i + 1) / nz; face([P(-x, y0, a), P(-x, y0, b), P(-x, y1, b), P(-x, y1, a)], col); face([P(x, y0, a), P(x, y1, a), P(x, y1, b), P(x, y0, b)], col); } }
}
function box(pos, w, h, d, col, o = {}) {   // pos = centre of the base
  const ry = o.ry || 0, x = w / 2, z = d / 2, y0 = o.y0 || 0, P = (a, b, c) => xf([a, b + y0, c], pos, ry), cs = o.cols || {}, fo = o.zs ? { zs: o.zs } : undefined;
  face([P(-x, h, -z), P(-x, h, z), P(x, h, z), P(x, h, -z)], cs.top || col, fo);
  face([P(-x, 0, -z), P(-x, h, -z), P(x, h, -z), P(x, 0, -z)], cs.front || col, fo);
  face([P(-x, 0, z), P(x, 0, z), P(x, h, z), P(-x, h, z)], cs.back || col, fo);
  face([P(-x, 0, -z), P(-x, 0, z), P(-x, h, z), P(-x, h, -z)], cs.side || col, fo);
  face([P(x, 0, -z), P(x, h, -z), P(x, h, z), P(x, 0, z)], cs.side || col, fo);
  if (o.shadow !== false && y0 < 0.5 && pos[1] < 0.5) shadow(pos, w, d, h, ry);
}
function roof(pos, w, h0, d, rh, col, o = {}) {   // gable roof, ridge along local x, eaves at height h0
  const ry = o.ry || 0, x = w / 2, z = d / 2, P = (a, b, c) => xf([a, b, c], pos, ry);
  face([P(-x, h0, -z), P(-x, h0 + rh, 0), P(x, h0 + rh, 0), P(x, h0, -z)], col); face([P(-x, h0, z), P(x, h0, z), P(x, h0 + rh, 0), P(-x, h0 + rh, 0)], col);
  const g = o.gable || "#E8E4DC"; face([P(-x + 0.3, h0, -z + 0.3), P(-x + 0.3, h0, z - 0.3), P(-x + 0.3, h0 + rh - 0.2, 0)], g); face([P(x - 0.3, h0, -z + 0.3), P(x - 0.3, h0 + rh - 0.2, 0), P(x - 0.3, h0, z - 0.3)], g);
}
function cyl(pos, r, h, col, n = 8, o = {}) { const y0 = o.y0 || 0, P = (a, y) => v3.add(pos, [Math.cos(a) * r, y + y0, Math.sin(a) * r]);
  for (let i = 0; i < n; i++) { const a = i / n * 6.283, b = (i + 1) / n * 6.283; face([P(a, 0), P(a, h), P(b, h), P(b, 0)], col); }
  const top = []; for (let i = n; i > 0; i--) top.push(P(i / n * 6.283, h)); face(top, o.top || col);
  if (o.shadow !== false && y0 < 0.5) shadow(pos, r * 1.6, r * 1.6, h, 0); }
function cone(pos, r, h, col, n = 7, y0 = 0) { const P = (a) => v3.add(pos, [Math.cos(a) * r, y0, Math.sin(a) * r]), apex = v3.add(pos, [0, y0 + h, 0]);
  for (let i = 0; i < n; i++) { const a = i / n * 6.283, b = (i + 1) / n * 6.283; face([P(a), apex, P(b)], col); } }
function groundQuad(x0, z0, x1, z1, col, y = 0, bias = 0) { face([[x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0]], col, { ground: true, bias }); }
function groundTiles(x0, z0, x1, z1, col, step = 10, y = 0, bias = 0) { for (let x = x0; x < x1; x += step) for (let z = z0; z < z1; z += step) groundQuad(x, z, Math.min(x + step, x1), Math.min(z + step, z1), col, y, bias); }
function disc(c, r, col, y = 0.03, n = 28, bias = 0) { const pts = []; for (let i = n; i > 0; i--) { const a = i / n * 6.283; pts.push([c[0] + Math.cos(a) * r, y, c[2] + Math.sin(a) * r]); } face(pts, col, { ground: true, bias }); }
function label3d(p, s, size, col, bg, o = {}) { OVER.push(() => { const q = projW(p); if (!q) return; const fs = size * q[2]; if (fs < 6) return; ctx.save(); ctx.font = (o.font || "800 ") + fs + "px Montserrat"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  if (bg) { const w = ctx.measureText(s).width + fs * 0.6; ctx.fillStyle = bg; rr(q[0] - w / 2, q[1] - fs * 0.62, w, fs * 1.24, fs * 0.18); ctx.fill(); if (o.border) { ctx.strokeStyle = o.border; ctx.lineWidth = fs * 0.08; rr(q[0] - w / 2, q[1] - fs * 0.62, w, fs * 1.24, fs * 0.18); ctx.stroke(); } }
  ctx.fillStyle = col; ctx.fillText(s, q[0], q[1] + fs * 0.04); ctx.restore(); }); }
function line3d(pts, col, wpx) { OVER.push(() => { const s = pts.map(projW); if (s.some((q) => !q)) return; ctx.save(); ctx.strokeStyle = col; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.lineWidth = Math.max(1.5, wpx * s[0][2]); ctx.beginPath(); s.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke(); ctx.restore(); }); }

function groundFn(p, fn, bias = 8) { const v = toView(p); if (v[2] < NEAR) return; GROUND.push({ fn, z: v[2], bias, l: 1, a: 1 }); }   // 2D drawing in the ground layer (light pools, puddles) – under every object
function faceFn(pts, fn, zs = -0.05) {   // custom 2D drawing sorted with the faces (decals, screens, text on surfaces)
  const v = pts.map(toView); if (v.some((q) => q[2] < NEAR)) return; const z = v.reduce((a, q) => a + q[2], 0) / v.length; FACES.push({ fn, z, zs, l: 1, a: 1 }); }
function affineTo(p00, p10, p01, w, h) { const a = projW(p00), b = projW(p10), c = projW(p01); if (!a || !b || !c) return false;
  ctx.transform((b[0] - a[0]) / w, (b[1] - a[1]) / w, (c[0] - a[0]) / h, (c[1] - a[1]) / h, a[0], a[1]); return true; }
function decal(p00, p10, p01, w, h, draw, zs = -0.08) {   // draw(ctx) in a w×h local box mapped onto the 3D parallelogram p00 (top-left), p10 (top-right), p01 (bottom-left)
  const nn = v3.cross(v3.sub(p10, p00), v3.sub(p01, p00)); if (v3.dot(nn, v3.sub(CAM.e, p00)) > 0) return;   // decals are seen from the side their corners read left-to-right
  const p11 = v3.add(p10, v3.sub(p01, p00)); const vz = [p00, p10, p01, p11].map((q) => toView(q)[2]), zmin = Math.min(...vz), zmax = Math.max(...vz); if (zmin < 2.5 || zmin < 0.3 * zmax) return; faceFn([p00, p10, p11, p01], () => { ctx.save(); if (affineTo(p00, p10, p01, w, h)) draw(); ctx.restore(); }, zs); }
