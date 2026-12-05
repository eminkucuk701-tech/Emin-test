# Stempeluhr Pro – Einrichtung für den echten Betrieb

Ohne diese Schritte läuft die App im **Demo-Modus**: alles funktioniert, aber die Daten bleiben nur auf dem einen Gerät.
Für echte Kunden brauchst du eine Datenbank (Supabase) und eine Internet-Adresse (Hosting). Dauer: etwa 30 Minuten.

## 1. Datenbank bei Supabase anlegen

1. Auf **supabase.com** ein Konto anlegen.
2. **New project**:
   - Name: z. B. `stempeluhr`
   - Datenbank-Passwort: lang und zufällig, im Passwort-Manager speichern
   - **Region: Central EU (Frankfurt)**. Wichtig für den Datenschutz deiner Kunden.
3. Links **SQL Editor** öffnen → **New query** → den kompletten Inhalt von `supabase/schema.sql` einfügen → **Run**.
   Es sollte „Success“ erscheinen. Die Datei kann gefahrlos erneut ausgeführt werden (z. B. nach einem Update).
4. Hinweis: Supabase zeigt bei den Tabellen evtl. „RLS enabled, no policies“. **Das ist Absicht.** Niemand darf direkt auf Tabellen zugreifen; alles läuft über geprüfte Funktionen.

## 2. Anmeldung für Chefs einstellen

1. **Authentication → Sign In / Providers → Email**: eingeschaltet lassen. „Confirm email“ eingeschaltet lassen (empfohlen).
2. **Authentication → URL Configuration**:
   - **Site URL**: die Adresse deiner App, z. B. `https://deinname.github.io/stempeluhr/`
   - **Redirect URLs**: dieselbe Adresse mit `**` am Ende hinzufügen, z. B. `https://deinname.github.io/stempeluhr/**`
     (nötig für Bestätigungs- und „Passwort vergessen“-Mails).
3. Optional: Unter **Authentication → Emails** die Texte der Mails auf Deutsch übersetzen.

## 3. App mit der Datenbank verbinden

1. In Supabase: **Project Settings → API** (bzw. **Data API**).
2. **Project URL** und den **anon / public key** kopieren.
3. In `js/config.js` eintragen:
   ```js
   window.SU_CONFIG = {
     supabaseUrl: "https://xxxx.supabase.co",
     supabaseAnonKey: "eyJ...",
   };
   ```
   Der anon key ist dafür gemacht, öffentlich in der Webseite zu stehen. Den **service_role key** dagegen **niemals** eintragen oder weitergeben.

## 4. App ins Internet stellen (Hosting)

Die App ist eine einfache Webseite ohne Server-Code. **HTTPS ist Pflicht** (sonst funktionieren Installation, Offline-Modus und „Bildschirm bleibt an“ nicht). Beide Wege sind kostenlos:

- **Netlify Drop:** auf app.netlify.com/drop den Ordner `stempeluhr-pro` hineinziehen. Fertig, du bekommst eine Adresse.
- **GitHub Pages:** den Ordner in ein eigenes Repository legen → Settings → Pages → Branch wählen.

Den Ordner `tests/`, `demo/` und die `.md`-Dateien musst du nicht mit hochladen.
Danach die Adresse in Schritt 2 (Site URL) eintragen.

## 5. Ersten Betrieb einrichten (so machst du es auch beim Kunden)

1. App-Adresse öffnen → **Chef-Bereich** → **Noch kein Konto? Jetzt registrieren** → E-Mail bestätigen → anmelden.
2. Name des Betriebs und Bundesland wählen.
3. **Team**: Mitarbeiter anlegen (Name, 4-stellige PIN, Beschäftigung, Wochenstunden, Arbeitstage, Urlaubstage, ggf. Stundenlohn und Übertrag aus der alten Liste).
4. **Einstellungen**: Standorte prüfen, Minijob-Grenze und Nachtzeit prüfen.
5. **Einstellungen → Terminals → Neues Terminal einrichten** → QR-Code mit dem Tablet scannen.
6. Auf dem Tablet:
   - Im Browser-Menü **„Zum Home-Bildschirm“** wählen, dann startet die Stempeluhr wie eine App.
   - Automatische Bildschirmsperre ausschalten oder lang stellen, Tablet ans Ladekabel.
   - Damit niemand die App verlässt: iPad **„Geführter Zugriff“**, Android **„Bildschirm anheften“**.
7. Probe-Stempeln mit einem Mitarbeiter, dann im Chef-Bereich unter **Heute** nachsehen.

**Tablet verloren?** Chef-Bereich → Einstellungen → Terminals → **Entfernen**. Das Gerät kann sofort nicht mehr stempeln.

## 6. Laufender Betrieb

- **Monatsende:** Monat → „Lohn-Übersicht (CSV)“ und ggf. „Alle Buchungen (CSV)“ an den Steuerberater.
- **Sicherung:** Zusätzlich jeden Monat die CSV-Dateien ablegen. Für zahlende Kunden einen Supabase-Plan mit automatischen Backups nehmen; kostenlose Projekte können bei längerer Inaktivität pausiert werden (Details bei Supabase prüfen).
- **Update der App:** neue Dateien hochladen; bei Änderungen an `schema.sql` die Datei erneut im SQL Editor ausführen.
- **Ausgeschiedene Mitarbeiter:** im Team auf „ausgeschieden“ setzen. Nach Ablauf der Aufbewahrungsfrist (mindestens 2 Jahre) „Endgültig löschen“.

## 7. Für Entwickler: Tests

```sh
# Rechenkern (Pausen, Feiertage, Stundenkonto, Minijob, vergessenes Ausstempeln)
TZ=Europe/Berlin node --test tests/calc.test.js

# Datenbank-Sicherheit gegen ein lokales Postgres 16 mit Supabase-Ersatzrollen
PGHOST=/pfad/zum/socket PGPORT=5432 sh tests/run_sql_test.sh

# Oberfläche (Playwright), Webserver im App-Ordner nötig
python3 -m http.server 8765 &
node tests/ui_test.js             # Demo-Modus, Desktop + Handy
node tests/live_smoke_test.js     # Live-Pfade mit nachgebauter Supabase-Verbindung

# Einzeldatei-Demo (für Präsentationen/Artifact) neu bauen
python3 build_demo.py
```
