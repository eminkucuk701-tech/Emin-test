// ---------------------------------------------------------------- Folge 32: camera, light, sky, weather, light pools, beams, water
// Realism comes from light (point lights, emissive windows, moon beams, bloom), scale, weather, a handheld POV camera and grading – like the reference.
let ROLL = 0;
function shot(S, lt, A) {   // A: e0,t0,e1,t1 (eye/target), fov, fov1, hand (handheld amount), ease, roll0, roll1, d (duration override), lin
  const d = A.d || Math.max(0.5, S.e - S.s), u0 = clamp(lt / d), u = A.lin ? u0 : lerp(u0, eio(u0), A.ease ?? 0.6);
  const e0 = v3.lerp(A.e0, A.e1 || A.e0, u), t0 = v3.lerp(A.t0, A.t1 || A.t0, u), dist = Math.hypot(...v3.sub(e0, t0)), hd = (A.hand ?? 1) * Math.min(dist, 12) * 0.006;
  const n = (k) => Math.sin(lt * (1.3 + k * 0.37) + k * 2.1) * 0.6 + Math.sin(lt * (2.9 + k * 0.53) + k) * 0.4;
  setCam(v3.add(e0, [n(1) * hd, n(2) * hd * 0.7, n(3) * hd]), v3.add(t0, [n(4) * hd * 1.2, n(5) * hd, 0]), lerp(A.fov || 55, A.fov1 || A.fov || 55, u));
  ROLL = lerp(A.roll0 || 0, A.roll1 ?? A.roll0 ?? 0, u) + n(6) * 0.004 * (A.hand ?? 1);
  return u;
}
function rolled(fn) { ctx.save(); const k = 1 + Math.abs(ROLL) * 1.25; ctx.translate(540, PCY); ctx.rotate(ROLL); ctx.scale(k, k); ctx.translate(-540, -PCY); fn(); ctx.restore(); }
function env(o) {   // light + haze for the shot; clears the point lights
  HAZE = o.haze || [200, 210, 225]; FOG = o.fog || { near: 30, far: 220, max: 0.75 }; AMB = o.amb ?? 0.78; DIF = o.dif ?? 0.3; PLIGHTS = [];
  const l = o.light || [-0.45, 0.9, 0.5], m = Math.hypot(...l); LIGHT = l.map((c) => c / m); SHADOWCOL = o.shadow || "#10141E"; SHADOWA = o.shadowA ?? 0.2; GALPHA = 1;
}
function horizonY() { const hf = v3.norm([CAM.fwd[0], 0, CAM.fwd[2]]), v = toView(v3.add(CAM.e, v3.mul(hf, 1e5))); return v[2] > 1 ? proj(v)[1] : (CAM.fwd[1] > 0 ? 4000 : -2000); }
function skyDraw(top, hor, below, o = {}) {
  const hy = horizonY(), y0 = Math.min(hy - 1500, -300);
  const g = ctx.createLinearGradient(0, y0, 0, hy); g.addColorStop(0, top); if (o.mid) g.addColorStop(0.62, o.mid); g.addColorStop(1, hor);
  ctx.fillStyle = g; ctx.fillRect(-400, -400, 1880, Math.max(0, hy + 401));
  if (hy < 2400) { const g2 = ctx.createLinearGradient(0, hy, 0, hy + 900); g2.addColorStop(0, o.near || below); g2.addColorStop(1, below); ctx.fillStyle = g2; ctx.fillRect(-400, Math.max(-400, hy), 1880, 2800); }
  if (o.stars) stars(o.stars);
  if (o.moon) moonDraw(o.moon, o.moonR || 46);
  if (o.sun) sunGlow(o.sun, o.sunCol || "255,214,150", o.sunR || 420, o.sunCore);
  if (o.clouds) clouds(o.clouds, hy);
}
function sunGlow(dir, col, r, core) { const v = toView(v3.add(CAM.e, v3.mul(v3.norm(dir), 1e4))); if (v[2] < 1) return; const q = proj(v);
  const g = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], r); g.addColorStop(0, `rgba(${col},.95)`); g.addColorStop(0.12, `rgba(${col},.5)`); g.addColorStop(1, `rgba(${col},0)`);
  ctx.fillStyle = g; ctx.fillRect(q[0] - r, q[1] - r, r * 2, r * 2); if (core) { ctx.fillStyle = `rgba(255,248,230,${core})`; circle(q[0], q[1], r * 0.07); ctx.fill(); } }
