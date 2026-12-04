# Einrichten und verkaufen

Reihenfolge für den Start. Rechne mit etwa zwei Stunden, ohne die Wartezeit für Domain und Prüfung der Rechtstexte.

## 1. Eigenen Lizenzschlüssel anlegen (einmalig, vor dem ersten Verkauf)

```
pip install cryptography
python3 tools/lizenz.py init
```

- Das legt `tools/geheimer_schluessel.pem` an und trägt den passenden öffentlichen Schlüssel in `js/license.js` ein.
- **Den geheimen Schlüssel nie weitergeben und nie hochladen.** `.gitignore` schließt ihn aus. Sichere ihn zusätzlich auf einem USB-Stick oder im Passwort-Manager. Ohne ihn kannst du keine Lizenzen mehr erzeugen und musst allen Kunden neue geben.
- Danach gelten die Demo-Lizenzen in der echten App nicht mehr. Das ist gewollt. Die Online-Vorführung baut `build_demo.py` weiter mit dem Demo-Schlüssel.

## 2. Deine Angaben eintragen

In `js/config.js`:

```js
window.FN_CONFIG = {
  verkaeufer: { name: "Dein Name", telefon: "0170 …", email: "…" },
  rechtliches: { impressum: "", datenschutz: "" },
};
```

Kunden sehen deine Kontaktdaten bei »Lizenz kaufen oder verlängern« und unter »Hilfe«.
`rechtliches` musst du nicht ausfüllen: `build_site.py` verlinkt Impressum und Datenschutz der Verkaufsseite automatisch.

In der Verkaufsseite sind alle Stellen, die du ausfüllen musst, **gelb markiert**:

- `website/index.html`: Telefon und WhatsApp, E-Mail, Hinweis zur Umsatzsteuer unter den Preisen.
  Als Kleinunternehmer schreibst du »Nach § 19 UStG wird keine Umsatzsteuer berechnet.«, sonst »Alle Preise zzgl. 19 % USt.«.
- `website/impressum.html`: Name, Anschrift, Kontakt, gegebenenfalls USt-IdNr.
- `website/datenschutz.html`: Verantwortlicher, Name des Hosters, wie lange er Logdateien speichert.

Impressum und Datenschutz sind Vorlagen. Lass sie einmal prüfen (IHK-Beratung oder Anwalt) und lösche danach den gelben Vorlage-Kasten oben.
Mit Lizenzen verkaufst du ein Nutzungsrecht. Leg dafür kurze Nutzungsbedingungen fest (Laufzeit, Kündigung, Haftung) und lass sie mitprüfen.

## 3. Website und App ins Netz stellen (https ist Pflicht)

```
python3 build_site.py
```

Das baut den Ordner `dist/`: vorne die Verkaufsseite, unter `/app/` die App. Dazu `dist/fotonachweis-website.zip`.
Am Ende listet das Skript alle Platzhalter, die noch offen sind.

Es gibt keinen Server und keine Datenbank, jeder Webspace mit https reicht:

- **Webspace mit eigener Domain** (zum Beispiel Hetzner, IONOS, Strato oder all-inkl): Den Inhalt von `dist/` per FTP hochladen, SSL einschalten.
  Ein Anbieter in Deutschland macht die Datenschutzerklärung einfacher. Den Vertrag zur Auftragsverarbeitung bekommst du im Kundenmenü.
- **Netlify Drop** (am schnellsten zum Ausprobieren): app.netlify.com/drop öffnen und den Ordner `dist` hineinziehen.
  Netlify sitzt in den USA, das musst du dann in der Datenschutzerklärung angeben.
- **GitHub Pages** geht auch. Das ändert aber Einstellungen am Repository. Sag Bescheid, wenn du das möchtest.

Danach ist:

- `https://deine-domain.de/` die Verkaufsseite,
- `https://deine-domain.de/app/` die App für deine Kunden,
- `https://deine-domain.de/app/?demo=1` die Vorführung mit vier Beispielprotokollen. Sie hat einen eigenen Speicher, ihre Beispieldaten landen nie zwischen echten Protokollen. Das klappt auch auf dem Handy eines Interessenten.

