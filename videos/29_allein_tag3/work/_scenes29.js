// ---------------------------------------------------------------- Folge 29 "Allein auf der Welt – Tag 3" (night-blue look of videos/26_bunker_v3, film space 1920×1080 scaled by BS)
// Keks the dog, his tag with Mama's handwriting, the stranger on the radio, the U-Bahn tunnel, the tape "Für Tag 3", 03:12: all lamps switch on.
const FUR0 = "#D59C5E", FUR1 = "#9A6234", FURD = "#6B4024", BELLY = "#EFD9B0", CAVE = (s) => `700 ${s}px Caveat, cursive`;
function scr(fn) { ctx.save(); ctx.translate(960, 600); ctx.scale(1 / BS, 1 / BS); ctx.translate(-540, -960); fn(); ctx.restore(); }   // draw in screen pixels (at zoom 1, fy 600)
function dark(a) { ctx.fillStyle = `rgba(3,7,16,${a})`; ctx.fillRect(-420, -560, 2760, 2400); }
function hm(m) { m = ((Math.round(m) % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; }
function talkingNow(t, A) { for (const [a, b] of A || []) if (t >= a && t <= b) return 1; return 0; }

// ---------------------------------------------------------------- Keks (side view, facing right; returns the collar point for the leash)
function dog(x, y, s, o = {}) {
  const ph = o.ph || 0, growl = o.mood === "growl", happy = o.mood === "happy", walk = o.walk ? 1 : 0, sn = o.sniff || 0, fl = o.flip ? -1 : 1;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * fl, s);
  const bob = walk ? Math.abs(Math.sin(ph)) * 7 : 0, shiv = growl ? Math.sin((o.t || 0) * 60) * 1.5 : 0, by = -128 - bob;
  ctx.fillStyle = "rgba(4,7,12,.42)"; ctx.beginPath(); ctx.ellipse(10, 3, 165, 15, 0, 0, 7); ctx.fill();
  const leg = (lx, k, far) => { const a = walk ? Math.sin(ph + k) * 0.5 : growl ? (far ? -0.18 : 0.16) : 0.04, fx = lx + Math.sin(a) * 95;
    ctx.lineCap = "round"; ctx.strokeStyle = INK; ctx.lineWidth = 27; ctx.beginPath(); ctx.moveTo(lx, by + 28); ctx.lineTo(fx, -9); ctx.stroke();
    ctx.strokeStyle = far ? FURD : FUR1; ctx.lineWidth = 18; ctx.beginPath(); ctx.moveTo(lx, by + 28); ctx.lineTo(fx, -9); ctx.stroke();
    ctx.fillStyle = far ? "#5A3820" : BELLY; ctx.beginPath(); ctx.ellipse(fx + 9, -7, 18, 9, 0, 0, 7); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.stroke(); };
  leg(-78, Math.PI, 1); leg(80, 0.2, 1);
  const wag = o.wag ? Math.sin((o.t || 0) * 16) * 0.45 : 0;   // tail
  ctx.save(); ctx.translate(-122, by - 20); ctx.rotate((growl ? 0.55 : -0.75) + wag); ctx.lineCap = "round";
  ctx.strokeStyle = INK; ctx.lineWidth = 24; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-30, -40, -22, -92); ctx.stroke();
  ctx.strokeStyle = FUR1; ctx.lineWidth = 15; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-30, -40, -22, -92); ctx.stroke();
  ctx.strokeStyle = BELLY; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-26, -70); ctx.lineTo(-22, -92); ctx.stroke(); ctx.restore();
  ctx.beginPath(); ctx.ellipse(shiv, by, 138, 62, 0, 0, 7); const g = ctx.createLinearGradient(0, by - 62, 0, by + 62); g.addColorStop(0, FUR0); g.addColorStop(1, FUR1); ctx.fillStyle = g; ctx.fill();
  ctx.save(); ctx.clip(); ctx.fillStyle = BELLY; ctx.beginPath(); ctx.ellipse(18, by + 46, 100, 30, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(255,236,200,.22)"; ctx.beginPath(); ctx.ellipse(-20, by - 40, 86, 13, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = "rgba(90,52,24,.45)"; ctx.lineWidth = 3; for (let i = 0; i < 9; i++) { const fx = -110 + i * 26; ctx.beginPath(); ctx.moveTo(fx, by - 30 + (i % 2) * 10); ctx.lineTo(fx + 10, by - 18 + (i % 2) * 10); ctx.stroke(); } ctx.restore();
  ctx.strokeStyle = INK; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.ellipse(shiv, by, 138, 62, 0, 0, 7); ctx.stroke();
  if (growl) { ctx.fillStyle = FUR1; for (let i = 0; i < 7; i++) { const hx = -95 + i * 26; poly([[hx - 12, by - 52], [hx + 2, by - 92 - (i % 2) * 10 + shiv], [hx + 14, by - 52]]); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.stroke(); } }
  leg(-48, 0, 0); leg(108, Math.PI + 0.2, 0);
  const hx = sn ? 200 : growl ? 190 : 172, hy = sn ? -78 : growl ? by - 44 : by - 78;   // head
  ctx.beginPath(); ctx.moveTo(78, by - 46); ctx.quadraticCurveTo(hx - 30, hy - 40, hx - 6, hy - 10); ctx.lineTo(hx + 10, hy + 40); ctx.quadraticCurveTo(110, by + 20, 70, by + 30); ctx.closePath();
  ctx.fillStyle = FUR0; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4.5; ctx.stroke();
  const cx = (110 + hx) / 2 - 10, cy = (by - 10 + hy) / 2 + 10, ca = Math.atan2(hy - by, hx - 80);   // collar + gold tag
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(ca + Math.PI / 2); rbox(-58, -13, 116, 26, 10, "#C8433A", 3.5); ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.fillRect(-50, -9, 100, 5);
  const sw = Math.sin((o.t || 0) * 5) * 0.25; ctx.save(); ctx.translate(-6, 14); ctx.rotate(sw); line(0, 0, 0, 18, 3, "#7A6A3A");
  const tg = ctx.createRadialGradient(-5, 26, 2, 0, 32, 20); tg.addColorStop(0, "#FFE9A0"); tg.addColorStop(1, "#C9962C"); ctx.fillStyle = tg; circle(0, 33, 17); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); ctx.restore();
  ctx.save(); ctx.translate(hx, hy); if (sn) ctx.rotate(0.35);
  const hg = ctx.createRadialGradient(-14, -18, 6, 0, 0, 62); hg.addColorStop(0, "#E2AE70"); hg.addColorStop(1, FUR1); ctx.fillStyle = hg; circle(0, 0, 54); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4.5; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(18, -26); ctx.quadraticCurveTo(70, -26, 104, -4); ctx.quadraticCurveTo(116, 14, 100, 30); ctx.quadraticCurveTo(60, 42, 20, 34); ctx.closePath(); ctx.fillStyle = BELLY; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
  if (growl) { ctx.fillStyle = "#3A1518"; ctx.beginPath(); ctx.moveTo(30, 22); ctx.lineTo(102, 18); ctx.quadraticCurveTo(80, 46, 34, 42); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = "#F4F1E8"; ctx.beginPath(); ctx.moveTo(34, 22); for (let i = 0; i < 7; i++) { ctx.lineTo(40 + i * 9, 34); ctx.lineTo(45 + i * 9, 21); } ctx.lineTo(100, 19); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = "rgba(60,32,14,.8)"; ctx.lineWidth = 3; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(52 + i * 14, -14, 9, 0.2, 2.6); ctx.stroke(); } }
  else { ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(98, 24); ctx.quadraticCurveTo(70, 34, 44, 26); ctx.stroke();
    if (happy) { ctx.fillStyle = "#E77F8E"; ctx.beginPath(); ctx.ellipse(70, 40, 13, 20, 0.2, 0, 7); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); line(70, 28, 72, 50, 2, "#B04B5C"); } }
  ctx.fillStyle = "#14161C"; ctx.beginPath(); ctx.ellipse(106, 2, 15, 12, 0, 0, 7); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,.55)"; circle(101, -3, 4); ctx.fill();
  if (o.eyesGlow) { glow(22, -16, 46, 0.9, "170,255,170"); ctx.fillStyle = "#DFFFD8"; ctx.beginPath(); ctx.ellipse(22, -16, 9, 7, 0, 0, 7); ctx.fill(); }
  else { ctx.fillStyle = "#FFF"; circle(22, -16, 11); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = INK; circle(26, -15, 5.5); ctx.fill(); ctx.fillStyle = "#FFF"; circle(28, -17, 1.8); ctx.fill(); }
  ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.beginPath(); if (growl) { ctx.moveTo(6, -38); ctx.lineTo(36, -26); } else { ctx.moveTo(8, -34); ctx.quadraticCurveTo(22, -40, 36, -34); } ctx.stroke();
  ctx.save(); ctx.translate(-14, -40); ctx.rotate(growl ? -0.7 : sn ? 0.25 : 0.1 + Math.sin((o.t || 0) * 4) * 0.05);   // floppy ear
  ctx.beginPath(); ctx.moveTo(-6, 0); ctx.quadraticCurveTo(-46, 18, -34, 78); ctx.quadraticCurveTo(-22, 94, -6, 80); ctx.quadraticCurveTo(10, 40, 18, 4); ctx.closePath();
  const eg = ctx.createLinearGradient(0, 0, 0, 90); eg.addColorStop(0, "#7E4A28"); eg.addColorStop(1, "#4E2C16"); ctx.fillStyle = eg; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
  ctx.restore(); ctx.restore();
  const wx = x + fl * s * cx, wy = y + s * cy; return [wx, wy];
}
function scent(t, x0, y0, x1, n = 9, a = 1) {   // faint warm scent wisps on the ground that Keks follows
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < n; i++) { const u = ((i / n) + t * 0.25) % 1, x = lerp(x0, x1, u), y = y0 + Math.sin(u * 9 + i) * 10; ctx.strokeStyle = `rgba(255,214,140,${0.32 * a * Math.sin(Math.PI * u)})`; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x - 30, y); ctx.bezierCurveTo(x - 10, y - 22, x + 10, y + 18, x + 30, y - 4); ctx.stroke(); }
  ctx.restore();
}
function kidHand(x, y, s, aim) { const neck = [x, y - 285 * s], sx = neck[0], sy = neck[1] + 22 * s; return [sx + Math.cos(aim) * 128 * s, sy + Math.sin(aim) * 128 * s]; }
function leash(a, b, taut = 1) { ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 40 * (1 - taut), b[0], b[1]); ctx.stroke();
  ctx.strokeStyle = "#B8433A"; ctx.lineWidth = 3.5; ctx.stroke(); }

