// ---------------------------------------------------------------- Folge 31 v2 "Zu viele Menschen?" – one 3D scene per sentence (rule 1), people in every shot
// Each scene: shot() moves the camera, env() sets light and haze, skyDraw() paints the sky, the world is built from faces, flush() paints it (inside rolled() for camera roll).
// Screen-space weather, the sentence block and the HUD are drawn afterwards in _text.js (hudSpot).
const KEYT = (S) => S.k - S.s;   // local time of the key word
function scene3d(S, lt, A, E, sky, build) { shot(S, lt, A); env(E); rolled(() => { skyDraw(...sky); build(); flush(); }); }
const DUSK = { haze: [226, 172, 128], fog: { near: 140, far: 700, max: 0.42 }, amb: 0.72, dif: 0.42, light: [-0.7, 0.5, -0.3], shadowA: 0.12 };
const DUSKSKY = ["#24304E", "#F0A76C", "#1F4E63", { mid: "#8C6F86", near: "#3E6A78", sun: [-0.8, 0.12, -1], sunR: 520, sunCore: 0.9 }];
const NIGHT = { haze: [40, 46, 70], fog: { near: 30, far: 170, max: 0.5 }, amb: 0.68, dif: 0.32, light: [0.3, 0.8, 0.6], shadowA: 0.12 };
const NIGHTSKY = ["#070B16", "#26314F", "#2C313C"];

// s01 + loop: people rain down onto Corsica, the camera dives from the sky
function sIsland(t, lt, S) {
  const vt = lt + (S.vt0 || 0), land = clamp((vt - 0.05) / 1.55);
  scene3d(S, Math.max(0, vt), { e0: [-30, 240, 150], t0: [0, 0, -2], e1: [22, 46, 66], t1: [-2, 0, -8], fov: 50, hand: 0.4, d: 2.6, roll0: -0.06, roll1: 0.03 }, DUSK, DUSKSKY,
    () => island(t, { land: vt < 0 ? 0 : land }));
}

// s02: at eye level inside the crowd, every person on one square metre; then the crane shot out to the coast
const HERO = [0.5, 0, 2.5];
const KGRID = (() => { const a = []; for (let x = -40; x < 40; x++) for (let z = -38; z < 3; z++) { if (x === 0 && z === 2) continue; const i = (x + 50) * 97 + (z + 50);
  a.push({ p: [x + 0.5 + (rnd(i * 31) - 0.5) * 0.22, 0, z + 0.5 + (rnd(i * 17) - 0.5) * 0.22], k: i, ry: (rnd(i * 13) - 0.5) * 0.9 }); } return a; })();
function sKorsika(t, lt, S) {
  const kt = S.kopf - S.s, sq = clamp((lt - kt + 0.75) / 0.3), grid = clamp((lt - kt) / 0.8), cr = kt + 0.2;
  shot(S, lt - cr, { e0: [1.5, 2.45, 7.4], t0: [0.45, 1.2, 1.8], e1: [6, 22, 32], t1: [0, 0, -30], fov: 52, d: Math.max(1, S.k - S.kopf + 0.4), hand: 0.8, roll0: 0.04, roll1: -0.02 });
  env({ haze: [236, 178, 128], fog: { near: 40, far: 260, max: 0.42 }, amb: 0.74, dif: 0.4, light: [-0.75, 0.45, -0.4], shadowA: 0.16 });
  rolled(() => {
    skyDraw("#2A3554", "#F2AC70", "#9A8A5E", { mid: "#9A7A88", near: "#9A8A5E", sun: [-0.85, 0.1, -1], sunR: 560, sunCore: 0.9 });
    face([[-60, 0, -42], [-60, 0, 30], [60, 0, 30], [60, 0, -42]], "#8E8A5A", { ground: true, flat: true });
    face([[-300, -0.02, -500], [-300, -0.02, -130], [300, -0.02, -130], [300, -0.02, -500]], "#2C5E73", { ground: true, flat: true, lum: 1.05 });
    for (let x = -120; x < 120; x += 40) face([[x, -0.01, -130], [x, -0.01, -42], [x + 40, -0.01, -42], [x + 40, -0.01, -130]], "#2E6680", { ground: true, flat: true, lum: 1.05 });
    face([[-300, 0.0, -46], [-300, 0.0, -42], [300, 0.0, -42], [300, 0.0, -46]], "#E6D3A0", { ground: true, flat: true, bias: 1 });
    for (const [x, z, r, h] of [[-90, -190, 34, 30], [-30, -230, 44, 40], [50, -200, 36, 26], [110, -170, 28, 20]]) cone([x, 0, z], r, h, "#7A7088", 6);
    if (grid > 0) { const R = 0.5 + grid * 40, o = { ground: true, flat: true, bias: 4, lum: 1.05 }, c = "#EEE6D0";
      for (let i = -40; i <= 40; i++) { if (Math.abs(i) > R) continue; const zz = Math.min(R, 41);
        face([[i - 0.025, 0.012, 3 - zz], [i - 0.025, 0.012, 3], [i + 0.025, 0.012, 3], [i + 0.025, 0.012, 3 - zz]], c, o); }
      for (let j = -38; j <= 3; j++) { if (3 - j > R) continue; const xx = Math.min(R, 40); face([[-xx, 0.012, j - 0.025], [xx, 0.012, j - 0.025], [xx, 0.012, j + 0.025], [-xx, 0.012, j + 0.025]], c, o); } }
    const high = CAM.e[1] > 6;
    for (const P of KGRID) { const d = Math.hypot(P.p[0] - CAM.e[0], P.p[2] - CAM.e[2]);
      if (!high && d < 13) person3d(P.p, P.ry, t, P.k, { noShadow: true, arms: P.k % 7 === 0 ? "wave" : undefined, smile: P.k % 3 === 0 }); else mini(P.p, P.k, {}); }
    person3d(HERO, faceTo(HERO, CAM.e) * 0.6, t, 3, { arms: lt > kt - 0.6 ? "wave" : "down", smile: true, shirt: "#E8B23A", noShadow: true });
    if (sq > 0) { line3d([[0, 0.03, 2], [1, 0.03, 2], [1, 0.03, 3], [0, 0.03, 3], [0, 0.03, 2]], `rgba(255,200,61,${sq})`, 0.07);
      face([[0, 0.02, 2], [0, 0.02, 3], [1, 0.02, 3], [1, 0.02, 2]], "#FFC83D", { ground: true, flat: true, bias: 5, alpha: 0.35 * sq });
      if (!high) label3d([0.5, 2.05, 2.5], "1 m²", 0.28, YE, ba(0.85)); }
    flush();
  });
}

// s04: a night square – one person, then two, four, eight … the crowd keeps doubling
function sMehr(t, lt, S) {
  const n = Math.min(900, Math.pow(2, Math.floor(lt / 0.2)));
  scene3d(S, lt, { e0: [0.4, 1.9, 5], t0: [0, 1.2, -2], e1: [0, 16, 26], t1: [0, 0, -8], fov: 55, hand: 1, roll0: -0.05, roll1: 0.02 }, NIGHT, NIGHTSKY, () => {
    plaza(t); for (let i = 0; i < n; i++) { const P = PLAZAP[i], b = backOut(clamp((lt - Math.log2(i + 1) * 0.2) / 0.18)); if (b <= 0.01) continue;
      crowdPerson(P.p, (rnd(i * 3) - 0.5) * 2.4, t, P.k, { pop: b, s: b, walk: true, t, near: 8 }); }
  });
}

