// ---------------------------------------------------------------- Folge 32 – realistically proportioned low-poly people (user: "viel realistischer")
// Smooth faceted bodies instead of blocks: lofted torso, tapered limbs, ellipsoid head with hairline, face (eyes, brows, nose, mouth, ears), hands with thumbs, shoes.
// Outfits: casual, suit, nurse, police, worker (hi-vis), coat (long dark coat), hoodie. Poses: stand, walk, sit, wave, card (vote card up), phone, stamp, point, roof (waving torch).
const SK = { a: "#E3B08C", b: "#C68D67", c: "#8F5B3C", d: "#F0C9A8", e: "#B47A55", f: "#6E4630" };
const HAIR = { brown: "#4A3324", black: "#1E1B1A", blond: "#A88A5E", red: "#6E3A26", grey: "#9E9C98", white: "#E6E4DF", dark: "#2E2620" };
function fwdOf(ry) { return [-Math.sin(ry), 0, Math.cos(ry)]; }
function obox(c, X, Y, Z, col, o = {}) {
  const P = (a, b, d) => [c[0] + a * X[0] + b * Y[0] + d * Z[0], c[1] + a * X[1] + b * Y[1] + d * Z[1], c[2] + a * X[2] + b * Y[2] + d * Z[2]];
  const fo = { zs: o.zs || 0, both: !!o.both, emit: o.emit, lum: o.lum };
  face([P(-1, 1, -1), P(-1, 1, 1), P(1, 1, 1), P(1, 1, -1)], o.top || col, fo); face([P(-1, -1, -1), P(-1, 1, -1), P(1, 1, -1), P(1, -1, -1)], o.back || col, fo);
  face([P(-1, -1, 1), P(1, -1, 1), P(1, 1, 1), P(-1, 1, 1)], o.front || col, fo); face([P(-1, -1, -1), P(-1, -1, 1), P(-1, 1, 1), P(-1, 1, -1)], col, fo);
  face([P(1, -1, -1), P(1, 1, -1), P(1, 1, 1), P(1, -1, 1)], col, fo); face([P(-1, -1, -1), P(1, -1, -1), P(1, -1, 1), P(-1, -1, 1)], col, fo);
}
function limb(a, b, w, d, col, fwd, o) {   // box from a to b (furniture legs, rails)
  const Y = v3.mul(v3.sub(b, a), 0.5), yn = v3.norm(Y); let hint = Math.abs(v3.dot(yn, fwd)) > 0.8 ? [0, 1, 0] : fwd;
  let z = v3.sub(hint, v3.mul(yn, v3.dot(hint, yn))); if (Math.hypot(z[0], z[1], z[2]) < 1e-4) z = [0, 0, 1]; z = v3.norm(z);
  const x = v3.cross(yn, z); obox(v3.mul(v3.add(a, b), 0.5), v3.mul(x, w / 2), Y, v3.mul(z, d / 2), col, o);
}
function frame3(axis) { const n = v3.norm(axis), hint = Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], u = v3.norm(v3.cross(n, hint)), w = v3.cross(n, u); return [n, u, w]; }
function tube(a, b, ra, rb, col, o = {}) {   // tapered prism from a to b (limbs, necks, poles); o.n sides, o.capA/o.capB, o.col2 (second half colour)
  const n = o.n || 6, [, u, w] = frame3(v3.sub(b, a)), R = (c, r, j) => { const th = -j / n * 6.283 + (o.rot || 0); return v3.add(c, v3.add(v3.mul(u, Math.cos(th) * r * (o.sx || 1)), v3.mul(w, Math.sin(th) * r))); };
  const fo = { zs: o.zs || 0, emit: o.emit, lum: o.lum };
  for (let j = 0; j < n; j++) face([R(a, ra, j), R(b, rb, j), R(b, rb, j + 1), R(a, ra, j + 1)], col, fo);
  if (o.capB) { const p = []; for (let j = n; j > 0; j--) p.push(R(b, rb, j)); face(p.reverse(), o.capCol || col, fo); }
  if (o.capA) { const p = []; for (let j = 0; j < n; j++) p.push(R(a, ra, j)); face(p.reverse(), o.capCol || col, fo); }
}
function ellip(c, rx, ry, rz, col, o = {}) {   // low-poly ellipsoid; o.fn(la, lo) -> colour per face (hairline), o.rot yaw
  const NL = o.nl || 6, NO = o.no || 10, yaw = o.yaw || 0, cs = Math.cos(yaw), sn = Math.sin(yaw), pitch = o.pitch || 0, cp = Math.cos(pitch), sp = Math.sin(pitch);
  const P = (la, lo, k = 1) => { const a = lo * Math.PI / 180, b = la * Math.PI / 180; let x = rx * k * Math.cos(b) * Math.sin(a), y = ry * k * Math.sin(b), z = rz * k * Math.cos(b) * Math.cos(a);
    const y2 = y * cp - z * sp, z2 = y * sp + z * cp; return [c[0] + x * cs - z2 * sn, c[1] + y2, c[2] + x * sn + z2 * cs]; };
  const fo = { zs: o.zs || 0, emit: o.emit, lum: o.lum };
  for (let i = 0; i < NL; i++) for (let j = 0; j < NO; j++) { const la0 = -90 + 180 * i / NL, la1 = -90 + 180 * (i + 1) / NL, lo0 = -180 + 360 * j / NO, lo1 = -180 + 360 * (j + 1) / NO;
    const col2 = o.fn ? o.fn((la0 + la1) / 2, (lo0 + lo1) / 2) : col; if (!col2) continue; const k = o.kfn ? o.kfn((la0 + la1) / 2, (lo0 + lo1) / 2) : 1;
    const q = [P(la0, lo0, k), P(la0, lo1, k), P(la1, lo1, k), P(la1, lo0, k)]; face(la0 <= -90 ? q.slice(1) : la1 >= 90 ? q.slice(0, 3) : q, col2, fo); }
  return P;
}
const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const OUTFIT = {
  casual: { top: "#5E7FA8", sleeve: null, legs: "#3E4A62", shoe: "#2E2C2C" },
  suit: { top: "#262A34", sleeve: "#262A34", legs: "#22252E", shoe: "#141414", shirt: "#ECEEF0", tie: "#7A2A30" },
  nurse: { top: "#4FA3A0", sleeve: "#4FA3A0", legs: "#4FA3A0", shoe: "#E8E8E8" },
  police: { top: "#22314F", sleeve: "#22314F", legs: "#1E2638", shoe: "#111", cap: "#1C2842", badge: "#D8C27A" },
  worker: { top: "#F07A22", sleeve: "#F07A22", legs: "#2E3440", shoe: "#2A2622", stripe: "#E6ECEC" },
  fire: { top: "#2A2E36", sleeve: "#2A2E36", legs: "#2A2E36", shoe: "#111", stripe: "#E8E070", helmet: "#E4E4E0" },
  coat: { top: "#16181D", sleeve: "#16181D", legs: "#14161A", shoe: "#0C0C0C", coat: true },
  hoodie: { top: "#3A3F4A", sleeve: "#3A3F4A", legs: "#2C3240", shoe: "#E8E6E0", hood: true },
  gown: { top: "#A9C3D2", sleeve: "#A9C3D2", legs: "#A9C3D2", shoe: "#E8E8E8" },
  doctor: { top: "#F2F2EE", sleeve: "#F2F2EE", legs: "#4FA3A0", shoe: "#E8E8E8", coat: true },
};
// o: outfit, top/legs/shoe overrides, skin, hair, hairStyle (short|long|bun|bald|none), s scale, pose (stand|walk|sit|wave|card|phone|stamp|point|torch|raise), ph, look (head yaw), nod (head pitch), noShadow, glasses, smile, beard
function person(pos, ry, t, o = {}) {
  const s = o.s || 1, f = fwdOf(ry), L = (x, y, z) => xf([x * s, y * s, z * s], pos, ry);
  const O = { ...OUTFIT[o.outfit || "casual"] }; if (o.top) O.top = o.top; if (o.legs) O.legs = o.legs; if (o.shoe) O.shoe = o.shoe; O.sleeve = o.sleeve || O.sleeve || O.top;
  const skin = o.skin || SK.a, hair = o.hair || HAIR.brown, pose = o.pose || "stand";
  const ph = t * 5.4 + (o.ph || 0), walk = pose === "walk" || pose === "run", sw = walk ? Math.sin(ph) * (pose === "run" ? 1.4 : 1) : 0, bob = walk ? Math.abs(Math.cos(ph)) * 0.03 : 0;
  const sit = pose === "sit", hipY = sit ? (o.seat ?? 0.46) + 0.06 : 0.9 + bob, lean = sit ? 0.04 : walk ? 0.03 : 0;
  // legs (o.noLegs: hidden under a blanket)
  for (const sd of (o.noLegs ? [] : [-1, 1])) {
    const hip = L(sd * 0.09, hipY, 0);
    let knee, ank;
    if (sit) { knee = L(sd * 0.1, hipY + 0.03, 0.44); ank = L(sd * 0.11, 0.09, 0.5); }
    else { const a = sw * 0.42 * sd, lift = walk ? Math.max(0, Math.sin(ph * sd + 1.2)) * 0.06 : 0; knee = L(sd * 0.095, hipY * 0.52 + lift, Math.sin(a) * 0.22 + 0.03 + lift * 0.5); ank = L(sd * 0.1, 0.09 + lift * 0.6, Math.sin(a) * 0.42); }
    tube(hip, knee, 0.085 * s, 0.06 * s, O.legs, { n: 6 }); tube(knee, ank, 0.058 * s, 0.042 * s, O.legs, { n: 6 });
    const toe = v3.add(ank, v3.mul(f, 0.17 * s)); const heel = v3.add(ank, v3.mul(f, -0.06 * s));
    obox(v3.add(v3.mul(v3.add(toe, heel), 0.5), [0, -0.045 * s, 0]), v3.mul(rotY([1, 0, 0], ry), 0.055 * s), [0, 0.045 * s, 0], v3.mul(f, 0.13 * s), O.shoe, { top: mixh(O.shoe, "#FFFFFF", 0.08) });
  }
  // torso: lofted rings (y, rx, rz, z) with colour bands
  const T = [[hipY - 0.04, 0.165, 0.105, 0], [hipY + 0.1, 0.152, 0.098, 0.005], [hipY + 0.24, 0.165, 0.11, 0.012], [hipY + 0.38, 0.19, 0.118, 0.015], [hipY + 0.5, 0.205, 0.1, 0], [hipY + 0.555, 0.11, 0.07, 0]];
  if (O.coat && !sit) T.unshift([0.42, 0.21, 0.15, -0.01], [0.66, 0.19, 0.13, 0]);
  const band = (y0, y1) => { const ym = (y0 + y1) / 2 - hipY; if (O.stripe && (Math.abs(ym - 0.17) < 0.035 || Math.abs(ym - 0.3) < 0.035)) return O.stripe; if (!O.coat && ym < 0.05 && ym > -0.02) return o.belt || mixh(O.legs, "#000000", 0.35); return O.top; };
  const N = 8;
  for (let i = 0; i + 1 < T.length; i++) { const [y0, rx0, rz0, z0] = T[i], [y1, rx1, rz1, z1] = T[i + 1], col = i === 0 && !O.coat ? O.legs : band(y0, y1);
    for (let j = 0; j < N; j++) { const a0 = j / N * 6.283 + 0.39, a1 = (j + 1) / N * 6.283 + 0.39, P = (y, rx, rz, z, a) => L(rx * Math.cos(a) / 1, y + lean * (y - hipY), z + rz * Math.sin(a));
      const c = col;
      face([P(y0, rx0, rz0, z0, a0), P(y1, rx1, rz1, z1, a0), P(y1, rx1, rz1, z1, a1), P(y0, rx0, rz0, z0, a1)], c); } }
  const top = T[T.length - 1]; { const p = []; for (let j = 0; j < N; j++) { const a = -j / N * 6.283 + 0.39; p.push(L(top[1] * Math.cos(a), top[0] + lean * (top[0] - hipY), top[3] + top[2] * Math.sin(a))); } face(p, O.top); }
  if (O.shirt) { const yc = (y) => y + lean * (y - hipY), zf = 0.122, Ls = L(-0.075, yc(hipY + 0.52), 0.07), Rs = L(0.075, yc(hipY + 0.52), 0.07), B = L(0, yc(hipY + 0.29), zf);
    face([Ls, B, Rs], O.shirt, { zs: -0.03 }); face([L(-0.014, yc(hipY + 0.49), 0.1), L(-0.022, yc(hipY + 0.31), zf + 0.004), L(0.022, yc(hipY + 0.31), zf + 0.004), L(0.014, yc(hipY + 0.49), 0.1)], O.tie, { zs: -0.04 }); }
  if (O.badge) face([L(-0.13, hipY + 0.4, 0.118), L(-0.06, hipY + 0.4, 0.122), L(-0.06, hipY + 0.33, 0.124), L(-0.13, hipY + 0.33, 0.12)].reverse(), O.badge, { zs: -0.03, lum: 1.2 });
  // arms
  const shY = hipY + 0.47, lp = (y) => lean * (y - hipY); let RH = null;
  for (const sd of [-1, 1]) {
    const sh = L(sd * 0.2, shY + lp(shY), 0); let hand, out = 0.06, palmUp = false;
    const P2 = o.arms ? (o.arms[sd < 0 ? 0 : 1] || pose) : pose;
    const HP0 = o.handPos && o.handPos[sd < 0 ? 0 : 1];
    if (HP0) { hand = L(...HP0); palmUp = !!(o.palmUp && o.palmUp[sd < 0 ? 0 : 1]); }
    else if (P2 === "sit") hand = L(sd * 0.17, hipY + 0.14, 0.34);
    else if (P2 === "desk") hand = L(sd * 0.2, hipY + 0.3, 0.42);
    else if (P2 === "wave" && sd > 0) hand = L(0.36, shY + 0.42 + Math.sin(t * 9 + (o.ph || 0)) * 0.05, 0.08 + Math.sin(t * 9) * 0.05);
    else if ((P2 === "card" || P2 === "raise") && sd > 0) { const up = o.raise ?? 1; hand = L(0.24, shY + lerp(-0.25, 0.55, up), lerp(0.25, 0.12, up)); palmUp = true; }
    else if (P2 === "phone" && sd > 0) hand = L(0.05, shY - 0.18, 0.32);
    else if (P2 === "phone") hand = L(-0.04, shY - 0.22, 0.3);
    else if (P2 === "torch" && sd > 0) hand = L(0.3, shY + 0.38 + Math.sin(t * 7 + (o.ph || 0)) * 0.12, 0.25);
    else if (P2 === "stamp" && sd > 0) { const k = o.stampK ?? 0; hand = L(0.2, hipY + 0.33 + k * 0.22, 0.45); }
    else if (P2 === "point" && sd > 0) hand = L(0.3, shY + 0.1, 0.55);
    else if (P2 === "hold") hand = L(sd * 0.14, hipY + 0.25, 0.36);
    else { const a = -sw * sd * 0.35; hand = L(sd * 0.23, hipY - 0.04 + Math.abs(a) * 0.05, Math.sin(a) * 0.32); out = 0.03; }
    if (sd > 0) RH = hand;
    const mid = v3.mul(v3.add(sh, hand), 0.5), el = v3.add(mid, v3.add(v3.mul(rotY([sd, 0, 0], ry), out * s), [0, -0.05 * s, 0]), v3.mul(f, -0.04 * s));
    tube(sh, el, 0.058 * s, 0.047 * s, O.sleeve, { n: 6 }); tube(el, hand, 0.046 * s, 0.036 * s, o.bareArms ? skin : O.sleeve, { n: 6 });
    const dir = v3.norm(v3.sub(hand, el)), hc = v3.add(hand, v3.mul(dir, 0.055 * s)), side = v3.norm(v3.cross(dir, palmUp ? f : [0, 1, 0]));
    obox(hc, v3.mul(side, 0.042 * s), v3.mul(dir, 0.06 * s), v3.mul(v3.norm(v3.cross(side, dir)), 0.018 * s), skin);
    tube(v3.add(hand, v3.mul(side, -0.035 * s * sd)), v3.add(hc, v3.add(v3.mul(side, -0.06 * s * sd), v3.mul(dir, 0.02 * s))), 0.014 * s, 0.012 * s, skin, { n: 4 });
    if (P2 === "card" && sd > 0) { const c0 = v3.add(hc, v3.mul(dir, 0.1 * s)); obox(c0, v3.mul(side, 0.11 * s), v3.mul(dir, 0.075 * s), v3.mul(f, 0.004 * s), o.cardCol || "#3FA34D", { both: true }); }
    if (P2 === "torch" && sd > 0) { const tp = v3.add(hc, v3.mul(dir, 0.08 * s)); tube(hc, tp, 0.02 * s, 0.025 * s, "#2A2A2A", { n: 5, capB: true, capCol: "#FFF6D8" }); }
    if (P2 === "phone" && sd > 0) obox(v3.add(hand, [0.0, 0.06 * s, 0.02 * s]), v3.mul(rotY([1, 0, 0], ry), 0.04 * s), [0, 0.075 * s, 0], v3.mul(f, -0.006 * s), "#121418", { front: "#9FC4FF" });
  }
  // neck + head
  const nb = L(0, shY + 0.06 + lp(shY), 0), nt = L(0, shY + 0.15 + lp(shY), 0.01); tube(nb, nt, 0.052 * s, 0.047 * s, skin, { n: 6 });
  if (O.hood) tube(L(0, shY + 0.02, -0.03), L(0, shY + 0.12, -0.06), 0.13 * s, 0.11 * s, O.top, { n: 7 });
  head3(L(0, shY + 0.27 + lp(shY), 0.02), s, ry + (o.look || 0), o, skin, hair, O);
  if (o.cane && RH) tube(RH, [RH[0] + f[0] * 0.08, 0.01, RH[2] + f[2] * 0.08], 0.016 * s, 0.014 * s, "#3A2A20", { n: 5 });
  if (!o.noShadow) shadow(pos, 0.5 * s, 0.35 * s, 1.75 * s, ry);
}
function head3(hc, s, yaw, o, skin, hair, O = {}) {   // head with face; o.nod pitch (-1.5: lying face up), o.closed eyes, o.sunglasses, o.partyHat
  const rx = 0.088 * s, rY = 0.115 * s, rz = 0.105 * s, st = o.hairStyle || "short";
  const hairAt = (la, lo) => { const al = Math.abs(lo); if (st === "none") return false; if (st === "bald") return al > 70 && la < 18 && la > -38; const hl = 34 - 72 * smooth(25, 160, al); if (st === "long" && al > 70) return la > -75; return la > hl; };
  ellip(hc, rx, rY, rz, skin, { yaw, pitch: o.nod || 0, nl: 7, no: 12, fn: (la, lo) => hairAt(la, lo) ? hair : skin, kfn: (la, lo) => hairAt(la, lo) ? 1.06 + (st === "long" && Math.abs(lo) > 90 ? 0.05 : 0) : 1 });
  const HP = (la, lo, k = 1.012) => { const a = lo * Math.PI / 180, b = la * Math.PI / 180, cp = Math.cos(o.nod || 0), spp = Math.sin(o.nod || 0); const x = rx * k * Math.cos(b) * Math.sin(a), y = rY * k * Math.sin(b), z = rz * k * Math.cos(b) * Math.cos(a);
    const y2 = y * cp - z * spp, z2 = y * spp + z * cp; return [hc[0] + x * Math.cos(yaw) - z2 * Math.sin(yaw), hc[1] + y2, hc[2] + x * Math.sin(yaw) + z2 * Math.cos(yaw)]; };
  const sq = (la0, la1, lo0, lo1, col, k) => face([HP(la0, lo0, k), HP(la0, lo1, k), HP(la1, lo1, k), HP(la1, lo0, k)], col, { zs: -0.03, flat: true, lum: 1 });
  if (!o.back) {
    for (const sd of [-1, 1]) { const e0 = sd * 16, e1 = sd * 34; if (o.closed) sq(7, 9, Math.min(e0, e1), Math.max(e0, e1), mixh(skin, "#000000", 0.45)); else if (o.sunglasses) sq(3, 13, Math.min(e0, e1) - 2, Math.max(e0, e1) + 2, "#101114", 1.03); else { sq(4, 13, Math.min(e0, e1), Math.max(e0, e1), "#F2EEE8"); sq(5, 12, sd * 22 - 4, sd * 22 + 4, o.eyeCol || "#2A1E18", 1.016); }
      sq(17, 21, sd * 12 - 2 * sd, sd * 38, o.old ? "#BDB8B0" : mixh(hair, "#000000", 0.2), 1.02); }
    face([HP(-14, -8), HP(-14, 8), HP(6, 0, 1.0)], mixh(skin, "#000000", 0.18), { zs: -0.035 });   // nose shadow wedge
    face([HP(-12, -6, 1.0), HP(-12, 6, 1.0), HP(2, 0, 1.13)], mixh(skin, "#FFFFFF", 0.06), { zs: -0.04 });
    sq(-27, -23, o.smile ? -18 : -14, o.smile ? 18 : 14, o.smile ? "#8A3E36" : "#9C5A4E", 1.015);
    if (o.beard) for (const [la0, la1] of [[-48, -28], [-28, -18]]) for (const sd of [-1, 1]) sq(la0, la1, sd > 0 ? 0 : -48, sd > 0 ? 48 : 0, o.beard, 1.03);
    if (o.glasses) { for (const sd of [-1, 1]) { sq(13, 15, sd * 12, sd * 38, "#222", 1.04); sq(2, 4, sd * 12, sd * 38, "#222", 1.04); } sq(6, 11, -12, 12, "#222", 1.04); }
  }
  for (const sd of [-1, 1]) face([HP(-10, sd * 86), HP(-10, sd * 98), HP(12, sd * 98), HP(12, sd * 86)].map((p, i) => i % 3 ? p : p), mixh(skin, "#000000", 0.1), { both: true, zs: -0.02 });   // ears
  if (st === "bun") ellip(HP(40, 180, 1.1), 0.05 * s, 0.045 * s, 0.05 * s, hair, { nl: 4, no: 6 });
  if (O.cap) { const ct = HP(70, 0, 1.0); tube(v3.add(ct, [0, -0.03 * s, 0]), v3.add(ct, [0, 0.045 * s, 0]), 0.112 * s, 0.12 * s, O.cap, { n: 9, capB: true }); obox(HP(42, 0, 1.25), v3.mul(rotY([1, 0, 0], yaw), 0.075 * s), [0, 0.006 * s, 0], v3.mul(fwdOf(yaw), 0.05 * s), "#101522"); }
  if (O.helmet) ellip(v3.add(hc, [0, 0.035 * s, 0]), 0.11 * s, 0.09 * s, 0.13 * s, O.helmet, { nl: 4, no: 10, fn: (la) => la > 0 ? O.helmet : null });
  if (o.partyHat) { const ct = HP(62, 0, 1.0), up = v3.norm(v3.sub(HP(90, 0, 1.0), hc)); tube(ct, v3.add(ct, v3.mul(up, 0.2 * s)), 0.07 * s, 0.004 * s, o.partyHat, { n: 7 }); }
}
// far-away people as shaded 2D silhouettes (crowds of hundreds): head, shoulders, arms, legs, side shading, fog
const CROWDCOL = ["#B5473D", "#3E6FA0", "#D9A63A", "#2E7B57", "#D8CBB2", "#5E4C83", "#D9803C", "#2A2E36", "#C9C9C9", "#7F9CBA", "#9E5A43", "#5E8A44", "#7E3B52", "#46667E", "#E0DDD5", "#30343C"];
const SKINS = [SK.a, SK.b, SK.c, SK.d, SK.e, SK.f];
const HAIRS = [HAIR.brown, HAIR.black, HAIR.blond, HAIR.dark, HAIR.brown, HAIR.grey, HAIR.black, HAIR.red];
const PANTS = ["#3E4A62", "#5A4E44", "#2A3048", "#6A6A70", "#33403A", "#2A2E36"];
function mini(p, k, o = {}) {   // o: h, walk, t, a, pop, back, cols {top,legs}, arm ("up" raises the right arm: vote card), card, lit (rgb tint add)
  const v = toView(p); if (v[2] < (o.minZ ?? 1.8)) return;
  FACES.push({ z: v[2], zs: o.zs || 0, l: 1, a: 1, fn: () => {
    const q = proj(v), h = (o.h || 1.74) * (o.pop ?? 1), s = CAM.f / v[2] * h; if (s < 1.2) return; const fog = clamp((v[2] - FOG.near) / FOG.far) * FOG.max;
    const lc = o.lc || null, col = (hex, l = 1) => fogCol(hex, l * AMB * 1.12, fog, lc), top = (o.cols && o.cols.top) || CROWDCOL[k % CROWDCOL.length], legs = (o.cols && o.cols.legs) || PANTS[(k >> 1) % PANTS.length], skin = SKINS[(k >> 2) % SKINS.length], hair = o.hairCol || HAIRS[(k >> 3) % HAIRS.length];
    const bob = o.walk ? Math.abs(Math.sin((o.t || 0) * 5.4 + k)) * 0.025 * s : 0, x = q[0], y = q[1] - bob, w = s * (0.92 + 0.16 * rnd(k * 7));
    ctx.globalAlpha = o.a ?? 1;
    if (s < 6) { ctx.fillStyle = col(top); ctx.fillRect(x - w * 0.17, y - s * 0.82, w * 0.34, s * 0.42); ctx.fillStyle = col(legs); ctx.fillRect(x - w * 0.14, y - s * 0.42, w * 0.28, s * 0.42); ctx.fillStyle = col(hair); ctx.fillRect(x - s * 0.07, y - s, s * 0.14, s * 0.15); ctx.globalAlpha = 1; return; }
    const sw = o.walk ? Math.sin((o.t || 0) * 5.4 + k) * 0.07 * s : 0;
    ctx.fillStyle = col(legs, 0.9); ctx.beginPath(); ctx.roundRect(x - w * 0.13 + sw * 0.5, y - s * 0.5, w * 0.115, s * 0.5, s * 0.03); ctx.roundRect(x + w * 0.015 - sw * 0.5, y - s * 0.5, w * 0.115, s * 0.5, s * 0.03); ctx.fill();
    ctx.fillStyle = col("#2A2826"); ctx.fillRect(x - w * 0.14 + sw * 0.5, y - s * 0.03, w * 0.13, s * 0.03); ctx.fillRect(x + w * 0.01 - sw * 0.5, y - s * 0.03, w * 0.13, s * 0.03);
    ctx.fillStyle = col(top); ctx.beginPath(); ctx.moveTo(x - w * 0.2, y - s * 0.8); ctx.quadraticCurveTo(x, y - s * 0.86, x + w * 0.2, y - s * 0.8); ctx.lineTo(x + w * 0.16, y - s * 0.47); ctx.lineTo(x - w * 0.16, y - s * 0.47); ctx.closePath(); ctx.fill();
    ctx.fillStyle = col(top, 0.72); ctx.beginPath(); ctx.moveTo(x + w * 0.05, y - s * 0.83); ctx.quadraticCurveTo(x + w * 0.15, y - s * 0.83, x + w * 0.2, y - s * 0.8); ctx.lineTo(x + w * 0.16, y - s * 0.47); ctx.lineTo(x + w * 0.06, y - s * 0.47); ctx.closePath(); ctx.fill();
    ctx.fillStyle = col(top, 0.85); ctx.beginPath(); ctx.roundRect(x - w * 0.25, y - s * 0.79, w * 0.07, s * 0.36, s * 0.03); ctx.fill();
    if (o.arm === "up") { ctx.beginPath(); ctx.roundRect(x + w * 0.17, y - s * 1.2, w * 0.07, s * 0.42, s * 0.03); ctx.fill(); if (o.card) { ctx.fillStyle = col(o.card); ctx.fillRect(x + w * 0.1, y - s * 1.36, w * 0.24, s * 0.17); } }
    else { ctx.beginPath(); ctx.roundRect(x + w * 0.18, y - s * 0.79, w * 0.07, s * 0.36, s * 0.03); ctx.fill(); }
    ctx.fillStyle = col(skin); ctx.fillRect(x - s * 0.035, y - s * 0.88, s * 0.07, s * 0.06);
    ctx.beginPath(); ctx.ellipse(x, y - s * 0.94, s * 0.062, s * 0.075, 0, 0, 7); ctx.fill();
    ctx.fillStyle = col(hair); ctx.beginPath(); if (o.back) ctx.ellipse(x, y - s * 0.95, s * 0.066, s * 0.075, 0, 0, 7); else ctx.ellipse(x, y - s * 0.99, s * 0.066, s * 0.042, 0, Math.PI, 0); ctx.fill();
    ctx.globalAlpha = 1; } });
}
function personK(pos, ry, t, k, o = {}) {   // full figure with varied colours (k = seed)
  person(pos, ry, t, { top: CROWDCOL[k % CROWDCOL.length], legs: PANTS[(k >> 1) % PANTS.length], skin: SKINS[(k >> 2) % SKINS.length], hair: HAIRS[(k >> 3) % HAIRS.length],
    hairStyle: ["short", "long", "short", "bun", "short", "long", "bald"][(k * 7) % 7], ph: k * 1.7, glasses: k % 9 === 0, beard: k % 11 === 3 ? HAIRS[(k >> 3) % HAIRS.length] : null, ...o });
}
function crowdK(p, ry, t, k, o = {}) {   // 3D figure near the camera, silhouette further away
  const d = Math.hypot(p[0] - CAM.e[0], p[2] - CAM.e[2]);
  if (d < (o.near ?? 9)) personK(p, ry, t, k, { noShadow: d > 6, ...o }); else mini(p, k, { walk: o.pose === "walk", t, back: o.back, arm: o.pose === "card" ? "up" : null, card: o.cardCol, cols: o.cols, h: (o.s || 1) * 1.74, lc: o.lc });
}
function mixh(a, b, u) { const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16), c = (s) => Math.round(lerp((pa >> s) & 255, (pb >> s) & 255, clamp(u))).toString(16).padStart(2, "0"); return "#" + c(16) + c(8) + c(0); }
