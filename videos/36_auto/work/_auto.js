// ---------------------------------------------------------------- Folge 36 "Was, wenn dein Auto ins Wasser stürzt?" – first-person low-poly 3D at night, same format as Folge 34/35
// (user's reference "What if you fell off a cruise ship?": strict POV, hands + red sleeves, small serif sentence lower middle with a red key word, HERZFREQUENZ block at the left, no narrator).
// World: a country road along a river at night in the rain (road y = RY, river surface y = 0, the river is at +x). A deer, a swerve, through the guardrail into the river.
// Then the cabin: water rises outside the glass and inside the car; belt, window, hammer, out through the side window, up to the surface.
const SERIF = (s, w = 600) => `${w} ${s}px "Crimson Pro", Georgia, serif`;
const WH = "#F3EEE4", RD = "#E5443D";
const wa = (a) => `rgba(243,238,228,${a})`;
const SKN = "#D7A488", SLV = "#A8302C", CUFF = "#76201E";
const NIGHT = { haze: [16, 26, 40], fog: { near: 14, far: 170, max: 0.85 }, amb: 0.62, dif: 0.42, light: [0.3, 0.7, -0.6], shadow: "#05080E", shadowA: 0.25 };
const SKY = ["#03060C", "#162232", "#0A1018", { mid: "#08101C", near: "#101A26", stars: 0.25, moon: [0.75, 0.3, -1], moonR: 30, clouds: { n: 10, col: "rgba(30,38,52,.6)" } }];
const CABIN = { haze: [10, 14, 20], fog: { near: 5, far: 5, max: 0 }, amb: 0.42, dif: 0.3, light: [0.2, 0.8, 0.4], shadow: "#000", shadowA: 0 };
const UNDER = { haze: [6, 34, 42], fog: { near: 0.5, far: 11, max: 0.94 }, amb: 0.7, dif: 0.25, light: [0, -1, 0], shadow: "#000", shadowA: 0 };
const USKY = ["#0B3540", "#0A2A33", "#031015", {}];
const ICE = 0;   // (dog3/person shadows)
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
//## fx
function breath(t, period, a = 0.22, t0 = 0) { if (period <= 0) return; ctx.save(); for (let k = 0; k < 3; k++) { const ph = ((t - t0) / period - k) , n = Math.floor(ph); if (n < 0) continue; const u = (t - t0 - (n + k) * period) / (period * 2.2); if (u < 0 || u > 1) continue;
  const x = 540 + Math.sin(n * 2.3) * 40, y = 1820 - u * 520, r = 140 + u * 420; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(225,235,245,${a * (1 - u) * Math.min(1, u * 8)})`); g.addColorStop(1, "rgba(225,235,245,0)"); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); } ctx.restore(); }
function snowFX(t, amt = 1, wind = 0.25) { if (amt <= 0) return; ctx.save(); const n = Math.floor(170 * amt); for (let i = 0; i < n; i++) { const dpt = 0.3 + rnd(i * 3) * 0.7, sp = 90 + dpt * 260, x0 = rnd(i * 5) * 1400 - 160, y = ((rnd(i * 7) * 2100 + t * sp) % 2100) - 90, x = x0 + Math.sin(t * 0.9 + i) * 26 + y * wind * dpt;
  ctx.fillStyle = `rgba(232,240,250,${(0.25 + 0.55 * dpt) * (0.6 + 0.4 * rnd(i * 11))})`; circle(((x % 1300) + 1300) % 1300 - 110, y, 1.2 + dpt * 3.6); ctx.fill(); } ctx.restore(); }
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
// ---------------------------------------------------------------- helpers
const RY = 2.6;   // road height above the river (river surface y = 0)
const KEY = (k, x) => { if (x <= k[0][0]) return k[0][1]; for (let i = 0; i + 1 < k.length; i++) { const [a, va] = k[i], [b, vb] = k[i + 1]; if (x < b) return va + (vb - va) * eio((x - a) / (b - a)); } return k[k.length - 1][1]; };
const SS = (id) => { const s = SCENES.find((q) => q.id === id); return s ? s.s : 0; };
const PAINT = "#5E6976";
function carT(p, yaw, pitch = 0, roll = 0) {   // car frame: origin = driver's eye, x right, y up, z back (forward = -z); pitch < 0 = nose down
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll);
  const R = (v) => { let x = v[0], y = v[1], z = v[2]; const x1 = x * cr - y * sr, y1 = x * sr + y * cr; const y2 = y1 * cp - z * sp, z2 = y1 * sp + z * cp; return [x1 * cy - z2 * sy, y2, x1 * sy + z2 * cy]; };
  return { p, R, C: (x, y, z) => v3.add(p, R([x, y, z])), yaw, pitch, roll };
}
// drive (scene A, lt = local time): the lane, the deer, the swerve, the guardrail, the bank, the river
function drivePose(lt) {
  let x = 1.6, y = RY + 1.15, z = -14 * lt, yaw = 0, pitch = Math.sin(lt * 9) * 0.003, roll = 0;
  if (lt > 0.6) { const u = clamp((lt - 0.6) / 0.45); x = 1.6 + eio(u) * 2.8; yaw = 0.55 * Math.sin(u * Math.PI / 2); roll = -0.06 * Math.sin(u * Math.PI); }
  if (lt > 1.05) { const u = clamp((lt - 1.05) / 0.95); x = 4.4 + u * 5.6; y = RY + 1.15 - (RY + 0.93) * Math.pow(u, 1.7); pitch = -0.42 * Math.sin(u * Math.PI / 2); roll = 0.12 * u + Math.sin(u * 13) * 0.02 * (1 - u); }
  if (lt > 2.0) { const u = lt - 2.0, d = 1 - Math.exp(-u * 3); x = 10.0 + 1.6 * d; z = -28 - 2.6 * d; y = 0.22 - 0.3 * Math.sin(Math.min(1, u / 0.6) * Math.PI) + 0.04 * Math.sin(u * 5) * Math.exp(-u); pitch = -0.12 - 0.3 * Math.exp(-u * 5); roll = 0.12 * Math.exp(-u * 3); }
  return carT([x, y, z], yaw, pitch, roll);
}
const OLK = [[2.7, -0.22], [5.8, -0.16], [10.35, -0.08], [14.9, 0.0], [19.45, 0.12], [24, 0.2], [28.55, 0.3], [33.1, 0.42], [37.65, 0.58], [42.2, 0.78], [47, 1.0], [52, 1.4]];   // eye depth below the river surface
const PK = [[2.7, -0.15], [15, -0.18], [30, -0.22], [47, -0.27]];
const ILK = [[2.7, -1.1], [5.8, -0.98], [10.35, -0.9], [19.45, -0.8], [28.55, -0.7], [37.65, -0.6], [42.2, -0.52], [46.75, -0.46], [47.4, -0.42], [49.2, -0.1], [51.3, 0.0], [53.3, 0.06], [53.7, 0.45]];   // water inside (car frame y)
let F0 = null;
function floatPose(t) { if (!F0) F0 = drivePose(2.7); const u = Math.max(0, t - 2.7), bob = Math.sin(t * 1.3) * 0.025 + Math.sin(t * 2.1) * 0.012;
  return carT([F0.p[0] + u * 0.02, -KEY(OLK, t) + bob, F0.p[2] - u * 0.03], 0.55 + u * 0.002, KEY(PK, t) + Math.sin(t * 1.1) * 0.01, Math.sin(t * 0.9) * 0.025); }
function elec(t) {   // dashboard power: on, flickering when the window motor dies, then weak
  const f = SS("fail"); if (t < f + 0.6) return 1; if (t < f + 2.2) return Math.sin(t * 47) > 0.1 ? 0.9 : 0.15; return 0.25 + 0.1 * (Math.sin(t * 23) > 0.7 ? 1 : 0); }

// ---------------------------------------------------------------- the shot: exterior world, then the water on the glass (2D), then the cabin on top
function shot(lt, e, tg, up, fov, ext, intr, o = {}) {
  GROUND = []; FACES = []; OVER = [];
  const hd = (o.hand ?? 1) * 0.01, n = (k) => Math.sin(lt * (1.3 + k * 0.37) + k * 2.1) * 0.6 + Math.sin(lt * (2.9 + k * 0.53) + k) * 0.4;
  const E = v3.add(e, [n(1) * hd, n(2) * hd * 0.7, n(3) * hd]), T = v3.add(tg, [n(4) * hd * 2.5, n(5) * hd * 2, n(6) * hd * 2.5]);
  setCamUp(E, T, up, fov); ROLL = 0;
  env(o.env || NIGHT); skyDraw(...(o.skyArgs || SKY)); if (ext) ext(); flush();
  if (o.mid) o.mid();
  if (intr) { env(o.cabEnv || CABIN); intr(); flush(); }
}
function path3(pts) { let v = pts.map(toView); if (v.every((q) => q[2] < NEAR)) return false; if (v.some((q) => q[2] < NEAR)) v = clipNear(v); if (v.length < 3) return false;
  const s = v.map(proj); ctx.beginPath(); s.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); return true; }
function clipY(pts, y0, below) { const out = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], ia = below ? a[1] < y0 : a[1] >= y0, ib = below ? b[1] < y0 : b[1] >= y0;
  if (ia) out.push(a); if (ia !== ib) out.push(v3.lerp(a, b, (y0 - a[1]) / (b[1] - a[1]))); } return out; }

// ---------------------------------------------------------------- world: road, guardrail, bank, river, far shore, forest
const GZ = -14;   // where the car goes through the guardrail
function TY(x) { return x < 4.6 ? RY : x < 10 ? RY - (RY + 0.7) * (x - 4.6) / 5.4 : -0.7 - (x - 10) * 0.15; }
const TREES = (() => { const a = []; for (let i = 0; i < 90; i++) a.push([-6 - rnd(i * 3) * 30, -150 + rnd(i * 5) * 190, 3.5 + rnd(i * 7) * 6, 0.8 + rnd(i * 11) * 1.4]); return a; })();
const FAR = (() => { const a = []; for (let i = 0; i < 70; i++) a.push([74 + rnd(i * 13) * 20, -230 + rnd(i * 17) * 260, 4 + rnd(i * 19) * 7, 1 + rnd(i * 23) * 2]); return a; })();
const HOUSES = [[76, -95], [79, -88], [75, -70], [82, -60], [77, -120], [84, -105], [78, -140]];
function world(cx, cz, o = {}) {
  const t = o.t || 0, z0 = Math.floor(cz / 4) * 4 - 140, z1 = z0 + 190;
  face([[6, 0, z0 - 200], [140, 0, z0 - 200], [140, 0, z1 + 60], [6, 0, z1 + 60]], o.under ? "#3B7684" : "#13283A", { ground: true, both: true, bias: -3, emit: !!o.under, lum: o.under ? 0.9 : 1 });
  if (!o.under) { glowAt([cx + 60, 0.02, cz - 70], 14, "160,180,210", 0.16); for (let i = 0; i < 26; i++) { const d = 8 + i * 3.2, f = [0.53, 0, -0.85]; glowAt([cx + f[0] * d + Math.sin(i * 7.3 + t * 1.3) * 1.2, 0.02, cz + f[2] * d + Math.cos(i * 3.1) * 1.5], 0.6 + i * 0.12, "190,205,230", 0.22 * Math.max(0, Math.sin(t * 2 + i * 1.7))); } }
  for (let z = z0; z < z1; z += 4) {   // road, verges, bank
    face([[-3.6, RY, z], [4.2, RY, z], [4.2, RY, z + 4], [-3.6, RY, z + 4]], "#252B33", { ground: true, both: true, bias: 1 });
    if ((z / 4) % 3 === 0) face([[-0.06, RY + 0.005, z], [0.06, RY + 0.005, z], [0.06, RY + 0.005, z + 3], [-0.06, RY + 0.005, z + 3]], "#8E959C", { ground: true, both: true, bias: 2 });
    face([[3.4, RY + 0.005, z], [3.52, RY + 0.005, z], [3.52, RY + 0.005, z + 4], [3.4, RY + 0.005, z + 4]], "#7E858C", { ground: true, both: true, bias: 2 });
    face([[-30, RY + 0.3, z], [-3.6, RY, z], [-3.6, RY, z + 4], [-30, RY + 0.3, z + 4]], "#141C18", { ground: true, both: true, bias: 0 });
    const xs = [4.2, 4.6, 6.4, 8.2, 10, 14]; for (let i = 0; i + 1 < xs.length; i++) { const a = xs[i], b = xs[i + 1]; face([[a, TY(a), z], [b, TY(b), z], [b, TY(b), z + 4], [a, TY(a), z + 4]], i < 2 ? "#18211C" : (i < 4 ? "#1C241F" : "#20282A"), { ground: true, both: true, bias: 0 }); }
  }
  for (let z = Math.floor(z0 / 2) * 2; z < z1; z += 2) {   // guardrail (broken where the car went through)
    if (o.broken && z > GZ - 3 && z < GZ + 3) continue;
    obox([4.3, RY + 0.35, z], [0.03, 0, 0], [0, 0.35, 0], [0, 0, 0.03], "#5C636C");
    obox([4.25, RY + 0.58, z + 1], [0.02, 0, 0], [0, 0.09, 0], [0, 0, 1.0], "#8C939C", { top: "#A9B0B8" });
  }
  if (o.broken) { obox([5.2, TY(5.2) + 0.3, GZ + 1.5], [0.4, -0.3, 0], [0, 0.09, 0], [0.2, 0, 1.3], "#8C939C"); obox([4.7, RY + 0.4, GZ - 2.6], [0.25, -0.1, 0], [0, 0.09, 0], [0, 0, 0.8], "#8C939C"); }
  for (let z = Math.floor(z0 / 25) * 25; z < z1; z += 25) { obox([-3.9, RY + 0.5, z], [0.05, 0, 0], [0, 0.5, 0], [0, 0, 0.05], "#D8DCDF"); obox([-3.9, RY + 0.78, z], [0.052, 0, 0], [0, 0.07, 0], [0, 0, 0.052], "#16181C");
    if (o.lights && z < cz - 4 && z > cz - 70) glowAt([-3.9, RY + 0.85, z + 0.06], 0.25, "255,140,90", 0.8); }
  for (const [x, z, h, r] of TREES) if (z > z0 - 20 && z < z1) { cone([x, RY + 0.3, z], r, h, "#121C17", 6); tube([x, RY + 0.3, z], [x, RY + 0.9, z], 0.15, 0.12, "#1E1712", { n: 4 }); }
  face([[70, 0, z0 - 220], [70, 0, z1 + 60], [96, 3, z1 + 60], [96, 3, z0 - 220]], "#0E1612", { ground: true, both: true, bias: 0 });
  for (const [x, z, h, r] of FAR) cone([x, 2 + (x - 74) * 0.05, z], r, h, "#0D1511", 5);
  for (const [x, z] of HOUSES) { box([x, 2.2, z], 4, 3, 4, "#1A1D22", { shadow: false }); face([[x - 2.01, 3.0, z - 0.6], [x - 2.01, 3.0, z + 0.6], [x - 2.01, 3.8, z + 0.6], [x - 2.01, 3.8, z - 0.6]], "#FFC878", { emit: true, both: true, lum: 1.1 });
    glowAt([x - 2.1, 3.4, z], 2.2, "255,190,110", 0.45); if (!o.under) glowAt([x - 4, 0.02, z + 6], 2.6, "255,180,100", 0.14); }
}
function deer3(p, ry, t, o = {}) {
  const L = (x, y, z) => xf([x, y, z], p, ry), col = "#6E4F34", lt = "#B48E68", dk = "#2A1E14", run = o.run || 0, ph = t * 11, look = o.look || 0;
  ellip(L(0, 1.0, 0), 0.2, 0.23, 0.55, col, { nl: 5, no: 8, yaw: ry }); ellip(L(0, 0.95, -0.42), 0.12, 0.12, 0.08, "#E4DCCD", { nl: 3, no: 6, yaw: ry });
  const nk0 = L(0, 1.12, 0.42), hd = L(0, 1.62, 0.62); tube(nk0, hd, 0.13, 0.08, col, { n: 6 });
  const H = (x, y, z) => v3.add(hd, rotY([x, y, z], ry + look));
  ellip(hd, 0.1, 0.11, 0.15, col, { nl: 4, no: 7, yaw: ry + look }); tube(H(0, -0.02, 0.08), H(0, -0.06, 0.25), 0.065, 0.04, lt, { n: 5, capB: true, capCol: dk });
  for (const sx of [-1, 1]) { tube(H(sx * 0.06, 0.08, -0.04), H(sx * 0.17, 0.2, -0.08), 0.04, 0.012, col, { n: 4, capB: true });
    ellip(H(sx * 0.07, 0.03, 0.07), 0.018, 0.018, 0.012, "#0C0806", { nl: 3, no: 5 }); glowAt(H(sx * 0.075, 0.035, 0.09), 0.16, "220,255,210", o.eyes ?? 0.9); }
  for (const [sx, sz, p0] of [[-1, 1, 0], [1, 1, 3.1], [-1, -1, 3.1], [1, -1, 0]]) { const sw = run ? Math.sin(ph + p0) * 0.3 : 0;
    const hip = L(sx * 0.1, 0.95, sz * 0.38), knee = L(sx * 0.1, 0.5, sz * 0.38 + sw * 0.5), foot = L(sx * 0.1, 0.02 + Math.max(0, Math.sin(ph + p0)) * 0.15 * run, sz * 0.38 + sw);
    tube(hip, knee, 0.06, 0.035, col, { n: 5 }); tube(knee, foot, 0.03, 0.022, dk, { n: 4, capB: true }); }
}
function carBody(T, o = {}) {   // the car from outside (sinking below you, the one parked above)
  const C = T.C, X = T.R([1, 0, 0]), Yv = T.R([0, 1, 0]), Z = T.R([0, 0, 1]), col = o.col || PAINT;
  obox(C(0.37, -0.64, -0.2), v3.mul(X, 0.88), v3.mul(Yv, 0.28), v3.mul(Z, 2.2), col, { top: o.top || col });
  obox(C(0.37, -0.1, 0.3), v3.mul(X, 0.8), v3.mul(Yv, 0.27), v3.mul(Z, 1.15), "#141B24", { top: col });
  for (const [x, z] of [[-0.5, -1.45], [1.24, -1.45], [-0.5, 1.25], [1.24, 1.25]]) tube(C(x - 0.09, -0.92, z), C(x + 0.09, -0.92, z), 0.32, 0.32, "#0D0F12", { n: 8, capA: true, capB: true, capCol: "#3A3F46" });
  const lo = o.lights ?? 1;
  for (const x of [-0.25, 0.99]) { obox(C(x, -0.55, -2.41), v3.mul(X, 0.18), v3.mul(Yv, 0.06), v3.mul(Z, 0.02), lo > 0.1 ? "#FFF3D6" : "#3A3F46", { emit: lo > 0.1, lum: 1.3 });
    if (lo > 0.1) glowAt(C(x, -0.55, -2.5), 0.9, "255,240,210", 0.8 * lo); }
  for (const x of [-0.3, 1.04]) { const on = o.hazard ? (Math.sin(o.t * 8.8) > 0 ? 1 : 0) : 0.6; obox(C(x, -0.5, 2.01), v3.mul(X, 0.15), v3.mul(Yv, 0.06), v3.mul(Z, 0.02), on ? (o.hazard ? "#FFA43A" : "#C8282A") : "#3A1612", { emit: !!on, lum: 1.2 });
    if (on && o.hazard) { glowAt(C(x, -0.5, 2.1), 1.4, "255,160,60", 0.85); plight(C(x, -0.2, 3.0), [1, 0.6, 0.2], 1.0, 4); } }
}

// ---------------------------------------------------------------- the cabin (car frame)
const PANES = { ws: [[-0.47, -0.23, -0.96], [1.22, -0.23, -0.96], [1.17, 0.31, -0.43], [-0.42, 0.31, -0.43]], L: [[-0.5, -0.13, -0.8], [-0.5, -0.13, 0.56], [-0.47, 0.31, 0.5], [-0.47, 0.3, -0.45]],
  R: [[1.25, -0.13, -0.8], [1.25, -0.13, 0.56], [1.22, 0.31, 0.5], [1.22, 0.3, -0.45]], rear: [[-0.4, 0.02, 1.7], [1.15, 0.02, 1.7], [1.1, 0.3, 1.2], [-0.35, 0.3, 1.2]] };
const WHC = [0, -0.3, -0.42], WHN = v3.norm([0, 0.45, 0.9]), WHU = v3.norm([0, 0.9, -0.45]);   // steering wheel centre, normal (to the driver), up
function Q(T, pts, col, o = {}) { face(pts.map((p) => T.C(...p)), col, o); }
function B(T, c, hx, hy, hz, col, o = {}) { obox(T.C(...c), T.R([hx, 0, 0]), T.R([0, hy, 0]), T.R([0, 0, hz]), col, o); }
function cabin(T, t, o = {}) {
  const pw = o.pw ?? elec(t), C = T.C;
  plight(C(0, -0.25, -0.55), [0.55, 0.75, 1.0], 0.5 * pw, 0.5);
  if (o.teal) plight(C(0.3, 0.5, -0.4), [0.3, 0.75, 0.8], o.teal, 1.2);
  // dashboard, cluster hood, centre screen, cowl
  Q(T, [[-0.52, -0.24, -0.56], [1.27, -0.24, -0.56], [1.27, -0.22, -0.98], [-0.52, -0.22, -0.98]], "#1C1F26", { both: true });
  Q(T, [[-0.52, -0.24, -0.56], [1.27, -0.24, -0.56], [1.27, -0.66, -0.62], [-0.52, -0.66, -0.62]], "#15181E", { both: true });
  B(T, [0, -0.2, -0.66], 0.16, 0.035, 0.08, "#121419"); Q(T, [[-0.15, -0.235, -0.585], [0.15, -0.235, -0.585], [0.15, -0.165, -0.595], [-0.15, -0.165, -0.595]], pw > 0.3 ? "#0E1C26" : "#07090C", { both: true, emit: true, lum: 1 });
  Q(T, [[0.27, -0.27, -0.566], [0.5, -0.27, -0.566], [0.5, -0.39, -0.575], [0.27, -0.39, -0.575]], pw > 0.3 ? "#2A5A86" : "#0A0E14", { both: true, emit: true, lum: 0.6 + 0.6 * pw });
  if (pw > 0.05) { gauges(T, t, pw, o.warn); glowAt(C(0.385, -0.33, -0.56), 0.18, "120,180,255", 0.25 * pw); }
  // A-pillars, roof, mirror
  tube(C(-0.49, -0.23, -0.97), C(-0.44, 0.32, -0.43), 0.045, 0.045, "#24272E", { n: 5 }); tube(C(1.24, -0.23, -0.97), C(1.19, 0.32, -0.43), 0.045, 0.045, "#24272E", { n: 5 });
  Q(T, [[-0.48, 0.32, -0.43], [1.23, 0.32, -0.43], [1.23, 0.36, 1.2], [-0.48, 0.36, 1.2]], "#4A4C53", { both: true });
  tube(C(0.4, 0.33, -0.5), C(0.4, 0.26, -0.53), 0.01, 0.01, "#1A1B1F", { n: 4 }); B(T, [0.4, 0.24, -0.535], 0.11, 0.03, 0.01, "#1A1B1F");
  // left door with handle, armrest, window switch; B-pillar; right door
  Q(T, [[-0.5, -0.95, -0.8], [-0.5, -0.95, 0.6], [-0.5, -0.13, 0.6], [-0.5, -0.13, -0.8]], "#2A2D35", { both: true });
  Q(T, [[-0.5, -0.13, -0.8], [-0.5, -0.13, 0.6], [-0.47, -0.1, 0.6], [-0.47, -0.1, -0.8]], "#34373F", { both: true });
  B(T, [-0.45, -0.38, -0.08], 0.05, 0.025, 0.24, "#202228", { top: "#2B2E36" }); B(T, [-0.44, -0.356, -0.19], 0.045, 0.008, 0.08, "#1C1D22", { top: "#25272D" }); for (const dz of [-0.035, 0.035]) B(T, [-0.44, -0.343 - (o.press && dz < 0 ? 0.005 : 0), -0.19 + dz], 0.02, 0.007, 0.024, "#8A909A", { top: o.press && dz < 0 ? "#B0B6C0" : "#A0A6B0" });
  if (pw > 0.2) for (const dz of [-0.03, 0.03]) glowAt(C(-0.44, -0.338, -0.19 + dz), 0.03, "255,170,80", 0.7 * pw);
  B(T, [-0.485, -0.2, -0.38], 0.012, 0.05, 0.1, "#1E2026"); B(T, [-0.47, -0.2, -0.36], 0.014, 0.014, 0.075, "#9AA0AA", { top: "#C3C8D0" });
  tube(C(-0.5, -0.13, 0.56), C(-0.47, 0.33, 0.5), 0.05, 0.05, "#24272E", { n: 5 }); tube(C(1.25, -0.13, 0.56), C(1.22, 0.33, 0.5), 0.05, 0.05, "#24272E", { n: 5 });
  Q(T, [[1.25, -0.95, -0.8], [1.25, -0.95, 0.6], [1.25, -0.13, 0.6], [1.25, -0.13, -0.8]], "#24272E", { both: true });
  // console, floor, seat edge
  B(T, [0.37, -0.68, -0.15], 0.11, 0.14, 0.42, "#17181D", { top: "#1E2026" }); tube(C(0.37, -0.54, -0.25), C(0.37, -0.44, -0.27), 0.012, 0.025, "#0C0D10", { n: 5, capB: true });
  Q(T, [[-0.5, -1.0, -0.98], [1.25, -1.0, -0.98], [1.25, -1.0, 0.6], [-0.5, -1.0, 0.6]], "#111215", { both: true });
  // wheel + column
  tube(C(0, -0.48, -0.66), C(...v3.sub(WHC, v3.mul(WHN, 0.05))), 0.035, 0.03, "#111216", { n: 6 });
  const X = [1, 0, 0]; let prev = null;
  for (let i = 0; i <= 20; i++) { const a = i / 20 * 6.283, p = v3.add(WHC, v3.add(v3.mul(X, Math.cos(a) * 0.185), v3.mul(WHU, Math.sin(a) * 0.185))); if (prev) tube(C(...prev), C(...p), 0.019, 0.019, "#34363E", { n: 5 }); prev = p; }
  for (const a of [Math.PI * 0.05, Math.PI * 0.95, -Math.PI / 2]) tube(C(...WHC), C(...v3.add(WHC, v3.add(v3.mul(X, Math.cos(a) * 0.17), v3.mul(WHU, Math.sin(a) * 0.17)))), 0.02, 0.014, "#2A2C33", { n: 4 });
  ellip(C(...v3.add(WHC, v3.mul(WHN, 0.02))), 0.055, 0.05, 0.03, "#2E3038", { nl: 3, no: 6 });
  // you: legs (jeans), torso, seat belt
  if (o.legs !== false) for (const sx of [-1, 1]) { const hip = [sx * 0.1, -0.78, 0.08], kn = [sx * 0.12, -0.62, -0.38], ft = [sx * 0.12, -0.98, -0.66];
    tube(C(...hip), C(...kn), 0.075, 0.065, "#2C3A55", { n: 6 }); tube(C(...kn), C(...ft), 0.06, 0.045, "#2C3A55", { n: 6 }); B(T, [sx * 0.12, -0.98, -0.72], 0.045, 0.035, 0.1, "#1A1A1C"); }
  Q(T, [[-0.21, -0.27, 0.07], [0.21, -0.27, 0.07], [0.21, -0.8, -0.1], [-0.21, -0.8, -0.1]], "#7A2422", { both: true });
  const bo = o.belt ?? 1; if (bo > 0) { const pts = [[-0.44, 0.14, 0.32], [-0.18, -0.24, 0.06], [0.05, -0.46, 0.0], [0.25, -0.66, -0.07]].map((p, i) => (i === 0 ? p : v3.lerp([-0.44, 0.14, 0.32], p, bo)));
    for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], b = pts[i + 1], s = v3.mul(v3.norm(v3.cross(v3.sub(b, a), [0, 0, 1])), 0.024); Q(T, [v3.add(a, s), v3.add(b, s), v3.sub(b, s), v3.sub(a, s)], "#3C3F48", { both: true }); } }
  B(T, [0.27, -0.69, -0.06], 0.035, 0.03, 0.04, "#2A2C33"); B(T, [0.27, -0.655, -0.06], 0.022, 0.005, 0.022, "#D23A30", { emit: true, lum: 1.1 });
  // wipers (outside the glass)
  if (o.wipers) { const ax = [1, 0, 0], sl = v3.norm([0.05, 0.54, 0.53]), th = 0.25 + 1.0 * (0.5 - 0.5 * Math.cos(t * 3.4));
    for (const px of [-0.2, 0.6]) { const p0 = [px, -0.22, -0.99], d = v3.add(v3.mul(ax, Math.cos(th)), v3.mul(sl, Math.sin(th))); tube(C(...p0), C(...v3.add(p0, v3.mul(d, 0.55))), 0.009, 0.007, "#0B0C0E", { n: 4, zs: 0.02 }); } }
  // the water inside
  if (o.water !== false) cabinWater(T, t, o.il ?? KEY(ILK, t));
}
function gauges(T, t, pw, warn) { OVER.push(() => { ctx.save(); ctx.globalAlpha = pw;
  for (const [gx, v] of [[-0.075, 0.25], [0.075, 0.1]]) { const q = projW(T.C(gx, -0.2, -0.59)); if (!q) continue; const r = 0.048 * q[2];
    ctx.strokeStyle = "rgba(210,235,255,.85)"; ctx.lineWidth = Math.max(1, r * 0.05); ctx.beginPath(); ctx.arc(q[0], q[1], r, Math.PI * 0.75, Math.PI * 2.25); ctx.stroke();
    for (let k = 0; k <= 8; k++) { const a = Math.PI * (0.75 + k * 0.1875); ctx.beginPath(); ctx.moveTo(q[0] + Math.cos(a) * r * 0.82, q[1] + Math.sin(a) * r * 0.82); ctx.lineTo(q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r); ctx.stroke(); }
    const a = Math.PI * (0.75 + 1.5 * v); ctx.strokeStyle = "#FF5A3C"; ctx.lineWidth = Math.max(1.5, r * 0.07); ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(q[0] + Math.cos(a) * r * 0.9, q[1] + Math.sin(a) * r * 0.9); ctx.stroke(); }
  if (warn) { const q = projW(T.C(0, -0.225, -0.59)); if (q && Math.sin(t * 9) > -0.2) { ctx.fillStyle = "#FF4A2E"; ctx.shadowColor = "rgba(255,70,40,.9)"; ctx.shadowBlur = 12; for (const dx of [-0.02, 0, 0.02]) { const p = projW(T.C(dx, -0.228, -0.592)); if (p) { circle(p[0], p[1], 0.0045 * p[2]); ctx.fill(); } } } }
  ctx.restore(); }); }
function cabinWater(T, t, il) {   // the level surface of the water inside the car, in small tiles so it sorts against legs, hands and dashboard
  if (il < -1.0) return; const wy = T.C(0, il, 0)[1];
  for (let x = -0.5; x < 1.25; x += 0.29) for (let z = -0.62; z < 0.6; z += 0.3) { const P = [[x, z], [x + 0.29, z], [x + 0.29, z + 0.3], [x, z + 0.3]].map(([a, b]) => { const p = T.C(a, il, b); p[1] = wy + 0.006 * Math.sin(t * 3 + a * 9 + b * 7); return p; });
    face(P, rnd(Math.floor(x * 9) * 7 + Math.floor(z * 9)) > 0.7 ? "#3E7884" : "#2B5C68", { both: true, alpha: 0.72 }); }
  OVER.push(() => { const q = projW(T.C(0.2, il, -0.3)); if (!q) return; ctx.save(); ctx.globalCompositeOperation = "lighter"; for (let i = 0; i < 14; i++) { const p = projW(T.C(-0.4 + rnd(i * 3) * 1.5, il + 0.002, -0.55 + rnd(i * 5) * 1.0)); if (!p) continue;
    const u = (t * 0.7 + rnd(i * 7)) % 1; ctx.strokeStyle = `rgba(190,230,240,${0.35 * (1 - u)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(p[0], p[1], 6 + u * 0.12 * p[2], 2 + u * 0.03 * p[2], 0, 0, 7); ctx.stroke(); } ctx.restore(); });
}
function hammerAt(w, dir, up) {   // red emergency hammer held in the fist: w = grip centre, dir = from the grip to the head
  const a = v3.add(w, v3.mul(dir, -0.06)), b = v3.add(w, v3.mul(dir, 0.1)); tube(a, b, 0.018, 0.016, "#C8302A", { n: 6, capA: true });
  tube(v3.add(b, v3.mul(up, -0.05)), v3.add(b, v3.mul(up, 0.05)), 0.016, 0.006, "#2A2C31", { n: 5, capA: true, capB: true, capCol: "#C9CED6" }); }

