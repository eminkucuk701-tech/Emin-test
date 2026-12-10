// ---------------------------------------------------------------- Folge 32 sets, part 2: phone + POV hands, street, vehicles, office, flood water, squares
const UIF = (s, w = 700) => `${w} ${s}px Montserrat`;   // diegetic UI inside the 3D world (phone, bus display, signs)

// ================================================================ PHONE in POV hands (s04)
function phoneRig(c, t, o = {}) {   // c = phone centre, the screen turned to the camera; o.notes (0..n), o.shake, o.skin, o.sleeve
  const sh = o.shake || 0; c = v3.add(c, [Math.sin(t * 97) * sh * 0.004, Math.sin(t * 83 + 1) * sh * 0.003, 0]);
  const N = v3.norm(v3.sub(CAM.e, c)), Xs = v3.norm(v3.sub(CAM.right, v3.mul(N, v3.dot(CAM.right, N)))), Ys = v3.cross(N, Xs), w = 0.074, h = 0.156, d = 0.009;
  const skin = o.skin || SK.b, sleeve = o.sleeve || "#3A3F4A";
  const P = (x, y, z = d / 2 + 0.0005) => v3.add(c, v3.add(v3.mul(Xs, x), v3.add(v3.mul(Ys, y), v3.mul(N, z))));
  plight(P(0, 0, 0.05), [0.55, 0.65, 0.95], 1.4 + (o.flash || 0) * 1.5, 0.25);
  obox(c, v3.mul(Xs, w / 2), v3.mul(Ys, h / 2), v3.mul(N, d / 2), "#141519");
  const p00 = P(-w / 2 + 0.003, h / 2 - 0.003), p10 = P(w / 2 - 0.003, h / 2 - 0.003), p01 = P(-w / 2 + 0.003, -h / 2 + 0.003);
  FACES.push({ z: toView(c)[2], zs: -0.012, l: 1, a: 1, fn: () => { ctx.save(); if (affineTo(p00, p10, p01, 680, 1450)) phoneUI(t, o); ctx.restore(); } });
  const back = { n: 6, zs: 0.08 }, front = { n: 6, zs: -0.06 };
  for (const sd of [-1, 1]) {   // palms behind the phone, fingers round the long edges, thumbs resting on the glass, sleeves running out of frame
    const palm = P(sd * (w / 2 - 0.012), -0.05, -d / 2 - 0.016); ellip(palm, 0.026, 0.042, 0.014, skin, { nl: 5, no: 8, zs: 0.08 });
    for (let f = 0; f < 3; f++) { const y = 0.012 - f * 0.025, a = P(sd * (w / 2 - 0.004), y, -d / 2 - 0.008), b = P(sd * (w / 2 + 0.007), y + 0.003, 0), tip = P(sd * (w / 2 - 0.003), y + 0.006, d / 2 + 0.004);
      tube(a, b, 0.0088, 0.0082, skin, { ...back, n: 8 }); tube(b, tip, 0.0082, 0.0072, skin, { ...front, n: 8, capB: true }); }
    const tb = P(sd * (w / 2 + 0.01), -0.068, -0.002), tt = P(sd * (w / 2 - 0.017), -0.04, d / 2 + 0.007); tube(tb, tt, 0.0115, 0.0098, skin, { ...front, n: 8, capB: true });
    const wrist = P(sd * (w / 2 + 0.008), -0.09, -0.03), elbow = v3.add(wrist, v3.add(v3.mul(Ys, -0.3), v3.add(v3.mul(N, 0.12), v3.mul(Xs, sd * 0.2))));
    tube(v3.mul(v3.add(palm, wrist), 0.5), wrist, 0.026, 0.028, skin, back);
    tube(v3.add(wrist, v3.mul(v3.sub(elbow, wrist), 0.1)), elbow, 0.05, 0.075, sleeve, { n: 8, zs: 0.08, capA: true, capCol: mixh(sleeve, "#000000", 0.35) });
  }
}
function screenQuad(p00, p10, p01, w, h, draw, zs = -0.05) { const p11 = v3.add(p10, v3.sub(p01, p00)); faceFn([p00, p10, p11, p01], () => { ctx.save(); if (affineTo(p00, p10, p01, w, h)) draw(); ctx.restore(); }, zs); }   // like decal(), but also close to the camera
const NOTES = [["NEWS · EILMELDUNG", "Bundestag leer: alle 630 Abgeordneten", "verschwunden"], ["NEWS", "Kanzleramt: niemand erreichbar", ""], ["Mama", "Hast du das gesehen??", ""],
  ["Lea", "Fällt die Arbeit jetzt aus?", ""], ["NEWS · EILMELDUNG", "Auch alle Landtage leer", ""], ["Papa", "Ruf mal an!!!", ""], ["Gruppe: Fußball", "Was ist da los?", ""]];
