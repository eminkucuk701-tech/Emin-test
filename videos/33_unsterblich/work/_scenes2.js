// ---------------------------------------------------------------- Folge 32 scenes s04–s21 (s01–s03 in _scenes.js). One scene per sentence, each with its own camera move and action.
const E_DAWN = { haze: [196, 166, 156], fog: { near: 25, far: 170, max: 0.55 }, amb: 0.6, dif: 0.45, light: [0.15, 0.35, -0.92], shadowA: 0.26, shadow: "#1A1420" };
const S_DAWN = ["#24345A", "#F2B48C", "#3E3E46", { mid: "#7E86AA", sun: [0.12, 0.07, -1], sunCol: "255,190,130", sunR: 560, sunCore: 0.9, clouds: { n: 8, col: "rgba(255,190,160,.22)", h: 500 } }];
const E_DAY = { haze: [200, 214, 230], fog: { near: 40, far: 260, max: 0.6 }, amb: 0.72, dif: 0.38, light: [-0.5, 0.75, 0.45], shadowA: 0.28 };
const S_DAY = ["#3F78BE", "#D6E4F0", "#8A8A88", { clouds: { n: 10, col: "rgba(255,255,255,.5)", h: 700 } }];
const E_NIGHT = { haze: [14, 18, 28], fog: { near: 12, far: 90, max: 0.78 }, amb: 0.3, dif: 0.12, light: [0.3, 0.8, 0.2], shadowA: 0.1 };
const S_STORM = (t) => ["#05070B", "#1A2230", "#0B0E14", { clouds: { n: 18, col: "rgba(44,52,68,.75)", t: t * 8, h: 900 } }];
const E_OVC = { haze: [150, 156, 164], fog: { near: 30, far: 200, max: 0.55 }, amb: 0.7, dif: 0.22, light: [-0.3, 0.9, 0.3], shadowA: 0.12 };
const S_OVC = ["#6C7682", "#B4BAC2", "#6A6A68", { clouds: { n: 14, col: "rgba(120,126,136,.5)", h: 800 } }];
const flashAt = (t, times) => lightning(t, times);
function fitOut(kind) { return kind === "casual" ? { outfit: kind } : { outfit: kind, top: OUTFIT[kind].top, legs: OUTFIT[kind].legs }; }   // personK colours a figure at random; uniforms keep theirs
function walkPath(a, b, u) { return [lerp(a[0], b[0], u), lerp(a[1] || 0, b[1] || 0, u), lerp(a[2], b[2], u)]; }

// ================================================================ s04 "7 Uhr. Dein Handy explodiert." – POV in bed, the phone in your hands lights up, notifications pile up, it vibrates
function bedroom(t, o = {}) {
  G([[-3, 0, -2], [-3, 0, 3], [3, 0, 3], [3, 0, -2]], "#2E2A28");
  face([[-3, 0, 2.3], [3, 0, 2.3], [3, 2.7, 2.3], [-3, 2.7, 2.3]], "#3A3E4E", { both: true });
  face([[-1.5, 0, -2], [-1.5, 2.7, -2], [-1.5, 2.7, 2.3], [-1.5, 0, 2.3]], "#33374A", { both: true }); face([[1.9, 0, -2], [1.9, 2.7, -2], [1.9, 2.7, 2.3], [1.9, 0, 2.3]], "#33374A", { both: true });
  // window with the dawn behind the blind
  screenQuad([-1.15, 2.25, 2.28], [-0.05, 2.25, 2.28], [-1.15, 1.0, 2.28], 300, 340, () => { const g = ctx.createLinearGradient(0, 0, 0, 340); g.addColorStop(0, "#3A4C7A"); g.addColorStop(0.65, "#C98E7A"); g.addColorStop(1, "#F2B48C"); ctx.fillStyle = g; ctx.fillRect(0, 0, 300, 340);
    ctx.fillStyle = "rgba(20,22,30,.55)"; for (let y = 0; y < 340; y += 17) ctx.fillRect(0, y, 300, 6); ctx.fillStyle = "#2A2D38"; ctx.fillRect(146, 0, 8, 340); ctx.fillRect(0, 0, 300, 8); ctx.fillRect(0, 332, 300, 8); }, 0.02);
  glowAt([-0.6, 1.6, 2.2], 1.4, "240,170,140", 0.35); plight([-0.6, 1.6, 1.9], [0.75, 0.6, 0.62], 0.9, 2.2);
  for (const x of [-1.32, 0.12]) face([[x, 0.9, 2.25], [x + 0.2, 0.9, 2.25], [x + 0.2, 2.45, 2.25], [x, 2.45, 2.25]], "#5A2E34", { both: true, zs: -0.03 });
  duvet(t);
  box([1.35, 0, 0.9], 0.5, 0.55, 0.45, "#4A3A30", { shadow: false, cols: { top: "#5A4838" } });   // nightstand + alarm clock showing 07:00
  box([1.32, 0.55, 0.85], 0.22, 0.1, 0.09, "#16171A", { shadow: false });
  screenQuad([1.23, 0.63, 0.804], [1.41, 0.63, 0.804], [1.23, 0.57, 0.804], 180, 60, () => { ctx.fillStyle = "#0B0B0C"; ctx.fillRect(0, 0, 180, 60); ctx.fillStyle = "#FF4A3A"; ctx.font = UIF(46, 700); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("07:00", 90, 32); }, -0.02);
  glowAt([1.32, 0.6, 0.79], 0.25, "255,70,50", 0.5); plight([1.32, 0.65, 0.7], [0.9, 0.2, 0.15], 0.3, 0.6);
}
function sPhone(t, lt, S) {
  const kt = S.k - S.s, boom = lt > kt - 0.12, notes = clamp(lt / 0.2) + Math.max(0, lt - 0.45) * 1.1 + Math.max(0, lt - kt + 0.12) * 9;
  scene3d(S, lt, { e0: [0.02, 1.09, -0.2], t0: [0.03, 0.86, 0.17], e1: [0.0, 1.07, -0.15], t1: [0.03, 0.86, 0.17], fov: 52, fov1: 48, hand: 0.35, roll0: -0.04, roll1: 0.02 },
    { haze: [20, 22, 30], fog: { near: 5, far: 40, max: 0.3 }, amb: 0.3, dif: 0.15, light: [-0.6, 0.5, 0.7], shadowA: 0.1 }, ["#0A0C12", "#141822", "#0A0C12"], () => {
      bedroom(t); phoneRig([0.03, 0.86, 0.17], t, { notes, shake: boom ? 1.6 : 0, flash: boom ? Math.max(0, 1 - (lt - kt + 0.12) * 3) : 0 });
    });
}

