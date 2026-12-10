// ---------------------------------------------------------------- Folge 33 scenes s01–s22: one 3D scene per sentence, each with its own camera move and action (rule 1, something new every 2–3 s)
const U_ROOMN = { haze: [16, 20, 30], fog: { near: 6, far: 40, max: 0.3 }, amb: 0.3, dif: 0.14, light: [0.4, 0.8, 0.3], shadowA: 0.12 };   // a room at night
const U_ROOMD = { haze: [150, 156, 160], fog: { near: 20, far: 120, max: 0.2 }, amb: 0.62, dif: 0.32, light: [0.5, 0.8, 0.3], shadowA: 0.2 };
const U_IN = ["#0A0D14", "#121722", "#0A0D14"];
const U_WARM = { haze: [40, 26, 18], fog: { near: 8, far: 40, max: 0.25 }, amb: 0.34, dif: 0.12, light: [0.3, 0.8, 0.4], shadowA: 0.12, shadow: "#1A0E08" };
const OLDHAIR = ["#9E9C98", "#E6E4DF", "#C9C6C0", "#B4B0AA", "#F0EEEA"], OLDTOP = ["#8A8478", "#6E7A86", "#9A7A6A", "#5A6A5A", "#B8AE9A", "#7A6A8A", "#4E5A6E", "#A89A86"], OLDLEG = ["#5A5650", "#3E4450", "#6A6258", "#4A4A50"];
function senior(p, ry, t, k, o = {}) {   // an old person: grey/white hair, glasses, slow, sometimes a cane
  person(p, ry, t, { top: OLDTOP[k % 8], legs: OLDLEG[(k >> 1) % 4], skin: [SK.a, SK.d, SK.b, SK.e][(k >> 2) % 4], hair: OLDHAIR[(k >> 3) % 5], hairStyle: ["short", "bun", "bald", "short", "bun"][k % 5], old: true, glasses: k % 3 === 0, cane: k % 4 === 1, ph: k * 1.3, ...o });
}
const oldMini = (p, k, o = {}) => mini(p, k, { hairCol: OLDHAIR[(k >> 3) % 5], cols: { top: OLDTOP[k % 8], legs: OLDLEG[(k >> 1) % 4] }, ...o });

// ================================================================ s01 "Ab heute stirbt kein Mensch mehr." – frame 0: the monitor flatlines (ASYSTOLIE). Beep: the line comes back, whip pan: the patient sits up.
const ECG_ON = 0.9, ECG_PH = 0.146;   // the line comes back on "kein Mensch"; phase offset puts the first R spike at vt 0.95 (beats every 0.833 s)
const ecgAmp = (tt) => (tt < -0.55 || tt >= ECG_ON ? 1 : 0);
const ecgHr = (vt) => (vt < -0.9 ? 72 : vt < -0.3 ? lerp(72, 0, (vt + 0.9) / 0.6) : vt < ECG_ON ? 0 : lerp(0, 72, clamp((vt - ECG_ON) / 0.5)));
function uEcg(t, lt, S) {
  const vt = lt + (S.vt0 || 0), w = smooth(1.2, 1.5, vt), up = vt >= 1.36, alarm = vt > -0.3 && vt < ECG_ON;
  const ea = v3.lerp([-0.66, 1.7, -1.92], [-0.7, 1.67, -2.08], clamp(Math.max(0, vt) / 1.2)), eb = v3.lerp([-0.75, 1.56, -1.2], [-0.55, 1.5, -1.55], clamp((vt - 1.5) / 0.8));
  const ta = [-0.82, 1.6, -3.18], tb = [0.2, 1.28, -2.85], e = v3.lerp(ea, eb, w), tg = v3.lerp(ta, tb, w);
  const li = vt < 1.35 ? 0.1 : vt < 1.5 ? (rnd(Math.floor(vt * 40)) > 0.5 ? 1 : 0.1) : 1;
  scn(Math.max(0, vt), e, tg, lerp(48, 50, w), li > 0.5 ? { ...U_ROOMN, amb: 0.46, dif: 0.22 } : U_ROOMN, U_IN, () => {
    hospRoom(t, { light: li, rain: true, flowers: 0 });
    monitor3(HR.mon, vt + ECG_PH, { amp: (tt) => ecgAmp(tt - ECG_PH), bpm: 72, hr: ecgHr(vt), alarm, li: 1 });
    hbed(HR.bed, 0, t, up ? { sit: { hair: HAIR.brown, hairStyle: "short", look: 0.42, nod: -0.05, skin: SK.a, arms: ["sit", "raise"], raise: 0.25 } } : { lie: { hair: HAIR.brown, closed: true } });
    if (vt > 1.3) person([1.25, 0, -2.0], Math.PI / 2 + 0.25, t, { outfit: "nurse", hair: HAIR.black, hairStyle: "bun", skin: SK.b, arms: ["hold", "raise"], raise: 0.8, look: -0.2 });
  }, { hand: 0.5 + w * 0.6 });
}

// ================================================================ s02 "Weltweit wären heute rund 170.000 Menschen gestorben." – a long ward at night: row by row the patients sit up and the lights come on
function uWard(t, lt, S) {
  const z = lerp(1.2, -6.5, eio(clamp(lt / 3.9)));
  scn(lt, [0.35, 1.72, z], [0, 1.15, z - 12], 56, { haze: [30, 36, 50], fog: { near: 10, far: 55, max: 0.65 }, amb: 0.36, dif: 0.16, light: [0.3, 0.8, 0.4], shadowA: 0.12 }, U_IN, () => {
    roomShell(-3.95, 3.95, -36.5, 2.5, 3.0, { floor: "#7A888C", ceil: "#C4C8C4", wall: "#A6B6AF", back: "#9EAEA7" }, 2.2);
    cityWindow([-1.6, 2.5, -36.48], [1.6, 2.5, -36.48], [-1.6, 0.9, -36.48], { day: 0.35, t });
    plight([0, 1.8, -34], [0.6, 0.7, 1.0], 1.0, 8);
    for (let i = 0; i < 13; i++) { const on = clamp((lt - 0.4 - i * 0.2) / 0.08); ceilPanel(0, -1.2 - i * 2.7, 3.0, 1.0, 0.5, on > 0 && on < 1 ? (rnd(i * 7 + Math.floor(t * 30)) > 0.4 ? 1 : 0.1) : on, [0.95, 0.97, 1.0], 0.75, 3.4); }
    for (const B of WARD) { const d = Math.abs(B.z - z); if (d > 30) continue; const su = lt > 0.45 + B.row * 0.2 + rnd(B.k * 3) * 0.1, k = B.k * 7 + 3;
      hbed([B.x, 0, B.z], B.ry, t, su ? { sit: { top: "#A9C3D2", skin: SKINS[k % 6], hair: HAIRS[(k >> 2) % 8], hairStyle: ["short", "long", "bun", "short", "bald"][k % 5], look: -B.x * 0.15, ph: k, arms: k % 3 ? ["sit", "raise"] : ["sit", "sit"], raise: 0.4 } } : { lie: { hair: HAIRS[(k >> 2) % 8], skin: SKINS[k % 6] } }); }
    person([0.9, 0, z - 6.5 + lt * 0.6], Math.PI, t, { outfit: "nurse", pose: "walk", hair: HAIR.blond, hairStyle: "bun", skin: SK.a, noShadow: true });
    person([-0.7, 0, z - 10.5], 0.4, t, { outfit: "doctor", hair: HAIR.dark, skin: SK.c, pose: "point", noShadow: true });
  }, { hand: 0.7 });
}

// ================================================================ s03 "Und warte, wer am Ende die Rechnung bezahlt." – your hallway at night: a letter slides through the mail slot, the camera finds RECHNUNG – An: DICH
function letterPose(lt) {   // envelope: pushed through the slot, tips over, falls, slides to a stop
  if (lt < 0.25) return null;
  if (lt < 0.62) { const u = eout(clamp((lt - 0.25) / 0.37)); return { c: [0, 0.955, -2.93 + u * 0.13], tilt: 0, ry: 0 }; }
  if (lt < 1.0) { const u = clamp((lt - 0.62) / 0.38); return { c: [0.02 * u, lerp(0.955, 0.012, u * u), lerp(-2.8, -2.45, u)], tilt: -Math.sin(u * Math.PI) * 0.9, ry: u * 0.35 }; }
  const u = eout(clamp((lt - 1.0) / 0.35)); return { c: [0.02 + 0.03 * u, 0.012, lerp(-2.45, -2.25, u)], tilt: 0, ry: 0.35 + 0.08 * u };
}
function hallway(t, o = {}) {
  roomShell(-1.15, 1.15, -3.0, 2.5, 2.6, { floor: "#4A3C32", ceil: "#2A2C30", wall: "#5A5E66", back: "#545860" }, 1.0);
  box([0, 0, -2.99], 1.02, 2.1, 0.06, "#3E3028", { shadow: false, cols: { back: "#4A3A30" } });   // the front door
  for (const x of [-0.56, 0.56]) box([x, 0, -2.97], 0.1, 2.18, 0.1, "#2E2622", { shadow: false }); box([0, 2.1, -2.97], 1.22, 0.1, 0.1, "#2E2622", { shadow: false });
  box([0, 0.9, -2.955], 0.36, 0.1, 0.02, "#B8964A", { shadow: false }); box([0, 0.94, -2.947], 0.28, 0.025, 0.01, "#16120E", { shadow: false });   // brass mail slot
  tube([0.38, 1.0, -2.95], [0.38, 1.0, -2.85], 0.012, 0.012, "#B8964A", { n: 4 }); tube([0.38, 1.0, -2.85], [0.25, 1.0, -2.85], 0.012, 0.012, "#B8964A", { n: 4 });
  G([[-0.5, 0.004, -2.96], [0.5, 0.004, -2.96], [0.5, 0.004, -2.75], [-0.5, 0.004, -2.75]], "#E8B878", 3, { emit: true, lum: 0.9, alpha: 0.5 });   // stairwell light under the door
  plight([0, 0.15, -2.7], [1.0, 0.72, 0.4], 0.9, 1.4); pool([0, 0.01, -2.6], 0.8, "255,190,120", 0.35);
  for (const sd of [-1, 1]) G([[sd * 0.12 - 0.07, 0.006, -2.96], [sd * 0.12 + 0.07, 0.006, -2.96], [sd * 0.12 + 0.05, 0.006, -2.86], [sd * 0.12 - 0.05, 0.006, -2.86]], "#120C08", 4, { alpha: o.feet ?? 0 });   // someone stands outside
  box([0.95, 0, -1.6], 0.3, 0.9, 1.0, "#3A3430", { shadow: false }); for (let i = 0; i < 3; i++) box([0.92, 0.9, -1.95 + i * 0.3], 0.22, 0.1, 0.26, ["#2A2C30", "#6A2A2A", "#D8D4CA"][i], { shadow: false });
  tube([-1.13, 1.75, -1.2], [-1.03, 1.75, -1.2], 0.012, 0.012, "#888", { n: 4 }); obox([-1.04, 1.3, -1.2], [0, 0, 0.22], [0, 0.45, 0], [0.06, 0, 0], "#2E4A6A");   // jacket on a hook
  plight([0.6, 1.8, 1.8], [0.4, 0.5, 0.9], 0.25, 3);
}
function uBrief(t, lt, S) {
  const kt = S.k - S.s, u = smooth(0.9, kt + 0.1, lt);
  scn(lt, v3.lerp([0.32, 0.5, -0.85], [0.14, 0.7, -1.66], u), v3.lerp([0, 0.72, -2.95], [0.13, 0.0, -2.24], u), lerp(52, 48, u), { ...U_ROOMN, amb: 0.26 }, U_IN, () => {
    hallway(t, { feet: lt < 1.4 ? 0.8 : Math.max(0, 0.8 - (lt - 1.4) * 2) });
    const P = letterPose(lt); if (P) envelope(P.c, P.ry, P.tilt, t);
    if (P && lt > 1.0) pool([P.c[0], 0.01, P.c[2]], 0.3, "255,200,140", 0.2);
  }, { hand: 0.45 });
}

