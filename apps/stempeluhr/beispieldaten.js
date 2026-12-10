// Example data for the Stempeluhr (Europe/Berlin local times), written as one ArtifactData batch.
function cyrb53(str, seed = 0) { let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed; for (let i = 0; i < str.length; i++) { const ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909); return 4294967296 * (2097151 & h2) + (h1 >>> 0); }
const pinHash = (who, pin) => cyrb53("pin|" + who + "|" + pin).toString(36);
const pad = (n) => String(n).padStart(2, "0");
let seq = 0; const id = () => "e" + (++seq).toString(36).padStart(4, "0");
const t = (y, m, d, hh, mm) => new Date(y, m - 1, d, hh, mm).getTime();
const now = Date.now();
const staff = [
  { id: "m-murat", name: "Murat", weekly: 40, days: [1, 2, 3, 4, 5], pin: "1111" },
  { id: "m-anna", name: "Anna", weekly: 20, days: [1, 3, 5], pin: "2222" },
  { id: "m-lena", name: "Lena", weekly: 30, days: [1, 2, 3, 4], pin: "3333" },
];
const docs = {}; const doc = (emp, ym) => (docs[`${emp}_${ym}`] ||= { emp, month: ym, entries: [], absences: {} });
const add = (emp, y, m, d, a, b) => { const inMs = t(y, m, d, ...a), outMs = t(y, m, d, ...b); if (inMs > now) return; doc(emp, `${y}-${pad(m)}`).entries.push({ id: id(), in: inMs, out: outMs > now ? null : outMs }); };
const jit = (d, k, r) => ((d * 7 + k * 13) % (2 * r + 1)) - r;   // small deterministic variation in minutes
const days = []; for (let d = new Date(2026, 10, 1); d <= new Date(2026, 11, 2); d.setDate(d.getDate() + 1)) days.push(new Date(d));
for (const day of days) {
  const y = day.getFullYear(), m = day.getMonth() + 1, d = day.getDate(), wd = day.getDay(), key = `${y}-${pad(m)}-${pad(d)}`;
  // Murat, 40 h Mo–Fr
  if ([1, 2, 3, 4, 5].includes(wd)) {
    if (key === "2026-11-20") doc("m-murat", "2026-11").absences[key] = "krank";
    else if (key === "2026-11-12") add("m-murat", y, m, d, [9, 0], [16, 40]);
    else if (key === "2026-11-27") { add("m-murat", y, m, d, [7, 0], [12, 0]); add("m-murat", y, m, d, [12, 30], [18, 15]); }
    else { add("m-murat", y, m, d, [8, 0 + jit(d, 1, 8)], [12, 0]); add("m-murat", y, m, d, [12, 30], [16, 45 + jit(d, 2, 25)]); }
  }
  // Anna, 20 h Mo/Mi/Fr
  if ([1, 3, 5].includes(wd)) {
    if (key === "2026-11-13" || key === "2026-11-25") doc("m-anna", "2026-11").absences[key] = "urlaub";
    else { add("m-anna", y, m, d, [10, 0 + jit(d, 3, 5)], [13, 0]); add("m-anna", y, m, d, [13, 30], [16, 30 + jit(d, 4, 10)]); }
  }
  // Lena, 30 h Mo–Do
  if ([1, 2, 3, 4].includes(wd)) {
    if (key === "2026-11-19") doc("m-lena", "2026-11").absences[key] = "ausgleich";
    else { add("m-lena", y, m, d, [7, 30 + jit(d, 5, 4)], [11, 30]); add("m-lena", y, m, d, [12, 0], [15, 45 + jit(d, 6, 15)]); }
  }
}
const ops = [{ op: "set", path: "config/main", data: { company: "Café Morgenrot", chefPin: pinHash("chef", "0000"), created: now, exampleHint: "Chef-PIN 0000 · PINs: Murat 1111, Anna 2222, Lena 3333" } }];
staff.forEach((s, i) => ops.push({ op: "set", path: "staff/" + s.id, data: { name: s.name, weekly: s.weekly, days: s.days, start: "2026-11-01", active: true, order: i + 1, pin: pinHash(s.id, s.pin), example: true } }));
for (const [k, v] of Object.entries(docs)) ops.push({ op: "set", path: "time/" + k, data: v });
require("fs").writeFileSync(__dirname + "/seed.json", JSON.stringify(ops));
console.log(ops.length, "docs;", Object.values(docs).reduce((n, d) => n + d.entries.length, 0), "entries; open:", Object.values(docs).flatMap((d) => d.entries).filter((e) => e.out == null).length);
