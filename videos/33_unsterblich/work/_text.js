// ---------------------------------------------------------------- Folge 33 – text layer over the 3D world (same look as Folge 32)
// The user's rules: the sentence big at the top, the key word coloured, ONE font, THREE colours. Look of the reference: a serif (Crimson Pro), cream white text, red key word,
// a small HUD at the left (label · big live value · status line), screen-space weather, bloom and a film grade.
const SERIF = (s, w = 700) => `${w} ${s}px "Crimson Pro", Georgia, serif`;
const BG = "#0A1222", WH = "#F3EEE4", RD = "#E5443D";
const wa = (a) => `rgba(243,238,228,${a})`, ra = (a) => `rgba(229,68,61,${a})`, ba = (a) => `rgba(10,18,34,${a})`;
const SENT = SPOTK.sent;
const fmtDE = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

// ---- the sentence block at the top: big, word by word, key word red + underline
const SB = { top: 240, bot: 640, maxW: 940, lh: 1.08 }, sbCache = {};
function layoutSent(i) {
  if (sbCache[i]) return sbCache[i];
  const S = SENT[i];
  const lay = (size) => { ctx.font = SERIF(size, 700); const sp = ctx.measureText(" ").width + size * 0.08, tw = S.toks.map((w) => ctx.measureText(w).width), lines = []; let cur = [], w = 0;
    for (let k = 0; k < S.toks.length; k++) { if (cur.length && w + sp + tw[k] > SB.maxW) { lines.push({ ks: cur, w }); cur = []; w = 0; } w += (cur.length ? sp : 0) + tw[k]; cur.push(k); }
    lines.push({ ks: cur, w }); return { size, lines, sp, tw }; };
  const fits = (L, n) => L.lines.length <= n && L.lines.length * L.size * SB.lh <= SB.bot - SB.top;
  let L = null; for (let size = 118; size >= 80 && !L; size -= 4) { const c = lay(size); if (fits(c, 3)) L = c; }
  for (let size = 92; size >= 60 && !L; size -= 4) { const c = lay(size); if (fits(c, 4)) L = c; }
  return (sbCache[i] = L || lay(60));
}
function topScrim(a = 1) { const g = ctx.createLinearGradient(0, 0, 0, 820); g.addColorStop(0, ba(0.86 * a)); g.addColorStop(0.6, ba(0.62 * a)); g.addColorStop(1, ba(0)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 820); }
function coverTitle(a = 1, z = 1) {   // thumbnail / frame 0: <= 5 words, same font, same three colours; a < 1, z > 1 while it flies past the camera into the first sentence
  ctx.save(); ctx.globalAlpha = a; topScrim(1.05); ctx.translate(540, 420); ctx.scale(z, z); ctx.translate(-540, -420); ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 26; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = SERIF(150, 800); ctx.fillStyle = WH; ctx.fillText("NIEMAND", 540, 330);
  ctx.font = SERIF(150, 800); ctx.fillStyle = RD; ctx.fillText("STIRBT MEHR?", 540, 492); const w = ctx.measureText("STIRBT MEHR?").width; ctx.shadowBlur = 0; ctx.fillRect(540 - w / 2, 572, w, 12); ctx.restore();
}
function sentenceBlock(t) {
  const si = sceneAt(t), S = SCENES[si], i = S.si, L = layoutSent(i), Z = SENT[i];
  const u = si === 0 ? eout(clamp((t - 0.13) / 0.24)) : eout(clamp((t - S.s) / 0.22)), dy = 30 * (1 - u), size = L.size, Hh = L.lines.length * size * SB.lh, y0 = (SB.top + SB.bot) / 2 - Hh / 2 + size * 0.5 + dy;
  ctx.save(); ctx.globalAlpha = u; ctx.font = SERIF(size, 700); ctx.textBaseline = "middle"; ctx.textAlign = "left"; ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 20;
  L.lines.forEach((ln, r) => { let x = 540 - ln.w / 2; const y = y0 + r * size * SB.lh;
    for (const k of ln.ks) { const wt = Z.wt[k], said = !S.dim && t >= wt - 0.04, age = t - wt, key = Z.key[k];
      const pk = said && age < 0.18 ? 1 + Math.min(key ? 0.14 : 0.07, 0.5 * L.sp / L.tw[k]) * (1 - age / 0.18) : 1;   // pop, but never into the neighbours
      ctx.save(); ctx.translate(x + L.tw[k] / 2, y); ctx.scale(pk, pk); ctx.fillStyle = key ? (said ? RD : ra(0.4)) : (said ? WH : wa(0.36)); ctx.fillText(Z.toks[k], -L.tw[k] / 2, 0);
      if (key && said) { const q = eout(clamp(age / 0.25)); ctx.shadowBlur = 0; ctx.fillStyle = RD; ctx.fillRect(-L.tw[k] / 2, size * 0.46, L.tw[k] * q, size * 0.07); }
      ctx.restore(); x += L.tw[k] + L.sp; } });
  ctx.restore();
}