// s05: a scramble crossing seen from above – thousands crossing at once; the HUD counter rolls up to 8.2 billion
const XWALK = (() => { const a = []; for (let i = 0; i < 300; i++) a.push({ lane: i % 5, s: rnd(i * 3), off: (rnd(i * 5) - 0.5) * 2.6, k: i, sp: 0.8 + rnd(i * 7) * 0.5 }); return a; })();
const CARCOL = ["#E8B23A", "#3E6FB0", "#C93A33", "#F2F2F2", "#2E3238", "#6FA0C8"];
function car3d(pos, ry, col) { const L = (x, y, z) => xf([x, y, z], pos, ry); box(pos, 1.9, 0.75, 4.2, col, { ry, y0: 0.3, shadow: false }); box(L(0, 0, -0.2), 1.7, 0.6, 2.2, "#2A3240", { ry, y0: 1.05, shadow: false, cols: { top: col } });
  shadow(pos, 2.0, 4.3, 0.6, ry);
  OVER.push(() => { for (const sx of [-0.65, 0.65]) { const q = projW(L(sx, 0.75, 2.12)); if (!q) continue; const r = Math.min(160, 0.9 * q[2]); ctx.save(); ctx.globalCompositeOperation = "lighter"; const g = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], r); g.addColorStop(0, "rgba(255,245,220,.85)"); g.addColorStop(1, "rgba(255,240,200,0)"); ctx.fillStyle = g; ctx.fillRect(q[0] - r, q[1] - r, 2 * r, 2 * r); ctx.restore(); } }); }
function sAcht(t, lt, S) {
  scene3d(S, lt, { e0: [14, 38, 26], t0: [0, 0, -1], e1: [-10, 26, 20], t1: [0, 0, -2], fov: 55, hand: 0.6, roll0: 0.08, roll1: 0.02 }, { ...NIGHT, fog: { near: 40, far: 160, max: 0.5 }, amb: 0.62 }, ["#0B1020", "#2E3A5C", "#2B2F38"], () => {
    face([[-90, 0, -90], [-90, 0, 70], [90, 0, 70], [90, 0, -90]], "#2B2F38", { ground: true, flat: true });
    for (const [x0, x1, z0, z1] of [[-90, -9, -90, -9], [9, 90, -90, -9], [-90, -9, 9, 70], [9, 90, 9, 70]]) face([[x0, 0.15, z0], [x0, 0.15, z1], [x1, 0.15, z1], [x1, 0.15, z0]], "#4A4E58", { ground: true, flat: true, bias: 1 });
    const W2 = { ground: true, flat: true, bias: 2, lum: 0.95 };
    for (let i = -5; i <= 5; i++) for (const s of [-1, 1]) { face([[i * 1.6 - 0.45, 0.02, s * 7 - 1.5], [i * 1.6 - 0.45, 0.02, s * 7 + 1.5], [i * 1.6 + 0.45, 0.02, s * 7 + 1.5], [i * 1.6 + 0.45, 0.02, s * 7 - 1.5]], "#D8D8D2", W2);
      face([[s * 7 - 1.5, 0.02, i * 1.6 - 0.45], [s * 7 + 1.5, 0.02, i * 1.6 - 0.45], [s * 7 + 1.5, 0.02, i * 1.6 + 0.45], [s * 7 - 1.5, 0.02, i * 1.6 + 0.45]], "#D8D8D2", W2); }
    for (const P of XWALK) { const u = (P.s + t * 0.05 * P.sp) % 1, x = lerp(-11, 11, u); let p;
      if (P.lane === 0) p = [x, 0, -7 + P.off * 0.4]; else if (P.lane === 1) p = [-x, 0, 7 + P.off * 0.4]; else if (P.lane === 2) p = [-7 + P.off * 0.4, 0, x]; else if (P.lane === 3) p = [7 + P.off * 0.4, 0, -x];
      else p = [x * 0.8 + P.off, 0, x * 0.8 - P.off];   // diagonal
      mini(p, P.k, { walk: true, t, h: 1.7 }); }
    for (let i = 0; i < 5; i++) { car3d([-3.2, 0, -12 - i * 6], 0, CARCOL[i % CARCOL.length]); car3d([3.2, 0, 12 + i * 6], Math.PI, CARCOL[(i + 3) % CARCOL.length]); car3d([12 + i * 6, 0, 3.2], -Math.PI / 2, CARCOL[(i + 1) % CARCOL.length]); }
    for (const b of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) for (let j = 0; j < 3; j++) sqBuilding({ x: b[0] * (16 + j * 11), z: b[1] * 18, ry: 0, w: 9, h: 14 + ((j * 7 + b[0] * 3 + 9) % 4) * 6, col: ["#4A4E5E", "#3F4A58", "#5A5466"][j], i: j * 5 + b[0] * 2 + b[1] + 20 }, t);
  });
}

// s06: maternity ward – a newborn appears every quarter second, the wall clock ticks
function sBabys(t, lt, S) {
  scene3d(S, lt, { e0: [-2.6, 1.45, 0.6], t0: [0.6, 1.0, -2.0], e1: [-1.0, 1.5, 0.4], t1: [2.0, 1.0, -2.1], fov: 54, hand: 0.7, roll0: -0.03, roll1: 0.02 },
    { haze: [150, 160, 170], fog: { near: 50, far: 200, max: 0 }, amb: 0.64, dif: 0.42, light: [-0.45, 0.9, 0.5], shadow: "#3A4050", shadowA: 0.24 }, ["#5A6470", "#5A6470", "#565F6A"], () => {
      room(-4.5, 4.5, -6.5, 4.2, 3.0, { floor: "#76828F", ceil: "#7E838B", wall: "#93A3B1", back: "#9AAAB8" });
      wallRect(-4.4, 0.9, 4.4, 1.0, -6.49, "#B9D4E4", 2);
      wallClock({ c: [0.6, 1.62, -6.488], ux: [1, 0, 0], uy: [0, 1, 0], n: [0, 0, 1] }, 0.36, 36840 + Math.floor(lt));
      for (let i = 0; i < 12; i++) { const row = Math.floor(i / 6), c = i % 6, bt = i < 2 ? -1 : 0.1 + (i - 2) * 0.25, born = lt >= bt, p = [-3.0 + c * 1.25, 0, -1.5 - row * 2.3];
        bassinet(p, 0, t, born ? { baby: { blanket: ["#A9C4E0", "#F2C4D2", "#F4E3A8", "#BFE0C8"][i % 4], hat: "#F4F1EA", ph: i } } : {});
        if (born && lt - bt < 0.35) { const a = 1 - (lt - bt) / 0.35, q0 = [p[0], 0.8, p[2]]; OVER.push(() => { const q = projW(q0); if (!q) return; ctx.strokeStyle = `rgba(255,200,61,${a})`; ctx.lineWidth = 5; circle(q[0], q[1], (1 - a) * 0.7 * q[2] + 12); ctx.stroke(); }); } }
      human([3.0, 0, -4.4 + Math.sin(t * 0.6) * 0.2], -Math.PI / 2 - 0.5, t, { shirt: "#7FC2C1", pants: "#7FC2C1", hair: HAIR.black, hairStyle: "bun", arms: ["down", "hold"], skin: SK.b });
      human([-4.0, 0, -4.2], 0.6, t, { shirt: "#5F7FA6", pants: "#3F4656", hair: HAIR.brown, arms: "hold", smile: true });
    });
}