function phoneUI(t, o) {   // lock screen in a 680×1450 box: time, date, stacking notifications
  const g = ctx.createLinearGradient(0, 0, 0, 1450); g.addColorStop(0, "#1B2A4E"); g.addColorStop(1, "#3A2A4A"); ctx.fillStyle = g; rr(0, 0, 680, 1450, 60); ctx.fill();
  ctx.fillStyle = "#FFFFFF"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = UIF(40, 600); ctx.fillText("Freitag, 11. Dezember", 340, 150); ctx.font = UIF(190, 300); ctx.fillText("07:00", 340, 300);
  const n = o.notes || 0;
  for (let i = 0; i < Math.min(NOTES.length, Math.ceil(n)); i++) { const age = n - i, a = clamp(age * 3), y = 470 + (Math.ceil(n) - 1 - i) * 150 - (1 - eout(clamp(age * 2.5))) * 40;
    if (y > 1300) continue; ctx.globalAlpha = a; ctx.fillStyle = "rgba(235,238,245,.92)"; rr(30, y, 620, 136, 32); ctx.fill();
    ctx.fillStyle = i % 3 === 2 ? "#3FA34D" : "#D23C32"; rr(52, y + 26, 54, 54, 14); ctx.fill(); ctx.textAlign = "left"; ctx.fillStyle = "#111";
    ctx.font = UIF(26, 800); ctx.fillText(NOTES[i][0], 124, y + 40); ctx.font = UIF(30, 500); ctx.fillText(NOTES[i][1], 124, y + 80); if (NOTES[i][2]) { ctx.fillText(NOTES[i][2], 124, y + 114); }
    ctx.fillStyle = "#666"; ctx.textAlign = "right"; ctx.font = UIF(22, 500); ctx.fillText("jetzt", 626, y + 40); ctx.globalAlpha = 1; }
  if (n > 5) { ctx.fillStyle = "#D23C32"; rr(250, 1310, 180, 70, 35); ctx.fill(); ctx.fillStyle = "#FFF"; ctx.textAlign = "center"; ctx.font = UIF(36, 800); ctx.fillText(Math.min(99, Math.floor(7 + (n - 5) * 40)) + (n > 7 ? "+" : ""), 340, 1346); }
}
function duvet(t) {   // the bed in the morning half-light: a soft folded surface under the phone
  const nx = 10, nz = 8, H2 = (i, j) => 0.45 + 0.05 * Math.sin(i * 1.3 + j * 0.7) + 0.035 * Math.sin(i * 0.4 - j * 1.9);
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x0 = -1.0 + i * 0.2, z0 = 0.1 + j * 0.2, P = (a, b) => [x0 + a * 0.2, H2(i + a, j + b), z0 + b * 0.2];
    face([P(0, 0), P(1, 0), P(1, 1), P(0, 1)], "#6C7488", { both: true }); }
}

// ================================================================ STREET (Wohnstraße): houses both sides, sidewalks, trees, lamps, parked cars, bus stop
const HOUSES = (() => { const a = []; for (const sd of [-1, 1]) { let z = 12; let i = 0; while (z > -130) { const w = 8 + rnd(i * 7 + (sd > 0 ? 100 : 0)) * 4, fl = 3 + (rnd(i * 13 + sd * 5) > 0.55 ? 1 : 0); i++;
  a.push({ sd, z0: z - w, z1: z, w, fl, col: ["#E8DCC4", "#D9C7A6", "#E3C3B0", "#CFD3CC", "#E6D9A8", "#C9D2D8", "#D6B9A0"][(i * 3 + (sd > 0 ? 2 : 0)) % 7], roof: ["#4A3E3A", "#3E3A3C", "#5A3E34"][i % 3], k: i * 2 + (sd > 0 ? 1 : 0) }); z -= w + 0.05; } } return a; })();
