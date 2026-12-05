/* Prüft die eingebettete Vorführ-Datei (demo/fotonachweis-demo.html), so wie sie als Claude-Artifact läuft.
   1. Normal: vier Beispielprotokolle, Freigabe vor Arbeitsbeginn, Preis, Bleibt, Fundstück, PDF-Vorschau
      (pdf.js von cdnjs, hier lokal ausgeliefert), Speichern über claude.use("downloads"), Werbebild, offene Freigabe als PDF,
      Beispiel-Lizenz, neues Protokoll mit Foto in einem Raum.
   2. Ungünstige Umgebung: kein IndexedDB, kein localStorage, keine Download-Funktion. Die App muss trotzdem laufen
      und darf nie englische Fehlertexte wie »failed« zeigen.
   Aufruf:  python3 build_demo.py && node tests/demo_test.js [Ordner] */
const { chromium, devices } = require("playwright");
const fs = require("fs");
const path = require("path");
const assert = require("assert/strict");
const { ROOT } = require("./helpers");

const OUT = path.resolve(process.argv[2] || path.join(ROOT, "tests", "ausgabe"));
fs.mkdirSync(OUT, { recursive: true });
const SEITE = "https://demo.fotonachweis.test/";
const CDN = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/";
const inhalt = fs.readFileSync(path.join(ROOT, "demo", "fotonachweis-demo.html"), "utf8");
const html = `<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"></head><body>${inhalt}</body></html>`;
const ENGLISCH = /failed|error|undefined|NaN|null|exception|cannot|unable/i;

async function kontext(browser, { feindlich = false } = {}) {
  const ctx = await browser.newContext({ ...devices["Pixel 7"], locale: "de-DE", timezoneId: "Europe/Berlin" });
  const log = { fremd: [], cdn: [], fehler: [] };
  await ctx.route("**/*", (route) => {
    const url = route.request().url();
    if (url === SEITE) return route.fulfill({ status: 200, body: html, headers: { "content-type": "text/html; charset=utf-8" } });
    if (url.startsWith(CDN)) {
      log.cdn.push(url);
      const datei = path.join(ROOT, "js", "vendor", url.slice(CDN.length));
      return route.fulfill({ status: 200, body: fs.readFileSync(datei), headers: { "content-type": "text/javascript; charset=utf-8" } });
    }
    if (!url.startsWith("data:") && !url.startsWith("blob:")) log.fremd.push(url);
    return route.abort();
  });
  if (feindlich) {
    await ctx.addInitScript(() => {
      window.claude = { use: async () => { throw new Error("capability failed"); } };
      Object.defineProperty(window, "indexedDB", { get() { throw new Error("SecurityError: access denied"); } });
      Object.defineProperty(window, "localStorage", { get() { throw new Error("SecurityError: storage failed"); } });
    });
  } else {
    await ctx.addInitScript(() => {
      window.__gespeichert = [];
      window.__useAufrufe = 0;
      window.claude = { use: async (n) => { window.__useAufrufe++; return n === "downloads" ? { save: async ({ filename, data }) => { window.__gespeichert.push({ filename, size: data.size, type: data.type }); } } : null; } };
    });
  }
  const page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") log.fehler.push(m.text()); });
  page.on("pageerror", (e) => log.fehler.push("PAGEERR " + e.message));
  return { ctx, page, log };
}
/* Sichtbarer Text (ohne Eingabefelder) darf keine englischen Fehlerwörter enthalten */
async function keinEnglisch(page, wo) {
  const text = await page.evaluate(() => document.body.innerText);
  const m = ENGLISCH.exec(text);
  assert.equal(m, null, `${wo}: englischer Fehlertext sichtbar: »${m && text.slice(Math.max(0, m.index - 40), m.index + 40)}«`);
}

