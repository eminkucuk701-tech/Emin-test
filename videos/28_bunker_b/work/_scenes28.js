// ---------------------------------------------------------------- Folge 28 "100 Tage im Bunker – Teil 2 (Ende B)": you stay down – the shelf, the floor hatch, the emergency well, knocking from below
function shelfBase() {   // footprint of the steel rack on the floor (hides what lies under it)
  ctx.fillStyle = "#1B222E"; poly([[594, 894], [966, 894], [994, 946], [566, 946]]); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
  line(600, 900, 960, 900, 3, "rgba(200,215,235,.18)");
}
function floorHatch(t, S) {   // the hatch in the floor, seen from the side (perspective ellipse)
  const j = knockShake(t, S.knocks), f = Math.floor(t * 60), cx = 730 + j * hash(f) * 7, cy = 926 - j * 9 * Math.abs(hash(f + 3));
  ctx.fillStyle = "rgba(4,7,12,.45)"; ctx.beginPath(); ctx.ellipse(740, 934, 182, 36, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#2A3342"; ctx.beginPath(); ctx.ellipse(730, 928, 170, 32, 0, 0, 7); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
  const g = ctx.createLinearGradient(cx - 140, 0, cx + 140, 0); g.addColorStop(0, "#8696AC"); g.addColorStop(1, "#4A586E");
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy, 140, 24, 0, 0, 7); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
  ctx.strokeStyle = "#B24534"; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(cx, cy - 1, 50, 9, 0, 0, 7); ctx.stroke(); line(cx - 50, cy - 1, cx + 50, cy - 1, 4, "#7E2E22"); line(cx, cy - 10, cx, cy + 8, 4, "#7E2E22");
  ctx.save(); ctx.translate(cx + 70, cy + 9); ctx.scale(1, 0.24); ctx.fillStyle = "rgba(217,181,60,.75)"; ctx.font = MS(30, 900); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("NOTBRUNNEN", 0, 0); ctx.restore();
  const b = belowAt(t, S); if (b > 0) { ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.strokeStyle = `rgba(255,236,190,${0.55 * b})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(cx, cy, 142, 26, 0, 0, 7); ctx.stroke(); glow(cx, cy, 220, 0.25 * b, "255,226,170"); ctx.restore(); }
}
function belowAt(t, S) {   // light from below, flickering through the gaps
  if (!S.below || t < S.below[0] || t > S.below[1]) return 0; return clamp((t - S.below[0]) / 0.3) * clamp((S.below[1] - t) / 0.3) * (0.75 + 0.25 * rnd(Math.floor(t * 14)));
}
function floorTop() {   // concrete floor seen from above: slabs, joints, stains, cracks
  ctx.fillStyle = "#3C4859"; ctx.fillRect(-420, -560, 2760, 2200);
  for (let j = 0; j < 6; j++) for (let i = 0; i < 7; i++) { ctx.fillStyle = `rgba(${rnd(i * 7 + j * 13) > 0.5 ? "255,255,255" : "0,0,0"},${0.03 + 0.05 * rnd(i * 3 + j * 5)})`; ctx.fillRect(-420 + i * 420 + 4, -560 + j * 420 + 4, 412, 412); }
  ctx.strokeStyle = "rgba(10,14,22,.55)"; ctx.lineWidth = 5;
  for (let i = 0; i <= 7; i++) { ctx.beginPath(); ctx.moveTo(-420 + i * 420, -560); ctx.lineTo(-420 + i * 420, 1640); ctx.stroke(); }
  for (let j = 0; j <= 6; j++) { ctx.beginPath(); ctx.moveTo(-420, -560 + j * 420); ctx.lineTo(2340, -560 + j * 420); ctx.stroke(); }
  for (let i = 0; i < 26; i++) { ctx.fillStyle = `rgba(14,18,26,${0.1 + 0.12 * rnd(i * 5)})`; ctx.beginPath(); ctx.ellipse(-300 + rnd(i * 11) * 2500, -400 + rnd(i * 17) * 2000, 30 + rnd(i) * 120, 14 + rnd(i * 3) * 50, rnd(i * 2) * 3, 0, 7); ctx.fill(); }
  ctx.strokeStyle = "rgba(8,10,16,.6)"; ctx.lineWidth = 3;
  for (let k = 0; k < 6; k++) { let x = -200 + rnd(k * 31) * 2300, y = -300 + rnd(k * 37) * 1800; ctx.beginPath(); ctx.moveTo(x, y); for (let q = 0; q < 6; q++) { x += 30 + rnd(k * 9 + q) * 50; y += (rnd(k * 5 + q * 3) - 0.5) * 70; ctx.lineTo(x, y); } ctx.stroke(); }
  ctx.strokeStyle = "rgba(205,214,228,.16)"; ctx.lineWidth = 7;   // scrape marks where the shelf was pushed away
  for (const y of [190, 260, 930, 1000]) { ctx.beginPath(); ctx.moveTo(1330, y); ctx.quadraticCurveTo(1700, y + 10, 2100, y + 4); ctx.stroke(); }
}
const VENTS = [0, 0.5, -0.5, Math.PI, Math.PI - 0.5, Math.PI + 0.5];
function hatchTop(cx, cy, r, t, o = {}) {   // round steel floor hatch from above: collar, bolts, stencil, 3D hand wheel, vent holes, hinge
  const j = o.jump || 0, f = Math.floor(t * 60), jx = j * hash(f * 3 + 5) * 12, jy = j * hash(f * 7 + 1) * 12, sc = 1 + 0.04 * j, op = o.open || 0;
  ctx.fillStyle = "rgba(4,7,12,.5)"; circle(cx + 16, cy + 22, r * 1.32); ctx.fill();
  const cg = ctx.createRadialGradient(cx - r * 0.4, cy - r * 0.4, r * 0.3, cx, cy, r * 1.35); cg.addColorStop(0, "#5C687A"); cg.addColorStop(1, "#2B3443"); ctx.fillStyle = cg; circle(cx, cy, r * 1.3); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
  ctx.fillStyle = "#11161F"; for (let k = 0; k < 20; k++) { const a = k / 20 * Math.PI * 2; circle(cx + Math.cos(a) * r * 1.19, cy + Math.sin(a) * r * 1.19, r * 0.025); ctx.fill(); }
  ctx.fillStyle = "#070A10"; circle(cx, cy, r * 1.05); ctx.fill();
  if (op > 0) {   // the shaft: ladder rungs going down, a pipe, light from below
    ctx.save(); circle(cx, cy, r * 1.03); ctx.clip(); const sg = ctx.createRadialGradient(cx, cy, 10, cx, cy, r * 1.05); sg.addColorStop(0, `rgba(255,226,170,${0.55 * (o.light ?? 1)})`); sg.addColorStop(0.5, "#1A2230"); sg.addColorStop(1, "#06080C"); ctx.fillStyle = sg; ctx.fillRect(cx - r * 1.1, cy - r * 1.1, r * 2.2, r * 2.2);
    for (let k = 0; k < 6; k++) { const u = k / 6, w = r * (1.2 - u * 0.9), y = cy + r * (0.85 - u * 0.75); line(cx - w / 2, y, cx + w / 2, y, r * 0.05 * (1 - u * 0.6), `rgba(120,132,150,${0.9 - u * 0.6})`); }
    line(cx + r * 0.55, cy - r * 0.9, cx + r * 0.2, cy + r * 0.1, r * 0.12, "#5C6676"); ctx.restore();
  }
  ctx.save(); ctx.translate(cx + jx, cy + jy); ctx.scale(sc, sc);
  if (op > 0) { ctx.translate(0, -r); ctx.scale(1, Math.cos(op * 1.4)); ctx.translate(0, r); }
  const dg = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r); dg.addColorStop(0, "#94A5BB"); dg.addColorStop(0.6, "#69798F"); dg.addColorStop(1, "#46546A"); ctx.fillStyle = dg; circle(0, 0, r); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
  ctx.save(); circle(0, 0, r); ctx.clip();
  for (let i = 0; i < 10; i++) { const x = -r + rnd(i * 5 + 3) * 2 * r, y0 = -r * 0.3 + rnd(i * 3 + 1) * r, L = r * (0.2 + rnd(i * 7) * 0.5), rg = ctx.createLinearGradient(0, y0, 0, y0 + L); rg.addColorStop(0, "rgba(120,62,30,.45)"); rg.addColorStop(1, "rgba(120,62,30,0)"); ctx.fillStyle = rg; ctx.fillRect(x, y0, 3 + rnd(i) * 6, L); }
  for (let i = 0; i < 14; i++) { ctx.fillStyle = `rgba(20,26,36,${0.12 + 0.1 * rnd(i)})`; ctx.beginPath(); ctx.ellipse(-r + rnd(i * 11 + 2) * 2 * r, -r + rnd(i * 13 + 4) * 2 * r, r * 0.08 * (0.5 + rnd(i)), r * 0.04, rnd(i * 2) * 3, 0, 7); ctx.fill(); }
  const lit = o.lit ?? 1; ctx.globalAlpha = 0.1 + 0.9 * lit; ctx.fillStyle = "#FFE066"; ctx.font = MS(r * 0.19, 900); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("NOTBRUNNEN", 0, -r * 0.6);
  ctx.font = MS(r * 0.085, 900); ctx.fillText("TRINKWASSER · NICHT ÜBERBAUEN", 0, r * 0.62); ctx.globalAlpha = 1;
  ctx.fillStyle = "#71839A"; for (let k = 0; k < 9; k++) ctx.fillRect(-r * 0.62 + k * r * 0.155, -r * 0.72, r * 0.012, r * 0.24);   // stencil bridges
  ctx.restore();
  ctx.strokeStyle = "rgba(10,14,22,.55)"; ctx.lineWidth = 5; circle(0, 0, r * 0.82); ctx.stroke(); ctx.strokeStyle = "rgba(225,236,250,.28)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, r * 0.8, Math.PI * 1.1, Math.PI * 1.6); ctx.stroke();
  for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, bx = Math.cos(a) * r * 0.91, by = Math.sin(a) * r * 0.91; ctx.fillStyle = "#2E3848"; circle(bx, by, r * 0.03); ctx.fill(); ctx.fillStyle = "rgba(230,240,255,.4)"; circle(bx - r * 0.008, by - r * 0.008, r * 0.012); ctx.fill(); }
  for (const a of VENTS) { const hx = Math.cos(a) * r * 0.66, hy = Math.sin(a) * r * 0.66; ctx.fillStyle = "#0A0D14"; circle(hx, hy, r * 0.035); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke(); }
  const wa = o.wheel || 0; ctx.save(); ctx.rotate(wa);
  ctx.strokeStyle = "#5E2418"; ctx.lineWidth = r * 0.075; circle(r * 0.014, r * 0.02, r * 0.36); ctx.stroke(); ctx.strokeStyle = "#B24534"; ctx.lineWidth = r * 0.06; circle(0, 0, r * 0.36); ctx.stroke();
  ctx.strokeStyle = "rgba(255,190,170,.45)"; ctx.lineWidth = r * 0.015; ctx.beginPath(); ctx.arc(0, 0, r * 0.37, Math.PI * 1.1, Math.PI * 1.55); ctx.stroke();
  for (let k = 0; k < 3; k++) { ctx.rotate(Math.PI / 3); line(-r * 0.36, 0, r * 0.36, 0, r * 0.05, "#7E2E22"); line(-r * 0.36, -r * 0.008, r * 0.36, -r * 0.008, r * 0.02, "#C95A44"); }
  const hg = ctx.createRadialGradient(-r * 0.03, -r * 0.03, 1, 0, 0, r * 0.1); hg.addColorStop(0, "#6A7890"); hg.addColorStop(1, "#262F3D"); ctx.fillStyle = hg; circle(0, 0, r * 0.1); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
  rbox(-r * 0.3, -r * 1.12, r * 0.6, r * 0.16, 8, "#3C4858", 4); line(-r * 0.26, -r * 1.08, r * 0.26, -r * 1.08, 3, "rgba(230,240,255,.35)");
  ctx.restore();
}
function hatchBelow(cx, cy, r, t, j, b) {   // light from below through the vent holes and the rim gap (drawn above the darkness)
  if (b <= 0) return; const f = Math.floor(t * 60), jx = j * hash(f * 3 + 5) * 12, jy = j * hash(f * 7 + 1) * 12, sc = 1 + 0.04 * j;
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (const a of VENTS) { glow(cx + jx + Math.cos(a) * r * 0.66 * sc, cy + jy + Math.sin(a) * r * 0.66 * sc, r * 0.16, 0.85 * b, "255,230,180"); }
  ctx.strokeStyle = `rgba(255,226,170,${0.7 * b})`; ctx.lineWidth = 6; circle(cx, cy, r * 1.03); ctx.stroke(); glow(cx, cy, r * 1.6, 0.18 * b, "255,220,160"); ctx.restore();
}
function dustPuffs(t, ks, cx, cy, r) {   // dust jumps out of the rim on every knock
  for (const k of ks || []) { const d = t - k; if (d < 0 || d > 1.1) continue;
    for (let i = 0; i < 26; i++) { const a = rnd(i * 13 + Math.floor(k * 100)) * Math.PI * 2, v = 120 + 260 * rnd(i * 7 + 1), rr2 = r * 1.06 + v * Math.sqrt(d); ctx.fillStyle = `rgba(215,210,198,${0.7 * (1 - d / 1.1)})`; ctx.fillRect(cx + Math.cos(a) * rr2, cy + Math.sin(a) * rr2, 5 + 4 * rnd(i), 5 + 4 * rnd(i)); }
    if (d < 0.5) { ctx.strokeStyle = `rgba(255,255,255,${0.45 * (1 - d / 0.5)})`; ctx.lineWidth = 8; circle(cx, cy, r * 1.1 + d * 420); ctx.stroke(); } }
}
function fHatch(t, lt, S) {   // top-down: the floor hatch in your flashlight
  floorTop();
  const ks = S.knocks || [], j = knockShake(t, ks); let wa = S.wheel0 || 0; for (const k of ks) { const d = t - k; if (d >= 0) wa += 0.05 + (d < 0.6 ? 0.08 * Math.sin(d * 30) * (1 - d / 0.6) : 0); }
  if (S.spin != null && t > S.spin) wa += eio(clamp((t - S.spin) / 1.2)) * 0.9;
  const lit = S.lit != null ? clamp((t - S.lit) / 0.5) : 1;
  const HO = { jump: j, wheel: wa, lit }; hatchTop(960, 600, 300, t, HO);
  lighting(t, { light: "dark", torch: [960 + Math.sin(t * 0.9) * 40 + j * hash(Math.floor(t * 60)) * 14, 1720, -Math.PI / 2 + Math.sin(t * 0.7) * 0.05 + (S.scan ? lerp(-0.3, 0.05, eio(clamp((t - S.s) / 1.2))) : 0), 1500, 0.3] });
  ctx.save(); circle(960, 600, 300 * 1.36); ctx.clip(); ctx.globalAlpha = 0.62; hatchTop(960, 600, 300, t, HO); ctx.restore();   // the hatch is the hero: lit by the flashlight
  glow(960, 640, 360, 0.16, "232,240,255");
  if (S.kev) {   // Kevin crawls up to the hatch and taps on it
    const [a0, a1] = S.kev, u = eio(clamp((t - a0) / Math.max(0.3, a1 - a0))), X0 = 1440, Y0 = 840, X1 = 1235, Y1 = 770; let x = lerp(X0, X1, u), y = lerp(Y0, Y1, u), ph = t * (u < 1 ? 26 : 2), ang = Math.atan2(Y1 - Y0, X1 - X0), lift = 0;
    for (const tp of S.taps || []) { const d = t - tp; if (d >= -0.08 && d < 0.12) lift = Math.max(lift, 1 - Math.abs(d) / 0.1); }
    roach(x + Math.cos(ang) * lift * 12, y + Math.sin(ang) * lift * 12, 2.3 * (1 + 0.05 * lift), ang, ph, { eyes: true });
    for (const tp of S.taps || []) { const d = t - tp; if (d < 0 || d > 0.45) continue; const px = x + Math.cos(ang) * 95, py = y + Math.sin(ang) * 95; ctx.strokeStyle = `rgba(255,236,170,${0.9 * (1 - d / 0.45)})`; ctx.lineWidth = 5; circle(px, py, 20 + d * 140); ctx.stroke(); }
  }
  const b = belowAt(t, S);
  hatchBelow(960, 600, 300, t, j, b);
  if (S.voice && t > S.voice[0] && t < S.voice[1]) for (let k = 0; k < 3; k++) { const ph = (t * 1.1 + k / 3) % 1; ctx.strokeStyle = `rgba(155,224,160,${0.55 * (1 - ph)})`; ctx.lineWidth = 7; circle(960, 600, 330 + ph * 420); ctx.stroke(); }
  dustPuffs(t, ks, 960, 600, 300);
}
function fFaceDry(t, lt, S) {   // close-up: cracked lips, red light
  bunkerBlur(t, { light: "red" }, 10);
  const look = S.dart ? Math.sin(lt * 2.4) * 0.9 : (S.look || 0); kid(960, 2180, { s: 4.4 * (1 + 0.02 * Math.sin(lt * 3)), mood: S.mood || "sad", look, sweat: S.sweat, t });
  if (S.dry) { const mx = 960 + look * 6 * 4.4, my = 856; ctx.strokeStyle = "rgba(18,24,35,.85)"; ctx.lineWidth = 4;
    for (const [dx, h] of [[-46, 26], [-18, 34], [12, 30], [40, 24]]) { ctx.beginPath(); ctx.moveTo(mx + dx, my - h / 2); ctx.lineTo(mx + dx + 6, my - 2); ctx.lineTo(mx + dx - 4, my + 4); ctx.lineTo(mx + dx + 3, my + h / 2); ctx.stroke(); }
    ctx.fillStyle = "rgba(235,238,245,.75)"; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.ellipse(mx - 60 + rnd(i * 3) * 120, my - 22 + rnd(i * 5) * 44, 5, 3, rnd(i) * 3, 0, 7); ctx.fill(); } }
  ctx.fillStyle = "rgba(3,7,16,.3)"; ctx.fillRect(-420, -560, 2760, 2200); rimLight(t);
  if (S.knock != null) { const d = t - S.knock; if (d > 0 && d < 0.6) { ctx.strokeStyle = `rgba(255,255,255,${0.5 * (1 - d / 0.6)})`; ctx.lineWidth = 10; circle(960, 1500, 200 + d * 900); ctx.stroke(); } }
}
function fCount(t, lt, S) {   // without water you last about three days: 72:00:00 starts running
  bunkerBlur(t, { light: "red" }, 9); ctx.fillStyle = "rgba(6,10,20,.62)"; ctx.fillRect(-420, -560, 2760, 2200);
  const h = Math.max(0, keyAt(TIMER, t)), u = backOut((t - S.s) / 0.35);
  ctx.save(); ctx.translate(960, 540); ctx.scale(u, u); rbox(-400, -130, 800, 260, 30, "#120D10", 8); ctx.strokeStyle = "rgba(255,90,70,.35)"; ctx.lineWidth = 3; rr(-384, -114, 768, 228, 22); ctx.stroke();
  ctx.fillStyle = "rgba(255,70,50,.12)"; ctx.font = MONO(150); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("88:88:88", 0, 6);
  ctx.fillStyle = "#FF5A45"; ctx.fillText(hms(h), 0, 6); ctx.restore(); glow(960, 540, 520, 0.22, "255,70,50");
  ctx.fillStyle = "#FFFFFF"; ctx.font = MS(64, 900); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round"; ctx.lineWidth = 12; ctx.strokeStyle = "#000"; ctx.strokeText("OHNE WASSER", 960, 745); ctx.fillText("OHNE WASSER", 960, 745);
  for (let i = 0; i < 3; i++) { const on = clamp((t - S.s - 0.5 - i * 0.35) / 0.2), dx = 960 + (i - 1) * 190; ctx.save(); ctx.globalAlpha = on; ctx.translate(dx, 305); ctx.scale(0.6 + 0.4 * on, 0.6 + 0.4 * on);
    ctx.fillStyle = "#6FB7F0"; ctx.beginPath(); ctx.moveTo(0, -60); ctx.bezierCurveTo(50, 0, 50, 54, 0, 54); ctx.bezierCurveTo(-50, 54, -50, 0, 0, -60); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
    ctx.fillStyle = "#FFF"; ctx.font = MS(40, 900); ctx.fillText(String(i + 1), 0, 14); ctx.restore(); }
}
function hms(h) { const s = Math.floor(h * 3600), a = Math.floor(s / 3600), b = Math.floor(s / 60) % 60, c = s % 60; return `${String(a).padStart(2, "0")}:${String(b).padStart(2, "0")}:${String(c).padStart(2, "0")}`; }
function fKevChill(t, lt, S) {   // Kevin is doing great: sunglasses, a crumb, sparkles
  ctx.fillStyle = CON; ctx.fillRect(-420, -560, 2760, 2200); ctx.fillStyle = FLOOR; ctx.fillRect(-420, 620, 2760, 1100); line(-300, 620, 2220, 620, 6);
  for (let i = 0; i < 9; i++) line(-300 + i * 300, 620, -600 + i * 380, 1400, 3, "rgba(0,0,0,.15)");
  rbox(1250, 300, 520, 330, 10, "#6B7570", 5); can(1380, 700, 2.4, 1.45); can(1620, 640, 2.0, -0.1, "#C9783A");
  lighting(t, { light: "red", rx: 1000, ry: -100, torch: [240 + Math.sin(t * 1.3) * 10, 120, Math.atan2(700, 640) + Math.sin(t * 0.9) * 0.03, 1400, 0.3] });
  const bob = Math.sin(t * 5) * 6; ctx.fillStyle = "#C98A4B"; circle(1105, 842, 22); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke(); circle(1135, 860, 12); ctx.fill(); ctx.stroke();
  roach(880, 820 + bob, 4.4, -0.12 + Math.sin(t * 2.2) * 0.05, t * 3, { eyes: true, shades: true });
  for (let k = 0; k < 5; k++) { const ph = (t * 0.9 + k / 5) % 1, a = k * 1.3; ctx.save(); ctx.globalAlpha = Math.sin(ph * Math.PI); ctx.translate(880 + Math.cos(a) * (170 + ph * 60), 760 + Math.sin(a) * (110 + ph * 40) - ph * 60); ctx.rotate(ph * 2); ctx.fillStyle = "#FFE27A";
    ctx.beginPath(); for (let q = 0; q < 8; q++) { const rr2 = q % 2 ? 6 : 20, aa = q * Math.PI / 4; ctx.lineTo(Math.cos(aa) * rr2, Math.sin(aa) * rr2); } ctx.closePath(); ctx.fill(); ctx.restore(); }
}
function fRoomB(t, lt, S) {   // the bunker room: Kevin vanishes behind the shelf / you push the shelf away / night knocking
  const R = Object.assign({}, S); bunker(t, R);
}
function pushWho(S) {   // you push the rack to the right, then step back and stare at the floor
  return (t) => { const sx = S.shelfX(t), back = S.back != null ? eio(clamp((t - S.back) / 0.6)) : 0; const x = 600 + sx - 175 - back * 240;
    return { x, y: 902, s: 1.0, arm: back > 0.3 ? "down" : "reach", lean: 18 * (1 - back), mood: back > 0.3 ? "wide" : "shout", pose: back > 0 && back < 1 ? "walk" : undefined, ph: t * 9, t }; };
}
function fMap(t, lt, S) {   // about 5,200 emergency wells in Germany (BBK); dots are symbolic
  ctx.fillStyle = "#0D1420"; ctx.fillRect(-420, -560, 2760, 2200); glow(960, 640, 900, 0.25, "90,140,210");
  if (!MAPP) MAPP = mapPrep();
  ctx.save(); ctx.translate(960, 585); ctx.scale(0.86, 0.86); ctx.translate(-960, -631); poly(MAPP.pts); const mg = ctx.createLinearGradient(0, 300, 0, 1000); mg.addColorStop(0, "#2C3D58"); mg.addColorStop(1, "#1C2940"); ctx.fillStyle = mg; ctx.fill(); ctx.strokeStyle = "#8FB4D8"; ctx.lineWidth = 6; ctx.lineJoin = "round"; ctx.stroke();
  const dur = 2.0, n = Math.floor(MAPP.dots.length * clamp((t - S.s - 0.2) / dur));
  for (let i = 0; i < n; i++) { const [x, y, d] = MAPP.dots[i], due = S.s + 0.2 + i / MAPP.dots.length * dur, u = backOut((t - due) / 0.18); ctx.fillStyle = d ? "#9CD3FF" : "#6FB7F0"; circle(x, y, 7.2 * clamp(u, 0, 1.5)); ctx.fill(); }
  ctx.restore();
  const c = Math.round(5200 * eout(clamp((t - S.s - 0.2) / dur))), u2 = backOut((t - S.s) / 0.3);
  ctx.save(); ctx.translate(960, 1090); ctx.scale(u2, u2); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round"; ctx.font = MONO(120); ctx.lineWidth = 16; ctx.strokeStyle = "#000"; const s = "≈ " + c.toLocaleString("de-DE"); ctx.strokeText(s, 0, 0); ctx.fillStyle = "#6FB7F0"; ctx.fillText(s, 0, 0); ctx.restore();
  ctx.fillStyle = "rgba(200,215,235,.6)"; ctx.font = MS(24, 700); ctx.textAlign = "center"; ctx.fillText("Punkte symbolisch", 960, 1168);
}
let MAPP = null;
function mapPrep() {   // simplified outline of Germany (lon/lat), equirectangular, ~92 px per degree
  const LL = [[8.6, 54.9], [9.4, 54.83], [9.9, 54.6], [10.2, 54.35], [11.0, 54.45], [11.1, 54.0], [11.7, 54.15], [12.4, 54.45], [13.1, 54.55], [13.4, 54.68], [13.7, 54.3], [14.2, 53.95], [14.4, 53.3], [14.15, 52.85], [14.6, 52.55], [14.7, 52.05],
    [14.75, 51.55], [15.0, 51.1], [14.6, 50.9], [14.3, 51.0], [13.55, 50.7], [12.95, 50.42], [12.2, 50.3], [12.1, 50.1], [12.5, 49.8], [12.45, 49.6], [13.0, 49.3], [13.4, 49.05], [13.85, 48.75], [13.45, 48.55], [13.0, 48.25], [12.75, 47.95],
    [13.0, 47.6], [12.75, 47.65], [12.2, 47.7], [11.4, 47.45], [10.95, 47.4], [10.45, 47.55], [10.1, 47.35], [9.6, 47.55], [8.6, 47.7], [7.6, 47.6], [7.55, 48.0], [7.95, 48.6], [8.2, 48.97], [7.45, 49.17], [6.85, 49.2], [6.4, 49.45],
    [6.5, 49.8], [6.1, 50.1], [6.4, 50.35], [6.05, 50.75], [6.0, 51.0], [6.15, 51.2], [5.95, 51.75], [6.75, 51.9], [6.85, 52.25], [7.05, 52.45], [7.0, 52.85], [7.2, 53.25], [7.0, 53.5], [7.25, 53.72], [8.0, 53.72], [8.55, 53.55],
    [8.7, 53.9], [9.0, 54.05], [8.8, 54.3], [8.6, 54.5]];
  const k = 92, c = Math.cos(51 * Math.PI / 180), pts = LL.map(([lo, la]) => [960 + (lo - 10.45) * c * k, 640 - (la - 51.15) * k]);
  const inside = (x, y) => { let r = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r; } return r; };
  const dots = []; let i = 0; while (dots.length < 640 && i < 20000) { const x = 640 + rnd(i * 2 + 11) * 640, y = 260 + rnd(i * 2 + 12) * 760; if (inside(x, y)) dots.push([x, y, rnd(i * 5) > 0.8 ? 1 : 0]); i++; }
  return { pts, dots };
}
function pipeSeg(x0, y0, x1, y1, w = 84) { line(x0, y0, x1, y1, w + 12, INK); line(x0, y0, x1, y1, w, "#6E7A8C"); line(x0 - (y1 !== y0 ? w * 0.22 : 0), y0 - (y1 === y0 ? w * 0.22 : 0), x1 - (y1 !== y0 ? w * 0.22 : 0), y1 - (y1 === y0 ? w * 0.22 : 0), w * 0.16, "rgba(225,236,250,.35)"); }
function fValve(t, lt, S) {   // you turn the valve – first nothing – then water
  bunkerBlur(t, { light: "red" }, 9); ctx.fillStyle = "rgba(6,10,20,.5)"; ctx.fillRect(-420, -560, 2760, 2200);
  ctx.fillStyle = "#0B0F17"; ctx.beginPath(); ctx.ellipse(760, 1330, 300, 60, 0, 0, 7); ctx.fill(); ctx.strokeStyle = "#5C687A"; ctx.lineWidth = 14; ctx.stroke();
  pipeSeg(760, 1340, 760, 420); pipeSeg(760, 420, 1190, 420); pipeSeg(1190, 420, 1190, 540, 70);
  ctx.fillStyle = "#6E7A8C"; circle(760, 420, 48); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
  for (const y of [980, 560]) rbox(700, y - 18, 120, 36, 8, "#56627A", 5); rbox(1150, 536, 80, 30, 6, "#56627A", 5);
  const fl = S.flow, turn = eio(clamp((t - S.s - 0.2) / Math.max(0.4, fl - S.s - 0.2))) * Math.PI * 2.4 + (t > fl ? (t - fl) * 0.6 : 0), wx = 760, wy = 760, R = 150;
  ctx.save(); ctx.translate(wx, wy); ctx.rotate(turn); ctx.strokeStyle = "#5E2418"; ctx.lineWidth = 26; circle(5, 7, R); ctx.stroke(); ctx.strokeStyle = "#B24534"; ctx.lineWidth = 22; circle(0, 0, R); ctx.stroke();
  ctx.strokeStyle = "rgba(255,190,170,.45)"; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, R + 2, Math.PI * 1.1, Math.PI * 1.55); ctx.stroke();
  for (let k = 0; k < 3; k++) { ctx.rotate(Math.PI / 3); line(-R, 0, R, 0, 18, "#7E2E22"); line(-R, -3, R, -3, 7, "#C95A44"); }
  ctx.fillStyle = "#2B3340"; circle(0, 0, 34); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke(); ctx.restore();
  for (const [k, sx, sy] of [[0, 330, 1500], [1, 1180, 1520]]) { const a = turn + (k ? -0.4 : Math.PI + 0.4), gx = wx + Math.cos(a) * R, gy = wy + Math.sin(a) * R;   // hoodie sleeves gripping the wheel
    line(sx, sy, gx, gy, 92, INK); line(sx, sy, gx, gy, 80, "#2B3854"); line(sx - 6, sy - 8, gx - 6, gy - 8, 12, "rgba(160,180,220,.18)");
    const hg = ctx.createRadialGradient(gx - 10, gy - 10, 4, gx, gy, 46); hg.addColorStop(0, SKIN0); hg.addColorStop(1, SKIN1); ctx.fillStyle = hg; circle(gx, gy, 42); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke(); }
  const bx = 1190, lvl = t > fl ? 0.95 * eout(clamp((t - fl - 0.15) / 1.6)) : 0;
  bottle(bx, 1080, 1.3, 0, lvl, { cap: false });
  if (S.drip != null && t > S.drip && t < fl) { const d = t - S.drip, yy = 575 + 1400 * d * d; if (yy < 830) { ctx.fillStyle = "rgba(150,200,250,.95)"; ctx.beginPath(); ctx.ellipse(bx, yy, 10, 15, 0, 0, 7); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); } }
  if (t > fl) { const d = t - fl, len = Math.min(1, d / 0.12); ctx.save(); ctx.globalAlpha = 0.92; const sg = ctx.createLinearGradient(bx - 24, 0, bx + 24, 0); sg.addColorStop(0, "#6FB7F0"); sg.addColorStop(0.5, "#CFE9FF"); sg.addColorStop(1, "#4F8FD0"); ctx.fillStyle = sg;
    ctx.beginPath(); ctx.moveTo(bx - 22, 560); for (let y = 560; y <= 560 + 270 * len; y += 18) ctx.lineTo(bx - 20 + Math.sin(y * 0.08 + t * 30) * 4, y); for (let y = 560 + 270 * len; y >= 560; y -= 18) ctx.lineTo(bx + 20 + Math.sin(y * 0.07 + t * 27) * 4, y); ctx.closePath(); ctx.fill(); ctx.restore();
    for (let i = 0; i < 16; i++) { const ph = (d * 1.6 + rnd(i)) % 1, a = -Math.PI * (0.1 + 0.8 * rnd(i * 3)), v = 160 + 200 * rnd(i * 5); ctx.fillStyle = `rgba(190,225,255,${0.9 * (1 - ph)})`; circle(bx + Math.cos(a) * v * ph, 840 + Math.sin(a) * v * ph + 500 * ph * ph, 7); ctx.fill(); }
    if (d < 0.6) { ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(bx, 700, 520, 0.6 * (1 - d / 0.6), "160,210,255"); ctx.restore(); } }
  torchBeam(150, -250, Math.atan2(950, 900), 1600, 0.24, 0.75);
}
function fKevDrink(t, lt, S) {   // Kevin drinks too, of course – from the bottle cap
  bunkerBlur(t, { light: "red" }, 9); ctx.fillStyle = "rgba(6,10,20,.42)"; ctx.fillRect(-420, -560, 2760, 2200);
  kid(1370, 1850, { s: 3.6, mood: "happy", look: -1, t }); rbox(-300, 820, 2520, 70, 8, "#8A6E52", 5); line(-290, 830, 2210, 830, 3, "rgba(255,230,200,.3)");
  bottle(600, 708, 1.6, 0, 0.92);
  const cx = 1040, cy = 806; ctx.fillStyle = "#2E64B8"; ctx.beginPath(); ctx.ellipse(cx, cy, 92, 22, 0, 0, 7); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = "#8CC8F5"; ctx.beginPath(); ctx.ellipse(cx, cy - 2, 76, 15, 0, 0, 7); ctx.fill(); line(cx - 60, cy - 6, cx + 30, cy - 8, 3, "rgba(255,255,255,.7)");
  const dip = Math.max(0, Math.sin(t * 7)), kx = 1190 - dip * 18;
  roach(kx, 790 + dip * 6, 2.8, Math.PI + 0.08, t * 2, { eyes: true });
  if (dip > 0.9) for (let k = 0; k < 2; k++) { ctx.strokeStyle = "rgba(220,240,255,.8)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(cx + 70, cy - 2, 20 + k * 22, 5 + k * 4, 0, 0, 7); ctx.stroke(); }
  rimLight(t);
}
function fChoiceB(t, lt, S) {   // A: open the hatch · B: push the shelf back
  sky("#07090F", "#11151F"); ctx.fillStyle = "#0B0E16"; ctx.fillRect(-300, 860, 2520, 500);
  const pan = (x, glowCol, lab, k, inner) => { const pulse = 0.75 + 0.25 * Math.sin(t * 3 + k); rbox(x - 212, 200, 424, 670, 12, "#20242E", 6); ctx.save(); rr(x - 196, 220, 392, 640, 8); ctx.clip(); inner(x); ctx.restore(); glow(x, 540, 560, 0.3 * pulse, glowCol);
    const gg = ctx.createLinearGradient(x, 870, x, 1080); gg.addColorStop(0, `rgba(${glowCol},.4)`); gg.addColorStop(1, `rgba(${glowCol},0)`); ctx.fillStyle = gg; poly([[x - 196, 870], [x + 196, 870], [x + 300, 1200], [x - 300, 1200]]); ctx.fill();
    ctx.fillStyle = "#FFFFFF"; ctx.strokeStyle = OUT; ctx.lineWidth = 12; ctx.font = MS(180, 900); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.strokeText(lab, x, 110); ctx.fillText(lab, x, 110); };
  pan(735, "255,220,160", "A", 0, (x) => { ctx.save(); ctx.translate(x, 540); ctx.scale(0.42, 0.42); ctx.translate(-x, -540); floorTop(); hatchTop(x, 600, 300, t, { open: 1, light: 1 }); glove(x + 20, 640 + Math.sin(t * 2) * 20, 1.1, Math.PI * 0.92); ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(x, 560, 260, 0.45, "255,226,170"); ctx.restore(); });
  pan(1185, "190,215,255", "B", 1, (x) => { ctx.fillStyle = CON2; ctx.fillRect(x - 220, 210, 440, 660); ctx.fillStyle = FLOOR; ctx.fillRect(x - 220, 760, 440, 120);
    ctx.save(); ctx.translate(x - 780, 330); ctx.scale(1.0, 0.72); shelfBase(); shelves(t); ctx.restore(); roach(x + 30, 518, 1.4, Math.PI + 0.2 * Math.sin(t * 2), t * 3, { eyes: true }); radioBox(x + 60, 690, 0.55, true, t); });
  kid(960, 1130, { s: 0.85, back: true });
}
function fRoomKev(t, lt, S) {   // Kevin scuttles along the wall and vanishes behind the shelf
  const u = eio(clamp((t - S.s - 0.1) / 2.1)), kx = lerp(1300, 720, u);
  const ka = Math.PI + Math.sin(t * 9) * 0.06; bunker(t, { light: "red", tally: 101, kevB: () => [kx, 905, ka, 1.4, t * 30], torch: [1950, 160, Math.atan2(905 - 160, kx - 1950) + Math.sin(t) * 0.02, 1700, 0.2] });
  ctx.save(); ctx.beginPath(); ctx.rect(968, 0, 1400, 1200); ctx.clip(); ctx.globalAlpha = 0.85; roach(kx, 905, 1.4, ka, t * 30, { eyes: true }); ctx.restore();
}
function fPush(t, lt, S) {   // you push the rack away – under it: a hatch in the floor
  const R = { light: "red", tally: 101, hatch: true, knocks: [], shelfX: (tt) => 330 * eio(clamp((tt - S.push) / 1.25)), back: S.back, torch: [180, -200, Math.atan2(926 + 200, 730 - 180) + Math.sin(t * 0.9) * 0.02, 1750, 0.24] };
  R.who = pushWho(R); bunker(t, R);
}
function fNight(t, lt, S) {   // night, Tag 104: you sit up in your bunk, flashlight on the hatch – it knocks
  const R = { light: "dark", tally: 103, hatch: true, knocks: S.knocks, shelfX: () => 330 };
  R.who = () => (R.__o = { x: 300, y: 900, s: 1.0, pose: "sit", arm: "torch", aim: 0.72 + Math.sin(t * 0.8) * 0.04 + knockShake(t, S.knocks) * 0.1 * Math.sin(t * 50), mood: "scared", t });
  R.torchFn = () => (R.__o && R.__o.tip ? [R.__o.tip[0], R.__o.tip[1], R.__o.aim, 1300, 0.25] : null);
  bunker(t, R);
}

function fP1End(t, lt, S) {   // Teil 1's end card (A or B?) – then door B is picked: A goes dark, B glows with a check mark
  fChoice(t, lt, S);
  const k = clamp((t - S.sel) / 0.25); if (k <= 0) return;
  ctx.fillStyle = `rgba(3,6,12,${0.66 * k})`; ctx.fillRect(735 - 232, -40, 464, 920);
  kid(960, 1130, { s: 0.85, back: true }); roach(1040, 1120, 0.9, Math.PI, t * 3);
  const x = 1185, pulse = 0.85 + 0.15 * Math.sin(t * 8), u = backOut(clamp((t - S.sel) / 0.3));
  ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(x, 540, 720, 0.5 * k * pulse, "255,214,90"); ctx.restore();
  ctx.save(); ctx.globalAlpha = k; ctx.strokeStyle = "#FFD23F"; ctx.lineWidth = 16; rr(x - 230, 184, 460, 704, 20); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.translate(x + 205, 212); ctx.scale(u, u); ctx.fillStyle = "#FFD23F"; ctx.strokeStyle = OUT; ctx.lineWidth = 8; circle(0, 0, 60); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = "#16181D"; ctx.lineWidth = 16; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(-28, 2); ctx.lineTo(-7, 25); ctx.lineTo(30, -22); ctx.stroke(); ctx.restore();
}
