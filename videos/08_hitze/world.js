// Folge 8 – Wenn es 60 Grad heiß wird. Flat-vector survival story (style of the user's reference), every pixel a function of t.
// Injected by build_hf.py: K, SHOTS, LABELS, BADGES, CHIPS, TEMPS, DUR.
const W = 1080, H = 1920;
const cv = document.getElementById("w-canvas");
const MAIN = cv.getContext("2d");
const WC = document.createElement("canvas"); WC.width = W; WC.height = H; const WCTX = WC.getContext("2d");
let ctx = MAIN;
window.__hf = window.__hf || {}; window.__hf.buildReady = window.__hf.buildReady || {};
let markReady; window.__hf.buildReady["world"] = new Promise((r) => { markReady = r; });

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, u) => a + (b - a) * u;
const eio = (u) => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
const eout = (u) => 1 - Math.pow(1 - clamp(u), 3);
const backOut = (u) => { u = clamp(u); const c = 1.8; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
const on = (t, a, d = 0.35) => eout((t - a) / d);
function rnd(i) { let x = (i | 0) ^ 0x9E3779B9; x = Math.imul(x ^ (x >>> 16), 0x85EBCA6B); x = Math.imul(x ^ (x >>> 13), 0xC2B2AE35); x ^= x >>> 16; return (x >>> 0) / 4294967296; }
const hash = (i) => rnd(i) * 2 - 1;
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let x = Math.imul(seed ^ seed >>> 15, 1 | seed); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
function shake(t, t0, d = 0.4, amp = 12) { const u = (t - t0) / d; if (u < 0 || u > 1) return [0, 0]; const f = Math.floor(t * 60), k = (1 - u) * amp; return [hash(f * 3 + 1) * k, hash(f * 5 + 2) * k]; }
function mixc(a, b, u) { const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16); const r = lerp(pa >> 16, pb >> 16, u), g = lerp((pa >> 8) & 255, (pb >> 8) & 255, u), bl = lerp(pa & 255, pb & 255, u); return `rgb(${r | 0},${g | 0},${bl | 0})`; }
const LG = (s) => `${s}px "League Gothic"`;
const OS = (s, w = 600) => `${w} ${s}px Oswald`;