(async () => {
  const browser = await chromium.launch();
  let page, log;
  try {
    /* ---------- 1. Normale Vorführung ---------- */
    ({ page, log } = await kontext(browser));
    await page.goto(SEITE);
    await page.waitForSelector(".karte", { timeout: 20000 });
    assert.equal(await page.locator(".karte").count(), 4);
    assert.equal(await page.locator('.karte .pill:has-text("Freigabe offen")').count(), 1, "Familie Yilmaz wartet auf die Freigabe");
    assert.equal(await page.evaluate(() => window.__useAufrufe), 0, "Download-Funktion darf erst nach der ersten Berührung angefragt werden");
    assert.ok(await page.isVisible("text=Beim nächsten Öffnen beginnt sie wieder"));
    await page.waitForTimeout(400);
    await keinEnglisch(page, "Liste");
    await page.screenshot({ path: path.join(OUT, "demo-liste.png") });

    await page.click('.karte:has-text("Sabine Becker"):has-text("Abgeschlossen")');
    await page.waitForFunction(() => /Unverändert/.test((document.querySelector(".siegel:not(.fg-siegel)") || {}).textContent || ""), null, { timeout: 15000 });
    await page.waitForFunction(() => /Unverändert seit der Freigabe/.test((document.querySelector(".fg-siegel") || {}).textContent || ""), null, { timeout: 15000 });
    assert.ok(await page.isVisible(".kennzahl:has-text('Schaden')"));
    assert.ok(await page.isVisible(".kennzahl:has-text('Freigabe')"));
    assert.equal(await page.locator(".schaden-zeile").count(), 1);
    assert.equal(await page.locator(".vergleich").count(), 3, "Wohnzimmer, Küche und Keller mit Vorher und Nachher");
    const detail = await page.evaluate(() => document.body.innerText);
    for (const t of ["Gegenstände, die bleiben", "Fundstücke", "1.640,00 €", "Freigabe-Code"]) assert.ok(detail.includes(t), `Detail zeigt nicht: ${t}`);
    const nachricht = await page.inputValue("#nachricht-text");
    assert.match(nachricht, /Prüfcode: [0-9A-F]{4}-/);
    assert.match(nachricht, /https:\/\/g\.page\/r\/muster-entruempelung-beispiel\/review/);
    assert.equal(await page.innerText(".schutz-zahl strong"), "10", "Schutz-Check im Beispiel komplett");
    assert.equal(await page.innerText(".schutz-zahl span"), "von 10");
    assert.ok(detail.includes("Bezahlt: 1.640,00 € per Überweisung"), "Bezahlung im Beispiel eingetragen");
    await keinEnglisch(page, "Detail");
    await page.screenshot({ path: path.join(OUT, "demo-detail.png"), fullPage: true });

    /* Beschwerde: Antwort und Beweisfoto entstehen auch in der Vorführung */
    await page.click('[data-act="reklamation"]');
    await page.click('[data-thema="schaden"]');
    await page.waitForFunction(() => /Freigabe-Code/.test((document.querySelector("#rek-text") || {}).value || ""), null, { timeout: 10000 });
    await page.locator("[data-foto-wahl]").first().click();
    await page.waitForSelector(".rek-bild img", { timeout: 15000 });
    await keinEnglisch(page, "Beschwerde");
    await page.screenshot({ path: path.join(OUT, "demo-beschwerde.png") });
    await page.keyboard.press("Escape");
    await page.waitForSelector(".rek-bild", { state: "detached", timeout: 5000 });

    /* PDF-Vorschau */
    const vor = page.locator('.leiste [data-act="pdf-vorschau"]:not([disabled])');
    await vor.waitFor({ timeout: 20000 });
    await vor.click();
    await page.waitForFunction(() => { const v = document.querySelector(".vorschau"); return v && v.dataset.seiten && document.querySelectorAll(".vorschau-seiten canvas").length === +v.dataset.seiten; }, null, { timeout: 30000 });
    const seiten = await page.locator(".vorschau-seiten canvas").count();
    assert.ok(seiten >= 2, `PDF hat nur ${seiten} Seite(n)`);
    assert.ok(log.cdn.some((u) => u.endsWith("pdf.min.js")) && log.cdn.some((u) => u.endsWith("pdf.worker.min.js")), "pdf.js nicht von cdnjs geladen");
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT, "demo-vorschau.png") });
    await page.locator(".vorschau-seiten canvas").nth(1).scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(OUT, "demo-vorschau-s2.png") });
    await page.click(".vorschau [data-v='speichern']");
    await page.waitForFunction(() => window.__gespeichert.length === 1);
    await page.click(".vorschau [data-zu]");
    assert.equal(await page.locator(".vorschau").count(), 0);

    /* Speichern über die Leiste */
    await page.click('.leiste [data-act="pdf-speichern"]');
    await page.waitForFunction(() => window.__gespeichert.length === 2);
    const pdf = (await page.evaluate(() => window.__gespeichert))[1];
    assert.match(pdf.filename, /^FP-\d{4}-0002 Sabine Becker \(Beispiel\)\.pdf$/);
    assert.equal(pdf.type, "application/pdf");
    assert.ok(pdf.size > 40000, `PDF zu klein: ${pdf.size}`);

    /* Werbebild (Einwilligung aus der Freigabe) */
    await page.click('#werbebild [data-act="werbebild"]');
    await page.waitForSelector('.ansicht.werbe[data-fertig="1"]', { timeout: 20000 });
    await keinEnglisch(page, "Werbebild");
    await page.screenshot({ path: path.join(OUT, "demo-werbebild.png") });
    await page.click('.ansicht.werbe [data-w="speichern"]');
    await page.waitForFunction(() => window.__gespeichert.length === 3);
    const bild = (await page.evaluate(() => window.__gespeichert))[2];
    assert.match(bild.filename, /^Vorher-Nachher .+\.jpg$/);
    assert.equal(bild.type, "image/jpeg");
    await page.click(".ansicht.werbe [data-zu]");

    /* Foto groß: blättern */
    await page.click(".schaden-zeile");
    await page.waitForSelector(".ansicht .foto-schaden");
    await page.click(".ansicht [data-nav='1']");
    await page.waitForFunction(() => /^V3$/.test((document.querySelector(".ansicht-titel .mono") || {}).textContent || ""));
    await page.click(".ansicht [data-zu]");

    /* Offene Unterschrift bei Familie Yilmaz (schneller Ablauf): öffnet beim Schritt Unterschrift, Rolle antippen, Entwurf als PDF */
    await page.click('[data-act="zurueck"]');
    await page.click('.karte:has-text("Yilmaz")');
    await page.waitForSelector('.leiste [data-act="freigabe-erteilen"]:has-text("Unterschrift bestätigen")');
    assert.ok(await page.isVisible('.schritte [aria-current="step"]:has-text("Unterschrift")'));
    assert.equal(await page.locator(".schritte .schritt").count(), 3, "schneller Ablauf mit drei Schritten");
    await page.click('.chip-wahl:has-text("Eigentümer/in")');
    await page.waitForSelector('.chip-wahl[aria-pressed="true"]:has-text("Eigentümer/in")');
    await keinEnglisch(page, "Freigabe");
    await page.screenshot({ path: path.join(OUT, "demo-freigabe.png"), fullPage: true });
    await page.click("#nicht-da > summary");
    await page.click('#nicht-da [data-act="fg-pdf"]');
    await page.waitForSelector(".vorschau [data-v='speichern']:not([disabled])", { timeout: 30000 });
    await page.click(".vorschau [data-v='speichern']");
    await page.waitForFunction(() => window.__gespeichert.length === 4);
    const fg = (await page.evaluate(() => window.__gespeichert))[3];
    assert.match(fg.filename, /^FP-\d{4}-\d{4} Freigabe Familie Yilmaz \(Beispiel\)\.pdf$/);
    await page.click(".vorschau [data-zu]");

    /* Beispiel-Lizenz */
    await page.click('[data-act="zurueck"]');
    await page.click('.hinweis [data-act="einst"][data-ziel="lizenz"]');
    await page.click('[data-act="demo-lizenz"]');
    await page.waitForSelector("#lizenz .pill-fertig");
    await page.screenshot({ path: path.join(OUT, "demo-lizenz.png") });
    await page.click('[data-act="zurueck"]');
    assert.equal(await page.locator(".hinweis:has-text('Testversion')").count(), 0);

    /* Neues Protokoll bis zu den Fotos, Foto in einen Raum */
    await page.click('[data-act="vorlage"]');
    await page.click('[data-tpl="umzug"]');
    await page.fill("#f-kunde-name", "Testkunde");
    await page.fill("#f-ort", "Teststraße 1");
    await page.click('.raum-chip:has-text("Treppenhaus")');
    await page.waitForSelector('.btn-gross:has-text("Foto · Treppenhaus")');
    await page.setInputFiles('#fotos-vorher input[data-upload="vorher"]:not([data-kamera])', path.join(__dirname, "fixtures", "raum-exif.jpg"));
    await page.waitForSelector('#fotos-vorher .foto');
    assert.match(await page.textContent('.raum-chip:has-text("Treppenhaus") .raum-anz'), /^1$/);
    await keinEnglisch(page, "Neues Protokoll");
    assert.deepEqual(log.fremd, [], "Die Demo lädt etwas aus dem Netz nach");
    assert.deepEqual(log.fehler, [], "Fehler in der Konsole");
    await page.context().close();
    console.log(`✓ Vorführung: vier Beispiele, Freigabe, Vorschau (${seiten} Seiten), Speichern über downloads, Werbebild, Unterschrift vor Beginn mit Rolle und Freigabe-Entwurf, Blättern, Beispiel-Lizenz, Foto im gewählten Raum`);

    /* ---------- 2. Ungünstige Umgebung ---------- */
    ({ page, log } = await kontext(browser, { feindlich: true }));
    await page.goto(SEITE);
    await page.waitForSelector(".karte", { timeout: 20000 });
    await keinEnglisch(page, "Liste ohne Speicher");
    await page.click('.karte:has-text("Sabine Becker"):has-text("Abgeschlossen")');
    // Die erste Berührung fragt die Download-Funktion an; sie fehlt hier, also bleibt nur »PDF ansehen«
    await page.waitForSelector('.leiste [data-act="pdf-vorschau"]:not([disabled]):has-text("PDF ansehen")', { timeout: 20000 });
    assert.equal(await page.locator('.leiste [data-act="pdf-speichern"]').count(), 0);
    await page.click('.leiste [data-act="pdf-vorschau"]');
    await page.waitForFunction(() => document.querySelectorAll(".vorschau-seiten canvas").length >= 2, null, { timeout: 30000 });
    assert.equal(await page.locator(".vorschau [data-v='speichern']").count(), 0);
    await keinEnglisch(page, "Vorschau ohne Speicher");
    await page.screenshot({ path: path.join(OUT, "demo-feindlich.png") });
    assert.deepEqual(log.fehler, [], "Fehler in der Konsole");
    console.log("✓ Ohne Speicher und ohne Download-Funktion: läuft, nur Vorschau, keine englischen Fehlertexte");
  } catch (e) {
    try { await page.screenshot({ path: path.join(OUT, "demo-fehler.png"), fullPage: true }); } catch (x) { /* egal */ }
    console.error("✗", e.message, "\nKonsole:", log && log.fehler, "\nNachgeladen:", log && log.fremd);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
})();