function moonDraw(dir, r) { const v = toView(v3.add(CAM.e, v3.mul(v3.norm(dir), 1e4))); if (v[2] < 1) return; const q = proj(v);
  const g = ctx.createRadialGradient(q[0], q[1], r * 0.8, q[0], q[1], r * 7); g.addColorStop(0, "rgba(190,210,255,.32)"); g.addColorStop(1, "rgba(190,210,255,0)"); ctx.fillStyle = g; ctx.fillRect(q[0] - r * 7, q[1] - r * 7, r * 14, r * 14);
  ctx.fillStyle = "#E9EEF7"; circle(q[0], q[1], r); ctx.fill(); ctx.fillStyle = "rgba(160,170,190,.35)"; for (const [a, b, c] of [[-0.3, -0.2, 0.25], [0.25, 0.1, 0.18], [-0.05, 0.38, 0.14]]) { circle(q[0] + a * r, q[1] + b * r, c * r); ctx.fill(); } }
const STARF = (() => { const a = []; for (let i = 0; i < 420; i++) { const u = rnd(i * 3) * 2 - 1, ph = rnd(i * 5) * 6.283, r = Math.sqrt(1 - u * u); a.push([r * Math.cos(ph), Math.abs(u), r * Math.sin(ph), 0.4 + rnd(i * 7) * 1.6]); } return a; })();
function stars(a = 1) { for (const s of STARF) { const v = toView(v3.add(CAM.e, v3.mul(s, 1e4))); if (v[2] < 1) continue; const q = proj(v); ctx.fillStyle = `rgba(235,240,255,${a * (0.35 + 0.5 * rnd(s[3] * 99))})`; ctx.fillRect(q[0], q[1], s[3] * 1.6, s[3] * 1.6); } }
function clouds(o, hy) { ctx.save(); for (let i = 0; i < (o.n || 14); i++) { const x = ((rnd(i * 3) * 1600 + (o.t || 0) * (8 + rnd(i) * 14)) % 1700) - 300, y = hy - 120 - rnd(i * 5) * (o.h || 700), w = 260 + rnd(i * 7) * 420, h = w * 0.22;
  const g = ctx.createRadialGradient(x, y, 0, x, y, w * 0.6); g.addColorStop(0, o.col || "rgba(40,48,70,.55)"); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = g; ctx.save(); ctx.translate(x, y); ctx.scale(1, h / w * 2.2); ctx.translate(-x, -y); ctx.fillRect(x - w, y - w, w * 2, w * 2); ctx.restore(); } ctx.restore(); }

// ---- light: a lamp head that lights the scene (point light), glows (halo) and pools on the ground
function glowAt(p, rW, col, a = 0.7) { OVER.push(() => { const q = projW(p); if (!q) return; const r = Math.min(700, rW * q[2]); if (r < 2) return; const g = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], r);
  g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.25, `rgba(${col},${a * 0.32})`); g.addColorStop(1, `rgba(${col},0)`); ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = g; ctx.fillRect(q[0] - r, q[1] - r, 2 * r, 2 * r); ctx.restore(); }); }
function pool(p, rW, col, a = 0.35, sq = 1) { groundFn(p, () => { const q = projW(p), q2 = projW(v3.add(p, [rW, 0, 0])), q3 = projW(v3.add(p, [0, 0, rW])); if (!q || !q2 || !q3) return;
  const rx = Math.hypot(q2[0] - q[0], q2[1] - q[1]), ry = Math.max(2, Math.abs(q3[1] - q[1]) * sq); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.5, `rgba(${col},${a * 0.35})`); g.addColorStop(1, `rgba(${col},0)`); ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.translate(q[0], q[1]); ctx.scale(1, Math.min(1, ry / rx)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, 7); ctx.fill(); ctx.restore(); }); }