function house(Hh, t, o = {}) {   // facade faces the road (x = ±6)
  const x = Hh.sd * 6, X0 = x + Hh.sd * 10, h = Hh.fl * 3.1 + 0.4, zc = (Hh.z0 + Hh.z1) / 2;
  box([(x + X0) / 2, 0, zc], 10, h, Hh.w, Hh.col, { shadow: false, cols: { top: "#3A3A3E" } });
  roof([(x + X0) / 2, 0, zc], Hh.w, h, 10, 3.2, o.snow ? "#E8ECEF" : Hh.roof, { ry: Math.PI / 2, gable: Hh.col });
  if (o.mud) face(sdq(x - Hh.sd * 0.035, 0, o.mud, Hh.z0 + 0.05, Hh.z1 - 0.05, Hh.sd), "#5E4D38", { zs: -0.04, alpha: 0.88 });
  const fx = x - Hh.sd * 0.02, nwin = Math.max(2, Math.floor(Hh.w / 2.6));
  for (let f = 0; f < Hh.fl; f++) for (let c = 0; c < nwin; c++) { const zz = Hh.z0 + (c + 0.5) * Hh.w / nwin, y0 = 0.9 + f * 3.1 + (f ? 0.3 : 0), y1 = y0 + 1.55, k = Hh.k * 97 + f * 11 + c;
    if (f === 0 && c === Math.floor(nwin / 2)) { const dz = 0.65; face(sdq(fx, 0, 2.3, zz - dz, zz + dz, Hh.sd), "#5A4636", {}); continue; }   // front door
    const lit = o.lit ? rnd(k) < o.lit : false, glassC = lit ? (rnd(k + 3) < 0.5 ? "#F7C873" : "#EBD9A6") : (o.glass || "#2A3240");
    face(sdq(fx, y0 - 0.08, y1 + 0.08, zz - 0.62, zz + 0.62, Hh.sd), "#F2F0EA", {}); face(sdq(fx - Hh.sd * 0.01, y0, y1, zz - 0.52, zz + 0.52, Hh.sd), glassC, lit ? { emit: true, lum: 1.05 } : { zs: -0.01 });
    face(sdq(fx - Hh.sd * 0.015, y0, y1, zz - 0.03, zz + 0.03, Hh.sd), "#F2F0EA", { zs: -0.02 }); face(sdq(fx - Hh.sd * 0.015, (y0 + y1) / 2 + 0.25, (y0 + y1) / 2 + 0.3, zz - 0.52, zz + 0.52, Hh.sd), "#F2F0EA", { zs: -0.02 });
    if (lit && o.glow) glowAt([fx - Hh.sd * 0.3, (y0 + y1) / 2, zz], 1.6, "255,200,130", 0.22); }
}
function sdq(x, y0, y1, z0, z1, sd) { return sd < 0 ? [[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]] : [[x, y0, z1], [x, y1, z1], [x, y1, z0], [x, y0, z0]]; }   // facade quad facing the road
function streetGround(o = {}) {
  const road = o.road || "#3A3D44", walk = o.walk || "#8C8A84";
  G([[-3.5, 0, -140], [-3.5, 0, 20], [3.5, 0, 20], [3.5, 0, -140]], road, 0, { flat: false });
  for (const sd of [-1, 1]) { G(sd > 0 ? [[3.5, 0.14, -140], [3.5, 0.14, 20], [6, 0.14, 20], [6, 0.14, -140]] : [[-6, 0.14, -140], [-6, 0.14, 20], [-3.5, 0.14, 20], [-3.5, 0.14, -140]], walk, 1);
    G([[sd * 3.5, 0, -140], [sd * 3.5, 0, 20], [sd * 3.5, 0.14, 20], [sd * 3.5, 0.14, -140]], "#A9A79F", 1); }
  for (let z = 16; z > -140; z -= 6) G([[-0.07, 0.005, z], [-0.07, 0.005, z - 3], [0.07, 0.005, z - 3], [0.07, 0.005, z]], "#D9D6CC", 2, { flat: true, lum: o.night ? 0.5 : 0.9 });
  if (o.snow) G([[-30, 0.02, -140], [-30, 0.02, 20], [30, 0.02, 20], [30, 0.02, -140]], "#E6EAEE", 3, { alpha: o.snow });
}
function tree3(x, z, t, o = {}) {   // street tree; o.season: 0 summer, 1 autumn, 2 bare, 3 spring; o.snow
  const h = 6.5 + rnd(x * 7 + z) * 1.5; tube([x, 0, z], [x, h * 0.55, z], 0.17, 0.12, "#4E3A2C", { n: 6 }); tube([x, h * 0.45, z], [x + 0.8, h * 0.75, z + 0.3], 0.08, 0.05, "#4E3A2C", { n: 5 }); tube([x, h * 0.45, z], [x - 0.7, h * 0.8, z - 0.2], 0.08, 0.05, "#4E3A2C", { n: 5 });
  const se = o.season || 0; if (se >= 1.6 && se < 2.6) return;
  const col = se < 0.5 ? ["#4E7A3A", "#5A8742", "#45703A"] : se < 1.6 ? ["#C4782E", "#B5612A", "#D39A3A"] : ["#7FAE52", "#8CBA5E", "#6FA048"], k = ((Math.floor(x * 3 + z) % 3) + 3) % 3;
  blob([x, h * 0.72, z], 2.0, col[k % 3], 7); blob([x + 0.9, h * 0.85, z + 0.4], 1.3, col[(k + 1) % 3], 6); blob([x - 0.8, h * 0.88, z - 0.3], 1.2, col[(k + 2) % 3], 6);
}
function busStop(z, o = {}) {   // shelter on the right sidewalk (x>0): glass, roof, bench, the yellow-green H sign
  const x = 4.9; box([x, 2.4, z], 1.6, 0.1, 3.4, "#3A3E46", { shadow: false });
  for (const zz of [z - 1.65, z + 1.65]) tube([x - 0.75, 0.14, zz], [x - 0.75, 2.4, zz], 0.04, 0.04, "#3A3E46", { n: 4 });
  face([[x + 0.78, 0.3, z - 1.7], [x + 0.78, 2.35, z - 1.7], [x + 0.78, 2.35, z + 1.7], [x + 0.78, 0.3, z + 1.7]], "#9FC4D8", { both: true, alpha: 0.22 });
  box([x + 0.45, 0.14, z], 0.4, 0.45, 2.2, "#6A6E76", { shadow: false });
  const sp = [x - 0.6, 0.14, z - 2.3]; tube(sp, v3.add(sp, [0, 2.6, 0]), 0.04, 0.04, "#8A8E96", { n: 5 });
  const sc = v3.add(sp, [0, 2.9, 0]); decal(v3.add(sc, [0, 0.3, 0.3]), v3.add(sc, [0, 0.3, -0.3]), v3.add(sc, [0, -0.3, 0.3]), 200, 200, () => { ctx.fillStyle = "#F3D33A"; circle(100, 100, 96); ctx.fill(); ctx.strokeStyle = "#2E8A4A"; ctx.lineWidth = 12; ctx.stroke(); ctx.fillStyle = "#2E8A4A"; ctx.font = UIF(130, 800); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("H", 100, 108); }, -0.1);
  decal(v3.add(sc, [0, 0.3, -0.3]), v3.add(sc, [0, 0.3, 0.3]), v3.add(sc, [0, -0.3, -0.3]), 200, 200, () => { ctx.fillStyle = "#F3D33A"; circle(100, 100, 96); ctx.fill(); ctx.strokeStyle = "#2E8A4A"; ctx.lineWidth = 12; ctx.stroke(); ctx.fillStyle = "#2E8A4A"; ctx.font = UIF(130, 800); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("H", 100, 108); }, -0.1);
}
function streetSet(t, o = {}) {   // o: lit (window share), lamps (on), season, snow, night, from/to (z range of houses to draw)
  streetGround(o);
  const zMin = o.zMin ?? -130, zMax = o.zMax ?? 14;
  for (const Hh of HOUSES) if (Hh.z1 > zMin && Hh.z0 < zMax) house(Hh, t, o);
  for (let z = 10; z > -120; z -= 14) for (const sd of [-1, 1]) if (z > zMin && z < zMax && !(o.noTree || []).some(q => Math.hypot(q[0] - sd * 4.9, q[1] - z - (sd > 0 ? 5 : 0)) < 1)) tree3(sd * 4.9, z + (sd > 0 ? 5 : 0), t, o);
  if (o.lamps !== false) for (let z = 4; z > -110; z -= 22) for (const sd of [-1, 1]) if (z > zMin && z < zMax) streetLamp(sd * 4.3, z + (sd > 0 ? 11 : 0), { dir: -sd, on: o.lampsOn !== false, i: o.lampI ?? 1.3 });
  if (o.parked !== false) for (const [x, z, k] of o.cars || [[-2.6, 2, 1], [-2.6, -6, 2], [-2.6, -20, 3], [2.6, -4, 4], [2.6, -28, 5], [-2.6, -34, 0], [2.6, -40, 2], [-2.6, -48, 4]]) if (z > zMin && z < zMax) car([x, o.float ? o.float(x, z) : 0, z], Math.PI + (o.float ? Math.sin(t * 1.3 + z) * 0.08 : 0), CARCOL[k], { tilt: o.float ? Math.sin(t * 1.7 + x * z) * 0.05 : 0 });
  if (o.busStop !== false) busStop(-20);
}

