# FotoNachweis

Fotoprotokoll mit Unterschrift für Entrümpler, Reinigungsfirmen, Umzugsfirmen, Handwerker und Hausverwaltungen.
Vorher-Fotos, Prüfliste, Nachher-Fotos, Unterschrift mit dem Finger, fertiges PDF per WhatsApp oder E-Mail.

**Online-Vorführung:** https://claude.ai/artifact/WorBP4yzWar6GMGocLNbop (mit Beispieldaten, privat bis du sie teilst)

## Was die App kann

- **6 Vorlagen:** Entrümpelung, Reinigung, Handwerk, Umzug, Wohnungsübergabe, Allgemein. Jede bringt passende Prüfpunkte, Zähler, Schlüssel und einen Bestätigungstext mit. Alles ist pro Protokoll änderbar.
- **5 Schritte:** Auftrag → Fotos vorher → Prüfliste → Fotos nachher → Abschluss.
- **Fotos mit Zeitnachweis:** Die App liest die Aufnahmezeit aus dem Foto (EXIF). Ein Foto direkt aus der Kamera bekommt die Uhrzeit der App. Fotos werden verkleinert (max. 1600 px), damit das Handy nicht voll läuft.
- **Schäden markieren:** Kreis, Pfeil oder Stift in Rot. Das Original bleibt erhalten, die Markierung lässt sich entfernen.
- **Unterschrift mit dem Finger** für Kunde und Mitarbeiter. Ist der Kunde nicht da, wird der Grund vermerkt.
- **Prüfcode:** Beim Abschließen wird das Protokoll gesperrt. Über alle Angaben, Fotos und Unterschriften wird eine SHA-256-Prüfsumme gebildet (z. B. `4F05-CF8F-5A38`). Sie steht auf jeder PDF-Seite. Wird später etwas an den gespeicherten Daten geändert, zeigt die App »Achtung«.
- **Nachträge** nach dem Abschluss, mit Uhrzeit. Der Prüfcode bleibt gleich.
- **PDF (A4):** Logo und Firmendaten, Angaben, Prüfliste, Zähler, Schlüssel, Fotos mit Uhrzeit und Notiz, Bestätigung mit Unterschriften auf derselben Seite. Auf dem Handy direkt »PDF senden« (WhatsApp, Mail), am Computer »PDF speichern«.
- **Ohne Server:** Alles liegt auf dem Gerät des Kunden (IndexedDB). Die App läuft nach dem ersten Öffnen auch ohne Internet. Es gibt kein Konto und keinen Login.
- **Datensicherung** als Datei, Laden auf neuem Gerät. Die App erinnert alle 30 Tage daran. iPhone-Nutzer sehen einen Hinweis, die App auf den Home-Bildschirm zu legen, weil Safari sonst gespeicherte Daten löschen darf.
- **Lizenz:** Ohne Lizenz funktioniert alles, aber jedes PDF trägt groß »TESTVERSION«. Mit Lizenz steht unten nur »Erstellt mit FotoNachweis«. Lizenzen sind digital signiert, an den Firmennamen gebunden und haben ein Ablaufdatum (danach 14 Tage Kulanz).

## Aufbau

```
index.html               App-Seite
css/app.css, fonts.css   Gestaltung, Schriften liegen in fonts/ (keine Verbindung zu Google)
js/config.js             DEINE Kontaktdaten als Anbieter (erscheinen bei »Lizenz kaufen«)
js/app.js                Oberfläche und Ablauf
js/pdf.js                PDF-Erzeugung (jsPDF, in js/vendor, MIT-Lizenz)
js/license.js            Lizenzprüfung (öffentlicher Schlüssel)
js/templates.js          Vorlagen und Symbole: hier neue Branchen ergänzen
js/store.js, exif.js, image.js, signature.js, util.js, demo.js
sw.js, manifest.webmanifest, icons/   installierbare App (offline)
tools/lizenz.py          Lizenzen erzeugen (nur auf deinem Rechner)
build_demo.py            baut demo/fotonachweis-demo.html für die Online-Vorführung
tests/                   Einzeltests, Ablauftest im Browser, Demo-Test
```

## Tests

```
npm test          # Einzeltests + Rauchtest + kompletter Ablauf im Browser (braucht Playwright und pdftotext)
npm run demo      # Vorführ-Datei bauen und prüfen
```

Der Ablauftest richtet eine Firma ein, legt ein Protokoll an, lädt Fotos mit und ohne EXIF, markiert einen Schaden,
hakt die Prüfliste ab, unterschreibt, schließt ab und prüft das PDF. Danach testet er Neuladen, Lizenz,
Nachtrag, Sicherung, Manipulation, Lizenz-Link, iPhone-Hinweis und den dunklen Modus.
Bilder und PDFs landen in `tests/ausgabe/`.

Wie du die App ins Netz stellst und Lizenzen verkaufst, steht in [SETUP.md](SETUP.md).
