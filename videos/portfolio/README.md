# Portfolio: Kurzvideo-Abo (Beispielvideos)

Drei Musterclips für Interessenten. Alle Marken, Firmen und Adressen sind **ausgedacht**. Du kannst die Clips also frei als Arbeitsprobe zeigen. Gib sie aber nicht als echte Kundenaufträge aus.

| Datei | Branche | Stil | Stimme | Länge |
|---|---|---|---|---|
| `out/portfolio_1_flauschfix.mp4` | TikTok-Shop-Produkt (Fusselrasierer) | Produktdemo: Hook „STOPP!“, Vorher/Nachher, Preis, Warenkorb-Aufruf | Sarah (ElevenLabs v3) | 34 s |
| `out/portfolio_2_werner_haustechnik.mp4` | Handwerk / SHK | Tipp-Video „Heizung entlüften in 3 Schritten“ mit Terminaufruf | Alexander | 38 s |
| `out/portfolio_3_cafe_morgenrot.mp4` | Gastronomie / Café | POV-Geschichte mit Maskottchen-Figur, App-Bestellung, Stempelkarte | Chris (ElevenLabs v3) | 26 s |

Cover jeweils `…_cover.png`. Alle Clips sind 1080×1920, haben −14 LUFS und Untertitel.

## Was jeder Clip zeigt (Verkaufsargumente)

1. **Produktvideo:**
   - Hook in der ersten Sekunde
   - zufriedenstellende Vorher/Nachher-Szene, Funktionen als Chips
   - Preisanker (60 € → 19,99 €) und klarer Aufruf zum Warenkorb
2. **Handwerker:**
   - echter Mehrwert, damit Zuschauer das Video speichern
   - Firmenlogo und Farben durchgehend sichtbar
   - Abschluss mit „Ruf uns an / Termin in 48 h“: bringt Vertrauen und Anfragen statt Werbegeschrei
3. **Café:**
   - POV-Trend, wiederkehrende Figur als Markenzeichen
   - App, Stammkundenkarte und Lage am Bahnhof werden nebenbei verkauft

## Paketvorschlag

- **Starter:** 4 Videos im Monat, 290 €
- **Standard:** 12 Videos im Monat, 690 € (Skript, Stimme, Animation, Untertitel, Cover)
- **Shop-Paket:** 20 Produktvideos im Monat für TikTok-Shop-Händler, 990 €

## Nachricht an Interessenten (Vorlage)

> Hi [Name], ich habe gesehen, dass ihr [Produkt / Betrieb] auf TikTok/Instagram habt. Ich mache kurze Erklär- und Produktvideos ohne Gesicht: mit Sprecher, Animation und Untertiteln, fertig zum Posten. Hier drei Beispiele: [Link]. Wenn du willst, mache ich dir **ein Video kostenlos** zu einem eurer Produkte. Gefällt es dir, reden wir über ein Monatspaket. Gefällt es dir nicht, kostet es dich nichts.

## Technik

Gebaut mit dem eigenen Spot-Gerüst `videos/portfolio/common/spotlib.py` und `_spot.js`. Ein neues Video bedeutet: ein neues Skript, `build_hf.py` mit Szenenliste und die Szenen in `work/_scenes.js`.

Geräusche:
- CC0 von Freesound: Plop (447910), Pop (401542), Sparkle (511485, 715067), Kasse (209578), Luft (533886), Tropfen (273870), Ukulele-Musik (830500)
- aus dem bestehenden CC0/Pixabay-Archiv

Musik für Spot 2 und 3 ist selbst synthetisiert.
