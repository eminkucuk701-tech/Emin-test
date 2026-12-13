// ---------------------------------------------------------------- Folge 38 "Was, wenn deine Katze dich um 3 Uhr weckt?" – first-person low-poly 3D like Folge 34–37, with a narrator
const SERIF = (s, w = 600) => `${w} ${s}px "Crimson Pro", Georgia, serif`;
const WH = "#F3EEE4", RD = "#E5443D";
const wa = (a) => `rgba(243,238,228,${a})`;
const SKN = "#D7A488", SLV = "#3B4A6B", CUFF = "#27304A";   // grey-blue pyjama sleeve
const ICE = 0;
function setCamUp(e, t, up, fovDeg) { const fwd = v3.norm(v3.sub(t, e)), right = v3.norm(v3.cross(fwd, up)), u2 = v3.cross(right, fwd); CAM = { e, fwd, right, up: u2, f: 960 / Math.tan(fovDeg * Math.PI / 360) }; }
const CS = (x, y, z) => v3.add(CAM.e, v3.add(v3.mul(CAM.right, x), v3.add(v3.mul(CAM.up, y), v3.mul(CAM.fwd, z))));   // camera space (attached to the head)

//## hands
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
function breath(t, period, a = 0.22, t0 = 0) { if (period <= 0) return; ctx.save(); for (let k = 0; k < 3; k++) { const ph = ((t - t0) / period - k) , n = Math.floor(ph); if (n < 0) continue; const u = (t - t0 - (n + k) * period) / (period * 2.2); if (u < 0 || u > 1) continue;
  const x = 540 + Math.sin(n * 2.3) * 40, y = 1820 - u * 520, r = 140 + u * 420; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(225,235,245,${a * (1 - u) * Math.min(1, u * 8)})`); g.addColorStop(1, "rgba(225,235,245,0)"); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); } ctx.restore(); }
//## text
const CAP = SPOTK.cap, BPM = SPOTK.bpm, STATUS = SPOTK.st, TX = SPOTK.txt;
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
  const si = sceneAt(t), S = SCENES[si], c = CAP[S.id]; if (!c || S.id === "s14" || t > SPOTK.loop0) return; const lt = t - S.s, d = S.e - S.s;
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
// ---------------------------------------------------------------- shared look
function whiteout(a, col = "225,238,245") { if (a <= 0) return; ctx.save(); ctx.fillStyle = `rgba(${col},${a})`; ctx.fillRect(-300, -300, 1680, 2520); ctx.restore(); }
const LOOK = (yaw, pitch = 0) => [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)];   // yaw 0 = down the tunnel (-z), PI = back to the shaft (+z)
const KEY = (k, x) => { if (x <= k[0][0]) return k[0][1]; for (let i = 0; i + 1 < k.length; i++) { const [a, va] = k[i], [b, vb] = k[i + 1]; if (x < b) return va + (vb - va) * eio((x - a) / (b - a)); } return k[k.length - 1][1]; };
const SS = (id) => { const s = SCENES.find((q) => q.id === id); return s ? s.s : 0; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const Q = (pts, col, o = {}) => face(pts, col, { both: true, ...o });
function wallDraw(p00, p10, p01, w, h, draw, zs = -0.06) { const p11 = v3.add(p10, v3.sub(p01, p00)); faceFn([p00, p10, p11, p01], () => { ctx.save(); if (affineTo(p00, p10, p01, w, h)) draw(); ctx.restore(); }, zs); }
function litAt(p) { let l = AMB * 0.35; for (const L of PLIGHTS) { const d2 = (L.p[0] - p[0]) ** 2 + (L.p[1] - p[1]) ** 2 + (L.p[2] - p[2]) ** 2; l += L.i * 0.8 / (1 + d2 / (L.r * L.r)); } const z = toView(p)[2]; return clamp(l) * (1 - clamp((z - FOG.near) / FOG.far) * FOG.max); }

// ---------------------------------------------------------------- the place: your bedroom on the 2nd floor (floor at y = FY), the street below (y = 0)
const FY = 3.0, RX0 = -1.8, RX1 = 1.8, RZ0 = -2.2, RZ1 = 2.2, RH = 2.5;
const WIN = { z0: -1.45, z1: -0.25, y0: 0.9, y1: 2.1 }, DOOR = { x0: -1.3, x1: -0.45, h: 2.05 };
const WALLC = ["#5C6375", "#596071", "#5F6678"], FLOORC = ["#5E4C3F", "#584739", "#625043"], CEILC = "#5F6678";
const EVT = SPOTK.ev;
const faceTo = (a, b) => Math.atan2(-(b[0] - a[0]), b[2] - a[2]);
const BED = { x0: 0.1, x1: 1.5, z0: 0.2, z1: 2.2 };
function inRoom(p) { return p[0] > RX0 && p[0] < RX1 && p[1] > FY && p[1] < FY + RH && p[2] > RZ0 && p[2] < RZ1; }
function solidAt(p) { const y = p[1] - FY; if (p[0] > BED.x0 && p[0] < BED.x1 && p[2] > BED.z0 && p[2] < BED.z1 && y < 0.6 && y > 0.2) return true; if (p[0] < -1.2 && p[2] > 0.2 && p[2] < 1.6 && y < 2.1) return true; return false; }
function rayHitR(e, d, max = 9) { if (!inRoom(e)) return v3.add(e, v3.mul(d, 5)); let s = 0.05; while (s < max) { const p = v3.add(e, v3.mul(d, s)); if (!inRoom(p) || solidAt(p)) return v3.add(e, v3.mul(d, Math.max(0.1, s - 0.03))); s += 0.03; } return v3.add(e, v3.mul(d, max)); }
// a wall at x = c (axis "x") or z = c (axis "z"), split into tiles (sorting next to furniture); hole = [a0, a1, y0, y1] is left open
function wallT(axis, c, a0, a1, y0, y1, cols, hole, step = 0.5) {
  for (let a = a0; a < a1 - 1e-6; a += step) for (let y = y0; y < y1 - 1e-6; y += step) { const a2 = Math.min(a + step, a1), y2 = Math.min(y + step, y1);
    if (hole && a >= hole[0] - 1e-6 && a2 <= hole[1] + 1e-6 && y >= hole[2] - 1e-6 && y2 <= hole[3] + 1e-6) continue;
    const k = ((Math.round(a / step) * 7 + Math.round(y / step) * 3) % cols.length + cols.length) % cols.length, col = cols[k];
    if (axis === "x") Q([[c, y, a], [c, y, a2], [c, y2, a2], [c, y2, a]], col); else Q([[a, y, c], [a2, y, c], [a2, y2, c], [a, y2, c]], col); } }
function roomShell(o) {
  for (let x = RX0; x < RX1 - 1e-6; x += 0.3) for (let z = RZ0; z < RZ1 - 1e-6; z += 0.6) { const k = (Math.round(x / 0.3) * 5 + Math.round(z / 0.6) * 3) % 3;
    face([[x, FY, z], [x, FY, z + 0.6], [x + 0.3, FY, z + 0.6], [x + 0.3, FY, z]], FLOORC[(k + 3) % 3], { ground: true, lit: true }); }
  for (let x = RX0; x < RX1 - 1e-6; x += 0.6) for (let z = RZ0; z < RZ1 - 1e-6; z += 0.6) Q([[x, FY + RH, z], [x + 0.6, FY + RH, z], [x + 0.6, FY + RH, z + 0.6], [x, FY + RH, z + 0.6]], CEILC);
  // walls: x = RX0 (wardrobe), x = RX1 (window), z = RZ0 (door), z = RZ1 (bed head) – hole snapped to the 0.3 grid
  wallT("x", RX0, RZ0, RZ1, FY, FY + RH, WALLC, null, 0.55);
  wallT("x", RX1, RZ0, RZ1, FY, FY + RH, WALLC, [WIN.z0, WIN.z1, FY + WIN.y0, FY + WIN.y1], 0.3);
  wallT("z", RZ0, RX0, RX1, FY, FY + RH, WALLC, [-1.35, -0.45, FY, FY + 2.1], 0.45);
  wallT("z", RZ1, RX0, RX1, FY, FY + RH, WALLC, null, 0.6);
  // skirting
  for (const [a, b] of [[[RX0 + 0.01, FY, RZ0], [RX0 + 0.01, FY, RZ1]], [[RX0, FY, RZ1 - 0.01], [RX1, FY, RZ1 - 0.01]]]) Q([a, b, v3.add(b, [0, 0.08, 0]), v3.add(a, [0, 0.08, 0])], "#4C5266");
}
function bedSet(o) {
  const W = "#4E3E35", Wd = "#43352D";
  for (const [x, z] of [[BED.x0 + 0.06, BED.z0 + 0.06], [BED.x1 - 0.06, BED.z0 + 0.06], [BED.x0 + 0.06, BED.z1 - 0.1], [BED.x1 - 0.06, BED.z1 - 0.1]]) box([x, FY, z], 0.07, 0.24, 0.07, Wd);
  box([0.8, FY + 0.24, 1.2], 1.42, 0.14, 2.0, W); box([0.8, FY + 0.38, 1.2], 1.36, 0.16, 1.94, "#C9CED8", { cols: { top: "#D7DBE4" } });
  box([0.8, FY, 2.16], 1.5, 1.05, 0.07, W, { cols: { front: "#56453B" } });
  if (!o.noPillow) ellip([0.8, FY + 0.62, 1.88], 0.33, 0.07, 0.17, "#E3E6EE", { nl: 4, no: 10 });
  if (o.blanket !== false) { box([0.8, FY + 0.54, 0.86], 1.44, 0.08, 1.3, "#3D5A88", { cols: { top: "#45659A" } }); box([0.8, FY + 0.54, 1.5], 1.44, 0.11, 0.16, "#4A6CA3"); }
  else { ellip([1.05, FY + 0.56, 0.9], 0.3, 0.05, 0.35, "#D1D5DE", { nl: 3, no: 8 }); }
  // nightstand + drawer (opens toward -z) with the 9-volt battery; phone on top until picked up
  const nx = -0.17, nz = 1.86; box([nx, FY, nz], 0.46, 0.52, 0.44, "#5B4738", { cols: { top: "#66503F" } });
  const dr = (o.drawer || 0) * 0.3, df = nz - 0.22 - dr;
  box([nx, FY + 0.3, df + 0.2], 0.4, 0.15, 0.4, "#6A5444", { cols: { top: "#2E241D", front: "#725B49" } });
  tube([nx - 0.06, FY + 0.39, df - 0.012], [nx + 0.06, FY + 0.39, df - 0.012], 0.008, 0.008, "#B9B39F", { n: 4 });
  if (dr > 0.05) { const bp = [nx + 0.04, FY + 0.455, df + 0.12]; box(bp, 0.048, 0.026, 0.026 * 1.0 + 0.04, "#2C2F35", { cols: { top: "#E2B23B" } }); tube(v3.add(bp, [-0.012, 0.026, -0.02]), v3.add(bp, [-0.012, 0.038, -0.02]), 0.005, 0.005, "#C8CCD2", { n: 5, capB: true }); tube(v3.add(bp, [0.012, 0.026, -0.02]), v3.add(bp, [0.012, 0.038, -0.02]), 0.007, 0.007, "#C8CCD2", { n: 6, capB: true }); }
  if (!o.phoneGone) box([nx + 0.05, FY + 0.52, nz], 0.075, 0.01, 0.155, "#16181D", { cols: { top: "#20242C" } });
  // lamp on the nightstand (off)
  cyl([nx - 0.12, FY + 0.52, nz + 0.08], 0.05, 0.03, "#C4C0B5", 8); tube([nx - 0.12, FY + 0.55, nz + 0.08], [nx - 0.12, FY + 0.82, nz + 0.08], 0.012, 0.012, "#C4C0B5", { n: 5 }); cone([nx - 0.12, FY + 0.78, nz + 0.08], 0.11, 0.15, "#D8D1C0", 8);
}
function furniture(o) {
  box([-1.5, FY, 0.9], 0.58, 2.1, 1.4, "#544439", { cols: { side: "#5B4A3E" } });
  for (const z of [0.9]) tube([-1.205, FY + 0.05, z], [-1.205, FY + 2.05, z], 0.006, 0.006, "#3A2F28", { n: 4 });
  for (const z of [0.8, 1.0]) tube([-1.2, FY + 1.0, z], [-1.2, FY + 1.2, z], 0.01, 0.01, "#B7B2A4", { n: 4 });
  // rug, cat bowl, a toy mouse
  face([[-0.6, FY + 0.005, -0.9], [-0.6, FY + 0.005, 0.6], [0.4, FY + 0.005, 0.6], [0.4, FY + 0.005, -0.9]], "#7A4E4E", { ground: true, lit: true, bias: 2 });
  cyl([-0.9, FY, -1.6], 0.09, 0.05, "#C5523E", 9); cyl([-0.9, FY + 0.05, -1.6], 0.07, 0.005, "#8B5A2B", 9);
  ellip([0.2, FY + 0.025, -0.3], 0.035, 0.025, 0.05, "#9EA2A8", { nl: 3, no: 6 }); tube([0.2, FY + 0.02, -0.35], [0.22, FY + 0.01, -0.48], 0.004, 0.002, "#C88C8C", { n: 3 });
  // picture on the bed wall, shelf with plant
  box([0.8, FY + 1.35, 2.19], 0.7, 0.5, 0.02, "#2B2E36", { cols: { front: "#3D5C77" } });
  box([-0.9, FY + 1.5, 2.1], 0.7, 0.03, 0.2, "#5B4738"); cyl([-1.05, FY + 1.53, 2.1], 0.06, 0.1, "#B86F4D", 7); blob([-1.05, FY + 1.7, 2.1], 0.11, "#4C7A4A", 6);
  // smoke detector on the ceiling (lid hangs open, no battery, no LED)
  const dp = [0.2, FY + RH, -0.4]; cyl([dp[0], dp[1] - 0.035, dp[2]], 0.075, 0.035, "#E5E5DF", 10);
  if (o.detOpen) { const h = [dp[0] + 0.075, dp[1] - 0.035, dp[2]]; Q([h, v3.add(h, [0.02, -0.14, 0.05]), v3.add(h, [0.02, -0.14, -0.05]), h], "#ECECE6"); face([[dp[0] - 0.04, dp[1] - 0.036, dp[2] - 0.03], [dp[0] + 0.04, dp[1] - 0.036, dp[2] - 0.03], [dp[0] + 0.04, dp[1] - 0.036, dp[2] + 0.03], [dp[0] - 0.04, dp[1] - 0.036, dp[2] + 0.03]], "#1C1D20", { both: true }); }
}
function doorSet(o) {
  const a = o.doorA || 0, hx = DOOR.x0, w = DOOR.x1 - DOOR.x0, z = RZ0 + 0.03, dirX = [Math.cos(a), 0, Math.sin(a)];
  // frame
  for (const x of [DOOR.x0 - 0.05, DOOR.x1 + 0.05]) box([x, FY, RZ0 + 0.02], 0.08, 2.12, 0.08, "#A6A399");
  box([(DOOR.x0 + DOOR.x1) / 2, FY + 2.06, RZ0 + 0.02], w + 0.18, 0.07, 0.08, "#A6A399");
  if (a > 0.02) { // the opening behind: the corridor on fire (only in the vision)
    Q([[DOOR.x0, FY, RZ0 - 0.01], [DOOR.x1, FY, RZ0 - 0.01], [DOOR.x1, FY + DOOR.h, RZ0 - 0.01], [DOOR.x0, FY + DOOR.h, RZ0 - 0.01]], "#FF8A2A", { emit: true, lum: 1.25 }); }
  const P = (u, y, d = 0) => [hx + dirX[0] * u * w + (a > 0 ? 0 : 0), FY + y, z + dirX[2] * u * w + d];
  const n = [ -dirX[2], 0, dirX[0] ];
  obox(v3.add(P(0.5, 1.03), v3.mul(n, 0.02)), v3.mul(dirX, w / 2), [0, 1.0, 0], v3.mul(n, 0.02), "#9D9A92", { both: true });
  for (const [y0, y1] of [[0.25, 0.95], [1.15, 1.85]]) { const c = v3.add(P(0.5, (y0 + y1) / 2), v3.mul(n, 0.042)); obox(c, v3.mul(dirX, w * 0.36), [0, (y1 - y0) / 2, 0], v3.mul(n, 0.004), "#938F87"); }
  const hp = v3.add(P(0.88, 1.02), v3.mul(n, 0.05)); tube(v3.add(P(0.88, 1.02), v3.mul(n, 0.04)), hp, 0.012, 0.012, "#B7B9BD", { n: 5 }); tube(hp, v3.add(hp, v3.mul(dirX, -0.12)), 0.011, 0.011, "#C3C5C9", { n: 5, capB: true });
}
function gapGlow(k, t) {   // the orange line under the door, flickering
  if (k <= 0) return; OVER.push(() => { const a = projW([DOOR.x0 + 0.02, FY + 0.012, RZ0 + 0.04]), b = projW([DOOR.x1 - 0.02, FY + 0.012, RZ0 + 0.04]); if (!a || !b) return;
    const fl = 0.75 + 0.25 * Math.sin(t * 23) * Math.sin(t * 7.3); ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
    for (const [wd, al] of [[Math.max(3, a[2] * 0.06), 0.25], [Math.max(2, a[2] * 0.022), 0.6], [Math.max(1, a[2] * 0.008), 1.0]]) { ctx.strokeStyle = `rgba(255,${140 + 60 * al},${60 * al},${al * k * fl})`; ctx.lineWidth = wd; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], r = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.9, g = ctx.createRadialGradient(m[0], m[1], 0, m[0], m[1], r); g.addColorStop(0, `rgba(255,120,40,${0.28 * k * fl})`); g.addColorStop(1, "rgba(255,120,40,0)");
    ctx.fillStyle = g; ctx.save(); ctx.translate(m[0], m[1]); ctx.scale(1, 0.45); ctx.translate(-m[0], -m[1]); ctx.fillRect(m[0] - r, m[1] - r, 2 * r, 2 * r); ctx.restore(); ctx.restore(); }); }
// smoke: puffs creeping in under the door along the floor, a layer under the ceiling
function puff(p, r, a, col = "96,99,108") { OVER.push(() => { const q = projW(p); if (!q) return; const R = Math.min(900, r * q[2]); if (R < 2) return; const g = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], R);
  g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.6, `rgba(${col},${a * 0.5})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.fillRect(q[0] - R, q[1] - R, 2 * R, 2 * R); }); }