// ---------------------------------------------------------------- water on the glass (2D, between the world and the cabin)
const HL = [[-0.25, -0.55, -2.42], [0.99, -0.55, -2.42]];
function murk(T, t, o = {}) {
  const lvl = o.lvl ?? 0; ctx.save();
  for (const k in PANES) { const P = PANES[k].map((q) => T.C(...q)), wav = (p) => lvl + 0.025 * Math.sin(t * 2.6 + p[0] * 3 + p[2] * 2) * (o.slosh || 1);
    const sub = clipY(P, wav(P[0]), true); if (sub.length >= 3 && path3(sub)) { ctx.save(); ctx.clip();
      const yTop = Math.min(...sub.map((p) => (projW(p) || [0, 1920])[1])); const g = ctx.createLinearGradient(0, yTop - 100, 0, yTop + 900); g.addColorStop(0, "rgba(40,98,104,.94)"); g.addColorStop(0.15, "rgba(14,52,58,.96)"); g.addColorStop(1, "rgba(3,14,18,.98)");
      ctx.fillStyle = g; ctx.fillRect(-400, -400, 1880, 2800);
      if ((o.lights ?? 1) > 0.05) { ctx.globalCompositeOperation = "lighter"; for (const h of HL) { const A = projW(T.C(...h)), Bq = projW(T.C(h[0] + (h[0] > 0.3 ? 0.4 : -0.4), h[1] - 1.6, h[2] - 7)); if (!A || !Bq) continue;
        const r = 0.9 * Bq[2], dx = Bq[0] - A[0], dy = Bq[1] - A[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, gg = ctx.createLinearGradient(A[0], A[1], Bq[0], Bq[1]), la = 0.32 * (o.lights ?? 1);
        gg.addColorStop(0, `rgba(190,240,225,${la})`); gg.addColorStop(1, "rgba(190,240,225,0)"); ctx.fillStyle = gg; ctx.beginPath(); ctx.moveTo(A[0] + nx * r * 0.1, A[1] + ny * r * 0.1); ctx.lineTo(Bq[0] + nx * r, Bq[1] + ny * r); ctx.lineTo(Bq[0] - nx * r, Bq[1] - ny * r); ctx.lineTo(A[0] - nx * r * 0.1, A[1] - ny * r * 0.1); ctx.fill(); } ctx.globalCompositeOperation = "source-over"; }
      for (let i = 0; i < 26; i++) { const x = rnd(i * 3) * 1080, y = 1950 - ((rnd(i * 7) * 2000 + t * (120 + rnd(i * 5) * 260)) % 2000), r = 2 + rnd(i * 11) * 7; ctx.strokeStyle = "rgba(190,235,240,.35)"; ctx.lineWidth = 1.5; circle(x, y, r); ctx.stroke(); }
      ctx.restore();
      const cut = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], ya = wav(a), yb = wav(b); if ((a[1] - ya) * (b[1] - yb) < 0) cut.push(v3.lerp(a, b, (ya - a[1]) / ((b[1] - a[1]) - (yb - ya) || 1e-6))); }
      if (cut.length === 2) { const A = projW(cut[0]), Bq = projW(cut[1]); if (A && Bq) { ctx.strokeStyle = "rgba(220,240,245,.75)"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(A[0], A[1]); for (let s = 1; s <= 12; s++) { const u = s / 12; ctx.lineTo(lerp(A[0], Bq[0], u), lerp(A[1], Bq[1], u) + Math.sin(u * 17 + t * 6) * 4); } ctx.stroke(); } } }
    if (k === "ws" && o.rain) { const top = clipY(P, wav(P[0]), false); if (top.length >= 3 && path3(top)) { ctx.save(); ctx.clip(); drops(t, o.rain); ctx.restore(); } }
  }
  ctx.restore();
}
function drops(t, a) { for (let i = 0; i < 90; i++) { const x = rnd(i * 3) * 1080, y0 = rnd(i * 5) * 1920, life = (t * 0.6 + rnd(i * 7)) % 1, y = y0 + life * life * 60, r = 3 + rnd(i * 11) * 6;
  ctx.fillStyle = `rgba(200,215,235,${0.16 * a})`; circle(x, y, r); ctx.fill(); ctx.fillStyle = `rgba(255,255,255,${0.32 * a})`; circle(x - r * 0.3, y - r * 0.3, r * 0.3); ctx.fill(); } }
