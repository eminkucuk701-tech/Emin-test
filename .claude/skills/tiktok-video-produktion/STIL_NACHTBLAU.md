# Standard-Look „Nachtblau“ (ab Dezember 2026)

**Gilt für jede eigene Folge**, solange der Nutzer nichts anderes verlangt. Der Look stammt aus der Referenz des Nutzers („Zombie Apokalypse Tag 3 / Part 14“, Kanal animierte.storiesde). Wir zeichnen ihn selbst im Canvas-Code nach, ohne KI-Bilder (Entscheidung des Nutzers: kostenlos).

**Vorlage zum Kopieren:** `videos/26_bunker_v3`. Die Folge „100 Tage im Bunker“ in diesem Look gefiel dem Nutzer.

**Code:**
- `work/_base.js`: Figur (`kid`, `kidHead`) und Fassaden (`building`)
- `work/_bunker.js`: Set, Licht, Tür, Kevin
- `work/_render.js`: Grading, HUD, Untertitel

## Format und Länge (Pflicht)

- **Vollbild 9:16, 60–70 s, nie länger als 1:10.**
  - Längere Geschichten an Satzgrenzen kürzen, nicht schneller sprechen.
  - Behalten: Hook, die stärksten 3–4 Wendepunkte, Höhepunkt, Ende.
- **Skript:** etwa 150–175 Wörter (Chris v3 mit Tempo 1.08 ≈ 2,4–2,6 Wörter/s).
- **Ende:** Kommentar-Abstimmung, höchstens 1,5 s Standbild danach.
- **Schnitt-Regel:** Wird eine fertige Folge gekürzt, nur an Szenengrenzen schneiden, am besten genau auf einem „TAG X“-Stempel. Sonst blitzt die alte Szene 1–4 Frames lang auf. Beispiel: `out/26_bunker_v3_70s.mp4`, vier Teile, 67,9 s.

## Farbe und Licht

- **Grading über dem fertigen Szenenbild** (`grade()` in `_render.js`), in dieser Reihenfolge:
  1. `color` mit `rgba(40,66,112,0.42)`
  2. `multiply` mit `#BFCBE0`
  3. `soft-light` mit `rgba(18,28,58,.35)`
  - Infografiken bekommen nur 0.22, rote Außenszenen 0.15.
  - Ergebnis: kaltes Nachtblau, Akzente (gelbe Mütze, rotes Rad, Warnlicht) bleiben gedämpft farbig.
- **Taschenlampen als Hauptlicht** in jeder dunklen Szene (`torchBeam(x, y, Winkel, Länge, Breite, Stärke)`):
  - drei additive Kegel (weich, Kern, Mitte) mit hellem Fleck am Ziel, Lichtpunkt an der Lampe und Staub im Strahl
  - Lampe mit leichtem Zittern (Sinus) halten
  - bei Treffern zittert der Strahl mit
- **Raumlicht:**
  - Lichtkegel der Deckenlampe mit Staubteilchen
  - rotes Warnlicht nur als Akzent: kleiner Schein und rotierender Strahl, nie als Rotfilter über dem ganzen Bild
- **Dunkelheit:** `rgba(3,7,16,0.62)` statt Schwarz, damit Formen lesbar bleiben.
- **Schatten in Ecken und Kanten:** Verläufe unter der Decke, über und unter der Bodenkante.
- **Nahaufnahmen:** kaltes Seitenlicht von rechts (`rimLight`).

## Figur (Mützen-Kind)

- **Kopf:**
  - runder Kopf mit Verlauf (hell oben links, kühler Schatten rechts), dicke Kontur `#121823`
  - braune Locken unter der Mütze, seitlich Haarbüschel, drei Strähnen in der Stirn
  - von hinten: brauner Lockenkopf
- **Mütze:** Strickmütze mit Verlauf, Maschenlinien, Glanz, geripptem Bündchen und Bommel.
- **Gesicht je Stimmung:**
  - Augen mit Weiß und kleiner Pupille
  - Augenbrauen nach Stimmung (`scared`, `sad`, `shout`, `wide`, `happy`, `calm`)
  - kleine Nase
  - Mund: offen mit Zähnen und Zunge beim Schreien, kleines „o“ bei Angst
- **Schweißtropfen** bei Angst oder `sweat: 1`.
- **Ab Größe `s ≥ 2.2` (Nahaufnahme):** Hoodie statt Strichkörper, mit Faltenlinien, Kapuzenrand und Kordeln.
- **Weite Einstellungen:** Strichkörper in Konturfarbe mit weichem Bodenschatten.

## Sets und Requisiten

- **Wände:**
  - Betonblöcke mit Tonwert-Unterschieden
  - Laufspuren, Risse, Rohre mit Halterungen und Glanzlinie
  - Warnstreifen, Feuerlöscher
- **Requisiten:** immer Kontur, Verlauf und eine helle Kante oben, z. B.:
  - Dosen mit Etikett
  - durchscheinende Flaschen
  - Metallregale mit Stütze
  - Matratze mit Falten
- **Türen und Metall:**
  - verschraubter Rahmen, Rostspuren, abgenutzte Farbe
  - Handrad mit Tiefe (Schatten-Ring versetzt, Glanzbogen)
- **Außen:** Fassaden mit Fensterrahmen, Fensterbank, Mittelsprosse, Balkongeländer, Regenrinne, dazu Mond mit Schein und Bodennebel.
- **Tiere:** z. B. Kevin mit segmentiertem Panzer, Glanzlicht und Beinen mit Gelenken.

## Kamera und Dopamin (zusätzlich zu `VIRAL_PROMPT.md`)