// ================================================================ s04 "Tag 1: Die ganze Welt feiert." – a night street full of people jumping, fireworks over the roofs
const PARTY = (() => { const a = []; for (let i = 0; i < 360; i++) a.push({ p: [(rnd(i * 3) - 0.5) * 9.5, 0, 1 - rnd(i * 5) * 58], k: i * 3 + 1, ph: rnd(i * 7) * 6.283 }); return a; })();
const FIRE = [[0.05, -6, 19, -34], [0.4, 7, 23, -42], [0.75, -2, 26, -50], [1.05, 9, 18, -30], [1.35, -9, 22, -40], [1.6, 3, 28, -55], [1.85, -5, 20, -36], [2.1, 6, 24, -46]];
function uParty(t, lt, S) {
  scene3d(S, lt, { e0: [0.6, 1.9, 5.5], t0: [0, 4.5, -20], e1: [0.2, 3.4, 3.0], t1: [0, 9, -30], fov: 60, hand: 1.1, roll0: -0.03, roll1: 0.03 },
    { ...E_NIGHT, amb: 0.36, haze: [24, 22, 36] }, ["#05060E", "#1A1630", "#0B0E14", { stars: 0.5, clouds: { n: 8, col: "rgba(60,50,90,.35)", h: 800 } }], () => {
      streetSet(t, { lit: 0.85, lampsOn: true, lampI: 1.4, zMin: -75, zMax: 12, busStop: false });
      for (const [t0, x, y, z] of FIRE) firework([x, y, z], t0, lt, Math.round(t0 * 10));
      for (const P of PARTY) { const hop = Math.max(0, Math.sin(t * 7.5 + P.ph)) * 0.28, p = [P.p[0], hop, P.p[2]], d = Math.hypot(p[0] - CAM.e[0], p[2] - CAM.e[2]);
        if (d < 7.5) personK(p, Math.PI + (rnd(P.k) - 0.5) * 0.8, t, P.k, { pose: "raise", raise: 0.6 + 0.4 * Math.sin(t * 7.5 + P.ph), smile: true, noShadow: true });
        else mini(p, P.k, { arm: rnd(P.k * 3) < 0.7 ? "up" : null, minZ: 2 }); }
    });
}

// ================================================================ s05 "Der Bestatter macht Urlaub." – sunny morning: the undertaker in a deckchair in front of his closed shop, sunglasses, cocktail; the door sign swings: URLAUB
function deckchair(p, ry) { const L = (x, y, z) => xf([x, y, z], p, ry), f = fwdOf(ry);
  for (const sd of [-1, 1]) { limb(L(sd * 0.3, 0, 0.45), L(sd * 0.3, 0.42, -0.1), 0.03, 0.03, "#C9A77A", f); limb(L(sd * 0.3, 0, -0.35), L(sd * 0.3, 0.95, -0.42), 0.03, 0.03, "#C9A77A", f); }
  obox(L(0, 0.36, 0.12), v3.mul(rotY([1, 0, 0], ry), 0.29), [0, 0.02, 0], v3.mul(f, 0.3), "#2E6EA6", { both: true }); obox(L(0, 0.68, -0.34), v3.mul(rotY([1, 0, 0], ry), 0.29), v3.add([0, 0.3, 0], v3.mul(f, -0.05)), v3.mul(f, 0.02), "#2E6EA6", { both: true });
  for (let i = -2; i <= 2; i++) obox(L(i * 0.116, 0.68, -0.335), v3.mul(rotY([1, 0, 0], ry), 0.03), v3.add([0, 0.3, 0], v3.mul(f, -0.05)), v3.mul(f, 0.022), "#F2F0EA", { both: true }); }
function parasol(p, t) { tube(p, v3.add(p, [0, 2.3, 0]), 0.025, 0.025, "#E8E4DA", { n: 5 }); const c = v3.add(p, [0, 2.35, 0]);
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, b = (i + 1) / 10 * 6.283; face([v3.add(c, [0, 0.35, 0]), v3.add(c, [Math.cos(b) * 1.3, -0.1, Math.sin(b) * 1.3]), v3.add(c, [Math.cos(a) * 1.3, -0.1, Math.sin(a) * 1.3])], i % 2 ? "#E8E4DA" : "#D23A30", { both: true }); } }
function shopFront(t, lt, kt) {
  box([0, 0, -10], 13, 7.5, 8, "#D9CFC0", { shadow: false, cols: { top: "#4A4A4E" } }); box([0, 0, -10], 13.2, 0.6, 8.2, "#8E857A", { shadow: false });
  box([0, 2.55, -5.9], 4.9, 0.62, 0.14, "#1C1E24", { shadow: false });
  screenQuad([-2.35, 2.85, -5.825], [2.35, 2.85, -5.825], [-2.35, 2.27, -5.825], 900, 112, () => { ctx.fillStyle = "#1C1E24"; ctx.fillRect(0, 0, 900, 112); ctx.fillStyle = "#D8B866"; ctx.font = UIF(64, 800); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.letterSpacing = "6px"; ctx.fillText("BESTATTUNGEN", 450, 60); ctx.letterSpacing = "0px"; }, -0.02);
  screenQuad([-3.0, 2.15, -5.99], [-0.5, 2.15, -5.99], [-3.0, 0.55, -5.99], 500, 320, () => { const g = ctx.createLinearGradient(0, 0, 0, 320); g.addColorStop(0, "#2A2622"); g.addColorStop(1, "#141210"); ctx.fillStyle = g; ctx.fillRect(0, 0, 500, 320);
    ctx.fillStyle = "#5A3A22"; ctx.beginPath(); ctx.moveTo(70, 250); ctx.lineTo(120, 200); ctx.lineTo(400, 200); ctx.lineTo(440, 225); ctx.lineTo(400, 262); ctx.lineTo(120, 262); ctx.closePath(); ctx.fill(); ctx.fillStyle = "#7A5230"; ctx.fillRect(120, 200, 280, 14);
    ctx.fillStyle = "#C9A24A"; ctx.fillRect(200, 226, 18, 6); ctx.fillRect(300, 226, 18, 6); ctx.fillStyle = "#EDE6D6"; ctx.font = UIF(22, 600); ctx.textAlign = "center"; ctx.fillText("Pietät seit 1952", 250, 80);
    ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(160, 0); ctx.lineTo(60, 320); ctx.lineTo(0, 320); ctx.fill(); }, 0.0);
  face([[0.45, 0.02, -5.99], [1.55, 0.02, -5.99], [1.55, 2.2, -5.99], [0.45, 2.2, -5.99]], "#2A3038", { zs: -0.01 });
  for (const x of [0.4, 1.6]) box([x, 0, -5.95], 0.08, 2.28, 0.1, "#1C1E24", { shadow: false }); box([1.0, 2.2, -5.95], 1.28, 0.08, 0.1, "#1C1E24", { shadow: false });
  const sw = Math.sin(lt * 7.5) * 0.35 * Math.exp(-lt * 0.8) + (lt > kt - 0.1 ? Math.sin((lt - kt + 0.1) * 13) * 0.25 * Math.exp(-(lt - kt) * 2.5) : 0), piv = [1.0, 1.82, -5.9];
  const R = (x, y) => [piv[0] + x * Math.cos(sw) - y * Math.sin(sw), piv[1] + x * Math.sin(sw) + y * Math.cos(sw), -5.9];
  line3d([R(-0.18, -0.12), piv, R(0.18, -0.12)], "#2A2A2A", 0.01);
  screenQuad(R(-0.26, -0.12), R(0.26, -0.12), R(-0.26, -0.44), 400, 250, () => { ctx.fillStyle = "#F6F3EC"; ctx.fillRect(0, 0, 400, 250); ctx.strokeStyle = "#D23A30"; ctx.lineWidth = 10; ctx.strokeRect(8, 8, 384, 234);
    ctx.fillStyle = "#D23A30"; ctx.font = UIF(96, 800); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("URLAUB", 200, 112); ctx.fillStyle = "#2A2E36"; ctx.font = UIF(30, 700); ctx.fillText("bis auf Weiteres", 200, 196); }, -0.05);
}
function uBestatter(t, lt, S) {
  const kt = S.k - S.s;
  scene3d(S, lt, { e0: [2.4, 1.6, 4.2], t0: [0.1, 1.45, -6], e1: [1.3, 1.45, 2.5], t1: [0.15, 1.2, -5], fov: 54, hand: 0.6, roll0: 0.02, roll1: -0.01 }, { ...E_DAY, light: [-0.35, 0.8, 0.5] }, S_DAY, () => {
    G([[-12, 0, -6], [-12, 0, 6], [12, 0, 6], [12, 0, -6]], "#B6B0A6"); for (let x = -12; x < 12; x += 1.5) G([[x, 0.003, -6], [x + 0.03, 0.003, -6], [x + 0.03, 0.003, 6], [x, 0.003, 6]], "#9E988E", 1);
    G([[-12, -0.15, 6], [-12, -0.15, 16], [12, -0.15, 16], [12, -0.15, 6]], "#4A4C50"); box([0, -0.15, 6], 24, 0.15, 0.25, "#A6A096", { shadow: false });
    shopFront(t, lt, kt);
    deckchair([-0.6, 0, -3.7], 0.25); parasol([-1.55, 0, -4.4], t);
    person([-0.6 + Math.sin(0.25) * -0.05, 0.02, -3.65], 0.25, t, { outfit: "suit", pose: "sit", seat: 0.38, sunglasses: true, hair: HAIR.dark, hairStyle: "short", skin: SK.a, arms: ["sit", "hold"], smile: true, look: Math.sin(lt * 1.5) * 0.1 });
    { const hp = xf([0.14, 0.68, 0.3], [-0.6, 0, -3.65], 0.25); cyl(hp, 0.035, 0.1, "#F2A23A", 8, { shadow: false, top: "#F6C46A" }); tube(v3.add(hp, [0, 0.1, 0]), v3.add(hp, [0.03, 0.18, 0]), 0.004, 0.004, "#2EA36A", { n: 3 }); }
    box([-1.55, 0, -3.2], 0.5, 0.35, 0.36, "#2E6EA6", { cols: { top: "#F2F0EA" } });   // cooler box
    car([-4.5, -0.15, 9], Math.PI / 2, CARCOL[2]);
  });
}

