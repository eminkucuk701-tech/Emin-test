
// ---------------------------------------------------------------- oriented boxes, limbs, blocky people, babies, animals
const SK = { a: "#E8B590", b: "#C98F68", c: "#94603F", d: "#F0C7A6" };
const HAIR = { brown: "#4A3324", black: "#24201E", blond: "#C99E5E", red: "#A2512E", grey: "#A9A7A3", white: "#EFEEEA", salt: "#8E8A84" };
function fwdOf(ry) { return [-Math.sin(ry), 0, Math.cos(ry)]; }
function obox(c, X, Y, Z, col, o = {}) {
  const P = (a, b, d) => [c[0] + a * X[0] + b * Y[0] + d * Z[0], c[1] + a * X[1] + b * Y[1] + d * Z[1], c[2] + a * X[2] + b * Y[2] + d * Z[2]];
  const fo = { zs: o.zs || 0, both: !!o.both };
  face([P(-1, 1, -1), P(-1, 1, 1), P(1, 1, 1), P(1, 1, -1)], o.top || col, fo);
  face([P(-1, -1, -1), P(-1, 1, -1), P(1, 1, -1), P(1, -1, -1)], col, fo);
  face([P(-1, -1, 1), P(1, -1, 1), P(1, 1, 1), P(-1, 1, 1)], col, fo);
  face([P(-1, -1, -1), P(-1, -1, 1), P(-1, 1, 1), P(-1, 1, -1)], col, fo);
  face([P(1, -1, -1), P(1, 1, -1), P(1, 1, 1), P(1, -1, 1)], col, fo);
  face([P(-1, -1, -1), P(1, -1, -1), P(1, -1, 1), P(-1, -1, 1)], col, fo);
}
function limb(a, b, w, d, col, fwd, o) {   // box from point a to point b, cross-section w × d
  const Y = v3.mul(v3.sub(b, a), 0.5), yn = v3.norm(Y); let hint = Math.abs(v3.dot(yn, fwd)) > 0.8 ? [0, 1, 0] : fwd;
  let z = v3.sub(hint, v3.mul(yn, v3.dot(hint, yn))); if (Math.hypot(z[0], z[1], z[2]) < 1e-4) z = [0, 0, 1]; z = v3.norm(z);
  const x = v3.cross(yn, z); obox(v3.mul(v3.add(a, b), 0.5), v3.mul(x, w / 2), Y, v3.mul(z, d / 2), col, o);
}
function eyeQuad(L, x, y, z, w, h, col, zs = -0.06) { face([L(x - w / 2, y - h / 2, z), L(x + w / 2, y - h / 2, z), L(x + w / 2, y + h / 2, z), L(x - w / 2, y + h / 2, z)], col, { zs, flat: true }); }
// o: s scale, kid, shirt, pants, skin, hair, hairStyle (short|long|bun|bald), walk (bool), ph, sit (seat height, m), arms (down|up|lap|wave|hold|glass), look (head yaw), old, hat, glasses
function human(pos, ry, t, o = {}) {
  const s = (o.s || 1) * (o.kid ? 0.62 : 1), hs = o.kid ? 1.28 : 1, f = fwdOf(ry), L = (x, y, z) => xf([x * s, y * s, z * s], pos, ry);
  const skin = o.skin || SK.a, shirt = o.shirt || "#6E8FC0", pants = o.pants || "#4A5266", shoe = o.shoe || "#3A3A42", hair = o.hair || HAIR.brown;
  const ph = (t * 5.6 + (o.ph || 0)), sw = o.walk ? Math.sin(ph) : 0, bob = o.walk ? Math.abs(Math.cos(ph)) * 0.035 : 0;
  const sit = o.sit != null, hipY = sit ? o.sit / s : 0.86 + bob, torH = 0.6, hw = 0.11;
  for (const side of [-1, 1]) {
    if (o.noLegs) break;
    const hip = L(side * hw, hipY, 0);
    if (sit && o.legsFlat) { const kn = L(side * hw, hipY + 0.02, 0.45), ft = L(side * hw, hipY + 0.04, 0.88); limb(hip, kn, 0.18 * s, 0.19 * s, pants, f); limb(kn, ft, 0.16 * s, 0.17 * s, pants, f); }
    else if (sit) { const kn = L(side * hw * 1.05, hipY + (o.knees || 0) + 0.03, 0.42), ft = L(side * hw * 1.1, Math.max(0.05, hipY + (o.knees || 0) - 0.48), 0.5 + (o.knees || 0) * 0.2);
      limb(hip, kn, 0.18 * s, 0.19 * s, pants, f); limb(kn, ft, 0.16 * s, 0.17 * s, pants, f); box(v3.add(ft, [0, -0.05 * s, 0]), 0.15 * s, 0.08 * s, 0.25 * s, shoe, { ry, shadow: false }); }
    else { const a = sw * 0.42 * side, ft = L(side * hw, 0.06, Math.sin(a) * 0.82), kn = L(side * hw, hipY * 0.5 + 0.03, Math.sin(a) * 0.41 + (o.walk ? 0.04 : 0));
      limb(hip, kn, 0.17 * s, 0.19 * s, pants, f); limb(kn, ft, 0.16 * s, 0.18 * s, pants, f); box(L(side * hw, 0, Math.sin(a) * 0.82 + 0.05), 0.15 * s, 0.08 * s, 0.26 * s, shoe, { ry, shadow: false }); }
  }
  box(L(0, hipY - 0.06, 0), 0.5 * s, (torH + 0.06) * s, 0.28 * s, shirt, { ry, shadow: false, cols: { top: shirt } });
  const shY = hipY + torH - 0.07;
  for (const side of [-1, 1]) {
    const sh = L(side * 0.31, shY, 0); let hand;
    const arms = typeof o.arms === "object" ? o.arms[side < 0 ? 0 : 1] : (o.arms || (sit ? "lap" : "down"));
    if (arms === "up") hand = L(side * 0.3, shY + 0.62, 0.05);
    else if (arms === "chain") hand = L(side * 0.27, shY + 0.42, 0.12);
    else if (arms === "lap") hand = L(side * 0.2, hipY + 0.1, 0.36);
    else if (arms === "hold") hand = L(side * 0.1, shY - 0.12, 0.42);
    else if (arms === "glass") hand = L(side * 0.18, shY + 0.05, 0.4);
    else if (arms === "wave") hand = L(side * 0.42, shY + 0.5 + Math.sin(t * 9) * 0.06, 0.08);
    else if (arms === "table") hand = L(side * 0.22, hipY + 0.3, 0.5);
    else hand = L(side * 0.34, hipY + 0.02, -sw * side * 0.3);
    const el = v3.add(v3.mul(v3.add(sh, hand), 0.5), v3.mul([0, -1, 0], 0.04 * s));
    limb(sh, el, 0.15 * s, 0.16 * s, o.sleeve || shirt, f); limb(el, hand, 0.14 * s, 0.15 * s, o.sleeve || shirt, f);
    box(v3.add(hand, [0, -0.06 * s, 0]), 0.11 * s, 0.12 * s, 0.11 * s, skin, { ry, shadow: false });
  }
  // head
  const hy = hipY + torH + 0.03, hry = ry + (o.look || 0), LH = (x, y, z) => xf([x * s, y * s, z * s], L(0, 0, 0), hry);
  box(LH(0, hy, 0), 0.36 * s * hs, 0.37 * s * hs, 0.34 * s * hs, skin, { ry: hry, shadow: false });
  const fz = 0.17 * hs + 0.004, ey = hy + 0.2 * hs;
  if (o.eyesClosed) { eyeQuad(LH, -0.075 * hs, ey, fz, 0.06 * hs, 0.012, "#3A2A22"); eyeQuad(LH, 0.075 * hs, ey, fz, 0.06 * hs, 0.012, "#3A2A22"); }
  else { eyeQuad(LH, -0.075 * hs, ey, fz, 0.042 * hs, 0.05 * hs, "#2A2220"); eyeQuad(LH, 0.075 * hs, ey, fz, 0.042 * hs, 0.05 * hs, "#2A2220"); }
  eyeQuad(LH, -0.075 * hs, ey + 0.05 * hs, fz, 0.07 * hs, 0.016 * hs, o.old ? "#C9C6C0" : hair);
  eyeQuad(LH, 0.075 * hs, ey + 0.05 * hs, fz, 0.07 * hs, 0.016 * hs, o.old ? "#C9C6C0" : hair);
  if (o.smile) eyeQuad(LH, 0, hy + 0.08 * hs, fz, 0.09 * hs, 0.014, "#8E4E3E");
  if (o.glasses) { eyeQuad(LH, 0, ey, fz + 0.002, 0.27 * hs, 0.012, "#4A4A50", -0.07); for (const gx of [-0.075, 0.075]) { eyeQuad(LH, gx * hs, ey + 0.035 * hs, fz + 0.002, 0.08 * hs, 0.01, "#4A4A50", -0.07); eyeQuad(LH, gx * hs, ey - 0.035 * hs, fz + 0.002, 0.08 * hs, 0.01, "#4A4A50", -0.07); } }
  const st = o.hairStyle || "short", top = hy + 0.37 * hs;
  if (st !== "bald") box(LH(0, top - 0.01, -0.01), 0.385 * s * hs, 0.08 * s * hs, 0.37 * s * hs, hair, { ry: hry, shadow: false });
  else { box(LH(-0.17 * hs, hy + 0.12 * hs, -0.03), 0.05 * s * hs, 0.14 * s * hs, 0.3 * s * hs, hair, { ry: hry, shadow: false }); box(LH(0.17 * hs, hy + 0.12 * hs, -0.03), 0.05 * s * hs, 0.14 * s * hs, 0.3 * s * hs, hair, { ry: hry, shadow: false }); }
  if (st !== "bald") box(LH(0, hy + (st === "long" ? -0.12 : 0.14) * hs, -0.165 * hs), 0.385 * s * hs, (st === "long" ? 0.5 : 0.24) * s * hs, 0.05 * s * hs, hair, { ry: hry, shadow: false });
  if (st === "long") for (const sx of [-1, 1]) box(LH(sx * 0.18 * hs, hy - 0.04 * hs, -0.06), 0.04 * s * hs, 0.38 * s * hs, 0.22 * s * hs, hair, { ry: hry, shadow: false });
  if (st === "bun") box(LH(0, top + 0.04, -0.12 * hs), 0.17 * s, 0.13 * s, 0.15 * s, hair, { ry: hry, shadow: false });
  if (o.hat) { box(LH(0, top + 0.05, 0), 0.24 * s * hs, 0.06 * s, 0.24 * s * hs, o.hat, { ry: hry, shadow: false }); cone(LH(0, 0, 0), 0.13 * s * hs, 0.28 * s, o.hat, 6, top * s + 0.1 * s); }
  if (!o.noShadow) shadow(pos, 0.5 * s, 0.4 * s, 1.75 * s, ry);
}
function baby(pos, ry, t, o = {}) {   // swaddled newborn lying along local z, head at +z, face up
  const L = (x, y, z) => xf([x, y, z], pos, ry), br = Math.sin(t * 2.2 + (o.ph || 0)) * 0.006;
  box(L(0, 0, -0.06), 0.24, 0.13 + br, 0.38, o.blanket || "#A9C4E0", { ry, shadow: false, cols: { top: o.blanket2 || o.blanket || "#B8CFE6" } });
  box(L(0, 0.005, 0.17), 0.16, 0.13, 0.15, SK.d, { ry, shadow: false });
  box(L(0, 0.0, 0.26), 0.18, 0.15, 0.06, o.hat || "#F3F0EA", { ry, shadow: false }); box(L(0, 0.11, 0.2), 0.18, 0.04, 0.14, o.hat || "#F3F0EA", { ry, shadow: false });
  const yt = 0.137, Q = (x, z, w, d, col) => face([L(x - w / 2, yt, z - d / 2), L(x - w / 2, yt, z + d / 2), L(x + w / 2, yt, z + d / 2), L(x + w / 2, yt, z - d / 2)], col, { zs: -0.06, flat: true });
  Q(-0.035, 0.175, 0.035, 0.008, "#5A4038"); Q(0.035, 0.175, 0.035, 0.008, "#5A4038"); Q(0, 0.125, 0.02, 0.006, "#C98A7A");
  face([L(-0.04, yt, 0.14), L(-0.04, yt, 0.155), L(-0.06, yt, 0.155), L(-0.06, yt, 0.14)], "#F2B8A8", { zs: -0.05, flat: true, both: true });
}
function deer(pos, ry, t, o = {}) {   // faces local +x
  const L = (x, y, z) => xf([x, y, z], pos, ry), f = fwdOf(ry - Math.PI / 2), c = "#A9784E", d = "#8A5E3C", graze = o.graze ? 0.5 + 0.5 * Math.sin(t * 0.9) : 0;
  for (const [lx, lz] of [[0.38, -0.12], [0.38, 0.12], [-0.38, -0.12], [-0.38, 0.12]]) limb(L(lx, 0.78, lz), L(lx + (lx > 0 ? 0.02 : -0.02), 0.02, lz), 0.07, 0.07, d, f);
  box(L(0, 0.72, 0), 1.0, 0.36, 0.34, c, { ry, shadow: false }); box(L(-0.52, 0.86, 0), 0.06, 0.12, 0.12, "#F2EEE6", { ry, shadow: false });
  const nk = L(0.42, 0.98, 0), hd = L(0.6 + graze * 0.1, 1.42 - graze * 0.9, 0); limb(nk, hd, 0.16, 0.16, c, f);
  box(v3.add(hd, [0, -0.06, 0]), 0.2, 0.17, 0.17, c, { ry, shadow: false }); box(v3.add(L(0.14, 0, 0), [hd[0] - pos[0], hd[1] - 0.07, hd[2] - pos[2]]), 0.12, 0.1, 0.11, "#7A5236", { ry, shadow: false });
  for (const sz of [-1, 1]) { const b = v3.add(hd, rotY([-0.02, 0.1, sz * 0.06], ry)); limb(b, v3.add(b, rotY([0.02, 0.24, sz * 0.12], ry)), 0.025, 0.025, "#E3D2B4", f); limb(v3.add(b, rotY([0.01, 0.15, sz * 0.08], ry)), v3.add(b, rotY([0.12, 0.24, sz * 0.1], ry)), 0.02, 0.02, "#E3D2B4", f);
    box(v3.add(hd, rotY([-0.08, 0.04, sz * 0.12], ry)), 0.05, 0.08, 0.1, d, { ry, shadow: false }); }
  shadow(pos, 1.1, 0.4, 1.4, ry);
}
function stork(c, t, dir = -1, s = 1) {   // flying along x (dir), wings flapping, bundle hanging from the beak
  const ry = dir < 0 ? Math.PI : 0, L = (x, y, z) => xf([x * s, y * s, z * s], c, ry), f = [0, 0, 1], fl = Math.sin(t * 7.5);
  box(L(0, -0.16, 0), 0.8 * s, 0.32 * s, 0.32 * s, "#F4F4F2", { ry, shadow: false });
  box(L(-0.45, -0.1, 0), 0.22 * s, 0.14 * s, 0.26 * s, "#2A2A2E", { ry, shadow: false });
  limb(L(0.35, 0.0, 0), L(0.75, 0.12, 0), 0.12 * s, 0.12 * s, "#F4F4F2", f);
  box(L(0.82, 0.05, 0), 0.18 * s, 0.16 * s, 0.15 * s, "#F4F4F2", { ry, shadow: false });
  limb(L(0.9, 0.12, 0), L(1.38, 0.04, 0), 0.06 * s, 0.05 * s, "#E0743A", f);
  for (const sz of [-1, 1]) { limb(L(-0.3, -0.12, sz * 0.08), L(-1.05, -0.2, sz * 0.08), 0.04 * s, 0.04 * s, "#E0743A", f);
    const root = L(0.05, -0.02, sz * 0.15), a = fl * 0.75, tip = L(-0.05, Math.sin(a) * 0.9, sz * (0.15 + Math.cos(a) * 0.95)), mid = v3.mul(v3.add(root, tip), 0.5);
    obox(mid, v3.mul([1, 0, 0], 0.26 * s * (dir < 0 ? -1 : 1)), v3.mul(v3.sub(tip, root), 0.5), [0, 0.03 * s, 0], "#F4F4F2", { both: true });
    const tip2 = v3.add(tip, v3.mul(v3.sub(tip, root), 0.55)); obox(v3.mul(v3.add(tip, tip2), 0.5), v3.mul([1, 0, 0], 0.22 * s * (dir < 0 ? -1 : 1)), v3.mul(v3.sub(tip2, tip), 0.5), [0, 0.03 * s, 0], "#26262A", { both: true }); }
  const bk = L(1.3, 0.02, 0), sway = Math.sin(t * 3.1) * 0.08, bd = v3.add(bk, [sway * s, -0.55 * s, 0]);
  line3d([bk, bd], "#E8E2D6", 0.02 * s); box(v3.add(bd, [0, -0.32 * s, 0]), 0.3 * s, 0.32 * s, 0.26 * s, "#F2C4D2", { shadow: false }); box(v3.add(bd, [0, -0.06 * s, 0]), 0.18 * s, 0.1 * s, 0.16 * s, "#F7DCE5", { shadow: false });
}
