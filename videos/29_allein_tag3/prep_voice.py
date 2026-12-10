"""Folge 29: reuse the original Tag-2 voice takes (same Chris, Callum and Mama as in the episode the viewers just saw).
Copies the Tag-2 mp3 and writes an alignment that keeps only the wanted sentence, so `voice_elevenlabs.py assemble` cuts exactly that part.
  r0 = "Wem folgst du?"                                         (Tag 2, p11, Chris)
  r1 = "Drei: Keks. Du folgst dem Hund."                         (Tag 2, p12, Chris)
  c1, c3 = "Ich sehe dein Licht."                               (Tag 2, p1, Callum)
  m1 = "Schatz? Glaub ihm nicht."                               (Tag 2, p10, Mama)
"""
import json, os, shutil
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(HERE, "..", "24_allein_tag2", "work", "voice"); OUT = os.path.join(HERE, "work", "voice")
def cut(src, dst, phrase=None):
    al = json.load(open(os.path.join(SRC, src + ".align.json"))); s = "".join(al["characters"])
    if phrase:
        i = s.index(phrase); j = i + len(phrase)
        al = {k: v[i:j] for k, v in al.items()}
    shutil.copy(os.path.join(SRC, src + ".mp3"), os.path.join(OUT, dst + ".mp3")); json.dump(al, open(os.path.join(OUT, dst + ".align.json"), "w"))
    print(dst, "<-", src, repr("".join(al["characters"])), round(al["character_start_times_seconds"][0], 2), "–", round(al["character_end_times_seconds"][-1], 2))
os.makedirs(OUT, exist_ok=True)
cut("p11", "r0", "Wem folgst du?")
cut("p12", "r1", "Drei: Keks. Du folgst dem Hund.")
cut("p1", "c1"); cut("p1", "c3"); cut("p10", "m1", "Schatz? Glaub ihm nicht.")
