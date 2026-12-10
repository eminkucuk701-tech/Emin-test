// ---------------------------------------------------------------- Folge 33 "Niemand stirbt mehr?" – sets: hospital room, ward, ECG monitor, hallway door + letter, fireworks,
// undertaker shop, bathroom mirror, maternity ward, exit corridor, globe at night, emergency room, apartment house, seniors, living room + cake, wall calendar, underwater + jellyfish, hourglass.
// Same engine as Folge 32 (faces, point lights, ground layer for room shells), same people (person / personK / mini).

// ---- room shells: a grid of quads in the ground layer (drawn first, lit by the point lights per cell)
function gridQ(o, U, V, nu, nv, col, bias = 1, ex = {}) {
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const P = (a, b) => v3.add(o, v3.add(v3.mul(U, a / nu), v3.mul(V, b / nv)));
    G([P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], typeof col === "function" ? col(i, j) : col, bias, { lit: true, ...ex }); }
}
function roomShell(x0, x1, z0, z1, h, c = {}, st = 1.6) {   // interior seen from inside: floor, ceiling, back wall (z0), side walls, optional front wall (z1)
  const nx = Math.max(1, Math.round((x1 - x0) / st)), nz = Math.max(1, Math.round((z1 - z0) / st)), ny = Math.max(1, Math.round(h / st));
  gridQ([x0, 0, z0], [x1 - x0, 0, 0], [0, 0, z1 - z0], nx, nz, c.floor || "#8E9AA0", 0);
  gridQ([x0, h, z0], [x1 - x0, 0, 0], [0, 0, z1 - z0], nx, nz, c.ceil || "#D2D6D2", 1);
  gridQ([x0, 0, z0], [x1 - x0, 0, 0], [0, h, 0], nx, ny, c.back || c.wall || "#B8C4BE", 1);
  gridQ([x0, 0, z0], [0, 0, z1 - z0], [0, h, 0], nz, ny, c.left || c.wall || "#B0BCB6", 1);
  gridQ([x1, 0, z0], [0, 0, z1 - z0], [0, h, 0], nz, ny, c.right || c.wall || "#B0BCB6", 1);
  if (c.front) gridQ([x0, 0, z1], [x1 - x0, 0, 0], [0, h, 0], nx, ny, c.front, 1);
}
function ceilPanel(x, z, y, w, d, on = 1, col = [0.95, 0.97, 1.0], i = 0.7, r = 3.2) {   // flush ceiling light: emissive panel + point light
  G([[x - w / 2, y - 0.01, z - d / 2], [x + w / 2, y - 0.01, z - d / 2], [x + w / 2, y - 0.01, z + d / 2], [x - w / 2, y - 0.01, z + d / 2]], on > 0.5 ? "#F6F8F4" : "#7A7E80", 2, on > 0.5 ? { emit: true, lum: 1.15 } : {});
  if (on > 0) plight([x, y - 0.35, z], col, i * on, r);
}

