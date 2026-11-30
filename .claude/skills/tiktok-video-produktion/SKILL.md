---
name: tiktok-video-produktion
description: Produziert fertige deutsche faceless TikTok-Videos (9:16, 60–90 s) für den Kanal „Alltag Simuliert“ mit ElevenLabs-Stimme, HyperFrames-Canvas-Animation, echten NASA/ESO-Bildern, dichtem CC0-Sounddesign, Untertiteln, Cover und Posttext. Verwenden, wenn eine neue Folge, ein „Was passiert, wenn …“-Video, eine Simulation oder eine Neuvertonung gewünscht ist.
---

# TikTok-Video-Produktion (Alltag Simuliert)

Beispiele zum Kopieren: `videos/03_kaefer` (Zähler + Zoom-Welt), `videos/04_stromausfall` (echte Fotos, 18 Szenen, 75 SFX), `videos/05_insekten` (51 s, echte Fotos + freigestellte Insekten, Zerfall-Effekt, Karten, 96 SFX), `videos/06_herz` (Format „Bau dir ein …“ nach Nutzer-Referenz: Aber/Also-Schritte, komplett gezeichnetes Glanz-3D-Herz, Bauplan-Fortschrittsbalken, EKG, Herzschlag-Spur sample-genau per numpy in `build_hf.py` gemischt, Teaser-Bild am Anfang), `videos/07_auge` (heller Studio-Look, echte Fotos mit live animierter Pupille), `videos/08_hitze` (Format „Überlebensgeschichte“ nach Nutzer-Referenz „minus 100 Grad“: flache Vektor-Szenen mit Figuren, Temperatur-Zähler oben, Warn-Tag, Kapitel-Karte, Nachbar macht den Fehler, Info-Karten, goldene Schritt-Kärtchen, Gebäude-Querschnitt, Cliffhanger + „Teil 2?“; Hitzeflimmern per Streifen-Versatz beim Compositing; Untertitel in League Gothic, Großbuchstaben, Schlüsselwörter je Bedeutung orange/rot/cyan über `red`/`cool` im Skript; Cover per `build_hf.py --cover`), `videos/09_wach` (Format „Zeitsprung“ nach Nutzer-Referenz „1000 Jahre verschlafen“: „Stell dir vor … Klingt praktisch, oder? … Na gut, einen Haken gibt es doch“, Chips oben links Tag / rechts „WACH: x STUNDEN“, Zeitsprung-Karten, Haustier als Running Gag, „Teil 2“-Ende; Zeichen-Helfer liegen in `lib.js`, Szenen in `scenes.js`), `videos/10_baer` (Format „Parabel“ nach Nutzer-Referenz „Schlange und Säge“: Tier verletzt sich winzig an einem Werkzeug, hält es für einen Angriff, macht es durch seine Reaktion schlimmer; Cold Open mitten im Höhepunkt + Freeze-Frame + VHS-Rücklauf, Puls-Anzeige oben mit Rot-Vignette ab 140 BPM, Comic-Wörter, Vergleich „kleiner Kratzer / große Reaktion“, Alltagsbeispiel, Batterien, Teilen-Pfeil)., `videos/11_moon` (englische Folge nach Nutzer-Referenz „What if it rained for a thousand years?“: feste Kamera, Zeitzähler mit Messzeile, Tageskarten; Stimme ElevenLabs „Brian“ `nPczCjzI2devNBz1zQrb` mit `VOICE_LANG=en` für TTS-Hinweis und Whisper-Prüfung; Zahlen im TTS-Text als Ziffern schreiben, dann zeigen die Untertitel sie direkt), `videos/12_politicians` (englisch, „realistisch“ nach Nutzerwunsch: nur echte Fotos als Kacheln-Zerfall/Ken-Burns-Platten 1215×2160 aus `prep_assets.py`, News-HUD mit LIVE/BREAKING-Laufband + Zeitchip DAY/WEEK/MONTH, Stempel auf Schlüsselwörtern, Zähler, Geldregen-Freeze, Spotlight, Icon-Reihe, rückwärts zusammengesetztes Parlament + Konfetti, BETTER/WORSE-Abstimmung am Ende), `videos/13_nfl` (gleiches Format „What if the NFL disappeared?“: Football fliegt in die Kamera, Glasriss bleibt als Bildschirm-Overlay bis zum Kachel-Zerfall, 32 Stadion-Icons gehen aus, Röhren-TV-Abschalten, Top-100-Raster, Testbild „NO SIGNAL“, VHS-Look für Rückblenden, Sepia-Film mit Kratzern für 1920), `videos/14_flut` (deutsche Überlebensgeschichte im Zeichentrick nach Nutzer-Referenz, v2: selbst erzeugter Notfall-Warnton 853+960 Hz, Alarm-Pause ohne Stimme, Autocrash als Cold Open), `videos/15_hunde` (absurde „Also … Aber …“-Eskalation mit Kosten-Zähler im Low-Poly-3D-Look: eigene Canvas-3D-Engine in `work/_engine.js` mit Perspektive, Flat-Shading, Schatten und Near-Clipping, weil WebGL beim Rendern fehlt; Ein-Wort-Untertitel in Montserrat; v2 nach Nutzer-Feedback „nichts soll ineinander gehen“: lange Körper per `boxSeg`/`wallGrid` in ≈ 1 m-Stücke zerlegen, damit die Tiefensortierung neben kleinen Figuren stimmt; Fenster/Türen mit `zs`-Bias vor die Wand legen; Figuren mit ≥ 1 m Abstand zu Zaun, Auto und Wand platzieren; Menschenmengen/Schlangen auf der Straße halten, nicht auf leerer Wiese)

