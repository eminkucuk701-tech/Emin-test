// ---------------------------------------------------------------- Folge 37 "100 Tage im Bunker – Teil 4: Was, wenn du dich jetzt umdrehst?" – first-person low-poly 3D, same format as Folge 34–36
// (user's reference "What if you fell off a cruise ship?": strict POV, your hands, small serif sentence lower middle with a red key word, HERZFREQUENZ block at the left, no narrator).
// Story: continues Teil 3 ending A ("Umdrehen"): 20 m under the bunker you turn round to the whisper. Eyes in the dark, the torch dies, an old man with your beanie, Kevin knows him,
// "NICHT NACH OBEN" in chalk, steps on the hatch, the wheel turns, you run to the emergency exit (thousands of strokes), the hatch flies open behind you. Vote A/B for Teil 5.
const SERIF = (s, w = 600) => `${w} ${s}px "Crimson Pro", Georgia, serif`;
const WH = "#F3EEE4", RD = "#E5443D";
const wa = (a) => `rgba(243,238,228,${a})`;
const SKN = "#D7A488", SLV = "#2F3B55", CUFF = "#1E2536";   // your navy hoodie (the kid of Teil 1–3)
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
// ---------------------------------------------------------------- shared look
function whiteout(a, col = "225,238,245") { if (a <= 0) return; ctx.save(); ctx.fillStyle = `rgba(${col},${a})`; ctx.fillRect(-300, -300, 1680, 2520); ctx.restore(); }
const LOOK = (yaw, pitch = 0) => [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)];   // yaw 0 = down the tunnel (-z), PI = back to the shaft (+z)
const KEY = (k, x) => { if (x <= k[0][0]) return k[0][1]; for (let i = 0; i + 1 < k.length; i++) { const [a, va] = k[i], [b, vb] = k[i + 1]; if (x < b) return va + (vb - va) * eio((x - a) / (b - a)); } return k[k.length - 1][1]; };
const SS = (id) => { const s = SCENES.find((q) => q.id === id); return s ? s.s : 0; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// ---------------------------------------------------------------- the place: a concrete tunnel 20 m under the bunker (z 0 .. -26), the chamber under the shaft (z 0 .. 2.6), the shaft up to the hatch
const TW = 1.25, TH = 2.5, TZ1 = -26, CW = 1.6, CZ = 2.6, CH = 2.8, SX = 0.75, SZ0 = 0.55, SZ1 = 2.05, SH = 22;
const CON = ["#575B60", "#5E6165", "#52565B", "#5B5E61", "#55585C"], DAMP = "#3C4044", STEEL = "#2F3338";
function inside(p) { const [x, y, z] = p; if (y < 0) return false;
  if (z <= 0 && z >= TZ1) return Math.abs(x) <= TW && y <= TH;
  if (z > 0 && z <= CZ && y <= CH) return Math.abs(x) <= CW;
  return y > CH && y <= SH && Math.abs(x) <= SX && z >= SZ0 && z <= SZ1; }
function rayHit(e, d, max = 40) { if (!inside(e)) return v3.add(e, v3.mul(d, 3)); let s = 0.05; while (s < max) { const p = v3.add(e, v3.mul(d, s)); if (!inside(p)) return v3.add(e, v3.mul(d, s - 0.04)); s += s < 3 ? 0.05 : 0.15; } return v3.add(e, v3.mul(d, max)); }
const Q = (pts, col, o = {}) => face(pts, col, { both: true, ...o });
function wallDraw(p00, p10, p01, w, h, draw, zs = -0.06) { const p11 = v3.add(p10, v3.sub(p01, p00)); faceFn([p00, p10, p11, p01], () => { ctx.save(); if (affineTo(p00, p10, p01, w, h)) draw(); ctx.restore(); }, zs); }
function litAt(p) { let l = AMB * 0.35; for (const L of PLIGHTS) { const d2 = (L.p[0] - p[0]) ** 2 + (L.p[1] - p[1]) ** 2 + (L.p[2] - p[2]) ** 2; l += L.i * 0.8 / (1 + d2 / (L.r * L.r)); } const z = toView(p)[2]; return clamp(l) * (1 - clamp((z - FOG.near) / FOG.far) * FOG.max); }
function tallyGroups(n, cols, gx, gy, x0, y0, o = {}) {   // groups of five, the fifth across; o.fresh: last stroke brighter
  ctx.lineCap = "round"; let k = 0;
  for (let i = 0; k < n; i++) { const cx = x0 + (i % cols) * gx + (rnd(i * 7) - 0.5) * gx * 0.12, cy = y0 + Math.floor(i / cols) * gy + (rnd(i * 9) - 0.5) * gy * 0.1, m = Math.min(5, n - k);
    for (let j = 0; j < Math.min(4, m); j++) { ctx.beginPath(); ctx.moveTo(cx + j * gx * 0.17, cy); ctx.lineTo(cx + j * gx * 0.17 + (rnd(i * 13 + j) - 0.5) * gx * 0.06, cy + gy * 0.62); ctx.stroke(); }
    if (m === 5) { ctx.beginPath(); ctx.moveTo(cx - gx * 0.06, cy + gy * 0.5); ctx.lineTo(cx + gx * 0.6, cy + gy * 0.1); ctx.stroke(); }
    k += m; }
}
function world(o = {}) {
  const zA = o.zA ?? 3, zB = o.zB ?? -27, in_ = (z0, z1) => Math.max(z0, z1) >= zB && Math.min(z0, z1) <= zA;
  // tunnel: floor, walls, ceiling in 1.5 m slices
  for (let i = 0; i < 18; i++) { const z = -i * 1.5, z2 = Math.max(TZ1, z - 1.5); if (z2 >= z || !in_(z, z2)) continue; const c = CON[i % 5], c2 = CON[(i + 2) % 5];
    for (const [x0, x1] of [[-TW, 0], [0, TW]]) face([[x0, 0, z], [x1, 0, z], [x1, 0, z2], [x0, 0, z2]], i % 2 ? "#3E4247" : "#43474C", { ground: true, lit: true, both: true });
    for (const sd of [-1, 1]) { const x = sd * TW; Q([[x, 0, z], [x, 0.35, z], [x, 0.35, z2], [x, 0, z2]], DAMP); Q([[x, 0.35, z], [x, 1.4, z], [x, 1.4, z2], [x, 0.35, z2]], c); Q([[x, 1.4, z], [x, TH, z], [x, TH, z2], [x, 1.4, z2]], c2); }
    for (const [x0, x1] of [[-TW, 0], [0, TW]]) Q([[x0, TH, z], [x1, TH, z], [x1, TH, z2], [x0, TH, z2]], "#4A4E53");
    if (i % 2 === 1) { const zr = z - 0.75;   // steel rib
      for (const sd of [-1, 1]) obox([sd * (TW - 0.035), TH / 2, zr], [0.035, 0, 0], [0, TH / 2, 0], [0, 0, 0.07], STEEL);
      obox([0, TH - 0.035, zr], [TW, 0, 0], [0, 0.035, 0], [0, 0, 0.07], STEEL); }
    tube([0.92, 2.28, z], [0.92, 2.28, z2], 0.075, 0.075, "#4B584F", { n: 6 }); tube([0.62, 2.38, z], [0.62, 2.38, z2], 0.035, 0.035, "#6B5638", { n: 5 });   // pipes
    tube([-1.2, 1.92, z], [-1.2, 1.9, z2], 0.016, 0.016, "#1E2024", { n: 4 });   // cable
    if (i % 4 === 2) { obox([0, TH - 0.06, z - 0.7], [0.1, 0, 0], [0, 0.05, 0], [0, 0, 0.14], "#2C3034"); obox([0, TH - 0.13, z - 0.7], [0.07, 0, 0], [0, 0.03, 0], [0, 0, 0.1], "#7E8578"); }   // caged lamp (dead)
    if (i % 3 === 1) obox([-TW + 0.06, 1.55, z - 0.4], [0.05, 0, 0], [0, 0.11, 0], [0, 0, 0.09], "#3B4A40");   // junction box
  }
  // crates and a puddle
  if (in_(-8, -10)) { obox([-0.85, 0.25, -8.6], [0.3, 0, 0], [0, 0.25, 0], [0, 0, 0.3], "#5B4A33", { top: "#6A573D" }); obox([-0.9, 0.7, -8.7], [0.22, 0, 0], [0, 0.2, 0], [0, 0, 0.22], "#4F4030", { top: "#5E4C38" }); }
  if (in_(-15, -16)) obox([0.9, 0.2, -15.4], [0.22, 0, 0], [0, 0.2, 0], [0, 0, 0.32], "#3F4A3E", { top: "#4A5648" });
  for (const [px, pz, r] of [[0.3, -4.2, 0.6], [-0.4, -11, 0.8], [0.2, -19, 0.7]]) if (in_(pz, pz)) groundFn([px, 0, pz], () => { const q = projW([px, 0.005, pz]), q2 = projW([px + r, 0.005, pz]), q3 = projW([px, 0.005, pz + r * 0.6]); if (!q || !q2 || !q3) return;
    const l = litAt([px, 0.4, pz]); ctx.save(); ctx.globalAlpha = 0.65; ctx.fillStyle = "#1C2128"; ctx.beginPath(); ctx.ellipse(q[0], q[1], Math.abs(q2[0] - q[0]) + 2, Math.abs(q3[1] - q[1]) + 2, 0, 0, 6.283); ctx.fill();
      ctx.globalAlpha = 0.5 * l; ctx.fillStyle = "rgba(255,240,210,1)"; ctx.beginPath(); ctx.ellipse(q[0] + (q2[0] - q[0]) * 0.2, q[1], Math.abs(q2[0] - q[0]) * 0.35, Math.abs(q3[1] - q[1]) * 0.2 + 1, 0, 0, 6.283); ctx.fill(); ctx.restore(); }, 10);
  // end wall with the steel door, the sign and thousands of strokes
  if (in_(TZ1, TZ1)) { const z = TZ1;
    Q([[-TW, 0, z], [-0.55, 0, z], [-0.55, TH, z], [-TW, TH, z]], CON[1]); Q([[0.55, 0, z], [TW, 0, z], [TW, TH, z], [0.55, TH, z]], CON[3]); Q([[-0.55, 2.1, z], [0.55, 2.1, z], [0.55, TH, z], [-0.55, TH, z]], CON[2]);
    obox([0, 1.05, z + 0.03], [0.55, 0, 0], [0, 1.05, 0], [0, 0, 0.03], "#2A302D"); obox([0, 1.03, z + 0.07], [0.47, 0, 0], [0, 1.0, 0], [0, 0, 0.02], "#3E4A43", { front: "#44514A" });
    tube([0.3, 1.05, z + 0.09], [0.3, 1.05, z + 0.17], 0.012, 0.012, "#9AA09A", { n: 5 }); tube([0.3, 1.05, z + 0.17], [0.3, 0.88, z + 0.17], 0.014, 0.014, "#9AA09A", { n: 5, capB: true });   // lever
    for (const yy of [0.35, 1.75]) obox([-0.48, yy, z + 0.09], [0.03, 0, 0], [0, 0.08, 0], [0, 0, 0.02], "#1E2220");
    wallDraw([-0.5, 2.42, z + 0.01], [0.5, 2.42, z + 0.01], [-0.5, 2.18, z + 0.01], 1000, 240, () => { const l = litAt([0, 2.3, z + 0.5]); ctx.globalAlpha = 0.25 + 0.75 * l; ctx.fillStyle = "#C9B23A"; ctx.fillRect(0, 0, 1000, 240); ctx.fillStyle = "#1A1A16"; ctx.font = "800 120px Montserrat"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("NOTAUSSTIEG", 500, 128); });
    for (const [x0, x1] of [[-TW, -0.6], [0.6, TW]]) wallDraw([x0, 2.4, z + 0.012], [x1, 2.4, z + 0.012], [x0, 0.15, z + 0.012], 700 * (x1 - x0), 1575, () => {
      const l = litAt([(x0 + x1) / 2, 1.3, z + 0.6]); ctx.globalAlpha = 0.18 + 0.8 * l; ctx.strokeStyle = "rgba(232,230,220,.82)"; ctx.lineWidth = 5; tallyGroups(1400, Math.floor((x1 - x0) * 700 / 40), 40, 44, 6 + rnd(x0 * 100) * 10, 8); }, -0.07);
  }
  // chamber under the shaft
  if (zA > 0) {
    for (const [x0, x1] of [[-CW, 0], [0, CW]]) face([[x0, 0, CZ], [x1, 0, CZ], [x1, 0, 0], [x0, 0, 0]], "#41454A", { ground: true, lit: true, both: true });
    for (const sd of [-1, 1]) { const x = sd * CW; Q([[x, 0, 0], [x, CH, 0], [x, CH, CZ], [x, 0, CZ]], CON[sd > 0 ? 2 : 4]); Q([[sd * TW, 0, 0], [x, 0, 0], [x, CH, 0], [sd * TW, CH, 0]], CON[0]); }
    Q([[-TW, TH, 0], [TW, TH, 0], [TW, CH, 0], [-TW, CH, 0]], CON[0]);
    Q([[-CW, 0, CZ], [0, 0, CZ], [0, CH, CZ], [-CW, CH, CZ]], CON[3]); Q([[0, 0, CZ], [CW, 0, CZ], [CW, CH, CZ], [0, CH, CZ]], CON[1]);
    Q([[-CW, CH, 0], [CW, CH, 0], [CW, CH, SZ0], [-CW, CH, SZ0]], "#4A4E53"); Q([[-CW, CH, SZ1], [CW, CH, SZ1], [CW, CH, CZ], [-CW, CH, CZ]], "#4A4E53");
    Q([[-CW, CH, SZ0], [-SX, CH, SZ0], [-SX, CH, SZ1], [-CW, CH, SZ1]], "#4A4E53"); Q([[SX, CH, SZ0], [CW, CH, SZ0], [CW, CH, SZ1], [SX, CH, SZ1]], "#4A4E53");
    // the 105 strokes from Teil 3, the last one fresh
    wallDraw([0.32, 1.95, CZ - 0.01], [1.5, 1.95, CZ - 0.01], [0.32, 0.85, CZ - 0.01], 1180, 1100, () => { const l = litAt([0.9, 1.4, CZ - 0.4]); ctx.globalAlpha = 0.2 + 0.8 * l; ctx.strokeStyle = "rgba(236,234,224,.9)"; ctx.lineWidth = 11; tallyGroups(104, 7, 160, 180, 20, 40);
      ctx.strokeStyle = "rgba(255,252,235,1)"; ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(20 + 6 * 160 + 0.17 * 160 * 4 - 160 * 0.06, 40 + 2 * 180 + 0.5 * 180); ctx.lineTo(20 + 6 * 160 + 160 * 0.6, 40 + 2 * 180 + 0.1 * 180); ctx.stroke(); }, -0.07);
  }
  // shaft and ladder
  if (o.shaft !== false && zA > 0) {
    for (let y = CH; y < SH; y += 2) { const y2 = Math.min(SH, y + 2), c = CON[Math.round(y) % 5];
      Q([[-SX, y, SZ0], [SX, y, SZ0], [SX, y2, SZ0], [-SX, y2, SZ0]], c); Q([[-SX, y, SZ1], [SX, y, SZ1], [SX, y2, SZ1], [-SX, y2, SZ1]], CON[(Math.round(y) + 1) % 5]);
      Q([[-SX, y, SZ0], [-SX, y, SZ1], [-SX, y2, SZ1], [-SX, y2, SZ0]], CON[(Math.round(y) + 2) % 5]); Q([[SX, y, SZ0], [SX, y, SZ1], [SX, y2, SZ1], [SX, y2, SZ0]], CON[(Math.round(y) + 3) % 5]);
      obox([0, y2 - 0.04, SZ0 + 0.03], [SX, 0, 0], [0, 0.04, 0], [0, 0, 0.03], STEEL); obox([-SX + 0.03, y2 - 0.04, (SZ0 + SZ1) / 2], [0.03, 0, 0], [0, 0.04, 0], [0, 0, SX], STEEL); obox([SX - 0.03, y2 - 0.04, (SZ0 + SZ1) / 2], [0.03, 0, 0], [0, 0.04, 0], [0, 0, SX], STEEL); }
    for (let y = 0; y < SH; y += 2) for (const sd of [-1, 1]) tube([sd * 0.22, y, 1.95], [sd * 0.22, Math.min(SH, y + 2), 1.95], 0.018, 0.018, "#3A3F45", { n: 4 });
    for (let y = 0.3; y < SH; y += 0.3) tube([-0.22, y, 1.95], [0.22, y, 1.95], 0.014, 0.014, "#7A8088", { n: 4 });
    hatch(o.hatchRot || 0, o.hatchOpen || 0);
  }
}
function hatch(rot, open) {   // the hatch at the top of the shaft (seen from below), the wheel, light leaking at the rim
  const y = SH - 0.02, cz = (SZ0 + SZ1) / 2, a = open * 1.4;
  const P = (x, z) => { const dz = z - SZ0; return [x, y + Math.sin(a) * dz, SZ0 + Math.cos(a) * dz]; };
  Q([P(-SX, SZ0), P(SX, SZ0), P(SX, SZ1), P(-SX, SZ1)], "#43484E", { zs: 0.02 });
  if (open < 0.05) {
    const c = [0, y - 0.06, cz], r = 0.32;
    for (let k = 0; k < 14; k++) { const a0 = rot + k / 14 * 6.283, a1 = rot + (k + 1) / 14 * 6.283; tube([Math.cos(a0) * r, c[1], cz + Math.sin(a0) * r], [Math.cos(a1) * r, c[1], cz + Math.sin(a1) * r], 0.028, 0.028, "#7A2A22", { n: 4 }); }
    for (let k = 0; k < 4; k++) { const a0 = rot + k / 4 * 6.283 + 0.4; tube(c, [Math.cos(a0) * r, c[1], cz + Math.sin(a0) * r], 0.02, 0.02, "#6A241E", { n: 4 }); }
    obox(c, [0.05, 0, 0], [0, 0.03, 0], [0, 0, 0.05], "#3A3A3A");
  }
}

// ---------------------------------------------------------------- figures
const OLD = { top: "#2C3850", legs: "#34363C", shoe: "#1C1C1E", hair: "#D6D3CC", beard: "#CBC6BC", skin: "#CF9F80" };
const BNC = "#DDAA3B", BNC_D = "#B5872A";
function headOf(pos, ry, s = 1, o = {}) { return xf([0, (o.walk ? 1.66 : 1.64) * s, 0.02 * s], pos, ry); }
function beanie(hc, yaw, pitch, s = 1) {
  const P = ellip(v3.add(hc, [0, 0.022 * s, 0]), 0.1 * s, 0.106 * s, 0.115 * s, BNC, { yaw, pitch, nl: 8, no: 12, fn: (la) => la > 28 ? BNC : la > 13 ? BNC_D : null, kfn: (la) => la < 28 ? 1.04 : 1 });
  const top = P(90, 0, 1.0); ellip(v3.add(top, [0, 0.022 * s, 0]), 0.034 * s, 0.03 * s, 0.034 * s, "#EDC25A", { nl: 4, no: 7 });
}
function oldMan(pos, ry, t, o = {}) {
  person(pos, ry, t, { top: OLD.top, sleeve: OLD.top, legs: OLD.legs, shoe: OLD.shoe, skin: OLD.skin, hair: OLD.hair, beard: OLD.beard, old: true, noShadow: true, ...o });
  beanie(headOf(pos, ry, o.s || 1, { walk: o.pose === "walk" || o.pose === "run" }), ry + (o.look || 0), o.nod || 0, o.s || 1);
}
function eyesGlint(pos, ry, a, o = {}) {   // two eyes catching the light in the dark
  if (a <= 0) return; const hc = headOf(pos, ry, 1, o), yaw = ry + (o.look || 0), r = rotY([1, 0, 0], yaw), f = fwdOf(yaw);
  { for (const sd of [-1, 1]) { const q = projW(v3.add(hc, v3.add(v3.mul(r, sd * 0.034), v3.add(v3.mul(f, 0.1), [0, 0.012, 0])))); if (!q) continue; const R = 14 + q[2] * 0.05, c = Math.max(2.2, q[2] * 0.011);
    ctx.save(); ctx.globalCompositeOperation = "lighter"; const g = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], R); g.addColorStop(0, `rgba(215,235,190,${0.55 * a})`); g.addColorStop(1, "rgba(215,235,190,0)"); ctx.fillStyle = g; ctx.fillRect(q[0] - R, q[1] - R, 2 * R, 2 * R);
    ctx.globalAlpha = a; ctx.fillStyle = "#F4FFE6"; ctx.beginPath(); ctx.ellipse(q[0], q[1], c * 1.5, c, 0, 0, 6.283); ctx.fill(); ctx.restore(); } } }
