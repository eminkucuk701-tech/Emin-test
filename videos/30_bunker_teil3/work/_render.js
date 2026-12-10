
// ---------------------------------------------------------------- Folge 23 v2: full 9:16 frame (no letterbox), HUD on top, big captions, shake/punch everywhere
const BS = 1080 / 960, CAPY = 1262, KEYC = "#FFD23F";
const MONO = (s) => `700 ${s}px "JetBrains Mono", monospace`;
const GRAIN = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"); const d = g.createImageData(256, 256); const r = rng(23); for (let i = 0; i < d.data.length; i += 4) { const v = r() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); return c; })();
const RB = document.createElement("canvas"); RB.width = W; RB.height = H; const RBX = RB.getContext("2d");
const DRAW = { wheel: fWheel, hatch: fHatch, p2end: fP2End, open: fOpen, shaft: fShaft, climb: fClimb, canary: fCanary, kevhat: fKevHat, tunnel: fTunnel, wall: fWall,
  chalk: fChalk, transmitter: fTransmitter, matchbox: fMatchbox, up: fUp, behind: fBehind, choicec: fChoiceC, eyes: fEyes };
function keyAt(K, t) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const [a, va] = K[i - 1], [b, vb] = K[i]; return lerp(va, vb, (t - a) / Math.max(1e-6, b - a)); } return K[K.length - 1][1]; }
function dayAt(t) { return keyAt(DAYS, t); }
function resAt(t, k) { return clamp(keyAt(RES[k], t)); }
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
  const zb = clamp(1 - Math.abs(t - CUT1 + 0.04) / 0.28);   // zoom blur on the dive into panel A
  if (zb > 0) { RBX.globalCompositeOperation = "copy"; RBX.drawImage(MAIN.canvas, 0, 0); RBX.globalCompositeOperation = "source-over"; ctx.save(); ctx.globalAlpha = 0.24 * zb;
    for (let k = 1; k <= 3; k++) { const s = 1 + 0.04 * k * zb; ctx.drawImage(RB, 540 - 540 * s, 960 - 960 * s, 1080 * s, 1920 * s); } ctx.restore(); }
  stamps(t); rewind(t);
  for (const [ft, fa, col] of FLASHES) if (t >= ft && t < ft + 0.2) { ctx.fillStyle = col.replace("A", String(fa * (1 - (t - ft) / 0.2))); ctx.fillRect(0, 0, W, H); }
  if (q > 0.2) { RBX.globalCompositeOperation = "copy"; RBX.drawImage(MAIN.canvas, 0, 0); RBX.globalCompositeOperation = "source-over"; ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.18 * q; ctx.drawImage(RB, 12 * q, 0); ctx.restore(); }   // chromatic smear on big hits
  const vg = ctx.createRadialGradient(540, 900, 380, 540, 900, 1250); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,6,.6)"); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = 0.07; ctx.globalCompositeOperation = "overlay"; const ox = -Math.floor(rnd(Math.floor(t * 24)) * 256), oy = -Math.floor(rnd(Math.floor(t * 24) + 1) * 256);
  for (let y = oy; y < H; y += 256) for (let x = ox; x < W; x += 256) ctx.drawImage(GRAIN, x, y); ctx.restore();
}
function grade(S) {   // v3: night-blue grade like the reference (cool monochrome, accents survive partly)
  const red = false;
  const amt = ["math", "map", "count"].includes(S.id) ? 0.22 : 0.42;
  ctx.save(); ctx.globalCompositeOperation = "color"; ctx.fillStyle = `rgba(40,66,112,${amt})`; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = "multiply"; ctx.fillStyle = red ? "#D2D0DA" : "#BFCBE0"; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = "soft-light"; ctx.fillStyle = "rgba(18,28,58,.35)"; ctx.fillRect(0, 0, W, H); ctx.restore();
}
function stamps(t) {   // big "TAG 31" slams at every time jump
  for (const [a, s, col] of STAMPS) { const d = t - a; if (d < 0 || d > 1.0) continue; const u = d < 0.12 ? lerp(2.4, 1, eout(d / 0.12)) : 1 + 0.04 * (d - 0.12), al = clamp((1.0 - d) / 0.25);
    ctx.save(); ctx.globalAlpha = al; ctx.translate(540, 800); ctx.rotate(-0.05); ctx.scale(u, u); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = MS(190, 900); ctx.lineJoin = "round";
    ctx.lineWidth = 26; ctx.strokeStyle = "#000"; ctx.strokeText(s, 0, 0); ctx.fillStyle = col || KEYC; ctx.fillText(s, 0, 0); ctx.restore(); }
}
function rewind(t) {   // VHS rewind from TAG 97 back to TAG 1
  if (t < REW[0] || t > REW[1]) return; const a = Math.sin(Math.PI * clamp((t - REW[0]) / (REW[1] - REW[0])));
  RBX.globalCompositeOperation = "copy"; RBX.drawImage(MAIN.canvas, 0, 0); RBX.globalCompositeOperation = "source-over"; const f = Math.floor(t * 60);
  for (let y = 0, k = 0; y < H; k++) { const h = 14 + Math.floor(rnd(f * 17 + k) * 60), dx = (rnd(f * 5 + k * 3) - 0.5) * 110 * a; ctx.drawImage(RB, 0, y, W, h, dx, y, W, h); y += h; }
  ctx.fillStyle = `rgba(255,255,255,${0.12 * a})`; for (let k = 0; k < 5; k++) { const y = (t * 1400 + k * 400) % H; ctx.fillRect(0, y, 1080, 8 + k * 2); }
  ctx.fillStyle = "#FFFFFF"; ctx.font = MONO(58); ctx.textAlign = "left"; ctx.textBaseline = "top"; ctx.fillText("◀◀ REW", 60, 470);
}
function hud(t) {   // series title, big day counter, resource bars – fades out for the A/B choice
  const p2 = t > P2S - 0.15 && t < CUTA + 0.3 ? Math.max(1 - clamp((t - P2S + 0.15) / 0.15), clamp((t - CUTA) / 0.3)) : 1;   // hidden on Teil 2's end card
  const al = Math.min(1 - clamp((t - ENDCARD + 0.2) / 0.4), clamp((t - HUDIN) / 0.35), p2); if (al <= 0) return; ctx.save(); ctx.globalAlpha = al;
  const g = ctx.createLinearGradient(0, 0, 0, 470); g.addColorStop(0, "rgba(0,0,0,.82)"); g.addColorStop(0.75, "rgba(0,0,0,.45)"); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 470);
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  if (t >= DWIN[0] && t < DWIN[1]) { const m = keyAt(DEPTH, t), moving = Math.abs(keyAt(DEPTH, t + 0.05) - m) > 0.01, s0 = `TIEFE  −${String(Math.round(m)).padStart(2, "0")} M`;   // depth meter while you climb down
    ctx.font = MONO(44); const w = ctx.measureText(s0).width + 50, k = backOut(clamp((t - DWIN[0]) / 0.3)); ctx.save(); ctx.translate(540, 183); ctx.scale(k, k);
    ctx.fillStyle = moving ? "rgba(150,110,20,.9)" : "rgba(28,70,110,.88)"; rr(-w / 2, -33, w, 62, 14); ctx.fill(); ctx.fillStyle = "#FFFFFF"; ctx.fillText(s0, 0, 0); ctx.restore(); }
  else { ctx.font = MS(40, 900); ctx.fillStyle = "#FFFFFF"; const TT = "100 TAGE IM BUNKER · TEIL 3 (A)"; ctx.fillText(TT, 520, 180); ctx.fillStyle = "#E5483B"; circle(540 + ctx.measureText(TT).width / 2 + 2, 180, 9); ctx.fill(); }
  const d = Math.floor(dayAt(t) + 1e-6), rolling = Math.abs(dayAt(t + 0.05) - dayAt(t)) > 0.01, pop = rolling ? 1.06 : 1;
  ctx.save(); ctx.translate(540, 262); ctx.scale(pop, pop); ctx.font = MONO(96); ctx.lineJoin = "round"; ctx.lineWidth = 12; ctx.strokeStyle = "#000"; ctx.strokeText(`TAG ${String(d).padStart(3, "0")}`, 0, 0);
  ctx.fillStyle = rolling ? KEYC : d >= 97 ? "#FF5A45" : "#FFFFFF"; ctx.fillText(`TAG ${String(d).padStart(3, "0")}`, 0, 0); ctx.restore();
  const items = [["WASSER", "water", "#6FB7F0"], ["ESSEN", "food", "#F0A04B"], ["LUFT", "air", "#7FD6B0"], ["PSYCHE", "mind", "#C49BF0"]];
  items.forEach(([lab, k, col], i) => { const x = 62 + i * 245, y = 345, v = resAt(t, k), low = v < 0.22, bl = low ? 0.55 + 0.45 * Math.sin(t * 10) : 1;
    ctx.font = MONO(26); ctx.textAlign = "left"; ctx.fillStyle = low ? "#FF6B5A" : "#D5DAE2"; ctx.fillText(lab, x, y); ctx.textAlign = "right"; ctx.fillText(`${Math.round(v * 100)}%`, x + 215, y);
    ctx.fillStyle = "rgba(30,35,44,.9)"; rr(x, y + 20, 215, 20, 10); ctx.fill(); ctx.globalAlpha = al * bl; ctx.fillStyle = low ? "#FF5A45" : col; rr(x, y + 20, Math.max(20, 215 * v), 20, 10); ctx.fill(); ctx.globalAlpha = al; });
  ctx.restore();
}
function p2chip(t) {   // on Teil 2's end card: "ENDE VON TEIL 2" flips to "DU HAST GEWÄHLT: A" when A is picked
  if (t < P2S || t > CUTA + 0.05) return; const al = Math.min(clamp((t - P2S) / 0.15), 1 - clamp((t - CUTA + 0.25) / 0.3)); ctx.save(); ctx.globalAlpha = al;
  const g = ctx.createLinearGradient(0, 0, 0, 330); g.addColorStop(0, "rgba(0,0,0,.8)"); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 330);
  ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = MS(44, 900); ctx.fillStyle = "#FFFFFF"; ctx.fillText("100 TAGE IM BUNKER", 540, 160);
  const on = t >= SEL, s = on ? "DU HAST GEWÄHLT: A" : "ENDE VON TEIL 2", u = on ? backOut(clamp((t - SEL) / 0.25)) : 1;
  ctx.font = MS(42, 900); const w = ctx.measureText(s).width + 64; ctx.save(); ctx.translate(540, 240); ctx.scale(u, u);
  ctx.fillStyle = on ? KEYC : "rgba(60,66,80,.95)"; rr(-w / 2, -34, w, 68, 34); ctx.fill(); ctx.fillStyle = on ? "#111" : "#FFFFFF"; ctx.fillText(s, 0, 2); ctx.restore();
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
function morse(t) {   // · · ·  — — —  · · ·  pops in with every knock
  if (t < MORSE.a || t > MORSE.b + 0.1) return; ctx.save(); const al = clamp((MORSE.b + 0.1 - t) / 0.12); ctx.globalAlpha = al; let x = 540 - 410;
  MORSE.s.forEach(([k, ty], i) => { const w = ty === "." ? 44 : 96, gap = i % 3 === 2 ? 70 : 26, cx = x + w / 2; x += w + gap; if (t < k) return; const u = backOut((t - k) / 0.18), hot = t - k < 0.25;
    ctx.save(); ctx.translate(cx, 610); ctx.scale(u, u); ctx.fillStyle = "#000"; rr(-w / 2 - 7, -29, w + 14, 58, 29); ctx.fill(); ctx.fillStyle = hot ? KEYC : "#FFFFFF"; rr(-w / 2, -22, w, 44, 22); ctx.fill(); ctx.restore(); });
  ctx.restore();
}
function endCta(t) {
  if (t < ENDHOLD) return; const u = backOut((t - ENDHOLD) / 0.35); ctx.save(); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.translate(540, 1330); ctx.scale(u, u); ctx.lineJoin = "round";
  ctx.font = MS(150, 900); ctx.lineWidth = 18; ctx.strokeStyle = "#000"; ctx.strokeText("A ODER B?", 0, 0); ctx.fillStyle = KEYC; ctx.fillText("A ODER B?", 0, 0);
  ctx.font = MS(50, 900); ctx.lineWidth = 10; ctx.strokeText("SCHREIB ES IN DIE KOMMENTARE", 0, 118); ctx.fillStyle = "#FFFFFF"; ctx.fillText("SCHREIB ES IN DIE KOMMENTARE", 0, 118); ctx.restore();
}
function coverOverlay() {
  ctx.save(); const g = ctx.createLinearGradient(0, 0, 0, 760); g.addColorStop(0, "rgba(0,0,0,.85)"); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 760);
  ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
  ctx.font = MS(170, 900); ctx.lineWidth = 22; ctx.strokeStyle = "#000"; ctx.strokeText("100 TAGE", 540, 380); ctx.fillStyle = "#FFF"; ctx.fillText("100 TAGE", 540, 380);
  ctx.strokeText("IM BUNKER", 540, 555); ctx.fillStyle = KEYC; ctx.fillText("IM BUNKER", 540, 555);
  const g2 = ctx.createLinearGradient(0, 1180, 0, 1500); g2.addColorStop(0, "rgba(0,0,0,0)"); g2.addColorStop(0.4, "rgba(0,0,0,.65)"); g2.addColorStop(1, "rgba(0,0,0,.65)"); ctx.fillStyle = g2; ctx.fillRect(0, 1180, W, 320);
  ctx.font = MS(76, 900); ctx.lineWidth = 14; ctx.strokeText("TAG 105: DAS RAD", 540, 1290); ctx.fillStyle = "#FFF"; ctx.fillText("TAG 105: DAS RAD", 540, 1290);
  ctx.strokeText("DREHT SICH VON SELBST.", 540, 1385); ctx.fillStyle = "#FF5A45"; ctx.fillText("DREHT SICH VON SELBST.", 540, 1385); ctx.restore();
}
function render(t) {
  ctx = MAIN; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = "none"; ctx.globalCompositeOperation = "source-over"; ctx.letterSpacing = "0px";
  film(t);
  if (COVER) { coverOverlay(); return; }
  bottomShade(); hud(t); p2chip(t); factCards(t); overlays(t); captions(t); endCta(t);
  if (t > DUR - 0.35) { ctx.fillStyle = `rgba(0,0,0,${clamp((t - DUR + 0.35) / 0.35)})`; ctx.fillRect(0, 0, W, H); }
}
Promise.all([document.fonts.load(MS(64, 900)), document.fonts.load(MS(40, 800)), document.fonts.load(MS(24, 600)), document.fonts.load(MONO(40))]).then(() => {
  const tl = gsap.timeline({ paused: true }); const st = { t: 0 };
  tl.fromTo(st, { t: 0 }, { t: DUR, duration: DUR, ease: "none", onUpdate: () => render(COVER ? COVER_T : st.t) }, 0);
  render(COVER ? COVER_T : 0); window.__timelines["world"] = tl; markReady();
});