// ---- ECG: one beat (P, QRS, T) on a phase 0..1, the monitor UI (640×420) and the 3D monitor
function ecgY(ph) { const g = (c, w, a) => a * Math.exp(-(((ph - c) / w) ** 2)); return g(0.16, 0.035, 0.12) - g(0.29, 0.012, 0.12) + g(0.315, 0.011, 1.0) - g(0.342, 0.012, 0.3) + g(0.58, 0.055, 0.26); }
function monitorUI(t, o) {   // o.amp(tt) -> 0..1 (0 = flatline), o.bpm, o.hr (shown number), o.alarm (red, "ASYSTOLIE"), o.spo
  const alarm = !!o.alarm, col = alarm ? "#FF4A3A" : "#3DFF8A", bp = (o.bpm || 72) / 60;
  ctx.fillStyle = "#04070A"; ctx.fillRect(0, 0, 640, 420);
  ctx.strokeStyle = "rgba(70,140,110,.16)"; ctx.lineWidth = 1; for (let x = 0; x <= 640; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 420); ctx.stroke(); } for (let y = 0; y <= 420; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(640, y); ctx.stroke(); }
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.lineJoin = "round"; ctx.shadowColor = col; ctx.shadowBlur = 16; ctx.beginPath();
  for (let x = 0; x <= 430; x += 2) { const tt = t - (430 - x) / 170, a = o.amp ? o.amp(tt) : 1, y = 190 - a * ecgY(((tt * bp) % 1 + 1) % 1) * 130 + Math.sin(tt * 37 + x * 0.3) * 1.3; x ? ctx.lineTo(18 + x, y) : ctx.moveTo(18 + x, y); }
  ctx.stroke(); ctx.fillStyle = "#FFFFFF"; const ty = 190 - (o.amp ? o.amp(t) : 1) * ecgY(((t * bp) % 1 + 1) % 1) * 130; ctx.beginPath(); ctx.arc(448, ty, 6, 0, 7); ctx.fill(); ctx.restore();
  ctx.fillStyle = "rgba(255,255,255,.05)"; ctx.fillRect(470, 0, 170, 420);
  ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; ctx.fillStyle = col; ctx.font = UIF(28, 700); ctx.fillText("HF", 486, 48); ctx.font = UIF(112, 800); ctx.textAlign = "right"; ctx.fillText(String(Math.round(o.hr ?? 72)), 628, 160);
  ctx.textAlign = "left"; ctx.fillStyle = "#4FC8FF"; ctx.font = UIF(26, 700); ctx.fillText("SpO2", 486, 228); ctx.font = UIF(72, 800); ctx.textAlign = "right"; ctx.fillText(String(o.spo ?? 98), 628, 300);
  ctx.textAlign = "left"; ctx.fillStyle = "#E8E070"; ctx.font = UIF(24, 700); ctx.fillText("NIBP 118/76", 486, 370);
  if (alarm && Math.sin(t * 14) > -0.3) { ctx.fillStyle = "#FF3A2A"; ctx.fillRect(0, 0, 640, 58); ctx.fillStyle = "#FFFFFF"; ctx.font = UIF(38, 800); ctx.textAlign = "center"; ctx.fillText("!!! ASYSTOLIE !!!", 320, 43); ctx.strokeStyle = "#FF3A2A"; ctx.lineWidth = 10; ctx.strokeRect(5, 5, 630, 410); }
}
function monitor3(c, t, o = {}) {   // wall-mounted patient monitor facing +z; c = screen centre
  const w = 0.56, h = 0.4;
  box([c[0], c[1] - h / 2 - 0.05, c[2] - 0.05], w + 0.08, h + 0.1, 0.1, "#2A2E34", { shadow: false, cols: { top: "#363A40" } });
  limb([c[0], c[1], c[2] - 0.1], [c[0], c[1], c[2] - 0.3], 0.06, 0.06, "#8A9098", [0, 0, 1]);
  screenQuad([c[0] - w / 2, c[1] + h / 2, c[2] + 0.003], [c[0] + w / 2, c[1] + h / 2, c[2] + 0.003], [c[0] - w / 2, c[1] - h / 2, c[2] + 0.003], 640, 420, () => monitorUI(t, o), -0.02);
  const al = o.alarm ? (0.6 + 0.4 * Math.sin(t * 14)) : 0, cl = o.alarm ? [1.2, 0.18, 0.12] : [0.25, 0.9, 0.5];
  plight([c[0], c[1], c[2] + 0.35], cl, (o.alarm ? 1.6 * al + 0.4 : 0.6) * (o.li ?? 1), o.alarm ? 3.2 : 1.6); glowAt([c[0], c[1], c[2] + 0.05], 0.9, o.alarm ? "255,60,40" : "60,255,140", o.alarm ? 0.35 * al + 0.1 : 0.14);
}