// ================================================================ s05 "Du rennst raus und erwartest Chaos." – the front door swings open, out onto a calm street at dawn
function sDoor(t, lt, S) {
  const kt = S.k - S.s, op = eout(clamp((lt - 0.05) / 0.55)), th = op * 1.75, look = smooth(kt - 0.5, kt + 0.25, lt) - smooth(kt + 0.4, kt + 1.1, lt) * 1.6;
  scene3d(S, lt, { e0: [-8.6, 1.62, 0.0], t0: [-3, 1.5, -1.0], e1: [-4.0, 1.62, 0.35], t1: [3, 1.4, -16], fov: 60, fov1: 56, hand: 1.0, roll0: 0.03, roll1: -0.02, ease: 0.8 }, E_DAWN, S_DAWN, () => {
    { const fv = 360 / Math.PI * Math.atan(960 / CAM.f); setCam(CAM.e, v3.add(CAM.e, v3.mul(rotY(CAM.fwd, -look * 0.42), 10)), fv); }
    streetSet(t, { lit: 0.25, lampI: 0.7, season: 0, zMin: -95, zMax: 14, cars: [[-2.6, -20, 3], [2.6, -28, 5], [-2.6, -34, 0], [2.6, -40, 2], [-2.6, -48, 4]], noTree: [[-4.9, -4]] });
    car([1.5, 0, -46 + lt * 9], 0, CARCOL[1], { lights: true });
    // hallway inside the house: walls around the doorway, floor, ceiling, warm ceiling lamp
    for (const q of [[[-6.06, 0, -4], [-6.06, 3, -4], [-6.06, 3, -0.55], [-6.06, 0, -0.55]], [[-6.06, 0, 0.55], [-6.06, 3, 0.55], [-6.06, 3, 4], [-6.06, 0, 4]], [[-6.06, 2.2, -0.55], [-6.06, 3, -0.55], [-6.06, 3, 0.55], [-6.06, 2.2, 0.55]]]) face(q, "#D8CFBE", { both: true });
    G([[-11, 0.02, -1.2], [-11, 0.02, 1.2], [-6.06, 0.02, 1.2], [-6.06, 0.02, -1.2]], "#6A5040", 0, { lit: true });
    face([[-11, 2.9, -1.2], [-6.06, 2.9, -1.2], [-6.06, 2.9, 1.2], [-11, 2.9, 1.2]], "#E6E0D4", { both: true });
    for (const z of [-1.2, 1.2]) face([[-11, 0, z], [-6.06, 0, z], [-6.06, 2.9, z], [-11, 2.9, z]], "#CEC4B2", { both: true });
    plight([-8.5, 2.6, 0], [1.0, 0.8, 0.55], 0.9, 2.2); glowAt([-8.5, 2.85, 0], 0.5, "255,220,170", 0.6);
    box([-9.6, 0, 1.0], 0.9, 0.5, 0.3, "#5A4636", { shadow: false }); for (let i = 0; i < 3; i++) box([-9.9 + i * 0.3, 0.5, 1.02], 0.24, 0.1, 0.22, ["#2A2C30", "#7A2A2A", "#E8E6E0"][i], { shadow: false });   // shoe rack
    tube([-8.0, 1.75, 1.15], [-8.0, 1.75, 1.0], 0.015, 0.015, "#888", { n: 4 }); obox([-8.0, 1.3, 1.05], [0.22, 0, 0], [0, 0.45, 0], [0, 0, 0.08], "#2E4A6A");   // jacket on a hook
    // door frame + the opening door
    for (const z of [-0.6, 0.6]) box([-6.03, 0, z], 0.14, 2.25, 0.1, "#E8E4DC", { shadow: false }); box([-6.03, 2.2, 0], 0.14, 0.08, 1.3, "#E8E4DC", { shadow: false });
    const H = [-6.05, 0, 0.55], dd = [-Math.sin(th), 0, -Math.cos(th)], pp = [Math.cos(th), 0, -Math.sin(th)];
    obox(v3.add(H, v3.add(v3.mul(dd, 0.55), [0, 1.1, 0])), v3.mul(dd, 0.55), [0, 1.1, 0], v3.mul(pp, 0.025), "#5A4636", { front: "#6A5442", back: "#6A5442" });
    tube(v3.add(H, v3.add(v3.mul(dd, 0.98), [0, 1.05, 0])), v3.add(H, v3.add(v3.add(v3.mul(dd, 0.98), v3.mul(pp, -0.07)), [0, 1.05, 0])), 0.012, 0.012, "#C9C4B8", { n: 4 });
    // calm morning: a jogger, a woman with coffee, a man with a briefcase
    person([5.5, 0.14, -20 + lt * 2.6], Math.PI, t, { outfit: "casual", top: "#C23B32", legs: "#22252E", pose: "run", hairStyle: "short", hair: HAIR.blond, noShadow: true });
    personK([-5.5, 0.14, -14 - lt * 1.2], Math.PI, t, 21, { pose: "walk", noShadow: true });
    personK([5.5, 0.14, -34 + lt * 1.3], 0, t, 34, { pose: "walk", outfit: "coat", noShadow: true });
  });
}

// ================================================================ s06 "Doch der Bus kommt. Sogar pünktlich." – at the stop: the bus rolls in, stops exactly on time, the doors open
function stopDisplay(p, t, arrived) {   // pole-mounted departure display (DFI) facing -z
  tube([p[0], 0.14, p[2]], [p[0], p[1] + 0.3, p[2]], 0.05, 0.05, "#5A5E66", { n: 5 }); box([p[0], p[1] - 0.3, p[2]], 1.3, 0.62, 0.12, "#2A2D33", { shadow: false });
  screenQuad([p[0] + 0.6, p[1] + 0.27, p[2] - 0.065], [p[0] - 0.6, p[1] + 0.27, p[2] - 0.065], [p[0] + 0.6, p[1] - 0.27, p[2] - 0.065], 640, 288, () => {
    ctx.fillStyle = "#0E0D0A"; ctx.fillRect(0, 0, 640, 288); ctx.fillStyle = "#FFB23A"; ctx.textBaseline = "middle"; ctx.font = UIF(40, 800); ctx.textAlign = "left"; ctx.fillText("12", 24, 60); ctx.fillText("Hauptbahnhof", 100, 60);
    ctx.textAlign = "right"; ctx.fillText(arrived ? "jetzt" : "1 min", 616, 60); ctx.textAlign = "left"; ctx.font = UIF(34, 700); ctx.globalAlpha = 0.85; ctx.fillText("4", 24, 140); ctx.fillText("Klinikum", 100, 140); ctx.textAlign = "right"; ctx.fillText("6 min", 616, 140);
    ctx.textAlign = "left"; ctx.fillText("12", 24, 210); ctx.fillText("Hauptbahnhof", 100, 210); ctx.textAlign = "right"; ctx.fillText("11 min", 616, 210); ctx.globalAlpha = 1; ctx.font = UIF(28, 700); ctx.textAlign = "right"; ctx.fillText("07:04", 616, 262); }, -0.02);
  glowAt([p[0], p[1], p[2] - 0.1], 0.8, "255,170,60", 0.25);
}
function sBus(t, lt, S) {
  const pt = S.p - S.s, u = clamp(lt / pt), zc = -16 + 52 * Math.pow(1 - u, 2.1), doors = eout(clamp((lt - pt - 0.08) / 0.45)), brake = lt > pt - 0.5 && lt < pt + 0.15;
  scene3d(S, lt, { e0: [4.35, 1.62, -26.0], t0: [1.6, 1.9, -8], e1: [4.9, 1.66, -29.5], t1: [2.0, 1.75, -19], fov: 56, fov1: 52, hand: 0.8, roll0: 0.03, roll1: -0.015 }, E_DAWN, S_DAWN, () => {
    streetSet(t, { lit: 0.22, lampI: 0.6, season: 0, zMin: -66, zMax: 16, parked: false }); for (const [z, k] of [[2, 1], [-6, 3], [-20, 0], [-34, 5]]) car([-2.6, 0, z], Math.PI, CARCOL[k]);
    bus([1.8, 0, zc], Math.PI, t, { doors, lit: true, dest: "Hauptbahnhof" });
    if (brake) for (const sd of [-1, 1]) { const q = [1.8 + sd * 0.95, 0.9, zc + 6.05]; glowAt(q, 0.9, "255,40,30", 0.8); }
    stopDisplay([5.55, 2.45, -22.2], t, lt > pt - 0.05);
    const board = (i) => clamp((lt - pt - 0.35 - i * 0.18) / 0.9);
    person(walkPath([4.6, 0.14, -20.4], [3.3, 0.14, -19.9], board(0)), Math.PI / 2 + 0.6, t, { outfit: "casual", top: "#7F9CBA", legs: "#2A3048", pose: board(0) > 0 && board(0) < 1 ? "walk" : "phone", hairStyle: "long", hair: HAIR.dark, skin: SK.c, noShadow: true });
    personK(walkPath([4.3, 0.14, -21.3], [3.3, 0.14, -20.0], board(1)), Math.PI / 2 + 0.2, t, 13, { pose: board(1) > 0 && board(1) < 1 ? "walk" : "stand", outfit: "coat", noShadow: true });
    personK([5.0, 0.14, -18.8], -Math.PI / 2 - 0.5, t, 40, { pose: "stand", noShadow: true });
  });
}

// ================================================================ s07 "Krankenhaus, Polizei, Müllabfuhr: Alles läuft weiter." – ambulance, police car and bin lorry pass on the words
function sServices(t, lt, S) {
  const A = S.a - S.s, B = S.b - S.s, C = S.c - S.s;
  scene3d(S, lt, { e0: [-4.9, 1.55, -23.5], t0: [0.4, 1.3, -45], e1: [-4.7, 1.6, -24.6], t1: [-1.2, 1.2, -40], fov: 56, hand: 1.0, roll0: -0.02, roll1: 0.02 }, E_DAWN, S_DAWN, () => {
    streetSet(t, { lit: 0.2, lampI: 0.5, season: 0, zMin: -95, zMax: 0, cars: [[2.9, -60, 1], [2.9, -74, 3]] });
    const za = -23 - (A + 0.75 - lt) * 18; if (za > -95 && za < -18) van([-1.6, 0, za], 0, t, { kind: "rtw" });
    const zb = -18 - (lt - B + 0.1) * 15; if (lt > B - 0.1 && zb > -95) van([1.7, 0, zb], Math.PI, t, { kind: "pol" });
    const uc = clamp((lt - C + 0.3) / 1.3), zt = -36 - 30 * Math.pow(1 - uc, 2); if (lt > C - 0.3) van([-1.7, 0, zt], 0, t, { kind: "muell" });
    const wk = clamp((lt - C - 1.0) / 0.7); if (lt > C - 0.3) { person([lerp(-2.6, -4.3, wk), wk > 0.1 ? 0.14 : 0.02, zt - 5.5], -Math.PI / 2, t, { outfit: "worker", pose: wk > 0 && wk < 1 ? "walk" : "stand", hairStyle: "short", hair: HAIR.dark, noShadow: true }); bin([-4.8, 0.14, zt - 5.4], 0, { col: "#3E4A52" }); }
    personK([5.2, 0.14, -48 + lt * 1.3], 0, t, 8, { pose: "walk", noShadow: true }); personK([5.4, 0.14, -32 - lt * 1.1], Math.PI, t, 55, { pose: "walk", noShadow: true });
  });
}