// s07: two candles on a rainy windowsill go out – two people die every second; outside, people with umbrellas
function sSterben(t, lt, S) {
  const out1 = S.w - S.s + 0.05, out2 = out1 + 0.45;
  scene3d(S, lt, { e0: [0.16, 1.16, 1.25], t0: [0, 1.0, -0.6], e1: [-0.04, 1.12, 0.85], t1: [0, 1.0, -0.6], fov: 50, hand: 0.4 },
    { haze: [20, 24, 36], fog: { near: 6, far: 40, max: 0.4 }, amb: 0.42, dif: 0.28, light: [0.2, 0.6, 0.8], shadowA: 0.1 }, ["#0A0E1A", "#141B2E", "#101420"], () => {
      face([[-3, 0, -0.9], [3, 0, -0.9], [3, 3, -0.9], [-3, 3, -0.9]], "#20222C", { ground: true, flat: true });
      const win = [[-0.85, 2.3, -0.89], [0.85, 2.3, -0.89], [0.85, 0.9, -0.89], [-0.85, 0.9, -0.89]];
      faceFn(win, () => { const a = projW(win[0]), b = projW(win[2]); if (!a || !b) return; const x0 = a[0], y0 = a[1], w = b[0] - a[0], h = b[1] - a[1];
        ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w, h); ctx.clip(); const g = ctx.createLinearGradient(0, y0, 0, y0 + h); g.addColorStop(0, "#16223A"); g.addColorStop(1, "#2A3450"); ctx.fillStyle = g; ctx.fillRect(x0, y0, w, h);
        for (let i = 0; i < 26; i++) { const x = x0 + rnd(i * 3) * w, y = y0 + (0.35 + rnd(i * 5) * 0.6) * h, r = 18 + rnd(i * 7) * 60; const gg = ctx.createRadialGradient(x, y, 0, x, y, r); gg.addColorStop(0, `rgba(${rnd(i) < 0.5 ? "255,200,120" : "150,180,255"},.28)`); gg.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = gg; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); }
        for (let i = 0; i < 4; i++) { const x = x0 + (((rnd(i * 9) + t * (0.05 + 0.03 * i) * (i % 2 ? 1 : -1)) % 1 + 1) % 1) * w, y = y0 + h * (0.95 - (i % 2) * 0.04), s = h * (0.11 + 0.02 * (i % 2));
          ctx.fillStyle = "rgba(8,10,18,.8)"; ctx.fillRect(x - s * 0.1, y - s * 0.75, s * 0.2, s * 0.75); circle(x, y - s * 0.85, s * 0.09); ctx.fill(); ctx.beginPath(); ctx.ellipse(x, y - s * 1.0, s * 0.32, s * 0.16, 0, Math.PI, 0); ctx.fill(); }
        for (let i = 0; i < 70; i++) { const x = x0 + rnd(i * 13) * w, y = y0 + ((rnd(i * 17) * 1.2 + t * (0.03 + rnd(i * 19) * 0.25)) % 1.2) * h; ctx.fillStyle = "rgba(210,225,245,.4)"; ctx.beginPath(); ctx.ellipse(x, y, 3 + rnd(i) * 4, 5 + rnd(i * 2) * 7, 0, 0, 7); ctx.fill(); }
        ctx.restore(); }, 0.01);
      box([0, 0.82, -0.75], 2.0, 0.08, 0.36, "#4A3E36", { shadow: false });
      for (const [x, o] of [[-0.18, out1], [0.18, out2]]) { cyl([x, 0.86, -0.72], 0.075, 0.03, "#B89A5A", 12, { shadow: false }); cyl([x, 0.89, -0.72], 0.05, 0.17, "#F2EAD8", 12, { shadow: false, top: "#E6DCC6" });
        const lit = lt < o, q0 = [x, 1.11, -0.72];
        OVER.push(() => { const q = projW(q0); if (!q) return; ctx.save();
          if (lit) { const fl = 1 + 0.08 * Math.sin(t * 23 + x * 9) + 0.05 * Math.sin(t * 37), r = Math.min(240, 0.3 * q[2]) * fl;
            const g = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], r); g.addColorStop(0, "rgba(255,190,110,.42)"); g.addColorStop(1, "rgba(255,170,90,0)"); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = g; ctx.fillRect(q[0] - r, q[1] - r, 2 * r, 2 * r);
            ctx.globalCompositeOperation = "source-over"; ctx.fillStyle = "rgba(255,226,150,1)"; ctx.beginPath(); ctx.ellipse(q[0], q[1] - 0.05 * q[2], 0.022 * q[2], 0.06 * q[2] * fl, 0, 0, 7); ctx.fill(); }
          else { const a = clamp(1 - (lt - o) / 1.4); for (let i = 0; i < 3; i++) { ctx.strokeStyle = `rgba(200,205,215,${a * 0.4})`; ctx.lineWidth = 3; ctx.beginPath();
            for (let j = 0; j < 14; j++) { const yy = q[1] - j * 0.03 * q[2] * (1 + (lt - o)), xx = q[0] + Math.sin(j * 0.6 + t * 3 + i) * 0.02 * q[2] * j * 0.3; j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); } }
          ctx.restore(); }); }
    });
}

// s08: time-lapse – a city grows out of the ground, day and night race past
const CITYG = (() => { const a = []; for (let gx = -6; gx <= 6; gx++) for (let gz = -9; gz <= 4; gz++) { const i = (gx + 20) * 41 + gz + 20; if (rnd(i) < 0.2) continue;
  a.push({ x: gx * 9, z: gz * 9, w: 5 + rnd(i * 3) * 2.5, h: 6 + rnd(i * 5) ** 2 * 28, t0: rnd(i * 7) * 2.4, col: ["#9AA3B5", "#B5A898", "#8C95A8", "#C2B8A6", "#7E8899"][i % 5], i }); } return a; })();
