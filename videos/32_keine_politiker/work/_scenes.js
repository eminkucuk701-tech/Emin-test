// ---------------------------------------------------------------- Folge 32 "Keine Politiker mehr?" – one 3D scene per sentence (rule 1)
// Each scene: shot() moves the camera, env() sets light and haze, skyDraw() paints the background, the world is built from faces, flush() paints it (inside rolled()).
// Screen-space weather, bloom, grade, the sentence block and the HUD come afterwards in _text.js (hudSpot).
function scene3d(S, lt, A, E, sky, build) { GROUND = []; FACES = []; OVER = []; shot(S, lt, A); env(E); rolled(() => { skyDraw(...sky); build(); flush(); }); }
const HALLNIGHT = { haze: [16, 22, 40], fog: { near: 18, far: 70, max: 0.55 }, amb: 0.42, dif: 0.25, light: [0.2, 0.9, 0.3], shadowA: 0.1 };
const HALLLIT = { haze: [60, 52, 48], fog: { near: 24, far: 90, max: 0.35 }, amb: 0.6, dif: 0.3, light: [0.2, 0.9, 0.4], shadowA: 0.14 };
const HALLSKY = ["#05070D", "#0E1424", "#0B0F18"];
function moonBeams(a = 1) {   // moonlight through the dome glass onto the seats
  for (const [x, z, r] of [[-3, 4, 2.6], [4, 7, 2.2], [0, -2, 1.8], [-7, 10, 2.4]]) { beam([x * 0.25, 22, z * 0.2], [x, 1.5, z], r, "170,195,255", 0.11 * a); pool([x, 0.05, z], r * 1.1, "150,180,255", 0.12 * a); plight([x, 6, z], [0.35, 0.45, 0.8], 0.55 * a, 5); }
}
function hallPeople(t, fn) { for (const Sx of HALL.seats) fn(Sx); }

// s01: the session hall, full – everybody dissolves into dust, the lights die, moonlight remains
function sVanish(t, lt, S) {
  const vt = lt + (S.vt0 || 0), fl = clamp((vt - 0.9) / 0.5), lit = 1 - fl * (fl < 1 ? 0.7 + 0.3 * (rnd(Math.floor(vt * 30)) > 0.5 ? 1 : 0) : 1);   // lights flicker out, then stay off
  scene3d(S, Math.max(0, vt), { e0: [0, 1.75, -6.0], t0: [0, 2.6, 6], e1: [0.6, 4.2, -9.6], t1: [0, 2.2, 6], fov: 64, fov1: 68, hand: 0.6, d: 3.0, lin: true, roll0: 0.04, roll1: -0.02 },
    lit > 0.5 ? HALLLIT : HALLNIGHT, HALLSKY, () => {
      hallShell(t, { lit }); if (lit < 0.9) moonBeams(1 - lit);
      for (const Sx of HALL.seats) { seatAt(Sx); if (S.dim) { const a = clamp((vt + 0.85 - Sx.row * 0.025 - rnd(Sx.k * 7) * 0.2) / 0.25); if (a > 0) { GALPHA = a; seatedFigure(Sx, t, Sx.k, { near: 6.5 }); GALPHA = 1; } continue; } const dly = (S.dim ? -10 : 0.05) + Sx.row * 0.09 + rnd(Sx.k * 7) * 0.35, u = (vt - dly) / 0.45;
        if (u < 1) { if (u > 0) GALPHA = clamp(1 - u); seatedFigure(Sx, t, Sx.k, { near: 6.5 }); GALPHA = 1; }
        if (u > 0) dissolveFX(xf([0, 0.9, 0.05], Sx.p, Sx.ry), Sx.k, u * 0.45); }
    });
}
// s02: from high above: all 630 seats empty, papers drifting down through the moon beams
const PAPERS = (() => { const a = []; for (let i = 0; i < 40; i++) a.push({ x: (rnd(i * 3) - 0.5) * 30, z: rnd(i * 5) * 20 - 4, y0: 6 + rnd(i * 7) * 9, sp: 0.6 + rnd(i * 11) * 0.8, k: i }); return a; })();
function paper(p, t, k) { const a = t * (1.5 + rnd(k) * 2) + k, b = Math.sin(t * 2.3 + k) * 0.9, X = rotY([0.11 * Math.cos(b), 0.11 * Math.sin(b), 0], a), Z = rotY([0, 0, 0.15], a);
  face([v3.sub(v3.sub(p, X), Z), v3.sub(v3.add(p, X), Z), v3.add(v3.add(p, X), Z), v3.add(v3.sub(p, X), Z)], "#E8E4DA", { both: true, lum: 1.1 }); }