// ================================================================ s08 "Denn 5,4 Millionen Menschen arbeiten im öffentlichen Dienst." – crane up over a sea of nurses, police, firefighters, workers, clerks
const DIENST = ["nurse", "police", "fire", "worker", "suit", "casual", "nurse", "police", "casual", "worker"];
const DCOL = { nurse: ["#4FA3A0", "#4FA3A0"], police: ["#22314F", "#1E2638"], fire: ["#2A2E36", "#2A2E36"], worker: ["#F07A22", "#2E3440"], suit: ["#262A34", "#22252E"] };
const CROWD8 = (() => { const a = []; let k = 0; for (let z = -5.2; z > -125; z -= 0.95) for (let x = -22; x <= 22; x += 0.95) { k++; a.push([x + (rnd(k * 3) - 0.5) * 0.5, z + (rnd(k * 5) - 0.5) * 0.5, k]); } return a; })();
function govBuilding(z, t) {   // a wide classical building at the end of the square: steps, columns, lit windows
  box([0, 0, z], 70, 18, 14, "#C9C1B0", { shadow: false, cols: { top: "#8E887C" } }); box([0, 0, z + 8], 34, 1.2, 4, "#B8B0A0", { shadow: false });
  roof([0, 0, z + 5], 34, 18, 8, 5, "#B3AC9F", { gable: "#C9C1B0" });
  for (let x = -15; x <= 15; x += 2.5) cyl([x, 1.2, z + 8.6], 0.5, 16.8, "#E2DCCD", 8, { shadow: false });
  for (let x = -33; x <= 33; x += 3) for (let y = 3; y < 16; y += 4.2) if (Math.abs(x) > 17) face([[x - 0.7, y, z + 7.02], [x + 0.7, y, z + 7.02], [x + 0.7, y + 2.6, z + 7.02], [x - 0.7, y + 2.6, z + 7.02]], rnd(Math.round(x * 7 + y)) < 0.4 ? "#F2CF8A" : "#5A5E68", { zs: -0.05 });
}
function sDienst(t, lt, S) {
  scene3d(S, lt, { e0: [0.35, 1.62, 2.3], t0: [0, 1.5, -2.5], e1: [3.5, 27, 15], t1: [0, 0, -48], fov: 50, fov1: 60, hand: 0.6, ease: 0.85, roll0: 0.02, roll1: -0.04 }, { ...E_DAY, light: [-0.6, 0.65, 0.5] }, ["#3F78BE", "#E6D8C4", "#7E7A72", { clouds: { n: 10, col: "rgba(255,250,240,.5)", h: 700 }, sun: [-0.5, 0.25, -1], sunCol: "255,220,170", sunR: 500 }], () => {
    G([[-60, 0, -150], [-60, 0, 30], [60, 0, 30], [60, 0, -150]], "#9A928A");
    for (let z = 0; z > -140; z -= 6) G([[-30, 0.003, z], [30, 0.003, z], [30, 0.003, z - 0.12], [-30, 0.003, z - 0.12]], "#8A8278", 1);
    govBuilding(-140, t);
    for (const sd of [-1, 1]) for (let z = -10; z > -130; z -= 14) { box([sd * 34, 0, z], 10, 16 + rnd(z * 3 + sd) * 8, 12, ["#D9CDB8", "#C8B8A2", "#E0D6C4"][Math.abs(Math.round(z / 14) + sd) % 3], { shadow: false }); }
    for (const [x, z, k] of CROWD8) { const kind = DIENST[k % DIENST.length], c = DCOL[kind];
      mini([x, 0, z], k, { cols: c ? { top: c[0], legs: c[1] } : null, h: 1.62 + rnd(k * 7) * 0.22 }); }
    let k = 0; for (const z of [-0.6, -1.5, -2.4, -3.3, -4.2]) for (let x = -3.4; x <= 3.4; x += 0.85) { k++; const kind = DIENST[(k * 3) % DIENST.length];
      personK([x + (rnd(k) - 0.5) * 0.2, 0, z], (rnd(k * 9) - 0.5) * 0.3, t, k * 7 + 3, { ...fitOut(kind), noShadow: z < -2, look: (rnd(k * 5) - 0.5) * 0.5, hairStyle: kind === "police" || kind === "fire" ? "short" : undefined }); }
  });
}

// ================================================================ s09 "Belgien hatte sogar 541 Tage keine neue Regierung." – a Belgian square in time-lapse: days and nights rush by, life goes on
function sBelgien(t, lt, S) {
  const cyc = lt * 0.85, day = 0.5 + 0.5 * Math.cos(cyc * 6.283), a = lerp(-0.35, 0.3, eio(clamp(lt / 4.6))), R = 24;
  const E = { haze: [lerp(18, 200, day), lerp(22, 210, day), lerp(36, 228, day)], fog: { near: 30, far: 200, max: 0.5 }, amb: lerp(0.32, 0.76, day), dif: lerp(0.1, 0.36, day), light: [Math.cos(cyc * 6.283 + 1), 0.7, -0.4], shadowA: 0.22 * day };
  const sky = [mixh("#060A16", "#4A82C8", day), mixh("#1C2440", "#E8D6C0", day), "#5A5650", { stars: (1 - day) * 0.7, sun: day > 0.2 ? [Math.cos(cyc * 6.283) * 0.8, 0.25, -1] : null, sunCol: "255,214,160", sunR: 380 }];
  scene3d(S, lt, { e0: [Math.sin(a) * R, 7.5, Math.cos(a) * R - 6], t0: [0, 4, -14], fov: 56, hand: 0.25, lin: true }, E, sky, () => {
    cobble(-22, -32, 22, 20, "#8A8076", "#7C7268", 2.5);
    const COLS = ["#E3D3A8", "#C9A26A", "#B8B2A6", "#A8553E", "#D9C38C", "#8C8478", "#E6DCC2", "#B07A4A"], lit = (1 - day) * 0.75;
    let k = 0; for (let x = -17; x <= 17; x += 4.3) { k++; guildHouse(x, -37, 4.2, 12 + rnd(k * 3) * 7, COLS[k % 8], 0, k, { lit }); }
    for (let z = -30; z <= 8; z += 4.3) { k++; guildHouse(-25, z, 4.2, 11 + rnd(k * 3) * 6, COLS[k % 8], -Math.PI / 2, k, { lit }); k++; guildHouse(25, z, 4.2, 11 + rnd(k * 5) * 6, COLS[(k + 3) % 8], Math.PI / 2, k, { lit }); }
    box([-12, 0, -40], 6, 34, 6, "#B8A47E", { shadow: false }); cone([-12, 34, -40], 3.6, 12, "#5A6E6A", 8);   // town-hall tower
    if (day < 0.45) for (const [x, z] of [[-10, -6], [10, -6], [-10, -24], [10, -24]]) streetLamp(x, z, { i: 1.2, dir: x > 0 ? -1 : 1 });
    for (let i = 0; i < 5; i++) { const x = -15 + i * 3.2, z = -28; cone([x, 2.2, z], 1.4, 0.6, i % 2 ? "#B5332E" : "#E8E2D6", 8, 0); tube([x, 0, z], [x, 2.2, z], 0.03, 0.03, "#333", { n: 4 }); cyl([x, 0, z], 0.4, 0.75, "#4A3A30", 8, { shadow: false });
      for (const dx of [-0.7, 0.7]) mini([x + dx, 0, z + 0.3], i * 5 + (dx > 0 ? 1 : 0), { h: 1.2 }); }
    { const fp = [6, 0, -18]; tube(fp, v3.add(fp, [0, 8, 0]), 0.06, 0.05, "#CCC", { n: 5 });
      for (let i = 0; i < 3; i++) { const wv = (x) => Math.sin(t * 6 - x * 3) * 0.12; const x0 = i * 0.55, x1 = x0 + 0.55; face([[fp[0] + x0, 7.9 + wv(x0), fp[2] + wv(x0) * 0.6], [fp[0] + x1, 7.9 + wv(x1), fp[2] + wv(x1) * 0.6], [fp[0] + x1, 6.8 + wv(x1), fp[2] + wv(x1) * 0.6], [fp[0] + x0, 6.8 + wv(x0), fp[2] + wv(x0) * 0.6]], ["#1A1A1A", "#F2C21E", "#D8332A"][i], { both: true }); } }
    for (let i = 0; i < 70; i++) { const ph = (lt * (1.6 + rnd(i * 3) * 1.6) + rnd(i * 7)) % 1, a0 = [lerp(-18, 18, rnd(i * 11)), 0, lerp(-30, 12, rnd(i * 13))], a1 = [lerp(-18, 18, rnd(i * 17)), 0, lerp(-30, 12, rnd(i * 19))];
      mini(walkPath(a0, a1, ph), i * 3 + 1, { walk: true, t: t * 3, a: 0.75 }); }
  });
}