function roach3(p, f, u, t, o = {}) {   // Kevin: a small 3D cockroach walking on a surface (f forward, u surface normal)
  const s = o.s || 1, r = v3.norm(v3.cross(f, u)), yaw = Math.atan2(-f[0], f[2]), pitch = -Math.asin(clamp(f[1], -1, 1)), c = v3.add(p, v3.mul(u, 0.006 * s)), ph = (o.walk ? t * 26 : 0);
  ellip(c, 0.0105 * s, 0.0055 * s, 0.024 * s, "#5E3216", { yaw, pitch, nl: 4, no: 8, fn: (la, lo) => la > 30 ? (Math.abs(lo) < 12 ? "#3E200C" : "#8A4E22") : "#5E3216" });
  const pr = v3.add(c, v3.mul(f, 0.02 * s)); ellip(pr, 0.009 * s, 0.004 * s, 0.007 * s, "#4A2810", { yaw, pitch, nl: 3, no: 6 });
  const hd = v3.add(c, v3.mul(f, 0.029 * s)); ellip(hd, 0.0055 * s, 0.004 * s, 0.005 * s, "#2E180A", { yaw, pitch, nl: 3, no: 6 });
  for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) { const a = v3.add(c, v3.add(v3.mul(r, sd * 0.008 * s), v3.mul(f, (0.008 - k * 0.009) * s))), sw = Math.sin(ph + k * 2.1 + (sd > 0 ? 3.1 : 0)) * 0.004 * s;
    const b = v3.add(a, v3.add(v3.mul(r, sd * 0.012 * s), v3.add(v3.mul(f, ((0.004 - k * 0.008) + sw) * s), v3.mul(u, -0.006 * s)))); tube(a, b, 0.0012 * s, 0.0008 * s, "#2A1608", { n: 3 }); }
  for (const sd of [-1, 1]) { const a = v3.add(hd, v3.mul(r, sd * 0.002 * s)), w = Math.sin(t * 6 + sd) * 0.006 * s; tube(a, v3.add(a, v3.add(v3.mul(f, 0.04 * s), v3.add(v3.mul(r, sd * (0.016 * s + w)), v3.mul(u, 0.01 * s)))), 0.0008 * s, 0.0005 * s, "#3A2210", { n: 3 }); }
}
// ---------------------------------------------------------------- the camera with the torch: world pass, darkness outside the beam, near pass (your hands, the torch, Kevin)
const BUNK = { haze: [5, 8, 15], fog: { near: 1.0, far: 12, max: 0.93 }, amb: 0.34, dif: 0.12, light: [0.2, 1, 0.3], shadow: "#000", shadowA: 0 };
let AIMQ = null, TORCHON = 1;
function scene3(lt, e, tg, fov, far, near, o = {}) {
  GROUND = []; FACES = []; OVER = [];
  const hd = (o.hand ?? 1) * 0.02, n = (k) => Math.sin(lt * (1.3 + k * 0.37) + k * 2.1) * 0.6 + Math.sin(lt * (2.9 + k * 0.53) + k) * 0.4;
  const bob = o.bob ? [Math.sin(lt * 5.2) * 0.02 * o.bob, Math.abs(Math.sin(lt * 5.2)) * 0.05 * o.bob, 0] : [0, 0, 0];
  const E = v3.add(v3.add(e, bob), [n(1) * hd, n(2) * hd * 0.7, n(3) * hd]), T = v3.add(tg, [n(4) * hd * 1.4, n(5) * hd, 0]);
  if (o.up) { setCamUp(E, T, o.up, fov); ROLL = 0; } else { setCam(E, T, fov); ROLL = (o.roll || 0) + n(6) * 0.006 * (o.hand ?? 1) + (o.bob ? Math.sin(lt * 2.6) * 0.025 * o.bob : 0); }
  const on = o.torch ?? 1; TORCHON = on; const tr = o.tremble || 0, aimD = v3.norm(v3.add(CAM.fwd, v3.add(v3.mul(CAM.right, (o.aimX ?? 0.03) + Math.sin(lt * 23) * 0.006 * tr), v3.mul(CAM.up, (o.aimY ?? -0.05) + Math.sin(lt * 19 + 1) * 0.006 * tr))));
  const hit = o.hit || rayHit(CAM.e, aimD), hd2 = dist(hit, CAM.e);
  const run = () => {
    env(o.env || BUNK); ctx.fillStyle = "#04060B"; ctx.fillRect(-400, -400, 1880, 2720);
    if (on > 0) { plight(v3.sub(hit, v3.mul(aimD, Math.min(0.6, hd2 * 0.3))), [1.0, 0.93, 0.8], 1.55 * on * (o.lamp ?? 1), Math.max(0.8, hd2 * 0.32)); plight(v3.add(CAM.e, v3.mul(aimD, 0.5)), [0.5, 0.48, 0.44], 0.45 * on, 1.5); }
    if (o.lights) o.lights();
    far(); flush();
    const q = projW(hit); AIMQ = q ? [q[0], q[1]] : [540, 1000];
    const dark = lerp(0.975, o.maskA ?? 0.78, on), r0 = CAM.f * 0.17, r1 = CAM.f * 0.75, inner = (1 - on) * 0.96;
    ctx.save(); const g = ctx.createRadialGradient(AIMQ[0], AIMQ[1], r0 * 0.3, AIMQ[0], AIMQ[1], r1); g.addColorStop(0, `rgba(2,4,9,${inner})`); g.addColorStop(0.32, `rgba(2,4,9,${inner + (dark - inner) * 0.35})`); g.addColorStop(1, `rgba(2,4,9,${dark})`);
    ctx.fillStyle = g; ctx.fillRect(-400, -400, 1880, 2720);
    if (on > 0) { ctx.globalCompositeOperation = "lighter"; const g2 = ctx.createRadialGradient(AIMQ[0], AIMQ[1], 0, AIMQ[0], AIMQ[1], r0 * 1.4); g2.addColorStop(0, `rgba(255,236,200,${0.1 * on})`); g2.addColorStop(1, "rgba(255,236,200,0)"); ctx.fillStyle = g2; ctx.fillRect(-400, -400, 1880, 2720); }
    ctx.restore();
    if (o.after) o.after();
    env(o.env || BUNK); if (on > 0) plight(v3.add(CAM.e, v3.add(v3.mul(CAM.fwd, 0.3), v3.mul(CAM.up, 0.05))), [0.95, 0.88, 0.76], 0.8 * on, 0.45); plight(v3.add(CAM.e, [0, 1.5, 0]), [0.2, 0.26, 0.4], 0.5, 2);
    if (near) { near(); flush(); }
    if (o.post) o.post();
  };
  if (o.up) run(); else rolled(run);
}
function torchFrame(lt, o = {}) { const p = o.p || [0.2, -0.27, 0.42], sw = [Math.sin(lt * 1.7) * 0.006 + Math.sin(lt * 23) * 0.002 * (o.tremble || 0), Math.sin(lt * 2.3) * 0.005, 0];
  const w = CS(p[0] * 0.55 + sw[0], p[1] * 0.58 + sw[1], p[2]), dir = v3.norm(v3.add(v3.mul(CAM.fwd, 0.55), v3.add(v3.mul(CAM.right, -0.8), v3.mul(CAM.up, 0.1)))), nrm = v3.norm(v3.add(v3.mul(CAM.up, 0.85), v3.add(v3.mul(CAM.right, 0.35), v3.mul(CAM.fwd, 0.1))));
  return { w, dir, nrm, back: v3.add(w, v3.add(v3.mul(dir, 0.05), v3.mul(nrm, 0.013))) }; }
