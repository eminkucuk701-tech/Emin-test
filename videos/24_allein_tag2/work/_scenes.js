// ---------------------------------------------------------------- Folge 24 "Allein auf der Welt – Tag 2": portrait scenes 1080×1920 (full 9:16, no bars)
const HAND = (s, w = 700) => `${w} ${s}px Caveat`;
const CREAM = "#F3E9D2", INK = "#24324A", KEKS = "#C8894A", KEKSD = "#8A5A2E", KEKSL = "#EBCB9C";
const SOS = [0, 0.25, 0.5, 1.0, 1.5, 2.0, 2.75, 3.0, 3.25];   // · · · — — — · · · (start times, s)
function sosOn(t, t0) { const c = (t - t0) % 4.2; if (c < 0) return 0; for (let i = 0; i < 9; i++) { const d = i >= 3 && i <= 5 ? 0.38 : 0.13; if (c >= SOS[i] && c < SOS[i] + d) return 1; } return 0; }
function bg(c) { ctx.fillStyle = c; ctx.fillRect(-500, -500, 2080, 2920); }
function bgv(c0, c1, y0 = -500, y1 = 2420) { ctx.fillStyle = vgrad(y0, y1, [[0, c0], [1, c1]]); ctx.fillRect(-500, -500, 2080, 2920); }
function stars(n, h, seed = 1, a = 1) { for (let i = 0; i < n; i++) { const tw = 0.5 + 0.5 * Math.sin(i * 1.7 + seed); ctx.fillStyle = `rgba(230,235,255,${(0.25 + 0.6 * rnd(i + seed)) * tw * a})`; const r = rnd(i * 7 + seed) < 0.1 ? 4 : 3; ctx.fillRect(-300 + rnd(i * 3 + seed) * 1680, -300 + rnd(i * 5 + seed) * (h + 300), r, r); } }
function wind(t, n = 26, a = 0.35, y0 = -200, y1 = 2000) { ctx.strokeStyle = `rgba(220,230,255,${a})`; ctx.lineWidth = 3; ctx.lineCap = "round"; for (let i = 0; i < n; i++) { const ph = (t * (0.9 + rnd(i) * 0.8) + rnd(i * 3)) % 1, x = 1300 - ph * 1900, y = y0 + rnd(i * 5) * (y1 - y0); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 90 + rnd(i) * 120, y - 8); ctx.stroke(); } }
function dust(t, n, x0, y0, w, h, col = "255,230,180", a = 0.5) { for (let i = 0; i < n; i++) { const ph = (t * 0.06 + rnd(i)) % 1; ctx.fillStyle = `rgba(${col},${a * Math.sin(ph * Math.PI)})`; ctx.fillRect(x0 + rnd(i * 3) * w + Math.sin(t * 0.7 + i) * 14, y0 + ph * h, 4, 4); } }
function chip(s, x, y, size, bgc, fg, u, o = {}) {   // pop pill
  if (u <= 0) return; ctx.save(); ctx.translate(x, y); const k = backOut(u); ctx.scale(k, k); ctx.rotate(o.rot || 0); ctx.font = MS(size, 900); const w = ctx.measureText(s).width + size * 1.1;
  rbox(-w / 2, -size * 0.85, w, size * 1.7, size * 0.85, bgc, o.sw ?? 6); ctx.fillStyle = fg; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(s, 0, size * 0.06); ctx.restore();
}
function hhmm(m) { m = ((Math.round(m) % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; }
function keyed(K, t) { if (t <= K[0][0]) return K[0][1]; for (let i = 0; i + 1 < K.length; i++) if (t < K[i + 1][0]) return lerp(K[i][1], K[i + 1][1], eio((t - K[i][0]) / (K[i + 1][0] - K[i][0]))); return K[K.length - 1][1]; }
function talking(t, A) { for (const [a, b] of A || []) if (t >= a && t <= b + 0.05) return 1; return 0; }

// ---------------------------------------------------------------- props
function tower(cx, gy, H, o = {}) {   // TV tower in portrait: shaft, sphere, antenna; returns lamp position
  const col = o.col || "#1B2236", sh = gy - H * 0.66, sr = H * 0.075;
  ctx.fillStyle = col; poly([[cx - H * 0.045, gy], [cx + H * 0.045, gy], [cx + H * 0.018, sh], [cx - H * 0.018, sh]]); ctx.fill();
  circle(cx, sh, sr); ctx.fill(); ctx.fillRect(cx - sr * 0.9, sh - sr * 0.08, sr * 1.8, sr * 0.16);
  ctx.fillRect(cx - H * 0.012, sh - sr - H * 0.12, H * 0.024, H * 0.12); ctx.fillRect(cx - H * 0.004, sh - sr - H * 0.3, H * 0.008, H * 0.2);
  if (o.win) { ctx.fillStyle = o.win; for (let k = -4; k <= 4; k++) ctx.fillRect(cx + k * sr * 0.19 - sr * 0.06, sh - sr * 0.04, sr * 0.12, sr * 0.08); }
  return [cx, sh - sr - H * 0.3];
}
function cityBelow(t, hy, o = {}) {   // the city seen from far above: dark roof grid down to the horizon
  ctx.fillStyle = o.ground || "#0B0F1C"; ctx.fillRect(-500, hy, 2080, 2400);
  for (let r = 0; r < 26; r++) { const d = Math.pow(r / 26, 1.7), y = hy + 8 + d * 1100, h = 6 + d * 60, n = 10 + Math.floor((1 - d) * 30);
    for (let k = 0; k < n; k++) { const w = (1380 / n) * (0.55 + 0.35 * rnd(r * 91 + k)), x = -150 + k * (1380 / n) + rnd(r * 13 + k) * 20; ctx.fillStyle = r % 2 ? "#141A2B" : "#181F33"; ctx.fillRect(x, y, w, h); } }
  if (o.light) { const on = Math.floor(t * 1.6) % 2 === 0; glow(o.light[0], o.light[1], 40, on ? 0.9 : 0.25, "255,90,80"); ctx.fillStyle = on ? "#FF6A5A" : "#5A2A2A"; circle(o.light[0], o.light[1], 4); ctx.fill(); }
}
function lamp(x, y, s, on, o = {}) {   // big searchlight on a tripod, facing the viewer slightly
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line(0, 40, -80, 260, 10); line(0, 40, 80, 260, 10); line(0, 40, 0, 270, 10);
  rbox(-110, -100, 220, 160, 30, "#3A4256", 6); ctx.fillStyle = on ? "#FFF6DA" : "#4A4438"; circle(0, -20, 70); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.stroke();
  if (on) { ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(0, -20, 260, 0.9, "255,240,200"); glow(0, -20, 700, 0.3, "255,240,200"); ctx.restore(); }
  ctx.restore();
}
function cbRadio(x, y, s, o = {}) {   // CB radio: LCD with channel, signal meter, speaker, knobs, mic on a coiled cord
  const t = o.t || 0, rx = o.rx || 0; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rbox(-330, -150, 660, 300, 26, "#2B303B", 7); rbox(-310, -130, 620, 260, 18, "#353B48", 0);
  rbox(-290, -110, 300, 150, 14, "#9FD39A", 5); ctx.fillStyle = "rgba(0,0,0,.08)"; for (let k = 0; k < 6; k++) ctx.fillRect(-286, -100 + k * 24, 292, 10);
  ctx.fillStyle = "#16301A"; ctx.font = `700 34px "JetBrains Mono", monospace`; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText("CH", -270, -70);
  ctx.font = `700 110px "JetBrains Mono", monospace`; ctx.textAlign = "right"; const jit = o.static ? hash(Math.floor(t * 30)) * 6 * o.static : 0; ctx.fillText(o.ch || "09", -20 + jit, -26);
  for (let k = 0; k < 8; k++) { const lv = rx ? clamp(0.3 + 0.7 * Math.abs(hash(Math.floor(t * 14) + k * 7))) * rx : 0.1; ctx.fillStyle = k < Math.ceil(lv * 8) ? "#16301A" : "rgba(22,48,26,.2)"; ctx.fillRect(-270 + k * 32, 18, 22, -10 - k * 4); }
  ctx.fillStyle = "#1C2029"; for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) { circle(70 + i * 34, -92 + j * 34, 9); ctx.fill(); }
  const led = (lx, on, c) => { ctx.fillStyle = on ? c : "#3A2A2A"; circle(lx, 95, 12); ctx.fill(); if (on) glow(lx, 95, 50, 0.8, c === "#FF4D4D" ? "255,80,80" : "120,255,140"); };
  led(-250, rx > 0.05 && Math.floor(t * 8) % 2 === 0, "#6CFF8A"); led(-200, !!o.tx, "#FF4D4D");
  for (const [kx, a] of [[60, o.knob || 0], [200, 0.6]]) { ctx.save(); ctx.translate(kx, 92); ctx.rotate(a); rbox(-38, -38, 76, 76, 38, "#5A6173", 5); line(0, -30, 0, -8, 6, "#E6E9EF"); ctx.restore(); }
  if (o.mic !== false) { ctx.strokeStyle = "#1C2029"; ctx.lineWidth = 8; ctx.beginPath(); for (let k = 0; k <= 40; k++) { const u = k / 40, cx = 330 + u * 80, cy = 40 + u * 260; ctx.lineTo(cx + Math.cos(k * 1.3) * 16, cy + Math.sin(k * 1.3) * 16); } ctx.stroke();
    ctx.save(); ctx.translate(420, 330); ctx.rotate(-0.2); rbox(-60, -90, 120, 180, 40, "#2B303B", 6); ctx.fillStyle = "#1C2029"; for (let k = 0; k < 5; k++) ctx.fillRect(-36, -60 + k * 18, 72, 8); rbox(-70, -20, 14, 60, 6, o.tx ? "#FF4D4D" : "#5A6173", 3); ctx.restore(); }
  if (rx > 0.05) { ctx.strokeStyle = `rgba(160,220,255,${0.6 * rx})`; ctx.lineWidth = 6; for (let k = 1; k <= 3; k++) { const ph = (t * 1.6 + k / 3) % 1; ctx.globalAlpha = 1 - ph; ctx.beginPath(); ctx.arc(170, -25, 90 + ph * 160, -0.9, 0.9); ctx.stroke(); } ctx.globalAlpha = 1; }
  ctx.restore();
}
function recorder(x, y, s, t, o = {}) {   // portable cassette recorder with spinning reels and Mama's label
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rbox(-360, -200, 720, 400, 40, "#BFC5CE", 7); rbox(-330, -170, 220, 340, 24, "#8E96A3", 4); ctx.fillStyle = "#3A404C"; for (let i = 0; i < 6; i++) for (let j = 0; j < 9; j++) { circle(-300 + i * 32, -140 + j * 36, 9); ctx.fill(); }
  rbox(-80, -150, 410, 260, 18, "#2B303B", 6); rbox(-60, -130, 370, 220, 12, CREAM, 3);
  ctx.save(); ctx.translate(-30 + 155, -20 - 60); ctx.rotate(-0.04); ctx.fillStyle = "#C7463F"; ctx.font = HAND(54, 700); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(o.label || "Mama ♥", 0, 0); ctx.restore();
  rbox(-20, -40, 330, 110, 50, "#1C2029", 0);
  for (const rx of [45, 245]) { ctx.save(); ctx.translate(rx, 15); ctx.rotate((o.spin ?? 1) * t * 4); ctx.fillStyle = "#6B4A33"; circle(0, 0, rx < 100 ? 46 : 32); ctx.fill(); ctx.fillStyle = "#EDEFF2"; circle(0, 0, 22); ctx.fill(); ctx.fillStyle = "#1C2029"; for (let k = 0; k < 6; k++) { ctx.rotate(Math.PI / 3); ctx.fillRect(-3, 8, 6, 12); } ctx.restore(); }
  for (let k = 0; k < 5; k++) { const down = k === 1 && o.play; rbox(-60 + k * 78, -235 + (down ? 18 : 0), 64, 50, 10, k === 4 ? "#C7463F" : "#5A6173", 5); }
  ctx.fillStyle = "#1C2029"; ctx.font = `700 34px "JetBrains Mono", monospace`; ctx.textAlign = "center"; ctx.fillText(String(Math.floor(427 + t * 3) % 1000).padStart(3, "0"), 240, 160);
  if (o.play) { ctx.fillStyle = "#6CFF8A"; circle(-20, 160, 10); ctx.fill(); glow(-20, 160, 40, 0.7, "120,255,140"); }
  ctx.restore();
}
function mug(x, y, s, t, steam) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let k = 0; k < 5; k++) { const ph = (t * 0.5 + k / 5) % 1; ctx.strokeStyle = `rgba(255,255,255,${(0.15 + 0.55 * steam) * Math.sin(ph * Math.PI)})`; ctx.lineWidth = 14 + steam * 10; ctx.lineCap = "round"; ctx.beginPath();
    for (let j = 0; j <= 12; j++) { const u = j / 12, yy = -170 - ph * (200 + 160 * steam) - u * 90, xx = -40 + k * 20 + Math.sin(u * 5 + t * 3 + k) * (16 + 12 * steam); j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); }
  ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.beginPath(); ctx.ellipse(0, 6, 130, 22, 0, 0, 7); ctx.fill();
  ctx.lineWidth = 22; ctx.strokeStyle = OUT; ctx.beginPath(); ctx.arc(110, -80, 50, -1.2, 1.2); ctx.stroke(); ctx.lineWidth = 12; ctx.strokeStyle = "#C7463F"; ctx.stroke();
  rr(-110, -170, 220, 170, 26); fillStroke("#C7463F", 7); ctx.fillStyle = "#5A3520"; ctx.beginPath(); ctx.ellipse(0, -168, 104, 18, 0, 0, 7); ctx.fill();
  ctx.restore();
}
function battery(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rbox(-150, -140, 300, 150, 12, "#22262F", 6); rbox(-110, -170, 50, 34, 6, "#C7463F", 4); rbox(60, -170, 50, 34, 6, "#3A404C", 4); ctx.fillStyle = "#FFD23F"; ctx.font = MS(34, 900); ctx.textAlign = "center"; ctx.fillText("12V", 0, -50); ctx.restore(); }
function timerBox(x, y, s, t, on) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rbox(-110, -150, 220, 150, 14, "#E6E9EF", 6); rbox(-90, -130, 180, 60, 8, "#1C2029", 0); ctx.fillStyle = on ? "#FF6A5A" : "#7A2A2A"; ctx.font = `700 46px "JetBrains Mono", monospace`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("SOS", 0, -100);
  ctx.fillStyle = on ? "#6CFF8A" : "#2A3A2A"; circle(0, -38, 12); ctx.fill(); ctx.restore(); }