// ================================================================ s10 "Klingt entspannt? Dann spul ein Jahr vor." – the street, locked-off from a balcony, fast-forwarded through four seasons
function sJahr(t, lt, S) {
  const dur = S.e - S.s, se = clamp(lt / dur) * 4, sea = se < 0.5 ? 0 : se < 1.5 ? 1 : se < 2.5 ? 2 : se < 3.5 ? 3 : 0, snow = smooth(1.6, 2.0, se) * (1 - smooth(2.4, 2.8, se)), dn = 0.5 + 0.5 * Math.cos(lt * 6.283 * 3.2);
  const E = { haze: [lerp(20, 205, dn), lerp(26, 212, dn), lerp(40, 225, dn)], fog: { near: 30, far: 170, max: 0.55 }, amb: lerp(0.34, 0.75, dn), dif: lerp(0.1, 0.38, dn), light: [Math.cos(lt * 20), 0.75, -0.4], shadowA: 0.25 * dn };
  const sky = [mixh("#070B16", snow > 0.3 ? "#8A96A6" : "#4A82C8", dn), mixh("#1C2440", "#E2E6EC", dn), "#5A5650", { stars: (1 - dn) * 0.5 }];
  scene3d(S, lt, { e0: [-5.4, 7.4, 9], t0: [1.5, 0.6, -24], fov: 58, hand: 0.05, lin: true }, E, sky, () => {
    streetSet(t, { lit: (1 - dn) * 0.8, lampsOn: dn < 0.5, season: sea, snow, zMin: -110, zMax: 8, parked: false });
    for (let i = 0; i < 6; i++) { const lane = i % 2 ? 1.8 : -1.8, dir = lane > 0 ? -1 : 1, z = ((lt * 38 * (1 + rnd(i) * 0.6) + rnd(i * 7) * 120) % 130) * dir + (dir > 0 ? -110 : 10);
      GALPHA = 0.55; car([lane, 0, z], dir > 0 ? 0 : Math.PI, CARCOL[i % 6], { lights: dn < 0.5, noShadow: true }); GALPHA = 1; }
    for (let i = 0; i < 16; i++) { const sd = i % 2 ? 1 : -1, z = ((lt * 14 * (1 + rnd(i * 3)) + rnd(i * 5) * 90) % 90) * (sd > 0 ? -1 : 1) + (sd > 0 ? 0 : -90); mini([sd * 4.7, 0.14, z], i * 7, { walk: true, t: t * 4, a: 0.6 }); }
  });
}

// ================================================================ s11 "Ohne Parlament gibt es keinen neuen Haushalt." – the budget binder lies on the lectern of the empty hall; on the word a stamp slams down
function binder(p, t, stampU) {
  box(p, 0.34, 0.085, 0.44, "#7A1E22", { shadow: false, cols: { top: "#86242A", front: "#E8E2D2", back: "#E8E2D2", side: "#E8E2D2" } });
  const y = p[1] + 0.0855, x0 = p[0] - 0.17, x1 = p[0] + 0.17, z0 = p[2] - 0.22, z1 = p[2] + 0.22;
  screenQuad([x0, y, z0], [x1, y, z0], [x0, y, z1], 340, 440, () => { ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#E9DFC6"; ctx.font = SERIF(25, 700); ctx.fillText("DEUTSCHER BUNDESTAG", 170, 70); ctx.fillRect(60, 96, 220, 3);
    ctx.font = SERIF(48, 800); ctx.fillText("HAUSHALT", 170, 170); ctx.font = SERIF(62, 800); ctx.fillText("2027", 170, 235); ctx.font = SERIF(22, 600); ctx.fillText("Entwurf · 4.212 Seiten", 170, 300);
    if (stampU > 0) { const s = lerp(2.4, 1, eout(clamp(stampU * 4))); ctx.save(); ctx.translate(170, 360); ctx.rotate(-0.16); ctx.scale(s, s); ctx.globalAlpha = clamp(stampU * 6); ctx.strokeStyle = "#E5443D"; ctx.lineWidth = 6; ctx.strokeRect(-150, -42, 300, 84);
      ctx.fillStyle = "#E5443D"; ctx.font = SERIF(34, 800); ctx.fillText("NICHT", 0, -14); ctx.fillText("BESCHLOSSEN", 0, 22); ctx.restore(); } }, -0.01);
}
function sHaushalt(t, lt, S) {
  const kt = S.k - S.s, su = lt - kt + 0.05;
  scene3d(S, lt, { e0: [0.32, 1.95, -7.35], t0: [0, 1.38, -8.0], e1: [0.9, 2.55, -6.3], t1: [0, 1.45, -8.9], fov: 46, fov1: 52, hand: 0.4, ease: 0.7, roll0: 0.05, roll1: -0.02 }, HALLNIGHT, HALLSKY, () => {
    hallShell(t, {}); moonBeams(0.9); beam([0, 22, -6], [0, 1.6, -11], 1.5, "185,205,255", 0.18); pool([0, 1.27, -10.6], 1.5, "170,195,255", 0.2);
    for (const Sx of HALL.seats) if (Sx.row < 5) seatAt(Sx);
    plight([0.4, 2.4, -7.6], [1.0, 0.86, 0.66], 0.9, 1.3); binder([0, 1.3, -8.0], t, su > 0 ? su : 0);
    if (su > 0 && su < 0.6) dissolveFX([0, 1.4, -8.0], 77, su * 2, 0.6, ["#E8E2D2", "#C9C4B8"]);
  });
}

// ================================================================ s12 "Der Staat darf nur noch das Nötigste bezahlen." – a clerk stamps folders: salaries paid, new school stopped, bridge stopped
const FOLD = [["GEHÄLTER", "#2E5A9A", "BEZAHLT", "#22314F"], ["NEUE SCHULE", "#D9A63A", "GESTOPPT", "#E5443D"], ["BRÜCKE", "#3F8A4D", "GESTOPPT", "#E5443D"]];
function sNoetig(t, lt, S) {
  const T0 = [0.36, 0.98, 1.58];
  scene3d(S, lt, { e0: [0.05, 1.62, 0.42], t0: [0, 0.76, -0.22], e1: [-0.05, 1.5, 0.3], t1: [0, 0.76, -0.24], fov: 50, fov1: 46, hand: 0.4 }, { haze: [40, 46, 56], fog: { near: 6, far: 40, max: 0.3 }, amb: 0.38, dif: 0.26, light: [0.2, 0.9, 0.3], shadowA: 0.2 }, ["#1A1E26", "#2A2E36", "#1A1E26"], () => {
    office(t, { flicker: true, li: 0.035 });
    box([0, 0, -0.2], 1.7, 0.04, 0.85, "#5A402C", { y0: 0.72, shadow: false, cols: { top: "#6E4E36" } });
    for (let i = 0; i < 7; i++) box([-0.62, 0.76 + i * 0.05, -0.38], 0.26, 0.048, 0.34, ["#C23B32", "#2E5A9A", "#D9A63A", "#3F8A4D", "#7A5A9A"][i % 5], { shadow: false, cols: { top: "#EAE6DA" } });   // done pile
    cyl([0.58, 0.76, -0.45], 0.045, 0.1, "#E8E6E0", 8, { shadow: false, top: "#3A2418" });   // coffee
    box([0.35, 0.76, -0.62], 0.62, 0.38, 0.04, "#1A1C20", { shadow: false, cols: { front: "#6F96C8" } }); plight([0.35, 1.0, -0.5], [0.4, 0.55, 0.9], 0.5, 0.8);
    for (let i = 0; i < 3; i++) { const d = lt - T0[i], x = d < -0.3 ? 9 : d < 0 ? lerp(0.9, 0, eout(clamp((d + 0.3) / 0.3))) : d < 0.25 ? 0 : lerp(0, -0.95, eio(clamp((d - 0.25) / 0.3))); if (x > 2 || x < -0.94) continue;
      const p = [x, 0.76, -0.2], F = FOLD[i]; box(p, 0.26, 0.022, 0.34, F[1], { shadow: false, cols: { top: F[1] } }); box([x + 0.005, 0.782, -0.2], 0.24, 0.004, 0.32, "#F2EEE4", { shadow: false });
      screenQuad([x - 0.12, 0.787, -0.36], [x + 0.12, 0.787, -0.36], [x - 0.12, 0.787, -0.04], 240, 320, () => { ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#2A2A2E"; ctx.font = SERIF(15, 700); ctx.fillText("ANTRAG AUF MITTEL", 120, 40); ctx.fillRect(40, 56, 160, 2);
        ctx.font = SERIF(i === 1 ? 30 : 34, 800); ctx.fillText(F[0], 120, 110); for (let r = 0; r < 6; r++) ctx.fillRect(36, 150 + r * 18, 168 - (r % 3) * 30, 3);
        if (d > 0) { const s = lerp(1.8, 1, eout(clamp(d / 0.08))); ctx.save(); ctx.translate(120, 250); ctx.rotate(-0.18); ctx.scale(s, s); ctx.globalAlpha = 0.9; ctx.strokeStyle = F[3]; ctx.lineWidth = 5; ctx.strokeRect(-92, -30, 184, 60); ctx.fillStyle = F[3]; ctx.font = SERIF(36, 800); ctx.fillText(F[2], 0, 3); ctx.restore(); } }, -0.01); }
    // the stamp in the clerk's hand: down on each folder, up between
    let hy = 0.3; for (const T of T0) { const d = lt - T; if (d > -0.18 && d < 0.2) hy = Math.min(hy, d < 0 ? lerp(0.3, 0, eio(clamp((d + 0.18) / 0.18))) : lerp(0, 0.3, eio(clamp(d / 0.2)))); }
    const sx = 0.02 + hy * 1.1, sb = [sx, 0.79 + hy * 0.8, -0.18 + hy * 0.3]; box(sb, 0.13, 0.03, 0.07, "#2A2A2E", { shadow: false, cols: { top: "#3A3A40" } }); tube(v3.add(sb, [0, 0.03, 0]), v3.add(sb, [0, 0.12, 0]), 0.012, 0.016, "#7A5236", { n: 6 });
    const knob = v3.add(sb, [0, 0.15, 0]); ellip(knob, 0.03, 0.025, 0.03, "#7A5236", { nl: 4, no: 6 });
    obox(v3.add(knob, [0.0, 0.035, 0.02]), [0.045, 0, 0], [0, 0.03, 0], [0, 0, 0.05], SK.a); tube(v3.add(knob, [0, 0.05, 0.06]), v3.add(knob, [0.12, 0.32, 0.5]), 0.035, 0.05, "#D8D2C4", { n: 7, zs: 0.05 });
  });
}