function torchHand(lt, o = {}) {   // your right hand around the torch (camera space), Kevin optionally on the back of the hand; returns the wrist frame
  const F = torchFrame(lt, o), { w, dir, nrm, back } = F, p = o.p || [0.2, -0.27, 0.42];
  hand3(w, dir, nrm, 1, { curl: 1.25, spread: 0.02, elbow: CS(p[0] * 0.55 + 0.2, p[1] * 0.58 - 0.26, p[2] - 0.3) });
  const ax = v3.norm(v3.add(CAM.fwd, v3.add(v3.mul(CAM.right, -0.06), v3.mul(CAM.up, 0.03)))), g0 = v3.add(w, v3.add(v3.mul(dir, 0.055), v3.mul(nrm, -0.028)));
  tube(v3.add(g0, v3.mul(ax, -0.09)), v3.add(g0, v3.mul(ax, 0.1)), 0.02, 0.02, "#2A2D33", { n: 8, capA: true }); tube(v3.add(g0, v3.mul(ax, 0.1)), v3.add(g0, v3.mul(ax, 0.17)), 0.021, 0.032, "#3A3E45", { n: 8, capB: true, capCol: "#FFF4D6" });
  for (const k of [0.0, 0.04]) tube(v3.add(g0, v3.mul(ax, 0.105 + k)), v3.add(g0, v3.mul(ax, 0.11 + k)), 0.024 + k * 0.2, 0.024 + k * 0.2, "#55595F", { n: 8 });
  if (o.kevin !== false && o.kevin !== undefined) roach3(o.kevin.p || back, o.kevin.f || v3.norm(v3.add(v3.mul(dir, -0.4), v3.mul(CAM.fwd, 1))), o.kevin.u || nrm, lt, { walk: o.kevin.walk, s: 1.15 });
  const lens = v3.add(g0, v3.mul(ax, 0.17)); if (TORCHON > 0) OVER.push(() => { const q = projW(lens); if (!q || !AIMQ) return; ctx.save(); ctx.globalCompositeOperation = "lighter";
    const g = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], 70); g.addColorStop(0, `rgba(255,244,214,${0.35 * TORCHON})`); g.addColorStop(1, "rgba(255,244,214,0)"); ctx.fillStyle = g; ctx.fillRect(q[0] - 70, q[1] - 70, 140, 140);
    const dx = AIMQ[0] - q[0], dy = AIMQ[1] - q[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, rB = CAM.f * 0.13, g2 = ctx.createLinearGradient(q[0], q[1], AIMQ[0], AIMQ[1]); g2.addColorStop(0, `rgba(255,238,205,${0.1 * TORCHON})`); g2.addColorStop(1, "rgba(255,238,205,0)");
    ctx.fillStyle = g2; ctx.beginPath(); ctx.moveTo(q[0] + nx * 10, q[1] + ny * 10); ctx.lineTo(AIMQ[0] + nx * rB, AIMQ[1] + ny * rB); ctx.lineTo(AIMQ[0] - nx * rB, AIMQ[1] - ny * rB); ctx.lineTo(q[0] - nx * 10, q[1] - ny * 10); ctx.fill(); ctx.restore(); });
  return { ...F, lens };
}
function leftHand(lt, p, o = {}) { const w = CS(p[0] * 0.55, p[1] * 0.58, p[2]), dir = v3.norm(v3.add(v3.mul(CAM.fwd, o.f ?? 0.8), v3.add(v3.mul(CAM.up, o.u ?? 0.45), v3.mul(CAM.right, o.r ?? 0.25))));
  const nrm = v3.norm(v3.add(v3.mul(CAM.up, o.palm ? -1 : 1), v3.mul(CAM.fwd, -0.3))); hand3(w, dir, nrm, -1, { curl: o.curl ?? 0.25, elbow: CS(p[0] * 0.55 - 0.12, p[1] * 0.58 - 0.32, p[2] - 0.18) }); return w; }