function smoke(t, gap, ceil, reach = 1.6, block = 0) {
  if (gap > 0) for (let i = 0; i < 26; i++) { const u = ((t * 0.18 + rnd(i * 3)) % 1), x = lerp(DOOR.x0 + 0.05, DOOR.x1 - 0.05, rnd(i * 5)) + Math.sin(t * 0.7 + i) * 0.12 * u, z = RZ0 + 0.05 + u * reach * (1 - block * 0.85), y = FY + 0.03 + u * u * 0.9 + rnd(i * 7) * 0.05;
    puff([x, y, z], 0.14 + u * 0.4, gap * 0.45 * Math.sin(Math.PI * Math.min(1, u * 1.2)) * (1 - block * 0.6)); }
  if (ceil > 0) for (let i = 0; i < 34; i++) { const x = lerp(RX0 + 0.2, RX1 - 0.2, rnd(i * 11)) + Math.sin(t * 0.21 + i) * 0.25, z = lerp(RZ0 + 0.2, RZ1 - 0.2, rnd(i * 13)) + Math.cos(t * 0.17 + i * 2) * 0.25, y = FY + RH - 0.1 - rnd(i * 17) * 0.55 * ceil;
    puff([x, y, z], 0.55 + rnd(i * 19) * 0.4, 0.22 * ceil); }
}
function windowSet(o) {
  const x = RX1, op = o.win || 0, F = "#D8D5CC";
  for (const z of [WIN.z0 - 0.04, WIN.z1 + 0.04]) box([x, FY + WIN.y0 - 0.04, z], 0.16, WIN.y1 - WIN.y0 + 0.08, 0.06, F);
  for (const y of [WIN.y0 - 0.06, WIN.y1]) box([x, FY + y, (WIN.z0 + WIN.z1) / 2], 0.16, 0.06, WIN.z1 - WIN.z0 + 0.12, F);
  box([x - 0.12, FY + WIN.y0 - 0.06, (WIN.z0 + WIN.z1) / 2], 0.14, 0.04, WIN.z1 - WIN.z0 + 0.2, "#E3E0D7");   // sill
  // two casements, hinged at the outer edges, opening inward (-x)
  const zm = (WIN.z0 + WIN.z1) / 2, hw = (WIN.z1 - WIN.z0) / 2;
  for (const sd of [-1, 1]) { const hz = sd < 0 ? WIN.z0 : WIN.z1, ang = op * 1.25, d = [-Math.sin(ang), 0, -sd * Math.cos(ang)], p0 = [x - 0.03, FY + WIN.y0, hz], p1 = v3.add(p0, v3.mul(d, hw)), up = WIN.y1 - WIN.y0;
    face([p0, p1, v3.add(p1, [0, up, 0]), v3.add(p0, [0, up, 0])], "#9DB4D6", { both: true, alpha: 0.16, emit: true, lum: 0.8 });
    for (const [a, b] of [[p0, p1], [v3.add(p0, [0, up, 0]), v3.add(p1, [0, up, 0])], [p0, v3.add(p0, [0, up, 0])], [p1, v3.add(p1, [0, up, 0])]]) tube(a, b, 0.022, 0.022, F, { n: 4 });
    if (sd > 0) { const hp = v3.add(p1, [0, up * 0.5, 0]); tube(hp, v3.add(hp, [-0.04, 0, 0]), 0.01, 0.01, "#C9CBCF", { n: 4 }); tube(v3.add(hp, [-0.04, 0, 0]), v3.add(hp, [-0.04, -0.1 + op * 0.1, 0]), 0.009, 0.009, "#C9CBCF", { n: 4, capB: true }); } }
}
// the street outside: houses opposite (x 15..), lamps, parked cars, the fire engine, the ladder; our own facade (x = RX1 + 0.25) when seen from outside
const HOUSES = (() => { const a = []; let z = -40; let k = 0; while (z < 40) { const w = 7 + rnd(k * 3) * 4, h = 9 + rnd(k * 5) * 6; a.push({ z, w, h, k, col: ["#3E4556", "#454B5C", "#3A4050", "#4A4F5E"][k % 4] }); z += w + 0.4; k++; } return a; })();
function street(t, o) {
  face([[RX1 + 0.3, 0, -60], [RX1 + 0.3, 0, 60], [40, 0, 60], [40, 0, -60]], "#2E333D", { ground: true, lit: true });
  face([[RX1 + 0.3, 0.01, -60], [RX1 + 0.3, 0.01, 60], [RX1 + 2.4, 0.01, 60], [RX1 + 2.4, 0.01, -60]], "#3A3F4A", { ground: true, lit: true, bias: 1 });
  face([[9.2, 0.01, -60], [9.2, 0.01, 60], [11, 0.01, 60], [11, 0.01, -60]], "#3A3F4A", { ground: true, lit: true, bias: 1 });
  for (let z = -30; z < 30; z += 4) face([[6.4, 0.012, z], [6.4, 0.012, z + 2], [6.6, 0.012, z + 2], [6.6, 0.012, z]], "#8E8E86", { ground: true, lit: true, bias: 2 });
  const lit = o.lit || 0;
  for (const H of HOUSES) { box([11 + 4, 0, H.z + H.w / 2], 8, H.h, H.w, H.col, { cols: { side: H.col } });
    for (let fl = 0; fl < Math.floor(H.h / 3) ; fl++) for (let c = 0; c < Math.floor(H.w / 2.2); c++) { const z0 = H.z + 0.8 + c * 2.2, y0 = 1.2 + fl * 3, on = rnd(H.k * 31 + fl * 7 + c) < 0.18 + lit * 0.6 * (rnd(H.k * 13 + fl * 3 + c * 5) < 0.7 ? 1 : 0);
      face([[10.99, y0, z0], [10.99, y0, z0 + 1.1], [10.99, y0 + 1.4, z0 + 1.1], [10.99, y0 + 1.4, z0]], on ? "#F2C678" : "#1A1F2A", on ? { both: true, emit: true, lum: 1.05 } : { both: true }); } }
  for (const z of [-14, 2, 18]) streetLamp(9.8, z, { dir: -1, h: 5.4, i: 1.8, r: 7 }); for (const z of [-6, 10]) streetLamp(RX1 + 1.6, z, { dir: 1, h: 5.4, i: 1.5, r: 6 });
  for (const [z, c] of [[-11, "#5B6B85"], [7, "#8A3A34"], [12.5, "#B9B9B3"]]) { box([8.4, 0, z], 1.8, 0.7, 4.2, c); box([8.4, 0.7, z + 0.2], 1.6, 0.55, 2.3, "#2B323F"); }
  if (o.truck) fireTruck(t, o);
}
function fireTruck(t, o) {
  const x = 8.2, z = -6.5, R = "#B5271F", Rd = "#8E1E19";
  box([x, 0.35, z - 4.0], 2.4, 2.4, 2.0, R, { cols: { top: "#C8C8C2" } }); box([x, 1.6, z - 4.95], 2.2, 0.9, 0.06, "#1E2A3A");
  box([x, 0.35, z], 2.4, 2.5, 6.0, R, { cols: { top: "#9A9C9F" } }); box([x, 1.2, z], 2.42, 0.18, 6.02, "#E9E6DC");
  for (const zz of [z - 4.2, z - 1.5, z + 1.8]) for (const sd of [-1, 1]) cylX([x + sd * 1.15, 0.45, zz], 0.45, 0.3, "#1B1C1F", 10);
  blueLights([x, 2.75, z - 4.6], t, 0, {}); blueLights([x, 2.85, z + 2.8], t, 1.3, {});
  glowAt([x - 1.0, 1.0, z - 5.0], 0.8, "255,240,200", 0.7); glowAt([x + 1.0, 1.0, z - 5.0], 0.8, "255,240,200", 0.7);
  // turntable ladder from the truck to our window
  const base = [x - 0.2, 3.05, z + 0.6], tip0 = [RX1 + 0.45, FY + 0.75, (WIN.z0 + WIN.z1) / 2], tip = v3.lerp(v3.add(base, v3.mul(v3.norm(v3.sub(tip0, base)), 1.2)), tip0, o.lad ?? 1);
  box([x - 0.2, 2.85, z + 0.6], 1.1, 0.25, 1.1, "#B9BCC0");
  const d = v3.norm(v3.sub(tip, base)), side = v3.norm(v3.cross(d, [0, 1, 0])), L = dist(tip, base);
  for (const sd of [-1, 1]) tube(v3.add(base, v3.mul(side, sd * 0.26)), v3.add(tip, v3.mul(side, sd * 0.26)), 0.035, 0.035, "#8E949B", { n: 4 });
  for (let s = 0.3; s < L; s += 0.32) { const c = v3.add(base, v3.mul(d, s)); tube(v3.add(c, v3.mul(side, -0.26)), v3.add(c, v3.mul(side, 0.26)), 0.016, 0.016, "#7F858C", { n: 4 }); }
  if (o.fighter) { const fp = v3.add(tip, v3.mul(d, -0.9)); person([fp[0], fp[1] - 0.3, fp[2]], Math.PI / 2, t, { top: "#2D3442", legs: "#2D3442", shoe: "#111", skin: "#C99A7E", hair: "#E5D94A", pose: "stand", noShadow: true });
    glowAt(v3.add(fp, [0, 1.2, 0]), 0.5, "255,250,200", 0.5); }
  for (const zz of [z - 6.5, z + 4.5]) person([x - 2.0, 0, zz], Math.PI / 2, t, { top: "#2D3442", legs: "#2D3442", shoe: "#111", skin: "#C99A7E", hair: "#E5D94A", pose: "stand" });
}
function facade(t, o) {   // our building from outside: wall x = RX1 + 0.25, our window lit orange from the inside
  const x = RX1 + 0.25, hole = [WIN.z0, WIN.z1, FY + WIN.y0, FY + WIN.y1];
  for (let z = -9; z < 9 - 1e-6; z += 0.6) for (let y = 0; y < 9 - 1e-6; y += 0.6) { const z2 = z + 0.6, y2 = y + 0.6; if (z2 > hole[0] + 1e-6 && z < hole[1] - 1e-6 && y2 > hole[2] + 1e-6 && y < hole[3] - 1e-6) continue;
    Q([[x, y, z], [x, y, z2], [x, y2, z2], [x, y2, z]], ["#5A6172", "#565D6E", "#5D6475"][((Math.round(z / 0.6) + Math.round(y / 0.6)) % 3 + 3) % 3]); }
  // the gap around our window filled
  for (const [a, b, c, d] of [[hole[0], hole[1], hole[3], 9 * 0 + Math.ceil(hole[3] / 0.6) * 0.6], [hole[0], hole[1], Math.floor(hole[2] / 0.6) * 0.6, hole[2]]]) if (d > c) Q([[x, c, a], [x, c, b], [x, d, b], [x, d, a]], "#5A6172");
  for (const [a, b] of [[Math.floor(hole[0] / 0.6) * 0.6, hole[0]], [hole[1], Math.ceil(hole[1] / 0.6) * 0.6]]) if (b > a) Q([[x, hole[2], a], [x, hole[2], b], [x, hole[3], b], [x, hole[3], a]], "#5A6172");
  // window inside glow + other windows dark
  const fl = 0.8 + 0.2 * Math.sin(t * 17) * Math.sin(t * 5.1);
  Q([[x - 0.2, hole[2], hole[0]], [x - 0.2, hole[2], hole[1]], [x - 0.2, hole[3], hole[1]], [x - 0.2, hole[3], hole[0]]], "#FF8C3A", { emit: true, lum: 0.9 * fl });
  for (const zz of [-6.5, -3.8, 2.4, 5.2]) for (const yy of [0.9, FY + 0.9, 2 * FY + 0.9]) face([[x + 0.01, yy, zz], [x + 0.01, yy, zz + 1.1], [x + 0.01, yy + 1.2, zz + 1.1], [x + 0.01, yy + 1.2, zz]], "#1B202B", { both: true });
  for (const yy of [0.9, 2 * FY + 0.9]) face([[x + 0.01, yy, WIN.z0], [x + 0.01, yy, WIN.z1], [x + 0.01, yy + 1.2, WIN.z1], [x + 0.01, yy + 1.2, WIN.z0]], "#1B202B", { both: true });
  for (let i = 0; i < 16; i++) { const u = ((t * 0.25 + rnd(i * 3)) % 1); puff([x + 0.2 + u * 0.8, FY + WIN.y1 - 0.1 + u * 2.6, lerp(WIN.z0, WIN.z1, rnd(i * 5)) + Math.sin(t + i) * 0.3 * u], 0.25 + u * 0.8, 0.4 * (1 - u)); }
}