// ================================================================ VEHICLES (forward = local +z)
const CARCOL = ["#8A1E22", "#2E4E7A", "#C9C9C4", "#2A2C30", "#E3E1DA", "#5A6A5A"];
function car(pos, ry, col, o = {}) {
  const L = (x, y, z) => xf([x, y, z], pos, ry);
  box(pos, 1.8, 0.62, 4.3, col, { ry, y0: 0.28, shadow: false, cols: { top: col } });
  const cab = [[-0.82, 0.9, -1.0], [0.82, 0.9, -1.0], [0.82, 0.9, 1.25], [-0.82, 0.9, 1.25], [-0.7, 1.42, -0.7], [0.7, 1.42, -0.7], [0.7, 1.42, 0.55], [-0.7, 1.42, 0.55]].map((p) => L(...p));
  const gl = o.glass || "#1E2632";
  face([cab[4], cab[5], cab[6], cab[7]].reverse(), col); face([cab[3], cab[2], cab[6], cab[7]], gl); face([cab[0], cab[4], cab[5], cab[1]], gl);
  face([cab[0], cab[3], cab[7], cab[4]], gl); face([cab[1], cab[5], cab[6], cab[2]], gl);
  for (const [x, z] of [[-0.8, 1.35], [0.8, 1.35], [-0.8, -1.35], [0.8, -1.35]]) wheel(L(x, 0.33, z), rotY([Math.sign(x), 0, 0], ry), 0.33, 0.24);
  for (const sd of [-1, 1]) { face([L(sd * 0.55, 0.62, 2.152), L(sd * 0.85, 0.62, 2.152), L(sd * 0.85, 0.75, 2.152), L(sd * 0.55, 0.75, 2.152)].map((p, i, a) => sd > 0 ? p : a[3 - i]), o.lights ? "#FFF6DC" : "#D8D8D0", { emit: !!o.lights, both: true });
    face([L(sd * 0.55, 0.62, -2.152), L(sd * 0.85, 0.62, -2.152), L(sd * 0.85, 0.75, -2.152), L(sd * 0.55, 0.75, -2.152)], "#B3201E", { emit: !!o.lights, both: true }); }
  if (o.lights) { glowAt(L(0, 0.7, 2.3), 1.2, "255,240,210", 0.6); }
  if (!o.noShadow) shadow(pos, 1.9, 4.4, 0.9, ry);
}
function bus(pos, ry, t, o = {}) {   // 12 m city bus, doors on its right (local -x), LED destination display
  const L = (x, y, z) => xf([x, y, z], pos, ry), c = "#ECE8DE";
  box(pos, 2.55, 2.75, 12, c, { ry, y0: 0.3, shadow: false, cols: { top: "#D8D4CA" } });
  box(L(0, 0, 0), 2.56, 0.32, 12.02, "#B8312C", { ry, y0: 0.32, shadow: false });
  for (const sd of [-1, 1]) face(sd > 0 ? [L(1.285, 1.25, -5.6), L(1.285, 2.6, -5.6), L(1.285, 2.6, 5.3), L(1.285, 1.25, 5.3)] : [L(-1.285, 1.25, 5.3), L(-1.285, 2.6, 5.3), L(-1.285, 2.6, -5.6), L(-1.285, 1.25, -5.6)], o.lit ? "#E8D9A8" : "#2A3038", o.lit ? { emit: true, zs: -0.02, lum: 0.9 } : { zs: -0.02 });
  face([L(1.15, 0.7, 6.012), L(1.15, 2.55, 6.012), L(-1.15, 2.55, 6.012), L(-1.15, 0.7, 6.012)], "#26303C", { zs: -0.02 });
  const op = o.doors || 0; for (const dz of [3.6, -0.8]) { face([L(-1.29, 0.35, dz + 0.65), L(-1.29, 2.55, dz + 0.65), L(-1.29, 2.55, dz - 0.65), L(-1.29, 0.35, dz - 0.65)], "#1B2028", { zs: -0.03 });
    if (op < 1) for (const s of [-1, 1]) { const z0 = dz + s * lerp(0.0, 0.62, op), z1 = dz + s * 0.65; face([L(-1.30, 0.35, Math.max(z0, z1)), L(-1.30, 2.55, Math.max(z0, z1)), L(-1.30, 2.55, Math.min(z0, z1)), L(-1.30, 0.35, Math.min(z0, z1))], "#3A4656", { zs: -0.04 }); } }
  decal(L(-0.95, 2.95, 6.02), L(0.95, 2.95, 6.02), L(-0.95, 2.67, 6.02), 600, 88, () => { ctx.fillStyle = "#14110C"; ctx.fillRect(0, 0, 600, 88); ctx.fillStyle = "#FFA62B"; ctx.font = UIF(58, 800); ctx.textBaseline = "middle"; ctx.textAlign = "left"; ctx.fillText("12", 18, 47); ctx.font = UIF(48, 700); ctx.fillText(o.dest || "Hauptbahnhof", 112, 47); }, -0.1);
  for (const sd of [-1, 1]) { const hp = L(sd * 0.95, 0.75, 6.03); face([v3.add(hp, rotY([-0.18, -0.08, 0], ry)), v3.add(hp, rotY([0.18, -0.08, 0], ry)), v3.add(hp, rotY([0.18, 0.08, 0], ry)), v3.add(hp, rotY([-0.18, 0.08, 0], ry))].reverse(), "#FFF4D8", { emit: true, both: true }); glowAt(hp, 1.4, "255,240,210", 0.55); }
  for (const z of [4.2, -3.8]) for (const sd of [-1, 1]) wheel(L(sd * 1.15, 0.5, z), rotY([sd, 0, 0], ry), 0.5, 0.3);
  shadow(pos, 2.7, 12.2, 1.4, ry);
}
function van(pos, ry, t, o = {}) {   // ambulance (o.kind "rtw") or police car (o.kind "pol"), garbage truck (o.kind "muell")
  const L = (x, y, z) => xf([x, y, z], pos, ry);
  if (o.kind === "pol") { car(pos, ry, "#E9EBEE", { lights: true }); box(L(0, 0, 0.2), 1.82, 0.3, 4.32, "#2B4E8C", { ry, y0: 0.58, shadow: false }); blueLights(L(0, 1.44, -0.1), t, 0.5, { ry });
    decal(L(0.915, 0.86, 1.2), L(0.915, 0.86, -1.2), L(0.915, 0.62, 1.2), 480, 48, () => { ctx.fillStyle = "#F4F4F4"; ctx.font = UIF(44, 800); ctx.textBaseline = "middle"; ctx.textAlign = "center"; ctx.fillText("POLIZEI", 240, 26); }, -0.1);
    decal(L(-0.915, 0.86, -1.2), L(-0.915, 0.86, 1.2), L(-0.915, 0.62, -1.2), 480, 48, () => { ctx.fillStyle = "#F4F4F4"; ctx.font = UIF(44, 800); ctx.textBaseline = "middle"; ctx.textAlign = "center"; ctx.fillText("POLIZEI", 240, 26); }, -0.1); return; }
  if (o.kind === "rtw") { box(pos, 2.1, 2.5, 6.4, "#F2F2EE", { ry, y0: 0.35, shadow: false });
    box(L(0, 0, -0.4), 2.12, 0.34, 5.62, "#E8452C", { ry, y0: 1.1, shadow: false }); box(L(0, 0, 0), 2.12, 0.12, 6.42, "#F2C21E", { ry, y0: 1.5, shadow: false });
    face([L(0.95, 1.4, 3.21), L(0.95, 2.3, 3.0), L(-0.95, 2.3, 3.0), L(-0.95, 1.4, 3.21)], "#26303C", { zs: -0.02 }); blueLights(L(0, 2.86, 2.6), t, 1.3, { ry }); blueLights(L(0, 2.86, -3.0), t, 2.1, { ry });
    for (const sd of [-1, 1]) { const hp = L(sd * 0.8, 0.75, 3.22); glowAt(hp, 1.2, "255,240,210", 0.6); }
    for (const z of [2.1, -2.0]) for (const sd of [-1, 1]) wheel(L(sd * 0.92, 0.42, z), rotY([sd, 0, 0], ry), 0.42, 0.26);
    shadow(pos, 2.2, 6.5, 1.5, ry); return; }
  if (o.kind === "muell") { box(L(0, 0, 3.0), 2.45, 2.4, 2.2, "#F07A22", { ry, y0: 0.45, shadow: false }); face([L(1.1, 1.6, 4.11), L(1.1, 2.6, 4.11), L(-1.1, 2.6, 4.11), L(-1.1, 1.6, 4.11)], "#26303C", { zs: -0.02 });
    box(L(0, 0, -1.4), 2.5, 2.9, 6.4, "#E9E6DE", { ry, y0: 0.55, shadow: false, cols: { top: "#D8D4CA" } }); box(L(0, 0, -1.4), 2.52, 0.4, 6.42, "#F07A22", { ry, y0: 1.6, shadow: false });
    box(L(0, 0, -4.9), 2.4, 2.6, 0.8, "#D8D4CA", { ry, y0: 0.6, shadow: false });
    for (const z of [3.0, -1.0, -3.0]) for (const sd of [-1, 1]) wheel(L(sd * 1.1, 0.5, z), rotY([sd, 0, 0], ry), 0.5, 0.3);
    blueLights(L(0, 2.9, 3.6), t, 0.2, { ry }); shadow(pos, 2.6, 9, 1.8, ry); }
}
function wheel(c, ax, r, wd, hub = "#8E9298") {   // tyre with closed sides + a hubcap on the outer face; ax = unit axle direction pointing outwards
  tube(v3.sub(c, v3.mul(ax, wd / 2)), v3.add(c, v3.mul(ax, wd / 2)), r, r, "#17181B", { n: 10, capA: true, capB: true, capCol: "#1C1D20" });
  const o = v3.add(c, v3.mul(ax, wd / 2 + 0.004)); tube(o, v3.add(o, v3.mul(ax, 0.01)), r * 0.55, r * 0.5, hub, { n: 10, capB: true, capCol: hub }); }
