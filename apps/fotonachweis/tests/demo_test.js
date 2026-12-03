/* Prüft die eingebettete Vorführ-Datei (demo/fotonachweis-demo.html), so wie sie als Claude-Artifact läuft.
   Speichern über claude.use("downloads") wird hier nachgestellt.
   Aufruf:  python3 build_demo.py && node tests/demo_test.js [Ordner] */
const { chromium, devices } = require("playwright");
const fs = require("fs");
const path = require("path");
const assert = require("assert/strict");
const { ROOT } = require("./helpers");

const OUT = path.resolve(process.argv[2] || path.join(ROOT, "tests", "ausgabe"));
fs.mkdirSync(OUT, { recursive: true });
const SEITE = "https://demo.fotonachweis.test/";
const inhalt = fs.readFileSync(path.join(ROOT, "demo", "fotonachweis-demo.html"), "utf8");
const html = `<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"></head><body>${inhalt}</body></html>`;

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices["Pixel 7"], locale: "de-DE", timezoneId: "Europe/Berlin" });
  const fremd = [];
  await ctx.route("**/*", (route) => {
    const url = route.request().url();
    if (url === SEITE) return route.fulfill({ status: 200, body: html, headers: { "content-type": "text/html; charset=utf-8" } });
    if (!url.startsWith("data:") && !url.startsWith("blob:")) fremd.push(url);
    return route.abort();
  });
  await ctx.addInitScript(() => {
    window.__gespeichert = [];
    window.claude = { use: async (n) => (n === "downloads" ? { save: async ({ filename, data }) => { window.__gespeichert.push({ filename, size: data.size, type: data.type }); } } : null) };
  });
  const page = await ctx.newPage();
  const fehler = [];
  page.on("console", (m) => { if (m.type() === "error") fehler.push(m.text()); });
  page.on("pageerror", (e) => fehler.push("PAGEERR " + e.message));
  try {
    await page.goto(SEITE);
    await page.waitForSelector(".karte", { timeout: 20000 });
    assert.equal(await page.locator(".karte").count(), 3);
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(OUT, "demo-liste.png") });
    await page.click('.karte:has-text("Sabine Becker"):has-text("Abgeschlossen")');
    await page.waitForFunction(() => /Unverändert/.test((document.querySelector(".siegel") || {}).textContent || ""), null, { timeout: 15000 });
    const knopf = page.locator('.leiste [data-act="pdf-speichern"]:not([disabled])');
    await knopf.waitFor({ timeout: 20000 });
    await knopf.click();
    await page.waitForFunction(() => window.__gespeichert.length === 1);
    const pdf = (await page.evaluate(() => window.__gespeichert))[0];
    assert.match(pdf.filename, /^FP-\d{4}-0002 Sabine Becker \(Beispiel\)\.pdf$/);
    assert.equal(pdf.type, "application/pdf");
    assert.ok(pdf.size > 30000, `PDF zu klein: ${pdf.size}`);
    await page.screenshot({ path: path.join(OUT, "demo-detail.png") });

    /* Beispiel-Lizenz */
    await page.click('[data-act="zurueck"]');
    await page.click('.hinweis [data-act="einst"][data-ziel="lizenz"]');
    await page.click('[data-act="demo-lizenz"]');
    await page.waitForSelector("#lizenz .pill-fertig");
    await page.screenshot({ path: path.join(OUT, "demo-lizenz.png") });
    await page.click('[data-act="zurueck"]');
    assert.equal(await page.locator(".hinweis:has-text('Testversion')").count(), 0);

    /* Neues Protokoll bis zur Prüfliste */
    await page.click('[data-act="vorlage"]');
    await page.click('[data-tpl="umzug"]');
    await page.fill("#f-kunde-name", "Testkunde");
    await page.fill("#f-ort", "Teststraße 1");
    await page.click('.leiste [data-act="step"]:has-text("Vorher")');
    await page.setInputFiles('input[data-upload="vorher"]:not([data-kamera])', path.join(__dirname, "fixtures", "raum-exif.jpg"));
    await page.waitForSelector(".foto");
    assert.deepEqual(fremd, [], "Die Demo lädt etwas aus dem Netz nach");
    assert.deepEqual(fehler, [], "Fehler in der Konsole");
    console.log("✓ Demo-Datei: Beispieldaten, PDF über downloads, Beispiel-Lizenz, neues Protokoll mit Foto, nichts nachgeladen");
  } catch (e) {
    try { await page.screenshot({ path: path.join(OUT, "demo-fehler.png"), fullPage: true }); } catch (x) { /* egal */ }
    console.error("✗", e.message, "\nKonsole:", fehler, "\nNachgeladen:", fremd);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
})();
