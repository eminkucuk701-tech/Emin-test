/* Einzeltests ohne Browser:  node --test tests/unit.test.js
   Prüft EXIF-Datum, Prüfsumme, Textaufbereitung fürs PDF, die Lizenzprüfung und die Protokoll-Logik
   (Beträge, Preis mit Wertanrechnung, Foto-Nummern, Freigabe, Bewertungslink, Nachrichten, ältere Protokolle). */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const crypto = require("crypto");

const ROOT = path.resolve(__dirname, "..");
globalThis.window = globalThis;
const { mitDemoSchluessel } = require("./helpers");
for (const f of ["js/util.js", "js/exif.js", "js/license.js", "js/protokoll.js"]) vm.runInThisContext(mitDemoSchluessel(fs.readFileSync(path.join(ROOT, f), "utf8")), { filename: f });
const { FN } = globalThis;
const U = FN.util;
const P = FN.protokoll;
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

/* ---------- Protokoll-Logik ---------- */
const foto = (id, phase, extra = {}) => ({ id, phase, zeit: "2026-12-01T08:00:00.000Z", quelle: "app", notiz: "", raum: null, schaden: false, art: null, wert: "", ...extra });
function beispiel() {
  const p = P.normalize({ id: "p1", nr: "FP-2026-0007", status: "entwurf", v: 3, kunde: { name: "Sabine Krüger" }, ort: "Lindenstraße 12", datum: "2026-12-03",
    raeume: [{ id: "r1", name: "Wohnzimmer" }, { id: "r2", name: "Küche" }],
    fotos: [
      foto("a", "vorher", { raum: "r2", art: "wert", wert: "120" }),
      foto("b", "vorher", { raum: "r1", schaden: true }),
      foto("c", "nachher", { raum: "r1" }),
      foto("d", "fund", { notiz: "Ring" }),
      foto("e", "vorher", { raum: "r1", art: "bleibt" }),
      foto("f", "vorher", { raum: "r1", art: "wert", wert: "80,50" }),
    ],
    preis: { festpreis: "1.890" } });
  return p;
}

