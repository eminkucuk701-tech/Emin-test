// ---------------------------------------------------------------- Folge 30 "100 Tage im Bunker – Teil 3 (A: Luke auf)": the wheel turns by itself, the empty shaft, the tunnel below, the transmitter, the matchbox
function wheelAt(t, S) {   // hatch wheel angle: a twitch, then it spins by itself (counter-clockwise), faster and faster
  let a = 0; if (S.twitch != null && t > S.twitch) { const d = t - S.twitch; a -= 0.09 * Math.sin(Math.min(1, d / 0.12) * Math.PI) * (d < 0.4 ? 1 : 0); }
  if (S.spin != null && t > S.spin) { const d = t - S.spin; a -= d < 1.1 ? 3.6 * d * d : 4.36 + 7.9 * (d - 1.1); }
  return a;
}
function sparks(t, t0, n, cx, cy, R, wa, o = {}) {   // hot metal sparks thrown off the turning wheel (deterministic)
  if (t < t0) return; ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (let k = 0; k < n; k++) { const te = t0 + k * (o.every || 0.035), d = t - te; if (d < 0 || d > 0.55) continue;
    const a = wa + k * 2.39, px = cx + Math.cos(a) * R, py = cy + Math.sin(a) * R, ta = a - Math.PI / 2 + (rnd(k * 7) - 0.5) * 0.6, v = 700 + 900 * rnd(k * 3);
    const x = px + Math.cos(ta) * v * d, y = py + Math.sin(ta) * v * d + 900 * d * d, x2 = px + Math.cos(ta) * v * Math.max(0, d - 0.03), y2 = py + Math.sin(ta) * v * Math.max(0, d - 0.03) + 900 * Math.max(0, d - 0.03) ** 2;
    line(x2, y2, x, y, 5 * (1 - d / 0.55) + 1, `rgba(255,${190 + Math.floor(50 * rnd(k))},110,${0.95 * (1 - d / 0.55)})`); }
  glow(cx, cy, R * 1.5, 0.25, "255,170,90"); ctx.restore();
}
function hoodArm(sx, sy, hx, hy, open = 1, s = 1) {   // hoodie sleeve + bare hand reaching towards (hx, hy)
  line(sx, sy, hx, hy, 96 * s, INK); line(sx, sy, hx, hy, 84 * s, "#2B3854"); line(sx - 8, sy - 10, hx - 8, hy - 10, 13 * s, "rgba(160,180,220,.18)");
  const a = Math.atan2(hy - sy, hx - sx); ctx.save(); ctx.translate(hx, hy); ctx.rotate(a);
  rbox(-30 * s, -50 * s, 34 * s, 100 * s, 14 * s, "#2B3854", 5);   // cuff
  const hg = ctx.createRadialGradient(10 * s, -10 * s, 4, 20 * s, 0, 60 * s); hg.addColorStop(0, SKIN0); hg.addColorStop(1, SKIN1);
  for (let f = 0; f < 4; f++) { const fy = (-27 + f * 18) * s, L = (52 + (f === 1 || f === 2 ? 12 : 0)) * s * (0.55 + 0.45 * open); rr(30 * s, fy - 8 * s, L, 16 * s, 8 * s); ctx.fillStyle = hg; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke(); }
  rr(10 * s, 18 * s, 34 * s, 16 * s, 8 * s); ctx.fillStyle = hg; ctx.fill(); ctx.stroke();   // thumb
  ctx.beginPath(); ctx.ellipse(20 * s, -2 * s, 30 * s, 40 * s, 0, 0, 7); ctx.fillStyle = hg; ctx.fill(); ctx.stroke();
  ctx.restore();
}
function fWheel(t, lt, S) {   // HOOK: your hand reaches for the hatch wheel – it starts turning by itself
  floorTop(); const wa = wheelAt(t, S), spinning = S.spin != null && t > S.spin, j = spinning ? 0.35 + 0.25 * Math.abs(Math.sin(t * 37)) : 0;
  const HO = { jump: j, wheel: wa, lit: 1 }; hatchTop(960, 600, 300, t, HO);
  lighting(t, { light: "dark", torch: [620 + Math.sin(t * 1.1) * 20, 1520, -1.05 + Math.sin(t * 0.8) * 0.04, 1500, 0.3] });
  ctx.save(); circle(960, 600, 300 * 1.36); ctx.clip(); ctx.globalAlpha = 0.66; hatchTop(960, 600, 300, t, HO); ctx.restore();
  glow(960, 640, 360, 0.16, "232,240,255");
  if (spinning) { sparks(t, S.spin + 0.05, 60, 960, 600, 108, wa, { every: 0.028 });
    for (let i = 0; i < 24; i++) { const te = S.spin + i * 0.07, d = t - te; if (d < 0 || d > 0.9) continue; const a = wa + i * 1.7, r0 = 110 + d * 240; ctx.fillStyle = `rgba(150,80,40,${0.9 * (1 - d / 0.9)})`; ctx.fillRect(960 + Math.cos(a) * r0, 600 + Math.sin(a) * r0 + 120 * d * d, 6, 5); } }
  const reach = eio(clamp((t - S.s - 0.05) / 1.1)), back = spinning ? eout(clamp((t - S.spin - 0.08) / 0.3)) : 0, f = Math.floor(t * 60), tr = back * 4 * hash(f);
  const hx = lerp(1380, 1085, reach) + back * 300 + tr, hy = lerp(1300, 735, reach) + back * 420 + tr;
  hoodArm(1500, 1700, hx, hy, 1 - back * 0.6, 1.15);
}
function fP2End(t, lt, S) {   // Teil 2's end card (A: Luke auf · B: Regal davor) – then A is picked
  fChoiceB(t, lt, S);
  const k = clamp((t - S.sel) / 0.25); if (k <= 0) return;
  ctx.fillStyle = `rgba(3,6,12,${0.66 * k})`; ctx.fillRect(1185 - 232, -40, 464, 920);
  kid(960, 1130, { s: 0.85, back: true });
  const x = 735, pulse = 0.85 + 0.15 * Math.sin(t * 8), u = backOut(clamp((t - S.sel) / 0.3));
  ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(x, 540, 720, 0.5 * k * pulse, "255,214,90"); ctx.restore();
  ctx.save(); ctx.globalAlpha = k; ctx.strokeStyle = "#FFD23F"; ctx.lineWidth = 16; rr(x - 230, 184, 460, 704, 20); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.translate(x + 205, 212); ctx.scale(u, u); ctx.fillStyle = "#FFD23F"; ctx.strokeStyle = OUT; ctx.lineWidth = 8; circle(0, 0, 60); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = "#16181D"; ctx.lineWidth = 16; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(-28, 2); ctx.lineTo(-7, 25); ctx.lineTo(30, -22); ctx.stroke(); ctx.restore();
}
function fOpen(t, lt, S) {   // Tag 105: the hatch flies open – air bursts out – below: nobody
  floorTop(); const u = S.pop != null ? clamp((t - S.pop) / 0.28) : 0, op = u <= 0 ? 0 : Math.min(1, eout(u) * 1.06) - (u >= 1 ? 0.05 * Math.exp(-(t - S.pop - 0.28) * 5) * Math.cos((t - S.pop) * 30) : 0);
  const wa = wheelAt(Math.min(t, S.pop ?? t), S.w), j = t < (S.pop ?? 0) ? 0.4 + 0.3 * Math.abs(Math.sin(t * 41)) : u < 1 ? 1 : 0;
  const HO = { jump: j, wheel: wa, lit: 1, open: Math.max(0, op), light: S.light ?? 0.18 };
  hatchTop(960, 600, 300, t, HO);
  lighting(t, { light: "dark", torch: [960 + Math.sin(t * 0.9) * 60, 1700, -Math.PI / 2 + Math.sin(t * 0.6) * 0.12, 1500, 0.3] });
  ctx.save(); circle(960, 600, 300 * 1.36); ctx.clip(); ctx.globalAlpha = 0.6; hatchTop(960, 600, 300, t, HO); ctx.restore();
  if (S.pop != null) { dustPuffs(t, [S.pop], 960, 600, 300); const d = t - S.pop;
    if (d > 0 && d < 1.2) { ctx.save(); ctx.globalCompositeOperation = "lighter"; for (let i = 0; i < 40; i++) { const a = rnd(i * 5) * Math.PI * 2, r0 = 200 + (300 + 900 * rnd(i * 3)) * Math.sqrt(d); ctx.strokeStyle = `rgba(220,230,245,${0.45 * (1 - d / 1.2)})`; ctx.lineWidth = 3; line(960 + Math.cos(a) * r0, 600 + Math.sin(a) * r0, 960 + Math.cos(a) * (r0 + 90), 600 + Math.sin(a) * (r0 + 90), 3, `rgba(220,230,245,${0.4 * (1 - d / 1.2)})`); } ctx.restore(); } }
  if (S.dark != null && t > S.dark) { const k = clamp((t - S.dark) / 0.8); ctx.save(); circle(960, 600, 300 * 1.03); ctx.clip(); ctx.fillStyle = `rgba(0,0,0,${0.55 * k})`; ctx.fillRect(560, 200, 800, 800); ctx.restore(); }
}
// ---- the shaft seen from above (looking down) and from below (looking up)
function shaftRings(cx, cy, o = {}) {   // concentric concrete rings vanishing into the depth, a ladder on the right wall
  const N = 16, R = (k) => 1250 * Math.pow(0.76, k), sc = o.scroll || 0;
  ctx.fillStyle = "#000"; ctx.fillRect(-420, -560, 2760, 2200);
  for (let k = 0; k < N; k++) { const r0 = R(k + sc % 1), r1 = R(k + 1 + sc % 1), dep = clamp((k + sc % 1) / 9);
    ctx.fillStyle = mixc(o.up ? "#3E4C61" : "#4A5970", "#05070B", dep); circle(cx, cy, r0); ctx.fill();
    ctx.strokeStyle = `rgba(4,7,12,${0.7 - dep * 0.4})`; ctx.lineWidth = Math.max(1, 6 * (1 - dep)); circle(cx, cy, r0); ctx.stroke();
    for (let i = 0; i < 10; i++) { const a = rnd(k * 31 + i) * 6.28, rr0 = lerp(r1, r0, rnd(k * 7 + i)); ctx.fillStyle = `rgba(10,14,22,${0.2 * (1 - dep)})`; ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * rr0, cy + Math.sin(a) * rr0, 20 * (r0 / 900), 8 * (r0 / 900), a, 0, 7); ctx.fill(); }
    ctx.fillStyle = mixc("#4A5970", "#05070B", clamp(dep + 0.08)); circle(cx, cy, r1); ctx.fill(); }
  ctx.fillStyle = "#020305"; circle(cx, cy, R(N)); ctx.fill();
  const la = o.la ?? 0.2, w = 0.11;   // ladder: two rails along the wall towards the vanishing point, rungs at every ring
  for (const s of [-1, 1]) { const a = la + s * w; line(cx + Math.cos(a) * R(0), cy + Math.sin(a) * R(0), cx + Math.cos(a) * R(N - 2), cy + Math.sin(a) * R(N - 2), 10, "#11161F"); line(cx + Math.cos(a) * R(0), cy + Math.sin(a) * R(0), cx + Math.cos(a) * R(N - 2), cy + Math.sin(a) * R(N - 2), 6, "#6E7A8C"); }
  for (let k = 0; k < 28; k++) { const kk = k * 0.5 + (sc % 0.5), r = R(kk) * 0.97, dep = clamp(kk / 9); if (r < R(N - 2)) break; const p0 = [cx + Math.cos(la - w) * r, cy + Math.sin(la - w) * r], p1 = [cx + Math.cos(la + w) * r, cy + Math.sin(la + w) * r];
    line(p0[0], p0[1], p1[0], p1[1], Math.max(2, 14 * (r / 1000)) + 3, "#0A0D14"); line(p0[0], p0[1], p1[0], p1[1], Math.max(1.5, 14 * (r / 1000)), mixc("#8C99AC", "#0A0D14", dep)); }
  return R;
}
function handprint(x, y, s, a, wet = 1, t = 0) {   // a wet hand print on concrete: dark stain + glossy highlight + a running drip
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s);
  const shape = () => { ctx.beginPath(); ctx.ellipse(0, 4, 40, 44, 0, 0, 7);   // palm + four fingers close together + thumb: reads as a hand, not a spider
    for (const [fx, L, fa] of [[-27, 44, -0.18], [-9, 56, -0.05], [9, 58, 0.05], [27, 46, 0.18]]) { ctx.save(); ctx.translate(fx, -26); ctx.rotate(fa); ctx.roundRect(-11, -L, 22, L + 10, 11); ctx.restore(); }
    ctx.save(); ctx.translate(36, 10); ctx.rotate(1.0); ctx.roundRect(-11, -42, 22, 48, 11); ctx.restore(); };
  ctx.save(); ctx.globalAlpha = 0.5 + 0.5 * wet; shape(); ctx.lineWidth = 8; ctx.lineJoin = "round"; ctx.strokeStyle = `rgba(150,195,245,${0.3 + 0.5 * wet})`; ctx.stroke();   // wet rim catches the light
  ctx.fillStyle = "#0C1526"; ctx.fill("nonzero"); ctx.restore();
  ctx.save(); shape(); ctx.clip(); const sh = ctx.createLinearGradient(-40, -90, 40, 40); sh.addColorStop(0, `rgba(190,220,255,${0.5 * wet})`); sh.addColorStop(0.45, "rgba(190,220,255,0)"); ctx.fillStyle = sh; ctx.fillRect(-60, -110, 130, 170); ctx.restore();
  if (wet > 0) { ctx.fillStyle = `rgba(230,240,255,${0.85 * wet})`; for (const [hx, hy] of [[-27, -64], [-9, -76], [9, -78], [27, -66]]) { circle(hx, hy, 4.5); ctx.fill(); }
    const dl = 30 + ((t * 30) % 50); const g = ctx.createLinearGradient(0, 46, 0, 46 + dl); g.addColorStop(0, `rgba(150,195,245,${0.5 * wet})`); g.addColorStop(1, "rgba(150,195,245,0)"); ctx.fillStyle = g; ctx.fillRect(-3, 46, 6, dl); }
  ctx.restore();
}
const HP = [[0.8, 0.26, 1.25], [1.4, -0.26, 1.05], [2.0, 0.27, 0.85], [2.7, -0.28, 0.7], [3.5, 0.3, 0.55]];   // hand prints: ring depth, angle off the ladder, size
function fShaft(t, lt, S) {   // looking down the open shaft: a ladder, wet hand prints, a drop falling into the dark
  const cx = 960, cy = 380, P2 = Math.PI / 2; const R = shaftRings(cx, cy, { la: P2 });
  HP.forEach(([k, da, sc2], i) => { const a = P2 + da, r = R(k) * 0.9, hot = i === 1 && S.fresh != null && t > S.fresh; handprint(cx + Math.cos(a) * r, cy + Math.sin(a) * r, sc2 * (1 + (hot ? 0.05 * Math.sin((t - S.fresh) * 9) : 0)), a + Math.PI / 2, S.wet != null ? clamp((t - S.wet) / 0.4) : 0.4, t + k); });
  for (let i = 0; i < 3; i++) { const t0 = S.s + 0.3 + i * 1.1, d = t - t0; if (d < 0 || d > 1.0) continue; const r = R(0.6 + d * d * 9), a = P2 + 0.42; ctx.fillStyle = "rgba(170,210,255,.9)"; ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 9 * r / 900 + 2, 13 * r / 900 + 3, a, 0, 7); ctx.fill(); }
  ctx.save(); ctx.globalCompositeOperation = "lighter"; const sx = cx + 220 * Math.sin(t * 0.7 + 1), sy = cy + 160 * Math.cos(t * 0.6); const g = ctx.createRadialGradient(sx, sy, 20, sx, sy, 640); g.addColorStop(0, "rgba(232,240,255,.38)"); g.addColorStop(1, "rgba(232,240,255,0)"); ctx.fillStyle = g; ctx.fillRect(-420, -560, 2760, 2200); ctx.restore();
  ctx.fillStyle = "rgba(2,4,10,.35)"; ctx.fillRect(-420, -560, 2760, 2200);
  if (S.fresh != null && t > S.fresh) { const d = t - S.fresh, r = R(HP[1][0]) * 0.9, hx = cx + Math.cos(P2 + HP[1][1]) * r, hy = cy + Math.sin(P2 + HP[1][1]) * r; ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(hx, hy, 260, 0.35 * Math.max(0, 1 - d / 1.5), "200,225,255");
    for (let q = 0; q < 6; q++) { const ph = (d * 1.2 + q / 6) % 1, a = q * 1.05; ctx.fillStyle = `rgba(255,255,255,${Math.sin(ph * Math.PI)})`; ctx.save(); ctx.translate(hx + Math.cos(a) * (90 + ph * 60), hy + Math.sin(a) * (90 + ph * 60)); ctx.rotate(ph * 3); poly([[0, -16], [4, -4], [16, 0], [4, 4], [0, 16], [-4, 4], [-16, 0], [-4, -4]]); ctx.fill(); ctx.restore(); } ctx.restore(); }
}
function fClimb(t, lt, S) {   // you climb down the ladder, Kevin on your shoulder; stencilled depth marks race past
  const sc = (t - S.s) * 300;
  const wg = ctx.createLinearGradient(-420, 0, 2340, 0); wg.addColorStop(0, "#0B0F17"); wg.addColorStop(0.3, "#3A475B"); wg.addColorStop(0.5, "#46556C"); wg.addColorStop(0.7, "#3A475B"); wg.addColorStop(1, "#0B0F17"); ctx.fillStyle = wg; ctx.fillRect(-420, -560, 2760, 2200);
  for (let k = -2; k < 14; k++) { const y = -560 + ((k * 200 - sc) % 2400 + 2400) % 2400; line(-420, y, 2340, y, 5, "rgba(6,10,18,.55)"); for (let i = 0; i < 6; i++) { ctx.fillStyle = `rgba(10,14,22,${0.15 + 0.1 * rnd(k * 9 + i)})`; ctx.fillRect(200 + rnd(k * 13 + i) * 1500, y + 30 + rnd(k * 5 + i) * 140, 30 + rnd(i) * 90, 6); } }
  for (let m = 1; m <= 6; m++) { const y = 1500 - m * 700 + sc * 1.0; if (y < -560 || y > 1700) continue; ctx.save(); ctx.globalAlpha = 0.85; ctx.font = MS(64, 900); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#E8C547"; ctx.fillText(`−${m * 4} M`, 1270, y); ctx.fillRect(1180, y + 44, 180, 8); ctx.restore(); }
  for (const x of [830, 1090]) { line(x, -560, x, 1700, 22, INK); line(x, -560, x, 1700, 16, "#6E7A8C"); line(x - 4, -560, x - 4, 1700, 4, "rgba(225,236,250,.35)"); }
  for (let k = -2; k < 18; k++) { const y = -560 + ((k * 130 - sc) % 2340 + 2340) % 2340; line(830, y, 1090, y, 18, INK); line(830, y, 1090, y, 12, "#7E8A9C"); }
  const bob = Math.sin(t * 6) * 14, R = { x: 960, y: 1290 + bob, s: 1.25, back: true, arm: "shout" }; kid(R.x, R.y, R);
  roach(1032, 1290 + bob - 300 * 1.25 + 6, 0.95, -0.3 + Math.sin(t * 2) * 0.1, t * 2, { eyes: true });
  lighting(t, { light: "dark", torch: [930, 1060 + bob, Math.PI / 2 + Math.sin(t * 1.3) * 0.15, 1100, 0.32] });
  ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(960, 820 + bob, 380, 0.18, "200,220,255"); ctx.restore();
}
function canary(x, y, s, fall, t) {   // a canary on a perch; fall 0..1 tips it off
  ctx.save(); ctx.translate(x, y + fall * 150 * s); ctx.rotate(fall * 1.9); ctx.scale(s, s); const hop = fall > 0 ? 0 : Math.abs(Math.sin(t * 5)) * 6; ctx.translate(0, -hop);
  ctx.fillStyle = "#C79A12"; poly([[-34, 10], [-78, 34], [-70, 44], [-30, 22]]); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  const g = ctx.createRadialGradient(-6, -14, 4, 0, 0, 50); g.addColorStop(0, "#FFF0A0"); g.addColorStop(1, "#E5B81E"); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, 44, 32, -0.2, 0, 7); ctx.fill(); ctx.stroke();
  circle(34, -30, 24); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#D99A2B"; ctx.beginPath(); ctx.ellipse(-4, 2, 26, 14, -0.4, 0, 7); ctx.fill(); ctx.stroke();
  const open = fall > 0 ? 0.1 : 0.5 + 0.5 * Math.sin(t * 14); ctx.fillStyle = "#F08A24"; poly([[54, -36], [74, -30 - 4 * open], [54, -26]]); ctx.fill(); ctx.stroke(); poly([[54, -26], [72, -24 + 4 * open], [54, -22]]); ctx.fill(); ctx.stroke();
  if (fall > 0.5) { line(36, -38, 46, -28, 3, INK); line(46, -38, 36, -28, 3, INK); } else { ctx.fillStyle = INK; circle(42, -34, 4.5); ctx.fill(); ctx.fillStyle = "#FFF"; circle(43.5, -35.5, 1.5); ctx.fill(); }
  for (const k of [-10, 10]) line(k, 28, k + 4, 46, 3, "#8A5A20");
  ctx.restore();
}
function fCanary(t, lt, S) {   // fact: miners took canaries down – if the bird fell off its perch, the air was poisonous
  const rg = ctx.createLinearGradient(0, -560, 0, 1640); rg.addColorStop(0, "#1A1612"); rg.addColorStop(1, "#2A231C"); ctx.fillStyle = rg; ctx.fillRect(-420, -560, 2760, 2200);
  for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(${rnd(i) > 0.5 ? "90,78,64" : "10,8,6"},${0.25 + 0.2 * rnd(i * 3)})`; poly([[-400 + rnd(i * 5) * 2700, -500 + rnd(i * 7) * 2100], [-300 + rnd(i * 5) * 2700, -440 + rnd(i * 7) * 2100], [-360 + rnd(i * 5) * 2700, -380 + rnd(i * 7) * 2100]]); ctx.fill(); }
  for (const x of [380, 1540]) { rbox(x - 40, -300, 80, 1500, 8, "#5A3E24", 5); for (let k = 0; k < 8; k++) line(x - 30, -200 + k * 170, x + 30, -180 + k * 170, 3, "rgba(30,18,8,.6)"); }
  rbox(300, 120, 1320, 70, 8, "#6A4A2C", 5); line(320, 140, 1600, 140, 3, "rgba(255,220,170,.2)");
  const lx = 560, ly = 470; line(lx, 190, lx, 330, 4, INK); rbox(lx - 40, 330, 80, 150, 14, "#3A3530", 4); ctx.fillStyle = "#FFD27A"; rr(lx - 26, 350, 52, 100, 10); ctx.fill();
  for (let k = 0; k < 5; k++) line(lx - 26 + k * 13, 350, lx - 26 + k * 13, 450, 2, "rgba(60,40,20,.6)"); glow(lx, 400, 700, 0.45 + 0.04 * Math.sin(t * 13), "255,190,110");
  const cx = 1150, cy = 640, fall = S.fall != null ? eio(clamp((t - S.fall) / 0.45)) : 0;
  line(cx, 190, cx, 300, 5, INK); ctx.strokeStyle = "#C9A23A"; ctx.lineWidth = 6; circle(cx, 290, 18); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(cx, 470, 210, 160, 0, Math.PI, 0); ctx.strokeStyle = "#B08A2A"; ctx.lineWidth = 8; ctx.stroke();
  for (let k = 0; k <= 10; k++) { const a = Math.PI + k / 10 * Math.PI, x = cx + Math.cos(a) * 210; line(x, 470 + Math.sin(a) * 160, x, 860, 5, "#B08A2A"); }
  line(cx - 150, 640, cx + 150, 640, 10, "#6A4A2C"); canary(cx - 20, 600, 1.1, fall, t);
  rbox(cx - 240, 860, 480, 50, 10, "#9C7A22", 5); line(cx - 220, 870, cx + 220, 870, 3, "rgba(255,240,190,.4)");
  if (!fall) for (let q = 0; q < 3; q++) { const ph = (t * 0.9 + q / 3) % 1; ctx.save(); ctx.globalAlpha = Math.sin(ph * Math.PI); ctx.fillStyle = "#FFE27A"; ctx.font = MS(56, 900); ctx.textAlign = "center"; ctx.fillText("♪", cx + 110 + ph * 120, 520 - ph * 140 + q * 10); ctx.restore(); }
  if (S.gas != null && t > S.gas) { const u = clamp((t - S.gas) / 1.2); const hz = ctx.createLinearGradient(0, 1200, 0, 1200 - 1100 * u); hz.addColorStop(0, "rgba(120,170,90,.5)"); hz.addColorStop(1, "rgba(120,170,90,0)"); ctx.fillStyle = hz; ctx.fillRect(-420, -560, 2760, 2200);
    ctx.font = MS(48, 900); ctx.textAlign = "center"; for (let i = 0; i < 10; i++) { const ph = (lt * 0.3 + rnd(i)) % 1; ctx.fillStyle = `rgba(200,240,170,${0.5 * Math.sin(ph * Math.PI) * u})`; ctx.fillText("CO", 400 + rnd(i * 7) * 1200, 1100 - ph * 700); } }
  ctx.fillStyle = "rgba(20,12,4,.25)"; ctx.fillRect(-420, -560, 2760, 2200);
}
function hardhat(x, y, s, ang, t) {   // tiny yellow miner's helmet with a lamp, drawn onto Kevin's head (roach space)
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  ctx.save(); ctx.globalCompositeOperation = "lighter"; const g = ctx.createRadialGradient(34, 0, 2, 34, 0, 150); g.addColorStop(0, "rgba(255,240,190,.55)"); g.addColorStop(1, "rgba(255,240,190,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(34, 0); ctx.arc(34, 0, 150, -0.35, 0.35); ctx.closePath(); ctx.fill(); ctx.restore();
  ctx.fillStyle = "#F2C230"; ctx.beginPath(); ctx.ellipse(22, 0, 15, 14, 0, 0, 7); ctx.fill(); ctx.strokeStyle = "#140A05"; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = "#D9A41C"; ctx.beginPath(); ctx.ellipse(22, 0, 19, 4, Math.PI / 2, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#FFF6C8"; circle(33, 0, 4.2); ctx.fill(); ctx.stroke(); ctx.restore();
}
function fKevHat(t, lt, S) {   // "Du hast Kevin.": the cockroach as gas detector, with helmet and lamp
  const bg = ctx.createLinearGradient(0, -560, 0, 1640); bg.addColorStop(0, "#0E131C"); bg.addColorStop(1, "#1C2533"); ctx.fillStyle = bg; ctx.fillRect(-420, -560, 2760, 2200);
  for (let k = 0; k < 8; k++) line(-420, -200 + k * 220 + ((t * 120) % 220), 2340, -200 + k * 220 + ((t * 120) % 220), 6, "rgba(4,7,12,.5)");
  kid(700, 2180, { s: 4.4, mood: "happy", look: 1, t });
  const kx = 1330, ky = 1010 + Math.sin(t * 4) * 6, ka = Math.PI + 0.35 + Math.sin(t * 2.2) * 0.06; roach(kx, ky, 4.6, ka, t * 3, { eyes: true });
  hardhat(kx, ky, 4.6, ka, t);
  rimLight(t);
  for (let k = 0; k < 5; k++) { const ph = (t * 0.9 + k / 5) % 1, a = k * 1.3; ctx.save(); ctx.globalAlpha = Math.sin(ph * Math.PI); ctx.translate(kx + Math.cos(a) * (220 + ph * 60), ky - 40 + Math.sin(a) * (140 + ph * 40) - ph * 60); ctx.rotate(ph * 2); ctx.fillStyle = "#FFE27A";
    ctx.beginPath(); for (let q = 0; q < 8; q++) { const r2 = q % 2 ? 6 : 20, aa = q * Math.PI / 4; ctx.lineTo(Math.cos(aa) * r2, Math.sin(aa) * r2); } ctx.closePath(); ctx.fill(); ctx.restore(); }
}
function tunnelArch(cx, cy, w, h) { ctx.beginPath(); ctx.moveTo(cx - w, cy + h); ctx.lineTo(cx - w, cy - h * 0.25); ctx.quadraticCurveTo(cx - w, cy - h, cx, cy - h); ctx.quadraticCurveTo(cx + w, cy - h, cx + w, cy - h * 0.25); ctx.lineTo(cx + w, cy + h); ctx.closePath(); }
function fTunnel(t, lt, S) {   // twenty metres down: a tunnel; the flashlight swings to the wall – chalk strokes
  const cx = 960, cy = 560; ctx.fillStyle = "#000"; ctx.fillRect(-420, -560, 2760, 2200);
  for (let k = 0; k < 12; k++) { const s = Math.pow(0.72, k - ((t - S.s) * 0.35) % 1), dep = clamp(k / 8); ctx.fillStyle = mixc("#3E4C61", "#030508", dep); tunnelArch(cx, cy, 1300 * s, 900 * s); ctx.fill(); ctx.strokeStyle = `rgba(4,7,12,${0.8 - dep * 0.5})`; ctx.lineWidth = Math.max(1, 10 * s); ctx.stroke(); }
  ctx.fillStyle = "#020305"; tunnelArch(cx, cy, 1300 * Math.pow(0.72, 12), 900 * Math.pow(0.72, 12)); ctx.fill();
  for (const [x0, y0, c] of [[-420, -100, "#7A3A2A"], [-420, -40, "#2E3848"], [2340, -80, "#2E3848"]]) line(x0, y0, cx + (x0 - cx) * 0.04, cy + (y0 - cy) * 0.04, 12, c);
  const fl = ctx.createLinearGradient(0, cy + 100, 0, 1640); fl.addColorStop(0, "rgba(140,170,210,0)"); fl.addColorStop(1, "rgba(140,170,210,.12)"); ctx.fillStyle = fl; ctx.fillRect(-420, cy + 100, 2760, 1100);
  for (let i = 0; i < 6; i++) { ctx.fillStyle = "rgba(160,190,230,.10)"; ctx.beginPath(); ctx.ellipse(cx + (rnd(i * 3) - 0.5) * 1400, 1100 + rnd(i * 5) * 400, 120 + rnd(i) * 160, 20 + rnd(i * 2) * 20, 0, 0, 7); ctx.fill(); }
  if (S.marks != null) { const u = clamp((t - S.marks) / 0.5); ctx.save(); ctx.globalAlpha = u; ctx.translate(1720, 480); ctx.transform(1, -0.32, 0, 1, 0, 0); ctx.scale(0.55, 0.55); tally(0, 0, 60, 1, 0, 6); ctx.restore(); }
  const aim = S.marks != null ? lerp(-Math.PI / 2 - 0.05, -0.62, eio(clamp((t - S.marks + 0.25) / 0.5))) : -Math.PI / 2 + Math.sin(t * 0.8) * 0.08;
  lighting(t, { light: "dark", torch: [900, 1600, aim, 1800, 0.26] });
  ctx.fillStyle = "rgba(2,4,10,.25)"; ctx.fillRect(-420, -560, 2760, 2200);
}
function fWall(t, lt, S) {   // 105 chalk strokes – somebody counts the days, just like you – the last one is still fresh
  concreteWall(-420, -560, 2340, 1640, "#3A475B");
  const n = Math.floor(lerp(S.n0 ?? 20, 105, eio(clamp((t - S.c0) / Math.max(0.3, S.c1 - S.c0)))));
  tally(545, 230, n, 1.32, 1, 7);
  const g = Math.floor((n - 1) / 5), r = (n - 1) % 5, row = Math.floor(g / 7), x = 545 + (g % 7) * 92 * 1.32 + (r < 4 ? r * 15 * 1.32 : 30), y = 230 + row * 88 * 1.32 + 40;
  lighting(t, { light: "dark", torch: [-200, 1400, Math.atan2(y - 1400, x + 200) + Math.sin(t) * 0.03, 2000, 0.22] });
  for (let i = 0; i < 14; i++) { const ph = (t * 1.3 + rnd(i)) % 1; ctx.fillStyle = `rgba(236,234,226,${0.65 * (1 - ph)})`; ctx.fillRect(x + rnd(i * 3) * 40, y + 30 + ph * 220, 4, 4); }
  if (S.fresh != null && t > S.fresh) { ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(x + 10, y + 20, 230, 0.55 + 0.2 * Math.sin(t * 8), "255,250,230"); ctx.restore();
    ctx.save(); ctx.strokeStyle = "#FFFFFF"; ctx.lineCap = "round"; ctx.lineWidth = 7.5; ctx.shadowColor = "rgba(255,255,240,.9)"; ctx.shadowBlur = 18; const g0 = 545 + 6 * 92 * 1.32, y0 = 230 + 2 * 88 * 1.32; line(g0 - 8 * 1.32, y0 + 50 * 1.32, g0 + 58 * 1.32, y0 + 10 * 1.32, 7.5, "#FFFFFF"); ctx.restore(); }
  if (!S.nocount) { const u = backOut((t - S.s) / 0.3); ctx.save(); ctx.translate(960, 690); ctx.scale(u * 0.85, u * 0.85); rbox(-190, -90, 380, 180, 24, "rgba(6,8,12,.92)", 6); ctx.font = MONO(124); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = n >= 105 ? "#FF5A45" : "#FFFFFF"; ctx.fillText(String(n), 0, 6); ctx.restore(); }
}
function chalkStick(x, y, ang, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rr(-80, -20, 160, 40, 18); ctx.fillStyle = "#ECEFF4"; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke(); ctx.save(); rr(-80, -20, 160, 40, 18); ctx.clip();
  for (let k = -3; k <= 3; k++) { const yy = Math.sin(ang + k * 0.9) * 20; if (Math.cos(ang + k * 0.9) > 0) line(-76, yy, 76, yy, 2, "rgba(120,130,150,.5)"); } ctx.fillStyle = "rgba(120,130,150,.25)"; ctx.fillRect(-80, 6, 160, 14); ctx.restore(); ctx.restore(); }
function fChalk(t, lt, S) {   // floor level: the chalk is still rolling; wet footprints lead into the dark
  ctx.fillStyle = "#06080D"; ctx.fillRect(-420, -560, 2760, 2200);
  const fg = ctx.createLinearGradient(0, 380, 0, 1640); fg.addColorStop(0, "#0B0F16"); fg.addColorStop(1, "#2E3A4C"); ctx.fillStyle = fg; ctx.fillRect(-420, 380, 2760, 1300);
  for (let k = 0; k < 9; k++) { const y = 380 + Math.pow(k / 8, 1.8) * 1260; line(-420, y, 2340, y, 2 + k * 0.5, "rgba(4,7,12,.5)"); }
  for (let i = 0; i < 7; i++) { const u = i / 7, y = 1500 - Math.pow(u, 0.7) * 1100, x = 1180 + (i % 2 ? 60 : -60) * (1 - u) - u * 300, s = 1 - u * 0.8; ctx.save(); ctx.translate(x, y); ctx.scale(s, s * 0.45); ctx.fillStyle = `rgba(150,185,230,${0.22 * (1 - u * 0.6)})`; ctx.beginPath(); ctx.ellipse(0, 0, 50, 110, 0.1, 0, 7); ctx.fill(); ctx.restore(); }
  const u = eout(clamp((t - S.s) / (S.e - S.s + 0.8))), x = lerp(560, 1060, u), ang = (x - 560) / 16;
  for (let i = 0; i < 18; i++) { const px = lerp(560, x, i / 18); ctx.fillStyle = `rgba(236,234,226,${0.3 * (i / 18)})`; ctx.fillRect(px, 770 + rnd(i) * 26, 5, 4); }
  ctx.fillStyle = "rgba(0,0,0,.5)"; ctx.beginPath(); ctx.ellipse(x, 805, 190, 18, 0, 0, 7); ctx.fill(); chalkStick(x, 765, ang, 1.25);
  lighting(t, { light: "dark", torch: [300, 1650, Math.atan2(765 - 1650, x - 300), 1500, 0.24] });
}
function reel(x, y, r, a, label) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = "#1A1F28"; circle(0, 0, r); ctx.fill(); ctx.strokeStyle = "#8A93A3"; ctx.lineWidth = 6; ctx.stroke(); ctx.fillStyle = "#3A2E22"; circle(0, 0, r * 0.78); ctx.fill();
  ctx.fillStyle = "#AEB6C4"; circle(0, 0, r * 0.32); ctx.fill(); for (let k = 0; k < 3; k++) { ctx.rotate(Math.PI * 2 / 3); ctx.fillStyle = "#1A1F28"; circle(0, -r * 0.55, r * 0.15); ctx.fill(); } ctx.fillStyle = INK; circle(0, 0, r * 0.08); ctx.fill(); ctx.restore(); }
function fTransmitter(t, lt, S) {   // the transmitter down here: radio, microphone, a tape loop "DURCHSAGE TAG 3" – its cable runs up to your bunker
  concreteWall(-420, -560, 2340, 1640, "#2E3A4C");
  line(1310, -560, 1310, 430, 16, INK); line(1310, -560, 1310, 430, 10, "#7A3A2A"); for (let k = 0; k < 7; k++) rbox(1294, -500 + k * 130, 32, 14, 4, "#283342", 2);
  ctx.save(); ctx.translate(1310, -80); ctx.rotate(-0.06); rbox(-120, -40, 240, 80, 10, "#E8C547", 5); ctx.fillStyle = "#1A1A1A"; ctx.font = MS(34, 900); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("↑ BUNKER", 0, 3); ctx.restore();
  ctx.fillStyle = "#17120E"; ctx.fillRect(-420, 800, 2760, 900); rbox(-200, 760, 2320, 50, 6, "#5E4632", 5); line(-180, 770, 2100, 770, 3, "rgba(255,230,200,.25)");
  const play = S.play && t >= S.play[0] && t < S.play[1];
  ctx.save(); ctx.translate(1170, 575); ctx.scale(0.65, 0.65); rbox(-300, -230, 600, 470, 26, "#4A5440", 7); ctx.fillStyle = "#2E3528"; for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) { circle(-240 + i * 30, -150 + j * 30, 8); ctx.fill(); }
  rbox(-20, -190, 290, 150, 14, "#0E120C", 5); const col = play ? "#FF5A45" : "#E9C46A";
  ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.beginPath(); for (let i = 0; i <= 50; i++) { const xx = 0 + i * 5.4, k = Math.floor(t * 30), amp = play ? (0.3 + 0.7 * rnd(k * 101 + (i >> 3))) * 52 * Math.abs(Math.sin(i * 0.35 + t * 9)) : 10 * (rnd(k * 131 + i) - 0.5) * 2; const yy = -115 + (i % 2 ? amp : -amp); i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke();
  ctx.fillStyle = col; ctx.font = MONO(28); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(play ? "SENDET" : "BEREIT", 125, -62);
  for (const [x, a] of [[-150, t * 0.5], [60, -t * 0.3], [200, t * 0.2]]) { ctx.save(); ctx.translate(x, 140); ctx.rotate(a); ctx.fillStyle = "#1B1F18"; circle(0, 0, 40); ctx.fill(); line(0, 0, 0, -30, 7, "#9AA19A"); ctx.restore(); }
  ctx.fillStyle = play && Math.floor(t * 4) % 2 ? "#FF3B30" : "#5A2422"; circle(240, 140, 22); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke(); if (play) glow(240, 140, 160, 0.5, "255,60,40");
  ctx.restore();
  ctx.save(); ctx.translate(705, 625); ctx.scale(0.7, 0.7); rbox(-260, -150, 520, 320, 20, "#2C3138", 6); const ra = play ? t * 7 : 0; reel(-125, -10, 100, ra); reel(125, -10, 100, ra * 1.1);
  line(-125, 90, 125, 90, 4, "#3A2E22"); rbox(-210, 110, 420, 46, 8, "#ECE6D8", 3); ctx.fillStyle = "#1A1A1A"; ctx.font = "700 34px Caveat, cursive"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("Durchsage – Tag 3", 0, 133); ctx.restore();
  line(940, 750, 940, 650, 9, "#20242C"); ctx.fillStyle = "#3A3F48"; rr(912, 570, 56, 96, 28); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke(); for (let k = 0; k < 4; k++) line(918, 590 + k * 20, 962, 590 + k * 20, 3, "#20242C"); rbox(892, 742, 96, 22, 8, "#20242C", 3);
  if (play) for (let k = 0; k < 3; k++) { const ph = (t * 1.4 + k / 3) % 1; ctx.strokeStyle = `rgba(255,120,90,${0.6 * (1 - ph)})`; ctx.lineWidth = 6; circle(1170, 500, 150 + ph * 360); ctx.stroke(); }
  lighting(t, { light: "dark", torch: [500, 1650, Math.atan2(560 - 1650, 960 - 500) + Math.sin(t * 0.7) * 0.05, 1900, 0.34] });
  if (play) { ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(1170, 500, 440, 0.18, "255,120,90"); ctx.restore(); }
}
function deskTop() { const g = ctx.createLinearGradient(0, -560, 0, 1640); g.addColorStop(0, "#3A2A1C"); g.addColorStop(1, "#5E4632"); ctx.fillStyle = g; ctx.fillRect(-420, -560, 2760, 2200);
  for (let k = 0; k < 22; k++) { ctx.strokeStyle = `rgba(30,18,8,${0.2 + 0.15 * rnd(k)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-420, -500 + k * 100); for (let x = -420; x <= 2340; x += 120) ctx.lineTo(x, -500 + k * 100 + Math.sin(x * 0.004 + k) * 14); ctx.stroke(); } }
