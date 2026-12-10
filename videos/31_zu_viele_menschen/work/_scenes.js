// ---------------------------------------------------------------- Folge 31 "Zu viele Menschen?" – explainer, portrait 1080×1920
// Rules from the user's prompt: one sentence = one scene with its own animation, something new every 2–3 s,
// the sentence big at the top with the key word coloured, ONE font (Montserrat), THREE colours (night blue, cream white, signal yellow).
const BG = "#0D1B3A", WH = "#F5F1E6", YE = "#FFC83D";
const wa = (a) => `rgba(245,241,230,${a})`, ya = (a) => `rgba(255,200,61,${a})`, ba = (a) => `rgba(13,27,58,${a})`;
const SENT = SPOTK.sent;
const CX = 540, CY = 1110;
const pop = (t, a, d = 0.3) => (t < a ? 0 : backOut((t - a) / d));
const fade = (t, a, d = 0.25) => clamp((t - a) / d);

function T(s, x, y, size, col = WH, o = {}) { txt(s, x, y, MS(size, o.w || 900), col, o); }
function stage(t) {   // night blue + soft flashlight cone + drifting dust
  ctx.fillStyle = BG; ctx.fillRect(-400, -400, 1880, 2720);
  glow(540, 1110, 980, 0.10, "245,241,230");
  for (let i = 0; i < 44; i++) {
    const x = ((rnd(i * 3) * 1080 + t * (6 + rnd(i) * 14)) % 1180) - 50, y = ((rnd(i * 5) * 1920 - t * (5 + rnd(i + 9) * 12)) % 1920 + 1920) % 1920;
    ctx.fillStyle = wa(0.05 + 0.09 * rnd(i * 7)); circle(x, y, 1.5 + rnd(i * 11) * 2.5); ctx.fill();
  }
}
function wline(x0, y0, x1, y1, w, col) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
function ring(x, y, r, w, col) { ctx.strokeStyle = col; ctx.lineWidth = w; circle(x, y, r); ctx.stroke(); }
function scaled(x, y, k, fn) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); fn(); ctx.restore(); }