// ---------------------------------------------------------------- scenes
const DRAW = {};
const EYE = [0.12, 1.55, 0.95];
const M0 = [0.12, 0, -12.5];
// hook: frame 0 = the last picture of Teil 3 (the strokes, the ladder), the whisper, you whip round – far down the tunnel two eyes light up
DRAW.turn = (t, lt, S) => { const w = clamp((lt - 1.75) / 0.6), yaw = lerp(Math.PI - 0.22 - Math.max(0, Math.min(lt, 1.75)) * 0.05, 0.02, eio(w)), pit = lerp(-0.02, -0.03, w) + Math.sin(w * Math.PI) * 0.06;
  scene3(lt, EYE, v3.add(EYE, LOOK(yaw, pit)), 60, () => { world(); oldMan(M0, 0, t, { pose: "stand" }); },
    () => torchHand(lt, { kevin: {}, tremble: lt > 3.9 ? 1 : 0 }), { hand: 1 + w * 3 * (1 - w), roll: Math.sin(w * Math.PI) * 0.06, after: () => eyesGlint(M0, 0, clamp((lt - 3.9) / 0.12) * (0.85 + 0.15 * Math.sin(lt * 3))) }); };
DRAW.eyes = (t, lt, S) => { const fov = lerp(58, 34, eio(clamp(lt / 4.5)));
  scene3(lt + 6, EYE, v3.add(EYE, LOOK(0.012, -0.03)), fov, () => { world({ shaft: false }); oldMan(M0, 0, t, { pose: "stand", look: Math.sin(lt * 0.6) * 0.05 }); },
    () => torchHand(lt, { kevin: {}, tremble: 1 }), { tremble: 1, aimY: -0.09, after: () => eyesGlint(M0, 0, 0.95, { look: Math.sin(lt * 0.6) * 0.05 }) }); };
