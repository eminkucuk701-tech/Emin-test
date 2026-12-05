/* Ablauftest im echten Browser (Chromium, Handy-Größe):
   Willkommen, Firma mit Logo, Firmenfarbe und Bewertungslink, Protokoll mit Räumen und Festpreis, Fotos mit EXIF,
   Schaden, Bleibt und Wertanrechnung kennzeichnen, Freigabe vor Arbeitsbeginn (Fehler, Entwurf als PDF, Unterschrift,
   Aufheben, neu freigeben, Sperre, Manipulation), Prüfliste, Nachher mit Vergleichskamera, Fundstück, Arbeitszeit,
   Unterschriften, Abschließen, PDF prüfen, Werbebild, PDF-Vorschau, Kundennachricht, Neuladen, Lizenz, Nachtrag,
   Sicherung, Manipulation, alte Protokolle (Version 1 und 2), Lizenz-Link.
   Aufruf:  node tests/ui_test.js [Ordner für Bildschirmfotos und PDFs]
   Braucht pdftotext und pdftoppm (poppler-utils). */
const { chromium, devices } = require("playwright");
const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const assert = require("assert/strict");
const { serveApp, ORIGIN, ROOT } = require("./helpers");

const OUT = path.resolve(process.argv[2] || path.join(ROOT, "tests", "ausgabe"));
fs.mkdirSync(OUT, { recursive: true });
const FIX = (n) => path.join(__dirname, "fixtures", n);
const DEMO = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/demo_lizenzen.json"), "utf8"));
const CODE = /^[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/;
const BEWERTUNG = "https://g.page/r/becker-beispiel/review";
const pdfText = (file) => execFileSync("pdftotext", ["-raw", file, "-"]).toString();
const schritt = (msg) => console.log("✓ " + msg);

async function neuerKontext(browser, opt = {}) {
  const ctx = await browser.newContext({ ...devices["Pixel 7"], serviceWorkers: "block", acceptDownloads: true, locale: "de-DE", timezoneId: "Europe/Berlin", ...opt });
  await ctx.grantPermissions(["camera"], { origin: ORIGIN });
  await serveApp(ctx);
  const page = await ctx.newPage();
  page.fehler = [];
  page.on("console", (m) => { if (m.type() === "error") page.fehler.push(m.text()); });
  page.on("pageerror", (e) => page.fehler.push("PAGEERR " + e.message));
  return { ctx, page };
}
async function ziehen(page, sel, punkte) {
  const box = await page.locator(sel).boundingBox();
  const at = ([x, y]) => [box.x + box.width * x, box.y + box.height * y];
  await page.mouse.move(...at(punkte[0]));
  await page.mouse.down();
  for (const p of punkte.slice(1)) await page.mouse.move(...at(p), { steps: 6 });
  await page.mouse.up();
}
async function unterschreiben(page, pad, punkte) {
  const sel = `canvas[data-pad="${pad}"]`;
  await page.$eval(sel, (c) => c.scrollIntoView({ block: "center" }));
  await ziehen(page, sel, punkte);
}
const ZUG = [[0.1, 0.6], [0.2, 0.3], [0.3, 0.7], [0.45, 0.35], [0.6, 0.65], [0.8, 0.4]];
async function speichern(dl, name) {
  const file = path.join(OUT, name);
  await dl.saveAs(file);
  return file;
}
async function pdfLaden(page, name) {
  const knopf = page.locator('.leiste [data-act="pdf-speichern"]');
  await knopf.and(page.locator(":not([disabled])")).waitFor({ timeout: 20000 });
  const [dl] = await Promise.all([page.waitForEvent("download"), knopf.click()]);
  const file = await speichern(dl, name);
  return { file, vorschlag: dl.suggestedFilename(), text: pdfText(file) };
}
/* PDF aus der Vorschau speichern (Freigabe-PDF) und die Vorschau wieder schließen */
async function vorschauLaden(page, name) {
  const knopf = page.locator('.vorschau [data-v="speichern"]');
  await knopf.and(page.locator(":not([disabled])")).waitFor({ timeout: 30000 });
  const [dl] = await Promise.all([page.waitForEvent("download"), knopf.click()]);
  const file = await speichern(dl, name);
  await page.keyboard.press("Escape");
  await page.locator(".vorschau").waitFor({ state: "detached" });
  return { file, vorschlag: dl.suggestedFilename(), text: pdfText(file) };
}
async function oeffnen(page, text) {
  await page.click(`.karte:has-text("${text}")`);
  await page.waitForSelector("#main");
}
async function siegelText(page) {
  await page.waitForFunction(() => { const s = document.querySelector(".siegel:not(.fg-siegel)"); return s && !/Wird geprüft/.test(s.textContent); }, null, { timeout: 15000 });
  return page.textContent(".siegel:not(.fg-siegel)");
}
async function fgStand(page) {
  await page.waitForFunction(() => { const s = document.querySelector(".fg-siegel .fg-stand"); return s && !/Wird geprüft/.test(s.textContent); }, null, { timeout: 15000 });
  return page.textContent(".fg-siegel .fg-stand");
}
const zuSchritt = (page, i) => page.click(`.schritte [data-act="step"][data-i="${i}"]`);
/* Breite und Höhe aus dem JPEG-Kopf lesen */
function jpegGroesse(buf) {
  let i = 2;
  while (i + 9 < buf.length) {
    if (buf[i] !== 0xFF) { i++; continue; }
    const m = buf[i + 1];
    if (m >= 0xC0 && m <= 0xCF && ![0xC4, 0xC8, 0xCC].includes(m)) return { w: buf.readUInt16BE(i + 7), h: buf.readUInt16BE(i + 5) };
    i += 2 + buf.readUInt16BE(i + 2);
  }
  return null;
}
async function fgPunkteAbhaken(page) {
  const punkte = page.locator('.check[data-act="fg-haken"]');
  const n = await punkte.count();
  for (let i = 0; i < n; i++) await punkte.nth(i).click(); // jeder Klick zeichnet die Liste neu
  await page.waitForSelector(`.pill:has-text("${n} von ${n}")`);
  return n;
}

(async () => {
  /* Unechte Kamera für die Vergleichskamera */
  const browser = await chromium.launch({ args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] });
  let { ctx, page } = await neuerKontext(browser);
  try {
    const jahr = new Date().getFullYear();
    await page.goto(`${ORIGIN}/index.html`);
    await page.waitForSelector("text=Willkommen bei FotoNachweis");
    await page.screenshot({ path: path.join(OUT, "willkommen.png") });
    schritt("Erster Start mit Willkommen und drei Schritten");

    /* Firma einrichten */
    await page.click('[data-act="einst"] >> nth=0');
    await page.fill("#e-firma", "Becker Entrümpelung");
    await page.fill("#e-inhaber", "Tobias Becker");
    await page.fill("#e-strasse", "Hanauer Landstraße 101");
    await page.fill("#e-ort", "60314 Frankfurt am Main");
    await page.fill("#e-telefon", "069 1234567");
    await page.fill("#e-email", "info@becker-beispiel.de");
    await page.fill("#e-mitarbeiter", "Jonas Weber");
    assert.ok(await page.isChecked('input[data-e="ablauf"][value="schnell"]'), "Neue Protokolle starten im schnellen Ablauf");
    await page.check('input[data-e="ablauf"][value="ausfuehrlich"]');
    await page.setInputFiles("#logo-datei", FIX("logo.png"));
    await page.waitForSelector(".logo-vorschau img");
    await page.click('.farbe[data-farbe="#0F6E78"]');
    await page.waitForSelector('.farbe[data-farbe="#0F6E78"][aria-checked="true"]');
    assert.equal(await page.evaluate(() => FN.app.S.einst.farbe), "#0F6E78");
    await page.fill("#e-bewertung", "Bewertungen bei Google");
    await page.waitForSelector("#bewertung-info:has-text('kein gültiger Link')");
    await page.fill("#e-bewertung", BEWERTUNG);
    await page.waitForSelector("#bewertung-info:has-text('Wird in Nachricht und PDF eingefügt')");
    assert.equal(await page.textContent("#naechste-nr"), `FP-${jahr}-0001`);
    await page.screenshot({ path: path.join(OUT, "einstellungen.png"), fullPage: true });
    await page.click('[data-act="zurueck"]');
    await page.waitForSelector(".marke-firma:has-text('Becker Entrümpelung')");
    assert.equal(await page.evaluate(() => FN.app.S.einst.bewertung), BEWERTUNG);
    assert.equal(await page.evaluate(() => FN.app.S.einst.ablauf), "ausfuehrlich");
    schritt("Firma, Logo, Firmenfarbe und Bewertungslink gespeichert (falscher Link wird erkannt)");

    /* Neues Protokoll */
    await page.click('[data-act="vorlage"]');
    await page.click('[data-tpl="entruempelung"]');
    await page.waitForSelector("#f-kunde-name");
    assert.equal(await page.evaluate(() => document.activeElement.id), "f-kunde-name");
    assert.equal(await page.locator('.schritte [data-act="step"]').count(), 6, "Entrümpelung hat sechs Schritte mit Freigabe");
    assert.ok(await page.isChecked("[data-fg-schalter]"), "Freigabe ist bei der Entrümpelung eingeschaltet");
    await page.fill("#f-kunde-name", "Sabine Krüger");
    await page.fill("#f-kunde-telefon", "0170 5550123");
    await page.fill("#f-ort", "Lindenstraße 12, 2. OG, 60311 Frankfurt");
    await page.fill("#f-auftrag", "Haushaltsauflösung A-2026-118");
    await page.fill("#f-felder-umfang", "28");
    await page.fill("#f-felder-entsorgung", "Container 10 m³");
    await page.fill("#f-preis-festpreis", "18x0");
    await page.waitForSelector("#preis-info:has-text('Bitte eine Zahl eintragen')");
    await page.fill("#f-preis-festpreis", "1.890");
    await page.waitForSelector("#preis-info:has-text('Festpreis 1.890,00 €')");
    assert.equal(await page.inputValue("#f-mitarbeiter"), "Jonas Weber");
    assert.equal((await page.textContent("#kopf-titel")).trim(), "Sabine Krüger");
    assert.equal(await page.locator("#raeume .chip").count(), 7);
    assert.equal(await page.locator('#raeume .chip:has-text("Treppenhaus")').count(), 1, "Treppenhaus fehlt bei der Entrümpelung");
    await page.fill("#neuer-raum", "Dachboden");
    await page.press("#neuer-raum", "Enter");
    await page.waitForSelector('#raeume .chip:has-text("Dachboden")');
    await page.click('[data-act="raum-weg"][aria-label="Raum entfernen: Schlafzimmer"]');
    assert.equal(await page.locator("#raeume .chip").count(), 7);
    assert.equal(await page.locator('#raeume .chip:has-text("Schlafzimmer")').count(), 0);
    await page.click('.leiste [data-act="step"]:has-text("Vorher")');
    schritt("Auftrag mit Festpreis (falsche Zahl wird erkannt), Raum ergänzt und entfernt");

    /* Fotos vorher, Kennzeichnungen */
    const wohnzimmer = '.raum:has(h3:text-is("Wohnzimmer"))', kueche = '.raum:has(h3:text-is("Küche"))', bad = '.raum:has(h3:text-is("Bad"))';
    await page.setInputFiles(`${wohnzimmer} input[data-upload="vorher"]:not([data-kamera])`, [FIX("raum-exif.jpg"), FIX("flur-ohne-exif.jpg")]);
    await page.waitForFunction(() => document.querySelectorAll(".foto").length === 2, null, { timeout: 15000 });
    const zeiten = await page.$$eval(".foto-zeit", (els) => els.map((e) => e.textContent));
    assert.equal(zeiten[0], "01.12.2026, 09:14 Uhr · Zeit laut Foto");
    assert.match(zeiten[1], /Dateidatum$/);
    assert.equal(await page.locator(`${wohnzimmer} .foto`).count(), 2);
    await page.click('[data-act="schaden"] >> nth=0');
    await page.waitForSelector('.foto .foto-tag.schaden, .foto .foto-schaden');
    assert.equal(await page.getAttribute('[data-act="schaden"] >> nth=0', "aria-pressed"), "true");
    await page.fill("input[data-notiz] >> nth=0", "Kratzer an der Wohnungstür, war schon da");
    await page.click('[data-act="markieren"] >> nth=0');
    await page.waitForSelector(".editor canvas");
    await page.waitForTimeout(300);
    await ziehen(page, ".editor canvas", [[0.3, 0.6], [0.55, 0.85]]);
    await page.click('[data-tool="pfeil"]');
    await ziehen(page, ".editor canvas", [[0.85, 0.2], [0.62, 0.55]]);
    await page.screenshot({ path: path.join(OUT, "markieren.png") });
    await page.click('[data-ed="save"]');
    await page.waitForSelector(".foto-marke.rot");
    assert.match((await page.textContent(".foto-zeit >> nth=0")), /markiert$/);
    /* Bleibt */
    await page.locator(`${wohnzimmer} .foto`).nth(1).locator('[data-act="art"][data-art="bleibt"]').click();
    await page.waitForSelector(`${wohnzimmer} .foto >> nth=1 >> [data-art="bleibt"][aria-pressed="true"]`);
    await page.locator(`${wohnzimmer} .foto`).nth(1).locator("input[data-notiz]").fill("Vitrine bleibt, holt die Tochter ab");
    /* Wertanrechnung, Hochformat für die Vergleichskamera */
    await page.setInputFiles(`${kueche} input[data-upload="vorher"]:not([data-kamera])`, FIX("hochkant-exif.jpg"));
    await page.waitForSelector(`${kueche} .foto`);
    await page.click(`${kueche} [data-act="art"][data-art="wert"]`);
    await page.waitForSelector(`${kueche} input[data-wert]`);
    await page.fill(`${kueche} input[data-wert]`, "120");
    await page.fill(`${kueche} input[data-notiz]`, "Eichenschrank, Gründerzeit");
    await page.waitForSelector(`${kueche} [data-wert-tag]:has-text("120,00 €")`);
    await page.screenshot({ path: path.join(OUT, "vorher.png"), fullPage: true });
    schritt("3 Fotos vorher, EXIF-Zeit erkannt, Schaden markiert, »Bleibt« und Wertanrechnung 120 € gekennzeichnet");

    /* Freigabe: erst Fehler, dann Entwurf als PDF, dann unterschreiben */
    await page.click('.leiste [data-act="step"]:has-text("Freigabe")');
    await page.waitForSelector(".kennzahlen");
    const kz = await page.textContent(".kennzahlen");
    for (const t of ["1.770,00 €", "Zu zahlen", "Festpreis 1.890,00 €", "120,00 €", "Anrechnung", "Bleibt"]) assert.ok(kz.includes(t), `Kennzahl fehlt: ${t}`);
    assert.equal(await page.inputValue("#f-freigabe-name"), "Sabine Krüger");
    await page.click('.leiste [data-act="freigabe-erteilen"]');
    await page.waitForSelector("#fehler");
    const fgFehler = await page.textContent("#fehler");
    assert.match(fgFehler, /Noch nicht alle Punkte bestätigt/);
    assert.match(fgFehler, /als was der Auftraggeber freigibt/);
    assert.match(fgFehler, /Unterschrift des Auftraggebers fehlt/);
    assert.match(fgFehler, /verlangen, dass ihr sofort anfangt/);
    assert.equal(await page.evaluate(() => document.activeElement.id), "fehler");
    /* Vertrag: Privatkunde mit Widerrufsbelehrung (Firmendaten sind vollständig), keine eigenen AGB */
    assert.equal(await page.isChecked('[data-fg-kunde][value="privat"]'), true);
    await page.click("#widerruf-lesen > summary");
    await page.waitForSelector("#widerruf-lesen .vertrag-text:has-text('binnen vierzehn Tagen')");
    assert.match(await page.textContent("#widerruf-lesen"), /Becker Entrümpelung, Hanauer Landstraße 101, 60314 Frankfurt am Main, Telefon 069 1234567, E-Mail info@becker-beispiel\.de/);
    assert.equal(await page.locator("[data-fg-agb]").count(), 0, "AGB-Haken ohne AGB-Text");
    schritt("Freigabe ohne Haken, Rolle, Unterschrift und ohne Verlangen nach sofortigem Beginn wird verhindert; Belehrung mit Firmendaten");

    await page.click('[data-act="fg-pdf"]');
    const fgEntwurf = await vorschauLaden(page, "freigabe-entwurf.pdf");
    assert.equal(fgEntwurf.vorschlag, `FP-${jahr}-0001 Freigabe Sabine Krueger.pdf`);
    for (const t of ["Freigabe vor Arbeitsbeginn", "Entwurf zur Freigabe", "So geht es weiter", "Einverstanden", "Gegenstände, die bleiben", "Vitrine bleibt",
      "Wertanrechnung", "Eichenschrank", "-120,00 €", "Zu zahlen", "1.770,00 €", "1.890,00 €", "Schäden vor Beginn", "Kratzer an der Wohnungstür", "Fotos vor Beginn", "Ort, Datum",
      "Bestätigung des Auftraggebers", "TESTVERSION", "Ich verlange ausdrücklich", "Anlage: Widerrufsrecht für Privatkunden", "Widerrufsbelehrung",
      "Vertragsabschlusses", "Muster-Widerrufsformular", "Unzutreffendes streichen"]) {
      assert.ok(fgEntwurf.text.includes(t), `Freigabe-Entwurf enthält nicht: ${t}`);
    }
    execFileSync("pdftoppm", ["-r", "60", "-png", fgEntwurf.file, path.join(OUT, "pdf-freigabe-entwurf")]);
    schritt("Freigabe-Entwurf als PDF zum Verschicken (Fotos, Bleibt, Wertanrechnung, Preis, Unterschriftsfeld)");

    const nPunkte = await fgPunkteAbhaken(page);
    assert.equal(nPunkte, 4);
    await page.selectOption("#f-freigabe-rolle", "Erbe/Erbin");
    await unterschreiben(page, "freigabe", ZUG);
    await page.check("[data-fg-sofort]");
    await page.check("[data-fg-werbung]");
    await page.screenshot({ path: path.join(OUT, "freigabe.png"), fullPage: true });
    await page.click('.leiste [data-act="freigabe-erteilen"]');
    await page.waitForSelector(".fg-siegel");
    const code1 = (await page.textContent(".fg-siegel .fg-code")).trim();
    assert.match(code1, CODE);
    assert.match(await fgStand(page), /Unverändert seit der Freigabe/);
    assert.match(await page.textContent(".fg-siegel"), /Sabine Krüger \(Erbe\/Erbin\)/);
    schritt(`Freigabe erteilt, Freigabe-Code ${code1}`);

    /* Aufheben und neu freigeben */
    await page.click('[data-act="freigabe-aufheben"]');
    await page.click(".sheet [data-ok]");
    await page.locator(".fg-siegel").waitFor({ state: "detached" });
    assert.equal(await page.locator('.check[data-act="fg-haken"][aria-checked="true"]').count(), 0, "Haken nach dem Aufheben nicht zurückgesetzt");
    assert.equal(await page.inputValue("#f-freigabe-rolle"), "Erbe/Erbin");
    await fgPunkteAbhaken(page);
    assert.equal(await page.isChecked("[data-fg-sofort]"), false, "Verlangen nach sofortigem Beginn nach dem Aufheben nicht zurückgesetzt");
    await unterschreiben(page, "freigabe", [[0.15, 0.5], [0.3, 0.25], [0.45, 0.7], [0.7, 0.3], [0.88, 0.55]]);
    await page.check("[data-fg-sofort]");
    await page.check("[data-fg-werbung]");
    await page.click('.leiste [data-act="freigabe-erteilen"]');
    await page.waitForSelector(".fg-siegel");
    const fgCode = (await page.textContent(".fg-siegel .fg-code")).trim();
    assert.match(fgCode, CODE);
    assert.notEqual(fgCode, code1, "Neue Freigabe braucht einen neuen Code");
    await page.screenshot({ path: path.join(OUT, "freigabe-erteilt.png"), fullPage: true });
    schritt(`Freigabe aufgehoben und neu erteilt, neuer Freigabe-Code ${fgCode}`);

    /* Gesperrt: Fotos und Angaben der Freigabe */
    await zuSchritt(page, 1);
    await page.waitForSelector(".foto-sperre");
    assert.equal(await page.locator('[data-act="foto-loeschen"]').count(), 0, "Freigegebene Fotos lassen sich löschen");
    assert.equal(await page.locator(".foto-sperre").count(), 3);
    await page.setInputFiles(`${bad} input[data-upload="vorher"]:not([data-kamera])`, FIX("flur-ohne-exif.jpg"));
    await page.waitForSelector(`${bad} .foto`);
    assert.match(await page.textContent(`${bad} .foto-zeit`), /nach der Freigabe$/);
    assert.equal(await page.locator(`${bad} [data-act="foto-loeschen"]`).count(), 1);
    await zuSchritt(page, 0);
    await page.waitForSelector("#f-kunde-name");
    assert.equal(await page.locator("#f-kunde-name").isEditable(), false, "Kundenname nach der Freigabe änderbar");
    assert.equal(await page.locator("#f-preis-festpreis").isEditable(), false, "Festpreis nach der Freigabe änderbar");
    assert.ok(await page.isDisabled("[data-fg-schalter]"));
    schritt("Nach der Freigabe sind Fotos, Kunde und Preis gesperrt, spätere Fotos werden gekennzeichnet");

    /* Geänderter Festpreis nach der Freigabe wird erkannt */
    await page.click('[data-act="zurueck"]');
    const festpreis = (wert) => page.evaluate(async (w) => { const p = (await FN.store.listProtocols())[0]; p.preis.festpreis = w; await FN.store.putProtocol(p); }, wert);
    await festpreis("990");
    await oeffnen(page, "Sabine Krüger");
    await zuSchritt(page, 2);
    assert.match(await fgStand(page), /Achtung/);
    await page.screenshot({ path: path.join(OUT, "freigabe-manipuliert.png") });
    await page.click('[data-act="zurueck"]');
    await festpreis("1.890");
    await oeffnen(page, "Sabine Krüger");
    await zuSchritt(page, 2);
    assert.match(await fgStand(page), /Unverändert seit der Freigabe/);
    schritt("Nachträglich geänderter Preis bricht den Freigabe-Code, zurückgesetzt passt er wieder");

    await page.click('[data-act="fg-pdf"]');
    const fgPdf = await vorschauLaden(page, "freigabe-erteilt.pdf");
    for (const t of ["Freigegeben am", `Freigabe-Code ${fgCode}`, "FREIGABE-CODE", "Sabine Krüger", "Erbe/Erbin", "wurde am", "aufgehoben", "1.770,00 €",
      "Ich verlange ausdrücklich", "Widerrufsbelehrung", "Muster-Widerrufsformular"]) {
      assert.ok(fgPdf.text.includes(t), `Erteilte Freigabe enthält nicht: ${t}`);
    }
    assert.ok(!fgPdf.text.includes("Entwurf zur Freigabe"));
    assert.ok(!fgPdf.text.includes("Badezimmer") && !fgPdf.text.includes("V4"), "Später aufgenommenes Foto im Freigabe-PDF");
    execFileSync("pdftoppm", ["-r", "60", "-png", fgPdf.file, path.join(OUT, "pdf-freigabe-erteilt")]);
    schritt("Erteilte Freigabe als PDF mit Code und Hinweis auf die aufgehobene Freigabe");

    /* Prüfliste */
    await zuSchritt(page, 3);
    const punkte = page.locator(".check[data-act='haken']");
    assert.equal(await punkte.count(), 7);
    for (let i = 0; i < 7; i++) await punkte.nth(i).click(); // jeder Klick zeichnet die Liste neu
    await page.fill("#neuer-punkt", "Briefkasten geleert und Namensschild entfernt");
    await page.press("#neuer-punkt", "Enter");
    await page.waitForSelector(".check:has-text('Briefkasten geleert')");
    await page.keyboard.press("Tab");
    await page.focus(".check:has-text('Briefkasten geleert')");
    await page.keyboard.press(" ");
    await page.waitForSelector(".pill:has-text('8 von 8')");
    await page.fill("[data-z][data-k='nummer'] >> nth=0", "1ESY1160123456");
    await page.fill("[data-z][data-k='stand'] >> nth=0", "48211,4");
    await page.click("[data-act='zaehler-weg'] >> nth=2"); // Gas gibt es nicht
    await page.fill("[data-s][data-k='anzahl'] >> nth=0", "2");
    await page.fill("[data-s][data-k='anzahl'] >> nth=1", "3");
    await page.fill("#f-notizen", "Kellerabteil 4 gehört nicht zum Auftrag.");
    assert.equal(await page.locator("[data-z][data-k='art']").count(), 2);
    await page.screenshot({ path: path.join(OUT, "pruefliste.png"), fullPage: true });
    schritt("Prüfliste 8/8 (Tastatur geht), Zähler, Schlüssel, Notiz");

    /* Fotos nachher: Kamera, Fundstück, Vergleichskamera */
    await page.click('.leiste [data-act="step"]:has-text("Nachher")');
    await page.waitForSelector(`${wohnzimmer} .referenz-bild`);
    assert.equal(await page.locator(`${wohnzimmer} .referenz-bild`).count(), 2, "Vorher-Fotos als Vergleich fehlen");
    assert.equal(await page.locator(`${wohnzimmer} .referenz-bild .ref-tag.bleibt`).count(), 1, "»Bleibt« fehlt an der Vorlage");
    await page.setInputFiles(`${wohnzimmer} input[data-upload="nachher"][data-kamera]`, FIX("flur-ohne-exif.jpg"));
    await page.waitForSelector(`${wohnzimmer} .foto`);
    assert.match(await page.textContent(`${wohnzimmer} .foto-zeit`), /in der App aufgenommen$/);
    await page.setInputFiles('#fundstuecke input[data-upload="fund"]:not([data-kamera])', FIX("raum-exif.jpg"));
    await page.waitForSelector("#fundstuecke .foto");
    assert.equal((await page.textContent("#fundstuecke .foto-marke")).trim(), "F1");
    await page.click(`${kueche} [data-act="vergleich"]`);
    await page.waitForSelector('.ansicht.kamera[data-bereit="1"]', { timeout: 15000 });
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(OUT, "vergleichskamera.png") });
    await page.click(".kamera-ausloeser");
    await page.locator(".ansicht.kamera").waitFor({ state: "detached", timeout: 10000 });
    await page.waitForSelector(`${kueche} .foto`);
    assert.match(await page.textContent(`${kueche} .foto-zeit`), /in der App aufgenommen$/);
    const seiten = await page.evaluate(() => {
      const p = FN.app.S.p, k = p.raeume.find((r) => r.name === "Küche").id;
      const v = p.fotos.find((f) => f.raum === k && f.phase === "vorher"), n = p.fotos.find((f) => f.raum === k && f.phase === "nachher");
      return { v: v.w / v.h, n: n.w / n.h, quelle: n.quelle };
    });
    assert.ok(Math.abs(seiten.v - seiten.n) < 0.01, `Vergleichsfoto hat ein anderes Seitenverhältnis: ${JSON.stringify(seiten)}`);
    assert.equal(seiten.quelle, "app");
    await page.screenshot({ path: path.join(OUT, "nachher.png"), fullPage: true });
    schritt("Nachher über Kamera, Fundstück F1, Vergleichskamera mit Vorher-Foto als Vorlage (Hochformat übernommen)");

    /* Abschluss: erst Fehler, dann unterschreiben */
    await page.click('.leiste [data-act="step"]:has-text("Abschluss")');
    assert.equal(await page.inputValue("#f-unterschriften-kunde-name"), "Sabine Krüger");
    assert.equal(await page.inputValue("#f-unterschriften-mitarbeiter-name"), "Jonas Weber");
    assert.match(await page.inputValue("#z-beginn"), /^\d{2}:\d{2}$/, "Beginn wurde beim ersten Foto nicht eingetragen");
    await page.waitForSelector("#funde");
    await page.waitForSelector("text=Einwilligung für Werbefotos liegt aus der Freigabe vor");
    await page.fill("#z-beginn", "09:00");
    await page.fill("#z-ende", "08:00");
    await page.waitForSelector("#dauer:has-text('Das Ende liegt vor dem Beginn')");
    await page.click('[data-act="abschliessen"]');
    await page.waitForSelector("#fehler");
    const fehlerText = await page.textContent("#fehler");
    assert.match(fehlerText, /Unterschrift des Mitarbeiters fehlt/);
    assert.match(fehlerText, /Unterschrift des Kunden fehlt/);
    assert.match(fehlerText, /Ende der Arbeitszeit liegt vor dem Beginn/);
    assert.match(fehlerText, /Fundstück F1: bitte kurz beschreiben/);
    assert.match(fehlerText, /ohne Beanstandung oder mit Mängeln abnimmt/);
    assert.equal(await page.evaluate(() => document.activeElement.id), "fehler");
    await page.fill("#z-ende", "12:30");
    await page.waitForSelector("#dauer:has-text('3:30 h')");
    schritt("Abschließen ohne Unterschrift, mit falscher Arbeitszeit und unbeschriebenem Fundstück wird verhindert");
    await zuSchritt(page, 4);
    await page.fill("#fundstuecke input[data-notiz]", "Umschlag mit Bargeld und Sparbuch, Nachttisch");
    await zuSchritt(page, 5);
    await page.waitForSelector("#funde:has-text('Umschlag mit Bargeld')");
    await page.fill("#f-anmerkungen", "Kratzer an der Tür war schon vorher da.");
    await page.check('[data-abnahme][value="ok"]');
    await unterschreiben(page, "mitarbeiter", ZUG);
    await unterschreiben(page, "kunde", [[0.12, 0.5], [0.25, 0.25], [0.35, 0.75], [0.5, 0.3], [0.7, 0.7], [0.9, 0.45]]);
    await ziehen(page, 'canvas[data-pad="kunde"]', [[0.3, 0.8], [0.75, 0.78]]);
    await page.screenshot({ path: path.join(OUT, "abschluss.png"), fullPage: true });
    await page.click('[data-act="abschliessen"]');
    await page.waitForSelector(".siegel");
    const code = (await page.textContent(".siegel:not(.fg-siegel) .mono")).trim();
    assert.match(code, CODE);
    assert.match(await siegelText(page), /Unverändert seit/);
    schritt(`Abgeschlossen, Prüfcode ${code}`);

    /* PDF (Testversion) */
    const pdf1 = await pdfLaden(page, "protokoll-testversion.pdf");
    assert.equal(pdf1.vorschlag, `FP-${jahr}-0001 Sabine Krueger.pdf`);
    for (const t of ["Becker Entrümpelung", "Protokoll Entrümpelung", `FP-${jahr}-0001`, "Sabine Krüger", "Lindenstraße 12", "Briefkasten geleert",
      "1ESY1160123456", "48211,4", "Kratzer an der Wohnungstür", "TESTVERSION", "Testversion von FotoNachweis", `Prüfcode ${code}`, "Seite 1 von",
      "Festgestellte Schäden", "Schaden 1: Wohnzimmer", "bei Ankunft bereits vorhanden", "Fotodokumentation", "VORHER", "NACHHER", "SCHADEN",
      "3:30 h", "09:00 bis 12:30 Uhr", "PROTOKOLL-NR.",
      "Freigabe vor Arbeitsbeginn", "FREIGABE-CODE", fgCode, "Nach der Freigabe aufgenommen", "Preis und Wertanrechnung", "Festpreis laut Angebot",
      "1.890,00 €", "-120,00 €", "Zu zahlen", "1.770,00 €", "Gegenstände, die bleiben", "Vitrine bleibt", "BLEIBT", "Fundstücke", "FUND",
      "Umschlag mit Bargeld", "Die Fundstücke F1 wurden dem Auftraggeber übergeben", "Waren Sie zufrieden?", "g.page/r/becker-beispiel/review",
      "ohne Beanstandung abgenommen", "Ich verlange ausdrücklich", "Widerrufsbelehrung", "Muster-Widerrufsformular"]) {
      assert.ok(pdf1.text.includes(t), `PDF enthält nicht: ${t}`);
    }
    assert.ok(!pdf1.text.includes("Gas"), "gelöschter Zähler im PDF");
    const roh = fs.readFileSync(pdf1.file).toString("latin1");
    assert.ok(roh.includes("/URI") && roh.includes(BEWERTUNG), "Bewertungslink im PDF ist nicht anklickbar");
    execFileSync("pdftoppm", ["-r", "60", "-png", pdf1.file, path.join(OUT, "pdf-test")]);
    schritt(`PDF mit Freigabe, Preis, Bleibt, Fundstück, anklickbarem Bewertungslink und Testversion-Hinweis (${(fs.statSync(pdf1.file).size / 1024).toFixed(0)} KB)`);
    await page.screenshot({ path: path.join(OUT, "detail.png"), fullPage: true });
    assert.equal(await page.locator(".vergleich").count(), 2);
    assert.equal(await page.locator(".schaden-zeile").count(), 1);
    const nachricht = await page.inputValue("#nachricht-text");
    assert.match(nachricht, new RegExp(`Prüfcode: ${code}`));
    assert.ok(nachricht.includes(BEWERTUNG), "Bewertungslink fehlt in der Nachricht");

    /* Werbebild */
    await page.click('#werbebild [data-act="werbebild"]');
    await page.waitForSelector('.ansicht.werbe[data-fertig="1"]', { timeout: 20000 });
    assert.equal(await page.locator("[data-werbe-raum] option").count(), 2);
    await page.screenshot({ path: path.join(OUT, "werbebild-fenster.png") });
    const [dlw] = await Promise.all([page.waitForEvent("download"), page.click('[data-w="speichern"]')]);
    const werbeDatei = await speichern(dlw, "werbebild.jpg");
    assert.equal(dlw.suggestedFilename(), "Vorher-Nachher Wohnzimmer Becker Entruempelung.jpg");
    assert.deepEqual(jpegGroesse(fs.readFileSync(werbeDatei)), { w: 1080, h: 1350 });
    await page.click(".ansicht.werbe [data-zu]");
    await page.locator(".ansicht.werbe").waitFor({ state: "detached" });
    schritt("Werbebild 1080 × 1350 mit Einwilligung aus der Freigabe, Nachricht mit Prüfcode und Bewertungslink");

    /* PDF-Vorschau in der App (pdf.js aus js/vendor) */
    await page.click('.leiste [data-act="pdf-vorschau"]');
    await page.waitForFunction(() => { const v = document.querySelector(".vorschau"); return v && v.dataset.seiten && document.querySelectorAll(".vorschau-seiten canvas").length === +v.dataset.seiten; }, null, { timeout: 30000 });
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT, "vorschau.png") });
    await page.keyboard.press("Escape");
    assert.equal(await page.locator(".vorschau").count(), 0);
    schritt("PDF-Vorschau zeigt alle Seiten");

    /* Neu laden: alles noch da */
    const fotosVorher = await page.locator(".foto").count();
    await page.reload();
    await page.waitForSelector(".karte");
    await oeffnen(page, "Sabine Krüger");
    assert.match(await siegelText(page), /Unverändert seit/);
    assert.match(await fgStand(page), /Unverändert seit der Freigabe/);
    assert.equal(await page.locator(".foto").count(), fotosVorher);
    schritt("Nach Neuladen alles gespeichert, Prüfcode und Freigabe-Code bestätigt");

    /* Lizenz für falsche Firma, dann Firmennamen übernehmen */
    await page.click('.hinweis [data-act="einst"][data-ziel="lizenz"]');
    await page.fill("#lizenz-text", DEMO.gueltig.replace(/(.{50})/g, "$1\n"));
    await page.click('[data-act="lizenz-aktivieren"]');
    await page.waitForSelector('[data-act="firma-uebernehmen"]');
    assert.match(await page.textContent("#lizenz"), /Diese Lizenz gilt für »Muster Entrümpelung Rhein-Main«/);
    await page.click('[data-act="firma-uebernehmen"]');
    await page.waitForSelector("#lizenz .pill-fertig");
    assert.match(await page.textContent("#lizenz"), /Lizenz aktiviert für Muster Entrümpelung Rhein-Main/);
    assert.equal(await page.inputValue("#e-firma"), "Muster Entrümpelung Rhein-Main");
    await page.screenshot({ path: path.join(OUT, "lizenz.png"), fullPage: true });
    schritt("Lizenz: falsche Firma erkannt, nach Übernahme aktiv");
    await page.click('[data-act="zurueck"]');
    assert.equal(await page.locator(".hinweis:has-text('Testversion')").count(), 0);
    await oeffnen(page, "Sabine Krüger");
    const pdf2 = await pdfLaden(page, "protokoll-lizenziert.pdf");
    assert.ok(!pdf2.text.includes("TESTVERSION") && !pdf2.text.includes("Testversion"), "Lizenziertes PDF hat Testhinweis");
    assert.ok(pdf2.text.includes("Erstellt mit FotoNachweis"));
    assert.ok(pdf2.text.includes(`Prüfcode ${code}`));
    execFileSync("pdftoppm", ["-r", "60", "-png", pdf2.file, path.join(OUT, "pdf-lizenz")]);
    schritt("Lizenziertes PDF ohne Testhinweis");

    /* Nachtrag */
    await page.click('[data-act="nachtrag"]');
    await page.click(".sheet [data-ok]");
    assert.ok(await page.isVisible(".sheet"), "leerer Nachtrag darf nicht speichern");
    await page.fill("#nachtrag-text", "Kundin meldet sich wegen der Kellertür, Termin Freitag 10 Uhr.");
    await page.click(".sheet [data-ok]");
    await page.waitForSelector("text=Termin Freitag 10 Uhr");
    const pdf3 = await pdfLaden(page, "protokoll-nachtrag.pdf");
    assert.ok(pdf3.text.includes("Termin Freitag 10 Uhr"), "Nachtrag fehlt im PDF");
    await page.click('[data-act="zurueck"]');
    await oeffnen(page, "Sabine Krüger");
    assert.match(await siegelText(page), /Unverändert seit/);
    assert.equal((await page.textContent(".siegel:not(.fg-siegel) .mono")).trim(), code);
    schritt("Nachtrag im PDF, Prüfcode bleibt gleich");

    /* Sicherung speichern, löschen, wieder laden */
    await page.click('[data-act="zurueck"]');
    await page.click('[data-act="einst"]');
    const [dl] = await Promise.all([page.waitForEvent("download"), page.click('[data-act="export"]')]);
    const sicherung = path.join(OUT, "sicherung.json");
    await dl.saveAs(sicherung);
    const daten = JSON.parse(fs.readFileSync(sicherung, "utf8"));
    assert.equal(daten.protokolle.length, 1);
    assert.equal(daten.fotos.length, 7, "2 + 1 + 1 vorher, 2 nachher, 1 Fundstück");
    assert.equal(daten.protokolle[0].freigabe.code, fgCode);
    assert.ok(daten.fotos.some((f) => f.orig), "Original des markierten Fotos fehlt in der Sicherung");
    await page.waitForSelector("text=Letzte Sicherung:");
    await page.click('[data-act="zurueck"]');
    await oeffnen(page, "Sabine Krüger");
    await page.click('[data-act="loeschen"]');
    await page.click(".sheet [data-ok]");
    await page.waitForSelector("text=Noch keine Protokolle");
    assert.equal(await page.evaluate(async () => (await FN.store.allPhotos()).length), 0, "Fotos nach Löschen nicht entfernt");
    await page.click('[data-act="einst"]');
    await page.setInputFiles("#import-datei", sicherung);
    await page.waitForSelector("#toast:has-text('1 Protokolle geladen')");
    await page.setInputFiles("#import-datei", sicherung);
    await page.waitForSelector("#toast:has-text('1 waren schon vorhanden')");
    await page.click('[data-act="zurueck"]');
    await oeffnen(page, "Sabine Krüger");
    assert.match(await siegelText(page), /Unverändert seit/);
    schritt("Sicherung: speichern, löschen, laden, doppelt laden");

    /* Manipulation wird erkannt */
    await page.evaluate(async () => {
      const list = await FN.store.listProtocols();
      const p = list[0]; p.kunde.name = "Sabine Krüger-Meier"; await FN.store.putProtocol(p);
    });
    await page.click('[data-act="zurueck"]');
    await oeffnen(page, "Krüger-Meier");
    assert.match(await siegelText(page), /Achtung/);
    await page.screenshot({ path: path.join(OUT, "manipuliert.png") });
    schritt("Nachträglich geänderte Daten werden erkannt");

    /* Protokolle aus Version 1 (ohne Räume, Schäden, Arbeitszeit) und Version 2 (ohne Freigabe, Preis, Kennzeichnungen)
       behalten ihren Prüfcode */
    const alteVersion = (name, v) => page.evaluate(async ({ name, v }) => {
      const p = (await FN.store.listProtocols())[0];
      p.kunde.name = name;
      const ohneNeues = (x) => {
        delete x.freigabe; delete x.preis; delete x.fund; delete x.werbung;
        x.fotos = x.fotos.filter((f) => f.phase !== "fund");
        x.fotos.forEach((f) => { delete f.art; delete f.wert; });
        if (v === 1) { delete x.v; delete x.raeume; delete x.zeiten; x.fotos.forEach((f) => { delete f.raum; delete f.schaden; }); } else x.v = v;
      };
      ohneNeues(p);
      p.hash = await FN.app.hashOf(JSON.parse(JSON.stringify(p))); p.pruefcode = FN.app.codeOf(p.hash);
      ohneNeues(p);
      await FN.store.putProtocol(p);
    }, { name, v });
    for (const [name, v] of [["Version Zwei", 2], ["Alte Version", 1]]) {
      await alteVersion(name, v);
      await page.click('[data-act="zurueck"]');
      await oeffnen(page, name);
      assert.match(await siegelText(page), /Unverändert seit/, `Protokoll aus Version ${v}`);
      await page.waitForSelector('.leiste [data-act="pdf-speichern"]:not([disabled])', { timeout: 20000 });
    }
    schritt("Protokolle aus Version 1 und 2 öffnen, Prüfcode bleibt gültig, PDF entsteht");
    assert.deepEqual(page.fehler, [], "Fehler in der Konsole");
    await ctx.close();

    /* Lizenz-Link auf neuem Gerät ohne Firma */
    ({ ctx, page } = await neuerKontext(browser));
    await page.goto(`${ORIGIN}/index.html#lizenz=${encodeURIComponent(DEMO.gueltig)}`);
    await page.waitForSelector('[data-act="firma-uebernehmen"]');
    assert.equal(await page.evaluate(() => location.hash), "");
    assert.match(await page.textContent("#lizenz"), /Bei »Deine Firma« steht noch nichts/);
    await page.click('[data-act="firma-uebernehmen"]');
    await page.waitForSelector("#lizenz .pill-fertig");
    await page.reload();
    await page.waitForSelector(".marke-firma:has-text('Muster Entrümpelung')");
    assert.equal(await page.locator(".hinweis:has-text('Testversion')").count(), 0);
    schritt("Lizenz-Link aktiviert auf neuem Gerät");
    assert.deepEqual(page.fehler, [], "Fehler in der Konsole");
    await ctx.close();

    /* iPhone im Safari-Tab: Hinweis auf den Home-Bildschirm */
    ({ ctx, page } = await neuerKontext(browser, { ...devices["iPhone 14"] }));
    await page.goto(`${ORIGIN}/index.html`);
    await page.waitForSelector(".hinweis:has-text('Home-Bildschirm')");
    await page.click('.hinweis [data-ziel="installieren"]');
    await page.waitForSelector("#installieren");
    schritt("iPhone: Hinweis auf Home-Bildschirm");
    await ctx.close();

    /* Demo am Computer, dunkel */
    ({ ctx, page } = await neuerKontext(browser, { viewport: { width: 1280, height: 860 }, isMobile: false, hasTouch: false, deviceScaleFactor: 1, colorScheme: "dark" }));
    await page.goto(`${ORIGIN}/index.html?demo=1`);
    await page.waitForSelector(".karte");
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(OUT, "desktop-dunkel-liste.png") });
    await oeffnen(page, "Sabine Becker\"):has-text(\"Abgeschlossen");
    assert.match(await siegelText(page), /Unverändert/);
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(OUT, "desktop-dunkel-detail.png") });
    await page.click('[data-act="zurueck"]');
    await oeffnen(page, "Reinigung\"):has-text(\"Entwurf");
    // Die Reinigung läuft im schnellen Ablauf und öffnet direkt bei »Nachher« mit den Vorher-Fotos zum Vergleich
    await page.waitForSelector('.schritte [data-schritt="snachher"][aria-current="step"]');
    await page.waitForSelector(".referenz-bild");
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(OUT, "desktop-dunkel-entwurf.png") });
    await page.goto(`${ORIGIN}/index.html`);
    await page.waitForSelector("text=Willkommen bei FotoNachweis");
    assert.deepEqual(page.fehler, [], "Fehler in der Konsole");
    schritt("Demo am Computer im dunklen Modus, Beispieldaten getrennt von echten Daten");
    console.log(`\nAlles bestanden. Bilder und PDFs: ${OUT}`);
  } catch (e) {
    try { await page.screenshot({ path: path.join(OUT, "fehler.png"), fullPage: true }); } catch (x) { /* egal */ }
    console.error("✗", e.message, "\nKonsole:", page.fehler);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
})();
