
// ---------------------------------------------------------------- Spot 2 "Werner Haustechnik" (fictional SHK business): radiator bleeding tip, portrait 1080×1920
const NAVY = "#12355B", BLUE = "#1E6FD9", ORANGE = "#FF8A1F", HOT = "#E8513A", COLD = "#5BA8F0", WALL = "#EFE6DA", INK = "#1C2433";
function room(t, o = {}) {   // living-room wall, winter window, wooden floor
  ctx.fillStyle = WALL; ctx.fillRect(-400, -400, 1880, 2720); ctx.fillStyle = "rgba(0,0,0,.04)"; for (let x = -400; x < 1500; x += 120) ctx.fillRect(x, -400, 60, 2720);
  rbox(250, 230, 580, 520, 10, "#FFFFFF", 8); ctx.save(); rr(272, 252, 536, 476, 6); ctx.clip(); const g = ctx.createLinearGradient(0, 252, 0, 728); g.addColorStop(0, "#9DB4CF"); g.addColorStop(1, "#DCE6F0"); ctx.fillStyle = g; ctx.fillRect(272, 252, 536, 476);
  ctx.fillStyle = "#C8D6E4"; for (let k = 0; k < 6; k++) ctx.fillRect(272 + k * 95, 560 - (k % 3) * 60, 80, 300);
  ctx.fillStyle = "#FFFFFF"; for (let i = 0; i < 50; i++) { const ph = (t * 0.12 + rnd(i)) % 1; circle(272 + rnd(i * 3) * 536 + Math.sin(t + i) * 10, 252 + ph * 476, 3 + rnd(i) * 3); ctx.fill(); } ctx.restore();
  line(540, 230, 540, 750, 8, "#FFFFFF"); line(250, 490, 830, 490, 8, "#FFFFFF"); rbox(220, 740, 640, 34, 8, "#FFFFFF", 6);
  ctx.fillStyle = "#C99B6D"; ctx.fillRect(-400, 1460, 1880, 900); ctx.strokeStyle = "rgba(0,0,0,.12)"; ctx.lineWidth = 4; for (let y = 1500; y < 2300; y += 70) line(-400, y, 1480, y, 3, "rgba(0,0,0,.12)");
  ctx.fillStyle = "#FFFFFF"; ctx.fillRect(-400, 1430, 1880, 34);
}
function radiator(x, y, w, h, t, o = {}) {   // (x, y) = top-left
  ctx.save(); const ribs = 11, rw = w / ribs;
  for (let i = 0; i < ribs; i++) { rbox(x + i * rw + 3, y, rw - 6, h, 14, "#FAFAFA", 5); }
  if (o.thermal > 0) { ctx.save(); ctx.globalAlpha = o.thermal; for (let i = 0; i < ribs; i++) { rr(x + i * rw + 3, y, rw - 6, h, 14); ctx.save(); ctx.clip(); const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "#2B5FD9"); g.addColorStop(0.32, "#5BA8F0"); g.addColorStop(0.5, "#F5C344"); g.addColorStop(0.75, "#F07A2A"); g.addColorStop(1, "#D9332B"); ctx.fillStyle = g; ctx.fillRect(x, y, w, h); ctx.restore(); } ctx.restore(); }
  if (o.cut > 0) { ctx.save(); ctx.globalAlpha = o.cut; rbox(x, y, w, h, 18, "#DCEBFA", 6); const lvl = y + h * 0.32; ctx.fillStyle = "#4E9BE8"; ctx.fillRect(x + 6, lvl, w - 12, y + h - lvl - 6);
    for (let i = 0; i < 6; i++) { const wx = x + 10 + i * (w - 20) / 6; ctx.fillStyle = "rgba(255,255,255,.4)"; ctx.beginPath(); ctx.ellipse(wx + 40, lvl + 4, 40, 7, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = "#FFFFFF"; ctx.font = MS(46, 900); ctx.textAlign = "center"; ctx.fillText("LUFT", x + w / 2, y + h * 0.18); ctx.fillStyle = "#FFFFFF"; ctx.fillText("WASSER", x + w / 2, y + h * 0.7); ctx.restore(); }
  if (o.bubbles) for (let i = 0; i < 14; i++) { const ph = (t * 0.7 + rnd(i)) % 1, bx = x + 20 + rnd(i * 3) * (w - 40), by = y + h * (0.9 - ph * 0.65); ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 4; circle(bx + Math.sin(t * 4 + i) * 6, by, 6 + rnd(i) * 10); ctx.stroke(); }
  rbox(x - 40, y + 20, 44, 40, 8, "#D8D8D8", 5); rbox(x + w - 4, y + h - 130, 60, 90, 20, "#FFFFFF", 5);
  line(x + 40, y + h, x + 40, y + h + 120, 14, "#E0E0E0"); line(x + w - 40, y + h, x + w - 40, y + h + 120, 14, "#E0E0E0");
  ctx.restore();
}
function thermostat(x, y, s, val) {   // radiator knob 0..5
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = "rgba(0,0,0,.15)"; circle(10, 14, 170); ctx.fill(); ctx.fillStyle = "#FFFFFF"; circle(0, 0, 170); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.stroke();
  for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2; line(Math.cos(a) * 150, Math.sin(a) * 150, Math.cos(a) * 168, Math.sin(a) * 168, 8, "#D0D4DA"); }
  ctx.rotate(-val * 0.6); ctx.fillStyle = INK; ctx.font = MS(52, 900); ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ["❄", "1", "2", "3", "4", "5"].forEach((s2, k) => { const a = k * 0.6; ctx.save(); ctx.rotate(a); ctx.fillStyle = k === 5 ? HOT : INK; ctx.fillText(s2, 0, -108); ctx.restore(); });
  ctx.restore(); ctx.fillStyle = ORANGE; poly([[x, y - s * 190], [x - 22 * s, y - s * 225], [x + 22 * s, y - s * 225]]); ctx.fill();
}
function boiler(x, y, s, o = {}) {   // wall-hung gas boiler with pump switch + pressure gauge
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rbox(-260, -380, 520, 760, 30, "#FFFFFF", 8); rbox(-200, -310, 400, 120, 16, "#2B3445", 6);
  ctx.fillStyle = o.off ? "#5A6475" : "#4BD16A"; ctx.font = `700 60px "JetBrains Mono", monospace`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(o.off ? "AUS" : "62°C", 0, -250);
  rbox(-200, -140, 180, 90, 20, "#E6E9EE", 5); const on = !o.off; rbox(on ? -196 : -110, -136, 86, 82, 18, on ? "#4BD16A" : "#9AA3B0", 4); ctx.fillStyle = INK; ctx.font = MS(30, 800); ctx.fillText("PUMPE", -110, -20);
  gauge(110, -60, 80, o.bar ?? 1.5, o.zone);
  for (let k = -1; k <= 1; k++) line(k * 120, 380, k * 120, 520, 22, "#C9CDD3"); ctx.restore();
}
function gauge(x, y, r, bar, zone) {
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = "#FFFFFF"; circle(0, 0, r); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = r * 0.08; ctx.stroke();
  const a0 = Math.PI * 0.75, a1 = Math.PI * 2.25, ang = (b) => a0 + (a1 - a0) * b / 4;
  ctx.lineWidth = r * 0.16; ctx.strokeStyle = zone ? "#4BD16A" : "#BDE8C8"; ctx.beginPath(); ctx.arc(0, 0, r * 0.78, ang(1), ang(2)); ctx.stroke(); ctx.strokeStyle = "#F2B6AE"; ctx.beginPath(); ctx.arc(0, 0, r * 0.78, ang(3), ang(4)); ctx.stroke();
  ctx.fillStyle = INK; ctx.font = MS(r * 0.26, 900); ctx.textAlign = "center"; ctx.textBaseline = "middle"; for (let b = 0; b <= 4; b++) { const a = ang(b); ctx.fillText(String(b), Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55); }
  ctx.rotate(ang(bar)); line(0, 0, r * 0.72, 0, r * 0.07, HOT); ctx.restore(); ctx.fillStyle = INK; circle(x, y, r * 0.1); ctx.fill();
}
function bleedKey(x, y, s, ang) { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s); rbox(-20, -20, 40, 40, 6, "#B8BEC7", 5); rbox(-12, -120, 24, 100, 8, "#B8BEC7", 5); rbox(-80, -150, 160, 40, 18, "#9AA3B0", 5); ctx.restore(); }
function coin(x, y, r, a = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(Math.cos(a), 1); ctx.fillStyle = "#F5C344"; circle(0, 0, r); ctx.fill(); ctx.strokeStyle = "#C9932A"; ctx.lineWidth = r * 0.14; ctx.stroke(); ctx.fillStyle = "#C9932A"; ctx.font = MS(r * 1.1, 900); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("€", 0, 3); ctx.restore(); }
function stepBadge(n, title, u) { if (u <= 0) return; ctx.save(); ctx.translate(540, 360); ctx.scale(backOut(u), backOut(u)); rbox(-330, -70, 660, 140, 70, NAVY, 0); ctx.fillStyle = ORANGE; circle(-260, 0, 52); ctx.fill();
  ctx.fillStyle = "#FFF"; ctx.font = MS(64, 900); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(String(n), -260, 3); ctx.font = MS(46, 900); ctx.textAlign = "left"; ctx.fillText(title, -180, 3); ctx.restore(); }
