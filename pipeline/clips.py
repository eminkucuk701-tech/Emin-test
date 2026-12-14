#!/usr/bin/env python3
"""Clips aus einem langen Video fuer TikTok schneiden (9:16, 1080x1920).

Schritte:
  1) transcribe  SRC OUTDIR            -> OUTDIR/transcript.json (Woerter mit Zeiten) + transcript.txt (Saetze mit Zeitmarken)
  2) render      SRC OUTDIR clips.json -> OUTDIR/clip_NN.mp4 + clip_NN_cover.png

clips.json: [{"id": "01", "start": 123.4, "end": 181.0, "hook": "Kurzer Hook oben", "hook_red": "Wort", "crop": "center"|"blur"|0.0-1.0}]
  crop "center": 9:16-Ausschnitt aus der Mitte (gut fuer eine Person im Bild)
  crop 0.0-1.0:  horizontale Position des Ausschnitts (0 = links, 1 = rechts)
  crop "blur":   ganzes Bild mittig, unscharfer Hintergrund (gut fuer Totalen/Screens)

Untertitel: 2-3 Woerter pro Einblendung, gross, weiss mit schwarzem Rand, aktives Wort gelb.
Lautheit: -14 LUFS, H.264 crf 20, AAC 192k, 30 fps.
"""
import json, subprocess, sys, os, re

FONT = "Montserrat"
FONTDIR = os.path.join(os.path.dirname(__file__), "..", "videos", "38_katze", "assets", "fonts")


def sh(cmd):
    subprocess.run(cmd, check=True)


def transcribe(src, out):
    from faster_whisper import WhisperModel
    os.makedirs(out, exist_ok=True)
    model = WhisperModel(os.environ.get("WHISPER_MODEL", "small"), device="cpu", compute_type="int8")
    segs, info = model.transcribe(src, language=os.environ.get("LANG_HINT") or None, word_timestamps=True, vad_filter=True)
    words, lines = [], []
    for s in segs:
        for w in s.words or []:
            words.append({"w": w.word.strip(), "s": round(w.start, 2), "e": round(w.end, 2)})
        m, sec = divmod(int(s.start), 60)
        lines.append(f"[{m:02d}:{sec:02d} | {s.start:7.1f}-{s.end:7.1f}] {s.text.strip()}")
        print(lines[-1], flush=True)
    json.dump({"lang": info.language, "words": words}, open(os.path.join(out, "transcript.json"), "w"), ensure_ascii=False)
    open(os.path.join(out, "transcript.txt"), "w").write("\n".join(lines) + "\n")


def ass_time(t):
    t = max(0, t); h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return f"{h}:{m:02d}:{s:05.2f}"


def make_ass(words, start, end, hook, hook_red, path):
    ws = [w for w in words if w["s"] >= start - 0.05 and w["e"] <= end + 0.05 and w["w"]]
    head = f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,{FONT},78,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,-1,0,0,0,100,100,0,0,1,7,3,2,80,80,560,1
Style: Hook,{FONT},64,&H00FFFFFF,&H00FFFFFF,&H00000000,&HB4000000,-1,0,0,0,100,100,0,0,3,18,0,8,70,70,170,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    ev = []
    if hook:
        txt = hook
        if hook_red and hook_red in txt:
            txt = txt.replace(hook_red, "{\\c&H3B3BE8&}" + hook_red + "{\\c&HFFFFFF&}", 1)
        ev.append(f"Dialogue: 1,{ass_time(0)},{ass_time(min(end - start, 3.2))},Hook,,0,0,0,,{{\\fad(0,250)}}{txt}")
    # Gruppen aus 2-3 Woertern, Pause > 0.45 s oder Satzzeichen beendet eine Gruppe
    groups, cur = [], []
    for i, w in enumerate(ws):
        cur.append(w)
        nxt = ws[i + 1] if i + 1 < len(ws) else None
        if len(cur) >= 3 or re.search(r"[.!?,;:]$", w["w"]) and len(cur) >= 2 or nxt is None or nxt["s"] - w["e"] > 0.45 and len(cur) >= 2:
            groups.append(cur); cur = []
    if cur: groups.append(cur)
    for gi, g in enumerate(groups):
        g_end = groups[gi + 1][0]["s"] if gi + 1 < len(groups) else g[-1]["e"] + 0.3
        for k, w in enumerate(g):
            a = w["s"]; b = g[k + 1]["s"] if k + 1 < len(g) else g_end
            parts = []
            for j, x in enumerate(g):
                t = x["w"].upper()
                parts.append("{\\c&H00E6FF&}" + t + "{\\c&HFFFFFF&}" if j == k else t)
            pop = "{\\fscx108\\fscy108\\t(0,90,\\fscx100\\fscy100)}" if k == 0 else ""
            ev.append(f"Dialogue: 0,{ass_time(a - start)},{ass_time(b - start)},Cap,,0,0,0,,{pop}{' '.join(parts)}")
    open(path, "w").write(head + "\n".join(ev) + "\n")


def render(src, out, clips_path):
    data = json.load(open(os.path.join(out, "transcript.json")))
    words = data["words"]
    for c in json.load(open(clips_path)):
        cid, s, e = c["id"], float(c["start"]), float(c["end"])
        ass = os.path.join(out, f"clip_{cid}.ass")
        make_ass(words, s, e, c.get("hook", ""), c.get("hook_red", ""), ass)
        crop = c.get("crop", "center")
        if crop == "blur":
            vf = ("split[a][b];[a]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=30:2,eq=brightness=-0.08[bg];"
                  "[b]scale=1080:-2[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2")
        else:
            x = 0.5 if crop == "center" else float(crop)
            vf = f"scale=-2:1920,crop=1080:1920:(iw-1080)*{x}:0"
        vf += f",fps=30,subtitles={ass}:fontsdir={FONTDIR},format=yuv420p"
        raw = os.path.join(out, f"clip_{cid}_raw.mp4"); fin = os.path.join(out, f"clip_{cid}.mp4")
        sh(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-ss", f"{s:.2f}", "-to", f"{e:.2f}", "-i", src,
            "-filter_complex", vf, "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-c:a", "pcm_s16le", raw.replace(".mp4", ".mkv")])
        raw = raw.replace(".mp4", ".mkv")
        meas = subprocess.run(["ffmpeg", "-hide_banner", "-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"],
                              capture_output=True, text=True).stderr
        j = json.loads(meas[meas.rindex("{"):meas.rindex("}") + 1])
        ln = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}"
              f":measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true,aresample=48000")
        sh(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", raw, "-af", ln, "-c:v", "libx264", "-crf", "20", "-preset", "slow",
            "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-c:a", "aac", "-b:a", "192k", fin])
        os.remove(raw)
        sh(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-ss", "0.4", "-i", fin, "-frames:v", "1", os.path.join(out, f"clip_{cid}_cover.png")])
        print("ok", fin, round(e - s, 1), "s", flush=True)


if __name__ == "__main__":
    cmd = sys.argv[1]
    if cmd == "transcribe":
        transcribe(sys.argv[2], sys.argv[3])
    elif cmd == "render":
        render(sys.argv[2], sys.argv[3], sys.argv[4])
    else:
        sys.exit(__doc__)