// ---- hospital bed (head end at local -z), lying or sitting patient, drip stand
function hbed(p, ry, t, o = {}) {   // o.lie {hair, hairStyle, skin, old, closed}, o.sit (person options), o.blanket
  const L = (x, y, z) => xf([x, y, z], p, ry), f = fwdOf(ry), bl = o.blanket || "#DCE6EE";
  for (const [x, z] of [[-0.4, -0.92], [0.4, -0.92], [-0.4, 0.92], [0.4, 0.92]]) { box(L(x, 0.06, z), 0.05, 0.36, 0.05, "#9AA0A8", { ry, shadow: false }); box(L(x, 0, z), 0.08, 0.07, 0.08, "#2A2C30", { ry, shadow: false }); }
  box(L(0, 0.4, 0), 0.92, 0.1, 2.02, "#AEB4BC", { ry, shadow: false });
  box(L(0, 0.5, 0), 0.88, 0.12, 1.98, "#E9EEF2", { ry, shadow: false, cols: { top: "#F1F4F6" } });
  box(L(0, 0.36, -1.03), 0.94, 0.62, 0.06, "#C2C8D0", { ry, shadow: false });
  box(L(0, 0.36, 1.03), 0.94, 0.36, 0.06, "#C2C8D0", { ry, shadow: false });
  for (const sd of [-1, 1]) { limb(L(sd * 0.47, 0.82, -0.85), L(sd * 0.47, 0.82, -0.2), 0.025, 0.025, "#B4BAC2", f); for (const z of [-0.8, -0.25]) limb(L(sd * 0.47, 0.6, z), L(sd * 0.47, 0.82, z), 0.02, 0.02, "#B4BAC2", f); }
  shadow(p, 1.0, 2.1, 0.6, ry);
  const pil = o.sit ? -0.82 : -0.72; obox(L(0, 0.69, pil), v3.mul(rotY([1, 0, 0], ry), 0.3), [0, 0.065, 0], v3.mul(f, 0.17), "#F6F8FA", { top: "#FBFCFD" });
  if (o.empty) { box(L(0, 0.62, 0.35), 0.82, 0.05, 1.2, bl, { ry, shadow: false }); return; }
  if (o.sit) { person(L(0, 0, -0.5), ry, t, { pose: "sit", seat: 0.6, noLegs: true, outfit: "gown", noShadow: true, ...o.sit });
    box(L(0, 0.6, 0.28), 0.8, 0.2, 1.36, bl, { ry, shadow: false, cols: { top: mixh(bl, "#FFFFFF", 0.25) } }); return; }
  const lie = o.lie || {}, skin = lie.skin || SK.a;
  box(L(0, 0.6, 0.18), 0.7, 0.2, 1.48, bl, { ry, shadow: false, cols: { top: mixh(bl, "#FFFFFF", 0.25) } });   // body under the blanket
  obox(L(0, 0.7, -0.42), v3.mul(rotY([1, 0, 0], ry), 0.2), [0, 0.07, 0], v3.mul(f, 0.08), "#A9C3D2");   // gown at the shoulders
  tube(L(0, 0.72, -0.5), L(0, 0.74, -0.58), 0.05, 0.05, skin, { n: 6 });
  head3(L(0, 0.79, -0.66), 1, ry, { nod: -1.42, hairStyle: lie.hairStyle || "short", closed: lie.closed ?? true, old: lie.old, beard: lie.beard }, skin, lie.hair || HAIR.brown);
  for (const sd of [-1, 1]) { tube(L(sd * 0.25, 0.8, -0.32), L(sd * 0.23, 0.81, 0.12), 0.045, 0.04, "#A9C3D2", { n: 6 }); ellip(L(sd * 0.22, 0.82, 0.2), 0.035, 0.018, 0.05, skin, { nl: 3, no: 6 }); }
}
function drip(p, t) { tube(p, v3.add(p, [0, 1.9, 0]), 0.018, 0.018, "#B8BEC6", { n: 5 }); for (const a of [0, 2.1, 4.2]) limb(v3.add(p, [0, 0.03, 0]), v3.add(p, [Math.cos(a) * 0.28, 0.03, Math.sin(a) * 0.28]), 0.025, 0.02, "#9AA0A8", [0, 0, 1]);
  obox(v3.add(p, [0.12, 1.72, 0]), [0.06, 0, 0], [0, 0.1, 0], [0, 0, 0.02], "#DCEEF4", { both: true }); tube(v3.add(p, [0.12, 1.6, 0]), v3.add(p, [0.3, 0.8, 0.4]), 0.004, 0.004, "#E8F2F6", { n: 3 }); }

// ---- night city behind a window (2D in the window box); o.day 0..1, o.rain
function cityWindow(p00, p10, p01, o = {}) {
  screenQuad(p00, p10, p01, 400, 360, () => { const d = o.day || 0, tt = o.t || 0;
    const g = ctx.createLinearGradient(0, 0, 0, 360); g.addColorStop(0, mixh("#060A16", "#6E9CCF", d)); g.addColorStop(1, mixh("#1C2440", "#E8D8C0", d)); ctx.fillStyle = g; ctx.fillRect(0, 0, 400, 360);
    for (let i = 0; i < 11; i++) { const x = i * 38 - 10 + rnd(i * 3) * 10, w = 30 + rnd(i * 5) * 22, h = 90 + rnd(i * 7) * 200; ctx.fillStyle = mixh("#0C1020", "#7A8494", d * 0.8); ctx.fillRect(x, 360 - h, w, h);
      for (let r = 0; r < h / 16 - 1; r++) for (let c = 0; c < w / 10 - 1; c++) if (rnd(i * 131 + r * 17 + c * 7) < 0.45 * (1 - d)) { ctx.fillStyle = rnd(i + r + c) < 0.5 ? "#F2C46E" : "#D8E0EA"; ctx.fillRect(x + 4 + c * 10, 360 - h + 8 + r * 16, 5, 8); } }
    if (o.rain) { ctx.fillStyle = "rgba(200,215,240,.35)"; for (let i = 0; i < 40; i++) { const x = rnd(i * 13) * 400, y = ((rnd(i * 17) * 1.2 + tt * (0.05 + rnd(i * 19) * 0.3)) % 1.2) * 360; ctx.beginPath(); ctx.ellipse(x, y, 2 + rnd(i) * 3, 3 + rnd(i * 2) * 5, 0, 0, 7); ctx.fill(); } }
    ctx.fillStyle = "#D8DCDE"; ctx.fillRect(0, 0, 400, 12); ctx.fillRect(0, 348, 400, 12); ctx.fillRect(0, 0, 12, 360); ctx.fillRect(388, 0, 12, 360); ctx.fillRect(194, 0, 12, 360);
  }, 0.02);
}

