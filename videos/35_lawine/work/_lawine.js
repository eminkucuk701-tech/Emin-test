// ---------------------------------------------------------------- Folge 35 "Was, wenn dich eine Lawine verschüttet?" – first-person low-poly 3D at night, same format as Folge 34
// (user's reference "What if you fell off a cruise ship?": strict POV, hands + red sleeves, small serif sentence lower middle with a red key word, HEART RATE block at the left, no narrator).
// World: a moonlit ski slope (downhill = -z) above a valley with a lit village; the slab breaks above you (+z). Then the burial: a snow cave around your face lit by your headlamp.
const SERIF = (s, w = 600) => `${w} ${s}px "Crimson Pro", Georgia, serif`;
const WH = "#F3EEE4", RD = "#E5443D";
const wa = (a) => `rgba(243,238,228,${a})`;
const SKN = "#D7A488", SLV = "#A8302C", CUFF = "#76201E";
const NIGHT = { haze: [22, 34, 54], fog: { near: 20, far: 260, max: 0.85 }, amb: 0.62, dif: 0.45, light: [0.25, 0.6, -0.75], shadow: "#0A1220", shadowA: 0.22 };
const SKY = ["#040913", "#1D2E45", "#22344A", { mid: "#0B1526", near: "#2C3E52", stars: 0.8, moon: [0.25, 0.42, -1], moonR: 36 }];
const CAVE = { haze: [4, 7, 14], fog: { near: 0.8, far: 0.7, max: 0.9 }, amb: 0.1, dif: 0.32, light: [0.25, 0.35, 1], shadow: "#000", shadowA: 0 };
const ICE = 0;   // (used by dog3's shadow – the slope sets its own y)
//## view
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