// ================================================================ s13 "Und dann kommt die Flut." – a storm night: a brown wave rolls down the street towards you, lightning on the word
function floodStreet(t, lvl, zf, o = {}) {   // o.crest: height of the wave front above the level
  streetSet(t, { lit: 0.45, lampI: 1.1, season: 0, zMin: o.zMin ?? -95, zMax: o.zMax ?? 14, float: (x, z) => (z < zf ? Math.max(0, lvl - 0.55) : 0), busStop: o.busStop, cars: [[-2.6, -9, 2], [2.6, -18, 5], [-2.6, -26, 3], [2.6, -34, 0], [-2.6, -44, 2], [2.6, -52, 4]] });
  water(t, lvl, { x0: -6, x1: 6, z0: -96, z1: Math.min(zf, 12), step: 2, col: "#5A5440", alpha: 1 });
  if (zf < 12) for (let x = -6; x < 6; x += 1) { const cr = (xx) => lvl + (o.crest ?? 1.25) + Math.sin(t * 9 + xx * 1.7) * 0.15, P = (xx, y, dz) => [xx, y, zf + dz];
    face([P(x, 0, 0.6), P(x + 1, 0, 0.6), P(x + 1, cr(x + 1), -0.5), P(x, cr(x), -0.5)], "#7A6E52", { both: true });
    face([P(x, cr(x), -0.5), P(x + 1, cr(x + 1), -0.5), P(x + 1, cr(x + 1) - 0.25, 0.05), P(x, cr(x) - 0.35, 0.05)], "#F2F0E8", { both: true, zs: -0.02, emit: 0.55 });
    face([P(x, cr(x), -0.5), P(x + 1, cr(x + 1), -0.5), P(x + 1, lvl, -3.0), P(x, lvl, -3.0)], "#6A604A", { both: true }); }
  for (let z = 4; z > -110; z -= 22) for (const sd of [-1, 1]) wetStreaks([sd * 3.4, 0, z + (sd > 0 ? 11 : 0)], "255,200,140", 3.5, 0.3);
}
function sFlut(t, lt, S) {
  const kt = S.k - S.s, zf = lerp(-70, 9, eio(clamp(lt / 1.75))), lv = 0.85, fl = flashAt(lt, [kt - 0.02]);
  const E = { ...E_NIGHT, amb: 0.3 + fl * 0.6, light: [0.2, 0.9, -0.3] };
  scene3d(S, lt, { e0: [0.6, 1.35, 7], t0: [0, 1.4, -20], e1: [0.4, 1.5, 6.2], t1: [0, 1.2, -16], fov: 60, hand: 1.4, roll0: 0.03, roll1: -0.03 }, E, S_STORM(t), () => {
    floodStreet(t, lv, zf);
    if (zf > -60) OVER.push(() => { ctx.save(); for (let i = 0; i < 70; i++) { const x = lerp(-6, 6, rnd(i * 3)), q = projW([x, lv + 0.8 + rnd(i * 5) * 1.6 * Math.abs(Math.sin(t * 5 + i)), zf - 0.2 + rnd(i * 9) * 0.8]); if (!q) continue; ctx.fillStyle = `rgba(225,228,222,${0.6 * rnd(i * 7)})`; circle(q[0], q[1], Math.max(1.5, q[2] * 0.05)); ctx.fill(); } ctx.restore(); });
  });
}

// ================================================================ s14 "2021 beschloss der Bundestag bis zu 30 Milliarden Euro Fluthilfe." – flashback: the vote, the money (≈ 90 pallets of 500-euro notes), the rebuilding
function cashPallet(p, k) { box(p, 1.2, 0.14, 1.0, "#9A7A52", { shadow: false }); box(v3.add(p, [0, 0.14, 0]), 1.08, 0.78, 0.9, "#9C86AE", { shadow: false, cols: { top: "#A890BA", front: "#8E78A2", side: "#86709A" } });
  for (const y of [0.3, 0.62]) box(v3.add(p, [0, y, 0]), 1.1, 0.04, 0.92, "#E8E2D2", { shadow: false });
  const y = p[1] + 0.925; screenQuad([p[0] - 0.54, y, p[2] - 0.45], [p[0] + 0.54, y, p[2] - 0.45], [p[0] - 0.54, y, p[2] + 0.45], 216, 180, () => { for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) { ctx.fillStyle = (r + c) % 2 ? "#B49CC8" : "#A68ABE"; ctx.fillRect(c * 72 + 2, r * 36 + 2, 68, 32); ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.font = SERIF(16, 800); ctx.fillText("500", c * 72 + 8, r * 36 + 24); ctx.fillStyle = "rgba(60,40,80,.35)"; ctx.beginPath(); ctx.arc(c * 72 + 52, r * 36 + 18, 9, 0, 7); ctx.fill(); } }, -0.02); }
