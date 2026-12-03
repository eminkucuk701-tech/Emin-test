/* Einzeltests ohne Browser:  node --test tests/unit.test.js
   Prüft EXIF-Datum, Prüfsumme, Textaufbereitung fürs PDF und die Lizenzprüfung. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const crypto = require("crypto");

const ROOT = path.resolve(__dirname, "..");
globalThis.window = globalThis;
const { mitDemoSchluessel } = require("./helpers");
for (const f of ["js/util.js", "js/exif.js", "js/license.js"]) vm.runInThisContext(mitDemoSchluessel(fs.readFileSync(path.join(ROOT, f), "utf8")), { filename: f });
const { FN } = globalThis;
const U = FN.util;
const fixture = (n) => { const b = fs.readFileSync(path.join(__dirname, "fixtures", n)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); };
const DEMO = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/demo_lizenzen.json"), "utf8"));

test("EXIF: Aufnahmedatum wird gelesen", () => {
  const d = FN.exif.dateTaken(fixture("raum-exif.jpg"));
  assert.ok(d instanceof Date);
  assert.equal(U.fmtDT(d), "01.12.2026, 09:14 Uhr");
  assert.equal(U.fmtDT(FN.exif.dateTaken(fixture("hochkant-exif.jpg"))), "30.11.2026, 17:05 Uhr");
});
test("EXIF: Foto ohne Datum und kaputte Dateien ergeben null", () => {
  assert.equal(FN.exif.dateTaken(fixture("flur-ohne-exif.jpg")), null);
  assert.equal(FN.exif.dateTaken(fixture("logo.png")), null);
  assert.equal(FN.exif.dateTaken(new Uint8Array([0xff, 0xd8, 0xff, 0xe1, 0, 4]).buffer), null);
  assert.equal(FN.exif.dateTaken(new ArrayBuffer(0)), null);
});
test("EXIF: Zeitzonen-Angabe wird berücksichtigt", () => {
  assert.equal(FN.exif.parse("2026:12:01 09:00:00", "+01:00").toISOString(), "2026-12-01T08:00:00.000Z");
  assert.equal(FN.exif.parse("0000:00:00 00:00:00"), null);
});

test("SHA-256: eigene Umsetzung stimmt mit Node überein", async () => {
  for (const len of [0, 1, 55, 56, 63, 64, 65, 1000, 70000]) {
    const b = crypto.randomBytes(len);
    const soll = crypto.createHash("sha256").update(b).digest("hex");
    assert.equal(U.sha256js(new Uint8Array(b)), soll, `Länge ${len}`);
    assert.equal(await U.sha256(new Uint8Array(b)), soll);
  }
  assert.equal(await U.sha256("abc"), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
});
test("canonical: Reihenfolge der Schlüssel spielt keine Rolle", () => {
  assert.equal(U.canonical({ b: 1, a: { d: [3, { y: 1, x: 2 }], c: "ü" } }), U.canonical({ a: { c: "ü", d: [3, { x: 2, y: 1 }] }, b: 1 }));
  assert.notEqual(U.canonical({ a: [1, 2] }), U.canonical({ a: [2, 1] }));
});
test("pdfText: Sonderzeichen werden PDF-tauglich", () => {
  assert.equal(U.pdfText("„Küche“ – fertig…"), '"Küche" - fertig...');
  assert.equal(U.pdfText("Schäden 😀 ok\r\nZeile"), "Schäden  ok\nZeile");
  assert.equal(U.pdfText(null), "");
});
test("Base64 hin und zurück", () => {
  const b = crypto.randomBytes(100000);
  assert.deepEqual(Buffer.from(U.b64ToBuf(U.bufToB64(b))), b);
});
test("fileName: verbotene Zeichen fallen weg", () => {
  assert.equal(U.fileName('FP-2026-0001 Becker/Müller: "Keller"'), "FP-2026-0001 Becker Mueller Keller");
  assert.equal(U.fileName("Straße René Çelik 😀"), "Strasse Rene Celik");
  assert.equal(U.fileName("😀"), "Protokoll");
});

test("Lizenz: gültige Demo-Lizenz", async () => {
  const st = await FN.license.status(DEMO.gueltig, DEMO.firma, new Date(2026, 11, 3));
  assert.equal(st.state, "ok");
  assert.equal(st.paket, "Betrieb");
  assert.equal(st.nr, "DEMO-1");
  assert.ok(FN.license.gilt(st));
});
test("Lizenz: Firmenname ohne Groß/Klein und Leerzeichen-Unterschiede", async () => {
  const st = await FN.license.status(DEMO.gueltig, "  muster   entrümpelung RHEIN-MAIN ", new Date(2026, 11, 3));
  assert.equal(st.state, "ok");
});
test("Lizenz: andere Firma", async () => {
  const st = await FN.license.status(DEMO.gueltig, "Becker Entrümpelung", new Date(2026, 11, 3));
  assert.equal(st.state, "firma");
  assert.equal(st.firma, DEMO.firma);
  assert.ok(!FN.license.gilt(st));
});
test("Lizenz: Ablauf, Kulanz und abgelaufen", async () => {
  const k = DEMO.abgelaufen_2026_11_25;
  assert.equal((await FN.license.status(k, DEMO.firma, new Date(2026, 10, 25, 20))).state, "ok");
  const kulanz = await FN.license.status(k, DEMO.firma, new Date(2026, 11, 3));
  assert.equal(kulanz.state, "kulanz");
  assert.equal(kulanz.kulanzRest, 7);
  assert.ok(FN.license.gilt(kulanz));
  const weg = await FN.license.status(k, DEMO.firma, new Date(2026, 11, 10));
  assert.equal(weg.state, "abgelaufen");
  assert.ok(!FN.license.gilt(weg));
});
test("Lizenz: veränderte oder kaputte Schlüssel werden abgelehnt", async () => {
  const [kopf, sig] = DEMO.gueltig.split(".");
  const daten = JSON.parse(Buffer.from(kopf.slice(4), "base64url").toString());
  daten.f = "Becker Entrümpelung";
  const gefaelscht = `FN1-${Buffer.from(JSON.stringify(daten)).toString("base64url")}.${sig}`;
  assert.equal((await FN.license.status(gefaelscht, "Becker Entrümpelung")).state, "ungueltig");
  assert.equal((await FN.license.status(DEMO.gueltig.slice(0, -10), DEMO.firma)).state, "ungueltig");
  assert.equal((await FN.license.status("hallo", DEMO.firma)).state, "ungueltig");
  assert.equal((await FN.license.status("", DEMO.firma)).state, "test");
  /* Zeilenumbrüche aus WhatsApp stören nicht */
  const umbrochen = DEMO.gueltig.replace(/(.{40})/g, "$1\n ");
  assert.equal((await FN.license.status(umbrochen, DEMO.firma, new Date(2026, 11, 3))).state, "ok");
});