DRAW.step = (t, lt, S) => { const z = lerp(-11.5, -6.2, lt / 4.55), p = [0.1, 0, z];
  scene3(lt + 11, EYE, v3.add(EYE, LOOK(0.01, -0.04 + Math.sin(lt * 0.8) * 0.01)), 46, () => { world({ shaft: false }); oldMan(p, 0, lt, { pose: "walk", ph: 1 }); },
    () => torchHand(lt, { kevin: {}, tremble: 1.6, p: [0.2, -0.27 + Math.sin(lt * 9) * 0.01, 0.42] }), { tremble: 1.8, hand: 1.4, aimY: lerp(-0.12, -0.02, lt / 4.55), after: () => eyesGlint(p, 0, 0.95, { walk: true }) }); };
const FLK = [[0, 1], [0.35, 0], [0.42, 1], [0.95, 0], [1.05, 1], [1.12, 0], [1.25, 1], [1.7, 0], [1.85, 1], [1.92, 0], [2.0, 1], [2.45, 0], [2.6, 0.0]];
function flick(lt) { let v = 1; for (const [a, b] of FLK) if (lt >= a) v = b; return v; }
DRAW.flicker = (t, lt, S) => { const on = flick(lt) * (lt < 2.6 ? 1 : 0), z = lt < 1.05 ? -5.4 : lt < 1.85 ? -3.6 : -2.2, p = [0.1, 0, lt > 2.6 ? -0.95 : z];
  scene3(lt + 15, EYE, v3.add(EYE, LOOK(0.01, -0.03)), 54, () => { world({ shaft: false }); if (on > 0 || lt > 2.6) oldMan(p, 0, t, { pose: "stand", nod: 0.08 }); },
    () => torchHand(lt, { kevin: {}, tremble: 2 }), { torch: on, tremble: 2.2, hand: 1.6, after: () => eyesGlint(p, 0, lt > 2.6 ? clamp((lt - 3.0) / 0.1) : on > 0 ? 0 : 0.8) }); };