function sHilfe(t, lt, S) {
  const kt = S.k - S.s;
  if (lt < 2.3) {   // A: the full, lit hall in 2021 – everybody raises a hand
    const up = smooth(1.15, 1.55, lt);
    scene3d(S, lt, { e0: [-7, 6.5, 6], t0: [0, 1.5, -6], e1: [-3.5, 4.2, 1], t1: [0, 1.6, -7], fov: 58, hand: 0.5, d: 2.3, roll0: -0.03, roll1: 0.01 }, HALLLIT, HALLSKY, () => {
      hallShell(t, { lit: 1 });
      for (const Sx of HALL.seats) { seatAt(Sx); const d = Math.hypot(Sx.p[0] - CAM.e[0], Sx.p[2] - CAM.e[2]), pos = xf([0, 0, 0.05], Sx.p, Sx.ry), k = Sx.k, raised = up > rnd(k * 13) * 0.9;
        if (d < 6.5) personK([pos[0], Sx.p[1], pos[2]], Sx.ry, t, k, { pose: "sit", seat: 0.47, outfit: k % 3 ? "suit" : "casual", noShadow: true, arms: raised ? [null, "raise"] : null, raise: clamp((up - rnd(k * 13) * 0.9) * 5), look: (rnd(k * 3) - 0.5) * 0.6 });
        else mini([pos[0], Sx.p[1] + 0.44, pos[2]], k, { h: 0.95, cols: { top: k % 4 ? "#262A34" : "#4A3A48", legs: "#22252E" }, arm: raised ? "up" : null, card: "#F3EEE4", zs: -0.01 }); }
      bigChair([0, 1.25, -11.05], 1.0); personK([0, 1.25, -11.0], 0, t, 5, { pose: "sit", seat: 0.56, outfit: "suit", noShadow: true });
    });
  } else if (lt < 3.95) {   // B: what "up to 30 billion" looks like – about 90 pallets of 500-euro notes
    const l2 = lt - 2.3;
    scene3d(S, l2, { e0: [-2, 2.2, 6], t0: [3, 0.6, -8], e1: [6, 7.5, 9], t1: [4, 0, -10], fov: 56, fov1: 62, hand: 0.5, d: 1.65, ease: 0.8 }, { haze: [40, 38, 34], fog: { near: 12, far: 70, max: 0.6 }, amb: 0.52, dif: 0.3, light: [0.3, 0.9, 0.4], shadowA: 0.25 }, ["#14120F", "#2A2620", "#14120F"], () => {
      G([[-12, 0, -40], [-12, 0, 12], [24, 0, 12], [24, 0, -40]], "#5A5650"); for (let z = 10; z > -40; z -= 4) G([[-12, 0.003, z], [24, 0.003, z], [24, 0.003, z - 0.1], [-12, 0.003, z - 0.1]], "#E2C23A", 1, { lum: 0.6 });
      for (let x = -6; x <= 20; x += 6) { const p = [x, 7.5, -12]; plight(p, [1, 0.9, 0.7], 0.55, 9); glowAt(p, 1.4, "255,230,180", 0.5); box([x, 7.6, -12], 1.4, 0.1, 0.4, "#F4F0E2", { shadow: false, cols: { top: "#F4F0E2" } }); }
      let k = 0; for (let r = 0; r < 9; r++) for (let c = 0; c < 10; c++) { k++; const pop = clamp((l2 * 3.2) - (r * 10 + c) * 0.035); if (pop <= 0) continue; const p = [c * 1.9 - 4, 0, -r * 1.7 + 2]; cashPallet(v3.add(p, [0, (1 - eout(pop)) * 3, 0]), k); }
    });
  } else {   // C: the rebuilding – mud, rubble, workers, a truck
    const l3 = lt - 3.95;
    scene3d(S, l3, { e0: [1.5, 1.7, 8], t0: [-2, 1.3, -12], e1: [0.6, 1.8, 3.5], t1: [-2.5, 1.4, -16], fov: 58, hand: 0.8, d: 1.95 }, E_OVC, S_OVC, () => {
      streetSet(t, { lit: 0, lampsOn: false, season: 0, mud: 1.5, road: "#5E5040", walk: "#6E604C", zMin: -80, zMax: 14, parked: false, busStop: false });
      for (let i = 0; i < 10; i++) { const x = -4.6 + (i % 2) * 0.8, z = -4 - i * 4.2; box([x, 0.14, z], 1.2 + rnd(i) * 0.8, 0.5 + rnd(i * 3) * 0.6, 1.0, ["#6A5442", "#8A8478", "#4A4E56", "#9A7A52"][i % 4], { ry: rnd(i * 5), shadow: false }); }
      van([1.9, 0, -14], Math.PI, t, { kind: "muell" });
      for (let i = 0; i < 6; i++) { const z = -2 - i * 2.6, w = clamp(((l3 * 0.6 + i * 0.17) % 1)); person([lerp(-3.2, -1.2, i % 2 ? w : 1 - w), 0.02, z], i % 2 ? -Math.PI / 2 : Math.PI / 2, t, { outfit: "worker", pose: "walk", hairStyle: i % 3 ? "short" : "long", hair: HAIRS[i % 8], skin: SKINS[i % 6], ph: i, noShadow: true }); }
    });
  }
}

function deskPhone(p, t, ring) {   // grey office desk phone: slanted body, keypad, handset that rattles while it rings
  const j = ring ? Math.sin(t * 70) * 0.006 : 0, P = (x, y, z) => v3.add(p, [x, y, z]);
  box(p, 0.26, 0.035, 0.22, "#2A2B2F", { shadow: false });
  face([P(-0.13, 0.035, 0.11), P(0.13, 0.035, 0.11), P(0.13, 0.085, -0.11), P(-0.13, 0.085, -0.11)], "#3A3C42", {});
  for (const x of [-0.13, 0.13]) face([P(x, 0.035, 0.11), P(x, 0.085, -0.11), P(x, 0.035, -0.11)], "#2A2B2F", { both: true });
  face([P(-0.13, 0.035, -0.11), P(0.13, 0.035, -0.11), P(0.13, 0.085, -0.11), P(-0.13, 0.085, -0.11)], "#25262A", { both: true });
  screenQuad(P(0.0, 0.05, 0.08), P(0.11, 0.05, 0.08), P(0.0, 0.078, -0.04), 110, 120, () => { ctx.fillStyle = "#3A3C42"; ctx.fillRect(0, 0, 110, 120); for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { ctx.fillStyle = "#C9C6BE"; ctx.fillRect(8 + c * 34, 6 + r * 28, 26, 20); } }, -0.01);
  screenQuad(P(-0.11, 0.06, 0.04), P(-0.02, 0.06, 0.04), P(-0.11, 0.075, -0.03), 90, 70, () => { ctx.fillStyle = ring ? "#B8D86A" : "#6A7A50"; ctx.fillRect(0, 0, 90, 70); ctx.fillStyle = "#1A2010"; ctx.font = UIF(16, 800); ctx.textAlign = "center"; ctx.fillText("ANRUF", 45, 30); ctx.fillText("112 ...", 45, 54); }, -0.012);
  const hy = 0.105 + Math.abs(j); for (const x of [-0.11, 0.11]) box(P(x, hy - 0.025, -0.075), 0.06, 0.04, 0.07, "#2E3034", { shadow: false, cols: { top: "#3A3C42" } });
  obox(P(0, hy + 0.012, -0.075 + j), [0.12, 0, 0], [0, 0.014, 0], [0, 0, 0.025], "#34363B", { zs: -0.01 });
  if (ring) glowAt(P(0.1, 0.09, -0.09), 0.18, "255,40,30", 1);
}

// ================================================================ s15 "Jetzt ist niemand da, der das beschließen kann." – a family on a roof in the flood waves torches; the phone on the empty presidium rings and rings
function sNiemand(t, lt, S) {
  if (lt < 1.35) {
    const lv = 2.0;
    scene3d(S, lt, { e0: [3.2, 2.35, 4], t0: [-4.5, 3.6, -8], e1: [2.6, 2.3, 2.2], t1: [-4.5, 3.4, -8], fov: 52, hand: 1.2, d: 1.35, roll0: 0.04, roll1: -0.02 }, E_NIGHT, S_STORM(t), () => {
      floodStreet(t, lv, 99, { zMin: -70, crest: 0 });
      box([-4.4, 0, -8], 3.2, 2.6, 5.5, "#8A8478", { shadow: false, cols: { top: "#5E5A54" } });
      const P3 = [[-4.9, 2.6, -7.3, "torch", 3], [-4.1, 2.6, -8.1, "wave", 17], [-5.2, 2.6, -8.7, "stand", 30]];
      for (const [x, y, z, pose, k] of P3) personK([x, y, z], -0.55, t, k, { pose, noShadow: true, s: k === 30 ? 0.72 : 1, ph: k });
      const tp = [-4.6, 4.3 + Math.sin(t * 7 + 3) * 0.12, -7.1]; beam(tp, [-1.5, 11, -16], 1.4, "255,240,200", 0.2); glowAt(tp, 0.6, "255,240,210", 0.9); plight(tp, [1, 0.95, 0.8], 1.2, 3);
    });
  } else {
    const l2 = lt - 1.35, ring = Math.sin(l2 * 26) > 0 && (l2 % 0.9) < 0.5;
    scene3d(S, l2, { e0: [1.75, 2.8, -8.3], t0: [0.75, 2.3, -10.25], e1: [1.3, 2.62, -9.2], t1: [0.85, 2.3, -10.25], fov: 48, fov1: 44, hand: 0.6, d: 1.35 }, HALLNIGHT, HALLSKY, () => {
      hallShell(t, { chairCol: "#6A4636" }); moonBeams(0.8); plight([1.6, 3.4, -9.4], [0.6, 0.7, 1.0], 1.0, 2.6); beam([0, 22, -6], [0, 1.6, -11], 1.5, "185,205,255", 0.2); plight([0, 3.6, -9.8], [0.55, 0.65, 1.0], 1.2, 2.6);
      for (const Sx of HALL.seats) if (Sx.row < 3) seatAt(Sx);
      const ph = [0.9, 2.25, -10.25]; deskPhone(ph, t, ring);
      if (ring) { glowAt(v3.add(ph, [0.09, 0.08, 0.08]), 0.4, "255,60,50", 0.9); plight(v3.add(ph, [0, 0.3, 0.1]), [1, 0.2, 0.15], 0.8, 1.2);
        OVER.push(() => { const q = projW(v3.add(ph, [0, 0.12, 0])); if (!q) return; ctx.save(); ctx.strokeStyle = "rgba(229,68,61,.55)"; ctx.lineWidth = 3; for (let r = 0; r < 3; r++) { const rr2 = q[2] * (0.12 + ((l2 * 1.6 + r / 3) % 1) * 0.35); ctx.globalAlpha = 1 - ((l2 * 1.6 + r / 3) % 1); ctx.beginPath(); ctx.arc(q[0], q[1], rr2, -2.4, -0.7); ctx.stroke(); } ctx.restore(); }); }
    });
  }
}

