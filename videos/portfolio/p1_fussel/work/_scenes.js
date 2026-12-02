
// ---------------------------------------------------------------- Spot 1 "FlauschFix" lint shaver (fictional brand), portrait 1080×1920
const MINT = "#2FCFA6", CORAL = "#FF5C7A", INK = "#2A2140", BLUE = "#7FA7E0", BLUED = "#5E86C2", PILL = "#D3DDF0";
function bgA(c0 = "#FFDCE8", c1 = "#E7DBFF") { const g = ctx.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, c0); g.addColorStop(1, c1); ctx.fillStyle = g; ctx.fillRect(-400, -400, 1880, 2720);
  ctx.fillStyle = "rgba(255,255,255,.35)"; for (let i = 0; i < 46; i++) { circle(rnd(i * 3) * 1080, rnd(i * 7) * 1920, 6 + rnd(i) * 12); ctx.fill(); } }
function fuzz(x, y, r, col = PILL) { ctx.fillStyle = col; ctx.beginPath(); for (let k = 0; k < 11; k++) { const a = k / 11 * Math.PI * 2, q = r * (0.72 + 0.4 * rnd(Math.floor(x * 7 + y * 3) + k)); ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath(); ctx.fill(); ctx.strokeStyle = "rgba(70,70,110,.35)"; ctx.lineWidth = Math.max(1.2, r * 0.12); ctx.stroke(); }
function knit(x, y, w, h, col, dark, cw = 30) {
  ctx.fillStyle = col; ctx.fillRect(x, y, w, h); const rh = cw * 0.8; ctx.strokeStyle = dark; ctx.lineWidth = Math.max(2, cw * 0.13); ctx.lineCap = "round";
  for (let yy = y; yy < y + h; yy += rh) for (let xx = x; xx < x + w; xx += cw) { ctx.beginPath(); ctx.moveTo(xx + cw * 0.15, yy + rh * 0.1); ctx.lineTo(xx + cw * 0.5, yy + rh * 0.85); ctx.lineTo(xx + cw * 0.85, yy + rh * 0.1); ctx.stroke(); }
}
function sweaterPath(cx, cy, s) {
  ctx.beginPath(); ctx.moveTo(cx - 160 * s, cy - 270 * s); ctx.quadraticCurveTo(cx, cy - 190 * s, cx + 160 * s, cy - 270 * s); ctx.lineTo(cx + 320 * s, cy - 150 * s); ctx.lineTo(cx + 400 * s, cy + 170 * s);
  ctx.lineTo(cx + 290 * s, cy + 200 * s); ctx.lineTo(cx + 235 * s, cy - 10 * s); ctx.lineTo(cx + 235 * s, cy + 310 * s); ctx.lineTo(cx - 235 * s, cy + 310 * s); ctx.lineTo(cx - 235 * s, cy - 10 * s);
  ctx.lineTo(cx - 290 * s, cy + 200 * s); ctx.lineTo(cx - 400 * s, cy + 170 * s); ctx.lineTo(cx - 320 * s, cy - 150 * s); ctx.closePath();
}
function sweater(cx, cy, s, o = {}) {   // o.pills 0..1 density, o.clean(x, y) -> true where already shaved
  ctx.save(); sweaterPath(cx, cy, s); ctx.clip(); knit(cx - 420 * s, cy - 300 * s, 840 * s, 640 * s, o.col || BLUE, o.dark || BLUED, 30 * s);
  ctx.fillStyle = "rgba(0,0,0,.08)"; ctx.fillRect(cx - 420 * s, cy + 270 * s, 840 * s, 40 * s);
  if (o.pills) for (let i = 0; i < 320; i++) { const px = cx + (rnd(i * 5) - 0.5) * 800 * s, py = cy - 250 * s + rnd(i * 11) * 560 * s; if (rnd(i * 13) > o.pills) continue; if (o.clean && o.clean(px, py)) continue; fuzz(px, py, (7 + rnd(i) * 9) * s); }
  if (o.clean && o.shine) for (let i = 0; i < 30; i++) { const px = cx + (rnd(i * 17) - 0.5) * 700 * s, py = cy - 200 * s + rnd(i * 19) * 480 * s; if (!o.clean(px, py)) continue; const tw = 0.5 + 0.5 * Math.sin(o.shine * 8 + i); ctx.fillStyle = `rgba(255,255,255,${0.7 * tw})`; star(px, py, 10 * s * tw); }
  ctx.restore(); sweaterPath(cx, cy, s); ctx.strokeStyle = INK; ctx.lineWidth = 6 * s; ctx.lineJoin = "round"; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx - 160 * s, cy - 270 * s); ctx.quadraticCurveTo(cx, cy - 150 * s, cx + 160 * s, cy - 270 * s); ctx.stroke();
}
function star(x, y, r) { ctx.beginPath(); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, q = k % 2 ? r * 0.35 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath(); ctx.fill(); }
function shaver(x, y, s, ang = 0, o = {}) {   // (x, y) = middle of the cutting head
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  rbox(-58, -400, 116, 270, 52, "#FFFFFF", 6); rbox(-58, -400, 116, 70, 34, MINT, 6); ctx.fillStyle = "#FFFFFF"; circle(0, -250, 18); ctx.fill(); ctx.strokeStyle = MINT; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, -250, 9, -1.1, 4.25); ctx.stroke(); line(0, -262, 0, -248, 4, MINT);
  const off = o.open || 0; ctx.save(); ctx.translate(0, off * 70);
  rbox(-88, -150, 176, 118, 26, "rgba(214,236,255,.75)", 6); if (o.fill) { ctx.save(); rr(-82, -144, 164, 106, 22); ctx.clip(); for (let i = 0; i < 60 * o.fill; i++) fuzz(-70 + rnd(i * 3) * 140, -48 - rnd(i * 5) * 92 * o.fill, 11 + rnd(i) * 7); ctx.restore(); }
  rbox(-112, -40, 224, 62, 30, "#FFFFFF", 6); ctx.fillStyle = "#C9CFDC"; for (let i = -4; i <= 4; i++) { circle(i * 23, -9, 6.5); ctx.fill(); } ctx.restore();
  if (o.buzz) for (let k = 0; k < 3; k++) { const ph = (o.buzz * 3 + k / 3) % 1; ctx.strokeStyle = `rgba(47,207,166,${0.8 * (1 - ph)})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, -10, 130 + ph * 90, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
  ctx.restore();
}
function handHold(x, y, s, ang = 0) {   // hand pinching from above
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s); ctx.fillStyle = "#F2C6A8"; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineJoin = "round";
  rr(-70, -260, 140, 160, 60); ctx.fill(); ctx.stroke(); for (let k = 0; k < 4; k++) { rr(-66 + k * 34, -120, 30, 110, 15); ctx.fill(); ctx.stroke(); } rr(56, -190, 40, 120, 20); ctx.fill(); ctx.stroke();
  rbox(-80, -420, 160, 170, 30, "#3C3552", 6); ctx.restore();
}
function trashBin(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = "#8A8FA3"; poly([[-200, -280], [200, -280], [160, 120], [-160, 120]]); fillStroke("#8A8FA3", 7); rbox(-230, -320, 460, 52, 18, "#6E7389", 7); for (let k = -2; k <= 2; k++) line(k * 60, -220, k * 50, 80, 7, "rgba(42,33,64,.35)"); ctx.restore(); }
function chip(x, y, txt, col, u, icon) { if (u <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(backOut(u), backOut(u)); ctx.font = MS(44, 900); const w = ctx.measureText(txt).width + 130;
  ctx.fillStyle = "rgba(42,33,64,.15)"; rr(-w / 2 + 8, -44, w, 96, 48); ctx.fill(); rbox(-w / 2, -52, w, 96, 48, "#FFFFFF", 5); ctx.fillStyle = col; circle(-w / 2 + 52, -4, 30); ctx.fill(); if (icon) icon(-w / 2 + 52, -4);
  ctx.fillStyle = INK; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(txt, -w / 2 + 96, -2); ctx.restore(); }
function check(x, y, r, u) { if (u <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(backOut(u), backOut(u)); ctx.fillStyle = MINT; circle(0, 0, r); ctx.fill(); ctx.strokeStyle = "#FFF"; ctx.lineWidth = r * 0.22; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(-r * 0.42, 0); ctx.lineTo(-r * 0.1, r * 0.32); ctx.lineTo(r * 0.45, -r * 0.35); ctx.stroke(); ctx.restore(); }
function cartIcon(x, y, s, col = "#FFF") { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = col; ctx.lineWidth = 9; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(-46, -34); ctx.lineTo(-30, -34); ctx.lineTo(-16, 18); ctx.lineTo(34, 18); ctx.lineTo(44, -18); ctx.lineTo(-24, -18); ctx.stroke(); ctx.fillStyle = col; circle(-10, 36, 8); ctx.fill(); circle(28, 36, 8); ctx.fill(); ctx.restore(); }

// ---------------------------------------------------------------- shots
function fTrash(t, lt, S) {   // "Stopp! Wirf diesen Pulli nicht weg."
  bgA(); trashBin(540, 1600, 1.25); const sw = Math.sin(lt * 2.2) * 0.05 * (t < S.stop ? 1 : 0.3);
  ctx.save(); ctx.translate(540, 560); ctx.rotate(sw); sweater(0, 420, 0.95, { pills: 0.85 }); handHold(0, 150, 1.0); ctx.restore();
  if (t > S.stop) { const u = clamp((t - S.stop) / 0.2); ctx.save(); ctx.globalAlpha = u; ctx.fillStyle = CORAL; ctx.translate(880, 1120); ctx.rotate(0.2); rr(-90, -90, 180, 180, 30); ctx.fill(); ctx.fillStyle = "#FFF"; ctx.fillRect(-55, -14, 110, 28); ctx.restore(); }
}
function fMacro(t, lt, S) {   // magnifier on the pills
  bgA(); sweater(540, 980, 1.25, { pills: 0.8 });
  const r = 360, cx = 540, cy = 860 - 20 * eout(lt / 0.5); ctx.save(); ctx.beginPath(); circle(cx, cy, r); ctx.clip(); knit(cx - r, cy - r, 2 * r, 2 * r, BLUE, BLUED, 120);
  for (let i = 0; i < 9; i++) { const a = i * 2.39, d = 60 + (i * 47) % 260; fuzz(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.9, 40 + (i % 3) * 16); } ctx.restore();
  ctx.strokeStyle = INK; ctx.lineWidth = 26; circle(cx, cy, r); ctx.stroke(); ctx.strokeStyle = "#FFF"; ctx.lineWidth = 10; circle(cx, cy, r - 18); ctx.stroke();
  ctx.save(); ctx.translate(cx + r * 0.72, cy + r * 0.72); ctx.rotate(-0.78); rbox(-30, 0, 60, 300, 26, "#3C3552", 6); ctx.restore();
  ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.beginPath(); ctx.ellipse(cx - 140, cy - 160, 90, 40, -0.6, 0, 7); ctx.fill();
}
function laneClean(S, t) {   // three vertical shaving lanes, one after another
  const lanes = [380, 540, 700], y0 = 640, y1 = 1300, d = 0.75; const out = [];
  lanes.forEach((x, k) => { const p = clamp((t - S.sw - k * d) / d); if (p > 0) out.push([x, y0, y0 + (y1 - y0) * p]); }); return out;
}
function fShave(t, lt, S) {
  bgA("#FFE3EE", "#E2F6F0"); const L = laneClean(S, t), clean = (x, y) => L.some(([lx, a, b]) => Math.abs(x - lx) < 95 && y > a - 20 && y < b + 20);
  sweater(540, 980, 1.25, { pills: 0.85, clean, shine: t });
  let sx = 540, sy = 520, act = 0; for (let k = 2; k >= 0; k--) { const p = (t - S.sw - k * 0.75) / 0.75; if (p >= 0) { sx = [380, 540, 700][k]; sy = 640 + 660 * clamp(p); act = p <= 1 ? 1 : 0; break; } }
  if (t < S.sw) { sx = 540; sy = lerp(-300, 520, eout((t - S.s) / 0.5)); }
  const fill = clamp((t - S.sw) / 2.25); shaver(sx, sy, 0.95, 0, { fill, buzz: act ? t : 0 });
  if (act) for (let i = 0; i < 10; i++) { const ph = (t * 3 + i / 10) % 1; fuzz(sx + Math.sin(i * 3) * 60 * ph, sy - 40 - ph * 120, 8 * (1 - ph)); }
  const left = Math.max(0, 10 - Math.floor(Math.max(0, t - S.sw) * 4.4)); ctx.save(); ctx.translate(540, 320); rbox(-170, -55, 340, 110, 55, INK, 0); ctx.fillStyle = "#FFF"; ctx.font = MONO(60); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(`⏱ ${String(left).padStart(2, "0")} SEK`, 0, 4); ctx.restore();
}
function podium() { ctx.fillStyle = "rgba(42,33,64,.12)"; ctx.beginPath(); ctx.ellipse(540, 1250, 330, 70, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#FFFFFF"; ctx.beginPath(); ctx.ellipse(540, 1215, 300, 62, 0, 0, 7); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke(); }
function fProduct(t, lt, S) {   // hero shot + three feature chips
  bgA("#E9DBFF", "#FFDCE8"); ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = "#FFF"; for (let k = 0; k < 12; k++) { ctx.save(); ctx.translate(540, 820); ctx.rotate(k / 12 * Math.PI * 2 + lt * 0.2); ctx.fillRect(-20, 0, 40, 1200); ctx.restore(); } ctx.restore();
  podium(); const open = S.c3 && t > S.c3 ? Math.sin(Math.PI * clamp((t - S.c3) / 1.1)) : 0;
  shaver(540, 1180, 1.55, Math.sin(lt * 1.6) * 0.04, { fill: 0.8 * (1 - clamp((t - (S.c3 ?? 99) - 0.4) / 0.4)), open });
  if (open > 0.3) for (let i = 0; i < 12; i++) { const d = t - S.c3 - 0.3, ph = clamp(d / 0.8); fuzz(540 + Math.cos(i) * 260 * ph, 1080 + Math.sin(i * 2) * 120 * ph + ph * ph * 200, 14 * (1 - ph)); }
  chip(300, 470, "6 KLINGEN", MINT, clamp((t - S.c1) / 0.3), (x, y) => { ctx.strokeStyle = "#FFF"; ctx.lineWidth = 4; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.arc(x + k * 12, y, 10, 0, Math.PI); ctx.stroke(); } });
  chip(790, 620, "USB-C AKKU", CORAL, clamp((t - S.c2) / 0.3), (x, y) => { ctx.fillStyle = "#FFF"; ctx.fillRect(x - 14, y - 9, 26, 18); ctx.fillRect(x + 12, y - 4, 5, 8); });
  chip(330, 770, "1 KLICK LEER", "#8C6CF0", clamp((t - S.c3) / 0.3), (x, y) => { ctx.fillStyle = "#FFF"; circle(x, y, 9); ctx.fill(); });
}
function tileArt(kind, x, y, s) {
  if (kind === 0) { ctx.save(); ctx.translate(x, y); ctx.scale(0.32 * s, 0.32 * s); sweater(0, 0, 1, { col: "#E58E6E", dark: "#C8714F" }); ctx.restore(); }
  if (kind === 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = "#FFFFFF"; poly([[-100, -90], [-40, -110], [40, -110], [100, -90], [130, -30], [90, -10], [80, 110], [-80, 110], [-90, -10], [-130, -30]]); fillStroke("#FFFFFF", 6); ctx.beginPath(); ctx.arc(0, -110, 34, 0, Math.PI); ctx.stroke(); ctx.restore(); }
  if (kind === 2) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rbox(-140, -40, 280, 110, 26, "#7E9C8A", 6); rbox(-150, -90, 300, 70, 30, "#93B39F", 6); rbox(-170, -30, 50, 110, 20, "#6D8B79", 6); rbox(120, -30, 50, 110, 20, "#6D8B79", 6); line(-120, 80, -120, 110, 8); line(120, 80, 120, 110, 8); ctx.restore(); }
  if (kind === 3) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rbox(-70, -130, 140, 170, 40, "#4C4A63", 6); rbox(-90, 30, 200, 70, 26, "#4C4A63", 6); rbox(-50, -175, 100, 50, 18, "#5D5B76", 6); ctx.restore(); }
}
function fGrid(t, lt, S) {
  bgA("#FFE7D6", "#FFDCE8"); const labels = ["WOLLE", "BAUMWOLLE", "SOFA", "AUTOSITZ"], pos = [[300, 600], [780, 600], [300, 1060], [780, 1060]];
  pos.forEach(([x, y], k) => { const a = S.ticks[k], u = clamp((t - (S.s + k * 0.08)) / 0.25); if (u <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(backOut(u), backOut(u));
    rbox(-210, -210, 420, 420, 40, "#FFFFFF", 6); tileArt(k, 0, -20, 1); ctx.fillStyle = INK; ctx.font = MS(38, 900); ctx.textAlign = "center"; ctx.fillText(labels[k], 0, 170); ctx.restore(); check(x + 160, y - 160, 46, clamp((t - a) / 0.25)); });
}
function fSplit(t, lt, S) {   // before / after slider
  bgA("#E2F6F0", "#FFE3EE"); const p = S.after ? eio(clamp((t - S.after + 0.25) / 0.7)) : 0;
  const x0 = lerp(960, 540, p); const clean = (x) => x > x0;
  sweater(540, 980, 1.3, { pills: 0.9, clean: (x, y) => clean(x), shine: t });
  line(x0, 540, x0, 1420, 10, "#FFFFFF"); ctx.fillStyle = "#FFF"; circle(x0, 980, 46); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke(); ctx.fillStyle = INK; poly([[x0 - 26, 980], [x0 - 8, 962], [x0 - 8, 998]]); ctx.fill(); poly([[x0 + 26, 980], [x0 + 8, 962], [x0 + 8, 998]]); ctx.fill();
  ctx.font = MS(54, 900); ctx.textAlign = "center"; ctx.lineJoin = "round"; for (const [x, s, col, show] of [[290, "VORHER", CORAL, 1], [790, "NACHHER", MINT, p > 0.3]]) { if (!show) continue; ctx.lineWidth = 10; ctx.strokeStyle = "#FFF"; ctx.strokeText(s, x, 470); ctx.fillStyle = col; ctx.fillText(s, x, 470); }
}
function priceTag(x, y, s, txt, sub, col, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.fillStyle = col; poly([[-260, -110], [200, -110], [270, 0], [200, 110], [-260, 110]]); fillStroke(col, 7); ctx.fillStyle = "#FFF"; circle(190, 0, 18); ctx.fill(); ctx.stroke();
  ctx.fillStyle = col === "#FFFFFF" ? INK : "#FFF"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = MS(30, 800); ctx.fillText(sub, -40, -55); ctx.font = MS(96, 900); ctx.fillText(txt, -40, 25); ctx.restore(); }
function fPrice(t, lt, S) {
  bgA("#FFF0D6", "#FFDCE8"); priceTag(540, 560, 1.0, "60 €", "NEUER PULLI", "#FFFFFF", -0.06);
  if (t > S.cross) { const u = eout((t - S.cross) / 0.25); line(300, 620, 300 + 520 * u, 500, 18, CORAL); }
  if (t > S.pop) { const u = backOut((t - S.pop) / 0.35); priceTag(540, 1000, 1.25 * u, "19,99 €", "FLAUSCHFIX", MINT, 0.04); for (let i = 0; i < 40; i++) { const d = t - S.pop, a = i * 2.4, v = 300 + rnd(i) * 500; ctx.fillStyle = ["#FF5C7A", "#2FCFA6", "#FFD23F", "#8C6CF0"][i % 4]; ctx.save(); ctx.translate(540 + Math.cos(a) * v * d, 1000 + Math.sin(a) * v * d + 600 * d * d); ctx.rotate(d * 8 + i); ctx.fillRect(-10, -6, 20, 12); ctx.restore(); } }
}
function fCTA(t, lt, S) {
  bgA("#E9DBFF", "#FFDCE8"); podium(); shaver(540, 1180, 1.2, Math.sin(lt * 1.6) * 0.05, { fill: 0 });
  const pulse = 1 + 0.05 * Math.sin(lt * 7); ctx.save(); ctx.translate(540, 600); ctx.scale(pulse, pulse); ctx.fillStyle = "rgba(42,33,64,.2)"; rr(-392, -82, 784, 180, 90); ctx.fill(); rbox(-400, -96, 800, 180, 90, CORAL, 7); cartIcon(-300, -6, 1.1);
  ctx.fillStyle = "#FFF"; ctx.font = MS(50, 900); ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText("IN DEN WARENKORB", -230, -4); ctx.restore();
  if (S.tap && t > S.tap) { const d = t - S.tap, u = clamp(d / 0.35); ctx.strokeStyle = `rgba(255,255,255,${1 - u})`; ctx.lineWidth = 10; circle(690, 640, 30 + u * 120); ctx.stroke(); }
  const fy = S.tap ? 760 - 70 * Math.max(0, Math.sin(Math.PI * clamp((t - S.tap + 0.25) / 0.5))) : 760; ctx.save(); ctx.translate(700, fy + 60); ctx.rotate(-0.4); ctx.fillStyle = "#F2C6A8"; ctx.strokeStyle = INK; ctx.lineWidth = 6; rr(-24, -70, 48, 120, 24); ctx.fill(); ctx.stroke(); rr(-60, 20, 120, 130, 40); ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.translate(540, 400); ctx.rotate(-0.03); rbox(-260, -42, 520, 84, 42, INK, 0); ctx.fillStyle = "#FFD23F"; ctx.font = MS(38, 900); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("RABATT LÄUFT NOCH", 0, 2); ctx.restore();
}
const DRAW = { trash: fTrash, macro: fMacro, shave: fShave, product: fProduct, grid: fGrid, split: fSplit, price: fPrice, cta: fCTA };
function hudSpot(t) {   // brand pill top left
  ctx.save(); ctx.translate(48, 150); rbox(0, 0, 330, 76, 38, "#FFFFFF", 0); ctx.fillStyle = MINT; circle(40, 38, 20); ctx.fill(); ctx.fillStyle = "#FFF"; circle(40, 38, 8); ctx.fill();
  ctx.fillStyle = INK; ctx.font = MS(34, 900); ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText("FLAUSCHFIX", 74, 40); ctx.restore();
}