// ---- HUD (left, like the reference's HEART RATE block): label · live value · status line
const day = (n) => "TAG " + fmtDE(n);
function hudVals(t, S) {   // [label, value text, status]
  const lt = t - S.s, kt = S.k - S.s, id = S.id, roll = (a, b, d = 0.9, t0 = 0) => lerp(a, b, eout(clamp((lt - t0) / d)));
  switch (id) {
    case "ecg": { const vt = lt + (S.vt0 || 0); return ["HERZFREQUENZ", Math.round(ecgHr(vt)) + " /MIN", vt < ECG_ON ? "KEIN PULS" : "ER LEBT"]; }
    case "ward": return ["GERETTET · HEUTE", fmtDE(roll(0, 170000, Math.max(0.6, kt + 0.2))), "WELTWEIT"];
    case "brief": return ["POST FÜR DICH", "1 BRIEF", "ABSENDER: RENTENKASSE"];
    case "party": return ["TODESFÄLLE HEUTE", "0", "TAG 1 · PARTY"];
    case "bestatter": return ["TODESFÄLLE", "0", "BESTATTER: URLAUB"];
    case "jahr": { const ff = S.p - S.s; return ["OHNE TOD", "JAHR " + (lt < ff ? 1 : Math.min(10, 1 + Math.floor((lt - ff) / Math.max(0.3, S.e - S.p) * 10))), lt < ff ? "ALLES PERFEKT?" : "▶▶ VORSPULEN"]; }
    case "altern": return ["ALTER", AGEST[ageStage(lt)][1] + " JAHRE", "ALLE WERDEN ÄLTER"];
    case "babys": return ["GEBURTEN PRO JAHR", fmtDE(roll(0, 130e6, Math.max(0.6, kt + 0.2))), "WELTWEIT"];
    case "niemand": return ["TODESFÄLLE PRO JAHR", "0", "NIEMAND GEHT"];
    case "erde": return ["MENSCHEN AUF DER ERDE", fmtDE(Math.round(roll(8.2e9, 9.5e9, Math.max(0.6, kt + 0.2)) / 1e6) * 1e6), "+ 10 JAHRE"];
    case "klinik": return ["NOTAUFNAHME", "VOLL", "KEIN BETT FREI"];
    case "krank": { const ff = kt - 1.1; return ["IM KRANKENHAUS", Math.floor(clamp((lt - ff) / 1.35) * 45) + " JAHRE", lt < ff ? "WER KRANK IST …" : "JAHRZEHNTELANG"]; }
    case "wohnung": return ["DEINE TRAUMWOHNUNG", lt < kt - 0.05 ? "FREI?" : "BELEGT", lt < kt - 0.05 ? "IN DER WARTESCHLANGE" : "FÜR IMMER"];
    case "rentner": return ["RENTNER IN DEUTSCHLAND", fmtDE(roll(0, 21e6, Math.max(0.6, kt + 0.2))), "SCHON HEUTE"];
    case "kasse": return ["RENTE AUSGEZAHLT", "JAHR " + Math.floor(roll(2026, 2100, S.e - S.s)), "KEINER HÖRT AUF"];
    case "oma": return ["OMA", Math.round(roll(100, 150, Math.max(0.5, kt + 0.1))) + " JAHRE", "ALLES GUTE!"];
    case "rente85": return ["RENTE SEIT", Math.round(roll(0, 85, Math.max(0.5, kt + 0.2))) + " JAHREN", fmtDE(Math.round(roll(0, 1020, Math.max(0.5, kt + 0.2)))) + " ÜBERWEISUNGEN"];
    case "du": return ["ZAHLEN MUSS", lt < kt - 0.03 ? "???" : "DU", "RECHNUNG OFFEN"];
    case "ewig": return ["DU ZAHLST", lt > kt - 0.05 ? "∞" : "MONAT " + fmtDE(ewigM(lt) + 1), "BIS IN ALLE EWIGKEIT"];
    case "qualle": return ["TURRITOPSIS DOHRNII", "4,5 MM", "DIE UNSTERBLICHE QUALLE"];
    case "jung": return ["TURRITOPSIS DOHRNII", lt < kt - 0.75 ? "ALT" : lt < kt ? "◀◀" : "WIEDER JUNG", lt < kt - 0.75 ? "SINKT AUF DEN GRUND" : "ZURÜCK ZUM POLYPEN"];
    case "cta": return ["FÜR IMMER LEBEN?", "JA / NEIN", "SCHREIB ES UNTEN"];
  }
  return ["", "", ""];
}
function hud(t) {
  const si = sceneAt(t), S = SCENES[si]; if (si === 0 && t < 0.6) return;   // frame 0 stays clean for the thumbnail
  if (S.dim) return;
  const [lab, val, st] = hudVals(t, S), a = si === 0 ? clamp((t - 0.6) / 0.3) : 1, x = 60, y = 1380, sa = clamp((t - S.s) / 0.2);
  ctx.save(); ctx.globalAlpha = a;
  { const g = ctx.createRadialGradient(x + 190, y + 40, 20, x + 190, y + 40, 460); g.addColorStop(0, ba(0.55)); g.addColorStop(0.55, ba(0.3)); g.addColorStop(1, ba(0)); ctx.save(); ctx.translate(x + 190, y + 40); ctx.scale(1, 0.42); ctx.translate(-(x + 190), -(y + 40)); ctx.fillStyle = g; ctx.fillRect(x - 280, y - 420, 940, 940); ctx.restore(); }
  ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; ctx.shadowColor = "rgba(0,0,0,.75)"; ctx.shadowBlur = 16;
  ctx.font = SERIF(27, 700); ctx.fillStyle = wa(0.85); ctx.letterSpacing = "4px"; ctx.fillText(lab, x, y); ctx.letterSpacing = "0px";
  ctx.font = SERIF(74, 700); ctx.fillStyle = WH; ctx.fillText(val, x - 2, y + 72);
  if (st) { ctx.font = SERIF(30, 700); ctx.letterSpacing = "2px"; ctx.globalAlpha = a * sa; ctx.fillStyle = RD; ctx.fillText(st, x, y + 118); ctx.letterSpacing = "0px"; }
  ctx.restore();
}