## 0. Setup (neue Session)
1. `bash pipeline/setup.sh` (uv-venv `/home/user/venvs/cb` mit faster-whisper, pycairo, HyperFrames-CLI + Plugin).
2. ElevenLabs-Key liegt als Network Secret für `api.elevenlabs.io` (Header `xi-api-key`) in der Default-Umgebung. Test: `/home/user/venvs/cb/bin/python pipeline/voice_elevenlabs.py sample ...`. Der Key ist auf Text-to-Speech beschränkt (keine Stimmen-Suche, kein Guthaben-Abruf).
3. HyperFrames-CLI immer über `node /root/.claude/skills/hyperframes/scripts/plugin-cli.mjs <cmd>` im Projektordner.

## 1. Thema und Skript
- Format, das hält: einfache Regel, die eskaliert, laufender Zähler, alle 2–4 s ein neues Bild, offene Schleife im Hook, echter Wissenschafts-Twist, Share-CTA, Loop-Ende (letzter Satz führt zum ersten Bild).
- 200–250 Wörter für 75–90 s, 120–135 Wörter für 45–55 s (der Nutzer wünscht inzwischen auch kurze, extrem dichte Folgen), Sätze ≤ 12 Wörter, Zahlen ausgeschrieben (Untertitel zeigen Ziffern automatisch). Jede Zahl nachrechnen, jeden Fakt per Websuche prüfen; Schwaches mit „sollen“ markieren oder streichen.
- `videos/<nr>_<thema>/script.json`: Zeilen mit `id`, `text`, `keys` (gelbe Wörter), optional `show` (Anzeigetext), `gap`.

