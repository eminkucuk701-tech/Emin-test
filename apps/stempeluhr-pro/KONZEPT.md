# Stempeluhr Pro – Konzept: vom Prototyp zum verkaufbaren Produkt

Zielgruppe: kleine Betriebe mit 2 bis 30 Leuten, vor allem **Friseure, Bäckereien und Restaurants**.
Das Versprechen: *„Am Tablet in 3 Sekunden stempeln, am Monatsende eine fertige Liste für den Steuerberater, und bei einer Prüfung vom Zoll ist alles sauber dokumentiert.“*

---

## 1. Was am ersten Prototyp (Stempeluhr-Artifact) nicht gereicht hat

| # | Schwäche im Prototyp | Warum das beim Verkauf ein Problem ist | Lösung in Stempeluhr Pro |
|---|---|---|---|
| 1 | Läuft nur angemeldet auf claude.ai | Kunden bräuchten ein Claude-Konto, du hättest keine eigene Kontrolle | Eigene Web-App (läuft auf jedem Tablet und Handy, installierbar wie eine App), eigene Datenbank |
| 2 | Alle Daten in einem gemeinsamen Speicher, PIN wurde im Browser geprüft | Wer technisch etwas kann, sieht alles; mehrere Kunden wären nicht getrennt | Jeder Betrieb ist streng getrennt; PINs nur als bcrypt-Hash, Prüfung auf dem Server, Sperre nach 5 Fehlversuchen (getestet) |
| 3 | Chef-Zugang per 4-stelliger PIN | Zu schwach für Lohn-Daten | Chef meldet sich mit E-Mail und Passwort an, inkl. „Passwort vergessen“ |
| 4 | Keine Pausen-Stempelung | ArbZG § 4 verlangt Pausen; Gastro/Friseur machen Pausen zwischen Kunden | Pause starten/beenden am Terminal; wenn keine Pause gestempelt wurde, wird die gesetzliche Pause automatisch abgezogen (ab 6 Std. 30 Min., ab 9 Std. 45 Min.), abschaltbar |
| 5 | Schichten über Mitternacht nicht sauber | Restaurants arbeiten bis 1 Uhr | Schicht zählt zum Anfangstag, Nachtstunden (20–6 Uhr) werden extra ausgewiesen |
| 6 | Chef konnte Zeiten still ändern | Bei Streit oder Prüfung ist eine änderbare Liste wertlos | Jede Änderung braucht einen Grund und steht mit „vorher → nachher“ im Protokoll; geänderte Zeiten sind markiert |
| 7 | Ohne Internet ging nichts | WLAN in Läden fällt aus | Offline-Stempeln: Buchung wird gespeichert und nachgesendet (höchstens 72 Std. alt, als „offline“ markiert) |
| 8 | Vergessenes Ausstempeln zählte endlos weiter | Eine offene Schicht ergab im Test 45 Std. an einem Tag | Nach 16 Std. zählt eine offene Schicht nicht mehr, Chef bekommt einen Hinweis und trägt das Ende mit einem Tipp nach; Mitarbeiter kann am nächsten Tag normal einstempeln |
| 9 | Feiertage nicht je Bundesland | Soll-Stunden falsch | Alle 16 Bundesländer, inkl. Buß- und Bettag (Sachsen) |
| 10 | Kein Urlaub, keine Krankheit, keine Berufsschule | Stundenkonto falsch, Azubis benachteiligt | Abwesenheiten (Urlaub, krank, Berufsschule, Sonderurlaub, unbezahlt, Überstundenabbau) mit richtiger Wirkung aufs Soll; Resturlaub pro Jahr |
| 11 | Keine Minijob-Grenze | Überschreitung kostet den Betrieb Sozialabgaben | Warnung mit Hochrechnung bis Monatsende (Grenze einstellbar: 603 € in 2026, 633 € ab 2027) |
| 12 | Kein Export | Steuerberater braucht die Zahlen | CSV „Lohn-Übersicht“ und „Alle Buchungen“ (Excel-tauglich), Stundenzettel pro Person mit Unterschriftszeilen |
| 13 | Mitarbeiter sahen ihr Konto nicht | Misstrauen, Rückfragen | Nach PIN: Heute, Stundenkonto, Monat, Resturlaub, „Meine Zeiten“ |
| 14 | Fehler konnte nur der Chef beheben | Zettelwirtschaft | „Stempeln vergessen?“ – Mitarbeiter schickt einen Antrag, Chef übernimmt ihn mit einem Tipp |
| 15 | Nur ein Standort | Bäckereien haben Filialen | Standorte; jedes Tablet gehört zu einem Standort |
| 16 | Tablet = voller Zugriff | Verlorenes Tablet wäre ein Datenleck | Tablet bekommt nur einen Terminal-Schlüssel (Link/QR), kann nur stempeln; im Chef-Bereich mit einem Tipp sperrbar |
| 17 | Bildschirm ging aus, persönliche Daten blieben offen | Am Tresen schauen Kunden mit | Bildschirm bleibt an (Wake Lock); persönliche Ansicht schließt sich nach 30 Sek. von selbst |
| 18 | Keine Warnungen | Verstöße fallen erst bei der Prüfung auf | Hinweise: über 10 Std., Pause zu kurz, Ruhezeit unter 11 Std., Ausstempeln vergessen |