// ---- per-scene screen effects (after the 3D world, before the text): weather, bloom, grade
const FX = {
  ecg: { bloom: 0.6, teal: 0.35, vig: 0.55 }, ward: { bloom: 0.55, teal: 0.35, vig: 0.5 }, brief: { bloom: 0.6, warm: 0.2, vig: 0.65 },
  party: { bloom: 0.75, warm: 0.25, vig: 0.4 }, bestatter: { bloom: 0.4, warm: 0.3, vig: 0.3 }, jahr: { bloom: 0.45, teal: 0.2, vig: 0.4 },
  altern: { bloom: 0.45, warm: 0.2, vig: 0.5 }, babys: { bloom: 0.25, warm: 0.15, vig: 0.45 }, niemand: { bloom: 0.6, teal: 0.3, vig: 0.6 },
  erde: { bloom: 0.7, vig: 0.4 }, klinik: { bloom: 0.3, teal: 0.45, vig: 0.55, rain: 1.0, drops: 1 }, krank: { bloom: 0.5, teal: 0.25, vig: 0.5 },
  wohnung: { bloom: 0.4, warm: 0.3, vig: 0.3 }, rentner: { bloom: 0.4, warm: 0.3, vig: 0.3 }, kasse: { bloom: 0.4, warm: 0.25, vig: 0.4 },
  oma: { bloom: 0.7, warm: 0.35, vig: 0.5 }, rente85: { bloom: 0.55, warm: 0.3, vig: 0.45 }, du: { bloom: 0.5, vig: 0.6, sat: 0.6 },
  ewig: { bloom: 0.5, warm: 0.25, vig: 0.55 }, qualle: { bloom: 0.8, teal: 0.2, vig: 0.5 }, jung: { bloom: 0.8, teal: 0.2, vig: 0.5 }, cta: { bloom: 0.6, teal: 0.35, vig: 0.6 },
};
function postFX(t) {
  const si = sceneAt(t), S = SCENES[si], lt = t - S.s, F = FX[S.id] || {};
  if (F.rain) rainFX(t, F.rain, { ang: 0.12 });
  if (F.bloom) bloom(F.bloom);
  if (F.drops) lensDrops(t, 12, 1);
  grade({ teal: F.teal, warm: F.warm, sat: F.sat ? F.sat * clamp(lt / 0.25) : 0, vig: F.vig });
  if (typeof sceneFX === "function") sceneFX(t, S, lt);
}
function hudSpot(t) {
  postFX(t);
  if (SPOTK.cover) { coverTitle(); return; }
  topScrim(); sentenceBlock(t); hud(t);
  if (t < 0.2) { const q = clamp(t / 0.2); coverTitle(1 - eio(q), 1 + 0.45 * eout(q)); }   // frame 0 = the thumbnail title over the moving hall; it flies past the camera in 0.2 s (no separate cover frame)
}
