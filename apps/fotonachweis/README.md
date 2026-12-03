# FotoNachweis

Fotoprotokoll mit **Freigabe vor Arbeitsbeginn** für Entrümpler, Reinigungsfirmen, Umzugsfirmen, Handwerker und Hausverwaltungen.
Der Auftraggeber bestätigt vor dem ersten Handgriff, was bleibt, was weg darf, was angerechnet wird und welche Schäden schon da waren.
Nach der Arbeit: Nachher-Fotos aus demselben Winkel, Fundstücke, Unterschrift, fertiges PDF per WhatsApp oder E-Mail.

**Online-Vorführung:** https://claude.ai/artifact/WorBP4yzWar6GMGocLNbop (mit Beispieldaten, privat bis du sie teilst)
**Verkaufsseite (Vorschau):** https://claude.ai/artifact/8bKfZM7kZ3AWy134JfzQGd (privat bis du sie teilst, gelbe Stellen sind Platzhalter)

## Was die App kann (Version 3.0)

### Neu in Version 3.0

- **Freigabe vor Arbeitsbeginn** als eigener Schritt. Bei Entrümpelung, Umzug und Handwerk-Abnahme ist sie in neuen Protokollen eingeschaltet, sonst per Schalter. Der Auftraggeber hakt die Punkte ab (zum Beispiel »Ich bin berechtigt, über die Räume zu verfügen«, »Was bleibt, ist mit »Bleibt« fotografiert«), gibt seine Rolle an (Eigentümer/in, Erbe/Erbin, Bevollmächtigte/r …) und unterschreibt mit dem Finger.
- **Freigabe aus der Ferne:** Ist der Auftraggeber nicht da, geht das Freigabe-PDF mit Fotos, Kennzeichnungen und Preis per WhatsApp raus. Seine Antwort »Einverstanden« wird als »schriftlich bestätigt« mit Datum und Weg eingetragen.
- **Freigabe-Code:** Eine eigene SHA-256-Prüfsumme über Vorher-Fotos, Kennzeichnungen, Preis und Freigabe. Danach sind Vorher-Fotos und die freigegebenen Angaben gesperrt, neue Fotos tragen den Vermerk »nach der Freigabe«. Wird an den gespeicherten Daten gedreht, zeigt die App »Achtung«. Eine Freigabe lässt sich aufheben und neu erteilen, die alte bleibt im PDF vermerkt.
- **Kennzeichnungen** an Vorher-Fotos: **Bleibt** (eigene Liste, beim Nachher-Foto als Vorlage sichtbar) und **Wert** mit Betrag für die Wertanrechnung. Dazu **Fundstücke** (F1, F2 …) mit Beschreibung, Uhrzeit und Verbleib. Übergibt man sie, bestätigt der Auftraggeber den Empfang mit seiner Unterschrift.
- **Preis und Wertanrechnung:** Festpreis laut Angebot minus angerechnete Werte ergibt »Zu zahlen« oder, wenn die Werte höher sind, »Auszahlung«. Beträge wie »1.890« oder »1.890,50« werden verstanden, Tippfehler wie »18x0« abgefangen.
- **Vergleichskamera:** Das Vorher-Foto liegt halb durchsichtig über dem Kamerabild (Deckkraft einstellbar). Das Nachher-Foto wird auf das Seitenverhältnis des Vorher-Fotos zugeschnitten, damit beide im PDF genau nebeneinander passen.
- **Vorher-Nachher-Bild für Werbung** (1080 × 1350 Pixel, für Instagram, Facebook und Google) mit Logo, Firmenname und Kontakt. Nur wenn der Auftraggeber eingewilligt hat. Es nimmt Fotos ohne rote Markierung, ohne Namen und Adresse.
- **Bewertungslink:** Den Google-Bewertungslink einmal in den Einstellungen eintragen. Er steht dann in der Nachricht an den Kunden und anklickbar im PDF.
- **Eigene Standards:** Räume, Prüfliste und Punkte der Freigabe in einem Protokoll anpassen und mit »Als Standard speichern« für alle neuen Protokolle derselben Art übernehmen.