// ---------------------------------------------------------------- Mio: an orange tabby (low-poly), poses sit / arch / crouch / held
const CATC = { fur: "#DB8A39", dark: "#A95A1D", light: "#F4DCB4", nose: "#E49C9C", eye: "#A6EA6C", ear: "#E6A9A4" };
function catFur(la, lo) { if (la < -35) return CATC.light; return (Math.floor((lo + 180) / 30) % 3 === 0) ? CATC.dark : CATC.fur; }
function cat3(p, ry, t, o = {}) {
  const s = o.s || 1, pose = o.pose || "sit", tr = o.tremble ? [Math.sin(t * 53) * 0.004 * o.tremble, 0, Math.sin(t * 61) * 0.003 * o.tremble] : [0, 0, 0];
  const L = (x, y, z) => v3.add(xf([x * s, y * s, z * s], p, ry), tr), br = 1 + 0.03 * Math.sin(t * 5.5);
  const F = (x, y, z) => v3.norm(v3.sub(L(x, y, z), L(0, 0, 0)));
  let hc, legs = [], tail = [], hp = o.headPitch || 0, hy = (o.look || 0);
  const tailPts = (a, b, n, curl) => { const r = []; for (let i = 0; i <= n; i++) { const u = i / n; r.push(L(lerp(a[0], b[0], u) + Math.sin(u * 3 + t * 1.3) * curl * 0.06, lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * curl * 0.12, lerp(a[2], b[2], u))); } return r; };
  if (pose === "sit") {
    ellip(L(0, 0.1, -0.06), 0.105 * s, 0.1 * s * br, 0.115 * s, CATC.fur, { yaw: ry, fn: catFur, nl: 5, no: 10 });
    ellip(L(0, 0.21, 0.035), 0.085 * s, 0.115 * s * br, 0.08 * s, CATC.fur, { yaw: ry, pitch: -0.5, fn: catFur, nl: 5, no: 10 });
    ellip(L(0, 0.2, 0.085), 0.05 * s, 0.08 * s, 0.03 * s, CATC.light, { yaw: ry, pitch: -0.4, nl: 4, no: 8 });
    hc = L(0, 0.355, 0.075);
    const sw = o.swipe || 0;
    legs = [[L(0.04, 0.17, 0.08), L(0.042, 0.01, 0.11)], [L(-0.04, 0.17, 0.08), sw > 0 ? L(-0.05 - 0.03 * sw, lerp(0.01, 0.3, sw), lerp(0.11, 0.25, sw)) : L(-0.042, 0.01, 0.11)]];
    tail = tailPts([0.06, 0.03, -0.14], [0.13, 0.02, 0.1], 6, 0.2);
  } else if (pose === "arch") {
    const a = o.arch ?? 1;
    ellip(L(0, 0.22 + a * 0.05, 0.07), 0.085 * s, 0.09 * s, 0.13 * s, CATC.fur, { yaw: ry, pitch: 0.25 * a, fn: catFur, nl: 5, no: 10, kfn: (la) => 1 + (la > 30 ? 0.08 * a : 0) });
    ellip(L(0, 0.21 + a * 0.05, -0.09), 0.09 * s, 0.095 * s, 0.13 * s, CATC.fur, { yaw: ry, pitch: -0.3 * a, fn: catFur, nl: 5, no: 10, kfn: (la) => 1 + (la > 30 ? 0.1 * a : 0) });
    hc = L(0, 0.24 - a * 0.02, 0.23);
    legs = [[L(0.045, 0.18, 0.12), L(0.05, 0.0, 0.15)], [L(-0.045, 0.18, 0.12), L(-0.05, 0.0, 0.15)], [L(0.05, 0.18, -0.13), L(0.055, 0.0, -0.15)], [L(-0.05, 0.18, -0.13), L(-0.055, 0.0, -0.15)]];
    tail = tailPts([0, 0.27 + a * 0.04, -0.2], [0, 0.55 + 0.04 * Math.sin(t * 3), -0.26], 6, 0.0);
  } else if (pose === "crouch") {
    ellip(L(0, 0.08, -0.02), 0.1 * s, 0.075 * s * br, 0.19 * s, CATC.fur, { yaw: ry, fn: catFur, nl: 5, no: 10 });
    hc = L(0, 0.1, 0.2); legs = [[L(0.06, 0.04, 0.12), L(0.06, 0.01, 0.19)], [L(-0.06, 0.04, 0.12), L(-0.06, 0.01, 0.19)]];
    tail = tailPts([0.03, 0.03, -0.2], [0.2, 0.02, -0.05], 6, 0.1);
  } else {   // held: curled body (in your arms)
    ellip(L(0, 0.0, -0.02), 0.11 * s, 0.1 * s * br, 0.17 * s, CATC.fur, { yaw: ry, pitch: o.bodyPitch || 0, fn: catFur, nl: 5, no: 10 });
    hc = L(0, 0.1, 0.15); legs = [[L(0.05, 0.0, 0.1), L(0.06, -0.06, 0.17)], [L(-0.05, 0.0, 0.1), L(-0.06, -0.06, 0.17)]];
    tail = tailPts([0, -0.02, -0.18], [-0.15, -0.06, -0.05], 6, 0.1);
  }
  const fur = o.bushy ? 1.8 : 1;
  for (const [a, b] of legs) { tube(a, b, 0.022 * s, 0.018 * s, CATC.fur, { n: 5 }); ellip(b, 0.022 * s, 0.014 * s, 0.026 * s, CATC.light, { yaw: ry, nl: 3, no: 6 }); }
  for (let i = 0; i + 1 < tail.length; i++) tube(tail[i], tail[i + 1], (0.026 - i * 0.0025) * s * fur, (0.026 - (i + 1) * 0.0025) * s * fur, i % 2 ? CATC.dark : CATC.fur, { n: 5, capB: i === tail.length - 2 });
  // head (yaw/pitch relative to the body)
  const hry = ry + hy, Hd = (x, y, z) => v3.add(hc, xf(rotX([x * s, y * s, z * s], hp), [0, 0, 0], hry));
  ellip(hc, 0.082 * s, 0.072 * s, 0.075 * s, CATC.fur, { yaw: hry, pitch: hp, nl: 5, no: 10, fn: (la, lo) => (la > 40 && Math.abs(lo) < 40 && Math.floor((lo + 40) / 20) % 2 === 0) ? CATC.dark : CATC.fur });
  for (const sd of [-1, 1]) ellip(Hd(sd * 0.05, -0.02, 0.03), 0.035 * s, 0.03 * s, 0.035 * s, CATC.fur, { yaw: hry, nl: 3, no: 6 });   // cheeks
  ellip(Hd(0, -0.025, 0.058), 0.036 * s, 0.026 * s, 0.026 * s, CATC.light, { yaw: hry, pitch: hp, nl: 3, no: 8 });   // muzzle
  face([Hd(-0.011, -0.006, 0.083), Hd(0.011, -0.006, 0.083), Hd(0, -0.018, 0.08)], CATC.nose, { both: true });
  if (o.hiss) { ellip(Hd(0, -0.05, 0.06), 0.022 * s, 0.014 * s * o.hiss, 0.01 * s, "#3A1414", { yaw: hry, nl: 3, no: 6 }); for (const sd of [-1, 1]) tube(Hd(sd * 0.012, -0.042, 0.068), Hd(sd * 0.011, -0.056, 0.068), 0.003 * s, 0.0005, "#F2F2EA", { n: 3 }); }
  for (const sd of [-1, 1]) { const b0 = Hd(sd * 0.022, 0.045, 0.02), b1 = Hd(sd * 0.068, 0.04, -0.005), tip = Hd(sd * 0.055, 0.12 - (o.earsBack || 0) * 0.05, -0.01 - (o.earsBack || 0) * 0.05);
    face([b0, b1, tip], CATC.fur, { both: true }); face([v3.lerp(b0, b1, 0.2), v3.lerp(b0, b1, 0.8), v3.lerp(tip, v3.lerp(b0, b1, 0.5), 0.25)].map((q) => v3.add(q, v3.mul(F(0, 0, 1), 0.002))), CATC.ear, { both: true, zs: -0.01 }); }
  const eo = o.eyeGlow || 0, blink = o.blink ? 0.2 : 1;
  for (const sd of [-1, 1]) { const ec = Hd(sd * 0.03, 0.012, 0.064); ellip(ec, 0.016 * s, 0.014 * s * blink, 0.008 * s, CATC.eye, { yaw: hry, nl: 3, no: 8, emit: eo > 0, lum: 1 + eo });
    ellip(v3.add(ec, v3.mul(F(0, 0, 1), 0.004 * s)), 0.004 * s * (o.pupil || 1), 0.012 * s * blink, 0.004 * s, "#0B0F08", { yaw: hry, nl: 3, no: 6, emit: true, lum: 0.3 }); }
  if (o.whiskers !== false) for (const sd of [-1, 1]) for (const k of [0, 1]) tube(Hd(sd * 0.03, -0.03 - k * 0.008, 0.07), Hd(sd * (0.12 + k * 0.01), -0.02 - k * 0.03, 0.06), 0.0016 * s, 0.0008 * s, "#F3EFE6", { n: 3 });
  return { hc, eyes: [Hd(-0.03, 0.012, 0.07), Hd(0.03, 0.012, 0.07)] };
}
function rotX(p, a) { const c = Math.cos(a), s = Math.sin(a); return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c]; }
function eyeGlint(pts, a, col = "170,255,120") { OVER.push(() => { for (const p of pts) { const q = projW(p); if (!q) continue; const r = Math.max(4, q[2] * 0.009); ctx.save(); ctx.globalCompositeOperation = "lighter";
  const g = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], r * 3); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.3, `rgba(${col},${a * 0.4})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.fillRect(q[0] - r * 3, q[1] - r * 3, r * 6, r * 6); ctx.restore(); } }); }

// ---------------------------------------------------------------- camera + light per shot (handheld POV), the phone light as a torch
const ROOMENV = { haze: [6, 10, 20], fog: { near: 2, far: 18, max: 0.5 }, amb: 0.2, dif: 0.12, light: [0.8, 0.5, -0.3], shadow: "#000", shadowA: 0 };
const OUTENV = { haze: [9, 14, 28], fog: { near: 8, far: 70, max: 0.6 }, amb: 0.4, dif: 0.16, light: [-0.4, 0.8, 0.3], shadow: "#05070C", shadowA: 0.22 };
let AIMQ = null, TORCHON = 0;
function shoot(lt, e, tg, fov, far, near, o = {}) {
  GROUND = []; FACES = []; OVER = [];
  const hd = (o.hand ?? 1) * 0.02, n = (k) => Math.sin(lt * (1.3 + k * 0.37) + k * 2.1) * 0.6 + Math.sin(lt * (2.9 + k * 0.53) + k) * 0.4;
  const E = v3.add(e, [n(1) * hd, n(2) * hd * 0.7, n(3) * hd]), T = v3.add(tg, [n(4) * hd * 1.4, n(5) * hd, 0]);
  setCam(E, T, fov); ROLL = (o.roll || 0) + n(6) * 0.006 * (o.hand ?? 1);
  const on = o.torch ?? 0; TORCHON = on; const tr = o.tremble || 0;
  const aimD = v3.norm(v3.add(CAM.fwd, v3.add(v3.mul(CAM.right, (o.aimX ?? 0.0) + Math.sin(lt * 23) * 0.006 * tr), v3.mul(CAM.up, (o.aimY ?? -0.03) + Math.sin(lt * 19 + 1) * 0.006 * tr))));
  const hit = o.hit || rayHitR(CAM.e, aimD), hd2 = dist(hit, CAM.e);
  const run = () => {
    env(o.env || ROOMENV);
    if (o.sky !== false) skyDraw("#03060D", "#0D1830", "#070B13", { stars: 0.55, moon: [0.75, 0.32, -0.55], moonR: 34 }); else { ctx.fillStyle = "#04060B"; ctx.fillRect(-400, -400, 1880, 2720); }
    plight([RX1 - 0.35, FY + 1.6, (WIN.z0 + WIN.z1) / 2], [0.42, 0.52, 0.86], (o.moon ?? 1.0) * 0.7, 2.2); if (o.env === OUTENV) plight([RX1 + 8, FY + 9, -3], [0.4, 0.48, 0.75], 1.6, 18);
    if (on > 0) { plight(v3.sub(hit, v3.mul(aimD, Math.min(0.5, hd2 * 0.3))), [1.0, 0.96, 0.9], 1.05 * on * (o.lamp ?? 1), Math.max(0.7, hd2 * 0.35)); plight(v3.add(CAM.e, v3.mul(aimD, 0.4)), [0.5, 0.5, 0.5], 0.4 * on, 1.3); }
    if (o.fire) { const f = o.fire * (0.8 + 0.2 * Math.sin(lt * 21) * Math.sin(lt * 6.7)); plight([(DOOR.x0 + DOOR.x1) / 2, FY + 0.15, RZ0 + 0.3], [1.0, 0.45, 0.14], 1.6 * f, 1.3); }
    if (o.lights) o.lights();
    far(); flush();
    const q = projW(hit); AIMQ = q ? [q[0], q[1]] : [540, 1000];
    if (on > 0) { const dark = o.maskA ?? 0.62, r0 = CAM.f * 0.18, r1 = CAM.f * 0.8;
      ctx.save(); const g = ctx.createRadialGradient(AIMQ[0], AIMQ[1], r0 * 0.3, AIMQ[0], AIMQ[1], r1); g.addColorStop(0, "rgba(2,4,9,0)"); g.addColorStop(0.35, `rgba(2,4,9,${dark * 0.4})`); g.addColorStop(1, `rgba(2,4,9,${dark})`);
      ctx.fillStyle = g; ctx.fillRect(-400, -400, 1880, 2720); ctx.globalCompositeOperation = "lighter"; const g2 = ctx.createRadialGradient(AIMQ[0], AIMQ[1], 0, AIMQ[0], AIMQ[1], r0 * 1.3); g2.addColorStop(0, `rgba(235,240,255,${0.09 * on})`); g2.addColorStop(1, "rgba(235,240,255,0)"); ctx.fillStyle = g2; ctx.fillRect(-400, -400, 1880, 2720); ctx.restore(); }
    else if (o.dark) { ctx.fillStyle = `rgba(2,4,9,${o.dark})`; ctx.fillRect(-400, -400, 1880, 2720); }
    if (o.after) { o.after(); for (const fn of OVER) fn(); OVER = []; }
    env(o.env || ROOMENV); plight(v3.add(CAM.e, [0.6, 0.6, 0.3]), [0.35, 0.42, 0.7], (o.nearMoon ?? 0.7), 2.0); if (on > 0) plight(v3.add(CAM.e, v3.add(v3.mul(CAM.fwd, 0.3), v3.mul(CAM.up, 0.05))), [0.9, 0.92, 0.95], 0.7 * on, 0.45);
    if (o.nearLights) o.nearLights();
    if (near) { near(); flush(); }
  };
  rolled(run);
}
function roomWorld(t, o = {}) {
  street(t, o); roomShell(o); bedSet(o); furniture(o); doorSet(o); windowSet(o);
  if (o.moonBeam !== false) beam([RX1 - 0.05, FY + 2.0, (WIN.z0 + WIN.z1) / 2], [0.4, FY, -0.5], 0.75, "150,175,230", 0.09);
  smoke(t, o.gap || 0, o.ceil || 0, o.reach ?? 1.6, o.block || 0); gapGlow(o.glow || 0, t);
}
function phoneFrame(lt, o = {}) { const p = o.p || [0.22, -0.27, 0.42], sw = [Math.sin(lt * 1.7) * 0.006 + Math.sin(lt * 23) * 0.002 * (o.tremble || 0), Math.sin(lt * 2.3) * 0.005, 0];
  const w = CS(p[0] * 0.55 + sw[0], p[1] * 0.58 + sw[1], p[2]), dir = v3.norm(v3.add(v3.mul(CAM.fwd, 0.55), v3.add(v3.mul(CAM.right, -0.8), v3.mul(CAM.up, 0.1)))), nrm = v3.norm(v3.add(v3.mul(CAM.up, 0.85), v3.add(v3.mul(CAM.right, 0.35), v3.mul(CAM.fwd, 0.1))));
  return { w, dir, nrm }; }
function phoneHand(lt, o = {}) {   // your right hand holding the phone flat, the flashlight at the front end
  const { w, dir, nrm } = phoneFrame(lt, o), p = o.p || [0.22, -0.27, 0.42];
  hand3(w, dir, nrm, 1, { curl: 1.05, spread: 0.04, elbow: CS(p[0] * 0.55 + 0.2, p[1] * 0.58 - 0.26, p[2] - 0.3) });
  const ax = v3.norm(v3.add(CAM.fwd, v3.add(v3.mul(CAM.right, -0.05), v3.mul(CAM.up, 0.02)))), side = v3.norm(v3.cross(ax, CAM.up)), upn = v3.cross(side, ax);
  const c = v3.add(w, v3.add(v3.mul(dir, 0.06), v3.add(v3.mul(nrm, -0.012), v3.mul(ax, 0.04))));
  obox(c, v3.mul(side, 0.036), v3.mul(upn, 0.0045), v3.mul(ax, 0.078), "#17191E", { top: TORCHON > 0 ? "#2C3A52" : "#20242B" });
  if (TORCHON > 0) faceFn([v3.add(c, v3.add(v3.mul(upn, 0.005), v3.add(v3.mul(side, -0.03), v3.mul(ax, -0.07)))), v3.add(c, v3.add(v3.mul(upn, 0.005), v3.add(v3.mul(side, 0.03), v3.mul(ax, -0.07)))), v3.add(c, v3.add(v3.mul(upn, 0.005), v3.add(v3.mul(side, 0.03), v3.mul(ax, 0.07)))), v3.add(c, v3.add(v3.mul(upn, 0.005), v3.add(v3.mul(side, -0.03), v3.mul(ax, 0.07))))], () => {}, -0.05);
  const lens = v3.add(c, v3.add(v3.mul(ax, 0.07), v3.add(v3.mul(upn, -0.005), v3.mul(side, 0.022))));
  if (TORCHON > 0) OVER.push(() => { const q = projW(lens); if (!q || !AIMQ) return; ctx.save(); ctx.globalCompositeOperation = "lighter";
    const g = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], 60); g.addColorStop(0, `rgba(240,246,255,${0.5 * TORCHON})`); g.addColorStop(1, "rgba(240,246,255,0)"); ctx.fillStyle = g; ctx.fillRect(q[0] - 60, q[1] - 60, 120, 120);
    const dx = AIMQ[0] - q[0], dy = AIMQ[1] - q[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, rB = CAM.f * 0.14, g2 = ctx.createLinearGradient(q[0], q[1], AIMQ[0], AIMQ[1]); g2.addColorStop(0, `rgba(235,242,255,${0.1 * TORCHON})`); g2.addColorStop(1, "rgba(235,242,255,0)");
    ctx.fillStyle = g2; ctx.beginPath(); ctx.moveTo(q[0] + nx * 8, q[1] + ny * 8); ctx.lineTo(AIMQ[0] + nx * rB, AIMQ[1] + ny * rB); ctx.lineTo(AIMQ[0] - nx * rB, AIMQ[1] - ny * rB); ctx.lineTo(q[0] - nx * 8, q[1] - ny * 8); ctx.fill(); ctx.restore(); });
}
function handAt(wW, dir, nrm, sd, o = {}) { hand3(wW, dir, nrm, sd, { curl: o.curl ?? 0.2, spread: o.spread, elbow: o.elbow || v3.add(wW, v3.add(v3.mul(v3.norm(dir), -0.3), v3.add(v3.mul(CAM.up, -0.18), v3.mul(CAM.right, sd * 0.12)))) }); }
// Mio in your arms (camera space): your left forearm under her, the right hand on her back
function heldCat(lt, t, o = {}) { const c = CS(o.x ?? 0.0, o.y ?? -0.2, o.z ?? 0.42), ry = faceTo(c, CAM.e) + (o.turn || 0);
  const R = cat3(c, ry, t, { pose: "held", s: o.s ?? 0.72, look: o.look || 0, headPitch: o.hp ?? -0.15, blink: o.blink, tremble: o.tremble, whiskers: true, eyeGlow: o.eyeGlow || 0 });
  const wl = CS((o.x ?? 0) + 0.12, (o.y ?? -0.2) - 0.1, (o.z ?? 0.42) + 0.02); hand3(wl, v3.norm(v3.add(CAM.right, v3.mul(CAM.fwd, 0.25))), v3.mul(CAM.up, -1), -1, { curl: 0.5, elbow: CS((o.x ?? 0) - 0.25, (o.y ?? -0.2) - 0.25, (o.z ?? 0.42) - 0.1) });
  if (o.right !== false) { const wr = CS((o.x ?? 0) + 0.16, (o.y ?? -0.2) + 0.03, (o.z ?? 0.42) - 0.06); hand3(wr, v3.norm(v3.add(v3.mul(CAM.right, -0.8), v3.mul(CAM.fwd, 0.5))), v3.norm(v3.add(CAM.up, v3.mul(CAM.fwd, -0.2))), 1, { curl: 0.35, elbow: CS((o.x ?? 0) + 0.34, (o.y ?? -0.2) - 0.22, (o.z ?? 0.42) - 0.2) }); }
  return R; }

// ---------------------------------------------------------------- scenes (one sentence = one shot)
const DRAW = {};
const EYE0 = [0.8, FY + 0.8, 1.98], SIT = [0.76, FY + 1.17, 1.76], CHEST = [0.8, FY + 0.62, 1.2], BEDEND = [0.45, FY + 0.62, 0.6], DOORC = [(DOOR.x0 + DOOR.x1) / 2, FY + 0.9, RZ0];
const swipeK = (lt, k) => lt < k - 0.22 ? 0 : lt < k ? eio((lt - k + 0.22) / 0.22) : Math.max(0, 1 - (lt - k) / 0.35);
DRAW.s01 = (t, lt, S) => { const k2 = EVT.swipe + 0.05 - S.s, loop = S.s > 10, sw = Math.max(1 - clamp(lt / 0.32), loop ? 0 : swipeK(lt, k2)), jolt = loop ? 0 : eio(clamp((lt - k2) / 0.25)) * Math.max(0, 1 - (lt - k2 - 0.6) / 1.2);
  shoot(lt, v3.add(EYE0, [0.0, 0.0, -lt * 0.02]), [0.8 + jolt * 0.25, FY + 1.0 - jolt * 0.05, 0.9], 60, () => { roomWorld(t, {}); cat3(CHEST, 0, t, { pose: "sit", s: 1.0, swipe: sw, earsBack: sw * 0.8, look: Math.sin(lt * 1.3) * 0.12, headPitch: -0.12, pupil: 1.6 }); },
    null, { dark: 0.12, moon: 1.3, hand: 0.6, roll: -0.04 }); };
DRAW.s02 = (t, lt, S) => { const j = eio(clamp(lt / 0.6)), up = eio(clamp((lt - 0.2) / 1.2)), h = (EVT.hiss - S.s), hs = clamp((lt - h + 0.1) / 0.15) * (lt < h + 2.6 ? 1 : 0.4);
  const p = v3.add(v3.lerp(CHEST, BEDEND, j), [0, Math.sin(j * Math.PI) * 0.35, 0]), ry = lerp(0, faceTo(BEDEND, DOORC), eio(clamp((lt - 0.2) / 0.5)));
  const tg = v3.lerp(v3.add(p, [0, 0.25, 0]), v3.lerp(v3.add(BEDEND, [0, 0.25, 0]), [-0.87, FY + 0.8, -2.2], 0.28), eio(clamp((lt - 0.8) / 1.4)));
  shoot(lt, v3.lerp(EYE0, SIT, up), tg, lerp(60, 54, up), () => { roomWorld(t, {}); cat3(p, ry, t, j < 1 ? { pose: "sit", s: 1.0 } : { pose: "arch", s: 1.0, arch: clamp((lt - 0.6) / 0.4) * (0.6 + 0.4 * hs), hiss: hs, bushy: hs > 0.5, earsBack: hs, headPitch: 0.1, pupil: 0.6 }); },
    null, { dark: 0.14, moon: 1.2, hand: 0.9 }); };
const ARCH = (t, hs = 0.5) => ({ pose: "arch", s: 1.0, arch: 0.8, hiss: hs, bushy: true, earsBack: 0.8, headPitch: 0.1 });
DRAW.s03 = (t, lt, S) => { const k = EVT.phone - S.s, on = lt > k ? 1 : 0, rise = eio(clamp(lt / 0.8)), sweep = eio(clamp((lt - k) / 2.2));
  const tg = v3.lerp([-0.4, FY + 0.65, 1.2], [-0.95, FY + 0.9, -1.9], sweep);
  shoot(lt, SIT, tg, 56, () => { roomWorld(t, {}); cat3(BEDEND, faceTo(BEDEND, DOORC), t, ARCH(t, 0.3 + 0.3 * Math.sin(lt * 3))); },
    () => phoneHand(lt, { p: [0.22, lerp(-0.6, -0.27, rise), 0.42] }), { torch: on, dark: on ? 0 : 0.18, aimY: -0.04, hand: 0.8 }); };
DRAW.s04 = (t, lt, S) => { const z = eio(clamp(lt / 3.5)), g = clamp((t - EVT.rauch + 1.0) / 1.6);
  const e = v3.lerp(SIT, [0.55, FY + 1.12, 1.35], z), tg = v3.lerp([-0.95, FY + 0.6, -1.9], [-0.87, FY + 0.12, -2.15], eio(clamp(lt / 1.2)));
  shoot(lt, e, tg, lerp(50, 30, z), () => { roomWorld(t, { gap: g, glow: 0.35 * g, reach: 1.2 + z }); cat3(BEDEND, faceTo(BEDEND, DOORC), t, ARCH(t, 0.2)); },
    () => phoneHand(lt, { p: [0.22, -0.27, 0.42] }), { torch: 1, aimY: -0.02, fire: 0.25 * g, hand: 0.8 }); };
DRAW.s05 = (t, lt, S) => { const kb = EVT.batt - S.s, gA = 1;
  if (lt < kb) { const u = eio(clamp(lt / 0.9)), e = [0.5, FY + 1.12, 1.25], tg = v3.lerp([-0.87, FY + 0.2, -2.1], [0.2, FY + 2.45, -0.4], u), st = clamp((t - EVT.stumm) / 0.25);
    shoot(lt, e, tg, lerp(40, lerp(30, 22, st), u), () => { roomWorld(t, { gap: gA, glow: 0.4, ceil: 0.2, detOpen: true }); cat3(BEDEND, faceTo(BEDEND, DOORC), t, ARCH(t, 0.15)); },
      () => phoneHand(lt, { p: [0.22, -0.27, 0.42] }), { torch: 1, aimY: 0.0, fire: 0.3, hand: 0.7 }); return; }
  const l = lt - kb, e = v3.lerp([0.05, FY + 1.0, 1.05], [-0.05, FY + 0.88, 1.2], eio(clamp(l / 2))), tg = [-0.14, FY + 0.43, 1.62];
  shoot(lt, e, tg, 44, () => { roomWorld(t, { gap: gA, glow: 0.4, ceil: 0.25, detOpen: true, drawer: lerp(0.4, 1.0, eio(clamp(l / 0.4))) }); },
    () => phoneHand(lt, { p: [0.24, -0.3, 0.42] }), { torch: 1, aimY: -0.02, fire: 0.3, hand: 0.6, maskA: 0.55 }); };
const ATDOOR = [-0.82, FY + 1.6, -1.25];
function backHand(lt, pt, o = {}) { const n = v3.norm(v3.sub(CAM.e, pt)), w = v3.add(pt, v3.add(v3.mul(CAM.up, -0.1), v3.mul(n, 0.03))); hand3(w, v3.norm(v3.add(v3.mul(CAM.up, o.curl > 0.8 ? 0.35 : 0.7), v3.add(v3.mul(CAM.fwd, o.curl > 0.8 ? 0.9 : 0.6), v3.mul(CAM.right, 0.3)))), v3.mul(n, o.palm ? 1 : -1), -1, { curl: o.curl ?? 0.12, spread: 0.1, elbow: v3.add(w, v3.add(v3.mul(CAM.up, -0.3), v3.add(v3.mul(CAM.right, -0.18), v3.mul(n, 0.28)))) }); }
DRAW.s06 = (t, lt, S) => { const kh = EVT.heiss - S.s, reach = eio(clamp((lt - 0.3) / 0.9)), jerk = eio(clamp((lt - kh) / 0.2));
  const touch = v3.lerp(v3.add(ATDOOR, [0.05, -0.55, -0.25]), [-0.8, FY + 1.15, RZ0 + 0.05], reach * (1 - jerk)), pt = v3.add(touch, v3.mul([0.1, -0.15, 0.55], jerk));
  shoot(lt, ATDOOR, [-0.87, FY + 1.0, -2.2], 54, () => { roomWorld(t, { gap: 0.9, glow: 0.65, ceil: 0.35 }); },
    () => { phoneHand(lt, { p: [0.26, -0.34, 0.42], tremble: 1 }); if (reach > 0.02) backHand(lt, pt, { curl: 0.95 }); }, { torch: 1, aimY: -0.12, aimX: 0.02, fire: 0.6, hand: 0.9, tremble: 1, lamp: 0.55 }); };
function flames2D(k, t) {   // the vision: fire pours out of the open door toward you
  if (k <= 0) return; const a = projW([DOOR.x0, FY + DOOR.h, RZ0]), b = projW([DOOR.x1, FY, RZ0]); if (!a || !b) return; const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, w0 = Math.abs(b[0] - a[0]), h0 = Math.abs(b[1] - a[1]);
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 60; i++) { const ph = (t * (0.9 + rnd(i) * 0.8) + rnd(i * 3)) % 1, gr = k * (0.4 + ph * 1.8), x = cx + (rnd(i * 5) - 0.5) * w0 * (1 + gr * 2.5), y = cy + (rnd(i * 7) - 0.5) * h0 * (1 + gr * 0.8) - ph * 160 * k, r = (60 + rnd(i * 9) * 140) * (0.6 + gr * 1.4);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,236,150,${0.35 * k * (1 - ph * 0.6)})`); g.addColorStop(0.4, `rgba(255,130,40,${0.28 * k * (1 - ph * 0.5)})`); g.addColorStop(1, "rgba(200,40,10,0)"); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); }
  ctx.restore(); }
