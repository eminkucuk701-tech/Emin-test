# REVIEW – Folge 2

## Kreative Entscheidungen
- Storyline A „Das Haus im Querschnitt“ gebaut (Objekt ist die Erklärung, Kamerafahrt durch eine Welt). Nicht gebaut: B „Zwei Büros, ein Streit“ (Splitscreen Gamow/Stern) und C „Die Rundstrecke“ (reine Typo-Welt).
- Neue Welt statt Folge-1-Look: Tageslicht-Querschnitt statt dunklem Navy-Grund; Serien-Wiedererkennung über gelbe DU-Figur, Stimme und Untertitel-Stil.
- Der Schacht wird per Morph zur Rundstrecke (Übergang mit Ursache), der Merksatz läuft als eigene Kinetik-Typo auf gelbem Grund (dort keine doppelten Untertitel).
- Faktenlage: Einzelaufzug-Modell 5/6 = 83 % (Gamow/Stern 1958); Mehrfach-Aufzüge 72 % (2 Aufzüge, Knuth 1969 laut Sekundärquelle) und „> 50 %“ für viele, keine erfundenen Zwischenwerte.

## Gemessen vs. angesehen
- `hyperframes check`: 0 Fehler. `snapshot --review` + 24-Frame-Sheet der Hausszene angesehen; Seams Haus→Ring, Ring→Merksatz, →Mehrere, →Knopf geprüft.
- Stimme: jede Zeile per Whisper geprüft (Zeilen 6, 8, 17, 19 neu eingesprochen bzw. umformuliert). Wort-Timings mit Whisper „medium“.
- Ton wurde gemessen, nicht gehört (Lautheit/Treffer per `hyperframes audio` und ffmpeg ebur128).

## Bewusst behaltene Warnungen
- `line_unread` auf „> 50 % / viele Aufzüge“ (1,94 s statt 2,0 s): kein echter Schluss-Satz, danach folgt der Knopf-Gag und der CTA.
- `outside_safe_zone` „10×“ nur für YouTube Shorts (oben); für TikTok im sicheren Bereich.

## Schwächster Shot / mit mehr Zeit
- Die Totale des Hauses lässt unten viel Erdreich leer; mit mehr Zeit: Keller mit Schachtgrube und Leuten, die im EG warten.
- Die Mehrfach-Aufzug-Szene ist eher Diagramm als Welt; besser wären drei echte Schächte im selben Haus.

## Update 29.11.2026
- Stimme auf ElevenLabs „Alexander“ umgestellt (Nutzerwunsch). 7 Stimmen verglichen (Ben, Mark, Otto, Alexander, Christian Plasa, Marc, Lars): alle 100 % verständlich; Alexander gewählt (tief, größte Tonhöhen-Spanne, viel genutzt). Wort-Timings kommen jetzt direkt aus der ElevenLabs-Ausrichtung.
- Untertitel-Gruppen auf max. 14 Zeichen, Band 1046–1234 px, damit auch Reels/Shorts-Sicherheitszonen passen.