function streetLamp(x, z, o = {}) {   // modern street light: pole, arm, lamp head; lights everything around it
  const h = o.h || 5.2, dir = o.dir ?? 1, head = [x + dir * 0.9, h - 0.15, z]; tube([x, 0, z], [x, h, z], 0.07, 0.05, "#2A2D33", { n: 5 }); tube([x, h, z], [x + dir * 1.0, h, z], 0.035, 0.035, "#2A2D33", { n: 4 });
  box([x + dir * 0.9, h - 0.12, z], 0.55, 0.12, 0.25, "#30333A", { shadow: false, cols: { top: "#30333A" } });
  if (o.on !== false) { face([[head[0] - 0.24, h - 0.125, z - 0.1], [head[0] + 0.24, h - 0.125, z - 0.1], [head[0] + 0.24, h - 0.125, z + 0.1], [head[0] - 0.24, h - 0.125, z + 0.1]], "#FFF2D0", { both: true, emit: true, lum: 1.2 });
    const c = o.col || [1.0, 0.78, 0.5]; plight(head, c, o.i ?? 1.5, o.r ?? 5.5); glowAt(head, 1.6, o.glow || "255,214,160", 0.75); pool([head[0], 0.02, z], o.pool ?? 4.2, o.glow || "255,200,140", o.pa ?? 0.3); }
}
function beam(apex, base, rB, col = "200,215,255", a = 0.18) {   // volumetric light shaft (moon through the dome, spotlights)
  OVER.push(() => { const A = projW(apex), B = projW(base); if (!A || !B) return; const r = rB * B[2], dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, ra = r * 0.12;
    ctx.save(); ctx.globalCompositeOperation = "lighter"; const g = ctx.createLinearGradient(A[0], A[1], B[0], B[1]); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.7, `rgba(${col},${a * 0.6})`); g.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(A[0] + nx * ra, A[1] + ny * ra); ctx.lineTo(B[0] + nx * r, B[1] + ny * r); ctx.lineTo(B[0] - nx * r, B[1] - ny * r); ctx.lineTo(A[0] - nx * ra, A[1] - ny * ra); ctx.closePath(); ctx.fill(); ctx.restore(); }); }
function wetStreaks(p, col, len = 2.5, a = 0.25) {   // wet-asphalt reflection of a light: a vertical streak under the source
  groundFn([p[0], 0.01, p[2]], () => { const q = projW([p[0], 0.01, p[2]]), q2 = projW([p[0], 0.01, p[2] + len]), q0 = projW([p[0], 0.01, p[2] - len * 0.3]); if (!q || !q2 || !q0) return; const w = Math.max(3, 0.25 * q[2]);
    const g = ctx.createLinearGradient(0, q0[1], 0, q2[1]); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(0.3, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = g; ctx.fillRect(q[0] - w / 2, Math.min(q0[1], q2[1]), w, Math.abs(q2[1] - q0[1])); ctx.restore(); }, 9); }
function blueLights(p, t, ph = 0, o = {}) {   // emergency light bar: alternating blue flashes that light the street
  const on1 = Math.sin(t * 17 + ph) > 0.2, on2 = Math.sin(t * 17 + ph + 3.1) > 0.2, ry = o.ry || 0;
  for (const [sd, on] of [[-1, on1], [1, on2]]) { const q = v3.add(p, rotY([sd * 0.35, 0, 0], ry)); box(q, 0.32, 0.1, 0.2, on ? "#7FB2FF" : "#24345A", { shadow: false, ry, cols: { top: on ? "#BFD8FF" : "#24345A" } });
    if (on) { plight(v3.add(q, [0, 0.4, 0]), [0.25, 0.45, 1.25], 2.2, 6); glowAt(v3.add(q, [0, 0.08, 0]), 1.3, "90,140,255", 0.9); } }
}

// ---- screen-space weather + lens (drawn after the 3D world)
function rainFX(t, amt, o = {}) {
  if (amt <= 0) return; const n = Math.floor(amt * 200), ang = o.ang ?? 0.14, col = o.col || "205,218,236", tt = o.freeze != null ? o.freeze : t;
  ctx.save(); ctx.lineCap = "round";
  for (let i = 0; i < n; i++) { const sp = 2300 + rnd(i * 7) * 1500, len = (o.freeze != null ? 26 : 46) + rnd(i * 11) * 70, x0 = rnd(i * 3) * 1500 - 210, y = ((rnd(i * 5) * 2300 + tt * sp) % 2300) - 180, x = x0 + y * ang;
    ctx.strokeStyle = `rgba(${col},${(0.08 + 0.22 * rnd(i * 13)) * (o.a ?? 1)})`; ctx.lineWidth = 1.0 + rnd(i * 17) * 1.8; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - ang * len, y - len); ctx.stroke(); }
  ctx.restore();
}
function lensDrops(t, n = 14, a = 1) {   // rain drops on the lens: blurred bright rims, slow run-down
  ctx.save(); for (let i = 0; i < n; i++) { const x = rnd(i * 31) * 1080, y0 = rnd(i * 37) * 1900, slide = Math.max(0, (t * (20 + rnd(i) * 60) + rnd(i * 41) * 300) % 900 - 600), y = y0 + slide, r = 12 + rnd(i * 43) * 26;
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r); g.addColorStop(0, `rgba(255,255,255,${0.1 * a})`); g.addColorStop(0.75, `rgba(200,215,240,${0.05 * a})`); g.addColorStop(0.92, `rgba(235,242,255,${0.28 * a})`); g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g; circle(x, y, r); ctx.fill(); } ctx.restore();
}
function dustFX(t, n, col = "255,230,190", a = 0.5) { ctx.save(); for (let i = 0; i < n; i++) { const x = (rnd(i * 3) * 1180 + t * (10 + rnd(i) * 30)) % 1180 - 50, y = ((rnd(i * 5) * 1920 - t * (6 + rnd(i * 9) * 16)) % 1920 + 1920) % 1920;
  ctx.fillStyle = `rgba(${col},${a * (0.2 + 0.6 * rnd(i * 7))})`; circle(x, y, 1.2 + rnd(i * 11) * 2.6); ctx.fill(); } ctx.restore(); }
