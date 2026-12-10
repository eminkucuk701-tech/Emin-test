
// ---------------------------------------------------------------- Folge 23 v2: full 9:16 frame (no letterbox), HUD on top, big captions, shake/punch everywhere
const BS = 1080 / 960, CAPY = 1262, KEYC = "#FFD23F";
const MONO = (s) => `700 ${s}px "JetBrains Mono", monospace`;
const GRAIN = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"); const d = g.createImageData(256, 256); const r = rng(23); for (let i = 0; i < d.data.length; i += 4) { const v = r() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); return c; })();
const RB = document.createElement("canvas"); RB.width = W; RB.height = H; const RBX = RB.getContext("2d");
const DRAW = { room: fRoom, ash: fAsh, siren: fSiren, shut: fDoorShut, stock: fStock, radio: fRadio, clock: fClock, cave: fCave, tally: fTally, co2: fCO2,
  kevin: fKevin, buddies: fBuddies, food: fFood, knock: fKnock, unlock: fUnlock, face: fFaceB, choice: fChoice };
function keyAt(K, t) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const [a, va] = K[i - 1], [b, vb] = K[i]; return lerp(va, vb, (t - a) / Math.max(1e-6, b - a)); } return K[K.length - 1][1]; }
function dayAt(t) { return keyAt(DAYS, t); }
function resAt(t, k) { return clamp(keyAt(RES[k], t)); }
function quakeAt(t) { let q = 0; for (const [a, amp, d] of QUAKES) { const u = (t - a) / d; if (u >= 0 && u < 1) q = Math.max(q, amp * Math.pow(1 - u, 1.6)); } return q; }
const PRE = {
  hook: (S) => ({ light: "red", tally: 96, who: () => ({ x: 1260, y: 905, s: 1.0, pose: "sit", arm: "knees", mood: "scared", look: 1 }), shake: (t) => knockShake(t, S.knocks), torchFn: (t) => [1335, 752, -0.42 + Math.sin(t * 1.7) * 0.03 + knockShake(t, S.knocks) * 0.05 * Math.sin(t * 50), 900, 0.24] }),
  day3: () => ({ light: "on", radio: true, who: () => ({ x: 300, y: 885, s: 1.0, pose: "sit", arm: "knees", mood: "calm", look: 1 }) }),
  power: (S) => ({ cut: S.cut, who: (t) => ({ x: 1150, y: 900, s: 1.0, mood: t > S.cut - 0.6 ? "wide" : "calm", look: t > S.cut ? -1 : 0, arm: t > S.cut - 0.6 && t < S.cut + 1.5 ? "head" : "down" }) }),
  crank: () => ({ light: "red", fanA: (t) => t * 6.6, crankA: (t) => t * 6.6 - Math.PI / 2, who: (t) => ({ x: 1340, y: 900, s: 1.0, arm: "crank", ph: t * 2.2, mood: "sad", lean: 10, sweat: 1 }), torchFn: () => [1080, 890, -0.62, 900, 0.3] }),
  eat: () => ({ light: "red", who: (t) => ({ x: 1150, y: 900, s: 1.0, arm: "eat", ph: t * 2, mood: "sad" }), kev: (t) => [1330, 893, Math.PI, 0.9, t * 6], torchFn: () => [1290, 700, Math.PI - 0.35, 800, 0.32] }),
};
function knockShake(t, ks) { let s = 0; for (const k of ks || []) { const d = t - k; if (d >= 0 && d < 0.35) s = Math.max(s, 1 - d / 0.35); } return s; }
const RT = new Map();
function runtime(S, i) { if (!RT.has(i)) RT.set(i, Object.assign({}, S, S.p ? PRE[S.p](S) : {})); return RT.get(i); }
function sceneAt(t) { let i = 0; while (i + 1 < SCENES.length && t >= SCENES[i + 1].s) i++; return i; }
function camera(S, t) {
  const u = eio(clamp((t - S.s) / Math.max(0.5, S.e - S.s))); let z = lerp(S.z0 ?? 1.0, S.z1 ?? 1.06, u);
  for (const p of PUNCH) { const d = t - p; if (d >= 0 && d < 0.4) z *= 1 + 0.09 * Math.sin(Math.PI * Math.min(1, d / 0.12)) * (d < 0.12 ? 1 : Math.max(0, 1 - (d - 0.12) / 0.28)) + 0.0; }
  const fx = lerp(S.fx0 ?? S.fx ?? 960, S.fx1 ?? S.fx ?? 960, u), fy = lerp(S.fy0 ?? S.fy ?? 600, S.fy1 ?? S.fy ?? 600, u);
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
  stamps(t); rewind(t);
  for (const [ft, fa, col] of FLASHES) if (t >= ft && t < ft + 0.2) { ctx.fillStyle = col.replace("A", String(fa * (1 - (t - ft) / 0.2))); ctx.fillRect(0, 0, W, H); }
  if (q > 0.2) { RBX.globalCompositeOperation = "copy"; RBX.drawImage(MAIN.canvas, 0, 0); RBX.globalCompositeOperation = "source-over"; ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.18 * q; ctx.drawImage(RB, 12 * q, 0); ctx.restore(); }   // chromatic smear on big hits
  const vg = ctx.createRadialGradient(540, 900, 380, 540, 900, 1250); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,6,.6)"); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = 0.07; ctx.globalCompositeOperation = "overlay"; const ox = -Math.floor(rnd(Math.floor(t * 24)) * 256), oy = -Math.floor(rnd(Math.floor(t * 24) + 1) * 256);
  for (let y = oy; y < H; y += 256) for (let x = ox; x < W; x += 256) ctx.drawImage(GRAIN, x, y); ctx.restore();
}
function grade(S) {   // v3: night-blue grade like the reference (cool monochrome, accents survive partly)
  const red = false;
  const amt = S.id === "stock" || S.id === "clock" ? 0.22 : S.id === "siren" ? 0.15 : 0.42;
  ctx.save(); ctx.globalCompositeOperation = "color"; ctx.fillStyle = `rgba(40,66,112,${amt})`; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = "multiply"; ctx.fillStyle = red ? "#D2D0DA" : "#BFCBE0"; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = "soft-light"; ctx.fillStyle = "rgba(18,28,58,.35)"; ctx.fillRect(0, 0, W, H); ctx.restore();
}
function stamps(t) {   // big "TAG 31" slams at every time jump
  for (const [a, s] of STAMPS) { const d = t - a; if (d < 0 || d > 1.0) continue; const u = d < 0.12 ? lerp(2.4, 1, eout(d / 0.12)) : 1 + 0.04 * (d - 0.12), al = clamp((1.0 - d) / 0.25);
    ctx.save(); ctx.globalAlpha = al; ctx.translate(540, 800); ctx.rotate(-0.05); ctx.scale(u, u); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = MS(190, 900); ctx.lineJoin = "round";
    ctx.lineWidth = 26; ctx.strokeStyle = "#000"; ctx.strokeText(s, 0, 0); ctx.fillStyle = s.includes("97") || s.includes("100") ? "#FF5A45" : KEYC; ctx.fillText(s, 0, 0); ctx.restore(); }
}
function rewind(t) {   // VHS rewind from TAG 97 back to TAG 1
  if (t < REW[0] || t > REW[1]) return; const a = Math.sin(Math.PI * clamp((t - REW[0]) / (REW[1] - REW[0])));
  RBX.globalCompositeOperation = "copy"; RBX.drawImage(MAIN.canvas, 0, 0); RBX.globalCompositeOperation = "source-over"; const f = Math.floor(t * 60);
  for (let y = 0, k = 0; y < H; k++) { const h = 14 + Math.floor(rnd(f * 17 + k) * 60), dx = (rnd(f * 5 + k * 3) - 0.5) * 110 * a; ctx.drawImage(RB, 0, y, W, h, dx, y, W, h); y += h; }
  ctx.fillStyle = `rgba(255,255,255,${0.12 * a})`; for (let k = 0; k < 5; k++) { const y = (t * 1400 + k * 400) % H; ctx.fillRect(0, y, 1080, 8 + k * 2); }
  ctx.fillStyle = "#FFFFFF"; ctx.font = MONO(58); ctx.textAlign = "left"; ctx.textBaseline = "top"; ctx.fillText("◀◀ REW", 60, 470);
}
function hud(t) {   // series title, big day counter, resource bars – fades out for the A/B choice
  const al = 1 - clamp((t - ENDCARD + 0.2) / 0.4); if (al <= 0) return; ctx.save(); ctx.globalAlpha = al;
  const g = ctx.createLinearGradient(0, 0, 0, 470); g.addColorStop(0, "rgba(0,0,0,.82)"); g.addColorStop(0.75, "rgba(0,0,0,.45)"); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 470);
  ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = MS(40, 900); ctx.fillStyle = "#FFFFFF"; ctx.fillText("100 TAGE IM BUNKER", 520, 180); ctx.fillStyle = "#E5483B"; circle(540 + ctx.measureText("100 TAGE IM BUNKER").width / 2 + 2, 180, 9); ctx.fill();
  const d = Math.floor(dayAt(t) + 1e-6), rolling = Math.abs(dayAt(t + 0.05) - dayAt(t)) > 0.01, pop = rolling ? 1.06 : 1;
  ctx.save(); ctx.translate(540, 262); ctx.scale(pop, pop); ctx.font = MONO(96); ctx.lineJoin = "round"; ctx.lineWidth = 12; ctx.strokeStyle = "#000"; ctx.strokeText(`TAG ${String(d).padStart(3, "0")}`, 0, 0);
  ctx.fillStyle = rolling ? KEYC : d >= 97 ? "#FF5A45" : "#FFFFFF"; ctx.fillText(`TAG ${String(d).padStart(3, "0")}`, 0, 0); ctx.restore();
  const items = [["WASSER", "water", "#6FB7F0"], ["ESSEN", "food", "#F0A04B"], ["LUFT", "air", "#7FD6B0"], ["PSYCHE", "mind", "#C49BF0"]];
  items.forEach(([lab, k, col], i) => { const x = 62 + i * 245, y = 345, v = resAt(t, k), low = v < 0.22, bl = low ? 0.55 + 0.45 * Math.sin(t * 10) : 1;
    ctx.font = MONO(26); ctx.textAlign = "left"; ctx.fillStyle = low ? "#FF6B5A" : "#D5DAE2"; ctx.fillText(lab, x, y); ctx.textAlign = "right"; ctx.fillText(`${Math.round(v * 100)}%`, x + 215, y);
    ctx.fillStyle = "rgba(30,35,44,.9)"; rr(x, y + 20, 215, 20, 10); ctx.fill(); ctx.globalAlpha = al * bl; ctx.fillStyle = low ? "#FF5A45" : col; rr(x, y + 20, Math.max(20, 215 * v), 20, 10); ctx.fill(); ctx.globalAlpha = al; });
  ctx.restore();
}
function bottomShade() { const g = ctx.createLinearGradient(0, 1480, 0, 1920); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.55)"); ctx.fillStyle = g; ctx.fillRect(0, 1480, W, 440); }
function captions(t) {
  if (t >= ENDHOLD) return; let G0 = null; for (const g of CAPG) if (t >= g.t0 && t < g.t1) G0 = g; if (!G0) return;
  ctx.save(); ctx.font = MS(80, 900); ctx.textBaseline = "middle"; const vis = G0.w.filter((w) => t >= w.t0 - 0.03); if (!vis.length) { ctx.restore(); return; }
  const sp = ctx.measureText(" ").width + 10, wd = vis.map((w) => ctx.measureText(w.w.toUpperCase()).width), total = wd.reduce((a, b) => a + b, 0) + sp * (vis.length - 1); let x = 540 - total / 2;
  vis.forEach((w, i) => { const age = t - w.t0, pop = 1 + 0.14 * Math.max(0, 1 - age / 0.12); ctx.save(); ctx.translate(x + wd[i] / 2, CAPY); ctx.scale(pop, pop); ctx.rotate(w.key ? -0.03 : 0); ctx.textAlign = "center"; ctx.lineJoin = "round";
    ctx.lineWidth = 16; ctx.strokeStyle = "#000"; ctx.strokeText(w.w.toUpperCase(), 0, 0); ctx.fillStyle = w.key ? KEYC : "#FFFFFF"; ctx.fillText(w.w.toUpperCase(), 0, 0); ctx.restore(); x += wd[i] + sp; });
  ctx.restore();
}
function factCards(t) {
  for (const [a, b, s] of CARDS) { if (t < a || t > b) continue; const u = backOut((t - a) / 0.3), al = clamp((b - t) / 0.2); ctx.save(); ctx.globalAlpha = al; ctx.translate(540, 450); ctx.scale(u, u); ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = MS(32, 900); const w = ctx.measureText(s).width + 56; ctx.fillStyle = "#E5483B"; rr(-w / 2, -32, w, 64, 12); ctx.fill(); ctx.fillStyle = "#FFF"; ctx.fillText(s, 0, 1); ctx.restore(); }
}
function endCta(t) {
  if (t < ENDHOLD) return; const u = backOut((t - ENDHOLD) / 0.35); ctx.save(); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.translate(540, 1330); ctx.scale(u, u); ctx.lineJoin = "round";
  ctx.font = MS(140, 900); ctx.lineWidth = 18; ctx.strokeStyle = "#000"; ctx.strokeText("A ODER B?", 0, 0); ctx.fillStyle = KEYC; ctx.fillText("A ODER B?", 0, 0);
  ctx.font = MS(50, 900); ctx.lineWidth = 10; ctx.strokeText("SCHREIB ES IN DIE KOMMENTARE", 0, 118); ctx.fillStyle = "#FFFFFF"; ctx.fillText("SCHREIB ES IN DIE KOMMENTARE", 0, 118); ctx.restore();
}
function coverOverlay() {
  ctx.save(); const g = ctx.createLinearGradient(0, 0, 0, 760); g.addColorStop(0, "rgba(0,0,0,.85)"); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 760);
  ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
  ctx.font = MS(170, 900); ctx.lineWidth = 22; ctx.strokeStyle = "#000"; ctx.strokeText("100 TAGE", 540, 380); ctx.fillStyle = "#FFF"; ctx.fillText("100 TAGE", 540, 380);
  ctx.strokeText("IM BUNKER", 540, 555); ctx.fillStyle = KEYC; ctx.fillText("IM BUNKER", 540, 555);
  ctx.font = MS(64, 900); ctx.lineWidth = 14; ctx.strokeText("TAG 97: ES KLOPFT.", 540, 1290); ctx.fillStyle = "#FFF"; ctx.fillText("TAG 97: ES KLOPFT.", 540, 1290);
  ctx.strokeText("VON AUSSEN.", 540, 1380); ctx.fillStyle = "#FF5A45"; ctx.fillText("VON AUSSEN.", 540, 1380); ctx.restore();
}
function render(t) {
  ctx = MAIN; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = "none"; ctx.globalCompositeOperation = "source-over"; ctx.letterSpacing = "0px";
  film(t);
  if (COVER) { coverOverlay(); return; }
  bottomShade(); hud(t); factCards(t); captions(t); endCta(t);
  if (t > DUR - 0.35) { ctx.fillStyle = `rgba(0,0,0,${clamp((t - DUR + 0.35) / 0.35)})`; ctx.fillRect(0, 0, W, H); }
}
Promise.all([document.fonts.load(MS(64, 900)), document.fonts.load(MS(40, 800)), document.fonts.load(MS(24, 600)), document.fonts.load(MONO(40))]).then(() => {
  const tl = gsap.timeline({ paused: true }); const st = { t: 0 };
  tl.fromTo(st, { t: 0 }, { t: DUR, duration: DUR, ease: "none", onUpdate: () => render(COVER ? COVER_T : st.t) }, 0);
  render(COVER ? COVER_T : 0); window.__timelines["world"] = tl; markReady();
});