//====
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
function handsCam(lt, L, R, o = {}) {   // hands placed in camera space: L/R = [x, y, z] of the wrists, o.lift (bob), dir/nrm in camera space
  for (const [sd, p0] of [[-1, L], [1, R]]) { if (!p0) continue; const p = [p0[0] * 0.55, p0[1] * 0.58, p0[2], p0[3], p0[4]]; const w = CS(p[0], p[1], p[2]), dir = v3.norm(v3.add(v3.mul(CAM.fwd, p[3] ?? 0.8), v3.add(v3.mul(CAM.up, p[4] ?? 0.45), v3.mul(CAM.right, -sd * 0.25))));
    const nrm = v3.norm(v3.add(v3.mul(CAM.up, o.palmUp ? -1 : 1), v3.mul(CAM.fwd, -0.3))), el = CS(p[0] + sd * 0.12, p[1] - 0.32, p[2] - 0.18); hand3(w, dir, nrm, sd, { ...o, elbow: el }); }
}
//====
//## dog
function dog3(p, ry, t, o = {}) {
  const L = (x, y, z) => xf([x, y, z], p, ry), run = o.run || 0, ph = t * (run ? 13 : 7), col = o.col || "#B5793E", lt = o.lt || "#E8CDA2", dk = o.dk || "#4A2E18", bk = o.bark ? o.bark : 0;
  ellip(L(0, 0.47, 0), 0.16, 0.16, 0.36, col, { nl: 5, no: 8, yaw: ry, pitch: run ? Math.sin(ph) * 0.06 : 0 });
  ellip(L(0, 0.44, 0.24), 0.13, 0.15, 0.15, lt, { nl: 4, no: 7, yaw: ry });
  if (o.vest) { obox(L(0, 0.55, 0.0), rotY([0.17, 0, 0], ry), [0, 0.09, 0], rotY([0, 0, 0.24], ry), o.vest, { top: o.vest }); obox(L(0, 0.645, 0.0), rotY([0.1, 0, 0], ry), [0, 0.006, 0], rotY([0, 0, 0.03], ry), "#F2F2F2", { zs: -0.02 }); obox(L(0, 0.645, 0.0), rotY([0.03, 0, 0], ry), [0, 0.006, 0], rotY([0, 0, 0.1], ry), "#F2F2F2", { zs: -0.02 }); }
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
  if (!o.noShadow) { const sp = []; for (let i = 10; i > 0; i--) { const a = i / 10 * 6.283; sp.push([p[0] + Math.cos(a) * 0.3, p[1] + 0.006, p[2] + Math.sin(a) * 0.45]); } face(sp, "#0A1420", { ground: true, both: true, bias: 5, alpha: 0.45 }); }
}
//====
//## fx
function breath(t, period, a = 0.22, t0 = 0) { if (period <= 0) return; ctx.save(); for (let k = 0; k < 3; k++) { const ph = ((t - t0) / period - k) , n = Math.floor(ph); if (n < 0) continue; const u = (t - t0 - (n + k) * period) / (period * 2.2); if (u < 0 || u > 1) continue;
  const x = 540 + Math.sin(n * 2.3) * 40, y = 1820 - u * 520, r = 140 + u * 420; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(225,235,245,${a * (1 - u) * Math.min(1, u * 8)})`); g.addColorStop(1, "rgba(225,235,245,0)"); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); } ctx.restore(); }
function snowFX(t, amt = 1, wind = 0.25) { if (amt <= 0) return; ctx.save(); const n = Math.floor(170 * amt); for (let i = 0; i < n; i++) { const dpt = 0.3 + rnd(i * 3) * 0.7, sp = 90 + dpt * 260, x0 = rnd(i * 5) * 1400 - 160, y = ((rnd(i * 7) * 2100 + t * sp) % 2100) - 90, x = x0 + Math.sin(t * 0.9 + i) * 26 + y * wind * dpt;
  ctx.fillStyle = `rgba(232,240,250,${(0.25 + 0.55 * dpt) * (0.6 + 0.4 * rnd(i * 11))})`; circle(((x % 1300) + 1300) % 1300 - 110, y, 1.2 + dpt * 3.6); ctx.fill(); } ctx.restore(); }
//====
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
// ---- the rescue dog's head pushing into the snow cave (pointing at the camera)
function dogHead(c, fd, t, o = {}) {
  const f = v3.norm(fd), r = v3.norm(v3.cross(f, [0, 0, 1])), u = v3.cross(r, f), H = (x, y, z) => v3.add(c, v3.add(v3.mul(r, x), v3.add(v3.mul(u, y), v3.mul(f, z))));
  const col = "#4A3626", lt = "#C89A5E", jaw = (o.bark || 0) * 0.35;
  tube(H(0, 0, -0.42), H(0, 0, -0.02), 0.11, 0.09, col, { n: 7 });
  ellip(H(0, 0, 0), 0.1, 0.1, 0.1, col, { nl: 5, no: 8 });
  tube(H(0, -0.01, 0.06), H(0, -0.03, 0.2), 0.055, 0.04, lt, { n: 6, capB: true, capCol: lt, zs: -0.05 });
  ellip(H(0, -0.015, 0.205), 0.028, 0.022, 0.02, "#120C0A", { nl: 3, no: 6, zs: -0.1 });
  tube(H(0, -0.05, 0.06), H(0, -0.055 - jaw * 0.04, 0.16), 0.03, 0.024, lt, { n: 5, capB: true, capCol: lt, zs: -0.04 });
  if (o.lick) tube(H(0, -0.06, 0.14), H(0, -0.07 - o.lick * 0.025, 0.19 + o.lick * 0.02), 0.018, 0.015, "#C8566A", { n: 5, capB: true, zs: -0.15 });
  for (const sx of [-1, 1]) { ellip(H(sx * 0.045, 0.04, 0.09), 0.014, 0.014, 0.01, "#0C0806", { nl: 3, no: 5, zs: -0.08 }); glowAt(H(sx * 0.045, 0.045, 0.1), 0.006, "255,250,235", 0.8);
    tube(H(sx * 0.06, 0.07, -0.03), H(sx * 0.085, 0.125 + Math.sin(t * 4 + sx) * 0.006, -0.05), 0.028, 0.01, "#1E1510", { n: 4, capB: true }); }
}

// ---------------------------------------------------------------- the slope world
const SLOPE = 0.45;
const Yr = (x, z) => SLOPE * z + 0.45 * Math.sin(x * 0.21 + z * 0.13) + 0.25 * Math.sin(x * 0.07 - z * 0.31);
const Y = (x, z) => { const y = Yr(x, z); return y < 30 ? y : 30 + (y - 30) * 0.15; };   // the slope flattens into a ridge above
const VALLEY = -31.5;
const SNC = ["#9DB0C4", "#A8BACC", "#B3C4D5", "#BECDDC", "#C9D6E3"];
function snowCol(i, j) { const r = rnd(i * 131 + j * 977 + 5); return SNC[Math.min(4, Math.floor(r * 5))]; }
function tile(x0, z0, s, col, dy = 0) { const p = (x, z) => [x, Math.max(VALLEY, Y(x, z)) + dy, z]; face([p(x0, z0), p(x0, z0 + s), p(x0 + s, z0 + s), p(x0 + s, z0)], col, { ground: true, both: true }); }
function slope(cx, cz, o = {}) {   // near grid (3 m) around the camera + coarse ring (12 m); o.skip(x, z) leaves tiles out (the sliding slab)
  const gx = Math.floor(cx / 3) * 3, gz = Math.floor(cz / 3) * 3;
  for (let x = gx - 30; x < gx + 30; x += 3) for (let z = gz - 33; z < gz + 33; z += 3) { if (o.skip && o.skip(x + 1.5, z + 1.5)) continue; if (z + 3 < -72) continue; tile(x, z, 3, snowCol(x, z)); }
  for (let x = -132; x < 132; x += 12) for (let z = -72; z < 96; z += 12) { if (x + 12 > gx - 30 && x < gx + 30 && z + 12 > gz - 33 && z < gz + 33) continue; if (o.skip && o.skip(x + 6, z + 6)) continue; tile(x, z, 12, snowCol(x, z)); }
  face([[-900, VALLEY, -72], [900, VALLEY, -72], [900, VALLEY, -900], [-900, VALLEY, -900]], "#6A7F97", { ground: true, both: true, bias: -3 });
}
const PINES = (() => { const a = []; for (let i = 0; i < 120; i++) { const sd = i % 2 ? 1 : -1, x = sd * (9 + rnd(i * 3) * 34), z = -66 + rnd(i * 5) * 150; a.push([x, z, 5 + rnd(i * 7) * 5, i]); } return a; })();
function pine(x, z, h, k) { const y0 = Y(x, z); tube([x, y0, z], [x, y0 + h * 0.25, z], 0.18, 0.14, "#2A1E16", { n: 4 }); for (let j = 0; j < 3; j++) { const r = h * (0.32 - j * 0.08), y = y0 + h * (0.18 + j * 0.24); cone([x, 0, z], r, h * 0.42, j === 2 ? "#26402F" : "#1B3226", 6, y); cone([x, 0, z], r * 0.55, h * 0.12, "#B9C8D6", 6, y + h * 0.3); } }
function trees(cx, cz, R = 70) { for (const [x, z, h, k] of PINES) if (Math.hypot(x - cx, z - cz) < R) pine(x, z, h, k); }
const PEAKS = Array.from({ length: 16 }, (_, i) => { const a = i / 16 * 6.283 + rnd(i) * 0.3, d = 240 + rnd(i * 3) * 120; return [Math.sin(a) * d, -Math.cos(a) * d * 0.9 - 30, 90 + rnd(i * 5) * 90, 70 + rnd(i * 7) * 40, i]; });
function peaks() { for (const [x, z, h, r, i] of PEAKS) { cone([x, VALLEY - 5, z], r, h, "#3A4759", 6, 0); cone([x, VALLEY - 5, z], r * 0.55, h * 0.55, "#C9D4E0", 6, h * 0.45); } }
const HOUSES = Array.from({ length: 22 }, (_, i) => [-40 + rnd(i * 3) * 80, -125 - rnd(i * 5) * 50, i]);
function village() { for (const [x, z, i] of HOUSES) { box([x, VALLEY, z], 5, 3.5, 4, "#3A3030", { shadow: false }); roof([x, VALLEY, z], 5.6, 3.5, 4.6, 2, "#1E1E26", { gable: "#3A3030" });
  face([[x - 1, VALLEY + 1.2, z + 2.02], [x + 1, VALLEY + 1.2, z + 2.02], [x + 1, VALLEY + 2.3, z + 2.02], [x - 1, VALLEY + 2.3, z + 2.02]], "#FFC46A", { emit: true, lum: 1.3, both: true, zs: -0.2 }); glowAt([x, VALLEY + 1.8, z + 2.2], 3.5, "255,190,110", 0.5); } }
function world(cx, cz, o = {}) { slope(cx, cz, o); peaks(); village(); trees(cx, cz, o.treeR || 70); }
// ---- crown crack across the slope and the snow mass coming down
const CROWN = 26;
function crownLine(u) { const pts = []; for (let i = 0; i <= 30; i++) { const x = -30 + i * 2, z = CROWN + Math.sin(i * 1.7) * 0.6 + (rnd(i) - 0.5) * 0.8; pts.push([x, Y(x, z) + 0.05, z]); } const m = Math.max(2, Math.ceil(pts.length * u)), c = Math.floor(pts.length / 2), a = Math.max(0, c - Math.ceil(m / 2)), sel = pts.slice(a, a + m);
  groundFn(sel[0], () => { const s = sel.map(projW); if (s.some((q) => !q)) return; ctx.save(); ctx.lineJoin = "round"; ctx.strokeStyle = "rgba(8,16,28,.85)"; ctx.lineWidth = 7; ctx.beginPath(); s.forEach((q, j) => j ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke();
    ctx.strokeStyle = "rgba(230,240,255,.8)"; ctx.lineWidth = 2; ctx.beginPath(); s.forEach((q, j) => j ? ctx.lineTo(q[0], q[1] - 3) : ctx.moveTo(q[0], q[1] - 3)); ctx.stroke(); ctx.restore(); }, 9); }
function snowMass(zf, t) {   // debris surface from the crown down to the front zf, lumps and blocks at the front, a powder cloud above
  for (let x = -30; x < 30; x += 3) for (let z = Math.floor(zf / 3) * 3; z < CROWN; z += 3) { const z0 = Math.max(z, zf), z1 = Math.min(z + 3, CROWN); if (z1 <= z0) continue; const h = (x, zz) => Y(x, zz) + 1.2 + 0.5 * Math.sin(x * 1.3 + zz * 0.9 + t * 3);
    face([[x, h(x, z0), z0], [x, h(x, z1), z1], [x + 3, h(x + 3, z1), z1], [x + 3, h(x + 3, z0), z0]], (x / 3 + z / 3) % 2 ? "#B9C9D9" : "#A9BBCD", { both: true }); }
  for (let i = 0; i < 26; i++) { const x = -26 + i * 2.1 + Math.sin(i * 3.1) * 0.6, z = zf + rnd(i * 5) * 1.6, b = Math.abs(Math.sin(t * 6 + i)) * 0.4; ellip([x, Y(x, z) + 1.1 + rnd(i) * 0.9 + b, z], 1.3, 1.1 + rnd(i * 3) * 0.8, 1.2, i % 3 ? "#D3DEE9" : "#C2D0DE", { nl: 4, no: 7 }); }
  for (let i = 0; i < 10; i++) { const x = -20 + i * 4.3 + Math.sin(i) * 1.2, z = zf - 0.6 - rnd(i * 7) * 1.5, a = t * (4 + i % 3) + i, s = 0.5 + rnd(i * 9) * 0.5;
    obox([x, Y(x, z) + 0.9 + Math.abs(Math.sin(a)) * 1.2, z], [s * Math.cos(a), s * Math.sin(a), 0], [-s * 0.4 * Math.sin(a), s * 0.4 * Math.cos(a), 0], [0, 0, s * 0.8], "#C7D5E3", { top: "#E1E9F1" }); }
  for (let i = 0; i < 9; i++) { const x = -24 + i * 6, z = zf + 2.5; glowAt([x, Y(x, z) + 4 + Math.sin(t * 2 + i) * 0.8, z], 10, "222,232,244", 0.6); }
}
// ---- the snow flow you are caught in: lumps riding along with the camera
function flowLumps(cx, cz, t, lvl = 0.4, n = 46) {
  for (let i = 0; i < n; i++) { const a = rnd(i * 3) * 6.283, r = 0.9 + rnd(i * 5) * 7, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r * 1.4 + Math.sin(t * 2 + i) * 0.25, bob = Math.sin(t * (3 + rnd(i) * 3) + i) * 0.18, s = 0.35 + rnd(i * 7) * 0.7;
    ellip([x, Y(x, z) + lvl + bob, z], s * 1.2, s * 0.8, s, i % 3 ? "#D6E1EB" : "#C1CFDD", { nl: 3, no: 6, yaw: t + i }); }
}
// ---- skis (frame 0): two long tips in front of the boots
function skis(e, yaw, lt) { const B = BODY([e[0], 0, e[2]], yaw); for (const sd of [-1, 1]) { const x = sd * 0.13 + Math.sin(lt * 4.5) * 0.03, p = (zz, w, up = 0) => { const q = B(x + w, 0, zz); return [q[0], Y(q[0], q[2]) + 0.04 + up, q[2]]; };
  face([p(-0.2, -0.045), p(-0.2, 0.045), p(-1.75, 0.045), p(-1.75, -0.045)], "#1A2230", { both: true }); face([p(-1.75, -0.045), p(-1.75, 0.045), p(-1.92, 0.035, 0.08), p(-1.92, -0.035, 0.08)], "#C8302A", { both: true });
  face([p(-0.6, -0.05, 0.005), p(-0.6, 0.05, 0.005), p(-1.2, 0.05, 0.005), p(-1.2, -0.05, 0.005)], "#C8302A", { both: true, zs: -0.05 }); } }
// ---- the snow cave around your face: an irregular shell lit by the headlamp; o.hole(dir) cuts an opening (the digging)
function shell(o = {}) {
  const NL = 18, NO = 28, sc = o.s || 1, V = (i, j) => { const la = -Math.PI / 2 + i * Math.PI / NL, lo = j / NO * 6.283, d = [Math.cos(la) * Math.sin(lo), Math.sin(la), -Math.cos(la) * Math.cos(lo)];
    const a = 0.62 * (o.wx || 1), b = d[1] > 0 ? 0.6 * (o.up || 1) : 0.52, c = d[2] < 0 ? 0.8 * (o.fz || 1) : 0.5; const r = sc / Math.sqrt((d[0] / a) ** 2 + (d[1] / b) ** 2 + (d[2] / c) ** 2) * (1 + 0.3 * (rnd((i % (NL + 1)) * 31 + (j % NO) * 7) - 0.5)); return [d, v3.add(o.c || [0, 0, 0], v3.mul(d, r))]; };
  for (let i = 0; i < NL; i++) for (let j = 0; j < NO; j++) { const A = V(i, j), Bq = V(i + 1, j), C = V(i + 1, j + 1), D = V(i, j + 1); const dm = v3.norm(v3.add(v3.add(A[0], Bq[0]), v3.add(C[0], D[0])));
    if (o.hole && o.hole(dm)) continue; face([A[1], Bq[1], C[1], D[1]], ["#D9E4EF", "#C6D4E2", "#E3ECF4", "#BFCFDF", "#CFDCE8"][Math.floor(rnd(i * 13 + j * 29) * 5)], { both: true }); }
}
const HOLEDIR = v3.norm([0.05, 0.75, -0.66]);
const LUMPS = Array.from({ length: 90 }, (_, i) => [rnd(i * 3) * 1500 - 210, rnd(i * 5) * 2300 - 190, 90 + rnd(i * 7) * 230, i]);
function caveBG(lt, o) {   // the snow wall inches from your face, lit by the headlamp: warm hot spot, soft lumps, ice crystals, dark edges
  const L = o.lamp ?? 1.7, k = clamp(L / 1.7), cx = 540 + (o.cx || 0), cy = 860 + (o.cy || 0), blue = o.blueTop;
  const g = ctx.createRadialGradient(cx, cy, 30, cx, cy, 1350);
  if (blue) { g.addColorStop(0, "#EAF3FF"); g.addColorStop(0.22, "#9FC2E6"); g.addColorStop(0.6, "#3D5674"); g.addColorStop(1, "#0A1220"); }
  else { g.addColorStop(0, mixh("#0E1622", "#F2E6D0", k)); g.addColorStop(0.2, mixh("#0C141F", "#C3CCD6", k)); g.addColorStop(0.55, mixh("#080E17", "#5B6B7E", k)); g.addColorStop(1, "#070B12"); }
  ctx.fillStyle = g; ctx.fillRect(-300, -300, 1680, 2520);
  ctx.save(); for (const [x, y, r, i] of LUMPS) { const d = Math.hypot(x - cx, y - cy) / 1100, a = Math.max(0, 1 - d) * 0.5 * (0.4 + 0.6 * k);
    const gl = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r); gl.addColorStop(0, `rgba(255,252,245,${a * 0.55})`); gl.addColorStop(0.6, `rgba(120,135,155,${a * 0.18})`); gl.addColorStop(1, `rgba(20,30,45,0)`);
    ctx.fillStyle = gl; circle(x, y, r); ctx.fill(); }
  for (let i = 0; i < 70; i++) { const x = rnd(i * 13) * 1080, y = rnd(i * 17) * 1920, d = Math.hypot(x - cx, y - cy) / 900, tw = 0.5 + 0.5 * Math.sin(lt * (2 + rnd(i) * 3) + i * 1.7); if (d > 1) continue;
    ctx.fillStyle = `rgba(255,255,255,${(1 - d) * tw * 0.9 * k})`; ctx.fillRect(x - 1.5, y - 1.5, 3, 3); if (tw > 0.85) { ctx.fillRect(x - 6, y - 0.5, 12, 1); ctx.fillRect(x - 0.5, y - 6, 1, 12); } }
  ctx.restore();
}
function holeSky(q, r, lt) {   // an opening in the snow above you: night sky, stars, a headlamp glare, bright rim
  if (!q || r < 2) return; const pts = []; for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283, rr = r * (0.82 + 0.3 * rnd(i * 7)); pts.push([q[0] + Math.cos(a) * rr * 1.25, q[1] + Math.sin(a) * rr * 0.8]); }
  ctx.save(); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.save(); ctx.clip();
  const g = ctx.createLinearGradient(0, q[1] - r, 0, q[1] + r); g.addColorStop(0, "#050B16"); g.addColorStop(1, "#1C2C44"); ctx.fillStyle = g; ctx.fillRect(q[0] - r * 2, q[1] - r * 2, r * 4, r * 4);
  for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(235,240,255,${0.4 + 0.5 * rnd(i * 3)})`; ctx.fillRect(q[0] + (rnd(i * 5) - 0.5) * r * 2.4, q[1] + (rnd(i * 7) - 0.5) * r * 1.6, 2.2, 2.2); }
  ctx.restore(); ctx.strokeStyle = "rgba(240,246,255,.9)"; ctx.lineWidth = Math.max(3, r * 0.06); ctx.stroke(); ctx.restore();
}
function cave(lt, tg, build, o = {}) {   // painted snow wall + 3D hands (camera at the origin, looking along tg); o.hole = radius growth 0..1 of the opening above
  setCam([0, 0, 0], tg, o.fov || 62); const hc = v3.mul(HOLEDIR, 0.75), hq = o.hole ? projW(hc) : null;
  caveBG(lt, o); if (hq) holeSky(hq, o.hole * 300, lt);
  if (o.dark) { ctx.fillStyle = `rgba(2,4,8,${o.dark})`; ctx.fillRect(-300, -300, 1680, 2520); }
  view(lt, [0, 0, 0], tg, o.fov || 62, () => { plight([0, 0.12, -0.05], [1.0, 0.93, 0.8], (o.lamp ?? 1.7) * 0.9, 0.45); if (o.blue) plight(o.blue[0], [0.55, 0.75, 1.0], o.blue[1], 0.6); if (build) build(hq); }, { env: o.env || CAVE, sky: false, hand: o.hand ?? 0.25 });
}
function crumbs(t, amt, t0 = 0) { if (amt <= 0) return; ctx.save(); for (let i = 0; i < 60 * amt; i++) { const sp = 600 + rnd(i * 5) * 900, u = ((t - t0) * sp / 2100 + rnd(i * 7)) % 1, x = 160 + rnd(i * 3) * 760 + Math.sin(t * 3 + i) * 10, y = u * 2100 - 100, r = 2 + rnd(i * 11) * 6;
  ctx.fillStyle = `rgba(225,232,240,${0.75 * amt})`; circle(x, y, r); ctx.fill(); } ctx.restore(); }
