
// ---------------------------------------------------------------- Folge 22 "ALLEIN – Tag 1": flat cartoon film in a 16:9 band (style of the user's reference), drawn in 1920×1080 film space
const MS = (s, w = 800) => `${w} ${s}px Montserrat`;
const OUT = "#1F2632";
const BEANIE = "#E3B23C";
function line(x0, y0, x1, y1, w = 6, c = OUT) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
function fillStroke(fill, w = 4) { ctx.fillStyle = fill; ctx.fill(); if (w) { ctx.strokeStyle = OUT; ctx.lineWidth = w; ctx.lineJoin = "round"; ctx.stroke(); } }
function rbox(x, y, w, h, r, fill, sw = 4) { rr(x, y, w, h, r); fillStroke(fill, sw); }
function glow(x, y, r, a, col = "255,236,190") { if (a <= 0) return; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); }
function sky(c0, c1, y1 = 1080) { const g = ctx.createLinearGradient(0, 0, 0, y1); g.addColorStop(0, c0); g.addColorStop(1, c1); ctx.fillStyle = g; ctx.fillRect(-420, -560, 2760, y1 + 560); }
function flickerOn(t, seed) { const r = rnd(Math.floor(t * 18) + seed * 31); return r > 0.08 ? 1 : 0.3; }