// ---------------------------------------------------------------- icons
function person(x, y, h, col, a = 1, outline = false) {   // y = feet
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a;
  circle(x, y - h * 0.84, h * 0.16); if (outline) { ctx.strokeStyle = col; ctx.lineWidth = h * 0.045; ctx.stroke(); } else { ctx.fillStyle = col; ctx.fill(); }
  ctx.beginPath(); ctx.roundRect(x - h * 0.22, y - h * 0.62, h * 0.44, h * 0.62, [h * 0.2, h * 0.2, h * 0.05, h * 0.05]);
  if (outline) ctx.stroke(); else ctx.fill(); ctx.restore();
}
function baby(x, y, h, col, a = 1) {   // swaddled baby, y = bottom
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = col;
  circle(x, y - h * 0.74, h * 0.21); ctx.fill(); ctx.beginPath(); ctx.ellipse(x, y - h * 0.3, h * 0.24, h * 0.3, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = ba(0.55); ctx.lineWidth = h * 0.05; ctx.beginPath(); ctx.moveTo(x - h * 0.22, y - h * 0.42); ctx.quadraticCurveTo(x, y - h * 0.3, x + h * 0.22, y - h * 0.42); ctx.stroke();
  ctx.restore();
}
const BLOBS = [[0.2, 0.7, 0.32], [0.9, 0.35, 0.28], [1.4, -0.3, 0.3], [2.3, 0.5, 0.36], [2.9, -0.6, 0.22], [3.6, 0.2, 0.34], [4.3, 0.75, 0.26], [4.9, -0.2, 0.3], [5.6, 0.4, 0.24], [0.6, -0.75, 0.2]];
function globe(x, y, r, rot, o = {}) {
  ctx.save(); ctx.globalAlpha *= o.a ?? 1;
  ctx.fillStyle = BG; circle(x, y, r); ctx.fill(); ctx.fillStyle = wa(0.07); ctx.fill();
  ctx.save(); circle(x, y, r); ctx.clip();
  for (const [lon, lat, rad] of BLOBS) { const L = lon + rot, c = Math.cos(L); if (c < -0.05) continue;
    ctx.fillStyle = wa(0.26 * clamp(c * 3)); ctx.beginPath(); ctx.ellipse(x + r * Math.sin(L) * Math.cos(lat), y - r * Math.sin(lat), rad * r * Math.max(0.12, c), rad * r * 0.75, 0, 0, 7); ctx.fill(); }
  ctx.strokeStyle = wa(0.22); ctx.lineWidth = Math.max(1.5, r * 0.008);
  for (let k = 0; k < 6; k++) { const L = (rot + k * Math.PI / 6) % Math.PI; ctx.beginPath(); ctx.ellipse(x, y, Math.abs(Math.cos(L)) * r, r, 0, 0, 7); ctx.stroke(); }
  for (const lat of [-0.9, -0.45, 0, 0.45, 0.9]) { const yy = y - r * Math.sin(lat), hw = r * Math.cos(lat); ctx.beginPath(); ctx.moveTo(x - hw, yy); ctx.lineTo(x + hw, yy); ctx.stroke(); }
  if (o.dots) for (let i = 0; i < o.dots; i++) { const lon = rnd(i * 3 + 1) * 6.283 + rot, lat = (rnd(i * 5 + 2) - 0.5) * 2.6, c = Math.cos(lon); if (c < 0) continue;
    ctx.fillStyle = ya(0.4 + 0.6 * c); circle(x + r * Math.sin(lon) * Math.cos(lat), y - r * Math.sin(lat), Math.max(1.5, r * 0.012)); ctx.fill(); }
  ctx.restore(); ring(x, y, r, Math.max(3, r * 0.02), o.edge || WH); ctx.restore();
}
function badge(n, x, y, r, k) { scaled(x, y, k, () => { ctx.fillStyle = YE; circle(0, 0, r); ctx.fill(); T(String(n), 0, r * 0.06, r * 1.2, BG); }); }
function engDots(n, t, S) {   // "Engpass 1/2/3" progress, recurring from scene s09 to s16
  const y = 752; T("ENGPASS", 400, y, 30, wa(0.75), { w: 800 });
  for (let k = 1; k <= 3; k++) { const x = 520 + (k - 1) * 56, on = k <= n, k2 = k === n ? pop(t, S.s + 0.05) : 1;
    scaled(x, y, Math.max(0.001, k2), () => { if (on) { ctx.fillStyle = YE; circle(0, 0, 15); ctx.fill(); } else ring(0, 0, 13, 3, wa(0.6)); }); }
}
function plate(x, y, r, col = WH, a = 1) { ctx.save(); ctx.globalAlpha *= a; ring(x, y, r, r * 0.06, col); ctx.globalAlpha *= 0.55; ring(x, y, r * 0.68, r * 0.03, col); ctx.restore(); }
function cutlery(x, y, h, col) {
  ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineCap = "round";
  wline(x - 210, y - h / 2, x - 210, y + h / 2, 12, col); for (const dx of [-26, 0, 26]) wline(x - 210 + dx, y - h / 2, x - 210 + dx, y - h / 2 + 70, 8, col);
  ctx.beginPath(); ctx.moveTo(x + 210, y + h / 2); ctx.lineTo(x + 210, y - h / 2); ctx.quadraticCurveTo(x + 250, y - h / 2 + 50, x + 214, y + 10); ctx.lineWidth = 12; ctx.stroke(); ctx.restore();
}
function dropPath(x, y, s) { ctx.beginPath(); ctx.moveTo(x, y - s); ctx.bezierCurveTo(x + s * 0.62, y - s * 0.2, x + s * 0.66, y + s * 0.6, x, y + s * 0.64); ctx.bezierCurveTo(x - s * 0.66, y + s * 0.6, x - s * 0.62, y - s * 0.2, x, y - s); }
function bin(x, y, s, lid = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = WH; ctx.lineWidth = 8; ctx.lineJoin = "round";
  poly([[-110, -130], [110, -130], [86, 120], [-86, 120]]); ctx.stroke(); for (const dx of [-40, 0, 40]) wline(dx, -90, dx * 0.85, 84, 6, wa(0.5));
  ctx.save(); ctx.translate(-130, -150); ctx.rotate(-lid); rr(0, -14, 260, 24, 8); ctx.stroke(); rr(104, -38, 52, 22, 8); ctx.stroke(); ctx.restore(); ctx.restore();
}
function checkMark(x, y, s, col) { ctx.strokeStyle = col; ctx.lineWidth = s * 0.22; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(x - s * 0.45, y); ctx.lineTo(x - s * 0.1, y + s * 0.35); ctx.lineTo(x + s * 0.5, y - s * 0.4); ctx.stroke(); }
const fmtDE = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

// ---------------------------------------------------------------- the island (Corsica outline) and its 700 people
const ISL = [[0.62, 0], [0.68, 0.05], [0.7, 0.18], [0.68, 0.28], [0.74, 0.36], [0.8, 0.48], [0.82, 0.62], [0.8, 0.76], [0.74, 0.88], [0.66, 0.98], [0.56, 1.02], [0.46, 0.94], [0.4, 0.86],
  [0.3, 0.8], [0.26, 0.7], [0.18, 0.62], [0.1, 0.55], [0.14, 0.46], [0.08, 0.4], [0.16, 0.32], [0.24, 0.28], [0.34, 0.24], [0.46, 0.22], [0.54, 0.24], [0.56, 0.14], [0.58, 0.04]];
const isx = (nx, cx, H) => cx + (nx - 0.45) * H * 0.62, isy = (ny, cy, H) => cy + (ny - 0.51) * H;
function inIsl(px, py) { let c = false; for (let i = 0, j = ISL.length - 1; i < ISL.length; j = i++) { const [xi, yi] = ISL[i], [xj, yj] = ISL[j]; if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) c = !c; } return c; }
const ISLD = (() => { const r = rng(31), out = []; while (out.length < 700) { const x = 0.05 + r() * 0.8, y = r() * 1.03; if (inIsl(x, y)) out.push([x, y]); } return out; })();
function islandPath(cx, cy, H) {
  const P = ISL.map(([x, y]) => [isx(x, cx, H), isy(y, cy, H)]), n = P.length, mid = (i) => [(P[i][0] + P[(i + 1) % n][0]) / 2, (P[i][1] + P[(i + 1) % n][1]) / 2];
  ctx.beginPath(); const m0 = mid(n - 1); ctx.moveTo(m0[0], m0[1]); for (let i = 0; i < n; i++) { const m = mid(i); ctx.quadraticCurveTo(P[i][0], P[i][1], m[0], m[1]); } ctx.closePath();
}
function island(cx, cy, H, o = {}) { ctx.save(); ctx.globalAlpha *= o.a ?? 1; islandPath(cx, cy, H); ctx.fillStyle = wa(o.fillA ?? 0.08); ctx.fill(); ctx.strokeStyle = WH; ctx.lineWidth = o.lw || 5; ctx.lineJoin = "round"; ctx.stroke(); ctx.restore(); }
function islandDots(cx, cy, H, vt, o = {}) {   // vt = virtual time of the fly-in (0 = video frame 0)
  const n = o.n ?? ISLD.length, rad = o.r ?? Math.max(1.6, H * 0.0068);
  for (let i = 0; i < n; i++) {
    const tx = isx(ISLD[i][0], cx, H), ty = isy(ISLD[i][1], cy, H);
    let x = tx, y = ty, u = 1;
    if (vt != null) { const a = rnd(i * 13) * 6.283, d = 950 + rnd(i * 17) * 700, sx = 540 + Math.cos(a) * d, sy = CY + Math.sin(a) * d * 1.25, delay = rnd(i * 19) * 1.7;
      u = eio(clamp((vt + 0.55 - delay) / 0.95)); x = lerp(sx, tx, u); y = lerp(sy, ty, u);
      if (u > 0.02 && u < 1) { const u0 = eio(clamp((vt + 0.47 - delay) / 0.95)); wline(lerp(sx, tx, u0), lerp(sy, ty, u0), x, y, rad * 1.3, ya(0.35)); } }
    ctx.fillStyle = YE; circle(x, y, u < 1 ? rad * 1.25 : rad); ctx.fill();
  }
}