// ---------------------------------------------------------------- the dead city at night (TV tower with the SOS lamp far behind)
function sosOn(t) { const seq = [1, 0, 1, 0, 1, 0, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 0, 0]; return seq[Math.floor(t * 5) % seq.length]; }
function tvTower(x, gy, t, k = 1) {
  ctx.fillStyle = "#182133"; ctx.beginPath(); ctx.moveTo(x - 30, gy); ctx.lineTo(x - 13, 240); ctx.lineTo(x + 13, 240); ctx.lineTo(x + 30, gy); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  const g = ctx.createRadialGradient(x - 18, 175, 6, x, 190, 64); g.addColorStop(0, "#3A4A66"); g.addColorStop(1, "#151C2B"); ctx.fillStyle = g; circle(x, 190, 58); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#2A3550"; ctx.fillRect(x - 58, 186, 116, 8); rbox(x - 9, -20, 18, 160, 4, "#1C2436", 3); line(x, -110, x, -20, 5, "#1C2436");
  const on = sosOn(t); if (on) { ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(x, -108, 210 * k, 0.75, "255,240,200"); glow(x, -108, 520 * k, 0.16, "255,226,170"); ctx.restore(); }
  ctx.fillStyle = on ? "#FFF6DA" : "#4A5468"; circle(x, -108, 9); ctx.fill();
}
function cityBack(t, scroll = 0, o = {}) {
  nightSky(); ctx.fillStyle = "rgba(230,236,250,.7)"; for (let i = 0; i < 60; i++) { const tw = 0.5 + 0.5 * Math.sin(t * 2 + i); ctx.globalAlpha = 0.3 + 0.5 * tw; ctx.fillRect(-420 + rnd(i * 13) * 2760, -540 + rnd(i * 7) * 900, 3, 3); } ctx.globalAlpha = 1;
  ctx.fillStyle = "#101726"; for (let k = 0; k < 24; k++) { const x = k * 120 - 420 - scroll * 0.15, h = 150 + rnd(k * 3) * 300; ctx.fillRect(x, 820 - h, 104, h); }
  tvTower(o.tower ?? 640 - scroll * 0.15, 820, t, o.towerK || 1);
  const cols = ["#3A465C", "#334055", "#3E4A60", "#2F3A4E"];
  for (let k = -2; k < 9; k++) { const x = k * 330 - (scroll * 0.6) % 330 - 120; building(x, o.gy ?? 880, 300, 330 + (((k % 3) + 3) % 3) * 90, cols[((k % 4) + 4) % 4], PAL.night, { seed: ((k % 7) + 7) % 7 + 2 }); }
  const gy = o.gy ?? 880; ctx.fillStyle = "#151B28"; ctx.fillRect(-420, gy, 2760, 1300); ctx.fillStyle = "#2B3446"; ctx.fillRect(-420, gy, 2760, 18);
  ctx.strokeStyle = "rgba(220,228,240,.28)"; ctx.lineWidth = 8; ctx.setLineDash([70, 60]); ctx.lineDashOffset = scroll; ctx.beginPath(); ctx.moveTo(-420, gy + 230); ctx.lineTo(2340, gy + 230); ctx.stroke(); ctx.setLineDash([]);
  for (let i = 0; i < 40; i++) { const x = ((rnd(i * 5) * 2760 - scroll) % 2760 + 2760) % 2760 - 420; ctx.fillStyle = "rgba(160,176,200,.12)"; ctx.beginPath(); ctx.ellipse(x, gy + 40 + rnd(i * 3) * 500, 30 + rnd(i) * 60, 5, 0, 0, 7); ctx.fill(); }
}
function signHbf(x, y) {   // yellow German direction sign: <- Hauptbahnhof
  rbox(x - 7, y, 14, 470, 4, "#4A5468", 3); ctx.save(); ctx.translate(x, y + 30);
  ctx.beginPath(); ctx.moveTo(-250, 0); ctx.lineTo(170, 0); ctx.lineTo(170, 90); ctx.lineTo(-250, 90); ctx.lineTo(-300, 45); ctx.closePath(); ctx.fillStyle = "#E9C23A"; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
  ctx.strokeStyle = "#1C1C1C"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-238, 8); ctx.lineTo(160, 8); ctx.lineTo(160, 82); ctx.lineTo(-238, 82); ctx.lineTo(-282, 45); ctx.closePath(); ctx.stroke();
  txt("Hauptbahnhof", -45, 47, MS(46, 800), "#1C1C1C"); ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.fillRect(-240, 10, 390, 8); ctx.restore();
}
function fStreet(t, lt, S) {   // Keks pulls you away from the station – the yellow sign points the other way
  const sc = lt * (S.v ?? 150) + (S.x0 || 0); cityBack(t, sc);
  if (S.sign) signHbf(S.sign - sc * 1.0, 410);
  car(1500 - sc, 1060, 1.1, "#3C4A5E", { door: true }); car(300 - sc + 2200, 1080, 1.15, "#4A3C44", { flip: true });
  fog(t, 760, 400, 0.18); dark(0.5);
  const ph = lt * 8, kx = S.kx ?? 760, ky = S.ky ?? 960, dx = S.dx ?? 1200, aim = 0.5;
  const col = dog(dx, ky, S.ds ?? 0.95, { walk: 1, ph: ph * 0.9, sniff: S.sniff, t, pull: 1 });
  kid(kx, ky, { s: 0.95, pose: "walk", ph, arm: "torch", aim, lean: 18, mood: S.mood || "wide", look: 0.6 });
  const hand = kidHand(kx + 18 * 0.95, ky, 0.95, aim); leash(hand, col, 1);
  if (S.scent) scent(t, dx + 150, ky - 8, dx + 900, 10, S.scent);
  const tip = [hand[0] + Math.cos(aim) * 42, hand[1] + Math.sin(aim) * 42]; ctx.__t = t; torchBeam(tip[0], tip[1], 0.32 + Math.sin(t * 1.7) * 0.03, 900, 0.26, 0.85);
}
function fKeksCU(t, lt, S) {   // close on Keks: pulling hard / sniffing the trail / growling
  if (S.bg === "tunnel") { tunnelBlur(0); dark(0.35); } else { cityBlur(); dark(0.3); }
  const col = dog(S.dx ?? 560, S.dy ?? 1000, S.ds ?? 2.3, { walk: S.walk, ph: lt * 7, sniff: S.sniff, mood: S.mood, t, wag: S.wag, eyesGlow: S.glowEyes });
  if (S.leash) leash([-200, 700], col, 1);
  if (S.scent) scent(t, 1240, 1020, 2100, 9, 1.2);
  if (S.torch) { ctx.__t = t; torchBeam(-300, 560, 0.18, 1900, 0.3, 0.8); } else rimLight(t);
}