DRAW.s07 = (t, lt, S) => { const ko = EVT.open - S.s + 0.35, ka = EVT.also - S.s, vis = lt > ko && lt < ka, op = vis ? eio(clamp((lt - ko) / 0.45)) : 0, fl = vis ? clamp((lt - ko - 0.15) / 0.5) : 0;
  const reach = eio(clamp((lt - 0.1) / 0.7)), handle = [-0.56, FY + 1.02, RZ0 + 0.1];
  shoot(lt, v3.add(ATDOOR, [0, 0, -0.05 * reach + (vis ? 0.25 * fl : 0)]), [-0.87, FY + 1.05, -2.2], vis ? lerp(54, 66, fl) : 52, () => { roomWorld(t, { gap: vis ? 0 : 0.9, glow: vis ? 0 : 0.7, ceil: 0.35, doorA: op * 1.7 }); },
    () => { phoneHand(lt, { p: [0.26, -0.34, 0.42], tremble: 1 }); if (lt < ka) { if (reach > 0.02) backHand(lt, v3.lerp(v3.add(ATDOOR, [0.1, -0.5, -0.2]), handle, reach), { palm: false, curl: 0.9 }); } else backHand(lt, [-0.8, FY + 1.3, RZ0 + 0.06], { palm: true, curl: 0.05 }); },
    { torch: 1, aimY: -0.1, lamp: 0.55, fire: vis ? 2.5 * fl : 0.6, hand: vis ? 2.2 : 1.0, after: () => { if (vis) flames2D(fl, t); } }); };
