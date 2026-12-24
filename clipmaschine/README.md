# Clip-Maschine

Link einfügen, fertige TikTok-Clips bekommen: 30 bis 60 Sekunden, 1080 x 1920, Wort-für-Wort-Untertitel, Kamera folgt dem
Sprecher, mit Caption, Hashtags, Cover und Bewertung.

## Installieren (einmal, auf deinem Computer)

1. **Python 3.10 oder neuer** installieren: https://www.python.org/downloads/ (Windows: Haken bei „Add to PATH“).
2. **ffmpeg** installieren. Es muss `libass` enthalten; die üblichen Pakete haben das.
   - Windows: `winget install Gyan.FFmpeg`
   - Mac: `brew install ffmpeg`
   - Linux: `sudo apt install ffmpeg`
3. Dieses Projekt herunterladen und im Projektordner ein Terminal öffnen:
   ```
   python -m venv .venv
   .venv\Scripts\activate          # Mac/Linux: source .venv/bin/activate
   pip install -r clipmaschine/requirements.txt
   ```
4. `.env.example` als `.env` kopieren und die Schlüssel eintragen:

| Schlüssel | Wofür | Ohne ihn |
|---|---|---|
| `ANTHROPIC_API_KEY` | Claude liest das ganze Video, bewertet die Momente und schreibt die Captions | nur eine einfache Basis-Auswahl nach Lautstärke und Schlagwörtern |
| `OPUS_API_KEY` | holt YouTube-, Twitch- und Vimeo-Links | Dateien, Google Drive, Dropbox und direkte Links gehen trotzdem |

Statt des Claude-Schlüssels geht auch die Anmeldung im Browser:
`ant auth login   # or set ANTHROPIC_API_KEY, ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart`.
Beide Dienste kosten Geld bzw. Guthaben: Opus etwa 1 Credit pro Videominute, Claude je nach Videolänge. Das voreingestellte
Claude-Modell setzt 30 Tage Datenspeicherung bei Anthropic voraus.

## Starten

```
python -m clipmaschine
```
Der Browser öffnet http://127.0.0.1:8787. Link einfügen, Rechte bestätigen, auf **VIDEO ANALYSIEREN & CLIPS ERSTELLEN**
klicken. Beim ersten Start lädt Whisper sein Sprachmodell (etwa 1,6 GB). Ohne Grafikkarte dauert ein 10-Minuten-Video mit
3 Clips ungefähr 6 bis 8 Minuten.

Ohne Browser: `python -m clipmaschine run "LINK" --rechte --credit "@name" --clips 5`, prüfen mit `python -m clipmaschine check`.
Mit `--abschnitt 5:00-15:00` wird nur ein Teil verarbeitet, das spart Guthaben.

## Ergebnis

```
OUTPUT/<Video>/
  clip_01.mp4 …          bester Clip zuerst
  captions.txt           zum Kopieren
  clip_metadata.json     Bewertung, Zeitstempel, Qualitätswerte, Rangliste aller Momente
  thumbnail_covers/      Cover mit Titel
```

## So arbeitet sie

| Schritt | Datei |
|---|---|
| Video holen (YouTube über die Opus-API, nie selbst von YouTube heruntergeladen) | `ingest.py` |
| Jedes Wort mit Zeitstempel (Whisper) | `transcribe.py` |
| Ganzes Video auswerten, 7 Kriterien, Rangliste, keine Überschneidungen | `analyze.py` |
| Satzgrenzen, Pausen und „äh“ entfernen | `cut.py` |
| Gesichter verfolgen und erkennen, wer spricht (LR-ASD) | `faces.py` |
| Ausschnitt, Split-Screen, ruhige Zooms | `reframe.py` |
| Untertitel, die Gesichtern ausweichen | `subtitles.py` |
| Rauschen, Stimme, -14 LUFS | `audio.py` |
| 11 Prüfungen, bis zu 3 Versuche, sonst aussortiert | `quality.py`, `pipeline.py` |

Bricht etwas ab, bleibt der Zwischenstand in `work/` und **Fortsetzen** macht dort weiter, ohne noch einmal Guthaben zu
kosten. `work/` darfst du löschen, wenn du die Clips hast.

## Grenzen

- Der Score ist eine interne Einschätzung, keine Vorhersage der Reichweite.
- Nur Videos verarbeiten, für die du die Rechte oder die Erlaubnis hast.
- Slang und Namen versteht Whisper manchmal falsch. Claude korrigiert eindeutige Fehler; Untertitel vor dem Posten ansehen.
- Dreht sich jemand weg oder verdeckt den Mund, kann die Sprechererkennung danebenliegen.

Tests: `pip install pytest httpx` und `python -m pytest tests`. Lizenzen der Modelle und der Schrift: `assets/HERKUNFT.md`.

## Opus-Clips direkt auf TikTok einplanen
Für Clips, die Opus Clip geschnitten hat. Captions und Hashtags stehen in `videos/captions/<Projekt-ID>.md`.
```
python -m clipmaschine posten P3122400BZ0X                  # zeigt nur den Plan
python -m clipmaschine posten P3122400BZ0X --rechte --ja    # plant alle gezeigten Clips ein
python -m clipmaschine posten P3122400BZ0X --absagen        # sagt alle offenen Posts wieder ab
```
Das nutzt die offizielle Opus-Clip-API mit deinem `OPUS_API_KEY` (Tarif Pro, Max oder Business). TikTok muss in Opus Clip
verbunden sein. Standard sind 4 Posts am Tag um 10, 12, 16 und 18 Uhr, möglich sind höchstens 15. Jeder Clip geht nur einmal raus.
