// ---------------------------------------------------------------- Folge 27 "100 Tage im Bunker – Teil 2 (Tag 101)": outside at night, gas masks, Kevin in the pocket (film space 1920×1080, look of videos/26_bunker_v3)
function ashFall(t, n = 140, a = 1, front = false) {   // falling ash; front = big soft flakes close to the camera
  for (let i = 0; i < n; i++) { const sp = front ? 0.1 + 0.08 * rnd(i) : 0.04 + 0.05 * rnd(i), ph = (t * sp + rnd(i * 3)) % 1, x = rnd(i * 5) * 2700 - 420 + Math.sin(t * 0.7 + i) * (front ? 60 : 30), y = -560 + ph * 2200;
    ctx.fillStyle = `rgba(225,222,214,${a * (front ? 0.45 : 0.3 + 0.4 * rnd(i * 9))})`; if (front) { circle(x, y, 7 + rnd(i) * 9); ctx.fill(); } else ctx.fillRect(x, y, 3 + rnd(i) * 4, 3 + rnd(i) * 4); }
}
function fog(t, y0 = 700, h = 500, a = 0.3) {   // drifting fog bands
  for (let k = 0; k < 6; k++) { const y = y0 + k * h / 6, dx = ((t * (14 + k * 6) + k * 300) % 900) - 450, g = ctx.createLinearGradient(0, y - 90, 0, y + 90);
    g.addColorStop(0, "rgba(170,186,210,0)"); g.addColorStop(0.5, `rgba(170,186,210,${a * (0.5 + 0.5 * rnd(k))})`); g.addColorStop(1, "rgba(170,186,210,0)"); ctx.fillStyle = g;
    for (let r = -1; r < 4; r++) { ctx.beginPath(); ctx.ellipse(dx + r * 900, y, 620, 90, 0, 0, 7); ctx.fill(); } }
}
let ASHC = null;
function ashBlur() {   // blurred dead city behind close-ups (cached once)
  if (!ASHC) { const tmp = document.createElement("canvas"); tmp.width = 1380; tmp.height = 1100; const prev = ctx; ctx = tmp.getContext("2d"); ctx.setTransform(0.5, 0, 0, 0.5, 210, 280); fAsh(3, 3, {}); ctx = prev;
    ASHC = document.createElement("canvas"); ASHC.width = 1380; ASHC.height = 1100; const g = ASHC.getContext("2d"); g.filter = "blur(6px)"; g.drawImage(tmp, 0, 0); }
  ctx.drawImage(ASHC, -420, -560, 2760, 2200);
}
function glare(x, y, r, a) {   // flashlight pointed into the lens: hot core, wide bloom, anamorphic streak, ghosts
  if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = "lighter";
  glow(x, y, r, 0.95 * a, "255,255,255"); glow(x, y, r * 2.8, 0.32 * a, "215,230,255");
  const g = ctx.createLinearGradient(x - r * 6, 0, x + r * 6, 0); g.addColorStop(0, "rgba(170,205,255,0)"); g.addColorStop(0.5, `rgba(225,238,255,${0.75 * a})`); g.addColorStop(1, "rgba(170,205,255,0)"); ctx.fillStyle = g; ctx.fillRect(x - r * 6, y - r * 0.05, r * 12, r * 0.1);
  for (const [k, q, al] of [[0.55, 0.3, 0.16], [1.25, 0.18, 0.12], [-0.45, 0.45, 0.09]]) { ctx.strokeStyle = `rgba(190,215,255,${al * a})`; ctx.lineWidth = Math.max(3, r * 0.05); circle(x + (960 - x) * k, y + (640 - y) * k, r * q); ctx.stroke(); }
  ctx.restore();
}
const COAT0 = "#5A6450", COAT1 = "#283024";
function masker(x, y, s, o = {}) {   // hooded coat + full-face gas mask (two lenses, filter canister); returns the flashlight tip in world space
  const t = o.t || 0; let tip = null; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = "round"; ctx.lineJoin = "round";
  if (!o.cu) { ctx.fillStyle = "rgba(4,7,12,.4)"; ctx.beginPath(); ctx.ellipse(0, 4, 130, 16, 0, 0, 7); ctx.fill();
    for (const k of [-1, 1]) { rbox(k * 36 - 24, -215, 48, 205, 14, "#20261F", 4); rbox(k * 36 - 30, -24, 66, 28, 10, "#12160F", 4); } }
  ctx.beginPath(); ctx.moveTo(-74, -432); ctx.quadraticCurveTo(-118, -404, -124, -330); ctx.lineTo(-118, -168); ctx.quadraticCurveTo(0, -148, 118, -168); ctx.lineTo(124, -330); ctx.quadraticCurveTo(118, -404, 74, -432); ctx.closePath();
  const cg = ctx.createLinearGradient(-120, 0, 120, 0); cg.addColorStop(0, COAT0); cg.addColorStop(1, COAT1); ctx.fillStyle = cg; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
  line(0, -424, 0, -166, 3, "rgba(8,12,10,.65)"); for (let k = 0; k < 9; k++) line(-5, -410 + k * 28, 5, -410 + k * 28, 2, "rgba(8,12,10,.5)");
  rbox(-120, -268, 240, 22, 6, "#1A1F18", 3); rbox(-13, -272, 26, 30, 4, "#8E9484", 2);
  for (const k of [-1, 1]) { rbox(k * 66 - 30, -236, 60, 46, 6, "#3C4535", 3); line(k * 66 - 26, -226, k * 66 + 26, -226, 2, "rgba(8,12,10,.5)"); }
  for (const [a, b, c, d] of [[-70, -380, -52, -300], [64, -370, 48, -290], [-30, -230, -20, -180]]) line(a, b, c, d, 2.5, "rgba(6,9,6,.55)");
  const sleeve = (x0, y0, x1, y1) => { line(x0, y0, x1, y1, 50, INK); line(x0, y0, x1, y1, 42, COAT1); line(x0 - 4, y0 - 6, x1 - 4, y1 - 6, 10, "rgba(160,175,140,.18)"); ctx.fillStyle = "#171B16"; circle(x1, y1, 24); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke(); };
  sleeve(-96, -410, -112, -226);
  if (o.aim != null) { const a = o.aim, hx = 92 + Math.cos(a) * 170, hy = -404 + Math.sin(a) * 170; sleeve(92, -404, hx, hy);
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(a); rbox(-14, -15, 84, 30, 8, "#2A2F36", 4); rbox(62, -22, 22, 44, 6, "#4A525E", 4); ctx.fillStyle = "#F4F8FF"; ctx.fillRect(80, -16, 5, 32); ctx.restore();
    tip = [hx + Math.cos(a) * 86, hy + Math.sin(a) * 86]; }
  else if (o.front) { const hx = 132, hy = -430; sleeve(92, -404, hx, hy + 30); ctx.fillStyle = "#2A2F36"; circle(hx, hy, 40); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke(); ctx.fillStyle = "#4A525E"; circle(hx, hy, 32); ctx.fill(); ctx.fillStyle = "#FFFFFF"; circle(hx, hy, 24); ctx.fill(); tip = [hx, hy]; }
  else sleeve(96, -410, 112, -226);
  const hy = -506, tk = o.talk ? Math.sin(t * 38) * 2.5 * o.talk : 0;
  ctx.fillStyle = "#2A3126"; circle(0, hy, 86); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
  ctx.strokeStyle = "rgba(160,175,140,.2)"; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, hy, 78, Math.PI * 1.1, Math.PI * 1.5); ctx.stroke();
  ctx.fillStyle = "#0E120D"; ctx.beginPath(); ctx.ellipse(0, hy + 8, 66, 72, 0, 0, 7); ctx.fill();
  const mg = ctx.createRadialGradient(-20, hy - 20, 6, 0, hy, 70); mg.addColorStop(0, "#4C5458"); mg.addColorStop(1, "#22282B"); ctx.fillStyle = mg; ctx.beginPath(); ctx.ellipse(0, hy + 6, 56, 64, 0, 0, 7); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
  for (const k of [-1, 1]) line(k * 50, hy - 26, k * 70, hy - 44, 6, "#1B1F1C");
  for (const k of [-1, 1]) { const ex = k * 24, ey = hy - 8; ctx.fillStyle = "#596470"; circle(ex, ey, 21); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
    const lg = ctx.createRadialGradient(ex - 5, ey - 6, 1, ex, ey, 16); lg.addColorStop(0, o.lit ? "#F2F8FF" : "#7E95A8"); lg.addColorStop(0.45, o.lit ? "#8FB4D8" : "#4A5E70"); lg.addColorStop(1, "#141C24"); ctx.fillStyle = lg; circle(ex, ey, 15); ctx.fill();
    ctx.fillStyle = `rgba(255,255,255,${0.5 + 0.5 * (o.glint || 0)})`; ctx.beginPath(); ctx.ellipse(ex - 6, ey - 6, 5, 3, -0.6, 0, 7); ctx.fill(); }
  ctx.fillStyle = "#2B3134"; poly([[-22, hy + 26], [22, hy + 26], [28, hy + 52], [-28, hy + 52]]); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  ctx.save(); ctx.translate(tk * 0.3, hy + 64 + tk); const fg = ctx.createLinearGradient(-30, 0, 30, 0); fg.addColorStop(0, "#7A8668"); fg.addColorStop(1, "#3E4733"); rr(-30, -14, 60, 44, 10); ctx.fillStyle = fg; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
  for (let k = 0; k < 3; k++) line(-26, -4 + k * 11, 26, -4 + k * 11, 2, "rgba(20,24,16,.6)"); line(-22, -10, 18, -10, 2, "rgba(220,230,200,.3)"); ctx.restore();
  if (o.breath) for (let k = 0; k < 4; k++) { const ph = (t * 0.45 + k / 4) % 1; ctx.fillStyle = `rgba(225,232,240,${0.1 * (1 - ph) * o.breath})`; circle(tk + 40 + ph * 90, hy + 100 + ph * 30, 12 + ph * 30); ctx.fill(); }
  if (o.talk) for (let k = 0; k < 2; k++) { const ph = (t * 1.6 + k / 2) % 1; ctx.strokeStyle = `rgba(200,225,190,${0.4 * (1 - ph) * o.talk})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, hy + 80, 50 + ph * 70, 0.4, Math.PI - 0.4); ctx.stroke(); }
  ctx.restore();
  return tip ? [x + tip[0] * s, y + tip[1] * s] : null;
}
function bottle(x, y, s, ang, lvl, o = {}) {   // clear plastic water bottle, water level 0..1, optional cap
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  rr(-42, -150, 84, 220, 24); const bg = ctx.createLinearGradient(-42, 0, 42, 0); bg.addColorStop(0, "rgba(170,210,245,.55)"); bg.addColorStop(0.5, "rgba(210,232,255,.35)"); bg.addColorStop(1, "rgba(110,150,200,.6)"); ctx.fillStyle = bg; ctx.fill();
  if (lvl > 0) { ctx.save(); rr(-42, -150, 84, 220, 24); ctx.clip(); ctx.fillStyle = "rgba(90,160,235,.6)"; const wy = 70 - 220 * lvl; ctx.fillRect(-42, wy, 84, 230); line(-42, wy, 42, wy, 3, "rgba(220,240,255,.8)"); ctx.restore(); }
  ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-42, -126); ctx.quadraticCurveTo(-40, -176, -16, -190); ctx.lineTo(16, -190); ctx.quadraticCurveTo(40, -176, 42, -126); ctx.closePath(); ctx.fillStyle = "rgba(190,220,250,.45)"; ctx.fill(); ctx.stroke();
  for (const yy of [-60, -20, 20]) line(-40, yy, 40, yy, 2, "rgba(30,50,80,.35)");
  ctx.fillStyle = "#2E64B8"; ctx.fillRect(-41, -96, 82, 30); line(-41, -96, 41, -96, 2, INK); line(-41, -66, 41, -66, 2, INK);
  if (o.cap !== false) rbox(-18, -214, 36, 26, 5, "#2E64B8", 3); else { ctx.fillStyle = "rgba(30,50,80,.8)"; ctx.beginPath(); ctx.ellipse(0, -190, 16, 5, 0, 0, 7); ctx.fill(); }
  line(-26, -136, -26, 50, 6, "rgba(255,255,255,.6)"); line(24, -120, 24, -20, 3, "rgba(255,255,255,.3)");
  ctx.restore();
}
function glove(x, y, s, ang) {   // gloved fist with a coat sleeve coming from below/right
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  line(0, 40, 160, 420, 92, INK); line(0, 40, 160, 420, 82, COAT1); line(-12, 40, 146, 420, 14, "rgba(160,175,140,.18)");
  rr(-60, -36, 120, 84, 30); ctx.fillStyle = "#171B16"; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
  for (let k = 0; k < 3; k++) line(-54, -14 + k * 22, 10, -14 + k * 22, 3, "rgba(80,90,80,.6)"); ctx.restore();
}
function boot(x, y, s, a) {   // a fresh boot print in the ash (sole + heel + tread)
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s * 0.85, s * 0.85);
  ctx.fillStyle = "rgba(235,232,225,.35)"; ctx.beginPath(); ctx.ellipse(3, 2, 22, 58, 0, 0, 7); ctx.fill();   // raised ash rim
  ctx.fillStyle = "#3A3E46"; ctx.beginPath(); ctx.ellipse(0, -16, 17, 34, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(0, 36, 14, 15, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = "rgba(150,155,165,.55)"; ctx.lineWidth = 3; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(-13, -38 + k * 11); ctx.lineTo(13, -34 + k * 11); ctx.stroke(); } ctx.restore();
}
function chair(x, y, s) {   // folding chair with a grey blanket
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line(-60, 0, 50, -190, 10, "#5E4632"); line(60, 0, -40, -190, 10, "#5E4632"); line(-60, 0, 50, -190, 4, "rgba(255,230,200,.2)");
  rbox(-80, -200, 170, 26, 6, "#7A5A3E", 4); rbox(40, -380, 26, 200, 6, "#7A5A3E", 4); rbox(-70, -370, 140, 30, 6, "#7A5A3E", 4); rbox(-70, -300, 140, 24, 6, "#7A5A3E", 4);
  ctx.beginPath(); ctx.moveTo(-60, -205); ctx.quadraticCurveTo(-90, -120, -70, -40); ctx.lineTo(-30, -60); ctx.quadraticCurveTo(-40, -140, 10, -205); ctx.closePath(); fillStroke("#6B7385", 4); line(-58, -150, -36, -150, 3, "rgba(20,24,34,.5)");
  ctx.restore();
}
function can(x, y, s, a, col = "#B24A35") { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); rr(-22, -30, 44, 60, 6); const g = ctx.createLinearGradient(-22, 0, 22, 0); g.addColorStop(0, "#C9D1DC"); g.addColorStop(0.5, "#EEF2F7"); g.addColorStop(1, "#8C97A6"); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = col; ctx.fillRect(-21, -14, 42, 26); ctx.restore(); }
function ruins(gy, col = "#141B29") {   // jagged skyline of broken buildings
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-420, gy + 40);
  for (let k = 0; k <= 30; k++) { const x = -420 + k * 92, h = 120 + rnd(k * 7) * 340; ctx.lineTo(x, gy - h); ctx.lineTo(x + 30, gy - h + 40 * rnd(k)); ctx.lineTo(x + 60, gy - h - 30 * rnd(k * 3)); ctx.lineTo(x + 92, gy - h * (0.7 + 0.3 * rnd(k * 5))); }
  ctx.lineTo(2340, gy + 40); ctx.closePath(); ctx.fill();
}
function ashGround(gy) { const g = ctx.createLinearGradient(0, gy, 0, 1700); g.addColorStop(0, "#7E838C"); g.addColorStop(1, "#4C525C"); ctx.fillStyle = g; ctx.fillRect(-420, gy, 2760, 1700 - gy);
  for (let i = 0; i < 220; i++) { const y = gy + Math.pow(rnd(i * 3), 1.6) * (1700 - gy); ctx.fillStyle = `rgba(${rnd(i) > 0.5 ? "230,228,222" : "40,44,52"},${0.12 + 0.1 * rnd(i * 5)})`; ctx.beginPath(); ctx.ellipse(-420 + rnd(i * 7) * 2760, y, 10 + rnd(i) * 40, 3 + rnd(i * 9) * 6, 0, 0, 7); ctx.fill(); } }
function nightSky() { sky("#060A14", "#1A2336", 700); glow(1250, 200, 520, 0.3, "210,222,250"); ctx.fillStyle = "#E3E9F4"; circle(1250, 200, 50); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = "rgba(150,165,190,.35)"; circle(1232, 190, 11); ctx.fill(); circle(1268, 216, 7); ctx.fill(); }

// ---------------------------------------------------------------- shots
function fMaskCU(t, lt, S) {   // a gas mask in the beam of your flashlight, more torches behind it in the ash
  ashBlur(); ctx.fillStyle = "rgba(4,8,18,.35)"; ctx.fillRect(-420, -560, 2760, 2200);
  const bgTips = [[430, 1180, 0.95, 1], [1500, 1150, 0.9, 2]].map(([bx, by, bs, ph]) => masker(bx, by, bs, { t, aim: -Math.PI * 0.5 + (bx < 960 ? 0.75 : -0.75) + Math.sin(t * 0.9 + ph) * 0.12 }));
  fog(t, 820, 500, 0.32);
  const tk = talking(t, S.act);
  lighting(t, { light: "dark" });
  const tip = masker(960, 2230 + Math.sin(lt * 1.3) * 10, 2.9, { t, cu: true, front: true, talk: tk, lit: 1, glint: 0.5 + 0.5 * Math.sin(t * 2.1), breath: 1 });
  ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(960, 820, 520, 0.16, "200,220,255"); ctx.restore();   // your flashlight on the mask
  torchBeam(960 + Math.sin(t * 1.1) * 40, 1760, -Math.PI / 2 - 0.04 + Math.sin(t * 0.8) * 0.04, 1500, 0.3, 0.45);
  bgTips.forEach((p, i) => { if (!p) return; const a = -Math.PI * 0.5 + (i ? -0.75 : 0.75) + Math.sin(t * 0.9 + i + 1) * 0.12; torchBeam(p[0], p[1], a, 900, 0.2, 0.55); });
  const fl = S.glare ?? 0.75; glare(tip[0], tip[1], 120 + 30 * Math.sin(t * 7), fl * (0.85 + 0.15 * rnd(Math.floor(t * 24))) * (S.glareIn != null ? clamp((t - S.glareIn) / 0.15) : 1));
  if (S.offer != null && t > S.offer) { const v = eout((t - S.offer) / 0.45); glove(1210, lerp(1750, 1090, v), 1.5, -0.25); bottle(1205, lerp(1700, 1040, v), 1.45, -0.25, 0.85);
    const sp = (t - S.offer) % 0.9; ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(1150, lerp(1700, 940, v), 90, 0.7 * (1 - sp / 0.9), "200,230,255"); ctx.restore(); }
  ashFall(t, 26, 0.8, true); rimLight(t);
}
function fGlare(t, lt, S) {   // the light hits your face
  ashBlur(); ctx.fillStyle = "rgba(4,8,18,.45)"; ctx.fillRect(-420, -560, 2760, 2200);
  const on = clamp((t - S.on) / 0.06), fl = on * (0.85 + 0.15 * rnd(Math.floor(t * 30)));
  kid(960, 2180, { s: 4.4 * (1 + 0.012 * Math.sin(lt * 3)), mood: on > 0.5 ? "squint" : "wide", look: 0, t });
  ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(980, 640, 900, 0.3 * fl, "235,242,255"); ctx.restore();
  glare(1250, 330, 160, fl); ashFall(t, 30, 0.7, true);
}
function fPull(t, lt, S) {   // you pull the steel door shut again – like the radio said
  const u = eio(clamp((t - S.close) / (S.cd ?? 0.85))), op = 0.9 * (1 - u), w0 = S.slam;
  const R = { ...S, light: "red", open: () => op, wheel: () => (t > w0 ? -eio(clamp((t - w0 - 0.1) / 0.7)) * Math.PI * 2 : 0), lockTxt: () => (op > 0.04 ? "OFFEN" : "ZU"),
    who: () => ({ x: 1380 + 60 * u, y: 900, s: 1.0, arm: "reach", mood: u > 0.97 ? "scared" : "wide", lean: 16 * (1 - u), t }) };
  bunker(t, R);
  if (op > 0.02) { ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(1760, 560, 380, 0.35 * op, "160,190,240"); const g = ctx.createLinearGradient(0, 700, 0, 1300); g.addColorStop(0, `rgba(160,190,240,${0.25 * op})`); g.addColorStop(1, "rgba(160,190,240,0)"); ctx.fillStyle = g; poly([[1560, 760], [1960, 760], [2200, 1300], [1300, 1300]]); ctx.fill(); ctx.restore(); }
}
function fDrop(t, lt, S) {   // the last mouthful: an upside-down bottle, one single drop
  bunkerBlur(t, { light: "red" }, 9); ctx.fillStyle = "rgba(6,10,20,.5)"; ctx.fillRect(-420, -560, 2760, 2200);
  const sh = Math.sin(lt * 20) * 7 * clamp(1 - lt / 1.3), bx = 960 + sh;
  rbox(780, 1150, 360, 40, 10, "#3A4252", 4); ctx.save(); ctx.translate(960, 1150); rr(-90, -120, 180, 120, 16); const cg = ctx.createLinearGradient(-90, 0, 90, 0); cg.addColorStop(0, "#AEB8C6"); cg.addColorStop(0.5, "#E6EBF2"); cg.addColorStop(1, "#7E8898"); ctx.fillStyle = cg; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke(); ctx.fillStyle = "#1C232E"; ctx.beginPath(); ctx.ellipse(0, -120, 90, 16, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
  bottle(bx, 330, 2.0, Math.PI + 0.05 * Math.sin(lt * 11) * clamp(1 - lt / 1.3), 0, { cap: false });
  const mx = bx, my = 330 + 190 * 2.0, f = S.fall, g = clamp((t - S.s - 0.2) / Math.max(0.2, f - S.s - 0.2));
  if (t < f) { const r = 6 + 16 * g; ctx.fillStyle = "rgba(150,200,250,.95)"; ctx.beginPath(); ctx.moveTo(mx, my); ctx.quadraticCurveTo(mx + r * 1.2, my + r * 1.4, mx, my + r * 2.2); ctx.quadraticCurveTo(mx - r * 1.2, my + r * 1.4, mx, my); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); }
  else { const d = t - f, yy = my + 40 + 1600 * d * d; if (yy < 1020) { ctx.fillStyle = "rgba(150,200,250,.95)"; ctx.beginPath(); ctx.ellipse(mx, yy, 16, 24, 0, 0, 7); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); }
    else { const hit = f + Math.sqrt((1020 - my - 40) / 1600), e = t - hit; for (let k = 0; k < 3; k++) { const ph = e * 1.4 - k * 0.18; if (ph < 0 || ph > 1) continue; ctx.strokeStyle = `rgba(170,215,255,${0.8 * (1 - ph)})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(960, 1032, 30 + ph * 100, 6 + ph * 16, 0, 0, 7); ctx.stroke(); }
      for (let i = 0; i < 8; i++) { const a = -Math.PI * (0.15 + 0.7 * i / 7), v = e * 600; if (e > 0.5) break; ctx.fillStyle = "rgba(170,215,255,.9)"; circle(960 + Math.cos(a) * v, 1030 + Math.sin(a) * v + 900 * e * e, 6); ctx.fill(); } } }
  torchBeam(150, -250, Math.atan2(560, 810), 1500, 0.22, 0.75);
}
function fMath(t, lt, S) {   // water for 100 days – and today is day 101
  bunkerBlur(t, { light: "red" }, 9); ctx.fillStyle = "rgba(8,10,16,.68)"; ctx.fillRect(-420, -560, 2760, 2200);
  const x0 = 580, y0 = 232, gone = S.x != null && t > S.x;
  ctx.fillStyle = "#FFFFFF"; ctx.font = MS(54, 900); ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText("WASSER", x0, y0);
  const B = S.base ?? S.s, cnt = Math.min(100, Math.floor(Math.max(0, t - B - 0.1) / 0.012)); ctx.fillStyle = gone ? "#FF5A45" : "#6FB7F0"; ctx.font = MONO(64); ctx.textAlign = "right"; ctx.fillText(`${gone ? 0 : cnt} TAGE`, x0 + 760, y0);
  for (let i = 0; i < 100; i++) { const due = B + 0.1 + i * 0.012; if (t < due) continue; const cx = x0 + (i % 20) * 38 + 19, cy = y0 + 72 + Math.floor(i / 20) * 42, u = backOut((t - due) / 0.2), drained = gone && t > S.x + (99 - i) * 0.004;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(u * 0.56, u * 0.56); ctx.beginPath(); ctx.moveTo(0, -26); ctx.bezierCurveTo(22, 0, 22, 24, 0, 24); ctx.bezierCurveTo(-22, 24, -22, 0, 0, -26);
    if (drained) { ctx.setLineDash([7, 5]); ctx.strokeStyle = "rgba(160,170,185,.7)"; ctx.lineWidth = 4; ctx.stroke(); ctx.setLineDash([]); } else { ctx.fillStyle = "#6FB7F0"; ctx.fill(); } ctx.restore(); }
  if (gone) { const u = backOut((t - S.x) / 0.3); ctx.save(); ctx.translate(960, 640); ctx.rotate(-0.04); ctx.scale(u, u); rbox(-300, -110, 600, 220, 26, "#E5483B", 7); ctx.fillStyle = "#FFF"; ctx.font = MS(110, 900); ctx.textAlign = "center"; ctx.fillText(S.box ?? "TAG 101", 0, 4);
    ctx.font = MS(40, 900); ctx.fillStyle = "#FFE1DA"; ctx.fillText(S.sub ?? "0 LITER", 0, 80); ctx.restore(); }
}
function fExit(t, lt, S) {   // through the open door, into the night – Kevin rides along
  ctx.fillStyle = CON; ctx.fillRect(-420, -560, 2760, 2200); ctx.fillStyle = FLOOR; ctx.fillRect(-420, 980, 2760, 700);
  blastDoor(960, 560, 400, t, S, { open: 0.92, night: true }); lighting(t, { light: "red", rx: 960, ry: -60 });
  const u = eio(clamp(lt / Math.max(0.8, S.e - S.s))), o = { s: lerp(1.3, 0.72, u), back: true, pose: "walk", ph: t * 9, mood: "wide" }; kid(960 + Math.sin(t * 4) * 6, lerp(1330, 880, u), o);
  torchBeam(1010, lerp(1050, 720, u), -Math.PI / 2 - 0.08 + Math.sin(t * 2) * 0.05, 900, 0.24, 0.9);
}
function fPocket(t, lt, S) {   // Kevin in your chest pocket (close-up)
  if (S.out) ashBlur(); else bunkerBlur(t, { light: "red" }, 9); ctx.fillStyle = "rgba(4,8,18,.4)"; ctx.fillRect(-420, -560, 2760, 2200);
  const s = 3.0, x = 960, y = 1680, tr = S.tremble && t > S.tremble ? 1 : 0;
  kid(x, y, { s, mood: S.mood || "wide", look: S.look ?? 0.5, t });
  const top = y - 285 * s - 6 * s, px = x + 150, py = top + 205, jx = tr * Math.sin(t * 70) * 4, jy = tr * Math.cos(t * 63) * 3;
  let peek = S.full ? 1 : clamp((t - S.s - 0.25) / 0.5); if (S.hide != null) peek = 1 - eio(clamp((t - S.hide) / 0.6));
  const wig = Math.sin(t * 5) * 0.12; roach(px + 6 + jx, py + 60 - eout(peek) * 150, 2.5, -Math.PI / 2 + wig * peek, t * 6, { eyes: true, lids: S.annoy != null && t > S.annoy ? 0.95 : 0 });
  ctx.save(); ctx.translate(jx, jy); rr(px - 100, py, 200, 175, 16); const pg = ctx.createLinearGradient(px - 100, 0, px + 100, 0); pg.addColorStop(0, "#2E3A52"); pg.addColorStop(1, "#18202E"); ctx.fillStyle = pg; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
  ctx.setLineDash([12, 9]); rr(px - 86, py + 14, 172, 147, 10); ctx.strokeStyle = "rgba(150,165,195,.5)"; ctx.lineWidth = 3; ctx.stroke(); ctx.setLineDash([]); line(px - 96, py + 3, px + 96, py + 3, 3, "rgba(190,205,235,.35)"); ctx.restore();
  if (tr) { ctx.strokeStyle = "rgba(255,255,255,.65)"; ctx.lineWidth = 5; for (const k of [-1, 1]) for (let j = 0; j < 3; j++) { const ph = (t * 3 + j / 3) % 1; ctx.globalAlpha = 1 - ph; ctx.beginPath(); ctx.arc(px + k * (130 + ph * 30), py + 80, 26 + j * 16, k > 0 ? -0.6 : Math.PI - 0.6, k > 0 ? 0.6 : Math.PI + 0.6); ctx.stroke(); } ctx.globalAlpha = 1; }
  if (S.out) ashFall(t, 24, 0.7, true); rimLight(t);
}
function fAshOut(t, lt, S) {   // outside: ash everywhere, not a single sound
  fAsh(t, lt, S); const u = clamp(lt / 3.5), o = { s: 0.95, pose: "walk", ph: t * 6, arm: "torch", aim: 0.12 + Math.sin(t * 0.9) * 0.08, mood: "scared", t };
  kid(lerp(620, 820, u), 1020, o); lighting(t, { light: "dark", torch: o.tip ? [o.tip[0], o.tip[1], o.aim, 1300, 0.26] : null });
  ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(1250, 270, 260, 0.25, "210,225,255"); ctx.restore(); ashFall(t, 30, 0.6, true);
}
function fTracks(t, lt, S) {   // boot prints in the ash – fresh – leading straight to your bunker door
  nightSky(); ruins(420); ashGround(400);
  const ex = 1560, ey = 880; concreteWall(ex - 330, 330, ex + 330, ey, "#4A5262"); ctx.fillStyle = "#0D121C"; poly([[ex - 330, 330], [ex - 250, 300], [ex - 160, 345], [ex - 60, 290], [ex + 40, 340], [ex + 150, 285], [ex + 260, 330], [ex + 330, 300], [ex + 330, 250], [ex - 330, 250]]); ctx.fill();
  blastDoor(ex, 660, 165, t, S, { open: 0.85, night: true }); for (let k = 0; k < 3; k++) rbox(ex - 230 + k * 20, ey + k * 26, 460 - k * 40, 26, 4, "#59647A", 3);
  const u = eio(clamp(lt / Math.max(0.8, S.e - S.s))), tx = lerp(S.fx0 ?? 700, S.fx1 ?? 1500, u), ty = lerp(S.ty0 ?? 1250, S.ty1 ?? 950, u);
  lighting(t, { light: "dark", torch: [300, 1780, Math.atan2(ty - 1780, tx - 300) + Math.sin(t * 1.4) * 0.03, 1800, 0.26] });
  for (let i = 0; i < 11; i++) { const v = i / 10, px = lerp(380, ex - 80, v) + Math.sin(v * 5) * 40, py = lerp(1400, ey + 50, Math.pow(v, 0.9)), sc = lerp(1.25, 0.55, v), side = i % 2 ? 1 : -1, a = Math.atan2(ey + 50 - 1400, ex - 460) + Math.PI / 2;
    const d = Math.hypot(px - tx, py - ty), lit = 0.45 + 0.55 * clamp(1 - d / 520);   // prints sit on top of the light, brightest inside the beam
    ctx.save(); ctx.globalAlpha = lit; boot(px + side * 40 * sc, py - side * 14 * sc, sc, a); ctx.restore(); }
  ashFall(t, 110, 0.8);
}
function fCamp(t, lt, S) {   // next to the door: a chair, empty cans, and 100 strokes scratched into the wall
  concreteWall(-420, -560, 2340, 900, "#46505F"); ashGround(900); for (let i = 0; i < 6; i++) { const x = 300 + rnd(i * 7) * 1400, g = ctx.createLinearGradient(0, 860, 0, 900); g.addColorStop(0, "rgba(220,220,214,0)"); g.addColorStop(1, "rgba(220,220,214,.5)"); ctx.fillStyle = g; ctx.fillRect(x, 860, 160, 40); }
  tally(520, 210, 100, 1.0, 0, 10); chair(1440, 905, 1.25); can(1260, 890, 1.0, 1.4); can(1330, 900, 1.0, -0.3, "#C9783A"); can(1620, 905, 1.0, 1.7);
  const u = eio(clamp(lt / Math.max(0.8, S.e - S.s))), tx = lerp(1450, 700, u), ty = lerp(700, 330, u);
  lighting(t, { light: "dark", torch: [960, 1700, Math.atan2(ty - 1700, tx - 960) + Math.sin(t * 1.2) * 0.03, 1700, 0.27] }); ashFall(t, 80, 0.7);
}
function fFaceOut(t, lt, S) {   // close-up outside: ash, rim light, your own torch from below
  ashBlur(); ctx.fillStyle = "rgba(4,8,18,.45)"; ctx.fillRect(-420, -560, 2760, 2200);
  const look = S.dart ? Math.sin(lt * 2.4) * 0.9 : (S.look || 0); kid(960, 2180, { s: 4.4 * (1 + 0.02 * Math.sin(lt * 3)), mood: S.mood || "wide", look, sweat: S.sweat, t });
  if (S.sweat) for (let k = 0; k < 2; k++) { const ph = (lt * 0.6 + k * 0.5) % 1; ctx.fillStyle = "rgba(160,210,255,.9)"; ctx.beginPath(); ctx.ellipse(1180 + k * 60, 300 + ph * 260, 14, 20, 0, 0, 7); ctx.fill(); }
  ctx.save(); ctx.globalCompositeOperation = "lighter"; glow(960, 1100, 700, 0.22, "220,232,255"); ctx.restore(); rimLight(t); ashFall(t, 26, 0.7, true);
}
function fLights(t, lt, S) {   // three lights switch on in the fog – three figures with gas masks
  nightSky(); ruins(640); ashGround(620);
  const tips = [[1180, 1010, 0.82], [1420, 960, 0.72], [1660, 1015, 0.82]].map(([x, y, s], i) => { const on = S.on && t > S.on[i]; return masker(x, y, s, { t, aim: on ? Math.PI + 0.12 + Math.sin(t * 1.1 + i) * 0.04 : Math.PI / 2 + 0.3 }); });
  const o = { s: 0.9, arm: "torch", aim: S.rev != null && t > S.rev ? lerp(0.5, -0.02, eio(clamp((t - S.rev) / 0.5))) : 0.5, mood: "scared", t }; kid(560, 1040, o);
  fog(t, 780, 420, 0.38);
  lighting(t, { light: "dark", torch: o.tip ? [o.tip[0], o.tip[1], o.aim, 1300, 0.25] : null });
  tips.forEach((p, i) => { if (!S.on || t < S.on[i]) return; const a = Math.PI + 0.12 + Math.sin(t * 1.1 + i) * 0.04, k = clamp((t - S.on[i]) / 0.08); torchBeam(p[0], p[1], a, 1250, 0.2, 0.9 * k); glare(p[0], p[1], 70, 0.8 * k); });
  ashFall(t, 60, 0.6);
}
function fChoice2(t, lt, S) {   // JA: go with them · NEIN: back down into the bunker
  sky("#07090F", "#11151F"); ctx.fillStyle = "#0B0E16"; ctx.fillRect(-300, 860, 2520, 500);
  const pan = (x, glowCol, lab, k, inner) => { const pulse = 0.75 + 0.25 * Math.sin(t * 3 + k); rbox(x - 212, 200, 424, 670, 12, "#20242E", 6); ctx.save(); rr(x - 196, 220, 392, 640, 8); ctx.clip(); inner(x); ctx.restore(); glow(x, 540, 560, 0.3 * pulse, glowCol);
    const gg = ctx.createLinearGradient(x, 870, x, 1080); gg.addColorStop(0, `rgba(${glowCol},.4)`); gg.addColorStop(1, `rgba(${glowCol},0)`); ctx.fillStyle = gg; poly([[x - 196, 870], [x + 196, 870], [x + 300, 1200], [x - 300, 1200]]); ctx.fill();
    ctx.fillStyle = "#FFFFFF"; ctx.strokeStyle = OUT; ctx.lineWidth = 12; ctx.font = MS(lab.length > 2 ? 118 : 150, 900); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.strokeText(lab, x, 110); ctx.fillText(lab, x, 110); };
  pan(735, "190,215,255", "JA", 0, (x) => { sky("#0E1626", "#2A3A55"); ctx.fillStyle = "#596273"; ctx.fillRect(x - 220, 700, 440, 200);
    for (const [mx, ms] of [[x - 110, 0.42], [x, 0.5], [x + 110, 0.42]]) { const p = masker(mx, 820, ms, { t, aim: Math.PI / 2 + 0.6 }); }
    fog(t, 720, 200, 0.3); rbox(x - 120, 260, 240, 80, 10, "#E8C547", 5); ctx.fillStyle = OUT; ctx.font = MS(48, 900); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("ZONE →", x, 302);
    bottle(x + 140, 470, 0.55, 0.3, 0.85); for (const [mx] of [[x - 110], [x], [x + 110]]) glare(mx + 30, 640, 34, 0.7); });
  pan(1185, "255,120,100", "NEIN", 1, (x) => { ctx.fillStyle = "#3A2A30"; ctx.fillRect(x - 220, 210, 440, 660); glow(x + 60, 300, 400, 0.5, "255,70,60");
    blastDoor(x, 520, 150, t, {}, { open: 0.25 }); rbox(x - 190, 760, 380, 30, 6, "#5B6660", 3); roach(x + 90, 840, 1.4, Math.PI, t * 3, { eyes: true }); });
  kid(960, 1130, { s: 0.85, back: true });
}
function talking(t, A) { for (const [a, b] of A || []) if (t >= a && t <= b + 0.05) return 1; return 0; }