// the kid (v3, look of the user's reference): stick body, shaded round head, curly hair under the beanie, expressive face, hoodie in close-ups
const INK = "#121823", SKIN0 = "#F4F6FA", SKIN1 = "#B7C2D4", HAIR = "#5A3D28", HAIR2 = "#3A271A";
function kidHead(hx, hy, hr, s, o) {
  const back = o.back, m = o.mood || "calm", lk = (o.look || 0) * 6 * s;
  const curl = (cx, cy, r) => { ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fillStyle = HAIR; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.6 * s; ctx.stroke(); };
  const ring = back ? [-0.15, 0.15, 0.45, 0.75, 1.05, 1.35, 1.65, 1.95, 2.25, 2.55, 2.85, 3.15] : [-0.3, 0.0, 0.3, 2.85, 3.15, 3.45];
  for (const a of ring) curl(hx + Math.cos(a) * hr * 0.97, hy + Math.sin(a) * hr * 0.9 - hr * 0.08, hr * 0.2);
  if (back) { ctx.fillStyle = HAIR; circle(hx, hy, hr); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5 * s; ctx.stroke();
    ctx.save(); circle(hx, hy, hr); ctx.clip(); const bg = ctx.createRadialGradient(hx - hr * 0.3, hy - hr * 0.35, hr * 0.1, hx, hy, hr * 1.1); bg.addColorStop(0, "rgba(160,110,70,.55)"); bg.addColorStop(1, "rgba(20,12,6,.35)"); ctx.fillStyle = bg; ctx.fillRect(hx - hr, hy - hr, 2 * hr, 2 * hr);
    for (let i = 0; i < 26; i++) { const a = rnd(i * 7 + 1) * 6.28, r = Math.sqrt(rnd(i * 3 + 2)) * hr * 0.92, cx = hx + Math.cos(a) * r, cy = hy + Math.sin(a) * r, cr = hr * (0.13 + 0.06 * rnd(i * 5)), a0 = rnd(i * 11) * 6.28;
      ctx.fillStyle = i % 3 ? HAIR : "#6E4A30"; circle(cx, cy, cr); ctx.fill(); ctx.strokeStyle = HAIR2; ctx.lineWidth = 2.2 * s; ctx.beginPath(); ctx.arc(cx, cy, cr, a0, a0 + 4.2); ctx.stroke(); }
    ctx.restore(); ctx.strokeStyle = INK; ctx.lineWidth = 5 * s; circle(hx, hy, hr); ctx.stroke(); }
  else { const g = ctx.createRadialGradient(hx - hr * 0.35, hy - hr * 0.25, hr * 0.1, hx, hy, hr * 1.05); g.addColorStop(0, SKIN0); g.addColorStop(1, SKIN1);
    ctx.fillStyle = g; circle(hx, hy, hr); ctx.fill();
    ctx.save(); circle(hx, hy, hr); ctx.clip(); const sg = ctx.createLinearGradient(hx - hr, 0, hx + hr, 0); sg.addColorStop(0.5, "rgba(35,50,80,0)"); sg.addColorStop(1, "rgba(35,50,80,.3)"); ctx.fillStyle = sg; ctx.fillRect(hx - hr, hy - hr, 2 * hr, 2 * hr); ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 5 * s; circle(hx, hy, hr); ctx.stroke();
    for (const k of [-1, 1]) { ctx.beginPath(); ctx.ellipse(hx + k * hr * 0.84, hy - hr * 0.08, hr * 0.2, hr * 0.34, k * 0.25, 0, 7); ctx.fillStyle = HAIR; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.8 * s; ctx.stroke();
      ctx.strokeStyle = HAIR2; ctx.lineWidth = 2 * s; ctx.beginPath(); ctx.arc(hx + k * hr * 0.84, hy + hr * 0.02, hr * 0.1, 0.4, 2.8); ctx.stroke(); } }
  // knitted beanie: gradient dome, stitches, highlight, ribbed cuff, pompom
  ctx.save(); ctx.beginPath(); ctx.arc(hx, hy - hr * 0.12, hr * 1.04, Math.PI * 1.04, Math.PI * 1.96); ctx.closePath();
  const bg = ctx.createLinearGradient(0, hy - hr * 1.2, 0, hy - hr * 0.3); bg.addColorStop(0, "#EDC35A"); bg.addColorStop(1, "#B88A25"); ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4.5 * s; ctx.stroke(); ctx.clip();
  for (let k = -5; k <= 5; k++) { ctx.beginPath(); ctx.moveTo(hx + k * hr * 0.2, hy - hr * 0.3); ctx.quadraticCurveTo(hx + k * hr * 0.15, hy - hr * 0.85, hx + k * hr * 0.04, hy - hr * 1.16); ctx.strokeStyle = "rgba(110,72,14,.32)"; ctx.lineWidth = 2.2 * s; ctx.stroke(); }
  ctx.fillStyle = "rgba(255,244,205,.32)"; ctx.beginPath(); ctx.ellipse(hx - hr * 0.4, hy - hr * 0.86, hr * 0.3, hr * 0.1, -0.35, 0, 7); ctx.fill(); ctx.restore();
  const cy = hy - hr * 0.46; rr(hx - hr * 1.07, cy, hr * 2.14, hr * 0.37, hr * 0.15); const cg = ctx.createLinearGradient(0, cy, 0, cy + hr * 0.37); cg.addColorStop(0, "#C69526"); cg.addColorStop(1, "#9C7418"); ctx.fillStyle = cg; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4.5 * s; ctx.stroke();
  for (let k = 0; k < 17; k++) line(hx - hr * 0.98 + k * hr * 0.122, cy + hr * 0.06, hx - hr * 0.98 + k * hr * 0.122, cy + hr * 0.31, 1.8 * s, "rgba(80,52,8,.5)");
  const pg = ctx.createRadialGradient(hx - hr * 0.05, hy - hr * 1.24, 1, hx, hy - hr * 1.2, hr * 0.19); pg.addColorStop(0, "#F2CF6E"); pg.addColorStop(1, "#B98B26"); ctx.fillStyle = pg; circle(hx, hy - hr * 1.2, hr * 0.18); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4 * s; ctx.stroke();
  if (back) return;
  if (!o.noHairFront) { ctx.fillStyle = HAIR; for (const k of [-0.55, -0.2, 0.2]) { ctx.beginPath(); ctx.moveTo(hx + k * hr, cy + hr * 0.34); ctx.lineTo(hx + (k + 0.16) * hr, cy + hr * 0.34); ctx.lineTo(hx + (k + 0.05) * hr, cy + hr * 0.6); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2 * s; ctx.stroke(); } }
  // face
  const ey = hy + 4 * s, big = m === "wide" || m === "shout" || m === "scared";
  for (const k of [-1, 1]) { const ex = hx + k * 22 * s + lk;
    if (big) { ctx.fillStyle = "#FFF"; ctx.beginPath(); ctx.ellipse(ex, ey, 14 * s, 16 * s, 0, 0, 7); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3 * s; ctx.stroke(); ctx.fillStyle = INK; circle(ex + lk * 0.35, ey + 2 * s, 4.6 * s); ctx.fill(); }
    else if (m === "sad") { ctx.fillStyle = "#FFF"; ctx.beginPath(); ctx.ellipse(ex, ey + 4 * s, 12 * s, 10 * s, 0, 0, 7); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3 * s; ctx.stroke(); ctx.fillStyle = INK; circle(ex + lk * 0.3, ey + 7 * s, 4.4 * s); ctx.fill();
      ctx.fillStyle = SKIN1; ctx.beginPath(); ctx.ellipse(ex, ey + 4 * s, 13 * s, 10.6 * s, 0, Math.PI, Math.PI * 2); ctx.fill(); line(ex - 13 * s, ey + 4 * s, ex + 13 * s, ey + 4 * s, 3 * s, INK); }
    else if (m === "happy") { ctx.strokeStyle = INK; ctx.lineWidth = 4 * s; ctx.beginPath(); ctx.arc(ex, ey + 8 * s, 9 * s, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
    else if (m === "squint") { ctx.strokeStyle = INK; ctx.lineCap = "round"; ctx.lineWidth = 4.2 * s; ctx.beginPath(); ctx.moveTo(ex - k * 13 * s, ey + 3 * s); ctx.quadraticCurveTo(ex, ey + 9 * s, ex + k * 13 * s, ey + 5 * s); ctx.stroke();   // eyes pressed shut against the glare
      ctx.lineWidth = 2 * s; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(ex + k * 14 * s, ey + 5 * s + d * 2 * s); ctx.lineTo(ex + k * 22 * s, ey + 5 * s + d * 7 * s); ctx.stroke(); } }
    else { ctx.fillStyle = "#FFF"; ctx.beginPath(); ctx.ellipse(ex, ey + 4 * s, 9 * s, 10 * s, 0, 0, 7); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.6 * s; ctx.stroke(); ctx.fillStyle = INK; circle(ex + lk * 0.3, ey + 5 * s, 5 * s); ctx.fill(); } }
  ctx.strokeStyle = INK; ctx.lineWidth = 5 * s; ctx.lineCap = "round";
  const BR = { squint: [-8, -20], scared: [-30, -20], sad: [-26, -20], shout: [-14, -28], wide: [-32, -30], happy: [-26, -24], calm: [-22, -21] }[m] || [-22, -21];
  for (const k of [-1, 1]) { const bx = hx + k * 22 * s + lk; ctx.beginPath(); ctx.moveTo(bx - k * 10 * s, ey + BR[0] * s); ctx.lineTo(bx + k * 13 * s, ey + BR[1] * s); ctx.stroke(); }
  ctx.lineWidth = 2.6 * s; ctx.beginPath(); ctx.arc(hx + lk + 3 * s, hy + 22 * s, 5 * s, -0.6, 1.5); ctx.stroke();
  const mx = hx + lk, my = hy + 40 * s; ctx.lineWidth = 3.6 * s;
  if (m === "shout") { ctx.fillStyle = "#2A1218"; ctx.beginPath(); ctx.ellipse(mx, my, 16 * s, 19 * s, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.save(); ctx.beginPath(); ctx.ellipse(mx, my, 16 * s, 19 * s, 0, 0, 7); ctx.clip(); ctx.fillStyle = "#EDEFF3"; ctx.fillRect(mx - 16 * s, my - 19 * s, 32 * s, 8 * s); ctx.fillStyle = "#B0606A"; ctx.beginPath(); ctx.ellipse(mx, my + 14 * s, 10 * s, 6 * s, 0, 0, 7); ctx.fill(); ctx.restore(); }
  else if (m === "scared") { ctx.fillStyle = "#2A1218"; ctx.beginPath(); ctx.ellipse(mx, my, 8 * s, 10 * s, 0, 0, 7); ctx.fill(); ctx.stroke(); }
  else if (m === "wide") { ctx.fillStyle = "#2A1218"; ctx.beginPath(); ctx.ellipse(mx, my - 2 * s, 9 * s, 6 * s, 0, 0, 7); ctx.fill(); ctx.stroke(); }
  else if (m === "happy") { ctx.fillStyle = "#2A1218"; ctx.beginPath(); ctx.arc(mx, my - 12 * s, 17 * s, Math.PI * 0.15, Math.PI * 0.85); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  else if (m === "sad") { ctx.beginPath(); ctx.arc(mx, my + 12 * s, 13 * s, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke(); }
  else if (m === "squint") { rr(mx - 17 * s, my - 8 * s, 34 * s, 15 * s, 6 * s); ctx.fillStyle = "#EDEFF3"; ctx.fill(); ctx.stroke(); line(mx - 15 * s, my, mx + 15 * s, my, 2 * s, INK); for (const k of [-8, 0, 8]) line(mx + k * s, my - 7 * s, mx + k * s, my + 6 * s, 1.6 * s, INK); }
  else { ctx.beginPath(); ctx.moveTo(mx - 11 * s, my - 2 * s); ctx.quadraticCurveTo(mx, my - 4 * s, mx + 11 * s, my); ctx.stroke(); }
  if (o.sweat || m === "scared") { const sx = hx + hr * 0.66, sy = hy - hr * 0.22 + ((o.t || 0) * 30 % 20) * s * 0; ctx.fillStyle = "#D6E8FF"; ctx.beginPath(); ctx.moveTo(sx, sy - 12 * s); ctx.quadraticCurveTo(sx + 9 * s, sy + 2 * s, sx, sy + 6 * s); ctx.quadraticCurveTo(sx - 9 * s, sy + 2 * s, sx, sy - 12 * s); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2 * s; ctx.stroke(); }
}
function kid(x, y, o = {}) {
  const s = o.s || 1, lw = 7 * s, ph = o.ph || 0, walk = o.pose === "walk" || o.pose === "run", hd = s >= 2.2;
  const hip = [x, y - 150 * s], neck = [x + (o.lean || 0) * s, y - 285 * s], hr = 62 * s, hx = neck[0] + (o.look || 0) * 4 * s, hy = neck[1] - hr + 6 * s;
  ctx.save(); ctx.globalAlpha *= o.alpha ?? 1;
  if (hd) {   // hoodie torso for close-ups
    const sw = hr * 1.5, top = neck[1] - 6 * s;
    ctx.beginPath(); ctx.moveTo(neck[0] - sw * 0.38, top); ctx.quadraticCurveTo(neck[0] - sw * 1.05, top + 18 * s, neck[0] - sw * 1.18, top + 300 * s); ctx.lineTo(neck[0] + sw * 1.18, top + 300 * s); ctx.quadraticCurveTo(neck[0] + sw * 1.05, top + 18 * s, neck[0] + sw * 0.38, top); ctx.closePath();
    const g = ctx.createLinearGradient(neck[0] - sw, 0, neck[0] + sw, 0); g.addColorStop(0, "#33405A"); g.addColorStop(1, "#151C2A"); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4.5 * s; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(neck[0], top + 6 * s, sw * 0.46, 20 * s, 0, 0.05, Math.PI - 0.05); ctx.strokeStyle = INK; ctx.lineWidth = 4 * s; ctx.stroke();
    for (const [a, b, c, d] of [[-0.62, 80, -0.5, 230], [0.58, 70, 0.45, 220], [-0.15, 150, -0.05, 260]]) line(neck[0] + sw * a, top + b * s, neck[0] + sw * c, top + d * s, 3 * s, "rgba(6,9,16,.75)");
    for (const k of [-1, 1]) { line(neck[0] + k * 18 * s, top + 16 * s, neck[0] + k * 24 * s, top + 96 * s, 3 * s, "#8792A8"); ctx.fillStyle = "#8792A8"; circle(neck[0] + k * 24 * s, top + 100 * s, 4 * s); ctx.fill(); }
  } else {
    if (o.pose !== "bed") { ctx.fillStyle = "rgba(4,7,12,.38)"; ctx.beginPath(); ctx.ellipse(x + (o.pose === "sit" ? 40 * s : 0), y + 3 * s, 95 * s, 14 * s, 0, 0, 7); ctx.fill(); }
    if (o.pose === "sit") { line(hip[0], hip[1], hip[0] + 70 * s, hip[1], lw, INK); line(hip[0] + 70 * s, hip[1], hip[0] + 80 * s, y, lw, INK); line(hip[0] - 6 * s, hip[1], hip[0] + 60 * s, hip[1] + 4 * s, lw, INK); line(hip[0] + 60 * s, hip[1] + 4 * s, hip[0] + 64 * s, y + 4 * s, lw, INK); }
    else if (o.pose !== "bed") { const a = walk ? Math.sin(ph) * (o.pose === "run" ? 0.75 : 0.45) : 0.12; for (const k of [-1, 1]) line(hip[0], hip[1], hip[0] + Math.sin(a * k) * 150 * s, y, lw, INK); }
    if (o.pose !== "bed") line(hip[0], hip[1], neck[0], neck[1], lw, INK);
    const arms = o.arm || (walk ? "swing" : "down");
    for (const k of [-1, 1]) { let ex, ey; const sx = neck[0], sy = neck[1] + 22 * s;
      if (arms === "swing") { const a = Math.sin(ph) * 0.7 * k; ex = sx + Math.sin(a) * 120 * s; ey = sy + Math.cos(a) * 120 * s; }
      else if (arms === "shout") { ex = sx + k * 105 * s; ey = sy - 95 * s; }
      else if (arms === "phone") { ex = k < 0 ? sx - 50 * s : sx + 40 * s; ey = k < 0 ? sy + 110 * s : sy + 40 * s; if (k > 0) { line(sx, sy, sx + 70 * s, sy + 70 * s, lw, INK); line(sx + 70 * s, sy + 70 * s, ex, ey - 10 * s, lw, INK); continue; } }
      else if (arms === "reach") { ex = sx + k * 20 * s + 150 * s; ey = sy + (k < 0 ? 20 : 40) * s; }
      else if (arms === "knees") { ex = sx + 70 * s; ey = sy + 110 * s; }
      else if (arms === "crank") { ex = sx + 150 * s + Math.cos(ph * 3) * 34 * s; ey = sy + 60 * s + Math.sin(ph * 3) * 34 * s; }
      else if (arms === "eat") { ex = k < 0 ? sx - 20 * s : sx + 50 * s; ey = k < 0 ? sy + 100 * s : sy - 10 * s + Math.abs(Math.sin(ph * 2)) * 50 * s; }
      else if (arms === "head") { ex = sx + k * 40 * s; ey = sy - 60 * s; }
      else if (arms === "torch") { if (k > 0) { const ag = o.aim ?? 0; ex = sx + Math.cos(ag) * 128 * s; ey = sy + Math.sin(ag) * 128 * s; } else { ex = sx - 40 * s; ey = sy + 118 * s; } }
      else { ex = sx + k * 45 * s; ey = sy + 120 * s; }
      line(sx, sy, ex, ey, lw, INK);
      if (arms === "torch" && k > 0) { const ag = o.aim ?? 0; ctx.save(); ctx.translate(ex, ey); ctx.rotate(ag); rbox(-8 * s, -9 * s, 44 * s, 18 * s, 5 * s, "#2C3138", 3 * s); rbox(30 * s, -13 * s, 14 * s, 26 * s, 4 * s, "#4A5260", 3 * s); ctx.restore();
        o.tip = [ex + Math.cos(ag) * 44 * s, ey + Math.sin(ag) * 44 * s]; } }
  }
  kidHead(hx, hy, hr, s, o);
  ctx.restore(); return [hx, hy];
}
// ---------------------------------------------------------------- city pieces
const PAL = { ash: { sky0: "#5B5148", sky1: "#9A8C7A", b0: "#3E3A36", b1: "#4A4540", win: "#2A2724", lit: "#2A2724", street: "#3A3632", haze: 0 }, day: { sky0: "#9FB3C8", sky1: "#DCE4EC", b0: "#7D8DA1", b1: "#95A4B6", win: "#5D6C80", lit: "#F3E3B5", street: "#5E6977", haze: 0.0 },
  dusk: { sky0: "#3B3F6B", sky1: "#E8956A", b0: "#3E4660", b1: "#535C78", win: "#2C3247", lit: "#FFD98C", street: "#3A3F52", haze: 0 },
  night: { sky0: "#070A16", sky1: "#1A2140", b0: "#141A2C", b1: "#1C2338", win: "#0F1322", lit: "#FFD27A", street: "#11151F", haze: 0 } };
function building(x, y, w, h, col, P, o = {}) {   // y = ground line; v3: facade detail (cornice, framed windows, sills, drainpipe, balconies)
  const g = ctx.createLinearGradient(0, y - h, 0, y); g.addColorStop(0, mixc(col.length === 7 ? col : "#556070", "#FFFFFF", 0.06)); g.addColorStop(1, mixc(col.length === 7 ? col : "#556070", "#000000", 0.25));
  ctx.fillStyle = g; ctx.fillRect(x, y - h, w, h); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(x, y - h, w, h);
  ctx.fillStyle = "rgba(0,0,0,.22)"; ctx.fillRect(x - 6, y - h - 4, w + 12, 16); ctx.strokeRect(x - 6, y - h - 4, w + 12, 16);
  const cw = o.cw || 46, ch = o.ch || 58, nx = Math.max(1, Math.floor((w - 20) / cw)), ny = Math.max(1, Math.floor((h - 30) / ch)), seed = o.seed || 1;
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const wx = x + 14 + i * cw, wy = y - h + 18 + j * ch, id = seed * 1000 + i * 37 + j, ww = cw - 18, wh = ch - 22;
    const lit = o.lit ? (rnd(id) < o.lit) && (o.off == null || rnd(id + 7) > o.off) : false; ctx.fillStyle = lit ? P.lit : P.win; ctx.fillRect(wx, wy, ww, wh);
    if (!lit) { ctx.fillStyle = "rgba(160,185,220,.10)"; ctx.fillRect(wx + 2, wy + 2, ww * 0.4, wh - 4); }
    ctx.strokeStyle = "rgba(10,14,22,.85)"; ctx.lineWidth = 2; ctx.strokeRect(wx, wy, ww, wh); line(wx + ww / 2, wy, wx + ww / 2, wy + wh, 1.5, "rgba(10,14,22,.7)");
    ctx.fillStyle = "rgba(255,255,255,.10)"; ctx.fillRect(wx - 3, wy + wh, ww + 6, 4);
    if (lit && o.glow) glow(wx + ww / 2, wy + wh / 2, 26, 0.25 * o.glow, "255,214,140");
    if (j > 0 && j % 2 === 1 && rnd(id * 3) < 0.25) { line(wx - 6, wy + wh + 10, wx + ww + 6, wy + wh + 10, 2.5, INK); for (let k = 0; k <= 4; k++) line(wx - 6 + k * (ww + 12) / 4, wy + wh - 6, wx - 6 + k * (ww + 12) / 4, wy + wh + 10, 1.5, INK); } }
  line(x + w - 8, y - h + 10, x + w - 8, y, 4, "rgba(10,14,22,.8)");
}
function skyline(t, P, o = {}) {   // far skyline incl. TV tower at x≈1500
  const gy = o.gy ?? 760; ctx.fillStyle = P.b0; for (let k = 0; k < 18; k++) { const x = k * 115 - 40, h = 160 + rnd(k * 3) * 260; ctx.fillRect(x, gy - h, 100, h); }
  const tx = o.tx ?? 1500; ctx.fillStyle = P.b0; ctx.fillRect(tx - 9, gy - 560, 18, 560); ctx.beginPath(); ctx.arc(tx, gy - 430, 42, 0, 7); ctx.fill(); ctx.fillRect(tx - 3, gy - 650, 6, 100);
  if (o.lit) for (let k = 0; k < 18; k++) { const x = k * 115 - 40, h = 160 + rnd(k * 3) * 260; for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { const id = k * 97 + j * 7 + i; if (rnd(id) < o.lit && (o.off == null || o.offAt(x) < 1 - rnd(id + 3) * 0.1)) { ctx.fillStyle = P.lit; ctx.fillRect(x + 10 + i * 22, gy - h + 16 + j * 30, 10, 14); } } }
  return [tx, gy - 650];
}
function car(x, y, s, col, o = {}) {   // side view; y = ground
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s);
  ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(0, 4, 150, 14, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-150, -20); ctx.lineTo(-150, -60); ctx.lineTo(-90, -70); ctx.lineTo(-50, -115); ctx.lineTo(60, -115); ctx.lineTo(100, -70); ctx.lineTo(150, -62); ctx.lineTo(150, -20); ctx.closePath(); fillStroke(col, 4);
  ctx.beginPath(); ctx.moveTo(-40, -106); ctx.lineTo(55, -106); ctx.lineTo(86, -72); ctx.lineTo(-78, -72); ctx.closePath(); fillStroke("#C9D6E3", 3); line(10, -106, 10, -72, 4);
  if (o.door) { ctx.save(); ctx.translate(-20, -70); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-70, -10); ctx.lineTo(-74, 46); ctx.lineTo(0, 50); ctx.closePath(); fillStroke(col, 4); ctx.restore(); }
  for (const wx of [-90, 95]) { ctx.fillStyle = "#2A2F38"; circle(wx, -18, 30); ctx.fill(); ctx.fillStyle = "#9AA3AE"; circle(wx, -18, 12); ctx.fill(); }
  if (o.lights) { ctx.fillStyle = "#FFF3C4"; rr(138, -58, 14, 16, 4); ctx.fill(); glow(170, -50, 90, 0.5 * o.lights); }
  if (o.exhaust != null) for (let k = 0; k < 4; k++) { const ph = (o.exhaust * 0.7 + k / 4) % 1; ctx.fillStyle = `rgba(230,235,240,${0.45 * (1 - ph)})`; circle(-165 - ph * 70, -28 - ph * 20, 10 + ph * 18); ctx.fill(); }
  ctx.restore();
}
function street(P, gy = 820) { ctx.fillStyle = P.street; ctx.fillRect(-200, gy, 2320, 500); ctx.fillStyle = "#8995A3"; ctx.fillRect(-200, gy, 2320, 26); ctx.strokeStyle = "rgba(240,240,240,.5)"; ctx.lineWidth = 8; ctx.setLineDash([60, 50]); ctx.beginPath(); ctx.moveTo(-200, gy + 150); ctx.lineTo(2120, gy + 150); ctx.stroke(); ctx.setLineDash([]); }

// ---------------------------------------------------------------- scenes (film space)
function fCity(t, lt, S) {   // empty city panorama with abandoned cars
  const P = PAL[S.pal || "day"]; sky(P.sky0, P.sky1, 760); skyline(t, P, { gy: 640 });
  ctx.fillStyle = P.b0; ctx.fillRect(-420, 600, 2760, 740); ctx.fillStyle = "rgba(255,255,255,.08)"; ctx.fillRect(-420, 600, 2760, 740);
  const cols = ["#8C9DB2", "#A3B1C2", "#7F90A6", "#99A8BA", "#8A99AD"]; for (let k = 0; k < 6; k++) building(-60 + k * 340, 830, 300, 360 + (k % 3) * 90, cols[k % 5], P, { seed: k + 3 });
  street(P, 830); const ex = t * 1.4;
  if (S.cars !== false) { car(330, 1000, 1.1, "#A35D5D", { door: true, lights: 1, exhaust: ex }); car(860, 1040, 1.15, "#6F8F7A", { flip: true, door: true, lights: 1, exhaust: ex + 0.3 }); car(1420, 990, 1.05, "#C9B27A", { door: true, exhaust: ex + 0.6 }); }
  else { ctx.fillStyle = "rgba(255,255,255,.5)"; for (let k = 0; k < 14; k++) { const ph = (t * 0.06 + rnd(k)) % 1; ctx.fillRect(-100 + ph * 2200, 880 + rnd(k * 3) * 300, 18, 4); } }
}
function fFace(t, lt, S) {   // close-up like the reference: big head fills the frame
  ctx.save(); ctx.filter = "blur(10px)"; if (S.bg === "dark") { sky("#1B2130", "#2A3244"); if (S.sos && sosOn(t, S.sos)) glow(1500, 200, 600, 0.35, "255,240,200"); } else if (S.bg === "warm") { sky("#2A2218", "#4A3A26"); glow(1500, 500, 800, 0.5, "255,210,140"); } else if (S.bg === "street") fCity(t, lt, { pal: "day", cars: false }); else bedroom(t); ctx.restore();
  ctx.fillStyle = "rgba(16,20,30,.22)"; ctx.fillRect(-420, -200, 2760, 2000);
  const look = S.dart ? Math.sin(lt * 2.4) * 0.9 : (S.look || 0), push = 1 + 0.02 * Math.sin(lt * 3);
  kid(960, 2180, { s: 4.4 * push, mood: S.mood || "wide", look });
}
