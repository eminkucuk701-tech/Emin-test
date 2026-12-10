// ---------------------------------------------------------------- Folge 32 sets: generic plenary hall (630 seats, no real emblem), bedroom, street, vehicles, office, flood water, squares
const faceTo = (from, to) => Math.atan2(-(to[0] - from[0]), to[2] - from[2]);
function G(pts, col, bias = 0, o = {}) { face(pts, col, { ground: true, bias, both: true, ...o }); }

// ================================================================ PLENARY HALL
// Seats in 13 raked arcs around the speaker's well at C; presidium (raised bench + the big chair) at the front (-z); glass dome above.
const HC = [0, 0, -7.2];
const HALL = (() => {
  const rows = [], seats = [], A0 = -1.25, A1 = 1.25, gaps = [-0.62, 0, 0.62];   // three aisles
  for (let i = 0; i < 13; i++) rows.push({ i, R: 5.2 + i * 1.08, y: i * 0.27 });
  const tot = rows.reduce((s, r) => s + r.R, 0), per = 630 / tot; let k = 0;
  rows.forEach((r, ri) => { let n = Math.round(r.R * per); if (ri === rows.length - 1) n = 630 - k;
    const span = (A1 - A0) - gaps.length * 0.07, segs = []; let prev = A0; for (const g of gaps) { segs.push([prev, g - 0.035]); prev = g + 0.035; } segs.push([prev, A1]);
    for (let j = 0; j < n; j++) { let a = A1, rem = (j + 0.5) / n * span;   // walk the arc, skipping the aisles
      for (const [s0, s1] of segs) { if (rem <= s1 - s0) { a = s0 + rem; break; } rem -= s1 - s0; }
      const p = [HC[0] + Math.sin(a) * r.R, r.y, HC[2] + Math.cos(a) * r.R]; seats.push({ p, a, row: ri, k: k++, ry: faceTo(p, HC) }); } });
  return { rows, seats };
})();
const SEATCOL = "#3A4A92", DESKCOL = "#BBA67F", FLOORCOL = "#5E6372", WALLCOL = "#B9B2A4";
function hallShell(t, o = {}) {   // floor, steps, walls, windows, presidium, dome; o.lit (0..1 ceiling lights), o.moon
  const lit = o.lit ?? 0;
  // speaker's well floor
  G([[-30, 0, -16], [-30, 0, 20], [30, 0, 20], [30, 0, -16]], "#4A4F5C", 0, { flat: true, lum: 0.9 });
  const wellR = 4.6, wp = []; for (let i = 0; i <= 24; i++) { const a = -1.4 + i / 24 * 2.8; wp.push([HC[0] + Math.sin(a) * wellR, 0.01, HC[2] + Math.cos(a) * wellR]); } G([HC.map((c, j) => j === 1 ? 0.01 : c), ...wp], "#6C5F52", 1, { flat: true, lum: 0.9 });   // wooden well
  // raked rows: a floor ring piece per seat slot + riser
  for (const r of HALL.rows) { const R0 = r.R - 0.62, R1 = r.R + 0.46, y = r.y + 0.002, n = 28;
    for (let j = 0; j < n; j++) { const a0 = -1.32 + j / n * 2.64, a1 = -1.32 + (j + 1) / n * 2.64, P = (R, a, yy) => [HC[0] + Math.sin(a) * R, yy, HC[2] + Math.cos(a) * R];
      face([P(R0, a0, y), P(R1, a0, y), P(R1, a1, y), P(R0, a1, y)], FLOORCOL, { ground: true, bias: 2, both: true, lit: true });
      face([P(R1, a0, y), P(R1, a0, y + 0.27), P(R1, a1, y + 0.27), P(R1, a1, y)], "#3E4250", { ground: true, bias: 2, both: true, lit: true }); } }
  // back + side walls (a polygon ring), tall windows
  const WR = 20.5, WH = 13;
  for (let j = 0; j < 18; j++) { const a0 = -1.55 + j / 18 * 3.1, a1 = -1.55 + (j + 1) / 18 * 3.1, P = (a, y) => [HC[0] + Math.sin(a) * WR, y, HC[2] + Math.cos(a) * WR];
    face([P(a0, 0), P(a1, 0), P(a1, WH), P(a0, WH)].reverse(), WALLCOL, { lum: 0.8, zs: 40 });
    const am = (a0 + a1) / 2, d = 0.08, Q = (a, y) => [HC[0] + Math.sin(a) * (WR - d), y, HC[2] + Math.cos(a) * (WR - d)];
    if (j % 2 === 0) face([Q(am - 0.05, 5.5), Q(am + 0.05, 5.5), Q(am + 0.05, 12), Q(am - 0.05, 12)].reverse(), o.winCol || "#1C2C4E", { emit: true, lum: 1, zs: 39.9 }); }
  // front wall behind the presidium: plain stone with fins
  face([[-21, 0, -12.6], [21, 0, -12.6], [21, WH + 4, -12.6], [-21, WH + 4, -12.6]], "#C4BDB0", { lum: 0.85, zs: 40 });
  for (let x = -18; x <= 18; x += 3) box([x, 0, -12.45], 0.35, WH + 4, 0.3, "#B3AC9F", { shadow: false, zs: 39.9 });
  // presidium: raised platform, long bench, three chairs (the middle one big)
  box([0, 0, -11.2], 12, 1.25, 2.6, "#6B5A48", { shadow: false, cols: { top: "#7A6852" } });
  box([0, 1.25, -10.2], 9, 1.0, 0.7, "#8A7458", { shadow: false, cols: { top: "#A48C6A" } });
  for (const x of [-2.6, 2.6]) bigChair([x, 1.25, -11.0], 0.85);
  bigChair([0, 1.25, -11.05], 1.0, o.chairCol);
  // lectern in the well
  box([0, 0, -8.1], 1.3, 0.25, 1.0, "#5A4C3E", { shadow: false }); box([0, 0.25, -8.0], 1.1, 1.05, 0.7, "#8A7458", { shadow: false, cols: { top: "#9C8664" } });
  tube([0.2, 1.3, -7.8], [0.05, 1.55, -7.55], 0.008, 0.008, "#222", { n: 4 });
  // dome ribs + glass (seen from below as dark sky with ribs)
  domeDraw(t, o);
  // ceiling lights (warm), switched by o.lit
  if (lit > 0) for (const s of [[-8, -2], [0, -2], [8, -2], [-11, 6], [0, 7], [11, 6]]) { const p = [s[0], 11.5, s[1]]; plight(p, [1.0, 0.82, 0.58], 0.38 * lit, 9); glowAt(p, 2.2, "255,220,170", 0.45 * lit); }
}
function domeDraw(t, o) {   // ring of the dome opening + ribs converging up
  const C = [0, 15.5, 0], R = 13, top = [0, 24, 0];
  for (let j = 0; j < 16; j++) { const a = j / 16 * 6.283, b = (j + 1) / 16 * 6.283, P = (r, aa, y) => [C[0] + Math.cos(aa) * r, y, C[2] + Math.sin(aa) * r];
    face([P(R, a, 15.5), P(R, b, 15.5), P(R + 3, b, 15.2), P(R + 3, a, 15.2)], "#8E887C", { both: true, lum: 0.7 });
    face([P(R, a, 15.5), P(R * 0.25, a, 23.4), P(R * 0.25, b, 23.4), P(R, b, 15.5)], o.glass || "#1A2848", { both: true, alpha: o.glassA ?? 0.85 });
    tube(P(R, a, 15.5), P(R * 0.25, a, 23.4), 0.12, 0.08, "#6E6A62", { n: 4 }); }
}
function bigChair(p, s = 1, col) {   // high-backed leather chair, faces +z
  const c = col || "#2C2420", L = (x, y, z) => [p[0] + x * s, p[1] + y * s, p[2] + z * s];
  box(L(0, 0, 0), 0.12 * s, 0.42 * s, 0.12 * s, "#1A1A1C", { shadow: false }); box(L(0, 0.42, 0.02), 0.62 * s, 0.14 * s, 0.6 * s, c, { shadow: false, cols: { top: mixh(c, "#FFFFFF", 0.08) } });
  const bh = (0.95 + 0.25 * (s - 0.85) * 4); box(L(0, 0.5, -0.28), 0.62 * s, bh * s, 0.16 * s, c, { shadow: false, cols: { front: mixh(c, "#FFFFFF", 0.05) } });
  if (typeof screenQuad === "function") screenQuad(L(-0.27, 0.5 + bh - 0.05, -0.198), L(0.27, 0.5 + bh - 0.05, -0.198), L(-0.27, 0.56, -0.198), 108, Math.round((bh - 0.11) * 200), () => {   // button-tufted leather
    const hh = Math.round((bh - 0.11) * 200); ctx.fillStyle = mixh(c, "#FFFFFF", 0.07); ctx.fillRect(0, 0, 108, hh); ctx.strokeStyle = "rgba(0,0,0,.25)"; ctx.lineWidth = 1.5;
    for (let y = 12; y < hh; y += 22) for (let x = 12 + ((y / 22) % 2) * 11; x < 108; x += 22) { ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.beginPath(); ctx.arc(x, y, 2.2, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - 11, y - 11); ctx.lineTo(x, y); ctx.lineTo(x + 11, y - 11); ctx.stroke(); }
    const g = ctx.createLinearGradient(0, 0, 108, 0); g.addColorStop(0, "rgba(255,255,255,.08)"); g.addColorStop(0.5, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(0,0,0,.2)"); ctx.fillStyle = g; ctx.fillRect(0, 0, 108, hh); }, -0.01);
  for (const sd of [-1, 1]) box(L(sd * 0.34, 0.56, 0.02), 0.08 * s, 0.22 * s, 0.56 * s, mixh(c, "#000000", 0.2), { shadow: false });
}
function seatAt(S, o = {}) {   // chair + desk segment for one seat (faces the well)
  const L = (x, y, z) => xf([x, y, z], S.p, S.ry), c = o.col || SEATCOL;
  box(L(0, 0, 0), 0.08, 0.42, 0.08, "#222", { ry: S.ry, shadow: false });
  box(L(0, 0.42, 0), 0.5, 0.09, 0.48, c, { ry: S.ry, shadow: false, cols: { top: mixh(c, "#FFFFFF", 0.1) } });
  box(L(0, 0.5, -0.24), 0.5, 0.62, 0.09, c, { ry: S.ry, shadow: false });
  box(L(0, 0, 0.56), 0.66, 0.74, 0.36, DESKCOL, { ry: S.ry, shadow: false, cols: { top: "#CDB991", front: "#9C8A67", back: "#8F7E5E" } });
}
function seatedFigure(S, t, k, o = {}) {   // a politician / delegate in the seat: full 3D near the camera, silhouette far away
  const d = Math.hypot(S.p[0] - CAM.e[0], S.p[2] - CAM.e[2]), pos = xf([0, 0, 0.05], S.p, S.ry);
  if (d < (o.near ?? 7)) personK([pos[0], S.p[1], pos[2]], S.ry, t, k, { pose: "sit", seat: 0.47, outfit: o.outfit || (k % 3 ? "suit" : "casual"), noShadow: true, top: o.outfit === "casual" ? undefined : (k % 5 === 1 ? "#5A3A4A" : k % 4 === 0 ? "#3A4256" : undefined), arms: o.arms, look: (rnd(k * 3) - 0.5) * 0.8 });
  else mini([pos[0], S.p[1] + 0.44, pos[2]], k, { h: 0.95, cols: o.casual ? null : { top: k % 4 ? "#262A34" : "#4A3A48", legs: "#22252E" }, zs: -0.01 });
}
function dissolveFX(p, k, u, h = 1.3, col) {   // the vanish: a figure turns into drifting dust (screen-space particles)
  if (u <= 0 || u >= 1.6) return; OVER.push(() => { const q = projW(p); if (!q) return; const s = q[2] * h; ctx.save();
    const cs = col || [CROWDCOL[k % CROWDCOL.length], SKINS[(k >> 2) % SKINS.length], "#2A2E36", "#E8E2D6"];
    for (let i = 0; i < 26; i++) { const r0 = rnd(k * 131 + i), r1 = rnd(k * 71 + i * 3), dly = r0 * 0.5, uu = clamp((u - dly) / 0.9); if (uu <= 0) continue;
      const x = q[0] + (r1 - 0.5) * s * 0.5 + uu * uu * s * (0.9 + r0) * 1.4, y = q[1] - s * (0.2 + 0.75 * rnd(k * 17 + i)) - uu * s * (0.5 + r1) * 0.8;
      ctx.globalAlpha = (1 - uu) * 0.9; ctx.fillStyle = cs[i % cs.length]; const z = Math.max(1.5, s * 0.035 * (1 - uu * 0.6)); ctx.fillRect(x, y, z, z); }
    ctx.restore(); }); }