function rainFX(t, a = 1, sl = 0.12) { if (a <= 0) return; ctx.save(); ctx.strokeStyle = `rgba(200,215,235,${0.32 * a})`; ctx.lineWidth = 2; ctx.lineCap = "round"; ctx.beginPath();
  for (let i = 0; i < 160 * a; i++) { const sp = 2200 + rnd(i * 5) * 1600, x = rnd(i * 3) * 1300 - 110, y = ((rnd(i * 7) * 2200 + t * sp) % 2200) - 140, L = 40 + rnd(i * 9) * 60; ctx.moveTo(x, y); ctx.lineTo(x - L * sl, y - L); } ctx.stroke(); ctx.restore(); }
function underFX(t, a = 1, bub = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; const g = ctx.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, "rgba(40,110,118,.8)"); g.addColorStop(0.5, "rgba(10,46,54,.88)"); g.addColorStop(1, "rgba(3,16,20,.95)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
  for (let i = 0; i < 46 * bub; i++) { const x = rnd(i * 3) * 1080 + Math.sin(t * 3 + i) * 14, sp = 260 + rnd(i * 5) * 520, y = 1950 - ((rnd(i * 7) * 2000 + t * sp) % 2000), r = 3 + rnd(i * 11) * 16;
    ctx.strokeStyle = `rgba(200,240,250,${0.35 + 0.3 * rnd(i)})`; ctx.lineWidth = 2; circle(x, y, r); ctx.stroke(); ctx.fillStyle = "rgba(230,250,255,.35)"; circle(x - r * 0.35, y - r * 0.35, r * 0.25); ctx.fill(); } ctx.restore(); }
