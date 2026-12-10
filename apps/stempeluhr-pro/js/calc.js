/* Stempeluhr Pro – Rechenkern.
   Reine Funktionen ohne Seiteneffekte: Arbeitszeit, Pausen, Soll/Ist, Stundenkonto, Urlaub,
   Nacht-/Sonntags-/Feiertagsstunden, Minijob-Verdienst und Hinweise nach dem Arbeitszeitgesetz.
   Läuft im Browser (window.SUCalc) und in Node (require) für die Tests. Alle Zeiten in Millisekunden,
   Kalendertage als "JJJJ-MM-TT" in der Ortszeit des Geräts. */
(function (root) {
  "use strict";
  const MIN = 60000;
  const STALE_MS = 16 * 3600e3;   // an open shift older than this was forgotten: it stops counting until the chef corrects it
  const isStale = (sh, now) => sh.end == null && now - sh.start > STALE_MS;
  const pad = (n) => String(n).padStart(2, "0");
  const dkey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parseKey = (k) => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); };
  const addDays = (k, n) => { const d = parseKey(k); d.setDate(d.getDate() + n); return dkey(d); };
  const at = (k, hhmm) => { const d = parseKey(k); const [h, m] = (hhmm || "0:0").split(":").map(Number); return new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m).getTime(); };
  const monthDays = (ym) => { const [y, m] = ym.split("-").map(Number); const out = []; for (let d = 1; d <= new Date(y, m, 0).getDate(); d++) out.push(`${ym}-${pad(d)}`); return out; };
  const overlap = (a, b, c, d) => Math.max(0, Math.min(b, d) - Math.max(a, c));

  // ---------------------------------------------------------------- public holidays per Bundesland
  function easter(y) {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(y, month - 1, day);
  }
  const LAENDER = { BW: "Baden-Württemberg", BY: "Bayern", BE: "Berlin", BB: "Brandenburg", HB: "Bremen", HH: "Hamburg", HE: "Hessen", MV: "Mecklenburg-Vorpommern",
    NI: "Niedersachsen", NW: "Nordrhein-Westfalen", RP: "Rheinland-Pfalz", SL: "Saarland", SN: "Sachsen", ST: "Sachsen-Anhalt", SH: "Schleswig-Holstein", TH: "Thüringen" };
  const holCache = {};
  function holidays(year, land) {
    const ck = year + land; if (holCache[ck]) return holCache[ck];
    const h = {}, add = (d, name) => (h[dkey(d)] = name);
    const fix = (m, d, name, lands) => { if (!lands || lands.includes(land)) add(new Date(year, m - 1, d), name); };
    const e = easter(year), rel = (n) => { const d = new Date(e); d.setDate(d.getDate() + n); return d; };
    fix(1, 1, "Neujahr"); fix(1, 6, "Heilige Drei Könige", ["BW", "BY", "ST"]); fix(3, 8, "Frauentag", ["BE", "MV"]);
    add(rel(-2), "Karfreitag"); if (land === "BB") add(e, "Ostersonntag"); add(rel(1), "Ostermontag");
    fix(5, 1, "Tag der Arbeit"); add(rel(39), "Christi Himmelfahrt"); if (land === "BB") add(rel(49), "Pfingstsonntag"); add(rel(50), "Pfingstmontag");
    if (["BW", "BY", "HE", "NW", "RP", "SL"].includes(land)) add(rel(60), "Fronleichnam");
    fix(8, 15, "Mariä Himmelfahrt", ["SL"]); fix(9, 20, "Weltkindertag", ["TH"]); fix(10, 3, "Tag der Deutschen Einheit");
    fix(10, 31, "Reformationstag", ["BB", "HB", "HH", "MV", "NI", "SN", "ST", "SH", "TH"]); fix(11, 1, "Allerheiligen", ["BW", "BY", "NW", "RP", "SL"]);
    if (land === "SN") { const d = new Date(year, 10, 22); while (d.getDay() !== 3) d.setDate(d.getDate() - 1); add(d, "Buß- und Bettag"); }
    fix(12, 25, "1. Weihnachtstag"); fix(12, 26, "2. Weihnachtstag");
    return (holCache[ck] = h);
  }
  const holidayName = (k, land) => holidays(Number(k.slice(0, 4)), land)[k] || null;

  // ---------------------------------------------------------------- absences
  // credit: the day's target hours count as worked (paid). off: no target, unpaid. keep: target stays (taking overtime off).
  const ABSENCES = {
    urlaub: { label: "Urlaub", kind: "credit" }, krank: { label: "Krank", kind: "credit" }, schule: { label: "Berufsschule", kind: "credit" },
    sonder: { label: "Sonderurlaub", kind: "credit" }, unbezahlt: { label: "Unbezahlt frei", kind: "off" }, abbau: { label: "Überstunden-Abbau", kind: "keep" },
  };

  // ---------------------------------------------------------------- one shift
  // shift: {id, start, end|null, breaks:[{s, e|null}], source, offline}
  function shiftParts(sh, now) {
    const stale = isStale(sh, now), end = sh.end == null ? (stale ? sh.start : Math.max(sh.start, now)) : sh.end;
    const brks = (sh.breaks || []).map((b) => [Math.max(sh.start, b.s), Math.min(end, b.e == null ? now : b.e)]).filter(([a, b]) => b > a).sort((x, y) => x[0] - y[0]);
    const segs = []; let cur = sh.start, breakMs = 0;
    for (const [a, b] of brks) { if (a > cur) segs.push([cur, a]); if (b > cur) breakMs += b - Math.max(a, cur); cur = Math.max(cur, b); }
    if (end > cur) segs.push([cur, end]);
    const gross = Math.max(0, end - sh.start) / MIN, breakMin = breakMs / MIN;
    return { segs, gross, breakMin, net: Math.max(0, gross - breakMin), open: sh.end == null, stale, onBreak: (sh.breaks || []).some((b) => b.e == null) && sh.end == null && !stale };
  }
  // legal minimum break (ArbZG §4): 30 min above 6 h, 45 min above 9 h; never deduct below the threshold itself
  function autoDeduct(net, pause) {
    let d = 0;
    if (net > 360 && pause < 30) d = Math.min(30 - pause, net - 360);
    const n = net - d, p = pause + d;
    if (n > 540 && p < 45) d += Math.min(45 - p, n - 540);
    return d;
  }

  // ---------------------------------------------------------------- employee helpers
  const dailyTarget = (emp, k) => {
    if (emp.start && k < emp.start) return 0;
    const days = emp.workdays || []; if (!days.includes(parseKey(k).getDay())) return 0;
    return ((Number(emp.weekly) || 0) * 60) / Math.max(1, days.length);
  };
  function statusOf(shifts, now) {   // "in" | "break" | "out", since
    const openAll = shifts.filter((s) => s.end == null).sort((a, b) => b.start - a.start);
    const open = openAll.find((s) => !isStale(s, now)), stale = openAll.find((s) => isStale(s, now)) || null;
    if (!open) return { status: "out", since: null, shift: null, stale };
    const br = (open.breaks || []).find((b) => b.e == null);
    return br ? { status: "break", since: br.s, shift: open, stale } : { status: "in", since: open.start, shift: open, stale };
  }

  // ---------------------------------------------------------------- day view (all shifts that START on that day)
  function buildDays(emp, shifts, absences, settings, now) {
    const land = (settings && settings.land) || "NW", auto = !settings || settings.autoBreak !== false;
    const nightFrom = (settings && settings.night && settings.night.from) || "20:00", nightTo = (settings && settings.night && settings.night.to) || "06:00";
    const byDay = {};
    for (const sh of shifts) { const k = dkey(new Date(sh.start)); (byDay[k] || (byDay[k] = [])).push(sh); }
    const day = (k) => {
      const list = (byDay[k] || []).slice().sort((a, b) => a.start - b.start), parts = list.map((s) => shiftParts(s, now));
      const recNet = parts.reduce((s, p) => s + p.net, 0);
      const first = list.length ? list[0].start : null, last = list.length ? Math.max(...list.map((s, i) => (s.end == null ? Math.max(s.start, now) : s.end))) : null;
      const pause = list.length ? Math.max(0, (last - first) / MIN - recNet) : 0;
      const open = parts.some((p) => p.open);
      const deduct = auto && !open ? autoDeduct(recNet, pause) : 0;
      const net = recNet - deduct;
      let night = 0, sunday = 0, holiday = 0;
      for (const p of parts) for (const [a, b] of p.segs) {
        for (let kk = addDays(dkey(new Date(a)), -1); kk <= dkey(new Date(b)); kk = addDays(kk, 1)) {
          const s0 = at(kk, nightFrom), e0 = nightFrom > nightTo ? at(addDays(kk, 1), nightTo) : at(kk, nightTo);
          night += overlap(a, b, s0, e0) / MIN;
          const ds = at(kk, "0:0"), de = at(addDays(kk, 1), "0:0");
          if (parseKey(kk).getDay() === 0) sunday += overlap(a, b, ds, de) / MIN;
          if (holidayName(kk, land)) holiday += overlap(a, b, ds, de) / MIN;
        }
      }
      if (deduct && recNet > 0) { const f = net / recNet; night *= f; sunday *= f; holiday *= f; }   // spread the deducted break evenly
      const hol = holidayName(k, land), abs = absences[k] || null, base = dailyTarget(emp, k);
      const kind = abs && ABSENCES[abs] ? ABSENCES[abs].kind : null;
      const target = hol || kind === "credit" || kind === "off" ? 0 : base;
      const paidAbsence = base && (hol || kind === "credit") ? base : 0;
      const warn = [];
      if (list.length && !open) {
        if (net > 600) warn.push("über 10 Std.");
        if (!auto && recNet > 360 && pause < (recNet > 540 ? 45 : 30)) warn.push(`Pause unter ${recNet > 540 ? 45 : 30} Min.`);
      }
      if (list.some((s) => isStale(s, now))) warn.push("Ausstempeln vergessen: zählt erst nach Korrektur");
      else if (list.some((s) => s.end == null && now - s.start > 12 * 3600e3)) warn.push("Ausstempeln vergessen?");
      return { key: k, shifts: list, parts, net, recNet, deduct, pause, first, last, open, night, sunday, holiday, holidayName: hol, absence: abs, base, target, paidAbsence, warn };
    };
    return day;
  }
  // rest period between two working days (ArbZG §5: 11 h; hospitality may shorten to 10 h)
  function restWarning(prev, cur) {
    if (!prev || !cur || !prev.shifts.length || !cur.shifts.length || prev.open) return null;
    const gap = (cur.first - prev.last) / 3600e3;
    return gap >= 0 && gap < 11 ? `Ruhezeit nur ${gap.toFixed(1).replace(".", ",")} Std.` : null;
  }

  // ---------------------------------------------------------------- month report for one employee
  // data: {shifts:[...this employee], absences:{key:type}}; today: "JJJJ-MM-TT"
  function monthReport(emp, data, ym, settings, now, today) {
    const day = buildDays(emp, data.shifts || [], data.absences || {}, settings, now);
    const yesterday = addDays(today, -1);
    const days = []; let prev = day(addDays(`${ym}-01`, -1));
    const t = { ist: 0, soll: 0, istToDate: 0, sollToDate: 0, today: 0, sollMonth: 0, night: 0, sunday: 0, holiday: 0, vacationDays: 0, sickDays: 0, paidAbsence: 0, deduct: 0, warnDays: 0 };
    for (const k of monthDays(ym)) {
      const d = day(k), rw = restWarning(prev, d); if (rw) d.warn.push(rw); prev = d;
      if (k > today && !d.shifts.length && !d.absence && !d.holidayName && !d.base) continue;
      days.push(d);
      t.sollMonth += d.target;
      if (k <= today) { t.ist += d.net; t.night += d.night; t.sunday += d.sunday; t.holiday += d.holiday; t.paidAbsence += d.paidAbsence; t.deduct += d.deduct; if (d.warn.length) t.warnDays++; }
      if (k <= yesterday) { t.istToDate += d.net; t.sollToDate += d.target; }
      if (k === today) t.today = d.net;
      if (d.absence === "urlaub" && d.base) t.vacationDays++;
      if (d.absence === "krank" && d.base && k <= today) t.sickDays++;
    }
    t.saldo = t.istToDate - t.sollToDate;
    const wage = Number(emp.wage) || 0;
    t.earnings = wage ? Math.round(((t.ist + t.paidAbsence) / 60) * wage * 100) / 100 : null;
    t.projected = wage ? Math.round(((t.ist + t.paidAbsence) / 60 + days.filter((d) => d.key > today).reduce((s, d) => s + d.target, 0) / 60) * wage * 100) / 100 : null;
    return { days, totals: t };
  }

  // ---------------------------------------------------------------- hour account since the start date (through yesterday) incl. carried-over balance
  function balance(emp, data, settings, now, today) {
    const day = buildDays(emp, data.shifts || [], data.absences || {}, settings, now);
    const shiftsFrom = (data.shifts || []).reduce((m, s) => Math.min(m, s.start), Infinity);
    let from = emp.start || (isFinite(shiftsFrom) ? dkey(new Date(shiftsFrom)) : today);
    const to = addDays(today, -1); let ist = 0, soll = 0;
    for (let k = from; k <= to; k = addDays(k, 1)) { const d = day(k); ist += d.net; soll += d.target; }
    return { ist, soll, saldo: ist - soll + (Number(emp.startBalance) || 0) };
  }
  function vacation(emp, data, year, today, land) {
    let taken = 0, planned = 0; const ab = data.absences || {};
    for (const [k, v] of Object.entries(ab)) if (v === "urlaub" && k.startsWith(String(year)) && dailyTarget(emp, k) && !holidayName(k, land || "NW")) { if (k <= today) taken++; else planned++; }
    const ent = Number(emp.vacationDays) || 0;
    return { entitlement: ent, taken, planned, rest: ent - taken - planned };
  }

  // ---------------------------------------------------------------- formatting
  const fmtDur = (min) => { const m = Math.max(0, Math.round(min)); return `${Math.floor(m / 60)}:${pad(m % 60)}`; };
  const fmtSigned = (min) => { const m = Math.round(min); return (m < 0 ? "−" : m > 0 ? "+" : "±") + fmtDur(Math.abs(m)); };
  const fmtTime = (ms) => { const d = new Date(ms); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const fmtHoursDec = (min) => (Math.round(min / 60 * 100) / 100).toFixed(2).replace(".", ",");
  const fmtEuro = (v) => (v == null ? "–" : v.toFixed(2).replace(".", ",") + " €");

  const api = { MIN, STALE_MS, isStale, pad, dkey, parseKey, addDays, at, monthDays, easter, holidays, holidayName, LAENDER, ABSENCES, shiftParts, autoDeduct, dailyTarget, statusOf, buildDays,
    monthReport, balance, vacation, fmtDur, fmtSigned, fmtTime, fmtHoursDec, fmtEuro };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.SUCalc = api;
})(typeof window !== "undefined" ? window : globalThis);
