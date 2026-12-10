# Folge 16 – „What if no baby was ever born again?“

**Datei:** `out/16_storch_final.mp4` (1080×1920, 30 fps, ≈ 61 s, −14 LUFS) · **Cover:** `out/16_storch_cover.png`

## Was vom Referenzvideo übernommen wurde

Vorlage ist das Referenzvideo des Nutzers „What if no human ever died?“ (61 s, englisch). Übernommen wurden:

- **Ton:** keine Sprecherstimme, nur Text auf dem Bild, ruhige Ambient-Musik und Geräusche.
- **Look:** weiche Low-Poly-3D-Welt in Pastell mit Klötzchen-Figuren und langsamen Kamerafahrten.
- **Schrift:** Titel in Serifenschrift oben; Untertitel kursiv in der Serifenschrift, unten mittig.
- **Zähler links:**
  - Zeile 1: „BIRTHS TODAY“ / „PEOPLE ON EARTH“
  - Zeile 2: große Zahl
  - Zeile 3: kleine Zeile wie „YEAR 10 · BIRTHS: 0“
- **Aufbau:**
  1. Krankenhaus
  2. „Not that day. Not ever.“
  3. Abblende
  4. Year 10, die Straße
  5. Year 50, das Familientreffen an der langen Tafel unter Lichterketten
  6. Year 80, die Stadt
  7. Year 100, Zimmer mit Fenster
  8. Brief aus der Ich-Perspektive mit Pointe
- **Sounddesign in derselben Art:**
  - Ambient-Pad
  - weiche Glocke bei jedem Szenenwechsel
  - tiefe Schläge bei den großen Momenten
  - Herzmonitor-Pieptöne im Krankenhaus
  - Atmosphäre je Szene

Die Tonspur der Referenz wurde **nicht** kopiert. Musik, Glocken, Schläge, Pieptöne, Uhr, Schaukel-Quietschen, Papier und Flügelschläge sind in `build_hf.py` selbst synthetisiert.

## Neues Thema (gespiegelt)

Statt „niemand stirbt mehr“ heißt es jetzt „niemand wird mehr geboren“:

1. **23:59 Uhr:** Ein Baby wird geboren – „It's you.“ Danach kommt keins mehr.
2. **Year 10:**
   - Schulen schließen („CLOSED“).
   - Die Schaukeln sind leer.
   - Du bist der jüngste Mensch der Welt.
3. **Year 50:** Familientreffen mit 4 Leuten an einer riesigen leeren Tafel. Du sitzt mit 50 immer noch am Kindertisch.
4. **Year 80:**
   - Wald holt die Städte zurück.
   - Hirsche stehen auf der Straße.
   - Ein Kinderwagen ist zugewachsen.
5. **Year 100:** Du findest einen alten Brief: „Day 1. Sorry I'm late. Took a wrong turn. I'll be back with all of them. — S.“
6. **Pointe:** „The stork just took a wrong turn.“ Ein Storch mit Bündel fliegt am Fenster vorbei, der Zähler springt auf „BIRTHS TODAY 1“.

**Zahlen** (grobe Schätzung auf Basis der heutigen Altersstruktur, Comedy-Gedankenexperiment):

- heute: 8,1 Mrd.
- Year 10: ≈ 7,4 Mrd.
- Year 50: ≈ 3,7 Mrd.
- Year 80: ≈ 0,9 Mrd.
- Year 100: ≈ 21 Mio.

Die Zahl „Births today 384 912 …“ am Anfang ist ein Richtwert (weltweit ca. 130–135 Mio. Geburten pro Jahr, also ≈ 365 000 pro Tag).

## Caption (kopieren)

What if no baby was ever born again? 👶 Wait for the letter at the end ✉️🕊️

#whatif #simulation #storytime #future #babies #mindblown #fyp #foryou #viral

## Angepinnter Kommentar

What would YOU do as the youngest person on Earth? 👇 Next: „What if everyone stopped aging at 25?“

## Einstellungen

- Titelbild: `16_storch_cover.png`
- Kein KI-Stimmen-Label nötig, weil es keine Stimme gibt. Für die animierte Grafik das Label „AI-generated“ setzen, wenn du es bei den anderen Folgen auch setzt.
- Das Video ist ruhig und emotional (61 s). Es funktioniert am besten abends, 19–22 Uhr.

## Lizenzen

- **Grafik:** komplett selbst erzeugt (Canvas-3D), im Stil der Referenz.
- **Schriften:**
  - Crimson Pro (Google Fonts, SIL OFL 1.1, Lizenztext in `assets/fonts/OFL.txt`)
  - Inter (OFL)
- **Musik und die meisten Effekte:** selbst synthetisiert (numpy/scipy in `build_hf.py`).
- **Atmosphären** (Freesound, alle CC0):
  - „Ambiance_Wind_Forest_Trees_Loop_02“ (Nox_Sound)
  - Wind, Stadt, Vögel, Grillen und Wiese aus früheren Folgen (Freesound CC0)
- **Render:** HyperFrames.