DRAW.light = (t, lt, S) => { const on = lt < 0.85 ? 0 : 1, back = eio(clamp((lt - 0.9) / 0.35)) * 0.16, e = [EYE[0], EYE[1] - back * 0.2, EYE[2] + back], p = [0.08, 0, 0.3];
  const slap = clamp((lt - 0.35) / 0.5), sl = Math.sin(slap * Math.PI);
  scene3(lt + 20, e, lt < 0.85 ? v3.add(e, LOOK(0.01, -0.12)) : v3.add(headOf(p, 0), [0, -0.2, 0]), 58, () => { world({ shaft: false, zB: -8 }); if (on) oldMan(p, 0, t, { pose: "stand", nod: 0.12 }); },
    () => { torchHand(lt, { kevin: {}, tremble: 2 }); if (lt < 1.2) leftHand(lt, [lerp(-0.5, 0.15, sl), lerp(-0.6, -0.25, sl), 0.38], { curl: 0.1, palm: true }); }, { torch: on, tremble: 1.5, hand: on ? 2.2 : 1, aimY: on ? -0.02 : -0.08, maskA: 0.66, lamp: 0.55, after: () => { if (!on) eyesGlint([0.1, 0, -0.95], 0, 1); } }); };
DRAW.man = (t, lt, S) => { const e = [0.12, 1.52, 1.12], p = [0.08, 0, 0.3], up = eio(clamp(lt / 1.1)), pan = eio(clamp((lt - 1.6) / 1.4)), hc = headOf(p, 0);
  scene3(lt + 25, e, v3.add(hc, [0, lerp(-0.14, -0.1, pan), 0]), lerp(52, 46, pan), () => { world({ shaft: false, zB: -8 }); oldMan(p, 0, t, { pose: "stand", handPos: [[-0.28, lerp(0.88, 1.42, up), lerp(0.05, 0.22, up)], [0.28, lerp(0.88, 1.42, up), lerp(0.05, 0.22, up)]], nod: 0.1 - pan * 0.05 }); },
    () => torchHand(lt, { kevin: {}, tremble: 0.6, p: [0.22, -0.32, 0.42] }), { hand: 0.7, aimY: 0.0, hit: v3.add(hc, [0, -0.1, 0.1]), maskA: 0.64, lamp: 0.5 }); };
DRAW.shh = (t, lt, S) => { const e = [0.12, 1.52, 1.12], p = [0.08, 0, 0.3], u = eio(clamp((lt - 0.2) / 0.8)), hc = headOf(p, 0), lean = eio(clamp((lt - 1.2) / 1.5)) * 0.08;
  const P2 = [p[0], 0, p[2] + lean];
  scene3(lt + 30, e, v3.add(hc, [0, -0.13, 0]), 50, () => { world({ shaft: false, zB: -8 }); oldMan(P2, 0, t, { pose: "stand", handPos: [[-0.24, 0.86, 0.05], [lerp(0.28, 0.03, u), lerp(1.0, 1.42, u), lerp(0.1, 0.15, u)]], nod: 0.1 });
      if (u > 0.6) { const k = clamp((u - 0.6) / 0.4); tube([P2[0] + 0.03, 1.5, P2[2] + 0.17], [P2[0] + lerp(0.03, 0.008, k), lerp(1.52, 1.59, k), P2[2] + 0.165], 0.0078, 0.007, OLD.skin, { n: 5, capB: true }); } },
    () => torchHand(lt, { kevin: {}, tremble: 0.5, p: [0.22, -0.32, 0.42] }), { hand: 0.6, hit: v3.add(hc, [0, -0.08, 0.1]), maskA: 0.64, lamp: 0.5 }); };
DRAW.kevin = (t, lt, S) => { const e = [0.12, 1.52, 1.12], p = [0.08, 0, 0.3], TP = { kevin: false, tremble: 0.3, p: [0.16, -0.065, 0.42] }; let H = null, PALM = null;
  scene3(lt + 35, e, v3.add(e, [0.0, -0.45, -1]), 56, () => { world({ shaft: false, zB: -6 }); H = torchFrame(lt, TP); const reach = eio(clamp(lt / 0.8)), tgt = CS(-0.085, -0.035, 0.5); PALM = v3.add(tgt, [0, 0.03, 0]);
      oldMan(p, 0, t, { pose: "stand", nod: 0.3, handPos: [[lerp(-0.24, tgt[0] - p[0], reach), lerp(0.86, tgt[1], reach), lerp(0.05, tgt[2] - p[2], reach)], [0.24, 0.86, 0.05]], palmUp: [true, false] }); },
    () => { const k = eio(clamp((lt - 0.9) / 2.3)), hh = torchHand(lt, TP), a = hh.back, b = PALM || a, kp = v3.lerp(a, b, k), f = v3.norm(v3.sub(b, a)), arc = Math.sin(k * Math.PI) * 0.025;
      roach3(v3.add(kp, [0, arc, 0]), k >= 1 ? v3.norm([f[0] + 0.5, 0, f[2]]) : f, [0, 1, 0], lt, { walk: k > 0 && k < 1, s: 1.7 }); }, { hand: 0.5, aimY: 0.0, aimX: 0.0, maskA: 0.55, lamp: 0.6 }); };
const CHALK = [1.245, 1.05, 1.75, -1.3, -0.55];   // wall x, y0, y1, z0, z1
function chalkText(u) { const [x, y0, y1, z0, z1] = CHALK; wallDraw([x, y1, z0], [x, y1, z1], [x, y0, z0], 1300, 800, () => { const l = litAt([x - 0.3, 1.4, (z0 + z1) / 2]); ctx.globalAlpha = 0.35 + 0.65 * l;
  ctx.fillStyle = "rgba(240,238,228,.93)"; ctx.font = "700 245px Caveat"; ctx.textBaseline = "alphabetic"; ctx.textAlign = "left";
  const u1 = clamp(u / 0.68), u2 = clamp((u - 0.68) / 0.32); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 60 + 1220 * u1, 360); ctx.clip(); ctx.fillText("NICHT NACH", 40, 290); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(0, 360, 360 + 520 * u2, 440); ctx.clip(); ctx.fillText("OBEN", 360, 560); ctx.fillRect(330, 585, 500 * clamp((u - 0.96) / 0.04), 14); ctx.restore(); }, -0.08); }
