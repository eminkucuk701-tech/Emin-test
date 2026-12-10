"""Folge 32 – script source. Writes script.json (one line per sentence = one scene) and script_p.json
(the voice is recorded as paragraphs; `members` maps each paragraph back to its sentences).
  say  = what Chris speaks (numbers as words, so ElevenLabs reads them right)
  show = what the sentence block at the top shows (digits)
  key  = the one most important word/phrase of `show` (drawn in red, like the reference)
Facts and sources: POST.md.
"""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
S = [  # id, paragraph, say, show, key
    ("s01", "pA", "Über Nacht sind alle Politiker verschwunden.", None, "verschwunden."),
    ("s02", "pA", "Alle sechshundertdreißig Sitze im Bundestag: leer.", "Alle 630 Sitze im Bundestag: leer.", "leer."),
    ("s03", "pB", "Und warte, wer sich gleich auf den leeren Stuhl setzt.", None, "Stuhl"),
    ("s04", "pC", "Sieben Uhr. Dein Handy explodiert.", "7 Uhr. Dein Handy explodiert.", "explodiert."),
    ("s05", "pC", "Du rennst raus und erwartest Chaos.", None, "Chaos."),
    ("s06", "pC", "Doch der Bus kommt. Sogar pünktlich.", None, "pünktlich."),
    ("s07", "pD", "Krankenhaus, Polizei, Müllabfuhr: Alles läuft weiter.", None, "weiter."),
    ("s08", "pD", "Denn fünf Komma vier Millionen Menschen arbeiten im öffentlichen Dienst.", "Denn 5,4 Millionen Menschen arbeiten im öffentlichen Dienst.", "5,4 Millionen"),
    ("s09", "pE", "Belgien hatte sogar fünfhunderteinundvierzig Tage keine neue Regierung.", "Belgien hatte sogar 541 Tage keine neue Regierung.", "541 Tage"),
    ("s10", "pE", "Klingt entspannt? Dann spul ein Jahr vor.", None, "Jahr"),
    ("s11", "pF", "Ohne Parlament gibt es keinen neuen Haushalt.", None, "Haushalt."),
    ("s12", "pF", "Der Staat darf nur noch das Nötigste bezahlen.", None, "Nötigste"),
    ("s13", "pG", "Und dann kommt die Flut.", None, "Flut."),
    ("s14", "pG", "Zweitausendeinundzwanzig beschloss der Bundestag bis zu dreißig Milliarden Euro Fluthilfe.",
     "2021 beschloss der Bundestag bis zu 30 Milliarden Euro Fluthilfe.", "30 Milliarden"),
    ("s15", "pG", "Jetzt ist niemand da, der das beschließen kann.", None, "niemand"),
    ("s16", "pH", "Und genau dann setzt sich jemand auf den leeren Stuhl.", None, "Stuhl."),
    ("s17", "pH", "Niemand hat ihn gewählt.", None, "gewählt."),
    ("s18", "pI", "Also treffen sich alle auf dem Marktplatz.", None, "Marktplatz."),
    ("s19", "pI", "Sie streiten, stimmen ab und wählen Vertreter.", None, "wählen"),
    ("s20", "pJ", "Glückwunsch: Du hast gerade Politiker neu erfunden.", None, "neu erfunden."),
    ("s21", "pJ", "Würdest du kandidieren? Ja oder nein?", None, "kandidieren?"),
]
# audio tags (ElevenLabs eleven_v3) before a sentence; never in front of sentences whose key number sits mid-line
TAG_BEFORE = {"s01": "[excited]", "s03": "[mysterious]", "s04": "[excited]", "s06": "[sarcastic]", "s10": "[curious]", "s13": "[serious]",
              "s16": "[mysterious]", "s17": "[serious]", "s20": "[excited]", "s21": "[curious]"}
PARA = {p: dict(gap=0.22) for p in ("pA", "pB", "pC", "pD", "pE", "pF", "pG", "pH", "pI", "pJ")}
PARA["pA"]["gap"] = 0.3; PARA["pH"]["gap"] = 0.35

lines = [dict(id=i, text=say, show=show or say, key=key) for i, _, say, show, key in S]
json.dump({"title": "32_keine_politiker", "lines": lines}, open(os.path.join(HERE, "script.json"), "w"), ensure_ascii=False, indent=1)
paras = []
for pid, cfg in PARA.items():
    mem = [s for s in S if s[1] == pid]
    el = " ".join((TAG_BEFORE[s[0]] + " " if s[0] in TAG_BEFORE else "") + s[2] for s in mem)
    plain = " ".join(s[2] for s in mem)
    chk = " ".join((s[3] or s[2]) for s in mem)   # what Whisper writes (digits)
    paras.append(dict(id=pid, text=plain, el_text=el, check=chk, members=[s[0] for s in mem], maxpause=0.45, **cfg))
json.dump({"title": "32_keine_politiker", "lines": paras}, open(os.path.join(HERE, "script_p.json"), "w"), ensure_ascii=False, indent=1)
n = sum(len(s[2].split()) for s in S); c = sum(len(p["el_text"]) for p in paras)
print(f"{len(S)} Sätze, {n} Wörter, {c} Zeichen TTS")
