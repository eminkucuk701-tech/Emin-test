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
function clockFace(x, y, r, hours) {
  ctx.save(); ctx.fillStyle = "rgba(40,10,10,.35)"; circle(x + 8, y + 12, r + 18); ctx.fill();
  ctx.fillStyle = "#FF8A2A"; circle(x, y, r + 18); ctx.fill(); ctx.fillStyle = "#FFF8EC"; circle(x, y, r); ctx.fill();
  ctx.strokeStyle = "#4A2A2A"; for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, l = i % 5 ? 10 : 26; ctx.lineWidth = i % 5 ? 3 : 7; ctx.beginPath(); ctx.moveTo(x + Math.sin(a) * (r - 14), y - Math.cos(a) * (r - 14)); ctx.lineTo(x + Math.sin(a) * (r - 14 - l), y - Math.cos(a) * (r - 14 - l)); ctx.stroke(); }
  const ha = (hours % 12) / 12 * Math.PI * 2, ma = (hours % 1) * Math.PI * 2;
  ctx.lineCap = "round"; ctx.strokeStyle = "#2A1414"; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(ha) * r * 0.5, y - Math.cos(ha) * r * 0.5); ctx.stroke();
  ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(ma) * r * 0.78, y - Math.cos(ma) * r * 0.78); ctx.stroke();
  ctx.fillStyle = "#E8452E"; circle(x, y, 14); ctx.fill(); ctx.restore();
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

function tag(s, x, y, a, col = "#FF3B30") {
  if (a <= 0.01) return; ctx.save(); ctx.globalAlpha = a; ctx.font = OS(26, 700); const w = ctx.measureText(s).width + 70;
  ctx.fillStyle = "rgba(40,6,6,.72)"; rr(x - w / 2, y - 26, w, 52, 6); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 3; rr(x - w / 2, y - 26, w, 52, 6); ctx.stroke();
  txt("✕", x - w / 2 + 26, y + 1, OS(26, 700), col); txt(s, x + 14, y + 1, OS(26, 700), "#FFFFFF", { ls: 1 }); ctx.restore();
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
const GRAIN = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"); const d = g.createImageData(256, 256); const r = rng(77); for (let i = 0; i < d.data.length; i += 4) { const v = r() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); return c; })();