## 2. Was die drei Branchen brauchen

**Bäckerei**
- Sehr früher Start (3–4 Uhr), Filialen, Wochenend-Minijobber, Azubis mit Berufsschultagen.
- Sonntagsarbeit ist normal → Sonntagsstunden werden ausgewiesen.
- Erfüllt: Standorte, Berufsschule als Abwesenheit, Minijob-Warnung, Sonntag/Feiertag-Spalten.

**Friseur**
- Kleine Teams (2–8), viel Teilzeit und Minijob, Azubis; Pausen spontan zwischen Kunden.
- Will vor allem: einfach, günstig, keine Schulung.
- Erfüllt: Ein-Tipp-Stempeln, Pause-Knopf, automatischer Pausenabzug, Stundenkonto für Teilzeit.

**Restaurant / Gastronomie**
- Gehört zu den Branchen nach § 2a Schwarzarbeitsbekämpfungsgesetz: Beginn, Ende und Dauer der Arbeitszeit **aller** Beschäftigten müssen spätestens bis zum Ende des 7. Tages aufgezeichnet und 2 Jahre aufbewahrt werden (§ 17 MiLoG). Verstöße können ein Bußgeld von bis zu 30.000 € kosten.
- Nachtschichten über Mitternacht, geteilte Dienste (mittags + abends), hohe Fluktuation.
- Ruhezeit darf in der Gastronomie auf 10 Std. verkürzt werden, wenn sie ausgeglichen wird; die App warnt bei unter 11 Std. als Hinweis.
- Steuerfreie Zuschläge (§ 3b EStG) brauchen Nacht-, Sonntags- und Feiertagsstunden getrennt → werden ausgewiesen.
- Erfüllt: mehrere Schichten pro Tag, Nachtstunden, Protokoll für die Zoll-Prüfung, schnelles Anlegen und DSGVO-Löschen.

## 3. Umfang Version 1 (fertig) und was danach kommt

**Version 1 (in diesem Ordner, getestet)**
- Terminal: Namens-Kacheln mit Status, PIN, Kommen/Pause/Gehen, Offline-Puffer, Anträge, eigene Zeiten.
- Chef: Heute-Übersicht, Monat mit Ist/Soll/Saldo/Stundenkonto/Urlaub/Krank/Nacht/Sonntag/Feiertag/Verdienst, Tagesansicht pro Person, Zeiten nachtragen und ändern mit Grund, Abwesenheiten, Anträge, Team, Standorte, Terminals mit QR-Code, Protokoll, CSV-Export, Stundenzettel.
- Sicherheit: getrennte Betriebe, gehashte PINs und Geräte-Schlüssel, Sperre, alles nur über geprüfte Datenbankfunktionen.

**Danach, nach Wichtigkeit für den Verkauf**
1. **Dienstplan** (Soll aus dem Plan statt aus Wochenstunden) – der häufigste Wunsch in der Gastro.
2. **DATEV-Export** im Format, das Steuerberater direkt einlesen (heute: CSV).
3. **Urlaubsantrag** am Terminal mit Freigabe durch den Chef.
4. **Mehrere Chef-Konten** (Schichtleitung darf nachtragen, aber nicht Löhne sehen).
5. **Mehrsprachig** (Englisch, Türkisch, Arabisch …) – Küchenteams sind oft international.
6. **Erinnerung** per E-Mail an den Chef bei vergessenem Ausstempeln.
7. **NFC-Karte oder Chip** statt PIN.
8. Zuschläge direkt in Euro, Anbindung an Kassensysteme.

Bewusst **nicht** eingebaut: Foto beim Stempeln und GPS-Ortung. Beides ist datenschutzrechtlich heikel und schreckt Mitarbeiter ab.

## 4. Recht und Datenschutz (vor dem Verkauf klären)