Prüfen: Verkaufsseite auf dem Handy öffnen, »Vorführung« antippen, dann die echte App öffnen, Firma eintragen, ein Testprotokoll mit Freigabe abschließen, PDF senden.

Nur die App ohne Verkaufsseite? Dann reicht der App-Ordner selbst (`index.html`, `manifest.webmanifest`, `sw.js`, `css/`, `fonts/`, `icons/`, `js/`). Unbedingt den ganzen Ordner `js/vendor/` mit hochladen (jsPDF und PDF.js, zusammen etwa 1,8 MB). Die App lädt nichts aus fremden Netzen nach.

## 4. Lizenz für einen Kunden erzeugen

```
python3 tools/lizenz.py erstellen --firma "Becker Entrümpelung" --bis 2027-12-31 --nr K-0001 --url https://deine-domain.de/app/
```

- `--firma` muss genau der Firmenname sein, den der Kunde in der App einträgt. Groß- und Kleinschreibung ist egal. Kommt der Kunde mit einem anderen Namen, bietet die App an, den Namen aus der Lizenz zu übernehmen.
- Es gibt nur noch ein Paket: **Betrieb** (29,99 € im Monat oder 299,90 € im Jahr, beliebig viele Handys). Das ist der Standard, `--paket` brauchst du nicht anzugeben. Ein kleineres Paket pro Handy gibt es bewusst nicht: Ohne Konto und Cloud lässt sich die Zahl der Handys technisch nicht begrenzen, eine Lizenz funktioniert auf jedem Handy des Betriebs. `--paket start` wird nur noch für alte Lizenzen angenommen.
- `--bis`: Bei Monatszahlung Ende des bezahlten Monats plus ein paar Tage, bei Jahreszahlung ein Jahr. Nach dem Ablauf gibt es 14 Tage Kulanz, danach trägt jedes PDF wieder »TESTVERSION«.
- `--url` erzeugt zusätzlich einen **Freischalt-Link**. Den schickst du per WhatsApp. Der Kunde tippt darauf, und die Lizenz ist eingetragen. Die Adresse ist die der App, also mit `/app/` am Ende.
- Führe eine Liste: Kunde, Nummer, Paket, gültig bis, bezahlt am. So weißt du, wem du wann eine Verlängerung schickst.

Prüfen, ob ein Schlüssel stimmt: `python3 tools/lizenz.py pruefen FN1-…`

## 5. Neue Version ausliefern

In `sw.js` die Cache-Version erhöhen (zurzeit `fotonachweis-v6`, beim nächsten Update `fotonachweis-v7`), dann `python3 build_site.py` und `dist/` neu hochladen.
Die App holt sich beim nächsten Öffnen mit Internet die neue Fassung. Die Daten der Kunden bleiben erhalten.

## Wichtig zu wissen

- **Daten liegen beim Kunden.** Du siehst keine Protokolle deiner Kunden und speicherst keine. Ein verlorenes Handy ohne Sicherung bedeutet verlorene Protokolle. Sag das beim Verkauf offen und zeig die Datensicherung. Die App erinnert alle 30 Tage daran.
- **iPhone:** Die App muss auf den Home-Bildschirm. Im normalen Safari-Tab darf iOS die Daten löschen, wenn die Seite 7 Tage nicht geöffnet wurde. Die App weist darauf hin.
- **Rechtliches:** Die Unterschrift mit dem Finger ist eine einfache elektronische Signatur. Zusammen mit Fotos, Uhrzeiten und Prüfcode dient sie als Beweis, ersetzt aber keine gesetzlich vorgeschriebene Schriftform. So steht es in der App und auf der Verkaufsseite. Versprich Kunden keine »Rechtssicherheit«.
- **Werbebild:** Die App bietet es nur an, wenn der Auftraggeber bei der Freigabe oder beim Abschluss eingewilligt hat. Für die Werbung deines eigenen Betriebs gilt dasselbe: Nur Bilder von Aufträgen mit Einwilligung zeigen.
- **Schriften und Bibliotheken** liegen in der App und auf der Verkaufsseite, es gibt keine Verbindung zu Google. jsPDF steht unter MIT-Lizenz, PDF.js unter Apache 2.0, die Schriften unter SIL Open Font License. Die Lizenztexte liegen bei.
