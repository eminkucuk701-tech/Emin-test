# Stempeluhr Pro

Zeiterfassung für kleine Betriebe (Friseur, Bäckerei, Restaurant): Das Team stempelt am Tablet im Laden, der Chef sieht alles am Handy oder PC.

- **Terminal (Tablet):** Name antippen → PIN → Kommen / Pause / Gehen. Funktioniert auch ohne Internet. Mitarbeiter sehen Stundenkonto, Resturlaub und ihre Zeiten und melden vergessene Stempel.
- **Chef-Bereich:** Wer ist da, Monatsübersicht mit Plus-/Minusstunden, Urlaub, Krankheit, Nacht-/Sonntags-/Feiertagsstunden, Minijob-Grenze, Zeiten nachtragen (mit Grund im Protokoll), Anträge, Team, Standorte, Tablets per QR-Code, CSV-Export für den Steuerberater, Stundenzettel.
- **Rechtlich mitgedacht:** Pausen nach ArbZG § 4, Ruhezeit, 10-Stunden-Grenze, Aufzeichnung nach § 17 MiLoG, Feiertage aller Bundesländer.

**Demo ausprobieren:** `index.html?demo=1` öffnen (oder ohne `js/config.js`-Eintrag). Demo-PINs stehen unten am Terminal, Chef-PIN in der Demo: `0000`.

| Datei | Inhalt |
|---|---|
| `KONZEPT.md` | Was am Prototyp fehlte, was die Branchen brauchen, Roadmap, Datenschutz, Preis und Verkauf |
| `SETUP.md` | Einrichtung mit Supabase und Hosting, Tablet einrichten, Tests |
| `index.html`, `css/`, `js/` | Die App (ohne Build-Schritt) |
| `js/calc.js` | Rechenkern: Pausen, Feiertage, Soll/Ist, Stundenkonto, Urlaub, Minijob |
| `js/store-local.js` | Demo-Speicher (Beispiel-Bäckerei, nur auf dem Gerät) |
| `js/store-supabase.js` | Echter Speicher über Supabase |
| `supabase/schema.sql` | Datenbank mit allen Sicherheitsregeln |
| `demo/stempeluhr-demo.html` | Alles in einer Datei, immer im Demo-Modus (mit `build_demo.py` erzeugt) |
| `tests/` | Rechenkern-, Datenbank-, Oberflächen- und Live-Pfad-Tests |
