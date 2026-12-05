/* Test-Hilfe: liefert die App-Dateien direkt von der Festplatte an den Testbrowser aus,
   unter https://fotonachweis.test/ (sichere Adresse, damit Web Crypto und Lizenzprüfung laufen).
   So braucht es keinen Webserver. */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
/* Tests arbeiten mit den Demo-Lizenzen. Damit sie auch nach "lizenz.py init" laufen, bekommt der Testbrowser den Demo-Schlüssel. */
const DEMO = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/demo_lizenzen.json"), "utf8"));
const mitDemoSchluessel = (js) => js.replace(/const PUB = \{.*?\};/, `const PUB = ${JSON.stringify(DEMO.pub)};`);
const ORIGIN = "https://fotonachweis.test";
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json",
  ".webmanifest": "application/manifest+json", ".png": "image/png", ".woff2": "font/woff2", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };

async function serveApp(context, root = ROOT) {
  await context.route(`${ORIGIN}/**`, async (route) => {
    const url = new URL(route.request().url());
    let rel = decodeURIComponent(url.pathname);
    if (rel.endsWith("/")) rel += "index.html";
    const file = path.join(root, rel);
    if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return route.fulfill({ status: 404, body: "nicht gefunden" });
    const body = rel === "/js/license.js" ? mitDemoSchluessel(fs.readFileSync(file, "utf8")) : fs.readFileSync(file);
    return route.fulfill({ status: 200, body, headers: { "content-type": TYPES[path.extname(file)] || "application/octet-stream" } });
  });
}

module.exports = { serveApp, ORIGIN, ROOT, DEMO, mitDemoSchluessel };