function snowRise(level, t, a = 1) {   // snow filling the view from below (screen y of the lumpy top edge)
  if (level >= 2000) return; ctx.save(); ctx.globalAlpha = a; ctx.beginPath(); ctx.moveTo(-300, 2300); for (let x = -300; x <= 1380; x += 60) ctx.lineTo(x, level + Math.sin(x * 0.013 + t * 2) * 40 + Math.sin(x * 0.041) * 22); ctx.lineTo(1380, 2300); ctx.closePath();
  const g = ctx.createLinearGradient(0, level - 60, 0, level + 900); g.addColorStop(0, "#DCE6F0"); g.addColorStop(0.25, "#A9BCCE"); g.addColorStop(1, "#4E6278"); ctx.fillStyle = g; ctx.fill(); ctx.clip();
  for (let i = 0; i < 140; i++) { ctx.fillStyle = `rgba(255,255,255,${0.2 + 0.3 * rnd(i * 3)})`; circle(rnd(i * 5) * 1080, level + rnd(i * 7) * 1400, 1.5 + rnd(i) * 3); ctx.fill(); } ctx.restore(); }
function powder(a) { if (a <= 0) return; ctx.save(); ctx.fillStyle = `rgba(222,232,242,${a})`; ctx.fillRect(-300, -300, 1680, 2520); ctx.restore(); }
function streaks(t, a, ang = 0) { if (a <= 0) return; ctx.save(); ctx.translate(540, 960); ctx.rotate(ang); ctx.strokeStyle = `rgba(240,246,252,${0.6 * a})`; ctx.lineCap = "round";
  for (let i = 0; i < 70; i++) { const x = rnd(i * 3) * 1800 - 900, sp = 1500 + rnd(i * 5) * 2500, y = ((rnd(i * 7) * 2600 + t * sp) % 2600) - 1300, L = 60 + rnd(i * 9) * 220; ctx.lineWidth = 3 + rnd(i * 11) * 9; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - L); ctx.stroke(); } ctx.restore(); }
