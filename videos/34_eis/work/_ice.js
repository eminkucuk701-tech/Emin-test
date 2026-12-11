// ---------------------------------------------------------------- Folge 34 "What if you fell through the ice?" – first-person low-poly 3D at night (format of the user's reference
// "What if you fell off a cruise ship?": strict POV, hands + red sleeves, small serif sentence lower middle with a red key word, HEART RATE block at the left, no narrator).
// World: a frozen lake at night (moon, clouds, snowfall), far shore with a lit cabin (-z), near shore with a lamp (+z, the way you came), the hole at the origin.
const SERIF = (s, w = 600) => `${w} ${s}px "Crimson Pro", Georgia, serif`;
const WH = "#F3EEE4", RD = "#E5443D";
const wa = (a) => `rgba(243,238,228,${a})`;
const ICE = 0.1;                                   // ice top (water level y = 0)
const SKN = "#D7A488", SLV = "#A8302C", CUFF = "#76201E";
const NIGHT = { haze: [20, 32, 50], fog: { near: 14, far: 150, max: 0.88 }, amb: 0.6, dif: 0.46, light: [0.25, 0.6, -0.75], shadow: "#0A1220", shadowA: 0.22 };
const SKY = ["#040913", "#1D2E45", "#22344A", { mid: "#0B1526", near: "#2C3E52", stars: 0.75, moon: [0.25, 0.42, -1], moonR: 38 }];

// ---- camera: like shot() but free eye/target, optional water bob, optional free up-vector (roll)
function setCamUp(e, t, up, fovDeg) { const fwd = v3.norm(v3.sub(t, e)), right = v3.norm(v3.cross(fwd, up)), u2 = v3.cross(right, fwd); CAM = { e, fwd, right, up: u2, f: 960 / Math.tan(fovDeg * Math.PI / 360) }; }
function view(lt, e, tg, fov, build, o = {}) {
  GROUND = []; FACES = []; OVER = [];
  const hd = (o.hand ?? 1) * 0.02, n = (k) => Math.sin(lt * (1.3 + k * 0.37) + k * 2.1) * 0.6 + Math.sin(lt * (2.9 + k * 0.53) + k) * 0.4;
  const bob = o.bob ? [Math.sin(lt * 1.3) * 0.015 * o.bob, Math.sin(lt * 1.9) * 0.035 * o.bob + Math.sin(lt * 3.1 + 1) * 0.012 * o.bob, 0] : [0, 0, 0];
  const E = v3.add(v3.add(e, bob), [n(1) * hd, n(2) * hd * 0.7, n(3) * hd]), T = v3.add(tg, [n(4) * hd * 1.4, n(5) * hd, 0]);
  if (o.up) { setCamUp(E, T, o.up, fov); ROLL = 0; } else { setCam(E, T, fov); ROLL = (o.roll || 0) + n(6) * 0.006 * (o.hand ?? 1) + (o.bob ? Math.sin(lt * 1.6) * 0.02 * o.bob : 0); }
  env(o.env || NIGHT);
  const run = () => { if (o.sky !== false) skyDraw(...(o.skyArgs || SKY)); build(); flush(); };
  if (o.up) run(); else rolled(run);
}
const BODY = (e, yaw) => { const f = [Math.sin(yaw), 0, -Math.cos(yaw)], r = [Math.cos(yaw), 0, Math.sin(yaw)]; return (x, y, z) => [e[0] + r[0] * x - f[0] * z, e[1] + y, e[2] + r[2] * x - f[2] * z]; };   // yaw 0 looks to -z; z < 0 = in front
const CS = (x, y, z) => v3.add(CAM.e, v3.add(v3.mul(CAM.right, x), v3.add(v3.mul(CAM.up, y), v3.mul(CAM.fwd, z))));   // camera space (attached to the head)