// ---------------------------------------------------------------- scenes (lt = time since the scene started, S.k = key word time)
function fIsland(t, lt, S) {   // s01 hook: every human on earth rushes onto one island
  stage(t); const vt = lt + (S.vt0 || 0);
  island(CX, CY, 600); islandDots(CX, CY, 600, vt);
  if (S.k && t > S.k) { const q = (t - S.k) / 0.7; if (q < 1) { ctx.strokeStyle = ya(0.85 * (1 - q)); ctx.lineWidth = 10 * (1 - q) + 2; ctx.save(); ctx.translate(CX, CY); ctx.scale(1 + q * 0.35, 1 + q * 0.35); ctx.translate(-CX, -CY); islandPath(CX, CY, 600); ctx.stroke(); ctx.restore(); } }
}
function fKorsika(t, lt, S) {   // s02: 1 m² per person -> zoom out to Corsica
  stage(t); const z = eio(clamp((t - (S.k - 0.25)) / 0.55));   // 0 = square close-up, 1 = island
  if (z < 1) { const k = lerp(1, 0.03, z) * pop(t, S.s, 0.35), a = 1 - z;
    scaled(lerp(CX, isx(0.5, CX, 560), z), lerp(CY - 20, isy(0.55, CY, 560), z), k, () => { ctx.globalAlpha = a;
      ctx.strokeStyle = WH; ctx.lineWidth = 10; ctx.setLineDash([30, 18]); ctx.strokeRect(-230, -230, 460, 460); ctx.setLineDash([]);
      person(0, 175, 330, YE); T("1 m²", 0, 290, 74, YE); T("1 m", 0, -262, 40, wa(0.8), { w: 800 }); T("1 m", 300, 0, 40, wa(0.8), { w: 800 }); }); }
  const a3 = fade(t, S.kopf + 0.1); if (a3 > 0) scaled(CX, 1478, backOut(a3), () => T("8,2 Mrd. × 1 m² = 8.200 km²", 0, 0, 44, YE));
  if (z > 0) { island(CX, CY - 40, 540, { a: z }); ctx.save(); ctx.globalAlpha = z; islandDots(CX, CY - 40, 540, null); ctx.restore();
    const a2 = fade(t, S.k + 0.1, 0.2); T("Korsika: 8.680 km²", CX, 1408, 46, wa(a2), { w: 800 }); }
}
function fMehr(t, lt, S) {   // s04: one dot keeps doubling
  stage(t); const g = Math.min(9, Math.floor(lt / 0.2)), n = 1 << g, fr = clamp((lt - g * 0.2) / 0.16);
  const pos = (i) => { const r = 15.5 * Math.sqrt(i), a = i * 2.39996; return [CX + Math.cos(a) * r, CY + Math.sin(a) * r]; };
  for (let i = 0; i < n; i++) { let [x, y] = pos(i); if (g > 0 && i >= n / 2) { const [px, py] = pos(i - n / 2), u = eout(fr); x = lerp(px, x, u); y = lerp(py, y, u); }
    ctx.fillStyle = YE; circle(x, y, 7); ctx.fill(); }
  const k = 1 + 0.25 * Math.max(0, 1 - fr * 2); T(fmtDE(n), CX, 1480, 64 * k, WH);
  if (t > S.k) { const q = clamp((t - S.k) / 0.5); ctx.save(); ctx.globalAlpha = 0.9 * q; T("?", CX + 300, CY - 260, 170 * backOut(q), YE); ctx.restore(); }
}
function fAcht(t, lt, S) {   // s05: counter up to 8,2 billion + crowd
  stage(t); const u = eout(clamp((t - S.s - 0.1) / (S.k + 0.5 - S.s - 0.1)));
  const v = Math.floor(8.2e9 * u / 1e6) * 1e6 + (u < 1 ? Math.floor(rnd(Math.floor(t * 30)) * 999999) : 0);
  T(fmtDE(v), CX, 930, 92, YE); T("MENSCHEN", CX, 1022, 42, wa(0.85), { w: 800 });
  for (let i = 0; i < 40; i++) { const c = i % 10, r = Math.floor(i / 10), x = 230 + c * 69, y = 1200 + r * 92, a = pop(t, S.s + 0.15 + i * 0.03, 0.25);
    scaled(x, y, a, () => person(0, 0, 80, r === 3 && c > 6 ? YE : WH)); }
}
function fBabys(t, lt, S) {   // s06: stopwatch, 4 babies per second
  stage(t); const sx = CX, sy = 960, R = 165; scaled(sx, sy, pop(t, S.s), () => {
    ring(0, 0, R, 12, WH); ctx.fillStyle = WH; rr(-26, -R - 46, 52, 30, 8); ctx.fill(); wline(0, -R - 16, 0, -R, 12, WH);
    for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; wline(Math.sin(a) * (R - 26), -Math.cos(a) * (R - 26), Math.sin(a) * (R - 12), -Math.cos(a) * (R - 12), 6, wa(0.7)); }
    const a = (lt % 1) * 6.283; ctx.fillStyle = ya(0.25); ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R - 34, -Math.PI / 2, -Math.PI / 2 + a); ctx.closePath(); ctx.fill();
    wline(0, 0, Math.sin(a) * (R - 30), -Math.cos(a) * (R - 30), 10, YE); ctx.fillStyle = YE; circle(0, 0, 14); ctx.fill(); });
  const nb = Math.min(16, Math.max(0, Math.floor((lt - 0.05) / 0.25) + 1));
  for (let i = 0; i < nb; i++) { const c = i % 8, r = Math.floor(i / 8), x = 268 + c * 78, y = 1310 + r * 120; scaled(x, y, pop(t, S.s + 0.05 + i * 0.25, 0.25), () => baby(0, 0, 100, YE)); }
  const a2 = fade(t, S.k + 0.3); ctx.save(); ctx.globalAlpha = a2; T("+4 pro Sekunde", CX, 1500, 52, YE); ctx.restore();
}
function fSterben(t, lt, S) {   // s07: +4 vs −2
  stage(t); const L = 320, R = 760;
  scaled(L, 860, pop(t, S.s), () => T("+4", 0, 0, 110, YE));
  for (let i = 0; i < 4; i++) scaled(L - 70 + (i % 2) * 140, 1110 + Math.floor(i / 2) * 150, pop(t, S.s + 0.08 + i * 0.06), () => baby(0, 0, 120, YE));
  scaled(R, 860, pop(t, S.s + 0.3), () => T("−2", 0, 0, 110, WH));
  const d = fade(t, S.k + 0.05, 0.5);
  for (let i = 0; i < 2; i++) { const x = R - 75 + i * 150, y = 1290 - d * 40; scaled(x, y, pop(t, S.s + 0.35 + i * 0.08), () => { person(0, 0, 230, WH, 1 - d); person(0, 0, 230, WH, d * 0.6, true); }); }
  const a = fade(t, S.k + 0.45); ctx.save(); ctx.globalAlpha = a; T("= +2 pro Sekunde", CX, 1440, 56, WH); ctx.restore();
  wline(CX, 820, CX, 1330, 4, wa(0.25));
}
function fJahr(t, lt, S) {   // s08: +69 million per year
  stage(t); const u = eout(clamp((t - S.s - 0.05) / (S.k + 0.7 - S.s))); const v = Math.floor(69e6 * u);
  T("+" + fmtDE(v), CX, 900, 104, YE);
  const cx = CX, cy = 1240, k = pop(t, S.s + 0.1); scaled(cx, cy, k, () => {
    ctx.strokeStyle = WH; ctx.lineWidth = 10; rr(-150, -130, 300, 280, 26); ctx.stroke(); ctx.fillStyle = WH; rr(-150, -130, 300, 70, [26, 26, 0, 0]); ctx.fill();
    for (const dx of [-80, 80]) { ctx.fillStyle = BG; rr(dx - 10, -150, 20, 50, 10); ctx.fill(); ctx.strokeStyle = WH; ctx.lineWidth = 6; ctx.stroke(); }
    const day = Math.max(1, Math.min(365, Math.floor(365 * eout(clamp(lt / 1.6))))); T(String(day), 0, 50, 110, YE); T("TAG", 0, -96, 34, BG); });
  if (t > S.j) { const q = clamp((t - S.j) / 0.14), kk = lerp(2.4, 1, eout(q)); ctx.save(); ctx.globalAlpha = q; ctx.translate(CX, 1480); ctx.rotate(-0.07); ctx.scale(kk, kk);
    ctx.strokeStyle = YE; ctx.lineWidth = 8; rr(-210, -54, 420, 104, 18); ctx.stroke(); T("PRO JAHR", 0, 0, 62, YE); ctx.restore(); }
}
function fEssen(t, lt, S) {   // s09: bottleneck 1 – food
  stage(t); engDots(1, t, S); badge(1, CX, 900, 96, pop(t, S.s + 0.05, 0.35));
  const k = pop(t, S.k - 0.05, 0.4); scaled(CX, 1250, k, () => { plate(0, 0, 175); cutlery(0, 0, 300, WH); });
  for (let i = 0; i < 3; i++) { const ph = (lt * 0.8 + i / 3) % 1; ctx.strokeStyle = wa(0.4 * (1 - ph) * k); ctx.lineWidth = 6; ctx.beginPath(); const x = CX - 50 + i * 50, y = 1170 - ph * 140; ctx.moveTo(x, y + 60); ctx.bezierCurveTo(x + 20, y + 40, x - 20, y + 20, x, y); ctx.stroke(); }
}
function fHunger(t, lt, S) {   // s10: 8 of 100 people go hungry
  stage(t); engDots(1, t, S); const HU = [13, 27, 34, 48, 52, 66, 79, 91];
  for (let i = 0; i < 100; i++) { const c = i % 10, r = Math.floor(i / 10), x = 250 + c * 64, y = 870 + r * 58, k = pop(t, S.s + 0.04 + (c + r) * 0.035, 0.25);
    const hi = HU.indexOf(i), on = hi >= 0 && t > S.k + 0.1 + hi * 0.09; const kk = on ? 1 + 0.4 * Math.max(0, 1 - (t - S.k - 0.1 - hi * 0.09) / 0.2) : 1;
    scaled(x, y, k * kk, () => person(0, 0, 50, on ? YE : wa(0.75))); }
  const a = fade(t, S.k + 0.9); ctx.save(); ctx.globalAlpha = a; T("8 von 100", CX, 1500, 60, YE); ctx.restore();
}
function fMuell(t, lt, S) {   // s11: one fifth of the food goes into the bin
  stage(t); engDots(1, t, S); const fly = clamp((t - S.k - 0.15) / 0.65);
  for (let i = 0; i < 5; i++) { const x = CX + (i - 2) * 150, y = 940, k = pop(t, S.s + i * 0.07);
    if (i < 4) { scaled(x, y, k, () => plate(0, 0, 60)); continue; }
    const bx = CX + 130, by = 1250, u = eio(fly), px = lerp(x, bx, u), py = lerp(y, by, u) - Math.sin(u * Math.PI) * 260;
    if (fly < 1) scaled(px, py, k * (1 - 0.4 * u), () => { ctx.rotate(u * 5); plate(0, 0, 60, t > S.k ? YE : WH); }); }
  const lid = t > S.k + 0.15 ? (fly < 1 ? 0.5 * Math.sin(fly * Math.PI) : 0.12 * Math.max(0, 1 - (t - S.k - 0.8) / 0.3)) : 0;
  scaled(CX + 130, 1290, pop(t, S.s + 0.2), () => bin(0, 0, 0.95, lid));
  const a = fade(t, S.k + 0.25); ctx.save(); ctx.globalAlpha = a; T("1/5", 280, 1260, 120, YE); T("im Müll", 280, 1360, 44, WH, { w: 800 }); ctx.restore();
}
function fWasser(t, lt, S) {   // s12: bottleneck 2 – water
  stage(t); engDots(2, t, S); badge(2, CX, 900, 96, pop(t, S.s + 0.05, 0.35));
  for (let k = 0; k < 3; k++) { const t0 = S.s + 0.2 + k * 0.55, u = clamp((t - t0) / 0.45); if (t < t0) continue;
    if (u < 1) { ctx.fillStyle = WH; dropPath(CX, lerp(1010, 1330, u * u), 34); ctx.fill(); }
    else { const q = clamp((t - t0 - 0.45) / 0.9); if (q < 1) { ctx.strokeStyle = wa(0.8 * (1 - q)); ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(CX, 1370, 40 + q * 260, 12 + q * 60, 0, 0, 7); ctx.stroke(); } } }
  const k2 = pop(t, S.k - 0.05, 0.4); scaled(CX, 1240, k2, () => { ctx.fillStyle = ya(0.9); dropPath(0, 0, 150); ctx.fill(); ctx.fillStyle = wa(0.5); ctx.beginPath(); ctx.ellipse(-46, 20, 16, 34, 0.3, 0, 7); ctx.fill(); });
}
function fTrink(t, lt, S) {   // s13: one in four has no safe drinking water
  stage(t); engDots(2, t, S); const on = t > S.k;
  for (let i = 0; i < 4; i++) { const x = CX + (i - 1.5) * 170, k = pop(t, S.s + 0.05 + i * 0.1), last = i === 3 && on;
    const kk = last ? 1 + 0.25 * Math.max(0, 1 - (t - S.k) / 0.25) : 1;
    scaled(x, 1360, k * kk, () => person(0, 0, 300, last ? YE : WH));
    scaled(x, 920, k, () => { ctx.fillStyle = last ? YE : WH; dropPath(0, 0, 58); ctx.fill();
      if (last) { const q = clamp((t - S.k - 0.1) / 0.2); ctx.strokeStyle = BG; ctx.lineWidth = 12; ctx.lineCap = "round"; wline(-40, -40, -40 + 80 * q, -40 + 80 * q, 12, BG); if (q > 0.5) wline(40, -40, 40 - 80 * (q - 0.5) * 2, -40 + 80 * (q - 0.5) * 2, 12, BG); } }); }
  const a = fade(t, S.k + 0.35) * (1 - fade(t, S.w + 0.3, 0.2)), a2 = fade(t, S.w + 0.4, 0.25);
  ctx.save(); ctx.globalAlpha = a; T("1 von 4", CX, 1480, 60, YE); ctx.restore();
  if (a2 > 0) scaled(CX, 1480, a2 * backOut(a2), () => T("= 2,1 Mrd. Menschen", 0, 0, 54, WH));
}
function fErde(t, lt, S) {   // s14: bottleneck 3 – the earth itself
  stage(t); engDots(3, t, S); badge(3, CX, 880, 90, pop(t, S.s + 0.05, 0.35));
  scaled(CX, 1255, pop(t, S.k - 0.1, 0.45), () => globe(0, 0, 230, lt * 0.9, { dots: 160 }));
}
function fErden(t, lt, S) {   // s15: we use 1.7 earths
  stage(t); engDots(3, t, S); const x1 = 330, x2 = 730, y = 1080, r = 165;
  scaled(x1, y, pop(t, S.s + 0.05), () => globe(0, 0, r, lt * 0.8));
  const w = 0.7 * eout(clamp((t - S.k + 0.05) / 0.6));
  if (t > S.k - 0.2) { ctx.save(); ctx.setLineDash([16, 14]); ring(x2, y, r, 4, wa(0.45)); ctx.setLineDash([]); ctx.beginPath(); ctx.rect(x2 - r - 4, y - r - 4, 2 * (r + 4) * w, 2 * r + 8); ctx.clip(); globe(x2, y, r, lt * 0.8, { edge: YE }); ctx.restore(); }
  T("1", x1, 1300, 64, WH); if (w > 0) T("0," + Math.round(w * 10), x2, 1300, 64, YE);
  const a = fade(t, S.k + 0.5); ctx.save(); ctx.globalAlpha = a; T("= 1,7 Erden", CX, 1450, 72, YE); ctx.restore();
}
function fJuli(t, lt, S) {   // s16: the year's nature budget is used up on 30 July
  stage(t); engDots(3, t, S); const P = 211 / 365, u = P * eio(clamp((t - S.s - 0.1) / (S.k + 0.15 - S.s - 0.1)));
  // battery = nature budget, drains while the year fills
  const bw = 300, bh = 130, bx = CX - bw / 2, by = 840; ctx.strokeStyle = WH; ctx.lineWidth = 9; rr(bx, by, bw, bh, 20); ctx.stroke(); ctx.fillStyle = WH; rr(bx + bw + 6, by + 40, 18, 50, 6); ctx.fill();
  const lvl = 1 - u / P; if (lvl > 0.005) { ctx.fillStyle = lvl < 0.25 ? ya(0.6 + 0.4 * Math.abs(Math.sin(t * 14))) : YE; rr(bx + 12, by + 12, (bw - 24) * lvl, bh - 24, 10); ctx.fill(); }
  T("NATUR-BUDGET", CX, 1010, 34, wa(0.8), { w: 800 });
  const X0 = 120, X1 = 900, Y = 1170, BH = 90, MW = (X1 - X0) / 12, M = "JFMAMJJASOND";
  for (let m = 0; m < 12; m++) { T(M[m], X0 + MW * (m + 0.5), Y - 40, 32, wa(0.75), { w: 800 }); ctx.strokeStyle = wa(0.5); ctx.lineWidth = 3; ctx.strokeRect(X0 + MW * m, Y, MW, BH); }
  ctx.fillStyle = YE; ctx.fillRect(X0, Y, (X1 - X0) * u, BH);
  const xe = X0 + (X1 - X0) * u; wline(xe, Y - 14, xe, Y + BH + 14, 6, YE);
  if (t > S.k + 0.1) { const a = fade(t, S.k + 0.1, 0.2); ctx.save(); ctx.globalAlpha = a; T("30. Juli", xe, Y + BH + 60, 50, YE);
    ctx.beginPath(); ctx.rect(xe, Y, X1 - xe, BH); ctx.clip(); ctx.strokeStyle = wa(0.55); ctx.lineWidth = 6; for (let k = -10; k < 30; k++) wline(xe + k * 26 - 20, Y + BH + 10, xe + k * 26 + 70, Y - 10, 6, wa(0.55)); ctx.restore();
    const a2 = fade(t, S.k + 0.6); ctx.save(); ctx.globalAlpha = a2; T("ab hier: auf Pump", (xe + X1) / 2, 1440, 44, WH, { w: 800 }); ctx.restore(); }
}
// ---- population chart (UN World Population Prospects 2024, medium variant; rounded)
const POP = [[1950, 2.5], [1960, 3.02], [1970, 3.69], [1980, 4.44], [1990, 5.31], [2000, 6.15], [2010, 6.99], [2020, 7.84], [2024, 8.16], [2030, 8.55], [2040, 9.19], [2050, 9.66],
  [2060, 9.98], [2070, 10.18], [2080, 10.29], [2084, 10.3], [2090, 10.28], [2100, 10.18]];