function wristCS(p0, sd) { const p = [p0[0] * 0.55, p0[1] * 0.58, p0[2]]; return CS(p[0], p[1], p[2]); }

// ---------------------------------------------------------------- scenes (one per sentence, like the reference); lt = local time
const DRAW = {};
const yawLook = (yaw, e, pitch = 0, d = 10) => [e[0] + Math.sin(yaw) * d, e[1] + pitch * d, e[2] - Math.cos(yaw) * d];
// A – frame 0: skiing down the moonlit slope; a WUMM, you turn – the slab breaks above you and the snow comes down
function walkCam(lt) {
  const z = 6 - 3.8 * Math.min(lt, 0.95) - 0.6 * eout(clamp((lt - 0.95) / 0.5)), x = Math.sin(Math.min(lt, 1.2) * 2.4) * 0.5, e = [x, Y(x, z) + 1.62 + Math.sin(lt * 9) * 0.02 * (lt < 0.95 ? 1 : 0), z];
  const turn = eio(clamp((lt - 0.72) / 0.5)), yaw = turn * Math.PI * 0.94, pitch = lerp(-0.56, 0.08, turn) + (lt > 2.0 ? eio(clamp((lt - 2.0) / 0.6)) * 0.25 : 0);
  return [e, yawLook(yaw, e, pitch, 10), yaw, turn];
}
DRAW.walk = (t, lt, S) => {
  lt += S.vt0 || 0;
  const [e, tg, yaw, turn] = walkCam(lt), br = lt > 1.25, zf = br ? CROWN - Math.pow(lt - 1.25, 1.35) * 15 : CROWN;
  view(lt, e, tg, 58, () => {
    world(e[0], e[2], { skip: br ? (x, z) => z > zf && z < CROWN : null });
    if (lt > 0.55) crownLine(clamp((lt - 0.55) / 0.5));
    if (br) snowMass(zf, lt);
    skis(e, 0, lt);
  }, { hand: 0.6 + (lt > 0.55 && lt < 0.9 ? 3 : 0) + (lt > 2.0 ? 2.5 : 0) });
};
// B – tumbling inside the avalanche: the world spins, white chaos, your arms flail
DRAW.tumble = (t, lt, S) => {
  const z = 2 - lt * 7, e = [0.5, Y(0.5, z) + 0.9 + Math.sin(lt * 5) * 0.4, z], ang = lt * 5.2 + Math.sin(lt * 2.3) * 1.2, up = [Math.sin(ang), Math.cos(ang), 0];
  view(lt, e, [e[0] + Math.sin(lt * 1.7) * 3, e[1] - 2 + Math.sin(lt * 2.9) * 4, e[2] - 6], 66, () => { world(e[0], e[2], { treeR: 40 }); flowLumps(e[0], e[2], lt, 0.6, 50);
    const k = Math.sin(lt * 6), k2 = Math.sin(lt * 6 + 2.1); handsCam(lt, [-0.3 + k * 0.08, -0.1 + k * 0.15, 0.5, 0.5, 0.7], [0.3 + k2 * 0.08, -0.12 + k2 * 0.15, 0.5, 0.5, 0.7], { curl: 0.5, spread: 0.3, zs: -0.5 }); }, { up, hand: 3 });
};
// C – swim: head above the flow, racing downhill, arms stroking
DRAW.swim = (t, lt, S) => {
  const z = -10 - lt * 6.5, x = 0.5 + Math.sin(lt * 0.8) * 0.8, e = [x, Y(x, z) + 0.95 + Math.sin(lt * 4) * 0.12, z], tg = [x + Math.sin(lt * 1.3) * 1.5, Y(x, z - 14) + 1.5, z - 14];
  view(lt, e, tg, 62, () => { world(x, z); flowLumps(x, z, lt, 0.55, 54);
    const ph = (lt * 1.25) % 1, sw = Math.sin(ph * 6.283), rch = Math.cos(ph * 6.283);
    handsCam(lt, [-0.2 - sw * 0.18, -0.2 + rch * 0.12, 0.5 + rch * 0.08, 0.9, 0.2], [0.2 + sw * 0.18, -0.2 + rch * 0.12, 0.5 + rch * 0.08, 0.9, 0.2], { curl: 0.25, spread: 0.2, palmUp: false, zs: -0.5 }); }, { bob: 1.8, hand: 1.6, roll: Math.sin(lt * 1.7) * 0.06 });
};
// D – it slows down: hands come up in front of your face, the snow rises
DRAW.slow = (t, lt, S) => {
  const v = Math.max(0, 1 - lt / 3.8), z = -40 - (lt - lt * lt / 7.6) * 6, x = 1.2, sink = eio(clamp(lt / 4.2)), e = [x, Y(x, z) + 0.95 - sink * 0.75, z], tg = [x, Y(x, z - 12) + 1.4 + sink * 2, z - 12];
  view(lt, e, tg, 62, () => { world(x, z); flowLumps(x, z, lt * v + 2, 0.55 - sink * 0.1, 54);
    const u = eio(clamp((lt - 0.8) / 1.3)); handsCam(lt, [lerp(-0.34, -0.13, u), lerp(-0.25, 0.02, u), lerp(0.5, 0.42, u), lerp(0.8, 0.1, u), lerp(0.2, 0.95, u)], [lerp(0.34, 0.15, u), lerp(-0.25, 0.0, u), lerp(0.5, 0.42, u), lerp(0.8, 0.1, u), lerp(0.2, 0.95, u)], { curl: 0.3, spread: 0.18, palmUp: true, zs: -0.5 }); }, { bob: v, hand: 0.4 + v });
};
// E – one arm up: the other hand stays at your face, the snow closes over you
DRAW.arm = (t, lt, S) => {
  const z = -51.4, x = 1.2, e = [x, Y(x, z) + 0.22, z], tg = [x, Y(x, z) + 4 + lt * 0.4, z - 6];
  view(lt, e, tg, 64, () => { world(x, z); flowLumps(x, z, 2.5, 0.25, 40);
    const u = eio(clamp((lt - 0.3) / 1.1)); handsCam(lt, [-0.13, 0.0, 0.42, 0.1, 0.95], [lerp(0.2, 0.3, u), lerp(-0.1, 0.9, u), lerp(0.45, 0.75, u), 0.2, 1.0], { curl: 0.3, spread: 0.2, palmUp: true, zs: -0.5 }); }, { hand: 0.6 });
};
// F – everything stops: dark, hard as concrete, your headlamp lights the snow inches from your face
const LH = [-0.24, -0.32, 0.56, 0.35, 0.9];   // left hand in front of the face (camera space)
DRAW.stop = (t, lt, S) => { const k = 1 + Math.max(0, 0.1 - lt * 0.12);
  cave(lt, [0, -0.05, -1], () => handsCam(lt, LH, null, { curl: 0.35, spread: 0.15, palmUp: true, zs: -0.5 }), { hand: lt < 0.6 ? 1.5 : 0.15, lamp: 1.7 * (k > 1.0 ? 0.6 : 1) }); };