// ================================================================ s16 "Und genau dann setzt sich jemand auf den leeren Stuhl." – lightning: a man in a dark coat walks behind the bench and sits down in the big chair
function strongman(t, lt, kt) {
  const wu = clamp(lt / (kt - 0.45)), sat = lt > kt - 0.05;
  if (sat) { person([0, 1.25, -11.0], 0, t, { outfit: "coat", pose: "sit", seat: 0.56, hairStyle: "short", hair: HAIR.black, skin: SK.b, noShadow: true, look: 0 }); return; }
  const turn = smooth(0.82, 1, wu), x = wu < 0.85 ? lerp(-6.2, -0.4, wu / 0.85) : lerp(-0.4, 0, (wu - 0.85) / 0.15), z = wu < 0.85 ? -11.75 : lerp(-11.75, -11.2, (wu - 0.85) / 0.15);
  person([x, 1.25, z], lerp(-Math.PI / 2, 0, turn), t, { outfit: "coat", pose: wu < 0.97 ? "walk" : "stand", hairStyle: "short", hair: HAIR.black, skin: SK.b, noShadow: true, look: lerp(0.5, 0, turn) });
}
function sSitzt(t, lt, S) {
  const kt = S.k - S.s, fl = flashAt(lt, [0.55, kt - 0.06, kt + 0.25]);
  scene3d(S, lt, { e0: [3.2, 2.8, -3.0], t0: [-2.2, 2.45, -11.4], e1: [0.9, 2.6, -5.8], t1: [0, 2.55, -11], fov: 48, fov1: 40, hand: 0.6, ease: 0.6, roll0: 0.03, roll1: -0.02 }, { ...HALLNIGHT, amb: 0.36 + fl * 0.7 }, HALLSKY, () => {
    hallShell(t, { glass: fl > 0.3 ? "#C8D6F0" : undefined }); moonBeams(0.7);
    for (const Sx of HALL.seats) if (Sx.row < 6) seatAt(Sx);
    plight([0, 4.2, -12.2], [0.55, 0.65, 1.0], 0.9 + fl * 2, 3.2);
    strongman(t, lt, kt);
  });
}

// ================================================================ s17 "Niemand hat ihn gewählt." – close-up: backlit, the face in shadow, the image freezes and loses its colour
function sGewaehlt(t, lt, S) {
  const kt = S.k - S.s, tf = lt < kt ? lt : kt + (lt - kt) * 0.12, fl = flashAt(tf, [kt - 0.35]);
  scene3d(S, tf, { e0: [0.55, 2.42, -8.9], t0: [0, 2.62, -11], e1: [0.25, 2.55, -9.7], t1: [0, 2.66, -11], fov: 40, fov1: 34, hand: 0.4, d: 1.9, roll0: -0.04, roll1: -0.01 }, { ...HALLNIGHT, amb: 0.14 + fl * 0.5, dif: 0.04 }, HALLSKY, () => {
    hallShell(t, { chairCol: "#4A3226" }); plight([0.7, 3.2, -11.9], [0.65, 0.75, 1.0], 2.4, 1.5); plight([-0.8, 2.8, -10.3], [1.0, 0.72, 0.48], 2.0, 1.7);
    glowAt([0.75, 3.2, -12.2], 1.4, "150,180,255", 0.35);
    person([0, 1.25, -11.0], 0, t, { outfit: "coat", pose: "sit", seat: 0.56, hairStyle: "short", hair: HAIR.black, skin: SK.b, noShadow: true, nod: -0.12 });
  });
}

// ================================================================ s18 "Also treffen sich alle auf dem Marktplatz." – people stream into a half-timbered market square around the fountain
const MARKT = (() => { const a = [], ents = [[-24, -12], [24, -6], [0, 18], [-10, 18], [12, 18]]; for (let i = 0; i < 260; i++) { const e = ents[i % ents.length], r = 3.5 + Math.sqrt(rnd(i * 3)) * 14, ang = rnd(i * 5) * 6.283;
  a.push({ s: [e[0] + (rnd(i * 7) - 0.5) * 3, 0, e[1] + (rnd(i * 11) - 0.5) * 3], g: [Math.cos(ang) * r, 0, -8 + Math.sin(ang) * r * 0.75], d: rnd(i * 13) * 0.9, k: i * 3 + 2 }); } return a; })();
function marketSquare(t, o = {}) {
  cobble(-26, -34, 26, 22, "#9A9086", "#8A8076", 2.5);
  let k = 0; for (let x = -20; x <= 20; x += 8.2) { k++; fachwerk(x, -38, 8, 9 + rnd(k) * 4, 0, k, o); }
  for (let z = -28; z <= 12; z += 8.2) { k++; fachwerk(-30, z, 8, 9 + rnd(k * 3) * 3, -Math.PI / 2, k, o); k++; fachwerk(30, z, 8, 9 + rnd(k * 5) * 3, Math.PI / 2, k, o); }
  box([0, 0, -44], 10, 16, 8, "#C4B8A0", { shadow: false }); cone([0, 16, -44], 5.5, 9, "#5A6E6A", 4);   // church tower behind
  fountain([0, 0, -8], t);
}
function sMarkt(t, lt, S) {
  scene3d(S, lt, { e0: [6, 16, 18], t0: [0, 0, -8], e1: [3.5, 3.2, 8], t1: [0, 1.8, -8], fov: 56, fov1: 54, hand: 0.5, ease: 0.8, roll0: -0.04, roll1: 0.02 }, { ...E_DAY, light: [-0.4, 0.8, 0.5] }, S_DAY, () => {
    marketSquare(t);
    for (const P of MARKT) { const u = clamp((lt + 0.8 - P.d) / 1.9), p = walkPath(P.s, P.g, eout(u)); crowdK(p, Math.atan2(-(P.g[0] - P.s[0]), P.g[2] - P.s[2]), t, P.k, { pose: u < 0.98 ? "walk" : "stand", near: 8, noShadow: true }); }
    box([3.2, 0, -3.6], 0.9, 0.45, 0.9, "#7A5A3A", { shadow: false }); person([3.2, 0.45, -3.6], -0.4, t, { outfit: "casual", top: "#C9C9C4", legs: "#2A3048", pose: "point", hairStyle: "bun", hair: HAIR.red, skin: SK.a, noShadow: true });
  });
}

// ================================================================ s19 "Sie streiten, stimmen ab und wählen Vertreter." – arguing, cards up on "stimmen", a ballot box on "wählen"
function sWahl(t, lt, S) {
  const at = S.a - S.s, kt = S.k - S.s;
  if (lt < kt - 0.35) {
    const up = smooth(at - 0.1, at + 0.3, lt);
    scene3d(S, lt, { e0: [-5, 2.2, 4.5], t0: [1, 1.7, -8], e1: [-2.2, 3.6, 7.5], t1: [0.5, 1.4, -9], fov: 58, hand: 0.8, d: kt - 0.35 }, { ...E_DAY, light: [-0.4, 0.8, 0.5] }, S_DAY, () => {
      marketSquare(t);
      for (const P of MARKT) { const raised = up > rnd(P.k * 7) * 0.8; crowdK(P.g, Math.atan2(P.g[0], -(P.g[2] + 8)), t, P.k, { pose: raised ? "card" : (P.k % 5 === 0 ? "point" : "stand"), cardCol: "#F3EEE4", raise: clamp((up - rnd(P.k * 7) * 0.8) * 4), near: 7.5, noShadow: true }); }
    });
  } else {
    const l2 = lt - (kt - 0.35);
    scene3d(S, l2, { e0: [1.5, 1.5, 0.1], t0: [-0.2, 1.15, -3.0], e1: [2.2, 1.7, 0.9], t1: [-0.3, 1.2, -3.2], fov: 50, hand: 0.6, d: 1.2 }, { ...E_DAY, light: [-0.4, 0.8, 0.5] }, S_DAY, () => {
      marketSquare(t);
      box([0, 0, -3.0], 1.6, 0.74, 0.8, "#8A6A4A", { shadow: false, cols: { top: "#9A7A5A" } }); ballotBox([0, 0.74, -3.0], t);
      const drop = (l2 * 2.2) % 1, hp = [0, lerp(1.78, 1.5, drop), -3.0]; personK([-0.78, 0, -2.85], -Math.PI / 2, t, 44, { pose: "point", noShadow: true });
      if (drop < 0.85) face([[hp[0] - 0.08, hp[1] + 0.12, hp[2]], [hp[0] + 0.08, hp[1] + 0.12, hp[2]], [hp[0] + 0.08, hp[1], hp[2]], [hp[0] - 0.08, hp[1], hp[2]]], "#F3EEE4", { both: true, lum: 1.1 });
      for (let i = 0; i < 9; i++) crowdK([-1.6 - i * 0.7, 0, -2.6 + i * 0.3], -Math.PI / 2 + 0.25, t, 60 + i * 5, { pose: "stand", near: 6, noShadow: true });
      for (const [x, k] of [[-1.5, 71], [-0.3, 72], [1.2, 73]]) personK([x, 0, -5.4], 0, t, k, { pose: "wave", noShadow: true });
    });
  }
}