### Hook und Bindung (recherchiert und erprobt, Folge 6 v2)
- Bild 0 = Thumbnail: das fertige Ergebnis in Bewegung + großer Titel im Bild (viele schauen ohne Ton). Nie schwarz, nie leer.
- Satz 1 = Versprechen + offene Schleife, z. B. „Bau ein Herz in unter einer Minute. Und achte auf Teil sechs.“ Die Schleife wird erst spät aufgelöst (Teil 6 = Herzinfarkt).
- Sichtbarer Fortschritt: Countdown-Stoppuhr + Prozentbalken + „TEIL n/8“, jede neue Stufe mit „+x %“-Blitz und Pop.
- Alle 1–3 s etwas Neues: Kamerafahrten zwischen Einstellungen (0,4 s, stark abbremsend, Bewegungsunschärfe auf der Weltebene), Zoom-Impuls (+4,5 %) auf jedem gelben Schlüsselwort, Herzschlag-/Takt-Ringe, kurze Mini-Dramen (Stillstand → Neustart, Alarm).
- Explosionszeichnung/„Teile fliegen auseinander“ als Musterbruch im Hook, danach Aufbau von null.
- Loop: letztes Bild ≈ erstes Bild (fertiges Objekt), kein Abblenden ins Schwarz.

### Wow-Paket (Folge 9 v2, nach Nutzer-Feedback „viel spannender, mehr Effekte, Wow-Effekt“)
- Cold Open: Bild 0 = extremes Detail (z. B. blutunterlaufenes Auge) + Zähler, der in 1,5 s hochrast; dann 4 Schnitte à 0,29 s aus den stärksten späteren Momenten (Szene-Funktionen mit Fremd-Zeit aufrufen), jeder mit Blitz + RGB-Split + Swish/Impact.
- Satz 2 = offene Frage („Und warte, bis du siehst, was am dritten Tag passiert“) mit Teaser-Bild, dann VHS-Rücklauf zum Anfang der Geschichte.
- RGB-Split im Canvas: Bild in zwei Offscreen-Canvases kopieren, mit Rot bzw. Cyan multiplizieren, auf Schwarz mit `lighter` versetzt zusammensetzen; bei starkem Glitch ein paar horizontale Streifen versetzen. Nur in Glitch-Fenstern (Schnitte, Schlagwörter) rechnen.
- Weitere Bausteine: Zoom-Impuls (+5 %) auf jedem Schlüsselwort, Schockwellen-Ring + Funken auf Zeitsprung-Karten, Lichtschliere bei jedem Schnitt, ein „Akku“-Balken, der über das Video leerläuft (und beim Happy End auflädt), Herzschlag-Vignette in dunklen Szenen, Untertitel mit Wort-Pop (Skalierung 1.1, Spaltenabstand 30 px, sonst überlappen die Wörter).

### Format „Realistisch mit echten Fotos“ (Folge 12)
- Jede Einstellung ein echtes Foto (PD/CC0/CC BY) als Hochformat-Platte mit Fokuspunkt + Zoom aus `prep_assets.py`; Schnitt alle 1–2,5 s, harte Schnitte mit 0,1 s Unschärfe, Freeze + Entsättigung auf „Twist“.
- Verschwinden = Foto in 18×32 Kacheln zerfallen lassen über dem „leeren“ Foto (gleicher Ort voll/leer suchen, z. B. Plenarsaal); Pointe = dieselben Kacheln rückwärts.
- Bei politischen Themen keine erkennbaren echten Politiker ins Bild, keine Partei; Fakten (Zahlen, Jahreszahlen) vorher per Websuche prüfen und in POST.md mit Quellen ablegen. Keine erfundenen Zahlen in Zählern: lieber rollende Ziffern, die auf einem Wort („MILLIONS“) landen.
- Overlays nie mit `destination-out` auf die Welt-Canvas: das stanzt Löcher, durch die alte Frames durchscheinen. Abdunkeln immer per Verlauf von transparent nach dunkel; die Haupt-Canvas vor `drawImage(WC)` deckend füllen.
- Weitere erprobte Überraschungen (Folge 13): Objekt fliegt in die Kamera und „zerbricht das Display“ (Riss als Overlay im Bildschirmraum, bleibt über den Schnitt), CRT-Abschalten (Bild kollabiert zur Linie, dann zum Punkt), Testbild mit Rauschen für „nichts zu sehen“, Zähler-Boxen für jede Zahl im Sprechertext. Moderne Schriftzüge in Retro-Rückblenden im Foto übermalen (prep_assets.py), sonst passt die Jahreszahl nicht.
- Commons-Downloads: Originale unter 1920 px über die 1280er-Vorschau laden (openverse.py macht das jetzt), sonst hängt der Download an 429-Sperren.
- Bürger-Abstimmung zeigen: Glarner Landsgemeinde (Commons, CC BY 2.0, Kanton Glarus/Samuel Trümpy) – grüne Stimmkarten in der Luft.