// G – you can't move: the hand strains, nothing gives
DRAW.dark = (t, lt, S) => { const st = Math.sin(lt * 23) * 0.006 * (Math.sin(lt * 1.4) > 0 ? 1 : 0.2);
  cave(lt, [0.1, -0.15, -1], () => handsCam(lt, [LH[0] + st, LH[1] + st, LH[2], LH[3], LH[4]], null, { curl: 0.35 + 0.15 * Math.max(0, Math.sin(lt * 1.4)), spread: 0.15, palmUp: true, zs: -0.5 }), { hand: 0.1, lamp: 1.3, cy: 60 }); };
// H – a small hollow in front of your mouth: your air
DRAW.pocket = (t, lt, S) => { const u = eio(clamp(lt / 4.5));
  cave(lt, [0, -0.35, -1], () => { handsCam(lt, [LH[0] - 0.05, LH[1] - 0.05, LH[2], LH[3], LH[4]], null, { curl: 0.35, palmUp: true, zs: -0.5 });
    for (let k = 0; k < 14; k++) { const p = [(rnd(k * 3) - 0.5) * 0.5, -0.25 + rnd(k * 5) * 0.3, -0.62 - rnd(k * 7) * 0.12]; glowAt(p, 0.02 + 0.015 * Math.sin(t * 4 + k), "235,245,255", 0.7); } }, { fov: 58 - u * 10, lamp: 1.7 + u * 0.2, cy: 200 }); };