// ---------------------------------------------------------------- primitives
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function poly(pts) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); }
function circle(x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); }
function vgrad(y0, y1, stops) { const g = ctx.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
function txt(s, x, y, font, color = "#FFFFFF", o = {}) {
  ctx.save(); ctx.globalAlpha *= o.alpha ?? 1; ctx.font = font; ctx.textAlign = o.align || "center"; ctx.textBaseline = "middle";
  if (o.ls) ctx.letterSpacing = o.ls + "px";
  if (o.glow) { ctx.shadowColor = o.glow; ctx.shadowBlur = o.glowR || 30; }
  if (o.stroke) { ctx.lineJoin = "round"; ctx.lineWidth = o.stroke; ctx.strokeStyle = o.strokeColor || "#000"; ctx.strokeText(s, x, y); }
  ctx.fillStyle = color; ctx.fillText(s, x, y);
  if (o.glow && o.glow2) { ctx.shadowBlur = (o.glowR || 30) * 2; ctx.fillText(s, x, y); }
  ctx.restore();
}

// ---------------------------------------------------------------- shared scenery
function sky(top, mid, low, y1 = 1000) { ctx.fillStyle = vgrad(0, y1, [[0, top], [0.55, mid], [1, low]]); ctx.fillRect(-400, -400, W + 800, y1 + 400); }
function sun(x, y, r, t, k = 1) {
  ctx.save(); ctx.globalCompositeOperation = "screen";
  const g = ctx.createRadialGradient(x, y, r * 0.5, x, y, r * 8); g.addColorStop(0, `rgba(255,236,170,${0.85 * k})`); g.addColorStop(0.25, `rgba(255,190,90,${0.35 * k})`); g.addColorStop(1, "rgba(255,150,60,0)");
  ctx.fillStyle = g; ctx.fillRect(x - r * 8, y - r * 8, r * 16, r * 16);
  ctx.translate(x, y); ctx.rotate(t * 0.08);
  for (let i = 0; i < 14; i++) { ctx.rotate(Math.PI * 2 / 14); ctx.fillStyle = `rgba(255,240,200,${0.07 * k})`; ctx.beginPath(); ctx.moveTo(r * 1.1, -r * 0.18); ctx.lineTo(r * (4.2 + 0.6 * Math.sin(t * 2 + i)), 0); ctx.lineTo(r * 1.1, r * 0.18); ctx.fill(); }
  ctx.restore();
  const c = ctx.createRadialGradient(x - r * 0.25, y - r * 0.25, r * 0.1, x, y, r); c.addColorStop(0, "#FFFFFF"); c.addColorStop(0.7, "#FFF4C8"); c.addColorStop(1, "#FFD77A");
  ctx.fillStyle = c; circle(x, y, r); ctx.fill();
}
const WIN_SKY = ["#FFB874", "#7A4155", "#3A2236"];
// Altbau facade. x = left, y = base. o.win(i,row,col) -> {roll, open, glow, lena}
function altbau(x, y, w, floors, fh, col, o = {}) {
  const top = y - floors * fh, cols = o.cols || 4;
  ctx.fillStyle = vgrad(top, y, [[0, mixc(col, "#FFFFFF", 0.12)], [1, mixc(col, "#5A2E3A", 0.18)]]); ctx.fillRect(x, top, w, floors * fh);
  // roof
  ctx.fillStyle = o.roof || "#8A3F31"; poly([[x - 16, top], [x + w + 16, top], [x + w - 30, top - fh * 0.55], [x + 30, top - fh * 0.55]]); ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.fillRect(x - 16, top - 6, w + 32, 12);
  if (o.chimney !== false) { ctx.fillStyle = "#6E3328"; ctx.fillRect(x + w * 0.72, top - fh * 0.85, 34, fh * 0.4); ctx.fillStyle = "#5A2A22"; ctx.fillRect(x + w * 0.72 - 6, top - fh * 0.88, 46, 12); }
  // cornices
  for (let f = 0; f <= floors; f++) { ctx.fillStyle = f === 0 ? "rgba(255,255,255,.25)" : "rgba(255,240,220,.22)"; ctx.fillRect(x - 6, top + f * fh - 6, w + 12, 10); ctx.fillStyle = "rgba(90,30,40,.2)"; ctx.fillRect(x - 6, top + f * fh + 4, w + 12, 4); }
  const rects = [];
  const ww = (w / cols) * 0.46, wh = fh * 0.56;
  for (let r = 0; r < floors; r++) for (let c = 0; c < cols; c++) {
    const i = r * cols + c, wx = x + (c + 0.5) * (w / cols) - ww / 2, wy = top + r * fh + fh * 0.2;
    if (o.door && r === floors - 1 && c === o.door) { // door
      ctx.fillStyle = "#5B2F25"; rr(wx - 6, wy - 10, ww + 12, fh * 0.8 + 6, [ww / 2, ww / 2, 0, 0]); ctx.fill();
      ctx.fillStyle = "#7A4433"; rr(wx + 4, wy, ww - 8, fh * 0.8 - 6, [ww / 2 - 6, ww / 2 - 6, 0, 0]); ctx.fill();
      ctx.fillStyle = "#E8C46A"; circle(wx + ww - 16, wy + fh * 0.45, 5); ctx.fill();
      rects.push({ x: wx, y: wy, w: ww, h: fh * 0.8, door: true }); continue;
    }
    const st = o.win ? o.win(i, r, c) : {};
    ctx.fillStyle = "#F4E6D2"; ctx.fillRect(wx - 8, wy - 8, ww + 16, wh + 16);
    ctx.fillStyle = "rgba(90,30,40,.25)"; ctx.fillRect(wx - 12, wy + wh + 6, ww + 24, 8);
    ctx.fillStyle = vgrad(wy, wy + wh, [[0, WIN_SKY[0]], [0.35, WIN_SKY[1]], [1, WIN_SKY[2]]]); ctx.fillRect(wx, wy, ww, wh);
    ctx.fillStyle = "rgba(255,255,255,.18)"; poly([[wx + ww * 0.15, wy], [wx + ww * 0.42, wy], [wx + ww * 0.1, wy + wh], [wx - 0, wy + wh]]); ctx.fill();
    ctx.fillStyle = "#F4E6D2"; ctx.fillRect(wx + ww / 2 - 3, wy, 6, wh); ctx.fillRect(wx, wy + wh * 0.38, ww, 5);
    if (st.open > 0.001) {   // casement sashes swinging out
      const a = st.open, sw = ww / 2 * Math.cos(a * 1.2), sk = 16 * Math.sin(a * 1.2);
      ctx.fillStyle = "#2A1622"; ctx.fillRect(wx, wy, ww, wh);
      ctx.fillStyle = "rgba(255,140,60,.25)"; ctx.fillRect(wx, wy, ww, wh);
      for (const s of [-1, 1]) { const hx = s < 0 ? wx : wx + ww; const ex = hx - s * sw;
        ctx.fillStyle = "#F4E6D2"; poly([[hx, wy - 4], [ex, wy - 4 - sk], [ex, wy + wh + 4 + sk], [hx, wy + wh + 4]]); ctx.fill();
        ctx.fillStyle = "rgba(255,190,120,.55)"; poly([[hx - s * 6, wy + 4], [ex + s * 6, wy + 4 - sk], [ex + s * 6, wy + wh - 4 + sk], [hx - s * 6, wy + wh - 4]]); ctx.fill(); }
      if (st.curtain) { ctx.fillStyle = "rgba(255,250,240,.85)"; const fl = Math.sin(st.curtain * 3) * 10; poly([[wx + 6, wy + 4], [wx + ww * 0.35 + fl, wy + 4], [wx + ww * 0.25 - fl, wy + wh - 4], [wx + 6, wy + wh - 4]]); ctx.fill(); }
    }
    if (st.roll > 0.001) {   // roller shutter down
      const rh = wh * st.roll; ctx.fillStyle = "#B88456"; ctx.fillRect(wx, wy, ww, rh);
      ctx.strokeStyle = "rgba(70,35,20,.55)"; ctx.lineWidth = 2; for (let yy = wy + 9; yy < wy + rh; yy += 11) { ctx.beginPath(); ctx.moveTo(wx, yy); ctx.lineTo(wx + ww, yy); ctx.stroke(); }
      ctx.fillStyle = "#8C5A38"; ctx.fillRect(wx - 6, wy - 14, ww + 12, 14);
    }
    if (st.glow) { ctx.save(); ctx.strokeStyle = st.glowCol || "#5CE1FF"; ctx.shadowColor = st.glowCol || "#5CE1FF"; ctx.shadowBlur = 26; ctx.lineWidth = 7 * st.glow; ctx.strokeRect(wx - 16, wy - 16, ww + 32, wh + 32); ctx.restore(); }
    rects.push({ x: wx, y: wy, w: ww, h: wh });
  }
  return rects;
}
function tree(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = "#5A3A2A"; ctx.lineCap = "round";
  ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -260); ctx.stroke();
  const br = [[0, -200, -110, -330], [0, -230, 90, -360], [0, -260, -20, -420], [-60, -270, -150, -300], [50, -300, 140, -330]];
  ctx.lineWidth = 12; for (const [a, b, c, d] of br) { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); }
  const r = rng(7);
  for (let i = 0; i < 34; i++) { const lx = (r() - 0.5) * 300, ly = -280 - r() * 160, sw = Math.sin(t * 1.3 + i) * 3; ctx.fillStyle = ["#C9A13B", "#B07A2A", "#8E8A3A", "#D9B04E"][i % 4]; ctx.beginPath(); ctx.ellipse(lx + sw, ly, 18, 11, r() * 3, 0, 7); ctx.fill(); }
  ctx.restore();
}
const SPECK = (() => { const r = rng(5), a = []; for (let i = 0; i < 900; i++) a.push([r() * W, r() * H, 1 + r() * 3, r()]); return a; })();
function road(y0, t, mirage = 1) {
  ctx.fillStyle = vgrad(y0, H, [[0, "#5A4752"], [1, "#2A2028"]]); ctx.fillRect(-400, y0, W + 800, H - y0 + 400);
  for (const [x, y, s, c] of SPECK) if (y > y0) { ctx.fillStyle = c > 0.5 ? "rgba(255,255,255,.06)" : "rgba(0,0,0,.14)"; ctx.fillRect(x, y, s, s); }
  ctx.fillStyle = "rgba(240,225,200,.75)"; for (let x = -60; x < W + 60; x += 230) ctx.fillRect(x, y0 + 360, 130, 16);
  if (mirage > 0) { // shimmering reflection of the sky
    ctx.save(); ctx.globalAlpha = 0.42 * mirage; ctx.fillStyle = vgrad(y0, y0 + 120, [[0, "rgba(255,226,160,1)"], [1, "rgba(255,190,110,0)"]]);
    ctx.beginPath(); ctx.moveTo(-50, y0); for (let x = -50; x <= W + 50; x += 30) ctx.lineTo(x, y0 + 70 + 18 * Math.sin(x * 0.03 + t * 3)); ctx.lineTo(W + 50, y0); ctx.fill(); ctx.restore();
  }
}
function sidewalk(y0, y1) { ctx.fillStyle = "#D8B392"; ctx.fillRect(-400, y0, W + 800, y1 - y0); ctx.fillStyle = "rgba(120,70,50,.18)"; for (let x = -40; x < W + 40; x += 120) ctx.fillRect(x, y0, 3, y1 - y0); ctx.fillStyle = "#B08A6E"; ctx.fillRect(-400, y1, W + 800, 14); }
function heatWaves(x, y, w, h, t, a = 1, col = "255,235,200") {
  ctx.save(); ctx.lineWidth = 5; ctx.lineCap = "round";
  for (let i = 0; i < 6; i++) { const xx = x + (i + 0.5) * w / 6, ph = (t * 0.7 + rnd(i * 9)) % 1; ctx.strokeStyle = `rgba(${col},${0.35 * a * Math.sin(ph * Math.PI)})`;
    ctx.beginPath(); for (let k = 0; k <= 12; k++) { const yy = y - ph * h * 0.4 - k * h / 12 * 0.6; const xo = Math.sin(k * 0.9 + t * 5 + i) * 10; k ? ctx.lineTo(xx + xo, yy) : ctx.moveTo(xx + xo, yy); } ctx.stroke(); }
  ctx.restore();
}
// side-view car facing right, cx = centre, gy = ground
function car(cx, gy, s, t, o = {}) {
  ctx.save(); ctx.translate(cx, gy); ctx.scale(s, s);
  ctx.fillStyle = "rgba(40,15,25,.45)"; ctx.beginPath(); ctx.ellipse(0, -4, 290, 16, 0, 0, 7); ctx.fill();
  const body = () => { ctx.beginPath(); ctx.moveTo(-255, -48); ctx.lineTo(-255, -110); ctx.quadraticCurveTo(-250, -128, -228, -132); ctx.lineTo(-160, -140); ctx.lineTo(-110, -215); ctx.quadraticCurveTo(-100, -226, -84, -228);
    ctx.lineTo(70, -228); ctx.quadraticCurveTo(92, -226, 104, -212); ctx.lineTo(160, -142); ctx.lineTo(232, -130); ctx.quadraticCurveTo(258, -124, 262, -100); ctx.lineTo(262, -50); ctx.quadraticCurveTo(262, -36, 248, -34); ctx.lineTo(-240, -34); ctx.quadraticCurveTo(-255, -36, -255, -48); ctx.closePath(); };
  body(); ctx.fillStyle = vgrad(-228, -34, [[0, o.c0 || "#F2556A"], [0.45, o.c1 || "#D7263D"], [1, o.c2 || "#8E1226"]]); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.28)"; ctx.fillRect(-250, -112, 508, 5);
  ctx.fillStyle = vgrad(-208, -142, [[0, "#5B4A6A"], [1, "#2E2238"]]);
  poly([[-150, -142], [-104, -208], [-22, -208], [-22, -142]]); ctx.fill(); poly([[-8, -142], [-8, -208], [66, -208], [140, -142]]); ctx.fill();
  ctx.fillStyle = "rgba(255,220,180,.35)"; poly([[-120, -142], [-80, -208], [-60, -208], [-100, -142]]); ctx.fill(); poly([[20, -142], [50, -208], [70, -208], [40, -142]]); ctx.fill();
  ctx.strokeStyle = "rgba(60,0,15,.45)"; ctx.lineWidth = 3; for (const dx of [-22, 128]) { ctx.beginPath(); ctx.moveTo(dx, -142); ctx.lineTo(dx, -42); ctx.stroke(); }
  ctx.fillStyle = "rgba(60,0,15,.6)"; ctx.fillRect(-70, -122, 30, 7); ctx.fillRect(70, -122, 30, 7);
  ctx.fillStyle = o.c2 || "#8E1226"; rr(140, -162, 26, 18, 6); ctx.fill();
  ctx.fillStyle = "#FFF1C4"; rr(238, -110, 22, 22, 6); ctx.fill(); ctx.fillStyle = "#FF3B3B"; rr(-258, -112, 14, 22, 4); ctx.fill();
  for (const wx of [-165, 165]) {
    ctx.fillStyle = "#2A1A22"; ctx.beginPath(); ctx.arc(wx, -34, 62, Math.PI, 0); ctx.fill();
    ctx.fillStyle = "#1C171D"; circle(wx, -34, 50); ctx.fill(); ctx.fillStyle = "#B9B2BC"; circle(wx, -34, 28); ctx.fill();
    ctx.strokeStyle = "#6E6672"; ctx.lineWidth = 5; for (let k = 0; k < 5; k++) { const a = k * 1.2566 + (o.spin || 0); ctx.beginPath(); ctx.moveTo(wx, -34); ctx.lineTo(wx + Math.cos(a) * 24, -34 + Math.sin(a) * 24); ctx.stroke(); }
    ctx.fillStyle = "#4A434E"; circle(wx, -34, 8); ctx.fill();
  }
  if (o.hot > 0) {
    ctx.save(); ctx.globalCompositeOperation = "screen"; body(); ctx.clip();
    const pulse = 0.5 + 0.5 * Math.sin(t * 9);
    ctx.fillStyle = `rgba(255,120,40,${0.35 * o.hot * (0.7 + 0.3 * pulse)})`; ctx.fillRect(-270, -240, 540, 220); ctx.restore();
    ctx.save(); ctx.strokeStyle = `rgba(255,70,40,${0.9 * o.hot})`; ctx.shadowColor = "#FF4A2A"; ctx.shadowBlur = 30; ctx.lineWidth = 6; body(); ctx.stroke(); ctx.restore();
  }
  ctx.restore();
  heatWaves(cx - 200 * s, gy - 230 * s, 400 * s, 260 * s, t, 0.8 + (o.hot || 0));
}
// flat person; x,y = feet; pose: walk phase, sit, armUp
function person(x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s);
  const skin = o.skin || "#E9B48E", shirt = o.shirt || "#2BA4A0", pants = o.pants || "#34405F", hair = o.hair || "#4A2C22";
  const sit = o.sit ? 1 : 0, ph = o.walk ?? null;
  const swing = ph === null ? 0 : Math.sin(ph) * 0.42;
  const hipY = sit ? -120 : -170, shY = hipY - 140;
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  // legs
  ctx.strokeStyle = pants; ctx.lineWidth = 34;
  if (sit) { for (const dx of [-16, 16]) { ctx.beginPath(); ctx.moveTo(dx, hipY); ctx.lineTo(dx + 95, hipY + 4); ctx.lineTo(dx + 100, -8); ctx.stroke(); }
    ctx.strokeStyle = skin; ctx.lineWidth = 26; for (const dx of [-16, 16]) { ctx.beginPath(); ctx.moveTo(dx + 100, -60); ctx.lineTo(dx + 100, -12); ctx.stroke(); }
    ctx.fillStyle = o.shoe || "#F2F2F2"; for (const dx of [-16, 16]) { rr(dx + 84, -16, 48, 18, 8); ctx.fill(); }
  } else {
    for (const [dx, sg] of [[-14, 1], [14, -1]]) { const a = swing * sg, kx = Math.sin(a) * 85, fx = Math.sin(a) * 170;
      ctx.strokeStyle = pants; ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(dx, hipY); ctx.lineTo(dx + kx, hipY + 80); ctx.stroke();
      ctx.strokeStyle = skin; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(dx + kx, hipY + 80); ctx.lineTo(dx + fx * 0.6, -14); ctx.stroke();
      ctx.fillStyle = o.shoe || "#F2F2F2"; rr(dx + fx * 0.6 - 18, -20, 46, 20, 8); ctx.fill(); }
  }
  // torso
  ctx.fillStyle = shirt; rr(-46, shY, 92, hipY - shY + 14, [28, 28, 14, 14]); ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,.12)"; rr(10, shY + 6, 34, hipY - shY, [0, 22, 12, 0]); ctx.fill();
  if (o.towel) { ctx.fillStyle = "#9FDBF0"; rr(-50, shY - 10, 100, 34, 16); ctx.fill(); ctx.fillRect(18, shY, 26, 90); ctx.fillStyle = "rgba(255,255,255,.4)"; ctx.fillRect(22, shY + 10, 6, 70); }
  // arms
  ctx.strokeStyle = skin; ctx.lineWidth = 24;
  const armA = o.armL ?? (-swing * 0.9), armB = o.armR ?? (swing * 0.9);
  for (const [dx, a] of [[-48, armA], [48, armB]]) { const ex = dx + Math.sin(a) * 120 * (dx < 0 ? 1 : 1), ey = shY + 14 + Math.cos(a) * 120;
    ctx.beginPath(); ctx.moveTo(dx, shY + 16); ctx.lineTo(ex, ey); ctx.stroke(); }
  if (o.bottle) { const a = armB, ex = 48 + Math.sin(a) * 120, ey = shY + 14 + Math.cos(a) * 120; ctx.save(); ctx.translate(ex, ey); ctx.rotate(o.bottle);
    ctx.fillStyle = "rgba(170,225,255,.85)"; rr(-14, -60, 28, 74, 8); ctx.fill(); ctx.fillStyle = "#2F7FD8"; ctx.fillRect(-10, -72, 20, 12); ctx.fillStyle = "rgba(255,255,255,.6)"; ctx.fillRect(-8, -50, 5, 54); ctx.restore(); }
  // head
  const hy = shY - 50;
  ctx.fillStyle = skin; ctx.fillRect(-12, shY - 22, 24, 26);
  ctx.fillStyle = skin; circle(0, hy, 40); ctx.fill();
  ctx.fillStyle = hair;
  if (o.cap) { ctx.fillStyle = o.cap; ctx.beginPath(); ctx.arc(0, hy - 6, 42, Math.PI, 0); ctx.fill(); rr(10, hy - 14, 52, 12, 6); ctx.fill(); }
  else if (o.pony) { ctx.beginPath(); ctx.arc(0, hy - 6, 42, Math.PI * 0.95, Math.PI * 2.05); ctx.fill(); ctx.beginPath(); ctx.ellipse(-44, hy + 4 + Math.sin(t * 4) * 2, 16, 34, 0.4, 0, 7); ctx.fill(); }
  else { ctx.beginPath(); ctx.arc(0, hy - 6, 42, Math.PI, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = "#2A1A1A"; circle(12, hy + 2, 4); ctx.fill(); circle(28, hy + 2, 4); ctx.fill();
  if (o.sweat) { ctx.fillStyle = "rgba(160,220,255,.9)"; const p = (t * 1.2) % 1; ctx.beginPath(); ctx.ellipse(-30, hy + 10 + p * 40, 5, 8, 0, 0, 7); ctx.fill(); }
  ctx.restore();
}
function thermo(x, y, h, frac, col, glow = 0) {   // vertical thermometer, (x,y) = bulb centre
  ctx.save(); ctx.fillStyle = "rgba(255,255,255,.9)"; rr(x - 26, y - h, 52, h, 26); ctx.fill(); circle(x, y, 48); ctx.fill();
  ctx.fillStyle = "#2A1A1E"; rr(x - 14, y - h + 12, 28, h - 12, 14); ctx.fill();
  if (glow) { ctx.shadowColor = col; ctx.shadowBlur = 30 * glow; }
  ctx.fillStyle = col; const fh = (h - 30) * clamp(frac); rr(x - 14, y - fh - 10, 28, fh + 10, 14); ctx.fill(); circle(x, y, 36); ctx.fill();
  ctx.restore();
}
function clockFace(x, y, r, hours) {
  ctx.save(); ctx.fillStyle = "rgba(40,10,10,.35)"; circle(x + 8, y + 12, r + 18); ctx.fill();
  ctx.fillStyle = "#FF8A2A"; circle(x, y, r + 18); ctx.fill(); ctx.fillStyle = "#FFF8EC"; circle(x, y, r); ctx.fill();
  ctx.strokeStyle = "#4A2A2A"; for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, l = i % 5 ? 10 : 26; ctx.lineWidth = i % 5 ? 3 : 7; ctx.beginPath(); ctx.moveTo(x + Math.sin(a) * (r - 14), y - Math.cos(a) * (r - 14)); ctx.lineTo(x + Math.sin(a) * (r - 14 - l), y - Math.cos(a) * (r - 14 - l)); ctx.stroke(); }
  const ha = (hours % 12) / 12 * Math.PI * 2, ma = (hours % 1) * Math.PI * 2;
  ctx.lineCap = "round"; ctx.strokeStyle = "#2A1414"; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(ha) * r * 0.5, y - Math.cos(ha) * r * 0.5); ctx.stroke();
  ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(ma) * r * 0.78, y - Math.cos(ma) * r * 0.78); ctx.stroke();
  ctx.fillStyle = "#E8452E"; circle(x, y, 14); ctx.fill(); ctx.restore();
}
function phoneDev(x, y, w, h, t, state, tWarn, tOff) {   // state: lock | warn | off (with transition times)
  ctx.save(); ctx.fillStyle = "#16121A"; rr(x - w / 2, y - h / 2, w, h, 44); ctx.fill(); ctx.strokeStyle = "#4A4352"; ctx.lineWidth = 5; rr(x - w / 2, y - h / 2, w, h, 44); ctx.stroke();
  const sx = x - w / 2 + 14, sy = y - h / 2 + 14, sw = w - 28, sh = h - 28;
  ctx.save(); rr(sx, sy, sw, sh, 32); ctx.clip();
  const warn = t >= tWarn, off = t >= tOff;
  if (!warn) { ctx.fillStyle = vgrad(sy, sy + sh, [[0, "#3B6FD8"], [1, "#B04AD8"]]); ctx.fillRect(sx, sy, sw, sh); txt("15:12", x, sy + sh * 0.22, LG(110), "#FFFFFF"); txt("Samstag, 12. Juli", x, sy + sh * 0.32, OS(22, 500), "rgba(255,255,255,.85)"); }
  else { ctx.fillStyle = "#0B0B0E"; ctx.fillRect(sx, sy, sw, sh);
    const p = 0.75 + 0.25 * Math.sin(t * 8);
    thermo(x, sy + sh * 0.46, sh * 0.26, 0.92, "#FF6A1F", p);
    txt("TEMPERATUR", x, sy + sh * 0.62, LG(56), "#FFFFFF", { ls: 2 });
    txt("Gerät muss abkühlen", x, sy + sh * 0.7, OS(24, 500), "rgba(255,255,255,.75)"); }
  if (off) { const u = clamp((t - tOff) / 0.25); ctx.fillStyle = "#050507"; ctx.fillRect(sx, sy, sw, sh * 0.5 * u); ctx.fillRect(sx, sy + sh - sh * 0.5 * u, sw, sh * 0.5 * u);
    if (u < 1) { ctx.fillStyle = `rgba(255,255,255,${1 - u})`; ctx.fillRect(sx, y - 3, sw, 6); } }
  ctx.fillStyle = "rgba(255,255,255,.07)"; poly([[sx, sy], [sx + sw * 0.6, sy], [sx, sy + sh * 0.55]]); ctx.fill();
  ctx.restore(); ctx.fillStyle = "#000"; rr(x - 50, y - h / 2 + 24, 100, 26, 13); ctx.fill(); ctx.restore();
}
function wheel(x, y, r, heat, t) {
  ctx.save(); const col = mixc("#3A3438", "#FF5A1E", heat);
  if (heat > 0.05) { ctx.shadowColor = `rgba(255,80,30,${heat})`; ctx.shadowBlur = 60 * heat; }
  ctx.strokeStyle = col; ctx.lineWidth = r * 0.2; circle(x, y, r); ctx.stroke(); ctx.shadowBlur = 0;
  ctx.strokeStyle = mixc("#2A2528", "#C8341A", heat); ctx.lineWidth = r * 0.12;
  for (const a of [Math.PI / 2, Math.PI * 1.17, Math.PI * 1.83]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.9); ctx.stroke(); }
  ctx.fillStyle = mixc("#2A2528", "#B02A14", heat); circle(x, y, r * 0.3); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.12)"; circle(x - r * 0.08, y - r * 0.08, r * 0.18); ctx.fill();
  ctx.strokeStyle = `rgba(255,255,255,${0.15 + 0.2 * heat})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, r - r * 0.06, Math.PI * 1.1, Math.PI * 1.6); ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------- scenes
function sceneStreet(t, v) {
  const neighbor = v === "neighbor";
  sky("#E9733A", "#FFB061", "#FFE2A6", 960);
  sun(neighbor ? 850 : 240, neighbor ? 520 : 560, 72, t);
  ctx.fillStyle = "rgba(255,230,170,.35)"; ctx.fillRect(-400, 700, W + 800, 260);
  const cols = ["#E7B07A", "#D98B67", "#E2C08E", "#C98466"];
  if (!neighbor) {
    altbau(-60, 955, 330, 4, 118, cols[0], { cols: 2 }); altbau(290, 955, 300, 4, 112, cols[1], { cols: 2, chimney: false });
    altbau(610, 955, 300, 4, 120, cols[2], { cols: 2 }); altbau(930, 955, 260, 4, 116, cols[3], { cols: 2 });
  } else {
    altbau(-40, 955, 420, 4, 122, cols[1], { cols: 3, door: 1 }); altbau(400, 955, 330, 4, 116, cols[2], { cols: 2 }); altbau(750, 955, 380, 4, 120, cols[0], { cols: 3 });
  }
  sidewalk(955, 1000);
  tree(neighbor ? 1010 : 930, 975, 0.85, t);
  road(1014, t, 1);
  ctx.fillStyle = "#C9A083"; ctx.fillRect(-400, 1540, W + 800, 800); ctx.fillStyle = "#E2C3A6"; ctx.fillRect(-400, 1530, W + 800, 18);
  for (const bx of [120, 420, 720, 1020]) { ctx.fillStyle = "#6A4A3E"; rr(bx - 16, 1440, 32, 110, 10); ctx.fill(); ctx.fillStyle = "#E8C46A"; ctx.fillRect(bx - 16, 1460, 32, 12); }
  if (!neighbor) {
    const hot = on(t, K.auto - 0.1, 0.3);
    car(600, 1040, 1.05, t, { hot });
  } else {
    car(770, 1040, 0.95, t, {});
    const frozen = t >= K.fehler - 0.05; const tw = frozen ? K.fehler - 0.05 : t;
    const u = clamp((tw - K.l04 - 0.1) / (K.fehler - 0.05 - K.l04 - 0.1));
    person(lerp(230, 440, u), 985, 0.72, tw, { walk: tw * 9, shirt: "#F1F1F1", pants: "#B59B6B", skin: "#C98A62", cap: "#2F3E66", hair: "#2A1A12" });
  }
}
function sceneAsphalt(t) {
  ctx.fillStyle = vgrad(0, H, [[0, "#5A4650"], [1, "#2A1F27"]]); ctx.fillRect(-400, -400, W + 800, H + 800);
  for (const [x, y, s, c] of SPECK) { ctx.fillStyle = c > 0.55 ? "rgba(255,255,255,.08)" : "rgba(0,0,0,.2)"; ctx.fillRect(x, y, s * 1.6, s * 1.6); }
  ctx.save(); ctx.translate(540, 980); ctx.rotate(-0.18); ctx.fillStyle = "rgba(245,220,150,.8)"; ctx.fillRect(-900, 260, 1800, 70); ctx.restore();
  // glossy melted patches
  for (const [x, y, rx, ry] of [[540, 930, 330, 70], [200, 1320, 160, 40], [860, 640, 140, 34]]) { ctx.fillStyle = "rgba(15,8,12,.65)"; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(255,200,140,.18)"; ctx.beginPath(); ctx.ellipse(x - rx * 0.2, y - ry * 0.35, rx * 0.5, ry * 0.2, 0, 0, 7); ctx.fill(); }
  const lift = eio((t - K.asphalt + 0.1) / 1.1), sy = lerp(905, 700, lift);
  // tar strands between sole and road
  for (let i = 0; i < 7; i++) { const x = 540 + (i - 3) * 50 + hash(i) * 10, wTop = 22 + rnd(i) * 10, neck = Math.max(3, wTop * (1 - lift * 0.85));
    const y0 = sy + 12, y1 = 925, ym = (y0 + y1) / 2, sag = Math.sin(t * 3 + i) * 4;
    ctx.fillStyle = "#1A1116"; ctx.beginPath(); ctx.moveTo(x - wTop, y0); ctx.quadraticCurveTo(x - neck + sag, ym, x - wTop * 1.3, y1); ctx.lineTo(x + wTop * 1.3, y1); ctx.quadraticCurveTo(x + neck + sag, ym, x + wTop, y0); ctx.fill();
    ctx.strokeStyle = "rgba(255,190,140,.35)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - wTop * 0.4, y0 + 4); ctx.quadraticCurveTo(x - neck * 0.3 + sag, ym, x - wTop * 0.6, y1 - 6); ctx.stroke(); }
  // sneaker + leg
  ctx.save(); ctx.translate(540, sy);
  ctx.fillStyle = "#3B5B8C"; rr(-175, -760, 170, 640, 40); ctx.fill(); ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.fillRect(-60, -760, 50, 640); ctx.fillStyle = "#2E4A74"; rr(-182, -190, 184, 50, 12); ctx.fill(); ctx.fillStyle = "#FFFFFF"; rr(-160, -150, 140, 40, 14); ctx.fill();
  ctx.fillStyle = "#FF7A2A"; ctx.beginPath(); ctx.moveTo(-200, 0); ctx.lineTo(-200, -120); ctx.quadraticCurveTo(-180, -170, -110, -160); ctx.quadraticCurveTo(-10, -130, 120, -80); ctx.quadraticCurveTo(200, -60, 210, -20); ctx.lineTo(210, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#1F2A44"; ctx.beginPath(); ctx.moveTo(-60, -140); ctx.quadraticCurveTo(40, -110, 130, -66); ctx.lineTo(110, -50); ctx.quadraticCurveTo(20, -90, -70, -110); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 6; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-40 + k * 36, -132 + k * 16); ctx.lineTo(-20 + k * 36, -112 + k * 16); ctx.stroke(); }
  ctx.fillStyle = "#F4F1EA"; rr(-215, -10, 440, 34, 14); ctx.fill(); ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.fillRect(-215, 14, 440, 10);
  ctx.fillStyle = "#1A1116"; for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.ellipse(-190 + k * 50, 26, 16, 7 + 5 * lift, 0, 0, 7); ctx.fill(); }
  ctx.restore();
  heatWaves(120, 1500, 840, 900, t, 1.2);
}
function scenePhone(t) {
  ctx.fillStyle = vgrad(0, H, [[0, "#F08A3E"], [0.5, "#C8563A"], [1, "#4A2430"]]); ctx.fillRect(-400, -400, W + 800, H + 800);
  ctx.save(); ctx.globalCompositeOperation = "screen"; const r = rng(31);
  for (let i = 0; i < 22; i++) { const x = r() * W, y = r() * H * 0.8, rad = 40 + r() * 110; const g = ctx.createRadialGradient(x, y, 0, x, y, rad); g.addColorStop(0, "rgba(255,220,160,.22)"); g.addColorStop(1, "rgba(255,220,160,0)"); ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); }
  ctx.restore();
  const wob = Math.sin(t * 2.2) * 6;
  ctx.save(); ctx.translate(0, wob);
  // hand behind phone
  ctx.fillStyle = "#E3A882"; ctx.beginPath(); ctx.ellipse(640, 1060, 210, 170, -0.3, 0, 7); ctx.fill(); rr(560, 1080, 300, 700, 120); ctx.fill();
  phoneDev(540, 720, 340, 680, t, null, K.handys + 0.15, K.ab1 + 0.02);
  ctx.fillStyle = "#E9B48E"; rr(360, 760, 70, 190, 35); ctx.fill(); rr(650, 860, 90, 60, 30); ctx.fill(); rr(650, 930, 95, 60, 30); ctx.fill(); rr(645, 1000, 90, 58, 29); ctx.fill();
  ctx.restore();
}
function sceneRails(t) {
  const VY = 760;
  sky("#E66A35", "#FFA654", "#FFE0A0", VY);
  sun(820, 420, 60, t, 0.9);
  ctx.fillStyle = "#D9A85A"; ctx.fillRect(-400, VY, W + 800, H - VY + 400);
  ctx.fillStyle = "#6B5040"; for (let i = 0; i < 26; i++) { const x = i * 46 - 30, h = 20 + rnd(i) * 50; ctx.beginPath(); ctx.ellipse(x, VY, 30, h, 0, Math.PI, 0); ctx.fill(); }
  const r = rng(12); ctx.strokeStyle = "rgba(150,110,50,.6)"; ctx.lineWidth = 3;
  for (let i = 0; i < 260; i++) { const x = r() * W, y = VY + Math.pow(r(), 1.7) * (H - VY), l = 6 + (y - VY) * 0.05; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + hash(i) * 4, y - l); ctx.stroke(); }
  const A = 430 * eio((t - K.gleise + 0.05) / 1.2) + 12 * Math.sin(t * 13) * on(t, K.gleise, 0.4) * (1 - on(t, K.gleise + 1.3, 0.4));
  const P = (z, side) => { const y = VY + 1160 / z, half = 300 / z, D = A * Math.exp(-Math.pow((z - 3.0) / 1.0, 2)); return [540 + D / z + side * half, y]; };
  // ballast bed
  const L = [], R = []; for (let z = 1; z <= 40; z *= 1.04) { L.push(P(z, -1.75)); R.push(P(z, 1.75)); }
  ctx.fillStyle = "#8D7B6E"; poly([...L, ...R.reverse()]); ctx.fill();
  for (let z = 1; z < 40; z += 0.33 * Math.max(1, z * 0.25)) { const [lx, ly] = P(z, -1.4), [rx2] = P(z, 1.4), th = 34 / z;
    ctx.fillStyle = "#6B4A36"; ctx.fillRect(lx, ly - th / 2, rx2 - lx, th); ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.fillRect(lx, ly + th * 0.2, rx2 - lx, th * 0.3); }
  for (const sd of [-1, 1]) { ctx.lineCap = "round";
    for (const [lw, col, dx] of [[40, "#3E363C", 0], [16, "#E4DDE2", -6]]) { ctx.strokeStyle = col;
      for (let z = 1; z <= 40; z *= 1.04) { const [x0, y0] = P(z, sd), [x1, y1] = P(z * 1.04, sd); ctx.lineWidth = Math.max(1, lw / z); ctx.beginPath(); ctx.moveTo(x0 + dx / z, y0 - 4 / z); ctx.lineTo(x1 + dx / (z * 1.04), y1 - 4 / z); ctx.stroke(); } } }
  if (t > K.verbiegen - 0.2) { const a = on(t, K.verbiegen - 0.2, 0.3), [kx, ky] = P(3.0, 0); ctx.save(); ctx.globalAlpha = a * (0.6 + 0.4 * Math.sin(t * 14)); ctx.strokeStyle = "#FF3B30"; ctx.lineWidth = 7; ctx.setLineDash([16, 12]); ctx.beginPath(); ctx.ellipse(kx, ky, 230, 120, 0, 0, 7); ctx.stroke(); ctx.restore(); }
  heatWaves(0, VY + 300, W, 600, t, 1.4);
}
function sceneBuilding(t) {
  sky("#E46E38", "#FFAE5E", "#FFE1A4", 1100);
  sun(150, 470, 64, t, 0.9);
  altbau(-300, 1100, 440, 5, 140, "#C98466", { cols: 3 }); altbau(920, 1100, 420, 5, 136, "#E2C08E", { cols: 3 });
  altbau(170, 1100, 740, 5, 140, "#E7B07A", { cols: 4, door: 1, win: (i) => i === 2 ? { roll: 0.92, glow: on(t, K.sache - 0.1, 0.3) * (0.6 + 0.4 * Math.sin(t * 8)), glowCol: "#FFD23F" } : { roll: i % 3 === 0 ? 0.4 : 0 } });
  sidewalk(1100, 1150); road(1164, t, 0.6);
  if (t > K.sache - 0.1) { const a = backOut((t - K.sache + 0.1) / 0.4), x = 632 - 125, y = 395; ctx.save(); ctx.translate(x, y); ctx.scale(a, a);
    ctx.fillStyle = "#FFD23F"; circle(0, 0, 50); ctx.fill(); poly([[-24, 36], [-50, 70], [4, 46]]); ctx.fill(); txt("?", 0, 4, LG(80), "#2A1414"); ctx.restore(); }
}
function sceneClock(t) {
  const h = clamp((t - K.l03) / (K.v60 - K.l03 + 0.3));
  sky(mixc("#F4A35B", "#B8262A", h), mixc("#FFC97A", "#F0642E", h), mixc("#FFEDBE", "#FFA25A", h), 1120);
  const hrs = t < K.mittags - 0.25 ? 8 : t < K.drei - 0.2 ? lerp(8, 12, eio((t - K.mittags + 0.25) / 0.7)) : lerp(12, 15, eio((t - K.drei + 0.2) / 0.6));
  const sa = Math.PI * lerp(1.08, 1.92, (hrs - 7) / 9); sun(540 + Math.cos(sa) * 560, 1150 + Math.sin(sa) * 640, 66, t);
  const r = rng(44); let x = -40;
  while (x < W + 40) { const w = 70 + r() * 110, hh = 160 + r() * 330; ctx.fillStyle = mixc("#7A3A48", "#4A1A2A", h); ctx.fillRect(x, 1120 - hh, w, hh);
    ctx.fillStyle = "rgba(255,200,120,.25)"; for (let yy = 1120 - hh + 20; yy < 1100; yy += 34) for (let xx = x + 12; xx < x + w - 14; xx += 26) if (r() > 0.55) ctx.fillRect(xx, yy, 12, 16);
    x += w + 6; }
  ctx.fillStyle = "#3A1820"; ctx.fillRect(-400, 1120, W + 800, H);
  clockFace(540, 680, 190, hrs);
  const lab = hrs < 9 ? "08:00" : hrs < 12.5 ? (hrs > 11.9 ? "12:00" : "··:··") : hrs > 14.9 ? "15:00" : "··:··";
  ctx.fillStyle = "rgba(30,10,10,.75)"; rr(430, 920, 220, 80, 40); ctx.fill(); txt(lab, 540, 962, LG(64), "#FFFFFF", { ls: 3 });
  heatWaves(0, 1100, W, 500, t, 1.0);
}
function card(t, title) {
  ctx.fillStyle = "#1A0F12"; ctx.fillRect(-400, -400, W + 800, H + 800);
  const g = ctx.createRadialGradient(540, 760, 50, 540, 760, 900); g.addColorStop(0, "rgba(140,50,30,.55)"); g.addColorStop(1, "rgba(140,50,30,0)"); ctx.fillStyle = g; ctx.fillRect(-400, -400, W + 800, H + 800);
  txt(title, 540, 455, LG(74), "#FFFFFF", { ls: 4 });
  ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.fillRect(470, 500, 140, 3);
  txt("bei 60 °C draußen · vereinfachte Darstellung", 540, 1010, OS(22, 400), "rgba(255,255,255,.42)");
}
function sceneCardCar(t) {
  card(t, "IM AUTO");
  ctx.save(); ctx.translate(540, 560); ctx.scale(0.42, 0.42); car(0, 0, 1, t, { hot: 0.6 }); ctx.restore();
  const v = lerp(35, 74, eio((t - K.siebzig + 0.5) / 0.8));
  thermo(400, 930, 330, v / 90, "#FF4A2A", 0.8);
  ctx.fillStyle = "rgba(255,255,255,.55)"; for (let k = 0; k <= 80; k += 20) { const y = 930 - 30 - (330 - 30) * k / 90; ctx.fillRect(330, y, 26, 4); txt(String(k), 300, y + 2, OS(24, 500), "rgba(255,255,255,.6)", { align: "right" }); }
  const a = on(t, K.siebzig - 0.1, 0.25);
  txt(`${Math.round(v)}`, 660, 760, LG(220), "#FFFFFF", { alpha: a, glow: "#FF3B1F", glowR: 50 }); txt("°C", 800, 700, LG(80), "#FFB08A", { alpha: a });
}
function sceneCardWheel(t) {
  card(t, "LENKRAD");
  const heat = eio((t - K.lenkrad + 0.2) / 0.6);
  wheel(540, 740, 210, heat, t);
  heatWaves(330, 560, 420, 300, t, heat * 1.5, "255,160,90");
  // hand reaching then jerking back
  const reach = eio((t - K.lenkrad) / 0.35), back = eio((t - K.brannte) / 0.18);
  const hx = lerp(1100, 760, reach) + back * 300, hy = lerp(1080, 900, reach) + back * 120;
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(-0.6); ctx.fillStyle = "#E9B48E"; rr(-60, -50, 260, 100, 50); ctx.fill(); rr(-110, -48, 90, 34, 17); ctx.fill(); rr(-115, -10, 95, 32, 16); ctx.fill(); rr(-105, 24, 85, 30, 15); ctx.fill(); ctx.restore();
  if (t > K.brannte - 0.05 && t < K.brannte + 0.8) { const u = (t - K.brannte + 0.05) / 0.85; ctx.save(); ctx.globalAlpha = 1 - u; for (let i = 0; i < 18; i++) { const a = hash(i) * 1.2 - 0.6, d = 60 + u * 300 * rnd(i + 3); ctx.fillStyle = i % 2 ? "#FFD23F" : "#FF6A1F"; circle(760 + Math.cos(a) * d, 780 - Math.abs(Math.sin(a)) * d - u * 80, 6); ctx.fill(); } ctx.restore(); }
}
function sceneCardPhone(t) {
  card(t, "HANDY");
  ctx.fillStyle = "#2A2228"; rr(470, 1000, 140, 40, 12); ctx.fill(); ctx.fillRect(525, 960, 30, 60);
  phoneDev(540, 735, 300, 520, t, null, K.handy - 0.3, K.ab2 + 0.02);
  heatWaves(380, 560, 320, 300, t, 1, "255,170,100");
}
function scenePOV(t) {
  const VY = 640;
  ctx.fillStyle = vgrad(0, VY, [[0, "#FFFDF2"], [1, "#FFE0A8"]]); ctx.fillRect(-400, -400, W + 800, VY + 400);
  ctx.fillStyle = "#E8C9A8"; ctx.fillRect(-400, VY, W + 800, 500);
  ctx.fillStyle = "#C9AFA6"; poly([[505, VY], [575, VY], [1500, 1100], [-420, 1100]]); ctx.fill();
  ctx.fillStyle = "rgba(255,250,235,.9)"; for (let i = 0; i < 6; i++) { const z0 = 1 + i * 1.3, z1 = z0 + 0.6; const y0 = VY + 460 / z0, y1 = VY + 460 / z1; poly([[540 - 14 / z0, y0], [540 + 14 / z0, y0], [540 + 14 / z1, y1], [540 - 14 / z1, y1]]); ctx.fill(); }
  for (const sd of [-1, 1]) for (let i = 0; i < 5; i++) { const z0 = 1 + i * 1.1, z1 = z0 + 0.9, x0 = 540 + sd * 900 / z0, x1 = 540 + sd * 900 / z1, h0 = 900 / z0, h1 = 900 / z1;
    ctx.fillStyle = ["#F3D2AE", "#EFC39C", "#F6DDBC", "#EAB896", "#F1CFA8"][i]; poly([[x0, VY + 300 / z0], [x1, VY + 300 / z1], [x1, VY + 300 / z1 - h1], [x0, VY + 300 / z0 - h0]]); ctx.fill();
    ctx.fillStyle = "rgba(120,70,60,.25)"; for (let k = 0; k < 3; k++) { const yy0 = VY + 300 / z0 - h0 * (0.25 + k * 0.25), yy1 = VY + 300 / z1 - h1 * (0.25 + k * 0.25); poly([[lerp(x0, x1, 0.2), lerp(yy0, yy1, 0.2)], [lerp(x0, x1, 0.45), lerp(yy0, yy1, 0.45)], [lerp(x0, x1, 0.45), lerp(yy0, yy1, 0.45) + 40 / lerp(z0, z1, 0.45)], [lerp(x0, x1, 0.2), lerp(yy0, yy1, 0.2) + 40 / lerp(z0, z1, 0.2)]]); ctx.fill(); } }
  ctx.save(); ctx.globalCompositeOperation = "screen"; const g = ctx.createRadialGradient(540, 420, 40, 540, 420, 700); g.addColorStop(0, "rgba(255,255,240,.9)"); g.addColorStop(1, "rgba(255,255,240,0)"); ctx.fillStyle = g; ctx.fillRect(-400, -400, W + 800, 1500); ctx.restore();
  ctx.fillStyle = "#1E1418"; ctx.fillRect(-400, -400, W + 800, 640);
  ctx.beginPath(); ctx.moveTo(-400, 180); ctx.quadraticCurveTo(540, 300, W + 400, 180); ctx.lineTo(W + 400, -400); ctx.lineTo(-400, -400); ctx.fill();
  ctx.fillStyle = vgrad(180, 330, [[0, "#1E1418"], [1, "#2E2228"]]); ctx.beginPath(); ctx.moveTo(-400, 180); ctx.quadraticCurveTo(540, 330, W + 400, 180); ctx.lineTo(W + 400, 150); ctx.quadraticCurveTo(540, 280, -400, 150); ctx.fill();
  poly([[-400, 180], [110, 250], [-60, 1060], [-400, 1060]]); ctx.fill(); poly([[W + 400, 180], [970, 250], [1140, 1060], [W + 400, 1060]]); ctx.fill();
  ctx.fillStyle = "#2E2228"; rr(430, 260, 220, 74, 22); ctx.fill(); ctx.fillStyle = "#8A7880"; rr(444, 272, 192, 50, 14); ctx.fill();
  ctx.fillStyle = vgrad(940, 1300, [[0, "#3E2E34"], [1, "#1A1216"]]); ctx.beginPath(); ctx.moveTo(-400, 1000); ctx.quadraticCurveTo(540, 900, W + 400, 1000); ctx.lineTo(W + 400, H + 400); ctx.lineTo(-400, H + 400); ctx.fill();
  ctx.fillStyle = "rgba(255,220,180,.18)"; ctx.beginPath(); ctx.moveTo(-400, 1000); ctx.quadraticCurveTo(540, 900, W + 400, 1000); ctx.lineTo(W + 400, 1012); ctx.quadraticCurveTo(540, 914, -400, 1012); ctx.fill();
  ctx.fillStyle = "#120C0F"; rr(380, 1010, 320, 70, 18); ctx.fill(); txt("72°", 540, 1046, LG(54), "#FF5A2A", { glow: "#FF3A1A", glowR: 20 });
  wheel(540, 1360, 360, 0.3, t);
  heatWaves(100, 960, 880, 520, t, 1.6);
}
function bodyShape(cx, cy, s) {
  ctx.beginPath(); ctx.arc(cx, cy - 230 * s, 62 * s, 0, 7);
  ctx.roundRect(cx - 88 * s, cy - 160 * s, 176 * s, 250 * s, 50 * s);
  ctx.roundRect(cx - 138 * s, cy - 150 * s, 44 * s, 230 * s, 22 * s); ctx.roundRect(cx + 94 * s, cy - 150 * s, 44 * s, 230 * s, 22 * s);
  ctx.roundRect(cx - 78 * s, cy + 60 * s, 66 * s, 250 * s, 30 * s); ctx.roundRect(cx + 12 * s, cy + 60 * s, 66 * s, 250 * s, 30 * s);
}
function sceneBody(t) {
  card(t, "DEIN KÖRPER");
  const heat = eio((t - K.heizt) / 0.9);
  const cx = 540, cy = 800, s = 0.78;
  // air particles: drift around, then stream inward
  for (let i = 0; i < 70; i++) { const a0 = rnd(i) * 6.283, ph = (t * 0.25 + rnd(i + 99)) % 1;
    const rOut = 260 + ph * 260, rIn = 470 - ph * 300, rad = lerp(rOut, rIn, heat), a = a0 + t * 0.2 * (1 - heat);
    const x = cx + Math.cos(a) * rad, y = cy + Math.sin(a) * rad * 1.15; ctx.fillStyle = heat > 0.2 ? `rgba(255,${120 - 60 * heat},40,${0.8})` : "rgba(255,200,140,.55)"; circle(x, y, 7); ctx.fill(); }
  if (heat > 0.02) { for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + 0.3, ph = (t * 1.3 + i * 0.1) % 1, rad = lerp(470, 250, ph);
    ctx.save(); ctx.globalAlpha = heat * Math.sin(ph * Math.PI); ctx.translate(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad * 1.1); ctx.rotate(a + Math.PI); ctx.fillStyle = "#FF4A2A";
    poly([[30, 0], [-12, -24], [-2, 0], [-12, 24]]); ctx.fill(); ctx.restore(); } }
  ctx.save(); ctx.shadowColor = heat > 0.1 ? "rgba(255,70,30,.9)" : "rgba(90,220,255,.6)"; ctx.shadowBlur = 40;
  bodyShape(cx, cy, s); ctx.fillStyle = mixc("#2FA7B5", "#E2401F", heat); ctx.fill(); ctx.restore();
  bodyShape(cx, cy, s); ctx.save(); ctx.clip(); const g = ctx.createLinearGradient(cx - 150, 0, cx + 150, 0); g.addColorStop(0, "rgba(255,255,255,.15)"); g.addColorStop(0.5, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(0,0,0,.2)"); ctx.fillStyle = g; ctx.fillRect(cx - 200, cy - 320, 400, 640); ctx.restore();
  txt("37 °C", cx, cy - 40, LG(66), "#FFFFFF", { stroke: 8, strokeColor: "rgba(0,0,0,.35)" });
  const a1 = on(t, K.luft - 0.1, 0.3), a2 = on(t, K.koerper - 0.1, 0.3);
  if (a1 > 0) { ctx.save(); ctx.globalAlpha = a1; ctx.fillStyle = "rgba(255,90,40,.18)"; rr(150, 515, 230, 70, 35); ctx.fill(); ctx.strokeStyle = "#FF7A3A"; ctx.lineWidth = 3; rr(150, 515, 230, 70, 35); ctx.stroke(); txt("LUFT 60°", 265, 552, LG(50), "#FFB08A", { ls: 2 }); ctx.restore(); }
  if (a2 > 0) { ctx.save(); ctx.globalAlpha = a2; ctx.fillStyle = "rgba(60,200,220,.16)"; rr(700, 515, 230, 70, 35); ctx.fill(); ctx.strokeStyle = "#5CE1FF"; ctx.lineWidth = 3; rr(700, 515, 230, 70, 35); ctx.stroke(); txt("KÖRPER 37°", 815, 552, LG(50), "#AEEFFF", { ls: 2 }); ctx.restore();
    txt(">", 540, 548, LG(90), "#FFD23F", { alpha: a2 }); }
}
function sceneFacade(t) {
  sky("#E46E38", "#FFAE5E", "#FFE1A4", 1250);
  sun(980, 440, 60, t, 0.8);
  sidewalk(1250, 1300); road(1314, t, 0.5);
  const opens = [0, 1, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  altbau(90, 1250, 900, 4, 205, "#E2B07E", { cols: 4, chimney: false, win: (i) => {
    if (i === 2) return { roll: 1, glow: on(t, K.kein - 0.1, 0.3) * (0.8 + 0.2 * Math.sin(t * 8)) };
    const k = opens.indexOf(i), u = on(t, K.anders - 0.15 + k * 0.1, 0.35); return { open: u, curtain: u > 0 ? t * 2 + i : 0 }; } });
  // hot air pouring into the open windows
  ctx.save(); for (let i = 0; i < 12; i++) { if (i === 2) continue; const r = Math.floor(i / 4), c = i % 4, wx = 90 + (c + 0.5) * 225, wy = 1250 - 4 * 205 + r * 205 + 205 * 0.48;
    const u = on(t, K.anders - 0.15 + opens.indexOf(i) * 0.1, 0.35); if (u <= 0) continue;
    for (let k = 0; k < 2; k++) { const ph = (t * 1.1 + k * 0.5 + rnd(i) * 0.3) % 1, d = lerp(150, 10, ph), side = c < 2 ? -1 : 1;
      ctx.globalAlpha = u * Math.sin(ph * Math.PI) * 0.9; ctx.fillStyle = "#FF5A2A"; ctx.save(); ctx.translate(wx + side * d * 0.8, wy - d * 0.5); ctx.rotate(side > 0 ? Math.PI + 0.5 : -0.5);
      poly([[26, 0], [-10, -20], [-2, 0], [-10, 20]]); ctx.fill(); ctx.restore(); } }
  ctx.restore();
  if (t > K.kein - 0.05) { const a = backOut((t - K.kein + 0.05) / 0.4), x = 90 + 2.5 * 225 + 70, y = 1250 - 4 * 205 + 20; ctx.save(); ctx.translate(x, y); ctx.scale(a, a); ctx.fillStyle = "#2FD27A"; circle(0, 0, 40); ctx.fill(); ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 10; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-17, 2); ctx.lineTo(-4, 15); ctx.lineTo(19, -12); ctx.stroke(); ctx.restore(); }
}
function sceneWindow(t) {
  const c = eio((t - K.rollos + 0.05) / 0.9), dim = 0.55 * c;
  ctx.fillStyle = "#E7C7A0"; ctx.fillRect(-400, -400, W + 800, H + 800);
  ctx.strokeStyle = "rgba(170,120,80,.18)"; ctx.lineWidth = 3; for (let x = -40; x < W + 40; x += 60) { ctx.beginPath(); ctx.moveTo(x, -400); ctx.lineTo(x, H); ctx.stroke(); }
  ctx.fillStyle = "#B88A66"; ctx.fillRect(-400, 1160, W + 800, H); ctx.fillStyle = "#8F6548"; ctx.fillRect(-400, 1150, W + 800, 16);
  const X = 250, Y = 360, WW = 480, HH = 640;
  // outside view
  ctx.save(); ctx.beginPath(); ctx.rect(X, Y, WW, HH); ctx.clip(); sky("#E46E38", "#FFAE5E", "#FFE1A4", Y + HH); sun(X + 330, Y + 160, 50, t, 1.1);
  ctx.fillStyle = "#B56A50"; for (let i = 0; i < 6; i++) { const bx = X + i * 90 - 20, bh = 120 + rnd(i) * 140; ctx.fillRect(bx, Y + HH - bh, 84, bh); } ctx.restore();
  // light shafts on the floor
  ctx.save(); ctx.globalCompositeOperation = "screen"; ctx.globalAlpha = 0.5 * (1 - c * 0.92);
  ctx.fillStyle = vgrad(Y, H, [[0, "rgba(255,220,150,.9)"], [1, "rgba(255,220,150,0)"]]); poly([[X, Y + HH], [X + WW, Y + HH], [X + WW + 260, H], [X - 120, H]]); ctx.fill(); ctx.restore();
  // shutter slats
  const sh = HH * c; ctx.fillStyle = "#B88456"; ctx.fillRect(X, Y, WW, sh); ctx.strokeStyle = "rgba(70,35,20,.6)"; ctx.lineWidth = 3; for (let yy = Y + 22; yy < Y + sh; yy += 26) { ctx.beginPath(); ctx.moveTo(X, yy); ctx.lineTo(X + WW, yy); ctx.stroke(); }
  ctx.fillStyle = "rgba(255,230,180,.6)"; for (let yy = Y + 26; yy < Y + sh; yy += 26) ctx.fillRect(X, yy, WW, 2);
  ctx.fillStyle = "#7A5236"; ctx.fillRect(X - 30, Y - 50, WW + 60, 50);
  // frame
  ctx.strokeStyle = "#F7EFE4"; ctx.lineWidth = 26; ctx.strokeRect(X, Y, WW, HH); ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(X + WW / 2, Y); ctx.lineTo(X + WW / 2, Y + HH); ctx.stroke();
  ctx.fillStyle = "#F7EFE4"; ctx.fillRect(X - 50, Y + HH, WW + 100, 30);
  const hz = eio((t - K.fzu) / 0.3); ctx.save(); ctx.translate(X + WW / 2 + 22, Y + HH * 0.5); ctx.rotate(lerp(Math.PI / 2, 0, hz)); ctx.fillStyle = "#C9C3BA"; rr(-8, -8, 60, 16, 8); ctx.fill(); ctx.restore();
  // plant
  ctx.fillStyle = "#B4502E"; poly([[X + 60, Y + HH - 70], [X + 140, Y + HH - 70], [X + 128, Y + HH], [X + 72, Y + HH]]); ctx.fill();
  ctx.strokeStyle = "#6E8A3A"; ctx.lineWidth = 8; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(X + 100, Y + HH - 70); ctx.quadraticCurveTo(X + 60 + k * 20, Y + HH - 150, X + 40 + k * 30, Y + HH - 110 + (k % 2) * 30); ctx.stroke(); }
  // strap and Lena pulling it
  const sx = X + WW + 42; ctx.fillStyle = "#6A5A4A"; ctx.fillRect(sx - 6, Y - 10, 12, 640);
  person(sx + 112, 1240, 1.05, t, { pony: true, armL: -(Math.PI - lerp(0.55, 1.25, c)), armR: 0.2, sweat: c < 0.5 });
  // wall thermometer
  const tv = lerp(39, 33, eio((t - K.rollos) / 2.0)); ctx.save(); ctx.translate(130, 800); thermo(0, 0, 220, tv / 50, tv > 36 ? "#FF5A2A" : "#FFA23A"); ctx.restore(); txt(`${Math.round(tv)}°`, 130, 520, LG(56), "#4A2A1E");
  if (dim > 0) { ctx.fillStyle = `rgba(30,40,70,${dim * 0.6})`; ctx.fillRect(-400, -400, W + 800, H + 800); }
}
const FLOORS = [   // cut-away building: y top, y bottom, temp, name
  [330, 520, 48, "DACH"], [520, 700, 41, "3. OG"], [700, 880, 36, "2. OG"], [880, 1060, 31, "1. OG"], [1060, 1240, 28, "EG"], [1290, 1480, 24, "KELLER"]];
function tempCol(T) { const u = clamp((T - 24) / 24); return u < 0.5 ? mixc("#4FB3D9", "#F2C46A", u * 2) : mixc("#F2C46A", "#D9302A", (u - 0.5) * 2); }
function stairPath() { const pts = []; for (let f = 0; f < 5; f++) { const yb = FLOORS[f][1], yn = (f < 4 ? FLOORS[f + 1][1] : FLOORS[5][1]); const left = f % 2 === 0; pts.push([left ? 600 : 300, yb], [left ? 300 : 600, yb], [left ? 260 : 640, yb], [left ? 360 : 540, yn]); } return pts; }
const STAIRS = stairPath();
function along(pts, u) { let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; } let d = u * L; for (let i = 0; i < seg.length; i++) { if (d <= seg[i]) { const k = d / seg[i]; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k), pts[i + 1][0] < pts[i][0]]; } d -= seg[i]; } const e = pts[pts.length - 1]; return [e[0], e[1], false]; }
function sceneCutaway(t) {
  sky("#E46E38", "#FFAE5E", "#FFE1A4", 1240); sun(900, 160, 60, t, 0.9);
  for (let i = 0; i < 6; i++) { const ph = (t * 1.2 + i / 6) % 1, x = 260 + i * 110; ctx.save(); ctx.globalAlpha = Math.sin(ph * Math.PI) * 0.8; ctx.fillStyle = "#FF5A2A"; ctx.translate(x + 60 * (1 - ph), 120 + ph * 160); ctx.rotate(Math.PI / 2 + 0.35); poly([[24, 0], [-10, -18], [-2, 0], [-10, 18]]); ctx.fill(); ctx.restore(); }
  ctx.fillStyle = "#7A4A2E"; ctx.fillRect(-400, 1240, W + 800, 2400); ctx.fillStyle = "#6B9A4A"; ctx.fillRect(-400, 1232, W + 800, 18);
  for (let i = 0; i < 80; i++) { ctx.fillStyle = "rgba(0,0,0,.12)"; circle(rnd(i) * W, 1270 + rnd(i + 7) * 500, 4 + rnd(i + 3) * 8); ctx.fill(); }
  ctx.fillStyle = "#8A3F31"; poly([[170, 330], [910, 330], [540, 170]]); ctx.fill();
  for (let f = 0; f < 6; f++) { const [y0, y1, T, nm] = FLOORS[f]; ctx.fillStyle = tempCol(T); ctx.fillRect(200, y0, 680, y1 - y0); ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.fillRect(200, y0, 680, 24);
    ctx.fillStyle = "#5A3A30"; ctx.fillRect(190, y1 - 4, 700, 18); ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.font = OS(26, 600); ctx.textAlign = "left"; ctx.fillText(nm, 225, y0 + 42); }
  ctx.fillStyle = "#5A3A30"; ctx.fillRect(184, 330, 18, 1160); ctx.fillRect(878, 330, 18, 1160);
  ctx.strokeStyle = "rgba(60,30,20,.7)"; ctx.lineWidth = 10; ctx.beginPath(); for (let i = 0; i < STAIRS.length; i += 4) { const a = STAIRS[i + 2], b = STAIRS[i + 3]; ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); } ctx.stroke();
  for (let f = 0; f < 6; f++) { const [y0, y1, T] = FLOORS[f], big = f === 0 ? K.v48 : f === 5 ? K.v24 : null;
    const a0 = on(t, K.l10 + 0.2 + f * 0.12, 0.3), pop = big ? backOut((t - big + 0.05) / 0.45) : 0, sc = 1 + (big && t > big - 0.05 ? 0.45 * clamp(pop) : 0);
    ctx.save(); ctx.globalAlpha = a0; ctx.translate(760, (y0 + y1) / 2 + 10); ctx.scale(sc, sc); ctx.fillStyle = "rgba(20,10,10,.6)"; rr(-90, -40, 180, 80, 40); ctx.fill();
    txt(`${T} °C`, 0, 2, LG(60), T <= 24 ? "#AEEFFF" : T >= 48 ? "#FFB08A" : "#FFFFFF"); ctx.restore(); }
  const p = eio((t - K.keller1 + 0.2) / (K.keller2 - K.keller1 + 0.3)), [lx, ly, flip] = along(STAIRS, p);
  person(lx, ly - 2, 0.42, t, { pony: true, walk: p > 0 && p < 1 ? t * 10 : null, flip, sweat: p < 0.6 });
}
function sceneCellar(t) {
  const lightsOut = t > K.l12 - 0.1;
  let I = 1; if (t > K.aus - 0.3) { const d = t - K.aus + 0.3; I = d < 0.6 ? ([1, 0.2, 0.9, 0.1, 0.7, 0, 0.4, 0][Math.floor(d * 13)] ?? 0) : 0; }
  ctx.fillStyle = "#6F5A52"; ctx.fillRect(-400, -400, W + 800, 1500);
  for (let r = 0; r < 26; r++) for (let c = -2; c < 14; c++) { const x = c * 110 + (r % 2) * 55, y = 300 + r * 44 - 400; ctx.fillStyle = ["#8A6E62", "#7C6156", "#94766A", "#745A50"][(r * 7 + c * 3 & 7) % 4]; ctx.fillRect(x + 3, y + 3, 104, 38); }
  ctx.fillStyle = "#3E302C"; for (let x = -100; x < W + 100; x += 260) ctx.fillRect(x, -400, 50, 700);
  ctx.fillStyle = "#4A3A36"; ctx.fillRect(-400, 1080, W + 800, H); ctx.fillStyle = "#5A4A44"; ctx.fillRect(-400, 1080, W + 800, 14);
  // high window with light shaft
  ctx.fillStyle = "#FFE7B0"; ctx.fillRect(700, 330, 220, 90); ctx.strokeStyle = "#3A2A26"; ctx.lineWidth = 10; ctx.strokeRect(700, 330, 220, 90); ctx.beginPath(); ctx.moveTo(810, 330); ctx.lineTo(810, 420); ctx.stroke();
  // shelf with bottles
  ctx.fillStyle = "#5A3E2E"; for (const y of [600, 780, 960]) ctx.fillRect(110, y, 250, 16); ctx.fillRect(110, 560, 14, 420); ctx.fillRect(346, 560, 14, 420);
  for (let k = 0; k < 6; k++) { const x = 140 + (k % 3) * 70, y = k < 3 ? 600 : 780; ctx.fillStyle = "rgba(160,215,255,.85)"; rr(x, y - 92, 44, 92, 10); ctx.fill(); ctx.fillStyle = "#2F7FD8"; ctx.fillRect(x + 12, y - 106, 20, 14); }
  ctx.fillStyle = "#8A6A44"; rr(470, 990, 200, 90, 6); ctx.fill(); ctx.fillStyle = "rgba(0,0,0,.2)"; ctx.fillRect(470, 1030, 200, 6);
  const drink = on(t, K.trinken - 0.35, 0.3) * (1 - on(t, K.trinken + 0.9, 0.3)), towel = t > K.tuch - 0.1;
  person(560, 1080, 1.0, t, { pony: true, sit: true, armR: lerp(0.4, 2.6, drink), armL: 0.3, bottle: lerp(0.2, 2.4, drink), towel, sweat: !towel });
  if (towel) { for (let i = 0; i < 4; i++) { const ph = (t * 1.4 + i * 0.25) % 1; ctx.fillStyle = `rgba(160,225,255,${1 - ph})`; ctx.beginPath(); ctx.ellipse(585 + i * 6, 760 + ph * 220, 5, 8, 0, 0, 7); ctx.fill(); } }
  // bulb
  const sw = Math.sin(t * 1.3) * 0.05; ctx.save(); ctx.translate(560, 280); ctx.rotate(sw); ctx.strokeStyle = "#222"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -300); ctx.lineTo(0, 150); ctx.stroke(); ctx.fillStyle = "#3A3A3A"; ctx.fillRect(-14, 140, 28, 30);
  ctx.fillStyle = I > 0.3 ? "#FFF3C8" : "#6A6460"; circle(0, 192, 30); ctx.fill(); ctx.restore();
  const dark = lightsOut ? 1 - I : 0;
  ctx.fillStyle = `rgba(6,10,24,${0.08 + 0.8 * dark})`; ctx.fillRect(-400, -400, W + 800, H + 800);
  ctx.save(); ctx.globalCompositeOperation = "screen";
  if (I > 0) { const bx = 560 + Math.sin(sw) * 190, g = ctx.createRadialGradient(bx, 470, 10, bx, 470, 620); g.addColorStop(0, `rgba(255,214,140,${0.55 * I})`); g.addColorStop(1, "rgba(255,214,140,0)"); ctx.fillStyle = g; ctx.fillRect(-400, -400, W + 800, H + 800); }
  ctx.fillStyle = vgrad(330, 1300, [[0, "rgba(255,230,170,.45)"], [1, "rgba(255,230,170,0)"]]); poly([[700, 420], [920, 420], [760, 1300], [380, 1300]]); ctx.fill();
  ctx.restore();
}
function sceneTap(t) {
  ctx.fillStyle = "#2C3440"; ctx.fillRect(-400, -400, W + 800, H + 800);
  ctx.strokeStyle = "rgba(255,255,255,.07)"; ctx.lineWidth = 4; for (let x = -40; x < W + 40; x += 120) { ctx.beginPath(); ctx.moveTo(x, -400); ctx.lineTo(x, 1100); ctx.stroke(); } for (let y = 0; y < 1100; y += 120) { ctx.beginPath(); ctx.moveTo(-400, y); ctx.lineTo(W + 400, y); ctx.stroke(); }
  ctx.fillStyle = vgrad(950, 1400, [[0, "#9AA4B0"], [1, "#4A525C"]]); rr(140, 980, 800, 300, 40); ctx.fill(); ctx.fillStyle = vgrad(1000, 1260, [[0, "#3A424C"], [1, "#6A747E"]]); rr(180, 1010, 720, 240, 30); ctx.fill();
  ctx.fillStyle = "#1A1E24"; ctx.beginPath(); ctx.ellipse(540, 1190, 40, 14, 0, 0, 7); ctx.fill();
  // faucet
  ctx.fillStyle = vgrad(400, 700, [[0, "#E6ECF2"], [1, "#8A949E"]]); rr(480, 380, 120, 70, 20); ctx.fill();
  ctx.strokeStyle = "#C9D1D9"; ctx.lineWidth = 56; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(540, 420); ctx.lineTo(540, 470); ctx.quadraticCurveTo(540, 560, 640, 560); ctx.lineTo(700, 560); ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(525, 430); ctx.lineTo(525, 470); ctx.quadraticCurveTo(528, 540, 620, 545); ctx.stroke();
  ctx.fillStyle = "#AEB8C2"; rr(680, 560, 46, 60, 10); ctx.fill();
  const rot = eio((t - K.hahn + 0.1) / 0.35); ctx.save(); ctx.translate(540, 380); ctx.rotate(lerp(0.5, -0.4, rot)); ctx.fillStyle = "#D8DEE4"; rr(-14, -70, 28, 76, 14); ctx.fill(); ctx.fillStyle = "#AEB8C2"; circle(0, 0, 22); ctx.fill(); ctx.restore();
  // the last drop
  const d0 = K.hahn + 0.25, grow = clamp((t - d0) / 0.6), fall = t - (d0 + 0.6);
  if (grow > 0 && fall < 0.45) { const y = fall > 0 ? 625 + 0.5 * 4200 * fall * fall : 622, r = 6 + 8 * grow; ctx.fillStyle = "rgba(170,220,255,.95)"; ctx.beginPath(); ctx.ellipse(703, y, r * 0.8, r, 0, 0, 7); ctx.fill(); }
  if (fall > 0.45 && fall < 0.9) { const u = (fall - 0.45) / 0.45; ctx.strokeStyle = `rgba(170,220,255,${1 - u})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(703, 1150, 20 + u * 60, 6 + u * 14, 0, 0, 7); ctx.stroke(); }
  ctx.save(); ctx.globalCompositeOperation = "screen"; const g = ctx.createRadialGradient(700, 300, 20, 700, 300, 900); g.addColorStop(0, "rgba(140,180,230,.35)"); g.addColorStop(1, "rgba(140,180,230,0)"); ctx.fillStyle = g; ctx.fillRect(-400, -400, W + 800, H + 800); ctx.restore();
}
function sceneTeil2(t) {
  ctx.fillStyle = "#140A0C"; ctx.fillRect(-400, -400, W + 800, H + 800);
  const g = ctx.createRadialGradient(540, 1500, 50, 540, 1500, 1200); g.addColorStop(0, "rgba(255,90,30,.55)"); g.addColorStop(1, "rgba(255,90,30,0)"); ctx.fillStyle = g; ctx.fillRect(-400, -400, W + 800, H + 800);
  txt("60°", 540, 760, LG(620), "rgba(255,120,60,.08)");
}

