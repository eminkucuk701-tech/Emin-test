// Klick-Test der Oberfläche im Demo-Modus (Playwright). Aufruf: node tests/ui_test.js [Basis-URL]
// Erwartet einen laufenden Webserver auf dem App-Ordner, z. B.: python3 -m http.server 8765
const { chromium } = require("playwright");
const ARG = process.argv[2] || "http://127.0.0.1:8765/", BASE = (ARG.endsWith(".html") ? ARG : ARG + "index.html") + "?demo=1";
const SHOTS = process.env.SHOTS || "";
let fails = 0; const check = (n, c, i = "") => { console.log((c ? "ok   " : "FAIL ") + n + (c ? "" : "  -> " + i)); if (!c) fails++; };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1180, height: 820 }, acceptDownloads: true });
  const p = await ctx.newPage(); const errors = [];
  p.on("pageerror", (e) => errors.push(String(e))); p.on("console", (m) => { if (m.type() === "error" && !/fonts|favicon/.test(m.text())) errors.push(m.text()); });
  await p.goto(BASE + "#terminal"); await p.waitForSelector(".tile");
  check("terminal shows 5 employees", (await p.locator(".tile").count()) === 5);
  // wrong PIN
  await p.click('.tile:has-text("Murat")'); for (const k of "9999") await p.click(`.keys [data-k="${k}"]`);
  await p.waitForFunction(() => document.getElementById("pinErr") && document.getElementById("pinErr").textContent.length > 0);
  check("wrong PIN message", (await p.textContent("#pinErr")).includes("Falsche PIN"));
  for (const k of "1111") await p.keyboard.press(k);
  await p.waitForSelector(".stats"); check("personal sheet shows hour account", (await p.textContent(".stats")).includes("Stundenkonto"));
  const firstAct = await p.locator("[data-act]").first().getAttribute("data-act");
  if (firstAct !== "in") { await p.click('[data-act="out"]'); await p.waitForSelector(".done"); await p.click(".done ~ button"); await p.click('.tile:has-text("Murat")'); for (const k of "1111") await p.keyboard.press(k); await p.waitForSelector(".stats"); }
  if (SHOTS) await p.screenshot({ path: SHOTS + "/t_sheet.png" });
  await p.click('[data-act="in"]'); await p.waitForSelector(".done"); check("clock in confirmed", (await p.textContent(".done")).includes("Eingestempelt"));
  await p.waitForSelector(".done", { state: "detached", timeout: 5000 });
  await p.waitForSelector('.tile.in:has-text("Murat")'); check("tile turns green", true);
  // break + correction request (Lena)
  await p.click('.tile:has-text("Murat")'); for (const k of "1111") await p.keyboard.press(k); await p.waitForSelector('[data-act="break_start"]');
  await p.click('[data-act="break_start"]'); await p.waitForSelector(".done"); await p.click(".done ~ button");
  await p.waitForSelector('.tile.break:has-text("Murat")'); check("tile shows break", true);
  await p.click('.tile:has-text("Lena")'); for (const k of "3333") await p.keyboard.press(k); await p.waitForSelector('[data-x="times"]');
  await p.click('[data-x="times"]'); await p.waitForSelector(".daylist"); check("my times list", (await p.locator(".dayrow").count()) > 0);
  await p.click('[data-x="back"]'); await p.click('[data-x="fix"]'); await p.fill("#fxIn", "08:00"); await p.fill("#fxOut", "12:00"); await p.fill("#fxNote", "Test-Antrag");
  await p.click("#fixF button.primary"); await p.waitForSelector("#toast:not([hidden])"); check("request sent", (await p.textContent("#toast")).includes("Gesendet"));
  if (SHOTS) { await p.screenshot({ path: SHOTS + "/t_terminal.png" }); }
  // chef
  await p.click("#toChef"); await p.click("#dg"); for (const k of "0000") await p.keyboard.press(k);
  await p.waitForSelector(".kpis"); const k = await p.textContent(".kpis");
  check("chef today: Murat in break counted", /In Pause\s*1/.test(k.replace(/\s+/g, " ")), k);
  if (SHOTS) await p.screenshot({ path: SHOTS + "/c_today.png" });
  if (await p.locator(".notice .linkbtn").count()) {   // demo: Anna forgot to clock out yesterday
    await p.locator(".notice .linkbtn").first().click(); await p.waitForSelector("#shF");
    check("forgotten shift opens with empty end", (await p.inputValue("#shOut")) === "");
    await p.fill("#shOut", "11:45"); await p.fill("#shWhy", "Ausstempeln vergessen, laut Antrag"); await p.click("#shF button.primary"); await p.waitForSelector("#shF", { state: "detached" });
    await p.waitForTimeout(300); check("forgotten-shift notice gone after fix", (await p.locator(".notice .linkbtn").count()) === 0);
  }
  await p.click('[data-tab="month"]'); await p.waitForSelector("tbody tr"); check("month table has 5 rows", (await p.locator("tbody tr").count()) === 5);
  const ist = await p.$$eval("tbody tr", (rows) => rows.map((r) => r.children[2].textContent.trim()));
  check("no one has more than 12 h per working day this month (forgotten shifts do not inflate)", ist.every((x) => Number(x.split(":")[0]) <= 12 * Math.max(1, new Date().getDate())), ist.join(" "));
  if (SHOTS) await p.screenshot({ path: SHOTS + "/c_month.png" });
  const [dl] = await Promise.all([p.waitForEvent("download"), p.click("#csvPay")]);
  const csv = require("fs").readFileSync(await dl.path(), "utf8"); check("CSV export has header + 5 rows", csv.trim().split("\r\n").length === 6 && csv.charCodeAt(0) === 0xfeff, csv.slice(0, 200));
  const [dl2] = await Promise.all([p.waitForEvent("download"), p.click("#csvAll")]); check("bookings CSV", (await dl2.suggestedFilename()).startsWith("buchungen-"));
  await p.click('tbody tr:has-text("Anna")'); await p.waitForSelector(".chips .chip");
  if (SHOTS) await p.screenshot({ path: SHOTS + "/c_emp.png" });
  await p.click("#printSheet"); await p.waitForSelector(".modal-in .printview"); const [dl3] = await Promise.all([p.waitForEvent("download"), p.click("#prSave")]);
  check("time sheet saved as file", (await dl3.suggestedFilename()).startsWith("stundenzettel-Anna")); await p.click("#prNo");
  await p.locator(".chips .chip").first().click(); await p.waitForSelector("#shF");
  await p.click("#shF button.primary"); check("edit without reason refused", (await p.textContent("#shErr")).includes("Grund"));
  await p.fill("#shWhy", "Test-Korrektur"); await p.click("#shF button.primary"); await p.waitForSelector("#shF", { state: "detached" });
  await p.waitForTimeout(300); await p.click('[data-tab="audit"]'); check("audit logs the reason", !!(await p.waitForSelector('table.audit:has-text("Test-Korrektur")', { timeout: 3000 }).catch(() => null)));
  await p.click('[data-tab="requests"]'); await p.waitForSelector("[data-req]");
  const nReq = await p.locator("[data-req]").count(); await p.locator('tr:has-text("Test-Antrag") [data-req]').click(); await p.waitForSelector("#shF");
  check("request prefilled", (await p.inputValue("#shIn")) === "08:00" && (await p.inputValue("#shOut")) === "12:00");
  await p.click("#shF button.primary"); await p.waitForSelector("#shF", { state: "detached" }); await p.waitForTimeout(300);
  check("request resolved", (await p.locator("[data-req]").count()) === nReq - 1);
  await p.click('[data-tab="team"]'); await p.click("#addEmp"); await p.fill("#emName", "Test Person"); await p.fill("#emPin", "1111"); await p.click("#emF button.primary");
  await p.waitForSelector("#toast:not([hidden])"); check("duplicate PIN refused in team editor", (await p.textContent("#toast")).includes("PIN"), await p.textContent("#toast"));
  await p.fill("#emPin", "7777"); await p.click("#emF button.primary"); await p.waitForSelector("#emF", { state: "detached" });
  check("new employee listed", !!(await p.waitForSelector('.cards .card:has-text("Test Person")', { timeout: 3000 }).catch(() => null)));
  await p.click('[data-tab="settings"]'); await p.click("#addDev"); await p.click("#dvF button.primary"); await p.waitForSelector(".qr svg"); check("terminal QR shown", true);
  if (SHOTS) await p.screenshot({ path: SHOTS + "/c_qr.png" });
  await p.click("#dvOk");
  check("no JS errors (desktop)", errors.length === 0, errors.join(" | "));
  // phone: chef + terminal fit the width
  const ph = await b.newPage({ viewport: { width: 390, height: 844 } }); ph.on("pageerror", (e) => errors.push(String(e)));
  await ph.goto(BASE + "#terminal"); await ph.waitForSelector(".tile");
  const over = async () => ph.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check("phone terminal: no horizontal scroll", (await over()) <= 0, await over());
  if (SHOTS) await ph.screenshot({ path: SHOTS + "/p_terminal.png" });
  await ph.evaluate(() => sessionStorage.setItem("su.demoChef", "1")); await ph.goto(BASE + "#chef"); await ph.waitForSelector(".kpis");
  check("phone chef: no horizontal scroll", (await over()) <= 0, await over());
  if (SHOTS) await ph.screenshot({ path: SHOTS + "/p_chef.png" });
  await ph.click('[data-tab="month"]'); await ph.waitForSelector("tbody tr"); check("phone month: page itself does not scroll sideways", (await over()) <= 0, await over());
  check("no JS errors (phone)", errors.length === 0, errors.join(" | "));
  await b.close(); console.log(fails ? `\n${fails} FAILED` : "\nALL PASSED"); process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