// ---------------------------------------------------------------- Keks' tag: front "KEKS", back in Mama's handwriting "Folge ihm."
let FURC = null;
function furBg() {
  if (!FURC) { FURC = document.createElement("canvas"); FURC.width = 1380; FURC.height = 1100; const g = FURC.getContext("2d"); const gr = g.createLinearGradient(0, 0, 0, 1100); gr.addColorStop(0, "#B9824C"); gr.addColorStop(1, "#7E4E28"); g.fillStyle = gr; g.fillRect(0, 0, 1380, 1100);
    for (let i = 0; i < 2600; i++) { const x = rnd(i * 3) * 1380, y = rnd(i * 7) * 1100, a = 1.1 + (rnd(i * 11) - 0.5) * 0.5, L = 14 + rnd(i) * 26; g.strokeStyle = rnd(i * 5) > 0.5 ? "rgba(240,205,150,.35)" : "rgba(70,38,16,.38)"; g.lineWidth = 2;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); } }
  ctx.drawImage(FURC, -420, -560, 2760, 2200);
}
function fTagCU(t, lt, S) {
  furBg(); ctx.save(); ctx.translate(960, 230); ctx.rotate(-0.06);   // red collar band with stitching and a D-ring
  rbox(-1500, -70, 3000, 140, 20, "#B83A33", 6); ctx.fillStyle = "rgba(255,255,255,.18)"; ctx.fillRect(-1490, -58, 2980, 16); ctx.setLineDash([16, 12]); ctx.strokeStyle = "rgba(255,220,200,.5)"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-1490, -44); ctx.lineTo(1490, -44); ctx.moveTo(-1490, 44); ctx.lineTo(1490, 44); ctx.stroke(); ctx.setLineDash([]);
  ctx.strokeStyle = INK; ctx.lineWidth = 26; ctx.beginPath(); ctx.arc(0, 70, 46, 0.1, Math.PI - 0.1); ctx.stroke(); ctx.strokeStyle = "#C9CED8"; ctx.lineWidth = 16; ctx.stroke(); ctx.restore();
  const fa = S.flip != null ? clamp((t - S.flip) / 0.45) : 0, ang = eio(fa) * Math.PI, sx = Math.cos(ang), back = ang > Math.PI / 2, sw = Math.sin(t * 2.2) * 0.06 + (fa > 0 && fa < 1 ? 0.12 * Math.sin(fa * 9) : 0);
  ctx.save(); ctx.translate(960, 320); ctx.rotate(sw); line(0, -20, 0, 70, 14, "#9AA2AE"); ctx.translate(0, 330); ctx.scale(Math.max(0.03, Math.abs(sx)), 1);
  const R = 250, g = ctx.createRadialGradient(-80, -90, 20, 0, 0, R * 1.1); g.addColorStop(0, back ? "#FFF2C4" : "#FFEAA0"); g.addColorStop(0.6, "#E2B04A"); g.addColorStop(1, "#A9771F"); ctx.fillStyle = g; circle(0, 0, R); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.stroke(); ctx.strokeStyle = "rgba(120,82,20,.6)"; ctx.lineWidth = 6; circle(0, 0, R - 22); ctx.stroke(); ctx.fillStyle = "#2A2420"; circle(0, -R + 40, 16); ctx.fill();
  if (!back) { txt("KEKS", 0, 10, MS(130, 900), "#8A5E14", { stroke: 0 }); ctx.save(); ctx.globalAlpha = 0.6; txt("KEKS", -3, 6, MS(130, 900), "#FFF0B8"); ctx.restore();
    ctx.fillStyle = "#8A5E14"; circle(0, 128, 22); ctx.fill(); for (const [px, py] of [[-34, 92], [-12, 80], [12, 80], [34, 92]]) { circle(px, py, 10); ctx.fill(); } }
  else { const rv = S.write != null ? clamp((t - S.write) / 0.6) : 0;
    ctx.save(); ctx.beginPath(); ctx.rect(-R, -R, 2 * R * rv, 2 * R); ctx.clip(); txt("Folge ihm.", 0, -18, CAVE(118), "#2B2017"); ctx.restore();
    const r2 = S.write != null ? clamp((t - S.write - 0.55) / 0.4) : 0; ctx.save(); ctx.globalAlpha = r2; txt("– Mama ♥", 20, 95, CAVE(74), "#7A1E22"); ctx.restore();
    ctx.strokeStyle = "rgba(90,60,10,.35)"; ctx.lineWidth = 2; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(-150 + i * 30, -160); ctx.lineTo(-120 + i * 30, -150); ctx.stroke(); } }
  ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(-110, -130, 90, 0.22 * (0.6 + 0.4 * Math.sin(t * 3)), "255,250,220"); ctx.restore(); ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(940, 640, 700, 0.35, "230,238,255"); ctx.restore();
  const vg = ctx.createRadialGradient(960, 600, 300, 960, 600, 1200); vg.addColorStop(0, "rgba(3,7,16,0)"); vg.addColorStop(1, "rgba(3,7,16,.85)"); ctx.fillStyle = vg; ctx.fillRect(-420, -560, 2760, 2400);
}

