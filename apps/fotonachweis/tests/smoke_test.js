/* Schneller Rauchtest: Demo-Daten laden, Liste und abgeschlossenes Protokoll anzeigen.
   Aufruf:  node tests/smoke_test.js [Ordner für Bildschirmfotos] */
const { chromium, devices } = require("playwright");
const { serveApp, ORIGIN } = require("./helpers");
const out = process.argv[2] || ".";
require("fs").mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices["Pixel 7"] });
  await serveApp(ctx);
  const p = await ctx.newPage();
  const errs = [];
  p.on("console", (m) => { if (m.type() === "error") errs.push(m.text()); });
  p.on("pageerror", (e) => errs.push("PAGEERR " + e.message));
  await p.goto(`${ORIGIN}/index.html?demo=1`);
  await p.waitForSelector(".karte", { timeout: 20000 });
  await p.waitForTimeout(800);
  await p.screenshot({ path: `${out}/liste.png`, fullPage: true });
  await p.click('.karte:has-text("Sabine Becker"):has-text("Abgeschlossen")');
  await p.waitForSelector(".siegel");
  await p.waitForTimeout(1500);
  await p.screenshot({ path: `${out}/detail.png` });
  console.log("leiste:", await p.textContent(".leiste"));
  console.log("siegel:", await p.textContent(".siegel"));
  console.log("fehler:", errs);
  await b.close();
  if (errs.length) process.exit(1);
})();
