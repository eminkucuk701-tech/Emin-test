// ---------------------------------------------------------------- Folge 31 v2 – text layer over the 3D world
// The user's rules: the sentence big at the top, the key word coloured, ONE font (Montserrat), THREE text colours (night blue, cream white, signal yellow).
// From the reference ("What if you fell off a cruise ship?"): a small HUD at the left – label, big live counter, one status line – plus screen-space weather.
const BG = "#0D1B3A", WH = "#F5F1E6", YE = "#FFC83D";
const wa = (a) => `rgba(245,241,230,${a})`, ya = (a) => `rgba(255,200,61,${a})`, ba = (a) => `rgba(13,27,58,${a})`;
const SENT = SPOTK.sent;
function T(s, x, y, size, col = WH, o = {}) { txt(s, x, y, MS(size, o.w || 900), col, o); }
const fmtDE = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

// ---- the sentence block at the top (rule 3): big, word by word, key word in yellow
const SB = { top: 250, bot: 650, maxW: 930, lh: 1.12 }, sbCache = {};
function layoutSent(i) {
  if (sbCache[i]) return sbCache[i];
  const S = SENT[i];
  const lay = (size) => { ctx.font = MS(size, 900); const sp = ctx.measureText(" ").width + size * 0.1, tw = S.toks.map((w) => ctx.measureText(w).width), lines = []; let cur = [], w = 0;
    for (let k = 0; k < S.toks.length; k++) { if (cur.length && w + sp + tw[k] > SB.maxW) { lines.push({ ks: cur, w }); cur = []; w = 0; } w += (cur.length ? sp : 0) + tw[k]; cur.push(k); }
    lines.push({ ks: cur, w }); return { size, lines, sp, tw }; };
  const fits = (L, n) => L.lines.length <= n && L.lines.length * L.size * SB.lh <= SB.bot - SB.top;
  let L = null; for (let size = 104; size >= 72 && !L; size -= 4) { const c = lay(size); if (fits(c, 3)) L = c; }
  for (let size = 84; size >= 56 && !L; size -= 4) { const c = lay(size); if (fits(c, 4)) L = c; }
  return (sbCache[i] = L || lay(56));
}
function topScrim(a = 1) { const g = ctx.createLinearGradient(0, 0, 0, 860); g.addColorStop(0, ba(0.9 * a)); g.addColorStop(0.62, ba(0.72 * a)); g.addColorStop(1, ba(0)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 860); }
function coverTitle() {   // thumbnail / frame 0: <= 5 words, same font, same three colours
  topScrim(1.05); ctx.save(); ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 24;
  T("ALLE MENSCHEN", 540, 320, 100, WH); T("AUF 1 INSEL?", 540, 455, 124, YE);
  ctx.font = MS(124, 900); const w = ctx.measureText("AUF 1 INSEL?").width; ctx.fillStyle = YE; ctx.fillRect(540 - w / 2, 528, w, 12); ctx.restore();
}
function sentenceBlock(t) {
  const si = sceneAt(t), S = SCENES[si], i = S.si, L = layoutSent(i), Z = SENT[i];
  const u = si === 0 ? 1 : eout(clamp((t - S.s) / 0.22)), dy = 34 * (1 - u), size = L.size, H = L.lines.length * size * SB.lh, y0 = (SB.top + SB.bot) / 2 - H / 2 + size * 0.5 + dy;
  ctx.save(); ctx.globalAlpha = u; ctx.font = MS(size, 900); ctx.textBaseline = "middle"; ctx.textAlign = "left"; ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 18;
  L.lines.forEach((ln, r) => { let x = 540 - ln.w / 2; const y = y0 + r * size * SB.lh;
    for (const k of ln.ks) { const wt = Z.wt[k], said = !S.dim && t >= wt - 0.04, age = t - wt, key = Z.key[k];
      const pk = said && age < 0.18 ? 1 + Math.min(key ? 0.16 : 0.08, 0.5 * L.sp / L.tw[k]) * (1 - age / 0.18) : 1;   // pop, but never into the neighbours
      ctx.save(); ctx.translate(x + L.tw[k] / 2, y); ctx.scale(pk, pk); ctx.fillStyle = key ? (said ? YE : ya(0.38)) : (said ? WH : wa(0.38)); ctx.fillText(Z.toks[k], -L.tw[k] / 2, 0);
      if (key && said) { const q = eout(clamp(age / 0.25)); ctx.shadowBlur = 0; ctx.fillStyle = YE; ctx.fillRect(-L.tw[k] / 2, size * 0.5, L.tw[k] * q, size * 0.08); }
      ctx.restore(); x += L.tw[k] + L.sp; } });
  ctx.restore();
}