### Format „Überlebensgeschichte“ (Folge 8)
- Ablauf in 60 s: extremes „Wenn …, dann tu bloß nicht X“ (0–4 s) → drei krasse Physik-Folgen (4–9 s) → „Das ist die Geschichte von … die überlebte, weil sie eine Sache nicht tat“ (offene Frage) → Kapitel-Karte (1 s Stille + Impact) → Eskalation mit Uhrzeit/Zähler → Nebenfigur macht den Fehler (Info-Karten mit Zahlen) → Regel/Erklärung → Auflösung der offenen Frage → Schritt 1–3 → „Das Schlimmste schien überstanden. Doch …“ → Cliffhanger → „Soll ich Teil 2 machen?“.
- 170–180 Wörter, Tempo 1.12 ergeben ≈ 59 s. Lange Referenzvideos (4–5 min) auf die Kernbeats kürzen, nicht nur schneller sprechen.

## 2. Stimme (ElevenLabs „Alexander – Deep TV Narrator“)
- `voice_elevenlabs.py lines script.json OUT --voice kkJxCnlRCckmfFvzDW5Q --speed 1.15 --stability 0.4 --style 0.35 --takes 2 --min-sim 0.8` (Whisper-Check pro Zeile; niedrige Werte durch Ziffern sind normal).
- `voice_elevenlabs.py assemble script.json OUT WORK --tempo 1.05..1.1` → `voice.wav` + `timeline.json` mit Wortzeiten aus der ElevenLabs-Ausrichtung. Ziel 75–90 s; zu lang → Zeilen streichen, nicht Tempo > 1.12.
- Alternativen getestet: Christian Plasa (`nsFsExJHz4xV1sOX6Kdn`, tief und klar), Ben (`aTTiK3YzK3dXETpuDE2h`, locker).

