// ---------------------------------------------------------------- Folge 31 v2: shared 3D world pieces (camera shots, sky, rain, crowds, island, plaza, globe)
// Look after the user's reference ("What if you fell off a cruise ship?"): low-poly 3D, cinematic moving camera, rain, haze, people in every shot.
const CROWDCOL = ["#C9473B", "#3E6FB0", "#E8B23A", "#2E8B57", "#E4D3B4", "#6A4C93", "#F08A3C", "#2A2E36", "#D9D9D9", "#7FA2C8", "#B5583F", "#5E9A44", "#8E3B5A", "#4A6E8A"];
const SKINS = [SK.a, SK.b, SK.c, SK.d, "#B9805A", "#7A4E33"];
const HAIRS = [HAIR.brown, HAIR.black, HAIR.blond, HAIR.black, HAIR.red, HAIR.grey];
let ROLL = 0;
const PANTS = ["#4A5A7A", "#6A5A4A", "#2E3A5A", "#7A7A80", "#3A4A3E", "#8A7A62", "#2A2E36"];

function shot(S, lt, A) {   // A: e0, t0, e1, t1 (camera eye/target), fov, fov1, hand (handheld amount), ease, roll0, roll1, d (duration override)
  const d = A.d || Math.max(0.5, S.e - S.s), u0 = clamp(lt / d), u = A.lin ? u0 : lerp(u0, eio(u0), A.ease ?? 0.6);
  const e0 = v3.lerp(A.e0, A.e1 || A.e0, u), t0 = v3.lerp(A.t0, A.t1 || A.t0, u), dist = Math.hypot(...v3.sub(e0, t0)), hd = (A.hand ?? 1) * dist * 0.006;
  const n = (k) => Math.sin(lt * (1.3 + k * 0.37) + k * 2.1) * 0.6 + Math.sin(lt * (2.9 + k * 0.53) + k) * 0.4;
  setCam(v3.add(e0, [n(1) * hd, n(2) * hd * 0.7, n(3) * hd]), v3.add(t0, [n(4) * hd * 1.2, n(5) * hd, 0]), lerp(A.fov || 55, A.fov1 || A.fov || 55, u));
  ROLL = lerp(A.roll0 || 0, A.roll1 ?? A.roll0 ?? 0, u) + n(6) * 0.004 * (A.hand ?? 1);
  return u;
}
function rolled(fn) { ctx.save(); const k = 1 + Math.abs(ROLL) * 1.25; ctx.translate(540, PCY); ctx.rotate(ROLL); ctx.scale(k, k); ctx.translate(-540, -PCY); fn(); ctx.restore(); }
function env(o) {   // lighting + haze for the shot
  HAZE = o.haze || [200, 210, 225]; FOG = o.fog || { near: 30, far: 220, max: 0.75 }; AMB = o.amb ?? 0.78; DIF = o.dif ?? 0.3;
  const l = o.light || [-0.45, 0.9, 0.5], m = Math.hypot(...l); LIGHT = l.map((c) => c / m); SHADOWCOL = o.shadow || "#28202E"; SHADOWA = o.shadowA ?? 0.2; GALPHA = 1;
}
function horizonY() { const hf = v3.norm([CAM.fwd[0], 0, CAM.fwd[2]]), v = toView(v3.add(CAM.e, v3.mul(hf, 1e5))); return v[2] > 1 ? proj(v)[1] : (CAM.fwd[1] > 0 ? 4000 : -2000); }
function skyDraw(top, hor, below, o = {}) {
  const hy = horizonY(), y0 = Math.min(hy - 1500, -300);
  const g = ctx.createLinearGradient(0, y0, 0, hy); g.addColorStop(0, top); if (o.mid) g.addColorStop(0.62, o.mid); g.addColorStop(1, hor);
  ctx.fillStyle = g; ctx.fillRect(-400, -400, 1880, Math.max(0, hy + 401));
  if (hy < 2400) { const g2 = ctx.createLinearGradient(0, hy, 0, hy + 900); g2.addColorStop(0, o.near || below); g2.addColorStop(1, below); ctx.fillStyle = g2; ctx.fillRect(-400, Math.max(-400, hy), 1880, 2800); }
  if (o.sun) sunGlow(o.sun, o.sunCol || "255,214,150", o.sunR || 420, o.sunCore);
  if (o.stars) stars(o.stars);
}
function sunGlow(dir, col, r, core) { const v = toView(v3.add(CAM.e, v3.mul(v3.norm(dir), 1e4))); if (v[2] < 1) return; const q = proj(v);
  const g = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], r); g.addColorStop(0, `rgba(${col},.95)`); g.addColorStop(0.12, `rgba(${col},.55)`); g.addColorStop(1, `rgba(${col},0)`);
  ctx.fillStyle = g; ctx.fillRect(q[0] - r, q[1] - r, r * 2, r * 2); if (core) { ctx.fillStyle = `rgba(255,248,230,${core})`; circle(q[0], q[1], r * 0.07); ctx.fill(); } }