function fPhoto(t, lt, S) {   // a polaroid next to the radio: you, asleep, Tag 3
  deskTop(); const u = backOut(clamp((t - S.s) / 0.35));
  ctx.save(); ctx.translate(960, 640); ctx.rotate(-0.07); ctx.scale(u, u); ctx.fillStyle = "rgba(0,0,0,.45)"; rr(-262, -292, 540, 640, 8); ctx.fill();
  rbox(-270, -310, 540, 640, 6, "#F2EFE6", 4); ctx.save(); rr(-238, -278, 476, 470, 3); ctx.clip(); ctx.fillStyle = "#1A2230"; ctx.fillRect(-238, -278, 476, 470);
  ctx.save(); ctx.translate(-40, -60); ctx.scale(0.62, 0.62); ctx.translate(-300, -560); bunkBed(); ctx.restore();
  kidHead(-110, -6, 56, 0.9, { mood: "sleep" }); ctx.fillStyle = "#6E86AE"; rr(-60, 10, 300, 70, 24); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = "#FFF"; ctx.font = MS(30, 900); ctx.fillText("z", 0, -80); ctx.font = MS(22, 900); ctx.fillText("z", 26, -110);
  const fl = ctx.createRadialGradient(-60, -60, 10, -60, -60, 420); fl.addColorStop(0, "rgba(255,255,240,.35)"); fl.addColorStop(1, "rgba(255,255,240,0)"); ctx.fillStyle = fl; ctx.fillRect(-238, -278, 476, 470); ctx.restore();
  ctx.fillStyle = "#2A2A2A"; ctx.font = "700 74px Caveat, cursive"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("Tag 3", 0, 262); ctx.restore();
  lighting(t, { light: "dark", torch: [1700, 1700, Math.atan2(640 - 1700, 960 - 1700), 1700, 0.34] });
  ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(960, 640, 520, 0.12, "232,240,255"); ctx.restore();
}
function matchbox(x, y, s, open, t) {   // a matchbox: drawer slid out, cotton bed inside, "KEVIN" on the sleeve in pencil
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = "rgba(0,0,0,.45)"; rr(-210, -110, 460, 250, 16); ctx.fill();
  const dx = 150 * open; rbox(-200 + dx, -100, 400, 200, 10, "#C9A27A", 5); rbox(-180 + dx, -82, 360, 164, 8, "#E8E2D6", 3);
  for (let k = 0; k < 9; k++) { ctx.fillStyle = "rgba(255,255,255,.9)"; circle(-140 + dx + rnd(k) * 280, -50 + rnd(k * 3) * 100, 24 + rnd(k * 5) * 16); ctx.fill(); }
  ctx.fillStyle = "#C98A4B"; circle(-100 + dx, 40, 12); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  rbox(-200, -110, 260, 220, 10, "#B23A2E", 5); rbox(-182, -92, 224, 184, 6, "#F2E6CF", 3); ctx.fillStyle = "#B23A2E"; ctx.font = MS(26, 900); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("ZÜNDHÖLZER", -70, -62);
  ctx.fillStyle = "#3A3A3A"; ctx.font = "700 76px Caveat, cursive"; ctx.save(); ctx.translate(-70, 14); ctx.rotate(-0.08); ctx.fillText("KEVIN", 0, 0); ctx.restore();
  line(-182, 70, 42, 70, 2, "rgba(60,40,30,.4)"); ctx.restore();
}
function fMatchbox(t, lt, S) {   // Kevin crawls into a matchbox that has his name on it
  deskTop(); const mx = 820, my = 640;
  const u = eio(clamp((t - S.s - 0.05) / 1.7)), kx = lerp(1380, mx + 260, u), ky = lerp(960, my + 10, u), ka = Math.atan2(my + 10 - 960, mx + 260 - 1380);
  matchbox(mx, my, 1.6, 1, t);
  const inside = u >= 1; roach(inside ? mx + 250 : kx, inside ? my + 6 : ky, 2.5, inside ? Math.PI + 0.1 : ka, inside ? t * 1.5 : t * 26, { eyes: true, lids: inside ? 0.6 : 0 });
  lighting(t, { light: "dark", torch: [1750, -400, Math.atan2(my + 300, mx - 1750), 1900, 0.3] });
  ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(mx, my, 520, 0.14, "232,240,255"); ctx.restore();
}
function fUp(t, lt, S) {   // looking up the shaft: the light circle up there – SLAM – dark; your flashlight finds the wheel turning, from above
  const cx = 960, cy = 520; const R = shaftRings(cx, cy, { up: true, la: -1.2 });
  const shut = S.slam != null && t >= S.slam, k = S.slam != null ? clamp((t - S.slam + 0.12) / 0.12) : 0, r = 105;
  if (!shut) { ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(cx, cy, 620, 0.55, "255,226,170"); ctx.restore(); ctx.fillStyle = "#FFE9B5"; circle(cx, cy, r * 2.2); ctx.fill(); }
  if (k > 0 && !shut) { ctx.fillStyle = "#3C4858"; ctx.save(); ctx.translate(cx, cy - r * 2.2); ctx.scale(1, k); ctx.beginPath(); ctx.ellipse(0, r * 2.2, r * 2.3, r * 2.3, 0, 0, 7); ctx.fill(); ctx.restore(); }
  if (shut) { ctx.fillStyle = "#3C4858"; circle(cx, cy, r * 2.3); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
    const wa = S.turn != null && t > S.turn ? -((t - S.turn) * 4.5) : 0; ctx.save(); ctx.translate(cx, cy); ctx.rotate(wa); ctx.strokeStyle = "#D0553F"; ctx.lineWidth = 14; circle(0, 0, r * 1.3); ctx.stroke(); for (let q = 0; q < 3; q++) { ctx.rotate(Math.PI / 3); line(-r * 1.3, 0, r * 1.3, 0, 11, "#B0442F"); } ctx.fillStyle = "#5A6578"; circle(0, 0, 22); ctx.fill(); ctx.restore();
    const d = t - S.slam; if (d < 2.2) for (let i = 0; i < 70; i++) { const a = rnd(i * 5) * 6.28, v = 0.3 + rnd(i * 3), rr2 = 20 + Math.pow(d * v * 1.6, 2) * 600; ctx.fillStyle = `rgba(215,210,198,${0.8 * (1 - d / 2.2)})`; const sz = 3 + rr2 / 120; ctx.fillRect(cx + Math.cos(a) * rr2, cy + Math.sin(a) * rr2, sz, sz); }
    if (S.turn != null && t > S.turn) sparks(t, S.turn + 0.05, 30, cx, cy, r * 1.3, wa, { every: 0.05 });
    lighting(t, { light: "dark", torch: [960, 1700, -Math.PI / 2 + Math.sin(t * 2) * 0.03, 1500, 0.3] }); }
}
function fBehind(t, lt, S) {   // close-up in the dark: somebody whispers behind you
  const bg = ctx.createRadialGradient(960, 500, 100, 960, 500, 1400); bg.addColorStop(0, "#141B27"); bg.addColorStop(1, "#020305"); ctx.fillStyle = bg; ctx.fillRect(-420, -560, 2760, 2200);
  for (let k = 0; k < 5; k++) { const s = Math.pow(0.72, k); ctx.strokeStyle = `rgba(80,100,130,${0.12 - k * 0.02})`; ctx.lineWidth = 8; tunnelArch(960, 500, 1300 * s, 900 * s); ctx.stroke(); }
  const ap = S.eyes != null ? clamp((t - S.eyes) / 0.6) : 0, sx = 520 + ap * 40, sy = 330;
  ctx.fillStyle = "#010204"; ctx.beginPath(); ctx.ellipse(sx, sy, 150, 190, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(sx - 330, 1700); ctx.quadraticCurveTo(sx - 300, sy + 220, sx, sy + 180); ctx.quadraticCurveTo(sx + 300, sy + 220, sx + 330, 1700); ctx.fill();
  ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.strokeStyle = "rgba(120,150,200,.22)"; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(sx, sy, 150, 190, 0, -2.6, -1.2); ctx.stroke(); ctx.restore();
  if (ap > 0) { const bl = Math.floor(t * 3) % 7 === 0 ? 0.15 : 1; for (const k of [-1, 1]) { ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(sx + k * 52, sy - 10, 70, 0.4 * ap, "220,235,255"); ctx.restore(); ctx.fillStyle = `rgba(235,242,255,${ap})`; ctx.beginPath(); ctx.ellipse(sx + k * 52, sy - 10, 18, 9 * bl, k * 0.15, 0, 7); ctx.fill(); ctx.fillStyle = "#000"; circle(sx + k * 52 + 4, sy - 10, 4 * bl); ctx.fill(); } }
  kid(1080, 2180, { s: 4.4 * (1 + 0.015 * Math.sin(lt * 3)), mood: S.mood || "scared", look: S.look ?? -1, t, sweat: 1 });
  ctx.save(); ctx.globalCompositeOperation = "lighter"; const ug = ctx.createRadialGradient(1080, 1500, 50, 1080, 1300, 900); ug.addColorStop(0, "rgba(255,226,170,.32)"); ug.addColorStop(1, "rgba(255,226,170,0)"); ctx.fillStyle = ug; ctx.fillRect(-420, -560, 2760, 2200); ctx.restore();
  ctx.fillStyle = "rgba(2,4,10,.22)"; ctx.fillRect(-420, -560, 2760, 2200);
}
function fChoiceC(t, lt, S) {   // A: turn around · B: run
  sky("#07090F", "#11151F"); ctx.fillStyle = "#0B0E16"; ctx.fillRect(-300, 860, 2520, 500);
  const pan = (x, glowCol, lab, sub, k, inner) => { const pulse = 0.75 + 0.25 * Math.sin(t * 3 + k); rbox(x - 212, 200, 424, 670, 12, "#20242E", 6); ctx.save(); rr(x - 196, 220, 392, 640, 8); ctx.clip(); inner(x); ctx.restore(); glow(x, 540, 560, 0.3 * pulse, glowCol);
    ctx.fillStyle = "#FFFFFF"; ctx.strokeStyle = OUT; ctx.lineWidth = 12; ctx.font = MS(180, 900); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.strokeText(lab, x, 110); ctx.fillText(lab, x, 110);
    ctx.font = MS(46, 900); const sw = ctx.measureText(sub).width + 40; ctx.fillStyle = "rgba(6,8,14,.82)"; rr(x - sw / 2, 232, sw, 64, 14); ctx.fill(); ctx.fillStyle = KEYC; ctx.fillText(sub, x, 266); };
  pan(735, "200,220,255", "A", "UMDREHEN", 0, (x) => { ctx.fillStyle = "#0A0D14"; ctx.fillRect(x - 220, 210, 440, 660); ctx.fillStyle = "#010204"; ctx.beginPath(); ctx.ellipse(x - 70, 450, 70, 90, 0, 0, 7); ctx.fill(); ctx.fillRect(x - 170, 520, 200, 360);
    const op = S.eyes != null && t > S.eyes ? 1 : 0.7; for (const k of [-1, 1]) { ctx.fillStyle = `rgba(235,242,255,${op})`; ctx.beginPath(); ctx.ellipse(x - 70 + k * 24, 444, 9, 5, 0, 0, 7); ctx.fill(); }
    kid(x + 90, 860, { s: 0.95, back: true, arm: "torch", aim: Math.PI + 0.3 }); torchBeam(x + 20, 600, Math.PI + 0.25, 500, 0.3, 0.8); });
  pan(1185, "190,215,255", "B", "RENNEN", 1, (x) => { ctx.fillStyle = "#000"; ctx.fillRect(x - 220, 210, 440, 660); for (let q = 0; q < 6; q++) { const s = Math.pow(0.7, q - ((t * 1.5) % 1)); ctx.fillStyle = mixc("#3E4C61", "#030508", clamp(q / 5)); tunnelArch(x, 500, 300 * s, 260 * s); ctx.fill(); }
    kid(x, 860, { s: 1.0, pose: "run", ph: t * 14, mood: "scared", lean: 30 }); for (let q = 0; q < 5; q++) line(x - 200 + rnd(q) * 60, 400 + q * 70, x - 120 + rnd(q) * 60, 400 + q * 70, 5, "rgba(220,230,250,.5)"); });
  kid(960, 1130, { s: 0.85, back: true });
}
function fEyes(t, lt, S) {   // last jolt: two eyes right in front of you
  ctx.fillStyle = "#000"; ctx.fillRect(-420, -560, 2760, 2200); const d = t - S.s, sc = 1 + d * 0.5;
  for (const k of [-1, 1]) { const ex = 960 + k * 150 * sc, ey = 600; ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(ex, ey, 260 * sc, 0.5, "220,235,255"); ctx.restore(); ctx.fillStyle = "#EEF3FF"; ctx.beginPath(); ctx.ellipse(ex, ey, 70 * sc, 32 * sc, k * 0.12, 0, 7); ctx.fill(); ctx.fillStyle = "#000"; circle(ex + k * 6, ey, 18 * sc); ctx.fill(); }
}
