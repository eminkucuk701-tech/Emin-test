# Folge 38 – Was, wenn deine Katze dich nachts weckt?

`out/38_katze_final.mp4`: Ich-Perspektive, 9:16, 1080×1920, 30 fps, ca. 62 s, deutsche Texte **mit Sprecher** (ElevenLabs „Chris“, eleven_v3). Gleiches Format wie Folge 34–36 (Low-Poly-3D, kleine Serifenschrift mit rotem Schlüsselwort, Herzfrequenz-Anzeige, DRAMATISIERUNG-Endkarte, Loop). Neu: die Nische mit den meisten Aufrufen 2026 – ein Tier-Held (orangene Katze „Mio“) als Retter.

## Aufbau

- **Bild 0 = Vorschaubild:** 03:00 Uhr, die Katze steht auf deiner Brust und holt mit der Pfote aus. Darüber „Was, wenn deine **Katze** / dich nachts weckt?“.
- **Überraschung in Sekunde 1:** Pfotenschlag ins Gesicht, Puls springt von 64 auf 118.
- **Spannungskurve:** Mio faucht die Tür an → du riechst nichts → Rauch quillt unter der Tür durch → Rauchmelder stumm, Batterie in der Schublade → Tür heiß → Vision: Feuer schlägt herein, wenn du öffnest → Decke in den Spalt → Fenster auf, aber Mio ist weg → leuchtende Augen unter dem Bett → du ziehst sie raus und schreist „Feuer!“ → Blaulicht, Drehleiter → hinter dir glüht der Türspalt, ihr seid draußen.
- **Herzfrequenz:** 64 → 118 beim Pfotenschlag → 197 bei „Feuer!“ → 126 am Ende.
- **Ende:** Karte „DRAMATISIERUNG“ mit Fakt und Frage „Hängt bei dir ein **Rauchmelder**?“, danach wieder Bild 0 (Loop).

## Posten

**Titel (TikTok):** Was, wenn deine Katze dich nachts weckt?

**Caption:**
3 Uhr nachts. Deine Katze schlägt dir ins Gesicht. Und sie hat einen Grund … 🐈🔥
Hängt bei dir ein Rauchmelder? JA oder NEIN 👇

#waswärewenn #katze #katzenliebe #feuer #rauchmelder #pov #simulation #animation #haustier #fyp

**Angepinnter Kommentar:**
📌 Hängt bei dir ein Rauchmelder? JA oder NEIN 👇
Merk dir: Tür zu, Spalt abdichten, ans Fenster, 112. Und: Batterie heute noch prüfen. 🔋

## Fakten und Quellen

| Aussage im Video | Beleg |
|---|---|
| „Im Schlaf riecht niemand Rauch.“ | Feuerwehr Siegburg: Nachts schläft auch der Geruchssinn, Opfer bemerken die Brandgase nicht. https://siegburg.de/medien/dokumente/feuerwehr-siegburg-rauchmelder.pdf · Barmer: Gerüche wecken in der Regel nicht. https://www.barmer.de/presse/presseinformationen/newsletter-gesundheit-im-blick/koennen-uns-gerueche-wecken-1300526 |
| „Ein einziger Atemzug Brandrauch kann reichen.“ | LFV Sachsen, Brandschutzmerkblatt 30: wenige Atemzüge Brandrauch können tödlich sein. https://lfv-sachsen.de/wp-content/uploads/BSM-30-Rauchmelder-retten-Leben.pdf |
| „Wenn du jetzt öffnest … Also bleibt sie zu.“ / Decke in den Spalt / am Fenster schreien | Verraucht: im Zimmer bleiben, Tür schließen, Ritzen abdichten, am Fenster bemerkbar machen, 112. https://www.vfdb.de/media/referate/referat12/doc/FE_Verhalten_Brandfall_Nov_2019.pdf · https://www.degewo.de/fileadmin/user_upload/degewo/Service/Ratgeber/Downloads/degewo_Broschuere_Verhalten_Brandfall.pdf |
| „Rund siebzig Prozent der Brandopfer werden nachts im Schlaf überrascht.“ | Feuerwehr Aachen / Forum Brandrauchprävention (70 %, nachts zwischen 23 und 7 Uhr); BW-Innenministerium „Rauchmelder retten Leben“. https://im.baden-wuerttemberg.de/de/sicherheit/feuerwehr/tipps/rauchmelder-retten-leben |

Hinweise:
- **Handrücken an der Tür:** Klassischer Feuerwehr-Tipp. Laut KIT ist der Test aber nicht verlässlich – eine kalte Tür heißt nicht, dass dahinter kein Feuer ist. Gute Antwort für die Kommentare. https://www.ffb.kit.edu/download/KIT%20FFB%20Menzel%20Temperaturverhalten%20vorn%20Tueren%20bei%20Braenden%20in%20geschlossenen%20Raeumen%202017.pdf
- **Dramatisierung:** Zeiten sind zusammengeschnitten; dass Katzen vor Feuer warnen, kommt vor, ist aber kein Ersatz für einen Rauchmelder.

## Ton und Lizenzen

- **Sprecher:** ElevenLabs, Stimme „Chris“, Modell eleven_v3, Whisper-geprüft.
- **Neue Geräusche (Freesound, alle CC0):** Cat 2 (#476484), Cat_Twit1.wav (#262306), catHisses1.wav (#146963), Cat hissing #2 (#826834), Cat Purr (#509524), Fireplace.wav (#549208), Martinshorn (Siren) 2 (#811916), Clothes Rustling Movement 8_2 / 8_5 (#493457, #493462), Opening/closing a wooden drawer (#573162), ladderclimb2.wav (#478054), Bed creak.wav (#444389), Double Cough (#743354), room tone night ambience (#379925), Satisfying Plastic Handle Unlock (#448393), Smoke Detector Chirp 2 (#819807).
- **Aus früheren Folgen** (Freesound CC0 bzw. HyperFrames-SFX): Whooshes, Braam, Sub, Riser, Keuchen, Atem, Tinnitus, Klick, Glas, Türgriff, Metallschlag.
- **Synthetisch:** Herzschlag im BPM-Takt, Spannungs-Drone.
- **Schrift:** Crimson Pro (SIL OFL). **Grafik:** alles selbst gezeichnet (Canvas-3D, Low-Poly).

## Bauen

- Stimme: `pipeline/voice_elevenlabs.py lines script_p.json work/voice --voice iP95p4xoKVk53GoZ742B --model eleven_v3`, dann `assemble` mit `VOICE_LEAD=0.05`.
- `PYTHONPATH=../../pipeline /home/user/venvs/cb/bin/python build_hf.py` → `index.html`, Komposition, `assets/audio/mix.wav`.
- `hyperframes render -o renders/raw.mp4 -f 30 -w 4`, dann Lautheit −14 LUFS → `out/38_katze_final.mp4`, Cover Bild 0 → `out/38_katze_cover.png`.