## 3. Bild (HyperFrames + eine Canvas-Welt)
- Struktur: `world.js` (alle Szenen als Funktion von t), `build_hf.py` schreibt `compositions/world.html` (Konstanten K, Szenenliste, Zähler-Keyframes injiziert), `compositions/captions.html`, `index.html` mit Audio-Spuren.
- Canvas über GSAP-Tween-`onUpdate` rendern; Timeline erst registrieren, wenn Bilder und Fonts geladen sind. Zufall nur über die Integer-Hash-Funktion `rnd()` (Math.imul) – die alte Gleitkomma-Hash-Variante liefert bei großen Zahlen immer 1.
- Echte Bilder: NASA Image API (`images-api.nasa.gov`, Assets per `curl -L`), ESO (CC BY 4.0), Wikimedia Commons (`pipeline/commons.py` → Kontaktbogen, nur PD/CC0/CC BY) und Openverse (`pipeline/openverse.py`). Download mit `openverse.py get … --width 1920|3840` holt Commons-Thumbnails über die imageinfo-API (Originale werden gedrosselt); Credits landen in `credits.json`. USGS-Bee-Lab-Makros (gemeinfrei) sind ideale Insekten-Freisteller. Für „Lichter gehen aus“: Lichtmaske per PIL abtrennen (`*_dark.jpg` + `*_lights.webp`), Welle per `destination-out`-Verlauf, Flackern deterministisch. eoimages.gsfc.nasa.gov, Pixabay, Pexels sind hier nicht erreichbar.
- Freisteller: `plugin-cli.mjs remove-background in.jpg -o out.png` (einmalig `npm install onnxruntime-node@1.21.1 --onnxruntime-node-install-cuda=skip --prefix ~/.cache/hyperframes/optional/onnxruntime-node@1.21.1`). Für Insekten im Foto: Farbmaske + Pull-Push-Füllung → `*_plate.jpg` + `*_bug.webp` (`videos/05_insekten/prep_assets.py`); im Canvas zerfällt der Bug per Schwellwert-Rauschfeld mit Glutkante + Staubpartikeln (`drawDissolve`).
- Schwere Vorberechnung im Canvas: `window.__hf.buildReady["world"] = Promise` setzen und nach dem Registrieren der Timeline auflösen – sonst zeigen parallele Render-Worker manchmal das erste Bild statt des gewünschten Zeitpunkts.
- Props: Microsoft Fluent Emoji (Color-SVG gestochen scharf, 3D-PNG für Icons).
- Retention-Werkzeuge: Zeitstempel-Karten mit RGB-Split, Zoom-Punch + Dip auf jedem Schnitt, Wackeln auf Einschlägen, Filmkorn + Vignette, laufender HUD-Zähler oben (y 300–370).
- Layout: Text im Safe-Bereich y 288–1248, x 120–888 (unter y 840 nur bis 780). Untertitel-Box 136–764 / 1046–1234, lange Wörter verkleinern die Schrift automatisch. Nichts Wichtiges unter dem HUD.

## 4. Ton
- **Stimme zuerst.** Alles außer der Stimme in EINE Bed-Datei mischen (`pipeline/mixbed.py`): Ducking per Stimm-Hüllkurve (Musik ≈ −8 dB, Effekte ≈ −4 dB) + Dialogschutz-Limiter (Bed mindestens 12 dB unter der Stimme, 60 ms Vorschau). Messen: `speech_gap_report` → Median ≥ 15 dB, 5. Perzentil ≥ 8 dB. Stimme mit Präsenz-EQ (+2,5 dB bei 3 kHz). Folge 6 v1 hatte im Hook nur 3–4 dB Abstand – der Nutzer hörte die Stimme „übertönt“.
- Keine breitbandigen Effekte (Woosh, Glitch, Splash) auf den ersten Wörtern oder auf Schlüsselwörtern; tiefe Bässe dürfen unter Wörtern liegen. `build_hf.py` druckt Überlappungen als Hinweis.
- Musik leise (Drone 0.13 + Puls 0.07), Stimme 1.0. Pro sichtbarer Aktion ein Effekt (Freesound CC0 über `pipeline/freesound.py`, HyperFrames-SFX). Effekte nie auf Schlüsselwörter, Zeitstempel = Impact + Glitch, Stille + Grillen für Nacht.
- Nach dem Render Lautheit auf −14 LUFS: zweistufiges ffmpeg-`loudnorm`, Video kopieren; danach mit CRF 21 neu kodieren (Filmkorn bläht die Datei sonst auf 90 MB auf).

## 5. Qualitätskontrolle (Pflicht)
1. `check --json`: 0 Fehler. 2. `snapshot --at …` alle 2–3 s ansehen, Fehler beheben, erneut ansehen. 3. Nach dem Render: 0,5-fps-Kontaktbogen und Whisper-Transkript des fertigen Mixes (Stimme muss trotz SFX komplett verständlich sein).

## 6. Lieferung
- `out/<nr>_<thema>_final.mp4`, `out/<nr>_<thema>_cover.png` (Frame ohne Untertitel per `data-hidden` am Captions-Host, Titel mit pycairo-`engine.py` darüber), `videos/<nr>/POST.md` (Caption, Hashtags, Pin-Kommentar, Fakten mit Quellen, Lizenzen). Commit + Push auf den Arbeits-Branch.