function splashFX(t, t0, a = 1, cy = 1500) { const u = (t - t0) / 0.9; if (u < 0 || u > 1) return; ctx.save(); for (let i = 0; i < 70; i++) { const ang = -Math.PI / 2 + (rnd(i * 3) - 0.5) * 2.8, v = 900 + rnd(i * 5) * 1800, x = 540 + Math.cos(ang) * v * u, y = cy + Math.sin(ang) * v * u + 2400 * u * u, r = 6 + rnd(i * 7) * 18;
  ctx.fillStyle = `rgba(220,240,250,${a * 0.75 * (1 - u)})`; circle(x, y, r * (1 - u * 0.5)); ctx.fill(); } ctx.restore(); }
function whiteout(a, col = "225,238,245") { if (a <= 0) return; ctx.save(); ctx.fillStyle = `rgba(${col},${a})`; ctx.fillRect(-300, -300, 1680, 2520); ctx.restore(); }

// ---------------------------------------------------------------- scenes (one per sentence, like the reference); lt = local time
const DRAW = {};
const GRIP = (T, lt, o = {}) => { const s = o.shake || 0, j = (k) => Math.sin(lt * (17 + k) + k) * 0.006 * s;   // both hands on the wheel (10 and 2 o'clock)
  hand3(T.C(-0.2 + j(1), -0.25 + j(2), -0.36), T.R(v3.norm([0.25, 0.35, -0.9])), T.R(v3.norm([-0.6, 0.8, 0.1])), -1, { curl: 0.85, spread: 0.05, elbow: T.C(-0.3, -0.62, 0.05), zs: -0.05 });
  if (!o.noRight) hand3(T.C(0.2 + j(3), -0.25 + j(4), -0.36), T.R(v3.norm([-0.25, 0.35, -0.9])), T.R(v3.norm([0.6, 0.8, 0.1])), 1, { curl: 0.85, spread: 0.05, elbow: T.C(0.3, -0.62, 0.05), zs: -0.05 }); };