DRAW.s08 = (t, lt, S) => { const k = EVT.spalt - S.s, u = eio(clamp((lt - k + 0.6) / 1.1)), e = [-0.86, FY + 1.22, -1.38];
  const roll = [lerp(FY + 0.5, FY + 0.07, u), lerp(-1.62, RZ0 + 0.1, u)], blk = clamp((u - 0.7) / 0.3);
  shoot(lt, e, [-0.87, FY + 0.08, -2.12], 52, () => { roomWorld(t, { gap: 1, block: blk, glow: 0.7 * (1 - blk * 0.8), ceil: 0.25 });
      tube([DOOR.x0 - 0.05, roll[0] + 0.02, roll[1] + 0.05], [DOOR.x1 + 0.05, roll[0] + 0.02, roll[1] + 0.05], 0.09, 0.09, "#6A8CC6", { n: 8, capA: true, capB: true }); for (const x of [-1.15, -0.9, -0.65]) tube([x, roll[0] + 0.065, roll[1] - 0.02], [x + 0.08, roll[0] + 0.06, roll[1] + 0.03], 0.012, 0.012, "#3D5A88", { n: 4 }); },
    () => { for (const [sd, x] of [[-1, -1.08], [1, -0.66]]) { const w = [x, roll[0] + 0.12, roll[1] + 0.12]; hand3(w, v3.norm([0, -0.6, -1]), v3.norm([sd * 0.2, 1, -0.4]), sd, { curl: 0.35, elbow: v3.add(w, [sd * 0.08, 0.22, 0.32]) }); } },
    { torch: 0, dark: 0.05, fire: 0.6 * (1 - blk * 0.5), hand: 1.0, lights: () => plight([-0.7, FY + 0.7, -1.5], [0.85, 0.88, 0.95], 0.6, 1.2) }); };
