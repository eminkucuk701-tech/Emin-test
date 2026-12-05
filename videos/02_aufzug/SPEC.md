# SPEC – Folge 2 „Warum der Aufzug immer in die falsche Richtung fährt“

GOAL:    Der Zuschauer versteht in einem Bild, warum der Aufzug im 1. Stock meist von oben kommt (5 von 6), lacht über den Knopf-Gag und schickt das Video weiter.
OUTPUT:  HyperFrames, 1080 x 1920, 30 fps, Serie „Alltag Simuliert“ (gelbe DU-Figur, gleiche Stimme, gleicher Untertitel-Stil wie Folge 1)
TIME:    Länge = Stimme (~80 s) x 30 fps ≈ 2400 Frames. Die Stimme ist die Uhr: jedes Teil erscheint auf dem Wort, das es nennt.

LOOK:
- Welt: Architektur-Querschnitt bei Tag. Himmel flach #BFE0F0 (keine Verläufe), Boden-Linie #7A8C5A (Rasen, 40 px).
- Haus: Betondecken #A79F95 (24 px dick), Räume #F4EEE3, Fenster #D6ECF7 mit Rahmen #8C857C 4 px, Außenwand #8C857C.
- Schacht: #3A4250, Führungsschienen #5B6577 6 px. Kabine: Stahl #C3CBD3, Innenlicht #FFE58A, Türflügel #AEB7C0 mit 2 px Spalt.
- Anzeigen: Rot #E5372C = falsche Richtung (▼), Grün #1FA65A = richtig (▲), DU-Gelb #FFD60A = nur DU-Figur, die Strecke über dir und Schlüsselzahlen.
- Tinte #14213D für Beschriftung. Schrift: Poppins 900 (Untertitel 84 px, Kontur 10 px schwarz), Poppins 800 (Labels 40–56 px, Tracking 0), Zahlen Poppins 900 120–220 px.
- Schatten nur als flache Versätze: 0/8 px, 0 Blur, Deckkraft 0.18. Kein Glow, keine Partikel.

OBJECTS:
- Haus mit EG + 6 Stockwerken, Etagennummern in Kreisen links (EG, 1–6).
- Aufzugsschacht im Schnitt, Kabine mit Licht und zwei Schiebetüren, Rufknöpfe ▲▼ neben dem Schacht im 1. und 5. Stock, Pfeilanzeige darüber.
- DU-Figur (gelb, Kopf mit Haarkappe, Augen, Mund wechselt neutral → genervt).
- Bürotüren mit Namensschild „Prof. G. Gamow“ (1. Stock) und „Prof. M. Stern“ (5. Stock), Buchtitel-Chip „Puzzle-Math, 1958“.
- Rundstrecke: der Weg des Aufzugs EG→6→EG als Ring mit 12 Abschnitten; DU-Marker; Bogen „über dir“ = 10/12.
- Drei Schächte nebeneinander für „mehrere Aufzüge“: 83 % → 72 % → ~50 %.
- Rufknopf-Panel groß, Finger drückt 10×.

MOTION:
- Ankunft: expo.out 0.5 s · Bewegung/Kamera: power2.inOut 0.7–1.1 s · Abgang: power3.in 0.25 s · Kabine fährt linear (konstante Geschwindigkeit ist der Punkt).
- Pops: back.out(1.6) 0.35 s nur auf Zahlen und Chips. Titel landen und stehen still.
- Stagger Etagennummern 0.12 s, Wörter 0.08 s.
- Kamerafahrt am Haus entlang mit 10 px vertikalem Motion-Blur auf der Welt während schneller Fahrten.

SHOTS (Zeiten folgen den Wort-Timings der Stimme):
1. Hook l01–l02: Frame 0 = Nah auf 1. Stock, DU vor der Tür, ▼ blinkt rot. Kabine gleitet von oben herein, Tür auf (Gong), DU genervt. → Pull-back.
2. l03: Totale, Etagennummern poppen EG…6 auf „Erdgeschoss und sechs Stockwerke“.
3. l04: Push-in 1. Stock, DU drückt ▲ (Knopf grün) auf „oben“.
4. l05: Kabine kommt von oben, Tür auf auf „Tür aufgeht“ (Gong), großer roter ▼-Stempel auf „unten“, Strichliste ▼▼▼.
5. l06: Schwenk zur Bürotür „Prof. G. Gamow“, Chip „Puzzle-Math, 1958“, ▼ an der Tür.
6. l07: Fahrt nach oben zum 5. Stock (Whoosh), Tür „Prof. M. Stern“, Kabine kommt von unten, grüner ▲ auf „unten“.
7. l08–l09: Totale, Kabine pendelt EG→6→EG (linear), Spur.
8. l10–l11: Schachtabschnitt über dem 1. Stock färbt sich gelb mit Klammer „5 Etagen über dir“, unten grau „1 Etage“.
9. l12: Kabine kommt von oben im 1. Stock an, Gong, roter ▼.
10. l13–l14 (Overlay „ring“): Schacht wird zur Rundstrecke, Bogen 10/12 füllt sich gelb, Zähler 0 → 83 %, Riser + Impact auf „Dreiundachtzig“.
11. l15: Ring dreht auf 5. Stock, Bogen springt auf die andere Seite, grüner ▲ 83 %.
12. l16 (Overlay „moral“): Satz „Er ist nur meistens da, wo du nicht bist.“ Wort für Wort, DU klein daneben.
13. l17 (Overlay „multi“): 1, 2, viele Schächte: 83 % → 72 % → ~50 %, „Effekt bleibt“.
14. l18–l19 (Overlay „button“): Finger drückt 10× (Klicks), Zähler 10×, Stempel „bringt nichts“; CTA „Schick's weiter“ mit DU, die dreimal drückt.

BANNED: dunkler Navy-Hintergrund mit schwebenden Kleinteilen (Folge 1 hatte das; diese Folge spielt in einer Welt), Glow/Partikel, Verläufe, Glas-Karten, alles zentriert, alles fadet und rutscht hoch, drei Karten in einer Reihe, Logo in der Ecke, synthetische Dings (nur echter Aufzug-Gong auf Türöffnung), Titel, die nach dem Landen weiterdriften.

QA: Frame 0 (Hook lesbar ohne Ton), Mitte jedes Shots, 83 %-Moment, Knopf-Gag, letzter Frame; Untertitel nie unter y 1248, Text nie rechts von x 780 unterhalb y 840.