// ---- the hospital room (s01, s12, s22, loop): bed against the back wall, monitor left of the head, window right
const HR = { bed: [0.2, 0, -2.4], mon: [-0.8, 1.62, -3.2] };
function hospRoom(t, o = {}) {   // o.day (window), o.light 0..1 (ceiling), o.rain, o.cal (wall calendar year), o.flowers (0 fresh .. 1 wilted), o.glass (hourglass)
  roomShell(-2.6, 2.6, -3.5, 2.2, 2.8, { floor: "#7E8C90", ceil: "#C8CCC8", back: "#A9B9B2", wall: "#A2B2AB" }, 1.3);
  gridQ([-2.6, 0.9, -3.49], [5.2, 0, 0], [0, 0.06, 0], 4, 1, "#8FA39A", 2);   // wall rail
  cityWindow([2.59, 2.3, -2.9], [2.59, 2.3, -0.7], [2.59, 1.0, -2.9], { day: o.day || 0, rain: o.rain, t });
  const dl = o.day || 0; if (dl > 0.05) { plight([1.8, 1.7, -1.8], [1.0, 0.92, 0.8], 1.6 * dl, 4); beam([3.4, 2.4, -1.8], [0.6, 0.2, -1.8], 1.4, "255,236,200", 0.1 * dl); }
  else plight([1.9, 1.6, -1.8], [0.35, 0.45, 0.8], 0.45, 3);
  for (const z of [-3.1, -0.6]) face([[2.56, 2.45, z - 0.25], [2.56, 2.45, z + 0.25], [2.56, 0.85, z + 0.25], [2.56, 0.85, z - 0.25]], "#6E8A9A", { both: true, zs: -0.03 });   // curtains
  ceilPanel(0.2, -1.4, 2.8, 1.2, 0.6, o.light ?? 0.15, [0.95, 0.97, 1.0], 0.9, 3.6);
  box([0.2, 1.62, -3.48], 1.4, 0.12, 0.08, "#D8DCD8", { shadow: false }); plight([0.2, 1.5, -3.1], [1.0, 0.82, 0.6], 0.5, 1.4); glowAt([0.2, 1.6, -3.4], 0.6, "255,220,170", 0.25);   // bed-head light
  box([-0.85, 0, -2.1], 0.5, 0.62, 0.45, "#C9CED4", { shadow: false, cols: { top: "#DADDE0" } });   // bedside table
  if (o.flowers != null) vase([-0.95, 0.62, -2.15], t, o.flowers);
  if (o.glass) hourglass([-0.72, 0.62, -2.0], t, o.glass);
  drip([1.0, 0, -3.0], t);
  if (o.cal) wallCal([-2.58, 1.65, -1.5], o.cal, { side: true });
  box([-1.9, 0, 0.6], 0.62, 0.44, 0.6, "#6E7A86", { shadow: true }); box([-1.9, 0.44, 0.88], 0.62, 0.55, 0.06, "#6E7A86", { shadow: false });   // visitor chair
}
function vase(p, t, wilt) {   // vase with flowers; wilt 0..1 bends them and greys them
  cyl(p, 0.06, 0.22, "#8FB4C8", 8, { shadow: false, top: "#4A6A5A" });
  for (let i = 0; i < 6; i++) { const a = i * 1.05, bend = 0.04 + wilt * 0.22, tip = v3.add(p, [Math.cos(a) * (0.05 + bend), 0.42 - wilt * 0.2, Math.sin(a) * (0.05 + bend)]);
    tube(v3.add(p, [0, 0.2, 0]), tip, 0.006, 0.006, mixh("#3E7A3A", "#6A5A3A", wilt), { n: 3 }); ellip(tip, 0.035, 0.028, 0.035, mixh(["#E5443D", "#F2C14E", "#E88AB4"][i % 3], "#7A6A5A", wilt), { nl: 3, no: 6 }); }
}
function hourglass(p, t, o = {}) {   // sand runs UP (o.up): the bottom empties into the top
  const u = o.u ?? 0, y = (k) => v3.add(p, [0, k, 0]);
  for (const yy of [0, 0.36]) cyl(y(yy), 0.1, 0.025, "#5A3E2A", 10, { shadow: false });
  for (const a of [0.6, 2.7, 4.8]) { const o2 = [Math.cos(a) * 0.088, 0, Math.sin(a) * 0.088]; limb(v3.add(y(0.025), o2), v3.add(y(0.36), o2), 0.012, 0.012, "#5A3E2A", [0, 0, 1]); }
  const bot = 1 - u, top = u;   // sand amount bottom / top
  if (bot > 0.02) cone(y(0.025), 0.075 * Math.sqrt(bot) + 0.01, 0.12 * bot + 0.01, "#E2C27A", 8);
  if (top > 0.02) { cyl(y(0.335 - 0.11 * top), 0.06 + 0.02 * top, 0.11 * top, "#E2C27A", 8, { shadow: false }); }
  OVER.push(() => { const a = projW(y(0.03)), b = projW(y(0.33)); if (!a || !b) return; ctx.save(); ctx.strokeStyle = "rgba(210,230,240,.55)"; ctx.lineWidth = 2; const r = 0.085 * a[2], n = 0.012 * a[2];
    ctx.beginPath(); ctx.moveTo(a[0] - r, a[1]); ctx.quadraticCurveTo(a[0] - r, (a[1] + b[1]) / 2, a[0] - n, (a[1] + b[1]) / 2); ctx.quadraticCurveTo(b[0] - r, (a[1] + b[1]) / 2, b[0] - r, b[1]);
    ctx.moveTo(a[0] + r, a[1]); ctx.quadraticCurveTo(a[0] + r, (a[1] + b[1]) / 2, a[0] + n, (a[1] + b[1]) / 2); ctx.quadraticCurveTo(b[0] + r, (a[1] + b[1]) / 2, b[0] + r, b[1]); ctx.stroke();
    if (o.up) { ctx.strokeStyle = "rgba(240,210,140,.95)"; ctx.lineWidth = Math.max(1.5, 0.006 * a[2]); ctx.setLineDash([4, 5]); ctx.lineDashOffset = t * 60; ctx.beginPath(); ctx.moveTo(a[0], a[1] - 0.04 * a[2]); ctx.lineTo(b[0], b[1] + 0.06 * a[2]); ctx.stroke(); }
    ctx.restore(); });
}
function wallCal(c, year, o = {}) {   // tear-off wall calendar (on the left wall if o.side, facing +x; else facing +z); year (number or string), o.month
  const w = 0.42, h = 0.56, P = o.side ? (a, b) => [c[0] + 0.01, c[1] + b, c[2] - a] : (a, b) => [c[0] + a, c[1] + b, c[2] + 0.01];
  const pq = [P(-w / 2, h / 2), P(w / 2, h / 2), P(-w / 2, -h / 2)];
  screenQuad(pq[0], pq[1], pq[2], 300, 400, () => { ctx.fillStyle = "#F4F1EA"; ctx.fillRect(0, 0, 300, 400); ctx.fillStyle = "#C23B32"; ctx.fillRect(0, 0, 300, 90);
    ctx.fillStyle = "#FFFFFF"; ctx.font = UIF(56, 800); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(String(year), 150, 48);
    ctx.fillStyle = "#2A2E36"; ctx.font = UIF(30, 700); ctx.fillText(o.month || "JANUAR", 150, 130); ctx.font = UIF(22, 600); ctx.fillStyle = "#6A6E76";
    for (let r = 0; r < 5; r++) for (let k = 0; k < 7; k++) ctx.fillText(String(r * 7 + k + 1 > 31 ? "" : r * 7 + k + 1), 36 + k * 38, 180 + r * 44); }, -0.03);
}