// I – breathe slowly: the vapor slows, the light holds
DRAW.breathe = (t, lt, S) => cave(lt, [0, -0.2, -1], () => handsCam(lt, LH, null, { curl: 0.3, palmUp: true, zs: -0.5 }), { fov: 54, cy: 120, lamp: 1.6 });
// J – the first ten minutes: your watch counts, the headlamp flickers
DRAW.minutes = (t, lt, S) => { const fl = lt > 2.6 && lt < 3.4 ? (Math.sin(lt * 40) > 0.2 ? 0.4 : 1) : 1;
  cave(lt, [-0.25, -0.25, -1], () => { const L2 = [-0.04, -0.26, 0.52, 0.35, 0.9]; handsCam(lt, L2, null, { curl: 0.35, palmUp: true, zs: -0.5 });
    const w = wristCS(L2), el = CS(L2[0] * 0.55 - 0.12, L2[1] * 0.58 - 0.32, L2[2] - 0.18), wp = v3.add(w, v3.mul(v3.norm(v3.sub(el, w)), 0.05));
    obox(wp, v3.mul(CAM.right, 0.024), v3.mul(CAM.up, 0.022), v3.mul(CAM.fwd, -0.012), "#15181E", { zs: -0.7 });
    const mins = 2 + Math.floor(lt / (S.e - S.s) * 7.6), sec = Math.floor((lt * 37) % 60); OVER.push(() => { const q = projW(wp); if (!q) return; ctx.save(); ctx.translate(q[0], q[1]); ctx.font = `700 ${Math.round(q[2] * 0.026)}px "JetBrains Mono", monospace`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#7DF0C8"; ctx.shadowColor = "rgba(90,255,200,.8)"; ctx.shadowBlur = 12;
      ctx.fillText(`${String(mins).padStart(2, "0")}:${String(sec).padStart(2, "0")}`, 0, 0); ctx.restore(); }); }, { fov: 52, lamp: 1.7 * fl, cx: -60, cy: 80 }); };