// ---------------------------------------------------------------- shots
function fRadiator(t, lt, S) { room(t); const th = S.th ? clamp((t - S.th) / 0.4) : 0; radiator(170, 900, 740, 470, t, { thermal: th, bubbles: 1 });
  if (th > 0) { ctx.save(); ctx.globalAlpha = th; ctx.fillStyle = "#FFFFFF"; ctx.font = MS(40, 900); ctx.textAlign = "left"; rbox(170, 820, 240, 60, 30, "#2B5FD9", 0); ctx.fillStyle = "#FFF"; ctx.fillText("KALT", 236, 862); rbox(670, 1390, 240, 60, 30, HOT, 0); ctx.fillStyle = "#FFF"; ctx.fillText("WARM", 730, 1432); ctx.restore(); } }
function fAir(t, lt, S) { room(t); radiator(170, 900, 740, 470, t, { cut: clamp(lt / 0.4), bubbles: 1 });
  if (S.money && t > S.money) { const d = t - S.money; for (let i = 0; i < 18; i++) { const v = 0.6 + rnd(i) * 0.8, x = 540 + Math.cos(i * 1.9) * 420 * d * v, y = 1000 - 900 * d * v + 1400 * d * d; coin(x, y, 46, d * 9 + i); }
    const n = Math.min(99, Math.floor(d * 70)); ctx.save(); ctx.translate(540, 560); rbox(-260, -80, 520, 160, 40, NAVY, 0); ctx.fillStyle = "#FF8A7A"; ctx.font = MONO(84); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(`- ${n} €`, 0, 6); ctx.restore(); } }
