
// ---------------------------------------------------------------- Folge 23 "100 Tage im Bunker": the bunker set + shots, film space 1920×1080
const LAMP = { x: 900, y: 204 };
function swingAt(t) { let a = 0; for (const [q0, amp] of QUAKES) { const d = t - q0; if (d >= 0 && d < 7) a += amp * 0.55 * Math.exp(-d / 1.9) * Math.sin(2 * Math.PI * d / 1.35); } return a; }
function dust(t) {   // plaster dust from the ceiling after every hit
  for (const [q0, amp] of QUAKES) { const d = t - q0; if (d < 0 || d > 2.4 || amp < 0.3) continue; const n = Math.floor(60 * amp);
    for (let i = 0; i < n; i++) { const x = -200 + rnd(i * 7 + q0 * 100) * 2300, v = 0.5 + rnd(i * 3 + 1), y = 130 + d * d * 260 * v + d * 120; ctx.fillStyle = `rgba(215,210,198,${0.75 * (1 - d / 2.4)})`; ctx.fillRect(x + Math.sin(d * 3 + i) * 12, y, 4 + 4 * rnd(i), 4 + 4 * rnd(i)); } }
}
const CON = "#45556C", CON2 = "#2C394C", FLOOR = "#2B3647", CHALK = "#E6EBF2";
function lampAt(t, S) {   // 1 = ceiling lamp on
  if (S.cut != null && t >= S.cut) { const d = t - S.cut; return d < 0.45 ? (rnd(Math.floor(t * 22)) > 0.45 ? 0.9 : 0.15) : 0; }
  return S.light === "red" || S.light === "dark" ? 0 : 1;
}
function redAt(t, S) { if (S.cut != null) return clamp((t - S.cut - 0.7) / 0.5); return S.light === "red" ? 1 : 0; }
function torchBeam(x, y, ang, len = 1150, spread = 0.27, a = 1) {   // v3: cold flashlight cone like the reference (soft edge, core, hotspot, flare)
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (const [sp, al] of [[spread, 0.34], [spread * 0.55, 0.22], [spread * 0.25, 0.18]]) { const g = ctx.createRadialGradient(x, y, 8, x, y, len); g.addColorStop(0, `rgba(232,240,255,${al * a})`); g.addColorStop(0.65, `rgba(232,240,255,${al * 0.35 * a})`); g.addColorStop(1, "rgba(232,240,255,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, len, ang - sp, ang + sp); ctx.closePath(); ctx.fill(); }
  glow(x + Math.cos(ang) * len * 0.72, y + Math.sin(ang) * len * 0.72, len * 0.24, 0.3 * a, "232,240,255"); glow(x, y, 70, 0.9 * a, "255,255,255");
  for (let i = 0; i < 26; i++) { const u = rnd(i * 5), d = 80 + u * len * 0.8, off = (rnd(i * 7) - 0.5) * spread * 1.4, ph = Math.sin(i + (ctx.__t || 0) * 0.8) * 6; ctx.fillStyle = `rgba(240,246,255,${0.35 * a * (1 - u)})`; ctx.fillRect(x + Math.cos(ang + off) * d + ph, y + Math.sin(ang + off) * d, 3, 3); }
  ctx.restore();
}
function lighting(t, S) {   // v3: cold night ambience; the red beacon is only an accent; flashlight beams are the key light
  const L = lampAt(t, S), R = redAt(t, S); ctx.__t = t;
  ctx.fillStyle = `rgba(3,7,16,${0.62 * (1 - L)})`; ctx.fillRect(-420, -560, 2760, 2200);
  if (R > 0) { const p = 0.78 + 0.22 * Math.sin(t * 3.2); glow(S.rx ?? 1500, S.ry ?? 175, 700, 0.2 * R * p, "255,50,40"); }
  if (L > 0) glow(S.lx ?? LAMP.x, S.ly ?? LAMP.y, 1150, 0.17 * L, "255,226,170");
  const tor = S.torchFn ? S.torchFn(t) : S.torch; if (tor) torchBeam(tor[0], tor[1], tor[2], tor[3] || 1150, tor[4] || 0.27, R > 0 || L < 0.5 ? 1 : 0.5);
}
function tally(x, y, n, s = 1, fresh = 0, per = 6) {   // chalk strokes in groups of five, six groups per row
  ctx.save(); ctx.strokeStyle = CHALK; ctx.lineCap = "round"; ctx.lineWidth = 5 * s;
  for (let i = 0; i < n; i++) { const g = Math.floor(i / 5), r = i % 5, row = Math.floor(g / per), gx = x + (g % per) * 92 * s, gy = y + row * 88 * s, j = (rnd(i * 7) - 0.5) * 5 * s;
    ctx.globalAlpha = i >= n - fresh ? 1 : 0.82; ctx.beginPath();
    if (r < 4) { ctx.moveTo(gx + r * 15 * s + j, gy); ctx.lineTo(gx + r * 15 * s - j, gy + 62 * s); } else { ctx.moveTo(gx - 8 * s, gy + 50 * s); ctx.lineTo(gx + 58 * s, gy + 10 * s); }
    ctx.stroke(); }
  ctx.restore();
}
function roach(x, y, s, ang, ph, o = {}) {   // Kevin (v3: segmented shell, sheen, jointed legs)
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s); ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.beginPath(); ctx.ellipse(-2, 10, 40, 12, 0, 0, 7); ctx.fill();
  for (let k = 0; k < 3; k++) for (const sd of [-1, 1]) { const a = Math.sin(ph + k * 2.1 + (sd > 0 ? Math.PI : 0)) * 0.35, bx = -14 + k * 14; ctx.strokeStyle = "#1A0F08"; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(bx, sd * 8); ctx.lineTo(bx + 6 + a * 12, sd * 22); ctx.lineTo(bx - 2 + a * 18, sd * 34); ctx.stroke(); ctx.strokeStyle = "#6B4024"; ctx.lineWidth = 1.4; ctx.stroke(); }
  for (const sd of [-1, 1]) { const w = Math.sin(ph * 0.7 + sd) * 0.25; ctx.strokeStyle = "#1A0F08"; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(26, sd * 4); ctx.quadraticCurveTo(54, sd * (14 + w * 30), 78, sd * (6 + w * 50)); ctx.stroke(); }
  const g = ctx.createLinearGradient(0, -16, 0, 16); g.addColorStop(0, "#9A5A30"); g.addColorStop(0.5, "#6E3C1E"); g.addColorStop(1, "#3E200F");
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(-4, 0, 31, 16, 0, 0, 7); ctx.fill(); ctx.strokeStyle = "#140A05"; ctx.lineWidth = 2.8; ctx.stroke();
  line(-34, 0, 18, 0, 1.6, "rgba(20,10,4,.75)"); for (const k of [-16, -4, 8]) { ctx.beginPath(); ctx.arc(k, 0, 15, -0.9, 0.9); ctx.strokeStyle = "rgba(20,10,4,.35)"; ctx.lineWidth = 1.2; ctx.stroke(); }
  ctx.fillStyle = "#4A2614"; ctx.beginPath(); ctx.ellipse(26, 0, 11, 10, 0, 0, 7); ctx.fill(); ctx.strokeStyle = "#140A05"; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = "rgba(255,235,210,.45)"; ctx.beginPath(); ctx.ellipse(-10, -7, 15, 4, -0.15, 0, 7); ctx.fill(); ctx.fillStyle = "rgba(255,235,210,.25)"; ctx.beginPath(); ctx.ellipse(22, -4, 5, 2, 0, 0, 7); ctx.fill();
  if (o.eyes) { ctx.fillStyle = "#FFF"; for (const sd of [-1, 1]) { circle(31, sd * 4.5, 3.8); ctx.fill(); ctx.strokeStyle = "#140A05"; ctx.lineWidth = 1; ctx.stroke(); } ctx.fillStyle = "#000"; for (const sd of [-1, 1]) { circle(32.5, sd * 4.5, 1.8); ctx.fill(); } }
  if (o.shades) { ctx.fillStyle = "#07090D"; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(32, sd * 5.5, 5.5, 4.6, 0, 0, 7); ctx.fill(); } line(32, -1.5, 32, 1.5, 1.6, "#07090D"); ctx.fillStyle = "rgba(255,255,255,.75)"; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(30.5, sd * 5.5 - 1.6, 1.8, 1.0, -0.4, 0, 7); ctx.fill(); } }
  if (o.eyes && o.lids) { ctx.fillStyle = "#4A2614"; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(31, sd * 4.5, 4.3, -Math.PI / 2, Math.PI / 2); ctx.closePath(); ctx.globalAlpha = o.lids; ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = "#140A05"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(31, sd * 4.5 - 4.3); ctx.lineTo(31, sd * 4.5 + 4.3); ctx.stroke(); } }   // annoyed half-closed lids
  ctx.restore();
}
function bunkBed() {   // v3: steel frame with highlights, mattress folds, blankets
  for (const x of [60, 500]) { rbox(x, 470, 26, 430, 6, "#4B586A", 4); line(x + 7, 480, x + 7, 890, 3, "rgba(200,215,235,.25)"); }
  for (const y of [560, 760]) { rbox(70, y, 450, 34, 8, "#4B586A", 4); line(80, y + 8, 510, y + 8, 2, "rgba(200,215,235,.25)");
    const mg = ctx.createLinearGradient(0, y - 40, 0, y); mg.addColorStop(0, "#6E86AE"); mg.addColorStop(1, "#435877"); rr(86, y - 36, 418, 38, 14); ctx.fillStyle = mg; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
    for (const k of [180, 300, 420]) { ctx.beginPath(); ctx.moveTo(k, y - 34); ctx.quadraticCurveTo(k + 14, y - 18, k - 6, y); ctx.strokeStyle = "rgba(15,22,36,.55)"; ctx.lineWidth = 2.5; ctx.stroke(); }
    rbox(96, y - 56, 112, 32, 12, "#C9D3E2", 3); line(110, y - 44, 190, y - 44, 2, "rgba(60,75,100,.4)"); }
  for (let k = 0; k < 4; k++) line(520, 590 + k * 45, 560, 590 + k * 45, 5, "#2A3444"); line(560, 560, 560, 900, 6, "#2A3444");
}
function shelves(t) {   // v3: steel rack, labelled cans, translucent bottles
  const w = resAt(t, "water"), f = resAt(t, "food"), q = quakeAt(t), fr = Math.floor(t * 40);
  rbox(600, 280, 360, 620, 6, "#334052", 4); ctx.fillStyle = "rgba(0,0,0,.28)"; ctx.fillRect(606, 286, 348, 608); for (const x of [606, 944]) rbox(x - 6, 280, 16, 620, 4, "#55657C", 3);
  for (let j = 0; j < 4; j++) { const y = 420 + j * 160; rbox(600, y, 360, 18, 4, "#6A7C96", 3); line(604, y + 4, 956, y + 4, 2, "rgba(230,240,255,.35)");
    const n = j < 2 ? Math.round(clamp(w * 2 - (1 - j)) * 7) : Math.round(clamp(f * 2 - (3 - j)) * 6);
    for (let i = 0; i < n; i++) { const jx = hash(fr + i * 13 + j * 7) * 7 * q, jy = -Math.abs(hash(fr * 3 + i + j * 5)) * 9 * q; ctx.save(); ctx.translate(jx, jy);
      if (j < 2) { const x = 622 + i * 46; rr(x, y - 104, 34, 104, 10); const bg = ctx.createLinearGradient(x, 0, x + 34, 0); bg.addColorStop(0, "rgba(150,200,245,.85)"); bg.addColorStop(1, "rgba(80,130,190,.85)"); ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); line(x + 8, y - 92, x + 8, y - 20, 3, "rgba(255,255,255,.55)"); rbox(x + 9, y - 118, 16, 16, 4, "#2E64B8", 2); }
      else { const x = 624 + i * 54; rr(x, y - 66, 44, 66, 6); const cg = ctx.createLinearGradient(x, 0, x + 44, 0); cg.addColorStop(0, "#C9D1DC"); cg.addColorStop(0.5, "#EEF2F7"); cg.addColorStop(1, "#8C97A6"); ctx.fillStyle = cg; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = j === 2 ? "#C9783A" : "#B24A35"; ctx.fillRect(x + 1, y - 50, 42, 28); line(x + 1, y - 58, x + 43, y - 58, 2, "rgba(60,70,85,.6)"); } ctx.restore(); } }
}
function radioBox(x, y, s, on, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); line(150, 0, 210, -120, 5, INK); rr(0, 0, 220, 120, 14); const g = ctx.createLinearGradient(0, 0, 0, 120); g.addColorStop(0, "#4F5E74"); g.addColorStop(1, "#2C3647"); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
  line(10, 8, 210, 8, 2, "rgba(220,235,255,.3)"); ctx.fillStyle = "#18202C"; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { circle(30 + i * 18, 34 + j * 18, 5); ctx.fill(); }
  rbox(118, 24, 84, 38, 6, on ? "#E9C46A" : "#3E4252", 3); if (on) glow(160, 43, 90, 0.45, "255,210,110");
  for (const kx of [140, 182]) { ctx.fillStyle = "#11161F"; circle(kx, 92, 12); ctx.fill(); ctx.fillStyle = "rgba(220,235,255,.35)"; circle(kx - 3, 88, 4); ctx.fill(); } ctx.restore();
}
function tableSet(t, S) { rbox(1000, 716, 310, 22, 4, "#8A6E52", 4); line(1030, 738, 1030, 900, 8, "#6B5540"); line(1280, 738, 1280, 900, 8, "#6B5540"); radioBox(1040, 596, 1.0, S.radio, t); rbox(1250, 660, 40, 56, 6, "#B9BFC2", 3); }
function filterUnit(t, S) {
  line(1400, 154, 1400, 380, 26, "#7C837D"); line(1400, 154, 1400, 380, 18, "#9AA19A");
  rbox(1330, 380, 150, 330, 10, "#6B7570", 4); ctx.fillStyle = "#2B302E"; circle(1405, 470, 54); ctx.fill();
  const spin = S.fanA != null ? S.fanA(t) : (lampAt(t, S) > 0.5 ? t * 14 : 0); ctx.save(); ctx.translate(1405, 470); ctx.rotate(spin); ctx.fillStyle = "#9AA19A"; for (let k = 0; k < 4; k++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.ellipse(0, -24, 10, 24, 0.3, 0, 7); ctx.fill(); } ctx.restore();
  ctx.strokeStyle = OUT; ctx.lineWidth = 3; for (let k = -2; k <= 2; k++) line(1355, 470 + k * 18, 1455, 470 + k * 18, 2, "rgba(20,24,22,.7)");
  rbox(1345, 560, 120, 60, 6, "#535D58", 3); ctx.fillStyle = "#E8C547"; ctx.font = MS(20, 900); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("LÜFTUNG", 1405, 590);
  const ca = S.crankA != null ? S.crankA(t) : 0; ctx.save(); ctx.translate(1490, 660); ctx.fillStyle = "#3E4743"; circle(0, 0, 26); ctx.fill(); ctx.rotate(ca); line(0, 0, 0, 46, 9, "#2B302E"); line(0, 46, 22, 46, 12, "#C9573E"); ctx.restore();
}
function blastDoor(cx, cy, r, t, S, o = {}) {   // v3: heavy round blast door – bolted frame, worn paint, rust streaks, 3D hand wheel, hinges
  const open = o.open || 0, sh = o.shake || 0;
  ctx.save(); ctx.translate(sh * (rnd(Math.floor(t * 60)) - 0.5) * 18, sh * (rnd(Math.floor(t * 60) + 9) - 0.5) * 8);
  const fg = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.2, cx, cy, r * 1.2); fg.addColorStop(0, "#4A586C"); fg.addColorStop(1, "#1E2633"); ctx.fillStyle = fg; circle(cx, cy, r * 1.18); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
  ctx.fillStyle = "#11161F"; for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2; circle(cx + Math.cos(a) * r * 1.09, cy + Math.sin(a) * r * 1.09, r * 0.022); ctx.fill(); }
  for (const k of [-1, 1]) rbox(cx - r * 1.2, cy + k * r * 0.55 - r * 0.12, r * 0.18, r * 0.24, 6, "#2E3848", 4);
  if (open > 0 && o.night) {   // Teil 2: the night outside behind the open door – stairs going up, ash drifting in
    const g = ctx.createRadialGradient(cx, cy - r * 0.4, 10, cx, cy, r * 1.1); g.addColorStop(0, "#2E3F5C"); g.addColorStop(1, "#0A0F1A"); ctx.fillStyle = g; circle(cx, cy, r * 1.02); ctx.fill();
    ctx.save(); circle(cx, cy, r * 1.02); ctx.clip(); for (let k = 0; k < 7; k++) { const y = cy + r * 0.95 - k * r * 0.2, w = r * (1.3 - k * 0.1); rbox(cx - w / 2, y, w, r * 0.07, 4, "#3A475C", 3); line(cx - w / 2, y + 3, cx + w / 2, y + 3, 3, "rgba(200,215,240,.25)"); }
    for (let i = 0; i < 30; i++) { const ph = (t * 0.07 + rnd(i)) % 1; ctx.fillStyle = "rgba(220,220,215,.6)"; ctx.fillRect(cx - r + rnd(i * 3) * 2 * r, cy - r + ph * 2 * r, 4, 4); } ctx.restore(); glow(cx, cy - r * 0.5, r * 1.6, 0.18 * open, "150,180,230"); }
  else if (open > 0) { const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, r * 1.1); g.addColorStop(0, "#FFFFFF"); g.addColorStop(1, "#D2E0F2"); ctx.fillStyle = g; circle(cx, cy, r * 1.02); ctx.fill(); glow(cx, cy, r * 3, 0.5 * open, "225,238,255"); }
  ctx.save(); ctx.translate(cx - r, cy); ctx.scale(Math.cos(open * 1.35), 1); ctx.translate(-(cx - r), -cy);
  const dg = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r); dg.addColorStop(0, "#8FA0B6"); dg.addColorStop(0.6, "#66778E"); dg.addColorStop(1, "#46546A"); ctx.fillStyle = dg; circle(cx, cy, r); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
  ctx.save(); circle(cx, cy, r); ctx.clip();
  for (let i = 0; i < 9; i++) { const x = cx - r + rnd(i * 5) * 2 * r, y0 = cy - r * 0.2 + rnd(i * 3) * r * 0.8, L = r * (0.2 + rnd(i * 7) * 0.5), rg = ctx.createLinearGradient(0, y0, 0, y0 + L); rg.addColorStop(0, "rgba(120,62,30,.45)"); rg.addColorStop(1, "rgba(120,62,30,0)"); ctx.fillStyle = rg; ctx.fillRect(x, y0, 3 + rnd(i) * 6, L); }
  for (let i = 0; i < 14; i++) { ctx.fillStyle = `rgba(20,26,36,${0.12 + 0.1 * rnd(i)})`; ctx.beginPath(); ctx.ellipse(cx - r + rnd(i * 11) * 2 * r, cy - r + rnd(i * 13) * 2 * r, r * 0.08 * (0.5 + rnd(i)), r * 0.04, rnd(i * 2) * 3, 0, 7); ctx.fill(); }
  ctx.restore();
  ctx.strokeStyle = "rgba(10,14,22,.55)"; ctx.lineWidth = 5; circle(cx, cy, r * 0.82); ctx.stroke(); ctx.strokeStyle = "rgba(220,232,250,.25)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, r * 0.8, Math.PI * 1.1, Math.PI * 1.6); ctx.stroke();
  for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, bx = cx + Math.cos(a) * r * 0.91, by = cy + Math.sin(a) * r * 0.91; ctx.fillStyle = "#2E3848"; circle(bx, by, r * 0.03); ctx.fill(); ctx.fillStyle = "rgba(230,240,255,.4)"; circle(bx - r * 0.008, by - r * 0.008, r * 0.012); ctx.fill(); }
  const wa = o.wheel || 0; ctx.save(); ctx.translate(cx, cy); ctx.rotate(wa);
  ctx.strokeStyle = "#5E2418"; ctx.lineWidth = r * 0.075; circle(r * 0.012, r * 0.016, r * 0.36); ctx.stroke(); ctx.strokeStyle = "#B24534"; ctx.lineWidth = r * 0.06; circle(0, 0, r * 0.36); ctx.stroke(); ctx.strokeStyle = "rgba(255,190,170,.45)"; ctx.lineWidth = r * 0.015; ctx.beginPath(); ctx.arc(0, 0, r * 0.37, Math.PI * 1.1, Math.PI * 1.55); ctx.stroke();
  for (let k = 0; k < 3; k++) { ctx.rotate(Math.PI / 3); line(-r * 0.36, 0, r * 0.36, 0, r * 0.05, "#7E2E22"); line(-r * 0.36, -r * 0.008, r * 0.36, -r * 0.008, r * 0.02, "#C95A44"); }
  const hg = ctx.createRadialGradient(-r * 0.03, -r * 0.03, 1, 0, 0, r * 0.1); hg.addColorStop(0, "#6A7890"); hg.addColorStop(1, "#262F3D"); ctx.fillStyle = hg; circle(0, 0, r * 0.1); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
  rbox(cx + r * 0.62, cy - r * 0.12, r * 0.2, r * 0.24, 6, "#3C4858", 3); line(cx + r * 0.66, cy - r * 0.08, cx + r * 0.78, cy - r * 0.08, 2, "rgba(230,240,255,.4)"); ctx.restore();
  ctx.restore();
}
function lockDisplay(x, y, w, h, txt, col = "#FF5A45", on = 1) {
  rbox(x, y, w, h, 10, "#1B1F22", 4); ctx.save(); ctx.fillStyle = col; ctx.globalAlpha = on; ctx.font = `700 ${Math.round(h * 0.52)}px "JetBrains Mono", monospace`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.shadowColor = col; ctx.shadowBlur = 14; ctx.fillText(txt, x + w / 2, y + h / 2 + 2); ctx.restore();
}
function concreteWall(x0, y0, x1, y1, base) {   // v3: blocks with tone variation, stains, drips, cracks
  ctx.fillStyle = base; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  for (let j = 0; (y0 + j * 90) < y1; j++) for (let i = 0; i < 20; i++) { const bx = -300 + i * 160 + (j % 2) * 80, by = y0 + j * 90, v = rnd(i * 31 + j * 17);
    ctx.fillStyle = v > 0.5 ? `rgba(200,215,235,${(v - 0.5) * 0.08})` : `rgba(5,10,20,${(0.5 - v) * 0.12})`; ctx.fillRect(bx, by, 160, 90); }
  for (let j = 0; (y0 + j * 90) < y1; j++) { line(x0, y0 + j * 90, x1, y0 + j * 90, 2.5, "rgba(8,12,20,.32)"); for (let i = 0; i < 20; i++) { const x = -300 + i * 160 + (j % 2) * 80; line(x, y0 + j * 90, x, y0 + 90 + j * 90, 2.5, "rgba(8,12,20,.22)"); } }
  const vy = Math.max(y0, 160); for (let i = 0; i < 9; i++) { const x = -200 + rnd(i * 41) * 2300, y = vy + 20 + rnd(i * 43) * 220, L = 120 + rnd(i * 47) * 360, g = ctx.createLinearGradient(0, y, 0, y + L); g.addColorStop(0, "rgba(10,16,26,.35)"); g.addColorStop(1, "rgba(10,16,26,0)"); ctx.fillStyle = g; ctx.fillRect(x, y, 10 + rnd(i) * 24, L); }
  ctx.strokeStyle = "rgba(8,12,20,.55)"; ctx.lineWidth = 2; for (let i = 0; i < 5; i++) { let x = -100 + rnd(i * 53) * 2100, y = vy + 40 + rnd(i * 59) * 420; ctx.beginPath(); ctx.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (rnd(i * 61 + k) - 0.5) * 60; y += 20 + rnd(i * 67 + k) * 30; ctx.lineTo(x, y); } ctx.stroke(); }
}
function pipes() {   // ceiling pipes with brackets and highlights
  for (const [y, w, c] of [[52, 34, "#3C4A5E"], [98, 22, "#56657C"]]) { rr(-420, y - w / 2, 2760, w, w / 2); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke(); line(-420, y - w / 4, 2340, y - w / 4, 3, "rgba(220,235,255,.25)");
    for (let k = 0; k < 14; k++) rbox(-300 + k * 200, y - w / 2 - 6, 18, w + 12, 4, "#283342", 3); }
}
function ao() {   // ambient occlusion along ceiling and floor edges
  let g = ctx.createLinearGradient(0, 154, 0, 260); g.addColorStop(0, "rgba(4,8,16,.55)"); g.addColorStop(1, "rgba(4,8,16,0)"); ctx.fillStyle = g; ctx.fillRect(-420, 154, 2760, 106);
  g = ctx.createLinearGradient(0, 900, 0, 820); g.addColorStop(0, "rgba(4,8,16,.5)"); g.addColorStop(1, "rgba(4,8,16,0)"); ctx.fillStyle = g; ctx.fillRect(-420, 820, 2760, 80);
  g = ctx.createLinearGradient(0, 900, 0, 1000); g.addColorStop(0, "rgba(4,8,16,.45)"); g.addColorStop(1, "rgba(4,8,16,0)"); ctx.fillStyle = g; ctx.fillRect(-420, 900, 2760, 100);
}
function floorSlabs() {
  const fg = ctx.createLinearGradient(0, 900, 0, 1700); fg.addColorStop(0, "#324055"); fg.addColorStop(1, "#1A2230"); ctx.fillStyle = fg; ctx.fillRect(-420, 900, 2760, 800); line(-420, 900, 2340, 900, 5, INK);
  for (let i = -6; i < 16; i++) line(960 + (i * 200 - 960) * 0.55, 900, 960 + (i * 200 - 960) * 1.6, 1700, 2.5, "rgba(6,10,18,.4)");
  for (const y of [980, 1100, 1270]) line(-420, y, 2340, y, 2.5, "rgba(6,10,18,.35)");
  rbox(860, 1010, 200, 60, 6, "#1C2431", 3); for (let k = 0; k < 7; k++) line(878 + k * 27, 1018, 878 + k * 27, 1062, 4, "#0B0F16");
}
function bunker(t, S) {   // v3: the whole room with texture, pipes, cage lamp + light cone, beacon, AO – then the light on top
  concreteWall(-420, -560, 2340, 900, CON);
  ctx.fillStyle = CON2; ctx.fillRect(-420, -560, 2760, 680); pipes(); line(-300, 120, 2220, 120, 5, INK); rbox(-300, 132, 2520, 22, 10, "#5B6A80", 3);
  floorSlabs(); ao();
  const d = Math.floor(dayAt(t)); tally(1010, 220, S.tally ?? Math.max(0, d - 1), 0.62);
  ctx.save(); ctx.translate(1590, 900); for (let k = 0; k < 9; k++) { ctx.fillStyle = k % 2 ? "#C9A23A" : "#1A1F28"; poly([[k * 34, 0], [k * 34 + 34, 0], [k * 34 + 20, -22], [k * 34 - 14, -22]]); ctx.fill(); } ctx.restore();
  bunkBed(); if (S.hatch) floorHatch(t, S); if (S.kevB) { const [kx, ky, ka, ks, kp] = S.kevB(t); roach(kx, ky, ks, ka, kp, { eyes: true }); }
  const shx = S.shelfX ? S.shelfX(t) : 0; if (!shx) { shelfBase(); shelves(t); } tableSet(t, S); filterUnit(t, S); if (shx) { ctx.save(); ctx.translate(shx, 0); shelfBase(); shelves(t); ctx.restore(); }
  rbox(1580, 680, 46, 110, 14, "#A8392C", 4); rbox(1590, 660, 26, 26, 6, "#2A2F38", 3); line(1590, 700, 1618, 700, 3, "rgba(255,210,200,.4)");
  blastDoor(1760, 560, 220, t, S, { open: S.open ? S.open(t) : 0, wheel: S.wheel ? S.wheel(t) : 0, shake: S.shake ? S.shake(t) : 0 });
  lockDisplay(1640, 232, 240, 64, S.lockTxt ? S.lockTxt(t) : `${String(Math.max(0, 100 - d)).padStart(3, "0")} TAGE`);
  const sw = swingAt(t); LAMP.x = 900 + Math.sin(sw) * 80; LAMP.y = 124 + Math.cos(sw) * 80; line(900, 120, LAMP.x - Math.sin(sw) * 30, LAMP.y - Math.cos(sw) * 30, 4, INK);
  const lit = lampAt(t, S);
  if (lit > 0.05) { ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.translate(LAMP.x, LAMP.y); ctx.rotate(-sw); const cg = ctx.createLinearGradient(0, 0, 0, 820); cg.addColorStop(0, `rgba(255,236,190,${0.22 * lit})`); cg.addColorStop(1, "rgba(255,236,190,0)"); ctx.fillStyle = cg; poly([[-26, 10], [26, 10], [420, 820], [-420, 820]]); ctx.fill();
    for (let i = 0; i < 30; i++) { const ph = (t * 0.05 + rnd(i)) % 1, yy = 40 + ph * 700, xx = (rnd(i * 3) - 0.5) * (40 + yy * 0.9); ctx.fillStyle = `rgba(255,240,210,${0.35 * lit * Math.sin(ph * Math.PI)})`; ctx.fillRect(xx, yy, 3, 3); } ctx.restore(); }
  ctx.save(); ctx.translate(LAMP.x, LAMP.y); ctx.rotate(-sw); rbox(-34, -36, 68, 30, 10, "#2E3848", 3); ctx.fillStyle = lit > 0.5 ? "#FFE9B5" : "#4A4438"; circle(0, 8, 20); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  for (const a of [-0.9, -0.3, 0.3, 0.9]) line(0, -6, Math.sin(a) * 26, 8 + Math.cos(a) * 26, 2.5, INK); ctx.restore();
  const red = redAt(t, S); ctx.fillStyle = red > 0 ? "#FF3B30" : "#4A2224"; ctx.beginPath(); ctx.arc(1500, 186, 22, Math.PI, 0); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); rbox(1470, 184, 60, 12, 4, "#2E3848", 2);
  if (S.kev) { const [x, y, a, s, ph] = S.kev(t); roach(x, y, s, a, ph); }
  if (S.who) { const o = S.who(t); kid(o.x, o.y, o); }
  if (S.extra) S.extra(t);
  dust(t);
  lighting(t, S);
  if (red > 0) { ctx.save(); ctx.globalCompositeOperation = "lighter"; const a = t * 2.6, p = 0.5 + 0.5 * Math.cos(a); ctx.translate(1500, 186); ctx.rotate(Math.sin(a) * 1.2); const bg = ctx.createLinearGradient(0, 0, 0, 900); bg.addColorStop(0, `rgba(255,60,40,${0.32 * red * (0.6 + 0.4 * p)})`); bg.addColorStop(1, "rgba(255,60,40,0)"); ctx.fillStyle = bg; poly([[-10, 0], [10, 0], [260, 900], [-260, 900]]); ctx.fill(); ctx.restore(); }
}
const BGC = new Map();
function bunkerBlur(t, S, px = 10) {   // blurred room behind close-ups, cached per light state and day (half resolution)
  const key = `${S.light}|${Math.floor(dayAt(t))}|${px}`; let c = BGC.get(key);
  if (!c) { const tmp = document.createElement("canvas"); tmp.width = 1260; tmp.height = 850; const prev = ctx; ctx = tmp.getContext("2d"); ctx.setTransform(0.5, 0, 0, 0.5, 150, 150); bunker(t, S); ctx = prev;
    c = document.createElement("canvas"); c.width = 1260; c.height = 850; const g = c.getContext("2d"); g.filter = `blur(${px / 2}px)`; g.drawImage(tmp, 0, 0); BGC.set(key, c); }
  ctx.drawImage(c, -420, -560, 2760, 2200);
}
// ---------------------------------------------------------------- shots
function fRoom(t, lt, S) { bunker(t, S); }
function fAsh(t, lt, S) {   // the dead city above: ash falling, no light anywhere
  fCity(t, lt, { pal: "ash", cars: false }); ctx.fillStyle = "rgba(20,30,50,.30)"; ctx.fillRect(-420, -560, 2760, 2200);
  glow(1250, 270, 520, 0.38, "220,230,255"); ctx.fillStyle = "#E8EEF8"; circle(1250, 270, 54); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = "rgba(150,165,190,.35)"; circle(1232, 258, 12); ctx.fill(); circle(1270, 288, 8); ctx.fill();
  const hz = ctx.createLinearGradient(0, 700, 0, 1000); hz.addColorStop(0, "rgba(160,180,210,0)"); hz.addColorStop(1, "rgba(160,180,210,.22)"); ctx.fillStyle = hz; ctx.fillRect(-420, 700, 2760, 400);
  for (let i = 0; i < 160; i++) { const ph = (t * (0.04 + 0.05 * rnd(i)) + rnd(i * 3)) % 1, x = (rnd(i * 5) * 2300 - 200 + Math.sin(t * 0.7 + i) * 30), y = -100 + ph * 1300; ctx.fillStyle = `rgba(225,220,210,${0.35 + 0.4 * rnd(i * 9)})`; ctx.fillRect(x, y, 4 + rnd(i) * 4, 4 + rnd(i) * 4); }
}
function fSiren(t, lt, S) {   // Tag 1: sirens, red sky, ten minutes to reach the bunker
  sky("#3A0E14", "#C0472E", 820); glow(1300, 760, 900, 0.4, "255,120,60"); skyline(t, { ...PAL.dusk, b0: "#2A1618" }, { gy: 800, tx: 1550 });
  ctx.fillStyle = "#3A2A2A"; ctx.fillRect(-300, 800, 2520, 600); ctx.fillStyle = "#5A4340"; ctx.fillRect(-300, 800, 2520, 30);
  line(260, 820, 260, 260, 14, "#2A2224"); for (const k of [-1, 1]) { ctx.save(); ctx.translate(260, 300); ctx.scale(k, 1); ctx.fillStyle = "#8E8A86"; poly([[10, -26], [90, -56], [90, 56], [10, 26]]); fillStroke("#8E8A86", 4); ctx.restore(); }
  ctx.strokeStyle = "rgba(255,230,200,.5)"; ctx.lineWidth = 6; for (let j = 0; j < 4; j++) { const ph = (lt * 1.6 + j / 4) % 1; ctx.globalAlpha = 1 - ph; for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(260 + k * 90, 300, 40 + ph * 260, k > 0 ? -0.6 : Math.PI - 0.6, k > 0 ? 0.6 : Math.PI + 0.6); ctx.stroke(); } } ctx.globalAlpha = 1;
  const rot = t * 5; glow(260 + Math.cos(rot) * 30, 240, 260, 0.6 * (0.5 + 0.5 * Math.cos(rot)), "255,60,40");
  ctx.save(); ctx.translate(1520, 820); rbox(-170, -170, 340, 170, 8, "#6B6560", 5); ctx.fillStyle = "#14100F"; ctx.fillRect(-90, -130, 180, 130); for (let k = 0; k < 8; k++) { ctx.fillStyle = k % 2 ? "#E8C547" : "#1F1A18"; poly([[-170 + k * 42.5, -170], [-170 + (k + 1) * 42.5, -170], [-170 + (k + 0.6) * 42.5, -196], [-170 + (k - 0.4) * 42.5, -196]]); ctx.fill(); }
  ctx.fillStyle = "#E8C547"; ctx.font = MS(34, 900); ctx.textAlign = "center"; ctx.fillText("SCHUTZRAUM", 0, -210); ctx.restore();
  const run = clamp((t - S.ra) / (S.rb - S.ra)), kx = lerp(500, 1440, run); kid(kx, 820, { s: 0.95, pose: "run", ph: t * 14, mood: "scared", lean: 30, alpha: run > 0.96 ? 0 : 1 });
  if (S.boom && t > S.boom) { const d = t - S.boom; glow(1250, 760, 700 + d * 500, 0.9 * Math.exp(-d * 1.2), "255,180,90"); for (let i = 0; i < 70; i++) { const v = 0.6 + rnd(i); ctx.fillStyle = `rgba(60,40,30,${Math.exp(-d)})`; ctx.fillRect(1250 + Math.cos(i) * d * 600 * v, 760 - Math.abs(Math.sin(i * 1.7)) * d * 700 * v + d * d * 300, 10, 10); } }
  const rem = Math.max(0, 600 - (t - S.ra) * 37); lockDisplay(lerp(450, 1180, run), 210, 300, 96, `${String(Math.floor(rem / 60)).padStart(2, "0")}:${String(Math.floor(rem % 60)).padStart(2, "0")}`, "#FF5A45", 0.6 + 0.4 * (Math.floor(t * 4) % 2));
}
function fDoorShut(t, lt, S) {   // the blast door slams, the time lock arms itself: 100 TAGE
  ctx.fillStyle = CON; ctx.fillRect(-420, -560, 2760, 2200); ctx.fillStyle = FLOOR; ctx.fillRect(-420, 960, 2760, 700);
  const sh = S.shut, open = t < sh ? 1 - eio(clamp((t - S.s) / (sh - S.s))) : 0, slam = t >= sh && t < sh + 0.35 ? 1 - (t - sh) / 0.35 : 0;
  blastDoor(960, 560, 360, t, S, { open: open * 0.85, wheel: t > sh + 0.2 ? eio(clamp((t - sh - 0.2) / 0.8)) * Math.PI * 2 : 0, shake: slam });
  const armed = S.lock && t >= S.lock; lockDisplay(760, 60, 400, 100, armed ? "100 TAGE" : "-- --", armed ? "#FF5A45" : "#5A2A22", armed ? 1 : 0.5);
  if (armed) { const u = backOut((t - S.lock) / 0.3); ctx.save(); ctx.translate(1240, 110); ctx.scale(u, u); rbox(-32, -6, 64, 50, 8, "#FF5A45", 0); ctx.strokeStyle = "#FF5A45"; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, -6, 22, Math.PI, 0); ctx.stroke(); ctx.restore(); }
  if (slam) { for (let i = 0; i < 40; i++) { const ph = (t - sh) / 0.9, x = 600 + rnd(i) * 720, y = 160 + ph * 700 * (0.5 + rnd(i * 3)); ctx.fillStyle = "rgba(220,215,205,.7)"; ctx.fillRect(x, y, 5, 5); } }
  lighting(t, { light: "on", lx: 960, ly: -40 });
}
function fStock(t, lt, S) {   // 100 days of water, 80 days of food: the missing 20 blink red
  bunkerBlur(t, { light: "on" }, 9); ctx.fillStyle = "rgba(10,12,16,.62)"; ctx.fillRect(-420, -560, 2760, 2200);
  const panel = (y0, title, col, n, total, t0, icon) => { const x0 = 516; ctx.fillStyle = "#FFFFFF"; ctx.font = MS(54, 900); ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(title, x0, y0);
    for (let i = 0; i < total; i++) { const cx = x0 + (i % 20) * 44 + 22, cy = y0 + 70 + Math.floor(i / 20) * 46; const due = t0 + i * 0.012; if (t < due) continue; const u = backOut((t - due) / 0.2);
      ctx.save(); ctx.translate(cx, cy); ctx.scale(u * 0.62, u * 0.62); if (i < n) icon(col); else { const bl = S.q && t > S.q ? 0.55 + 0.45 * Math.sin(t * 12) : 0.5; ctx.setLineDash([8, 6]); ctx.strokeStyle = `rgba(255,80,60,${bl})`; ctx.lineWidth = 4; rr(-26, -26, 52, 52, 10); ctx.stroke(); ctx.setLineDash([]); } ctx.restore(); }
    if (t > t0) { ctx.fillStyle = col; ctx.font = `700 64px "JetBrains Mono", monospace`; ctx.textAlign = "right"; ctx.fillText(String(Math.min(n, Math.floor((t - t0) / 0.012))), x0 + 888, y0); } };
  panel(70, "WASSER", "#6FB7F0", 100, 100, S.w, (c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, -26); ctx.bezierCurveTo(22, 0, 22, 24, 0, 24); ctx.bezierCurveTo(-22, 24, -22, 0, 0, -26); ctx.fill(); });
  panel(430, "ESSEN", "#F0A04B", 80, 100, S.f, (c) => { rbox(-20, -24, 40, 48, 6, "#C9CED2", 0); ctx.fillStyle = c; ctx.fillRect(-20, -10, 40, 20); });
  if (S.q && t > S.q + 0.5) { const u = backOut((t - S.q - 0.5) / 0.3); ctx.save(); ctx.translate(960, 790); ctx.scale(u, u); rbox(-330, -46, 660, 92, 16, "#E5483B", 0); ctx.fillStyle = "#FFF"; ctx.font = MS(52, 900); ctx.textAlign = "center"; ctx.fillText("20 TAGE OHNE ESSEN", 0, 4); ctx.restore(); }
}
function fRadio(t, lt, S) {   // the last broadcast
  bunkerBlur(t, { light: "on" }, 10); ctx.fillStyle = "rgba(10,12,16,.45)"; ctx.fillRect(-420, -560, 2760, 2200);
  const ann = S.ann && t >= S.ann && t < S.annEnd, after = S.annEnd && t >= S.annEnd;
  ctx.save(); ctx.translate(960, 500); ctx.scale(0.8, 0.8); line(330, -260, 470, -520, 10); rbox(-560, -260, 1120, 520, 40, "#3E4A47", 8);
  ctx.fillStyle = "#26302E"; for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { circle(-470 + i * 38, -170 + j * 38, 11); ctx.fill(); }
  rbox(-90, -200, 600, 260, 18, "#11161A", 6); const col = ann ? "#FF5A45" : "#E9C46A";
  ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.beginPath(); for (let i = 0; i <= 100; i++) { const x = -60 + i * 5.4, k = Math.floor(t * 30); const amp = ann ? (0.3 + 0.7 * rnd(k * 101 + (i >> 3))) * 90 * Math.abs(Math.sin(i * 0.35 + t * 9)) : (after ? 6 : 26) * (rnd(k * 131 + i) - 0.5) * 2; const y = -70 + (i % 2 ? amp : -amp); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
  ctx.fillStyle = col; ctx.font = `700 40px "JetBrains Mono", monospace`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(ann ? "NOTFALL-DURCHSAGE" : after ? "KEIN SIGNAL" : "UKW 87,6 · SUCHE …", 210, 24);
  if (ann) glow(210, -70, 400, 0.25, "255,90,70");
  for (const [x, a] of [[40, t * 0.6], [380, -t * 0.4]]) { ctx.save(); ctx.translate(x, 170); ctx.rotate(a); ctx.fillStyle = "#1B1F22"; circle(0, 0, 52); ctx.fill(); line(0, 0, 0, -40, 8, "#9AA19A"); ctx.restore(); } ctx.restore();
}
function fClock(t, lt) {   // without daylight your body clock drifts: sun and moon swap, the hands race
  const ph = (Math.sin(lt * 1.3) + 1) / 2; sky(mixc("#0E1430", "#7FA7D6", ph), mixc("#1B2347", "#E8D8B8", ph)); ctx.fillStyle = mixc("#1B2347", "#E8D8B8", ph); ctx.fillRect(-420, 1075, 2760, 800);
  for (let k = 0; k < 2; k++) { const a = lt * 2.2 + k * Math.PI; const x = 960 + Math.cos(a) * 400, y = 560 + Math.sin(a) * 400; if (k === 0) { glow(x, y, 160, 0.7, "255,220,120"); ctx.fillStyle = "#FFD35A"; circle(x, y, 60); ctx.fill(); } else { ctx.fillStyle = "#E8ECF4"; circle(x, y, 52); ctx.fill(); ctx.fillStyle = mixc("#0E1430", "#7FA7D6", ph); circle(x + 22, y - 12, 46); ctx.fill(); } }
  rbox(660, 260, 600, 600, 300, "#F4F1E8", 10); for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; line(960 + Math.cos(a) * 250, 560 + Math.sin(a) * 250, 960 + Math.cos(a) * 280, 560 + Math.sin(a) * 280, 8); }
  const hA = lt * 7 + Math.sin(lt * 3) * 2, mA = lt * 23; line(960, 560, 960 + Math.sin(hA) * 160, 560 - Math.cos(hA) * 160, 16); line(960, 560, 960 + Math.sin(mA) * 240, 560 - Math.cos(mA) * 240, 9, "#C9573E"); ctx.fillStyle = OUT; circle(960, 560, 18); ctx.fill();
  ctx.fillStyle = "#FFFFFF"; ctx.strokeStyle = OUT; ctx.lineWidth = 10; ctx.font = MS(90, 900); ctx.textAlign = "center"; ctx.font = MS(76, 900); for (const [x, s] of [[800, "TAG?"], [1170, "NACHT?"]]) { const y = 120 + Math.sin(lt * 3 + x) * 16; ctx.strokeText(s, x, y); ctx.fillText(s, x, y); }
}
function fCave(t, lt, S) {   // 1962: Michel Siffre, two months alone in a cave
  sky("#14110F", "#2B2420"); ctx.fillStyle = "#3A322C"; for (let i = 0; i < 14; i++) { const x = -200 + i * 170; poly([[x, -200], [x + 170, -200], [x + 110, 120 + rnd(i) * 180], [x + 60, 60 + rnd(i * 3) * 120]]); ctx.fill(); }
  ctx.fillStyle = "#2E2722"; ctx.beginPath(); ctx.moveTo(-300, 1400); ctx.lineTo(-300, 860); for (let i = 0; i <= 24; i++) ctx.lineTo(-300 + i * 105, 860 + Math.sin(i * 1.7) * 30); ctx.lineTo(2220, 1400); ctx.fill();
  glow(760, 720, 600, 0.55, "255,190,110"); ctx.fillStyle = "#D9772E"; poly([[520, 870], [760, 560], [1000, 870]]); fillStroke("#D9772E", 5); ctx.fillStyle = "#7A3F18"; poly([[720, 870], [760, 700], [800, 870]]); ctx.fill();
  rbox(1000, 820, 40, 50, 8, "#E8C547", 3); glow(1020, 830, 160, 0.6, "255,220,140");
  kid(1260, 880, { s: 0.9, pose: "sit", arm: "knees", mood: "sad", look: -1 }); ctx.fillStyle = "#F4F1E8"; ctx.beginPath(); ctx.arc(1262, 553, 60, Math.PI, 0); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = "#FFE9A8"; circle(1262, 508, 12); ctx.fill(); glow(1262, 508, 200, 0.5);
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  if (S.cal && t > S.cal) { const card = (x, a, head, big, col, k) => { const u = backOut((t - S.cal - k * 0.45) / 0.3); if (t < S.cal + k * 0.45) return; ctx.save(); ctx.translate(x, 240); ctx.rotate(a); ctx.scale(u * 0.78, u * 0.78); rbox(-190, -170, 380, 340, 18, "#F4F1E8", 6); rbox(-190, -170, 380, 80, 18, col, 0); ctx.fillStyle = "#FFF"; ctx.font = MS(34, 900); ctx.fillText(head, 0, -128); ctx.fillStyle = OUT; ctx.font = MS(80, 900); ctx.fillText(big, 0, 30); ctx.restore(); };
    card(800, -0.06, "ER DACHTE", "20. AUG", "#7A8594", 0); card(1220, 0.07, "WIRKLICH", "14. SEP", "#E5483B", 1); }
}
function fTally(t, lt, S) {   // a stroke on the wall every morning
  ctx.fillStyle = CON; ctx.fillRect(-420, -560, 2760, 2200); for (let j = 0; j < 12; j++) line(-300, j * 100, 2220, j * 100, 3, "rgba(0,0,0,.1)");
  const n = Math.max(0, Math.floor(dayAt(t)) - 1); tally(570, 120, n, 2.2, 1, 4);
  const g = Math.floor((n - 1) / 5), r = (n - 1) % 5, row = Math.floor(g / 4), x = 570 + (g % 4) * 92 * 2.2 + (r < 4 ? r * 33 : 30), y = 120 + row * 88 * 2.2 + 60;
  ctx.save(); ctx.translate(x + 30, y + 40); ctx.rotate(-0.5); rbox(-14, -50, 28, 100, 8, CHALK, 3); ctx.restore();
  for (let i = 0; i < 14; i++) { const ph = (t * 1.5 + rnd(i)) % 1; ctx.fillStyle = `rgba(236,234,226,${0.6 * (1 - ph)})`; ctx.fillRect(x + 20 + rnd(i * 3) * 40, y + 40 + ph * 160, 4, 4); }
  lighting(t, { light: "on", lx: 1500, ly: -100 });
}
function fCO2(t, lt, S) {   // the air goes bad: haze rises, the gauge climbs
  bunker(t, { light: "red", tally: S.tally, who: () => ({ x: 1120, y: 900, s: 1.0, pose: "sit", arm: "knees", mood: "scared", sweat: 1 }), torchFn: (t) => [1190, 760, -2.45 + Math.sin(t * 1.3) * 0.04, 1000, 0.28] });
  const u = clamp(lt / Math.max(1, S.e - S.s)); const hz = ctx.createLinearGradient(0, 1080, 0, 1080 - 900 * u - 100); hz.addColorStop(0, "rgba(150,160,150,.55)"); hz.addColorStop(1, "rgba(150,160,150,0)"); ctx.fillStyle = hz; ctx.fillRect(-420, -560, 2760, 2200);
  ctx.font = MS(44, 900); ctx.textAlign = "center"; for (let i = 0; i < 14; i++) { const ph = (lt * 0.25 + rnd(i)) % 1, x = 200 + rnd(i * 7) * 1300, y = 1050 - ph * 900 * (0.4 + u); ctx.fillStyle = `rgba(230,235,230,${0.5 * Math.sin(ph * Math.PI)})`; ctx.fillText("CO₂", x, y); }
  ctx.save(); ctx.translate(1560, 760); rbox(-260, -230, 520, 330, 30, "#1B1F22", 6); const zones = [["#4BD16A", 0, 0.45], ["#E8C547", 0.45, 0.75], ["#E5483B", 0.75, 1]];
  for (const [c, a, b] of zones) { ctx.strokeStyle = c; ctx.lineWidth = 34; ctx.beginPath(); ctx.arc(0, 40, 170, Math.PI + a * Math.PI, Math.PI + b * Math.PI); ctx.stroke(); }
  const v = 0.12 + 0.8 * eio(u); ctx.save(); ctx.translate(0, 40); ctx.rotate(Math.PI + v * Math.PI); line(0, 0, 150, 0, 10, "#FFFFFF"); ctx.restore(); ctx.fillStyle = "#FFF"; circle(0, 40, 16); ctx.fill();
  ctx.font = `700 44px "JetBrains Mono", monospace`; ctx.fillStyle = v > 0.75 ? "#FF5A45" : "#FFFFFF"; ctx.fillText(`${Math.round(400 + v * 4600).toLocaleString("de-DE")} ppm`, 0, 90); ctx.restore();
}
function fKevin(t, lt, S) {   // floor level: a visitor
  ctx.fillStyle = CON; ctx.fillRect(-420, -560, 2760, 2200); ctx.fillStyle = FLOOR; ctx.fillRect(-420, 620, 2760, 1100); line(-300, 620, 2220, 620, 6);
  for (let i = 0; i < 9; i++) line(-300 + i * 300, 620, -600 + i * 380, 1400, 3, "rgba(0,0,0,.15)");
  rbox(80, -100, 60, 720, 8, "#5B6660", 4); rbox(1700, 300, 400, 330, 10, "#6B7570", 5);
  const flee = S.flee && t > S.flee, arrive = S.here ? 1 : clamp(lt / 1.6);
  let x = lerp(2200, 1000, eout(arrive)), y = 830, a = Math.PI, ph = t * (arrive < 1 ? 26 : 4), s = 4.6;
  if (flee) { const d = clamp((t - S.flee) / 1.2); x = lerp(1000, -500, eio(d)); y = lerp(830, 700, d); a = Math.PI + 0.12; ph = t * 40; }
  roach(x, y, s, a, ph, { eyes: true });
  if (S.name && t > S.name && !flee) { const u = backOut((t - S.name) / 0.3); ctx.save(); ctx.translate(x, y - 260); ctx.scale(u * 1.3, u * 1.3); line(0, 60, 0, 120, 3, "#C9B79A"); rbox(-150, -40, 300, 100, 14, "#E8C547", 5); ctx.fillStyle = OUT; ctx.font = MS(64, 900); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("KEVIN", 0, 12); ctx.restore();
    const h = (t - S.name) % 1.4; ctx.globalAlpha = 1 - h / 1.4; ctx.fillStyle = "#E5483B"; ctx.font = "700 80px serif"; ctx.fillText("♥", x + 160, y - 260 - h * 120); ctx.globalAlpha = 1; }
  lighting(t, { light: S.light || "red", rx: 1000, ry: -100, torch: [260 + Math.sin(t * 1.3) * 10, 120, Math.atan2(710, 740) + Math.sin(t * 0.9) * 0.03, 1400, 0.3] });
}
function fBuddies(t, lt, S) {   // you and Kevin, best friends
  bunkerBlur(t, { light: "red", who: null }, 8);
  kid(960, 2400, { s: 4.2, mood: S.mood || "happy", look: 0 }); roach(960, 640, 2.6, Math.PI + 0.15 * Math.sin(t * 2), t * 3, { eyes: true });
  const h = (lt % 1.2) / 1.2; ctx.globalAlpha = 1 - h; ctx.fillStyle = "#E5483B"; ctx.font = "700 110px serif"; ctx.textAlign = "center"; ctx.fillText("♥", 1200, 560 - h * 200); ctx.globalAlpha = 1;
  rimLight(t);
}
function fFood(t, lt, S) {   // half a can a day; Kevin gets the crumbs
  bunkerBlur(t, { light: "red" }, 8); ctx.fillStyle = "rgba(10,12,16,.35)"; ctx.fillRect(-420, -560, 2760, 2200);
  rbox(-200, 820, 2320, 60, 6, "#8A6E52", 5);
  ctx.save(); ctx.translate(820, 820); rbox(-210, -420, 420, 420, 26, "#C9CED2", 6); ctx.fillStyle = "#E08A3C"; ctx.fillRect(-204, -280, 408, 140); ctx.fillStyle = "#FFF"; ctx.font = MS(54, 900); ctx.textAlign = "center"; ctx.fillText("BOHNEN", 0, -192);
  ctx.save(); rr(-200, -410, 400, 400, 22); ctx.clip(); ctx.fillStyle = "rgba(20,20,20,.55)"; ctx.fillRect(-200, -410, 400, 205); ctx.restore();
  ctx.strokeStyle = "#FFD23F"; ctx.setLineDash([16, 12]); ctx.lineWidth = 8; line(-260, -205, 260, -205, 8, "#FFD23F"); ctx.setLineDash([]); ctx.fillStyle = "#FFD23F"; ctx.font = MS(96, 900); ctx.fillText("½", 330, -180); ctx.restore();
  ctx.save(); ctx.translate(1190, 560); ctx.rotate(0.5); rbox(-14, -200, 28, 260, 12, "#B9BFC2", 4); ctx.beginPath(); ctx.ellipse(0, -220, 46, 64, 0, 0, 7); fillStroke("#B9BFC2", 4); ctx.restore();
  ctx.fillStyle = "#C98A4B"; for (let i = 0; i < 9; i++) { circle(1380 + rnd(i) * 140, 812 - rnd(i * 3) * 8, 7); ctx.fill(); }
  if (S.kev && t > S.kev) roach(lerp(1750, 1450, clamp((t - S.kev) / 0.8)), 785, 2.0, Math.PI, t * 10, { eyes: true });
  torchBeam(140, 60, 0.42 + Math.sin(t) * 0.03, 1400, 0.26, 0.42);
}
function fKnock(t, lt, S) {   // Tag 97: something knocks from outside
  ctx.fillStyle = CON; ctx.fillRect(-420, -560, 2760, 2200); ctx.fillStyle = FLOOR; ctx.fillRect(-420, 980, 2760, 700);
  let sh = 0; for (const k of S.knocks || []) { const d = t - k; if (d >= 0 && d < 0.35) sh = Math.max(sh, 1 - d / 0.35); }
  blastDoor(960, 560, 400, t, S, { shake: sh });
  for (const k of S.knocks || []) { const d = t - k; if (d < 0 || d > 1.4) continue; for (let i = 0; i < 24; i++) { const x = 600 + rnd(i + k * 100) * 720, y = 120 + d * d * 900 * (0.6 + rnd(i * 3)); ctx.fillStyle = `rgba(220,215,205,${0.8 * (1 - d / 1.4)})`; ctx.fillRect(x, y, 5, 5); }
    ctx.strokeStyle = `rgba(255,255,255,${0.5 * (1 - d / 0.6)})`; ctx.lineWidth = 8; if (d < 0.6) { circle(960, 560, 420 + d * 500); ctx.stroke(); } }
  if (S.voice && t > S.voice[0] && t < S.voice[1]) { for (let j = 0; j < 3; j++) { const ph = (t * 1.2 + j / 3) % 1; ctx.strokeStyle = `rgba(255,120,100,${0.5 * (1 - ph)})`; ctx.lineWidth = 6; circle(960, 560, 120 + ph * 400); ctx.stroke(); } }
  lockDisplay(760, 40, 400, 90, S.lockTxt || "003 TAGE");
  lighting(t, { light: "red", rx: 960, ry: -60, torch: [180 + Math.sin(t * 7) * 6 * sh, 1320, Math.atan2(560 - 1320, 960 - 180) + Math.sin(t * 1.1) * 0.03 + sh * 0.04 * Math.sin(t * 40), 1300, 0.3] });
  if (S.who) { const o = S.who; kid(o.x, o.y, o); ctx.fillStyle = "rgba(140,12,12,.25)"; ctx.fillRect(-420, -560, 2760, 2200); }
}
function fUnlock(t, lt, S) {   // Tag 100: click. The door opens by itself
  ctx.fillStyle = CON; ctx.fillRect(-420, -560, 2760, 2200); ctx.fillStyle = FLOOR; ctx.fillRect(-420, 980, 2760, 700);
  const c = S.click, op = S.open ? eio(clamp((t - S.open) / 1.8)) : 0;
  blastDoor(960, 560, 400, t, S, { open: op * 0.9, wheel: t > c ? eio(clamp((t - c - 0.2) / 0.9)) * Math.PI * 2.5 : 0 });
  const rem = Math.max(0, (c - t) * 1.0); lockDisplay(760, 40, 400, 90, t < c ? `00:00:0${Math.ceil(rem) % 10}` : "OFFEN", t < c ? "#FF5A45" : "#4BD16A");
  S.__tor = [180, 1320, Math.atan2(560 - 1320, 960 - 180) + Math.sin(t * 1.1) * 0.03, 1300, 0.3];
  if (op > 0) { ctx.save(); ctx.globalCompositeOperation = "lighter"; const g = ctx.createLinearGradient(960, 560, 960, 1300); g.addColorStop(0, `rgba(235,242,255,${0.45 * op})`); g.addColorStop(1, "rgba(235,242,255,0)"); ctx.fillStyle = g; poly([[640, 700], [1280, 700], [1700, 1300], [220, 1300]]); ctx.fill(); ctx.restore();
    for (let i = 0; i < 50; i++) { const ph = (t * 0.08 + rnd(i)) % 1; ctx.fillStyle = `rgba(255,255,255,${0.6 * op})`; ctx.fillRect(560 + rnd(i * 3) * 800, 200 + ph * 900, 4, 4); } }
  lighting(t, { light: "red", rx: 960, ry: -60, torch: op < 0.3 ? S.__tor : null });
  if (op > 0) { ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(960, 560, 700, 0.75 * op, "235,242,255"); const g = ctx.createLinearGradient(960, 600, 960, 1300); g.addColorStop(0, `rgba(235,242,255,${0.4 * op})`); g.addColorStop(1, "rgba(235,242,255,0)"); ctx.fillStyle = g; poly([[640, 760], [1280, 760], [1750, 1300], [170, 1300]]); ctx.fill(); ctx.restore(); }
  if (S.who) { const o = S.who; kid(o.x, o.y, o); }
}
function rimLight(t) {   // cold flashlight from the side, like the blue light on faces in the reference
  ctx.save(); ctx.globalCompositeOperation = "lighter"; const g = ctx.createLinearGradient(2000, 0, 900, 0); g.addColorStop(0, "rgba(150,190,255,.32)"); g.addColorStop(1, "rgba(150,190,255,0)"); ctx.fillStyle = g; ctx.fillRect(-420, -560, 2760, 2200);
  glow(1700 + Math.sin(t * 0.7) * 30, 300, 700, 0.25, "200,220,255"); ctx.restore();
}
function fFaceB(t, lt, S) {   // close-up like the reference
  bunkerBlur(t, { light: S.light || "on" }, 10);
  const look = S.dart ? Math.sin(lt * 2.4) * 0.9 : (S.look || 0); kid(960, 2180, { s: 4.4 * (1 + 0.02 * Math.sin(lt * 3)), mood: S.mood || "wide", look });
  if (S.sweat) for (let k = 0; k < 2; k++) { const ph = (lt * 0.6 + k * 0.5) % 1; ctx.fillStyle = "rgba(160,210,255,.9)"; ctx.beginPath(); ctx.ellipse(1180 + k * 60, 300 + ph * 260, 14, 20, 0, 0, 7); ctx.fill(); }
  if (S.light === "red") { ctx.fillStyle = "rgba(3,7,16,.35)"; ctx.fillRect(-420, -560, 2760, 2200); rimLight(t); }
}
function fChoice(t, lt, S) {   // Tür A: out into the silence · Tür B: stay down
  sky("#07090F", "#11151F"); ctx.fillStyle = "#0B0E16"; ctx.fillRect(-300, 860, 2520, 500);
  const pan = (x, col, glowCol, lab, k, inner) => { const pulse = 0.75 + 0.25 * Math.sin(t * 3 + k); rbox(x - 212, 200, 424, 670, 12, "#20242E", 6); ctx.save(); rr(x - 196, 220, 392, 640, 8); ctx.clip(); inner(x); ctx.restore(); glow(x, 540, 560, 0.35 * pulse, glowCol);
    const gg = ctx.createLinearGradient(x, 870, x, 1080); gg.addColorStop(0, `rgba(${glowCol},.4)`); gg.addColorStop(1, `rgba(${glowCol},0)`); ctx.fillStyle = gg; poly([[x - 196, 870], [x + 196, 870], [x + 300, 1200], [x - 300, 1200]]); ctx.fill();
    ctx.fillStyle = "#FFFFFF"; ctx.strokeStyle = OUT; ctx.lineWidth = 12; ctx.font = MS(180, 900); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.strokeText(lab, x, 110); ctx.fillText(lab, x, 110); };
  pan(735, "#DDE8F2", "225,235,250", "A", 0, (x) => { ctx.fillStyle = "#EEF3F8"; ctx.fillRect(x - 220, 210, 440, 660); ctx.fillStyle = "#B7C3CF"; ctx.fillRect(x - 220, 640, 440, 230); for (let k = 0; k < 6; k++) line(x - 60, 860 - k * 110, x + 60, 860 - k * 110, 8, "#8A96A3"); line(x - 60, 200, x - 60, 870, 10, "#8A96A3"); line(x + 60, 200, x + 60, 870, 10, "#8A96A3"); });
  pan(1185, "#FFD98C", "255,210,140", "B", 1, (x) => { ctx.fillStyle = "#5E5240"; ctx.fillRect(x - 220, 210, 440, 660); glow(x, 300, 400, 0.6, "255,210,140"); rbox(x - 190, 640, 300, 30, 6, "#7F97C2", 3); rbox(x - 200, 670, 320, 30, 6, "#5B6660", 3); radioBox(x + 40, 520, 0.7, true, t); roach(x + 150, 840, 1.2, Math.PI, t * 3, { eyes: true }); });
  kid(960, 1130, { s: 0.85, back: true }); roach(1040, 1120, 0.9, Math.PI, t * 3);
}