// ================================================================ s06 "Klingt perfekt? Dann spul 10 Jahre vor." – the street from a balcony: the morning after, then fast-forward – days, seasons, ever more people
function uJahr(t, lt, S) {
  const ff = S.p - S.s, fu = Math.max(0, lt - ff), dur = S.e - S.p, se = clamp(fu / dur) * 10, sea = Math.floor(se * 1.3) % 4, dn = lt < ff ? 1 : 0.5 + 0.5 * Math.cos(fu * 6.283 * 3.4), snow = sea === 2 ? 0.7 : 0;
  const E = { haze: [lerp(20, 205, dn), lerp(26, 212, dn), lerp(40, 225, dn)], fog: { near: 30, far: 170, max: 0.55 }, amb: lerp(0.34, 0.75, dn), dif: lerp(0.1, 0.38, dn), light: [Math.cos(fu * 20), 0.75, -0.4], shadowA: 0.25 * dn };
  const sky = [mixh("#070B16", snow > 0.3 ? "#8A96A6" : "#4A82C8", dn), mixh("#1C2440", "#E2E6EC", dn), "#5A5650", { stars: (1 - dn) * 0.5 }];
  scene3d(S, lt, { e0: [-5.4, 7.4, 9], t0: [1.5, 0.6, -24], e1: [-5.2, 7.2, 7.5], t1: [1.5, 0.4, -24], fov: 58, hand: lt < ff ? 0.4 : 0.05, lin: true }, E, sky, () => {
    streetSet(t, { lit: (1 - dn) * 0.8, lampsOn: dn < 0.5, season: lt < ff ? 0 : sea, snow, zMin: -110, zMax: 8, parked: false });
    if (lt < ff + 0.3) for (let i = 0; i < 120; i++) { const x = (rnd(i * 3) - 0.5) * 9, z = 4 - rnd(i * 5) * 60; G([[x, 0.02, z], [x + 0.25, 0.02, z + 0.05], [x + 0.2, 0.02, z + 0.25], [x - 0.05, 0.02, z + 0.2]], ["#E5443D", "#F2C14E", "#4FA3E0", "#F2F0EA"][i % 4], 2); }
    if (lt >= ff) for (let i = 0; i < 6; i++) { const lane = i % 2 ? 1.8 : -1.8, dir = lane > 0 ? -1 : 1, z = ((fu * 38 * (1 + rnd(i) * 0.6) + rnd(i * 7) * 120) % 130) * dir + (dir > 0 ? -110 : 10);
      GALPHA = 0.55; car([lane, 0, z], dir > 0 ? 0 : Math.PI, CARCOL[i % 6], { lights: dn < 0.5, noShadow: true }); GALPHA = 1; }
    const nPed = lt < ff ? 6 : 10 + Math.floor(se * 9);
    for (let i = 0; i < nPed; i++) { const sd = i % 2 ? 1 : -1, sp = lt < ff ? 1.2 : 14, z = ((fu * sp * (1 + rnd(i * 3)) + lt * 1.2 + rnd(i * 5) * 90) % 90) * (sd > 0 ? -1 : 1) + (sd > 0 ? 0 : -90);
      const x = sd * (4.7 - (i % 3) * 0.6 * (se > 4 ? 1 : 0)); (se > 3 && i % 4 === 0 ? oldMini : mini)([x, 0.14, z], i * 7, { walk: true, t: t * (lt < ff ? 1 : 4), a: lt < ff ? 1 : 0.6 }); }
  });
}

// ================================================================ s07 "Das Problem: Niemand stirbt, aber alle werden älter." – the bathroom mirror: with every flicker of the light the man is ten years older
const AGEST = [[0, 30], [0.95, 40], [1.45, 50], [1.95, 60], [2.45, 70], [2.95, 80], [3.3, 95]];
function ageStage(lt) { let s = 0; for (let i = 0; i < AGEST.length; i++) if (lt >= AGEST[i][0]) s = i; return s; }
function uAltern(t, lt, S) {
  const s = ageStage(lt), hairC = ["#4A3324", "#4A3A30", "#6A6460", "#8E8A86", "#B4B0AA", "#D8D6D0", "#EEECE8"][s], fl = lt - AGEST[s][0];
  const lampI = s > 0 && fl < 0.12 ? (fl < 0.05 ? 0.2 : 1.6) : 1;
  scene3d(S, lt, { e0: [0.3, 1.62, 2.05], t0: [0.05, 1.68, 0], e1: [0.18, 1.6, 1.65], t1: [0.05, 1.66, 0], fov: 42, hand: 0.35, roll0: 0.01, roll1: -0.01, lin: true },
    { haze: [60, 56, 50], fog: { near: 10, far: 60, max: 0.1 }, amb: 0.5, dif: 0.25, light: [0.2, 0.7, 0.8], shadowA: 0.1 }, U_IN, () => {
      roomShell(-1.5, 1.5, -1.6, 1.4, 2.6, { floor: "#9AA2A8", ceil: "#E8E8E4", wall: "#D8DEE2", back: "#DCE2E6" }, 0.8);
      screenQuad([-1.5, 1.9, -1.595], [1.5, 1.9, -1.595], [-1.5, 0, -1.595], 900, 570, () => { ctx.fillStyle = "#E2E8EC"; ctx.fillRect(0, 0, 900, 570); ctx.strokeStyle = "rgba(140,150,160,.55)"; ctx.lineWidth = 3;
        for (let x = 0; x <= 900; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 570); ctx.stroke(); } for (let y = 0; y <= 570; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(900, y); ctx.stroke(); } }, 0.02);
      box([0.9, 0, -1.5], 0.9, 2.1, 0.06, "#E8E6E0", { shadow: false }); tube([-1.0, 1.55, -1.58], [-1.0, 1.55, -1.48], 0.015, 0.015, "#B8BEC6", { n: 4 }); obox([-1.0, 1.25, -1.5], [0.2, 0, 0], [0, 0.32, 0], [0, 0, 0.03], "#C9503A");   // door, towel
      wallCal([0.25, 1.75, -1.59], 2026 + (AGEST[s][1] - 30), {});
      plight([0, 2.25, 0.75], [1.0, 0.88, 0.7], 1.4 * lampI, 2.4); plight([-0.6, 1.8, -1.0], [0.5, 0.55, 0.6], 0.4, 2);
      person([0, 0, 0], 0, t, { outfit: "casual", top: "#3E5A7A", hair: hairC, hairStyle: s >= 5 ? "bald" : "short", beard: s >= 2 ? mixh("#6A6460", "#EEECE8", s / 6) : null, glasses: s >= 3, old: s >= 4, skin: mixh(SK.a, "#D8C2B4", s / 8),
        nod: s >= 5 ? 0.14 : 0, look: Math.sin(lt * 0.9) * 0.05, cane: false });
    });
}

// ================================================================ s08 "Jedes Jahr kommen rund 130 Millionen Babys dazu." – a maternity ward: one cot after another gets a newborn, faster and faster, crane up over the rows
const COTS = (() => { const a = []; for (let r = 0; r < 15; r++) for (let c = 0; c < 7; c++) a.push({ p: [-4.5 + c * 1.5, 0, -1.2 - r * 1.7], i: r * 7 + c }); const N = a.length; for (const C of a) C.bt = 0.2 + 2.5 * Math.pow((C.i + rnd(C.i * 3) * 6) / (N + 6), 0.62); return a; })();
function uBabys(t, lt, S) {
  scene3d(S, lt, { e0: [0.9, 1.45, 2.4], t0: [0, 0.75, -6], e1: [0.4, 5.2, 3.6], t1: [0, 0.2, -13], fov: 56, hand: 0.6, ease: 0.7, roll0: -0.02, roll1: 0.02 },
    { haze: [70, 78, 90], fog: { near: 10, far: 52, max: 0.35 }, amb: 0.42, dif: 0.24, light: [-0.4, 0.9, 0.5], shadow: "#3A4050", shadowA: 0.25 }, ["#3A424E", "#3A424E", "#363E4A"], () => {
      roomShell(-6.2, 6.2, -27.5, 4.0, 3.4, { floor: "#8E9AA4", ceil: "#D6DAD8", wall: "#B4C8D4", back: "#B9D0DC" }, 2.4);
      for (let r = 0; r < 6; r++) for (const x of [-3, 3]) ceilPanel(x, -1.5 - r * 4.5, 3.4, 1.6, 0.6, 1, [0.95, 0.97, 1.0], 0.2, 4);
      for (const C of COTS) { const born = lt >= C.bt; bassinet(C.p, 0, t, born ? { baby: { blanket: ["#4F86C8", "#E0708F", "#EDB83E", "#5DAE7E"][C.i % 4], hat: ["#8FB4E2", "#F2A6BC", "#F6D27A", "#9AD2AE"][C.i % 4], ph: C.i } } : {});
        if (born && lt - C.bt < 0.3) { const a = 1 - (lt - C.bt) / 0.3, q0 = [C.p[0], 0.85, C.p[2]]; OVER.push(() => { const q = projW(q0); if (!q) return; ctx.strokeStyle = `rgba(243,238,228,${a})`; ctx.lineWidth = 4; circle(q[0], q[1], (1 - a) * 0.6 * q[2] + 8); ctx.stroke(); }); } }
      person([2.25, 0, -2.6 - lt * 0.5], Math.PI, t, { outfit: "nurse", pose: "walk", hair: HAIR.black, hairStyle: "bun", skin: SK.b, noShadow: true });
      person([-2.25, 0, -6.0], 0.3, t, { outfit: "nurse", pose: "hold", hair: HAIR.brown, hairStyle: "long", skin: SK.a, smile: true });
    });
}

