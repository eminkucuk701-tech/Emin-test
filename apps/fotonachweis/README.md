# FotoNachweis

Fotoprotokoll mit Unterschrift für Entrümpler, Reinigungsfirmen, Umzugsfirmen, Handwerker und Hausverwaltungen.
Vorher-Fotos, Prüfliste, Nachher-Fotos, Unterschrift mit dem Finger, fertiges PDF per WhatsApp oder E-Mail.

**Online-Vorführung:** https://claude.ai/artifact/WorBP4yzWar6GMGocLNbop (mit Beispieldaten, privat bis du sie teilst)

## Was die App kann (Version 2.0)

- **6 Vorlagen:** Entrümpelung, Reinigung, Handwerk, Umzug, Wohnungsübergabe, Allgemein. Jede bringt passende Räume, Prüfpunkte, Zähler, Schlüssel und einen Bestätigungstext mit. Alles ist pro Protokoll änderbar.
- **5 Schritte:** Auftrag → Fotos vorher → Prüfliste → Fotos nachher → Abschluss. Beim ersten Start erklärt ein Willkommen-Bildschirm den Ablauf in drei Schritten.
- **Raum für Raum:** Räume und Bereiche (Flur, Küche, Keller …) als Chips, ergänzen und entfernen. Fotos landen direkt im richtigen Raum. Beim Nachher-Foto steht das Vorher-Foto desselben Raums zum Vergleich daneben, damit dieselbe Stelle fotografiert wird.
- **Fotos mit Zeitnachweis:** Die App liest die Aufnahmezeit aus dem Foto (EXIF). Ein Foto direkt aus der Kamera bekommt die Uhrzeit der App. Fotos werden verkleinert (max. 1600 px), damit das Handy nicht voll läuft.
- **Schäden dokumentieren:** Ein Tipp auf »Schaden« kennzeichnet ein Foto als vorhandenen Schaden. Dazu Kreis, Pfeil oder Stift in Rot. Das Original bleibt erhalten, die Markierung lässt sich entfernen. Alle Schäden stehen gesammelt im Protokoll und im PDF (»bei Ankunft bereits vorhanden« oder »nach Abschluss«).
- **Großansicht:** Fotos blättern (Pfeile, Pfeiltasten), Raum ändern, Schaden setzen, Markierung entfernen.
- **Arbeitszeit:** Beginn wird beim ersten Foto gesetzt, Ende beim Abschließen, beides mit »Jetzt« oder von Hand änderbar. Die Dauer steht im PDF (z. B. »08:45 bis 15:50 Uhr (7:05 h)«).
- **Unterschrift mit dem Finger** für Kunde und Mitarbeiter. Ist der Kunde nicht da, wird der Grund vermerkt.
- **Prüfcode:** Beim Abschließen wird das Protokoll gesperrt. Über alle Angaben, Räume, Fotos, Schäden und Unterschriften wird eine SHA-256-Prüfsumme gebildet (z. B. `4F05-CF8F-5A38`). Sie steht auf jeder PDF-Seite. Wird später etwas an den gespeicherten Daten geändert, zeigt die App »Achtung«. Protokolle aus Version 1 behalten ihren gültigen Prüfcode.
- **Nachträge** nach dem Abschluss, mit Uhrzeit. Der Prüfcode bleibt gleich.
- **PDF (A4) in der Firmenfarbe:** Logo, Firmendaten und eine von 8 Firmenfarben (oder eigene, wird bei zu heller Farbe automatisch lesbar abgedunkelt; aus dem Logo vorgeschlagen). Protokoll-Nummer, Übersicht »Auf einen Blick« (Fotos, Räume, Prüfliste, Schäden, Arbeitszeit), Angaben, Prüfliste, Zähler, Schlüssel, festgestellte Schäden, Fotodokumentation pro Raum mit VORHER und NACHHER nebeneinander, Uhrzeit und Nummer (V1, N1 …) im Bild, Bestätigung mit Unterschriften, Kopfzeile ab Seite 2.
- **PDF-Vorschau in der App:** Alle Seiten ansehen, bevor sie rausgehen (PDF.js, in js/vendor, Apache-2.0-Lizenz).
- **Nachricht an den Kunden:** Fertiger Begleittext mit Nummer, Ort, Datum, Anzahl Fotos und Schäden und Prüfcode, ein Tipp zum Kopieren. Beim Teilen wird er gleich mitgeschickt.
- **Senden:** Auf dem Handy direkt »PDF senden« (WhatsApp, Mail), am Computer »PDF speichern«.
- **Ohne Server:** Alles liegt auf dem Gerät des Kunden (IndexedDB). Die App läuft nach dem ersten Öffnen auch ohne Internet. Es gibt kein Konto und keinen Login. Ist der Gerätespeicher gesperrt (privater Modus), läuft sie im Arbeitsspeicher weiter und sagt das deutlich.
- **Klare Meldungen:** Jede Fehlermeldung ist deutsch und sagt, was zu tun ist. Englische Browser-Meldungen wie »failed« erscheinen nie.
- **Datensicherung** als Datei, Laden auf neuem Gerät. Die App erinnert alle 30 Tage daran. iPhone-Nutzer sehen einen Hinweis, die App auf den Home-Bildschirm zu legen, weil Safari sonst gespeicherte Daten löschen darf.
- **Lizenz:** Ohne Lizenz funktioniert alles, aber jedes PDF trägt groß »TESTVERSION«. Mit Lizenz steht unten nur »Erstellt mit FotoNachweis«. Lizenzen sind digital signiert, an den Firmennamen gebunden und haben ein Ablaufdatum (danach 14 Tage Kulanz).

## Online-Vorführung

Die Vorführung (`demo/fotonachweis-demo.html`) läuft bewusst nur im Arbeitsspeicher und beginnt bei jedem Öffnen frisch mit drei Beispielprotokollen.
Die Funktion zum Speichern von Dateien wird erst nach der ersten Berührung angefragt. Fehlt sie, bleibt »PDF ansehen« mit der Vorschau.
Der Demo-Test prüft auch eine Umgebung ohne Speicher und ohne Download-Funktion.

## Aufbau

```
index.html               App-Seite
css/app.css, fonts.css   Gestaltung, Schriften liegen in fonts/ (keine Verbindung zu Google)
js/config.js             DEINE Kontaktdaten als Anbieter (erscheinen bei »Lizenz kaufen«)
js/app.js                Oberfläche und Ablauf
js/pdf.js                PDF-Erzeugung (jsPDF, in js/vendor, MIT-Lizenz)
js/protokoll.js          Räume, Foto-Nummern, Schäden, Arbeitszeit, Kundennachricht
js/vendor/pdf*.js        PDF-Vorschau (PDF.js 3.11, Apache 2.0, siehe PDFJS-LICENSE.txt)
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

Der Ablauftest richtet eine Firma mit Firmenfarbe ein, legt ein Protokoll mit Räumen an, lädt Fotos mit und ohne EXIF,
kennzeichnet und markiert einen Schaden, hakt die Prüfliste ab, prüft die Arbeitszeit, unterschreibt, schließt ab und prüft
PDF und PDF-Vorschau. Danach testet er Neuladen, Lizenz, Nachtrag, Sicherung, Manipulation, Protokolle aus Version 1,
Lizenz-Link, iPhone-Hinweis und den dunklen Modus.
Bilder und PDFs landen in `tests/ausgabe/`.

Wie du die App ins Netz stellst und Lizenzen verkaufst, steht in [SETUP.md](SETUP.md).
