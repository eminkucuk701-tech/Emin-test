# Einrichten und verkaufen

Reihenfolge für den Start. Rechne mit etwa einer Stunde.

## 1. Eigenen Lizenzschlüssel anlegen (einmalig, vor dem ersten Verkauf)

```
pip install cryptography
python3 tools/lizenz.py init
```

- Das legt `tools/geheimer_schluessel.pem` an und trägt den passenden öffentlichen Schlüssel in `js/license.js` ein.
- **Den geheimen Schlüssel nie weitergeben und nie hochladen.** `.gitignore` schließt ihn aus. Sichere ihn zusätzlich auf einem USB-Stick oder im Passwort-Manager. Ohne ihn kannst du keine Lizenzen mehr erzeugen und musst allen Kunden neue geben.
- Danach gelten die Demo-Lizenzen in der echten App nicht mehr. Das ist gewollt. Die Online-Vorführung baut `build_demo.py` weiter mit dem Demo-Schlüssel.

## 2. Deine Kontaktdaten eintragen

In `js/config.js`:

```js
window.FN_CONFIG = {
  verkaeufer: { name: "Dein Name", telefon: "0170 …", email: "…" },
};
```

Kunden sehen das bei »Lizenz kaufen oder verlängern« und unter »Hilfe«.

## 3. App ins Netz stellen (https ist Pflicht)

Die App besteht nur aus Dateien. Es gibt keinen Server und keine Datenbank. Jeder Webspace mit https reicht:

- **Netlify Drop** (am schnellsten): app.netlify.com/drop öffnen und den Ordner `apps/fotonachweis` hineinziehen. Danach im Netlify-Konto eine eigene Adresse einstellen, z. B. `fotonachweis.deine-domain.de`.
- **Eigener Webspace** (IONOS, Strato, all-inkl): Ordnerinhalt per FTP hochladen, SSL einschalten.
- **GitHub Pages** geht auch. Das ändert aber Einstellungen am Repository. Sag Bescheid, wenn du das möchtest.

Nicht mit hochladen: `tools/`, `tests/`, `demo/`, `build_demo.py`, `package.json`. Schaden würden sie nicht, sie werden aber nicht gebraucht.
Unbedingt mit hochladen: den ganzen Ordner `js/vendor/` (jsPDF für das PDF, PDF.js mit `pdf.worker.min.js` für die PDF-Vorschau, zusammen etwa 1,8 MB). Die App lädt nichts aus fremden Netzen nach.

Prüfen: Adresse auf dem Handy öffnen, Firma eintragen, ein Testprotokoll abschließen, PDF senden.
Für eine Vorführung hängst du `?demo=1` an die Adresse an. Dann zeigt die App drei Beispielprotokolle.
Die Vorführung hat einen eigenen Speicher, ihre Beispieldaten landen also nie zwischen echten Protokollen.
Das klappt auch auf dem Handy eines Interessenten.

## 4. Lizenz für einen Kunden erzeugen

```
python3 tools/lizenz.py erstellen --firma "Becker Entrümpelung" --paket start --bis 2027-12-31 --nr K-0001 --url https://fotonachweis.deine-domain.de/
```

- `--firma` muss genau der Firmenname sein, den der Kunde in der App einträgt. Groß- und Kleinschreibung ist egal. Kommt der Kunde mit einem anderen Namen, bietet die App an, den Namen aus der Lizenz zu übernehmen.
- `--paket start` (1–2 Nutzer) oder `betrieb` (mehrere Mitarbeiter). Die App zeigt das Paket nur an. Wie viele Handys einer nutzt, wird technisch nicht begrenzt; das regelst du über den Preis und deine AGB.
- `--bis`: Bei Monatszahlung Ende des bezahlten Monats plus ein paar Tage, bei Jahreszahlung ein Jahr. Nach dem Ablauf gibt es 14 Tage Kulanz, danach trägt jedes PDF wieder »TESTVERSION«.
- `--url` erzeugt zusätzlich einen **Freischalt-Link**. Den schickst du per WhatsApp. Der Kunde tippt darauf, und die Lizenz ist eingetragen.
- Führe eine Liste: Kunde, Nummer, Paket, gültig bis, bezahlt am. So weißt du, wem du wann eine Verlängerung schickst.

Prüfen, ob ein Schlüssel stimmt: `python3 tools/lizenz.py pruefen FN1-…`

## 5. Neue Version ausliefern

Dateien neu hochladen. In `sw.js` die Cache-Version erhöhen (zurzeit `fotonachweis-v2`, beim nächsten Update `fotonachweis-v3`). Die App holt sich beim nächsten Öffnen mit Internet die neue Fassung. Die Daten der Kunden bleiben erhalten.

## Wichtig zu wissen

- **Daten liegen beim Kunden.** Du siehst keine Protokolle deiner Kunden und speicherst keine. Ein verlorenes Handy ohne Sicherung bedeutet verlorene Protokolle. Sag das beim Verkauf offen und zeig die Datensicherung. Die App erinnert alle 30 Tage daran.
- **iPhone:** Die App muss auf den Home-Bildschirm. Im normalen Safari-Tab darf iOS die Daten löschen, wenn die Seite 7 Tage nicht geöffnet wurde. Die App weist darauf hin.
- **Rechtliches:** Die Unterschrift mit dem Finger ist eine einfache elektronische Signatur. Zusammen mit Fotos, Uhrzeiten und Prüfcode ist sie ein starker Beweis. Wo das Gesetz Schriftform verlangt, ersetzt sie die Unterschrift auf Papier nicht. So steht es auch in der App. Lass deine AGB und das Impressum der Verkaufsseite einmal prüfen.
- **Schriften und Bibliotheken** liegen in der App, es gibt keine Verbindung zu Google. jsPDF steht unter MIT-Lizenz, die Schriften unter SIL Open Font License. Die Lizenztexte liegen bei.