// ================================================================ s09 "Aber niemand geht." – a packed corridor in front of the green exit sign; on "niemand" the sign dies
const EXITQ = (() => { const a = []; let k = 0; for (let z = -2.6; z > -15.4; z -= 0.55) for (let x = -2.0; x <= 2.0; x += 0.52) { k++; a.push([x + (rnd(k * 3) - 0.5) * 0.25, z + (rnd(k * 5) - 0.5) * 0.2, k]); } return a; })();
function uNiemand(t, lt, S) {
  const kt = S.k - S.s, off = lt > kt + 0.05 ? (lt < kt + 0.3 ? (rnd(Math.floor(lt * 40)) > 0.5 ? 1 : 0) : 0) : 1;
  scene3d(S, lt, { e0: [0.35, 2.35, 1.8], t0: [0, 2.0, -16], e1: [0.15, 2.2, -0.8], t1: [0, 2.15, -16], fov: 54, hand: 0.8, roll0: 0.02, roll1: -0.02 }, { ...U_ROOMN, amb: 0.36, haze: [20, 30, 26] }, U_IN, () => {
    roomShell(-2.5, 2.5, -16, 2.5, 3.1, { floor: "#5A5E60", ceil: "#8A8E8A", wall: "#7A847E", back: "#6E7872" }, 1.6);
    for (const x of [-0.62, 0.62]) box([x, 0, -15.97], 1.2, 2.3, 0.06, "#8E969C", { shadow: false, cols: { back: "#9AA2A8" } });
    box([0, 1.05, -15.9], 1.3, 0.06, 0.06, "#C9CED4", { shadow: false }); line3d([[-0.3, 1.1, -15.86], [-0.1, 0.95, -15.86], [0.1, 1.1, -15.86], [0.3, 0.95, -15.86]], "#8A8E90", 0.03);   // push bar + chain
    box([0, 2.32, -15.9], 1.9, 0.68, 0.12, off ? "#1FA64A" : "#1E2A22", { shadow: false });
    screenQuad([-0.92, 2.98, -15.835], [0.92, 2.98, -15.835], [-0.92, 2.34, -15.835], 480, 170, () => { ctx.fillStyle = off ? "#1FB04E" : "#13201A"; ctx.fillRect(0, 0, 480, 170); ctx.fillStyle = off ? "#F4FFF6" : "#2A3A30"; ctx.font = UIF(64, 800); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("AUSGANG", 280, 88);
      ctx.beginPath(); ctx.arc(64, 44, 14, 0, 7); ctx.fill(); ctx.fillRect(56, 62, 16, 52); ctx.fillRect(36, 74, 56, 12); ctx.fillRect(48, 112, 12, 44); ctx.fillRect(68, 112, 12, 44); }, -0.02);
    if (off) { plight([0, 2.4, -15.2], [0.2, 1.0, 0.4], 2.2, 6); glowAt([0, 2.66, -15.8], 2.6, "60,255,120", 0.5); }
    for (let i = 0; i < 4; i++) ceilPanel(0, -2 - i * 3.6, 3.1, 0.9, 0.4, 0.6 - i * 0.1, [0.85, 0.95, 0.9], 0.5, 3);
    for (const [x, z, k] of EXITQ) { const sway = Math.sin(t * 1.4 + k) * 0.03, p = [x + sway, 0, z], d = Math.hypot(p[0] - CAM.e[0], p[2] - CAM.e[2]);
      if (d < 3.2) personK(p, Math.PI + (rnd(k) - 0.5) * 0.5, t, k, { noShadow: true, back: true }); else mini(p, k, { back: true, minZ: 1.2 }); }
  });
}

// ================================================================ s10 "Die Erde hat plötzlich 9,5 Milliarden Menschen." – the Earth at night from orbit: the city lights spread
function uErde(t, lt, S) {
  scene3d(S, lt, { e0: [-6.5, 2.2, 19.5], t0: [0, 1.7, 0], e1: [-9.0, 3.2, 21.5], t1: [0, 1.9, 0], fov: 50, hand: 0.25, roll0: -0.1, roll1: -0.03 },
    { haze: [0, 0, 0], fog: { near: 1e4, far: 1e5, max: 0 }, amb: 0.2, dif: 0.95, light: [-0.75, 0.3, -0.6], shadowA: 0 },
    ["#000004", "#04060E", "#000004", { stars: 1, sun: [-0.8, 0.3, -0.5], sunR: 640, sunCol: "255,236,200", sunCore: 0.8 }], () => {
      globe([0, 0, 0], 5, 205 + t * 6, { lights: lerp(0.35, 1.0, eio(clamp(lt / 2.6))) });
    });
}

// ================================================================ s11 "Die Krankenhäuser laufen über." – the emergency room at night in the rain: ambulances queue, stretchers wait outside
function gurney(p, ry, t, k) { const L = (x, y, z) => xf([x, y, z], p, ry), f = fwdOf(ry);
  for (const [x, z] of [[-0.25, -0.8], [0.25, -0.8], [-0.25, 0.8], [0.25, 0.8]]) box(L(x, 0, z), 0.04, 0.7, 0.04, "#9AA0A8", { ry, shadow: false });
  box(L(0, 0.7, 0), 0.62, 0.1, 1.9, "#E8ECEE", { ry, shadow: false }); box(L(0, 0.8, 0.25), 0.55, 0.16, 1.2, ["#E8452C", "#2E6EA6", "#D8D4CA"][k % 3], { ry, shadow: false });
  head3(L(0, 0.9, -0.62), 1, ry, { nod: -1.42, closed: true, hairStyle: "short" }, SKINS[k % 6], HAIRS[k % 8]); shadow(p, 0.7, 2.0, 0.8, ry); }
function erFront(t) {
  box([0, 0, -18], 34, 15, 12, "#BEB8AC", { shadow: false, cols: { top: "#4A4A4E" } });
  for (let f = 0; f < 4; f++) for (let c = 0; c < 14; c++) { const x = -15.6 + c * 2.4, y = 4.6 + f * 2.5, lit = rnd(f * 31 + c * 7) < 0.85;
    face([[x - 0.8, y, -11.98], [x + 0.8, y, -11.98], [x + 0.8, y + 1.5, -11.98], [x - 0.8, y + 1.5, -11.98]], lit ? (rnd(c + f) < 0.6 ? "#F4F0DA" : "#DDEAF2") : "#2A3240", lit ? { emit: true, lum: 1.0 } : { zs: -0.01 }); }
  box([0, 3.4, -9.5], 12, 0.35, 5, "#E8E6E0", { shadow: false, cols: { top: "#9A9A9E" } }); for (const x of [-5.6, 5.6]) for (const z of [-7.3]) cyl([x, 0, z], 0.16, 3.4, "#D8D6D0", 8, { shadow: false });
  box([0, 3.75, -7.05], 8, 0.85, 0.12, "#B81E1E", { shadow: false });
  screenQuad([-3.9, 4.55, -6.985], [3.9, 4.55, -6.985], [-3.9, 3.8, -6.985], 1000, 96, () => { ctx.fillStyle = "#C21F1F"; ctx.fillRect(0, 0, 1000, 96); ctx.fillStyle = "#FFFFFF"; ctx.font = UIF(72, 800); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.letterSpacing = "10px"; ctx.fillText("NOTAUFNAHME", 500, 52); ctx.letterSpacing = "0px"; }, -0.02);
  glowAt([0, 4.2, -6.8], 4, "255,60,50", 0.35); plight([0, 4.0, -5.5], [1.2, 0.2, 0.15], 1.3, 6);
  face([[-2.2, 0.02, -11.97], [2.2, 0.02, -11.97], [2.2, 3.0, -11.97], [-2.2, 3.0, -11.97]], "#E8E2C8", { emit: true, lum: 0.95, zs: -0.01 }); plight([0, 2.4, -10], [1.0, 0.95, 0.85], 1.6, 6);
  for (const x of [-4, 0, 4]) plight([x, 3.2, -9.5], [0.95, 0.95, 1.0], 0.8, 4);
}
function uKlinik(t, lt, S) {
  scene3d(S, lt, { e0: [-3.5, 11, 24], t0: [0, 2.4, -8], e1: [-6.0, 5.5, 14.5], t1: [0, 1.6, -7], fov: 58, hand: 0.8, ease: 0.75, roll0: -0.04, roll1: 0.02 },
    { ...E_NIGHT, amb: 0.34, haze: [18, 22, 32] }, S_STORM(t), () => {
      G([[-30, 0, -12], [-30, 0, 24], [30, 0, 24], [30, 0, -12]], "#26282C");
      erFront(t);
      for (const [x, z, ry, ph] of [[-7.5, -3.5, 0.5, 0], [-3.2, 1.5, 0.35, 1.3], [1.6, 5.5, 0.2, 2.1], [6.2, 10, 0.1, 0.7], [10.5, 15, 0.05, 1.7]]) { van([x, 0, z], Math.PI + ry, t + ph, { kind: "rtw" }); wetStreaks([x, 0, z + 3], "90,140,255", 3, 0.3); }
      for (let i = 0; i < 6; i++) gurney([-4.2 + i * 1.6, 0, -8.6 + (i % 2) * 0.3], 0.1, t, i);
      for (let i = 0; i < 5; i++) person([-3.4 + i * 1.6, 0, -7.6], Math.PI * 0.9, t, { outfit: i % 2 ? "nurse" : "worker", top: i % 2 ? undefined : "#E8452C", legs: i % 2 ? undefined : "#2E3440", hair: HAIRS[i], skin: SKINS[i], hairStyle: i % 2 ? "bun" : "short", noShadow: true, pose: i === 2 ? "point" : "stand" });
      for (let i = 0; i < 40; i++) mini([-10 + (i % 10) * 2.1 + rnd(i) * 0.6, 0, -10.6 - Math.floor(i / 10) * 0.35], i * 5 + 2, { minZ: 2 });
    });
}

// ================================================================ s12 "Wer schwer krank ist, bleibt es. Jahrzehntelang." – the same room: time-lapse – days rush past the window, the calendar runs, the hair turns white
function uKrank(t, lt, S) {
  const ff = S.k - S.s - 1.1, fu = Math.max(0, lt - ff), yr = Math.floor(2026 + clamp(fu / 1.35) * 45), day = lt < ff ? 0.15 : 0.5 + 0.5 * Math.sin(fu * 6.283 * 4.2), ag = clamp(fu / 1.35);
  const hair = mixh(mixh(HAIR.brown, "#9E9C98", ag * 1.4), "#EEECE8", Math.max(0, ag * 2 - 1));
  scene3d(S, lt, { e0: [1.25, 1.32, -2.35], t0: [0.1, 0.92, -3.05], e1: [1.05, 1.24, -2.7], t1: [0.1, 0.92, -3.1], fov: 54, hand: lt < ff ? 0.4 : 0.05, lin: true },
    { ...U_ROOMN, amb: lerp(0.3, 0.6, day), dif: lerp(0.14, 0.3, day) }, U_IN, () => {
      hospRoom(t, { day, light: lt < ff ? 0.3 : 0.2, flowers: lt < ff ? 0.1 : (fu * 2.3) % 1, cal: yr, rain: lt < ff });
      monitor3(HR.mon, t, { amp: () => 1, bpm: 64, hr: 64, li: 0.7 });
      hbed(HR.bed, 0, t, { lie: { hair, closed: true, old: ag > 0.6, beard: ag > 0.3 ? mixh("#6A6460", "#EEECE8", ag) : null } });
      if (lt >= ff) { const v = Math.floor(fu * 7); if (v % 3 !== 2) { GALPHA = 0.5; personK([-1.05, 0, -1.35], -Math.PI / 2 + 0.35, t, 40 + v * 7, { pose: "stand", noShadow: true }); GALPHA = 1; } }
    });
}