### Grundfunktionen

- **6 Vorlagen:** Entrümpelung, Reinigung, Handwerk-Abnahme, Umzug, Wohnungsübergabe, Freies Protokoll. Jede bringt passende Räume, Prüfpunkte, Zähler, Schlüssel, Kennzeichnungen und einen Bestätigungstext mit. Alles ist pro Protokoll änderbar.
- **6 Schritte:** Auftrag → Fotos vorher → Freigabe → Prüfliste → Fotos nachher → Abschluss. Ohne Freigabe sind es 5. Beim ersten Start erklärt ein Willkommen-Bildschirm den Ablauf.
- **Raum für Raum:** Räume und Bereiche (Flur, Küche, Keller …) als Chips, ergänzen und entfernen. Fotos landen direkt im richtigen Raum. Beim Nachher-Foto steht das Vorher-Foto desselben Raums daneben.
- **Fotos mit Zeitnachweis:** Die App liest die Aufnahmezeit aus dem Foto (EXIF). Ein Foto direkt aus der Kamera bekommt die Uhrzeit der App. Fotos werden verkleinert (max. 1600 px), damit das Handy nicht voll läuft.
- **Schäden dokumentieren:** Ein Tipp auf »Schaden« kennzeichnet ein Foto. Dazu Kreis, Pfeil oder Stift in Rot. Das Original bleibt erhalten, die Markierung lässt sich entfernen. Alle Schäden stehen gesammelt im Protokoll und im PDF.
- **Arbeitszeit:** Beginn beim ersten Foto, Ende beim Abschließen, beides von Hand änderbar. Die Dauer steht im PDF.
- **Unterschrift mit dem Finger** für Kunde und Mitarbeiter. Ist der Kunde nicht da, wird der Grund vermerkt.
- **Prüfcode:** Beim Abschließen wird das Protokoll gesperrt und eine SHA-256-Prüfsumme über alle Angaben, Fotos, Kennzeichnungen, Preis, Freigabe und Unterschriften gebildet (z. B. `4F05-CF8F-5A38`). Sie steht auf jeder PDF-Seite. Protokolle aus Version 1 und 2 behalten ihren gültigen Prüfcode.
- **Nachträge** nach dem Abschluss, mit Uhrzeit. Der Prüfcode bleibt gleich.
- **PDF (A4) in der Firmenfarbe:** Logo, Firmendaten, »Auf einen Blick«, Freigabe, Preis und Wertanrechnung, Gegenstände, die bleiben, Fundstücke, Prüfliste, Schäden, Fotodokumentation mit VORHER und NACHHER nebeneinander, Uhrzeit und Nummer (V1, N1, F1 …) im Bild, Unterschriften.
- **PDF-Vorschau in der App** vor dem Versand (PDF.js, in js/vendor, Apache-2.0-Lizenz).
- **Nachricht an den Kunden:** Fertiger Begleittext mit Nummer, Prüfcode und auf Wunsch der Bitte um eine Bewertung, beim Teilen gleich dabei. Für die Freigabe aus der Ferne gibt es einen eigenen Text.
- **Ohne Server:** Alles liegt auf dem Gerät (IndexedDB). Die App läuft nach dem ersten Öffnen auch ohne Internet. Es gibt kein Konto und keinen Login.
- **Klare Meldungen:** Jede Fehlermeldung ist deutsch und sagt, was zu tun ist.
- **Datensicherung** als Datei, Laden auf neuem Gerät. Die App erinnert alle 30 Tage daran.
- **Lizenz:** Ohne Lizenz funktioniert alles, aber jedes PDF trägt groß »TESTVERSION«. Lizenzen sind digital signiert, an den Firmennamen gebunden und haben ein Ablaufdatum (danach 14 Tage Kulanz).

## Online-Vorführung