// ---------------------------------------------------------------- handheld CB radio close-up
let CITYB = null, TUNB = new Map();
function offBlur(fn, px) { const tmp = document.createElement("canvas"); tmp.width = 1380; tmp.height = 1100; const prev = ctx; ctx = tmp.getContext("2d"); ctx.setTransform(0.5, 0, 0, 0.5, 210, 280); fn(); ctx = prev;
  const c = document.createElement("canvas"); c.width = 1380; c.height = 1100; const g = c.getContext("2d"); g.filter = `blur(${px}px)`; g.drawImage(tmp, 0, 0); return c; }
function cityBlur() { if (!CITYB) CITYB = offBlur(() => { cityBack(3, 400); fog(3, 760, 400, 0.2); dark(0.45); }, 7); ctx.drawImage(CITYB, -420, -560, 2760, 2200); }
function tunnelBlur(on) { const k = on ? 1 : 0; if (!TUNB.has(k)) TUNB.set(k, offBlur(() => tunnelSet(3, { lampsOn: on }), 7)); ctx.drawImage(TUNB.get(k), -420, -560, 2760, 2200); }
function handRadio(x, y, s, o = {}) {
  const rx = o.rx || 0, on = o.on ?? 1; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rbox(-120, -560, 46, 330, 22, "#15181E", 5); rbox(-112, -560, 30, 60, 12, "#2A2F38", 3); rbox(70, -300, 60, 70, 12, "#2A2F38", 4);
  ctx.beginPath(); ctx.roundRect(-190, -250, 380, 760, 46); const bg = ctx.createLinearGradient(-190, 0, 190, 0); bg.addColorStop(0, "#3C4656"); bg.addColorStop(0.5, "#2A323F"); bg.addColorStop(1, "#171C25"); ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
  ctx.strokeStyle = "rgba(220,232,255,.22)"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-160, -200); ctx.lineTo(-160, 440); ctx.stroke();
  rbox(-205, -60, 26, 170, 10, "#1B1F27", 4);   // PTT
  const lcd = on ? (rx ? (0.85 + 0.15 * Math.sin(o.t * 40)) : 0.8) : 0; rbox(-140, -200, 280, 170, 16, "#0E1410", 5);
  if (on) { ctx.fillStyle = `rgba(150,214,140,${lcd})`; rr(-128, -188, 256, 146, 10); ctx.fill(); ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(0, -115, 330, 0.28 * lcd, "150,230,140"); ctx.restore();
    txt("CH", -78, -150, MONO(30), "#12301A"); txt(o.ch || "09", 30, -115, MONO(96), "#12301A");
    for (let i = 0; i < 5; i++) { const hgt = 10 + i * 8, lit = rx ? rnd(Math.floor(o.t * 14) + i) < 0.75 : i < 2; ctx.fillStyle = lit ? "#12301A" : "rgba(18,48,26,.25)"; ctx.fillRect(-118 + i * 16, -52 - hgt, 10, hgt); }
    if (rx) txt("RX", 92, -62, MONO(24), "#12301A"); }
  ctx.fillStyle = "#11151C"; for (let j = 0; j < 7; j++) rr(-130, 20 + j * 34, 260, 14, 7), ctx.fill();
  rbox(-130, 300, 120, 70, 14, "#232A35", 4); rbox(10, 300, 120, 70, 14, "#232A35", 4); txt("CH ▲", -70, 336, MS(26, 800), "#8B95A8"); txt("CH ▼", 70, 336, MS(26, 800), "#8B95A8");
  const led = rx ? 1 : 0.15; ctx.fillStyle = rx ? "#FF4A3A" : "#5A2222"; circle(120, -215, 13); ctx.fill(); if (rx) { ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(120, -215, 90, 0.8, "255,70,50"); ctx.restore(); }
  ctx.restore(); return led;
}
function fRadioCU(t, lt, S) {
  if (S.bg === "tunnel") { tunnelBlur(0); dark(0.5); } else { cityBlur(); dark(0.35); }
  const rx = talkingNow(t, S.talk), j = rx ? (rnd(Math.floor(t * 30)) - 0.5) * 6 : 0;
  ctx.save(); ctx.translate(j, 0); handRadio(980, 520, 0.95, { rx, t, ch: S.ch }); ctx.restore();
  if (rx) { ctx.save(); ctx.globalCompositeOperation = "lighter"; for (let k = 0; k < 3; k++) { const ph = (t * 1.6 + k / 3) % 1; ctx.strokeStyle = `rgba(150,220,150,${0.4 * (1 - ph)})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(980, 360, 220 + ph * 320, -2.6, -0.5); ctx.stroke(); } ctx.restore(); }
  rimLight(t);
}

// ---------------------------------------------------------------- your face: city / tunnel / pitch dark lit by the radio from below
function fFaceN(t, lt, S) {
  if (S.bg === "tunnel") tunnelBlur(S.lampsOn ? 1 : 0); else cityBlur(); dark(S.bg === "dark" ? 0.75 : 0.35);
  const look = S.dart ? Math.sin(lt * 2.6) * 0.9 : (S.look || 0), mood = S.m2 != null && t >= S.m2 ? S.mood2 : S.mood;
  kid(960, 2180, { s: 4.4 * (1 + 0.02 * Math.sin(lt * 3)) * (1 + (S.push || 0) * lt), mood: mood || "wide", look, sweat: S.sweat, t });
  if (S.tear) { const ph = (lt * 0.5) % 1; ctx.fillStyle = "rgba(170,215,255,.95)"; ctx.beginPath(); ctx.ellipse(1080, 700 + ph * 240, 12, 18, 0, 0, 7); ctx.fill(); }
  if (S.radio) { ctx.save(); ctx.globalCompositeOperation = "lighter"; const fl = 0.85 + 0.15 * Math.sin(t * 13); glow(960, 1500, 900, 0.36 * fl, "140,230,140"); ctx.restore(); dark(0.12); }
  else rimLight(t);
}
function fDark(t, lt, S) {   // flashlight off: only two eyes – and Keks' eyes glowing next to you
  ctx.fillStyle = "#03060C"; ctx.fillRect(-420, -560, 2760, 2400); const off = S.off ?? S.s, k = clamp((t - off) / 0.08);
  if (k < 1) { ctx.save(); ctx.globalAlpha = 1 - k; fFaceN(t, lt, { bg: S.bg || "city", mood: "scared" }); ctx.restore(); }
  const bl = (u) => { const p = (u % 3.2); return p < 0.12 ? 0.15 : 1; }, look = Math.sin(lt * 2.2) * 10;
  ctx.save(); ctx.globalAlpha = k; for (const ex of [880, 1040]) { ctx.save(); ctx.translate(ex, 560); ctx.scale(1, bl(lt)); ctx.fillStyle = "#F4F6FA"; ctx.beginPath(); ctx.ellipse(0, 0, 46, 54, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#0B0E14"; circle(look, 6, 17); ctx.fill(); ctx.restore(); }
  for (const ex of [1290, 1352]) { ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(ex, 880, 60, 0.8 * bl(lt + 1.3), "170,255,160"); ctx.restore(); ctx.fillStyle = "#E4FFD8"; ctx.beginPath(); ctx.ellipse(ex, 880, 14, 10 * bl(lt + 1.3), 0, 0, 7); ctx.fill(); }
  ctx.restore();
}

// ---------------------------------------------------------------- U-Bahn entrance: stairs down into the dark
function fUbahn(t, lt, S) {
  cityBack(t, 300); fog(t, 760, 400, 0.15);
  ctx.save(); ctx.translate(960, 900);   // stairwell in the sidewalk
  poly([[-330, 0], [330, 0], [400, 300], [-400, 300]]); ctx.fillStyle = "#05070C"; ctx.fill();
  for (let i = 0; i < 9; i++) { const y = 20 + i * 30, w = 320 + i * 8, a = 0.5 * (1 - i / 9); ctx.fillStyle = `rgba(90,104,128,${a})`; ctx.fillRect(-w, y, 2 * w, 7); }
  const bl = S.blink ? 0.5 + 0.5 * Math.sign(Math.sin(t * 6)) : 0; if (bl) { ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(0, 300, 360, 0.25 * bl, "255,80,60"); ctx.restore(); }
  for (const k of [-1, 1]) { line(k * 330, 0, k * 400, 300, 14, "#5C6678"); line(k * 330, -80, k * 400, 220, 8, "#8A95A8"); for (let j = 0; j < 4; j++) line(k * (330 + j * 18), -80 + j * 75, k * (330 + j * 18), j * 75, 6, "#5C6678"); }
  ctx.restore();
  rbox(1293, 300, 14, 600, 4, "#4A5468", 3); rbox(1230, 200, 140, 140, 16, "#1F4FA8", 6); txt("U", 1300, 274, MS(118, 900), "#F2F5FA");
  dark(0.55);
  const p = clamp(lt / 1.6), kx = lerp(760, 830, p), col = dog(lerp(990, 1040, p), lerp(960, 1050, p), 0.9, { walk: 1, ph: lt * 7, t, sniff: 1 });
  kid(kx, 960, { s: 0.9, pose: "walk", ph: lt * 5, arm: "reach", lean: 30, mood: "scared", look: 0.7 });
  leash([kx + 30 + 150 * 0.9, 960 - 263 * 0.9 + 40 * 0.9], col, 1);
  ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(1250, 200, 900, 0.1, "190,210,255"); ctx.restore();
}

// ---------------------------------------------------------------- the tunnel (vanishing point VP), lamps on the right wall, cables, rails, puddles
const VP = [960, 520], RINGS = [1, 1.25, 1.6, 2.05, 2.65, 3.4, 4.4, 5.7, 7.4, 9.6, 12.5, 16.2];
function tp(xn, yn, d) { return [VP[0] + xn / d, VP[1] + yn / d]; }
function section(d) { const hw = 1050 / d, fl = VP[1] + 600 / d, sy = VP[1] - 160 / d, ry = 680 / d; ctx.beginPath(); ctx.moveTo(VP[0] - hw, fl); ctx.lineTo(VP[0] - hw, sy); ctx.ellipse(VP[0], sy, hw, ry, 0, Math.PI, 0); ctx.lineTo(VP[0] + hw, fl); ctx.closePath(); }
function lampLevel(t, S) { if (S.lampsOn) return 1; if (S.lamps == null || t < S.lamps) return 0; const d = t - S.lamps; if (d < 0.06) return 1; if (d < 0.16) return 0.1; if (d < 0.22) return 1; if (d < 0.36) return 0.2; return 1; }
function tunnelSet(t, S) {
  const L = lampLevel(t, S); ctx.fillStyle = "#06080F"; ctx.fillRect(-420, -560, 2760, 2400);
  for (let i = 0; i < RINGS.length - 1; i++) { const d = RINGS[i], f = clamp(1 - (d - 1) / 12);
    section(d); ctx.fillStyle = mixc("#0C111C", "#3E4B60", f * (0.55 + 0.45 * L)); ctx.fill();
    const a = tp(-1050, 600, d), b = tp(1050, 600, d), c = tp(1050, 600, RINGS[i + 1]), e = tp(-1050, 600, RINGS[i + 1]); poly([a, b, c, e]); ctx.fillStyle = mixc("#080B12", "#2C3442", f * (0.5 + 0.5 * L)); ctx.fill();
    section(d); ctx.strokeStyle = `rgba(10,14,22,${0.9 * f})`; ctx.lineWidth = 14 / d; ctx.stroke();
    for (const k of [-1, 1]) { const p = tp(k * 1050, 200, d), q = tp(k * 1050, 200, RINGS[i + 1]); line(p[0], p[1], q[0], q[1], 3 / d + 1, `rgba(200,210,230,${0.12 * f})`); } }
  const far = tp(0, 0, 16.2); const fg = ctx.createRadialGradient(far[0], far[1], 4, far[0], far[1], 120); fg.addColorStop(0, L ? "rgba(255,226,170,.5)" : "rgba(0,0,0,1)"); fg.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = fg; ctx.fillRect(far[0] - 140, far[1] - 140, 280, 280);
  for (let k = 0; k < 46; k++) { const d = 1 + Math.pow(k / 46, 1.6) * 15, p = tp(-300, 600, d), q = tp(300, 600, d); line(p[0], p[1], q[0], q[1], Math.max(1, 16 / d), `rgba(60,48,40,${0.9 * clamp(1 - d / 16)})`); }
  for (const xr of [-210, 210, -560]) { const p = tp(xr, 590, 1), q = tp(xr, 590, 16); ctx.strokeStyle = xr === -560 ? "#3A3F48" : "#8C96A6"; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
    ctx.strokeStyle = `rgba(230,236,248,${0.25 + 0.5 * L})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(p[0], p[1] - 5); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
  for (const [d, xn] of [[1.4, 420], [2.3, -380], [3.6, 120], [6, -150]]) { const p = tp(xn, 600, d); ctx.fillStyle = `rgba(110,130,160,${0.25 + 0.3 * L})`; ctx.beginPath(); ctx.ellipse(p[0], p[1] - 6 / d, 190 / d, 26 / d, 0, 0, 7); ctx.fill();
    if (L) { ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(p[0] + 60 / d, p[1] - 6 / d, 90 / d, 0.4 * L, "255,226,170"); ctx.restore(); } }
  for (let c = 0; c < 3; c++) { ctx.strokeStyle = "#0B0E14"; ctx.lineWidth = 9; ctx.beginPath();   // cables on the left wall
    for (let i = 0; i < RINGS.length - 1; i++) { const a = tp(-1040, -40 + c * 40, RINGS[i]), b = tp(-1040, -40 + c * 40, RINGS[i + 1]); if (!i) ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 30 / RINGS[i], b[0], b[1]); } ctx.stroke(); }
  for (let i = 0; i < RINGS.length - 2; i++) { const d = RINGS[i] + 0.12, p = tp(1030, -120, d), w = 90 / d, h = 34 / d;   // wall lamps
    rbox(p[0] - w, p[1] - h / 2, w, h, 4 / d, L > 0.5 ? "#FFF3D0" : "#262C36", 3 / d);
    if (L) { ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(p[0] - w / 2, p[1], 420 / d, 0.55 * L, "255,228,170"); const fp = tp(700, 600, d); glow(fp[0], fp[1], 520 / d, 0.22 * L, "255,226,170"); ctx.restore(); } }
  if (S.sign !== false) { const p = tp(-1045, -300, 1.7); rbox(p[0], p[1], 300 / 1.7, 90 / 1.7, 8, "#E9C23A", 3); txt("NOTAUSGANG 200 m", p[0] + 150 / 1.7, p[1] + 45 / 1.7, MS(26, 800), "#1A1A1A"); }
  return L;
}
function crate(x, y, s, t, o = {}) {   // the find: radio on Mama's channel, a car battery, a tape recorder
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = "rgba(0,0,0,.5)"; ctx.beginPath(); ctx.ellipse(0, 8, 460, 30, 0, 0, 7); ctx.fill();
  rbox(-330, -230, 660, 230, 10, "#6B5038", 5); for (let i = 1; i < 4; i++) line(-330, -230 + i * 57, 330, -230 + i * 57, 4, "rgba(30,20,12,.7)"); line(-300, -230, -300, 0, 6, "#4A3524"); line(300, -230, 300, 0, 6, "#4A3524");
  ctx.fillStyle = "rgba(255,230,200,.18)"; ctx.fillRect(-326, -226, 652, 10); txt("FÜR M.", 140, -110, MS(34, 900), "rgba(30,20,12,.55)");
  rbox(-520, -170, 170, 170, 10, "#2E3642", 5); rbox(-505, -195, 40, 26, 4, "#B8433A", 3); rbox(-405, -195, 40, 26, 4, "#1A1F26", 3); txt("12V", -435, -80, MS(36, 900), "#8A95A8");
  ctx.strokeStyle = "#B8433A"; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-485, -195); ctx.bezierCurveTo(-470, -300, -250, -330, -150, -250); ctx.stroke();
  ctx.save(); ctx.translate(-110, -250); ctx.rotate(-0.08); handRadio(0, -120, 0.36, { rx: o.rx, t, ch: "23", on: 1 }); ctx.restore();
  tapeDeck(170, -330, 0.42, t, o);
  ctx.restore();
}
function tapeDeck(x, y, s, t, o = {}) {   // portable cassette recorder (front), label in Mama's handwriting
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const play = o.play != null && t >= o.play, pk = o.play != null ? clamp((t - o.play) / 0.08) : 0;
  ctx.beginPath(); ctx.roundRect(-330, -190, 660, 380, 34); const g = ctx.createLinearGradient(0, -190, 0, 190); g.addColorStop(0, "#A3ACB8"); g.addColorStop(1, "#5E6672"); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.fillRect(-310, -176, 620, 10);
  const keys = ["●", "◀◀", "▶", "▶▶", "■"]; keys.forEach((k, i) => { const kx = -250 + i * 125, down = i === 2 ? pk * 14 : 0; rbox(kx - 52, -262 + down, 104, 74 - down, 10, i === 0 ? "#B8433A" : "#3A414C", 5); txt(k, kx, -224 + down / 2, MS(34, 900), "#E8ECF2"); });
  ctx.fillStyle = "#2A3039"; circle(-180, 20, 120); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke(); ctx.fillStyle = "#151A21"; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { const px = -255 + i * 30, py = -55 + j * 30; if (Math.hypot(px + 180, py - 20) < 104) { circle(px, py, 8); ctx.fill(); } }
  rbox(-20, -120, 320, 220, 14, "#1C222A", 6); ctx.save(); rr(-10, -110, 300, 200, 10); ctx.clip(); ctx.fillStyle = "#2C333E"; ctx.fillRect(-10, -110, 300, 200);
  rbox(10, -96, 260, 172, 10, "#3B3F46", 4); rbox(24, -86, 232, 64, 6, "#EFE8D6", 3); txt("Für Tag 3 ♥", 140, -54, CAVE(48), "#7A1E22");
  for (const rx of [70, 210]) { ctx.save(); ctx.translate(rx, 22); ctx.fillStyle = "#14171C"; circle(0, 0, 34); ctx.fill(); ctx.rotate(play ? (t - o.play) * 6 : 0); ctx.strokeStyle = "#E8ECF2"; ctx.lineWidth = 6; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(k * 1.047) * 20, Math.sin(k * 1.047) * 20); ctx.stroke(); } ctx.restore(); }
  ctx.fillStyle = "rgba(200,220,255,.12)"; poly([[-10, -110], [80, -110], [-10, 0]]); ctx.fill(); ctx.restore();
  ctx.fillStyle = play ? "#FF4A3A" : "#4A2020"; circle(270, 140, 12); ctx.fill(); if (play) { ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(270, 140, 80, 0.7, "255,70,50"); ctx.restore(); }
  ctx.restore();
}
function fTunnel(t, lt, S) {
  const L = tunnelSet(t, S);
  if (S.crate) crate(960, 1000, 0.62, t, { rx: talkingNow(t, S.talk), play: S.play });
  if (S.blink) { const p = tp(0, 600, 7.4), on = Math.sin(t * 6.3) > 0; if (on) { ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(p[0], p[1] - 10, 120, 0.9, "255,70,50"); ctx.restore(); } ctx.fillStyle = on ? "#FF5040" : "#3A1010"; circle(p[0], p[1] - 10, 6); ctx.fill(); }
  if (S.fig != null && L > 0.5) { const d = lerp(S.figd0 ?? S.figd ?? 7.0, S.figd ?? 7.0, eio(clamp(lt / 0.5))), p = tp(0, 600, d), h = 820 / d, k = clamp((t - S.fig) / 0.5);   // someone stands at the end of the tunnel
    ctx.save(); ctx.globalAlpha = Math.max(0.85, k); ctx.fillStyle = "rgba(0,0,0,.6)"; poly([[p[0] - 14, p[1]], [p[0] + 14, p[1]], [p[0] + 120, p[1] + 260], [p[0] - 120, p[1] + 260]]); ctx.fill();
    ctx.fillStyle = "#04060A"; ctx.beginPath(); ctx.moveTo(p[0] - h * 0.18, p[1]); ctx.lineTo(p[0] - h * 0.2, p[1] - h * 0.62); ctx.quadraticCurveTo(p[0], p[1] - h * 0.8, p[0] + h * 0.2, p[1] - h * 0.62); ctx.lineTo(p[0] + h * 0.18, p[1]); ctx.closePath(); ctx.fill();
    circle(p[0], p[1] - h * 0.86, h * 0.13); ctx.fill(); ctx.restore(); }
  if (!L) { dark(S.crate ? 0.45 : 0.55); ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(960, 520, 900, 0.06, "150,180,230"); ctx.restore(); }
  else dark(0.12 * (1 - L) + 0.08);
  if (S.crate && !L) { ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(870, 820, 380, 0.3, "140,230,140"); ctx.restore(); crate(960, 1000, 0.62, t, { rx: talkingNow(t, S.talk), play: S.play }); }
  if (S.keks) { const kd = S.keks; dog(kd[0], kd[1], kd[2], { mood: S.kmood || "growl", t, flip: kd[3], eyesGlow: !L && S.kmood !== "happy" && S.glowEyes, sniff: S.ksniff, wag: S.kmood === "happy" }); }
  if (S.kid) kid(S.kid[0], S.kid[1], { s: S.kid[2], back: true });
  if (S.radioGlow && !L) { ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(S.kid ? S.kid[0] + 60 : 700, S.kid ? S.kid[1] - 230 * S.kid[2] : 800, 260, 0.35, "140,230,140"); ctx.restore(); }
}
function fTape(t, lt, S) {   // close-up: PLAY – the reels turn – Mama's voice – the label
  tunnelBlur(0); dark(0.55); ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(700, 900, 900, 0.18, "140,230,140"); ctx.restore();
  tapeDeck(960, 620, 1.35, t, { play: S.play });
  if (S.press != null) { const d = t - S.press; if (d > -0.4 && d < 0.4) { const y = 270 + Math.max(0, -d) * 400; ctx.fillStyle = SKIN1; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(960, y - 30, 46, 70, 0, 0, 7); ctx.fill(); ctx.stroke(); } }
  if (S.label) { const k = clamp((t - S.label) / 0.3); if (k > 0) { ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(1150, 525, 300, 0.45 * k, "255,240,200"); ctx.restore(); } }
  rimLight(t);
}