function fTitle(t, lt, S) { ctx.fillStyle = NAVY; ctx.fillRect(-400, -400, 1880, 2720); ctx.fillStyle = "rgba(255,255,255,.05)"; for (let k = 0; k < 14; k++) { ctx.save(); ctx.translate(540, 900); ctx.rotate(k / 14 * Math.PI * 2 + lt * 0.15); ctx.fillRect(-30, 0, 60, 1400); ctx.restore(); }
  ctx.fillStyle = "#FFF"; ctx.font = MS(150, 900); ctx.textAlign = "center"; ctx.textBaseline = "middle"; const u = backOut(lt / 0.35); ctx.save(); ctx.translate(540, 640); ctx.scale(u, u); ctx.fillText("3 SCHRITTE", 0, 0); ctx.restore();
  [0, 1, 2].forEach((k) => { const v = clamp((lt - 0.3 - k * 0.22) / 0.3); if (v <= 0) return; ctx.save(); ctx.translate(300 + k * 240, 960); ctx.scale(backOut(v), backOut(v)); ctx.fillStyle = ORANGE; circle(0, 0, 90); ctx.fill(); ctx.fillStyle = "#FFF"; ctx.font = MS(100, 900); ctx.fillText(String(k + 1), 0, 6); ctx.restore(); });
  ctx.fillStyle = "#9FB4CC"; ctx.font = MS(52, 800); ctx.fillText("HEIZUNG ENTLÜFTEN", 540, 1180); }
function fStep1(t, lt, S) { room(t); radiator(170, 900, 740, 470, t, {}); const v = S.turn ? 1.5 + 3.5 * eio(clamp((t - S.turn) / 0.9)) : 1.5; thermostat(780, 980, 1.6, v); stepBadge(1, "AUFDREHEN", clamp(lt / 0.3)); }
function fPump(t, lt, S) { ctx.fillStyle = "#DDE3EA"; ctx.fillRect(-400, -400, 1880, 2720); for (let x = -400; x < 1500; x += 160) line(x, -400, x, 2400, 3, "rgba(0,0,0,.05)");
  boiler(540, 960, 1.25, { off: S.off && t > S.off }); stepBadge(1, "PUMPE AUS", 1);
  if (S.wait && t > S.wait) { const d = t - S.wait, u = backOut(d / 0.3); ctx.save(); ctx.translate(840, 600); ctx.scale(u, u); ctx.fillStyle = "#FFF"; circle(0, 0, 110); ctx.fill(); ctx.strokeStyle = NAVY; ctx.lineWidth = 12; ctx.stroke(); line(0, 0, 0, -70, 10, NAVY); ctx.save(); ctx.rotate(d * 12); line(0, 0, 80, 0, 8, ORANGE); ctx.restore(); ctx.fillStyle = NAVY; ctx.font = MS(44, 900); ctx.textAlign = "center"; ctx.fillText("1 STD", 0, 170); ctx.restore(); } }