function sJahr(t, lt, S) {
  const day = 0.5 + 0.5 * Math.cos(lt * 3.6), sky = mixc("#0B1226", "#7FA8D8", day), hor = mixc("#2A3550", "#F3D2A8", day);
  scene3d(S, lt, { e0: [70, 95, 105], t0: [0, 0, -22], e1: [28, 78, 112], t1: [0, 4, -26], fov: 52, hand: 0.4, roll0: 0.06, roll1: -0.02 },
    { haze: [lerp(40, 205, day), lerp(48, 210, day), lerp(70, 220, day)], fog: { near: 60, far: 260, max: 0.55 }, amb: lerp(0.5, 0.8, day), dif: lerp(0.15, 0.32, day), light: [Math.cos(lt * 3.6 + 2), 0.7, 0.4], shadowA: 0.18 * day }, [sky, hor, "#3A4048"], () => {
      face([[-120, 0, -140], [-120, 0, 80], [120, 0, 80], [120, 0, -140]], mixh("#3A4430", "#6E7A52", day), { ground: true, flat: true });
      for (let i = -7; i <= 7; i++) { face([[i * 9 + 4.1, 0.02, -100], [i * 9 + 4.1, 0.02, 50], [i * 9 + 4.9, 0.02, 50], [i * 9 + 4.9, 0.02, -100]], "#2E3138", { ground: true, flat: true, bias: 1 });
        face([[-70, 0.02, i * 9 + 4.1], [70, 0.02, i * 9 + 4.1], [70, 0.02, i * 9 + 4.9], [-70, 0.02, i * 9 + 4.9]], "#2E3138", { ground: true, flat: true, bias: 1 }); }
      for (const B of CITYG) { const g = clamp((lt - B.t0 * 0.8) / 0.9); if (g <= 0) continue; const h = Math.max(0.5, B.h * eout(g)); box([B.x, 0, B.z], B.w, h, B.w, B.col, { cols: { top: "#5A6070" } });
        if (g < 1) { cyl([B.x + B.w * 0.6, 0, B.z], 0.15, h + 6, "#E8B23A", 4, { shadow: false }); box([B.x + B.w * 0.6 + 2, h + 6, B.z], 6, 0.3, 0.3, "#E8B23A", { shadow: false }); }
        else if (day < 0.45) for (let r = 0; r < Math.floor(h / 4); r++) if (rnd(B.i * 7 + r) < 0.7) face([[B.x - B.w / 2 + 0.6, r * 4 + 2, B.z + B.w / 2 + 0.03], [B.x + B.w / 2 - 0.6, r * 4 + 2, B.z + B.w / 2 + 0.03], [B.x + B.w / 2 - 0.6, r * 4 + 3, B.z + B.w / 2 + 0.03], [B.x - B.w / 2 + 0.6, r * 4 + 3, B.z + B.w / 2 + 0.03]], "#F2C46A", { flat: true, lum: 1.1, zs: -0.05 }); }
      OVER.push(() => { ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
        for (let i = -7; i <= 7; i++) for (const s of [0, 1]) { const ph = (t * 0.9 + rnd(i * 3 + s)) % 1, a = s ? [i * 9 + 4.5, 0.4, lerp(50, -100, ph)] : [lerp(-70, 70, ph), 0.4, i * 9 + 4.5], b = s ? [i * 9 + 4.5, 0.4, lerp(50, -100, ph) + 18] : [lerp(-70, 70, ph) - 18, 0.4, i * 9 + 4.5];
          const qa = projW(a), qb = projW(b); if (!qa || !qb) continue; ctx.strokeStyle = s ? "rgba(255,90,70,.6)" : "rgba(255,240,200,.6)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(qa[0], qa[1]); ctx.lineTo(qb[0], qb[1]); ctx.stroke(); }
        ctx.globalCompositeOperation = "source-over"; for (let i = 0; i < 360; i++) { const st = i % 15 - 7, s = i % 2, ph = (rnd(i * 7) + t * 0.12 * (s ? 1 : -1) + 1) % 1, side = i % 4 < 2 ? -0.7 : 0.7;
          const p = s ? [st * 9 + 4.5 + side, 0.3, lerp(45, -95, ph)] : [lerp(-65, 65, ph), 0.3, st * 9 + 4.5 + side], q = projW(p); if (!q) continue; ctx.fillStyle = CROWDCOL[i % CROWDCOL.length]; ctx.fillRect(q[0] - 1.5, q[1] - 4, 3, 4); }
        ctx.restore(); });
    });
}

// s09: bottleneck 1 – a dry wheat field at sunset, an old farmer holds up thin ears
const WHEAT = (() => { const a = []; for (let i = 0; i < 1700; i++) a.push({ x: (rnd(i * 3) - 0.5) * 40, z: -rnd(i * 5) * 46 + 6, h: 0.55 + rnd(i * 7) * 0.6, dry: rnd(i * 11) < 0.55 }); return a; })();
function sEssen(t, lt, S) {
  scene3d(S, lt, { e0: [2.4, 0.95, 7.2], t0: [0, 1.1, -2], e1: [1.1, 1.35, 3.0], t1: [0, 1.25, -1.5], fov: 50, hand: 1.1, roll0: 0.07, roll1: 0.0 },
    { haze: [240, 160, 100], fog: { near: 10, far: 70, max: 0.65 }, amb: 0.7, dif: 0.45, light: [-0.6, 0.35, -0.7], shadowA: 0.18 },
    ["#3A2C48", "#F59A54", "#8A6438", { mid: "#C2665A", sun: [-0.5, 0.06, -1], sunR: 640, sunCore: 1 }], () => {
      face([[-60, 0, -80], [-60, 0, 20], [60, 0, 20], [60, 0, -80]], "#8E6A3E", { ground: true, flat: true });
      for (let i = 0; i < 26; i++) { const x = (rnd(i * 3) - 0.5) * 30, z = -rnd(i * 5) * 30 + 4, l = 1 + rnd(i * 7) * 2.5, a = rnd(i * 9) * 3;
        face([[x, 0.01, z], [x + Math.cos(a) * l, 0.01, z + Math.sin(a) * l], [x + Math.cos(a) * l + 0.05, 0.01, z + Math.sin(a) * l + 0.05], [x + 0.05, 0.01, z + 0.05]], "#5E4428", { ground: true, flat: true, bias: 1, both: true }); }
      for (const Wt of WHEAT) { const sw = Math.sin(t * 2.2 + Wt.x * 0.3) * 0.08; face([[Wt.x - 0.05, 0, Wt.z], [Wt.x + 0.05, 0, Wt.z], [Wt.x + sw, Wt.h, Wt.z]], Wt.dry ? "#B8955A" : "#D9B562", { both: true }); }
      human([0.2, 0, -1.4], 0.5, t, { shirt: "#7A8E5A", pants: "#4A4036", hair: HAIR.grey, arms: ["down", "hold"], look: 0.3, old: true, skin: SK.b });
      for (let i = 0; i < 3; i++) face([[0.62 + i * 0.07, 0.9, -1.05], [0.67 + i * 0.07, 0.9, -1.05], [0.7 + i * 0.09, 1.3, -0.95]], "#B8955A", { both: true });
      for (const [x, z, k] of [[-6, -14, 2], [5, -18, 5], [-11, -24, 8]]) person3d([x, 0, z], 0.4 + k, t, k, { arms: "hold", noShadow: true });
    });
}

// s10: 645 million people go hungry – an endless queue at a food truck in the rain
function sHunger(t, lt, S) {
  scene3d(S, lt, { e0: [1.9, 1.65, -9.0], t0: [0.1, 1.25, 6], e1: [2.5, 2.5, -11.2], t1: [0, 1.0, 14], fov: 52, hand: 1, roll0: -0.04, roll1: 0.03 },
    { haze: [112, 124, 140], fog: { near: 8, far: 55, max: 0.8 }, amb: 0.62, dif: 0.22, light: [0.3, 0.9, -0.3], shadowA: 0.06 }, ["#3E4858", "#8A96A8", "#4A505A"], () => {
      face([[-40, 0, -40], [-40, 0, 80], [40, 0, 80], [40, 0, -40]], "#3A4049", { ground: true, flat: true });
      for (let i = 0; i < 14; i++) disc([(rnd(i * 3) - 0.5) * 8, 0, -6 + rnd(i * 5) * 40], 0.5 + rnd(i * 7) * 1.4, "#58627A", 0.01, 12, 1);
      for (let i = 0; i < 8; i++) box([-9 - rnd(i) * 4, 0, 10 + i * 9], 6, 8 + rnd(i * 3) * 10, 7, "#5A6070", { shadow: false });
      box([-2.2, 0, -8], 2.6, 2.8, 6, "#E6E2D8", { shadow: false, cols: { top: "#CFCAC0" } }); box([-2.2, 0, -11.6], 2.4, 2.0, 1.4, "#C9473B", { shadow: false });
      face([[-0.89, 1.3, -6.0], [-0.89, 1.3, -9.6], [-0.89, 2.3, -9.6], [-0.89, 2.3, -6.0]], "#3A2E24", { flat: true, zs: -0.02 });
      face([[-0.88, 2.35, -5.8], [-0.88, 2.35, -9.8], [-0.88, 2.55, -9.8], [-0.88, 2.55, -5.8]], "#E8B23A", { flat: true, zs: -0.03 });
      OVER.push(() => { const q = projW([-0.7, 1.8, -7.8]); if (!q) return; const r = Math.min(700, 2.4 * q[2]); const g = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], r); g.addColorStop(0, "rgba(255,210,140,.45)"); g.addColorStop(1, "rgba(255,200,130,0)"); ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = g; ctx.fillRect(q[0] - r, q[1] - r, 2 * r, 2 * r); ctx.restore(); });
      human([-1.5, 0.15, -7.6], -Math.PI / 2, t, { shirt: "#E8B23A", pants: "#3A3E4A", hair: HAIR.black, arms: "hold", smile: true, noShadow: true, noLegs: true });
      for (let i = 0; i < 46; i++) { const z = -6.4 + i * 1.0, x = 0.3 + Math.sin(i * 0.7) * 0.25;
        crowdPerson([x, 0, z], Math.PI + (rnd(i) - 0.5) * 0.5, t, i * 5 + 2, { arms: i % 3 ? "hold" : "down", near: 13, back: false }); }
    });
}

// s11: behind a supermarket at night – one of five crates of food goes into the dumpster
const FOODC = ["#C98A3E", "#C9473B", "#E8C34A", "#6AA84C", "#E07A3A"];
function crate(pos, ry, k) { const L = (x, y, z) => xf([x, y, z], pos, ry); box(pos, 0.7, 0.32, 0.5, "#8A6A44", { ry, shadow: false });
  for (let i = 0; i < 6; i++) blob(L(-0.22 + (i % 3) * 0.22, 0.38, -0.1 + Math.floor(i / 3) * 0.2), 0.1, FOODC[(k + i) % 5], 5); }