// ---------------------------------------------------------------- Tag 2's end card (FUNK / MAMA / KEKS) – KEKS is picked, the camera dives into it
const CARDS3 = [["FUNK", "zum Hauptbahnhof", "#4FA3F0", "79,163,240", 350], ["MAMA", "ihr Signal suchen", "#F07A95", "240,122,149", 636], ["KEKS", "dem Hund folgen", "#F0B43A", "240,180,58", 932]];
function cardIcon(k, x, y, t) {
  if (k === 0) { rbox(x - 64, y - 38, 128, 76, 12, "#2C3442", 4); rbox(x - 50, y - 24, 54, 32, 5, "#9FD29A", 2); line(x + 40, y - 38, x + 52, y - 82, 6, INK); }
  else if (k === 1) { const p = 1 + 0.08 * Math.max(0, Math.sin(t * 6)); ctx.save(); ctx.translate(x, y); ctx.scale(p, p); ctx.beginPath(); ctx.moveTo(0, 46); ctx.bezierCurveTo(-90, -8, -40, -72, 0, -28); ctx.bezierCurveTo(40, -72, 90, -8, 0, 46); ctx.fillStyle = "#E2485F"; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
    ctx.strokeStyle = "#FFF"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-46, 2); ctx.lineTo(-18, 2); ctx.lineTo(-8, -18); ctx.lineTo(6, 22); ctx.lineTo(16, 2); ctx.lineTo(46, 2); ctx.stroke(); ctx.restore(); }
  else dog(x - 20, y + 62, 0.42, { t, mood: "happy", wag: 1 });
}
function choiceCard(i, lab, sub, col, rgb, y, t, o = {}) {
  const x0 = 92, w = 896, h = 240, pulse = 0.75 + 0.25 * Math.sin(t * 3 + i), sel = o.sel || 0, dim = o.dim || 0, u = o.pop ?? 1;
  ctx.save(); ctx.translate(540, y + h / 2); ctx.scale(u * (1 + 0.04 * sel), u * (1 + 0.04 * sel)); ctx.translate(-540, -y - h / 2);
  ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(540, y + h / 2, 560, (0.12 * pulse + 0.4 * sel) * (1 - dim), rgb); ctx.restore();
  rr(x0, y, w, h, 30); const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "rgba(28,36,58,.95)"); g.addColorStop(1, "rgba(14,19,32,.95)"); ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = 8 + 6 * sel; ctx.strokeStyle = col; ctx.stroke();
  cardIcon(i, 230, y + h / 2, t);
  txt(lab, 600, y + 95, MS(112, 900), col, { stroke: 12, strokeColor: "#0B0F18" }); txt(sub, 600, y + 186, MS(42, 700), "#D3D9E4");
  if (dim > 0) { ctx.fillStyle = `rgba(4,7,14,${0.72 * dim})`; rr(x0 - 6, y - 6, w + 12, h + 12, 32); ctx.fill(); }
  if (sel > 0) { const b = backOut(sel); ctx.save(); ctx.translate(x0 + w - 18, y + 14); ctx.scale(b, b); ctx.fillStyle = "#FFD23F"; ctx.strokeStyle = OUT; ctx.lineWidth = 8; circle(0, 0, 56); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#16181D"; ctx.lineWidth = 15; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(-26, 2); ctx.lineTo(-6, 23); ctx.lineTo(28, -20); ctx.stroke(); ctx.restore(); }
  ctx.restore();
}
function navyBg(t) { const g = ctx.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, "#0E1426"); g.addColorStop(1, "#070A14"); ctx.fillStyle = g; ctx.fillRect(-200, -200, 1480, 2320);
  for (let i = 0; i < 70; i++) { ctx.fillStyle = `rgba(210,222,250,${0.15 + 0.25 * rnd(i * 3) * (0.6 + 0.4 * Math.sin(t * 2 + i))})`; ctx.fillRect(rnd(i * 5) * 1080, rnd(i * 7) * 1920, 3, 3); } }
