const $ = id => document.getElementById(id)
const el = (tag, props = {}, ...kids) => {
  const e = Object.assign(document.createElement(tag), props)
  e.append(...kids.filter(k => k != null))
  return e
}
const clips = n => `${n} ${n === 1 ? "Clip" : "Clips"}`
const STEPS = [["import", "Video holen"], ["transkript", "Sprache erkennen"], ["analyse", "Momente bewerten"], ["clips", "Schneiden & prüfen"], ["export", "Speichern"]]
const QC = {laenge: "Länge", format: "Format", schwarze_balken: "Schwarze Balken", lautstaerke: "Lautstärke", ton_verstaendlich: "Ton verständlich",
  untertitel_synchron: "Untertitel synchron", text_lesbar: "Text lesbar", gesicht_frei: "Gesicht frei", einstieg: "Einstieg", verstaendlich: "Verständlich", schnitt_sauber: "Schnitt"}
let current = null, drawn = "", timer = null

async function api(path, opt) {
  let r
  try { r = await fetch(path, opt) } catch { throw new Error("Die Clip-Maschine antwortet nicht. Läuft sie noch im Terminal?") }
  const d = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(d.error || "Das hat nicht geklappt. Bitte Eingaben prüfen.")
  return d
}
const post = (path, body) => api(path, body ? {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(body)} : {method: "POST"})
const fail = m => { $("err").textContent = m || ""; $("err").hidden = !m }

function seconds(s) {
  if (!s.trim()) return null
  const p = s.trim().split(":").map(Number)
  if (p.some(x => !Number.isFinite(x) || x < 0)) throw new Error("Zeiten bitte als Minuten:Sekunden schreiben, zum Beispiel 5:30.")
  return p.reduce((a, x) => a * 60 + x, 0)
}

async function copy(btn, text) {
  const old = btn.textContent
  try { await navigator.clipboard.writeText(text) } catch {
    const t = el("textarea", {value: text}); document.body.append(t); t.select(); document.execCommand("copy"); t.remove()
  }
  btn.textContent = "Kopiert"
  setTimeout(() => btn.textContent = old, 1500)
}
const copyBtn = (label, text, cls = "") => { const b = el("button", {type: "button", textContent: label, className: cls}); b.onclick = () => copy(b, text); return b }

function clipView(j, c) {
  const base = `/api/jobs/${j.id}/file/`, tags = c.hashtags.join(" "), v = `?v=${Math.round(j.created)}`
  const crit = el("div", {className: "crit"})
  for (const [k, n] of Object.entries(c.bewertung)) {
    const i = el("i"); i.style.width = n * 10 + "%"
    crit.append(el("span", {textContent: k}), el("span", {}, i), el("span", {textContent: n}))
  }
  const qc = el("ul", {className: "qc"})
  for (const [k, q] of Object.entries(c.qualitaet)) qc.append(el("li", {textContent: `${QC[k] || k}: ${q.wert}`}))
  return el("article", {className: "clip"},
    el("video", {src: base + c.datei + v, poster: base + c.cover.split("/").pop() + v, controls: true, preload: "none", playsInline: true}),
    el("div", {},
      el("h3", {textContent: c.titel}),
      el("p", {className: "score"}, el("b", {textContent: c.score}), `/100 Viral-Potenzial, ${Math.round(c.dauer)} Sekunden, im Original ${c.zeitstempel}`),
      el("p", {className: "text", textContent: c.caption}),
      el("p", {className: "tags", textContent: tags}),
      el("div", {className: "acts"},
        copyBtn("Caption + Hashtags kopieren", `${c.caption}\n${tags}`, "prime"), copyBtn("Nur Caption", c.caption), copyBtn("Nur Hashtags", tags),
        el("a", {className: "btn", href: `${base}${c.datei}?dl=true`, textContent: "Video laden"}),
        el("a", {className: "btn", href: `${base}${c.cover.split("/").pop()}?dl=true`, textContent: "Cover laden"})),
      el("details", {}, el("summary", {textContent: "Bewertung und Qualitätskontrolle"}), el("p", {className: "note", textContent: c.begruendung}), crit, qc)))
}

