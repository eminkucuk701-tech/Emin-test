/* Stempeluhr Pro – Demo-Speicher im Browser (localStorage).
   Gleiche Schnittstelle wie store-supabase.js, gleiche Regeln wie supabase/schema.sql
   (PIN-Sperre nach 5 Fehlversuchen, Stempel-Zustände, Änderungsprotokoll mit Grund).
   Erzeugt beim ersten Start eine Beispiel-Bäckerei mit Zeiten der letzten Wochen. */
(function (root) {
  "use strict";
  const C = root.SUCalc;
  const KEY = "stempeluhr-pro.demo.v1";
  function cyrb53(str, seed = 0) {
    let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
    for (let i = 0; i < str.length; i++) { const ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return 4294967296 * (2097151 & h2) + (h1 >>> 0);
  }
  const hashPin = (id, pin) => cyrb53("pin|" + id + "|" + pin).toString(36);
  const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-5);
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const fail = (code) => { const e = new Error(code); e.code = code; throw e; };

  // ---------------------------------------------------------------- example bakery, generated around "today"
  function seed() {
    const now = Date.now(), today = C.dkey(new Date()), first = C.addDays(today, -40);
    const loc1 = "l-haupt", loc2 = "l-markt";
    const E = [
      { id: "e-murat", name: "Murat Yilmaz", employment: "vollzeit", weekly: 40, workdays: [1, 2, 3, 4, 5], wage: null, vacationDays: 28, color: "#C2410C", pin: "1111", shift: ["03:30", "12:00", "08:00", 30], loc: loc1 },
      { id: "e-anna", name: "Anna Becker", employment: "teilzeit", weekly: 25, workdays: [2, 3, 4, 5, 6], wage: null, vacationDays: 25, color: "#0F766E", pin: "2222", shift: ["06:00", "11:00", "", 0], loc: loc1 },
      { id: "e-lena", name: "Lena Wolf", employment: "minijob", weekly: 10, workdays: [6, 0], wage: 13.9, vacationDays: 10, color: "#7C3AED", pin: "3333", shift: ["07:00", "12:00", "", 0], loc: loc2 },
      { id: "e-jonas", name: "Jonas Klein", employment: "azubi", weekly: 40, workdays: [1, 2, 3, 4, 5], wage: null, vacationDays: 27, color: "#2563EB", pin: "4444", shift: ["04:00", "12:30", "08:30", 30], loc: loc1 },
      { id: "e-sofia", name: "Sofia Romano", employment: "aushilfe", weekly: 15, workdays: [5, 6, 0], wage: 14.5, vacationDays: 12, color: "#DB2777", pin: "5555", shift: ["12:30", "17:30", "", 0], loc: loc2 },
    ];
    const jit = (k, i, r) => { const h = cyrb53(k + i) % (2 * r + 1); return h - r; };
    const shifts = [], absences = [];
    const vac = { "e-anna": [C.addDays(today, -15), C.addDays(today, -14), C.addDays(today, -13)], "e-murat": [C.addDays(today, -9), C.addDays(today, -8)] };
    for (let k = first; k <= today; k = C.addDays(k, 1)) {
      const wd = C.parseKey(k).getDay();
      for (const e of E) {
        if (!e.workdays.includes(wd) || C.holidayName(k, "NW")) continue;
        if ((vac[e.id] || []).includes(k)) { absences.push({ employeeId: e.id, day: k, type: e.id === "e-anna" ? "urlaub" : "krank" }); continue; }
        if (e.id === "e-jonas" && wd === 1) { absences.push({ employeeId: e.id, day: k, type: "schule" }); continue; }
        const [from, to, brk, bl] = e.shift;
        const s = C.at(k, from) + jit(k, e.id + "a", 7) * 60000, en = C.at(k, to) + jit(k, e.id + "b", 25) * 60000;
        if (s > now) continue;
        const breaks = brk ? [{ s: C.at(k, brk) + jit(k, e.id + "c", 10) * 60000, e: null }] : [];
        if (breaks.length) { breaks[0].e = breaks[0].s + bl * 60000; if (breaks[0].s > now) breaks.length = 0; else if (breaks[0].e > now) breaks[0].e = null; }
        const missingBreak = e.id === "e-murat" && k === C.addDays(today, -3);
        shifts.push({ id: uid(), employeeId: e.id, locationId: e.loc, start: s, end: en > now ? null : en, breaks: missingBreak ? [] : breaks, source: "terminal", offline: false });
      }
    }
    const emps = E.map((e, i) => ({ id: e.id, name: e.name, employment: e.employment, weekly: e.weekly, workdays: e.workdays, wage: e.wage, vacationDays: e.vacationDays,
      start: first, startBalance: e.id === "e-murat" ? 135 : e.id === "e-anna" ? -60 : 0, color: e.color, active: true, sort: i, pinHash: hashPin(e.id, e.pin) }));
    const requests = [{ id: uid(), employeeId: "e-anna", day: C.addDays(today, -1), start: "06:00", end: "11:45", note: "Ich habe gestern vergessen auszustempeln.", status: "offen", created: now - 3600e3 * 18 }];
    const y = shifts.filter((s) => s.employeeId === "e-anna" && C.dkey(new Date(s.start)) === C.addDays(today, -1))[0];
    if (y) { y.end = null; if (now - y.start < 12 * 3600e3) y.end = y.start + 5.5 * 3600e3; }
    return { company: { id: "c-demo", name: "Bäckerei Morgenrot", settings: { land: "NW", autoBreak: true, night: { from: "20:00", to: "06:00" }, minijobLimit: 603 } },
      employees: emps, shifts, absences, requests, devices: [{ id: "d-demo", name: "Tablet Theke", locationId: loc1, lastSeen: now }],
      locations: [{ id: loc1, name: "Hauptgeschäft" }, { id: loc2, name: "Filiale am Markt" }], audit: [], attempts: {}, created: now };
  }

  function create() {
    let db = null;
    const load = () => { if (db) return db; try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e) { db = null; } if (!db || !db.company) { db = seed(); save(); } return db; };
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { /* storage blocked: keep the demo in memory */ } };
    const wait = (v) => new Promise((r) => setTimeout(() => r(v), 60));   // behave like a network call
    const emp = (id) => load().employees.find((e) => e.id === id && e.active);
    const audit = (action, employeeId, detail, reason) => { load().audit.unshift({ at: Date.now(), actor: "Chef (Demo)", action, employeeId, detail, reason: reason || null }); load().audit.length = Math.min(load().audit.length, 300); };
    function checkPin(id, pin) {
      const a = load().attempts[id] || { fails: 0, lockedUntil: 0 };
      if (a.lockedUntil > Date.now()) return { error: "locked", wait: Math.ceil((a.lockedUntil - Date.now()) / 1000) };
      const e = emp(id); if (e && e.pinHash === hashPin(id, pin)) { delete load().attempts[id]; save(); return null; }
      a.fails = a.lockedUntil ? 1 : a.fails + 1; a.lockedUntil = 0; if (a.fails >= 5) { a.lockedUntil = Date.now() + 5 * 60000; a.fails = 0; }
      load().attempts[id] = a; save(); return { error: "pin" };
    }
    const openShift = (id, t) => load().shifts.filter((s) => s.employeeId === id && s.end == null && t - s.start <= C.STALE_MS).sort((a, b) => b.start - a.start)[0] || null;
    const closeBreaks = (s, t) => (s.breaks || []).map((b) => (b.e == null ? { s: b.s, e: t } : b));
    const absMap = (id) => { const m = {}; for (const a of load().absences) if (a.employeeId === id) m[a.day] = a.type; return m; };

    const terminal = {
      configured: () => true,
      async info() {
        const d = load();
        return wait({ company: { name: d.company.name, settings: d.company.settings }, location: d.locations[0] || null,
          employees: d.employees.filter((e) => e.active).sort((a, b) => a.sort - b.sort).map((e) => { const st = C.statusOf(d.shifts.filter((s) => s.employeeId === e.id), Date.now()); return { id: e.id, name: e.name, color: e.color, status: st.status, since: st.since }; }) });
      },
      async identify(id, pin) {
        const e = emp(id); if (!e) return wait({ error: "employee" });
        const bad = checkPin(id, pin); if (bad) return wait(bad);
        const pub = clone(e); delete pub.pinHash;
        return wait({ ok: true, employee: pub, settings: load().company.settings, shifts: clone(load().shifts.filter((s) => s.employeeId === id)), absences: absMap(id),
          requests: load().requests.filter((r) => r.employeeId === id).map((r) => ({ id: r.id, day: r.day, status: r.status, note: r.note })) });
      },
      async punch(id, pin, action, atMs) {
        const e = emp(id); if (!e) return wait({ error: "employee" });
        const bad = checkPin(id, pin); if (bad) return wait(bad);
        const t = atMs || Date.now(); if (t > Date.now() + 120000) return wait({ error: "future" });
        const s = openShift(id, t), onBreak = !!(s && (s.breaks || []).some((b) => b.e == null));
        if (action === "in") { if (s) return wait({ error: "state", status: onBreak ? "break" : "in" }); load().shifts.push({ id: uid(), employeeId: id, locationId: load().locations[0] ? load().locations[0].id : null, start: t, end: null, breaks: [], source: "terminal", offline: false }); }
        else if (action === "break_start") { if (!s || onBreak) return wait({ error: "state", status: s ? "break" : "out" }); s.breaks = (s.breaks || []).concat([{ s: t, e: null }]); }
        else if (action === "break_end") { if (!s || !onBreak) return wait({ error: "state", status: s ? "in" : "out" }); s.breaks = closeBreaks(s, t); }
        else if (action === "out") { if (!s) return wait({ error: "state", status: "out" }); if (t < s.start) return wait({ error: "order" }); s.breaks = closeBreaks(s, t); s.end = t; }
        else return wait({ error: "action" });
        save(); return wait({ ok: true, at: t, action, offline: false });
      },
      async request(id, pin, r) {
        const bad = checkPin(id, pin); if (bad) return wait(bad);
        load().requests.unshift({ id: uid(), employeeId: id, day: r.day, start: r.start || null, end: r.end || null, note: (r.note || "").slice(0, 300), status: "offen", created: Date.now() }); save(); return wait({ ok: true });
      },
    };

    const manager = {
      async session() { return { user: { email: "demo@stempeluhr.app" } }; },
      async login() { return { ok: true }; }, async signup() { return { ok: true }; }, async logout() { return { ok: true }; }, async resetPassword() { return { ok: true }; }, async updatePassword() { return { ok: true }; }, onRecovery() {},
      async bootstrap() { return { companyId: load().company.id }; },
      async load() { const d = clone(load()); d.employees.forEach((e) => delete e.pinHash); delete d.attempts; return wait(d); },
      async saveEmployee(p, pin) {
        const d = load(); if (pin != null && !/^\d{4}$/.test(pin)) fail("pin_format");
        if (pin != null && d.employees.some((e) => e.active && e.id !== p.id && e.pinHash === hashPin(e.id, pin))) fail("pin_taken");
        let e = p.id ? d.employees.find((x) => x.id === p.id) : null;
        if (!e) { if (pin == null) fail("pin_required"); e = { id: "e-" + uid(), active: true, sort: d.employees.length }; d.employees.push(e); audit("Mitarbeiter angelegt", e.id, { name: p.name }); }
        else audit(pin == null ? "Mitarbeiter geändert" : "Mitarbeiter geändert (neue PIN)", e.id, { name: p.name });
        Object.assign(e, { name: p.name, employment: p.employment, weekly: Number(p.weekly) || 0, workdays: p.workdays || [], wage: p.wage === "" || p.wage == null ? null : Number(p.wage),
          vacationDays: Number(p.vacationDays) || 0, start: p.start || C.dkey(new Date()), startBalance: Number(p.startBalance) || 0, color: p.color || e.color || null, active: p.active !== false });
        if (pin != null) e.pinHash = hashPin(e.id, pin);
        save(); return wait(e.id);
      },
      async saveShift(p, reason) {
        const d = load(); if (!d.employees.some((e) => e.id === p.employeeId)) fail("not_found");
        if (p.end != null && p.end < p.start) fail("order"); if (p.end != null && p.end - p.start > 16 * 3600e3) fail("too_long");
        if (!p.id) { const s = { id: uid(), employeeId: p.employeeId, locationId: p.locationId || null, start: p.start, end: p.end, breaks: p.breaks || [], source: p.source || "chef", offline: false }; d.shifts.push(s); audit("Zeit nachgetragen", p.employeeId, { neu: clone(s) }, reason || "nachgetragen"); save(); return wait(s.id); }
        if (!(reason || "").trim()) fail("reason_required");
        const s = d.shifts.find((x) => x.id === p.id); if (!s) fail("not_found"); const before = clone(s);
        Object.assign(s, { start: p.start, end: p.end, breaks: p.breaks || [], source: "chef" }); audit("Zeit geändert", p.employeeId, { vorher: before, nachher: clone(s) }, reason); save(); return wait(s.id);
      },
      async deleteShift(id, reason) {
        if (!(reason || "").trim()) fail("reason_required"); const d = load(), s = d.shifts.find((x) => x.id === id); if (!s) fail("not_found");
        d.shifts = d.shifts.filter((x) => x.id !== id); audit("Zeit gelöscht", s.employeeId, { vorher: s }, reason); save(); return wait(null);
      },
      async setAbsence(empId, day, type, reason) {
        const d = load(), prev = (d.absences.find((a) => a.employeeId === empId && a.day === day) || {}).type || null;
        d.absences = d.absences.filter((a) => !(a.employeeId === empId && a.day === day)); if (type) d.absences.push({ employeeId: empId, day, type });
        if (prev !== (type || null)) audit("Abwesenheit", empId, { tag: day, vorher: prev, nachher: type || null }, reason); save(); return wait(null);
      },
      async resolveRequest(id, status) { const r = load().requests.find((x) => x.id === id); if (r) { r.status = status; save(); } return wait(null); },
      async saveCompany(name, settings) { const c = load().company; c.name = name || c.name; c.settings = settings || c.settings; save(); return wait(null); },
      async saveLocation(id, name) { const d = load(); let l = id && d.locations.find((x) => x.id === id); if (!l) { l = { id: "l-" + uid(), name }; d.locations.push(l); } else l.name = name; save(); return wait(l.id); },
      async createDevice(name, loc) { const d = load(), tok = uid() + uid(); d.devices.push({ id: "d-" + uid(), name: name || "Terminal", locationId: loc || null, lastSeen: null }); audit("Terminal eingerichtet", null, { name }); save(); return wait(tok); },
      async revokeDevice(id) { const d = load(); d.devices = d.devices.filter((x) => x.id !== id); audit("Terminal entfernt", null, { id }); save(); return wait(null); },
      async eraseEmployee(id) { const d = load(); d.employees = d.employees.filter((e) => e.id !== id); d.shifts = d.shifts.filter((s) => s.employeeId !== id); d.absences = d.absences.filter((a) => a.employeeId !== id); d.requests = d.requests.filter((r) => r.employeeId !== id); d.audit.forEach((a) => { if (a.employeeId === id) a.detail = null; }); audit("Person endgültig gelöscht", null, null); save(); return wait(null); },
      async resetDemo() { db = seed(); save(); return wait(null); },
    };
    return { mode: "demo", terminal, manager, demoPins: "Murat 1111 · Anna 2222 · Lena 3333 · Jonas 4444 · Sofia 5555" };
  }
  root.SUStoreLocal = { create };
})(window);