function fT2End(t, lt, S) {
  scr(() => { navyBg(t); const k = S.sel != null ? clamp((t - S.sel) / 0.25) : 0;
    CARDS3.forEach(([lab, sub, col, rgb, y], i) => choiceCard(i, lab, sub, col, rgb, y, t, { sel: i === 2 ? k : 0, dim: i === 2 ? 0 : k }));
    ctx.save(); ctx.globalAlpha = 1 - k; txt("TAG 3 ENTSCHEIDET IHR", 540, 1218, MS(50, 900), "#FFD23F", { stroke: 10, strokeColor: "#0B0F18" }); ctx.restore();
    // Tag 2's HUD row, as the viewers saw it – the day pill flips to TAG 3, the clock rolls into the night
    const fl = S.sel != null ? clamp((t - S.sel - 0.15) / 0.3) : 0, sy = Math.abs(Math.cos(fl * Math.PI));
    ctx.save(); ctx.translate(122, 200); ctx.scale(1, Math.max(0.05, sy)); rbox(-68, -28, 136, 56, 28, "#FFD23F", 0); txt(fl > 0.5 ? "TAG 3" : "TAG 2", 0, 2, MS(34, 900), "#14161C"); ctx.restore();
    const ck = S.clock ? clamp((t - S.clock[0]) / (S.clock[1] - S.clock[0])) : 0, cm = lerp(18 * 60 + 4, 23 * 60 + 11, eio(ck));
    txt(hm(cm), 310, 202, MONO(44), ck > 0 && ck < 1 ? "#FFD23F" : "#FFFFFF");
    txt("MENSCHEN:", 728, 202, MS(36, 900), "#FFFFFF"); txt("2", 975, 202, MS(52, 900), "#FF5A45");
  });
}