const STARF = (() => { const a = []; for (let i = 0; i < 420; i++) { const u = rnd(i * 3) * 2 - 1, ph = rnd(i * 5) * 6.283, r = Math.sqrt(1 - u * u); a.push([r * Math.cos(ph), u, r * Math.sin(ph), 0.4 + rnd(i * 7) * 1.6]); } return a; })();
function stars(a = 1) { for (const s of STARF) { const v = toView(v3.add(CAM.e, v3.mul(s, 1e4))); if (v[2] < 1) continue; const q = proj(v); ctx.fillStyle = `rgba(235,240,255,${a * (0.35 + 0.5 * rnd(s[3] * 99))})`; ctx.fillRect(q[0], q[1], s[3] * 1.6, s[3] * 1.6); } }

// ---- screen-space weather (drawn after the 3D world, in screen coordinates)
function rainFX(t, amt, o = {}) {
  if (amt <= 0) return; const n = Math.floor(amt * 190), ang = o.ang ?? 0.16, col = o.col || "205,218,236", tt = o.freeze != null ? o.freeze : t;
  ctx.save(); ctx.lineCap = "round";
  for (let i = 0; i < n; i++) { const sp = 2300 + rnd(i * 7) * 1500, len = (o.freeze != null ? 26 : 46) + rnd(i * 11) * 70, x0 = rnd(i * 3) * 1500 - 210, y = ((rnd(i * 5) * 2300 + tt * sp) % 2300) - 180, x = x0 + y * ang;
    ctx.strokeStyle = `rgba(${col},${(0.1 + 0.24 * rnd(i * 13)) * (o.a ?? 1)})`; ctx.lineWidth = 1.1 + rnd(i * 17) * 2.0; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - ang * len, y - len); ctx.stroke(); }
  ctx.restore();
}
function bubblesFX(t, n, o = {}) { ctx.save(); for (let i = 0; i < n; i++) { const r = 4 + rnd(i * 3) * 22, sp = 120 + rnd(i * 5) * 260, x = rnd(i * 7) * 1080 + Math.sin(t * 2 + i) * 18, y = 2000 - ((rnd(i * 11) * 2100 + t * sp) % 2100);
    ctx.strokeStyle = `rgba(210,245,255,${0.35 + 0.3 * rnd(i)})`; ctx.lineWidth = 2.2; circle(x, y, r); ctx.stroke(); ctx.fillStyle = "rgba(255,255,255,.55)"; circle(x - r * 0.35, y - r * 0.35, r * 0.22); ctx.fill(); } ctx.restore(); }
function dustFX(t, n, col = "255,230,190", a = 0.5) { ctx.save(); for (let i = 0; i < n; i++) { const x = (rnd(i * 3) * 1180 + t * (10 + rnd(i) * 30)) % 1180 - 50, y = ((rnd(i * 5) * 1920 - t * (6 + rnd(i * 9) * 16)) % 1920 + 1920) % 1920;
  ctx.fillStyle = `rgba(${col},${a * (0.2 + 0.6 * rnd(i * 7))})`; circle(x, y, 1.2 + rnd(i * 11) * 2.6); ctx.fill(); } ctx.restore(); }

