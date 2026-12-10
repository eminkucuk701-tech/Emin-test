// ---------------------------------------------------------------- Folge 32 – text layer over the 3D world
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
  ctx.font = SERIF(132, 800); ctx.fillStyle = WH; ctx.fillText("ALLE POLITIKER", 540, 330);
  ctx.font = SERIF(196, 800); ctx.fillStyle = RD; ctx.fillText("WEG?", 540, 500); const w = ctx.measureText("WEG?").width; ctx.shadowBlur = 0; ctx.fillRect(540 - w / 2, 598, w, 12); ctx.restore();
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
    case "vanish": return ["POLITIKER IM AMT", fmtDE(Math.max(0, 630 - Math.floor(630 * clamp((lt - 0.25) / 1.6) ** 0.8))), "SIE VERSCHWINDEN"];
    case "seats": return ["SITZE BESETZT", "0 / 630", "BUNDESTAG: LEER"];
    case "chair": return ["OHNE REGIERUNG", "TAG 1 · 00:00", "DER STUHL IST FREI"];
    case "phone": return ["OHNE REGIERUNG", "TAG 1 · 07:00", "EILMELDUNG"];
    case "door": return ["OHNE REGIERUNG", "TAG 1 · 07:02", "WO IST DAS CHAOS?"];
    case "bus": return ["OHNE REGIERUNG", "TAG 1 · 07:04", "BUS: PÜNKTLICH"];
    case "services": return ["OHNE REGIERUNG", "TAG 1 · 07:09", "ALLES LÄUFT WEITER"];
    case "dienst": return ["ÖFFENTLICHER DIENST", fmtDE(roll(0, 5379975, Math.max(0.5, kt + 0.3))), "MENSCHEN, KEINE POLITIKER"];
    case "belgien": return ["BELGIEN 2010–2011", day(Math.max(1, Math.round(roll(1, 541, Math.max(0.5, kt + 0.4))))), "KEINE NEUE REGIERUNG"];
    case "jahr": return ["OHNE REGIERUNG", day(Math.max(1, Math.round(roll(1, 365, Math.max(0.6, S.e - S.s - 0.3), 0.15)))), "▶▶ EIN JAHR SPÄTER"];
    case "haushalt": return ["OHNE REGIERUNG", "TAG 365", "KEIN NEUER HAUSHALT"];
    case "noetig": return ["OHNE REGIERUNG", "TAG 371", "NUR DAS NÖTIGSTE · ART. 111 GG"];
    case "flut": return ["OHNE REGIERUNG", "TAG 402", "HOCHWASSER"];
    case "hilfe": return ["FLUTHILFE 2021", fmtDE(roll(0, 30e9, Math.max(0.5, kt + 0.3))) + " €", "VOM BUNDESTAG BESCHLOSSEN"];
    case "niemand": return ["FLUTHILFE HEUTE", fmtDE(lt < kt ? lerp(30e9, 0, eio(clamp(lt / Math.max(0.3, kt)))) : 0) + " €", "NIEMAND KANN ENTSCHEIDEN"];
    case "sitzt": return ["OHNE REGIERUNG", "TAG 409", "JEMAND SITZT DA"];
    case "gewaehlt": return ["OHNE REGIERUNG", "TAG 409", "NICHT GEWÄHLT"];
    case "markt": return ["OHNE REGIERUNG", "TAG 410", "VERSAMMLUNG"];
    case "wahl": return ["STIMMEN", fmtDE(roll(0, 1284, Math.max(0.5, kt + 0.6))), "ABSTIMMUNG"];
    case "erfunden": return ["SITZE BESETZT", fmtDE(Math.round(roll(0, 630, Math.max(0.5, S.e - S.s - 0.5)))) + " / 630", "NEUES PARLAMENT"];
    case "cta": return ["DEIN PLATZ?", "1 / 630", "KANDIDIERST DU?"];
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
  vanish: { bloom: 0.6, teal: 0.35, vig: 0.45 }, seats: { bloom: 0.55, teal: 0.4, vig: 0.5 }, chair: { bloom: 0.6, teal: 0.4, vig: 0.6 },
  phone: { bloom: 0.7, teal: 0.3, vig: 0.55 }, door: { bloom: 0.45, teal: 0.2, warm: 0.25, vig: 0.35 }, bus: { bloom: 0.45, teal: 0.2, warm: 0.25, vig: 0.35 }, services: { bloom: 0.5, teal: 0.2, warm: 0.2, vig: 0.35 },
  dienst: { bloom: 0.4, warm: 0.3, vig: 0.35 }, belgien: { bloom: 0.45, warm: 0.25, vig: 0.35 }, jahr: { bloom: 0.45, teal: 0.2, vig: 0.4 },
  haushalt: { bloom: 0.55, teal: 0.3, vig: 0.5 }, noetig: { bloom: 0.3, teal: 0.3, vig: 0.5 },
  flut: { bloom: 0.6, teal: 0.45, vig: 0.55, rain: 1.0, drops: 1 }, hilfe: { bloom: 0.55, teal: 0.45, vig: 0.5, rain: 0.8 }, niemand: { bloom: 0.6, teal: 0.45, vig: 0.6, rain: 1.0, drops: 1 },
  sitzt: { bloom: 0.65, teal: 0.45, vig: 0.65 }, gewaehlt: { bloom: 0.6, teal: 0.3, vig: 0.7, sat: 0.75 },
  markt: { bloom: 0.4, warm: 0.35, vig: 0.3 }, wahl: { bloom: 0.4, warm: 0.35, vig: 0.3 }, erfunden: { bloom: 0.55, warm: 0.3, vig: 0.35 }, cta: { bloom: 0.6, teal: 0.3, vig: 0.55 },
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