test("betrag: deutsche Schreibweisen werden erkannt", () => {
  for (const [ein, aus] of [["1.890", 1890], ["1890,50", 1890.5], ["1 890 €", 1890], ["1890.5", 1890.5], ["12,5", 12.5], ["EUR 250", 250], ["-50", -50], ["1.500,25", 1500.25], [120, 120]]) {
    assert.equal(P.betrag(ein), aus, `»${ein}«`);
  }
  for (const ein of ["", "  ", null, undefined, "18x0", "abc", "1,2,3"]) assert.equal(P.betrag(ein), null, `»${ein}«`);
});
test("euro: Tausenderpunkt, zwei Nachkommastellen, Minus", () => {
  assert.equal(P.euro(1890), "1.890,00 €");
  assert.equal(P.euro(1234567.891), "1.234.567,89 €");
  assert.equal(P.euro(0), "0,00 €");
  assert.equal(P.euro(-120), "−120,00 €");
  assert.equal(P.euro(null), "");
  assert.equal(P.euro(NaN), "");
});
test("preis: Festpreis minus Wertanrechnung, Auszahlung bei mehr Wert", () => {
  const p = beispiel();
  const pr = P.preis(p);
  assert.equal(pr.fest, 1890);
  assert.equal(pr.anrechnung, 200.5);
  assert.equal(pr.zahlen, 1689.5);
  assert.deepEqual(pr.posten.map((x) => x.f.id), ["f", "a"], "Reihenfolge wie die Foto-Nummern");
  p.preis.festpreis = "150";
  assert.equal(P.preis(p).zahlen, -50.5);
  p.preis.festpreis = "";
  assert.equal(P.preis(p).zahlen, null);
  assert.equal(P.preis({ ...p, fotos: [] }).leer, true);
});
test("labels: V und N in der Reihenfolge der Räume, Fundstücke als F", () => {
  const l = P.labels(beispiel());
  assert.deepEqual(Object.fromEntries(l), { b: "V1", e: "V2", f: "V3", c: "N1", a: "V4", d: "F1" });
  assert.deepEqual(P.bleibt(beispiel()).map((f) => f.id), ["e"]);
  assert.deepEqual(P.schaeden(beispiel()).map((f) => f.id), ["b"]);
  assert.deepEqual(P.funde(beispiel()).map((f) => f.id), ["d"]);
  assert.ok(P.gruppen(beispiel()).every((g) => ![...g.vorher, ...g.nachher].some((f) => f.phase === "fund")), "Fundstücke gehören in keinen Raum");
});
test("Freigabe: gesperrte Fotos, spätere Fotos, Einwilligung für Werbung", () => {
  const p = beispiel();
  p.freigabe = P.neueFreigabe(["Punkt A", "Punkt B"]);
  assert.equal(p.freigabe.punkte.length, 2);
  assert.equal(P.freigegeben(p), false);
  assert.equal(P.gesperrt(p, p.fotos[0]), false);
  Object.assign(p.freigabe, { status: "erteilt", fotos: ["a", "b", "e", "f"], werbung: false });
  assert.equal(P.freigegeben(p), true);
  assert.equal(P.gesperrt(p, p.fotos[0]), true);
  assert.equal(P.gesperrt(p, p.fotos[2]), false, "Nachher-Foto ist nicht Teil der Freigabe");
  const spaet = foto("g", "vorher", { raum: "r2" });
  assert.equal(P.nachFreigabe(p, spaet), true);
  assert.equal(P.nachFreigabe(p, p.fotos[0]), false);
  assert.equal(P.werbungOk(p), false);
  p.werbung = true;
  assert.equal(P.werbungOk(p), true, "Einwilligung beim Abschluss");
  p.werbung = false; p.freigabe.werbung = true;
  assert.equal(P.werbungOk(p), true, "Einwilligung in der Freigabe");
  p.freigabe.status = "offen";
  assert.equal(P.werbungOk(p), false, "Offene Freigabe zählt nicht");
});
test("bewertungsLink: nur sichere Links, https wird ergänzt", () => {
  assert.equal(P.bewertungsLink("https://g.page/r/abc/review"), "https://g.page/r/abc/review");
  assert.equal(P.bewertungsLink("  g.page/r/abc/review "), "https://g.page/r/abc/review");
  for (const x of ["", "Bewertungen bei Google", "http://g.page/r/abc", "javascript:alert(1)", "https://", "ftp://x.de/a"]) assert.equal(P.bewertungsLink(x), "", `»${x}«`);
});
test("nachricht: Prüfcode, Fundstück und Bewertungslink", () => {
  const p = beispiel();
  p.pruefcode = "1A2B-3C4D-5E6F";
  const einst = { firma: "Becker Entrümpelung", inhaber: "Tobias Becker", telefon: "069 1234567", bewertung: "g.page/r/abc/review" };
  const t = P.nachricht(p, einst, { titel: "Protokoll" });
  assert.match(t, /^Guten Tag Sabine Krüger,/);
  assert.match(t, /6 Fotos, 1 dokumentierten Schaden, 1 Fundstück und die Unterschriften/);
  assert.match(t, /Prüfcode: 1A2B-3C4D-5E6F/);
  assert.match(t, /Über eine kurze Bewertung freuen wir uns sehr:\nhttps:\/\/g\.page\/r\/abc\/review/);
  assert.ok(!/\n{3,}/.test(t));
  assert.ok(!P.nachricht(p, { ...einst, bewertung: "" }, { titel: "Protokoll" }).includes("Bewertung"));
});
test("nachrichtFreigabe: erst Bitte um »Einverstanden«, danach Kopie mit Code", () => {
  const p = beispiel();
  p.freigabe = P.neueFreigabe(["Punkt"]);
  assert.match(P.nachrichtFreigabe(p, { firma: "Becker" }), /antworten Sie bitte mit »Einverstanden«/);
  Object.assign(p.freigabe, { status: "erteilt", zeit: "2026-12-03T07:58:00.000Z", code: "AAAA-BBBB-CCCC" });
  const t = P.nachrichtFreigabe(p, { firma: "Becker" });
  assert.match(t, /Freigabe-Code: AAAA-BBBB-CCCC/);
  assert.ok(!t.includes("Einverstanden"));
});
test("Vertrag: Widerrufsbelehrung nach Muster, Firmendaten, Vorlage für Auftragsbedingungen", () => {
  const firma = { firma: "Becker Entrümpelung", strasse: "Hanauer Landstraße 101", ort: "60314 Frankfurt", telefon: "069 1234567", email: "info@becker.example" };
  assert.deepEqual(P.widerrufLuecken({ firma: "Becker" }), ["Anschrift", "Telefon", "E-Mail"]);
  assert.deepEqual(P.widerrufLuecken(firma), []);
  const b = P.widerrufsBelehrung(firma).map((x) => x[1]).join("\n");
  for (const satz of ["Sie haben das Recht, binnen vierzehn Tagen ohne Angabe von Gründen diesen Vertrag zu widerrufen.",
    "Die Widerrufsfrist beträgt vierzehn Tage ab dem Tag des Vertragsabschlusses.",
    "(Becker Entrümpelung, Hanauer Landstraße 101, 60314 Frankfurt, Telefon 069 1234567, E-Mail info@becker.example)",
    "Haben Sie verlangt, dass die Dienstleistungen während der Widerrufsfrist beginnen soll"]) assert.ok(b.includes(satz), satz);
  assert.ok(!/\[|Wasser\/Gas|Waren abholen/.test(b), "keine Platzhalter oder unpassenden Bausteine");
  const f = P.widerrufsFormular(firma).map((x) => x[1] || "").join("\n");
  assert.ok(f.includes("An Becker Entrümpelung, Hanauer Landstraße 101, 60314 Frankfurt, info@becker.example:"));
  assert.match(P.sofortText(firma), /^Ich verlange ausdrücklich, dass Becker Entrümpelung vor Ablauf der Widerrufsfrist/);
  assert.match(P.sofortText(firma), /Widerrufsrecht mit vollständiger Ausführung der Arbeiten erlischt/);
  const agb = P.agbVorlage(firma);
  assert.match(agb, /^Auftragsbedingungen von Becker Entrümpelung/);
  assert.match(agb, /unbeschränkt für Schäden aus der Verletzung des Lebens, des Körpers oder der Gesundheit/);
  assert.deepEqual(P.platzhalter(agb).length, 1);
  assert.deepEqual(P.platzhalter(P.agbVorlage({})).length, 2, "ohne Firmenname bleibt [Firmenname] stehen");
});
test("Vertrag: Abnahme und neue Felder der Freigabe, Nachricht bittet um »Einverstanden« zum sofortigen Beginn", () => {
  const p = P.normalize({ status: "entwurf", fotos: [], freigabe: { status: "offen", punkte: [] } });
  assert.equal(p.abnahme, "");
  assert.deepEqual([p.freigabe.agbOk, p.freigabe.verbraucher, p.freigabe.sofort, p.freigabe.agb], [false, true, false, ""]);
  assert.equal(P.normalize({ status: "entwurf", fotos: [], abnahme: "irgendwas" }).abnahme, "");
  const q = beispiel();
  q.freigabe = P.neueFreigabe(["Punkt"]);
  const einst = { firma: "Becker", agb: "AGB", widerruf: true };
  assert.match(P.nachrichtFreigabe(q, einst), /Auftragsbedingungen und die Widerrufsbelehrung mit Formular/);
  Object.assign(q.freigabe, { status: "erteilt", v: 4, zeit: "2026-12-03T07:58:00.000Z", code: "AAAA-BBBB-CCCC", agb: "AGB", agbOk: true, widerruf: true, sofort: true });
  assert.ok(P.mitVertrag(q.freigabe));
  assert.match(P.nachrichtFreigabe(q, einst), /bestätigen Sie uns kurz mit »Einverstanden«/);
  q.freigabe.verbraucher = false;
  assert.doesNotMatch(P.nachrichtFreigabe(q, einst), /Widerruf|Einverstanden/);
});
test("normalize: ältere Entwürfe werden ergänzt, abgeschlossene behalten ihre Version", () => {
  const alt = P.normalize({ status: "entwurf", fotos: [{ id: "x", phase: "vorher" }] });
  assert.equal(alt.v, P.VERSION);
  assert.deepEqual(alt.preis, { festpreis: "" });
  assert.equal(alt.freigabe, null);
  assert.deepEqual(alt.fund, { uebergeben: true, verbleib: "" });
  assert.equal(alt.werbung, false);
  assert.deepEqual([alt.fotos[0].raum, alt.fotos[0].schaden, alt.fotos[0].art, alt.fotos[0].wert], [null, false, null, ""]);
  const zu = P.normalize({ status: "abgeschlossen", v: 2, fotos: [] });
  assert.equal(zu.v, 2, "Abgeschlossenes Protokoll darf nicht hochgestuft werden");
  assert.equal(P.normalize({ status: "abgeschlossen", fotos: [] }).v, undefined);
  const fg = P.normalize({ status: "entwurf", fotos: [], freigabe: { status: "offen", punkte: null } }).freigabe;
  assert.deepEqual(fg.punkte, []);
  assert.deepEqual(fg.aufgehoben, []);
  assert.equal(fg.art, "unterschrift");
});