function bin(pos, ry, o = {}) { const L = (x, y, z) => xf([x, y, z], pos, ry); box(pos, 0.6, 1.0, 0.72, o.col || "#3E4A52", { ry, shadow: false }); box(L(0, 1.0, -0.02), 0.64, 0.06, 0.78, mixh(o.col || "#3E4A52", "#000000", 0.2), { ry, shadow: false }); }

// ================================================================ OFFICE (Behörde at night): fluorescent panels, desks, monitors, folder mountains
function office(t, o = {}) {
  G([[-10, 0, -14], [-10, 0, 6], [10, 0, 6], [10, 0, -14]], "#5A5E66");
  G([[-10, 3.0, -14], [10, 3.0, -14], [10, 3.0, 6], [-10, 3.0, 6]], "#C9CAC6");
  G([[-10, 0, -14], [10, 0, -14], [10, 3.0, -14], [-10, 3.0, -14]], "#B9B7AE", 1); G([[-10, 0, -14], [-10, 3.0, -14], [-10, 3.0, 6], [-10, 0, 6]], "#ADABA2", 1); G([[10, 0, -14], [10, 0, 6], [10, 3.0, 6], [10, 3.0, -14]], "#ADABA2", 1);
  for (let x = -6; x <= 6; x += 4) for (let z = -11; z <= 3; z += 3.5) { const on = o.flicker && rnd(Math.floor(t * 12) + x * 7 + z) < 0.12 ? 0 : 1; G([[x - 0.6, 2.99, z - 0.3], [x + 0.6, 2.99, z - 0.3], [x + 0.6, 2.99, z + 0.3], [x - 0.6, 2.99, z + 0.3]], on ? "#F4F6F0" : "#8A8C88", 2, { emit: !!on }); if (on) plight([x, 2.7, z], [0.92, 0.95, 1.0], o.li ?? 0.5, 3.2); }
  for (const [x, z] of [[-4, -8], [0, -8], [4, -8], [-4, -4], [4, -4], [-4, 0], [4, 0]]) desk([x, 0, z], 0, t, { pile: 3 + Math.floor(rnd(x * 3 + z) * 6) });
  for (let x = -9; x <= 9; x += 1.0) box([x, 0, -13.6], 0.9, 1.9, 0.6, "#8E9298", { shadow: false, cols: { front: "#9EA2A8" } });
  for (let x = -9; x <= 9; x += 1.0) for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) box([x - 0.35 + k * 0.13, 0.2 + r * 0.6, -13.25], 0.1, 0.42, 0.04, ["#C23B32", "#2E5A9A", "#D9A63A", "#3F8A4D"][(Math.floor(x) + r + k) & 3], { shadow: false });
}
function desk(p, ry, t, o = {}) { const L = (x, y, z) => xf([x, y, z], p, ry);
  box(p, 1.8, 0.04, 0.85, "#C9B48E", { ry, y0: 0.72, shadow: false, cols: { top: "#D5C29C" } }); for (const [x, z] of [[-0.85, -0.38], [0.85, -0.38], [-0.85, 0.38], [0.85, 0.38]]) box(L(x, 0, z), 0.05, 0.72, 0.05, "#55575C", { ry, shadow: false });
  box(L(0.35, 0.76, -0.3), 0.6, 0.38, 0.04, "#1A1C20", { ry, shadow: false, cols: { front: "#7FA6D8" } }); plight(L(0.35, 0.95, 0), [0.4, 0.55, 0.9], 0.5, 1.2);
  for (let i = 0; i < (o.pile || 0); i++) box(L(-0.45 + (i % 2) * 0.05, 0.76 + i * 0.075, 0.05), 0.36, 0.07, 0.3, ["#C23B32", "#2E5A9A", "#D9A63A", "#3F8A4D", "#7A5A9A"][i % 5], { ry, shadow: false, cols: { top: "#EAE6DA" } });
}

