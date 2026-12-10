
// ---------------------------------------------------------------- sets
function leafy(x, z, s = 1, k = 0) { cyl([x, 0, z], 0.22 * s, 2.0 * s, "#6E4A2E", 6); const g = ["#5E9A44", "#6AA84C", "#4F8A3C"][k % 3]; blob([x, 3.0 * s, z], 1.7 * s, g, 7); blob([x + 0.9 * s, 2.5 * s, z + 0.4 * s], 1.0 * s, g, 6); shadow([x, 0, z], 2.6 * s, 2.6 * s, 3.6 * s, 0); }
const faceTo = (from, to) => Math.atan2(-(to[0] - from[0]), to[2] - from[2]);
function G(pts, col, bias = 0, o = {}) { face(pts, col, { ground: true, bias, both: true, ...o }); }
function room(x0, x1, z0, z1, h, c, hole) {   // interior surfaces in the ground layer (drawn before any object); hole = window opening in the back wall
  G([[x0, 0, z0], [x0, 0, z1], [x1, 0, z1], [x1, 0, z0]], c.floor);
  G([[x0, h, z0], [x1, h, z0], [x1, h, z1], [x0, h, z1]], c.ceil);
  G([[x0, 0, z0], [x0, h, z0], [x0, h, z1], [x0, 0, z1]], c.wall); G([[x1, 0, z0], [x1, 0, z1], [x1, h, z1], [x1, h, z0]], c.wall);
  G([[x0, 0, z1], [x1, 0, z1], [x1, h, z1], [x0, h, z1]], c.wall);
  if (!hole) G([[x0, 0, z0], [x1, 0, z0], [x1, h, z0], [x0, h, z0]], c.back || c.wall);
  else { const [hx0, hx1, hy0, hy1] = hole, B = c.back || c.wall;
    G([[x0, 0, z0], [x1, 0, z0], [x1, hy0, z0], [x0, hy0, z0]], B); G([[x0, hy1, z0], [x1, hy1, z0], [x1, h, z0], [x0, h, z0]], B);
    G([[x0, hy0, z0], [hx0, hy0, z0], [hx0, hy1, z0], [x0, hy1, z0]], B); G([[hx1, hy0, z0], [x1, hy0, z0], [x1, hy1, z0], [hx1, hy1, z0]], B); }
  G([[x0 + 0.01, 0, z0], [x0 + 0.01, 0.1, z0], [x0 + 0.01, 0.1, z1], [x0 + 0.01, 0, z1]], c.skirt || "#D3D7DC", 1); G([[x1 - 0.01, 0, z0], [x1 - 0.01, 0, z1], [x1 - 0.01, 0.1, z1], [x1 - 0.01, 0.1, z0]], c.skirt || "#D3D7DC", 1);
}
function wallRect(x0, y0, x1, y1, z, col, bias = 2, o = {}) { G([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], col, bias, o); }
const WB = (B, a, b, d = 0) => [B.c[0] + a * B.ux[0] + b * B.uy[0] + d * B.n[0], B.c[1] + a * B.ux[1] + b * B.uy[1] + d * B.n[1], B.c[2] + a * B.ux[2] + b * B.uy[2] + d * B.n[2]];
function wallDisc(B, r, col, bias = 3, n = 24, d = 0) { const p = []; for (let i = 0; i < n; i++) { const a = i / n * 6.283; p.push(WB(B, Math.cos(a) * r, Math.sin(a) * r, d)); } G(p, col, bias); }
function wallHand(B, ox, oy, ang, len, w, col, bias, d) { const dx = Math.sin(ang), dy = Math.cos(ang), P = (a, b) => WB(B, ox + dx * a + dy * b, oy + dy * a - dx * b, d);
  G([P(-len * 0.15, -w / 2), P(len, -w / 2), P(len, w / 2), P(-len * 0.15, w / 2)], col, bias, { flat: true }); }