// ---------------------------------------------------------------- Tag 3's vote: RENNEN / RUFEN / KEKS
const CARDS4 = [["RENNEN", "Licht aus und weg", "#4FA3F0", "79,163,240", 430], ["RUFEN", "„Mama?“", "#F07A95", "240,122,149", 690], ["KEKS", "Keks loslassen", "#F0B43A", "240,180,58", 950]];
function voteIcon(i, x, y, t) {
  if (i === 0) { ctx.save(); ctx.translate(x, y + 60); ctx.scale(0.42, 0.42); kid(0, 0, { s: 1, pose: "run", ph: t * 9, arm: "swing", mood: "scared", lean: 30 }); ctx.restore(); }
  else if (i === 1) { rbox(x - 76, y - 56, 152, 96, 30, "#F4F6FA", 5); poly([[x - 30, y + 38], [x - 54, y + 72], [x + 4, y + 38]]); ctx.fillStyle = "#F4F6FA"; ctx.fill(); txt("MAMA?", x, y - 8, MS(34, 900), "#C2304A"); }
  else dog(x - 20, y + 62, 0.42, { t, mood: "growl" });
}
function fChoice3(t, lt, S) {
  tunnelBlur(1); dark(0.55);
  scr(() => { CARDS4.forEach(([lab, sub, col, rgb, y], i) => { const a = S.pops ? S.pops[i] : 0, u = backOut(clamp((t - a) / 0.3)); if (u <= 0.01) return;
    const x0 = 92, w = 896, h = 240, pulse = 0.75 + 0.25 * Math.sin(t * 3 + i);
    ctx.save(); ctx.translate(540, y + h / 2); ctx.scale(u, u); ctx.translate(-540, -y - h / 2);
    ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(540, y + h / 2, 560, 0.16 * pulse, rgb); ctx.restore();
    rr(x0, y, w, h, 30); const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "rgba(28,36,58,.95)"); g.addColorStop(1, "rgba(14,19,32,.95)"); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = col; ctx.stroke();
    txt(String(i + 1), x0 + 40, y + 40, MS(40, 900), col);
    voteIcon(i, 230, y + h / 2, t); txt(lab, 600, y + 95, MS(108, 900), col, { stroke: 12, strokeColor: "#0B0F18" }); txt(sub, 600, y + 186, MS(42, 700), "#D3D9E4"); ctx.restore(); }); });
}
