
// ---------------------------------------------------------------- portfolio spot renderer: 9:16 canvas, punch zooms, shake, word overlays, captions
const CAPY = SPOTK.capy || 1335, KEYC = SPOTK.key || "#FFD23F", CAPC = SPOTK.capc || "#FFFFFF";
const MONO = (s) => `700 ${s}px "JetBrains Mono", monospace`;
const GRAIN = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"); const d = g.createImageData(256, 256); const r = rng(5); for (let i = 0; i < d.data.length; i += 4) { const v = r() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); return c; })();
function quakeAt(t) { let q = 0; for (const [a, amp, d] of QUAKES) { const u = (t - a) / d; if (u >= 0 && u < 1) q = Math.max(q, amp * Math.pow(1 - u, 1.6)); } return q; }
function sceneAt(t) { let i = 0; while (i + 1 < SCENES.length && t >= SCENES[i + 1].s) i++; return i; }
function camera(S, t) {
  const u = eio(clamp((t - S.s) / Math.max(0.5, S.e - S.s))); let z = lerp(S.z0 ?? 1.0, S.z1 ?? 1.05, u);
  for (const p of PUNCH) { const d = t - p; if (d >= 0 && d < 0.4) z *= 1 + 0.08 * (d < 0.1 ? d / 0.1 : Math.max(0, 1 - (d - 0.1) / 0.3)); }
  const fx = lerp(S.fx0 ?? S.fx ?? 540, S.fx1 ?? S.fx ?? 540, u), fy = lerp(S.fy0 ?? S.fy ?? 960, S.fy1 ?? S.fy ?? 960, u);
  ctx.translate(540, 960); ctx.scale(z, z); ctx.translate(-fx, -fy);
}
function film(t) {
  const i = sceneAt(t), S = SCENES[i], q = quakeAt(t), f = Math.floor(t * 60);
  const sx = hash(f * 3 + 1) * 26 * q, sy = hash(f * 5 + 2) * 26 * q, rot = hash(f * 7 + 3) * 0.014 * q;
  const tr = t - S.s, settle = i > 0 && tr < 0.25 ? 0.05 * Math.pow(1 - tr / 0.25, 2) : 0;
  ctx.save(); ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
  ctx.translate(540 + sx, 960 + sy); ctx.rotate(rot); ctx.scale(1 + settle, 1 + settle); ctx.translate(-540, -960);
  camera(S, t); DRAW[S.id](t, t - S.s, S); ctx.restore();
  for (const [ft, fa, col] of FLASHES) if (t >= ft && t < ft + 0.2) { ctx.fillStyle = col.replace("A", String(fa * (1 - (t - ft) / 0.2))); ctx.fillRect(0, 0, W, H); }
  const vg = ctx.createRadialGradient(540, 900, 520, 540, 900, 1250); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,.28)"); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = 0.04; ctx.globalCompositeOperation = "overlay"; const ox = -Math.floor(rnd(Math.floor(t * 24)) * 256), oy = -Math.floor(rnd(Math.floor(t * 24) + 1) * 256);
  for (let y = oy; y < H; y += 256) for (let x = ox; x < W; x += 256) ctx.drawImage(GRAIN, x, y); ctx.restore();
}
function overlays(t) {   // big words that slam / pop in
  for (const [a, b, s, y, size, col, style, rot] of OVL) { if (t < a || t > b) continue; const d = t - a, al = clamp((b - t) / 0.15);
    let k = 1; if (style === "slam") k = d < 0.12 ? lerp(2.3, 1, eout(d / 0.12)) : 1 + 0.03 * Math.sin(d * 6); else if (style === "pop") k = backOut(d / 0.25);
    ctx.save(); ctx.globalAlpha = al; ctx.translate(540, y); ctx.rotate(rot); ctx.scale(k, k); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round"; ctx.font = MS(size, 900);
    const lines = s.split("|"); lines.forEach((ln, j) => { const yy = (j - (lines.length - 1) / 2) * size * 1.05; ctx.lineWidth = size * 0.16; ctx.strokeStyle = "#111"; ctx.strokeText(ln, 0, yy); ctx.fillStyle = col; ctx.fillText(ln, 0, yy); });
    ctx.restore(); }
}
function captions(t) {
  if (t >= LAST + 0.3) return; let G0 = null; for (const g of CAPG) if (t >= g.t0 && t < g.t1) G0 = g; if (!G0) return;
  ctx.save(); ctx.font = MS(78, 900); ctx.textBaseline = "middle"; const vis = G0.w.filter((w) => t >= w.t0 - 0.03); if (!vis.length) { ctx.restore(); return; }
  const sp = ctx.measureText(" ").width + 10, wd = vis.map((w) => ctx.measureText(w.w.toUpperCase()).width), total = wd.reduce((a, b) => a + b, 0) + sp * (vis.length - 1); let x = 540 - total / 2;
  const SPK = SPOTK.spk || {}, LBL = (SPOTK.spkl || {})[G0.w[0].line];   // optional speaker colours + label (radio voices etc.)
  vis.forEach((w, i) => { const age = t - w.t0, pop = 1 + 0.14 * Math.max(0, 1 - age / 0.12); ctx.save(); ctx.translate(x + wd[i] / 2, CAPY); ctx.scale(pop, pop); ctx.rotate(w.key ? -0.03 : 0); ctx.textAlign = "center"; ctx.lineJoin = "round";
    ctx.lineWidth = 16; ctx.strokeStyle = "#111"; ctx.strokeText(w.w.toUpperCase(), 0, 0); ctx.fillStyle = SPK[w.line] || (w.key ? KEYC : CAPC); ctx.fillText(w.w.toUpperCase(), 0, 0); ctx.restore(); x += wd[i] + sp; });
  if (LBL) { ctx.font = MS(34, 900); const lw = ctx.measureText(LBL).width + 44; ctx.fillStyle = SPK[G0.w[0].line] || KEYC; ctx.beginPath(); ctx.roundRect(540 - lw / 2, CAPY - 118, lw, 54, 27); ctx.fill(); ctx.fillStyle = "#111"; ctx.textAlign = "center"; ctx.fillText(LBL, 540, CAPY - 90); }
  ctx.restore();
}
function render(t) {
  ctx = MAIN; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = "none"; ctx.globalCompositeOperation = "source-over"; ctx.letterSpacing = "0px";
  film(t);
  if (typeof hudSpot === "function") hudSpot(t);
  if (COVER) { coverSpot(); return; }
  overlays(t); captions(t);
  if (t > DUR - 0.3) { ctx.fillStyle = `rgba(0,0,0,${clamp((t - DUR + 0.3) / 0.3) * 0.9})`; ctx.fillRect(0, 0, W, H); }
}
function coverSpot() {
  ctx.save(); const g = ctx.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, "rgba(0,0,0,.65)"); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 900);
  ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
  COVERTXT.forEach(([s, y, size, col]) => { ctx.font = MS(size, 900); ctx.lineWidth = size * 0.15; ctx.strokeStyle = "#111"; ctx.strokeText(s, 540, y); ctx.fillStyle = col; ctx.fillText(s, 540, y); });
  ctx.restore();
}
Promise.all([document.fonts.load(MS(64, 900)), document.fonts.load(MS(40, 800)), document.fonts.load(MS(30, 700)), document.fonts.load(MONO(40))].concat(typeof HAND === "function" ? [document.fonts.load(HAND(60, 700))] : []).concat(typeof SERIF === "function" ? [document.fonts.load(SERIF(64, 700)), document.fonts.load(SERIF(30, 600))] : [])).then(() => {
  const tl = gsap.timeline({ paused: true }); const st = { t: 0 };
  tl.fromTo(st, { t: 0 }, { t: DUR, duration: DUR, ease: "none", onUpdate: () => render(COVER ? COVER_T : st.t) }, 0);
  render(COVER ? COVER_T : 0); window.__timelines["world"] = tl; markReady();
});