function sMuell(t, lt, S) {
  const kt = KEYT(S), tip = clamp((lt - kt - 0.05) / 0.55), wp = [3.4, 0, -0.7];
  scene3d(S, lt, { e0: [4.6, 2.3, 6.6], t0: [1.9, 0.85, -1.2], e1: [3.6, 2.0, 5.4], t1: [1.6, 0.9, -1.4], fov: 54, hand: 0.9, roll0: 0.05, roll1: -0.03 },
    { haze: [60, 46, 40], fog: { near: 10, far: 60, max: 0.5 }, amb: 0.64, dif: 0.45, light: [0.4, 0.8, 0.5], shadowA: 0.2 }, ["#120E14", "#2A1E1E", "#2A2626"], () => {
      face([[-20, 0, -3.2], [-20, 0, 10], [20, 0, 10], [20, 0, -3.2]], "#34302E", { ground: true, flat: true });
      face([[-12, 0, -3.2], [12, 0, -3.2], [12, 6, -3.2], [-12, 6, -3.2]], "#5A4A42", { ground: true, both: true });
      for (let r = 1; r < 14; r++) face([[-12, r * 0.42, -3.19], [12, r * 0.42, -3.19], [12, r * 0.42 + 0.03, -3.19], [-12, r * 0.42 + 0.03, -3.19]], "#4A3C36", { ground: true, both: true, flat: true, bias: 1 });
      face([[2.2, 0, -3.18], [3.6, 0, -3.18], [3.6, 2.3, -3.18], [2.2, 2.3, -3.18]], "#3A4450", { ground: true, both: true, bias: 2 });
      lamp(-3.2, -2.9, t);
      box([-1.1, 0, -2.2], 2.2, 1.3, 1.4, "#2E6A4A", { cols: { top: "#245A3E" } });
      for (let i = 0; i < 22; i++) blob([-1.95 + rnd(i * 3) * 1.7, 1.33 + rnd(i * 5) * 0.22, -2.75 + rnd(i * 7) * 1.1], 0.1 + rnd(i) * 0.07, FOODC[i % 5], 5);
      const CR = [[1.0, 0, -1.2], [1.75, 0, -1.2], [2.5, 0, -1.2], [1.375, 0.32, -1.2], [2.125, 0.32, -1.2]];
      for (let i = 0; i < 5; i++) { if (i === 4 && tip > 0) continue; crate(CR[i], 0, i); }
      if (tip > 0) { const e = eout(tip), p = v3.add(v3.lerp(CR[4], [-1.1, 1.45, -2.2], e), [0, Math.sin(e * Math.PI) * 1.1, 0]); crate(p, tip * 2.4, 4);
        if (tip > 0.65) for (let i = 0; i < 6; i++) { const f = clamp((tip - 0.65) / 0.35); blob([-1.4 + i * 0.12, 1.75 - f * 0.3 - i * 0.03, -2.2 + Math.sin(i) * 0.2], 0.1, FOODC[(4 + i) % 5], 5); } }
      else if (lt > kt - 0.4) OVER.push(() => { const q = projW([2.125, 0.6, -1.2]); if (q) { ctx.strokeStyle = YE; ctx.lineWidth = 5; circle(q[0], q[1], 0.55 * q[2]); ctx.stroke(); } });
      human(wp, faceTo(wp, [-1.1, 0, -2.2]), t, { shirt: "#3E6FB0", pants: "#2E3238", hair: HAIR.brown, arms: tip > 0 && tip < 0.7 ? "up" : "down", skin: SK.c });
      human([0.5, 0, -2.75], faceTo([0.5, 0, -2.75], [-1.1, 0, -2.2]), t, { shirt: "#3E6FB0", pants: "#2E3238", hair: HAIR.black, hairStyle: "short", arms: "hold", skin: SK.a });
      box(xf([0, 0.85, 0.42], [0.5, 0, -2.75], faceTo([0.5, 0, -2.75], [-1.1, 0, -2.2])), 0.6, 0.28, 0.42, "#8A6A44", { ry: faceTo([0.5, 0, -2.75], [-1.1, 0, -2.2]), shadow: false });
    });
}