// K – your raised hand: looking up along the arm, the fingertips are out – faint moonlight through the snow
DRAW.hand = (t, lt, S) => { const wig = Math.sin(lt * 6);
  cave(lt, [0.11, 0.92, -0.62], () => { hand3([0.11, 0.5, -0.3], [-0.02, 1, -0.05], [0, 0.05, 1], 1, { curl: 0.15 + 0.35 * Math.max(0, wig), spread: 0.22, cold: 0.1, elbow: [0.24, 0.14, -0.2], zs: -0.5 });
    glowAt([0.1, 0.74, -0.36], 0.35, "170,210,255", 0.45 + 0.1 * Math.sin(lt * 2)); }, { fov: 36, blue: [[0.1, 0.75, -0.3], 0.45], lamp: 1.5, blueTop: true, cy: -260 }); };
// L – steps above you, a panting dog: snow trickles from the ceiling with every step, a light passes over
const STEPS = [0.35, 0.95, 1.55, 2.15, 2.75, 3.35, 3.95];
DRAW.steps = (t, lt, S) => { const hit = STEPS.reduce((m, k) => Math.max(m, Math.max(0, 1 - Math.abs(lt - k) / 0.12)), 0), bx = -0.4 + lt * 0.2;
  cave(lt, [0, 0.05, -1], () => { handsCam(lt, LH, null, { curl: 0.35, palmUp: true, zs: -0.5 }); glowAt([bx, 0.75, -0.6], 1.2, "190,215,255", 0.25 + 0.15 * Math.sin(lt * 3)); }, { hand: 0.15 + hit * 1.2, blue: [[bx, 0.7, -0.6], 0.6], cy: -60 + hit * 10 }); };
// M – something digs: the ceiling crumbles, a hole opens to the night
DRAW.dig = (t, lt, S) => { const op = eout(clamp((lt - 2.2) / 1.6)), dig = Math.abs(Math.sin(lt * 7));
  cave(lt, [0, 0.55, -1], () => { handsCam(lt, LH, null, { curl: 0.4, palmUp: true, zs: -0.5 });
    if (op > 0.25) { const R = v3.norm(v3.cross(HOLEDIR, [0, 0, 1])); for (const sd of [-1, 1]) { const ph = lt * 7 + (sd > 0 ? 1.6 : 0), dd = Math.max(0, Math.sin(ph)), k = (op - 0.25) / 0.75;
      const a = v3.add(v3.mul(HOLEDIR, 1.25), v3.mul(R, sd * 0.05)), b = v3.add(v3.mul(HOLEDIR, 1.02 - dd * 0.12 * k), v3.mul(R, sd * (0.05 + 0.03 * dd)));
      tube(a, b, 0.032, 0.028, "#6E4C30", { n: 5, zs: -0.3 }); ellip(b, 0.036, 0.03, 0.03, "#C89A5E", { nl: 3, no: 6, zs: -0.35 }); } } },
    { hole: op, hand: 0.3 + dig * 0.4, lamp: 1.6, cy: 120 }); };
