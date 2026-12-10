/* Schneller Ablauf im echten Browser (Chromium, Handy-Größe): Vorher, Unterschrift, Nachher.
   Entrümpelung mit Raumwahl, Schaden und »Bleibt«, Unterschrift vor Beginn (Fehler ohne Rolle), Fundstück,
   Abnahme, PDF prüfen, gespeicherte Unterschrift im nächsten Protokoll, Kunde nicht da (ohne Bestätigung,
   schriftliche Zustimmung), Wechsel zum ausführlichen Ablauf und zurück, Neuladen.
   Aufruf:  node tests/schnell_test.js [Ordner für Bildschirmfotos und PDFs]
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
const CODE = /^[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/;
const pdfText = (file) => execFileSync("pdftotext", ["-raw", file, "-"]).toString().replace(/\s+/g, " ");
const schritt = (msg) => console.log("✓ " + msg);
const ZUG = [[0.1, 0.6], [0.2, 0.3], [0.3, 0.7], [0.45, 0.35], [0.6, 0.65], [0.8, 0.4]];

async function unterschreiben(page, pad) {
  const sel = `canvas[data-pad="${pad}"]`;
  await page.$eval(sel, (c) => c.scrollIntoView({ block: "center" }));
  const box = await page.locator(sel).boundingBox();
  const at = ([x, y]) => [box.x + box.width * x, box.y + box.height * y];
  await page.mouse.move(...at(ZUG[0]));
  await page.mouse.down();
  for (const p of ZUG.slice(1)) await page.mouse.move(...at(p), { steps: 6 });
  await page.mouse.up();
}
const leiste = (page) => page.locator(".leiste .btn-primary");
const S = (page, fn) => page.evaluate(fn);
async function hochladen(page, sel, dateien) {
  const vorher = await S(page, () => FN.app.S.p.fotos.length);
  await page.setInputFiles(sel, dateien);
  await page.waitForFunction((n) => FN.app.S.p.fotos.length === n, vorher + dateien.length, { timeout: 20000 });
  await page.waitForFunction(() => !document.querySelector(".schleier"));
}
async function siegelText(page) {
  await page.waitForFunction(() => { const s = document.querySelector(".siegel:not(.fg-siegel)"); return s && !/Wird geprüft/.test(s.textContent); }, null, { timeout: 15000 });
  return page.textContent(".siegel:not(.fg-siegel)");
}
async function pdfLaden(page, name) {
  const knopf = page.locator('.leiste [data-act="pdf-speichern"]');
  await knopf.and(page.locator(":not([disabled])")).waitFor({ timeout: 20000 });
  const [dl] = await Promise.all([page.waitForEvent("download"), knopf.click()]);
  const file = path.join(OUT, name);
  await dl.saveAs(file);
  return pdfText(file);
}
const schrittNamen = (page) => page.$$eval(".schritte .schritt-label", (l) => l.map((x) => x.textContent));
const aktiverSchritt = (page) => page.getAttribute('.schritte [aria-current="step"]', "data-schritt");

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices["Pixel 7"], serviceWorkers: "block", acceptDownloads: true, locale: "de-DE", timezoneId: "Europe/Berlin" });
  await serveApp(ctx);
  const page = await ctx.newPage();
  const fehler = [];
  page.on("console", (m) => { if (m.type() === "error") fehler.push(m.text()); });
  page.on("pageerror", (e) => fehler.push("PAGEERR " + e.message));
  try {
    await page.goto(`${ORIGIN}/index.html`);
    await page.waitForSelector("text=Willkommen bei FotoNachweis");
    await page.click('[data-act="einst"] >> nth=0');
    await page.fill("#e-firma", "Becker Entrümpelung");
    await page.fill("#e-mitarbeiter", "Jonas Weber");
    assert.ok(await page.isChecked('input[data-e="ablauf"][value="schnell"]'));
    /* Vertrag: Widerrufsbelehrung ist an, braucht vollständige Firmendaten; AGB aus der Vorlage */
    assert.ok(await page.isChecked("[data-e-widerruf]"), "Widerrufsbelehrung ist vorgewählt");
    await page.waitForSelector("#widerruf-info:has-text('Es fehlen noch: Anschrift, Telefon, E-Mail')");
    await page.fill("#e-strasse", "Hanauer Landstraße 101");
    await page.fill("#e-ort", "60314 Frankfurt am Main");
    await page.fill("#e-telefon", "069 1234567");
    await page.fill("#e-email", "info@becker-beispiel.de");
    await page.waitForSelector("#widerruf-info:has-text('Firmendaten vollständig')");
    await page.click('[data-act="agb-vorlage"]');
    await page.waitForSelector("#agb-info:has-text('Platzhalter')");
    const agb = await page.inputValue("#e-agb");
    assert.match(agb, /^Auftragsbedingungen von Becker Entrümpelung/);
    assert.match(agb, /vertragstypischen, vorhersehbaren Schaden/);
    assert.match(agb, /Verletzung des Lebens, des Körpers oder der Gesundheit/);
    await page.fill("#e-agb", agb.replace(/\[Zahlungsweise[^\]]*\]/, "per Überweisung innerhalb von 7 Tagen nach Rechnung"));
    await page.waitForSelector("#agb-info:has-text('Der Kunde bestätigt sie vor Beginn')");
    /* Bankverbindung für den GiroCode: Tippfehler wird erkannt */
    await page.fill("#e-iban", "DE89 3704 0044 0532 0130 01");
    await page.waitForSelector("#iban-info:has-text('Prüfziffer')");
    await page.fill("#e-iban", "de89 3704 0044 0532 0130 00");
    await page.waitForSelector("#iban-info:has-text('Gültige IBAN. Empfänger im GiroCode: Becker Entrümpelung')");
    await page.screenshot({ path: path.join(OUT, "schnell-0-vertrag.png"), fullPage: true });
    await page.click('[data-act="zurueck"]');
    await page.waitForSelector(".marke-firma:has-text('Becker Entrümpelung')");

    /* 1. Vorher: Kunde, Adresse, Fotos je Raum */
    await page.click('[data-act="vorlage"]');
    await page.click('[data-tpl="entruempelung"]');
    await page.waitForSelector("#f-kunde-name");
    assert.equal(await page.evaluate(() => document.activeElement.id), "f-kunde-name");
    assert.deepEqual(await schrittNamen(page), ["Vorher", "Unterschrift", "Nachher"]);
    assert.match(await leiste(page).textContent(), /Weiter: Unterschrift/);
    assert.equal(await S(page, () => FN.app.S.p.pruefliste.length), 0, "keine Prüfliste im schnellen Ablauf");
    assert.equal(await page.isVisible("#f-kunde-telefon"), false, "Telefon steckt unter »Mehr Angaben«");
    await page.fill("#f-kunde-name", "Sabine Krüger");
    await page.fill("#f-ort", "Lindenstraße 12, 60311 Frankfurt");
    await page.click("details[data-mehr='vorher'] > summary");
    await page.fill("#f-preis-festpreis", "1.290");
    await page.waitForSelector("#preis-info:has-text('Festpreis 1.290,00 €')");
    assert.equal(await page.locator(".raum-chip:not(.neu)").count(), 8, "7 Räume mit Treppenhaus und »Sonstiges«");
    assert.equal(await page.getAttribute('.raum-chip[aria-pressed="true"]', "data-raum"), await S(page, () => FN.app.S.p.raeume[0].id));
    await hochladen(page, '#fotos-vorher input[data-upload="vorher"][data-kamera]', [FIX("raum-exif.jpg")]);
    await page.click('.raum-chip:has-text("Küche")');
    await page.waitForSelector('.btn-gross:has-text("Foto · Küche")');
    await hochladen(page, '#fotos-vorher input[data-upload="vorher"]:not([data-kamera])', [FIX("flur-ohne-exif.jpg"), FIX("hochkant-exif.jpg")]);
    assert.equal(await page.textContent('.raum-chip:has-text("Küche") .raum-anz'), "2");
    assert.equal(await page.locator("#fotos-vorher .foto").count(), 2, "nur die Fotos der Küche");
    assert.equal(await page.locator("#fotos-vorher [data-notiz]").count(), 0, "ohne Kennzeichnung kein Textfeld");
    const kueche = await S(page, () => FN.app.S.p.fotos.filter((f) => f.phase === "vorher").slice(1).map((f) => f.id));
    await page.click(`[data-act="schaden"][data-id="${kueche[0]}"]`);
    await page.fill(`[data-notiz="${kueche[0]}"]`, "Kratzer an der Küchentür");
    await page.click(`[data-act="art"][data-art="bleibt"][data-id="${kueche[1]}"]`);
    await page.fill(`[data-notiz="${kueche[1]}"]`, "Vitrine bleibt beim Kunden");
    assert.equal(await page.locator(`[data-act="markieren"][data-id="${kueche[0]}"]`).count(), 1, "Schaden lässt sich einkreisen");
    await page.click('[data-act="raum-fenster"]');
    await page.fill("#raum-name", "Dachboden");
    await page.press("#raum-name", "Enter");
    await page.waitForSelector('.raum-chip[aria-pressed="true"]:has-text("Dachboden")');
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(OUT, "schnell-1-vorher.png"), fullPage: true });
    schritt("Vorher: Kunde und Adresse, Raum antippen und fotografieren, Schaden und »Bleibt« mit einem Tipp, Raum ergänzt");

    /* 2. Unterschrift des Kunden vor Beginn */
    await leiste(page).click();
    await page.waitForSelector("#bestaetigen");
    assert.equal(await aktiverSchritt(page), "sfreigabe");
    assert.equal(await page.locator(".bestaetigt-text li").count(), 4);
    assert.equal(await page.inputValue("#f-freigabe-name"), "Sabine Krüger");
    assert.equal(await page.locator('.chip-wahl[aria-pressed="true"]').count(), 0, "bei Entrümpelungen keine Rolle vorgewählt");
    assert.equal(await page.locator(".referenz-bild").count(), 3, "der Kunde sieht alle Vorher-Fotos");
    assert.match(await leiste(page).textContent(), /Unterschrift bestätigen/);
    await leiste(page).click();
    await page.waitForSelector("#fehler");
    const fgFehler = await page.textContent("#fehler");
    assert.match(fgFehler, /als was der Kunde unterschreibt/);
    assert.match(fgFehler, /Unterschrift des Auftraggebers fehlt/);
    assert.doesNotMatch(fgFehler, /Punkte/, "im schnellen Ablauf gibt es keine Haken einzeln");
    assert.match(fgFehler, /Auftragsbedingungen bestätigen/);
    assert.match(fgFehler, /verlangen, dass ihr sofort anfangt/);
    assert.equal(await page.isChecked('[data-fg-kunde][value="privat"]'), true, "Privatkunde ist vorgewählt");
    await page.click("#agb-lesen > summary");
    await page.waitForSelector("#agb-lesen .vertrag-text:has-text('vertragstypischen')");
    await page.check("[data-fg-agb]");
    await page.check("[data-fg-sofort]");
    await page.click('.chip-wahl:has-text("Erbe/Erbin")');
    await page.waitForSelector('.chip-wahl[aria-pressed="true"]:has-text("Erbe/Erbin")');
    await unterschreiben(page, "freigabe");
    await page.click('[data-fg-werbung]');
    await page.screenshot({ path: path.join(OUT, "schnell-2-unterschrift.png"), fullPage: true });
    await leiste(page).click();
    await page.waitForSelector(".fg-siegel");
    const fg = await S(page, () => FN.app.S.p.freigabe);
    assert.equal(fg.status, "erteilt");
    assert.equal(fg.rolle, "Erbe/Erbin");
    assert.ok(fg.punkte.every((x) => x.ok), "die Unterschrift bestätigt alle Punkte");
    assert.equal(fg.fotos.length, 3);
    assert.match(fg.code, CODE);
    assert.equal(fg.v, 4);
    assert.ok(fg.agbOk && fg.sofort && fg.verbraucher && fg.widerruf, "Vertrag in der Freigabe festgehalten");
    assert.match(fg.agb, /7 Tagen nach Rechnung/);
    assert.equal(fg.firma.telefon, "069 1234567");
    await page.waitForFunction(() => /Unverändert/.test(document.querySelector(".fg-siegel .fg-stand").textContent));
    assert.match(await page.textContent("#vertrag"), /Auftragsbedingungen habe ich erhalten/);
    /* Spätere Änderung der AGB in den Einstellungen ändert die bestätigte Fassung nicht */
    await S(page, () => { FN.app.S.einst.agb += "\n13. Neu"; });
    assert.equal(await S(page, async () => (await FN.app.freigabeHash(FN.app.S.p)) === FN.app.S.p.freigabe.hash), true);
    /* Privatkunde zu Hause: »Einverstanden« per WhatsApp vor dem Start */
    await page.waitForSelector("#textform:has-text('Einverstanden')");
    assert.equal(await page.locator('[data-act="fg-pdf"]').count(), 1, "nur ein Knopf zum Senden der Kopie");
    await page.screenshot({ path: path.join(OUT, "schnell-2b-einverstanden.png"), fullPage: true });
    await page.check("[data-fg-textform]");
    await page.waitForSelector("#textform.fertig");
    assert.ok(await S(page, () => !!FN.app.S.p.freigabe.textform.zeit), "Zeitpunkt festgehalten");
    assert.equal(await S(page, async () => (await FN.app.freigabeHash(FN.app.S.p)) === FN.app.S.p.freigabe.hash), true, "Freigabe-Code bleibt gültig");
    assert.match(await leiste(page).textContent(), /Weiter: Nachher/);
    schritt(`Unterschrift vor Beginn: ohne Rolle und Unterschrift verhindert, dann erteilt (Freigabe-Code ${fg.code})`);

    /* 3. Nachher, Fundstück, Abnahme, Fertig */
    await leiste(page).click();
    await page.waitForSelector("#fotos-nachher");
    assert.equal(await aktiverSchritt(page), "snachher");
    await page.click('.raum-chip:has-text("Küche")');
    await page.waitForSelector('#fotos-nachher .referenz-bild');
    assert.equal(await page.locator("#fotos-nachher .referenz-bild").count(), 2, "Vorher-Fotos der Küche zum Vergleich");
    await hochladen(page, '#fotos-nachher input[data-upload="nachher"][data-kamera]', [FIX("raum-exif.jpg")]);
    await hochladen(page, '#fundstuecke input[data-upload="fund"]:not([data-kamera])', [FIX("hochkant-exif.jpg")]);
    const fund = await S(page, () => FN.app.S.p.fotos.find((f) => f.phase === "fund").id);
    /* Schutz-Check statt Liste, Bezahlung per GiroCode vor der Abfahrt */
    await page.waitForSelector("#schutz");
    assert.equal(await page.locator('#schutz [data-schutz="widerruf"].ok').count(), 1, "»Einverstanden« zählt im Schutz-Check");
    assert.equal(await page.locator('#schutz [data-schutz="zahlung"].offen').count(), 1, "Bezahlung offen");
    assert.match(await page.textContent("#zahlung .zahl-betrag"), /1\.290,00/);
    await page.click('[data-act="girocode"]');
    await page.waitForSelector(".giro .qr");
    const giro = await S(page, () => ({ g: FN.zahlung.girocode(FN.app.S.p, FN.app.S.einst), nr: FN.app.S.p.nr }));
    assert.equal(giro.g.text, ["BCD", "002", "1", "SCT", "", "Becker Entrümpelung", "DE89370400440532013000", "EUR1290.00", "", "", `${giro.nr} Sabine Krüger`].join("\n"), "GiroCode nach EPC-Standard");
    await page.screenshot({ path: path.join(OUT, "schnell-giro.png") });
    await page.click("[data-giro-bezahlt]");
    await page.waitForSelector("#zahlung .pill-fertig");
    assert.deepEqual(await S(page, () => ({ art: FN.app.S.p.zahlung.art, betrag: FN.app.S.p.zahlung.betrag })), { art: "ueberweisung", betrag: 1290 });
    assert.equal(await page.locator('#schutz [data-schutz="zahlung"].ok').count(), 1);
    await page.click('.leiste [data-act="abschliessen"]');
    await page.waitForSelector("#fehler");
    const fertigFehler = await page.textContent("#fehler");
    assert.match(fertigFehler, /Fundstück F1/);
    assert.match(fertigFehler, /Unterschrift des Mitarbeiters fehlt/);
    assert.match(fertigFehler, /Unterschrift des Kunden fehlt/);
    assert.match(fertigFehler, /ohne Beanstandung oder mit Mängeln abnimmt/);
    await page.fill(`[data-notiz="${fund}"]`, "Sparbuch im Küchenschrank");
    await page.check('[data-abnahme][value="maengel"]');
    await page.waitForSelector('label[for="f-anmerkungen"]:has-text("Welche Mängel?")');
    await page.click('.leiste [data-act="abschliessen"]');
    await page.waitForSelector("#fehler:has-text('Mängel kurz beschreiben')");
    await page.fill("#f-anmerkungen", "Fensterbank im Bad noch staubig");
    assert.equal(await page.inputValue("#f-unterschriften-kunde-name"), "Sabine Krüger");
    assert.equal(await page.inputValue("#f-unterschriften-mitarbeiter-name"), "Jonas Weber");
    assert.ok(await page.isChecked("[data-sig-merken]"), "Unterschrift merken ist vorgewählt");
    await unterschreiben(page, "kunde");
    await unterschreiben(page, "mitarbeiter");
    await page.screenshot({ path: path.join(OUT, "schnell-3-nachher.png"), fullPage: true });
    await page.click('.leiste [data-act="abschliessen"]');
    const s1 = await siegelText(page);
    assert.match(s1, /Unverändert/);
    const p1 = await S(page, () => ({ code: FN.app.S.p.pruefcode, nr: FN.app.S.p.nr, sig: FN.app.S.einst.sig, ende: FN.app.S.p.zeiten.ende }));
    assert.match(p1.code, CODE);
    assert.equal(p1.sig.name, "Jonas Weber");
    assert.ok(p1.sig.striche.length > 0);
    const text1 = await pdfLaden(page, "schnell-entruempelung.pdf");
    for (const t of ["Sabine Krüger", "Erbe/Erbin", "Kratzer an der Küchentür", "Vitrine bleibt beim Kunden", "Sparbuch im Küchenschrank", "Gegenstände, die bleiben sollen", p1.code, fg.code,
      "Abnahme unter Vorbehalt", "Mängel laut Auftraggeber", "Fensterbank im Bad", "Anlage 1: Auftragsbedingungen", "Auftragsbedingungen von Becker Entrümpelung",
      "vertragstypischen", "Anlage 2: Widerrufsrecht für Privatkunden", "Widerrufsbelehrung", "Muster-Widerrufsformular", "Ich verlange ausdrücklich", "13. Neu"]) {
      if (t === "13. Neu") assert.ok(!text1.includes(t), "spätere AGB-Änderung darf nicht ins PDF"); else assert.ok(text1.includes(t), `PDF enthält »${t}«`);
    }
    assert.ok(!/Prüfliste/.test(text1), "keine leere Prüfliste im PDF");
    for (const t of ["BEZAHLT", "per Überweisung", "Zusätzlich schriftlich", "Einverstanden"]) assert.ok(text1.includes(t), `PDF enthält »${t}«`);
    assert.ok(!text1.includes("Bezahlen mit GiroCode"), "bezahlt: kein GiroCode mehr im PDF");
    /* Abgeschlossen: Schutz-Check und Antwort auf eine Beschwerde mit Beweisfoto */
    await page.waitForSelector('#schutz [data-schutz="pruefcode"].ok');
    assert.equal(await page.locator('#schutz [data-schutz="zahlung"].ok').count(), 1);
    await page.click('[data-act="reklamation"]');
    await page.waitForSelector(".sheet #rek-text");
    assert.match(await page.inputValue("#rek-text"), new RegExp(`Freigabe-Code ${fg.code}`));
    await page.click("[data-foto-wahl] >> nth=0");
    await page.waitForSelector(".rek-bild img");
    const rek = await page.inputValue("#rek-text");
    assert.match(rek, /als Vorschaden eingetragen/);
    assert.match(rek, /schicken wir Ihnen mit/);
    assert.ok(await page.evaluate(() => document.querySelector(".rek-bild img").naturalWidth) >= 960, "Beweisfoto in guter Größe");
    await page.screenshot({ path: path.join(OUT, "schnell-5-beschwerde.png") });
    await page.click('.chip-wahl[data-thema="preis"]');
    await page.waitForFunction(() => /Festpreis von 1\.290,00/.test(document.querySelector("#rek-text").value));
    assert.match(await page.inputValue("#rek-text"), /per Überweisung bezahlt/);
    await page.keyboard.press("Escape");
    await page.waitForSelector(".sheet", { state: "detached" });
    schritt(`Nachher mit Vergleich, Fundstück, Abnahme und Fertig: Prüfcode ${p1.code}, PDF vollständig, Unterschrift gemerkt`);

    /* 4. Nächster Einsatz: Reinigung, Kundin nicht da, gespeicherte Unterschrift */
    await page.click('[data-act="zurueck"]');
    await page.click('[data-act="vorlage"]');
    await page.click('[data-tpl="reinigung"]');
    await page.waitForSelector("#f-kunde-name");
    assert.deepEqual(await schrittNamen(page), ["Vorher", "Unterschrift", "Nachher"], "auch bei der Reinigung unterschreibt der Kunde vor Beginn");
    await page.fill("#f-kunde-name", "Hausverwaltung Mainblick");
    await page.fill("#f-ort", "Gutleutstraße 41, 60329 Frankfurt");
    await hochladen(page, '#fotos-vorher input[data-upload="vorher"][data-kamera]', [FIX("raum-exif.jpg")]);
    await leiste(page).click();
    await page.waitForSelector("#bestaetigen");
    assert.equal(await page.textContent('.chip-wahl[aria-pressed="true"]'), "Auftraggeber/in", "Rolle vorgewählt");
    await page.waitForSelector('.hinweis:has-text("Noch kein Vorschaden markiert")');
    await page.click('.chip-wahl:has-text("Hausverwaltung")');
    await page.waitForSelector('.hinweis:has-text("Eigentümergemeinschaft")');
    assert.ok(await page.isChecked('[data-fg-kunde][value="privat"]'), "Hausverwaltung bleibt Privatkunde, bis man es bewusst ändert");
    await page.check('[data-fg-kunde][value="firma"]');
    await page.waitForSelector("[data-fg-sofort]", { state: "detached" });
    assert.equal(await page.locator("[data-fg-sofort]").count(), 0, "Firmenkunde braucht keinen sofortigen Beginn");
    await page.click("#nicht-da > summary");
    await page.click('[data-act="fg-ohne"]');
    await page.click(".sheet [data-ok]");
    await page.waitForSelector("#fotos-nachher");
    assert.deepEqual(await schrittNamen(page), ["Vorher", "Nachher"]);
    assert.equal(await S(page, () => FN.app.S.p.freigabe), null);
    assert.equal(await page.locator('canvas[data-pad="mitarbeiter"]').count(), 0, "gespeicherte Unterschrift statt Feld");
    assert.match(await page.textContent(".sig-gemerkt"), /Jonas Weber/);
    await hochladen(page, '#fotos-nachher input[data-upload="nachher"][data-kamera]', [FIX("raum-exif.jpg")]);
    await page.check("[data-abwesend]");
    await page.fill("#f-unterschriften-abwesendGrund", "Schlüssel beim Hausmeister");
    await page.click('.leiste [data-act="abschliessen"]');
    assert.match(await siegelText(page), /Unverändert/);
    const p2 = await S(page, () => ({ code: FN.app.S.p.pruefcode, ma: FN.app.S.p.unterschriften.mitarbeiter, fg: FN.app.S.p.freigabe }));
    assert.equal(p2.ma.name, "Jonas Weber");
    assert.ok(p2.ma.png && p2.ma.zeit, "Unterschrift mit Bild und Uhrzeit eingesetzt");
    const text2 = await pdfLaden(page, "schnell-reinigung.pdf");
    assert.ok(text2.includes("Schlüssel beim Hausmeister") && text2.includes("Jonas Weber") && text2.includes(p2.code));
    schritt(`Reinigung ohne Kundin: ohne Bestätigung weiter, gespeicherte Unterschrift eingesetzt, Prüfcode ${p2.code}`);

    /* 5. Freies Protokoll: Wechsel ausführlich und zurück, Zustimmung per WhatsApp */
    await page.click('[data-act="zurueck"]');
    await page.click('[data-act="vorlage"]');
    await page.click('[data-tpl="allgemein"]');
    await page.waitForSelector("#f-kunde-name");
    await page.fill("#f-kunde-name", "Firma Nord GmbH");
    await page.fill("#f-ort", "Hafenstraße 3, Offenbach");
    await page.click("details[data-mehr='vorher'] > summary");
    await page.click('[data-act="ablauf"][data-wert="ausfuehrlich"]');
    await page.waitForFunction(() => document.querySelectorAll(".schritte .schritt").length === 6);
    assert.equal(await S(page, () => FN.app.S.p.ablauf), "ausfuehrlich");
    await page.click('[data-act="step"][data-i="0"]');
    await page.click('[data-act="ablauf"][data-wert="schnell"]');
    await page.waitForFunction(() => document.querySelectorAll(".schritte .schritt").length === 3);
    await hochladen(page, '#fotos-vorher input[data-upload="vorher"][data-kamera]', [FIX("raum-exif.jpg")]);
    await leiste(page).click();
    await page.waitForSelector("#bestaetigen");
    await page.click("#nicht-da > summary");
    await page.click('[data-act="fg-fern"]');
    assert.match(await page.inputValue("#f-freigabe-notiz"), /^per WhatsApp am \d\d\.\d\d\.\d{4} um \d\d:\d\d Uhr: »Einverstanden«$/);
    assert.match(await leiste(page).textContent(), /Zustimmung eintragen/);
    await page.check('[data-fg-kunde][value="firma"]');
    await page.waitForSelector("[data-fg-sofort]", { state: "detached" });
    await page.check("[data-fg-agb]");
    await leiste(page).click();
    await page.waitForSelector(".fg-siegel:has-text('schriftlich bestätigt')");
    schritt("Wechsel zum ausführlichen Ablauf und zurück, Zustimmung per WhatsApp eingetragen");

    /* 6. Einstellungen und Neuladen */
    await page.click('[data-act="zurueck"]');
    await page.click('[data-act="einst"]');
    await page.waitForSelector("#ablauf .sig-gemerkt");
    await page.click('[data-act="sig-vergessen"]');
    await page.waitForSelector("#ablauf .sig-gemerkt", { state: "detached" }); // erst nach dem Speichern neu gezeichnet
    await page.reload();
    await page.waitForSelector(".karte");
    assert.equal(await page.locator(".karte").count(), 3);
    await page.click('.karte:has-text("Sabine Krüger")');
    assert.match(await siegelText(page), /Unverändert/);
    assert.equal(await S(page, () => FN.app.S.einst.sig), null);
    assert.deepEqual(fehler, [], "Fehler in der Konsole");
    schritt("Gespeicherte Unterschrift gelöscht, nach Neuladen alles da und Prüfcode bestätigt");
    console.log(`\nSchneller Ablauf: alles bestanden. Bilder und PDFs: ${OUT}`);
  } catch (e) {
    try { await page.screenshot({ path: path.join(OUT, "schnell-fehler.png"), fullPage: true }); } catch (x) { /* egal */ }
    console.error("✗", e.message, "\nKonsole:", fehler);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
})();