function inCar(t, lt, look, o = {}) {   // a shot from the driver's seat: look/eye in the car frame
  const T = o.T || floatPose(t), e = T.C(...(o.eye || [0, 0, 0])), tg = T.C(...look), under = e[1] < -0.02;
  shot(lt, e, tg, T.R(o.upL || [0, 1, 0]), o.fov || 66, () => { world(T.p[0], T.p[2], { t, under, broken: t > 1.1, lights: o.drive }); if (o.ext) o.ext(T); },
    () => { cabin(T, t, o); if (o.extra) o.extra(T); },
    { hand: o.hand ?? 1, env: under ? UNDER : NIGHT, skyArgs: under ? USKY : SKY, cabEnv: o.cabEnv, mid: () => { murk(T, t, { lights: o.lights ?? 1, rain: o.rain ?? (under ? 0 : 0.8), slosh: o.slosh }); if (o.mid) o.mid(T); } });
}
// A – frame 0: night, rain, wipers; a deer in the headlights, the swerve, the guardrail, the river
DRAW.walk = (t, lt, S) => {
  lt += S.vt0 || 0; const T = drivePose(lt), shake = (lt > 0.95 && lt < 1.3 ? 3 : 0) + (lt > 1.95 ? 3 : 0), dz = GZ - 2;
  inCar(t, lt, [0.05 + (lt > 0.55 && lt < 1.1 ? 0.35 * Math.sin((lt - 0.55) / 0.55 * Math.PI) : 0), -0.06 + (lt > 1.1 ? -0.25 * clamp((lt - 1.1) / 0.6) : 0), -1], {
    T, drive: true, wipers: true, water: false, rain: 1, lights: 1, hand: 0.5 + shake, slosh: 2.5, fov: 72,
    ext: (T2) => { if (lt < 1.6) { const dx = Math.min(1.4, -4 + 10.8 * Math.max(0, lt)); deer3([dx, RY, -22], Math.PI / 2, t, { run: dx < 1.4 ? 1 : 0, look: dx >= 1.4 ? -1.2 : 0 }); }
      if (lt < 1.9) for (const h of HL) { const a = T2.C(...h), b = T2.C(h[0] + (h[0] > 0.3 ? 0.6 : -0.6), h[1] - 1.1, h[2] - 16); beam(a, b, 2.6, "255,244,220", 0.22); } plight(T2.C(0.37, -0.4, -10), [1, 0.95, 0.85], 2.4, 10);
      if (lt < 1.2) { const fz = T2.C(0.37, 0, -9); pool([fz[0], RY + 0.01, fz[2]], 5.5, "255,240,210", 0.5); const fz2 = T2.C(0.37, 0, -18); pool([fz2[0], RY + 0.01, fz2[2]], 6, "255,240,210", 0.3); } },
    extra: (T2) => GRIP(T2, lt, { shake: 1 + shake }) });
};
// B – it hits the water: the windshield goes under, comes up, water rolls over the hood
DRAW.crash = (t, lt, S) => inCar(t, lt, [0.15, -0.15, -1], { wipers: true, rain: 0.7, slosh: 2.4 - lt * 0.4, hand: 1.6, extra: (T) => GRIP(T, lt, { shake: 2 }) });
// C – floating: water against the glass, the headlights glow under the surface
DRAW.float = (t, lt, S) => inCar(t, lt, [0.2, -0.12, -1], { wipers: true, rain: 0.6, slosh: 1.4, hand: 1, extra: (T) => GRIP(T, lt, { shake: 0.6 }) });
// D – about a minute: warning lights, water seeping into the footwell
DRAW.minute = (t, lt, S) => inCar(t, lt, [0.05, -0.85, -0.6], { warn: true, rain: 0.4, hand: 1, fov: 70, extra: (T) => GRIP(T, lt, { shake: 0.5 }) });
// E – the door: pull the handle, push – it does not move
DRAW.door = (t, lt, S) => { const pull = Math.max(0, Math.sin(lt * 4.2)) * (lt > 0.4 ? 1 : 0);
  inCar(t, lt, [-1, -0.42, -0.5], { rain: 0.3, hand: 1.2 + pull * 2, fov: 60, extra: (T) => hand3(T.C(-0.38 + pull * 0.02, -0.22, -0.27 + pull * 0.04), T.R(v3.norm([-0.6, 0.1, -0.8])), T.R(v3.norm([0, 1, 0.2])), -1, { curl: 0.75 + pull * 0.2, spread: 0.05, elbow: T.C(-0.2, -0.5, 0.05), zs: -0.05 }) }); };