function draw(j) {
  const sig = JSON.stringify([j.id, j.status, j.progress, j.message, j.clips?.length])
  if (sig === drawn) return
  drawn = sig
  const busy = ["läuft", "wartet", "lädt hoch"].includes(j.status), box = $("current"), acts = el("div", {className: "acts"})
  const act = (label, path) => { const b = el("button", {type: "button", textContent: label}); b.onclick = async () => { b.disabled = true; try { await post(`/api/jobs/${j.id}/${path}`); drawn = ""; await tick() } catch (e) { fail(e.message); b.disabled = false } }; return b }
  if (j.status === "fertig") acts.append(el("a", {className: "btn prime", href: `/api/jobs/${j.id}/zip`, textContent: "Alle Clips laden (ZIP)"}), el("a", {className: "btn", href: `/api/jobs/${j.id}/file/captions.txt?dl=true`, textContent: "captions.txt"}))
  else if (busy && j.status !== "lädt hoch") acts.append(act("Anhalten", "stop"))
  else if (!busy) acts.append(act("Fortsetzen", "resume"))
  const n = j.clips?.length || 0
  box.replaceChildren(el("div", {className: "head"},
    el("div", {}, el("h2", {textContent: j.title || j.source}), el("p", {className: "meta", textContent: j.status === "fertig" ? `${clips(n)} fertig, gespeichert in ${j.output}` : [j.channel, j.found ? `${clips(j.found)} erkannt` : ""].filter(Boolean).join(", ")})), acts))
  if (j.status !== "fertig") {
    const i = el("i"); i.style.width = j.progress + "%"
    const at = STEPS.findIndex(s => s[0] === j.stage)
    box.append(el("div", {className: "bar", role: "progressbar", ariaValueNow: j.progress, ariaValueMin: 0, ariaValueMax: 100, ariaLabel: "Fortschritt"}, i),
      el("ol", {className: "steps"}, ...STEPS.map(([, t], k) => el("li", {textContent: t, className: k < at ? "done" : k === at ? "on" : ""}))),
      el("p", {className: j.error ? "error" : "meta", textContent: j.error || `${Math.round(j.progress)} %: ${j.message}`}))
    return
  }
  if (j.mode === "Basis") box.append(el("p", {className: "note", textContent: "Basis-Auswahl: Ohne Claude-Zugang wurden die Clips nur nach Lautstärke, Fragen und Schlagwörtern gewählt, nicht nach Inhalt. Captions bitte selbst überarbeiten. Mit Schlüssel in der .env neu starten und das Video noch einmal einreichen."}))
  box.append(...j.clips.map(c => clipView(j, c)))
  if (j.rejected?.length) box.append(el("p", {className: "note", textContent: "Aussortiert: " + j.rejected.map(r => `„${r.titel}“ (${r.gruende.join(", ")})`).join("; ")}))
  box.append(el("p", {className: "note", textContent: "Das Viral-Potenzial ist eine interne Einschätzung und keine Vorhersage der Reichweite."}))
}

async function tick() {
  clearTimeout(timer)
  try {
    const all = await api("/api/jobs")
    if (!current && all.length) current = all[0].id
    const j = all.find(x => x.id === current)
    if (j) draw(j)
    const rest = all.filter(x => x.id !== current), h = $("history")
    const sig = JSON.stringify(rest.map(x => [x.id, x.status]))
    if (h.dataset.sig !== sig) {
      h.dataset.sig = sig
      h.replaceChildren(...(rest.length ? [el("h2", {textContent: "Frühere Videos"})] : []), ...rest.map(x => {
        const b = el("button", {type: "button", className: "old"}, el("span", {textContent: x.title || x.source}), el("span", {textContent: x.status === "fertig" ? clips(x.clips.length) : x.status}))
        b.onclick = () => { current = x.id; drawn = ""; h.dataset.sig = ""; tick(); scrollTo({top: 0}) }
        return b
      }))
    }
    if ($("err").dataset.net) { fail(); delete $("err").dataset.net }
  } catch (e) { fail(e.message); $("err").dataset.net = 1 }
  timer = setTimeout(tick, 1500)
}

$("file").onchange = () => { $("fname").textContent = $("file").files[0]?.name || "Videodatei auswählen"; if ($("file").files[0]) $("url").value = "" }
$("url").oninput = () => { if ($("url").value) { $("file").value = ""; $("fname").textContent = "Videodatei auswählen" } }
$("new").noValidate = true
$("new").onsubmit = async ev => {
  ev.preventDefault(); fail(); delete $("err").dataset.net
  const f = $("file").files[0]
  try {
    if (!f && !$("url").value.trim()) throw new Error("Bitte einen Link einfügen oder eine Datei auswählen.")
    if (!$("rights").checked) throw new Error("Bitte bestätige, dass du die Rechte oder die Erlaubnis für dieses Video hast.")
    $("go").disabled = true
    let j
    if (f) {
      const d = new FormData()
      d.append("file", f)
      for (const k of ["credit", "lang", "count"]) d.append(k, $(k).value)
      d.append("rights", "true")
      j = await api("/api/upload", {method: "POST", body: d})
    } else {
      j = await post("/api/jobs", {url: $("url").value.trim(), credit: $("credit").value, lang: $("lang").value, count: +$("count").value || 5,
        start: seconds($("from").value), end: seconds($("to").value), rights: true})
    }
    current = j.id; drawn = ""
    $("url").value = $("file").value = ""; $("fname").textContent = "Videodatei auswählen"; $("rights").checked = false
    await tick()
  } catch (e) { fail(e.message) } finally { $("go").disabled = false }
}
api("/api/status").then(s => {
  const m = []
  if (!s.ki) m.push("Claude-Zugang fehlt: Es gibt nur eine einfache Basis-Auswahl.")
  if (!s.opus) m.push("Opus-Clip-Schlüssel fehlt: YouTube-Links gehen noch nicht, Dateien und Drive-/Dropbox-Links schon.")
  if (m.length) { $("setup").textContent = m.join(" ") + " Die README erklärt, wie du beides einrichtest."; $("setup").hidden = false }
}).catch(() => {})
tick()
