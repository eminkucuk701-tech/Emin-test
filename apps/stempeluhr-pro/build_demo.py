"""Baut aus der App eine einzige Datei für die Demo (Claude-Artifact): alles eingebettet, immer im Demo-Modus.
Aufruf: python3 build_demo.py  ->  demo/stempeluhr-demo.html"""
import os, re
here = os.path.dirname(os.path.abspath(__file__))
read = lambda p: open(os.path.join(here, p), encoding="utf-8").read()
html = read("index.html")
body = html[html.index("<body>") + 6: html.index("</body>")]
body = re.sub(r'\s*<script src="js/[^"]+"></script>', "", body)
fonts = re.search(r'<link rel="stylesheet" href="(https://fonts[^"]+)">', html).group(1)
js = "\n".join(read("js/" + f) for f in ["calc.js", "store-local.js", "store-supabase.js", "app.js"])
out = (f'<title>Stempeluhr Pro</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n<link rel="stylesheet" href="{fonts}">\n<style>\n{read("css/app.css")}\n</style>\n'
       + body.strip() + '\n<script>window.SU_CONFIG = {}; window.SU_FORCE_DEMO = true;</script>\n<script>\n' + js + '\n</script>\n')
os.makedirs(os.path.join(here, "demo"), exist_ok=True)
open(os.path.join(here, "demo", "stempeluhr-demo.html"), "w", encoding="utf-8").write(out)
print("demo/stempeluhr-demo.html", len(out) // 1024, "KB")