// ================================================================ s13 "Und deine Traumwohnung? Wird nie wieder frei." – a queue of young people in front of a lovely old building; on the balcony the tenant waves – BELEGT
function altbau(t, lt, kt) {
  box([0, 0, -11], 15, 13.5, 10, "#E6D8BC", { shadow: false, cols: { top: "#5A4A44" } }); roof([0, 0, -11], 15, 13.5, 10, 3.5, "#8A3A2A", { gable: "#E6D8BC" });
  for (let f = 0; f < 4; f++) for (let c = 0; c < 5; c++) { const x = -5.6 + c * 2.8, y = 0.9 + f * 3.25; if (f === 1 && c === 2) continue; if (f === 0 && c === 2) { face([[x - 0.75, 0, -5.99], [x + 0.75, 0, -5.99], [x + 0.75, 2.6, -5.99], [x - 0.75, 2.6, -5.99]], "#4A3426", { zs: -0.01 }); continue; }
    face([[x - 0.72, y - 0.12, -5.985], [x + 0.72, y - 0.12, -5.985], [x + 0.72, y + 1.82, -5.985], [x - 0.72, y + 1.82, -5.985]], "#F4EEE0", { zs: -0.005 });
    face([[x - 0.6, y, -5.98], [x + 0.6, y, -5.98], [x + 0.6, y + 1.7, -5.98], [x - 0.6, y + 1.7, -5.98]], rnd(f * 9 + c) < 0.3 ? "#9AB4C8" : "#3A4656", { zs: -0.01 });
    face([[x - 0.04, y, -5.975], [x + 0.04, y, -5.975], [x + 0.04, y + 1.7, -5.975], [x - 0.04, y + 1.7, -5.975]], "#F4EEE0", { zs: -0.02 }); }
  for (let f = 1; f < 4; f++) box([0, f * 3.25 - 0.2, -5.95], 15.2, 0.18, 0.12, "#D8C8A8", { shadow: false });
  face([[-0.8, 4.1, -5.99], [0.8, 4.1, -5.99], [0.8, 6.4, -5.99], [-0.8, 6.4, -5.99]], "#5A4A3E", { zs: -0.01 });   // balcony door
  box([0, 3.95, -5.3], 3.0, 0.16, 1.4, "#CFC2A6", { shadow: false });
  for (let i = 0; i <= 12; i++) limb([-1.45 + i * 0.242, 4.1, -4.62], [-1.45 + i * 0.242, 5.0, -4.62], 0.03, 0.03, "#2A2A2E", [0, 0, 1]);
  limb([-1.5, 5.0, -4.62], [1.5, 5.0, -4.62], 0.05, 0.05, "#2A2A2E", [0, 0, 1]); for (const x of [-1.5, 1.5]) limb([x, 5.0, -4.62], [x, 5.0, -5.95], 0.05, 0.05, "#2A2A2E", [1, 0, 0]);
  const st = lt > kt - 0.05;
  screenQuad([-1.0, 4.95, -4.56], [1.0, 4.95, -4.56], [-1.0, 4.35, -4.56], 600, 180, () => { ctx.fillStyle = "#F6F3EC"; ctx.fillRect(0, 0, 600, 180); ctx.fillStyle = "#2A2E36"; ctx.font = UIF(56, 800); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("ZU VERMIETEN", 300, 70); ctx.font = UIF(30, 600); ctx.fillText("3 Zi. · Altbau · Balkon", 300, 135);
    if (st) { const u = eout(clamp((lt - kt + 0.05) / 0.18)); ctx.save(); ctx.translate(300, 90); ctx.rotate(-0.16); ctx.scale(2 - u, 2 - u); ctx.globalAlpha = u; ctx.strokeStyle = "#D23A30"; ctx.lineWidth = 12; ctx.strokeRect(-230, -60, 460, 120); ctx.fillStyle = "#D23A30"; ctx.font = UIF(92, 800); ctx.fillText("BELEGT", 0, 6); ctx.restore(); } }, -0.04);
}
function uWohnung(t, lt, S) {
  const kt = S.k - S.s;
  scene3d(S, lt, { e0: [7.5, 1.55, 4.8], t0: [1.5, 1.5, -4.5], e1: [3.2, 4.9, 2.4], t1: [0, 4.75, -5], fov: 54, hand: 0.7, ease: 0.85, roll0: 0.03, roll1: -0.01 }, { ...E_DAY, light: [-0.45, 0.75, 0.55] }, S_DAY, () => {
    G([[-20, 0, -6], [-20, 0, 3], [20, 0, 3], [20, 0, -6]], "#B6B0A6"); G([[-20, -0.15, 3], [-20, -0.15, 14], [20, -0.15, 14], [20, -0.15, 3]], "#4A4C50"); box([0, -0.15, 3], 40, 0.15, 0.25, "#A6A096", { shadow: false });
    altbau(t, lt, kt);
    for (const x of [-8.5, 9.5]) tree3(x, -2.5, t, { season: 0 });
    person([0, 4.03, -5.4], 0, t, { outfit: "casual", top: "#8A5A7A", legs: "#4A4450", pose: "wave", hair: "#EEECE8", hairStyle: "bun", glasses: true, old: true, smile: true, skin: SK.d });
    for (let i = 0; i < 26; i++) { const p = [1.2 + i * 0.85 + rnd(i * 3) * 0.2, 0, -4.2 + (rnd(i * 5) - 0.5) * 0.35], k = i * 7 + 5;
      if (Math.hypot(p[0] - CAM.e[0], p[2] - CAM.e[2]) < 12) { personK(p, -Math.PI / 2 + 0.25 + (rnd(k) - 0.5) * 0.4, t, k, { pose: k % 3 ? "hold" : "phone", noShadow: false, hairStyle: ["short", "long", "bun", "short"][k % 4] });
        if (k % 3) { const hp = xf([0, 1.3, 0.42], p, -Math.PI / 2 + 0.25 + (rnd(k) - 0.5) * 0.4); box(hp, 0.24, 0.32, 0.04, ["#D23A30", "#2E6EA6", "#F2C14E"][k % 3], { ry: -Math.PI / 2 + 0.25, shadow: false }); } }
      else mini(p, k, {}); }
  });
}

// ================================================================ s14 "Schon heute bekommen in Deutschland rund 21 Millionen Menschen Rente." – a market square full of grey heads: canes, walkers, benches – crane up
const SEN = (() => { const a = []; for (let i = 0; i < 520; i++) { const x = (rnd(i * 3) - 0.5) * 48, z = -33 + rnd(i * 5) * 46; if (Math.hypot(x, z + 8) < 3.4 || Math.hypot(x - 2.5, z - 3) < 2.5) continue; a.push({ p: [x, 0, z], k: i * 5 + 3, ry: rnd(i * 7) * 6.283, w: rnd(i * 11) < 0.45 }); } return a; })();
function rollator(p, ry) { const L = (x, y, z) => xf([x, y, z], p, ry), f = fwdOf(ry);
  for (const sd of [-1, 1]) { limb(L(sd * 0.25, 0.1, 0.25), L(sd * 0.24, 0.9, -0.05), 0.03, 0.03, "#B23A30", f); limb(L(sd * 0.25, 0.1, -0.2), L(sd * 0.24, 0.9, -0.05), 0.03, 0.03, "#B23A30", f);
    for (const z of [0.25, -0.2]) cylX(L(sd * 0.25, 0.1, z), 0.1, 0.05, "#1A1A1A", 8); }
  obox(L(0, 0.55, 0.05), v3.mul(rotY([1, 0, 0], ry), 0.24), [0, 0.12, 0], v3.mul(f, 0.15), "#3A3A3E"); limb(L(-0.25, 0.9, -0.05), L(0.25, 0.9, -0.05), 0.04, 0.04, "#1A1A1A", f); }
function uRentner(t, lt, S) {
  scene3d(S, lt, { e0: [4.6, 1.5, 9.0], t0: [2.0, 1.25, 2.0], e1: [6.5, 17, 20], t1: [0, 0, -7], fov: 56, fov1: 54, hand: 0.6, ease: 0.9, roll0: 0.03, roll1: -0.02 }, { ...E_DAY, light: [-0.4, 0.8, 0.5] }, S_DAY, () => {
    marketSquare(t, { lit: 0 });
    for (const P of SEN) { const p = P.w ? v3.add(P.p, v3.mul(fwdOf(P.ry), lt * 0.25)) : P.p, d = Math.hypot(p[0] - CAM.e[0], p[2] - CAM.e[2]);
      if (d < 8) senior(p, P.ry, t * 0.5, P.k, { pose: P.w ? "walk" : "stand", noShadow: d > 5 }); else oldMini(p, P.k, { walk: P.w, t: t * 0.5 }); }
    senior([2.6, 0, 3.6], -0.4, t * 0.5, 7, { pose: "walk", cane: true, hair: "#EEECE8" }); rollator(xf([0, 0, 0.45], [1.0, 0, 2.2], 0.3), 0.3); senior([1.0, 0, 2.2], 0.3, t * 0.4, 12, { pose: "walk", arms: ["hold", "hold"], hair: "#C9C6C0", hairStyle: "bun" });
    box([4.6, 0, 1.2], 2.0, 0.45, 0.55, "#6A4A32", { cols: { top: "#7A5A3E" } }); box([4.6, 0.45, 1.45], 2.0, 0.5, 0.06, "#6A4A32", { shadow: false });
    senior([4.1, 0, 1.15], 0.1, t, 21, { pose: "sit", seat: 0.45, hair: "#E6E4DF", hairStyle: "bald" }); senior([5.1, 0, 1.15], -0.1, t, 28, { pose: "sit", seat: 0.45, hair: "#C9C6C0", hairStyle: "bun", smile: true });
  });
}

// ================================================================ s15 "Und jetzt hört keiner mehr damit auf." – the pension counter: the queue never ends; whoever is paid walks back and joins it again
function uKasse(t, lt, S) {
  const u = lt / 0.62, s = Math.floor(u) + smooth(0, 0.4, u % 1);
  scene3d(S, lt, { e0: [2.1, 1.95, 4.2], t0: [-0.6, 1.25, -10], e1: [1.2, 1.85, 3.6], t1: [-0.4, 1.3, -12], fov: 54, hand: 0.6, roll0: -0.02, roll1: 0.01 },
    { haze: [120, 112, 100], fog: { near: 8, far: 45, max: 0.65 }, amb: 0.58, dif: 0.26, light: [0.3, 0.9, 0.4], shadowA: 0.18 }, U_IN, () => {
      roomShell(-5, 5, -42, 6, 4.2, { floor: "#8E867A", ceil: "#DAD6CC", wall: "#CFC8B6", back: "#C4BCAA" }, 2.6);
      for (let i = 0; i < 9; i++) ceilPanel(0, 2 - i * 5, 4.2, 1.4, 0.5, 1, [1.0, 0.96, 0.88], 0.6, 4.5);
      box([0, 0, 1.7], 4.6, 1.05, 0.7, "#6A5A4A", { shadow: false, cols: { top: "#8A7A66" } }); face([[-2.3, 1.05, 1.36], [2.3, 1.05, 1.36], [2.3, 2.1, 1.36], [-2.3, 2.1, 1.36]], "#CFE4EE", { both: true, alpha: 0.18 });
      person([-0.4, 0, 2.5], Math.PI, t, { outfit: "suit", top: "#3E4A5A", pose: "stamp", stampK: Math.abs(Math.sin(lt * 9)), hair: HAIR.brown, skin: SK.a });
      for (let i = 0; i < 4; i++) cashPallet([3.2, 0, 1.0 - i * 1.4], i);
      box([0.9, 2.35, -1.2], 2.4, 0.5, 0.1, "#141416", { shadow: false });
      screenQuad([-0.25, 2.83, -1.145], [2.05, 2.83, -1.145], [-0.25, 2.37, -1.145], 700, 140, () => { ctx.fillStyle = "#0C0C0E"; ctx.fillRect(0, 0, 700, 140); ctx.fillStyle = "#FF4A3A"; ctx.font = UIF(52, 800); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("NR. " + fmtDE(21000001 + Math.floor(s * 3)), 350, 74); }, -0.02);
      glowAt([0.9, 2.6, -1.1], 1.2, "255,70,50", 0.25);
      for (let i = Math.floor(s) - 12; i < Math.floor(s) + 46; i++) { const k = ((i % 97) + 97) * 13 + 5, d = i - s;
        if (d >= 0) { const p = [-0.3 + Math.sin(i * 1.7) * 0.18, 0, 0.75 - d * 0.78]; if (p[2] < -38) continue; const dd = Math.hypot(p[0] - CAM.e[0], p[2] - CAM.e[2]);
          if (dd < 10) senior(p, 0.05 * Math.sin(i), t * 0.5, k, { pose: d < 1 && (u % 1) < 0.4 ? "walk" : "stand", noShadow: dd > 6 }); else oldMini(p, k, {}); }
        else { const tau = -d * 0.62, p = [2.0 + Math.sin(i) * 0.15, 0, 0.6 - tau * 1.1]; if (p[2] < -38) continue; const dd = Math.hypot(p[0] - CAM.e[0], p[2] - CAM.e[2]);
          if (dd < 10) senior(p, Math.PI, t * 0.6, k, { pose: "walk", arms: ["walk", "hold"], noShadow: dd > 6 }); else oldMini(p, k, { walk: true, t: t * 0.6, back: true }); } }
    });
}

