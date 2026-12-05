
// ---------------------------------------------------------------- Folge 23 v2: full 9:16 frame (no letterbox), HUD on top, big captions, shake/punch everywhere
const BS = 1080 / 960, CAPY = 1262, KEYC = "#FFD23F";
const MONO = (s) => `700 ${s}px "JetBrains Mono", monospace`;
const GRAIN = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"); const d = g.createImageData(256, 256); const r = rng(23); for (let i = 0; i < d.data.length; i += 4) { const v = r() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); return c; })();
const RB = document.createElement("canvas"); RB.width = W; RB.height = H; const RBX = RB.getContext("2d");
const DRAW = { t2end: fT2End, street: fStreet, keks: fKeksCU, tag: fTagCU, radio: fRadioCU, face: fFaceN, dark: fDark, ubahn: fUbahn, tunnel: fTunnel, tape: fTape, choice3: fChoice3 };
function keyAt(K, t) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const [a, va] = K[i - 1], [b, vb] = K[i]; return lerp(va, vb, (t - a) / Math.max(1e-6, b - a)); } return K[K.length - 1][1]; }
function clockAt(t) { return keyAt(CLOCK, t); }
function menAt(t) { let s = MEN[0][1]; for (const [a, v] of MEN) if (t >= a) s = v; return s; }
function quakeAt(t) { let q = 0; for (const [a, amp, d] of QUAKES) { const u = (t - a) / d; if (u >= 0 && u < 1) q = Math.max(q, amp * Math.pow(1 - u, 1.6)); } return q; }
const PRE = {};
function knockShake(t, ks) { let s = 0; for (const k of ks || []) { const d = t - k; if (d >= 0 && d < 0.35) s = Math.max(s, 1 - d / 0.35); } return s; }
const RT = new Map();
function runtime(S, i) { if (!RT.has(i)) RT.set(i, Object.assign({}, S, S.p ? PRE[S.p](S) : {})); return RT.get(i); }
function sceneAt(t) { let i = 0; while (i + 1 < SCENES.length && t >= SCENES[i + 1].s) i++; return i; }
function camera(S, t) {
  const u = eio(clamp((t - S.s) / Math.max(0.5, S.e - S.s))); let z = lerp(S.z0 ?? 1.0, S.z1 ?? 1.06, u);
  let fx = lerp(S.fx0 ?? S.fx ?? 960, S.fx1 ?? S.fx ?? 960, u), fy = lerp(S.fy0 ?? S.fy ?? 600, S.fy1 ?? S.fy ?? 600, u);
  for (const [a, b, z2, x2, y2, ty] of S.moves || []) { const v = clamp((t - a) / Math.max(1e-3, b - a)); if (v <= 0) continue; const k = ty === "in" ? v * v * v : eio(v); z = lerp(z, z2, k); fx = lerp(fx, x2, k); fy = lerp(fy, y2, k); }   // scripted push / dive
  for (const p of PUNCH) { const d = t - p; if (d >= 0 && d < 0.4) z *= 1 + 0.09 * Math.sin(Math.PI * Math.min(1, d / 0.12)) * (d < 0.12 ? 1 : Math.max(0, 1 - (d - 0.12) / 0.28)) + 0.0; }
  const hx = 480 / z, hy = 853 / z, cx = clamp(fx, hx - 400, 2320 - hx), cy = clamp(fy, hy - 520, 1600 - hy);
  ctx.scale(z, z); ctx.translate(-cx, -cy);
}
function film(t) {
  const i = sceneAt(t), S = runtime(SCENES[i], i), q = quakeAt(t), f = Math.floor(t * 60);
  const sx = hash(f * 3 + 1) * 30 * q, sy = hash(f * 5 + 2) * 30 * q, rot = hash(f * 7 + 3) * 0.018 * q;
  const tr = t - S.s, settle = i > 0 && tr < 0.3 ? 0.06 * Math.pow(1 - tr / 0.3, 2) : 0;
  ctx.save(); ctx.fillStyle = "#0B0D12"; ctx.fillRect(0, 0, W, H);
  ctx.translate(540 + sx, 960 + sy); ctx.rotate(rot); ctx.scale(BS * (1 + settle), BS * (1 + settle)); camera(S, t); DRAW[S.id](t, t - S.s, S); ctx.restore();
  grade(S);
  const zb = clamp(1 - Math.abs(t - CUT1 + 0.04) / 0.28);   // zoom blur on the dive into door B
  if (zb > 0) { RBX.globalCompositeOperation = "copy"; RBX.drawImage(MAIN.canvas, 0, 0); RBX.globalCompositeOperation = "source-over"; ctx.save(); ctx.globalAlpha = 0.24 * zb;
    for (let k = 1; k <= 3; k++) { const s = 1 + 0.04 * k * zb; ctx.drawImage(RB, 540 - 540 * s, 960 - 960 * s, 1080 * s, 1920 * s); } ctx.restore(); }
  stamps(t); rewind(t); ffwd(t);
  for (const [ft, fa, col] of FLASHES) if (t >= ft && t < ft + 0.2) { ctx.fillStyle = col.replace("A", String(fa * (1 - (t - ft) / 0.2))); ctx.fillRect(0, 0, W, H); }
  if (q > 0.2) { RBX.globalCompositeOperation = "copy"; RBX.drawImage(MAIN.canvas, 0, 0); RBX.globalCompositeOperation = "source-over"; ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.18 * q; ctx.drawImage(RB, 12 * q, 0); ctx.restore(); }   // chromatic smear on big hits
  const vg = ctx.createRadialGradient(540, 900, 380, 540, 900, 1250); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,6,.6)"); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = 0.07; ctx.globalCompositeOperation = "overlay"; const ox = -Math.floor(rnd(Math.floor(t * 24)) * 256), oy = -Math.floor(rnd(Math.floor(t * 24) + 1) * 256);
  for (let y = oy; y < H; y += 256) for (let x = ox; x < W; x += 256) ctx.drawImage(GRAIN, x, y); ctx.restore();
}
function grade(S) {   // v3: night-blue grade like the reference (cool monochrome, accents survive partly)
  const red = false;
  const amt = ["t2end", "choice3"].includes(S.id) ? 0.14 : S.id === "tag" ? 0.3 : 0.42;
  ctx.save(); ctx.globalCompositeOperation = "color"; ctx.fillStyle = `rgba(40,66,112,${amt})`; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = "multiply"; ctx.fillStyle = red ? "#D2D0DA" : "#BFCBE0"; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = "soft-light"; ctx.fillStyle = "rgba(18,28,58,.35)"; ctx.fillRect(0, 0, W, H); ctx.restore();
}
function stamps(t) {   // big "TAG 31" slams at every time jump
  for (const [a, s] of STAMPS) { const d = t - a; if (d < 0 || d > 1.0) continue; const u = d < 0.12 ? lerp(2.4, 1, eout(d / 0.12)) : 1 + 0.04 * (d - 0.12), al = clamp((1.0 - d) / 0.25);
    ctx.save(); ctx.globalAlpha = al; ctx.translate(540, 800); ctx.rotate(-0.05); ctx.scale(u, u); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = MS(190, 900); ctx.lineJoin = "round";
    ctx.lineWidth = 26; ctx.strokeStyle = "#000"; ctx.strokeText(s, 0, 0); ctx.fillStyle = s.startsWith("03") ? "#FF5A45" : KEYC; ctx.fillText(s, 0, 0); ctx.restore(); }
}
function ffwd(t) {   // fast-forward into the flash-forward (03:11)
  if (t < FFW[0] || t > FFW[1]) return; const a = Math.sin(Math.PI * clamp((t - FFW[0]) / (FFW[1] - FFW[0])));
  RBX.globalCompositeOperation = "copy"; RBX.drawImage(MAIN.canvas, 0, 0); RBX.globalCompositeOperation = "source-over"; const f = Math.floor(t * 60);
  ctx.save(); ctx.globalAlpha = 0.5 * a; for (let k = 1; k <= 4; k++) ctx.drawImage(RB, -60 * k * a, 0); ctx.restore();
  ctx.fillStyle = `rgba(255,255,255,${0.16 * a})`; for (let k = 0; k < 7; k++) { const y = rnd(f * 3 + k) * H; ctx.fillRect(0, y, 1080, 4 + k); }
  ctx.fillStyle = "#FFFFFF"; ctx.font = MONO(58); ctx.textAlign = "left"; ctx.textBaseline = "top"; ctx.fillText("▶▶ FF", 60, 470);
}
function rewind(t) {   // VHS rewind from TAG 97 back to TAG 1
  if (t < REW[0] || t > REW[1]) return; const a = Math.sin(Math.PI * clamp((t - REW[0]) / (REW[1] - REW[0])));
  RBX.globalCompositeOperation = "copy"; RBX.drawImage(MAIN.canvas, 0, 0); RBX.globalCompositeOperation = "source-over"; const f = Math.floor(t * 60);
  for (let y = 0, k = 0; y < H; k++) { const h = 14 + Math.floor(rnd(f * 17 + k) * 60), dx = (rnd(f * 5 + k * 3) - 0.5) * 110 * a; ctx.drawImage(RB, 0, y, W, h, dx, y, W, h); y += h; }
  ctx.fillStyle = `rgba(255,255,255,${0.12 * a})`; for (let k = 0; k < 5; k++) { const y = (t * 1400 + k * 400) % H; ctx.fillRect(0, y, 1080, 8 + k * 2); }
  ctx.fillStyle = "#FFFFFF"; ctx.font = MONO(58); ctx.textAlign = "left"; ctx.textBaseline = "top"; ctx.fillText("◀◀ REW", 60, 470);
}
function hud(t) {   // Tag 2's HUD row (TAG pill · clock · MENSCHEN · +1 HUND) plus a countdown to 03:12 – fades out for the vote
  const al = Math.min(1 - clamp((t - ENDCARD + 0.2) / 0.4), clamp((t - HUDIN) / 0.35)); if (al <= 0) return; ctx.save(); ctx.globalAlpha = al;
  const g = ctx.createLinearGradient(0, 0, 0, 440); g.addColorStop(0, "rgba(0,0,0,.8)"); g.addColorStop(0.75, "rgba(0,0,0,.4)"); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 440);
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = KEYC; rr(54, 172, 136, 56, 28); ctx.fill(); ctx.font = MS(34, 900); ctx.fillStyle = "#14161C"; ctx.fillText("TAG 3", 122, 202);
  const m = clockAt(t), rolling = Math.abs(clockAt(t + 0.05) - m) > 0.2, late = m >= 1631.5, pop = rolling ? 1.08 : 1;
  ctx.save(); ctx.translate(340, 202); ctx.scale(pop, pop); ctx.font = MONO(64); ctx.lineJoin = "round"; ctx.lineWidth = 10; ctx.strokeStyle = "#000"; ctx.strokeText(hm(m), 0, 0);
  ctx.fillStyle = rolling ? KEYC : late || (m >= 1625 && m < 1700) ? "#FF5A45" : "#FFFFFF"; ctx.fillText(hm(m), 0, 0); ctx.restore();
  const men = menAt(t), mchg = MEN.some(([a]) => t >= a && t < a + 0.5 && a > 0); ctx.font = MS(36, 900); ctx.fillStyle = "#FFFFFF"; ctx.fillText("MENSCHEN:", 760, 202);
  ctx.save(); ctx.translate(968, 202); const mp = mchg ? 1 + 0.4 * (1 - clamp(MEN.reduce((s, [a]) => t >= a ? t - a : s, 9) / 0.5)) : 1; ctx.scale(mp, mp); ctx.font = MS(56, 900); ctx.fillStyle = "#FF5A45"; ctx.fillText(men, 0, 2); ctx.restore();
  ctx.font = MS(26, 900); const hw = ctx.measureText("+1 HUND").width + 36; ctx.fillStyle = KEYC; rr(1000 - hw, 262, hw, 44, 22); ctx.fill(); ctx.fillStyle = "#14161C"; ctx.fillText("+1 HUND", 1000 - hw / 2, 285);
  const left = Math.max(0, 1632 - m), bl = left <= 25 ? 0.6 + 0.4 * Math.sin(t * 10) : 1, s0 = left <= 0 ? "03:12 · ZU SPÄT" : left < 60 ? `BIS 03:12: NOCH ${Math.ceil(left - 0.01)} MIN` : `BIS 03:12: NOCH ${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, "0")} H`;
  ctx.font = MONO(36); const w = ctx.measureText(s0).width + 44; ctx.fillStyle = `rgba(160,26,20,${0.85 * bl})`; rr(60, 258, w, 54, 14); ctx.fill(); ctx.fillStyle = "#FFFFFF"; ctx.textAlign = "left"; ctx.fillText(s0, 82, 286);
  ctx.restore();
}
function t2chip(t) {   // on Tag 2's end card: "ENDE VON TAG 2" flips to "JETZT BEGINNT TAG 3" when KEKS is picked
  if (t > CUT1 + 0.05) return; const al = 1 - clamp((t - CUT1 + 0.25) / 0.3); ctx.save(); ctx.globalAlpha = al; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const on = t >= SEL, s = on ? "JETZT BEGINNT TAG 3" : "ENDE VON TAG 2", u = on ? backOut(clamp((t - SEL) / 0.25)) : 1;
  ctx.font = MS(38, 900); const w = ctx.measureText(s).width + 60; ctx.save(); ctx.translate(540, 290); ctx.scale(u, u);
  ctx.fillStyle = on ? KEYC : "rgba(60,66,80,.95)"; rr(-w / 2, -30, w, 60, 30); ctx.fill(); ctx.fillStyle = on ? "#111" : "#FFFFFF"; ctx.fillText(s, 0, 2); ctx.restore();
  ctx.restore();
}
function bottomShade() { const g = ctx.createLinearGradient(0, 1480, 0, 1920); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.55)"); ctx.fillStyle = g; ctx.fillRect(0, 1480, W, 440); }
function captions(t) {
  if (t >= ENDHOLD) return; let G0 = null; for (const g of CAPG) if (t >= g.t0 && t < g.t1) G0 = g; if (!G0) return;
  ctx.save(); ctx.font = MS(80, 900); ctx.textBaseline = "middle"; const vis = G0.w.filter((w) => t >= w.t0 - 0.03); if (!vis.length) { ctx.restore(); return; }
  const sp = ctx.measureText(" ").width + 10, wd = vis.map((w) => ctx.measureText(w.w.toUpperCase()).width), total = wd.reduce((a, b) => a + b, 0) + sp * (vis.length - 1); let x = 540 - total / 2;
  const sc = SPK[G0.w[0].line], lbl = SPKL[G0.w[0].line];
  vis.forEach((w, i) => { const age = t - w.t0, pop = 1 + 0.14 * Math.max(0, 1 - age / 0.12); ctx.save(); ctx.translate(x + wd[i] / 2, CAPY); ctx.scale(pop, pop); ctx.rotate(w.key ? -0.03 : 0); ctx.textAlign = "center"; ctx.lineJoin = "round";
    ctx.lineWidth = 16; ctx.strokeStyle = "#000"; ctx.strokeText(w.w.toUpperCase(), 0, 0); ctx.fillStyle = sc || (w.key ? KEYC : "#FFFFFF"); ctx.fillText(w.w.toUpperCase(), 0, 0); ctx.restore(); x += wd[i] + sp; });
  if (lbl) { ctx.font = MS(34, 900); ctx.textAlign = "center"; const lw = ctx.measureText(lbl).width + 44; ctx.fillStyle = sc; ctx.beginPath(); ctx.roundRect(540 - lw / 2, CAPY - 118, lw, 54, 27); ctx.fill(); ctx.fillStyle = "#111"; ctx.fillText(lbl, 540, CAPY - 90); }
  ctx.restore();
}
function factCards(t) {
  for (const [a, b, s] of CARDS) { if (t < a || t > b) continue; const u = backOut((t - a) / 0.3), al = clamp((b - t) / 0.2); ctx.save(); ctx.globalAlpha = al; ctx.translate(540, 450); ctx.scale(u, u); ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = MS(32, 900); const w = ctx.measureText(s).width + 56; ctx.fillStyle = "#E5483B"; rr(-w / 2, -32, w, 64, 12); ctx.fill(); ctx.fillStyle = "#FFF"; ctx.fillText(s, 0, 1); ctx.restore(); }
}
function overlays(t) {   // big words that slam / pop in
  for (const [a, b, s, y, size, col, style, rot] of OVL) { if (t < a || t > b) continue; const d = t - a, al = clamp((b - t) / 0.15);
    let k = 1; if (style === "slam") k = d < 0.12 ? lerp(2.3, 1, eout(d / 0.12)) : 1 + 0.03 * Math.sin(d * 6); else if (style === "pop") k = backOut(d / 0.25);
    ctx.save(); ctx.globalAlpha = al; ctx.translate(540, y); ctx.rotate(rot); ctx.scale(k, k); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round"; ctx.font = MS(size, 900);
    const lines = s.split("|"); lines.forEach((ln, j) => { const yy = (j - (lines.length - 1) / 2) * size * 1.05; ctx.lineWidth = size * 0.16; ctx.strokeStyle = "#111"; ctx.strokeText(ln, 0, yy); ctx.fillStyle = col; ctx.fillText(ln, 0, yy); });
    ctx.restore(); }
}
function endCta(t) {
  if (t < ENDHOLD) return; const u = backOut((t - ENDHOLD) / 0.35); ctx.save(); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.translate(540, 1420); ctx.scale(u, u); ctx.lineJoin = "round";
  ctx.font = MS(88, 900); ctx.lineWidth = 16; ctx.strokeStyle = "#000"; ctx.strokeText("RENNEN, RUFEN", 0, -50); ctx.fillStyle = KEYC; ctx.fillText("RENNEN, RUFEN", 0, -50); ctx.strokeText("ODER KEKS?", 0, 45); ctx.fillText("ODER KEKS?", 0, 45);
  ctx.font = MS(50, 900); ctx.lineWidth = 10; ctx.strokeText("SCHREIB ES IN DIE KOMMENTARE", 0, 150); ctx.fillStyle = "#FFFFFF"; ctx.fillText("SCHREIB ES IN DIE KOMMENTARE", 0, 150); ctx.restore();
}
function coverOverlay() {   // not used for the cover any more (branding/tools/make_covers.py); kept for --cover stills
  ctx.save(); const g = ctx.createLinearGradient(0, 0, 0, 760); g.addColorStop(0, "rgba(0,0,0,.85)"); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 760);
  ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round"; ctx.font = MS(150, 900); ctx.lineWidth = 22; ctx.strokeStyle = "#000"; ctx.strokeText("TAG 3", 540, 380); ctx.fillStyle = KEYC; ctx.fillText("TAG 3", 540, 380); ctx.restore();
}
function render(t) {
  ctx = MAIN; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = "none"; ctx.globalCompositeOperation = "source-over"; ctx.letterSpacing = "0px";
  film(t);
  if (COVER) { coverOverlay(); return; }
  bottomShade(); hud(t); t2chip(t); factCards(t); overlays(t); captions(t); endCta(t);
  if (t > DUR - 0.35) { ctx.fillStyle = `rgba(0,0,0,${clamp((t - DUR + 0.35) / 0.35)})`; ctx.fillRect(0, 0, W, H); }
}
Promise.all([document.fonts.load(MS(64, 900)), document.fonts.load(MS(40, 800)), document.fonts.load(MS(24, 600)), document.fonts.load(MONO(40)), document.fonts.load(CAVE(60))]).then(() => {
  const tl = gsap.timeline({ paused: true }); const st = { t: 0 };
  tl.fromTo(st, { t: 0 }, { t: DUR, duration: DUR, ease: "none", onUpdate: () => render(COVER ? COVER_T : st.t) }, 0);
  render(COVER ? COVER_T : 0); window.__timelines["world"] = tl; markReady();
});
