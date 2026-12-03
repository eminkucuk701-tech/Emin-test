/* Ablauftest im echten Browser (Chromium, Handy-Größe):
   Willkommen, Firma mit Logo und Firmenfarbe, Protokoll mit Räumen, Fotos mit EXIF in einen Raum, Schaden kennzeichnen
   und markieren, Prüfliste, Nachher mit Vorher-Vergleich, Arbeitszeit, Unterschriften, Abschließen, PDF prüfen,
   PDF-Vorschau, Kundennachricht, Neuladen, Lizenz, Nachtrag, Sicherung, Manipulation, alte Protokolle, Lizenz-Link.
   Aufruf:  node tests/ui_test.js [Ordner für Bildschirmfotos und PDFs]
   Braucht pdftotext (poppler-utils). */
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
const pdfText = (file) => execFileSync("pdftotext", ["-raw", file, "-"]).toString();
const schritt = (msg) => console.log("✓ " + msg);

async function neuerKontext(browser, opt = {}) {
  const ctx = await browser.newContext({ ...devices["Pixel 7"], serviceWorkers: "block", acceptDownloads: true, locale: "de-DE", timezoneId: "Europe/Berlin", ...opt });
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
async function pdfLaden(page, name) {
  const knopf = page.locator('.leiste [data-act="pdf-speichern"]');
  await knopf.and(page.locator(":not([disabled])")).waitFor({ timeout: 20000 });
  const [dl] = await Promise.all([page.waitForEvent("download"), knopf.click()]);
  const file = path.join(OUT, name);
  await dl.saveAs(file);
  return { file, vorschlag: dl.suggestedFilename(), text: pdfText(file) };
}
async function oeffnen(page, text) {
  await page.click(`.karte:has-text("${text}")`);
  await page.waitForSelector("#main");
}
async function siegelText(page) {
  await page.waitForFunction(() => { const s = document.querySelector(".siegel"); return s && !/Wird geprüft/.test(s.textContent); }, null, { timeout: 15000 });
  return page.textContent(".siegel");
}

(async () => {
  const browser = await chromium.launch();
  let { ctx, page } = await neuerKontext(browser);
  try {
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
    await page.setInputFiles("#logo-datei", FIX("logo.png"));
    await page.waitForSelector(".logo-vorschau img");
    await page.click('.farbe[data-farbe="#0F6E78"]');
    await page.waitForSelector('.farbe[data-farbe="#0F6E78"][aria-checked="true"]');
    assert.equal(await page.evaluate(() => FN.app.S.einst.farbe), "#0F6E78");
    assert.equal(await page.textContent("#naechste-nr"), `FP-${new Date().getFullYear()}-0001`);
    await page.screenshot({ path: path.join(OUT, "einstellungen.png"), fullPage: true });
    await page.click('[data-act="zurueck"]');
    await page.waitForSelector(".marke-firma:has-text('Becker Entrümpelung')");
    schritt("Firma, Logo und Firmenfarbe gespeichert");

    /* Neues Protokoll */
    await page.click('[data-act="vorlage"]');
    await page.click('[data-tpl="entruempelung"]');
    await page.waitForSelector("#f-kunde-name");
    assert.equal(await page.evaluate(() => document.activeElement.id), "f-kunde-name");
    await page.fill("#f-kunde-name", "Sabine Krüger");
    await page.fill("#f-kunde-telefon", "0170 5550123");
    await page.fill("#f-ort", "Lindenstraße 12, 2. OG, 60311 Frankfurt");
    await page.fill("#f-auftrag", "Haushaltsauflösung A-2026-118");
    await page.fill("#f-felder-umfang", "28");
    await page.fill("#f-felder-entsorgung", "Container 10 m³");
    assert.equal(await page.inputValue("#f-mitarbeiter"), "Jonas Weber");
    assert.equal((await page.textContent("#kopf-titel")).trim(), "Sabine Krüger");
    assert.equal(await page.locator("#raeume .chip").count(), 6);
    await page.fill("#neuer-raum", "Dachboden");
    await page.press("#neuer-raum", "Enter");
    await page.waitForSelector('#raeume .chip:has-text("Dachboden")');
    await page.click('[data-act="raum-weg"][aria-label="Raum entfernen: Schlafzimmer"]');
    assert.equal(await page.locator("#raeume .chip").count(), 6);
    assert.equal(await page.locator('#raeume .chip:has-text("Schlafzimmer")').count(), 0);
    await page.click('.leiste [data-act="step"]:has-text("Vorher")');
    schritt("Auftrag ausgefüllt, Raum ergänzt und entfernt");

    /* Fotos vorher */
    const wohnzimmer = '.raum:has(h3:text-is("Wohnzimmer"))';
    await page.setInputFiles(`${wohnzimmer} input[data-upload="vorher"]:not([data-kamera])`, [FIX("raum-exif.jpg"), FIX("flur-ohne-exif.jpg")]);
    await page.waitForFunction(() => document.querySelectorAll(".foto").length === 2, null, { timeout: 15000 });
    const zeiten = await page.$$eval(".foto-zeit", (els) => els.map((e) => e.textContent));
    assert.equal(zeiten[0], "01.12.2026, 09:14 Uhr · Zeit laut Foto");
    assert.match(zeiten[1], /Dateidatum$/);
    assert.equal(await page.locator(`${wohnzimmer} .foto`).count(), 2);
    await page.click('[data-act="schaden"] >> nth=0');
    await page.waitForSelector('.foto .foto-schaden');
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
    await page.screenshot({ path: path.join(OUT, "vorher.png"), fullPage: true });
    schritt("2 Fotos vorher im Wohnzimmer, EXIF-Zeit erkannt, Schaden gekennzeichnet und markiert");

    /* Prüfliste */
    await page.click('.leiste [data-act="step"]:has-text("Prüfliste")');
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

    /* Fotos nachher, über die Kamera */
    await page.click('.leiste [data-act="step"]:has-text("Nachher")');
    await page.waitForSelector(`${wohnzimmer} .referenz-bild`);
    assert.equal(await page.locator(`${wohnzimmer} .referenz-bild`).count(), 2, "Vorher-Fotos als Vergleich fehlen");
    await page.setInputFiles(`${wohnzimmer} input[data-upload="nachher"][data-kamera]`, FIX("flur-ohne-exif.jpg"));
    await page.waitForSelector(".foto");
    assert.match(await page.textContent(".foto-zeit"), /in der App aufgenommen$/);
    await page.screenshot({ path: path.join(OUT, "nachher.png"), fullPage: true });
    schritt("Foto nachher über Kamera, Zeit der App, Vorher-Fotos zum Vergleich");

    /* Abschluss: erst Fehler, dann unterschreiben */
    await page.click('.leiste [data-act="step"]:has-text("Abschluss")');
    assert.equal(await page.inputValue("#f-unterschriften-kunde-name"), "Sabine Krüger");
    assert.equal(await page.inputValue("#f-unterschriften-mitarbeiter-name"), "Jonas Weber");
    assert.match(await page.inputValue("#z-beginn"), /^\d{2}:\d{2}$/, "Beginn wurde beim ersten Foto nicht eingetragen");
    await page.fill("#z-beginn", "09:00");
    await page.fill("#z-ende", "08:00");
    await page.waitForSelector("#dauer:has-text('Das Ende liegt vor dem Beginn')");
    await page.click('[data-act="abschliessen"]');
    await page.waitForSelector("#fehler");
    const fehlerText = await page.textContent("#fehler");
    assert.match(fehlerText, /Unterschrift des Mitarbeiters fehlt/);
    assert.match(fehlerText, /Unterschrift des Kunden fehlt/);
    assert.match(fehlerText, /Ende der Arbeitszeit liegt vor dem Beginn/);
    assert.equal(await page.evaluate(() => document.activeElement.id), "fehler");
    await page.fill("#z-ende", "12:30");
    await page.waitForSelector("#dauer:has-text('3:30 h')");
    schritt("Abschließen ohne Unterschrift und mit falscher Arbeitszeit wird verhindert");
    await page.fill("#f-anmerkungen", "Kratzer an der Tür war schon vorher da.");
    await page.$eval('canvas[data-pad="mitarbeiter"]', (c) => c.scrollIntoView({ block: "center" }));
    await ziehen(page, 'canvas[data-pad="mitarbeiter"]', [[0.1, 0.6], [0.2, 0.3], [0.3, 0.7], [0.45, 0.35], [0.6, 0.65], [0.8, 0.4]]);
    await page.$eval('canvas[data-pad="kunde"]', (c) => c.scrollIntoView({ block: "center" }));
    await ziehen(page, 'canvas[data-pad="kunde"]', [[0.12, 0.5], [0.25, 0.25], [0.35, 0.75], [0.5, 0.3], [0.7, 0.7], [0.9, 0.45]]);
    await ziehen(page, 'canvas[data-pad="kunde"]', [[0.3, 0.8], [0.75, 0.78]]);
    await page.screenshot({ path: path.join(OUT, "abschluss.png"), fullPage: true });
    await page.click('[data-act="abschliessen"]');
    await page.waitForSelector(".siegel");
    const code = (await page.textContent(".siegel .mono")).trim();
    assert.match(code, CODE);
    assert.match(await siegelText(page), /Unverändert seit/);
    schritt(`Abgeschlossen, Prüfcode ${code}`);

    /* PDF (Testversion) */
    const jahr = new Date().getFullYear();
    const pdf1 = await pdfLaden(page, "protokoll-testversion.pdf");
    assert.equal(pdf1.vorschlag, `FP-${jahr}-0001 Sabine Krueger.pdf`);
    for (const t of ["Becker Entrümpelung", "Protokoll Entrümpelung", `FP-${jahr}-0001`, "Sabine Krüger", "Lindenstraße 12", "Briefkasten geleert",
      "1ESY1160123456", "48211,4", "Kratzer an der Wohnungstür", "TESTVERSION", "Testversion von FotoNachweis", `Prüfcode ${code}`, "Seite 1 von",
      "Festgestellte Schäden", "Schaden 1: Wohnzimmer", "bei Ankunft bereits vorhanden", "Fotodokumentation", "VORHER", "NACHHER", "SCHADEN",
      "3:30 h", "09:00 bis 12:30 Uhr", "PROTOKOLL-NR."]) {
      assert.ok(pdf1.text.includes(t), `PDF enthält nicht: ${t}`);
    }
    assert.ok(!pdf1.text.includes("Gas"), "gelöschter Zähler im PDF");
    execFileSync("pdftoppm", ["-r", "60", "-png", pdf1.file, path.join(OUT, "pdf-test")]);
    schritt(`PDF mit Testversion-Hinweis (${(fs.statSync(pdf1.file).size / 1024).toFixed(0)} KB)`);
    await page.screenshot({ path: path.join(OUT, "detail.png"), fullPage: true });
    assert.equal(await page.locator(".vergleich").count(), 1);
    assert.equal(await page.locator(".schaden-zeile").count(), 1);
    assert.match(await page.inputValue("#nachricht-text"), new RegExp(`Prüfcode: ${code}`));

    /* PDF-Vorschau in der App (pdf.js aus js/vendor) */
    await page.click('.leiste [data-act="pdf-vorschau"]');
    await page.waitForFunction(() => { const v = document.querySelector(".vorschau"); return v && v.dataset.seiten && document.querySelectorAll(".vorschau-seiten canvas").length === +v.dataset.seiten; }, null, { timeout: 30000 });
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT, "vorschau.png") });
    await page.keyboard.press("Escape");
    assert.equal(await page.locator(".vorschau").count(), 0);
    schritt("PDF-Vorschau zeigt alle Seiten, Kundennachricht mit Prüfcode");

    /* Neu laden: alles noch da */
    await page.reload();
    await page.waitForSelector(".karte");
    await oeffnen(page, "Sabine Krüger");
    assert.match(await siegelText(page), /Unverändert seit/);
    assert.equal(await page.locator(".fotos .foto").count(), 3);
    schritt("Nach Neuladen alles gespeichert, Prüfcode bestätigt");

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
    assert.equal((await page.textContent(".siegel .mono")).trim(), code);
    schritt("Nachtrag im PDF, Prüfcode bleibt gleich");

    /* Sicherung speichern, löschen, wieder laden */
    await page.click('[data-act="zurueck"]');
    await page.click('[data-act="einst"]');
    const [dl] = await Promise.all([page.waitForEvent("download"), page.click('[data-act="export"]')]);
    const sicherung = path.join(OUT, "sicherung.json");
    await dl.saveAs(sicherung);
    const daten = JSON.parse(fs.readFileSync(sicherung, "utf8"));
    assert.equal(daten.protokolle.length, 1);
    assert.equal(daten.fotos.length, 3);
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

    /* Protokoll aus Version 1 (ohne Räume, Schäden, Arbeitszeit) behält seinen Prüfcode */
    await page.evaluate(async () => {
      const p = (await FN.store.listProtocols())[0];
      p.kunde.name = "Alte Version";
      delete p.v; delete p.raeume; delete p.zeiten;
      p.fotos.forEach((f) => { delete f.raum; delete f.schaden; });
      p.hash = await FN.app.hashOf(JSON.parse(JSON.stringify(p))); p.pruefcode = FN.app.codeOf(p.hash);
      delete p.raeume; delete p.zeiten; p.fotos.forEach((f) => { delete f.raum; delete f.schaden; });
      await FN.store.putProtocol(p);
    });
    await page.click('[data-act="zurueck"]');
    await oeffnen(page, "Alte Version");
    assert.match(await siegelText(page), /Unverändert seit/);
    await page.waitForSelector('.leiste [data-act="pdf-speichern"]:not([disabled])', { timeout: 20000 });
    schritt("Protokoll aus Version 1 öffnet, Prüfcode bleibt gültig, PDF entsteht");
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
    await page.click('.schritte [data-act="step"][data-i="3"]');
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