// ================================================================ s20 "Glückwunsch: Du hast gerade Politiker neu erfunden." – the hall lights up row by row and fills again with ordinary people
function sErfunden(t, lt, S) {
  const lit = clamp(lt / 1.6);
  scene3d(S, lt, { e0: [0, 2.4, -5.0], t0: [0, 2.8, 6], e1: [-1.5, 5.6, -10.2], t1: [0, 2.2, 6], fov: 60, fov1: 68, hand: 0.5, ease: 0.7, roll0: -0.03, roll1: 0.02 }, lit > 0.45 ? HALLLIT : HALLNIGHT, HALLSKY, () => {
    hallShell(t, { lit }); if (lit < 0.6) moonBeams(1 - lit);
    for (const Sx of HALL.seats) { seatAt(Sx); const ap = 0.15 + Sx.row * 0.13 + rnd(Sx.k * 7) * 0.3, u = (lt - ap) / 0.4;
      if (u > 0) { GALPHA = clamp(u * 2); const d = Math.hypot(Sx.p[0] - CAM.e[0], Sx.p[2] - CAM.e[2]), pos = xf([0, 0, 0.05], Sx.p, Sx.ry);
        if (d < 6.5) personK([pos[0], Sx.p[1], pos[2]], Sx.ry, t, Sx.k + 1000, { pose: "sit", seat: 0.47, ...fitOut(Sx.k % 7 === 0 ? "nurse" : Sx.k % 11 === 0 ? "worker" : "casual"), noShadow: true, look: (rnd(Sx.k) - 0.5) * 0.7 });
        else mini([pos[0], Sx.p[1] + 0.44, pos[2]], Sx.k + 1000, { h: 0.95, zs: -0.01 }); GALPHA = 1; }
      else if (u > -1.2) dissolveFX(xf([0, 0.9, 0.05], Sx.p, Sx.ry), Sx.k, -u * 0.8); }
  });
}

// ================================================================ s21 "Würdest du kandidieren? Ja oder nein?" – the new hall, full; one seat stays empty in a spotlight: yours
const MYSEAT = HALL.seats.find((s) => s.row === 2 && Math.abs(s.a + 0.05) < 0.06) || HALL.seats[120];
function sCta(t, lt, S) {
  const jt = S.j - S.s, nt = S.n - S.s, pulse = Math.max(0, 1 - Math.abs(lt - jt) * 4) + Math.max(0, 1 - Math.abs(lt - nt) * 4);
  const sp = MYSEAT.p, L = (x, y, z) => xf([x, y, z], sp, MYSEAT.ry);
  scene3d(S, lt, { e0: L(0.9, 2.2, -2.0), t0: L(0, 0.7, 0.6), e1: L(0.55, 1.5, -0.72), t1: L(0, 0.86, 0.42), fov: 56, fov1: 44, hand: 0.4, ease: 0.6 }, { ...HALLLIT, amb: 0.42 }, HALLSKY, () => {
    hallShell(t, { lit: 0.5 });
    for (const Sx of HALL.seats) { seatAt(Sx, Sx === MYSEAT ? { col: "#4A5AA8" } : {}); if (Sx === MYSEAT) continue; const rl = rotY(v3.sub(Sx.p, sp), -MYSEAT.ry); if (rl[2] < -0.3 && rl[2] > -2.6 && Math.abs(rl[0]) < 1.4) continue; const d = Math.hypot(Sx.p[0] - CAM.e[0], Sx.p[2] - CAM.e[2]), pos = xf([0, 0, 0.05], Sx.p, Sx.ry);
      if (d < 5.5) personK([pos[0], Sx.p[1], pos[2]], Sx.ry, t, Sx.k + 1000, { pose: "sit", seat: 0.47, ...fitOut(Sx.k % 7 === 0 ? "nurse" : "casual"), noShadow: true, look: (rnd(Sx.k) - 0.5) * 0.9 });
      else mini([pos[0], Sx.p[1] + 0.44, pos[2]], Sx.k + 1000, { h: 0.95, zs: -0.01 }); }
    beam([sp[0], 14, sp[2] - 1], [sp[0], sp[1] + 0.3, sp[2]], 0.8, "255,236,200", 0.22 + pulse * 0.15); pool([sp[0], sp[1] + 0.05, sp[2]], 1.0, "255,230,190", 0.35 + pulse * 0.25); plight(L(0, 1.6, 0.1), [1, 0.92, 0.75], 1.3 + pulse * 1.4, 1.6);
    box(L(0, 0.74, 0.45), 0.5, 0.2, 0.03, "#F3EEE4", { ry: MYSEAT.ry, shadow: false });
    screenQuad(L(0.24, 0.935, 0.432), L(-0.24, 0.935, 0.432), L(0.24, 0.745, 0.432), 360, 140, () => { ctx.fillStyle = "#F3EEE4"; ctx.fillRect(0, 0, 360, 140); ctx.fillStyle = "#0A1222"; ctx.font = SERIF(104, 800); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("DU?", 180, 76); }, -0.04);
  });
}

Object.assign(DRAW, { phone: sPhone, door: sDoor, bus: sBus, services: sServices, dienst: sDienst, belgien: sBelgien, jahr: sJahr, haushalt: sHaushalt, noetig: sNoetig, flut: sFlut, hilfe: sHilfe, niemand: sNiemand, sitzt: sSitzt, gewaehlt: sGewaehlt, markt: sMarkt, wahl: sWahl, erfunden: sErfunden, cta: sCta });

// ---- scene-specific screen effects (called from postFX): lightning flashes, the VHS fast-forward, the 2021 flashback look, the wave hitting the lens
function sceneFX32(t, S, lt) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const kt = S.k - S.s;
  if (S.id === "jahr") {   // VHS fast-forward: scanlines, a tracking band, colour fringe
    ctx.fillStyle = "rgba(0,0,0,.16)"; for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 1.5);
    const by = ((lt * 900) % (H + 300)) - 150; ctx.fillStyle = "rgba(255,255,255,.08)"; ctx.fillRect(0, by, W, 60); ctx.fillStyle = "rgba(255,255,255,.18)"; for (let i = 0; i < 40; i++) ctx.fillRect(rnd(i * 3 + Math.floor(lt * 30)) * W, by + rnd(i * 5) * 60, 30 + rnd(i * 7) * 90, 2);
    ctx.globalCompositeOperation = "screen"; ctx.globalAlpha = 0.18; ctx.drawImage(cv, 6, 0); ctx.globalAlpha = 1; }
  if (S.id === "flut") { const f = lightning(lt, [kt - 0.02]); if (f > 0) { ctx.fillStyle = `rgba(220,230,255,${f * 0.45})`; ctx.fillRect(0, 0, W, H); }
    const hit = clamp((lt - 1.45) / 0.15); if (hit > 0) { ctx.fillStyle = `rgba(48,46,36,${hit * 0.8})`; ctx.fillRect(0, 0, W, H); lensDrops(t, 30, hit * 2); } }
  if (S.id === "sitzt") { const f = lightning(lt, [0.55, kt - 0.06, kt + 0.25]); if (f > 0) { ctx.fillStyle = `rgba(215,228,255,${f * 0.5})`; ctx.fillRect(0, 0, W, H); } }
  if (S.id === "gewaehlt") { const f = lightning(lt, [kt - 0.35]); if (f > 0) { ctx.fillStyle = `rgba(215,228,255,${f * 0.35})`; ctx.fillRect(0, 0, W, H); }
    const hb = Math.max(0, Math.sin(lt * 7.5)) ** 8; const g = ctx.createRadialGradient(540, 1050, 300, 540, 1050, 1150); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, `rgba(120,10,10,${0.35 * hb})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  if (S.id === "hilfe" && lt < 3.95) { ctx.globalCompositeOperation = "soft-light"; ctx.fillStyle = "rgba(200,150,90,.4)"; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "rgba(0,0,0,.05)"; for (let i = 0; i < 6; i++) ctx.fillRect(rnd(i * 9 + Math.floor(t * 24)) * W, 0, 2, H); }
  if (S.id === "hilfe" && Math.abs(lt - 2.3) < 0.08 || S.id === "hilfe" && Math.abs(lt - 3.95) < 0.08 || S.id === "niemand" && Math.abs(lt - 1.35) < 0.08 || S.id === "wahl" && Math.abs(lt - (kt - 0.35)) < 0.08) { ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fillRect(0, 0, W, H); }
  if ((S.id === "haushalt" || S.id === "noetig") && false) {}
  ctx.restore();
}