// ================================================================ FLOOD WATER: tiles sorted with the world, so submerged parts disappear under the surface
function water(t, lvl, o = {}) {
  const x0 = o.x0 ?? -6.2, x1 = o.x1 ?? 6.2, z0 = o.z0 ?? -70, z1 = o.z1 ?? 10, st = o.step || 1.6, col = o.col || "#3B4A44";
  for (let x = x0; x < x1; x += st) for (let z = z0; z < z1; z += st) { const xa = Math.min(x + st, x1), za = Math.min(z + st, z1), y = (xx, zz) => lvl + Math.sin(xx * 1.7 + t * 2.4) * 0.03 + Math.sin(zz * 1.3 - t * 1.9) * 0.03;
    face([[x, y(x, z), z], [x, y(x, za), za], [xa, y(xa, za), za], [xa, y(xa, z), z]], col, { both: true, alpha: o.alpha ?? 0.93, zs: -0.02 }); }
  OVER.push(() => { ctx.save(); ctx.strokeStyle = "rgba(200,215,225,.16)"; ctx.lineWidth = 1.6;   // ripple glints
    for (let i = 0; i < 90; i++) { const x = lerp(x0, x1, rnd(i * 3)), z = lerp(z0 * 0.5, z1, rnd(i * 5)), ph = (t * 0.6 + rnd(i * 7)) % 1, p = projW([x, lvl + 0.02, z]), p2 = projW([x + 0.6 + ph, lvl + 0.02, z]); if (!p || !p2) continue;
      ctx.globalAlpha = Math.sin(ph * Math.PI); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke(); } ctx.restore(); });
}
function floatJunk(t, lvl, items) { for (const [x, z, k] of items) { const y = lvl + Math.sin(t * 1.8 + k) * 0.04, ry = t * 0.15 + k; if (k % 3 === 0) bin([x, y - 0.6, z], ry, { col: "#3E6A9A" }); else box([x, y - 0.1, z], 0.6 + (k % 2) * 0.4, 0.25, 0.5, k % 2 ? "#8A6A4A" : "#C9C4B8", { ry, shadow: false }); } }