// ---------------------------------------------------------------- overlays (screen space)
function motes(t, warm = true, n = 46) {
  ctx.save(); ctx.globalCompositeOperation = "screen";
  for (let i = 0; i < n; i++) { const sp = 30 + rnd(i) * 60, y = (rnd(i + 50) * (H + 200) - t * sp + 4000 * (H + 200)) % (H + 200) - 100, x = rnd(i + 90) * W + Math.sin(t * 0.8 + i) * 30, r = 2 + rnd(i + 20) * 4;
    ctx.fillStyle = warm ? `rgba(255,200,120,${0.25 + 0.3 * rnd(i + 5)})` : `rgba(255,120,50,${0.4 + 0.4 * rnd(i + 5)})`; circle(x, y, r); ctx.fill(); }
  ctx.restore();
}
function tempNow(t) { let v = TEMPS[0][1], last = -9, prev = v; for (const [tt, val] of TEMPS) { if (t >= tt) { prev = v; v = val; last = tt; } } return [lerp(prev, v, eout((t - last) / 0.45)), last]; }
function hudTemp(t, a) {
  const [v, last] = tempNow(t); const pop = 1 + 0.18 * clamp(1 - (t - last) / 0.3);
  const hot = clamp((v - 36) / 24);
  ctx.save(); ctx.globalAlpha = a; ctx.translate(540, 340); ctx.scale(pop, pop);
  txt(`${Math.round(v)}`, -14, 0, LG(150), "#FFFFFF", { glow: mixc("#FFB347", "#FF2A1A", hot), glowR: 40, glow2: true, align: "right" });
  txt("°C", 4, -26, LG(76), "#FFFFFF", { align: "left", glow: mixc("#FFB347", "#FF2A1A", hot), glowR: 24 });
  ctx.restore();
}
function tag(s, x, y, a, col = "#FF3B30") {
  if (a <= 0.01) return; ctx.save(); ctx.globalAlpha = a; ctx.font = OS(26, 700); const w = ctx.measureText(s).width + 70;
  ctx.fillStyle = "rgba(40,6,6,.72)"; rr(x - w / 2, y - 26, w, 52, 6); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 3; rr(x - w / 2, y - 26, w, 52, 6); ctx.stroke();
  txt("✕", x - w / 2 + 26, y + 1, OS(26, 700), col); txt(s, x + 14, y + 1, OS(26, 700), "#FFFFFF", { ls: 1 }); ctx.restore();
}
function badge(n, s, x, y, a, t0, t) {
  if (a <= 0.01) return; const sl = eout((t - t0) / 0.35);
  ctx.save(); ctx.globalAlpha = a; ctx.translate(lerp(-80, 0, sl), 0); ctx.font = OS(30, 700); const w = ctx.measureText(s).width + 100;
  ctx.fillStyle = "rgba(14,8,6,.85)"; rr(x, y - 32, w, 64, 8); ctx.fill(); ctx.strokeStyle = "#E8B23A"; ctx.lineWidth = 3; rr(x, y - 32, w, 64, 8); ctx.stroke();
  ctx.fillStyle = "#E8B23A"; rr(x + 10, y - 22, 44, 44, 6); ctx.fill(); txt(String(n), x + 32, y + 1, OS(30, 700), "#1A0F08");
  txt(s, x + 70, y + 1, OS(30, 700), "#FFFFFF", { align: "left", ls: 1 }); ctx.restore();
}
function chip(s, x, y, a, col, glitch = 0, t = 0) {
  if (a <= 0.01) return; ctx.save(); ctx.globalAlpha = a; ctx.font = LG(64); const w = ctx.measureText(s).width + 56;
  ctx.fillStyle = "rgba(10,8,12,.8)"; rr(x - w / 2, y - 42, w, 84, 12); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 3; rr(x - w / 2, y - 42, w, 84, 12); ctx.stroke();
  if (glitch > 0) { const j = Math.floor(t * 30); const dx = hash(j) * 14 * glitch; txt(s, x + dx - 5, y + 2, LG(64), "rgba(255,40,60,.8)"); txt(s, x + dx + 5, y + 2, LG(64), "rgba(40,200,255,.8)"); }
  txt(s, x, y + 2, LG(64), "#FFFFFF", { ls: 3 }); ctx.restore();
}
function stamp(s, x, y, t, t0, d, col, size = 120, rot = -0.12) {
  const u = t - t0; if (u < 0 || u > d) return; const a = u > d - 0.18 ? (d - u) / 0.18 : 1, sc = u < 0.12 ? lerp(1.8, 1, eout(u / 0.12)) : 1;
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.font = LG(size); ctx.letterSpacing = "4px"; const w = ctx.measureText(s).width + 60;
  ctx.fillStyle = "rgba(25,6,6,.82)"; rr(-w / 2, -size * 0.55, w, size * 1.1, 14); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 10; rr(-w / 2, -size * 0.55, w, size * 1.1, 14); ctx.stroke();
  txt(s, 0, 4, LG(size), col, { ls: 4, glow: "rgba(0,0,0,.6)", glowR: 16 }); ctx.restore();
}
function chapter(t) {
  const t0 = K.kap, t1 = K.l03 - 0.02; if (t < t0 - 0.05 || t > t1) return;
  const a = clamp((t - t0 + 0.05) / 0.15) * clamp((t1 - t) / 0.12);
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = "rgba(20,8,8,.72)"; ctx.fillRect(0, 0, W, H);
  const p = eout((t - t0) / 0.4);
  txt("PLUS 60 GRAD", 540, 540, OS(34, 600), "#FFA24A", { ls: 10, alpha: p });
  txt("KAPITEL 1", 540, 650, LG(170), "#FFFFFF", { glow: "#FF6A2A", glowR: 40, alpha: p });
  ctx.font = LG(84); const w = ctx.measureText("DIE HITZEFALLE").width + 80; ctx.strokeStyle = "rgba(255,170,90,.9)"; ctx.lineWidth = 4; rr(540 - w / 2, 720, w, 110, 8); ctx.stroke();
  txt("DIE HITZEFALLE", 540, 778, LG(84), "#FFD9B0", { ls: 5 });
  ctx.restore();
}
const GRAIN = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"); const d = g.createImageData(256, 256); const r = rng(77); for (let i = 0; i < d.data.length; i += 4) { const v = r() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); return c; })();