function sSeats(t, lt, S) {
  scene3d(S, lt, { e0: [0, 15, -15], t0: [0, 0, 4], e1: [7, 19, -6], t1: [0, 0, 6], fov: 58, hand: 0.4, roll0: -0.05, roll1: 0.03 }, HALLNIGHT, HALLSKY, () => {
    hallShell(t, {}); moonBeams(1.2);
    for (const Sx of HALL.seats) seatAt(Sx);
    for (const P of PAPERS) { const y = P.y0 - (lt + 1.5) * P.sp * 1.2; if (y > 0.3) paper([P.x + Math.sin(lt * 1.3 + P.k) * 0.8, y, P.z], lt, P.k); }
  });
}
// s03: the empty big chair in a beam of moonlight; on "Stuhl" a shadow slides across it
function sChair(t, lt, S) {
  const kt = S.k - S.s;
  scene3d(S, lt, { e0: [0.5, 2.75, -5.0], t0: [0, 2.0, -11], e1: [0.1, 2.5, -8.3], t1: [0, 2.2, -11], fov: 50, fov1: 42, hand: 0.5, roll0: 0.03, roll1: -0.01 }, HALLNIGHT, HALLSKY, () => {
    hallShell(t, { chairCol: "#6A3426" }); plight([0.5, 3.3, -9.9], [1.0, 0.85, 0.7], 1.1, 1.8);
    OVER.push(() => { ctx.save(); ctx.globalCompositeOperation = "lighter"; for (let i = 0; i < 46; i++) { const u = (rnd(i * 7) + t * 0.03 * (0.5 + rnd(i))) % 1, q = projW([(rnd(i * 3) - 0.5) * 1.6 + Math.sin(t * 0.7 + i) * 0.1, 1.5 + u * 3.5, -10.6 + (rnd(i * 5) - 0.5) * 1.2]); if (!q) continue; ctx.fillStyle = `rgba(200,215,255,${0.5 * rnd(i * 11)})`; ctx.beginPath(); ctx.arc(q[0], q[1], Math.max(1.2, q[2] * 0.012), 0, 7); ctx.fill(); } ctx.restore(); }); beam([0, 22, -6], [0, 1.6, -11], 1.5, "185,205,255", 0.22); pool([0, 1.27, -10.6], 1.6, "170,195,255", 0.25); plight([0, 4.5, -9.6], [0.6, 0.7, 1.0], 1.4, 3.5);
    for (const Sx of HALL.seats) if (Sx.row < 4) seatAt(Sx);
    const sh = (lt - kt + 0.2) / 1.0; if (sh > 0 && sh < 1) OVER.push(() => { const q = projW([lerp(-3, 3, sh), 2.2, -10.4]); if (!q) return; ctx.save(); ctx.fillStyle = "rgba(0,0,0,.55)"; ctx.filter = "blur(18px)"; ctx.beginPath(); ctx.ellipse(q[0], q[1], q[2] * 0.35, q[2] * 1.1, 0.15, 0, 7); ctx.fill(); ctx.restore(); });
  });
}
function sTodo(t, lt, S) { sSeats(t, lt, S); }
const DRAW = { vanish: sVanish, seats: sSeats, chair: sChair };
for (const id of ["phone", "door", "bus", "services", "dienst", "belgien", "jahr", "haushalt", "noetig", "flut", "hilfe", "niemand", "sitzt", "gewaehlt", "markt", "wahl", "erfunden", "cta"]) if (!DRAW[id]) DRAW[id] = sTodo;