DRAW.s09 = (t, lt, S) => { const kf = EVT.fenster - S.s, ka = EVT.aber - S.s, op = eio(clamp((lt - kf - 0.35) / 0.8)), reach = eio(clamp((lt - 0.05) / 0.4)), wh = eio(clamp((lt - ka + 0.05) / 0.35));
  const e = [0.15, FY + 1.55, -0.75], tgW = [1.8, FY + 1.4, -0.85], tgB = [0.95, FY + 0.5, 1.1], tg = v3.lerp(tgW, tgB, wh);
  const hz = WIN.z1, ang = op * 1.25, hp = [RX1 - 0.03 - Math.sin(ang) * 0.6 - 0.05, FY + 1.5, hz - Math.cos(ang) * 0.6];
  shoot(lt, e, tg, 58, () => { roomWorld(t, { win: op, blanket: false, ceil: 0.55, gap: 0.6, block: 1, glow: 0.3 }); },
    () => { phoneHand(lt, { p: [0.24, -0.3, 0.42] }); if (wh < 0.3 && reach > 0.02) backHand(lt, v3.lerp(v3.add(e, [0.35, -0.45, -0.15]), v3.lerp(v3.add(e, [0.35, -0.45, -0.15]), hp, 0.55), reach), { palm: true, curl: 0.8 }); },
    { torch: 1, aimY: -0.06, hand: 1 + wh * 3, moon: 1.6 + op, maskA: lerp(0.35, 0.6, wh) }); };