function popAt(y) { for (let i = 1; i < POP.length; i++) if (y <= POP[i][0]) { const [a, pa] = POP[i - 1], [b, pb] = POP[i]; return lerp(pa, pb, (y - a) / (b - a)); } return POP[POP.length - 1][1]; }
function chart(t, o) {   // o: yr0, yr1, p0, p1, upto, a
  const X0 = 150, X1 = 880, Y0 = 1430, Y1 = 860, X = (y) => X0 + (y - o.yr0) / (o.yr1 - o.yr0) * (X1 - X0), Yp = (p) => Y0 - (p - o.p0) / (o.p1 - o.p0) * (Y0 - Y1);
  ctx.save(); ctx.globalAlpha *= o.a ?? 1;
  wline(X0, Y0, X1 + 20, Y0, 4, wa(0.6)); wline(X0, Y0, X0, Y1 - 30, 4, wa(0.6));
  for (const yr of o.ticks) { const x = X(yr); if (x < X0 - 1 || x > X1 + 1) continue; wline(x, Y0, x, Y0 + 14, 4, wa(0.6)); T(String(yr), x, Y0 + 46, 30, wa(0.8), { w: 800 }); }
  ctx.save(); ctx.beginPath(); ctx.rect(X0 - 10, Y1 - 120, X1 - X0 + 40, Y0 - Y1 + 130); ctx.clip();
  const seg = (a, b, dash) => { ctx.beginPath(); let first = true; for (let y = a; y <= b + 0.001; y += 0.5) { const x = X(y), yy = Yp(popAt(y)); if (first) { ctx.moveTo(x, yy); first = false; } else ctx.lineTo(x, yy); }
    ctx.strokeStyle = YE; ctx.lineWidth = 9; ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.setLineDash(dash); ctx.stroke(); ctx.setLineDash([]); };
  const up = o.upto; seg(Math.max(1950, o.yr0), Math.min(up, 2024), []); if (up > 2024) seg(Math.max(2024, o.yr0), up, [22, 16]);
  ctx.restore();
  if (up >= 2024 && X(2024) >= X0) { ctx.fillStyle = WH; circle(X(2024), Yp(8.16), 11); ctx.fill(); if (o.today !== false) T("heute: 8,2 Mrd.", X(2024) + 20, Yp(8.16) + 54, 32, WH, { w: 800, align: "left" }); }
  if (up >= 2084) { const x = X(2084), y = Yp(10.3); ctx.fillStyle = YE; circle(x, y, 15); ctx.fill(); T("10,3 Mrd.", Math.min(x, 760), y - 56, 52, YE); }
  if (up >= 2100 && o.end) { const x = X(2100), y = Yp(10.18); ctx.fillStyle = WH; circle(x, y, 12); ctx.fill(); T("10,2 Mrd.", x - 40, y + 60, 42, WH); }
  ctx.restore(); return { X, Yp };
}
function fKurve(t, lt, S) {   // s17: the curve climbs to the peak in the mid 2080s
  stage(t); const u = eio(clamp((t - S.s) / (S.k + 0.25 - S.s)));
  const { X, Yp } = chart(t, { yr0: 1950, yr1: 2100, p0: 0, p1: 11, upto: lerp(1950, 2084, u), ticks: [1950, 2024, 2084], today: u > 0.6 });
  if (t > S.k + 0.25) { const q = ((t - S.k - 0.25) / 0.9) % 1; ring(X(2084), Yp(10.3), 18 + q * 70, 5, ya(0.7 * (1 - q))); }
  const a = fade(t, S.k + 0.95, 0.3); if (a > 0) { const x = X(2024) - 70, y0 = Yp(8.16), y1 = Yp(10.3); ctx.save(); ctx.globalAlpha = a;
    wline(x, y0 - 10, x, y1 + 30, 6, WH); poly([[x - 18, y1 + 34], [x + 18, y1 + 34], [x, y1 + 4]]); ctx.fillStyle = WH; ctx.fill(); T("+2,1 Mrd.", x - 16, (y0 + y1) / 2 - 4, 40, WH, { align: "right" }); ctx.restore(); }
}
function fFrage(t, lt, S) {   // s18: "Und dann passiert etwas Überraschendes."
  stage(t); chart(t, { yr0: 1950, yr1: 2100, p0: 0, p1: 11, upto: 2084, ticks: [1950, 2024, 2084], a: 0.22, today: false });
  const k = backOut(clamp(lt / 0.35)) * (1 + 0.05 * Math.sin(lt * 9));
  for (let i = 0; i < 3; i++) { const q = ((lt * 0.9) + i / 3) % 1; ring(CX, 1120, 150 + q * 330, 6, ya(0.5 * (1 - q))); }
  scaled(CX, 1130, k, () => T("?", 0, 0, 380, YE));
}
function fSchrumpf(t, lt, S) {   // s19: zoom into the peak – the curve bends down
  stage(t); const z = eio(clamp((lt - 0.05) / 0.7)), d = clamp((t - S.k + 0.1) / 0.9);
  const o = { yr0: lerp(1950, 2040, z), yr1: 2100, p0: lerp(0, 9.4, z), p1: lerp(11, 10.55, z), upto: lerp(2084, 2100, d), ticks: [2050, 2084, 2100], today: false, end: d >= 1 };
  const { X, Yp } = chart(t, o);
  if (d > 0.3) { const a = clamp((d - 0.3) / 0.3), x = X(2094), y = Yp(popAt(2094)) + 120 + 16 * Math.sin(t * 8); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = YE;
    poly([[x - 26, y - 90], [x + 26, y - 90], [x + 26, y], [x + 60, y], [x, y + 70], [x - 60, y], [x - 26, y]]); ctx.fill(); ctx.restore(); }
}
function fKinder(t, lt, S) {   // s20: 2.3 children today vs 3.3 in 1990
  stage(t);
  const row = (y, n, col, lab, val, t0) => { const k = pop(t, t0, 0.3); if (k <= 0) return;
    scaled(190, y - 70, k, () => { T(lab, 0, -40, 40, WH, { w: 800 }); T(val, 0, 40, 96, col); });
    for (let i = 0; i < 4; i++) { const x = 380 + i * 135, full = i < Math.floor(n), part = n - Math.floor(n), k2 = pop(t, t0 + 0.1 + i * 0.1, 0.3);
      if (full) scaled(x, y, k2, () => person(0, 0, 190, col));
      else if (i === Math.floor(n)) scaled(x, y, k2, () => { person(0, 0, 190, col, 0.18); ctx.save(); ctx.beginPath(); ctx.rect(-80, -190 * part, 160, 190 * part + 6); ctx.clip(); person(0, 0, 190, col); ctx.restore(); }); } };
  row(1080, 2.3, YE, "heute", "2,3", S.s + 0.05);
  row(1420, 3.3, WH, "1990", "3,3", S.b - 0.1);
  wline(110, 1180, 920, 1180, 3, wa(0.2 * fade(t, S.b - 0.1)));
}
function fZahl(t, lt, S) {   // s21: the number is not the problem
  stage(t); const st = eio(clamp((t - S.k - 0.05) / 0.3)), k = pop(t, S.s + 0.03, 0.3);
  scaled(CX, 1080, k, () => { ctx.globalAlpha = 1 - 0.5 * st; T("10.300.000.000", 0, 0, 92, WH); });
  T("MENSCHEN", CX, 1180, 40, wa(0.7 * k), { w: 800 });
  if (st > 0) { ctx.save(); ctx.translate(CX, 1080); ctx.rotate(-0.06); wline(-420, 0, -420 + 840 * st, 0, 16, YE); ctx.restore(); }
  const a = fade(t, S.k + 0.4); if (a > 0) { ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = WH; ctx.lineWidth = 6; rr(CX - 320, 1330, 640, 110, 55); ctx.stroke(); T("nicht das Hauptproblem", CX, 1386, 44, WH); ctx.restore(); }
}
function fTeilen(t, lt, S) {   // s22: how we consume and share
  stage(t); const n = 8, R = 330, cx = CX, cy = 1120, out = eio(clamp((t - S.k - 0.05) / 0.6)), bite = clamp((t - S.v) / 0.25);
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i + 0.5) / n * 6.283; scaled(cx + Math.cos(a) * R, cy + Math.sin(a) * R + 80, pop(t, S.s + 0.05 + i * 0.05), () => person(0, 0, 130, WH)); }
  const kr = 1 - 0.12 * Math.sin(Math.PI * bite);
  for (let i = 0; i < n; i++) { const a0 = -Math.PI / 2 + i / n * 6.283, a1 = a0 + 6.283 / n, am = (a0 + a1) / 2, d = out * 175;
    ctx.save(); ctx.translate(cx + Math.cos(am) * d, cy + Math.sin(am) * d); ctx.scale(kr * (1 - 0.35 * out), kr * (1 - 0.35 * out));
    ctx.fillStyle = YE; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 170, a0, a1); ctx.closePath(); ctx.fill(); ctx.strokeStyle = BG; ctx.lineWidth = 8; ctx.stroke(); ctx.restore(); }
}
function fVoll(t, lt, S) {   // s23: share it with someone who thinks the earth is full
  stage(t); const k = pop(t, S.s + 0.02, 0.35); scaled(CX, 1110, k, () => globe(0, 0, 255, lt * 0.9, { dots: Math.min(320, Math.floor(lt * 220)) }));
  if (t > S.k + 0.05) { const q = clamp((t - S.k - 0.05) / 0.14), kk = lerp(2.6, 1, eout(q)); ctx.save(); ctx.globalAlpha = q; ctx.translate(CX, 1110); ctx.rotate(-0.16); ctx.scale(kk, kk);
    ctx.fillStyle = BG; rr(-260, -95, 520, 190, 24); ctx.fill(); ctx.strokeStyle = YE; ctx.lineWidth = 14; rr(-260, -95, 520, 190, 24); ctx.stroke(); T("VOLL?", 0, 6, 150, YE); ctx.restore(); }
  const a = fade(t, S.k + 0.6); if (a > 0) { const bx = 830 + 18 * Math.sin(t * 7); ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = WH;
    poly([[bx - 120, 1440], [bx - 20, 1440], [bx - 20, 1400], [bx + 60, 1470], [bx - 20, 1540], [bx - 20, 1500], [bx - 120, 1500]]); ctx.fill(); T("teilen", bx - 60, 1380, 36, WH, { w: 800 }); ctx.restore(); }
}
const DRAW = { island: fIsland, korsika: fKorsika, mehr: fMehr, acht: fAcht, babys: fBabys, sterben: fSterben, jahr: fJahr, essen: fEssen, hunger: fHunger, muell: fMuell,
  wasser: fWasser, trink: fTrink, erde: fErde, erden: fErden, juli: fJuli, kurve: fKurve, frage: fFrage, schrumpf: fSchrumpf, kinder: fKinder, zahl: fZahl, teilen: fTeilen, voll: fVoll };