// ================================================================ SQUARES: Belgian guild houses (s09), German market square with half-timbered houses (s18–s19)
function guildHouse(x, z, w, h, col, ry, k, o = {}) {   // tall narrow house with a stepped gable, facing +z after ry
  const L = (a, b, c) => xf([a, b, c], [x, 0, z], ry);
  box([x, 0, z], w, h, 6, col, { ry, shadow: false, cols: { top: "#3A3A3E" } });
  for (let s = 0; s < 4; s++) { const sw = w * (1 - s * 0.22), sh = 1.1; box(L(0, 0, 2.7), sw, sh, 0.6, col, { ry, y0: h + s * sh, shadow: false }); }
  const fl = Math.floor(h / 3.2); for (let f = 0; f < fl; f++) for (let c = 0; c < 3; c++) { const xx = (c - 1) * w * 0.28, y0 = 1.2 + f * 3.2, lit = o.lit ? rnd(k * 31 + f * 7 + c) < o.lit : false;
    face([L(xx - 0.5, y0, 3.02), L(xx + 0.5, y0, 3.02), L(xx + 0.5, y0 + 1.8, 3.02), L(xx - 0.5, y0 + 1.8, 3.02)], lit ? "#F6C66E" : "#3A3E48", lit ? { emit: true } : { zs: -0.01 });
    face([L(xx - 0.62, y0 + 1.85, 3.03), L(xx + 0.62, y0 + 1.85, 3.03), L(xx + 0.62, y0 + 2.0, 3.03), L(xx - 0.62, y0 + 2.0, 3.03)], "#C9A247", { zs: -0.02, lum: 1.1 }); }
}
function fachwerk(x, z, w, h, ry, k, o = {}) {   // half-timbered house: white plaster, dark beams, red roof, facing +z after ry
  const L = (a, b, c) => xf([a, b, c], [x, 0, z], ry), col = ["#F1ECE0", "#EDE3CC", "#F3E9DA"][k % 3], beam = ["#4A3326", "#5A3A28", "#3E2E24"][k % 3];
  box([x, 0, z], w, h, 8, col, { ry, shadow: false }); roof([x, 0, z], w, h, 8, 4.2, ["#9A3A2A", "#8A3428", "#A24432"][k % 3], { ry, gable: col });
  const fz = 4.02, B = (a0, b0, a1, b1, wd = 0.16) => { const d = [a1 - a0, b1 - b0], l = Math.hypot(...d), n = [-d[1] / l * wd / 2, d[0] / l * wd / 2]; face([L(a0 - n[0], b0 - n[1], fz), L(a1 - n[0], b1 - n[1], fz), L(a1 + n[0], b1 + n[1], fz), L(a0 + n[0], b0 + n[1], fz)], beam, { zs: -0.02, both: true }); };
  const fl = Math.floor(h / 2.9); for (let f = 0; f <= fl; f++) B(-w / 2, f * 2.9 + 0.1, w / 2, f * 2.9 + 0.1, 0.22);
  for (let f = 0; f < fl; f++) { const y0 = f * 2.9 + 0.1, y1 = y0 + 2.9; for (let i = 0; i <= 4; i++) { const xx = -w / 2 + i * w / 4; B(xx, y0, xx, y1); }
    B(-w / 2, y0, -w / 4, y1, 0.12); B(w / 4, y0, w / 2, y1, 0.12);
    for (const xx of [-w / 8 - 0.4, w / 8 + 0.4]) { if (f === 0 && xx < 0) continue; const lit = o.lit ? rnd(k * 17 + f * 3 + (xx > 0 ? 1 : 0)) < o.lit : false; face([L(xx - 0.5, y0 + 0.9, fz + 0.01), L(xx + 0.5, y0 + 0.9, fz + 0.01), L(xx + 0.5, y0 + 2.2, fz + 0.01), L(xx - 0.5, y0 + 2.2, fz + 0.01)], lit ? "#F2CB80" : "#38404A", lit ? { emit: true } : { zs: -0.03 }); } }
  face([L(-w / 8 - 0.9, 0.1, fz + 0.01), L(-w / 8 + 0.1, 0.1, fz + 0.01), L(-w / 8 + 0.1, 2.3, fz + 0.01), L(-w / 8 - 0.9, 2.3, fz + 0.01)], "#5A3A28", { zs: -0.03 });
}
function cobble(x0, z0, x1, z1, c0 = "#8E857A", c1 = "#7E766C", st = 2) { for (let x = x0; x < x1; x += st) for (let z = z0; z < z1; z += st) G([[x, 0, z], [x, 0, z + st], [x + st, 0, z + st], [x + st, 0, z]], ((Math.floor(x / st) + Math.floor(z / st)) & 1) ? c0 : c1, 0); }
function fountain(p, t) { cyl(p, 2.4, 0.6, "#A8A196", 12, { top: "#5E7E8A" }); cyl(v3.add(p, [0, 0.6, 0]), 0.35, 1.6, "#A8A196", 8); cyl(v3.add(p, [0, 2.2, 0]), 0.9, 0.2, "#A8A196", 10, { top: "#6E8E9A" });
  OVER.push(() => { const q = projW(v3.add(p, [0, 2.5, 0])); if (!q) return; ctx.save(); ctx.strokeStyle = "rgba(220,235,245,.5)"; ctx.lineWidth = Math.max(1, q[2] * 0.03); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.quadraticCurveTo(q[0] + Math.cos(a) * q[2] * 0.6, q[1] - q[2] * 0.25, q[0] + Math.cos(a) * q[2] * 0.95, q[1] + q[2] * 0.6); ctx.stroke(); } ctx.restore(); }); }
function ballotBox(p, t, o = {}) { box(p, 0.7, 0.75, 0.55, "#E6E8EA", { shadow: true, cols: { top: "#F2F4F5" } }); box(v3.add(p, [0, 0.75, 0]), 0.34, 0.01, 0.05, "#222", { shadow: false });
  decal(v3.add(p, [-0.3, 0.6, 0.281]), v3.add(p, [0.3, 0.6, 0.281]), v3.add(p, [-0.3, 0.3, 0.281]), 300, 150, () => { ctx.fillStyle = "#2E5A9A"; ctx.font = UIF(64, 800); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("WAHL", 150, 75); }, -0.1); }
