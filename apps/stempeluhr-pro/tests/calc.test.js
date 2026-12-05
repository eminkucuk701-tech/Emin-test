// node --test tests/  (run with TZ=Europe/Berlin)
const test = require("node:test"), assert = require("node:assert/strict");
const C = require("../js/calc.js");
const T = (k, hm) => C.at(k, hm);
const emp = { id: "e1", weekly: 40, workdays: [1, 2, 3, 4, 5], start: "2026-11-01", wage: 13.9, vacationDays: 24, startBalance: 0 };
const S = { land: "NW", autoBreak: true, night: { from: "20:00", to: "06:00" } };

test("holidays: Easter 2026, Fronleichnam NW, Buß- und Bettag SN, Reformationstag NI", () => {
  assert.equal(C.dkey(C.easter(2026)), "2026-04-05");
  assert.equal(C.holidayName("2026-06-04", "NW"), "Fronleichnam");
  assert.equal(C.holidayName("2026-06-04", "NI"), null);
  assert.equal(C.holidayName("2026-11-18", "SN"), "Buß- und Bettag");
  assert.equal(C.holidayName("2026-10-31", "NI"), "Reformationstag");
  assert.equal(C.holidayName("2026-12-25", "BY"), "1. Weihnachtstag");
});
test("shift with break: 8:00–16:30 with 30 min break = 8:00 h net", () => {
  const p = C.shiftParts({ start: T("2026-11-02", "8:00"), end: T("2026-11-02", "16:30"), breaks: [{ s: T("2026-11-02", "12:00"), e: T("2026-11-02", "12:30") }] }, 0);
  assert.equal(p.net, 480); assert.equal(p.breakMin, 30); assert.equal(p.segs.length, 2);
});
test("automatic break never cuts below the legal threshold", () => {
  assert.equal(C.autoDeduct(370, 0), 10);    // 6:10 without break -> 6:00
  assert.equal(C.autoDeduct(420, 0), 30);    // 7:00 -> 6:30
  assert.equal(C.autoDeduct(420, 30), 0);
  assert.equal(C.autoDeduct(600, 0), 45);    // 10:00 without break -> 9:15
  assert.equal(C.autoDeduct(560, 30), 15);   // 9:20 with 30 min -> 9:05
  assert.equal(C.autoDeduct(300, 0), 0);
});
test("month report: target, actual, balance, holiday credit", () => {
  const shifts = [
    { start: T("2026-11-02", "8:00"), end: T("2026-11-02", "16:30"), breaks: [{ s: T("2026-11-02", "12:00"), e: T("2026-11-02", "12:30") }] },   // 8:00
    { start: T("2026-11-03", "8:00"), end: T("2026-11-03", "15:00"), breaks: [] },                                                             // 7:00 -> 6:30 after auto break
  ];
  const r = C.monthReport(emp, { shifts, absences: { "2026-11-04": "urlaub" } }, "2026-11", S, T("2026-11-05", "07:00"), "2026-11-05");
  assert.equal(r.totals.istToDate, 480 + 390);
  assert.equal(r.totals.sollToDate, 480 * 2);   // Nov 2, Nov 3 (Nov 4 is vacation = no target)
  assert.equal(r.totals.saldo, 870 - 960);
  assert.equal(r.totals.vacationDays, 1);
  assert.equal(r.totals.paidAbsence, 480);
  assert.equal(r.totals.deduct, 30);
  const nov1 = C.monthReport(emp, { shifts: [], absences: {} }, "2026-11", S, T("2026-11-02", "07:00"), "2026-11-02");
  assert.equal(nov1.totals.sollToDate, 0);      // Nov 1 2026 is a Sunday and a holiday (Allerheiligen, NW)
});
test("night, Sunday and holiday hours of a late shift", () => {
  // Saturday 2026-12-05 18:00 -> Sunday 02:00, no break recorded: 8 h, auto break 30 min
  const sh = { start: T("2026-12-05", "18:00"), end: T("2026-12-06", "02:00"), breaks: [{ s: T("2026-12-05", "22:00"), e: T("2026-12-05", "22:30") }] };
  const day = C.buildDays({ ...emp, workdays: [6] }, [sh], {}, S, T("2026-12-07", "9:00"))("2026-12-05");
  assert.equal(day.net, 450);
  assert.equal(Math.round(day.night), 330);    // 20:00–22:00 + 22:30–02:00
  assert.equal(Math.round(day.sunday), 120);   // 00:00–02:00 Sunday
  const xmas = C.buildDays(emp, [{ start: T("2026-12-25", "10:00"), end: T("2026-12-25", "14:00"), breaks: [] }], {}, S, T("2026-12-26", "9:00"))("2026-12-25");
  assert.equal(Math.round(xmas.holiday), 240); assert.equal(xmas.target, 0);
});
test("open shift and status", () => {
  const now = T("2026-12-02", "10:00");
  const st = C.statusOf([{ start: T("2026-12-02", "8:00"), end: null, breaks: [{ s: T("2026-12-02", "9:30"), e: null }] }], now);
  assert.equal(st.status, "break"); assert.equal(st.since, T("2026-12-02", "9:30"));
  const p = C.shiftParts(st.shift, now); assert.equal(p.net, 90); assert.ok(p.onBreak);
});
test("rest period warning and balance with carry-over", () => {
  const shifts = [
    { start: T("2026-11-09", "14:00"), end: T("2026-11-09", "23:00"), breaks: [{ s: T("2026-11-09", "18:00"), e: T("2026-11-09", "18:30") }] },
    { start: T("2026-11-10", "07:00"), end: T("2026-11-10", "15:30"), breaks: [{ s: T("2026-11-10", "11:00"), e: T("2026-11-10", "11:30") }] },
  ];
  const r = C.monthReport(emp, { shifts, absences: {} }, "2026-11", S, T("2026-11-11", "9:00"), "2026-11-11");
  assert.ok(r.days.find((d) => d.key === "2026-11-10").warn.some((w) => w.startsWith("Ruhezeit")));
  const b = C.balance({ ...emp, start: "2026-11-09", startBalance: 120 }, { shifts, absences: {} }, S, T("2026-11-11", "9:00"), "2026-11-11");
  assert.equal(b.saldo, (510 + 480) - 960 + 120);
});
test("minijob earnings include paid holidays and vacation", () => {
  const mj = { ...emp, weekly: 10, workdays: [1, 3], wage: 13.9 };   // 5 h per working day
  const r = C.monthReport(mj, { shifts: [{ start: T("2026-12-02", "9:00"), end: T("2026-12-02", "14:00"), breaks: [] }], absences: { "2026-12-07": "urlaub" } }, "2026-12", S, T("2026-12-08", "9:00"), "2026-12-08");
  assert.equal(r.totals.earnings, Math.round((5 + 5) * 13.9 * 100) / 100);
  assert.ok(r.totals.projected > r.totals.earnings);
});
test("vacation account", () => {
  const v = C.vacation(emp, { absences: { "2026-11-04": "urlaub", "2026-12-28": "urlaub", "2026-12-26": "urlaub" } }, 2026, "2026-12-02", "NW");
  assert.deepEqual([v.taken, v.planned, v.rest], [1, 1, 22]);   // 26.12. is a Saturday and a holiday: not counted
});
test("forgotten clock-out stops counting after 16 h and does not block clocking in", () => {
  const sh = { start: T("2026-12-01", "06:00"), end: null, breaks: [] };
  const now = T("2026-12-02", "07:00");   // 25 h later
  const p = C.shiftParts(sh, now); assert.ok(p.stale); assert.equal(p.net, 0);
  const st = C.statusOf([sh], now); assert.equal(st.status, "out"); assert.equal(st.stale, sh);
  const early = C.statusOf([sh], T("2026-12-01", "14:00")); assert.equal(early.status, "in");
  const r = C.monthReport(emp, { shifts: [sh], absences: {} }, "2026-12", S, now, "2026-12-02");
  assert.ok(r.days.find((d) => d.key === "2026-12-01").warn.some((w) => w.startsWith("Ausstempeln vergessen")));
});
