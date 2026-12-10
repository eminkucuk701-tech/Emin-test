"""Baut die fertige Website zum Hochladen: Verkaufsseite vorne, die App unter /app/.
Aufruf: python3 build_site.py  ->  dist/ (Ordner) und dist/fotonachweis-website.zip

Den Inhalt von dist/ (ohne die ZIP-Datei) auf den Webspace laden. Die Adresse muss mit https:// laufen,
sonst funktionieren Kamera und Offline-Betrieb nicht. Tests, Werkzeuge, Demo und Quelltexte der Website bleiben draußen."""
import os, re, shutil, zipfile

here = os.path.dirname(os.path.abspath(__file__))
dist = os.path.join(here, "dist")
shutil.rmtree(dist, ignore_errors=True)

# 1. Verkaufsseite mit Impressum, Datenschutz, Bildern und Schriften
shutil.copytree(os.path.join(here, "website"), dist)

# 2. Die App unter /app/
app = os.path.join(dist, "app")
os.makedirs(app)
for name in ("index.html", "manifest.webmanifest", "sw.js"):
    shutil.copy2(os.path.join(here, name), app)
for ordner in ("css", "fonts", "icons", "js"):
    shutil.copytree(os.path.join(here, ordner), os.path.join(app, ordner))

# 3. Impressum und Datenschutz in der App verlinken (unter "Hilfe"), falls in config.js nichts anderes steht
cfg_pfad = os.path.join(app, "js", "config.js")
cfg = open(cfg_pfad, encoding="utf-8").read()
cfg = cfg.replace('impressum: ""', 'impressum: "../impressum.html"').replace('datenschutz: ""', 'datenschutz: "../datenschutz.html"')
open(cfg_pfad, "w", encoding="utf-8").write(cfg)

# 4. ZIP zum bequemen Hochladen
zip_pfad = os.path.join(dist, "fotonachweis-website.zip")
with zipfile.ZipFile(zip_pfad, "w", zipfile.ZIP_DEFLATED) as z:
    for wurzel, _, dateien in os.walk(dist):
        for d in dateien:
            pfad = os.path.join(wurzel, d)
            if pfad != zip_pfad:
                z.write(pfad, os.path.relpath(pfad, dist))

# 5. Was vor dem Hochladen noch fehlt
offen = []
for seite in ("index.html", "impressum.html", "datenschutz.html"):
    n = len(re.findall(r'class="platzhalter"', open(os.path.join(dist, seite), encoding="utf-8").read()))
    if n:
        offen.append(f"  website/{seite}: {n} gelb markierte Platzhalter ausfüllen")
    if 'class="vorlage"' in open(os.path.join(dist, seite), encoding="utf-8").read():
        offen.append(f"  website/{seite}: Vorlage-Hinweis löschen, wenn alles geprüft ist")
if re.search(r'telefon: ""', cfg) and re.search(r'email: ""', cfg):
    offen.append("  js/config.js: Telefon und E-Mail eintragen (erscheinen in der App unter »Lizenz kaufen« und »Hilfe«)")

groesse = sum(os.path.getsize(os.path.join(w, d)) for w, _, ds in os.walk(dist) for d in ds if not d.endswith(".zip"))
print(f"dist/ fertig: {groesse // 1024} KB, ZIP: {os.path.getsize(zip_pfad) // 1024} KB")
print("Noch offen vor dem Hochladen:\n" + "\n".join(offen) if offen else "Keine Platzhalter mehr offen.")