DRAW.s10 = (t, lt, S) => { const ka = EVT.augen - S.s, eyes = clamp((lt - ka) / 0.25), zm = eio(clamp(lt / 3.8)), cp = [0.98, FY, 1.48];
  const e = [0.52, FY + 0.17, -0.25], tg = [0.95, FY + 0.12, 1.45];
  shoot(lt, e, tg, lerp(52, 36, zm), () => { roomWorld(t, { blanket: false, ceil: 0.6, gap: 0.6, block: 1, glow: 0.3, moonBeam: false }); cat3(cp, faceTo(cp, e), t, { pose: "crouch", s: 1.1, tremble: 1.6, earsBack: 1, eyeGlow: eyes * 0.6, pupil: 2.2, headPitch: -0.1 }); },
    null, { torch: 0, dark: 0.25, moon: 0.4, hand: 0.6, after: () => { ctx.save(); ctx.fillStyle = "rgba(2,3,7,0.74)"; ctx.fillRect(0, 0, 1080, 1920); const gB = ctx.createLinearGradient(0, 0, 0, 640); gB.addColorStop(0, "rgba(0,0,0,0.95)"); gB.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = gB; ctx.fillRect(0, 0, 1080, 640); ctx.restore(); if (eyes > 0) { const R = cat3Eyes(cp, faceTo(cp, e), 1.1); eyeGlint(R, 0.8 * eyes); } } }); };
function cat3Eyes(p, ry, s) { const hc = v3.add(p, rotY([0, 0.1 * s, 0.2 * s], ry)); return [-1, 1].map((sd) => v3.add(hc, rotY([sd * 0.03 * s, 0.012 * s, 0.07 * s], ry))); }
DRAW.s11 = (t, lt, S) => { const kl = EVT.lehn - S.s, kf = EVT.feuer - S.s, out = eio(clamp((lt - kl) / 0.7)), lit = clamp((lt - kf - 0.2) / 1.5);
  const e = v3.lerp([1.15, FY + 1.48, -0.75], [2.18, FY + 1.32, -0.85], out), tg = v3.lerp([1.8, FY + 1.1, -0.85], [10.5, 2.2, -4.5], out);
  shoot(lt, e, tg, 60, () => { roomWorld(t, { win: 1, blanket: false, ceil: 0.6, gap: 0.6, block: 1, glow: 0.4, lit, moonBeam: out < 0.5 }); },
    () => { heldCat(lt, t, { x: lerp(0, -0.1, out), y: -0.12, z: 0.5, tremble: 0.8, hp: -0.4, look: Math.sin(lt * 2) * 0.2 }); },
    { torch: 0, dark: 0.05, hand: lt > kf ? 1.8 : 1.0, moon: 2.0, env: out > 0.5 ? OUTENV : ROOMENV, nearMoon: 1.0 }); };
