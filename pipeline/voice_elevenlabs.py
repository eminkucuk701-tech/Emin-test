"""ElevenLabs voice pipeline.

The cloud proxy injects the API key for api.elevenlabs.io (network secret, header xi-api-key),
so no key is read or stored here. Run with the venv that has faster-whisper:
  /home/user/venvs/cb/bin/python pipeline/voice_elevenlabs.py <command> ...

Commands
  account                                   plan + remaining characters
  search [--gender male] [--sort trending] [--n 30] [--use-case social_media]
                                            German Voice Library voices, most used/trending first
  add PUBLIC_OWNER_ID VOICE_ID NAME         add a library voice to "My Voices" (needed for TTS)
  sample OUTDIR "TEXT" ID[:NAME] [ID ...]    render one line per voice, whisper-check, write comparison.wav
  lines SCRIPT.json OUTDIR --voice ID [--model M] [--speed S] [--stability X] [--style Y] [--only l01,l05]
                                            one request per line (with-timestamps, previous/next text for flow)
  assemble SCRIPT.json OUTDIR WORKDIR       voice.wav (48 kHz) + timeline.json (same schema as assemble_voice.py)
"""
import argparse, base64, json, os, re, subprocess, sys, urllib.parse, urllib.request, difflib

API = "https://api.elevenlabs.io"
SR = 48000
LANG = os.environ.get("VOICE_LANG", "de")  # "en" for English episodes (TTS language hint + whisper check)
NUM = {"null": "0", "eins": "1", "zwei": "2", "drei": "3", "vier": "4", "fünf": "5", "sechs": "6", "sieben": "7",
       "acht": "8", "neun": "9", "zehn": "10", "elf": "11", "zwölf": "12", "siebzehn": "17", "zwanzig": "20",
       "dreißig": "30", "dreiunddreißig": "33", "einunddreißig": "31", "einundzwanzig": "21", "vierzig": "40", "fünfzig": "50", "dreiundachtzig": "83",
       "hundert": "100", "zehnmal": "10-mal", "dreimal": "3-mal", "fünfzehn": "15", "sechzig": "60",
       "sechsunddreißig": "36", "achthundertvierundsechzig": "864", "zwölfhundert": "1.200", "dreihundert": "300",
       "siebzig": "70", "achtmal": "8-mal", "viermal": "4-mal", "eins": "1", "sechs": "6",
       "siebenundzwanzig": "27", "hunderttausend": "100.000",
       "einundvierzig": "41", "zweiundfünfzig": "52", "achtundvierzig": "48", "vierundzwanzig": "24", "vierzehn": "14", "sechzehn": "16",
       "siebenundneunzig": "97", "achtzig": "80", "neunzehnhundertzweiundsechzig": "1962", "siebenundsiebzig": "77", "hunderteins": "101", "hundertzwei": "102"}


def req(method, path, body=None, query=None):
    url = API + path + ("?" + urllib.parse.urlencode(query) if query else "")
    data = json.dumps(body).encode() if body is not None else None
    headers = {"Content-Type": "application/json", "Accept": "application/json"}
    if os.environ.get("ELEVENLABS_API_KEY"):  # environment variable route; otherwise the proxy injects the key
        headers["xi-api-key"] = os.environ["ELEVENLABS_API_KEY"]
    r = urllib.request.Request(url, data=data, method=method, headers=headers)
    try:
        with urllib.request.urlopen(r, timeout=180) as resp:
            return json.loads(resp.read().decode())
    except urllib.error.HTTPError as e:
        msg = e.read().decode(errors="replace")[:600]
        sys.exit(f"HTTP {e.code} for {method} {path}: {msg}")


def tts_line(voice, text, model, settings, prev_text=None, next_text=None, lang=None):
    body = {"text": text, "model_id": model, "voice_settings": settings}
    if prev_text and model != "eleven_v3":
        body["previous_text"] = prev_text
    if next_text and model != "eleven_v3":
        body["next_text"] = next_text
    if lang and model in ("eleven_v3", "eleven_flash_v2_5", "eleven_turbo_v2_5"):
        body["language_code"] = lang
    out = req("POST", f"/v1/text-to-speech/{voice}/with-timestamps", body, {"output_format": "mp3_44100_128"})
    return base64.b64decode(out["audio_base64"]), out.get("alignment") or out.get("normalized_alignment")


def words_from_alignment(al):
    """Character alignment -> [(word, start, end)] split on whitespace."""
    words, cur, s, e = [], "", None, None
    for ch, a, b in zip(al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]):
        if ch.isspace():
            if cur:
                words.append((cur, s, e)); cur, s = "", None
            continue
        if s is None:
            s = a
        cur += ch; e = b
    if cur:
        words.append((cur, s, e))
    return words