- **Hook:** Vorblende auf den Höhepunkt (z. B. TAG 97, es klopft), Taschenlampe auf die Gefahr, Knall, Stempel. Danach VHS-Rücklauf.
- **Taktung:**
  - alle 1,5–2 s ein neuer Reiz (Schnitt, Zoom-Stoß, Stempel, Lichtwechsel)
  - alle 8–10 s ein Zeitsprung-Stempel oder eine Wendung
  - Höhepunkt bei 75–85 % (bei 65 s also etwa 50–55 s)
- **Nahaufnahmen der Figur:** mindestens alle 10–15 s eine (Angst, Schweiß). Sie tragen die Emotion wie in der Referenz.
- **Licht reagiert auf Treffer:** Lampe schwingt, Staub fällt, Taschenlampe zittert, Weißblitz.

## Bildaufbau im Hochformat (gelernt bei Folge 27)

- **Freie Fläche:** Die Infoleiste belegt oben 0–470 px, die Untertitel sitzen bei 1262 px. Gesicht und wichtige Details gehören dazwischen, kleine Dinge (z. B. Kevin) knapp darüber.
- **Kamera:** Die Kamera aus `_render.js` begrenzt den Bildausschnitt. Bei Zoom 1,0 liegt die Bildmitte (`fy`) immer zwischen 333 und 747. Für Nahaufnahmen von Brust oder Taschen deshalb Zoom 1,3–1,5 nehmen, statt `fy` weiter nach unten zu setzen.
- **Hauptfigur in dunklen Szenen:** erst Dunkelheit, dann die Figur scharf darüber zeichnen, dann Taschenlampen-Licht. Sonst wird z. B. eine Gasmaske zu einem grauen Fleck.
- **Bausteine aus Folge 27** (`videos/27_bunker_tag101/work/_scenes.js`):
  - Figuren und Gegenstände: `masker()` (Gasmaske), `bottle()`, `glove()`, `boot()` (Fußspur), `chair()`
  - Effekte: `glare()` (Lampe in die Kamera), `ashFall()`, `fog()`, `ashBlur()`
  - Figur: Gesicht `squint` (geblendet) und Arm `torch` in `_base.js`

## Gelernt bei Folge 28 (`videos/28_bunker_b`)

- **Held-Objekt sichtbar machen** (z. B. die Bodenluke): erst normal zeichnen, dann `lighting()`, dann dasselbe Objekt noch einmal mit `globalAlpha` ≈ 0,6 in seinem Umriss (`clip`) darüber zeichnen. Es wirkt dann wie von der Taschenlampe angestrahlt und hebt sich vom dunklen Boden ab.
- **Kleine Figuren (Kevin) immer nach `lighting()` zeichnen**, sonst werden sie zu durchsichtigen Schemen. Muss Kevin hinter etwas verschwinden (Regal), den zweiten Durchgang per `clip` auf den freien Bereich begrenzen.
- **Dinge auf dem Boden** (Bodenhöhe y ≈ 900–930 im Filmraum) landen bei Zoom 1,0 knapp über den Untertiteln. Deshalb Zoom ≥ 1,1 und `fy` 800–850 nehmen. Erlaubt ist `fy` bis `1600 − 853 / Zoom`.
- **Großes Wort und Kopf der Figur** liegen beide bei y ≈ 600. Wenn sie sich überdecken, das große Wort auf y 1440 setzen (unter die Untertitel).
- **Nichts im Hook verraten:** Die Aufschrift der Luke („NOTBRUNNEN“) ist in der Vorblende verstaubt und wird erst in der Enthüllungs-Szene sichtbar (`lit`).
- **Bausteine** in `work/_scenes28.js`:
  - `hatchTop()` und `hatchBelow()`: Bodenluke von oben, Licht von unten durch die Lüftungslöcher
  - `fCount()`: Countdown-Tafel; in der Infoleiste läuft „OHNE WASSER hh:mm:ss“ mit (`TIMER`, `TWIN`)
  - `fMap()`: Deutschland-Umriss mit Punkten und Zähler
  - `fValve()`: Rohr, Handrad, Flasche füllt sich
  - Kevin mit Sonnenbrille: `roach(..., { shades: true })`
- **Übergang in den nächsten Teil (Wunsch des Nutzers):** Teil 2 beginnt mit dem Schlussbild von Teil 1 und mit dem Satz, mit dem Teil 1 aufgehört hat.
  - Darüber steht die Plakette „ENDE VON TEIL 1“. Bei der Wahl wechselt sie auf „JETZT BEGINNT TEIL 2“ (`p1chip()`).
  - Die gewählte Tür leuchtet mit Haken, die andere wird dunkel (`fP1End()`).
  - Die Kamera taucht in die Tür ein: `moves` in der Szene, mit Zoom-Unschärfe um `CUT1`.
  - Danach Tür-Knall, Stempel „TEIL 2“, und erst dann blendet die Infoleiste ein (`HUDIN`).
  - Die Vorblende auf den Höhepunkt kommt direkt danach („Vier Tage später klopft es.“).
- **Morse-Zeile** · · · — — — · · · im Takt der Schläge: `morse()` in `_render.js`.
- **Stimme aus einem Rohr oder Schacht:** `pipe_voice()` in `build_hf.py` (Bandpass, Kamm-Resonanz, kurze Echos).

## Cover

- Erstes Bild im Video = gestaltetes Cover. Beim persönlichen TikTok-Konto ist das erste Bild das Profil-Cover.
- Cover-Vorlage: `branding/tools/make_covers.py`
  - oben das Bild
  - darunter Plakette und zwei riesige Zeilen
  - alles im 3:4-Ausschnitt y 240–1680
- **Hintergrund:** ein sauberes Szenenbild ohne Infoleiste und Untertitel (Skript `branding/tools/clean26.js`: lädt `compositions/world.html` und ruft `film(t)` direkt auf).
