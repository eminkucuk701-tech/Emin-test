# Stempelkarte

Digitale Bonuskarte für Läden, ohne App und ohne Kundendaten.

- An der Theke zeigt ein Tablet einen 4-stelligen Code, der alle 30 Sekunden wechselt.
- Der Kunde tippt ihn in seine Karte im Handy-Browser und bekommt einen Stempel.
- Jeder Code gibt pro Handy genau einen Stempel. Der vorige Code gilt noch, solange der Kunde tippt.
- Eingelöst wird ebenfalls mit dem aktuellen Code. Danach zeigt das Handy einen grünen Gutschein mit laufender Uhr, damit kein Screenshot als Gutschein durchgeht.

**Demo:** https://claude.ai/artifact/JZC9MYLHiARPWBvFHHDGPQ (nur für dich sichtbar, bis du sie teilst)

## Dateien

| Datei | Wozu |
|---|---|
| `stempelkarte.html` | Quelltext, wird auch als Demo veröffentlicht |
| `index.html` | fertige Seite zum Hosten (`python3 build.py` erzeugt sie neu) |

## Echter Einsatz

1. `index.html` unter einer eigenen Adresse veröffentlichen. Das geht zum Beispiel kostenlos mit GitHub Pages oder Netlify.
2. Die Seite ohne Zusatz öffnen, den Laden einrichten und das Plakat herunterladen.
   - Den Kunden-Link gibt es als QR-Code fürs Plakat.
   - Den Theken-Link öffnest du nur auf dem Tablet.
3. Den Theken-Link auf dem Tablet öffnen und zum Startbildschirm hinzufügen. Der Bildschirm bleibt an, solange die Seite offen ist (wo der Browser das erlaubt).

## Grenzen des Prototyps

- **Speicherort der Stempel:** Sie liegen im Browser des Kunden. Wer die Browserdaten löscht oder das Handy wechselt, verliert sie.
- **Sicherheit:** Der Code-Schlüssel steckt im Kunden-Link. Wer sich technisch auskennt, könnte Codes selbst ausrechnen. Für Kaffee-Stempel ist das in Ordnung, das Risiko ist ähnlich wie bei einem nachgekauften Papierstempel.
- **Statistik:** Es gibt keine Auswertung für den Laden, wie viele Stempel vergeben wurden.
- **Bezahlversion:** Dafür bräuchte es einen kleinen Server mit Datenbank, zum Beispiel Supabase.