// ---------------------------------------------------------------- the sentence block at the top (rule 3): big, word by word, key word in yellow
const SB = { top: 250, bot: 650, maxW: 930, lh: 1.12 }, sbCache = {};
function layoutSent(i) {
  if (sbCache[i]) return sbCache[i];
  const S = SENT[i];
  const lay = (size) => { ctx.font = MS(size, 900); const sp = ctx.measureText(" ").width + size * 0.1, tw = S.toks.map((w) => ctx.measureText(w).width), lines = []; let cur = [], w = 0;
    for (let k = 0; k < S.toks.length; k++) { if (cur.length && w + sp + tw[k] > SB.maxW) { lines.push({ ks: cur, w }); cur = []; w = 0; } w += (cur.length ? sp : 0) + tw[k]; cur.push(k); }
    lines.push({ ks: cur, w }); return { size, lines, sp, tw }; };
  const fits = (L, n) => L.lines.length <= n && L.lines.length * L.size * SB.lh <= SB.bot - SB.top;
  let L = null; for (let size = 104; size >= 72 && !L; size -= 4) { const c = lay(size); if (fits(c, 3)) L = c; }   // biggest size with <= 3 lines
  for (let size = 84; size >= 56 && !L; size -= 4) { const c = lay(size); if (fits(c, 4)) L = c; }                  // else 4 lines
  return (sbCache[i] = L || lay(56));
}
function coverTitle() {   // thumbnail / frame 0: <= 5 words, same font, same three colours
  const g = ctx.createLinearGradient(0, 120, 0, 760); g.addColorStop(0, ba(0.92)); g.addColorStop(1, ba(0)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 760);
  T("ALLE MENSCHEN", 540, 320, 100, WH); T("AUF 1 INSEL?", 540, 455, 124, YE);
  ctx.font = MS(124, 900); const w = ctx.measureText("AUF 1 INSEL?").width; ctx.fillStyle = YE; ctx.fillRect(540 - w / 2, 528, w, 12);
}
function hudSpot(t) {
  if (SPOTK.cover) { coverTitle(); return; }
  const si = sceneAt(t), S = SCENES[si], i = S.si, L = layoutSent(i), Z = SENT[i];
  const u = si === 0 ? 1 : eout(clamp((t - S.s) / 0.22)), dy = 34 * (1 - u), size = L.size, H = L.lines.length * size * SB.lh, y0 = (SB.top + SB.bot) / 2 - H / 2 + size * 0.5 + dy;
  ctx.save(); ctx.globalAlpha = u; ctx.font = MS(size, 900); ctx.textBaseline = "middle"; ctx.textAlign = "left";
  L.lines.forEach((ln, r) => { let x = 540 - ln.w / 2; const y = y0 + r * size * SB.lh;
    for (const k of ln.ks) { const wt = Z.wt[k], said = !S.dim && t >= wt - 0.04, age = t - wt, key = Z.key[k];
      const pk = said && age < 0.18 ? 1 + Math.min(key ? 0.16 : 0.08, 0.5 * L.sp / L.tw[k]) * (1 - age / 0.18) : 1;   // pop, but never into the neighbours
      ctx.save(); ctx.translate(x + L.tw[k] / 2, y); ctx.scale(pk, pk); ctx.fillStyle = key ? (said ? YE : ya(0.3)) : (said ? WH : wa(0.3)); ctx.fillText(Z.toks[k], -L.tw[k] / 2, 0);
      if (key && said) { const q = eout(clamp(age / 0.25)); ctx.fillStyle = YE; ctx.fillRect(-L.tw[k] / 2, size * 0.5, L.tw[k] * q, size * 0.08); }
      ctx.restore(); x += L.tw[k] + L.sp; } });
  ctx.restore();
}