// N – a snout pushes in: an avalanche dog found your hand; a headlamp above
function rdog(p, ry, t, o = {}) { dog3(p, ry, t, { col: "#4A3626", lt: "#C89A5E", dk: "#1E1510", vest: "#C8302A", ...o }); }
DRAW.snout = (t, lt, S) => { const u = eout(clamp(lt / 0.8)), sn = Math.sin(lt * 9) * 0.01;
  cave(lt, [0, 0.6, -1], () => { handsCam(lt, LH, null, { curl: 0.3, palmUp: true, zs: -0.5 });
    const hc = v3.mul(HOLEDIR, 0.75); dogHead(v3.add(hc, v3.mul(HOLEDIR, 0.12 - u * 0.2 + sn)), v3.mul(HOLEDIR, -1), t, { bark: Math.max(0, Math.sin(lt * 5)) * 0.4 * (lt > 1.6 ? 1 : 0), lick: lt > 2.4 ? Math.max(0, Math.sin(lt * 8)) : 0 });
    glowAt(v3.add(hc, [0.35, 0.9, -0.1]), 1.6, "255,246,220", 0.9); beam(v3.add(hc, [0.35, 0.9, -0.1]), [0, -0.3, -0.3], 0.5, "255,242,210", 0.2); }, { hole: 1.15, lamp: 1.4, cy: 160 }); };
// O – out: lying in the hole, the night sky, the rescuer with a headlamp, the dog
const OUTP = [1.2, 0, -51.4];
DRAW.out = (t, lt, S) => { const e = [OUTP[0], Y(OUTP[0], OUTP[2]) + 0.35, OUTP[2]], u = eio(clamp(lt / 3));
  view(lt, e, v3.add(e, [Math.sin(lt * 0.3) * 0.3 + 0.1, 0.1 - u * 0.2, -5]), 62, () => { world(e[0], e[2]);
    const rp = [e[0] + 0.7, Y(e[0] + 0.7, e[2] - 4.2), e[2] - 4.2], rp2 = [e[0] - 1.6, Y(e[0] - 1.6, e[2] - 6.5), e[2] - 6.5];
    person(rp, Math.PI * 0.05, t, { outfit: "worker", pose: "torch", hair: HAIR.dark, ph: 0.3 }); person(rp2, Math.PI * 0.1, t, { outfit: "worker", pose: "stand", hair: HAIR.dark, ph: 1.1 });
    for (const [p, ry] of [[rp, Math.PI * 0.05], [rp2, Math.PI * 0.1]]) { const h = xf([0, 1.72, 0.14], p, ry); glowAt(h, 0.5, "255,246,220", 0.9); plight(xf([0, 1.5, 1.2], p, ry), [1, 0.95, 0.85], 0.7, 4); }
    const dp = [e[0] + 0.15, Y(e[0] + 0.15, e[2] - 2.7), e[2] - 2.7]; rdog(dp, 0.4, t, { happy: 1, look: Math.sin(lt * 2) * 0.3, bark: Math.max(0, Math.sin(lt * 4)) * 0.3 });
    handsCam(lt, [-0.3, -0.3 + Math.sin(lt * 1.5) * 0.04, 0.6, 0.8, 0.4], null, { curl: 0.3, cold: 0.2, zs: -0.5 }); }, { hand: 0.5 });
};
DRAW.end = (t, lt, S) => { DRAW.out(t, lt + 3, S); };

// ---- per-scene screen FX
const FX = { walk: { snow: 0.6 }, tumble: {}, swim: { snow: 1.4, br: 0.5 }, slow: { snow: 1, br: 0.6 }, arm: { snow: 0.8, br: 0.7 }, stop: { br: 0.65 }, dark: { br: 0.6 }, pocket: { br: [0.7, 1.0] }, breathe: { br: [0.7, 2.0] },
  minutes: { br: 1.5 }, hand: {}, steps: { br: 0.6 }, dig: { br: 0.55 }, snout: { br: 0.8 }, out: { snow: 0.5, br: 1.3 }, end: { snow: 0.5, br: 1.5 } };
function postFX(t) {
  const si = sceneAt(t), S = SCENES[si], lt = t - S.s, F = FX[S.id] || {};
  if (S.id === "walk") { const l = lt + (S.vt0 || 0); powder(clamp((l - 2.15) / 0.5) * 0.95); streaks(l, clamp((l - 2.3) / 0.3), 0.2); }
  if (S.id === "tumble") { powder(0.42 + 0.25 * Math.sin(lt * 3) ** 2 + Math.max(0, 1 - lt / 0.4) * 0.5); streaks(lt, 1, lt * 5.2); snowFX(t, 2, 0.8); }
  if (S.id === "swim") { powder(0.16 + 0.06 * Math.sin(lt * 2)); streaks(lt, 0.35, 0); }
  if (S.id === "slow") snowRise(lerp(2200, 1180, eio(clamp((lt - 1.5) / 3))), t);
  if (S.id === "arm") { snowRise(lerp(1180, -260, eio(clamp((lt - 0.8) / 3.2))), t); }
  if (S.id === "stop" && lt < 0.35) powder((1 - lt / 0.35) * 0.9);
  if (S.id === "steps") crumbs(t, STEPS.reduce((m, k) => Math.max(m, clamp(1 - (lt - k) / 0.5) * (lt > k ? 1 : 0)), 0) * 0.6, S.s);
  if (S.id === "dig") crumbs(t, 0.35 + 0.65 * clamp((lt - 1.4) / 1.0), S.s);
  if (S.id === "dark") crumbs(t, 0.12, S.s);
  if (F.snow) snowFX(t, F.snow, 0.3);
  if (F.br) { const per = Array.isArray(F.br) ? lerp(F.br[0], F.br[1], eio(clamp(lt / (S.e - S.s)))) : F.br; breath(t, per, ["stop", "dark", "pocket", "breathe", "minutes", "steps", "dig", "snout"].includes(S.id) ? 0.3 : 0.2, S.s); }
  bloom(["snout", "out", "end", "hand"].includes(S.id) ? 0.7 : 0.5, 0.6);
  grade({ teal: 0.3, vig: ["stop", "dark", "pocket", "breathe", "minutes", "steps", "dig", "hand"].includes(S.id) ? 0.85 : 0.6 });
}
function hudSpot(t) { postFX(t); if (SPOTK.cover) { titleCard(0); return; } titleCard(t); hud(t); caption(t); endCard(t); }