// ---- HUD (left, like the reference's HEART RATE block): label · live counter · status line
const STATUS = { island: "ALLE AUF EINER INSEL", korsika: "1 M² PRO KOPF", mehr: "WAS, WENN ES MEHR WERDEN?", acht: "ÜBER 8 MILLIARDEN", babys: "+4 GEBURTEN PRO SEKUNDE",
  sterben: "−2 TODESFÄLLE PRO SEKUNDE", jahr: "+69 MILLIONEN PRO JAHR", essen: "ENGPASS 1 · ESSEN", hunger: "645 MIO. HUNGERN", muell: "1/5 LANDET IM MÜLL", wasser: "ENGPASS 2 · WASSER",
  trink: "2,1 MRD. OHNE SICHERES WASSER", erde: "ENGPASS 3 · DIE ERDE", erden: "VERBRAUCH: 1,7 ERDEN", juli: "NATURBUDGET: AUFGEBRAUCHT", kurve: "PROGNOSE: 10,3 MRD.",
  frage: "…", schrumpf: "DANACH: RÜCKGANG", kinder: "KINDER PRO FRAU", zahl: "NICHT DIE ZAHL IST DAS PROBLEM", teilen: "WIE WIR VERBRAUCHEN UND TEILEN", voll: "IST DIE ERDE VOLL?" };