// ---- people
function mini(p, k, o = {}) {   // billboard person for crowds (feet at p); o: h, walk, a (alpha), pop (0..1 scale-in), back (seen from behind), hl (highlight colour)
  const v = toView(p); if (v[2] < (o.minZ ?? 1.8)) return;
  FACES.push({ z: v[2], zs: o.zs || 0, l: 1, a: 1, fn: () => {
    const q = proj(v), h = (o.h || 1.72) * (o.pop ?? 1), s = CAM.f / v[2] * h; if (s < 0.8) return; const fog = clamp((v[2] - FOG.near) / FOG.far) * FOG.max;
    const col = (hex, l = 1) => fogCol(hex, l, fog), shirt = CROWDCOL[k % CROWDCOL.length], skin = SKINS[(k >> 2) % SKINS.length], hair = HAIRS[(k >> 3) % HAIRS.length];
    const bob = o.walk ? Math.abs(Math.sin((o.t || 0) * 5.6 + k)) * 0.03 * s : 0, x = q[0], y = q[1] - bob;
    ctx.globalAlpha = o.a ?? 1;
    if (s < 5) { ctx.fillStyle = col(shirt); ctx.fillRect(x - s * 0.2, y - s, s * 0.4, s * 0.62); ctx.fillStyle = col(PANTS[(k >> 1) % PANTS.length]); ctx.fillRect(x - s * 0.18, y - s * 0.4, s * 0.36, s * 0.4); ctx.fillStyle = col(skin); ctx.fillRect(x - s * 0.1, y - s * 1.12, s * 0.2, s * 0.16); ctx.globalAlpha = 1; return; }
    const sw = o.walk ? Math.sin((o.t || 0) * 5.6 + k) * 0.08 * s : 0;
    ctx.fillStyle = col(PANTS[(k >> 1) % PANTS.length]); ctx.fillRect(x - s * 0.15 + sw * 0.5, y - s * 0.46, s * 0.12, s * 0.46); ctx.fillRect(x + s * 0.03 - sw * 0.5, y - s * 0.46, s * 0.12, s * 0.46);
    ctx.fillStyle = col(shirt, 1.0); ctx.beginPath(); ctx.roundRect(x - s * 0.21, y - s * 0.84, s * 0.42, s * 0.42, s * 0.06); ctx.fill();
    ctx.fillStyle = col(shirt, 0.78); ctx.fillRect(x + s * 0.06, y - s * 0.8, s * 0.15, s * 0.36);
    ctx.fillStyle = col(skin); ctx.beginPath(); ctx.roundRect(x - s * 0.1, y - s * 1.04, s * 0.2, s * 0.21, s * 0.05); ctx.fill();
    ctx.fillStyle = col(hair); if (o.back) { ctx.beginPath(); ctx.roundRect(x - s * 0.105, y - s * 1.06, s * 0.21, s * 0.18, s * 0.05); ctx.fill(); } else ctx.fillRect(x - s * 0.105, y - s * 1.06, s * 0.21, s * 0.06);
    if (o.hl) { ctx.strokeStyle = o.hl; ctx.lineWidth = Math.max(2, s * 0.05); ctx.beginPath(); ctx.ellipse(x, y, s * 0.38, s * 0.11, 0, 0, 7); ctx.stroke(); }
    ctx.globalAlpha = 1; } });
}
function person3d(pos, ry, t, k, o = {}) {   // full low-poly human with varied colours (k = seed)
  human(pos, ry, t, { shirt: CROWDCOL[k % CROWDCOL.length], pants: ["#3A3E4A", "#4A5266", "#2E3238", "#5A4E44"][k % 4], skin: SKINS[(k >> 2) % SKINS.length], hair: HAIRS[(k >> 3) % HAIRS.length],
    hairStyle: ["short", "long", "short", "bun", "short", "long"][(k * 7) % 6], ph: k * 1.7, ...o });
}
function crowdPerson(p, ry, t, k, o = {}) {   // full 3D figure near the camera, billboard further away
  const d = Math.hypot(p[0] - CAM.e[0], p[2] - CAM.e[2]);
  if (d < (o.near ?? 9)) { if (o.a != null && o.a < 1) GALPHA = o.a; person3d(p, ry, o.walk ? o.t ?? t : t, k, { walk: !!o.walk, noShadow: d > 5, arms: o.arms, s: o.s, sit: o.sit }); GALPHA = 1; }
  else mini(p, k, o);
}

