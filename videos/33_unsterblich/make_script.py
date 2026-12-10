"""Folge 33 – script source. Writes script.json (one line per sentence = one scene) and script_p.json
(the voice is recorded as paragraphs; `members` maps each paragraph back to its sentences).
  say  = what Chris speaks (numbers as words, so ElevenLabs reads them right)
  show = what the sentence block at the top shows (digits)
  key  = the one most important word/phrase of `show` (drawn in red)
Facts and sources: POST.md.
"""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
S = [  # id, paragraph, say, show, key
    ("s01", "pA", "Ab heute stirbt kein Mensch mehr.", None, "kein Mensch"),
    ("s02", "pA", "Weltweit wären heute rund hundertsiebzigtausend Menschen gestorben.", "Weltweit wären heute rund 170.000 Menschen gestorben.", "170.000"),
    ("s03", "pB", "Und warte, wer am Ende die Rechnung bezahlt.", None, "Rechnung"),
    ("s04", "pC", "Tag eins: Die ganze Welt feiert.", "Tag 1: Die ganze Welt feiert.", "feiert."),
    ("s05", "pC", "Der Bestatter macht Urlaub.", None, "Urlaub."),
    ("s06", "pC", "Klingt perfekt? Dann spul zehn Jahre vor.", "Klingt perfekt? Dann spul 10 Jahre vor.", "10 Jahre"),
    ("s07", "pD", "Das Problem: Niemand stirbt, aber alle werden älter.", None, "älter."),
    ("s08", "pD", "Jedes Jahr kommen rund hundertdreißig Millionen Babys dazu.", "Jedes Jahr kommen rund 130 Millionen Babys dazu.", "130 Millionen"),
    ("s09", "pD", "Aber niemand geht.", None, "niemand"),
    ("s10", "pD", "Die Erde hat plötzlich neuneinhalb Milliarden Menschen.", "Die Erde hat plötzlich 9,5 Milliarden Menschen.", "9,5 Milliarden"),
    ("s11", "pE", "Die Krankenhäuser laufen über.", None, "über."),
    ("s12", "pE", "Wer schwer krank ist, bleibt es. Jahrzehntelang.", None, "Jahrzehntelang."),
    ("s13", "pE", "Und deine Traumwohnung? Wird nie wieder frei.", None, "nie wieder"),
    ("s14", "pF", "Schon heute bekommen in Deutschland rund einundzwanzig Millionen Menschen Rente.",
     "Schon heute bekommen in Deutschland rund 21 Millionen Menschen Rente.", "21 Millionen"),
    ("s15", "pF", "Und jetzt hört keiner mehr damit auf.", None, "keiner"),
    ("s16", "pF", "Oma feiert ihren hundertfünfzigsten Geburtstag.", "Oma feiert ihren 150. Geburtstag.", "150."),
    ("s17", "pF", "Seit fünfundachtzig Jahren bekommt sie Rente.", "Seit 85 Jahren bekommt sie Rente.", "85 Jahren"),
    ("s18", "pG", "Und wer bezahlt das? Du.", None, "Du."),
    ("s19", "pG", "Jeden Monat. Bis in alle Ewigkeit.", None, "Ewigkeit."),
    ("s20", "pH", "Ein Tier schafft das wirklich: die unsterbliche Qualle.", None, "Qualle."),
    ("s21", "pH", "Wird sie alt, wird sie einfach wieder jung.", None, "jung."),
    ("s22", "pI", "Würdest du für immer leben wollen? Ja oder nein?", None, "für immer"),
]
# audio tags (ElevenLabs eleven_v3) before a sentence; never [whispers] in a line with a key word (it swallows words)
TAG_BEFORE = {"s01": "[excited]", "s03": "[mysterious]", "s04": "[excited]", "s05": "[sarcastic]", "s06": "[curious]", "s07": "[serious]",
              "s11": "[serious]", "s13": "[sarcastic]", "s16": "[amused]", "s18": "[serious]", "s20": "[excited]", "s22": "[curious]"}
PARA = {p: dict(gap=0.22) for p in ("pA", "pB", "pC", "pD", "pE", "pF", "pG", "pH", "pI")}
PARA["pA"]["gap"] = 0.3; PARA["pG"]["gap"] = 0.35

lines = [dict(id=i, text=say, show=show or say, key=key) for i, _, say, show, key in S]
json.dump({"title": "33_unsterblich", "lines": lines}, open(os.path.join(HERE, "script.json"), "w"), ensure_ascii=False, indent=1)
paras = []
for pid, cfg in PARA.items():
    mem = [s for s in S if s[1] == pid]
    el = " ".join((TAG_BEFORE[s[0]] + " " if s[0] in TAG_BEFORE else "") + s[2] for s in mem)
    plain = " ".join(s[2] for s in mem)
    chk = " ".join((s[3] or s[2]) for s in mem)   # what Whisper writes (digits)
    paras.append(dict(id=pid, text=plain, el_text=el, check=chk, members=[s[0] for s in mem], maxpause=0.45, **cfg))
json.dump({"title": "33_unsterblich", "lines": paras}, open(os.path.join(HERE, "script_p.json"), "w"), ensure_ascii=False, indent=1)
n = sum(len(s[2].split()) for s in S); c = sum(len(p["el_text"]) for p in paras)
print(f"{len(S)} Sätze, {n} Wörter, {c} Zeichen TTS")