function fValve(t, lt, S) {   // close-up on the bleed valve at the radiator's top corner
  ctx.fillStyle = WALL; ctx.fillRect(-400, -400, 1880, 2720); ctx.fillStyle = "rgba(0,0,0,.04)"; for (let x = -400; x < 1500; x += 120) ctx.fillRect(x, -400, 60, 2720);
  for (let i = 0; i < 6; i++) rbox(400 + i * 190, 700, 170, 1500, 40, "#FAFAFA", 7);
  rbox(250, 740, 160, 90, 18, "#D9DDE3", 6); rbox(200, 755, 60, 60, 10, "#B8BEC7", 6);
  const open = S.open ? eio(clamp((t - S.open) / 0.5)) : 0, close = S.close ? eio(clamp((t - S.close) / 0.4)) : 0, ang = (open - close) * Math.PI * 0.9;
  ctx.save(); ctx.translate(200, 785); ctx.rotate(ang); rbox(-30, -30, 60, 60, 8, "#9AA3B0", 6); rbox(-14, -140, 28, 120, 10, "#9AA3B0", 6); rbox(-90, -175, 180, 46, 20, "#6E7889", 6); ctx.restore();
  if (S.hiss && t > S.hiss && t < (S.water ?? 99)) { for (let i = 0; i < 26; i++) { const ph = (t * 2.5 + rnd(i)) % 1; ctx.strokeStyle = `rgba(150,170,190,${0.9 * (1 - ph)})`; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(170 - ph * 260, 760 - Math.sin(i) * ph * 200, 12 + ph * 34, 0, Math.PI * 1.5); ctx.stroke(); }
    ctx.fillStyle = INK; ctx.font = MS(90, 900); ctx.textAlign = "center"; ctx.save(); ctx.translate(340, 560); ctx.rotate(-0.1); ctx.fillText("PSSSSST", 0, 0); ctx.restore(); }
  if (S.water && t > S.water && t < (S.close ?? 99) + 0.6) { for (let i = 0; i < 8; i++) { const ph = (t * 1.8 + i / 8) % 1; ctx.fillStyle = "#4E9BE8"; ctx.beginPath(); ctx.ellipse(205, 830 + ph * 420, 16, 24, 0, 0, 7); ctx.fill(); } }
  if (S.towel && t > S.towel) { const u = eout(clamp((t - S.towel) / 0.4)); ctx.save(); ctx.translate(230, lerp(1900, 1270, u)); rbox(-200, -50, 400, 120, 20, HOT, 6); for (let k = 0; k < 3; k++) line(-180, -25 + k * 30, 180, -25 + k * 30, 6, "rgba(255,255,255,.6)"); ctx.restore(); }
  stepBadge(2, "ENTLÜFTEN", clamp(lt / 0.3));
}
function fGauge(t, lt, S) { ctx.fillStyle = "#DDE3EA"; ctx.fillRect(-400, -400, 1880, 2720); const b = S.zone ? lerp(0.7, 1.6, eio(clamp((t - S.zone + 0.5) / 1.2))) : 0.7;
  gauge(540, 880, 320, b, S.zone && t > S.zone); stepBadge(3, "DRUCK PRÜFEN", clamp(lt / 0.3));
  if (S.zone && t > S.zone) { const u = backOut((t - S.zone) / 0.35); ctx.save(); ctx.translate(540, 1270); ctx.scale(u, u); rbox(-210, -60, 420, 120, 60, "#4BD16A", 0); ctx.fillStyle = "#FFF"; ctx.font = MS(64, 900); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("1–2 BAR", 0, 4); ctx.restore(); } }
function van(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rbox(-330, -260, 560, 230, 30, "#FFFFFF", 7); ctx.fillStyle = "#FFFFFF"; poly([[230, -260], [330, -170], [340, -30], [230, -30]]); fillStroke("#FFFFFF", 7); poly([[240, -240], [310, -175], [240, -175]]); fillStroke("#BFD6EE", 5);
  ctx.fillStyle = ORANGE; ctx.fillRect(-330, -110, 670, 30); ctx.fillStyle = NAVY; ctx.font = MS(46, 900); ctx.textAlign = "center"; ctx.fillText("WERNER", -60, -190); ctx.font = MS(30, 800); ctx.fillText("HAUSTECHNIK", -60, -145);
  for (const wx of [-200, 220]) { ctx.fillStyle = "#2A2F38"; circle(wx, -20, 56); ctx.fill(); ctx.fillStyle = "#9AA3AE"; circle(wx, -20, 22); ctx.fill(); } ctx.restore(); }