// ================================================================ s16 "Oma feiert ihren 150. Geburtstag." – a living room at night: a sheet cake with 150 candles, gold balloons, great-grandchildren in party hats
function livingRoom(t, o = {}) {
  roomShell(-3.2, 3.2, -3.4, 2.8, 2.65, { floor: "#6A4A34", ceil: "#E8E0D2", wall: "#C9A88A", back: "#BE9C7E" }, 1.2);
  screenQuad([-3.2, 2.65, -3.39], [3.2, 2.65, -3.39], [-3.2, 0, -3.39], 960, 400, () => { ctx.fillStyle = "rgba(120,70,40,.18)"; for (let x = 0; x < 960; x += 48) for (let y = 0; y < 400; y += 48) { ctx.beginPath(); ctx.arc(x + (y / 48 % 2) * 24, y, 7, 0, 7); ctx.fill(); } }, 0.03);
  box([-2.1, 0, -3.1], 1.6, 1.9, 0.45, "#5A3A26", { shadow: false, cols: { front: "#6A4630" } }); for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) box([-2.75 + i * 0.15, 0.45 + r * 0.5, -2.95], 0.1, 0.34, 0.25, ["#7A2A2A", "#2A4A6A", "#C9A24A", "#3A5A3A"][(i + r) % 4], { shadow: false });
  for (const [x, y] of [[1.2, 1.7], [2.2, 1.5]]) { box([x, y - 0.3, -3.37], 0.5, 0.6, 0.04, "#C9A24A", { shadow: false }); box([x, y - 0.25, -3.35], 0.4, 0.5, 0.02, ["#6A7A8A", "#8A6A5A"][x > 2 ? 1 : 0], { shadow: false }); }
  plight([2.6, 1.7, -2.4], [1.0, 0.7, 0.4], 0.8, 2.6); glowAt([2.6, 1.55, -2.5], 0.9, "255,190,120", 0.4); cone([2.6, 0, -2.5], 0.22, 1.4, "#3A2A20", 6); cyl([2.6, 1.4, -2.5], 0.2, 0.28, "#F2E2C2", 8, { shadow: false });   // floor lamp
}
function cake150(c, t, o = {}) {   // sheet cake, 15 × 10 candles; o.flare
  box(c, 1.0, 0.14, 0.66, "#F2E6D6", { shadow: false, cols: { top: "#FBF4EA" } }); box(v3.add(c, [0, 0, 0]), 1.04, 0.03, 0.7, "#E8B8C8", { shadow: false });
  box(v3.sub(c, [0, 0.02, 0]), 1.3, 0.02, 0.9, "#F4F4F2", { shadow: false });
  const F = []; for (let i = 0; i < 15; i++) for (let j = 0; j < 10; j++) { const p = [c[0] - 0.455 + i * 0.065, c[1] + 0.14, c[2] - 0.29 + j * 0.0645]; box(p, 0.012, 0.07, 0.012, ["#E5443D", "#4FA3E0", "#F2C14E", "#F2F0EA"][(i + j) % 4], { shadow: false }); F.push([p[0], p[1] + 0.085, p[2], i * 10 + j]); }
  const fl = 1 + (o.flare || 0);
  plight(v3.add(c, [0, 0.5, 0]), [1.0, 0.66, 0.32], 1.9 * fl * (0.92 + 0.08 * Math.sin(t * 23)), 2.8); glowAt(v3.add(c, [0, 0.2, 0]), 1.6 * fl, "255,190,110", 0.5);
  OVER.push(() => { ctx.save(); ctx.globalCompositeOperation = "lighter"; for (const [x, y, z, k] of F) { const q = projW([x, y, z]); if (!q) continue; const s = Math.max(1.5, 0.018 * q[2]) * fl * (0.85 + 0.15 * Math.sin(t * 19 + k));
    const g = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], s * 2.6); g.addColorStop(0, "rgba(255,240,200,.95)"); g.addColorStop(0.35, "rgba(255,170,70,.6)"); g.addColorStop(1, "rgba(255,120,40,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(q[0], q[1] - s * 0.6, s * 1.2, s * 2.6, 0, 0, 7); ctx.fill(); } ctx.restore(); });
}
function goldBalloons(c, t) {   // foil number balloons "1" "5" "0" on strings
  ["1", "5", "0"].forEach((d, i) => { const p = v3.add(c, [(i - 1) * 0.3, Math.sin(t * 1.3 + i) * 0.04, i === 1 ? -0.06 : 0]); line3d([v3.add(p, [0, -0.25, 0]), v3.add(c, [(i - 1) * 0.2, -1.1, 0.2])], "rgba(240,230,200,.7)", 0.004);
    OVER.push(() => { const q = projW(p); if (!q) return; const fs = 0.42 * q[2]; ctx.save(); ctx.font = `900 ${fs}px Montserrat`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.translate(q[0], q[1]); ctx.rotate(Math.sin(t * 1.1 + i) * 0.08);
      const g = ctx.createLinearGradient(0, -fs / 2, 0, fs / 2); g.addColorStop(0, "#FFF0B8"); g.addColorStop(0.45, "#E0B040"); g.addColorStop(1, "#9A6A18"); ctx.fillStyle = g; ctx.shadowColor = "rgba(0,0,0,.4)"; ctx.shadowBlur = fs * 0.08; ctx.fillText(d, 0, 0);
      ctx.shadowBlur = 0; ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fillText(d, -fs * 0.03, -fs * 0.03); ctx.restore(); }); });
}
function uOma(t, lt, S) {
  const kt = S.k - S.s, fl = lt > kt - 0.05 ? Math.max(0, 0.45 - (lt - kt) * 0.7) : 0;
  scene3d(S, lt, { e0: [1.7, 1.6, 2.3], t0: [0, 1.15, -1.3], e1: [0.85, 1.42, 1.3], t1: [-0.05, 1.12, -1.35], fov: 52, hand: 0.55, roll0: 0.03, roll1: -0.01 }, U_WARM, U_IN, () => {
    livingRoom(t);
    box([0, 0, -0.85], 1.9, 0.74, 1.1, "#5A3A26", { cols: { top: "#E8E2D6" } });
    cake150([0, 0.76, -0.7], t, { flare: fl });
    box([0, 0, -1.75], 0.6, 0.48, 0.55, "#7A2A2A", { shadow: false }); box([0, 0.48, -2.0], 0.6, 0.75, 0.12, "#7A2A2A", { shadow: false });
    person([0, 0, -1.65], 0, t, { pose: "sit", seat: 0.48, outfit: "casual", top: "#7A3E5A", legs: "#3E3A44", hair: "#F0EEEA", hairStyle: "bun", glasses: true, old: true, smile: true, skin: SK.d, arms: ["sit", "wave"] });
    goldBalloons([-0.62, 1.62, -1.75], t);
    person([-0.95, 0, -0.55], 0.9, t, { s: 0.62, pose: "raise", raise: 0.7 + 0.3 * Math.sin(t * 6), partyHat: "#E5443D", hair: HAIR.blond, skin: SK.a, top: "#4FA3E0", legs: "#2A3048", smile: true });
    person([0.95, 0, -0.4], -0.8, t, { s: 0.55, pose: "wave", partyHat: "#F2C14E", hair: HAIR.black, hairStyle: "long", skin: SK.c, top: "#E88AB4", legs: "#3E4A62", smile: true });
    person([1.5, 0, -1.6], -0.5, t, { pose: "stand", arms: ["hold", "phone"], hair: HAIR.brown, hairStyle: "long", skin: SK.a, top: "#3E6A5A", smile: true, noShadow: true });
  });
}

// ================================================================ s17 "Seit 85 Jahren bekommt sie Rente." – her armchair, a mountain of pension letters; more rain down, 12 a year
const PILE = (() => { const a = []; for (let i = 0; i < 160; i++) { const r = Math.sqrt(rnd(i * 3)) * 0.9, a2 = rnd(i * 5) * 6.283, h = Math.max(0, 0.75 - r * 0.75) * (0.6 + rnd(i * 7) * 0.4); a.push({ p: [1.05 + Math.cos(a2) * r, h, -1.6 + Math.sin(a2) * r * 0.8], ry: rnd(i * 11) * 3, tl: (rnd(i * 13) - 0.5) * 0.6, k: i, o: h }); } return a.sort((x, y) => x.o - y.o); })();
function uRente85(t, lt, S) {
  scene3d(S, lt, { e0: [-0.6, 1.4, 2.1], t0: [0.4, 0.9, -1.6], e1: [-1.2, 1.9, 2.6], t1: [0.4, 1.0, -1.6], fov: 52, hand: 0.5, roll0: -0.02, roll1: 0.02 }, { ...U_WARM, amb: 0.42 }, U_IN, () => {
    livingRoom(t);
    plight([0.3, 2.3, -0.6], [1.0, 0.86, 0.66], 1.1, 3.2);
    box([-0.4, 0, -1.6], 0.95, 0.45, 0.85, "#6A3A44", { cols: { top: "#7A4650" } }); box([-0.4, 0.45, -1.98], 0.95, 0.75, 0.18, "#6A3A44", { shadow: false }); for (const sd of [-1, 1]) box([-0.4 + sd * 0.42, 0.45, -1.6], 0.14, 0.25, 0.85, "#6A3A44", { shadow: false });
    person([-0.4, 0, -1.55], 0.2, t, { pose: "sit", seat: 0.47, outfit: "casual", top: "#7A3E5A", legs: "#3E3A44", hair: "#F0EEEA", hairStyle: "bun", glasses: true, old: true, smile: true, skin: SK.d, arms: ["hold", "hold"], nod: 0.12 });
    { const hp = xf([0, 0.83, 0.42], [-0.4, 0, -1.55], 0.2); envelope(hp, 0.2, -0.9, t); }
    const n = Math.floor(clamp((lt + 0.3) / 2.6) * PILE.length); for (let i = 0; i < n; i++) { const P = PILE[i]; obox(P.p, rotY([0.11, 0, 0], P.ry), [0, 0.006, 0], rotY([0, P.tl * 0.05, 0.075], P.ry), i % 5 ? "#EDE6D6" : "#E6DCC6", { top: i % 7 ? "#F2ECDE" : "#F0D8D0" }); }
    for (let i = 0; i < 22; i++) { const ph = (lt * 0.8 + rnd(i * 3)) % 1, p = [0.4 + (rnd(i * 5) - 0.5) * 2.2, 2.6 - ph * 2.6, -1.5 + (rnd(i * 7) - 0.5) * 1.6], a = t * (2 + rnd(i)) + i;
      if (p[1] > 0.3) obox(p, rotY([0.11 * Math.cos(a * 0.7), 0.05 * Math.sin(a), 0], a), [0, 0.004, 0], rotY([0, 0.04 * Math.cos(a), 0.075], a + 1), "#EDE6D6", { both: true }); }
  });
}

// ================================================================ s18 "Und wer bezahlt das? Du." – your hands hold the opened letter from the hallway: RECHNUNG – zahlungspflichtig: DU
function letterRig(c, t, o = {}) {   // A4 sheet held at the bottom corners, facing the camera
  const N = v3.norm(v3.sub(CAM.e, c)), Xs = v3.norm(v3.sub(CAM.right, v3.mul(N, v3.dot(CAM.right, N)))), Ys = v3.cross(N, Xs), w = 0.21, h = 0.297, skin = o.skin || SK.b, sleeve = o.sleeve || "#3A3F4A";
  const P = (x, y, z = 0) => v3.add(c, v3.add(v3.mul(Xs, x), v3.add(v3.mul(Ys, y), v3.mul(N, z))));
  obox(c, v3.mul(Xs, w / 2), v3.mul(Ys, h / 2), v3.mul(N, 0.0006), "#F4F1EA");
  const p00 = P(-w / 2, h / 2, 0.001), p10 = P(w / 2, h / 2, 0.001), p01 = P(-w / 2, -h / 2, 0.001);
  FACES.push({ z: toView(c)[2], zs: -0.012, l: 1, a: 1, fn: () => { ctx.save(); if (affineTo(p00, p10, p01, 630, 891)) letterUI(t, o); ctx.restore(); } });
  plight(P(0, 0.1, 0.25), [1.0, 0.92, 0.8], 1.2, 0.9);
  for (const sd of [-1, 1]) { const palm = P(sd * (w / 2 - 0.01), -h / 2 + 0.03, -0.022); ellip(palm, 0.03, 0.045, 0.015, skin, { nl: 5, no: 8, zs: 0.08 });
    for (let f = 0; f < 3; f++) { const y = -h / 2 + 0.07 - f * 0.024, a = P(sd * (w / 2 - 0.005), y, -0.01), b = P(sd * (w / 2 + 0.008), y + 0.004, 0); tube(a, b, 0.009, 0.0085, skin, { n: 8, zs: 0.08, capB: true }); }
    tube(P(sd * (w / 2 + 0.012), -h / 2 - 0.01, -0.004), P(sd * (w / 2 - 0.03), -h / 2 + 0.035, 0.006), 0.012, 0.01, skin, { n: 8, zs: -0.06, capB: true });
    const wrist = P(sd * (w / 2 + 0.01), -h / 2 - 0.03, -0.035), elbow = v3.add(wrist, v3.add(v3.mul(Ys, -0.32), v3.add(v3.mul(N, 0.1), v3.mul(Xs, sd * 0.2))));
    tube(palm, wrist, 0.027, 0.029, skin, { n: 6, zs: 0.08 }); tube(v3.add(wrist, v3.mul(v3.sub(elbow, wrist), 0.1)), elbow, 0.05, 0.075, sleeve, { n: 8, zs: 0.08, capA: true, capCol: mixh(sleeve, "#000000", 0.35) }); }
}
function letterUI(t, o) {   // 630 × 891
  ctx.fillStyle = "#F6F3EC"; ctx.fillRect(0, 0, 630, 891); ctx.textBaseline = "alphabetic"; ctx.textAlign = "left";
  ctx.fillStyle = "#2A2E36"; ctx.font = UIF(30, 800); ctx.fillText("RENTENKASSE", 48, 80); ctx.font = UIF(20, 600); ctx.fillStyle = "#6A6E76"; ctx.fillText("Postfach 1 · 00000 Überall", 48, 110);
  ctx.fillStyle = "#2A2E36"; ctx.font = UIF(26, 700); ctx.fillText("An:", 48, 200); ctx.font = UIF(40, 800); ctx.fillText("DICH", 110, 202);
  ctx.save(); ctx.translate(315, 330); ctx.rotate(-0.08); ctx.strokeStyle = "#D23A30"; ctx.lineWidth = 9; ctx.strokeRect(-215, -62, 430, 116); ctx.fillStyle = "#D23A30"; ctx.font = UIF(84, 800); ctx.textAlign = "center"; ctx.fillText("RECHNUNG", 0, 26); ctx.restore();
  ctx.fillStyle = "#2A2E36"; ctx.font = UIF(26, 600); const L = [["Renten für:", "alle, für immer"], ["Betrag:", "jeden Monat"], ["Laufzeit:", "unbegrenzt"]];
  L.forEach(([a, b], i) => { ctx.fillStyle = "#6A6E76"; ctx.fillText(a, 48, 470 + i * 54); ctx.fillStyle = "#2A2E36"; ctx.fillText(b, 250, 470 + i * 54); });
  ctx.fillStyle = "#2A2E36"; ctx.font = UIF(30, 700); ctx.fillText("Zahlungspflichtig:", 48, 690);
  const k = o.du || 0; ctx.save(); ctx.translate(430, 760); ctx.scale(1 + k * 0.25, 1 + k * 0.25); ctx.fillStyle = k > 0.01 ? "#D23A30" : "#2A2E36"; ctx.font = UIF(96, 900); ctx.textAlign = "center"; ctx.fillText("DU", 0, 30); ctx.restore();
  ctx.fillStyle = "rgba(0,0,0,.06)"; ctx.fillRect(0, 440, 630, 2);
}
function uDu(t, lt, S) {
  const kt = S.k - S.s, du = lt > kt - 0.03 ? eout(clamp((lt - kt + 0.03) / 0.15)) * Math.max(0.4, 1 - (lt - kt) * 0.8) : 0;
  scn(lt, [0.02, 1.6, 0.02], v3.lerp([0, 1.46, -0.86], [0.03, 1.33, -0.86], smooth(kt - 0.1, kt + 0.2, lt)), lerp(48, 40, smooth(kt - 0.1, kt + 0.15, lt)), { ...U_ROOMN, amb: 0.32 }, U_IN, () => {
    hallway(t, { feet: 0 });
    letterRig([0, 1.38, -0.75], t, { du, skin: SK.a });
  }, { hand: 0.6 });
}

// ================================================================ s19 "Jeden Monat. Bis in alle Ewigkeit." – a wall calendar: the pages tear off and fly at you, faster and faster – the year runs away to infinity
const MON = ["JANUAR", "FEBRUAR", "MÄRZ", "APRIL", "MAI", "JUNI", "JULI", "AUGUST", "SEPTEMBER", "OKTOBER", "NOVEMBER", "DEZEMBER"];
const ewigM = (lt) => Math.floor(Math.exp(lt * 2.55) - 1);
function uEwig(t, lt, S) {
  const kt = S.k - S.s, m = ewigM(lt), inf = lt > kt - 0.05;
  scene3d(S, lt, { e0: [0.25, 1.66, 1.3], t0: [0, 1.75, -1], e1: [0.06, 1.62, 0.7], t1: [0, 1.75, -1], fov: 48, hand: 0.5 + clamp(lt / 3) * 0.8, roll0: -0.02, roll1: 0.03, lin: true }, { ...U_WARM, amb: 0.4 }, U_IN, () => {
    roomShell(-2, 2, -1.0, 2, 2.6, { floor: "#4A3A30", ceil: "#2A2624", wall: "#7A6A5A", back: "#857360" }, 1.0);
    plight([0.6, 2.0, 0.3], [1.0, 0.82, 0.6], 1.3, 2.6); glowAt([0.9, 2.1, 0.2], 0.6, "255,210,150", 0.3);
    box([0, 2.03, -0.97], 0.04, 0.04, 0.04, "#8A8A8A", { shadow: false });
    const page = (c, yr, mo, rot) => screenQuad(rot(-0.26, 0.38), rot(0.26, 0.38), rot(-0.26, -0.34), 300, 415, () => { ctx.fillStyle = "#F4F1EA"; ctx.fillRect(0, 0, 300, 415); ctx.fillStyle = "#C23B32"; ctx.fillRect(0, 0, 300, 92);
      ctx.fillStyle = "#FFFFFF"; ctx.font = UIF(yr.length > 5 ? 50 : 60, 800); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(yr, 150, 50); ctx.fillStyle = "#2A2E36"; ctx.font = UIF(30, 800); ctx.fillText(mo, 150, 134);
      ctx.font = UIF(22, 600); ctx.fillStyle = "#6A6E76"; for (let r = 0; r < 5; r++) for (let k = 0; k < 7; k++) { const d = r * 7 + k + 1; if (d <= 31) ctx.fillText(String(d), 36 + k * 38, 186 + r * 44); }
      ctx.strokeStyle = "#D23A30"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(36 + 2 * 38, 186, 18, 0, 7); ctx.stroke(); ctx.fillStyle = "#D23A30"; ctx.font = UIF(18, 800); ctx.fillText("ZAHLEN", 150, 400); }, -0.03);
    const cur = (k) => ({ yr: inf ? "∞" : String(2026 + Math.floor(k / 12)), mo: inf ? "FÜR IMMER" : MON[k % 12] });
    const c0 = [0, 1.62, -0.985]; { const C = cur(m); page(c0, C.yr, C.mo, (x, y) => [c0[0] + x, c0[1] + y, c0[2]]); }
    for (let j = 1; j <= 7; j++) { const k = m - j; if (k < 0) break; const tk = Math.log(k + 2) / 2.55, age = lt - tk; if (age < 0 || age > 0.55) continue; const C = cur(k), u = age / 0.55, sd = k % 2 ? 1 : -1;
      const ctr = [c0[0] + sd * u * 0.8, c0[1] + 0.25 * u - 1.2 * u * u, c0[2] + u * 1.6], a = u * 2.6 * sd, b = u * 1.4;
      page(ctr, C.yr, C.mo, (x, y) => { const p = rotY([x, y * Math.cos(b), y * Math.sin(b)], a); return [ctr[0] + p[0], ctr[1] + p[1], ctr[2] + p[2]]; }); }
  });
}

// ================================================================ s20 "Ein Tier schafft das wirklich: die unsterbliche Qualle." – deep blue water, light shafts, a glowing jellyfish turns towards you
const U_SEA = { haze: [8, 50, 82], fog: { near: 2, far: 26, max: 0.82 }, amb: 0.5, dif: 0.35, light: [0.1, 1, 0.2], shadowA: 0.1, shadow: "#02101A" };
const U_SEASKY = ["#3FA6D8", "#0B4A74", "#03182A"];
function seaBed(t) { G([[-30, -3, -30], [-30, -3, 12], [30, -3, 12], [30, -3, -30]], "#5E7A6E"); for (const [x, z, r] of [[-2.5, -4, 1.4], [3, -6, 2], [-6, -9, 2.4], [1.2, -1.5, 0.7], [6, -2, 1.2]]) rockAt([x, -3, z], r, "#2E4450");
  for (let i = 0; i < 5; i++) beam([(i - 2) * 3.5 + Math.sin(t * 0.3 + i) * 0.6, 8, -4 - i], [(i - 2) * 2.6, -3, -2 - i * 0.8], 1.3, "160,220,255", 0.09); }
function uQualle(t, lt, S) {
  const kt = S.k - S.s, a = lt * 0.42, c = [0, 0.15 + lt * 0.12, 0];
  scene3d(S, lt, { e0: [Math.sin(-0.6) * 3.6, 0.6, Math.cos(-0.6) * 3.6], t0: [0, 0.45, 0], e1: [Math.sin(0.5) * 2.7, 0.9, Math.cos(0.5) * 2.7], t1: [0, 0.85, 0], fov: 50, hand: 0.5, ease: 0.6, roll0: -0.05, roll1: 0.04 }, U_SEA, U_SEASKY, () => {
    seaBed(t);
    for (let i = 0; i < 5; i++) jelly([(rnd(i * 3) - 0.5) * 9, 1.5 + rnd(i * 5) * 3 + Math.sin(t * 0.5 + i) * 0.3, -5 - rnd(i * 7) * 8], t, { s: 0.5 + rnd(i) * 0.4, ph: i, alpha: 0.3, glowA: 0.5 });
    jelly(c, t, { s: 1, glowA: 0.6 + 0.6 * smooth(kt - 0.4, kt, lt) });
  });
}

// ================================================================ s21 "Wird sie alt, wird sie einfach wieder jung." – she grows dull, sinks onto a rock, shrinks to a polyp – rewind – and buds a brand-new young jellyfish
function uJung(t, lt, S) {
  const kt = S.k - S.s, sink = smooth(0.2, 1.4, lt), rw = lt > kt - 0.75, young = smooth(kt - 0.25, kt + 0.35, lt);
  scene3d(S, lt, { e0: [1.0, -1.6, 3.2], t0: [0, -1.85, 0], e1: [0.6, -1.9, 2.4], t1: [0, -1.95, 0], fov: 50, hand: 0.45, roll0: 0.04, roll1: -0.02 }, U_SEA, U_SEASKY, () => {
    seaBed(t); rockAt([0, -3, 0], 0.62, "#3A5060");
    if (!rw) { const s = lerp(1, 0.38, sink), c = [0, lerp(-0.6, -2.3, sink), 0];
      jelly(c, t * lerp(1, 0.4, sink), { s, col: mixh("#9FD8F0", "#8A949A", sink), inner: mixh("#F08A6A", "#8A6A60", sink), alpha: lerp(0.42, 0.3, sink), glowA: 1 - sink * 0.8, tent: 1 - sink * 0.7, tentA: 1 - sink * 0.6 }); }
    else { polyp([0, -2.45, 0], t, 1.0 + young * 0.4, mixh("#C0806A", "#FF9A70", young));
      if (young > 0.01) jelly([0.05, -2.2 + young * 0.55, 0.02], t * 1.4, { s: 0.25 + young * 0.25, col: "#B8ECFF", inner: "#FF8A60", alpha: 0.5, glowA: 1.2, glow: "180,240,255" }); }
  });
}

// ================================================================ s22 "Würdest du für immer leben wollen? Ja oder nein?" – the hospital room at night: the bed is empty, the sand in the hourglass runs UP
function uCta(t, lt, S) {
  const j = S.j - S.s, n = S.n - S.s, fl = lt > n ? (lt < n + 0.25 ? (rnd(Math.floor(lt * 40)) > 0.5 ? 1 : 0.2) : 0.35) : 1;
  scene3d(S, lt, { e0: [0.15, 1.28, -0.55], t0: [-0.72, 0.95, -2.0], e1: [-0.25, 1.12, -1.0], t1: [-0.72, 0.9, -2.0], fov: 50, hand: 0.4, roll0: 0.02, roll1: -0.02 }, { ...U_ROOMN, amb: 0.3 * fl + 0.05 }, U_IN, () => {
    hospRoom(t, { light: 0.05, rain: true, glass: { up: true, u: clamp(lt / 3.4) } });
    monitor3(HR.mon, t, { amp: () => 1, bpm: 60, hr: 60, li: lt > j && lt < j + 0.3 ? 2.0 : 0.8 });
    hbed(HR.bed, 0, t, { empty: true });
    plight([-0.72, 1.4, -1.6], [0.9, 0.75, 0.5], 0.8 * fl, 1.2);
  });
}

Object.assign(DRAW, { ecg: uEcg, ward: uWard, brief: uBrief, party: uParty, bestatter: uBestatter, jahr: uJahr, altern: uAltern, babys: uBabys, niemand: uNiemand, erde: uErde, klinik: uKlinik,
  krank: uKrank, wohnung: uWohnung, rentner: uRentner, kasse: uKasse, oma: uOma, rente85: uRente85, du: uDu, ewig: uEwig, qualle: uQualle, jung: uJung, cta: uCta });

// ---- screen effects per scene (after the 3D world, before the text)
function sceneFX(t, S, lt) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const kt = S.k - S.s;
  if (S.id === "ecg") { const vt = lt + (S.vt0 || 0), w = Math.max(0, 1 - Math.abs(vt - 1.35) / 0.17);
    if (w > 0) { ctx.globalAlpha = 0.35 * w; for (let i = 1; i <= 4; i++) ctx.drawImage(cv, -i * 26 * w, 0); ctx.globalAlpha = 1; }
    if (vt > -0.3 && vt < ECG_ON) { const p = 0.5 + 0.5 * Math.sin(vt * 14); const g = ctx.createRadialGradient(540, 1050, 380, 540, 1050, 1250); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, `rgba(160,10,10,${0.4 * p})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    if (vt >= ECG_ON + 0.05 && vt < ECG_ON + 0.2) { ctx.fillStyle = `rgba(200,255,220,${0.3 * (1 - (vt - ECG_ON - 0.05) / 0.15)})`; ctx.fillRect(0, 0, W, H); } }
  if (S.id === "party") { for (let i = 0; i < 90; i++) { const x = (rnd(i * 3) * 1200 + Math.sin(t * 2 + i) * 40) % 1180 - 50, y = ((rnd(i * 5) * 2100 + lt * (260 + rnd(i * 7) * 300)) % 2100) - 100, a = t * (3 + rnd(i) * 4) + i;
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(1, Math.abs(Math.cos(a * 1.3)) + 0.15); ctx.fillStyle = ["#E5443D", "#F2C14E", "#4FA3E0", "#F3EEE4", "#7FD08A"][i % 5]; ctx.fillRect(-9, -5, 18, 10); ctx.restore(); } }
  if (S.id === "jahr" && lt > S.p - S.s) { const fu = lt - (S.p - S.s);
    ctx.fillStyle = "rgba(0,0,0,.16)"; for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 1.5);
    const by = ((fu * 900) % (H + 300)) - 150; ctx.fillStyle = "rgba(255,255,255,.08)"; ctx.fillRect(0, by, W, 60); ctx.fillStyle = "rgba(255,255,255,.18)"; for (let i = 0; i < 40; i++) ctx.fillRect(rnd(i * 3 + Math.floor(fu * 30)) * W, by + rnd(i * 5) * 60, 30 + rnd(i * 7) * 90, 2);
    ctx.globalCompositeOperation = "screen"; ctx.globalAlpha = 0.18; ctx.drawImage(cv, 6, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "rgba(243,238,228,.9)"; ctx.font = SERIF(54, 700); ctx.textAlign = "right"; ctx.fillText("▶▶", 1010, 1790); }
  if (S.id === "altern") { const s = ageStage(lt), fl = lt - AGEST[s][0]; if (s > 0 && fl < 0.1) { ctx.fillStyle = `rgba(255,250,240,${0.35 * (1 - fl / 0.1)})`; ctx.fillRect(0, 0, W, H); } }
  if (S.id === "krank" && lt > kt - 1.1) { ctx.fillStyle = "rgba(0,0,0,.1)"; for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 1.5); ctx.fillStyle = "rgba(243,238,228,.9)"; ctx.font = SERIF(54, 700); ctx.textAlign = "right"; ctx.fillText("▶▶", 1010, 1790); }
  if (S.id === "oma" && lt > kt - 0.05) { const u = lt - kt + 0.05; for (let i = 0; i < 70; i++) { const ang = -Math.PI / 2 + (rnd(i * 3) - 0.5) * 2.2, sp = 900 + rnd(i * 5) * 900, x = 540 + Math.cos(ang) * sp * u, y = 1250 + Math.sin(ang) * sp * u + 900 * u * u, a = t * 6 + i;
    if (y > H + 20) continue; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(1, Math.abs(Math.cos(a)) + 0.2); ctx.fillStyle = ["#E5443D", "#F2C14E", "#4FA3E0", "#F3EEE4", "#E88AB4"][i % 5]; ctx.fillRect(-10, -6, 20, 12); ctx.restore(); } }
  if (S.id === "du" && lt > kt - 0.03) { const hb = Math.max(0, Math.sin((lt - kt) * 7.5 + 1.6)) ** 6; const g = ctx.createRadialGradient(540, 1050, 300, 540, 1050, 1150); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, `rgba(140,10,10,${0.25 + 0.3 * hb})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (lt - kt < 0.08) { ctx.fillStyle = "rgba(255,255,255,.3)"; ctx.fillRect(0, 0, W, H); } }
  if (S.id === "ewig" && lt > kt - 0.05 && lt < kt + 0.1) { ctx.fillStyle = "rgba(255,255,255,.3)"; ctx.fillRect(0, 0, W, H); }
  if (S.id === "jung" && lt > kt - 0.75 && lt < kt + 0.05) { const u = lt - kt + 0.75;   // VHS rewind
    ctx.fillStyle = "rgba(0,0,0,.18)"; for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 1.5); for (let b = 0; b < 3; b++) { const by = H - ((u * 1600 + b * 700) % (H + 200)); ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.fillRect(0, by, W, 46); }
    ctx.globalCompositeOperation = "screen"; ctx.globalAlpha = 0.22; ctx.drawImage(cv, -7, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; ctx.fillStyle = "rgba(243,238,228,.9)"; ctx.font = SERIF(54, 700); ctx.textAlign = "right"; ctx.fillText("◀◀", 1010, 1790); }
  if (S.id === "jung" && lt > kt - 0.06 && lt < kt + 0.1) { ctx.fillStyle = "rgba(220,245,255,.4)"; ctx.fillRect(0, 0, W, H); }
  if (S.id === "qualle") dustFX(t, 70, "200,235,255", 0.5);
  if (S.id === "jung") dustFX(t, 50, "200,235,255", 0.45);
  ctx.restore();
}