Die Vorführung (`demo/fotonachweis-demo.html`) läuft nur im Arbeitsspeicher und beginnt bei jedem Öffnen frisch mit vier Beispielprotokollen:
eine abgeschlossene Wohnungsübergabe, eine abgeschlossene Haushaltsauflösung mit Freigabe, »Bleibt«, Wertanrechnung und Fundstück,
eine Endreinigung in Arbeit und eine Entrümpelung, bei der die Freigabe noch offen ist. Dort lässt sich die Unterschrift vor Arbeitsbeginn selbst ausprobieren.
In der echten App zeigt `?demo=1` hinter der Adresse dieselben Beispiele, in einem eigenen Speicher.

## Verkaufsseite

```
website/index.html         Verkaufsseite (Funktionen, Ablauf, PDF, Preise, Fragen, Kontakt)
website/impressum.html     Vorlage, gelbe Platzhalter ausfüllen
website/datenschutz.html   Vorlage, passt zur Seite ohne Cookies und Tracking
website/bilder/, fonts/    Bildschirmfotos und PDF-Seiten aus der Vorführung, Schriften (lokal)
build_site.py              baut dist/: Verkaufsseite vorne, App unter /app/, dazu eine ZIP-Datei
```

`python3 build_site.py` listet am Ende alle Platzhalter, die vor dem Hochladen noch offen sind.

## Aufbau

```
index.html               App-Seite
css/app.css, fonts.css   Gestaltung, Schriften liegen in fonts/ (keine Verbindung zu Google)
js/config.js             DEINE Kontaktdaten als Anbieter, Links zu Impressum und Datenschutz
js/app.js                Oberfläche und Ablauf
js/protokoll.js          Räume, Nummern, Schäden, Preis, Freigabe, Kundennachricht
js/pdf.js                PDF-Erzeugung (jsPDF, in js/vendor, MIT-Lizenz)
js/werbebild.js          Vorher-Nachher-Bild für Werbung
js/kamera.js             Vergleichskamera
js/vendor/pdf*.js        PDF-Vorschau (PDF.js 3.11, Apache 2.0, siehe PDFJS-LICENSE.txt)
js/license.js            Lizenzprüfung (öffentlicher Schlüssel)
js/templates.js          Vorlagen und Symbole: hier neue Branchen ergänzen
js/store.js, exif.js, image.js, signature.js, util.js, demo.js
sw.js, manifest.webmanifest, icons/   installierbare App (offline)
tools/lizenz.py          Lizenzen erzeugen (nur auf deinem Rechner)
build_demo.py            baut demo/fotonachweis-demo.html für die Online-Vorführung
build_site.py            baut die fertige Website zum Hochladen
website/                 Verkaufsseite, Impressum, Datenschutz
tests/                   Einzeltests, Ablauftest im Browser, Demo-Test
```

## Tests

```
npm test          # Einzeltests + Rauchtest + kompletter Ablauf im Browser (braucht Playwright und pdftotext)
npm run demo      # Vorführ-Datei bauen und prüfen
```

Der Ablauftest richtet eine Firma mit Bewertungslink ein und legt eine Entrümpelung mit Festpreis an. Er lädt Fotos mit und ohne EXIF,
markiert einen Schaden, kennzeichnet »Bleibt« und »Wert«, prüft Preis und Wertanrechnung, das Freigabe-PDF, die Unterschrift vor
Arbeitsbeginn, das Aufheben und neu Erteilen, die Sperren danach und eine Manipulation am Festpreis. Dann folgen Prüfliste,
Nachher-Fotos mit der Vergleichskamera (Kamera simuliert), ein Fundstück, Abschluss, PDF mit anklickbarem Bewertungslink und das Werbebild.
Danach testet er Neuladen, Lizenz, Nachtrag, Sicherung, Manipulation, Protokolle aus Version 1 und 2, Lizenz-Link,
iPhone-Hinweis und den dunklen Modus. Bilder und PDFs landen in `tests/ausgabe/`.

Wie du Website und App ins Netz stellst und Lizenzen verkaufst, steht in [SETUP.md](SETUP.md).