function fCold(t, lt, S) { room(t); radiator(170, 900, 740, 470, t, { thermal: 0.85 });
  const sh = Math.sin(t * 40) * 6; kid(540 + sh, 1700, { s: 1.05, pose: "sit", arm: "knees", mood: "sad" }); ctx.fillStyle = "#8FB8E8"; ctx.save(); ctx.globalAlpha = 0.9; rr(400 + sh, 1360, 280, 330, 120); ctx.fill(); ctx.restore();
  ctx.fillStyle = "#FFFFFF"; for (let i = 0; i < 5; i++) { const ph = (t * 0.8 + i / 5) % 1; ctx.globalAlpha = 1 - ph; ctx.font = MS(50, 900); ctx.fillText("❄", 360 + i * 90, 1120 - ph * 200); } ctx.globalAlpha = 1;
  if (S.call && t > S.call) { const u = backOut((t - S.call) / 0.3); ctx.save(); ctx.translate(800, 1160); ctx.scale(u, u); ctx.rotate(Math.sin(t * 30) * 0.12); rbox(-80, -150, 160, 300, 30, "#1F2632", 6); rbox(-62, -120, 124, 220, 14, "#4BD16A", 0); ctx.fillStyle = "#FFF"; ctx.font = MS(70, 900); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("☎", 0, -10); ctx.restore(); } }
function fEnd(t, lt, S) { ctx.fillStyle = NAVY; ctx.fillRect(-400, -400, 1880, 2720); const g = ctx.createLinearGradient(0, 1100, 0, 1500); g.addColorStop(0, "#1B4A7A"); g.addColorStop(1, "#0E2A47"); ctx.fillStyle = g; ctx.fillRect(-400, 1100, 1880, 1400);
  ctx.fillStyle = "#2B3445"; ctx.fillRect(-400, 1380, 1880, 600); for (let k = 0; k < 8; k++) ctx.fillRect(-300 + k * 220 - ((lt * 900) % 220), 1470, 120, 14);
  const vx = lerp(1500, 560, eout(clamp(lt / 1.1))); van(vx, 1400, 1.05);
  const u = backOut(clamp((lt - 0.5) / 0.4)); ctx.save(); ctx.translate(540, 560); ctx.scale(u, u); ctx.fillStyle = ORANGE; circle(-250, 0, 70); ctx.fill(); ctx.fillStyle = "#FFF"; ctx.font = MS(80, 900); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("W", -250, 6);
  ctx.textAlign = "left"; ctx.font = MS(76, 900); ctx.fillText("WERNER", -160, -28); ctx.font = MS(44, 800); ctx.fillStyle = "#9FB4CC"; ctx.fillText("HAUSTECHNIK", -160, 40); ctx.restore();
  if (S.h48 && t > S.h48) { const v = backOut((t - S.h48) / 0.3); ctx.save(); ctx.translate(540, 830); ctx.scale(v, v); rbox(-300, -60, 600, 120, 60, ORANGE, 0); ctx.fillStyle = "#FFF"; ctx.font = MS(50, 900); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("IN 48 H BEI DIR", 0, 4); ctx.restore();
    ctx.globalAlpha = clamp((t - S.h48 - 0.4) / 0.3); ctx.fillStyle = "#FFFFFF"; ctx.font = MS(40, 800); ctx.textAlign = "center"; ctx.fillText("Termin über den Link im Profil", 540, 960); ctx.globalAlpha = 1; } }
const DRAW = { radiator: fRadiator, air: fAir, title: fTitle, step1: fStep1, pump: fPump, valve: fValve, gauge: fGauge, cold: fCold, end: fEnd };
function hudSpot(t) { ctx.save(); ctx.translate(48, 150); rbox(0, 0, 430, 76, 38, NAVY, 0); ctx.fillStyle = ORANGE; circle(40, 38, 22); ctx.fill(); ctx.fillStyle = "#FFF"; ctx.font = MS(26, 900); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("W", 40, 40);
  ctx.textAlign = "left"; ctx.font = MS(30, 900); ctx.fillText("WERNER HAUSTECHNIK", 74, 40); ctx.restore();
  ctx.save(); ctx.translate(1032, 188); rbox(-230, -38, 230, 76, 38, ORANGE, 0); ctx.fillStyle = "#FFF"; ctx.font = MS(32, 900); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("PROFI-TIPP", -115, 2); ctx.restore(); }