// F – the pressure: your palm on the side window, the river presses against the glass
DRAW.pressure = (t, lt, S) => { const push = 0.5 + 0.5 * Math.sin(lt * 3.3);
  inCar(t, lt, [-1, 0.0, -0.4], { rain: 0.2, hand: 1.6 + push, fov: 64, extra: (T) => hand3(T.C(-0.4 - push * 0.02, -0.02, -0.32), T.R(v3.norm([-0.25, 0.95, -0.1])), T.R(v3.norm([1, 0.1, 0.1])), -1, { curl: 0.05, spread: 0.18, elbow: T.C(-0.18, -0.4, 0.0), zs: -0.05 }) }); };
// G – the belt: press the red button, the belt snaps away
DRAW.belt = (t, lt, S) => { const rel = clamp((lt - 1.4) / 0.5);
  inCar(t, lt, [0.12, -1, -0.35], { belt: 1 - eout(rel) * 0.85, hand: 1, fov: 76, legs: false, extra: (T) => hand3(T.C(0.17 + rel * 0.04, -0.5 + rel * 0.08, -0.12), T.R(v3.norm([0.4, -0.8, 0.3])), T.R(v3.norm([0.1, 0.4, -0.9])), 1, { curl: 0.35, spread: 0.08, elbow: T.C(0.32, -0.5, 0.25), zs: -0.05 }) }); };