const MONTHS = ["JANUAR", "FEBRUAR", "MÄRZ", "APRIL", "MAI", "JUNI", "30. JULI"];
function hudVals(t, S) {   // [label, counter value, status, status colour]
  const lt = t - S.s, kt = S.k - S.s, base = 8.2e9 + 2.2 * t;
  const id = S.id;
  if (id === "kurve") { const yr = lerp(1950, 2100, clamp(lt / (kt + 0.15)) ** 0.9), y2 = Math.min(yr, 2084); return ["PROGNOSE · " + Math.floor(Math.max(2026, y2)), yr < 2026 ? base : popAt(y2) * 1e9, STATUS.kurve]; }
  if (id === "frage") return ["PROGNOSE · 2084", 10.3e9, STATUS.frage];
  if (id === "schrumpf") { const u = clamp((lt - 0.05) / 1.4); return ["PROGNOSE · " + Math.floor(lerp(2084, 2100, u)), lerp(10.3e9, 10.18e9, eio(u)), STATUS.schrumpf]; }
  if (id === "babys") return ["MENSCHEN AUF DER ERDE", base + Math.floor(Math.max(0, lt - 0.1) * 4), STATUS.babys];
  if (id === "acht") { const u = clamp(lt / Math.max(0.3, kt)); return ["MENSCHEN AUF DER ERDE", lerp(1, base, eout(u) ** 0.35 * u), STATUS.acht]; }
  if (id === "juli") { const m = Math.min(6, Math.floor(clamp(lt / (kt + 0.05)) * 6.999)); return ["MENSCHEN AUF DER ERDE", base, lt >= kt ? STATUS.juli : "NATURBUDGET BIS: " + MONTHS[m]]; }
  if (id === "island" && S.dim) return ["MENSCHEN AUF DER ERDE", base, STATUS.island];
  return ["MENSCHEN AUF DER ERDE", base, STATUS[id] || ""];
}
function hud(t) {
  const si = sceneAt(t), S = SCENES[si]; if (si === 0 && t < 0.6) return;   // frame 0 stays clean for the thumbnail
  const [lab, val, st] = hudVals(t, S), a = si === 0 ? clamp((t - 0.6) / 0.3) : S.dim ? clamp((DUR - 0.12 - t) / 0.4) : 1, x = 60, y = 1372;   // the loop end fades the HUD out to match the clean frame 0
  const sa = clamp((t - S.s) / 0.2), red = S.id === "juli" && t >= S.k;
  ctx.save(); ctx.globalAlpha = a;
  { const g = ctx.createRadialGradient(x + 170, y + 50, 20, x + 170, y + 50, 420); g.addColorStop(0, ba(0.5)); g.addColorStop(0.55, ba(0.3)); g.addColorStop(1, ba(0)); ctx.save(); ctx.translate(x + 170, y + 50); ctx.scale(1, 0.45); ctx.translate(-(x + 170), -(y + 50)); ctx.fillStyle = g; ctx.fillRect(x - 260, y - 380, 860, 860); ctx.restore(); }   // soft shade behind the counter: readable over white bassinets or snow
  ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; ctx.shadowColor = "rgba(0,0,0,.7)"; ctx.shadowBlur = 16;
  ctx.font = MS(24, 800); ctx.fillStyle = wa(0.85); ctx.letterSpacing = "3px"; ctx.fillText(lab, x, y); ctx.letterSpacing = "0px";
  ctx.font = MS(62, 900); ctx.fillStyle = WH; ctx.fillText(fmtDE(val), x - 2, y + 66);
  if (st) { ctx.font = MS(28, 900); ctx.globalAlpha = a * sa; const w = ctx.measureText(st).width; ctx.shadowBlur = 0; ctx.fillStyle = ba(0.72); ctx.fillRect(x - 12, y + 86, w + 24, 44);
    ctx.fillStyle = YE; ctx.fillText(st, x, y + 118); ctx.fillRect(x - 12, y + 86, 6, 44); }
  ctx.restore();
}

// ---- screen-space weather and grade per scene (after the 3D world, before the text)
function postFX(t) {
  const si = sceneAt(t), S = SCENES[si], lt = t - S.s, id = S.id;
  if (id === "hunger") rainFX(t, 1.1, { ang: 0.12 });
  else if (id === "mehr" || id === "kurve" || id === "schrumpf") rainFX(t, 0.45, { ang: 0.1, a: 0.8 });
  else if (id === "frage") { rainFX(t, 0.6, { ang: 0.1, freeze: S.s }); ctx.save(); ctx.globalCompositeOperation = "saturation"; ctx.fillStyle = `rgba(128,128,128,${0.75 * clamp(lt / 0.3)})`; ctx.fillRect(0, 0, W, H); ctx.restore();
    const hb = Math.max(0, Math.sin(lt * 7.5)) ** 8; const g = ctx.createRadialGradient(540, 1000, 380, 540, 1000, 1200); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, `rgba(0,0,0,${0.35 + 0.25 * hb})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  else if (id === "essen" || id === "juli") dustFX(t, 60, "255,214,160", 0.55);
  else if (id === "trink") dustFX(t, 40, "255,236,200", 0.45);
  else if (id === "erde" || id === "erden" || id === "voll") dustFX(t, 0, "255,255,255", 0);
  if (id === "trink" || id === "essen") { ctx.save(); ctx.globalCompositeOperation = "soft-light"; ctx.fillStyle = "rgba(255,170,80,.35)"; ctx.fillRect(0, 0, W, H); ctx.restore(); }
}
function hudSpot(t) {
  postFX(t);
  if (SPOTK.cover) { coverTitle(); return; }
  topScrim(); sentenceBlock(t); hud(t);
}
