"""Folge 31 – script source. Writes script.json (one line per sentence = one scene) and script_p.json
(the voice is recorded as paragraphs; `members` maps each paragraph back to its sentences).
  say  = what Chris speaks (numbers as words, so ElevenLabs reads them right)
  show = what the sentence block at the top shows (digits)
  key  = the one most important word/phrase of `show` (drawn in yellow)
"""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
S = [  # id, paragraph, say, show, key
    ("s01", "pA1", "Alle Menschen der Welt passen auf eine einzige Insel.", None, "Insel."),
    ("s02", "pA1", "Mit einem Quadratmeter pro Kopf reicht dafür Korsika.", "Mit 1 m² pro Kopf reicht dafür Korsika.", "Korsika."),
    ("s04", "pA2", "Aber was passiert, wenn wir immer mehr werden?", None, "mehr"),
    ("s05", "pB", "Gerade leben über acht Milliarden Menschen auf der Erde.", "Gerade leben über 8 Milliarden Menschen auf der Erde.", "8 Milliarden"),
    ("s06", "pB", "Jede Sekunde kommen etwa vier Babys dazu.", "Jede Sekunde kommen etwa 4 Babys dazu.", "4 Babys"),
    ("s07", "pB", "Und nur zwei Menschen sterben.", "Und nur 2 Menschen sterben.", "2"),
    ("s08", "pB", "Das sind fast siebzig Millionen mehr. Jedes Jahr.", "Das sind fast 70 Millionen mehr. Jedes Jahr.", "70 Millionen"),
    ("s09", "pC1", "Engpass Nummer eins: Essen.", "Engpass Nr. 1: Essen.", "Essen."),
    ("s10", "pC2", "Schon jetzt hungern rund sechshundertfünfundvierzig Millionen Menschen.", "Schon jetzt hungern rund 645 Millionen Menschen.", "645 Millionen"),
    ("s11", "pC3", "Gleichzeitig landet ein Fünftel unseres Essens im Müll.", None, "Fünftel"),
    ("s12", "pD", "Engpass Nummer zwei: Wasser.", "Engpass Nr. 2: Wasser.", "Wasser."),
    ("s13", "pD", "Jeder vierte Mensch hat kein sicheres Trinkwasser.", None, "Jeder vierte"),
    ("s14", "pE", "Engpass Nummer drei: die Erde selbst.", "Engpass Nr. 3: die Erde selbst.", "Erde"),
    ("s15", "pE", "Wir leben, als hätten wir eins Komma sieben Erden.", "Wir leben, als hätten wir 1,7 Erden.", "1,7 Erden."),
    ("s16", "pE", "Dieses Jahr war das Naturbudget schon am dreißigsten Juli aufgebraucht.", "Dieses Jahr war das Naturbudget schon am 30. Juli aufgebraucht.", "30. Juli"),
    ("s17", "pF", "Bis Mitte der zweitausendachtziger Jahre werden wir zehn Komma drei Milliarden.", "Bis Mitte der 2080er werden wir 10,3 Milliarden.", "10,3 Milliarden."),
    ("s18", "pF", "Und dann passiert etwas Überraschendes.", None, "Überraschendes."),
    ("s19", "pF", "Die Menschheit beginnt zu schrumpfen.", None, "schrumpfen."),
    ("s20", "pF", "Eine Frau bekommt heute im Schnitt zwei Komma drei Kinder. Neunzehnhundertneunzig waren es drei Komma drei.", "Eine Frau bekommt heute im Schnitt 2,3 Kinder. 1990 waren es 3,3.", "2,3"),
    ("s21", "pG", "Das größte Problem ist also nicht die Zahl.", None, "Zahl."),
    ("s22", "pG", "Sondern wie wir verbrauchen und teilen.", None, "teilen."),
    ("s23", "pG", "Schick das jemandem, der glaubt, die Erde ist voll.", None, "voll."),
]
# audio tags per paragraph start / before a sentence (ElevenLabs eleven_v3); never on sentences with key numbers mid-line
TAG_BEFORE = {"s01": "[excited]", "s05": "[excited]", "s09": "[serious]", "s14": "[serious]",
              "s18": "[pause] [mysterious]", "s19": "[excited]", "s21": "[serious]", "s23": "[excited]"}
PARA = {"pA1": dict(gap=0.3), "pA2": dict(gap=0.22), "pB": dict(gap=0.22), "pC1": dict(gap=0.2), "pC2": dict(gap=0.2), "pC3": dict(gap=0.2), "pD": dict(gap=0.2), "pE": dict(gap=0.22),
        "pF": dict(gap=0.22), "pG": dict(gap=0.3)}

lines = [dict(id=i, text=say, show=show or say, key=key) for i, _, say, show, key in S]
json.dump({"title": "31_zu_viele_menschen", "lines": lines}, open(os.path.join(HERE, "script.json"), "w"), ensure_ascii=False, indent=1)
paras = []
for pid, cfg in PARA.items():
    mem = [s for s in S if s[1] == pid]
    el = " ".join((TAG_BEFORE[s[0]] + " " if s[0] in TAG_BEFORE else "") + s[2] for s in mem)
    plain = " ".join(s[2] for s in mem)
    chk = " ".join((s[3] or s[2]).replace("Nr.", "Nummer").replace("1 m²", "einem Quadratmeter") for s in mem)   # what Whisper writes (digits)
    paras.append(dict(id=pid, text=plain, el_text=el, check=chk, members=[s[0] for s in mem], maxpause=0.45, **cfg))
json.dump({"title": "31_zu_viele_menschen", "lines": paras}, open(os.path.join(HERE, "script_p.json"), "w"), ensure_ascii=False, indent=1)
n = sum(len(s[2].split()) for s in S); c = sum(len(p["el_text"]) for p in paras)
print(f"{len(S)} Sätze, {n} Wörter, {c} Zeichen TTS")