// H – the window switch: press, hold
DRAW.window = (t, lt, S) => { const pr = lt > 1.0 ? 1 : 0, rc = eio(clamp(lt / 0.9));
  inCar(t, lt, [-0.44, -0.35, -0.19], { press: pr, hand: 1, fov: 52, upL: [0, 0.3, -1], belt: 0.15, extra: (T) => hand3(T.C(-0.26 - rc * 0.05 - pr * 0.03, -0.31 - pr * 0.015, 0.0 - rc * 0.04), T.R(v3.norm([-0.7, -0.35, -0.6])), T.R(v3.norm([0.1, 1, -0.2])), -1, { curl: 0.25, spread: 0.06, elbow: T.C(-0.1, -0.5, 0.2), zs: -0.05 }) }); };
// I – nothing: the dashboard flickers, the window stays shut
DRAW.fail = (t, lt, S) => { const pr = Math.sin(lt * 7) > 0 ? 1 : 0;
  inCar(t, lt, [-0.44, -0.35, -0.25], { press: pr, hand: 1.4, fov: 46, upL: [0, 0.3, -1], belt: 0.15, teal: 0.4, extra: (T) => hand3(T.C(-0.31 - pr * 0.03, -0.31 - pr * 0.015, -0.04), T.R(v3.norm([-0.7, -0.35, -0.6])), T.R(v3.norm([0.1, 1, -0.2])), -1, { curl: 0.25, spread: 0.06, elbow: T.C(-0.1, -0.5, 0.2), zs: -0.05 }) }); };
// J – over your knees: ice-cold water in the cabin
DRAW.knee = (t, lt, S) => inCar(t, lt, [0.0, -0.75, -1], { hand: 1.4, fov: 68, belt: 0.15, teal: 0.6, extra: (T) => { hand3(T.C(-0.25, -0.45, -0.25), T.R(v3.norm([0.1, -0.2, -1])), T.R([0, 1, 0]), -1, { curl: 0.3, cold: 0.3, elbow: T.C(-0.3, -0.55, 0.1), zs: -0.05 }); hand3(T.C(0.25, -0.45, -0.25), T.R(v3.norm([-0.1, -0.2, -1])), T.R([0, 1, 0]), 1, { curl: 0.3, cold: 0.3, elbow: T.C(0.3, -0.55, 0.1), zs: -0.05 }); } });
// K – the hammer: from the console, up, aimed at the corner of the side window
const CORNER = [-0.49, -0.07, -0.66];
DRAW.hammer = (t, lt, S) => { const u = eio(clamp(lt / 1.4)), w = v3.lerp([0.22, -0.45, -0.25], [-0.16, -0.12, -0.4], u), wb = Math.sin(lt * 5) * 0.01 * u;
  inCar(t, lt, [-0.5, -0.16, -0.85], { hand: 1.3, fov: 64, belt: 0.15, teal: 0.6, extra: (T) => { const W2 = T.C(w[0], w[1] + wb, w[2]), d = T.R(v3.norm([-0.7, 0.35, -0.6])), up = T.R(v3.norm([0, 0.6, 0.8]));
    hand3(v3.add(W2, v3.mul(d, -0.09)), d, up, 1, { curl: 1.0, spread: 0.02, elbow: T.C(0.15, -0.45, 0.15), zs: -0.05 }); hammerAt(v3.add(W2, v3.mul(d, 0.0)), T.R(v3.norm([-0.55, 0.6, -0.55])), T.R(v3.norm([-0.7, -0.3, -0.6])));
    if (u > 0.9) glowAt(T.C(...CORNER), 0.05, "255,255,255", 0.5 + 0.4 * Math.sin(lt * 9)); } }); };
// L – the strike: cracks, then the glass bursts and the river pours in
const HIT = 0.55, BURST = 0.95;
DRAW.shatter = (t, lt, S) => { const sw = lt < HIT ? -0.12 * Math.sin(lt / HIT * Math.PI / 2 + Math.PI / 2) : 0.0, back = lt < HIT ? eio(lt / HIT) : 1;
  const w = v3.add(v3.lerp([-0.16, -0.12, -0.4], [-0.36, -0.08, -0.55], back), [0, 0, 0]), bu = lt > BURST;
  inCar(t, lt, [-0.5 + (bu ? 0.4 * clamp((lt - BURST) / 0.6) : 0), -0.16 + (bu ? -0.2 * clamp((lt - BURST) / 1) : 0), -0.85], { hand: lt > HIT - 0.05 ? 3.5 : 1.2, fov: 62, belt: 0.15, teal: 0.7,
    mid: (T) => { if (!bu) cracks(T, lt); else { const q = projW(T.C(...CORNER)); if (q) SHQ = [q[0], q[1]]; } },
    extra: (T) => { if (lt < BURST + 0.3) { const W2 = T.C(...w), d = T.R(v3.norm([-0.7, 0.35, -0.6])), up = T.R(v3.norm([0, 0.6, 0.8]));
      hand3(v3.add(W2, v3.mul(d, -0.09)), d, up, 1, { curl: 1.0, spread: 0.02, elbow: T.C(0.15, -0.45, 0.15), zs: -0.05 }); hammerAt(W2, T.R(v3.norm([-0.55, 0.6, -0.55])), T.R(v3.norm([-0.7, -0.3, -0.6]))); } } }); };
let SHQ = null;
function cracks(T, lt) { const q = projW(T.C(...CORNER)); if (q) SHQ = [q[0], q[1]]; if (lt < HIT || !q) return; const k = clamp((lt - HIT) / 0.25); ctx.save(); ctx.strokeStyle = "rgba(235,245,250,.85)"; ctx.lineWidth = 2.5;
  for (let i = 0; i < 14; i++) { const a = rnd(i * 5) * 6.283, L = (120 + rnd(i * 7) * 420) * k; ctx.beginPath(); ctx.moveTo(q[0], q[1]); let x = q[0], y = q[1]; for (let s = 1; s <= 4; s++) { x += Math.cos(a + (rnd(i * 9 + s) - 0.5) * 0.6) * L / 4; y += Math.sin(a + (rnd(i * 9 + s) - 0.5) * 0.6) * L / 4; ctx.lineTo(x, y); } ctx.stroke(); }
  for (let r = 1; r <= 3; r++) { ctx.beginPath(); ctx.arc(q[0], q[1], r * 60 * k, 0, 7); ctx.stroke(); } ctx.restore(); }
// M – one last breath in the air under the roof, then down and out through the window
DRAW.breath = (t, lt, S) => { const dive = lt > 2.3, u = clamp((lt - 2.3) / 2);
  if (!dive) inCar(t, lt, [0.1, 0.3, -1], { eye: [0.0, 0.2, 0.05], hand: 1.4, fov: 66, belt: 0, teal: 0.8, il: 0.12 + Math.sin(lt * 3) * 0.015, lights: 0.6,
    extra: (T) => { hand3(T.C(-0.2, 0.3, -0.3), T.R(v3.norm([0.1, 0.3, -1])), T.R([0, -1, 0]), -1, { curl: 0.2, elbow: T.C(-0.3, 0.05, 0.1), zs: -0.05 }); } });
  else inCar(t, lt, [-1, -0.12 - u * 0.15, -0.55], { eye: [-0.05, -0.12, -0.05], hand: 2, fov: 70, belt: 0, teal: 0.9, il: 0.5, lights: 0.6, cabEnv: UNDER,
    extra: (T) => { const ph = (lt * 1.3) % 1, s = Math.sin(ph * 6.283); hand3(T.C(-0.44, -0.02 + s * 0.05, -0.62), T.R(v3.norm([-0.6, 0.15, -0.7])), T.R([0, 1, 0]), -1, { curl: 0.75, elbow: T.C(-0.15, -0.3, -0.2), zs: -0.05 }); } }); };
