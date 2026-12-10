# Stempeluhr

Zeiterfassung für kleine Betriebe. Mitarbeiter stempeln auf einem gemeinsamen Tablet mit ihrer PIN ein und aus. Der Chef sieht im Chef-Bereich Ist, Soll und Plus- oder Minusstunden.

**App:** https://claude.ai/artifact/TSc1FyqMy8Xvd3qcfeHvAL (nur für dich sichtbar, bis du sie teilst)

## Funktionen

**Stempeluhr**
- Große Namens-Kacheln, PIN-Feld, Einstempeln und Ausstempeln.
- Nach 5 falschen PINs ist 30 Sekunden Pause.

**Chef-Bereich (Chef-PIN)**
- **Monatsübersicht:** Heute, Ist, Soll, Saldo des Monats und Stundenkonto seit dem Startdatum. Gezählt wird bis gestern.
- **Tagesliste pro Person:**
  - Zeiten ändern, nachtragen und löschen. Geänderte Zeiten sind gestrichelt markiert.
  - Abwesenheit eintragen: Urlaub, Krank, Feiertag oder Überstunden-Abbau.
  - Hinweise bei zu kurzer Pause (ab 6 Std. 30 Min., ab 9 Std. 45 Min.), über 10 Std. Arbeit und vergessenem Ausstempeln.
- **Mitarbeiter:** Name, PIN, Wochenstunden, Arbeitstage, Startdatum, ausgeschieden.
- **CSV-Export pro Monat:** mit Semikolon getrennt, öffnet sich direkt in Excel.

**Speicherort:** Die Daten liegen in der Datenbank des Artifacts, also in deinem Claude-Konto. Das Tablet muss auf claude.ai angemeldet sein.

**Beispieldaten:** `beispieldaten.js` erzeugt Café Morgenrot mit Murat, Anna und Lena für November und Dezember 2026. Die PINs lauten: Chef 0000, Murat 1111, Anna 2222, Lena 3333. Im Chef-Bereich unter „Einstellungen“ lassen sie sich löschen.

## Für den Verkauf an Betriebe

Jeder Betrieb bräuchte eine eigene Datenbank und eine Anmeldung, die nicht über claude.ai läuft, zum Beispiel mit Supabase oder Firebase.