// s12: bottleneck 2 – a drop falls from a tap into the basin, the camera follows it under water
function sWasser(t, lt, S) {
  const imp = 0.95;
  if (lt < imp) scene3d(S, lt, { e0: [0.6, 0.85, 1.25], t0: [0, 0.56, -0.1], e1: [0.4, 0.62, 0.85], t1: [0, 0.42, 0], fov: 46, hand: 0.3, d: imp },
    { haze: [30, 40, 50], fog: { near: 5, far: 30, max: 0.3 }, amb: 0.6, dif: 0.5, light: [-0.4, 0.8, 0.6], shadowA: 0.1 }, ["#141C26", "#26364A", "#1A222C"], () => {
      face([[-2, 0, -2], [-2, 0, 2], [2, 0, 2], [2, 0, -2]], "#2A3440", { ground: true, flat: true });
      face([[-2, 0, -0.45], [2, 0, -0.45], [2, 2, -0.45], [-2, 2, -0.45]], "#3E4A58", { ground: true, both: true, bias: 1 });
      cyl([0, 0, 0], 0.32, 0.22, "#8A949E", 16, { shadow: false, top: "#2E6F8E" });
      cyl([0, 0.22, -0.3], 0.03, 0.5, "#B8C2CC", 8, { shadow: false }); box([0, 0.72, -0.14], 0.06, 0.06, 0.32, "#B8C2CC", { shadow: false });
      const dp = lt < 0.25 ? [0, 0.68 - 0.008 * Math.sin(lt * 30), 0.02] : [0, 0.68 - ((lt - 0.25) / (imp - 0.25)) ** 2 * 0.46, 0.02];
      OVER.push(() => { const q = projW(dp); if (!q) return; const r = 0.022 * q[2]; ctx.fillStyle = "rgba(190,235,255,.95)"; ctx.beginPath(); ctx.moveTo(q[0], q[1] - r * 2.2); ctx.quadraticCurveTo(q[0] + r * 1.1, q[1] - r * 0.2, q[0], q[1] + r); ctx.quadraticCurveTo(q[0] - r * 1.1, q[1] - r * 0.2, q[0], q[1] - r * 2.2); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,.9)"; circle(q[0] - r * 0.3, q[1] - r * 0.2, r * 0.25); ctx.fill(); });
      for (let i = 0; i < 3; i++) { const r = ((lt * 0.6 + i * 0.33) % 1) * 0.28; line3d(Array.from({ length: 17 }, (_, j) => [Math.cos(j / 16 * 6.283) * r, 0.225, Math.sin(j / 16 * 6.283) * r]), `rgba(200,235,250,${0.5 * (1 - r / 0.28)})`, 0.004); }
    });
  else {   // under water: light shafts, the drop sinks, bubbles rise, a child's hand reaches in from above
    const u = lt - imp; ctx.save(); const g = ctx.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, "#3FA3B8"); g.addColorStop(0.35, "#1C6E82"); g.addColorStop(1, "#06222E"); ctx.fillStyle = g; ctx.fillRect(-200, -200, 1480, 2320);
    ctx.globalCompositeOperation = "lighter"; for (let i = 0; i < 7; i++) { const x = 140 + i * 150 + Math.sin(t * 0.7 + i) * 40; const gr = ctx.createLinearGradient(x, 0, x + 120, 1700); gr.addColorStop(0, "rgba(180,240,255,.16)"); gr.addColorStop(1, "rgba(180,240,255,0)"); ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(x - 30, -50); ctx.lineTo(x + 60, -50); ctx.lineTo(x + 260, 1800); ctx.lineTo(x + 100, 1800); ctx.fill(); }
    ctx.globalCompositeOperation = "source-over"; const sy = 820 - u * 260; ctx.fillStyle = "rgba(200,245,255,.35)"; ctx.fillRect(-200, sy - 6, 1480, 12);
    for (let i = 0; i < 3; i++) { ctx.strokeStyle = `rgba(220,250,255,${Math.max(0, 0.5 - u * 0.3)})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(540, sy, 60 + u * 500 + i * 70, 14 + u * 40, 0, 0, 7); ctx.stroke(); }
        ctx.fillStyle = "rgba(190,240,255,.9)"; ctx.beginPath(); ctx.ellipse(540, sy + 140 + u * 700, 34, 46, 0, 0, 7); ctx.fill(); bubblesFX(t, 46); ctx.restore();
  }
}

// s13: one in four has no safe drinking water – three at the village pump, the fourth walks to the muddy pond
function sTrink(t, lt, S) {
  const kt = KEYT(S), walk = clamp((lt - kt + 0.3) / 2.6), a0 = [1.2, 0, 0.6], a1 = [5.2, 0, -3.0], wp = v3.lerp(a0, a1, walk), ry = faceTo(a0, a1);
  scene3d(S, lt, { e0: [-3.4, 2.3, 6.6], t0: [1.2, 0.9, -0.6], e1: [-0.6, 2.0, 7.4], t1: [3.0, 0.8, -1.6], fov: 52, hand: 0.8, roll0: 0.03, roll1: -0.03 },
    { haze: [246, 226, 190], fog: { near: 14, far: 90, max: 0.7 }, amb: 0.8, dif: 0.4, light: [-0.3, 0.95, 0.2], shadowA: 0.22, shadow: "#5A3E24" }, ["#9EC1DA", "#F2E2C2", "#D9B886", { sun: [0.2, 0.9, -0.3], sunR: 300 }], () => {
      face([[-60, 0, -70], [-60, 0, 30], [60, 0, 30], [60, 0, -70]], "#D2AE76", { ground: true, flat: true });
      disc([5.8, 0, -3.6], 1.7, "#6E5A3C", 0.01, 18, 1); disc([5.8, 0, -3.6], 1.3, "#7A6A48", 0.02, 16, 2);
      for (const [x, z, r] of [[-6, -6, 0.2], [-1.5, -9, -0.1], [4, -11, 0.3], [9, -7, -0.4], [-10, -2, 0.5]]) { box([x, 0, z], 3, 2.2, 3, "#C49A6A", { ry: r, cols: { top: "#A87E52" } }); cone([x, 2.2, z], 2.6, 1.6, "#8A6A3E", 6); }
      cyl([0, 0, -0.5], 0.25, 0.25, "#8A8E94", 8); cyl([0, 0.25, -0.5], 0.08, 1.0, "#5A6068", 6, { shadow: false }); box([0, 1.15, -0.25], 0.08, 0.08, 0.5, "#5A6068", { shadow: false });
      OVER.push(() => { const a = projW([0, 1.12, 0.0]), b = projW([0, 0.32, 0.0]); if (!a || !b) return; ctx.strokeStyle = "rgba(190,230,250,.75)"; ctx.lineWidth = Math.max(2, 0.03 * a[2]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0] + Math.sin(t * 20) * 2, b[1]); ctx.stroke(); });
      person3d([-0.9, 0, 0.1], faceTo([-0.9, 0, 0.1], [0, 0, -0.3]), t, 21, { arms: "hold" }); person3d([0.8, 0, 0.3], faceTo([0.8, 0, 0.3], [0, 0, -0.3]), t, 34, { arms: "hold" });
      person3d([-0.2, 0, 1.0], Math.PI, t, 47, { arms: ["down", "hold"] }); human([-2.4, 0, -1.6], 0.8, t, { kid: true, shirt: "#C9473B", pants: "#3A4A6A", hair: HAIR.black, skin: SK.c, arms: "wave", smile: true });
      cyl([-0.2, 0, 0.55], 0.16, 0.32, "#3E6FB0", 8); cyl([-0.9, 0, -0.35], 0.16, 0.32, "#C9473B", 8);
      human(wp, ry, t, { shirt: "#E07A3A", pants: "#5A3E5A", skin: SK.c, hair: HAIR.black, hairStyle: "long", walk: walk > 0 && walk < 1, arms: "down" });
      box(v3.add(wp, rotY([0.28, 0.42, 0.0], ry)), 0.26, 0.32, 0.16, "#E8B23A", { ry, shadow: false });
      if (lt > kt - 0.1) OVER.push(() => { const q = projW([wp[0], 0.03, wp[2]]); if (!q) return; ctx.strokeStyle = YE; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(q[0], q[1], 0.7 * q[2], 0.22 * q[2], 0, 0, 7); ctx.stroke(); });
    });
}

// s14/s15/s23: the planet from space
function space(S, lt, A, build) { scene3d(S, lt, A, { haze: [0, 0, 0], fog: { near: 1e4, far: 1e5, max: 0 }, amb: 0.42, dif: 0.75, light: [-0.8, 0.3, 0.6], shadowA: 0 },
  ["#000004", "#04060E", "#000004", { stars: 1, sun: [-1, 0.25, 0.4], sunR: 700, sunCol: "255,236,200", sunCore: 1 }], build); }
function sErde(t, lt, S) { space(S, lt, { e0: [0, 2, 19], t0: [0, -1.5, 0], e1: [3, 4, 28], t1: [0, -1.5, 0], fov: 50, hand: 0.3, roll0: -0.12, roll1: -0.04 }, () => globe([0, 0, 0], 5, 40 + t * 9)); }
function sErden(t, lt, S) {
  const g = clamp((lt - 0.25) / 0.6);
  space(S, lt, { e0: [5.75, 3, 34], t0: [5.75, -2.4, 0], e1: [5.75, 2, 39], t1: [5.75, -2.4, 0], fov: 56, hand: 0.3, roll0: -0.05, roll1: 0.02 }, () => {
    globe([0, 0, 0], 5, 40 + t * 9); if (g > 0) globe([11.5, 0, 0], 5 * eout(g), 40 + t * 9, { part: 0.7, ghost: 0.55 });
    label3d([0, 0, 5.4], "1 ERDE", 0.8, WH, ba(0.8)); if (g > 0.5) label3d([11.5, 0, 5.4], "+ 0,7", 0.8, YE, ba(0.8));
  });
}

// s16: Earth Overshoot Day – the forest falls tree by tree, the sky turns red on "30. Juli"
const FOREST = (() => { const a = []; for (let i = 0; i < 42; i++) a.push({ x: (rnd(i * 3) - 0.5) * 34, z: -2 - rnd(i * 5) * 34, k: i, ord: rnd(i * 7), pine: rnd(i * 9) < 0.55 }); return a; })();
function sJuli(t, lt, S) {
  const kt = KEYT(S), prog = clamp(lt / (kt + 0.1)), red = clamp((lt - kt) / 0.5);
  scene3d(S, lt, { e0: [-6, 2.2, 9], t0: [0, 2.2, -8], e1: [5, 4.5, 11], t1: [0, 1.2, -10], fov: 55, hand: 0.8, roll0: 0.04, roll1: -0.05 },
    { haze: [lerp(200, 230, red), lerp(170, 110, red), lerp(140, 90, red)], fog: { near: 10, far: 80, max: 0.6 }, amb: 0.72, dif: 0.38, light: [-0.7, 0.45, -0.5], shadowA: 0.16 },
    [mixc("#3A4A6A", "#3A1A22", red), mixc("#F0B482", "#E0563A", red), "#4A5A34", { sun: [-0.6, 0.08, -1], sunR: 520, sunCol: red > 0.5 ? "255,140,90" : "255,210,150", sunCore: 0.8 }], () => {
      face([[-60, 0, -80], [-60, 0, 30], [60, 0, 30], [60, 0, -80]], mixh("#4E6236", "#5A4A32", prog), { ground: true, flat: true });
      for (const F of FOREST) { const fall = clamp((prog - F.ord * 0.92) / 0.12); tree([F.x, 0, F.z], t, { k: F.k, pine: F.pine, fall, dir: 0.3 + F.ord * 2, h: 6.5 });
        if (fall > 0 && fall < 1) OVER.push(() => { const q = projW([F.x, 0.3, F.z]); if (!q) return; const r = (0.8 + fall * 2.4) * q[2], g = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], r); g.addColorStop(0, `rgba(200,180,150,${0.45 * (1 - fall)})`); g.addColorStop(1, "rgba(200,180,150,0)"); ctx.fillStyle = g; ctx.fillRect(q[0] - r, q[1] - r, 2 * r, 2 * r); });
        if (fall >= 1) cyl([F.x, 0, F.z], 0.22, 0.35, "#A8865A", 6, { shadow: false }); }
      human([1.5, 0, 2.2], Math.PI * 0.9, t, { shirt: "#C9473B", pants: "#3A3E4A", hair: HAIR.brown, arms: red > 0 ? "up" : "hold", look: -0.3 });
      human([-2.4, 0, 0.8], Math.PI * 1.1, t, { kid: true, shirt: "#3E6FB0", pants: "#3A4A6A", hair: HAIR.blond, arms: "down" });
    });
}

// s17–s19: night square with a giant screen showing the UN projection; the crowd grows, freezes, thins out
const POP = [[1950, 2.5], [1960, 3.02], [1970, 3.69], [1980, 4.44], [1990, 5.31], [2000, 6.15], [2010, 6.99], [2020, 7.84], [2024, 8.16], [2030, 8.55], [2040, 9.19], [2050, 9.66],
  [2060, 9.98], [2070, 10.18], [2080, 10.29], [2084, 10.3], [2090, 10.28], [2100, 10.18]];
function popAt(y) { for (let i = 1; i < POP.length; i++) if (y <= POP[i][0]) { const [a, pa] = POP[i - 1], [b, pb] = POP[i]; return lerp(pa, pb, (y - a) / (b - a)); } return POP[POP.length - 1][1]; }
function chartDraw(o) {   // drawn into a 1600×900 box on the screen: o.until (year), o.peak (s since the peak), o.down (0..1 zoom on the peak), o.q (question mark 0..1)
  ctx.fillStyle = "#06090F"; ctx.fillRect(0, 0, 1600, 900); ctx.fillStyle = "rgba(255,255,255,.035)"; for (let y = 0; y < 900; y += 6) ctx.fillRect(0, y, 1600, 2);
  const y0 = lerp(1950, 2040, o.down), p0 = lerp(2, 9.6, o.down), p1 = lerp(11, 10.45, o.down);
  const X = (y) => 140 + (y - y0) / (2100 - y0) * 1360, Y = (p) => 790 - (p - p0) / (p1 - p0) * 690;
  ctx.strokeStyle = "rgba(245,241,230,.35)"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(140, 60); ctx.lineTo(140, 790); ctx.lineTo(1520, 790); ctx.stroke();
  ctx.font = MS(46, 800); ctx.fillStyle = "rgba(245,241,230,.65)"; ctx.textAlign = "center"; for (const y of (o.down > 0.5 ? [2050, 2084, 2100] : [1950, 2024, 2084])) ctx.fillText(String(y), X(y), 858);
  ctx.lineWidth = 14; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.globalAlpha = 1 - o.q * 0.7;
  const seg = (a, b, dash) => { ctx.setLineDash(dash ? [28, 24] : []); ctx.strokeStyle = YE; ctx.beginPath(); let f = true; for (let y = Math.max(a, y0); y <= b + 0.01; y += 0.5) { const x = X(y), yy = Y(popAt(y)); f ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); f = false; } ctx.stroke(); ctx.setLineDash([]); };
  seg(1950, Math.min(o.until, 2024), false); if (o.until > 2024) seg(2024, Math.min(o.until, 2100), true);
  if (o.until > 2024 && o.down < 0.5) { ctx.fillStyle = WH; circle(X(2024), Y(8.16), 18); ctx.fill(); ctx.font = MS(50, 800); ctx.textAlign = "left"; ctx.fillText("heute: 8,2 Mrd.", X(2024) + 32, Y(8.16) + 54); }
  if (o.peak > 0) { ctx.strokeStyle = YE; ctx.lineWidth = 9; circle(X(2084), Y(10.3), 26 + 16 * Math.abs(Math.sin(o.peak * 6))); ctx.stroke(); ctx.fillStyle = YE; ctx.font = MS(70, 900); ctx.textAlign = "center"; ctx.fillText("10,3 Mrd.", X(2084) - 40, Y(10.3) - 64); }
  if (o.down > 0.3) { ctx.fillStyle = YE; ctx.globalAlpha = clamp((o.down - 0.3) / 0.3); const x = X(2095), y = Y(popAt(2095)) + 70; ctx.beginPath(); ctx.moveTo(x - 44, y); ctx.lineTo(x + 44, y); ctx.lineTo(x, y + 76); ctx.fill(); }
  ctx.globalAlpha = 1; if (o.q > 0) { ctx.fillStyle = `rgba(245,241,230,${o.q})`; ctx.font = MS(560, 900); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("?", 800, 470); ctx.textBaseline = "alphabetic"; }
}
function screenSquare(t, lt, S, A, o) {
  scene3d(S, lt, A, NIGHT, NIGHTSKY, () => {
    plaza(t, { lit: o.lit ?? 1 });
    box([0, 0, -40], 30, 3, 2, "#1E222A", { shadow: false }); box([0, 3, -40.6], 28.8, 16.4, 0.8, "#15181E", { shadow: false });
    decal([-14, 18.9, -40.18], [14, 18.9, -40.18], [-14, 3.15, -40.18], 1600, 900, () => chartDraw(o.chart), -0.2);
    OVER.push(() => { const q = projW([0, 11, -39]); if (!q) return; const r = 30 * q[2]; const g = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], r); g.addColorStop(0, "rgba(255,210,120,.10)"); g.addColorStop(1, "rgba(255,210,120,0)"); ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = g; ctx.fillRect(q[0] - r, q[1] - r, 2 * r, 2 * r); ctx.restore(); });
    const n = o.n ?? 900; for (let i = 0; i < n; i++) { const P = PLAZAP[i], al = o.alpha ? o.alpha(P) : 1; if (al <= 0.02) continue;
      crowdPerson(P.p, Math.PI + (rnd(i * 5) - 0.5) * 0.6, o.freeze ?? t, P.k, { back: true, walk: false, a: al, near: 8, arms: i % 9 === 0 ? "up" : undefined }); }
  });
}
function sKurve(t, lt, S) {
  const kt = KEYT(S), yr = lerp(1950, 2100, clamp(lt / (kt + 0.15)) ** 0.9), peak = lt > kt ? lt - kt : 0;
  screenSquare(t, lt, S, { e0: [0, 1.7, 14], t0: [0, 9.5, -40], e1: [0, 10, 34], t1: [0, 9.5, -40], fov: 50, hand: 0.8, roll0: 0.03, roll1: -0.02 }, { chart: { until: yr, peak, down: 0, q: 0 }, n: Math.floor(lerp(260, 900, clamp(lt / kt))) });
}
function sFrage(t, lt, S) {   // the world freezes: rain, people, everything – only the camera keeps moving
  screenSquare(S.s, lt, S, { e0: [-6, 3.5, 22], t0: [0, 9.5, -40], e1: [3, 5, 12], t1: [0, 10, -40], fov: 50, hand: 0.2, roll0: -0.04, roll1: 0.04 }, { chart: { until: 2100, peak: 0, down: 0, q: clamp((lt - 0.4) / 0.5) }, freeze: S.s });
}
function sSchrumpf(t, lt, S) {
  const d = clamp((lt - 0.05) / 0.9), gone = clamp((lt - 0.2) / 1.2);
  screenSquare(t, lt, S, { e0: [3, 5, 12], t0: [0, 10, -40], e1: [0, 4, 18], t1: [0, 9, -40], fov: 50, hand: 0.6 }, { chart: { until: 2100, peak: 0, down: d, q: 0 }, alpha: (P) => (P.d < gone * 0.16 ? 1 - clamp((gone * 0.16 - P.d) / 0.04) : 1) });
}

// s20: a family in the park – today 2.3 children (the 0.3 is a ghost child), in 1990 3.3 (sepia)
function family(t, n, mx, o = {}) {
  human([mx, 0, 0.2], -Math.PI / 2, t, { shirt: o.mom || "#C94F8A", pants: "#3A3E4A", hair: HAIR.brown, hairStyle: "long", walk: true, arms: ["down", "hold"], smile: true });
  for (let i = 0; i < n; i++) human([mx - 0.85 - i * 0.8, 0, 0.45 + (i % 2) * 0.2], -Math.PI / 2, t, { kid: true, shirt: CROWDCOL[(i * 3 + 2) % CROWDCOL.length], pants: "#3A4A6A", hair: HAIRS[i % 4], walk: true, ph: i * 2, smile: true });
  GALPHA = 0.32; human([mx - 0.85 - n * 0.8, 0, 0.5], -Math.PI / 2, t, { kid: true, s: 0.9, shirt: "#FFC83D", pants: "#FFC83D", skin: "#FFE6A0", hair: "#FFD460", walk: true, ph: 5, noShadow: true }); GALPHA = 1;
}
function sKinder(t, lt, S) {
  const bt = S.b - S.s, past = lt >= bt - 0.05, lt2 = past ? lt - bt : lt, mx = past ? -0.6 + lt2 * 0.9 : 0.2 + lt * 0.9;
  const A = past ? { e0: [-1.4, 1.35, 8.0], t0: [-1.9, 0.85, 0], e1: [0.8, 1.45, 8.2], t1: [0.3, 0.85, 0], d: Math.max(0.5, S.e - S.b) } : { e0: [-1.0, 1.3, 7.8], t0: [-1.2, 0.85, 0], e1: [1.8, 1.4, 8.0], t1: [1.7, 0.85, 0], d: Math.max(0.5, bt) };
  scene3d(S, lt2, { ...A, fov: 56, hand: 0.7 }, { haze: [236, 222, 196], fog: { near: 12, far: 70, max: 0.6 }, amb: 0.8, dif: 0.38, light: [-0.6, 0.6, 0.5], shadowA: 0.2 }, ["#7FAED6", "#F4E2C4", "#7FA05A", { sun: [-0.7, 0.3, -0.6], sunR: 380 }], () => {
    face([[-60, 0, -60], [-60, 0, 20], [60, 0, 20], [60, 0, -60]], "#7FA05A", { ground: true, flat: true }); face([[-60, 0.01, -0.6], [60, 0.01, -0.6], [60, 0.01, 1.4], [-60, 0.01, 1.4]], "#D8C49A", { ground: true, flat: true, bias: 1 });
    for (let i = 0; i < 9; i++) tree([-14 + i * 4.2 + rnd(i) * 1.5, 0, -4.5 - rnd(i * 3) * 4], t, { k: i, h: 5.5 }); box([4.5, 0, -1.6], 1.8, 0.45, 0.5, "#8A6A44");
    for (const [x, z, k] of [[-7, -7, 11], [6, -9, 12], [10, -5, 13]]) person3d([x, 0, z], 0.3, t, k, { noShadow: true });
    if (!past) family(t, 2, mx); else family(t, 3, mx, { mom: "#3E8A9A" });
    label3d([mx - (past ? 1.7 : 1.3), 2.15, 0.4], past ? "1990: 3,3" : "heute: 2,3", 0.3, YE, ba(0.85));
  });
  if (past) { const a = clamp((lt - bt + 0.05) / 0.2); ctx.save(); ctx.globalCompositeOperation = "saturation"; ctx.fillStyle = `rgba(128,128,128,${0.85 * a})`; ctx.fillRect(-300, -300, 1680, 2520);
    ctx.globalCompositeOperation = "multiply"; ctx.fillStyle = `rgba(226,196,150,${0.55 * a})`; ctx.fillRect(-300, -300, 1680, 2520); ctx.restore(); }
}

// s21: back over the island – the number itself is not the problem (it gets struck through)
function sZahl(t, lt, S) {
  const kt = KEYT(S), st = clamp((lt - kt - 0.05) / 0.3);
  scene3d(S, lt, { e0: [30, 70, 60], t0: [0, 0, -6], e1: [-24, 60, 66], t1: [0, 0, -6], fov: 50, hand: 0.4, roll0: 0.05, roll1: -0.03 }, DUSK, DUSKSKY, () => {
    island(t, { land: 1 }); label3d([0, 6, 2], "10.300.000.000", 3.6, WH, ba(0.75));
    if (st > 0) OVER.push(() => { const q = projW([0, 6, 2]); if (!q) return; const fs = 3.6 * q[2]; ctx.font = "800 " + fs + "px Montserrat"; const w = ctx.measureText("10.300.000.000").width / 2 + fs * 0.1;
      ctx.strokeStyle = YE; ctx.lineWidth = fs * 0.14; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(q[0] - w, q[1] + fs * 0.3); ctx.lineTo(q[0] - w + 2 * w * eout(st), q[1] + fs * 0.3 - fs * 0.6 * eout(st)); ctx.stroke(); });
  });
}

// s22: one long table – how we consume and share: the food is passed along until every plate has something
const SEATS = (() => { const a = []; for (let i = 0; i < 26; i++) for (const s of [-1, 1]) a.push({ z: -0.8 - i * 0.8, s, k: i * 2 + (s > 0 ? 1 : 0) }); return a; })();
function sTeilen(t, lt, S) {
  const vt = S.v - S.s, kt = KEYT(S), share = clamp((lt - kt + 0.15) / 1.2);
  scene3d(S, lt, { e0: [0, 2.7, 3.6], t0: [0, 0.75, -8], e1: [0, 3.1, -0.6], t1: [0, 0.7, -16], fov: 54, hand: 0.6, roll0: -0.03, roll1: 0.03 },
    { haze: [60, 50, 70], fog: { near: 10, far: 50, max: 0.7 }, amb: 0.68, dif: 0.3, light: [0.3, 0.9, 0.3], shadowA: 0.16 }, ["#140F22", "#4A3A5A", "#2A2A30"], () => {
      face([[-40, 0, -60], [-40, 0, 20], [40, 0, 20], [40, 0, -60]], "#3A4A34", { ground: true, flat: true });
      boxSeg([0, 0, -11], 1.3, 0.05, 22, "#F2ECE2", { y0: 0.72, shadow: false }, 1.6); boxSeg([0, 0, -11], 1.32, 0.3, 22.02, "#E4DCCE", { y0: 0.44, shadow: false }, 1.6);
      for (const P of SEATS) { const d = Math.abs(P.z - CAM.e[2]), ry = P.s < 0 ? -Math.PI / 2 : Math.PI / 2; chair(P.s * 1.0, P.z, ry, d < 10);
        if (d < 12) person3d([P.s * 1.0, 0, P.z], ry, t, P.k, { sit: 0.45, arms: "table", noShadow: true, smile: share > 0.3 }); else mini([P.s * 0.95, 0, P.z], P.k, { h: 1.25 });
        const full = P.z > -2.5 || share > clamp((-P.z - 2.5) / 18); cyl([P.s * 0.42, 0, P.z], 0.16, 0.02, "#FFFFFF", 10, { y0: 0.77, shadow: false });
        if (full) blob([P.s * 0.42, 0.84, P.z], 0.09, FOODC[P.k % 5], 5); }
      for (let i = 0; i < 7; i++) blob([(i % 2 ? 0.15 : -0.15), 0.86 + Math.floor(i / 2) * 0.08, -1.2 - (i % 3) * 0.2], 0.11, FOODC[i % 5], 5);
      if (lt > vt - 0.05 && share < 0.9) OVER.push(() => { const q = projW([0, 0.95, -1.4]); if (!q) return; ctx.strokeStyle = `rgba(255,200,61,${1 - share})`; ctx.lineWidth = 5; circle(q[0], q[1], 0.5 * q[2]); ctx.stroke(); });
      OVER.push(() => { ctx.save(); ctx.globalCompositeOperation = "lighter"; for (let i = 0; i < 16; i++) { const q = projW([(i % 2 ? 1 : -1) * 2.2, 3.2, -1 - i * 1.6]); if (!q) continue; const r = Math.min(60, 0.22 * q[2]);
        const g = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], r); g.addColorStop(0, "rgba(255,236,190,.9)"); g.addColorStop(1, "rgba(255,210,150,0)"); ctx.fillStyle = g; ctx.fillRect(q[0] - r, q[1] - r, 2 * r, 2 * r); } ctx.restore(); });
    });
}

// s23: the planet again – then the dive back down to the island (loop to frame 0)
function sVoll(t, lt, S) {
  const kt = KEYT(S), dive = clamp((lt - kt - 0.7) / 1.4);
  space(S, lt, { e0: [4, 3, 24], t0: [0, 0, 0], e1: [0.6, 1.5, 10.5], t1: [0, 0, 0], fov: 50, fov1: 62, hand: 0.3, roll0: 0.06, roll1: 0.12 }, () => globe([0, 0, 0], 5, 200 + t * 9));
  if (dive > 0) { ctx.fillStyle = `rgba(240,167,108,${dive ** 2 * 0.85})`; ctx.fillRect(-300, -300, 1680, 2520); }
}
const DRAW = { island: sIsland, korsika: sKorsika, mehr: sMehr, acht: sAcht, babys: sBabys, sterben: sSterben, jahr: sJahr, essen: sEssen, hunger: sHunger, muell: sMuell,
  wasser: sWasser, trink: sTrink, erde: sErde, erden: sErden, juli: sJuli, kurve: sKurve, frage: sFrage, schrumpf: sSchrumpf, kinder: sKinder, zahl: sZahl, teilen: sTeilen, voll: sVoll };