function cable(pts, c = "#1C2029") { ctx.strokeStyle = c; ctx.lineWidth = 10; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) { const m = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2]; ctx.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]); } const L = pts[pts.length - 1]; ctx.lineTo(L[0], L[1]); ctx.stroke(); }

// Keks the dog: side view facing right (o: flip, ph walk phase, mood happy|growl|eat|alert, tail, eyesOnly)
function dog(x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s); const ph = o.ph || 0, m = o.mood || "happy", walk = o.walk ? 1 : 0, wag = o.tail ?? 8;
  if (o.eyesOnly) { for (const k of [0, 30]) { glow(140 + k, -190, 40, 0.8, "255,220,120"); ctx.fillStyle = "#FFE9A0"; circle(140 + k, -190, 8); ctx.fill(); } ctx.restore(); return; }
  ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(0, 4, 150, 16, 0, 0, 7); ctx.fill();
  const legs = [[-80, 0], [-50, Math.PI], [55, Math.PI], [85, 0]]; for (const [lx, p0] of legs) { const a = walk * Math.sin(ph + p0) * 0.5; line(lx, -80, lx + Math.sin(a) * 70, -2, 20, KEKSD); line(lx, -80, lx + Math.sin(a) * 70, -2, 12, KEKS); }
  const ta = Math.sin((o.t || 0) * wag) * 0.5 + (m === "growl" ? -0.9 : 0); ctx.save(); ctx.translate(-105, -125); ctx.rotate(-0.9 + ta); rr(-10, -90, 22, 95, 11); fillStroke(KEKS, 5); ctx.restore();
  ctx.beginPath(); ctx.ellipse(0, -110, 120, 58, 0, 0, 7); fillStroke(KEKS, 6); ctx.fillStyle = KEKSL; ctx.beginPath(); ctx.ellipse(10, -82, 80, 22, 0, 0, 7); ctx.fill();
  if (m === "growl") { ctx.fillStyle = KEKSD; for (let k = 0; k < 7; k++) poly([[-80 + k * 24, -160], [-68 + k * 24, -196 - rnd(k) * 14], [-56 + k * 24, -160]]), ctx.fill(); }
  const hx = m === "eat" ? 150 : 125, hy = m === "eat" ? -70 : -180, hd = m === "eat" ? 0.7 : (m === "growl" ? 0.15 : 0);
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(hd);
  ctx.fillStyle = "#C7463F"; ctx.save(); ctx.rotate(-0.15); rr(-58, 30, 70, 22, 8); ctx.fill(); ctx.restore(); ctx.fillStyle = "#F5C344"; circle(-20, 62, 13); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.stroke();
  circle(0, 0, 58); fillStroke(KEKS, 6); ctx.beginPath(); ctx.ellipse(58, 18, 48, 30, 0.1, 0, 7); fillStroke(KEKSL, 5); ctx.fillStyle = OUT; circle(100, 10, 11); ctx.fill();
  const ear = m === "growl" ? -0.9 : (m === "alert" ? -0.4 : 0.25); ctx.save(); ctx.translate(-20, -40); ctx.rotate(ear); ctx.beginPath(); ctx.ellipse(-8, 30, 22, 46, 0.3, 0, 7); fillStroke(KEKSD, 5); ctx.restore();
  ctx.fillStyle = OUT; if (m === "happy" || m === "eat") { ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(18, -8, 11, Math.PI * 1.1, Math.PI * 1.9); ctx.strokeStyle = OUT; ctx.stroke(); } else { circle(20, -8, 10); ctx.fill(); ctx.fillStyle = "#FFF"; circle(23, -11, 3.5); ctx.fill(); }
  if (m === "growl") { ctx.lineWidth = 6; line(2, -26, 42, -16, 6); ctx.fillStyle = "#5A1E1E"; poly([[40, 34], [104, 30], [100, 50], [44, 52]]); ctx.fill(); ctx.fillStyle = "#FFF"; for (let k = 0; k < 5; k++) { poly([[46 + k * 12, 34], [58 + k * 12, 34], [52 + k * 12, 46]]); ctx.fill(); poly([[46 + k * 12, 52], [58 + k * 12, 52], [52 + k * 12, 41]]); ctx.fill(); } }
  else if (m === "happy") { ctx.fillStyle = "#E86A7A"; ctx.beginPath(); ctx.ellipse(70, 50, 14, 22 + 4 * Math.sin((o.t || 0) * 12), 0, 0, 7); ctx.fill(); }
  ctx.restore(); ctx.restore();
}
function cookiePack(x, y, s, n) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rr(-120, -200, 240, 200, 16); fillStroke("#2F6FD0", 6); ctx.fillStyle = "#FFFFFF"; ctx.font = MS(46, 900); ctx.textAlign = "center"; ctx.fillText("KEKSE", 0, -130);
  for (let k = 0; k < Math.min(4, n); k++) { ctx.fillStyle = "#D9A15A"; circle(-70 + k * 46, -40, 26); ctx.fill(); ctx.fillStyle = "#6B4A33"; circle(-76 + k * 46, -46, 4); ctx.fill(); circle(-62 + k * 46, -34, 4); ctx.fill(); } ctx.restore(); }