function clockTime(t) { let s = 86392.7 + t; if (s >= 86400) s -= 86400; return s; }
function wallClock(B, r, secs) {
  wallDisc(B, r + 0.03, "#7C828A", 3); wallDisc(B, r, "#FBFBFA", 4, 24, 0.002);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; wallHand(B, Math.sin(a) * r * 0.82, Math.cos(a) * r * 0.82, a, r * (i % 3 ? 0.06 : 0.12), i % 3 ? 0.012 : 0.025, "#3A3E46", 5, 0.004); }
  const sec = Math.floor(secs) % 60, mn = (secs / 60) % 60, hr = (secs / 3600) % 12;
  wallHand(B, 0, 0, hr / 12 * 6.283, r * 0.5, 0.035, "#2A2E36", 6, 0.006); wallHand(B, 0, 0, mn / 60 * 6.283, r * 0.75, 0.025, "#2A2E36", 7, 0.007);
  wallHand(B, 0, 0, sec / 60 * 6.283, r * 0.85, 0.008, "#D9483B", 8, 0.008); wallDisc(B, 0.018, "#D9483B", 9, 10, 0.009);
}
function bassinet(pos, ry, t, o = {}) {
  const L = (x, y, z) => xf([x, y, z], pos, ry);
  for (const [x, z] of [[-0.2, -0.32], [0.2, -0.32], [-0.2, 0.32], [0.2, 0.32]]) box(L(x, 0, z), 0.04, 0.52, 0.04, "#C9CED4", { ry, shadow: false });
  box(L(0, 0.47, 0), 0.52, 0.1, 0.82, "#F3F3F1", { ry, shadow: false }); shadow(pos, 0.55, 0.85, 0.7, ry);
  box(L(0, 0.57, 0), 0.44, 0.04, 0.74, "#FFFFFF", { ry, shadow: false });
  if (o.baby) baby(L(0, 0.61, 0), ry, t, o.baby);
  const y0 = 0.57, y1 = 0.88, x = 0.24, z = 0.4, A = { both: true, alpha: 0.3, zs: -0.02 }, cl = "#D6EAF5";
  face([L(-x, y0, -z), L(-x, y1, -z), L(x, y1, -z), L(x, y0, -z)], cl, A); face([L(-x, y0, z), L(x, y0, z), L(x, y1, z), L(-x, y1, z)], cl, A);
  face([L(-x, y0, -z), L(-x, y0, z), L(-x, y1, z), L(-x, y1, -z)], cl, A); face([L(x, y0, -z), L(x, y1, -z), L(x, y1, z), L(x, y0, z)], cl, A);
  const f = fwdOf(ry); for (const [a, b] of [[[-x, y1, -z], [x, y1, -z]], [[-x, y1, z], [x, y1, z]], [[-x, y1, -z], [-x, y1, z]], [[x, y1, -z], [x, y1, z]]]) limb(L(...a), L(...b), 0.02, 0.02, "#E8F1F6", f);
  if (o.card) decal(L(-0.12, 0.84, z + 0.003), L(0.12, 0.84, z + 0.003), L(-0.12, 0.7, z + 0.003), 240, 140, () => {
    ctx.fillStyle = o.card.bg || "#BFD7EE"; rr(0, 0, 240, 140, 16); ctx.fill(); ctx.fillStyle = "#FFFFFF"; rr(10, 10, 220, 120, 10); ctx.fill();
    ctx.fillStyle = "#4A5A72"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = "700 30px Inter"; ctx.fillText(o.card.a, 120, 52); ctx.font = "500 24px Inter"; ctx.fillText(o.card.b, 120, 94); }, -0.12);
}
function chair(x, z, ry, det, col = "#F4F2EF", sc = 1) { const L = (a, b, c) => xf([a * sc, b * sc, c * sc], [x, 0, z], ry);
  box(L(0, 0.43, 0), 0.44 * sc, 0.05 * sc, 0.44 * sc, col, { ry, shadow: false }); box(L(0, 0.48, -0.2), 0.44 * sc, 0.5 * sc, 0.05 * sc, col, { ry, shadow: false });
  if (det) for (const [a, c] of [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]]) box(L(a, 0, c), 0.04 * sc, 0.43 * sc, 0.04 * sc, col, { ry, shadow: false }); }