// ---- Corsica (the island the whole world population would fit on): polygon from Folge 31 v1, 100 units long
const ISL = [[0.62, 0], [0.68, 0.05], [0.7, 0.18], [0.68, 0.28], [0.74, 0.36], [0.8, 0.48], [0.82, 0.62], [0.8, 0.76], [0.74, 0.88], [0.66, 0.98], [0.56, 1.02], [0.46, 0.94], [0.4, 0.86],
  [0.3, 0.8], [0.26, 0.7], [0.18, 0.62], [0.1, 0.55], [0.14, 0.46], [0.08, 0.4], [0.16, 0.32], [0.24, 0.28], [0.34, 0.24], [0.46, 0.22], [0.54, 0.24], [0.56, 0.14], [0.58, 0.04]];
function inIsl(px, py) { let c = false; for (let i = 0, j = ISL.length - 1; i < ISL.length; j = i++) { const [xi, yi] = ISL[i], [xj, yj] = ISL[j]; if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) c = !c; } return c; }
const IW = (nx, ny, y = 0) => [(nx - 0.47) * 62, y, (ny - 0.52) * 100];
const PEAKS = [[0.52, 0.32, 7, 6.5], [0.5, 0.45, 9, 9], [0.56, 0.55, 8, 7.5], [0.45, 0.6, 7, 6], [0.58, 0.7, 6, 5], [0.62, 0.42, 6, 5.5], [0.42, 0.5, 5, 4]].map(([x, y, r, h]) => ({ p: IW(x, y), r, h }));
const ISLPEOPLE = (() => { const r = rng(31), out = []; let guard = 0; while (out.length < 1500 && guard++ < 40000) { const x = 0.05 + r() * 0.8, y = r() * 1.03; if (!inIsl(x, y)) continue; const p = IW(x, y, 0.42);
  if (PEAKS.some((k) => Math.hypot(p[0] - k.p[0], p[2] - k.p[2]) < k.r * 0.85)) continue; out.push({ p, d: r(), k: out.length }); } return out; })();
function island(t, o = {}) {   // o.land (0..1 how many people have landed), o.near (draw only people within this distance)
  const sea = o.sea || "#235B76";
  face([[-400, 0, -400], [-400, 0, 400], [400, 0, 400], [400, 0, -400]], sea, { ground: true, flat: true, bias: 0, both: true });
  const c = [0.47, 0.52], beach = ISL.map(([x, y]) => IW(c[0] + (x - c[0]) * 1.045, c[1] + (y - c[1]) * 1.03, 0.08)), land = ISL.map(([x, y]) => IW(x, y, 0.4));
  face(ISL.map(([x, y]) => IW(c[0] + (x - c[0]) * 1.09, c[1] + (y - c[1]) * 1.06, 0.03)).reverse(), "#2E7A8E", { ground: true, flat: true, bias: 1, both: true });   // shallow water
  face(beach.slice().reverse(), "#D8C08A", { ground: true, bias: 2, flat: true, lum: 0.95, both: true }); face(land.slice().reverse(), "#6A8A4A", { ground: true, bias: 3, flat: true, lum: 0.95, both: true });
  for (const k of PEAKS) { const h = k.h * 0.6; cone(k.p, k.r, h, "#76825A", 7, 0.4); cone(v3.add(k.p, [0, h * 0.72, 0]), k.r * 0.28, h * 0.28, "#C9C4B8", 7, 0.4); }
  OVER.push(() => { ctx.save(); ctx.strokeStyle = "rgba(235,245,250,.55)"; ctx.lineWidth = 2; for (let i = 0; i < ISL.length; i++) { const a = beach[i], b = beach[(i + 1) % ISL.length], ph = t * 1.5 + i;
    const pa = projW(v3.lerp(a, IW(c[0] + (ISL[i][0] - c[0]) * 1.07, c[1] + (ISL[i][1] - c[1]) * 1.045, 0.05), 0.5 + 0.5 * Math.sin(ph))), pb = projW(v3.lerp(b, IW(c[0] + (ISL[(i + 1) % ISL.length][0] - c[0]) * 1.07, c[1] + (ISL[(i + 1) % ISL.length][1] - c[1]) * 1.045, 0.05), 0.5 + 0.5 * Math.sin(ph + 1)));
    if (pa && pb) { ctx.beginPath(); ctx.moveTo(pa[0], pa[1]); ctx.lineTo(pb[0], pb[1]); ctx.stroke(); } } ctx.restore(); });
  const land0 = o.land ?? 1;
  for (const P of ISLPEOPLE) { if (o.near && Math.hypot(...v3.sub(P.p, CAM.e)) > o.near) continue; const tl = (land0 - P.d * 0.85) / 0.15; if (tl <= 0) continue;
    const y = 0.42 + Math.max(0, 1 - tl) ** 2 * 60; mini([P.p[0], y, P.p[2]], P.k, { h: 0.9, zs: -0.02 }); }
}