// ---------------------------------------------------------------- scenes
function fSummit(t, lt, S) {   // HOOK: top of the TV tower at night, radio in hand, SOS lamp blinking, city dark below
  bgv("#03050C", "#121A33", -500, 1100); stars(160, 900, 3); cityBelow(t, 1000, { light: [230, 1040] });
  ctx.fillStyle = "rgba(120,140,200,.08)"; ctx.fillRect(-500, 960, 2080, 60);
  const on = sosOn(t, S.sos ?? 0); lamp(840, 760, 1.25, on);
  ctx.fillStyle = "#151B2B"; ctx.fillRect(-500, 1300, 2080, 900); ctx.fillStyle = "#222A3E"; ctx.fillRect(-500, 1290, 2080, 26);
  for (let x = -460; x < 1600; x += 90) line(x, 1150, x, 1300, 9, "#2C3550"); line(-500, 1150, 1600, 1150, 14, "#3A4566"); line(-500, 1225, 1600, 1225, 8, "#2C3550");
  if (on) { ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(540, 1150, 900, 0.12, "255,240,200"); ctx.restore(); }
  kid(470, 1620, { s: 1.55, back: true, arm: "phone" }); ctx.fillStyle = "#2B303B"; rbox(560, 1080, 60, 110, 16, "#2B303B", 5); ctx.fillStyle = "#6CFF8A"; circle(590, 1100, 7); ctx.fill(); glow(590, 1100, 30, Math.floor(t * 8) % 2 ? 0.8 : 0.2, "120,255,140");
  wind(t, 30, 0.3);
}
function fRadioCU(t, lt, S) {   // radio close-up, static crackles
  bgv("#0B0F1C", "#1A2138"); const on = sosOn(t, S.sos ?? 0); if (on) glow(900, 300, 700, 0.25, "255,240,200");
  const k = S.kn ? clamp((t - S.kn) / 0.15) * clamp(1 - (t - S.kn - 0.5) / 0.6) : 0;
  cbRadio(540, 850, 1.4, { t, rx: 0.4 + 0.6 * k, static: k * 3, ch: "09" });
  if (k > 0) { ctx.strokeStyle = `rgba(200,230,255,${0.7 * k})`; ctx.lineWidth = 5; for (let i = 0; i < 10; i++) { const y = 500 + rnd(Math.floor(t * 30) + i) * 700; ctx.beginPath(); ctx.moveTo(-100, y); for (let x = -100; x < 1200; x += 60) ctx.lineTo(x, y + hash(Math.floor(t * 40) + x + i * 9) * 30); ctx.stroke(); } }
}
function fFaceCU(t, lt, S) {   // big face close-up, background tint by mood
  if (S.bg === "red") { bgv("#2A0B10", "#120508"); glow(540, 700, 900, 0.25 + 0.15 * Math.sin(t * 8), "255,60,60"); }
  else if (S.bg === "warm") { bgv("#2A1E14", "#120C08"); glow(760, 1000, 900, 0.45 + 0.1 * Math.sin(t * 3), "255,190,120"); }
  else { bgv("#0B0F1C", "#05070E"); if (sosOn(t, 0)) glow(900, 260, 700, 0.35, "255,240,200"); }
  const look = S.dart ? Math.sin(lt * 2.6) * 0.9 : (S.look || 0), push = 1 + 0.015 * Math.sin(lt * 3);
  kid(540, 2270, { s: 4.4 * push, mood: S.m2 && t >= S.m2 ? S.mood2 : (S.mood || "wide"), look });
  if (S.mic) { ctx.save(); ctx.translate(780, 1180); ctx.rotate(-0.35); rbox(-90, -140, 180, 280, 60, "#2B303B", 8); ctx.fillStyle = "#1C2029"; for (let k = 0; k < 6; k++) ctx.fillRect(-55, -100 + k * 26, 110, 12); rbox(-110, -30, 24, 90, 10, (S.press && t > S.press) ? "#FF4D4D" : "#5A6173", 4); ctx.restore();
    if (S.press && t > S.press) glow(690, 1180, 80, 0.6, "255,80,80"); }
  if (S.radio) { const a = talking(t, S.act); ctx.strokeStyle = `rgba(160,220,255,${0.3 + 0.6 * a})`; ctx.lineWidth = 8; for (let k = 1; k <= 3; k++) { const ph = (t * 1.5 + k / 3) % 1; ctx.globalAlpha = 1 - ph; ctx.beginPath(); ctx.arc(980, 1150, 80 + ph * 220, Math.PI * 0.8, Math.PI * 1.3); ctx.stroke(); } ctx.globalAlpha = 1; }
  if (S.dots && t > S.dots) { const n = 1 + Math.floor((t - S.dots) * 3) % 3; rbox(370, 300, 340, 120, 60, "#FFFFFF", 6); ctx.fillStyle = "#1C2433"; for (let k = 0; k < n; k++) { circle(460 + k * 80, 360, 20); ctx.fill(); } }
}
function fRewind(t, lt, S) {   // VHS rewind 18:00 → 06:00
  bgv("#0E1430", "#1B2347"); const u = clamp((t - S.s) / Math.max(0.6, (S.e - S.s) * 0.75));
  ctx.save(); ctx.globalAlpha = 0.55; for (let b = 0; b < 12; b++) { ctx.save(); ctx.beginPath(); ctx.rect(-500, -200 + b * 200, 2080, 200); ctx.clip(); ctx.translate(hash(Math.floor(t * 20) + b) * 60, 0); fSummit(t * -1 + 40, lt, { sos: 0 }); ctx.restore(); } ctx.restore();
  ctx.fillStyle = "rgba(10,14,40,.55)"; ctx.fillRect(-500, -500, 2080, 2920);
  for (let i = 0; i < 6; i++) { const y = (t * 900 + i * 380) % 2200 - 200; ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.fillRect(-500, y, 2080, 26); }
  ctx.fillStyle = "rgba(255,255,255,.08)"; for (let y = -200; y < 2100; y += 8) ctx.fillRect(-500, y, 2080, 2);
  txt("◀◀", 540, 720, MS(150, 900), "#FFFFFF", { stroke: 14, strokeColor: "#111" });
  txt(hhmm(lerp(18 * 60, 6 * 60, eio(u))), 540, 960, `700 230px "JetBrains Mono", monospace`, "#FFD23F", { stroke: 18, strokeColor: "#111" });
  txt("PLAY ▶", 860, 1180, `700 52px "JetBrains Mono", monospace`, "rgba(255,255,255,.85)", { alpha: Math.floor(t * 2) % 2 ? 1 : 0.4 });
}
function cellarStairs(t, S) {   // stairs down to the open basement door (warm light, humming)
  bgv("#0C0E14", "#1C202A"); const vx = 540, vy = 640;
  ctx.fillStyle = "#1A1D25"; poly([[-500, -500], [vx - 170, vy - 300], [vx - 170, vy + 330], [-500, 2400]]); ctx.fill(); ctx.fillStyle = "#20242E"; poly([[1580, -500], [vx + 170, vy - 300], [vx + 170, vy + 330], [1580, 2400]]); ctx.fill();
  ctx.fillStyle = "#3A3F4C"; ctx.fillRect(vx - 180, vy - 310, 360, 650); ctx.fillStyle = "#FFD98C"; ctx.fillRect(vx - 160, vy - 290, 320, 620); glow(vx, vy, 700, 0.55 + 0.08 * Math.sin(t * 2.2));
  ctx.save(); ctx.translate(vx - 160, vy - 290); ctx.transform(0.42, 0.1, 0, 1, 0, 0); rbox(0, 0, 320, 620, 6, "#4A3F36", 6); ctx.fillStyle = "#C9A23A"; circle(280, 320, 16); ctx.fill(); ctx.restore();
  for (let k = 0; k < 12; k++) { const d0 = k / 12, d1 = (k + 1) / 12, y0 = lerp(vy + 330, 2000, Math.pow(d0, 1.6)), y1 = lerp(vy + 330, 2000, Math.pow(d1, 1.6)), w0 = lerp(170, 900, Math.pow(d0, 1.2)), w1 = lerp(170, 900, Math.pow(d1, 1.2)), ym = lerp(y0, y1, 0.35);
    ctx.fillStyle = mixc("#5A4A3A", "#2B2F3A", d0); poly([[vx - w0, y0], [vx + w0, y0], [vx + w1, ym], [vx - w1, ym]]); ctx.fill(); ctx.fillStyle = mixc("#3A3026", "#1C2029", d0); poly([[vx - w1, ym], [vx + w1, ym], [vx + w1, y1], [vx - w1, y1]]); ctx.fill(); }
  const g = ctx.createLinearGradient(0, vy + 330, 0, 1500); g.addColorStop(0, "rgba(255,217,140,.45)"); g.addColorStop(1, "rgba(255,217,140,0)"); ctx.fillStyle = g; poly([[vx - 160, vy + 330], [vx + 160, vy + 330], [vx + 520, 1500], [vx - 520, 1500]]); ctx.fill();
  dust(t, 40, vx - 300, vy - 300, 600, 900);
  for (let k = 0; k < 4; k++) { const ph = (t * 0.35 + k / 4) % 1; ctx.globalAlpha = Math.sin(ph * Math.PI) * 0.9; ctx.fillStyle = "#FFE7B0"; ctx.font = "700 70px DejaVu Serif"; ctx.textAlign = "center"; ctx.fillText(k % 2 ? "♪" : "♫", vx + Math.sin(k * 3 + t) * 140, vy + 100 - ph * 420); } ctx.globalAlpha = 1;
}
function fCellar(t, lt, S) { cellarStairs(t, S); kid(220, 1640, { s: 1.3, back: true, arm: "reach" }); const bx = 470, by = 1150; ctx.save(); ctx.globalCompositeOperation = "lighter"; const g = ctx.createLinearGradient(bx, by, 540, 800); g.addColorStop(0, "rgba(255,250,220,.35)"); g.addColorStop(1, "rgba(255,250,220,0)"); ctx.fillStyle = g; poly([[bx, by - 20], [bx, by + 20], [700, 700], [400, 700]]); ctx.fill(); ctx.restore(); }
function fTape(t, lt, S) {   // the humming comes from an old cassette recorder
  bgv("#2A1E14", "#120C08"); glow(540, 900, 900, 0.5, "255,190,120"); ctx.fillStyle = "#4A3424"; ctx.fillRect(-500, 1130, 2080, 70); ctx.fillStyle = "#2E2016"; ctx.fillRect(-500, 1200, 2080, 1300);
  const z = S.close ? 1.55 : 1.0; recorder(S.close ? 470 : 540, S.close ? 980 : 940, z, t, { play: true });
  for (let k = 0; k < 6; k++) { const ph = (t * 0.45 + k / 6) % 1; ctx.globalAlpha = Math.sin(ph * Math.PI) * 0.85; ctx.fillStyle = "#FFE7B0"; ctx.font = "700 76px DejaVu Serif"; ctx.textAlign = "center"; ctx.fillText(k % 2 ? "♪" : "♫", 260 + Math.sin(k * 2.3 + t) * 120, 760 - ph * 420); } ctx.globalAlpha = 1;
  dust(t, 30, 0, 300, 1080, 900);
  if (S.loop) { const u = clamp((t - S.loop) / 0.35); if (u > 0) { ctx.save(); ctx.translate(540, 430); ctx.scale(backOut(u), backOut(u)); ctx.rotate(Math.sin(t * 2) * 0.05); rbox(-170, -95, 340, 190, 95, "#FFD23F", 7); ctx.fillStyle = OUT; ctx.font = "700 190px DejaVu Sans"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("∞", 0, 4); ctx.restore(); } }
}
function noteP(x, y, s, rot, S, t) {   // Mama's note; handwriting appears word by word
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = "rgba(0,0,0,.35)"; rr(-372, -452, 760, 920, 10); ctx.fill(); rbox(-380, -470, 760, 920, 10, CREAM, 5);
  ctx.strokeStyle = "rgba(60,90,160,.25)"; ctx.lineWidth = 3; for (let y = -340; y < 420; y += 110) { ctx.beginPath(); ctx.moveTo(-340, y + 40); ctx.lineTo(340, y + 40); ctx.stroke(); }
  ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; const L = S.hand || [];
  for (const [s0, yy, a, b, col, sz] of L) { if (!S.write) { ctx.fillStyle = col; ctx.font = HAND(sz, 700); ctx.fillText(s0, -320, yy); continue; } const u = clamp((t - a) / Math.max(0.2, b - a)); if (u <= 0) continue; ctx.font = HAND(sz, 700); const w = ctx.measureText(s0).width; ctx.save(); ctx.beginPath(); ctx.rect(-330, yy - sz, (w + 20) * u + 10, sz * 1.4); ctx.clip(); ctx.fillStyle = col; ctx.fillText(s0, -320, yy); ctx.restore();
    if (u < 1) { ctx.fillStyle = INK; circle(-320 + w * u, yy - 10, 6); ctx.fill(); } }
  if (S.ul && t > S.ul) { const u = clamp((t - S.ul) / 0.4); line(-325, 32, -325 + 200 * u, 38, 9, "#C7463F"); }
  ctx.restore();
}
function fNote(t, lt, S) {   // the note: found (small, on the shelf) or read (full screen)
  bgv("#2A1E14", "#120C08"); glow(540, 900, 900, 0.45, "255,190,120");
  if (S.find) { ctx.fillStyle = "#4A3424"; ctx.fillRect(-500, 1130, 2080, 70); ctx.fillStyle = "#2E2016"; ctx.fillRect(-500, 1200, 2080, 1300); recorder(330, 940, 0.7, t, { play: true }); const lift = eio(clamp((t - S.s - 0.6) / 0.9)); noteP(lerp(760, 560, lift), lerp(1100, 860, lift), lerp(0.36, 0.8, lift), lerp(-0.25, -0.04, lift), S, t); }
  else { noteP(540, 860, 1.12, -0.03, S, t); }
}
function phoneP(x, y, s, draw) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rbox(-230, -440, 460, 880, 60, "#1B2028", 8); ctx.save(); rr(-205, -405, 410, 810, 40); ctx.clip(); ctx.fillStyle = "#F4F6F8"; ctx.fillRect(-210, -410, 420, 820); draw(); ctx.restore(); ctx.fillStyle = "#1B2028"; rr(-60, -400, 120, 26, 13); ctx.fill(); ctx.restore(); }
function fMsg(t, lt, S) {   // callback to Tag 1: Mama's message at 03:12
  bgv("#120A10", "#05070E"); glow(540, 900, 800, 0.3 + 0.2 * Math.sin(t * 9), "255,60,60");
  const gl = Math.floor(t * 12) % 7 === 0 ? 1 : 0; ctx.save(); ctx.translate(gl * 14, 0);
  phoneP(540, 900, 1.25, () => { ctx.fillStyle = "#DDE3EA"; ctx.fillRect(-210, -410, 420, 120); txt("Mama ♥", 0, -330, MS(36, 800), INK); rbox(-180, -220, 330, 170, 26, "#FFFFFF", 3); ctx.fillStyle = INK; ctx.font = MS(28, 600); ctx.textAlign = "left"; ctx.fillText("Schatz, siehst du", -160, -170); ctx.fillText("das Licht am Him…", -160, -126);
    const p = 0.5 + 0.5 * Math.sin(t * 10); txt("03:12", 90, -78, `700 26px "JetBrains Mono", monospace`, `rgba(199,70,63,${0.5 + 0.5 * p})`); txt("nicht zugestellt", 0, 60, MS(26, 700), "#C7463F"); });
  ctx.restore(); if (gl) { ctx.fillStyle = "rgba(255,0,80,.15)"; ctx.fillRect(-500, 600 + rnd(Math.floor(t * 12)) * 600, 2080, 60); }
}
function streetP(t, S, off) {   // portrait street, scrolling with the walker
  const P = PAL.day; bgv("#8FA0B4", "#C9D2DC", -500, 1150);
  ctx.save(); ctx.translate(-((off * 0.3) % 340), 0); for (let k = -1; k < 6; k++) building(-60 + k * 340, 1150, 300, 520 + ((k + 9) % 3) * 160, ["#7F90A6", "#8C9DB2", "#99A8BA"][(k + 9) % 3], P, { seed: k + 20 }); ctx.restore();
  ctx.save(); ctx.translate(-(off % 1200), 0); for (let k = 0; k < 3; k++) { const bx = k * 1200; ctx.fillStyle = "#6E7D91"; ctx.fillRect(bx - 60, 600, 1260, 560); for (let i = 0; i < 2; i++) building(bx + i * 620 - 40, 1160, 560, 760, i ? "#A3B1C2" : "#95A4B6", P, { seed: k * 7 + i + 3, cw: 70, ch: 90 });
    ctx.fillStyle = "#10141E"; ctx.fillRect(bx + 520, 760, 70, 400); if (S.eyes && k === 1) { const a = clamp((t - S.eyes) / 0.3); if (a > 0) { ctx.save(); ctx.globalAlpha = a; ctx.translate(bx + 480, 1080); ctx.scale(0.5, 0.5); dog(0, 0, 1, { eyesOnly: true }); ctx.restore(); } } }
  ctx.restore();
  ctx.fillStyle = "#8995A3"; ctx.fillRect(-500, 1150, 2080, 40); ctx.fillStyle = P.street; ctx.fillRect(-500, 1190, 2080, 1300);
  ctx.save(); ctx.translate(-(off * 1.3 % 900), 0); for (let k = 0; k < 4; k++) { car(k * 900 + 200, 1560, 1.35, ["#A35D5D", "#6F8F7A", "#C9B27A"][k % 3], { door: k % 2 === 0, flip: k % 2 === 1 }); } ctx.restore();
  ctx.fillStyle = "rgba(255,255,255,.55)"; for (let k = 0; k < 16; k++) { const ph = (t * 0.25 + rnd(k)) % 1; ctx.save(); ctx.translate(1300 - ph * 1900, 1250 + rnd(k * 3) * 300 + Math.sin(t * 3 + k) * 20); ctx.rotate(t * 4 + k); ctx.fillRect(-14, -6, 28, 12); ctx.restore(); }
}
function fWalk(t, lt, S) { const off = lt * 260; streetP(t, S, off); rbox(385, 1080, 70, 120, 18, "#5A6E3A", 5); kid(470, 1420, { s: 1.25, pose: "walk", ph: lt * 6.5, mood: S.eyes && t > S.eyes ? "scared" : "calm", look: S.eyes && t > S.eyes ? -1 : 1 }); }
function fDogMeet(t, lt, S) { const off = 260 * (S.s - (S.walk0 || S.s)) + lt * 260; streetP(t, S, off); const dx = lerp(-200, 210, eout(clamp(lt / 1.0))); rbox(475, 1080, 70, 120, 18, "#5A6E3A", 5); dog(dx, 1450, 0.95, { walk: 1, ph: lt * 9, t, mood: "happy" }); kid(560, 1420, { s: 1.25, pose: "walk", ph: lt * 6.5, mood: "happy", look: -1 }); }
function fTag(t, lt, S) {   // collar tag close-up: "KEKS"
  bg(KEKS); ctx.strokeStyle = "rgba(138,90,46,.5)"; ctx.lineWidth = 6; for (let i = 0; i < 120; i++) { const x = -300 + rnd(i * 3) * 1700, y = -300 + rnd(i * 5) * 2500; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 20, y + 30, x + 10, y + 60); ctx.stroke(); }
  ctx.save(); ctx.translate(540, 560); ctx.rotate(-0.06); rbox(-700, -70, 1400, 140, 20, "#C7463F", 7); for (let k = -6; k <= 6; k++) { ctx.fillStyle = "#A8352F"; circle(k * 110, 0, 10); ctx.fill(); } ctx.restore();
  const sw = Math.sin(t * 2.2) * 0.08; ctx.save(); ctx.translate(540, 620); ctx.rotate(sw); line(0, 0, 0, 160, 14, "#9AA3AE"); circle(0, 0, 30); ctx.strokeStyle = "#9AA3AE"; ctx.lineWidth = 12; ctx.stroke();
  ctx.translate(0, 470); const g = ctx.createLinearGradient(-300, -300, 300, 300); g.addColorStop(0, "#FFE48A"); g.addColorStop(0.5, "#E6B53C"); g.addColorStop(1, "#C9932A"); ctx.fillStyle = g; circle(0, 0, 320); ctx.fill(); ctx.strokeStyle = "#8A6A1E"; ctx.lineWidth = 12; ctx.stroke();
  ctx.strokeStyle = "rgba(138,106,30,.6)"; ctx.lineWidth = 5; circle(0, 0, 270); ctx.stroke(); const u = S.word ? clamp((t - S.word) / 0.25) : 1;
  ctx.globalAlpha = u; txt("KEKS", 0, 10, MS(170, 900), "#5A3E10", {}); ctx.globalAlpha = 1;
  const sp = (t * 0.6) % 1; ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.rotate(-0.6); const sg = ctx.createLinearGradient(-400 + sp * 800, 0, -300 + sp * 800, 0); sg.addColorStop(0, "rgba(255,255,255,0)"); sg.addColorStop(0.5, "rgba(255,255,255,.45)"); sg.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = sg; ctx.fillRect(-400, -400, 800, 800); ctx.restore(); ctx.restore();
}
function fCookies(t, lt, S) {   // Keks eats half the pack. Passt.
  bgv("#9FB3C8", "#DCE4EC", -500, 1200); ctx.fillStyle = "#7D8DA1"; for (let k = 0; k < 6; k++) ctx.fillRect(-100 + k * 220, 500 - rnd(k) * 200, 200, 800); ctx.fillStyle = "#8995A3"; ctx.fillRect(-500, 1200, 2080, 40); ctx.fillStyle = "#5E6977"; ctx.fillRect(-500, 1240, 2080, 1200);
  const n = Math.round(lerp(12, 6, clamp((t - S.s - 0.3) / 2.0))); cookiePack(800, 1460, 1.25, n);
  dog(560, 1500, 1.35, { mood: "eat", t, tail: 14 });
  for (let i = 0; i < 24; i++) { const ph = (t * 1.4 + rnd(i)) % 1; ctx.fillStyle = "#D9A15A"; const a = rnd(i * 3) * Math.PI - Math.PI; ctx.fillRect(760 + Math.cos(a) * ph * 260, 1380 + Math.sin(a) * ph * 220 + ph * ph * 300, 14, 12); }
  const happy = S.passt && t > S.passt; kid(230, 1560, { s: 1.35, mood: happy ? "happy" : "sad", arm: happy ? "shout" : "down" });
  txt(`KEKSE: ${n}`, 540, 560, `700 96px "JetBrains Mono", monospace`, "#FFFFFF", { stroke: 14, strokeColor: "#111" });
}
function fTowerUp(t, lt, S) {   // low angle: the TV tower at noon, kid + dog tiny at the bottom
  bgv("#7F99B8", "#D5DFEA", -500, 1900); ctx.fillStyle = "rgba(255,255,255,.7)"; for (let k = 0; k < 5; k++) { const x = ((t * 18 + k * 300) % 1700) - 300, y = 200 + k * 170; ctx.beginPath(); ctx.ellipse(x, y, 160, 40, 0, 0, 7); ctx.ellipse(x + 90, y - 20, 110, 40, 0, 0, 7); ctx.fill(); }
  ctx.fillStyle = "#5F6E82"; poly([[340, 2100], [740, 2100], [590, 620], [490, 620]]); ctx.fill(); ctx.fillStyle = "#4E5B6D"; poly([[540, 2100], [740, 2100], [590, 620], [540, 620]]); ctx.fill();
  ctx.fillStyle = "#6C7B90"; circle(540, 480, 230); ctx.fill(); ctx.fillStyle = "#56647A"; ctx.beginPath(); ctx.arc(540, 480, 230, -Math.PI / 2, Math.PI / 2); ctx.fill(); ctx.fillStyle = "#2C3446"; ctx.fillRect(310, 450, 460, 50); ctx.fillStyle = "#9FB3C8"; for (let k = -5; k <= 5; k++) ctx.fillRect(540 + k * 40 - 12, 458, 24, 34);
  ctx.fillStyle = "#5F6E82"; ctx.fillRect(522, -100, 36, 360); ctx.fillStyle = "#C7463F"; ctx.fillRect(522, -40, 36, 50); ctx.fillRect(522, 90, 36, 50);
  ctx.fillStyle = "#4A5568"; ctx.fillRect(-500, 1780, 2080, 700); kid(470, 1800, { s: 0.6, back: true }); dog(600, 1800, 0.36, { t, mood: "alert" });
}
function fLift(t, lt, S) {   // dead elevator: button pressed, nothing
  bg("#B9C2CD"); ctx.fillStyle = "#A9B3C0"; for (let y = -500; y < 2400; y += 140) ctx.fillRect(-500, y, 2080, 6);
  rbox(140, 460, 560, 1100, 10, "#8E99A8", 8); ctx.fillStyle = "#AEB8C5"; ctx.fillRect(160, 480, 255, 1060); ctx.fillRect(425, 480, 255, 1060); line(420, 480, 420, 1540, 8);
  rbox(250, 360, 340, 80, 12, "#1C2029", 5); txt("– –", 420, 402, `700 56px "JetBrains Mono", monospace`, "#3A2A2A");
  rbox(780, 820, 160, 300, 20, "#D5DCE5", 6); const pr = S.press || []; let p = 0; for (const a of pr) if (t > a && t < a + 0.18) p = 1;
  ctx.fillStyle = p ? "#8E99A8" : "#C9D1DB"; circle(860, 930, 46 - p * 4); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 6; ctx.stroke(); txt("▲", 860, 932, "700 46px DejaVu Sans", "#5A6173");
  ctx.fillStyle = "#C9D1DB"; circle(860, 1040, 46); ctx.fill(); ctx.stroke(); txt("▼", 860, 1042, "700 46px DejaVu Sans", "#5A6173");
  ctx.fillStyle = "#5C6B7F"; ctx.fillRect(-500, 1560, 2080, 900); kid(760, 1560, { s: 1.15, arm: "reach", mood: p ? "shout" : "sad", look: 1 });
}
function fStairs(t, lt, S) {   // the climb: endless stairs + step counter rolling to 986
  bg("#5C6472"); const u = clamp((t - S.s) / Math.max(0.5, S.e - S.s - 0.2)), off = lt * 420;
  ctx.fillStyle = "#4D5462"; for (let k = -2; k < 8; k++) { const y = ((k * 420 + off) % 2940) - 500; ctx.fillRect(-500, y, 2080, 12); }
  for (let k = -1; k < 4; k++) { const y = ((k * 900 + off * 1.0) % 2700) - 400; rbox(80, y, 220, 110, 10, "#E6E9EF", 5); txt(`ETAGE ${Math.max(1, Math.floor(u * 40) + 3 - k)}`, 190, y + 56, MS(34, 900), "#1C2433"); rbox(820, y + 300, 90, 260, 8, "#AFC4DA", 5); }
  const slope = 0.62, sw = 90, sh = sw * slope, sx = (off * 0.9) % sw, sy = (x) => 1900 - (x + 500) * slope;
  ctx.fillStyle = "#3A404C"; poly([[-500, 2400], [-500, sy(-500)], [1580, sy(1580)], [1580, 2400]]); ctx.fill();
  for (let k = -2; k < 26; k++) { const x = -500 + k * sw - sx, y = sy(x + sw); ctx.fillStyle = "#8E99A8"; ctx.fillRect(x, y, sw + 1, sy(x) - y + 1); ctx.fillStyle = "#AEB8C5"; ctx.fillRect(x, y, sw + 1, 12); }
  line(-500, sy(-500) - 260, 1580, sy(1580) - 260, 10, "#C9D1DB"); for (let k = -2; k < 14; k++) { const x = -500 + k * 180 - (off * 0.9) % 180; line(x, sy(x) - 260, x, sy(x) - 40, 6, "#C9D1DB"); }
  const ky = (x) => sy(x) - 2; kid(480, ky(480), { s: 1.1, pose: "walk", ph: lt * 7, lean: 22, mood: u > 0.6 ? "sad" : "calm", look: 1 }); dog(760, ky(760) + 2, 0.7, { walk: 1, ph: lt * 11, t, mood: "happy" });
  if (u > 0.55) for (let k = 0; k < 3; k++) { const ph = (t * 1.5 + k / 3) % 1; ctx.fillStyle = `rgba(150,200,255,${1 - ph})`; circle(560 + k * 22, ky(480) - 440 + ph * 60, 9); ctx.fill(); }
  const n = Math.round(986 * eio(u)); txt(String(n), 540, 470, `700 200px "JetBrains Mono", monospace`, "#FFD23F", { stroke: 18, strokeColor: "#111" }); txt("STUFEN", 540, 600, MS(66, 900), "#FFFFFF", { stroke: 12, strokeColor: "#111" });
  rbox(190, 660, 700, 34, 17, "rgba(0,0,0,.45)", 4); rbox(194, 664, 692 * u, 26, 13, "#FFD23F", 0);
}
function topRoomBg(t, S, sky) {   // inside the tower sphere: slanted windows, sky and city far below
  bg("#2B3142"); const W0 = 120, W1 = 960, y0 = 300, y1 = 1180;
  ctx.save(); rr(W0, y0, W1 - W0, y1 - y0, 20); ctx.clip(); ctx.fillStyle = vgrad(y0, y1, [[0, sky[0]], [1, sky[1]]]); ctx.fillRect(W0, y0, W1 - W0, y1 - y0);
  if (sky[2]) { stars(70, 600, 9, sky[2]); } ctx.fillStyle = sky[3] || "#56647A"; for (let k = 0; k < 14; k++) ctx.fillRect(W0 + k * 66, 980 - rnd(k + 4) * 140, 58, 400);
  if (sky[4]) { ctx.fillStyle = sky[4]; for (let k = 0; k < 14; k++) for (let j = 0; j < 4; j++) if (rnd(k * 9 + j) < 0.4) ctx.fillRect(W0 + k * 66 + 10, 1000 - rnd(k + 4) * 140 + j * 30, 10, 12); }
  ctx.restore(); for (let k = 1; k < 5; k++) line(W0 + k * (W1 - W0) / 5, y0, W0 + k * (W1 - W0) / 5 + 30, y1, 14, "#1C2130"); rr(W0, y0, W1 - W0, y1 - y0, 20); ctx.strokeStyle = "#1C2130"; ctx.lineWidth = 18; ctx.stroke();
  ctx.fillStyle = "#3A4052"; ctx.fillRect(-500, 1180, 2080, 1300); ctx.fillStyle = "#454C60"; ctx.fillRect(-500, 1180, 2080, 30);
}
function fTop(t, lt, S) {   // nobody. battery, timer, lamp
  topRoomBg(t, S, ["#9FB3C8", "#E2E8EF", 0, "#7D8DA1"]); const on = sosOn(t, S.s);
  battery(260, 1200, 1.1); timerBox(560, 1200, 1.0, t, on); cable([[310, 1030], [400, 1090], [460, 1110]], "#C7463F"); cable([[660, 1120], [740, 1080], [830, 1040]]);
  lamp(860, 820, 0.85, on); if (on) { ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(860, 800, 600, 0.25, "255,240,200"); ctx.restore(); }
  kid(130, 1560, { s: 0.95, mood: "wide", look: 1 }); dog(60, 1580, 0.5, { t, mood: "alert", flip: false });
  const hl = S.hl || []; const lab = [["AUTOBATTERIE", 290, 900], ["ZEITSCHALTUHR", 560, 1000], ["LAMPE", 840, 600]];
  lab.forEach(([s0, x, y], i) => { if (hl[i] == null) return; const u = clamp((t - hl[i]) / 0.3); chip(s0, x, y, 40, "#FFD23F", "#1C2433", u, { rot: (i - 1) * 0.04 }); });
}
function fSOS(t, lt, S) {   // the SOS sends itself
  bg("#0A0D16"); const on = sosOn(t, S.s); lamp(540, 860, 1.9, on); if (on) { ctx.fillStyle = "rgba(255,246,218,.25)"; ctx.fillRect(-500, -500, 2080, 2920); }
  const c = ((t - S.s) % 4.2 + 4.2) % 4.2; let cur = -1; for (let i = 0; i < 9; i++) if (c >= SOS[i]) cur = i;
  for (let i = 0; i < 9; i++) { const x = 540 + (i - 4) * 100, lit = i === cur && on; ctx.fillStyle = lit ? "#FFD23F" : "rgba(255,255,255,.35)"; if (i >= 3 && i <= 5) { rr(x - 36, 538, 72, 24, 12); ctx.fill(); } else { circle(x, 550, 16); ctx.fill(); } if (lit) glow(x, 550, 60, 0.7, "255,210,63"); }
  timerBox(190, 1240, 0.8, t, on);
}
function fCoffee(t, lt, S) {   // a cup of coffee on the table – still warm
  topRoomBg(t, S, ["#9FB3C8", "#E2E8EF", 0, "#7D8DA1"]); ctx.fillStyle = "#6B4A33"; ctx.fillRect(-500, 1150, 2080, 60); ctx.fillStyle = "#553A28"; ctx.fillRect(-500, 1210, 2080, 1300);
  const warm = S.warm ? clamp((t - S.warm) / 0.4) : 0; if (warm) { ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(540, 1000, 500, 0.35 * warm, "255,140,60"); ctx.restore(); }
  mug(540, 1160, 1.9, t, warm); dog(1060, 1500, 1.3, { flip: true, t, mood: warm ? "alert" : "happy" });
  if (warm) { ctx.strokeStyle = `rgba(255,170,90,${0.5 * warm})`; ctx.lineWidth = 5; for (let k = 0; k < 4; k++) { ctx.beginPath(); for (let y = 0; y < 300; y += 10) { const x = 330 + k * 140 + Math.sin(y * 0.05 + t * 6 + k) * 12; y ? ctx.lineTo(x, 880 - y) : ctx.moveTo(x, 880 - y); } ctx.stroke(); } }
}
function fCh9(t, lt, S) {   // radio on channel 9 + fact; time-lapse to the evening outside
  const u = S.tl0 ? clamp((t - S.tl0) / (S.tl1 - S.tl0)) : 0, k0 = clamp(u * 2), k1 = clamp(u * 2 - 1);
  const top = k1 > 0 ? mixc("#3B3F6B", "#070A16", k1) : mixc("#9FB3C8", "#3B3F6B", k0), bot = k1 > 0 ? mixc("#E8956A", "#1A2140", k1) : mixc("#E2E8EF", "#E8956A", k0);
  topRoomBg(t, S, [top, bot, k1, k1 > 0.5 ? "#141A2C" : mixc("#7D8DA1", "#3E4660", k0), null]);
  ctx.fillStyle = "#6B4A33"; ctx.fillRect(-500, 1150, 2080, 60); ctx.fillStyle = "#553A28"; ctx.fillRect(-500, 1210, 2080, 1300);
  cbRadio(470, 1000, 1.0, { t, rx: 0.15, ch: "09" }); mug(910, 1160, 0.6, t, 0.2);
  if (u > 0 && u < 1) { txt("ZEITRAFFER ▶▶", 540, 1270, MS(44, 900), "#FFFFFF", { stroke: 10, strokeColor: "#111", alpha: 0.6 + 0.4 * Math.sin(t * 10) }); }
  if (S.fact) { const a = clamp((t - S.fact) / 0.35); if (a > 0) { ctx.save(); ctx.translate(540, 520); const k = backOut(a); ctx.scale(k, k); rbox(-450, -120, 900, 240, 40, "#FFFFFF", 7); rbox(-430, -100, 150, 200, 28, "#2F6FD0", 0); txt("FAKT", -355, 0, MS(44, 900), "#FFFFFF");
    ctx.fillStyle = "#1C2433"; ctx.font = MS(46, 900); ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText("CB-Funk Kanal 9", -250, -38); ctx.font = MS(40, 700); ctx.fillText("gilt als Notrufkanal", -250, 30); ctx.restore(); } }
}
function fAnswer(t, lt, S) {   // the stranger answers through the speaker
  const a = talking(t, S.act); bgv("#1A0A10", "#05070E"); glow(540, 900, 900, 0.18 + 0.2 * a * (0.6 + 0.4 * Math.abs(hash(Math.floor(t * 20)))), "255,60,60");
  cbRadio(540, 900, 1.22, { t, rx: 0.3 + 0.7 * a, static: a * 0.6, ch: "09", mic: false });
  ctx.strokeStyle = `rgba(255,120,120,${0.5 + 0.5 * a})`; ctx.lineWidth = 8; ctx.beginPath(); for (let x = 60; x <= 1020; x += 12) { const y = 1260 + Math.sin(x * 0.04 + t * 22) * 60 * a * (0.4 + 0.6 * Math.abs(hash(Math.floor(x / 12) + Math.floor(t * 18) * 101))); x === 60 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke();
  if (S.hbf) chip("HAUPTBAHNHOF", 540, 470, 52, "#FFFFFF", "#1C2433", clamp((t - S.hbf) / 0.3), { rot: -0.03 });
}
function fGrowl(t, lt, S) { bgv("#2A0B10", "#120508"); glow(540, 900, 900, 0.3 + 0.2 * Math.sin(t * 9), "255,60,60"); const sh = Math.sin(t * 60) * 4; dog(240 + sh, 1650, 3.1, { t, mood: "growl" }); }
function fDial(t, lt, S) {   // turning the dial to another channel… static, then silence
  bgv("#0B0F1C", "#1A2138"); const u = clamp((t - S.s - 0.4) / 1.6), ch = Math.round(lerp(9, 23, eio(u)));
  cbRadio(540, 900, 1.25, { t, rx: u > 0 && u < 1 ? 0.6 : 0.1, static: u > 0 && u < 1 ? 2 : 0, ch: String(ch).padStart(2, "0"), knob: u * 5, mic: false });
  if (u > 0 && u < 1) { ctx.fillStyle = "rgba(255,255,255,.06)"; for (let i = 0; i < 300; i++) ctx.fillRect(rnd(i + Math.floor(t * 30) * 300) * 1080, rnd(i * 7 + Math.floor(t * 30)) * 1920, 4, 4); }
}
function fCount(t, lt, S) {   // night at the top: MENSCHEN GEFUNDEN rolls 0 → 2
  bgv("#03050C", "#121A33", -500, 1000); stars(160, 850, 3); cityBelow(t, 960, { light: [640, 1010] }); const on = sosOn(t, 0); lamp(860, 740, 0.9, on);
  ctx.fillStyle = "#151B2B"; ctx.fillRect(-500, 1250, 2080, 1200); line(-500, 1120, 1600, 1120, 14, "#3A4566"); for (let x = -460; x < 1600; x += 90) line(x, 1120, x, 1250, 9, "#2C3550");
  kid(230, 1260, { s: 1.0, back: true }); dog(470, 1260, 0.6, { t, flip: true, mood: "alert", tail: 4 });
  const v = keyed(S.roll, t), big = v < 1.5 ? (v < 0.5 ? "0" : "1") : "2", q = big === "1" ? "?" : "";
  const fa = S.wem ? 1 - clamp((t - S.wem + 0.05) / 0.2) : 1; ctx.save(); ctx.globalAlpha *= fa; txt("MENSCHEN GEFUNDEN", 540, 430, MS(56, 900), "#FFFFFF", { stroke: 12, strokeColor: "#111" }); const pop = 1 + 0.15 * Math.max(0, 1 - Math.abs(v - Math.round(v)) * 4);
  ctx.save(); ctx.translate(540, 640); ctx.scale(pop, pop); txt(big + q, 0, 0, `700 280px "JetBrains Mono", monospace`, "#FFD23F", { stroke: 22, strokeColor: "#111" }); ctx.restore(); ctx.restore();
  wind(t, 20, 0.25);
}
function iconRadio(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rbox(-60, -40, 120, 80, 14, "#2B303B", 5); rbox(-48, -28, 50, 30, 6, "#9FD39A", 0); ctx.fillStyle = "#1C2029"; for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { circle(22 + i * 14, -16 + j * 16, 5); ctx.fill(); } line(40, -40, 60, -90, 6); ctx.restore(); }
function iconMama(x, y, s, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = "#E8516A"; ctx.beginPath(); ctx.moveTo(0, 40); ctx.bezierCurveTo(-90, -20, -40, -80, 0, -40); ctx.bezierCurveTo(40, -80, 90, -20, 0, 40); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 5; ctx.stroke();
  ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 6; ctx.beginPath(); for (let k = -40; k <= 40; k += 4) { const yy = -8 + Math.sin(k * 0.3 + t * 8) * (12 - Math.abs(k) * 0.25); k === -40 ? ctx.moveTo(k, yy) : ctx.lineTo(k, yy); } ctx.stroke(); ctx.restore(); }
function fChoice(t, lt, S) {   // FUNK / MAMA / KEKS – three ways to Tag 3
  bgv("#05070F", "#141B33"); stars(120, 1900, 5, 0.7); if (sosOn(t, 0)) glow(540, 200, 700, 0.15, "255,240,200");
  const C = [["FUNK", "zum Hauptbahnhof", "#5BB8FF", (x, y) => iconRadio(x, y, 1.1)], ["MAMA", "ihr Signal suchen", "#FF7A93", (x, y) => iconMama(x, y, 1.1, t)], ["KEKS", "dem Hund folgen", "#F5B83D", (x, y) => dog(x - 20, y + 60, 0.42, { t, mood: "happy" })]];
  const at = S.cards || [], cur = at.reduce((c, a, i) => (t >= a ? i : c), -1), fin = S.cta && t >= S.cta;
  C.forEach(([nm, sub, col, ic], i) => { if (at[i] == null) return; const u = clamp((t - at[i]) / 0.35); if (u <= 0) return; const y = 480 + i * 290, act = fin ? 0.6 + 0.4 * Math.sin(t * 5 + i * 2.1) : (i === cur ? 1 : 0.35);
    ctx.save(); ctx.translate(lerp(i % 2 ? 1400 : -400, 540, eout(u)), y); const k = fin ? 1 + 0.03 * Math.sin(t * 5 + i * 2.1) : (i === cur ? 1.04 : 0.97); ctx.scale(k, k);
    if (act > 0.5) glow(0, 0, 520, 0.25 * act, col === "#5BB8FF" ? "91,184,255" : col === "#FF7A93" ? "255,122,147" : "245,184,61");
    rbox(-450, -120, 900, 240, 40, `rgba(20,26,44,${0.85})`, 0); ctx.strokeStyle = col; ctx.lineWidth = 8 + 4 * act; rr(-450, -120, 900, 240, 40); ctx.stroke();
    if (i === cur && !fin) { const ph = ((t - at[i]) * 0.8) % 1; ctx.save(); rr(-450, -120, 900, 240, 40); ctx.clip(); ctx.globalCompositeOperation = "lighter"; const sg = ctx.createLinearGradient(-600 + ph * 1400, 0, -450 + ph * 1400, 0); sg.addColorStop(0, "rgba(255,255,255,0)"); sg.addColorStop(0.5, "rgba(255,255,255,.22)"); sg.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = sg; ctx.fillRect(-450, -120, 900, 240); ctx.restore(); }
    ctx.globalAlpha = 0.45 + 0.55 * act; ic(-320, 0); txt(nm, 60, -30, MS(110, 900), col, { stroke: 12, strokeColor: "#111", align: "center" }); txt(sub, 60, 62, MS(42, 700), "#FFFFFF"); ctx.restore(); });
  if (fin) { const p = 1 + 0.05 * Math.sin(t * 7), two = S.cta2 && t >= S.cta2; ctx.save(); ctx.translate(540, 1215); ctx.scale(p, p); txt(two ? "TAG 3 ENTSCHEIDET IHR" : "FUNK, MAMA ODER KEKS?", 0, 0, MS(two ? 58 : 66, 900), "#FFD23F", { stroke: 12, strokeColor: "#111" }); ctx.restore(); }
}
const DRAW = { summit: fSummit, radio: fRadioCU, face: fFaceCU, rewind: fRewind, cellar: fCellar, tape: fTape, note: fNote, msg: fMsg, walk: fWalk, dogmeet: fDogMeet, tag: fTag, cookies: fCookies,
  towerup: fTowerUp, lift: fLift, stairs: fStairs, top: fTop, sos: fSOS, coffee: fCoffee, ch9: fCh9, answer: fAnswer, growl: fGrowl, dial: fDial, count: fCount, choice: fChoice };

// ---------------------------------------------------------------- HUD: TAG 2 · clock · MENSCHEN counter (+1 HUND)
function hudSpot(t) {
  const H = SPOTK.hud, a = clamp((t - H.show) / 0.3); if (a <= 0 || COVER) return; ctx.save(); ctx.globalAlpha = a;
  rbox(48, 168, 150, 70, 35, "#FFD23F", 5); txt("TAG 2", 123, 204, MS(36, 900), "#1C2433");
  const m = keyed(H.clock, t); rbox(212, 168, 196, 70, 35, "rgba(10,14,24,.82)", 0); txt(hhmm(m), 310, 205, `700 44px "JetBrains Mono", monospace`, "#FFFFFF");
  const pv = keyed(H.people, t), pn = pv < 0.5 ? "0" : pv < 1.5 ? "1?" : "2", pop = 1 + 0.25 * Math.max(0, 1 - Math.abs(pv - Math.round(pv)) * 5) * (pv > 0.05 ? 1 : 0);
  ctx.save(); ctx.translate(800, 203); ctx.scale(pop, pop); rbox(-230, -35, 460, 70, 35, "rgba(10,14,24,.82)", 0); txt("MENSCHEN:", -60, 2, MS(34, 900), "#FFFFFF"); txt(pn, 140, 2, `700 46px "JetBrains Mono", monospace`, pv > 0.5 ? "#FF6A5A" : "#FFD23F"); ctx.restore();
  if (t > H.dog) chip("+1 HUND", 920, 290, 30, "#F5B83D", "#1C2433", clamp((t - H.dog) / 0.3), { sw: 4 });
  ctx.restore();
}