DRAW.s12 = (t, lt, S) => { const kl = EVT.leiter - S.s, lad = eio(clamp((lt - kl + 0.3) / 2.2)), e = [2.18, FY + 1.32, -0.85], tg = v3.lerp([8.5, 0.5, -9.5], [3.8, FY - 0.9, -1.2], eio(clamp((lt - kl) / 2.4)));
  const bl = (Math.sin(t * 17) > 0.2 ? 1 : 0) + (Math.sin(t * 17 + 3.1) > 0.2 ? 1 : 0);
  shoot(lt, e, tg, 72, () => { roomWorld(t, { win: 1, blanket: false, ceil: 0.6, gap: 0.6, block: 1, lit: 1, truck: true, lad, fighter: lad > 0.95 }); },
    () => { heldCat(lt, t, { x: -0.14, y: -0.15, z: 0.5, hp: -0.4, look: 0.3 }); },
    { torch: 0, hand: 1.0, env: OUTENV, moon: 0.5, nearLights: () => plight(v3.add(CAM.e, [1.5, -0.5, -0.5]), [0.25, 0.45, 1.25], bl * 1.2, 3) }); };
DRAW.s13 = (t, lt, S) => { const ka = EVT.aber2 - S.s, bl = (Math.sin(t * 17) > 0.2 ? 1 : 0) + (Math.sin(t * 17 + 3.1) > 0.2 ? 1 : 0);
  if (lt < ka) { const tw = eio(clamp(lt / 0.5));
    shoot(lt, [1.55, FY + 1.5, -0.85], v3.lerp([3, FY, -0.9], [-0.87, FY + 0.6, -2.2], tw), lerp(62, 48, tw), () => { roomWorld(t, { win: 1, blanket: false, ceil: 0.8, gap: 1, block: 0.4, glow: 1.2, lit: 1, truck: true, lad: 1 }); },
      () => heldCat(lt, t, { y: -0.12, z: 0.5, hp: -0.4, tremble: 0.6 }), { torch: 0, dark: 0.02, fire: 1.4, hand: 1.2, moon: 1.5, nearLights: () => plight(v3.add(CAM.e, v3.add(v3.mul(CAM.fwd, 0.6), v3.mul(CAM.up, -0.1))), [1.0, 0.55, 0.25], 1.0, 1.0) }); return; }
  const l = lt - ka, e = v3.lerp([3.25, FY - 0.25, -0.88], [3.6, FY - 0.6, -0.88], eio(clamp(l / 2))), tg = [1.8, FY + 1.3, -0.85];
  shoot(lt, e, tg, 58, () => { street(t, { lit: 1, truck: true, lad: 1 }); facade(t, {}); },
    () => heldCat(lt, t, { y: -0.3, z: 0.42, hp: -0.1, look: -0.3 }), { torch: 0, hand: 1.3, env: OUTENV, moon: 0, nearLights: () => plight(v3.add(CAM.e, [1.2, -0.6, -0.8]), [0.25, 0.45, 1.25], bl * 1.4, 3) }); };
DRAW.s14 = (t, lt, S) => { const bl = (Math.sin(t * 17) > 0.2 ? 1 : 0) + (Math.sin(t * 17 + 3.1) > 0.2 ? 1 : 0), e = v3.lerp([3.6, FY - 0.6, -0.88], [3.85, FY - 0.95, -0.88], eio(clamp(lt / 6)));
  shoot(lt, e, v3.add(e, [-0.6, -0.3, 0.15]), 54, () => { street(t, { lit: 1, truck: true, lad: 1 }); facade(t, {}); },
    () => heldCat(lt, t, { x: 0.02, y: -0.1, z: 0.52, s: 0.85, hp: -0.45, look: Math.sin(lt * 0.7) * 0.25, blink: (lt % 3.2) > 2.9 }), { torch: 0, hand: 0.6, env: OUTENV, moon: 0, nearMoon: 1.2, nearLights: () => { plight(v3.add(CAM.e, [0.8, -0.3, 0.4]), [0.25, 0.45, 1.25], bl * 1.0, 2.5); plight(v3.add(CAM.e, [-0.6, 0.4, 0.6]), [1.0, 0.75, 0.5], 0.6, 2.5); } }); };

// ---------------------------------------------------------------- per-scene screen FX, title, HUD, caption, end card
function smokeAmt(t) { return clamp((t - EVT.rauch) / 8) * 0.55 + clamp((t - EVT.spalt) / 10) * 0.3; }
function postFX(t) {
  const si = sceneAt(t), S = SCENES[si], lt = t - S.s, inside = !(S.id === "s14" || (S.id === "s13" && t > EVT.aber2) || S.id === "s12");
  if (inside && t > EVT.rauch - 0.5 && S.id !== "s01") { const a = smokeAmt(t); ctx.save(); const g = ctx.createLinearGradient(0, 0, 0, 1300); g.addColorStop(0, `rgba(40,42,48,${0.75 * a})`); g.addColorStop(0.6, `rgba(40,42,48,${0.3 * a})`); g.addColorStop(1, "rgba(40,42,48,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 1300); ctx.restore();
    dustFX(t, 30, "255,170,110", 0.18 * a); }
  if (S.id === "s07" && t > EVT.open + 0.35 && t < EVT.also) { const k = clamp((t - EVT.open - 0.35) / 0.3); ctx.save(); ctx.fillStyle = `rgba(255,110,30,${0.22 * k})`; ctx.fillRect(0, 0, W, H); ctx.restore(); whiteout(clamp(1 - (t - EVT.open - 0.5) / 0.4) * 0.5 * k, "255,200,140"); }
  if (S.id === "s07" && t > EVT.also && t < EVT.also + 0.3) whiteout((1 - (t - EVT.also) / 0.3) * 0.5, "10,12,20");
  if (S.id === "s06" && t > EVT.heiss && t < EVT.heiss + 0.8) { ctx.save(); ctx.fillStyle = `rgba(255,70,30,${0.25 * (1 - (t - EVT.heiss) / 0.8)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  if (["s12", "s13", "s14"].includes(S.id) || (S.id === "s11" && t > EVT.feuer)) { const on = Math.sin(t * 17) > 0.2 || Math.sin(t * 17 + 3.1) > 0.2; if (on && S.id !== "s11") { ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = "rgba(40,80,200,.07)"; ctx.fillRect(0, 0, W, H); ctx.restore(); } }
  if (S.id === "s11" && t > EVT.feuer) breath(t, 0.9, 0.12, EVT.feuer);
  if (S.id === "s09" && t > EVT.fenster + 0.5 && t < EVT.aber) breath(t, 1.1, 0.07, EVT.fenster);
  bloom(S.id === "s07" ? 0.9 : 0.6, 0.6);
  grade({ teal: 0.4, vig: 0.8 });
}
function hudSpot(t) { postFX(t); if (SPOTK.cover) { titleCard(0); return; } titleCard(t); hud(t); caption(t); endCard(t); }
function titleCard(t) {
  const a = t > SPOTK.loop0 ? clamp((t - SPOTK.loop0 - 0.1) / 0.25) : clamp((SPOTK.title1 - t) / 0.3); if (a <= 0) return;
  ctx.save(); const g = ctx.createLinearGradient(0, 280, 0, 900); g.addColorStop(0, "rgba(4,10,20,0)"); g.addColorStop(0.5, `rgba(4,10,20,${0.45 * a})`); g.addColorStop(1, "rgba(4,10,20,0)"); ctx.fillStyle = g; ctx.fillRect(0, 280, W, 620); ctx.restore();
  ctx.save(); ctx.globalAlpha = a; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.shadowColor = "rgba(0,0,0,.85)"; ctx.shadowBlur = 12; ctx.font = SERIF(30, 700); ctx.letterSpacing = "6px"; ctx.fillStyle = wa(0.9); ctx.fillText(TX.series, 540, 452); ctx.letterSpacing = "0px"; ctx.restore();
  richText(TX.t1[0], TX.t1[1], 540, 548, 84, a, 1000, 1.15, { weight: 600 }); richText(TX.t2[0], TX.t2[1], 540, 648, 84, a, 1000, 1.15, { weight: 600 });
}
function endCard(t) {
  if (t < SPOTK.end0 || t > SPOTK.loop0) return; const lt = t - SPOTK.end0, a = clamp(lt / 0.4) * clamp((SPOTK.loop0 - t) / 0.15);
  ctx.save(); ctx.globalAlpha = a; const g = ctx.createLinearGradient(0, 380, 0, 1150); g.addColorStop(0, "rgba(4,9,18,0)"); g.addColorStop(0.25, "rgba(4,9,18,.62)"); g.addColorStop(0.8, "rgba(4,9,18,.62)"); g.addColorStop(1, "rgba(4,9,18,0)"); ctx.fillStyle = g; ctx.fillRect(0, 380, W, 770); ctx.restore();
  ctx.save(); ctx.globalAlpha = a; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.shadowColor = "rgba(0,0,0,.8)"; ctx.shadowBlur = 12; ctx.font = SERIF(24, 700); ctx.letterSpacing = "6px"; ctx.fillStyle = wa(0.85); ctx.fillText(TX.dram, 540, 500); ctx.letterSpacing = "0px"; ctx.restore();
  richText(TX.fact, "", 540, 640, 44, a * clamp((lt - 0.3) / 0.4), 880, 1.28);
  richText(TX.q[0], TX.q[1], 540, 860, 66, a * clamp((t - (EVT.aber2 + 5.6)) / 0.4), 900, 1.2);
  ctx.save(); ctx.globalAlpha = a * clamp((t - (EVT.aber2 + 6.0)) / 0.4); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = MS(24, 800); ctx.letterSpacing = "6px"; ctx.fillStyle = WH; ctx.fillText("DENK.NACH", 556, 1010); ctx.letterSpacing = "0px"; ctx.fillStyle = RD; ctx.fillRect(400, 1002, 14, 14); ctx.restore();
}