DRAW.chalk = (t, lt, S) => { const u = clamp((lt - 0.25) / 2.7), pm = [0.86, 0, -0.42], e = [-0.62, 1.55, -3.3];
  const zh = lerp(CHALK[3] + 0.06, CHALK[4] - 0.04, u < 0.68 ? u / 0.68 : (u - 0.68) / 0.32 * 0.55 + 0.25), yh = u < 0.68 ? 1.55 : 1.24, done = u >= 1;
  scene3(lt + 40, e, [1.1, 1.36, -0.95], 52, () => { world({ shaft: false, zB: -9 }); chalkText(u); oldMan(pm, -Math.PI / 2, t, { pose: "stand", look: done ? -0.9 : 0.0, handPos: [[pm[2] - zh, done ? 0.86 : yh + Math.sin(lt * 14) * 0.025, done ? 0.05 : 0.33], [0.24, 0.86, 0.05]] }); },
    () => torchHand(lt, { kevin: false, p: [0.26, -0.3, 0.42] }), { hand: 0.8, hit: [1.2, 1.38, -0.92], lamp: 1.2 }); };
// looking up the shaft: steps on the hatch, dust, then the wheel turns
const STEPS = [0.45, 1.05, 1.65, 2.5, 3.1, 3.7];
function stepK(lt) { let k = 0; for (const s of STEPS) { const d = lt - s; if (d >= 0 && d < 0.4) k = Math.max(k, 1 - d / 0.4); } return k; }
DRAW.steps = (t, lt, S) => { const e = [0.02, 1.5, 1.2], k = stepK(lt), tilt = eio(clamp(lt / 0.7));
  scene3(lt + 45, e, v3.add(e, v3.norm([0.02, lerp(0.2, 1, tilt), lerp(-1, 0.08, tilt)])), 62, () => { world({ zB: -3 }); },
    () => torchHand(lt, { kevin: false, tremble: 1, p: [0.25, -0.3, 0.45] }), { up: tilt > 0.5 ? [0, 0, 1] : undefined, hand: 1 + k * 3, aimY: 0.04, hit: v3.add(e, v3.mul(v3.norm([0.02, lerp(0.2, 1, tilt), lerp(-1, 0.08, tilt)]), 3.2)), lamp: 1.6,
      lights: () => { plight([0, SH - 0.6, 1.3], [1.0, 0.95, 0.85], 0.8 + k * 1.5, 1.6); }, after: () => hatchLight(0.5 + k * 0.5) }); };
function hatchLight(a, open = 0) { const q = projW([0, SH - 0.05, (SZ0 + SZ1) / 2]); if (!q) return; ctx.save(); ctx.globalCompositeOperation = "lighter"; const s = q[2] * 0.75;
  ctx.strokeStyle = `rgba(255,246,220,${0.6 * a})`; ctx.lineWidth = Math.max(1.5, q[2] * 0.012); ctx.strokeRect(q[0] - s, q[1] - s, 2 * s, 2 * s);
  const g = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], s * 3); g.addColorStop(0, `rgba(255,240,210,${0.25 * a})`); g.addColorStop(1, "rgba(255,240,210,0)"); ctx.fillStyle = g; ctx.fillRect(q[0] - s * 3, q[1] - s * 3, 6 * s, 6 * s); ctx.restore(); }
DRAW.wheel = (t, lt, S) => { const e = [0.02, 1.5, 1.2], rot = lt < 0.5 ? 0 : (lt - 0.5) * 1.6 + Math.sin(lt * 9) * 0.04;
  scene3(lt + 50, e, [0.0, SH, 1.32], lerp(30, 15, eio(clamp(lt / 4))), () => { world({ zB: -3, hatchRot: rot }); },
    null, { up: [0, 0, 1], hand: 1.2, aimY: 0.0, aimX: 0.0, maskA: 0.45, lamp: 2.5, lights: () => { plight([0, SH - 0.5, 1.3], [1.0, 0.92, 0.8], 2.2 + 0.4 * Math.sin(lt * 20), 1.4); }, after: () => hatchLight(0.8 + 0.2 * Math.sin(lt * 20)) }); };
// run down the tunnel behind him
DRAW.run = (t, lt, S) => { const z = 0.4 - 3.9 * lt + 0.12 * lt * lt, e = [0.05, 1.55, z], m = [0.28, 0, z - 1.9];
  scene3(lt + 56, e, v3.add(e, LOOK(Math.sin(lt * 1.3) * 0.06, -0.06)), 64, () => { world({ shaft: false, zA: z + 2, zB: z - 16 }); oldMan(m, Math.PI, lt, { pose: "run", ph: 0.5 }); },
    () => torchHand(lt, { kevin: false, tremble: 2.5, p: [0.22, -0.25 + Math.sin(lt * 10.4) * 0.03, 0.42] }), { bob: 1, hand: 1.6, tremble: 3, aimY: -0.03 + Math.sin(lt * 10.4) * 0.03 }); };
DRAW.door = (t, lt, S) => { const z0 = 0.4 - 3.9 * 4.55 + 0.12 * 4.55 * 4.55, z = lerp(z0, -22.7, eio(clamp(lt / 0.8))), e = [0.08, 1.55, z], pan = eio(clamp((lt - 1.3) / 2.6)), m = [-0.25, 0, -25.45];
  scene3(lt + 61, e, [lerp(-0.05, 0.95, pan), lerp(1.15, 1.35, pan), TZ1], lerp(56, 40, pan), () => { world({ shaft: false, zA: z + 1, zB: -27 }); oldMan(m, Math.PI, t, { pose: "stand", handPos: [[0.12, 1.02, 0.4], [-0.22, 1.05, 0.36]] }); },
    () => torchHand(lt, { kevin: false, tremble: 1.2, p: [0.22, -0.27, 0.42] }), { hand: 1.2, aimY: -0.01, env: { ...BUNK, fog: { near: 1, far: 14, max: 0.9 } } }); };