// ---- the ward (s02): beds along both walls, a central aisle, lights that come on row by row
const WARD = (() => { const a = []; for (let i = 0; i < 13; i++) for (const sd of [-1, 1]) a.push({ x: sd * 2.85, z: -1.2 - i * 2.7, ry: sd * Math.PI / 2, k: i * 2 + (sd > 0 ? 1 : 0), row: i }); return a; })();

// ---- envelope with the red "RECHNUNG" stamp (s03), letter in POV hands (s18)
function envelope(c, ry, tilt, t, o = {}) {   // c centre, lying flat when tilt = 0 (text up, reading towards +z after ry)
  const X = rotY([0.17, 0, 0], ry), Z0 = rotY([0, 0, 0.115], ry), Z = [Z0[0], Math.sin(tilt) * 0.115, Z0[2] * Math.cos(tilt)], Y = [0, 0.002, 0];
  obox(c, X, Y, Z, "#EDE6D6", { top: "#F2ECDE", both: true });
  const top = (a, b) => v3.add(c, v3.add(v3.mul(X, a), v3.add(v3.mul(Z, b), [0, 0.003, 0])));
  screenQuad(top(-1, -1), top(1, -1), top(-1, 1), 340, 230, () => { ctx.fillStyle = "#F2ECDE"; ctx.fillRect(0, 0, 340, 230);
    ctx.save(); ctx.translate(250, 64); ctx.rotate(-0.12); ctx.strokeStyle = "#D23A30"; ctx.lineWidth = 5; ctx.strokeRect(-78, -24, 156, 48); ctx.fillStyle = "#D23A30"; ctx.font = UIF(30, 800); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("RECHNUNG", 0, 2); ctx.restore();
    ctx.fillStyle = "#2A2E36"; ctx.textAlign = "left"; ctx.font = UIF(24, 700); ctx.fillText("RENTENKASSE · Postfach 1", 24, 36); ctx.font = UIF(34, 800); ctx.fillText("An: DICH", 56, 160); ctx.fillStyle = "#8A8478"; ctx.fillRect(56, 178, 190, 3); ctx.fillRect(56, 200, 140, 3);
  }, -0.01);
}