function coverOverlay() {
  const g = ctx.createLinearGradient(0, 980, 0, 1920); g.addColorStop(0, "rgba(20,4,4,0)"); g.addColorStop(0.3, "rgba(20,4,4,.72)"); g.addColorStop(1, "rgba(20,4,4,.9)"); ctx.fillStyle = g; ctx.fillRect(0, 980, W, 940);
  txt("WENN ES", 540, 1150, LG(130), "#FFFFFF", { ls: 6, stroke: 12, strokeColor: "#1A0808" });
  ctx.save(); ctx.font = LG(300); ctx.letterSpacing = "6px"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
  ctx.lineWidth = 18; ctx.strokeStyle = "#1A0808"; ctx.strokeText("60 GRAD", 540, 1345);
  const tg = ctx.createLinearGradient(0, 1220, 0, 1470); tg.addColorStop(0, "#FFE27A"); tg.addColorStop(0.5, "#FF9F1C"); tg.addColorStop(1, "#FF3B1F");
  ctx.shadowColor = "#FF4A1A"; ctx.shadowBlur = 50; ctx.fillStyle = tg; ctx.fillText("60 GRAD", 540, 1345); ctx.restore();
  txt("HEISS WIRD …", 540, 1530, LG(130), "#FFFFFF", { ls: 6, stroke: 12, strokeColor: "#1A0808" });
  ctx.save(); ctx.font = OS(34, 700); ctx.letterSpacing = "3px"; const s = "KAPITEL 1 · DIE HITZEFALLE", w = ctx.measureText(s).width + 70; ctx.restore();
  ctx.fillStyle = "rgba(14,8,6,.9)"; rr(540 - w / 2, 1625, w, 72, 10); ctx.fill(); ctx.strokeStyle = "#E8B23A"; ctx.lineWidth = 4; rr(540 - w / 2, 1625, w, 72, 10); ctx.stroke();
  txt(s, 540, 1662, OS(34, 700), "#FFFFFF", { ls: 3 });
}
// ---------------------------------------------------------------- camera
const OUTDOOR = { street: 3.4, neighbor: 3.0, rails: 4.2, building: 2.2, clock: 2.6, facade: 2.0, asphalt: 3.0, phone: 1.4, cutaway: 1.4, pov: 3.5 };
function shotIndex(t) { let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1].s) i++; return i; }
function camAt(t) {
  const i = shotIndex(t), A = SHOTS[i], B = SHOTS[i + 1], end = B ? B.s : DUR, u = clamp((t - A.s) / (end - A.s));
  const e = A.ease === "io" ? eio(u) : u;
  let fx = lerp(A.fx, A.fx1 ?? A.fx, e), fy = lerp(A.fy, A.fy1 ?? A.fy, e), k = lerp(A.k0, A.k1, e);
  if (A.keys) { let kk = A.keys[0]; for (let j = 0; j < A.keys.length; j++) { const [tt] = A.keys[j]; if (t >= tt) kk = A.keys[j]; }
    const j = A.keys.indexOf(kk), nx = A.keys[j + 1]; if (nx) { const v = eio((t - kk[0]) / (nx[0] - kk[0])); fy = lerp(kk[1], nx[1], v); k = lerp(kk[2], nx[2], v); fx = lerp(kk[3] ?? 540, nx[3] ?? 540, v); } else { fy = kk[1]; k = kk[2]; fx = kk[3] ?? 540; } }
  const din = t - A.s, dout = end - t; let blur = 0, z = 1;
  if (i > 0 && din < 0.24) { const q = 1 - din / 0.24; blur = 16 * q * q; z = 1 + 0.07 * q * q; }
  if (B && dout < 0.12) { const q = 1 - dout / 0.12; blur = Math.max(blur, 9 * q); z *= 1 + 0.05 * q; }
  return { i, v: A.view, fx, fy, k: k * z, blur, u, A };
}
function render(t) {
  const cam = camAt(t); const v = cam.v;
  ctx = WCTX; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = "none"; ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "#1A0F12"; ctx.fillRect(0, 0, W, H);
  let sx = 0, sy = 0; for (const [st, d, amp] of SHAKES) { const [a, b] = shake(t, st, d, amp); sx += a; sy += b; }
  const sway = v === "pov" ? Math.sin(t * 1.7) * 0.025 * on(t, K.l06, 0.8) : Math.sin(t * 0.6) * 0.004;
  ctx.translate(540 + sx, 720 + sy); ctx.rotate(sway); ctx.scale(cam.k, cam.k); ctx.translate(-cam.fx, -cam.fy);
  if (v === "street" || v === "neighbor") sceneStreet(t, v);
  else if (v === "asphalt") sceneAsphalt(t);
  else if (v === "phone") scenePhone(t);
  else if (v === "rails") sceneRails(t);
  else if (v === "building" || v === "chapter") sceneBuilding(v === "chapter" ? K.kap : t);
  else if (v === "clock") sceneClock(t);
  else if (v === "card_car") sceneCardCar(t);
  else if (v === "card_wheel") sceneCardWheel(t);
  else if (v === "card_phone") sceneCardPhone(t);
  else if (v === "pov") scenePOV(t);
  else if (v === "body") sceneBody(t);
  else if (v === "facade") sceneFacade(t);
  else if (v === "window") sceneWindow(t);
  else if (v === "cutaway") sceneCutaway(t);
  else if (v === "cellar") sceneCellar(t);
  else if (v === "tap") sceneTap(t);
  else if (v === "teil2") sceneTeil2(t);
  // composite: heat shimmer strips, or a whole-frame blur during cuts
  ctx = MAIN; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; ctx.filter = "none";
  let bl = cam.blur;
  if (v === "pov") bl += 14 * eio((t - K.schwarz + 0.4) / 1.2);
  const amp = OUTDOOR[v] || 0;
  if (bl > 0.4 || amp === 0) { ctx.filter = bl > 0.4 ? `blur(${bl.toFixed(1)}px)` : "none"; ctx.drawImage(WC, 0, 0); ctx.filter = "none"; }
  else { const S = 8; for (let y = 0; y < H; y += S) { const w = amp * (0.35 + 0.65 * clamp((y - 500) / 900)); const off = Math.sin(y * 0.045 + t * 7.5) * w + Math.sin(y * 0.11 - t * 4) * w * 0.4; ctx.drawImage(WC, 0, y, W, S, off, y, W, S); } }
  if (v === "pov") {   // double vision and closing vignette
    const d = eio((t - K.schwarz + 0.5) / 1.0); if (d > 0) { ctx.globalAlpha = 0.45 * d; ctx.drawImage(WC, 26 * d * Math.sin(t * 3), 10 * d, W, H); ctx.globalAlpha = 1; }
    const c = eio((t - K.l06 - 0.3) / (K.augen + 0.45 - K.l06 - 0.3)); ctx.fillStyle = `rgba(20,0,0,${0.55 * c})`; ctx.fillRect(0, 0, W, H); const beat = 0.06 * Math.max(0, Math.sin(t * 7));
    const g = ctx.createRadialGradient(540, 760, Math.max(1, lerp(900, 0, c) * (1 - beat)), 540, 760, lerp(1500, 260, c)); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,1)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (t > K.augen + 0.2) { ctx.fillStyle = `rgba(0,0,0,${clamp((t - K.augen - 0.2) / 0.25)})`; ctx.fillRect(0, 0, W, H); }
  }
  if (v === "neighbor" && t > K.fehler - 0.05) { ctx.save(); ctx.globalCompositeOperation = "multiply"; ctx.fillStyle = "rgba(255,90,80,.75)"; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  // overlays
  const outdoor = ["street", "neighbor", "rails", "building", "clock", "facade", "asphalt", "cutaway", "phone"].includes(v);
  if (outdoor) motes(t, true); if (v.startsWith("card") || v === "body" || v === "teil2") motes(t, false, 34);
  if (["building", "facade", "window", "cutaway", "street", "neighbor", "clock"].includes(v)) { const cb = ctx.createLinearGradient(0, 990, 0, 1290); cb.addColorStop(0, "rgba(20,6,6,0)"); cb.addColorStop(0.5, "rgba(20,6,6,.32)"); cb.addColorStop(1, "rgba(20,6,6,0)"); ctx.fillStyle = cb; ctx.fillRect(0, 990, W, 300); }
  chapter(t);
  const hudA = (v === "street" || v === "clock" || v === "neighbor" || v === "building") ? 1 : 0;
  if (hudA) hudTemp(t, hudA * (v === "street" ? clamp(t / 0.15 + 0.3) : 1));
  if (v === "street") { const sw = on(t, K.auto - 0.08, 0.2); tag("HITZEWARNUNG", 540, 446, (1 - sw) * (0.75 + 0.25 * Math.sin(t * 12))); tag("NICHT INS AUTO!", 540, 446, sw); }
  for (const B of BADGES) { const a = clamp((t - B.t0) / 0.15) * clamp((B.t1 - t) / 0.15); badge(B.n, B.s, 130, 345, a, B.t0, t); }
  for (const C of CHIPS) { const a = clamp((t - C.t0) / 0.12) * clamp((C.t1 - t) / 0.12); chip(C.s, C.x, C.y, a, C.c, C.g ? clamp(1 - (t - C.t0) / 0.5) + 0.15 : 0, t); }
  for (const L of LABELS) stamp(L.s, L.x, L.y, t, L.t, L.d, L.c, L.size || 110, L.rot ?? -0.1);
  if (v === "teil2") { const p = backOut((t - SHOTS[cam.i].s - 0.05) / 0.45), pulse = 1 + 0.06 * Math.max(0, Math.sin((t - K.teil) * 10)) * on(t, K.teil, 0.1);
    ctx.save(); ctx.translate(540, 640); ctx.scale(p * pulse, p * pulse); txt("TEIL 2?", 0, 0, LG(250), "#FFFFFF", { glow: "#FF6A2A", glowR: 50, glow2: true, ls: 6 }); ctx.restore();
    txt("SCHREIB'S IN DIE KOMMENTARE", 540, 820, OS(34, 700), "#FFB37A", { ls: 3, alpha: on(t, K.kommentare - 0.6, 0.3) }); }
  // flashes
  for (const [ft, fa] of FLASHES) if (t >= ft && t < ft + 0.16) { ctx.fillStyle = `rgba(255,245,230,${fa * (1 - (t - ft) / 0.16)})`; ctx.fillRect(0, 0, W, H); }
  // grade: warm wash, vignette, grain
  const vg = ctx.createRadialGradient(W / 2, H * 0.4, 380, W / 2, H * 0.4, 1250); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(20,4,0,.5)"); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  if (typeof COVER !== "undefined" && COVER) coverOverlay();
  ctx.save(); ctx.globalAlpha = 0.07; ctx.globalCompositeOperation = "overlay"; const f = Math.floor(t * 24); const ox = -Math.floor(rnd(f) * 256), oy = -Math.floor(rnd(f + 1) * 256);
  for (let y = oy; y < H; y += 256) for (let x = ox; x < W; x += 256) ctx.drawImage(GRAIN, x, y); ctx.restore();
}

Promise.all([document.fonts.load('80px "League Gothic"'), document.fonts.load("600 30px Oswald"), document.fonts.load("700 30px Oswald"), document.fonts.load("400 30px Oswald"), document.fonts.load("500 30px Oswald")]).then(() => {
  const tl = gsap.timeline({ paused: true });
  const st = { t: 0 };
  tl.fromTo(st, { t: 0 }, { t: DUR, duration: DUR, ease: "none", onUpdate: () => render(st.t) }, 0);
  render(0);
  window.__timelines["world"] = tl;
  markReady();
});