// ---- European square at night (mehr, acht, kurve, frage, schrumpf)
const SQB = (() => { const a = []; let i = 0; for (const side of [0, 1, 2]) for (let j = -3; j <= 3; j++) { i++; const w = 8 + rnd(i * 3) * 4, h = 12 + rnd(i * 5) * 14, col = ["#6A6E80", "#7A7086", "#5F6A78", "#7C6E62", "#66707E"][i % 5];
  if (side === 0) a.push({ x: j * 11, z: -46, ry: 0, w, h, col, i }); else a.push({ x: (side === 1 ? -1 : 1) * 46, z: j * 11 - 8, ry: Math.PI / 2, w, h, col, i }); } return a; })();
function sqBuilding(b, t, lit = 1) {
  box([b.x, 0, b.z], b.ry ? 10 : b.w, b.h, b.ry ? b.w : 10, b.col, { shadow: false, cols: { top: "#2A2E38" } });
  const fz = b.ry ? null : b.z + 5.02, fx = b.ry ? b.x + (b.x > 0 ? -5.02 : 5.02) : null, rows = Math.floor(b.h / 3.2), cols = Math.max(2, Math.floor(b.w / 2.4));
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const on = rnd(b.i * 131 + r * 17 + c * 7) < 0.62 * lit; const u = (c + 0.5) / cols - 0.5, y0 = 2.2 + r * 3.2, y1 = y0 + 1.6;
    const col = on ? (rnd(b.i + r * 3 + c) < 0.5 ? "#F2C46A" : "#E8D9A8") : "#262A34", o = { flat: true, lum: on ? 1.1 : 1, zs: -0.04 };
    if (fz != null) face([[b.x + u * b.w - 0.5, y0, fz], [b.x + u * b.w + 0.5, y0, fz], [b.x + u * b.w + 0.5, y1, fz], [b.x + u * b.w - 0.5, y1, fz]], col, o);
    else { const s = b.x > 0 ? 1 : -1; face([[fx, y0, b.z + u * b.w + 0.5 * s], [fx, y0, b.z + u * b.w - 0.5 * s], [fx, y1, b.z + u * b.w - 0.5 * s], [fx, y1, b.z + u * b.w + 0.5 * s]], col, o); } }
}
function lamp(x, z, t) { cyl([x, 0, z], 0.08, 4.2, "#22252C", 5, { shadow: false }); box([x, 4.15, z], 0.5, 0.3, 0.5, "#2A2E36", { shadow: false });
  OVER.push(() => { const q = projW([x, 4.0, z]); if (!q) return; const r = Math.min(420, 2.6 * q[2]); const g = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], r); g.addColorStop(0, "rgba(255,214,150,.75)"); g.addColorStop(0.2, "rgba(255,190,120,.25)"); g.addColorStop(1, "rgba(255,180,110,0)");
    ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = g; ctx.fillRect(q[0] - r, q[1] - r, 2 * r, 2 * r);
    const g0 = projW([x, 0.02, z]); if (g0) { const rw = r * 0.5, rh = Math.max(4, (g0[1] - q[1]) * 0.9); const g2 = ctx.createRadialGradient(g0[0], g0[1], 0, g0[0], g0[1], rw); g2.addColorStop(0, "rgba(255,200,130,.32)"); g2.addColorStop(1, "rgba(255,200,130,0)"); ctx.fillStyle = g2; ctx.save(); ctx.translate(g0[0], g0[1]); ctx.scale(1, Math.min(1, rh / rw) * 0.35); ctx.beginPath(); ctx.arc(0, 0, rw, 0, 7); ctx.fill(); ctx.restore(); }
    ctx.restore(); }); }