> Das ist keine Rechtsberatung. Vor dem ersten zahlenden Kunden AGB, Datenschutzerklärung und Auftragsverarbeitungsvertrag von einer Fachperson prüfen lassen.

- **Auftragsverarbeitungsvertrag (Art. 28 DSGVO):** Du verarbeitest Arbeitszeiten im Auftrag deiner Kunden → mit jedem Kunden einen AV-Vertrag schließen. Supabase bietet selbst einen AV-Vertrag (DPA) an.
- **Serverstandort EU:** Supabase-Projekt in Frankfurt anlegen (siehe SETUP.md).
- **Aufbewahrung und Löschen:** Arbeitszeiten mindestens 2 Jahre aufbewahren (MiLoG); ausgeschiedene Mitarbeiter danach mit „Endgültig löschen“ entfernen (vorher CSV sichern).
- **Information der Mitarbeiter (Art. 13 DSGVO):** kurzes Infoblatt, was erfasst wird und warum.
- **Betriebsrat:** Wenn es einen gibt, muss er bei der Einführung mitbestimmen (in kleinen Betrieben selten).
- **Für dich als Verkäufer:** Gewerbe anmelden; Kleinunternehmerregelung möglich (Umsatz im Vorjahr höchstens 25.000 €, im laufenden Jahr höchstens 100.000 €).

## 5. Preis und Verkauf

**Kosten für dich (Richtwerte, aktuelle Preise beim Anbieter prüfen)**
- Webseite/App-Hosting: kostenlos (GitHub Pages oder Netlify).
- Datenbank: Supabase hat einen kostenlosen Einstieg; sobald zahlende Kunden drauf sind, den bezahlten Plan nehmen (Backups, keine Pausierung). Eine Datenbank reicht für alle Kunden.
- Eigene Domain: ca. 10–15 € im Jahr.

**Preisvorschlag**
- *Einrichtung vor Ort:* 49–99 € (Tablet einrichten, Team anlegen, kurz erklären). Das ist dein größtes Verkaufsargument gegenüber großen Anbietern: **du kommst vorbei**.
- *Monatlich:* Pauschal statt pro Kopf, das verstehen kleine Läden sofort, z. B.
  - bis 5 Mitarbeiter: 15 €
  - bis 15 Mitarbeiter: 29 €
  - bis 30 Mitarbeiter: 49 €
- *Probezeit:* 30 Tage kostenlos, monatlich kündbar.
- Viele bekannte Anbieter rechnen pro Mitarbeiter und Monat ab, oft mit Mindestbetrag und Vertragslaufzeit. Vergleiche deren aktuelle Preise selbst, bevor du deine festlegst.

**So gewinnst du die ersten 10 Kunden**
1. Demo auf dem eigenen Tablet oder Handy (Demo-Modus braucht kein Internet-Konto).
2. Zu Fuß in die Läden, in ruhigen Zeiten: Bäckereien nach 10 Uhr, Friseure Montag/Dienstag vormittags, Restaurants zwischen 15 und 17 Uhr.
3. Einstiegssatz Gastro: *„Wie zeichnen Sie gerade die Arbeitszeiten auf? Bei einer Zoll-Prüfung muss das lückenlos sein. Ich zeig Ihnen in 2 Minuten, wie das am Tablet geht.“*
4. Einstiegssatz Friseur/Bäckerei: *„Schluss mit Stundenzetteln: Ihr Team tippt auf den Namen, Sie bekommen am Monatsende die fertige Liste für den Steuerberater.“*
5. **Steuerberater** in der Gegend ansprechen: Sie haben viele kleine Mandanten und hassen unleserliche Stundenzettel.
6. Kurze TikTok-Clips „So stempelt eine Bäckerei 2026“ auf deinem Kanal – du hast die Video-Werkstatt schon.
7. Nach 2 Wochen anrufen: Läuft alles? Zufriedene Kunden nach einer Empfehlung fragen (z. B. 1 Monat gratis pro geworbenem Laden).

## 6. Was noch offen ist (ehrlich)

- Der Live-Betrieb mit Supabase ist mit einer nachgebauten Verbindung getestet, die Datenbank-Logik auf einem echten Postgres mit Supabase-Rollen. Ein Test mit einem echten Supabase-Projekt steht noch aus (braucht dein Konto, siehe SETUP.md).
- Kein DATEV-Format, kein Dienstplan (siehe Abschnitt 3).
- Rechtstexte (AGB, Datenschutzerklärung, AV-Vertrag, Impressum) musst du erstellen lassen.
