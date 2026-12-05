// ---------------------------------------------------------------- Trailer „Starte hier“: two own scenes on top of the Folge 24 scene set
function fmtDE(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
function fCounter(t, lt, S) {   // night rooftop: MENSCHEN AUF DER ERDE rolls 8,2 Mrd → 1
  bgv("#03050C", "#121A33", -500, 1000); stars(160, 850, 3); cityBelow(t, 960, {});
  ctx.fillStyle = "#151B2B"; ctx.fillRect(-500, 1250, 2080, 1200); line(-500, 1120, 1600, 1120, 14, "#3A4566"); for (let x = -460; x < 1600; x += 90) line(x, 1120, x, 1250, 9, "#2C3550");
  kid(540, 1300, { s: 1.15, back: true }); wind(t, 20, 0.25);
  const u = clamp((t - S.r0) / (S.r1 - S.r0)), e = eio(u), n = u >= 1 ? 1 : Math.max(1, Math.round(Math.exp(Math.log(8.2e9) * (1 - e))));
  const sh = 1 - clamp((t - S.s - 1.6) / 0.3); if (sh > 0) { ctx.save(); ctx.globalAlpha = sh; chip("STARTE HIER", 540, 330, 64, "#FFD23F", "#1C2433", 1, { rot: -0.03 }); ctx.restore(); }
  txt("MENSCHEN AUF DER ERDE", 540, 470, MS(54, 900), "#FFFFFF", { stroke: 12, strokeColor: "#111" });
  if (n > 1) txt(fmtDE(n), 540, 640, `700 ${n > 9.99e8 ? 104 : 120}px "JetBrains Mono", monospace`, "#FFD23F", { stroke: 16, strokeColor: "#111" });
  else { const p = 1 + 0.06 * Math.sin((t - S.r1) * 9) + 0.25 * Math.max(0, 1 - (t - S.r1) / 0.25); glow(540, 690, 420, 0.35, "255,70,70"); ctx.save(); ctx.translate(540, 690); ctx.scale(p, p); txt("1", 0, 0, `700 300px "JetBrains Mono", monospace`, "#FF4D4D", { stroke: 22, strokeColor: "#111" }); ctx.restore(); }
}
function fEnd(t, lt, S) {   // end card: start with Tag 1, follow for Tag 3
  bgv("#0B1020", "#1A2348"); stars(120, 1900, 7, 0.7); if (sosOn(t, 0)) glow(880, 260, 600, 0.2, "255,240,200");
  const up = S.folg && t > S.folg, bob = Math.sin(t * 5) * 8; kid(540, 1640 + bob, { s: 2.4, mood: up ? "shout" : "happy", arm: up ? "shout" : "down", look: Math.sin(t * 1.3) * 0.5 });
  chip("STARTE BEI TAG 1", 540, 380, 70, "#FFD23F", "#1C2433", clamp((t - S.s) / 0.35), { rot: -0.02 });
  const a = clamp((t - S.s - 0.3) / 0.3); txt("angepinnt auf meinem Profil", 540, 500, MS(40, 800), `rgba(255,255,255,${0.9 * a})`, { stroke: 8, strokeColor: "#111" });
  if (S.folg && t > S.folg) { const p = 1 + 0.05 * Math.sin(t * 8); ctx.save(); ctx.translate(540, 1150); ctx.scale(p, p); chip("FOLG FÜR TAG 3", 0, 0, 66, "#FF4D4D", "#FFFFFF", clamp((t - S.folg) / 0.3)); ctx.restore(); }
}
DRAW.counter = fCounter; DRAW.endcard = fEnd;