// N – below you the car sinks into the black, headlights still on
DRAW.sink = (t, lt, S) => { const T0 = floatPose(SS("sink")), dep = 1.2 + lt * 0.9, T = carT([T0.p[0], -2.6 - dep, T0.p[2]], T0.yaw, -0.35 - lt * 0.03, 0.05), e = [T0.p[0] - 1.0, -1.6 + lt * 0.25, T0.p[2] + 1.5];
  view(lt, e, [T0.p[0] + 0.3, -6, T0.p[2] - 0.6], 70, () => { carBody(T, { lights: clamp(1 - (lt - 2.8) / 1.4), t });
    for (const h of HL) { const a = T.C(...h), b = T.C(h[0] + (h[0] > 0.3 ? 0.5 : -0.5), h[1] - 2, h[2] - 9); beam(a, b, 1.6, "190,240,225", 0.3 * clamp(1 - (lt - 2.8) / 1.4)); }
    face([[e[0] - 40, -12, e[2] - 40], [e[0] + 40, -12, e[2] - 40], [e[0] + 40, -12, e[2] + 40], [e[0] - 40, -12, e[2] + 40]], "#0C2026", { ground: true, both: true });
    const ph = (lt * 1.1) % 1, s = Math.sin(ph * 6.283), c = Math.cos(ph * 6.283);
    handsCam(lt, [-0.25 - s * 0.15, -0.22 + c * 0.1, 0.5, 0.6, 0.6], [0.25 + s * 0.15, -0.22 + c * 0.1, 0.5, 0.6, 0.6], { curl: 0.2, spread: 0.15, zs: -0.5 }); }, { env: UNDER, skyArgs: USKY, hand: 2, up: [0, 0, -1] }); };
// O – the surface: air, rain; behind you the river closes over the car; up on the road a car with hazard lights, someone with a torch
DRAW.surface = (t, lt, S) => { const T0 = floatPose(SS("sink")), turn = eio(clamp((lt - 1.4) / 2.2)), e = [T0.p[0] + 0.3, 0.32 + Math.sin(lt * 2.2) * 0.05, T0.p[2] + 1.2];
  const yaw = lerp(-0.11, -2.3, turn), tg = [e[0] + Math.sin(yaw) * 10, e[1] + 0.3 + turn * 1.9, e[2] - Math.cos(yaw) * 10];
  view(lt, e, tg, 64, () => { world(e[0], e[2], { t, broken: true });
    const bp = [T0.p[0] + 0.1, 0, T0.p[2] - 0.6]; for (let i = 0; i < 20; i++) { const u = (lt * 0.9 + rnd(i * 3)) % 1; glowAt([bp[0] + (rnd(i * 5) - 0.5) * 1.2, 0.02, bp[2] + (rnd(i * 7) - 0.5) * 1.2], 0.15 + u * 0.3, "200,225,235", 0.35 * (1 - u)); }
    carBody(carT([2.4, RY + 1.15, -21], Math.PI + 0.1), { hazard: true, t, lights: 1, col: "#3A4450" });
    const pp = [5.4, TY(5.4), -24.5]; person(pp, -Math.PI / 2 + 0.25, t, { outfit: "coat", pose: "torch", hair: HAIR.dark, ph: 0.4 }); const hp = xf([0.3, 1.85, 0.25], pp, -Math.PI / 2 + 0.25);
    glowAt(hp, 0.9, "255,246,220", 0.95); beam(hp, [e[0], 0.2, e[2]], 1.2, "255,242,210", 0.1);
    handsCam(lt, [-0.32, -0.45 + Math.sin(lt * 2.4) * 0.05, 0.55, 0.9, 0.1], [0.32, -0.45 + Math.sin(lt * 2.4 + 1.5) * 0.05, 0.55, 0.9, 0.1], { curl: 0.3, spread: 0.18, water: true, zs: -0.5 }); }, { hand: 1.4, bob: 0.6 }); };
DRAW.end = (t, lt, S) => DRAW.surface(t, lt + 4.55, S);

// ---- per-scene screen FX
const FX = { walk: { rain: 1 }, crash: { rain: 0.5, br: 0.45 }, float: { br: 0.55 }, minute: { br: 0.5 }, door: { br: 0.45 }, pressure: { br: 0.4 }, belt: { br: 0.45 }, window: { br: 0.5 }, fail: { br: 0.42 },
  knee: { br: 0.38 }, hammer: { br: 0.4 }, shatter: {}, breath: {}, sink: {}, surface: { rain: 1, br: 0.9 }, end: { rain: 1, br: 1.4 } };
function postFX(t) {
  const si = sceneAt(t), S = SCENES[si], lt = t - S.s, F = FX[S.id] || {};
  if (S.id === "walk") { const l = lt + (S.vt0 || 0); whiteout(clamp((l - 1.98) / 0.12) * clamp((2.6 - l) / 0.5) * 0.92); splashFX(t, S.s + 2.02 - (S.vt0 || 0) * 0, 1, 1300); if (l > 0.98 && l < 1.12) whiteout(0.35, "255,250,240"); }
  if (S.id === "crash") { whiteout(clamp(1 - lt / 0.5) * 0.4); }
  if (S.id === "shatter" && lt > BURST) { const u = lt - BURST, q = SHQ || [200, 950], fade = clamp(1 - (u - 2.2) / 1.2); ctx.save(); ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 160; i++) { const ang = 0.1 + (rnd(i * 3) - 0.5) * 1.1, sp = 1800 + rnd(i * 5) * 2200, d = ((u * sp + rnd(i * 7) * 1400) % 1900), r = 10 + rnd(i * 11) * 26 + d * 0.06;
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r), x = q[0] + Math.cos(ang) * d, y = q[1] + Math.sin(ang) * d + d * d * 0.00025; g.addColorStop(0, `rgba(215,238,244,${0.5 * fade * (1 - d / 1900)})`); g.addColorStop(1, "rgba(215,238,244,0)"); ctx.save(); ctx.translate(x, y); ctx.fillStyle = g; ctx.fillRect(-r, -r, 2 * r, 2 * r); ctx.restore(); }
      ctx.strokeStyle = `rgba(235,248,252,${0.5 * fade})`; ctx.lineWidth = 6; for (let i = 0; i < 40; i++) { const ang = 0.1 + (rnd(i * 13) - 0.5) * 0.9, d0 = ((u * 2600 + rnd(i * 17) * 1500) % 1700), L = 120 + rnd(i * 19) * 240; ctx.beginPath(); ctx.moveTo(q[0] + Math.cos(ang) * d0, q[1] + Math.sin(ang) * d0); ctx.lineTo(q[0] + Math.cos(ang) * (d0 + L), q[1] + Math.sin(ang) * (d0 + L)); ctx.stroke(); } ctx.restore();
    whiteout(clamp(1 - u / 0.3) * 0.7); underFX(t, clamp((u - 1.2) / 1.6) * 0.55, 0.6); }
  if (S.id === "breath") { if (lt > 2.3) { underFX(t, 0.3 + 0.08 * Math.sin(lt * 2), 1.2); } else underFX(t, 0, 0); if (lt > 2.15 && lt < 2.55) whiteout((1 - Math.abs(lt - 2.35) / 0.2) * 0.5, "200,235,240"); }
  if (S.id === "sink") underFX(t, 0.28, 1.2);
  if (S.id === "surface") { splashFX(t, S.s, 1, 1500); whiteout(clamp(1 - lt / 0.35) * 0.7, "200,235,240"); }
  if (F.rain) rainFX(t, F.rain);
  if (F.br) breath(t, F.br, 0.12, S.s);
  bloom(["walk", "sink", "surface", "end", "crash", "float"].includes(S.id) ? 0.7 : 0.5, 0.6);
  grade({ teal: 0.32, vig: ["surface", "end", "walk"].includes(S.id) ? 0.55 : 0.75 });
}
function hudSpot(t) { postFX(t); if (SPOTK.cover) { titleCard(0); return; } titleCard(t); hud(t); caption(t); endCard(t); }
