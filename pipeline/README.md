# Video-Pipeline (faceless TikTok-Erklärvideos, 100 % kostenlos)

Läuft komplett in einer Cloud-Session ohne GPU. Ein 85-s-Video rendert in ~3 Minuten (4 Kerne).

| Schritt | Befehl |
|---|---|
| 1. Stack installieren (~2 min + 3 GB Modell beim ersten Lauf) | `bash pipeline/setup.sh` |
| 2. Assets laden (Emojis, Fonts, CC0-SFX/Musik) | `bash pipeline/fetch_assets.sh` |
| 3. Skript schreiben | `videos/<nr>/script.json` (Zeilen + Keywords) |
| 4. Stimme + Whisper-Check | `/home/user/venvs/cb/bin/python pipeline/voice.py script.json OUT ref.wav --takes 3` |
| 5. Stimme zusammensetzen + Wort-Timing | `/home/user/venvs/cb/bin/python pipeline/assemble_voice.py script.json OUT WORK` |
| 6. Szenen bauen + Kontaktbogen prüfen | `python3 videos/<nr>/build.py --sheet` |
| 7. Audio mischen | `python3 build.py --mix music.wav` |
| 8. Rendern (parallel) | `python3 build.py --part i/4` für i=0..3, dann ffmpeg concat + mux |

Referenzstimme: `echo "…" \| venv/bin/python -m piper -m de_DE-thorsten-high.onnx -f ref.wav`

Regeln aus der Praxis: Zeilen, die mit D/F beginnen, umformulieren (Chatterbox verschluckt sie);
Wörter, die Whisper falsch hört, umschreiben (z. B. „Nachbarschlange“, „Zähl Menschen“);
Tempo max. 1,22×; SFX nie direkt auf Schlüsselwörter legen; jede Szene muss in < 0,3 s etwas zeigen.