def norm(s):
    s = s.lower().replace("ß", "ss")
    return " ".join(re.sub(r"[^a-zäöü0-9 ]", " ", s).split())


def whisper():
    from faster_whisper import WhisperModel
    return WhisperModel(os.environ.get("ASR_MODEL", "medium"), device="cpu", compute_type="int8")


def transcribe(model, path):
    segs, _ = model.transcribe(path, language=LANG, beam_size=5)
    return " ".join(s.text.strip() for s in segs)


def tts_text(ln):
    return ln.get("el_text") or ln.get("show") or ln["text"]


def cmd_account(a):
    s = req("GET", "/v1/user/subscription")
    print(json.dumps({k: s.get(k) for k in ("tier", "character_count", "character_limit", "next_character_count_reset_unix",
                                            "can_use_professional_voice_cloning", "status")}, indent=1))


def cmd_search(a):
    q = {"page_size": a.n, "language": "de", "sort": a.sort}
    if a.gender:
        q["gender"] = a.gender
    if a.use_case:
        q["use_cases"] = a.use_case
    data = req("GET", "/v1/shared-voices", query=q)
    for v in data.get("voices", []):
        print(f'{v.get("voice_id")}\towner={v.get("public_owner_id")}\t{v.get("name")}\t{v.get("gender")}/{v.get("age")}'
              f'\t{v.get("accent")}\t{v.get("descriptive")}\t{v.get("use_case")}\t1y={v.get("usage_character_count_1y")}'
              f'\t7d={v.get("usage_character_count_7d")}\tclones={v.get("cloned_by_count")}\t{v.get("preview_url")}')


def cmd_add(a):
    out = req("POST", f"/v1/voices/add/{a.owner}/{a.voice}", {"new_name": a.name})
    print(json.dumps(out))


def settings_from(a):
    return {"stability": a.stability, "similarity_boost": a.similarity, "style": a.style,
            "use_speaker_boost": True, "speed": a.speed}


def cmd_sample(a):
    os.makedirs(a.outdir, exist_ok=True)
    asr = whisper()
    parts = []
    for spec in a.voices:
        vid, _, name = spec.partition(":")
        name = name or vid
        audio, al = tts_line(vid, a.text, a.model, settings_from(a), lang=LANG)
        mp3 = os.path.join(a.outdir, f"{name}.mp3")
        open(mp3, "wb").write(audio)
        heard = transcribe(asr, mp3)
        ws = words_from_alignment(al)
        dur = ws[-1][2] - ws[0][1] if ws else 0
        syl = len(re.findall(r"[aeiouäöüy]+", a.text.lower()))
        sim = difflib.SequenceMatcher(None, norm(a.text), norm(heard)).ratio()
        print(f"{name}\tdur={dur:.2f}s\t{syl / max(dur, 0.1):.2f} syl/s\tsim={sim:.2f}\t{heard}", flush=True)
        parts.append(mp3)
    # comparison file: voices in order, 0.8 s apart
    inputs = sum([["-i", p] for p in parts], [])
    flt = "".join(f"[{i}:a]aresample={SR},apad=pad_dur=0.8[a{i}];" for i in range(len(parts)))
    flt += "".join(f"[a{i}]" for i in range(len(parts))) + f"concat=n={len(parts)}:v=0:a=1[o]"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", flt, "-map", "[o]",
                    os.path.join(a.outdir, "comparison.mp3")], check=True)
    print("SAMPLES_DONE", os.path.join(a.outdir, "comparison.mp3"))


def cmd_lines(a):
    os.makedirs(a.outdir, exist_ok=True)
    S = json.load(open(a.script))
    lines = S["lines"]
    only = set(filter(None, a.only.split(",")))
    asr = whisper() if not a.no_check else None
    report_p = os.path.join(a.outdir, "report.json")
    report = json.load(open(report_p)) if os.path.exists(report_p) else {}
    for i, ln in enumerate(lines):
        if only and ln["id"] not in only:
            continue
        text = tts_text(ln)
        prev_t = " ".join(tts_text(x) for x in lines[max(0, i - 2):i]) or None
        next_t = tts_text(lines[i + 1]) if i + 1 < len(lines) else None
        best = None
        for take in range(a.takes):
            audio, al = tts_line(a.voice, text, a.model, settings_from(a), prev_t, next_t, LANG)
            mp3 = os.path.join(a.outdir, f"{ln['id']}.take{take}.mp3")
            open(mp3, "wb").write(audio)
            sim, heard = 1.0, ""
            if asr:
                heard = transcribe(asr, mp3)
                target = norm(ln.get("check", ln.get("show", text)))
                sim = difflib.SequenceMatcher(None, target, norm(heard)).ratio()
            print(f"{ln['id']} take{take}: sim={sim:.2f} | {heard}", flush=True)
            if best is None or sim > best[0]:
                best = (sim, mp3, al, heard)
            if sim >= a.min_sim:
                break
        os.replace(best[1], os.path.join(a.outdir, f"{ln['id']}.mp3"))
        json.dump(best[2], open(os.path.join(a.outdir, f"{ln['id']}.align.json"), "w"))
        report[ln["id"]] = {"text": text, "heard": best[3], "sim": round(best[0], 3)}
        json.dump(report, open(report_p, "w"), ensure_ascii=False, indent=1)
        for f in os.listdir(a.outdir):
            if f.startswith(ln["id"] + ".take"):
                os.remove(os.path.join(a.outdir, f))
    print("LINES_DONE")


