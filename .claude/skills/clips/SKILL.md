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

## 2. Video holen
Arbeitsordner und OUTPUT ins Scratchpad legen (`CLIP_WORK`, `CLIP_OUTPUT`), Videos nie committen: das Repo ist öffentlich.
```
pip install -q -r clipmaschine/requirements.txt          # einmal pro Sitzung
```
- **YouTube-, Twitch-, Vimeo-Link:** nicht selbst herunterladen. Mit dem Opus-Connector importieren: `opusclip_get_usage`
  ansehen (etwa 1 Guthaben pro Videominute, mindestens 10), dann `opusclip_submit_project` mit `skipCurate: true`, `aspectRatio: "landscape"`,
  `enableCaption: false`, bei langen Videos mit Zeitbereich. `opusclip_list_clips`, bis `stage` COMPLETE ist, dann
  `opusclip_export_clip` und die Datei laden. Wird nur ein Bereich importiert, die Startzeit für die Zeitstempel merken.
- **Datei, Google Drive, Dropbox, Direktlink:** direkt als Quelle angeben.

## 3. Clips machen
```
python3 -m clipmaschine transkript "<Datei oder Link>" --rechte --sprache de --titel "<Titel>" --credit "@creator" --clips 5
```
`--rechte` nur setzen, wenn die Erlaubnis nach Schritt 1 klar ist. Dann `work/<Auftrag>/transcript.txt` **ganz** lesen
(`Zeile|Start-Ende*| Text`, `*` = laut) und selbst die Analyse als JSON schreiben. Aufbau: Klasse `Analysis` in
`clipmaschine/analyze.py`, Regeln für gute Momente und Texte: `SYSTEM` in derselben Datei. Streng bewerten, Hörfehler in
`korrekturen` eintragen, ein paar Momente mehr als gebraucht liefern (Reserve für die Qualitätskontrolle). Danach:
```
python3 -m clipmaschine weiter <Auftrag> --analyse analyse.json      # im Hintergrund, etwa 1-2 Minuten pro Clip
```
Ist `ANTHROPIC_API_KEY` gesetzt, geht auch alles in einem Schritt mit `run`.

**Reaction-Videos:** Die Erlaubnis des Streamers gilt nicht für fremdes Material, das er zeigt (Dokus, Spiele, andere Kanäle).
Nur Stellen nehmen, an denen die Kamera des Streamers groß im Bild ist. Bei langen Videos reicht es, diesen Teil
herauszuschneiden und nur ihn mitschreiben zu lassen; die Zeitstempel danach auf das Original umrechnen.

Von jedem Clip ein paar Bilder ansehen (Person im Bild, Untertitel richtig), bevor du ihn schickst. Messwerte und Gründe
für aussortierte Clips stehen in `clip_metadata.json`.

## 4. Abliefern
Clips mit `SendUserFile` schicken, dazu je Clip ein Codeblock mit Caption, `🎥 @creator` und Hashtags zum Kopieren.
Der Score ist eine Einschätzung, keine Garantie; das so sagen. Posten nur, wenn der Nutzer es möchte.

## 5. Opus-Clips direkt auf TikTok einplanen
Gilt für Clips, die Opus Clip selbst geschnitten hat und deren Texte in `videos/captions/<Projekt-ID>.md` stehen.
```
python3 -m clipmaschine posten <Projekt-ID>                       # zeigt nur den Plan
python3 -m clipmaschine posten <Projekt-ID> --rechte --ja         # plant alle Clips ein
```
- `--ja` erst, wenn der Nutzer in diesem Chat genau diesen Schwung freigegeben hat. Eine Freigabe gilt für alle gezeigten Clips.
  `--rechte` nur, wenn der Creator zugestimmt hat. Vorher auf TikTok nachsehen, was schon gepostet ist, und es mit `--ohne` weglassen.
- Weitere Schalter: `--credit @name`, `--nur 1-5`, `--ohne 26,27`, `--pro-tag 4`, `--sofort --abstand 2`, `--status`, `--absagen`.
- TikTok nimmt über Opus Clip höchstens 15 Posts pro Tag an. Von Hand gepostete Videos kennt das Programm nicht.
- Der Schlüssel für `api.opus.pro` liegt als Netzwerk-Geheimnis in der Umgebung, nie im Chat oder im Repo.
- Danach `videos/posts/<Projekt-ID>.json` committen und pushen, sonst weiß die nächste Sitzung nichts von den Posts.
- „eingeplant“ heißt nicht gepostet: nach dem ersten Termin mit `opusclip_list_scheduled_posts` prüfen, ob er wirklich online ist.
  Bei Status „unklar“ dort nachsehen, bevor irgendetwas noch einmal gesendet wird.

Die Weboberfläche (`python -m clipmaschine`) läuft nur auf dem Computer des Nutzers, nicht aus dieser Umgebung heraus.
