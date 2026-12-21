---
name: clips
description: Macht aus einem langen Video (YouTube-Link, Google-Drive-/Dropbox-Link oder Datei) hochkante 30-60-Sekunden-Clips mit Untertiteln, Caption und Hashtags für TikTok und Reels. Benutzen, wenn der Nutzer einen Videolink oder ein langes Video schickt und Clips, Shorts oder "die viralsten Stellen" möchte.
---

# Clips aus einem langen Video

Antworte auf Deutsch. Der Nutzer will nur den Link schicken; alles andere machst du selbst.

## 1. Rechte
Bestätigte Creator und ihre Handles stehen in den Speichernotizen (OpusClip/TikTok-Posting). Bei einem YouTube-Link den Kanal per
`curl "https://www.youtube.com/oembed?url=<URL>&format=json"` nachsehen. Ist der Creator nicht bestätigt, einmal nach der
Erlaubnis fragen, bevor etwas gepostet wird.

## 2. Weg wählen
- **YouTube-, Twitch-, Vimeo-Link: Opus Clip.** `opusclip_submit_project` mit `videoUrl`, `clipDurationsSec: [[30,60]]`,
  `aspectRatio: "portrait"`, `sourceLang` und einem `customPrompt` (starker erster Satz, abgeschlossene Pointe, keine
  Beleidigungen). Kostet etwa 1 Guthaben pro Videominute, deshalb vorher `opusclip_get_usage` ansehen. Danach
  `opusclip_list_clips`, `opusclip_describe_clip`, `opusclip_export_clip`. YouTube-Videos nicht selbst herunterladen.
- **Datei, Google-Drive-, Dropbox- oder direkter Link, oder kein Opus-Guthaben: eigenes Werkzeug** (kostenlos), Schritt 3.

## 3. Eigenes Werkzeug
```
pip install -q -r tools/clipper/requirements.txt          # einmal pro Sitzung
python3 tools/clipper/clip.py prep "<Link oder Datei>" <Arbeitsordner> --lang de
```
Lange Videos im Hintergrund laufen lassen. Arbeitsordner ins Scratchpad legen, Videos nicht committen (das Repo ist öffentlich).

`transcript.txt` ganz lesen und die Momente selbst auswählen (`*` = auffällig laut, oft Lachen). Gut ist ein Moment, wenn er:
- im ersten Satz packt (Behauptung, Frage, Konflikt, Zahl) und ohne Vorwissen verständlich ist,
- eine Pointe oder Auflösung hat und direkt danach endet,
- 30-60 s lang ist, keine Beleidigungen oder sexuellen Sprüche enthält und sich nicht mit anderen Clips überschneidet.

Lieber 5 starke als 15 mittlere. Dann `<Arbeitsordner>/clips.json` schreiben:
```json
[{"name": "01-hook", "start": 141.0, "end": 181.2, "hook": "Kurzer Text für die ersten 3,5 s",
  "fixes": {"Beatseps": "Bizeps"}}]
```
`fixes` korrigiert falsch erkannte Wörter in den Untertiteln; Namen und Slang immer durchsehen.
```
python3 tools/clipper/clip.py render <Arbeitsordner>
```
Von jedem Clip ein paar Bilder ansehen (Gesicht im Bild, Untertitel lesbar), bevor du ihn schickst.

## 4. Abliefern
Clips mit `SendUserFile` schicken, dazu je Clip ein Codeblock zum Kopieren: Hook, Frage, `🎥 @creator`, 6-7 Hashtags.
"Am viralsten" ist eine Einschätzung, keine Garantie; das so sagen. Posten nur, wenn der Nutzer es möchte.