// ---- fireworks: a rocket trail, then a burst of sparks that fall and fade (world space, drawn in OVER)
function firework(c, t0, lt, k, col) {
  const age = lt - t0;
  if (age < 0) { if (age > -0.45) { const u = 1 + age / 0.45, p = v3.lerp([c[0], 1, c[2]], c, eout(u)); OVER.push(() => { const q = projW(p), q0 = projW(v3.lerp([c[0], 1, c[2]], c, eout(Math.max(0, u - 0.18)))); if (!q || !q0) return; ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.strokeStyle = "rgba(255,220,170,.8)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(q0[0], q0[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); ctx.restore(); }); } return; }
  if (age > 1.8) return;
  const a = Math.max(0, 1 - age / 1.8), rgb = col || ["255,90,70", "255,214,120", "120,200,255", "210,120,255", "120,255,170"][k % 5];
  if (age < 0.5) plight(c, rgb.split(",").map((v) => v / 255 * 1.4), 3.5 * (1 - age / 0.5), 22);
  OVER.push(() => { ctx.save(); ctx.globalCompositeOperation = "lighter";
    if (age < 0.25) { const q = projW(c); if (q) { const r = Math.min(500, 3.5 * q[2]) * (1 - age * 2); const g = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], r); g.addColorStop(0, `rgba(${rgb},.6)`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.fillRect(q[0] - r, q[1] - r, 2 * r, 2 * r); } }
    for (let i = 0; i < 56; i++) { const u = rnd(k * 131 + i * 3) * 2 - 1, ph = rnd(k * 71 + i * 5) * 6.283, s = Math.sqrt(1 - u * u), sp = 5 + rnd(i * 7 + k) * 2.5, R = sp * eout(clamp(age / 0.9)) * 1.2;
      const p = [c[0] + s * Math.cos(ph) * R, c[1] + u * R - 1.6 * age * age, c[2] + s * Math.sin(ph) * R], q = projW(p); if (!q) continue; const tw = 0.6 + 0.4 * Math.sin(age * 30 + i);
      ctx.fillStyle = `rgba(${rgb},${a * tw})`; ctx.beginPath(); ctx.arc(q[0], q[1], Math.max(1.4, 0.07 * q[2]), 0, 7); ctx.fill(); }
    ctx.restore(); });
}

// ---- maternity ward (s08): bassinets with swaddled newborns (from Folge 31)
function bassinet(pos, ry, t, o = {}) {
  const L = (x, y, z) => xf([x, y, z], pos, ry);
  for (const [x, z] of [[-0.2, -0.32], [0.2, -0.32], [-0.2, 0.32], [0.2, 0.32]]) box(L(x, 0, z), 0.04, 0.52, 0.04, "#C9CED4", { ry, shadow: false });
  box(L(0, 0.47, 0), 0.52, 0.1, 0.82, "#CDBEA4", { ry, shadow: false }); shadow(pos, 0.55, 0.85, 0.7, ry);
  box(L(0, 0.57, 0), 0.44, 0.04, 0.74, "#E4E8EA", { ry, shadow: false });
  if (o.baby) baby(L(0, 0.61, 0), ry, t, o.baby);
  const y0 = 0.57, y1 = 0.88, x = 0.24, z = 0.4, A = { both: true, alpha: 0.14, zs: -0.02 }, cl = "#D6EAF5";
  face([L(-x, y0, -z), L(-x, y1, -z), L(x, y1, -z), L(x, y0, -z)], cl, A); face([L(-x, y0, z), L(x, y0, z), L(x, y1, z), L(-x, y1, z)], cl, A);
  face([L(-x, y0, -z), L(-x, y0, z), L(-x, y1, z), L(-x, y1, -z)], cl, A); face([L(x, y0, -z), L(x, y1, -z), L(x, y1, z), L(x, y0, z)], cl, A);
}
function baby(pos, ry, t, o = {}) {   // swaddled newborn lying along local z, head at +z, face up
  const L = (x, y, z) => xf([x, y, z], pos, ry), br = Math.sin(t * 2.2 + (o.ph || 0)) * 0.006;
  box(L(0, 0, -0.06), 0.24, 0.13 + br, 0.38, o.blanket || "#A9C4E0", { ry, shadow: false, cols: { top: o.blanket2 || o.blanket || "#B8CFE6" } });
  box(L(0, 0.005, 0.17), 0.16, 0.13, 0.15, SK.d, { ry, shadow: false });
  box(L(0, 0.0, 0.26), 0.18, 0.15, 0.06, o.hat || "#F3F0EA", { ry, shadow: false }); box(L(0, 0.11, 0.2), 0.18, 0.04, 0.14, o.hat || "#F3F0EA", { ry, shadow: false });
  const yt = 0.137, Q = (x, z, w, d, col) => face([L(x - w / 2, yt, z - d / 2), L(x - w / 2, yt, z + d / 2), L(x + w / 2, yt, z + d / 2), L(x + w / 2, yt, z - d / 2)], col, { zs: -0.06, flat: true });
  Q(-0.035, 0.175, 0.035, 0.008, "#5A4038"); Q(0.035, 0.175, 0.035, 0.008, "#5A4038"); Q(0, 0.125, 0.02, 0.006, "#C98A7A");
}

// ---- low-poly Earth (from Folge 31) + city lights on the night side
const LANDS = [[-100, 48, 30, 17], [-112, 36, 14, 10], [-84, 34, 12, 9], [-150, 63, 16, 8], [-95, 62, 22, 9], [-40, 72, 13, 9], [-62, -12, 16, 20], [-68, -36, 8, 15], [-75, 5, 8, 8],
  [12, 50, 16, 8], [25, 58, 14, 8], [40, 54, 18, 8], [18, 6, 20, 18], [26, -20, 12, 14], [-2, 14, 16, 10], [46, 23, 10, 9], [90, 50, 36, 14], [100, 30, 22, 12], [78, 20, 8, 10],
  [105, 12, 9, 9], [120, 0, 14, 5], [135, -25, 17, 10], [140, 62, 26, 10], [65, 40, 14, 9], [120, 40, 10, 9], [172, -42, 4, 6]];
function landAt(lon, lat) { if (lat < -68 || lat > 78) return 3; for (const [x, y, rx, ry] of LANDS) { let d = lon - x; d = ((d + 540) % 360) - 180; if ((d / rx) ** 2 + ((lat - y) / ry) ** 2 < 1) {
  if ((lat > 14 && lat < 32 && lon > -12 && lon < 55) || (lat > -30 && lat < -18 && lon > 120 && lon < 145)) return 2; return 1; } } return 0; }
const GLOBE = (() => { const NL = 45, NO = 90, f = []; for (let i = 0; i < NL; i++) for (let j = 0; j < NO; j++) { const la0 = -90 + 180 * i / NL, la1 = -90 + 180 * (i + 1) / NL, lo0 = -180 + 360 * j / NO, lo1 = -180 + 360 * (j + 1) / NO;
  f.push({ la0, la1, lo0, lo1, land: landAt((lo0 + lo1) / 2, (la0 + la1) / 2) }); } return f; })();
const CITYL = (() => { const a = []; let i = 0; while (a.length < 900 && i < 20000) { i++; const lo = rnd(i * 3) * 360 - 180, la = Math.asin(rnd(i * 5) * 2 - 1) * 180 / Math.PI; if (landAt(lo, la) === 1 && Math.abs(la) < 62) a.push([lo, la, rnd(i * 7)]); } return a; })();
function globe(c, r, rot, o = {}) {   // o.lights 0..1 share of city lights shown, o.cols
  const P = (la, lo, k = 1) => { const a = (lo + rot) * Math.PI / 180, b = la * Math.PI / 180; return [c[0] + r * k * Math.cos(b) * Math.sin(a), c[1] + r * k * Math.sin(b), c[2] + r * k * Math.cos(b) * Math.cos(a)]; };
  const cols = o.cols || ["#1D4E89", "#4F8B48", "#C9A866", "#EEF2F4"];
  for (const F of GLOBE) { const q = [P(F.la0, F.lo0), P(F.la0, F.lo1), P(F.la1, F.lo1), P(F.la1, F.lo0)]; face(F.la0 <= -90 ? q.slice(1) : F.la1 >= 90 ? q.slice(0, 3) : q, cols[F.land], { zs: 0 }); }
  const li = o.lights || 0;
  OVER.push(() => { const q = projW(c); if (!q) return; const R = r * q[2];
    if (li > 0) { ctx.save(); ctx.globalCompositeOperation = "lighter"; for (const [lo, la, d] of CITYL) { if (d > li) continue; const p = P(la, lo, 1.003), n = v3.norm(v3.sub(p, c)); if (v3.dot(n, v3.norm(v3.sub(CAM.e, p))) < 0.08) continue;
        const sun = v3.dot(n, LIGHT); if (sun > 0.15) continue; const s = projW(p); if (!s) continue; const a = clamp((0.15 - sun) / 0.3) * (0.55 + 0.45 * rnd(d * 999)), rr2 = Math.max(1.2, 0.012 * s[2]) * (0.7 + d);
        const g = ctx.createRadialGradient(s[0], s[1], 0, s[0], s[1], rr2 * 3); g.addColorStop(0, `rgba(255,200,110,${a})`); g.addColorStop(1, "rgba(255,170,80,0)"); ctx.fillStyle = g; ctx.fillRect(s[0] - rr2 * 3, s[1] - rr2 * 3, rr2 * 6, rr2 * 6); } ctx.restore(); }
    const g = ctx.createRadialGradient(q[0], q[1], R * 0.94, q[0], q[1], R * 1.2); g.addColorStop(0, "rgba(120,180,255,.32)"); g.addColorStop(1, "rgba(120,180,255,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q[0], q[1], R * 1.2, 0, 7); ctx.fill(); });
}

// ---- jellyfish (s20/s21): translucent bell, glowing rim + gonads, trailing tentacles; o.s size, o.young (0..1 = polyp blob), o.pulse
function jelly(c, t, o = {}) {
  const s = o.s || 1, pu = Math.sin(t * 4.2 + (o.ph || 0)), sq = 1 + 0.12 * pu, R = 0.32 * s, H = 0.26 * s / sq, col = o.col || "#9FD8F0", inner = o.inner || "#F08A6A", ga = o.alpha ?? 0.42;
  const NL = 5, NO = 14, P = (la, lo) => { const a = lo * Math.PI / 180, b = la * Math.PI / 180; return [c[0] + R * sq * Math.cos(b) * Math.sin(a), c[1] + H * Math.sin(b), c[2] + R * sq * Math.cos(b) * Math.cos(a)]; };
  for (let i = 0; i < NL; i++) for (let j = 0; j < NO; j++) { const la0 = 90 * i / NL, la1 = 90 * (i + 1) / NL, lo0 = 360 * j / NO, lo1 = 360 * (j + 1) / NO; const q = [P(la0, lo0), P(la0, lo1), P(la1, lo1), P(la1, lo0)];
    face(i === NL - 1 ? q.slice(0, 3) : q, col, { both: true, alpha: ga * (0.65 + 0.35 * i / NL), emit: true, lum: 1.1 }); }
  ellip(v3.add(c, [0, H * 0.25, 0]), R * 0.32, H * 0.35, R * 0.32, inner, { nl: 3, no: 8, emit: true, lum: 1.15 });   // the red-orange stomach of Turritopsis
  glowAt(c, 1.4 * s, o.glow || "150,220,255", 0.4 * (o.glowA ?? 1));
  const n = 16; for (let i = 0; i < n; i++) { const a = i / n * 6.283, base = [c[0] + Math.sin(a) * R * sq * 0.98, c[1] - 0.01, c[2] + Math.cos(a) * R * sq * 0.98], pts = [base];
    for (let k = 1; k <= 6; k++) { const d = k / 6, w = Math.sin(t * 2.6 - k * 0.8 + i) * 0.05 * s * d; pts.push([base[0] + Math.sin(a) * w + Math.cos(a) * w * 0.5, base[1] - d * 0.7 * s * (o.tent ?? 1), base[2] + Math.cos(a) * w]); }
    line3d(pts, `rgba(200,235,255,${0.35 * (o.tentA ?? 1)})`, 0.008 * s); }
  OVER.push(() => { const q = projW(c); if (!q) return; ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.strokeStyle = `rgba(200,240,255,${0.6 * (o.glowA ?? 1)})`; ctx.lineWidth = Math.max(1.5, 0.012 * q[2] * s);
    ctx.beginPath(); ctx.ellipse(q[0], q[1], R * sq * q[2], R * sq * q[2] * 0.22, 0, 0, 7); ctx.stroke(); ctx.restore(); });
}
function polyp(p, t, s, col = "#E58A6A") {   // a tiny polyp colony on a rock: stalks with knobs
  for (let i = 0; i < 5; i++) { const a = i * 1.3, b = [p[0] + Math.cos(a) * 0.08 * s, p[1], p[2] + Math.sin(a) * 0.08 * s], tip = v3.add(b, [Math.sin(t * 1.6 + i) * 0.03 * s, (0.16 + 0.06 * (i % 2)) * s, Math.cos(t * 1.3 + i) * 0.02 * s]);
    tube(b, tip, 0.008 * s, 0.007 * s, "#B89A7A", { n: 4 }); ellip(tip, 0.018 * s, 0.024 * s, 0.018 * s, col, { nl: 3, no: 6, emit: true, lum: 1.0 });
    for (let k = 0; k < 8; k++) { const q = k / 8 * 6.283 + i, w = Math.sin(t * 2 + k + i) * 0.01 * s; line3d([v3.add(tip, [0, 0.012 * s, 0]), v3.add(tip, [Math.cos(q) * 0.05 * s + w, 0.04 * s, Math.sin(q) * 0.05 * s])], "rgba(255,215,190,.75)", 0.004 * s); } }
}
function rockAt(p, r, col = "#3A4A52") { blob(p, r, col, 6); }