// look back: the hatch flies open, light falls down the shaft 24 m behind you, a figure stands in it
function hatchScene(t, lt) { const z = -22.7, turn = eio(clamp(lt / 0.45)), yaw = lerp(0.0, Math.PI + 0.02, turn), e = [0.1, 1.55, z], open = clamp((lt - 0.5) / 0.4), L = open * (0.85 + 0.15 * Math.sin(lt * 31) * clamp(1 - (lt - 0.9)));
  scene3(lt + 66, e, v3.add(e, LOOK(yaw, 0.0)), lerp(62, 44, eio(clamp((lt - 0.6) / 3))), () => { world({ zA: 3, zB: z - 1, hatchOpen: open }); oldMan([-0.45, 0, -25.4], Math.PI - 0.6 * turn, t, { pose: "stand", look: 0.3 });
 },
    () => torchHand(lt, { kevin: false, tremble: 1.5, p: [0.22, -0.27, 0.42] }), { hand: 1.3 + (1 - turn) * 2, torch: 1, maskA: lerp(0.78, 0.55, L), env: { ...BUNK, fog: { near: 2, far: 40, max: 0.85 } },
      after: () => { if (L > 0) { beam([0, SH, 1.3], [0, 0, 1.3], 0.9, "235,240,255", 0.5 * L); glowAt([0, 1.2, 1.3], 2.6, "225,235,255", 0.75 * L); glowAt([0, 0.05, 1.3], 2.2, "235,240,255", 0.45 * L); for (const fn of OVER) fn(); OVER = []; }
        if (lt > 2.2) { person([0.05, 0, 1.2], Math.PI, t, { top: "#07090C", legs: "#07090C", shoe: "#050607", skin: "#090B0E", hair: "#060708", noShadow: true, pose: "stand" }); flush(); } },
      lights: () => { if (L > 0) { plight([0, 1.2, 1.3], [0.85, 0.9, 1.0], 2.2 * L, 3.2); plight([0, 1.0, -4], [0.6, 0.65, 0.75], 0.9 * L, 5); } } }); }
DRAW.hatch = (t, lt, S) => hatchScene(t, lt);
DRAW.end = (t, lt, S) => hatchScene(t, lt + 4.55);

// ---- per-scene screen FX
function postFX(t) {
  const si = sceneAt(t), S = SCENES[si], lt = t - S.s;
  if (S.id === "turn") { const l = lt + (S.vt0 || 0); if (l > 3.9 && l < 4.05) whiteout(0.12, "230,245,210"); }
  if (S.id === "light" && lt > 0.85) whiteout(clamp(1 - (lt - 0.85) / 0.35) * 0.85, "255,250,238");
  if (S.id === "steps" || S.id === "wheel") { const k = S.id === "steps" ? stepK(lt) : 0.5; ctx.save(); for (let i = 0; i < 120; i++) { const sp = 0.25 + rnd(i * 3) * 0.75, d = ((lt * (0.35 + sp * 0.5) + rnd(i * 5)) % 1), a = rnd(i * 7) * 6.283, r = d * d * 1300;
      ctx.fillStyle = `rgba(220,215,200,${(0.15 + 0.5 * k) * sp * (1 - d * 0.6)})`; circle(540 + Math.cos(a) * r, 960 + Math.sin(a) * r, 1 + d * 5 * sp); ctx.fill(); } ctx.restore(); }
  if (S.id === "hatch" || S.id === "end") { const l = S.id === "end" ? lt + 4.55 : lt; if (l > 0.5 && l < 0.9) whiteout((1 - Math.abs(l - 0.62) / 0.3) * 0.55, "235,242,255"); }
  if (["turn", "eyes", "step", "man", "shh", "chalk", "door"].includes(S.id)) dustFX(t, 40, "255,236,200", 0.22);
  const br = { eyes: 0.5, step: 0.42, flicker: 0.36, man: 0.5, shh: 0.5, kevin: 0.6, run: 0.3 }[S.id]; if (br) breath(t, br, 0.08, S.s);
  bloom(["hatch", "end"].includes(S.id) ? 0.85 : 0.55, 0.6);
  grade({ teal: 0.42, vig: 0.82 });
}
function hudSpot(t) { postFX(t); if (SPOTK.cover) { titleCard(0); return; } titleCard(t); hud(t); caption(t); endCard(t); }
function titleCard(t) {   // frame 0: series line + the question, white with the red key word
  const a = t > SPOTK.loop0 ? clamp((t - SPOTK.loop0 - 0.15) / 0.3) : clamp((SPOTK.title1 - t) / 0.3); if (a <= 0) return;
  ctx.save(); const g = ctx.createLinearGradient(0, 280, 0, 900); g.addColorStop(0, "rgba(4,10,20,0)"); g.addColorStop(0.5, `rgba(4,10,20,${0.45 * a})`); g.addColorStop(1, "rgba(4,10,20,0)"); ctx.fillStyle = g; ctx.fillRect(0, 280, W, 620); ctx.restore();
  ctx.save(); ctx.globalAlpha = a; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.shadowColor = "rgba(0,0,0,.85)"; ctx.shadowBlur = 12; ctx.font = SERIF(30, 700); ctx.letterSpacing = "6px"; ctx.fillStyle = wa(0.9); ctx.fillText(TX.series, 540, 452); ctx.letterSpacing = "0px"; ctx.restore();
  richText(TX.t1[0], TX.t1[1], 540, 548, 86, a, 1000, 1.15, { weight: 600 }); richText(TX.t2[0], TX.t2[1], 540, 650, 86, a, 1000, 1.15, { weight: 600 });
}
function endCard(t) {
  if (t < SPOTK.end0 || t > SPOTK.loop0) return; const lt = t - SPOTK.end0, a = clamp(lt / 0.4) * clamp((SPOTK.loop0 - t) / 0.15);
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = "rgba(4,9,18,.58)"; ctx.fillRect(0, 0, W, H); ctx.restore();
  ctx.save(); ctx.globalAlpha = a; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.shadowColor = "rgba(0,0,0,.8)"; ctx.shadowBlur = 12;
  ctx.font = SERIF(24, 700); ctx.letterSpacing = "6px"; ctx.fillStyle = wa(0.85); ctx.fillText(TX.dram, 540, 640); ctx.letterSpacing = "0px"; ctx.restore();
  for (const [k, txt, y] of [[0, TX.e1, 740], [1, TX.e2, 840]]) { const u = clamp((lt - 0.2 - k * 0.25) / 0.35), ab = txt.split(":");
    ctx.save(); ctx.globalAlpha = a * u; ctx.textBaseline = "middle"; ctx.shadowColor = "rgba(0,0,0,.8)"; ctx.shadowBlur = 12; ctx.font = SERIF(70, 600); const w1 = ctx.measureText(ab[0] + ":").width, w2 = ctx.measureText(ab[1]).width, x0 = 540 - (w1 + w2) / 2;
    ctx.textAlign = "left"; ctx.fillStyle = RD; ctx.fillText(ab[0] + ":", x0, y); ctx.fillStyle = WH; ctx.fillText(ab[1], x0 + w1, y); ctx.restore(); }
  richText(TX.fact, "", 540, 980, 36, a * clamp((lt - 0.8) / 0.4), 860, 1.3);
  richText(TX.q[0], TX.q[1], 540, 1130, 46, a * clamp((lt - 1.2) / 0.4), 860, 1.25);
  ctx.save(); ctx.globalAlpha = a * clamp((lt - 1.5) / 0.4); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = MS(24, 800); ctx.letterSpacing = "6px"; ctx.fillStyle = WH; ctx.fillText("DENK.NACH", 556, 1260); ctx.letterSpacing = "0px"; ctx.fillStyle = RD; ctx.fillRect(400, 1252, 14, 14); ctx.restore();
}