// ---- the hole: jagged edge, optional bite (the edge that snaps off)
const HN = 26, HOLER = Array.from({ length: HN }, (_, i) => 1.18 + 0.32 * rnd(i * 7 + 3) + 0.12 * Math.sin(i * 1.7));
let BITE = 0;   // 0..1: the +z edge broke off
function holeR(i) { const k = ((i % HN) + HN) % HN, a = k / HN * 6.283; let r = HOLER[k]; const d = Math.atan2(Math.sin(a - Math.PI / 2), Math.cos(a - Math.PI / 2)); r += BITE * 0.62 * Math.max(0, 1 - Math.abs(d) / 0.55) ** 0.7; return r; }
function holePt(i, y, k = 1) { const a = i / HN * 6.283, r = holeR(i) * k; return [Math.cos(a) * r, y, Math.sin(a) * r]; }
const Q = 3;   // the hole fan fills the square [-Q, Q]²
function sqPt(a) { const c = Math.cos(a), s = Math.sin(a), m = Q / Math.max(Math.abs(c), Math.abs(s)); return [c * m, ICE, s * m]; }
const ICEC = ["#3B536B", "#435D77", "#4E6984", "#5A7591", "#6F88A2"];
function iceCol(i, j) { const r = rnd(i * 131 + j * 977 + 5); return ICEC[Math.min(4, Math.floor(r * r * 5.2))]; }
const SNOWP = (() => { const a = []; for (let i = 0; i < 70; i++) { const x = (rnd(i * 3) - 0.5) * 60, z = (rnd(i * 5) - 0.5) * 70, r = 0.6 + rnd(i * 7) * 2.8; if (Math.hypot(x, z) < 3.4) continue; a.push([x, z, r, i]); } return a; })();
function lake(o = {}) {   // o.hole (draw the hole), o.cx/o.cz (camera, for detail culling)
  const cx = o.cx ?? 0, cz = o.cz ?? 0;
  for (let x = -21; x < 21; x += 3) for (let z = -21; z < 21; z += 3) { if (o.hole && x >= -Q && x < Q && z >= -Q && z < Q) continue; face([[x, ICE, z], [x, ICE, z + 3], [x + 3, ICE, z + 3], [x + 3, ICE, z]], iceCol(x, z), { ground: true, both: true }); }
  for (let x = -147; x < 147; x += 14) for (let z = -91; z < 46; z += 14) { const z1 = Math.min(46, z + 14); if (x + 14 > -21 && x < 21 && z1 > -21 && z < 21) { // ring around the near grid: split to keep the near grid clean
      for (const [a0, a1, b0, b1] of [[x, x + 14, z, Math.min(z1, -21)], [x, x + 14, Math.max(z, 21), z1], [x, Math.min(x + 14, -21), Math.max(z, -21), Math.min(z1, 21)], [Math.max(x, 21), x + 14, Math.max(z, -21), Math.min(z1, 21)]]) if (a1 > a0 && b1 > b0) face([[a0, ICE, b0], [a0, ICE, b1], [a1, ICE, b1], [a1, ICE, b0]], iceCol(a0, b0), { ground: true, both: true });
      continue; }
    face([[x, ICE, z], [x, ICE, z1], [x + 14, ICE, z1], [x + 14, ICE, z]], iceCol(x, z), { ground: true, both: true }); }
  for (const [x, z, r, i] of SNOWP) { if (Math.hypot(x - cx, z - cz) > 40) continue; const p = []; for (let k = 6; k > 0; k--) { const a = k / 6 * 6.283 + i; p.push([x + Math.cos(a) * r * (0.7 + 0.5 * rnd(i * 11 + k)), ICE, z + Math.sin(a) * r * (0.6 + 0.5 * rnd(i * 13 + k))]); } face(p, "#9FB3C8", { ground: true, both: true, bias: 1 }); }
  if (o.hole) holeDraw(o);
}
function holeDraw(o = {}) {
  const wp = []; for (let i = 0; i < HN; i++) wp.push(holePt(i, 0)); face(wp, o.waterCol || "#0B2129", { ground: true, both: true, bias: -2, lum: 1 });
  for (let i = 0; i < HN; i++) {   // ice around the hole: inner jagged edge -> the square
    const a0 = i / HN * 6.283, a1 = (i + 1) / HN * 6.283, pts = [holePt(i, ICE), sqPt(a0)];
    for (let c = -3; c <= 4; c++) { const ac = c * Math.PI / 2 + Math.PI / 4; if (ac > a0 && ac < a1) pts.push([Math.sign(Math.cos(ac)) * Q, ICE, Math.sign(Math.sin(ac)) * Q]); }
    pts.push(sqPt(a1), holePt(i + 1, ICE)); face(pts, i % 3 ? "#4A6480" : "#56718C", { ground: true, both: true });
    face([holePt(i, -0.02), holePt(i + 1, -0.02), holePt(i + 1, ICE), holePt(i, ICE)], i % 2 ? "#8FB4C8" : "#A6C8DA", { both: true, zs: 0.05 });   // the cut face of the ice
    face([holePt(i, ICE + 0.004), holePt(i + 1, ICE + 0.004), holePt(i + 1, ICE + 0.004, 1.12), holePt(i, ICE + 0.004, 1.12)], "#B7CCDD", { ground: true, both: true, bias: 2 });   // wet bright rim
  }
}
function ripples(t, c, n = 3, sp = 0.5, a = 0.35) {   // expanding rings on the water around c
  for (let k = 0; k < n; k++) { const u = ((t * sp + k / n) % 1), r = 0.15 + u * 1.1; groundFn([c[0], 0.005, c[2]], () => { const pts = []; for (let j = 0; j <= 24; j++) { const q = projW([c[0] + Math.cos(j / 24 * 6.283) * r, 0.005, c[2] + Math.sin(j / 24 * 6.283) * r]); if (!q) return; pts.push(q); }
    ctx.save(); ctx.strokeStyle = `rgba(170,205,225,${a * (1 - u)})`; ctx.lineWidth = 2.2; ctx.beginPath(); pts.forEach((q, j) => j ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke(); ctx.restore(); }, -1); }
}
function chunks(t, n = 7, o = {}) {   // floating ice pieces in the hole
  for (let k = 0; k < n; k++) { const a = rnd(k * 17) * 6.283, r = 0.35 + rnd(k * 19) * 0.75, x = Math.cos(a) * r + Math.sin(t * 0.5 + k) * 0.04, z = Math.sin(a) * r + Math.cos(t * 0.4 + k) * 0.04, s = 0.12 + rnd(k * 23) * 0.18;
    const y = Math.sin(t * 2.1 + k * 1.3) * 0.012 * (o.wild || 1); const X = rotY([s, 0, 0], k + t * 0.1), Z = rotY([0, 0, s * 0.8], k + t * 0.1);
    obox([x, y + 0.012, z], X, [Math.sin(t * 1.7 + k) * 0.01 * (o.wild || 1), 0.022, 0], Z, k % 2 ? "#A9C6D8" : "#8FB0C4", { top: "#C3D6E4", zs: 0.02 }); }
}
// ---- shores
const PINES_F = Array.from({ length: 46 }, (_, i) => [-120 + i * 5.3 + rnd(i * 3) * 3, -95 - rnd(i * 5) * 10, 6 + rnd(i * 7) * 6, i]);
const PINES_N = Array.from({ length: 34 }, (_, i) => [-80 + i * 4.8 + rnd(i * 13) * 3, 50 + rnd(i * 15) * 9, 6 + rnd(i * 17) * 5, i + 100]);
function pine(x, z, h, k, y0 = 2.2) { tube([x, y0, z], [x, y0 + h * 0.25, z], 0.18, 0.14, "#2A1E16", { n: 4 }); for (let j = 0; j < 3; j++) { const r = h * (0.32 - j * 0.08), y = y0 + h * (0.18 + j * 0.24); cone([x, 0, z], r, h * 0.42, j === 2 ? "#26402F" : "#1B3226", 6, y); cone([x, 0, z], r * 0.55, h * 0.12, "#B9C8D6", 6, y + h * 0.3); } }
function bank(z0, z1, cols) {   // sloped snowy bank from the ice (z0) up to the shore (z1), split along x for sorting
  for (let x = -150; x < 150; x += 15) { face([[x, ICE, z0], [x + 15, ICE, z0], [x + 15, 2.2, z1], [x, 2.2, z1]], cols[0], { both: true }); face([[x, 2.2, z1], [x + 15, 2.2, z1], [x + 15, 2.4, z1 + Math.sign(z1 - z0) * 30], [x, 2.4, z1 + Math.sign(z1 - z0) * 30]], cols[1], { both: true }); }
}
function farShore(t) {
  bank(-90, -95, ["#8EA2B6", "#A9BACB"]);
  for (const [x, z, h, k] of PINES_F) pine(x, z, h, k);
  const c = [-14, 2.2, -101]; box(c, 6, 3.2, 5, "#4B3426", { shadow: false }); roof(c, 6.6, 3.2, 5.6, 1.9, "#2B2A30", { gable: "#4B3426" });
  for (const wx of [-1.6, 1.4]) { face([[c[0] + wx - 0.6, c[1] + 1.0, c[2] + 2.52], [c[0] + wx + 0.6, c[1] + 1.0, c[2] + 2.52], [c[0] + wx + 0.6, c[1] + 2.1, c[2] + 2.52], [c[0] + wx - 0.6, c[1] + 2.1, c[2] + 2.52]], "#FFC46A", { emit: true, lum: 1.25, both: true, zs: -0.2 }); }
  glowAt([c[0], c[1] + 1.6, c[2] + 2.7], 7, "255,190,110", 0.55); plight([c[0], c[1] + 2, c[2] + 5], [1, 0.7, 0.4], 1.2, 10);
}
function nearShore(t, o = {}) {
  bank(46, 50, ["#7F94AA", "#9AAEC2"]);
  for (const [x, z, h, k] of PINES_N) pine(x, z, h, k);
  const L = [4, 2.2, 52]; tube(L, v3.add(L, [0, 4.2, 0]), 0.09, 0.07, "#22252B", { n: 5 }); const head = v3.add(L, [0, 4.25, 0]);
  face([[head[0] - 0.3, head[1], head[2] - 0.2], [head[0] + 0.3, head[1], head[2] - 0.2], [head[0] + 0.3, head[1], head[2] + 0.2], [head[0] - 0.3, head[1], head[2] + 0.2]], "#FFF2D0", { both: true, emit: true, lum: 1.2 });
  glowAt(head, 5, "255,214,160", 0.8); plight(head, [1, 0.78, 0.5], 1.6, 9); pool([L[0], 2.21, L[2] - 2], 7, "255,200,140", 0.25);
  box([-7, 2.2, 53], 1.8, 0.45, 0.5, "#3A2E26", { shadow: false });   // bench
}
const PRINTS = Array.from({ length: 64 }, (_, i) => [((i % 2) ? 0.16 : -0.16) + Math.sin(i * 0.21) * 0.5, 1.9 + i * 0.7, i]);
function footprints(cx, cz) { for (const [x, z, i] of PRINTS) { if (Math.hypot(x - cx, z - cz) > 28) continue; const a = 0.1 * Math.sin(i); const P = (u, v) => [x + u * Math.cos(a) - v * Math.sin(a), ICE + 0.003, z + u * Math.sin(a) + v * Math.cos(a)];
  face([P(-0.05, -0.11), P(0.05, -0.11), P(0.06, 0.08), P(0, 0.12), P(-0.06, 0.08)], "#34485E", { ground: true, both: true, bias: 3 }); } }
// ---- cracks: branching polylines on the ice, drawn up to a growth fraction
function crackSet(c, seed, n, len) { const out = []; const grow = (p, a, L, d, s) => { const pts = [p]; let q = p, ang = a; const st = Math.max(2, Math.round(L / 0.18)); for (let i = 0; i < st; i++) { ang += (rnd(s + i * 7) - 0.5) * 0.7; q = [q[0] + Math.cos(ang) * L / st, ICE + 0.004, q[2] + Math.sin(ang) * L / st]; pts.push(q);
      if (d < 2 && rnd(s + i * 13) < 0.18) grow(q, ang + (rnd(s + i) < 0.5 ? -1 : 1) * (0.5 + rnd(s + i * 3) * 0.6), L * 0.45, d + 1, s * 3 + i); } out.push({ pts, d, t0: d * 0.25 }); };
  for (let k = 0; k < n; k++) grow([c[0], ICE + 0.004, c[2]], k / n * 6.283 + rnd(seed + k) * 0.6, len * (0.6 + 0.6 * rnd(seed + k * 5)), 0, seed * 100 + k * 17); return out; }
function crackDraw(set, u, o = {}) {
  for (const C of set) { const f = clamp((u - C.t0) / (1 - C.t0)); if (f <= 0) continue; const m = Math.max(2, Math.ceil(C.pts.length * f)); const pts = C.pts.slice(0, m);
    groundFn(pts[0], () => { const s = pts.map(projW); if (s.some((q) => !q)) return; ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.strokeStyle = `rgba(10,22,34,${0.7 * (o.a ?? 1)})`; ctx.lineWidth = Math.max(2, (C.d ? 3 : 6) * (o.w || 1)); ctx.beginPath(); s.forEach((q, j) => j ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke();
      ctx.strokeStyle = `rgba(225,240,255,${0.85 * (o.a ?? 1)})`; ctx.lineWidth = Math.max(1, (C.d ? 1.4 : 2.6) * (o.w || 1)); ctx.beginPath(); s.forEach((q, j) => j ? ctx.lineTo(q[0] - 1.5, q[1] - 1.5) : ctx.moveTo(q[0] - 1.5, q[1] - 1.5)); ctx.stroke(); ctx.restore(); }, 8); }
}
const CR_A = crackSet([0, 0, 0.2], 3, 9, 2.6), CR_L = crackSet([0, 0, 3.75], 7, 10, 3.2);
// ---- POV hands: low-poly hands with red jacket sleeves (same character in every shot)
function clipW(a, b) { if (a[1] >= 0 && b[1] >= 0) return [a, b]; if (a[1] < 0 && b[1] < 0) return null; const k = a[1] / (a[1] - b[1]), m = v3.lerp(a, b, k); return a[1] < 0 ? [m, b] : [a, m]; }
function tubeW(a, b, ra, rb, col, o, water) { if (!water) { tube(a, b, ra, rb, col, o); return; } const c = clipW(a, b); if (c) tube(c[0], c[1], ra, rb, col, o); }
function hand3(w, dir, nrm, sd, o = {}) {   // w wrist, dir to the knuckles, nrm back of the hand, sd 1 right / -1 left; o.curl, o.cold, o.elbow, o.water (clip at y 0), o.spread
  dir = v3.norm(dir); nrm = v3.norm(v3.sub(nrm, v3.mul(dir, v3.dot(nrm, dir)))); const acr = v3.mul(v3.cross(dir, nrm), sd);
  const skin = o.cold ? mixh(SKN, "#B9C2D8", o.cold) : SKN, P = (a, b, c) => v3.add(w, v3.add(v3.mul(acr, a), v3.add(v3.mul(dir, b), v3.mul(nrm, c)))), W = o.water;
  const pc = P(0, 0.048, 0); if (!W || pc[1] > -0.02) obox(pc, v3.mul(acr, 0.038), v3.mul(dir, 0.046), v3.mul(nrm, 0.012), skin, { zs: o.zs || 0 });
  const cu = o.curl ?? 0.2, spr = o.spread ?? 0.12;
  for (let f = 0; f < 4; f++) { const off = -0.029 + f * 0.0193, L = [0.062, 0.07, 0.066, 0.052][f], b0 = P(off, 0.096, 0), sa = (f - 1.5) * spr;
    const fd = v3.norm(v3.add(dir, v3.mul(acr, sa))), d1 = v3.norm(v3.sub(v3.mul(fd, Math.cos(cu)), v3.mul(nrm, Math.sin(cu)))), s1 = v3.add(b0, v3.mul(d1, L * 0.55));
    const d2 = v3.norm(v3.sub(v3.mul(fd, Math.cos(cu * 2.1)), v3.mul(nrm, Math.sin(cu * 2.1)))), s2 = v3.add(s1, v3.mul(d2, L * 0.5));
    tubeW(b0, s1, 0.0088, 0.0082, skin, { n: 5, zs: o.zs }, W); tubeW(s1, s2, 0.0082, 0.0068, skin, { n: 5, capB: true, zs: o.zs }, W); }
  const t0 = P(-0.034, 0.025, -0.004), t1 = P(-0.062, 0.062, -0.01), t2 = P(-0.07, 0.092, -0.012 - cu * 0.02);
  tubeW(t0, t1, 0.013, 0.011, skin, { n: 5, zs: o.zs }, W); tubeW(t1, t2, 0.011, 0.009, skin, { n: 5, capB: true, zs: o.zs }, W);
  const el = o.elbow || v3.add(w, v3.add(v3.mul(dir, -0.32), v3.mul(nrm, -0.05))), cuff = v3.add(w, v3.mul(v3.sub(el, w), 0.12));
  tubeW(P(0, 0.008, 0), cuff, 0.026, 0.03, skin, { n: 6, zs: o.zs }, W);
  tubeW(cuff, v3.add(cuff, v3.mul(v3.sub(el, w), 0.08)), 0.046, 0.047, CUFF, { n: 7, capA: true, capCol: "#3A0E0C", zs: o.zs }, W);
  tubeW(v3.add(cuff, v3.mul(v3.sub(el, w), 0.08)), el, 0.047, 0.066, SLV, { n: 7, zs: o.zs }, W);
}
function handsCam(lt, L, R, o = {}) {   // hands placed in camera space: L/R = [x, y, z] of the wrists, o.lift (bob), dir/nrm in camera space
  for (const [sd, p0] of [[-1, L], [1, R]]) { if (!p0) continue; const p = [p0[0] * 0.55, p0[1] * 0.58, p0[2], p0[3], p0[4]]; const w = CS(p[0], p[1], p[2]), dir = v3.norm(v3.add(v3.mul(CAM.fwd, p[3] ?? 0.8), v3.add(v3.mul(CAM.up, p[4] ?? 0.45), v3.mul(CAM.right, -sd * 0.25))));
    const nrm = v3.norm(v3.add(v3.mul(CAM.up, o.palmUp ? -1 : 1), v3.mul(CAM.fwd, -0.3))), el = CS(p[0] + sd * 0.12, p[1] - 0.32, p[2] - 0.18); hand3(w, dir, nrm, sd, { ...o, elbow: el }); }
}
// ---- the dog (golden-brown, stays on the ice the whole story)
function dog3(p, ry, t, o = {}) {
  const L = (x, y, z) => xf([x, y, z], p, ry), run = o.run || 0, ph = t * (run ? 13 : 7), col = "#B5793E", lt = "#E8CDA2", dk = "#4A2E18", bk = o.bark ? o.bark : 0;
  ellip(L(0, 0.47, 0), 0.16, 0.16, 0.36, col, { nl: 5, no: 8, yaw: ry, pitch: run ? Math.sin(ph) * 0.06 : 0 });
  ellip(L(0, 0.44, 0.24), 0.13, 0.15, 0.15, lt, { nl: 4, no: 7, yaw: ry });
  for (const [sx, sz, ph0] of [[-1, 1, 0], [1, 1, 3.1], [-1, -1, 3.1], [1, -1, 0]]) { const sw = run ? Math.sin(ph + ph0) * 0.22 : (o.walk ? Math.sin(ph + ph0) * 0.1 : 0);
    const hip = L(sx * 0.09, 0.42, sz * 0.25), knee = L(sx * 0.09, 0.22, sz * 0.25 + sw * 0.6 - sz * 0.03), foot = L(sx * 0.09, 0.03 + Math.max(0, Math.sin(ph + ph0)) * 0.06 * (run ? 1 : 0), sz * 0.25 + sw);
    tube(hip, knee, 0.045, 0.036, col, { n: 5 }); tube(knee, foot, 0.034, 0.03, sz > 0 ? lt : col, { n: 5, capB: true }); }
  const hy = 0.74 + bk * 0.05 + (run ? Math.sin(ph * 2) * 0.03 : 0), hz = 0.42 + bk * 0.03, hc = L(0, hy, hz), look = o.look || 0;
  tube(L(0, 0.55, 0.28), hc, 0.1, 0.08, col, { n: 6 });
  ellip(hc, 0.105, 0.1, 0.12, col, { nl: 5, no: 8, yaw: ry + look });
  const H = (x, y, z) => v3.add(hc, rotY([x, y, z], ry + look)), jaw = bk * 0.35;
  tube(H(0, 0.0, 0.07), H(0, -0.02, 0.21), 0.055, 0.04, lt, { n: 6, capB: true, capCol: lt });
  ellip(H(0, -0.005, 0.215), 0.026, 0.02, 0.018, "#1A1210", { nl: 3, no: 6, yaw: ry + look });
  tube(H(0, -0.05, 0.07), H(0, -0.05 - jaw * 0.12, 0.19 - jaw * 0.02), 0.035, 0.028, lt, { n: 5, capB: true });
  if (jaw > 0.05) ellip(H(0, -0.045 - jaw * 0.05, 0.15), 0.025, 0.012 + jaw * 0.02, 0.03, "#7A2A2A", { nl: 3, no: 6, yaw: ry + look });
  for (const sx of [-1, 1]) { ellip(H(sx * 0.045, 0.035, 0.1), 0.014, 0.014, 0.01, "#120C0A", { nl: 3, no: 5, yaw: ry + look }); tube(H(sx * 0.07, 0.07, 0.0), H(sx * 0.11, -0.03 + Math.sin(t * 5 + sx) * 0.01, 0.01), 0.03, 0.022, dk, { n: 4, sx: 0.4, capB: true }); }
  const wag = Math.sin(t * (o.happy ? 22 : 12)) * (o.happy ? 0.2 : 0.1); tube(L(0, 0.55, -0.32), L(wag, 0.74, -0.46), 0.04, 0.02, col, { n: 5, capB: true });
  if (!o.noShadow) { const sp = []; for (let i = 10; i > 0; i--) { const a = i / 10 * 6.283; sp.push([p[0] + Math.cos(a) * 0.3, ICE + 0.006, p[2] + Math.sin(a) * 0.45]); } face(sp, "#0A1420", { ground: true, both: true, bias: 5, alpha: 0.45 }); }
}
// ---- breath vapor, snow, dunk, lens water (screen space)
function breath(t, period, a = 0.22, t0 = 0) { if (period <= 0) return; ctx.save(); for (let k = 0; k < 3; k++) { const ph = ((t - t0) / period - k) , n = Math.floor(ph); if (n < 0) continue; const u = (t - t0 - (n + k) * period) / (period * 2.2); if (u < 0 || u > 1) continue;
  const x = 540 + Math.sin(n * 2.3) * 40, y = 1820 - u * 520, r = 140 + u * 420; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(225,235,245,${a * (1 - u) * Math.min(1, u * 8)})`); g.addColorStop(1, "rgba(225,235,245,0)"); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); } ctx.restore(); }
function snowFX(t, amt = 1, wind = 0.25) { if (amt <= 0) return; ctx.save(); const n = Math.floor(170 * amt); for (let i = 0; i < n; i++) { const dpt = 0.3 + rnd(i * 3) * 0.7, sp = 90 + dpt * 260, x0 = rnd(i * 5) * 1400 - 160, y = ((rnd(i * 7) * 2100 + t * sp) % 2100) - 90, x = x0 + Math.sin(t * 0.9 + i) * 26 + y * wind * dpt;
  ctx.fillStyle = `rgba(232,240,250,${(0.25 + 0.55 * dpt) * (0.6 + 0.4 * rnd(i * 11))})`; circle(((x % 1300) + 1300) % 1300 - 110, y, 1.2 + dpt * 3.6); ctx.fill(); } ctx.restore(); }
function underFX(t, a = 1, bub = 1, tint = 1) { ctx.save(); ctx.globalAlpha = a * tint; const g = ctx.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, "rgba(40,110,120,.86)"); g.addColorStop(0.5, "rgba(10,46,56,.93)"); g.addColorStop(1, "rgba(3,16,22,.97)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = a;
  for (let i = 0; i < 46 * bub; i++) { const x = rnd(i * 3) * 1080 + Math.sin(t * 3 + i) * 14, sp = 260 + rnd(i * 5) * 520, y = 1950 - ((rnd(i * 7) * 2000 + t * sp) % 2000), r = 3 + rnd(i * 11) * 16;
    ctx.strokeStyle = `rgba(200,240,250,${0.35 + 0.3 * rnd(i)})`; ctx.lineWidth = 2; circle(x, y, r); ctx.stroke(); ctx.fillStyle = "rgba(230,250,255,.35)"; circle(x - r * 0.35, y - r * 0.35, r * 0.25); ctx.fill(); }
  ctx.restore(); }
function splashFX(t, t0, a = 1) { const u = (t - t0) / 0.9; if (u < 0 || u > 1) return; ctx.save(); for (let i = 0; i < 60; i++) { const ang = -Math.PI / 2 + (rnd(i * 3) - 0.5) * 2.6, v = 900 + rnd(i * 5) * 1700, x = 540 + Math.cos(ang) * v * u, y = 1500 + Math.sin(ang) * v * u + 2400 * u * u, r = 5 + rnd(i * 7) * 16;
  ctx.fillStyle = `rgba(220,240,250,${a * 0.75 * (1 - u)})`; circle(x, y, r * (1 - u * 0.5)); ctx.fill(); } ctx.restore(); }
function kickSplash(t, times, a = 1) { ctx.save(); for (const t0 of times) { const u = (t - t0) / 0.6; if (u < 0 || u > 1) continue; for (let i = 0; i < 18; i++) { const sd = i % 2 ? 1 : -1, x = 540 + sd * (330 + rnd(i * 3 + t0 * 10) * 260) + sd * u * 180, y = 1900 - (500 + rnd(i * 5) * 400) * u + 1300 * u * u, r = 4 + rnd(i * 7) * 12;
  ctx.fillStyle = `rgba(215,235,248,${a * 0.6 * (1 - u)})`; circle(x, y, r); ctx.fill(); } } ctx.restore(); }

// ---------------------------------------------------------------- scenes (one per sentence, like the reference); lt = local time
const DRAW = {};
const yawLook = (yaw, e, pitch = 0, d = 10) => [e[0] + Math.sin(yaw) * d, e[1] + pitch * d, e[2] - Math.cos(yaw) * d];
// A – frame 0: walking after your dog across the ice; the ice sings, cracks spread under your boots, you drop through
function walkCam(lt) { const z = Math.max(0.35, 3.9 - 1.75 * Math.min(lt, 1.95)), step = Math.sin(Math.max(0, Math.min(lt, 1.95)) * 9.0), drop = lt > 2.18 ? eio(clamp((lt - 2.18) / 0.5)) : 0;
  const y = 1.62 + (lt < 1.95 ? Math.abs(step) * 0.035 : 0) - drop * 1.52, e = [Math.sin(lt * 4.5) * 0.04, y, z];
  const down = clamp((lt - 1.55) / 0.35), tg = v3.lerp([0.6, 1.0, -12], [0.05, ICE, z - 1.6], eio(down)); const up = drop > 0 ? v3.lerp(tg, [0, 0.9, z - 3], drop) : tg; return [e, up, drop]; }
DRAW.walk = (t, lt, S) => {
  lt += S.vt0 || 0;
  const [e, tg, drop] = walkCam(lt), broken = lt > 2.18;
  BITE = 0;
  view(lt, e, tg, 58, () => {
    lake({ hole: broken, cx: e[0], cz: e[2] }); farShore(t); footprints(e[0], e[2] + 9);
    crackDraw(CR_A, clamp((lt - 1.5) / 0.75), { w: 1.2 });
    if (broken) { chunks(lt, 9, { wild: 3 }); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283 + 0.4, u = clamp((lt - 2.18) / 0.5), r = 0.9 + 0.2 * rnd(k);   // slabs tipping into the water
        obox([Math.cos(a) * r, ICE - u * 0.2, Math.sin(a) * r], rotY([0.32, 0, 0], a), [0, 0.05, 0], v3.add(rotY([0, 0, 0.26], a), [0, (k % 2 ? 1 : -1) * u * 0.18, 0]), "#9DBCD0", { top: "#B8CEDE", zs: -0.1 }); } }
    const dz = -5.5 - lt * 2.6; dog3([1.4 + Math.sin(lt) * 0.2, ICE, dz], Math.PI + 0.1, t, { run: 1, bark: Math.max(0, Math.sin(lt * 9)) * (lt > 0.6 ? 1 : 0) });
  }, { hand: 0.6 + drop * 3 });
};
// B – under the ice: sinking, bubbles, the bright hole above, hands clawing up
const UNDER = { haze: [6, 40, 52], fog: { near: 0.5, far: 9, max: 0.93 }, amb: 0.75, dif: 0.25, light: [0, -1, 0], shadow: "#000", shadowA: 0 };
const USKY = ["#041319", "#0A3440", "#062028", {}];
function underWorld(lt, e, tg, fov, hands, o = {}) {
  view(lt, e, tg, fov, () => {
    for (let x = -12; x < 12; x += 3) for (let z = -12; z < 12; z += 3) { if (x >= -Q && x < Q && z >= -Q && z < Q) continue; face([[x, 0, z], [x + 3, 0, z], [x + 3, 0, z + 3], [x, 0, z + 3]], (x + z) % 2 ? "#1C3E4C" : "#173644", { ground: true, both: true }); }
    for (let i = 0; i < HN; i++) { const a0 = i / HN * 6.283, a1 = (i + 1) / HN * 6.283, pts = [holePt(i, 0), sqPt(a0).map((v, j) => j === 1 ? 0 : v)];
      for (let c = -3; c <= 4; c++) { const ac = c * Math.PI / 2 + Math.PI / 4; if (ac > a0 && ac < a1) pts.push([Math.sign(Math.cos(ac)) * Q, 0, Math.sign(Math.sin(ac)) * Q]); }
      pts.push(sqPt(a1).map((v, j) => j === 1 ? 0 : v), holePt(i + 1, 0)); face(pts, "#21485A", { ground: true, both: true }); }
    const hp = []; for (let i = 0; i < HN; i++) hp.push(holePt(i, 0.01)); face(hp, "#3F8A99", { emit: true, lum: 1.0, both: true, ground: true, bias: 4 });
    glowAt([0, 0.02, 0], 2.6, "150,220,230", 0.45);
    for (let k = 0; k < 5; k++) beam([Math.sin(k * 1.3) * 0.6, 0, Math.cos(k * 1.7) * 0.6], [Math.sin(k * 1.3) * 1.6 + Math.sin(lt * 0.7 + k) * 0.3, -6, Math.cos(k * 1.7) * 1.6], 0.9, "140,220,230", 0.13);
    if (hands) hands();
  }, { env: UNDER, skyArgs: USKY, hand: o.hand ?? 2.2 });
}
DRAW.under = (t, lt, S) => {
  BITE = 0; const sink = eout(clamp(lt / 1.1)), rise = eio(clamp((lt - 1.6) / 1.5)), y = -0.8 - sink * 2.2 + rise * 2.7;
  const e = [0.25 + Math.sin(lt * 2) * 0.1, y, 0.7], tg = [0, 0.2, -0.2 + Math.sin(lt * 1.3) * 0.3];
  underWorld(lt, e, tg, 64, () => { const k = Math.sin(lt * 7), k2 = Math.sin(lt * 7 + 2.4);
    handsCam(lt, [-0.2 - k * 0.05, -0.12 + k * 0.1, 0.5, 0.6, 0.8], [0.22 + k2 * 0.05, -0.1 + k2 * 0.1, 0.48, 0.6, 0.8], { curl: 0.35 + 0.3 * Math.max(0, k), spread: 0.25, zs: -0.3 }); });
};
// C – surfacing: the cold hits, gasping, slapping the water; across the lake the cabin light
function inHole(lt, e, tg, fov, extra, o = {}) { view(lt, e, tg, fov, () => { lake({ hole: true, cx: e[0], cz: e[2] }); farShore(lt); nearShore(lt); footprints(e[0], e[2]); ripples(lt, [e[0], 0, e[2]], 3, o.rip ?? 0.6, 0.4); if (!o.noChunks) chunks(lt, 7, { wild: o.wild || 1 }); if (extra) extra(); }, { bob: o.bob ?? 1, hand: o.hand ?? 1, ...o.vo }); }
DRAW.gasp = (t, lt, S) => {
  BITE = 0; const sh = Math.max(0, 1 - lt / 2.2);
  const e = [0.1, 0.3 + Math.sin(lt * 5) * 0.05 * sh, 0.2], tg = [-2.5 + Math.sin(lt * 3) * 1.5 * sh, 0.9 + Math.sin(lt * 4.3) * 0.5 * sh, -30];
  inHole(lt, e, tg, 60, () => { const a = Math.abs(Math.sin(lt * 6)), b = Math.abs(Math.sin(lt * 6 + 1.7));
    handsCam(lt, [-0.24, -0.26 + a * 0.12, 0.55, 0.7, 0.2], [0.26, -0.27 + b * 0.12, 0.55, 0.7, 0.2], { curl: 0.5, water: true, spread: 0.2 }); }, { bob: 1.6 + sh * 2, hand: 1 + sh * 3, wild: 3, rip: 1.1 });
};
// D – breathe: hands on the ice edge, the breathing slows down
DRAW.breathe = (t, lt, S) => {
  BITE = 0; const u = eio(clamp(lt / (S.e - S.s))); const e = [0, 0.3, -0.42 + u * -0.08], tg = [0.2, 0.3 - u * 0.05, -12];
  inHole(lt, e, tg, 56 - u * 6, () => { const B = BODY([0, 0, -0.42], 0);
    hand3(B(-0.132, ICE + 0.02, -0.72), [0.1, 0, -1], [0, 1, 0.15], -1, { curl: 0.15 + Math.sin(lt * 1.3) * 0.05, elbow: B(-0.225, -0.05, -0.32), water: true });
    hand3(B(0.144, ICE + 0.02, -0.74), [-0.08, 0, -1], [0, 1, 0.15], 1, { curl: 0.18 + Math.sin(lt * 1.1 + 1) * 0.05, elbow: B(0.240, -0.05, -0.34), water: true }); }, { bob: 0.8 - u * 0.4, hand: 0.6 });
};
// E – turn around: the camera swings 180° to your own footprints and the near shore
DRAW.turn = (t, lt, S) => {
  BITE = 0; const u = eio(clamp((lt - 0.3) / 2.1)), yaw = u * Math.PI, e = [Math.sin(u * 3.1) * 0.15, 0.3, 0.15 + u * 0.15];
  inHole(lt, e, yawLook(yaw + 0.08, e, 0.02, 12), 58, () => { const pd = Math.sin(lt * 4) * 0.06;
    handsCam(lt, [-0.25, -0.24 + pd, 0.55, 0.9, 0.1], [0.25, -0.24 - pd, 0.55, 0.9, 0.1], { curl: 0.35, water: true, spread: 0.2, palmUp: false }); }, { bob: 1 });
};
// F – you grab the edge, push yourself up – it snaps off and you go under
DRAW.snap = (t, lt, S) => {
  const kt = S.k - S.s, br = lt > kt, uB = clamp((lt - kt) / 0.35); BITE = br ? eout(uB) : 0;
  const reach = eio(clamp((lt - 0.2) / 0.7)), push = eio(clamp((lt - 1.0) / (kt - 1.0))), dunk = br ? Math.sin(clamp((lt - kt) / 0.9) * Math.PI) : 0;
  const e = [0, 0.3 + push * 0.18 - dunk * 0.55, 0.35 + push * 0.18], tg = [0, 0.15 - push * 0.15, 6];
  inHole(lt, e, tg, 58, () => { const B = BODY([0, 0, 0.35], Math.PI), hz = lerp(0.35, 0.92, reach);
    if (br && uB < 1.01) { const a = Math.PI / 2, r = 1.55, tl = eout(clamp((lt - kt) / 0.6)) * 0.9, X = [0.55, 0, 0], Y = [0, 0.05 * Math.cos(tl), 0.05 * Math.sin(tl)], Z = [0, -0.32 * Math.sin(tl), 0.32 * Math.cos(tl)];
      obox([0, ICE - 0.05 - tl * 0.25, r + 0.15], X, Y, Z, "#A9C6D8", { top: "#BFD3E2", zs: -0.2 }); }
    const hy = br ? ICE + 0.02 - eout(uB) * 0.25 : ICE + 0.02;
    hand3(B(-0.144, hy + (1 - reach) * 0.2 - 0.2 * (1 - reach), -hz + 0.35), [0.06, 0, 1], [0, 1, -0.1], -1, { curl: 0.3 + push * 0.25, elbow: B(-0.225, -0.05 + push * 0.18, 0.1), water: true });
    hand3(B(0.144, hy + (1 - reach) * 0.0 - 0.2 * (1 - reach), -hz + 0.33), [-0.06, 0, 1], [0, 1, -0.1], 1, { curl: 0.3 + push * 0.25, elbow: B(0.225, -0.05 + push * 0.18, 0.1), water: true });
    crackDraw(crackSet([0, 0, 1.5], 11, 5, 0.8), clamp((lt - kt + 0.5) / 0.5), { w: 0.9 }); }, { bob: 1, hand: 1 + dunk * 3, wild: br ? 3 : 1 });
};
// G – your boots fill with water: half-submerged lens, legs dangling in the black water, pulled down
DRAW.heavy = (t, lt, S) => {
  BITE = 1; const sinkU = eio(clamp((lt - 0.6) / 1.4)), up = eio(clamp((lt - 3.5) / 0.6)), y = 0.3 - sinkU * 0.29 + up * 0.28, e = [0.1, y, 0.5], tg = v3.lerp([0, -0.6, 4.5], [0, -1.1, 3.2], sinkU * (1 - up));
  const above = () => inHole(lt, e, tg, 62, () => { handsCam(lt, [-0.28, -0.16 + Math.sin(lt * 3) * 0.04, 0.55, 0.7, 0.3], [0.28, -0.17 + Math.sin(lt * 3 + 2) * 0.04, 0.55, 0.7, 0.3], { curl: 0.45, water: true }); }, { bob: 1.2, noChunks: true, vo: { skyArgs: [SKY[0], SKY[1], "#0C222C", { ...SKY[3], near: "#12303B" }] } });
  if (y > 0.08) { above(); return; }
  const wl = clamp(1080 + (y - 0.0) * 9000 - 120, 300, 1700);   // waterline on the lens
  ctx.save(); ctx.beginPath(); ctx.rect(-300, wl, 1680, 2400); ctx.clip();
  underWorld(lt, [e[0], -0.05, e[2]], tg, 62, () => { const B = BODY([0.1, 0, 0.5], Math.PI), k = Math.sin(lt * 2.2);
    for (const sd of [-1, 1]) { const hip = B(sd * 0.13, -0.6, -0.25), knee = B(sd * 0.17, -0.9, -0.6 + sd * k * 0.1), ank = B(sd * 0.19, -1.3, -0.95 + sd * k * 0.14);
      tube(hip, knee, 0.085, 0.07, "#26324A", { n: 7 }); tube(knee, ank, 0.07, 0.06, "#26324A", { n: 7 }); obox(v3.add(ank, [0, -0.1, 0]), [0.06, 0, 0], [0, 0.11, 0], [0, 0, 0.14], "#3A2A1C", { top: "#4A3626" }); }
    tube(B(0, -0.25, -0.05), B(0, -0.6, -0.25), 0.2, 0.18, SLV, { n: 8 });
    handsCam(lt, [-0.3, -0.05, 0.5, 0.5, -0.4], [0.3, -0.05, 0.5, 0.5, -0.4], { curl: 0.4, zs: -0.3 }); }, { hand: 1.4 });
  ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(-300, -300, 1680, wl + 300); ctx.clip(); above(); ctx.restore();
  ctx.save(); ctx.fillStyle = "rgba(190,225,235,.55)"; ctx.fillRect(-300, wl - 3, 1680, 6); ctx.restore();
};
// H – your dog is still out on the ice, barking at you
DRAW.dog = (t, lt, S) => {
  BITE = 1; const u = eio(clamp(lt / (S.e - S.s))), e = [0.1, 0.32, 0.1], dp = [1.6, ICE, -8.5];
  inHole(lt, e, v3.lerp([0.4, 0.5, -10], [dp[0], 0.7, dp[2]], u), 56 - u * 26, () => { dog3(dp, 0.18, t, { bark: Math.max(0, Math.sin(lt * 7)) * (Math.sin(lt * 1.6) > -0.3 ? 1 : 0), look: Math.sin(lt * 0.8) * 0.15 });
    handsCam(lt, [-0.27, -0.25, 0.55, 0.8, 0.15], null, { curl: 0.3, water: true }); }, { bob: 0.9 });
};
// I – about ten minutes: close on your hands on the edge, pale, shivering, frost
DRAW.minutes = (t, lt, S) => {
  BITE = 1; const u = clamp(lt / (S.e - S.s)), sh = 0.004 + u * 0.008, e = [0, 0.33, 0.55], tg = [0, 0.02, 2.2];
  inHole(lt, e, tg, 46 - u * 6, () => { const B = BODY([0, 0, 0.55], Math.PI);
    for (const sd of [-1, 1]) { const j = [Math.sin(t * 61 + sd) * sh, Math.sin(t * 53 + sd * 2) * sh, 0]; hand3(v3.add(B(sd * 0.102, ICE + 0.02, -0.66), j), [-sd * 0.15, 0, 1], [0, 1, -0.05], sd, { curl: 0.12 + u * 0.35 + Math.sin(lt * 0.9 + sd) * 0.05, cold: u * 0.85, elbow: B(sd * 0.225, -0.06, -0.22), water: true }); }
    for (let k = 0; k < 16; k++) { const B2 = BODY([0, 0, 0.55], Math.PI), p = B2((rnd(k * 3) - 0.5) * 0.7, ICE + 0.02 + rnd(k * 5) * 0.06, -0.55 - rnd(k * 7) * 0.4); glowAt(p, 0.025 + 0.02 * Math.sin(t * 3 + k), "220,240,255", 0.5 * u); } }, { bob: 0.4, hand: 0.4, rip: 0.3 });
};
// J – kick: arms flat on the ice, every kick shoves you forward
const KICKS = [0.5, 1.05, 1.6, 2.15, 2.7, 3.2, 3.7, 4.2];
DRAW.kick = (t, lt, S) => {
  BITE = 1; let push = 0; for (const k of KICKS) push += eout(clamp((lt - k) / 0.3)) * 0.075; const surge = KICKS.reduce((m, k) => Math.max(m, Math.max(0, 1 - Math.abs(lt - k - 0.12) / 0.15)), 0);
  const z = 0.75 + push, e = [0, 0.27 + surge * 0.03, z], tg = [0, 0.2, z + 9];
  inHole(lt, e, tg, 58, () => { const B = BODY([0, 0, z], Math.PI);
    hand3(B(-0.156, ICE + 0.015, -0.58), [0.05, 0, 1], [0, 1, 0], -1, { curl: 0.08, spread: 0.18, cold: 0.6, elbow: B(-0.225, ICE - 0.02, -0.2) }); hand3(B(0.162, ICE + 0.015, -0.6), [-0.05, 0, 1], [0, 1, 0], 1, { curl: 0.08, spread: 0.18, cold: 0.6, elbow: B(0.225, ICE - 0.02, -0.21) }); }, { bob: 0.5, hand: 0.8 + surge, rip: 1.0, wild: 2 });
};
// K – slide out, inch by inch: hands crawl forward, water drips off the sleeves
DRAW.slide = (t, lt, S) => {
  BITE = 1; const z = 1.35 + eio(clamp(lt / (S.e - S.s))) * 1.75, e = [0, ICE + 0.27, z], tg = [0, 0.25, z + 9];
  inHole(lt, e, tg, 58, () => { const B = BODY([0, 0, z], Math.PI);
    for (const sd of [-1, 1]) { const ph = (lt * 1.6 + (sd > 0 ? 0.5 : 0)) % 1, reach = ph < 0.4 ? eio(ph / 0.4) : 1 - (ph - 0.4) / 0.6, lift = ph < 0.4 ? Math.sin(ph / 0.4 * Math.PI) * 0.05 : 0;
      hand3(B(sd * 0.150, ICE + 0.015 + lift, -0.45 - reach * 0.18), [-sd * 0.06, 0, 1], [0, 1, 0], sd, { curl: 0.1 + lift * 2, cold: 0.6, elbow: B(sd * 0.240, ICE + 0.02, -0.12) }); }
    for (let k = 0; k < 8; k++) { const ph = (lt * 1.3 + k / 8) % 1, sd = k % 2 ? 1 : -1, p = B(sd * 0.3, ICE + 0.12 - ph * 0.12, -0.25); glowAt(p, 0.012, "200,230,250", 0.8 * (1 - ph)); } }, { bob: 0.2, hand: 0.6, vo: {} });
};
// L – the ice cracks under you: freeze, then it bursts
DRAW.crack = (t, lt, S) => {
  BITE = 1; const kt = S.k - S.s, z = 3.1, burst = clamp((lt - 1.25) / 0.8), sag = burst * 0.035, e = [0, ICE + 0.27 - sag, z], tg = [0, 0.15, z + 7];
  inHole(lt, e, tg, 58 + burst * 6, () => { crackDraw(CR_L, 0.22 * clamp(lt / 0.5) + 0.78 * eout(burst), { w: 1.3 });
    const B = BODY([0, 0, z], Math.PI);
    hand3(B(-0.156, ICE + 0.015 - sag, -0.5), [0.05, 0, 1], [0, 1, 0], -1, { curl: 0.12 + burst * 0.3, cold: 0.65, elbow: B(-0.225, ICE, -0.15) }); hand3(B(0.156, ICE + 0.015 - sag, -0.52), [-0.05, 0, 1], [0, 1, 0], 1, { curl: 0.12 + burst * 0.3, cold: 0.65, elbow: B(0.225, ICE, -0.16) }); }, { bob: 0, hand: 0.3 + burst * 1.5 });
};
// M – roll: the world spins, you roll sideways away from the cracks
DRAW.roll = (t, lt, S) => {
  BITE = 1; const u = eio(clamp(lt / ((S.e - S.s) - 0.6))), ang = u * 6.283 * 2, x = u * 3.4, e = [x, ICE + 0.25 + Math.abs(Math.sin(ang / 2)) * 0.12, 3.1], fwd = [Math.sin(ang) * 0.0, 0.05, 1];
  const up = [Math.sin(ang), Math.cos(ang), 0];
  view(lt, e, v3.add(e, v3.mul(fwd, 8)), 64, () => { lake({ hole: true, cx: x, cz: 3 }); farShore(lt); nearShore(lt); footprints(x, 3); crackDraw(CR_L, 1, { w: 1.3 }); }, { up, hand: 0.4 });
};
// N – a flashlight on the shore: someone with a torch at the bank, the beam finds you
const RES = [-2.5, 2.2, 47.5];
DRAW.light = (t, lt, S) => {
  BITE = 1; const u = eio(clamp(lt / (S.e - S.s))), e = [3.4, ICE + 0.3, 3.1], tg = v3.lerp([2, 1.2, 40], [-1.5, 2.6, 46], u);
  const sweep = Math.sin(lt * 1.1 - 1.2) * 0.5 * (1 - eout(clamp((lt - 2.2) / 1.2))), hit = [3.4 + sweep * 12, ICE, 5 + sweep * 3];
  view(lt, e, tg, 52 - u * 16, () => { lake({ hole: true, cx: e[0], cz: e[2] }); farShore(lt); nearShore(lt); footprints(e[0], e[2]);
    person(RES, Math.PI + 0.25, t, { outfit: "coat", pose: "torch", hair: HAIR.dark, ph: 0.4 });
    const hnd = xf([0.3, 1.82, 0.28], RES, Math.PI + 0.25); glowAt(hnd, 1.2, "255,245,215", 0.95); beam(hnd, hit, 2.2, "255,242,210", 0.22); pool(hit, 2.4, "255,236,200", 0.3);
    plight(hnd, [1, 0.95, 0.85], 1.2, 6); }, { hand: 0.7 });
};
// O – your dog runs to you across the ice: it never fell in
DRAW.dog2 = (t, lt, S) => {
  BITE = 1; const run = eout(clamp(lt / 2.3)), e = [3.4, ICE + 0.3, 3.1], dp = [2.95 + (1 - run) * -2, ICE, 3.1 - 10 + run * 8.3];
  const tg = v3.lerp([3.0, 0.4, -6], [dp[0], 0.55, dp[2]], 0.6 + 0.4 * run);
  view(lt, e, tg, 56 - run * 6, () => { lake({ hole: true, cx: e[0], cz: e[2] }); farShore(lt); footprints(e[0], e[2]);
    dog3(dp, 0.0 + (1 - run) * 0.2, t, { run: run < 0.97 ? 1 : 0, happy: 1, bark: run >= 0.97 ? Math.max(0, Math.sin(lt * 6)) * 0.6 : 0, look: run >= 0.97 ? Math.sin(lt * 2) * 0.2 : 0 });
    const hit = [3.4 + Math.sin(lt * 0.7) * 0.6, ICE, 4.0]; pool(hit, 2.4, "255,236,200", 0.22);
    if (run > 0.9) handsCam(lt, null, [0.24, -0.24, 0.55, 0.9, 0.4], { curl: 0.35, cold: 0.6 }); }, { hand: 0.6 + (run > 0.97 ? 0.4 : 0) });
};
// END – the dramatization card over the night lake (dog sitting by you, torch beam)
DRAW.end = (t, lt, S) => { DRAW.dog2(t, lt + 3, S); };

// ---------------------------------------------------------------- text + HUD (reference: small serif sentence lower middle, HEART RATE block left, red key word)
const CAP = SPOTK.cap, BPM = SPOTK.bpm, STATUS = SPOTK.st, TX = SPOTK.txt;   // TX: every other on-screen text (English or German, set by build_hf.py)
function bpmAt(t) { if (t <= BPM[0][0]) return BPM[0][1]; for (let i = 0; i + 1 < BPM.length; i++) { const [a, va] = BPM[i], [b, vb] = BPM[i + 1]; if (t < b) return va + (vb - va) * eio((t - a) / (b - a)); } return BPM[BPM.length - 1][1]; }
function wrapWords(words, size, maxW) { ctx.font = SERIF(size, 600); const sp = ctx.measureText(" ").width, lines = []; let cur = [], w = 0; for (const wd of words) { const ww = ctx.measureText(wd.s).width; if (cur.length && w + sp + ww > maxW) { lines.push({ ws: cur, w }); cur = []; w = 0; } w += (cur.length ? sp : 0) + ww; cur.push({ ...wd, w: ww }); } if (cur.length) lines.push({ ws: cur, w }); return { lines, sp }; }
function richText(text, key, cx, cy, size, a, maxW = 820, lh = 1.25, o = {}) {   // white serif with one red key phrase, centred lines
  const kw = key ? key.split(" ") : [], toks = text.split(" "); let ki = -1; for (let i = 0; i + kw.length <= toks.length && kw.length; i++) if (kw.every((k, j) => toks[i + j] === k)) { ki = i; break; }
  const words = toks.map((s, i) => ({ s, red: ki >= 0 && i >= ki && i < ki + kw.length })); let L = wrapWords(words, size, maxW);
  if (L.lines.length > 1) { let lo = maxW * 0.4, hi = maxW; for (let k = 0; k < 14; k++) { const m = (lo + hi) / 2; if (wrapWords(words, size, m).lines.length > L.lines.length) lo = m; else hi = m; } L = wrapWords(words, size, hi + 1); }   // balanced lines: no lone last word
  ctx.save(); ctx.globalAlpha = a; ctx.font = SERIF(size, o.weight || 600); ctx.textBaseline = "middle"; ctx.textAlign = "left"; ctx.shadowColor = "rgba(0,0,0,.8)"; ctx.shadowBlur = o.blur ?? 14;
  const y0 = cy - (L.lines.length - 1) * size * lh / 2;
  L.lines.forEach((ln, r) => { let x = cx - ln.w / 2; for (const w of ln.ws) { ctx.fillStyle = w.red ? RD : WH; ctx.fillText(w.s, x, y0 + r * size * lh); x += w.w + L.sp; } });
  ctx.restore();
}
function caption(t) {
  const si = sceneAt(t), S = SCENES[si], c = CAP[S.id]; if (!c) return; const lt = t - S.s, d = S.e - S.s;
  const a = clamp((lt - 0.2) / 0.3) * (lt > d - 0.55 ? lerp(1, 0.25, clamp((lt - (d - 0.55)) / 0.4)) : 1); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a * 0.55; const g = ctx.createRadialGradient(540, 1318, 40, 540, 1318, 520); g.addColorStop(0, "rgba(4,10,20,.75)"); g.addColorStop(1, "rgba(4,10,20,0)"); ctx.translate(540, 1318); ctx.scale(1, 0.32); ctx.translate(-540, -1318); ctx.fillStyle = g; ctx.fillRect(0, 1318 - 520, W, 1040); ctx.restore();
  richText(c[0], c[1], 540, 1318, 54, a, 820);
}
function hud(t) {
  if (t < SPOTK.hud0 || t > SPOTK.end0 - 0.1) return; const a = clamp((t - SPOTK.hud0) / 0.3) * clamp((SPOTK.end0 - 0.1 - t) / 0.25), x = 96, y = 752, S = SCENES[sceneAt(t)];
  ctx.save(); ctx.globalAlpha = a; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; ctx.shadowColor = "rgba(0,0,0,.8)"; ctx.shadowBlur = 14;
  ctx.font = SERIF(24, 700); ctx.letterSpacing = "4px"; ctx.fillStyle = wa(0.92); ctx.fillText(TX.hr, x, y); ctx.letterSpacing = "0px";
  const v = Math.round(bpmAt(t)), beatK = (() => { const ph = ((t * v / 60) % 1); return ph < 0.12 ? 1 + 0.04 * (1 - ph / 0.12) : 1; })();
  ctx.save(); ctx.translate(x - 2, y + 70); ctx.scale(beatK, beatK); ctx.font = SERIF(80, 600); ctx.fillStyle = WH; ctx.fillText(v + " BPM", 0, 0); ctx.restore();
  const st = STATUS[S.id] || ""; ctx.font = SERIF(22, 700); ctx.letterSpacing = "3px"; ctx.fillStyle = wa(0.8); ctx.globalAlpha = a * clamp((t - S.s) / 0.25 + 0.2); ctx.fillText(st, x, y + 108); ctx.letterSpacing = "0px";
  ctx.restore();
}
function titleCard(t) {   // frame 0: the question, white with the red key word (like the reference's opening)
  const a = t > SPOTK.loop0 ? clamp((t - SPOTK.loop0 - 0.15) / 0.3) : clamp((SPOTK.title1 - t) / 0.3); if (a <= 0) return;
  ctx.save(); const g = ctx.createLinearGradient(0, 300, 0, 900); g.addColorStop(0, "rgba(4,10,20,0)"); g.addColorStop(0.5, `rgba(4,10,20,${0.35 * a})`); g.addColorStop(1, "rgba(4,10,20,0)"); ctx.fillStyle = g; ctx.fillRect(0, 300, W, 600); ctx.restore();
  richText(TX.t1[0], TX.t1[1], 540, 548, 86, a, 1000, 1.15, { weight: 600 }); richText(TX.t2[0], TX.t2[1], 540, 650, 86, a, 1000, 1.15, { weight: 600 });
}
function endCard(t) {
  if (t < SPOTK.end0 || t > SPOTK.loop0) return; const lt = t - SPOTK.end0, a = clamp(lt / 0.4) * clamp((SPOTK.loop0 - t) / 0.15);
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = "rgba(4,9,18,.55)"; ctx.fillRect(0, 0, W, H); ctx.restore();
  ctx.save(); ctx.globalAlpha = a; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.shadowColor = "rgba(0,0,0,.8)"; ctx.shadowBlur = 12;
  ctx.font = SERIF(24, 700); ctx.letterSpacing = "6px"; ctx.fillStyle = wa(0.85); ctx.fillText(TX.dram, 540, 700); ctx.letterSpacing = "0px";
  ctx.font = SERIF(76, 600); ctx.fillStyle = WH; ctx.fillText(TX.e1, 540, 790); ctx.fillText(TX.e2, 540, 872); ctx.restore();
  richText(TX.fact, "", 540, 1010, 38, a * clamp((lt - 0.3) / 0.4), 860, 1.3);
  richText(TX.q[0], TX.q[1], 540, 1170, 46, a * clamp((lt - 0.8) / 0.4), 860, 1.25);
  ctx.save(); ctx.globalAlpha = a * clamp((lt - 1.1) / 0.4); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = MS(24, 800); ctx.letterSpacing = "6px"; ctx.fillStyle = WH; ctx.fillText("DENK.NACH", 556, 1290); ctx.letterSpacing = "0px"; ctx.fillStyle = RD; ctx.fillRect(400, 1282, 14, 14); ctx.restore();
}
// ---- per-scene screen FX: snow, breath, under-water, splash, lens water, bloom, night grade
const FX = { walk: { snow: 1, br: 1.1 }, under: { under: 1 }, gasp: { snow: 0.8, br: 0.55, drops: 1 }, breathe: { snow: 0.8, br: [0.65, 1.7] }, turn: { snow: 0.9, br: 1.2 }, snap: { snow: 0.8, br: 0.8 },
  heavy: { snow: 0.7, br: 0.7 }, dog: { snow: 1, br: 0.75 }, minutes: { snow: 0.7, br: 0.9 }, kick: { snow: 0.8, br: 0.6 }, slide: { snow: 0.9, br: 0.7 }, crack: { snow: 0.9, br: 0.65 },
  roll: { snow: 0.6, br: 0 }, light: { snow: 1, br: 0.9 }, dog2: { snow: 1, br: 1.1 }, end: { snow: 1, br: 1.4 } };
function postFX(t) {
  const si = sceneAt(t), S = SCENES[si], lt = t - S.s, F = FX[S.id] || {};
  if (S.id === "under") { underFX(t, clamp(1 - (lt - 2.85) / 0.25), 1 + Math.max(0, 1 - lt / 0.8) * 2, 0.22 + 0.6 * Math.max(0, 1 - lt / 0.6)); if (lt < 0.5) { ctx.fillStyle = `rgba(230,245,250,${0.8 * (1 - lt / 0.5)})`; ctx.fillRect(0, 0, W, H); } }
  for (const [a, b] of SPOTK.dunks) if (t >= a && t < b) { const u = (t - a) / (b - a), k = Math.min(1, Math.min(u, 1 - u) * 6); ctx.save(); ctx.beginPath(); ctx.rect(0, 1920 * (1 - k), W, 1920 * k + 10); ctx.clip(); underFX(t, 1, 1.5); ctx.restore(); }
  if (F.snow) snowFX(t, F.snow, S.id === "roll" ? 0 : 0.22);
  if (F.br) { const per = Array.isArray(F.br) ? lerp(F.br[0], F.br[1], eio(clamp(lt / (S.e - S.s)))) : F.br; breath(t, per, 0.2, S.s); }
  for (const s0 of SPOTK.splash) splashFX(t, s0);
  if (S.id === "kick") kickSplash(lt, KICKS);
  if (F.drops || (S.id === "gasp")) lensDrops(t, 16, clamp(1 - lt / 3.5) + 0.2);
  if (["snap", "heavy"].includes(S.id)) lensDrops(t, 10, 0.6);
  bloom(S.id === "light" ? 0.75 : 0.5, 0.6);
  grade({ teal: 0.32, vig: S.id === "crack" ? 0.75 : 0.6, sat: S.id === "crack" ? clamp((lt - 0.7) / 0.15) * clamp((1.3 - lt) / 0.1) * 0.8 : 0 });
}
function hudSpot(t) { postFX(t); if (SPOTK.cover) { titleCard(0); return; } titleCard(t); hud(t); caption(t); endCard(t); }