function plaza(t, o = {}) {
  face([[-60, 0, -60], [-60, 0, 40], [60, 0, 40], [60, 0, -60]], o.ground || "#4A505E", { ground: true, flat: true, lum: 0.95 });
  for (let i = -5; i <= 5; i++) { face([[i * 8 - 0.06, 0.01, -45], [i * 8 - 0.06, 0.01, 30], [i * 8 + 0.06, 0.01, 30], [i * 8 + 0.06, 0.01, -45]], "#4A505C", { ground: true, flat: true, bias: 1 }); face([[-45, 0.01, i * 8 - 0.06], [45, 0.01, i * 8 - 0.06], [45, 0.01, i * 8 + 0.06], [-45, 0.01, i * 8 + 0.06]], "#4A505C", { ground: true, flat: true, bias: 1 }); }
  for (const b of SQB) sqBuilding(b, t, o.lit ?? 1);
  for (const [x, z] of [[-14, -12], [14, -12], [-14, 8], [14, 8], [-14, -30], [14, -30]]) lamp(x, z, t);
}
const PLAZAP = (() => { const r = rng(77), a = []; for (let i = 0; i < 900; i++) { const ang = r() * 6.283, rad = Math.sqrt(r()) * 30; a.push({ p: [Math.cos(ang) * rad * 1.1, 0, Math.sin(ang) * rad * 0.9 - 6], k: i, d: r() }); }
  return a.sort((p, q) => Math.hypot(p.p[0], p.p[2] + 2) - Math.hypot(q.p[0], q.p[2] + 2)); })();   // nearest to the centre first: the crowd grows outwards

// ---- low-poly Earth: lat/lon grid, continents from a few ellipses (lon°, lat°, rx, ry)
const LANDS = [[-100, 48, 30, 17], [-112, 36, 14, 10], [-84, 34, 12, 9], [-150, 63, 16, 8], [-95, 62, 22, 9], [-40, 72, 13, 9], [-62, -12, 16, 20], [-68, -36, 8, 15], [-75, 5, 8, 8],
  [12, 50, 16, 8], [25, 58, 14, 8], [40, 54, 18, 8], [18, 6, 20, 18], [26, -20, 12, 14], [-2, 14, 16, 10], [46, 23, 10, 9], [90, 50, 36, 14], [100, 30, 22, 12], [78, 20, 8, 10],
  [105, 12, 9, 9], [120, 0, 14, 5], [135, -25, 17, 10], [140, 62, 26, 10], [65, 40, 14, 9], [120, 40, 10, 9], [172, -42, 4, 6]];
function landAt(lon, lat) { if (lat < -68) return 3; if (lat > 78) return 3; for (const [x, y, rx, ry] of LANDS) { let d = lon - x; d = ((d + 540) % 360) - 180; if ((d / rx) ** 2 + ((lat - y) / ry) ** 2 < 1) {
  if ((lat > 14 && lat < 32 && lon > -12 && lon < 55) || (lat > -30 && lat < -18 && lon > 120 && lon < 145)) return 2; return 1; } } return 0; }
const GLOBE = (() => { const NL = 45, NO = 90, f = []; for (let i = 0; i < NL; i++) for (let j = 0; j < NO; j++) { const la0 = -90 + 180 * i / NL, la1 = -90 + 180 * (i + 1) / NL, lo0 = -180 + 360 * j / NO, lo1 = -180 + 360 * (j + 1) / NO;
  f.push({ la0, la1, lo0, lo1, land: landAt((lo0 + lo1) / 2, (la0 + la1) / 2), j, NO }); } return f; })();