function lightning(t, times, a = 1) { let f = 0; for (const s of times) { const d = t - s; if (d >= 0 && d < 0.5) f = Math.max(f, (d < 0.06 ? 1 : d < 0.12 ? 0.3 : d < 0.2 ? 0.8 : Math.max(0, 1 - (d - 0.2) / 0.3) * 0.5)); } return f * a; }

// ---- bloom + grade: bright pixels glow, shadows go teal, highlights warm (like a film grade)
const BLC = document.createElement("canvas"); BLC.width = 270; BLC.height = 480; const BLX = BLC.getContext("2d");
const BLC2 = document.createElement("canvas"); BLC2.width = 270; BLC2.height = 480; const BLX2 = BLC2.getContext("2d");
function bloom(str = 0.55, thr = 0.62) {
  BLX.globalCompositeOperation = "source-over"; BLX.filter = "none"; BLX.clearRect(0, 0, 270, 480); BLX.drawImage(cv, 0, 0, 270, 480);
  BLX.globalCompositeOperation = "multiply"; BLX.drawImage(BLC, 0, 0); BLX.drawImage(BLC, 0, 0);   // ^4: only the bright parts survive
  BLX.globalCompositeOperation = "source-over";
  BLX2.clearRect(0, 0, 270, 480); BLX2.filter = "blur(7px)"; BLX2.drawImage(BLC, 0, 0); BLX2.filter = "blur(18px)"; BLX2.globalAlpha = 0.8; BLX2.drawImage(BLC, 0, 0); BLX2.globalAlpha = 1; BLX2.filter = "none";
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = "screen"; ctx.globalAlpha = str; ctx.drawImage(BLC2, 0, 0, 1080, 1920); ctx.globalAlpha = str * 0.6; ctx.drawImage(BLC2, 0, 0, 1080, 1920); ctx.restore();
}
function grade(o = {}) {   // o.teal (shadow tint strength), o.warm (highlight tint), o.sat (desaturation 0..1), o.vig
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (o.teal) { ctx.globalCompositeOperation = "soft-light"; ctx.fillStyle = `rgba(20,70,90,${o.teal})`; ctx.fillRect(0, 0, W, H); }
  if (o.warm) { ctx.globalCompositeOperation = "soft-light"; const g = ctx.createRadialGradient(540, 1100, 100, 540, 1100, 1300); g.addColorStop(0, `rgba(255,170,90,${o.warm})`); g.addColorStop(1, "rgba(255,170,90,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  if (o.sat) { ctx.globalCompositeOperation = "saturation"; ctx.fillStyle = `rgba(128,128,128,${o.sat})`; ctx.fillRect(0, 0, W, H); }
  if (o.vig) { ctx.globalCompositeOperation = "source-over"; const g = ctx.createRadialGradient(540, 1050, 420, 540, 1050, 1250); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, `rgba(0,0,0,${o.vig})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  ctx.restore();
}