def load_pcm(path, start=None, end=None, tempo=1.0):
    af = [f"aresample={SR}"]
    if tempo != 1.0:
        af.insert(0, f"atempo={tempo:.3f}")
    cmd = ["ffmpeg", "-loglevel", "error"]
    if start is not None:
        cmd += ["-ss", f"{max(0, start):.3f}"]
    if end is not None:
        cmd += ["-to", f"{end:.3f}"]
    cmd += ["-i", path, "-af", ",".join(af), "-ac", "1", "-f", "f32le", "-"]
    import numpy as np
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).copy()


def cmd_assemble(a):
    import numpy as np, soundfile as sf
    S = json.load(open(a.script))
    os.makedirs(a.workdir, exist_ok=True)
    keep = set(S.get("keep_words", []))
    lead = float(os.environ.get("VOICE_LEAD", "0.35"))   # silence before the first line (room for a cold open)
    pieces = [np.zeros(int(lead * SR), np.float32)]
    t = lead
    meta, words_out = [], []
    for ln in S["lines"]:
        al = json.load(open(os.path.join(a.voicedir, f"{ln['id']}.align.json")))
        ws = words_from_alignment(al)
        tag = lambda w: re.fullmatch(r"\[[^\]]*\]", w) is not None   # eleven_v3 audio tags ([whispers] …) are aligned like words: drop them
        if any(tag(w[0]) for w in ws):
            ws = [w for w in ws if not tag(w[0])]
        tempo = float(ln.get("el_tempo", a.tempo))
        pre, post = float(ln.get("pre", os.environ.get("VOICE_PRE", "0.04"))), float(ln.get("post", os.environ.get("VOICE_POST", "0.12")))   # per-line override, e.g. a whispered first consonant
        st = max(0.0, ws[0][1] - pre)
        en = ws[-1][2] + post
        w = load_pcm(os.path.join(a.voicedir, f"{ln['id']}.mp3"), st, en, tempo)
        maxp = float(ln.get("maxpause", os.environ.get("VOICE_MAXPAUSE", "0")))   # shorten long pauses between words (0 = keep)
        cuts = []   # (start, length) in source seconds relative to st
        if maxp > 0:
            for k in range(len(ws) - 1):
                g0, g1 = ws[k][2] - st, ws[k + 1][1] - st
                if (g1 - g0) / tempo > maxp:
                    # cut only inside the longest truly silent run of the gap (keeps breaths/gasps from audio tags)
                    o0, o1 = g0 / tempo, g1 / tempo
                    hop = int(0.01 * SR); seg = w[int(o0 * SR):int(o1 * SR)]
                    nf = len(seg) // hop
                    quiet = [float(np.sqrt(np.mean(seg[i * hop:(i + 1) * hop] ** 2))) < 10 ** (-60 / 20) for i in range(nf)]
                    best, run0 = (0, 0), None
                    for i, q in enumerate(quiet + [False]):
                        if q and run0 is None: run0 = i
                        if not q and run0 is not None:
                            if i - run0 > best[1] - best[0]: best = (run0, i)
                            run0 = None
                    r0, r1 = o0 + best[0] * 0.01, o0 + best[1] * 0.01
                    cutlen = min((o1 - o0) - maxp, (r1 - r0) - 0.1)
                    if cutlen > 0.02:
                        cc = (r0 + r1) / 2
                        cuts.append(((cc - cutlen / 2) * tempo, cutlen * tempo))
            if cuts:
                xf = int(0.012 * SR); out, prev = [], 0
                for c0, cl in cuts:
                    i0, i1 = int(c0 / tempo * SR), int((c0 + cl) / tempo * SR)
                    seg = w[prev:i0].copy()
                    if out and xf and len(seg) > xf and len(out[-1]) > xf:
                        seg[:xf] = seg[:xf] * np.linspace(0, 1, xf) + out[-1][-xf:] * np.linspace(1, 0, xf); out[-1] = out[-1][:-xf]
                    out.append(seg); prev = i1
                out.append(w[prev:]); w = np.concatenate(out)
        def shift(x):   # source seconds (relative to st) -> seconds removed before x
            return sum(min(cl, max(0.0, x - c0)) for c0, cl in cuts)
        fi, fo = min(len(w) // 4, int(0.006 * SR)), min(len(w) // 4, int(0.03 * SR))   # short fades: no clicks where lines are joined
        if fi: w[:fi] *= np.linspace(0, 1, fi)
        if fo: w[-fo:] *= np.linspace(1, 0, fo)
        t0 = t
        meta.append({"id": ln["id"], "text": tts_text(ln), "t0": round(t0, 3), "t1": round(t0 + len(w) / SR, 3)})
        toks = [w for w in tts_text(ln).split() if not re.fullmatch(r"\[[^\]]*\]", w)]
        show = [w for w in ln.get("show", tts_text(ln)).split() if not re.fullmatch(r"\[[^\]]*\]", w)]
        if len(show) != len(toks):
            show = toks
        src = ln["text"].split()
        if len(src) != len(toks):
            src = toks
        keys = set(ln.get("keys", []))
        # alignment words map 1:1 to whitespace tokens of the TTS text
        for k, tok in enumerate(toks):
            if k < len(ws):
                _, ws0, ws1 = ws[k]
            else:
                ws0 = ws1 = ws[-1][2]
            w0 = t0 + (ws0 - st - shift(ws0 - st)) / tempo
            w1 = t0 + (ws1 - st - shift(ws1 - st)) / tempo
            shw = show[k]
            bare = re.sub(r"[^\wäöüÄÖÜß]", "", shw)
            lkeep = keep | set(ln.get("keep", []))
            disp = shw.replace(bare, NUM[bare.lower()]) if bare.lower() in NUM and bare not in lkeep else shw
            words_out.append({"w": disp, "src": src[k], "t0": round(w0, 3), "t1": round(w1, 3),
                              "key": (tok in keys or shw in keys or src[k] in keys), "line": ln["id"]})
        pieces.append(w); t += len(w) / SR
        gap = ln.get("gap", 0.14)
        pieces.append(np.zeros(int(gap * SR), np.float32)); t += gap
    pieces.append(np.zeros(int(0.6 * SR), np.float32))
    raw = np.concatenate(pieces)
    sf.write(os.path.join(a.workdir, "voice_raw.wav"), raw, SR)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", os.path.join(a.workdir, "voice_raw.wav"), "-af",
                    "highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=5:release=80:makeup=1.5,"
                    "loudnorm=I=-15:TP=-1.5:LRA=7", "-ar", str(SR), "-ac", "1",
                    os.path.join(a.workdir, "voice.wav")], check=True)
    json.dump({"duration": round(len(raw) / SR, 3), "lines": meta, "words": words_out},
              open(os.path.join(a.workdir, "timeline.json"), "w"), ensure_ascii=False, indent=1)
    for m in meta:
        print(f"{m['id']} {m['t0']:6.2f}-{m['t1']:6.2f} | {m['text']}")
    print("TOTAL", round(len(raw) / SR, 2))


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("account")
    p = sub.add_parser("search"); p.add_argument("--gender", default="male"); p.add_argument("--sort", default="trending")
    p.add_argument("--n", type=int, default=30); p.add_argument("--use-case", default="")
    p = sub.add_parser("add"); p.add_argument("owner"); p.add_argument("voice"); p.add_argument("name")
    for name in ("sample", "lines"):
        p = sub.add_parser(name)
        p.add_argument("--model", default="eleven_multilingual_v2")
        p.add_argument("--speed", type=float, default=1.08)
        p.add_argument("--stability", type=float, default=0.42)
        p.add_argument("--similarity", type=float, default=0.8)
        p.add_argument("--style", type=float, default=0.3)
    sp = sub.choices["sample"]; sp.add_argument("outdir"); sp.add_argument("text"); sp.add_argument("voices", nargs="+")
    lp = sub.choices["lines"]; lp.add_argument("script"); lp.add_argument("outdir"); lp.add_argument("--voice", required=True)
    lp.add_argument("--only", default=""); lp.add_argument("--takes", type=int, default=2)
    lp.add_argument("--min-sim", type=float, default=0.93); lp.add_argument("--no-check", action="store_true")
    p = sub.add_parser("assemble"); p.add_argument("script"); p.add_argument("voicedir"); p.add_argument("workdir")
    p.add_argument("--tempo", type=float, default=1.0)
    a = ap.parse_args()
    {"account": cmd_account, "search": cmd_search, "add": cmd_add, "sample": cmd_sample,
     "lines": cmd_lines, "assemble": cmd_assemble}[a.cmd](a)