function globe(c, r, rot, o = {}) {   // o.part (0..1 drawn share of longitudes), o.ghost alpha, o.tint
  const P = (la, lo) => { const a = (lo + rot) * Math.PI / 180, b = la * Math.PI / 180; return [c[0] + r * Math.cos(b) * Math.sin(a), c[1] + r * Math.sin(b), c[2] + r * Math.cos(b) * Math.cos(a)]; };
  const cols = o.cols || ["#1D4E89", "#4F8B48", "#C9A866", "#EEF2F4"], part = o.part ?? 1; if (o.ghost) GALPHA = o.ghost;
  for (const F of GLOBE) { if ((F.j + 0.5) / F.NO > part) continue; const q = [P(F.la0, F.lo0), P(F.la0, F.lo1), P(F.la1, F.lo1), P(F.la1, F.lo0)]; face(F.la0 <= -90 ? q.slice(1) : F.la1 >= 90 ? q.slice(0, 3) : q, o.tint || cols[F.land], { zs: 0 }); }   // outward winding; pole rows as triangles
  if (part < 1) { const lo = -180 + 360 * Math.floor(part * 90) / 90; for (let i = 0; i < 18; i++) { const la0 = -90 + 10 * i, la1 = la0 + 10; face([c, P(la0, lo), P(la1, lo)], o.cut || "#8A6A4A", { both: true }); face([c, P(la1, -180), P(la0, -180)], o.cut || "#8A6A4A", { both: true }); } }
  GALPHA = 1;
  OVER.push(() => { const q = projW(c); if (!q) return; const R = r * q[2]; const g = ctx.createRadialGradient(q[0], q[1], R * 0.92, q[0], q[1], R * 1.22); g.addColorStop(0, `rgba(120,180,255,${0.35 * (o.ghost ? 0.4 : 1)})`); g.addColorStop(1, "rgba(120,180,255,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q[0], q[1], R * 1.22, 0, 7); ctx.fill(); });
}

// ---- trees (forest, park)
function tree(base, t, o = {}) {   // o.fall (0..1), o.dir (fall direction angle), o.k seed, o.pine
  const k = o.k || 0, h = (o.h || 6) * (0.85 + 0.3 * rnd(k * 3)), f = (o.fall || 0), ang = f * f * Math.PI / 2 * 0.98, dir = o.dir ?? 0;
  const up = [Math.sin(ang) * Math.cos(dir), Math.cos(ang), Math.sin(ang) * Math.sin(dir)], top = v3.add(base, v3.mul(up, h)), mid = v3.add(base, v3.mul(up, h * 0.62));
  limb(base, v3.add(base, v3.mul(up, h * 0.55)), 0.36, 0.36, "#5A3E2A", [0, 0, 1]);
  if (o.pine) { for (let i = 0; i < 3; i++) { const c = v3.add(base, v3.mul(up, h * (0.35 + i * 0.2))); if (ang < 0.15) cone(c, (1.9 - i * 0.5) * (h / 6), h * 0.4, ["#2F5A34", "#3A6A3C", "#2A5030"][i], 7); else blob(c, (1.5 - i * 0.35) * (h / 6), ["#2F5A34", "#3A6A3C", "#2A5030"][i], 6); } }
  else { blob(mid, 1.9 * (h / 6), ["#4E7E3A", "#5A8C40", "#466F34"][k % 3], 7); blob(v3.add(top, [0, -0.6, 0]), 1.2 * (h / 6), ["#5A8C40", "#4E7E3A", "#6A9A48"][k % 3], 6); }
  if (f < 0.05) shadow(base, 2.4 * (h / 6), 2.4 * (h / 6), h * 0.8, 0);
}
function mixh(a, b, u) { const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16), c = (s) => Math.round(lerp((pa >> s) & 255, (pb >> s) & 255, clamp(u))).toString(16).padStart(2, "0"); return "#" + c(16) + c(8) + c(0); }   // hex result (faces need hex)
