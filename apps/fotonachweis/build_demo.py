"""Baut aus der App eine einzige Datei für die Online-Vorführung (Claude-Artifact):
Schriften, PDF-Bibliothek und Code eingebettet, immer mit Beispieldaten.
Aufruf: python3 build_demo.py  ->  demo/fotonachweis-demo.html"""
import base64, json, os, re

here = os.path.dirname(os.path.abspath(__file__))
read = lambda p: open(os.path.join(here, p), encoding="utf-8").read()

html = read("index.html")
body = html[html.index("<body>") + 6: html.index("</body>")]
scripts = re.findall(r'<script src="(js/[^"]+)"></script>', body)
body = re.sub(r'\s*<script src="js/[^"]+"></script>', "", body).strip()

# Schriften als data:-Adressen, damit die Demo nichts nachladen muss
fonts = re.sub(r"url\('?\.\./fonts/([^')]+)'?\)",
               lambda m: "url(data:font/woff2;base64,%s)" % base64.b64encode(open(os.path.join(here, "fonts", m.group(1)), "rb").read()).decode(),
               read("css/fonts.css"))

demo = json.load(open(os.path.join(here, "tools", "demo_lizenzen.json"), encoding="utf-8"))
# PDF-Vorschau: pdf.js wird erst beim Öffnen der Vorschau von cdnjs geladen (dort im Artifact erlaubt), ohne eigenen Worker
PDFJS = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/"
flags = ("window.FN_CONFIG = { verkaeufer: { name: \"\", telefon: \"\", email: \"\" } };\n"
         "window.FN_DEMO = true; window.FN_ARTIFACT = true;\n"
         f"window.FN_PDFJS = {{ lib: \"{PDFJS}pdf.min.js\", worker: \"{PDFJS}pdf.worker.min.js\", fake: true }};\n"
         f"window.FN_DEMO_LIZENZ = {json.dumps(demo['gueltig'])};")
# Die Vorführung nutzt immer den Demo-Schlüssel, damit »Beispiel-Lizenz einsetzen« auch nach »lizenz.py init« funktioniert
pub = "const PUB = %s;" % json.dumps(demo["pub"])
teile = [read(s) for s in scripts if s != "js/config.js"]
teile = [re.sub(r"const PUB = \{.*?\};", lambda m: pub, t) if "const PUB =" in t else t for t in teile]
js = "\n".join(teile).replace("</script", "<\\/script")

out = ('<title>FotoNachweis</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n'
       f"<style>\n{fonts}\n{read('css/app.css')}\n</style>\n{body}\n<script>\n{flags}\n</script>\n<script>\n{js}\n</script>\n")
os.makedirs(os.path.join(here, "demo"), exist_ok=True)
open(os.path.join(here, "demo", "fotonachweis-demo.html"), "w", encoding="utf-8").write(out)
print("demo/fotonachweis-demo.html", len(out.encode()) // 1024, "KB,", len(scripts), "Skripte")
