/* FotoNachweis – Oberfläche */
(() => {
  const U = FN.util, P = FN.protokoll;
  const { $, $$, esc, uid, fmtDT, isoDay, fmtDay, fmtBytes } = U;
  const ic = FN.icon;
  const VERSION = "2.0";
  const CFG = window.FN_CONFIG || {};
  const ART = !!window.FN_ARTIFACT, DEMO = !!window.FN_DEMO;
  const STEPS = ["Auftrag", "Vorher", "Prüfliste", "Nachher", "Abschluss"];
  /* iPhone/iPad im Safari-Tab: iOS darf dort gespeicherte Daten nach 7 Tagen ohne Nutzung löschen, auf dem Home-Bildschirm nicht */
  const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const STANDALONE = navigator.standalone === true || (window.matchMedia && matchMedia("(display-mode: standalone)").matches);
  const SICHERUNG_TAGE = 30;
  const QUELLE = { kamera: "Zeit laut Foto", app: "in der App aufgenommen", datei: "Dateidatum" };
  const STANDARD_FARBE = FN.pdf.STANDARD_FARBE;
  const FARBEN = [["#2346A8", "Blau"], ["#14305E", "Marineblau"], ["#0F6E78", "Petrol"], ["#1E7A46", "Grün"], ["#2F3A45", "Anthrazit"], ["#8E1F38", "Bordeaux"], ["#C2560C", "Orange"], ["#5B3FA6", "Violett"]];
  const EINST0 = { firma: "", inhaber: "", strasse: "", ort: "", telefon: "", email: "", web: "", logo: null, farbe: STANDARD_FARBE, mitarbeiter: "", praefix: "FP", nummern: {}, lizenz: "", letzteSicherung: null };
  const S = {
    einst: { ...EINST0 }, liste: [], view: "liste", p: null, step: 0, suche: "", lic: { state: "test" },
    urls: new Map(), pads: [], verify: {}, pdf: null, fehler: null, licMsg: null, licEntwurf: null, licEdit: false, licFirma: null, storeWarn: false,
    dl: undefined, nachricht: null,
  };
  const app = $("#app");

  /* ---------- Hilfen ---------- */
  let toastT;
  function toast(msg, ms = 2800) {
    const t = $("#toast");
    if (!t) return;
    t.textContent = msg; t.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, ms);
  }
  /* Nie eine englische Browsermeldung zeigen: Fehler in verständliche Sätze übersetzen */
  function fehlerText(e, satz = "Das hat nicht geklappt.") {
    const name = (e && e.name) || "", msg = String((e && e.message) || "");
    if (name === "QuotaExceededError" || /quota/i.test(msg)) return "Der Speicher des Geräts ist voll. Sichere und lösche alte Protokolle, dann noch einmal versuchen.";
    if (name === "SpeicherFehler") return "Speichern auf dem Gerät hat nicht geklappt. Bitte die App neu öffnen und noch einmal versuchen.";
    if (name === "PdfNichtGeladen") return "Die PDF-Funktion ist noch nicht bereit. Bitte einen Moment warten und noch einmal versuchen.";
    return `${satz} Bitte noch einmal versuchen.`;
  }
  const hinweis = (cls, icon, text, extra = "") => `<div class="hinweis ${cls}">${ic(icon)}<div><p>${esc(text)}</p>${extra}</div></div>`;
  const scrollTop = () => window.scrollTo(0, 0);
  function setPath(o, path, v) {
    const ks = path.split(".");
    let x = o;
    for (let i = 0; i < ks.length - 1; i++) { if (x[ks[i]] == null) x[ks[i]] = {}; x = x[ks[i]]; }
    x[ks[ks.length - 1]] = v;
  }
  const pill = (p) => (p.status === "abgeschlossen"
    ? `<span class="pill pill-fertig">${ic("lock")} Abgeschlossen</span>`
    : `<span class="pill pill-entwurf">Entwurf</span>`);
  const vorher = (p) => p.fotos.filter((f) => f.phase === "vorher");
  const nachher = (p) => p.fotos.filter((f) => f.phase === "nachher");
  const anzahl = (n, eins, mehr) => `${n} ${n === 1 ? eins : mehr}`;
  let shareOK = null;
  function shareFiles() {
    if (shareOK === null) {
      try { shareOK = !ART && !!(navigator.canShare && navigator.canShare({ files: [new File(["x"], "t.pdf", { type: "application/pdf" })] })); }
      catch (e) { shareOK = false; }
    }
    return shareOK;
  }
  function kontaktZeile(label) {
    const v = CFG.verkaeufer || {};
    if (!v.telefon && !v.email) return "";
    const teile = [v.name, v.telefon && `Tel. ${v.telefon}`, v.email].filter(Boolean).map(esc).join(" · ");
    return `<p class="small muted">${esc(label)}: <span style="user-select:all">${teile}</span></p>`;
  }
  const heute = (p) => p.datum === isoDay();

  /* ---------- Speichern ---------- */
  const saveEinstNow = () => FN.store.setKV("einstellungen", S.einst).catch((e) => toast(fehlerText(e, "Die Einstellungen konnten nicht gespeichert werden."), 5000));
  const saveEinst = U.debounce(saveEinstNow, 300);
  async function saveP() {
    if (!S.p) return;
    S.p.geaendert = new Date().toISOString();
    try { await FN.store.putProtocol(S.p); } catch (e) { toast(fehlerText(e, "Speichern hat nicht geklappt."), 5000); }
  }
  const saveSoon = U.debounce(saveP, 400);
  async function refreshLic() { S.lic = await FN.license.status(S.einst.lizenz, S.einst.firma); }
  const refreshLicSoon = U.debounce(async () => {
    await refreshLic();
    const sec = $("#lizenz", app);
    if (sec) sec.outerHTML = lizenzBlatt();
  }, 400);
  async function loadList() {
    S.liste = (await FN.store.listProtocols()).map(P.normalize).sort((a, b) => (b.geaendert || "").localeCompare(a.geaendert || ""));
  }
  let persistAsked = false;
  function requestPersist() {
    if (persistAsked || ART) return;
    persistAsked = true;
    try { navigator.storage && navigator.storage.persist && navigator.storage.persist().catch(() => {}); } catch (e) { /* egal */ }
  }

  /* ---------- Fotos ---------- */
  async function photoURL(id) {
    if (S.urls.has(id)) return S.urls.get(id);
    const rec = await FN.store.getPhoto(id);
    if (!rec) return "";
    const url = URL.createObjectURL(new Blob([rec.buf], { type: rec.type || "image/jpeg" }));
    S.urls.set(id, url);
    return url;
  }
  function dropURL(id) { const u = S.urls.get(id); if (u) { URL.revokeObjectURL(u); S.urls.delete(id); } }
  function fillImages(root = app) {
    $$("img[data-foto]", root).forEach(async (im) => { try { const u = await photoURL(im.dataset.foto); if (u && im.isConnected) im.src = u; } catch (e) { /* Bild fehlt */ } });
  }

  async function addPhotos(files, phase, viaKamera, raum) {
    const p = S.p;
    let ok = 0, fehler = 0;
    toast(files.length > 1 ? `${files.length} Fotos werden verarbeitet …` : "Foto wird verarbeitet …", 60000);
    for (const file of files) {
      try {
        const buf = await file.arrayBuffer();
        const exif = FN.exif.dateTaken(buf);
        let zeit, quelle;
        if (exif) { zeit = exif; quelle = "kamera"; } else if (viaKamera) { zeit = new Date(); quelle = "app"; } else { zeit = new Date(file.lastModified || Date.now()); quelle = "datei"; }
        const { blob, w, h } = await FN.image.compress(file);
        const id = uid();
        await FN.store.putPhoto({ id, protokollId: p.id, type: "image/jpeg", buf: await blob.arrayBuffer(), orig: null });
        p.fotos.push({ id, phase, zeit: zeit.toISOString(), quelle, notiz: "", markiert: false, schaden: false, raum: raum || null, w, h });
        ok++;
      } catch (e) { fehler++; }
    }
    // Arbeitsbeginn: beim ersten Foto am Einsatztag automatisch eintragen (änderbar im Abschluss)
    if (ok && !p.zeiten.beginn && heute(p)) p.zeiten.beginn = P.jetztHHMM();
    await saveP();
    requestPersist();
    if (S.p === p) render();
    toast(fehler ? `${ok} gespeichert, ${fehler} konnten nicht gelesen werden. Bitte als JPG aufnehmen.` : ok === 1 ? "Foto gespeichert" : `${ok} Fotos gespeichert`);
  }

  async function markieren(id) {
    const p = S.p, f = p.fotos.find((x) => x.id === id);
    const rec = await FN.store.getPhoto(id);
    if (!f || !rec) return;
    const out = await FN.image.annotate(new Blob([rec.buf], { type: "image/jpeg" }));
    if (!out) return;
    rec.orig = rec.orig || rec.buf;
    rec.buf = await out.arrayBuffer();
    await FN.store.putPhoto(rec);
    f.markiert = true;
    dropURL(id);
    await saveP(); render(); toast("Markierung gespeichert");
  }
  async function markierungWeg(id) {
    const f = S.p.fotos.find((x) => x.id === id);
    const rec = await FN.store.getPhoto(id);
    if (!f || !rec || !rec.orig) return;
    rec.buf = rec.orig; rec.orig = null;
    await FN.store.putPhoto(rec);
    f.markiert = false; dropURL(id);
    await saveP(); render(); toast("Markierung entfernt");
  }

  /* ---------- Protokoll anlegen, Prüfcode ---------- */
  function nextNr(zaehlen) {
    const y = new Date().getFullYear();
    const n = (S.einst.nummern[y] || 0) + 1;
    if (zaehlen) S.einst.nummern[y] = n;
    return `${(S.einst.praefix || "FP").trim() || "FP"}-${y}-${String(n).padStart(4, "0")}`;
  }
  function makeProtocol(t, now = new Date()) {
    return {
      v: 2, id: uid(), nr: nextNr(true), vorlage: t.id, status: "entwurf", erstellt: now.toISOString(), geaendert: now.toISOString(),
      kunde: { name: "", telefon: "", email: "" }, ort: "", auftrag: "", datum: isoDay(now), mitarbeiter: S.einst.mitarbeiter || "",
      felder: Object.fromEntries(t.felder.map((f) => [f.key, ""])),
      raeume: P.raeumeAus(t.raeume),
      pruefliste: t.pruefliste.map((text) => ({ id: uid(), text, ok: false })),
      zaehler: t.zaehler.map((art) => ({ id: uid(), art, nummer: "", stand: "" })),
      schluessel: t.schluessel.map((art) => ({ id: uid(), art, anzahl: "" })),
      zeiten: { beginn: "", ende: "" },
      notizen: "", fotos: [], bestaetigung: t.bestaetigung, anmerkungen: "",
      unterschriften: {
        kunde: { name: "", striche: [], png: null, zeit: null },
        mitarbeiter: { name: S.einst.mitarbeiter || "", striche: [], png: null, zeit: null },
        kundeAbwesend: false, abwesendGrund: "",
      },
      abgeschlossen: null, pruefcode: null, hash: null, nachtraege: [],
    };
  }

  /* Prüfsumme über alle Inhalte, Fotos (Bytes) und Unterschriften. Nachträge zählen nicht dazu.
     Ab Version 2 gehören Räume, Schäden und Arbeitszeit dazu; ältere Protokolle behalten ihre Prüfsumme. */
  async function hashOf(p) {
    P.normalize(p);
    const v2 = (p.v || 1) >= 2;
    const fotos = [];
    for (const f of p.fotos) {
      const rec = await FN.store.getPhoto(f.id);
      const x = { id: f.id, phase: f.phase, zeit: f.zeit, quelle: f.quelle, notiz: f.notiz, markiert: !!f.markiert, sha: rec ? await U.sha256(rec.buf) : "fehlt" };
      if (v2) { x.raum = P.raumName(p, f.raum); x.schaden = !!f.schaden; }
      fotos.push(x);
    }
    const u = p.unterschriften;
    const sig = async (s) => ({ name: s.name, zeit: s.zeit, png: s.png ? await U.sha256(s.png) : null });
    const inhalt = {
      nr: p.nr, vorlage: p.vorlage, kunde: p.kunde, ort: p.ort, auftrag: p.auftrag, datum: p.datum, mitarbeiter: p.mitarbeiter, felder: p.felder,
      pruefliste: p.pruefliste.map((x) => ({ text: x.text, ok: !!x.ok })),
      zaehler: p.zaehler.map((z) => ({ art: z.art, nummer: z.nummer, stand: z.stand })),
      schluessel: p.schluessel.map((s) => ({ art: s.art, anzahl: s.anzahl })),
      notizen: p.notizen, fotos, bestaetigung: p.bestaetigung, anmerkungen: p.anmerkungen,
      unterschriften: { kunde: u.kundeAbwesend ? null : await sig(u.kunde), mitarbeiter: await sig(u.mitarbeiter), kundeAbwesend: !!u.kundeAbwesend, abwesendGrund: u.abwesendGrund },
      abgeschlossen: p.abgeschlossen,
    };
    if (v2) { inhalt.v = 2; inhalt.raeume = p.raeume.map((r) => r.name); inhalt.zeiten = { beginn: p.zeiten.beginn || "", ende: p.zeiten.ende || "" }; }
    return U.sha256(U.canonical(inhalt));
  }
  const codeOf = (hash) => hash.slice(0, 12).toUpperCase().match(/.{4}/g).join("-");

  async function finalize(p, now = new Date()) {
    P.normalize(p);
    const u = p.unterschriften, t = now.toISOString();
    u.mitarbeiter.png = FN.signature.toPNG(u.mitarbeiter.striche); u.mitarbeiter.zeit = t;
    if (u.kundeAbwesend) { u.kunde.png = null; u.kunde.zeit = null; } else { u.kunde.png = FN.signature.toPNG(u.kunde.striche); u.kunde.zeit = t; }
    if (p.zeiten.beginn && !p.zeiten.ende && p.datum === isoDay(now)) p.zeiten.ende = P.jetztHHMM(now);
    p.abgeschlossen = t; p.status = "abgeschlossen";
    p.hash = await hashOf(p); p.pruefcode = codeOf(p.hash);
    return p;
  }
  function pruefen(p) {
    const f = [], u = p.unterschriften;
    if (!p.kunde.name.trim()) f.push("Name des Kunden fehlt (Schritt 1).");
    if (!p.ort.trim()) f.push("Einsatzort fehlt (Schritt 1).");
    if (!p.fotos.length) f.push("Mindestens ein Foto ist nötig.");
    if (p.zeiten.beginn && p.zeiten.ende && P.dauer(p) === null) f.push("Das Ende der Arbeitszeit liegt vor dem Beginn.");
    if (!u.mitarbeiter.name.trim()) f.push("Name des Mitarbeiters fehlt.");
    if (!u.mitarbeiter.striche.length) f.push("Unterschrift des Mitarbeiters fehlt.");
    if (u.kundeAbwesend) { if (!u.abwesendGrund.trim()) f.push("Bitte angeben, warum der Kunde nicht anwesend ist."); }
    else {
      if (!u.kunde.name.trim()) f.push("Name des Kunden unter der Unterschrift fehlt.");
      if (!u.kunde.striche.length) f.push("Unterschrift des Kunden fehlt.");
    }
    return f;
  }

  /* ---------- PDF ---------- */
  const pdfName = (p) => `${U.fileName(`${p.nr} ${p.kunde.name || "Protokoll"}`)}.pdf`;
  async function jspdfReady() {
    for (let i = 0; i < 50 && !(window.jspdf && window.jspdf.jsPDF); i++) await new Promise((r) => setTimeout(r, 100));
  }
  async function preparePdf() {
    const p = S.p;
    if (!p) return;
    S.pdf = { id: p.id, blob: null };
    try {
      const fotos = [];
      for (const f of p.fotos) { const rec = await FN.store.getPhoto(f.id); if (rec) fotos.push({ ...f, data: U.bufToDataURL(rec.buf) }); }
      await jspdfReady();
      const blob = FN.pdf.build({ p, einst: S.einst, tpl: FN.template(p.vorlage), fotos, lizenziert: FN.license.gilt(S.lic) });
      if (S.p && S.p.id === p.id) { S.pdf = { id: p.id, blob, name: pdfName(p) }; updateLeiste(); }
    } catch (e) {
      console.warn("PDF", e);
      S.pdf = { id: p.id, blob: null, fehler: true };
      updateLeiste();
      toast(fehlerText(e, "Das PDF konnte nicht erstellt werden."), 6000);
    }
  }
  function updateLeiste() { const l = $(".leiste", app); if (l) l.outerHTML = leiste(); }

  /* Speichern in der eingebetteten Vorführung: über die Download-Funktion von Claude, erst nach der ersten Berührung angefragt */
  let dlPromise = null;
  function downloads() {
    if (!dlPromise) {
      dlPromise = (async () => {
        try { return window.claude && typeof window.claude.use === "function" ? (await window.claude.use("downloads")) || null : null; }
        catch (e) { return null; }
      })().then((d) => { const vorher = S.dl; S.dl = d; if (vorher === undefined && !d && S.view === "protokoll") updateLeiste(); return d; });
    }
    return dlPromise;
  }
  async function saveFile(name, blob) {
    if (ART) {
      const dl = await downloads();
      if (!dl) { toast("Speichern ist in dieser Ansicht nicht möglich. Die Vorschau zeigt das komplette PDF.", 5000); updateLeiste(); return false; }
      try { await dl.save({ filename: name, data: blob }); toast("Gespeichert"); return true; }
      catch (e) {
        const code = e && e.code;
        if (code !== "declined" && code !== "dismissed") toast(code === "rate_limited" ? "Bitte kurz warten und noch einmal versuchen." : "Speichern ist hier nicht möglich. Die Vorschau zeigt das komplette PDF.", 5000);
        return false;
      }
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    return true;
  }
  async function pdfTeilen() {
    const d = S.pdf;
    if (!d || !d.blob) return;
    const file = new File([d.blob], d.name, { type: "application/pdf" });
    try { await navigator.share({ files: [file], title: d.name, text: nachrichtText(S.p) }); }
    catch (e) { if (e && e.name === "AbortError") return; await saveFile(d.name, d.blob); }
  }

  /* PDF-Vorschau: zeigt die echten PDF-Seiten in der App (pdf.js, erst beim ersten Öffnen geladen) */
  const PDFJS = { lib: "js/vendor/pdf.min.js", worker: "js/vendor/pdf.worker.min.js", fake: false, ...(window.FN_PDFJS || {}) };
  const ladeSkript = (src) => new Promise((res, rej) => {
    const s = document.createElement("script");
    s.src = src; s.async = true; s.onload = () => res(); s.onerror = () => { s.remove(); rej(new Error("Skript fehlt")); };
    document.head.appendChild(s);
  });
  let pdfjsP = null;
  function pdfjs() {
    pdfjsP = pdfjsP || (async () => {
      if (!window.pdfjsLib) await ladeSkript(PDFJS.lib);
      const lib = window.pdfjsLib;
      if (!lib || !lib.getDocument) throw new Error("pdf.js fehlt");
      if (PDFJS.fake) { if (!window.pdfjsWorker) await ladeSkript(PDFJS.worker); lib.GlobalWorkerOptions.workerSrc = PDFJS.worker; }
      else lib.GlobalWorkerOptions.workerSrc = PDFJS.worker;
      return lib;
    })().catch((e) => { pdfjsP = null; throw e; });
    return pdfjsP;
  }
  function overlay(cls, label) {
    const el = document.createElement("div");
    el.className = cls; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", label);
    const zuvor = document.activeElement;
    const close = () => { el.remove(); document.removeEventListener("keydown", key); document.body.classList.remove("no-scroll"); if (el.onClose) el.onClose(); if (zuvor && zuvor.isConnected) zuvor.focus({ preventScroll: true }); };
    const key = (e) => { if (e.key === "Escape") close(); else if (el.onKey) el.onKey(e); };
    document.addEventListener("keydown", key);
    document.body.appendChild(el); document.body.classList.add("no-scroll");
    return { el, close };
  }
  async function vorschau() {
    const d = S.pdf, p = S.p;
    if (!d || !d.blob || !p) return;
    const { el, close } = overlay("ansicht vorschau", "PDF-Vorschau");
    const knoepfe = () => {
      const speichern = !(ART && S.dl === null);
      const teilen = shareFiles();
      return `${speichern && teilen ? `<button class="btn btn-ghost-inv" data-v="speichern" aria-label="PDF speichern">${ic("download")}</button>` : ""}${teilen ? `<button class="btn btn-primary" data-v="teilen">${ic("share")} PDF senden</button>` : speichern ? `<button class="btn btn-primary" data-v="speichern">${ic("download")} PDF speichern</button>` : ""}`;
    };
    el.innerHTML = `<div class="ansicht-top"><div class="vorschau-titel"><strong>PDF-Vorschau</strong><span class="mono" id="vorschau-info">${esc(d.name)}</span></div><button class="btn btn-ghost-inv" data-zu>${ic("x")} Schließen</button></div>
      <div class="vorschau-seiten" tabindex="0" aria-label="Seiten des PDFs"><p class="vorschau-status">Vorschau wird geladen …</p></div>
      <div class="vorschau-unten">${knoepfe()}</div>`;
    el.addEventListener("click", async (e) => {
      if (e.target.closest("[data-zu]")) close();
      const b = e.target.closest("[data-v]");
      if (b && b.dataset.v === "speichern") await saveFile(d.name, d.blob);
      if (b && b.dataset.v === "teilen") await pdfTeilen();
    });
    $("[data-zu]", el).focus();
    const box = $(".vorschau-seiten", el);
    try {
      const lib = await pdfjs();
      const doc = await lib.getDocument({ data: new Uint8Array(await d.blob.arrayBuffer()), isEvalSupported: false }).promise;
      if (!el.isConnected) return;
      box.innerHTML = "";
      $("#vorschau-info", el).textContent = `${d.name} · ${anzahl(doc.numPages, "Seite", "Seiten")}`;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      for (let i = 1; i <= doc.numPages && el.isConnected; i++) {
        const page = await doc.getPage(i);
        const breite = Math.min(box.clientWidth - 24, 880);
        const vp = page.getViewport({ scale: (breite / page.getViewport({ scale: 1 }).width) * dpr });
        const c = document.createElement("canvas");
        c.width = Math.floor(vp.width); c.height = Math.floor(vp.height);
        c.style.width = `${Math.floor(vp.width / dpr)}px`;
        c.setAttribute("role", "img"); c.setAttribute("aria-label", `Seite ${i} von ${doc.numPages}`);
        box.appendChild(c);
        await page.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise;
      }
      el.dataset.seiten = String(doc.numPages);
    } catch (e) {
      console.warn("Vorschau", e);
      if (!el.isConnected) return;
      box.innerHTML = `<div class="vorschau-status">${ic("doc")}<p>Die Vorschau braucht beim ersten Öffnen eine Internetverbindung.</p><p class="small">Das PDF ist trotzdem fertig und kann gesendet oder gespeichert werden.</p></div>`;
    }
  }

  /* ---------- Ansichten ---------- */
  function topbar() {
    if (S.view === "liste") {
      return `<header class="top"><div class="top-in"><div class="marke"><div class="marke-zeichen">${ic("camera")}</div><div class="marke-text"><div class="marke-name">FotoNachweis</div><div class="marke-firma">${esc(S.einst.firma || "Firma noch nicht eingerichtet")}</div></div></div><button class="icon-btn" data-act="einst" aria-label="Einstellungen">${ic("settings")}</button></div></header>`;
    }
    let titel = "", sub = "", rechts = "";
    if (S.view === "vorlage") { titel = "Neues Protokoll"; sub = "Vorlage wählen"; }
    if (S.view === "einst") { titel = "Einstellungen"; sub = "Firma, Lizenz, Datensicherung"; }
    if (S.view === "protokoll" && S.p) {
      const t = FN.template(S.p.vorlage);
      titel = esc(S.p.kunde.name || t.name);
      sub = `<span class="mono">${esc(S.p.nr)}</span> · ${esc(t.name)}`;
      rechts = pill(S.p);
    }
    return `<header class="top"><div class="top-in"><button class="icon-btn" data-act="zurueck" aria-label="Zurück zur Übersicht">${ic("back")}</button><div class="top-titel"><strong id="kopf-titel">${titel}</strong><span>${sub}</span></div>${rechts}</div></header>`;
  }
  const bar = (inner) => `<div class="leiste"><div class="leiste-in">${inner}</div></div>`;
  function leiste() {
    if (S.view === "liste") return bar(`<button class="btn btn-primary" data-act="vorlage">${ic("plus")} Neues Protokoll</button>`);
    if (S.view !== "protokoll" || !S.p) return "";
    if (S.p.status !== "abgeschlossen") {
      const zurueck = S.step > 0 ? `<button class="btn btn-zurueck" data-act="step" data-i="${S.step - 1}" aria-label="Zurück zu ${STEPS[S.step - 1]}">${ic("back")}</button>` : "";
      const vor = S.step < 4
        ? `<button class="btn btn-primary" data-act="step" data-i="${S.step + 1}">Weiter: ${STEPS[S.step + 1]} ${ic("next")}</button>`
        : `<button class="btn btn-primary" data-act="abschliessen">${ic("lock")} Abschließen</button>`;
      return bar(zurueck + vor);
    }
    const d = S.pdf && S.pdf.id === S.p.id ? S.pdf : null;
    const ready = !!(d && d.blob), dis = ready ? "" : "disabled";
    if (d && d.fehler) return bar(`<button class="btn btn-primary" data-act="pdf-neu">${ic("undo")} PDF erneut erstellen</button>`);
    const ansehen = `<button class="btn btn-zurueck" data-act="pdf-vorschau" ${dis} aria-label="PDF ansehen">${ic("eye")}</button>`;
    if (ART && S.dl === null) return bar(`<button class="btn btn-primary" data-act="pdf-vorschau" ${dis}>${ic("eye")} ${ready ? "PDF ansehen" : "PDF wird erstellt …"}</button>`);
    if (!shareFiles()) return bar(`${ansehen}<button class="btn btn-primary" data-act="pdf-speichern" ${dis}>${ic("download")} ${ready ? "PDF speichern" : "PDF wird erstellt …"}</button>`);
    return bar(`${ansehen}<button class="btn btn-zurueck" data-act="pdf-speichern" ${dis} aria-label="PDF speichern">${ic("download")}</button><button class="btn btn-primary" data-act="pdf-teilen" ${dis}>${ic("share")} ${ready ? "PDF senden" : "PDF wird erstellt …"}</button>`);
  }

  function lizenzHinweis() {
    const st = S.lic;
    if (st.state === "ok") return "";
    if (st.state === "kulanz") return hinweis("warn", "alert", `Die Lizenz ist am ${fmtDay(st.bis)} abgelaufen. In ${st.kulanzRest} Tagen tragen PDFs wieder den Hinweis »Testversion«.`, kontaktZeile("Verlängern"));
    const text = {
      test: "Testversion: Alles funktioniert, aber jedes PDF trägt den Hinweis »Testversion«.",
      abgelaufen: `Die Lizenz ist am ${fmtDay(st.bis)} abgelaufen. PDFs tragen wieder den Hinweis »Testversion«.`,
      firma: `Die Lizenz gehört zu »${st.firma}«, eingetragen ist aber »${S.einst.firma}«. Der Firmenname muss übereinstimmen.`,
      ungueltig: st.fehler || "Der Lizenzschlüssel ist ungültig.",
    }[st.state];
    return hinweis(st.state === "test" ? "" : "fehler", st.state === "test" ? "lock" : "alert", text, `<button class="btn btn-klein" data-act="einst" data-ziel="lizenz">Lizenz eingeben</button>`);
  }

  function filtered() {
    const q = S.suche.trim().toLowerCase();
    const match = (p) => !q || [p.nr, p.kunde.name, p.ort, p.auftrag].join(" ").toLowerCase().includes(q);
    return [S.liste.filter((p) => p.status !== "abgeschlossen" && match(p)), S.liste.filter((p) => p.status === "abgeschlossen" && match(p))];
  }
  function karte(p) {
    const t = FN.template(p.vorlage), f = p.fotos[0], sch = p.fotos.filter((x) => x.schaden).length;
    return `<button class="karte" data-act="oeffnen" data-id="${esc(p.id)}"><span class="karte-bild">${f ? `<img data-foto="${esc(f.id)}" alt="">` : ic(t.icon)}</span><span class="karte-text"><strong>${esc(p.kunde.name || "Kunde noch nicht eingetragen")}</strong><span>${esc(p.ort || t.name)}</span><span><span class="mono">${esc(p.nr)}</span> · ${esc(t.name)} · ${anzahl(p.fotos.length, "Foto", "Fotos")}${sch ? ` · <span class="text-rot">${anzahl(sch, "Schaden", "Schäden")}</span>` : ""}</span><span class="karte-status">${pill(p)}</span></span></button>`;
  }
  function gruppen() {
    const [offen, fertig] = filtered();
    const g = (titel, list) => (list.length ? `<section class="gruppe"><div class="gruppe-titel"><h2>${titel}</h2><span class="muted small">${list.length}</span></div>${list.map(karte).join("")}</section>` : "");
    return g("In Arbeit", offen) + g("Abgeschlossen", fertig) || `<p class="muted">Kein Protokoll passt zu »${esc(S.suche)}«.</p>`;
  }
  function willkommen() {
    const schritt = (n, titel, text) => `<li><span class="ablauf-nr">${n}</span><div><strong>${titel}</strong><p class="muted small">${text}</p></div></li>`;
    return `<section class="blatt willkommen"><div class="willkommen-kopf"><div class="marke-zeichen gross">${ic("camera")}</div><div><h1>Willkommen bei FotoNachweis</h1><p class="muted">Fotoprotokolle mit Unterschrift. Fertig als PDF, bevor du vom Hof fährst.</p></div></div>
      <ol class="ablauf">${schritt(1, "Firma einrichten", "Name, Logo und Firmenfarbe stehen oben auf jedem PDF.")}${schritt(2, "Vor Ort fotografieren", "Raum für Raum vorher und nachher. Schäden rot markieren.")}${schritt(3, "Unterschreiben und senden", "Der Kunde unterschreibt mit dem Finger, das PDF geht per WhatsApp oder E-Mail raus.")}</ol>
      <div class="btn-row"><button class="btn btn-primary" data-act="einst">${ic("settings")} Firma einrichten</button></div></section>`;
  }
  function vListe() {
    let h = "";
    const neu = !DEMO && !S.einst.firma && !S.liste.length;
    if (DEMO) h += hinweis("", "image", ART ? "Vorführung mit Beispieldaten. Probier alles aus: neues Protokoll, Fotos, Schäden, Unterschrift, PDF. Beim nächsten Öffnen beginnt sie wieder mit den Beispielen." : "Vorführung mit Beispieldaten. Probier alles aus: neue Protokolle, Fotos, Unterschrift, PDF. Echte Protokolle liegen getrennt davon.");
    if (S.storeWarn) h += hinweis("fehler", "alert", "Dieser Browser speichert nichts dauerhaft (privater Modus?). Protokolle gehen beim Schließen verloren.");
    if (!S.einst.firma && !neu) h += hinweis("warn", "alert", "Trage zuerst deine Firmendaten und dein Logo ein. Sie stehen oben auf jedem PDF.", `<button class="btn btn-klein" data-act="einst">Firma einrichten</button>`);
    if (IOS && !STANDALONE && !ART) h += hinweis("warn", "alert", "iPhone: Lege FotoNachweis auf den Home-Bildschirm. Im Safari-Tab darf iOS gespeicherte Protokolle löschen, wenn die Seite 7 Tage nicht benutzt wurde.", `<button class="btn btn-klein" data-act="einst" data-ziel="installieren">So geht's</button>`);
    const fertig = S.liste.filter((p) => p.status === "abgeschlossen").length, ls = S.einst.letzteSicherung;
    const tage = ls ? Math.floor((Date.now() - new Date(ls)) / 86400000) : null;
    if (!DEMO && fertig >= 3 && (tage === null || tage >= SICHERUNG_TAGE)) {
      h += hinweis("warn", "save", tage === null ? `Du hast ${fertig} abgeschlossene Protokolle und noch keine Datensicherung. Die Protokolle liegen nur auf diesem Gerät.` : `Letzte Datensicherung vor ${tage} Tagen. Speichere eine neue, zum Beispiel in deiner E-Mail oder Cloud.`,
        `<button class="btn btn-klein" data-act="export">Sicherung speichern</button>`);
    }
    if (neu) return h + willkommen();
    h += lizenzHinweis();
    if (!S.liste.length) {
      return h + `<section class="blatt leer">${ic("camera")}<h2>Noch keine Protokolle</h2><p class="muted">Lege dein erstes Protokoll an: Kunde eintragen, Raum für Raum fotografieren, unterschreiben lassen. Das PDF geht direkt per WhatsApp oder E-Mail raus.</p></section>`;
    }
    return h + `<label class="suche"><span class="sr">Protokolle durchsuchen</span>${ic("search")}<input type="search" id="suche" placeholder="Kunde, Adresse oder Nummer" value="${esc(S.suche)}" data-suche autocomplete="off"></label><div id="gruppen" class="gruppe">${gruppen()}</div>`;
  }

  function vVorlage() {
    return `<section class="blatt"><div><h1>Was wird dokumentiert?</h1><p class="muted">Die Vorlage bringt passende Räume, Prüfpunkte, Zähler und Schlüssel mit. Im Protokoll lässt sich alles ändern.</p></div><div class="vorlagen">${FN.templates.map((t) => `<button class="vorlage" data-act="neu" data-tpl="${t.id}"><span class="vorlage-icon">${ic(t.icon)}</span><span><strong>${esc(t.name)}</strong><span>${esc(t.info)}</span></span></button>`).join("")}</div></section>`;
  }

  function stepDone(p, i) {
    if (i === 0) return !!(p.kunde.name.trim() && p.ort.trim());
    if (i === 1) return vorher(p).length > 0;
    if (i === 2) return p.pruefliste.length > 0 && p.pruefliste.every((x) => x.ok);
    if (i === 3) return nachher(p).length > 0;
    return false;
  }
  function vEditor() {
    const p = S.p, t = FN.template(p.vorlage);
    const nav = `<nav class="schritte" aria-label="Schritte">${STEPS.map((s, i) => {
      const done = stepDone(p, i);
      return `<button class="schritt ${done ? "erledigt" : ""}" data-act="step" data-i="${i}" ${i === S.step ? 'aria-current="step"' : ""}><span class="schritt-nr">${done && i !== S.step ? ic("check") : i + 1}</span><span class="schritt-label">${s}</span></button>`;
    }).join("")}</nav>`;
    const body = [() => stepAuftrag(p, t), () => stepFotos(p, "vorher"), () => stepPruef(p), () => stepFotos(p, "nachher"), () => stepAbschluss(p)][S.step]();
    return nav + body;
  }
  function feld(path, label, val, { type = "text", ph = "", req = false, auto = "off", mode = "" } = {}) {
    const id = `f-${path.replace(/\./g, "-")}`;
    return `<div class="feld"><label for="${id}">${esc(label)}${req ? ' <span class="pflicht" aria-hidden="true">*</span>' : ""}</label><input type="${type}" id="${id}" data-f="${path}" value="${esc(val)}" placeholder="${esc(ph)}" autocomplete="${auto}" ${mode ? `inputmode="${mode}"` : ""} ${req ? "required" : ""}></div>`;
  }
  const raumNeu = () => `<div class="check-neu"><input type="text" id="neuer-raum" placeholder="Raum oder Bereich hinzufügen, z. B. Dachboden" aria-label="Neuer Raum oder Bereich" autocomplete="off"><button class="btn" data-act="raum-neu">${ic("plus")} <span>Hinzufügen</span></button></div>`;
  function stepAuftrag(p, t) {
    const chips = p.raeume.map((r) => {
      const n = p.fotos.filter((f) => f.raum === r.id).length;
      return `<span class="chip">${ic("home")}<span>${esc(r.name)}${n ? ` <span class="muted">· ${n}</span>` : ""}</span><button data-act="raum-weg" data-id="${esc(r.id)}" aria-label="Raum entfernen: ${esc(r.name)}">${ic("x")}</button></span>`;
    }).join("");
    return `<section class="blatt"><div><h2>Auftrag</h2><p class="muted small">${esc(t.titel)}</p></div>
      <div class="felder">${feld("kunde.name", "Kunde / Auftraggeber", p.kunde.name, { req: true, ph: "Vor- und Nachname oder Firma" })}${feld("kunde.telefon", "Telefon", p.kunde.telefon, { type: "tel", ph: "für Rückfragen" })}${feld("kunde.email", "E-Mail", p.kunde.email, { type: "email", ph: "für den PDF-Versand" })}</div>
      <div class="felder">${feld("ort", "Einsatzort", p.ort, { req: true, ph: "Straße, Hausnummer, Etage, Ort" })}${feld("auftrag", "Auftrag / Bezeichnung", p.auftrag, { ph: "z. B. Auftrag 2026-118" })}</div>
      <div class="felder">${feld("datum", "Datum des Einsatzes", p.datum, { type: "date" })}${feld("mitarbeiter", "Mitarbeiter vor Ort", p.mitarbeiter, { ph: "Name" })}${t.felder.map((x) => feld(`felder.${x.key}`, x.label, p.felder[x.key] || "", { ph: x.ph })).join("")}</div>
    </section>
    <section class="blatt" id="raeume"><div><h2>Räume und Bereiche</h2><p class="muted small">Fotos werden Raum für Raum aufgenommen. Im PDF stehen Vorher und Nachher je Raum nebeneinander.</p></div>
      ${chips ? `<div class="chips">${chips}</div>` : '<p class="muted small">Noch keine Räume. Fotos landen dann unter »Fotos«.</p>'}${raumNeu()}</section>
    <div><button class="btn btn-klein btn-danger" data-act="loeschen">${ic("trash")} Entwurf löschen</button></div>`;
  }
  function fotoKachel(f, label, edit) {
    const zeit = `${fmtDT(f.zeit)} · ${QUELLE[f.quelle] || ""}${f.markiert ? " · markiert" : ""}`;
    return `<figure class="foto ${f.schaden ? "ist-schaden" : ""}" style="margin:0"><button class="foto-bild" data-act="ansehen" data-id="${esc(f.id)}" aria-label="Foto ${label} groß ansehen"><img data-foto="${esc(f.id)}" alt="Foto ${label}"><span class="foto-marke ${f.markiert ? "rot" : ""}">${label}</span>${f.schaden ? `<span class="foto-schaden">${ic("flag")} Schaden</span>` : ""}</button>
      <figcaption class="foto-info"><span class="foto-zeit">${zeit}</span>${edit
        ? `<input type="text" data-notiz="${esc(f.id)}" value="${esc(f.notiz)}" placeholder="${f.schaden ? "Schaden beschreiben, z. B. Kratzer 10 cm an der Tür" : "Notiz, z. B. Kratzer an der Tür"}" aria-label="Notiz zu Foto ${label}"><div class="foto-aktionen"><button class="btn btn-klein schaden-knopf" data-act="schaden" data-id="${esc(f.id)}" aria-pressed="${!!f.schaden}">${ic("flag")} Schaden</button><button class="btn btn-klein" data-act="markieren" data-id="${esc(f.id)}">${ic("pen")} Markieren</button><button class="btn btn-klein btn-danger" data-act="foto-loeschen" data-id="${esc(f.id)}" aria-label="Foto ${label} löschen">${ic("trash")}</button></div>`
        : (f.notiz ? `<p class="foto-notiz">${esc(f.notiz)}</p>` : "")}</figcaption></figure>`;
  }
  function uploadKnoepfe(phase, raum, name) {
    const r = esc(raum || "");
    return `<div class="raum-knoepfe"><label class="btn btn-primary btn-klein datei">${ic("camera")} Foto<input type="file" accept="image/*" capture="environment" data-upload="${phase}" data-raum="${r}" data-kamera="1" aria-label="${esc(name)}: Foto mit der Kamera aufnehmen"></label><label class="btn btn-klein datei">${ic("image")} <span>Galerie</span><input type="file" accept="image/*" multiple data-upload="${phase}" data-raum="${r}" aria-label="${esc(name)}: Fotos aus der Galerie wählen"></label></div>`;
  }
  function stepFotos(p, phase) {
    const nr = P.labels(p);
    const list = p.fotos.filter((f) => f.phase === phase);
    const titel = phase === "vorher" ? "Fotos vor Beginn" : "Fotos nach Abschluss";
    const tipp = phase === "vorher"
      ? "Raum für Raum fotografieren, bevor ihr anfangt. Vorhandene Schäden mit »Schaden« kennzeichnen und rot markieren."
      : "Dieselben Stellen noch einmal fotografieren. Das Vorher-Foto steht zum Vergleich dabei.";
    const kopf = `<section class="blatt"><div class="blatt-kopf"><div><h2>${titel}</h2><p class="muted small">${tipp}</p></div><span class="pill ${list.length ? "pill-fertig" : "pill-entwurf"}">${anzahl(list.length, "Foto", "Fotos")}</span></div></section>`;
    const karten = P.gruppen(p).map((g) => {
      const eigene = g[phase], ref = phase === "nachher" ? g.vorher : [];
      if (g.id === null && !eigene.length && p.raeume.length && !ref.length) {
        return `<section class="raum raum-rest"><div class="raum-kopf"><div><h3>Weitere Fotos</h3><span class="small muted">ohne Raum, z. B. Fassade oder Treppenhaus</span></div>${uploadKnoepfe(phase, null, "Weitere Fotos")}</div></section>`;
      }
      return `<section class="raum" data-raum-karte="${esc(g.id || "")}"><div class="raum-kopf"><div><h3>${esc(g.name)}</h3><span class="small muted">${eigene.length ? anzahl(eigene.length, "Foto", "Fotos") : "noch kein Foto"}</span></div>${uploadKnoepfe(phase, g.id, g.name)}</div>
        ${ref.length ? `<div class="referenz"><span class="etikett">So sah es vorher aus</span><div class="referenz-bilder">${ref.map((f) => `<button class="referenz-bild" data-act="ansehen" data-id="${esc(f.id)}" aria-label="Vorher-Foto ${nr.get(f.id)} ansehen"><img data-foto="${esc(f.id)}" alt=""><span>${nr.get(f.id)}</span></button>`).join("")}</div></div>` : ""}
        ${eigene.length ? `<div class="fotos">${eigene.map((f) => fotoKachel(f, nr.get(f.id), true)).join("")}</div>` : ""}</section>`;
    }).join("");
    return `${kopf}${karten}<section class="blatt">${raumNeu()}</section>`;
  }
  function stepPruef(p) {
    const done = p.pruefliste.filter((x) => x.ok).length;
    const reihe = (list, key, arten) => list.map((z) => `<div class="reihe ${key === "s" ? "zwei" : ""}">${arten.map(([k, ph, mode]) => `<input type="text" data-${key}="${z.id}" data-k="${k}" value="${esc(z[k])}" placeholder="${ph}" aria-label="${ph}${k !== "art" ? " " + esc(z.art) : ""}" ${mode ? `inputmode="${mode}"` : ""}>`).join("")}<button class="check-del" data-act="${key === "z" ? "zaehler" : "schluessel"}-weg" data-id="${z.id}" aria-label="Zeile entfernen">${ic("x")}</button></div>`).join("");
    return `<section class="blatt"><div class="blatt-kopf"><div><h2>Prüfliste</h2><p class="muted small">Antippen zum Abhaken.</p></div><span class="pill ${p.pruefliste.length && done === p.pruefliste.length ? "pill-fertig" : "pill-entwurf"}">${done} von ${p.pruefliste.length}</span></div>
      <div class="checks" role="group" aria-label="Prüfliste">${p.pruefliste.map((x) => `<div class="check" role="checkbox" tabindex="0" aria-checked="${!!x.ok}" data-act="haken" data-id="${x.id}"><span class="check-box">${ic("check")}</span><span>${esc(x.text)}</span><button class="check-del" data-act="punkt-weg" data-id="${x.id}" aria-label="Punkt entfernen: ${esc(x.text)}">${ic("x")}</button></div>`).join("")}</div>
      <div class="check-neu"><input type="text" id="neuer-punkt" placeholder="Eigenen Prüfpunkt hinzufügen" aria-label="Eigener Prüfpunkt" autocomplete="off"><button class="btn" data-act="punkt-neu">${ic("plus")} <span>Hinzufügen</span></button></div>
    </section>
    <section class="blatt"><h2>Zählerstände</h2>${p.zaehler.length ? `<div class="reihen">${reihe(p.zaehler, "z", [["art", "Zähler"], ["nummer", "Zählernummer"], ["stand", "Stand", "decimal"]])}</div>` : ""}<div><button class="btn btn-klein" data-act="zaehler-neu">${ic("plus")} Zähler hinzufügen</button></div></section>
    <section class="blatt"><h2>Schlüssel</h2>${p.schluessel.length ? `<div class="reihen">${reihe(p.schluessel, "s", [["art", "Schlüssel"], ["anzahl", "Anzahl", "numeric"]])}</div>` : ""}<div><button class="btn btn-klein" data-act="schluessel-neu">${ic("plus")} Schlüssel hinzufügen</button></div></section>
    <section class="blatt"><div class="feld"><label for="f-notizen">Notizen</label><textarea id="f-notizen" data-f="notizen" placeholder="Besonderheiten, Absprachen, Restarbeiten">${esc(p.notizen)}</textarea></div></section>`;
  }
  function sigBlock(who, title, s) {
    return `<div class="unterschrift"><div class="sig-kopf"><h2>${title}</h2><button class="btn btn-klein" data-act="sig-leeren" data-wer="${who}">Neu</button></div>
      ${feld(`unterschriften.${who}.name`, "Name in Druckbuchstaben", s.name, {})}
      <div class="sig-feld"><canvas data-pad="${who}" role="img" aria-label="${title}: mit dem Finger hier unterschreiben"></canvas><span class="sig-x" aria-hidden="true">✕</span><span class="sig-linie"></span><span class="sig-hilfe">${s.striche.length ? "" : "Mit dem Finger unterschreiben"}</span></div></div>`;
  }
  function kennzahlen(p) {
    const v = vorher(p).length, n = nachher(p).length, done = p.pruefliste.filter((x) => x.ok).length;
    const raeume = P.gruppen(p).filter((g) => g.vorher.length + g.nachher.length).length, sch = p.fotos.filter((f) => f.schaden).length, d = P.dauer(p);
    const k = [
      [String(p.fotos.length), "Fotos", `${v} vorher · ${n} nachher`, ""],
      [String(raeume), raeume === 1 ? "Raum" : "Räume", "mit Fotos", ""],
      p.pruefliste.length ? [`${done}/${p.pruefliste.length}`, "Prüfliste", done === p.pruefliste.length ? "vollständig" : `${p.pruefliste.length - done} offen`, done === p.pruefliste.length ? "gut" : ""] : null,
      [String(sch), sch === 1 ? "Schaden" : "Schäden", sch ? "dokumentiert" : "keine festgestellt", sch ? "rot" : "gut"],
      d !== null ? [P.fmtDauer(d), "Arbeitszeit", `${p.zeiten.beginn} bis ${p.zeiten.ende} Uhr`, ""] : null,
    ].filter(Boolean);
    return `<div class="kennzahlen">${k.map(([w, l, s, c]) => `<div class="kennzahl ${c}"><strong>${esc(w)}</strong><span>${esc(l)}</span><small>${esc(s)}</small></div>`).join("")}</div>`;
  }
  function stepAbschluss(p) {
    const done = p.pruefliste.filter((x) => x.ok).length, u = p.unterschriften;
    const auftragOk = p.kunde.name.trim() && p.ort.trim();
    const v = vorher(p).length, n = nachher(p).length;
    const ohneNachher = P.gruppen(p).filter((g) => g.id && g.vorher.length && !g.nachher.length).map((g) => g.name);
    const items = [
      [auftragOk ? "ok" : "fehlt", auftragOk ? `${p.kunde.name}, ${p.ort}` : "Kunde und Einsatzort fehlen (Schritt 1)"],
      [v ? "ok" : "warn", v ? `${anzahl(v, "Foto", "Fotos")} vor Beginn` : "Keine Fotos vor Beginn"],
      [!p.pruefliste.length || done === p.pruefliste.length ? "ok" : "warn", p.pruefliste.length ? `${done} von ${p.pruefliste.length} Prüfpunkten erledigt` : "Keine Prüfpunkte"],
      [n ? "ok" : "warn", n ? `${anzahl(n, "Foto", "Fotos")} nach Abschluss` : "Keine Fotos nach Abschluss"],
      ohneNachher.length ? ["warn", `Noch kein Nachher-Foto: ${ohneNachher.join(", ")}`] : null,
    ].filter(Boolean);
    const li = ([cls, text]) => `<li class="${cls}">${ic(cls === "ok" ? "check" : "alert")}<span>${esc(text)}</span></li>`;
    const fehler = S.fehler && S.fehler.length
      ? `<div class="hinweis fehler" id="fehler" tabindex="-1">${ic("alert")}<div><p><strong>Noch nicht fertig:</strong></p><ul class="anleitung">${S.fehler.map((f) => `<li>${esc(f)}</li>`).join("")}</ul></div></div>` : "";
    const d = P.dauer(p);
    const zeit = (k, label) => `<div class="feld"><label for="z-${k}">${label}</label><div class="zeit-zeile"><input type="time" id="z-${k}" data-zeit="${k}" value="${esc(p.zeiten[k] || "")}"><button class="btn btn-klein" data-act="zeit-jetzt" data-k="${k}">Jetzt</button></div></div>`;
    return `${fehler}<section class="blatt"><h2>Zusammenfassung</h2>${kennzahlen(p)}<ul class="liste-status">${items.map(li).join("")}</ul></section>
      <section class="blatt"><div><h2>Arbeitszeit</h2><p class="muted small">Der Beginn wird beim ersten Foto eingetragen, das Ende beim Abschließen. Beides lässt sich ändern.</p></div><div class="felder">${zeit("beginn", "Beginn")}${zeit("ende", "Ende")}</div><p class="small" id="dauer">${d !== null ? `Dauer: <strong>${P.fmtDauer(d)}</strong>` : ""}</p></section>
      <section class="blatt"><div class="feld"><label for="f-bestaetigung">Bestätigungstext</label><textarea id="f-bestaetigung" data-f="bestaetigung">${esc(p.bestaetigung)}</textarea></div>
        <div class="feld"><label for="f-anmerkungen">Anmerkungen des Kunden</label><textarea id="f-anmerkungen" data-f="anmerkungen" placeholder="z. B. Kratzer im Flur war schon vorher da. Oder: Beanstandung am Fenster im Bad.">${esc(p.anmerkungen)}</textarea></div></section>
      <section class="blatt">${sigBlock("mitarbeiter", "Unterschrift Mitarbeiter", u.mitarbeiter)}</section>
      <section class="blatt"><label class="schalter"><input type="checkbox" id="abwesend" data-abwesend ${u.kundeAbwesend ? "checked" : ""}> Kunde ist nicht anwesend</label>
        ${u.kundeAbwesend ? feld("unterschriften.abwesendGrund", "Grund", u.abwesendGrund, { req: true, ph: "z. B. Schlüssel vom Hausmeister erhalten" }) : sigBlock("kunde", "Unterschrift Kunde", u.kunde)}</section>
      ${hinweis("", "lock", "Mit »Abschließen« wird das Protokoll gesperrt und bekommt einen Prüfcode. Danach sind nur noch Nachträge möglich.")}`;
  }

  function siegel(p) {
    const ver = S.verify[p.id];
    const text = ver === undefined ? "Wird geprüft …" : ver ? `Unverändert seit ${fmtDT(p.abgeschlossen)}` : "Achtung: Die gespeicherten Daten passen nicht mehr zum Prüfcode.";
    return `<section class="siegel ${ver === false ? "gebrochen" : ""}" aria-live="polite">${ic(ver === false ? "alert" : "shield")}<div><div class="etikett">Prüfcode</div><div class="mono">${esc(p.pruefcode)}</div><p class="small">${text}</p></div></section>`;
  }
  const nachrichtText = (p) => (S.nachricht && S.nachricht.id === p.id ? S.nachricht.text : P.nachricht(p, S.einst, FN.template(p.vorlage)));
  function vDetail() {
    const p = S.p, t = FN.template(p.vorlage), u = p.unterschriften, nr = P.labels(p), d = P.dauer(p);
    const daten = [
      ["Auftraggeber", [p.kunde.name, p.kunde.telefon, p.kunde.email].filter(Boolean).join("\n")], ["Einsatzort", p.ort], ["Auftrag", p.auftrag],
      ["Datum", fmtDay(p.datum)], ["Mitarbeiter", p.mitarbeiter],
      ["Arbeitszeit", p.zeiten.beginn ? `${p.zeiten.beginn}${p.zeiten.ende ? ` bis ${p.zeiten.ende}` : ""} Uhr${d !== null ? ` (${P.fmtDauer(d)})` : ""}` : ""],
      ...t.felder.map((f) => [f.label, p.felder[f.key]]),
    ].filter(([, v]) => v && String(v).trim());
    const z = p.zaehler.filter((x) => (x.nummer || x.stand || "").trim()), s = p.schluessel.filter((x) => String(x.anzahl || "").trim());
    const kacheln = (list) => `<div class="fotos">${list.map((f) => fotoKachel(f, nr.get(f.id), false)).join("")}</div>`;
    const doku = P.gruppen(p).filter((g) => g.vorher.length + g.nachher.length).map((g) => {
      const beide = g.vorher.length && g.nachher.length;
      return `<div class="raum-doku"><h3>${ic("home")} ${esc(g.name)}</h3>${beide
        ? `<div class="vergleich"><div><span class="etikett">Vorher</span>${kacheln(g.vorher)}</div><div><span class="etikett">Nachher</span>${kacheln(g.nachher)}</div></div>`
        : `${g.nachher.length ? '<span class="etikett">Nachher</span>' : '<span class="etikett">Vorher</span>'}${kacheln([...g.vorher, ...g.nachher])}`}</div>`;
    }).join("");
    const schaeden = P.schaeden(p);
    const sigImg = (rolle, x) => `<div class="sig-bild">${x && x.png ? `<img src="${esc(x.png)}" alt="Unterschrift ${rolle}">` : ""}<strong>${esc(rolle)}${x && x.name ? `: ${esc(x.name)}` : ""}</strong>${x && x.zeit ? `<span class="small muted">${fmtDT(x.zeit)}</span>` : ""}</div>`;
    return `${siegel(p)}
      ${FN.license.gilt(S.lic) ? "" : hinweis("warn", "lock", "Testversion: Das PDF trägt den Hinweis »Testversion«.", `<button class="btn btn-klein" data-act="einst" data-ziel="lizenz">Lizenz eingeben</button>`)}
      <section class="blatt"><div><h2>${esc(t.titel)}</h2><p class="muted small">Abgeschlossen am ${fmtDT(p.abgeschlossen)}</p></div>${kennzahlen(p)}<dl class="daten">${daten.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl></section>
      ${schaeden.length ? `<section class="blatt"><h2>Festgestellte Schäden</h2><div class="schaeden">${schaeden.map((f, i) => `<button class="schaden-zeile" data-act="ansehen" data-id="${esc(f.id)}"><span class="schaden-bild"><img data-foto="${esc(f.id)}" alt=""></span><span><strong>Schaden ${i + 1}: ${esc(P.raumName(p, f.raum) || "ohne Raum")}</strong><span class="small muted">${nr.get(f.id)} · ${f.phase === "vorher" ? "bei Ankunft bereits vorhanden" : "nach der Arbeit festgestellt"}</span><span class="small">${esc(f.notiz || "Keine Beschreibung")}</span></span></button>`).join("")}</div></section>` : ""}
      ${p.pruefliste.length ? `<section class="blatt"><h2>Prüfliste</h2><div class="checks">${p.pruefliste.map((x) => `<div class="check-lese ${x.ok ? "" : "offen"}">${ic(x.ok ? "check" : "x")}<span>${esc(x.text)}${x.ok ? "" : " (offen)"}</span></div>`).join("")}</div></section>` : ""}
      ${z.length ? `<section class="blatt"><h2>Zählerstände</h2><div class="tabelle-wrap"><table class="tabelle"><thead><tr><th>Zähler</th><th>Nummer</th><th>Stand</th></tr></thead><tbody>${z.map((x) => `<tr><td>${esc(x.art)}</td><td class="mono">${esc(x.nummer)}</td><td class="mono">${esc(x.stand)}</td></tr>`).join("")}</tbody></table></div></section>` : ""}
      ${s.length ? `<section class="blatt"><h2>Schlüssel</h2><div class="tabelle-wrap"><table class="tabelle"><thead><tr><th>Schlüssel</th><th>Anzahl</th></tr></thead><tbody>${s.map((x) => `<tr><td>${esc(x.art)}</td><td class="mono">${esc(x.anzahl)}</td></tr>`).join("")}</tbody></table></div></section>` : ""}
      ${(p.notizen || "").trim() ? `<section class="blatt"><h2>Notizen</h2><p style="white-space:pre-line">${esc(p.notizen)}</p></section>` : ""}
      <section class="blatt"><h2>Fotodokumentation</h2>${doku || '<p class="muted small">Keine Fotos.</p>'}</section>
      <section class="blatt"><h2>Bestätigung</h2><p>${esc(p.bestaetigung)}</p>${(p.anmerkungen || "").trim() ? `<div><div class="etikett">Anmerkungen des Kunden</div><p style="white-space:pre-line">${esc(p.anmerkungen)}</p></div>` : ""}
        <div class="sig-bilder">${u.kundeAbwesend ? `<div class="sig-bild"><p class="muted">Kunde nicht anwesend. Grund: ${esc(u.abwesendGrund)}</p><strong>Auftraggeber</strong></div>` : sigImg("Auftraggeber", u.kunde)}${sigImg("Mitarbeiter", u.mitarbeiter)}</div></section>
      <section class="blatt" id="nachricht"><div><h2>Nachricht an den Kunden</h2><p class="muted small">${shareFiles() ? "Wird beim Senden des PDFs mitgeschickt. Du kannst den Text anpassen." : "Zum Einfügen in WhatsApp oder E-Mail, zusammen mit dem PDF."}</p></div>
        <textarea id="nachricht-text" data-nachricht rows="9" aria-label="Nachricht an den Kunden">${esc(nachrichtText(p))}</textarea>
        <div class="btn-row"><button class="btn" data-act="nachricht-kopieren">${ic("copy")} Text kopieren</button></div></section>
      <section class="blatt"><div class="blatt-kopf"><h2>Nachträge</h2><button class="btn btn-klein" data-act="nachtrag">${ic("plus")} Nachtrag</button></div>${(p.nachtraege || []).length ? p.nachtraege.map((n) => `<div><div class="etikett">${fmtDT(n.zeit)}${n.von ? ` · ${esc(n.von)}` : ""}</div><p style="white-space:pre-line">${esc(n.text)}</p></div>`).join("") : '<p class="muted small">Ergänzungen nach dem Abschluss, z. B. »Kunde hat sich am nächsten Tag wegen der Tür gemeldet«. Sie erscheinen mit Uhrzeit im PDF, das Protokoll selbst bleibt unverändert.</p>'}</section>
      <div><button class="btn btn-klein btn-danger" data-act="loeschen">${ic("trash")} Protokoll löschen</button></div>`;
  }

  function vEinst() {
    const e = S.einst;
    const f = (k, label, { type = "text", ph = "", auto = "off" } = {}) => `<div class="feld"><label for="e-${k}">${label}</label><input type="${type}" id="e-${k}" data-e="${k}" value="${esc(e[k])}" placeholder="${esc(ph)}" autocomplete="${auto}"></div>`;
    const farbe = (e.farbe || STANDARD_FARBE).toUpperCase();
    const eigene = !FARBEN.some(([hex]) => hex === farbe);
    const speicherText = { geraet: "liegen nur auf diesem Gerät", arbeitsspeicher: "liegen nur vorübergehend in diesem Browserfenster", vorfuehrung: "bleiben in der Vorführung nur bis zum Schließen erhalten" }[FN.store.mode];
    return `<section class="blatt" id="firma"><div><h2>Deine Firma</h2><p class="muted small">Steht oben auf jedem PDF.</p></div>
        <div class="felder">${f("firma", "Firmenname", { ph: "z. B. Becker Entrümpelung", auto: "organization" })}${f("inhaber", "Inhaber", { ph: "Vor- und Nachname" })}</div>
        <div class="felder">${f("strasse", "Straße und Hausnummer", { auto: "address-line1" })}${f("ort", "PLZ und Ort", { auto: "address-level2" })}</div>
        <div class="felder">${f("telefon", "Telefon", { type: "tel", auto: "tel" })}${f("email", "E-Mail", { type: "email", auto: "email" })}${f("web", "Webseite", { type: "url", ph: "optional" })}</div>
        <div class="feld"><span class="label">Logo</span><div class="logo-zeile"><div class="logo-vorschau">${e.logo ? `<img src="${esc(e.logo)}" alt="Logo">` : "kein Logo"}</div><label class="btn btn-klein datei">${ic("upload")} Logo wählen<input type="file" id="logo-datei" accept="image/png,image/jpeg,image/webp" aria-label="Logo wählen"></label>${e.logo ? `<button class="btn btn-klein btn-danger" data-act="logo-weg">Entfernen</button>` : ""}</div></div>
        <div class="feld"><span class="label" id="farbe-label">Firmenfarbe im PDF</span>
          <div class="farben" role="radiogroup" aria-labelledby="farbe-label">${FARBEN.map(([hex, name]) => `<button class="farbe" role="radio" aria-checked="${hex === farbe}" data-act="farbe" data-farbe="${hex}" style="--f:${hex}" aria-label="${name}" title="${name}"></button>`).join("")}<label class="farbe eigene ${eigene ? "an" : ""}" style="--f:${esc(farbe)}" title="Eigene Farbe"><input type="color" data-e="farbe" value="${esc(farbe.toLowerCase())}" aria-label="Eigene Farbe wählen">${ic("palette")}</label></div>
          <div class="pdf-mini" aria-hidden="true" style="--f:${esc(farbe)}"><div class="pdf-mini-kopf">${e.logo ? `<img src="${esc(e.logo)}" alt="">` : "<span></span>"}<b>${esc(e.firma || "Deine Firma")}</b></div><i></i><strong>Protokoll</strong><div class="pdf-mini-blick"><span></span><span></span><span></span></div></div>
          <p class="muted small">Für den Balken oben, Überschriften und Kennzahlen im PDF. Lädst du ein Logo hoch, schlägt die App die Farbe aus dem Logo vor.</p></div>
      </section>
      <section class="blatt"><h2>Protokolle</h2><div class="felder">${f("mitarbeiter", "Standard-Mitarbeiter", { ph: "wird in neue Protokolle eingetragen" })}${f("praefix", "Kürzel für Nummern", { ph: "FP" })}</div><p class="muted small">Nächstes Protokoll: <span class="mono" id="naechste-nr">${esc(nextNr(false))}</span></p></section>
      ${lizenzBlatt()}
      <section class="blatt" id="sicherung"><div><h2>Datensicherung</h2><p class="muted small">Alle Protokolle und Fotos ${speicherText}. Speichere einmal im Monat eine Sicherung, zum Beispiel in deiner E-Mail oder Cloud. Geht das Handy verloren, lädst du sie auf dem neuen Gerät.</p></div>
        <p class="small" id="speicher-info">${anzahl(S.liste.length, "Protokoll", "Protokolle")}</p>${e.letzteSicherung ? `<p class="small muted">Letzte Sicherung: ${fmtDT(e.letzteSicherung)}</p>` : ""}
        <div class="btn-row"><button class="btn" data-act="export">${ic("save")} Sicherung speichern</button><label class="btn datei">${ic("upload")} Sicherung laden<input type="file" id="import-datei" accept="application/json,.json" aria-label="Sicherung laden"></label></div></section>
      <section class="blatt" id="installieren"><h2>App aufs Handy holen</h2><ol class="anleitung"><li><strong>iPhone:</strong> in Safari unten auf Teilen tippen, dann »Zum Home-Bildschirm«.</li><li><strong>Android:</strong> in Chrome oben rechts das Menü öffnen, dann »App installieren« oder »Zum Startbildschirm hinzufügen«.</li></ol><p class="muted small">Danach startet FotoNachweis wie eine normale App und funktioniert auch ohne Internet.</p></section>
      <section class="blatt"><h2>Hilfe</h2>${kontaktZeile("Fragen, Lizenz, Einrichtung")}<p class="muted small">FotoNachweis ${VERSION}. Die Unterschrift mit dem Finger ist eine einfache elektronische Signatur. Zusammen mit Fotos, Uhrzeiten und Prüfcode dient sie als Beweis, ersetzt aber keine gesetzlich vorgeschriebene Schriftform.</p></section>`;
  }
  function lizenzBlatt() {
    const st = S.lic;
    const gilt = FN.license.gilt(st);
    const karte = gilt
      ? `<div class="lizenz-karte"><span class="pill pill-fertig" style="justify-self:start">${ic("check")} Lizenziert</span><strong>${esc(st.firma)}</strong><span class="small muted">Paket ${esc(st.paket)} · gültig bis ${fmtDay(st.bis)}${st.nr ? ` · ${esc(st.nr)}` : ""}</span>${st.state === "kulanz" ? `<span class="small">Abgelaufen, noch ${st.kulanzRest} Tage Kulanz.</span>` : ""}</div>`
      : `<div class="lizenz-karte"><span class="pill pill-test" style="justify-self:start">Testversion</span><span class="small">${esc({ test: "Noch keine Lizenz eingetragen.", abgelaufen: `Abgelaufen am ${fmtDay(st.bis)}.`, firma: `Die eingetragene Lizenz gehört zu »${st.firma}«.`, ungueltig: st.fehler || "Ungültiger Schlüssel." }[st.state] || "")}</span></div>`;
    const eingabe = !gilt || S.licEdit;
    const msg = S.licMsg ? hinweis(S.licMsg.ok ? "ok" : "fehler", S.licMsg.ok ? "check" : "alert", S.licMsg.text, S.licFirma ? `<button class="btn btn-klein" data-act="firma-uebernehmen">Firmennamen »${esc(S.licFirma)}« übernehmen</button>` : "") : "";
    return `<section class="blatt" id="lizenz"><div><h2>Lizenz</h2><p class="muted small">Ohne Lizenz funktioniert alles, aber jedes PDF trägt den Hinweis »Testversion«. Die Lizenz gilt für den Firmennamen oben.</p></div>${karte}
      ${eingabe ? `<div class="feld"><label for="lizenz-text">Lizenzschlüssel</label><textarea id="lizenz-text" class="lizenz" data-lizenz placeholder="FN1-…" spellcheck="false" autocapitalize="off" autocomplete="off">${esc(S.licEntwurf ?? (gilt ? "" : S.einst.lizenz))}</textarea></div>${msg}
        <div class="btn-row"><button class="btn btn-primary" data-act="lizenz-aktivieren">${ic("check")} Lizenz aktivieren</button>${DEMO && window.FN_DEMO_LIZENZ ? '<button class="btn" data-act="demo-lizenz">Beispiel-Lizenz einsetzen</button>' : ""}</div>`
        : `${msg}<div><button class="btn btn-klein" data-act="lizenz-aendern">Anderen Schlüssel eingeben</button></div>`}
      ${kontaktZeile("Lizenz kaufen oder verlängern")}</section>`;
  }

  /* ---------- Fenster ---------- */
  function sheet(html, { onOpen } = {}) {
    const el = document.createElement("div");
    el.className = "schleier";
    el.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`;
    const close = () => { el.remove(); document.removeEventListener("keydown", key); document.body.classList.remove("no-scroll"); };
    const key = (e) => { if (e.key === "Escape") close(); };
    el.addEventListener("click", (e) => { if (e.target === el || e.target.closest("[data-sheet-close]")) close(); });
    document.addEventListener("keydown", key);
    document.body.appendChild(el);
    document.body.classList.add("no-scroll");
    if (onOpen) onOpen(el, close);
    return close;
  }
  function bestaetigen(titel, text, ok, fn) {
    sheet(`<h2>${esc(titel)}</h2><p class="muted">${esc(text)}</p><div class="btn-row"><button class="btn" data-sheet-close>Abbrechen</button><button class="btn btn-primary" data-ok style="background:var(--markierung);border-color:var(--markierung)">${esc(ok)}</button></div>`, {
      onOpen: (el, close) => {
        const b = $("[data-ok]", el); b.focus();
        b.addEventListener("click", async () => { close(); try { await fn(); } catch (e) { toast(fehlerText(e), 5000); } });
      },
    });
  }
  /* Foto groß: blättern, Raum ändern, als Schaden kennzeichnen */
  async function ansehen(id) {
    const p = S.p;
    if (!p || !p.fotos.some((x) => x.id === id)) return;
    const nr = P.labels(p);
    const reihe = P.gruppen(p).flatMap((g) => [...g.vorher]).concat(P.gruppen(p).flatMap((g) => [...g.nachher]));
    let i = reihe.findIndex((x) => x.id === id);
    const offen = p.status !== "abgeschlossen";
    const { el, close } = overlay("ansicht", "Foto");
    let geaendert = false;
    el.onClose = () => { if (geaendert && S.p === p) render(); };
    const zeichnen = async () => {
      const f = reihe[i], label = nr.get(f.id), raum = P.raumName(p, f.raum);
      const optionen = [...p.raeume.map((r) => [r.id, r.name]), ["", p.raeume.length ? "Weitere Fotos (ohne Raum)" : "Fotos"]];
      el.setAttribute("aria-label", `Foto ${label}`);
      el.innerHTML = `<div class="ansicht-top"><div class="ansicht-titel"><strong class="mono">${label}</strong>${raum ? `<span>${esc(raum)}</span>` : ""}${f.schaden ? `<span class="foto-schaden statisch">${ic("flag")} Schaden</span>` : ""}</div><button class="btn btn-ghost-inv" data-zu>${ic("x")} Schließen</button></div>
        <div class="ansicht-bild"><img alt="Foto ${label}" src="${await photoURL(f.id)}">${reihe.length > 1 ? `<button class="ansicht-pfeil links" data-nav="-1" aria-label="Vorheriges Foto">${ic("back")}</button><button class="ansicht-pfeil rechts" data-nav="1" aria-label="Nächstes Foto">${ic("next")}</button>` : ""}</div>
        <div class="ansicht-unten"><p>${i + 1} von ${reihe.length} · ${f.phase === "vorher" ? "vor Beginn" : "nach Abschluss"} · ${fmtDT(f.zeit)} · ${QUELLE[f.quelle] || ""}${f.notiz ? ` · ${esc(f.notiz)}` : ""}</p>
          ${offen ? `<div class="ansicht-werkzeug"><label class="ansicht-feld"><span>Raum</span><select data-raum-wahl aria-label="Raum für dieses Foto">${optionen.map(([rid, n]) => `<option value="${esc(rid)}" ${(f.raum || "") === rid ? "selected" : ""}>${esc(n)}</option>`).join("")}</select></label><button class="btn btn-ghost-inv btn-klein" data-schaden aria-pressed="${!!f.schaden}">${ic("flag")} ${f.schaden ? "Kein Schaden" : "Als Schaden kennzeichnen"}</button>${f.markiert ? '<button class="btn btn-ghost-inv btn-klein" data-weg>Markierung entfernen</button>' : ""}</div>` : ""}</div>`;
    };
    const gehe = async (d) => { i = (i + d + reihe.length) % reihe.length; await zeichnen(); const b = $(`[data-nav="${d}"]`, el); if (b) b.focus(); };
    el.addEventListener("click", async (e) => {
      try {
        if (e.target.closest("[data-zu]")) { close(); return; }
        const nav = e.target.closest("[data-nav]");
        if (nav) { await gehe(+nav.dataset.nav); return; }
        const f = reihe[i];
        if (e.target.closest("[data-schaden]")) { f.schaden = !f.schaden; geaendert = true; await saveP(); await zeichnen(); $("[data-schaden]", el).focus(); toast(f.schaden ? "Als Schaden gekennzeichnet" : "Kennzeichnung entfernt"); }
        if (e.target.closest("[data-weg]")) { await markierungWeg(f.id); await zeichnen(); }
      } catch (err) { toast(fehlerText(err), 5000); }
    });
    el.addEventListener("change", async (e) => {
      if (!e.target.matches("[data-raum-wahl]")) return;
      reihe[i].raum = e.target.value || null; geaendert = true;
      await saveP(); await zeichnen(); toast("Raum geändert");
    });
    el.onKey = (e) => { if (e.key === "ArrowRight") gehe(1); if (e.key === "ArrowLeft") gehe(-1); };
    await zeichnen();
    $("[data-zu]", el).focus();
  }
  function nachtragFenster() {
    sheet(`<h2>Nachtrag</h2><p class="muted small">Erscheint mit Datum und Uhrzeit im PDF. Das unterschriebene Protokoll bleibt unverändert.</p><div class="feld"><label for="nachtrag-text">Text</label><textarea id="nachtrag-text" placeholder="z. B. Kunde meldet sich wegen der Kellertür, Termin am Freitag"></textarea></div><div class="btn-row"><button class="btn" data-sheet-close>Abbrechen</button><button class="btn btn-primary" data-ok>Nachtrag speichern</button></div>`, {
      onOpen: (el, close) => {
        const ta = $("#nachtrag-text", el); ta.focus();
        $("[data-ok]", el).addEventListener("click", async () => {
          const text = ta.value.trim();
          if (!text) { ta.focus(); return; }
          S.p.nachtraege = S.p.nachtraege || [];
          S.p.nachtraege.push({ id: uid(), zeit: new Date().toISOString(), text, von: S.einst.mitarbeiter || "" });
          await saveP(); close(); render(); preparePdf(); toast("Nachtrag gespeichert");
        });
      },
    });
  }

  /* ---------- Navigation ---------- */
  function render() {
    destroyPads();
    let main = "";
    if (S.view === "liste") main = vListe();
    else if (S.view === "vorlage") main = vVorlage();
    else if (S.view === "einst") main = vEinst();
    else if (S.p) main = S.p.status === "abgeschlossen" ? vDetail() : vEditor();
    app.innerHTML = topbar() + `<main class="wrap" id="main">${main}</main>` + leiste();
    fillImages();
    if (S.view === "protokoll" && S.p && S.p.status !== "abgeschlossen" && S.step === 4) attachPads();
    if (S.view === "einst") speicherInfo();
  }
  function attachPads() {
    $$("canvas[data-pad]", app).forEach((cv) => {
      const s = S.p.unterschriften[cv.dataset.pad];
      S.pads.push(FN.signature.pad(cv, {
        strokes: s.striche,
        onChange: (st) => { s.striche = st; const h = cv.parentElement.querySelector(".sig-hilfe"); if (h) h.textContent = st.length ? "" : "Mit dem Finger unterschreiben"; saveSoon(); },
      }));
    });
  }
  function destroyPads() { S.pads.forEach((p) => p.destroy()); S.pads = []; }
  async function speicherInfo() {
    try {
      const est = navigator.storage && navigator.storage.estimate ? await navigator.storage.estimate() : null;
      const el = $("#speicher-info", app);
      if (el && est && est.usage && FN.store.mode === "geraet") el.textContent = `${anzahl(S.liste.length, "Protokoll", "Protokolle")} · ${fmtBytes(est.usage)} belegt`;
    } catch (e) { /* egal */ }
  }
  async function go(view, ziel) {
    await saveSoon.flush();
    if (view !== "protokoll") { S.p = null; S.fehler = null; }
    if (view === "liste") await loadList();
    S.view = view;
    render();
    scrollTop();
    if (ziel) { const el = document.getElementById(ziel); if (el) el.scrollIntoView({ block: "start" }); }
  }
  function prepStep() {
    const p = S.p;
    if (S.step === 4) {
      const u = p.unterschriften;
      if (!u.kunde.name.trim()) u.kunde.name = p.kunde.name;
      if (!u.mitarbeiter.name.trim()) u.mitarbeiter.name = p.mitarbeiter;
    }
  }
  async function oeffnen(id) {
    const p = P.normalize(await FN.store.getProtocol(id));
    if (!p) { toast("Protokoll nicht gefunden."); return; }
    S.p = p; S.view = "protokoll"; S.fehler = null; S.nachricht = null;
    // Bei jedem Öffnen neu prüfen, nie ein altes Ergebnis anzeigen
    if (p.status === "abgeschlossen") delete S.verify[p.id];
    S.step = [0, 1, 2, 3].find((i) => !stepDone(p, i)) ?? 4;
    if (S.step === 2 && p.pruefliste.length === 0) S.step = 3;
    prepStep();
    render(); scrollTop();
    if (p.status === "abgeschlossen") {
      hashOf(p).then((h) => { S.verify[p.id] = h === p.hash; const el = $(".siegel", app); if (el && S.p && S.p.id === p.id) el.outerHTML = siegel(p); })
        .catch(() => { S.verify[p.id] = undefined; });
      preparePdf();
    }
  }
  async function neuesProtokoll(tplId) {
    const p = makeProtocol(FN.template(tplId));
    await FN.store.putProtocol(p);
    await saveEinstNow();
    requestPersist();
    S.p = p; S.step = 0; S.view = "protokoll"; S.fehler = null;
    render(); scrollTop();
    const first = $("#f-kunde-name", app); if (first) first.focus();
  }
  async function abschliessen() {
    await saveSoon.flush();
    const fehler = pruefen(S.p);
    if (fehler.length) {
      S.fehler = fehler; render(); scrollTop();
      const box = $("#fehler", app); if (box) box.focus();
      return;
    }
    S.fehler = null;
    await finalize(S.p);
    await saveP();
    S.verify[S.p.id] = true;
    render(); scrollTop();
    toast("Abgeschlossen. Das PDF wird erstellt.");
    preparePdf();
  }
  async function loeschen() {
    const p = S.p;
    bestaetigen(p.status === "abgeschlossen" ? "Protokoll löschen?" : "Entwurf löschen?", `${p.nr}${p.kunde.name ? " · " + p.kunde.name : ""}: Fotos und Unterschriften werden endgültig gelöscht.`, "Endgültig löschen", async () => {
      p.fotos.forEach((f) => dropURL(f.id));
      await FN.store.deleteProtocol(p.id);
      S.p = null;
      await go("liste");
      toast("Gelöscht");
    });
  }
  function raumHinzu() {
    const inp = $("#neuer-raum", app), name = inp ? inp.value.trim() : "";
    if (!name) { if (inp) inp.focus(); return; }
    if (S.p.raeume.some((r) => r.name.toLowerCase() === name.toLowerCase())) { toast(`»${name}« gibt es schon.`); return; }
    S.p.raeume.push({ id: uid(), name }); saveSoon(); render();
    const neu = $("#neuer-raum", app); if (neu) neu.focus();
    toast(`Raum »${name}« hinzugefügt`);
  }
  function raumWeg(id) {
    const p = S.p, r = p.raeume.find((x) => x.id === id);
    if (!r) return;
    const weg = () => { p.fotos.forEach((f) => { if (f.raum === id) f.raum = null; }); p.raeume = p.raeume.filter((x) => x.id !== id); saveSoon(); render(); };
    const n = p.fotos.filter((f) => f.raum === id).length;
    if (!n) { weg(); return; }
    bestaetigen(`»${r.name}« entfernen?`, `${anzahl(n, "Foto bleibt", "Fotos bleiben")} erhalten und ${n === 1 ? "steht" : "stehen"} danach unter »Weitere Fotos«.`, "Raum entfernen", weg);
  }

  /* ---------- Einstellungen ---------- */
  /* Firmenfarbe aus dem Logo vorschlagen: die häufigste kräftige Farbe */
  function logoFarbe(c) {
    try {
      const k = document.createElement("canvas"); k.width = 48; k.height = 24;
      const x = k.getContext("2d"); x.drawImage(c, 0, 0, 48, 24);
      const d = x.getImageData(0, 0, 48, 24).data, eimer = new Map();
      for (let i = 0; i < d.length; i += 4) {
        const [r, g, b, a] = [d[i], d[i + 1], d[i + 2], d[i + 3]];
        const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
        if (a < 200 || mx < 40 || mx - mn < 50 || mn > 215) continue;
        const key = `${r >> 5},${g >> 5},${b >> 5}`;
        const e = eimer.get(key) || { n: 0, r: 0, g: 0, b: 0 };
        e.n++; e.r += r; e.g += g; e.b += b; eimer.set(key, e);
      }
      const best = [...eimer.values()].sort((a, b) => b.n - a.n)[0];
      if (!best || best.n < 6) return null;
      return "#" + [best.r, best.g, best.b].map((v) => Math.round(v / best.n).toString(16).padStart(2, "0")).join("").toUpperCase();
    } catch (e) { return null; }
  }
  async function logoWaehlen(file) {
    try {
      const bmp = await FN.image.loadBitmap(file);
      const w = bmp.naturalWidth || bmp.width, h = bmp.naturalHeight || bmp.height;
      const s = Math.min(1, 600 / w, 240 / h);
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(w * s)); c.height = Math.max(1, Math.round(h * s));
      c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
      S.einst.logo = c.toDataURL("image/png");
      const vorschlag = (S.einst.farbe || STANDARD_FARBE).toUpperCase() === STANDARD_FARBE ? logoFarbe(c) : null;
      if (vorschlag) S.einst.farbe = vorschlag;
      await saveEinstNow(); render(); toast(vorschlag ? "Logo gespeichert, Firmenfarbe aus dem Logo übernommen" : "Logo gespeichert");
    } catch (e) { toast("Dieses Bild kann nicht als Logo verwendet werden. Bitte PNG oder JPG wählen."); }
  }
  async function lizenzAktivieren(text) {
    const t = String(text ?? ($("#lizenz-text", app) || {}).value ?? "").replace(/\s+/g, "");
    S.licFirma = null;
    if (!t) { S.licMsg = { ok: false, text: "Bitte den Lizenzschlüssel einfügen." }; render(); go2lizenz(); return; }
    const st = await FN.license.status(t, S.einst.firma);
    S.licEntwurf = t;
    if (st.state === "ungueltig") { S.licMsg = { ok: false, text: st.fehler }; render(); go2lizenz(); return; }
    if (st.state === "firma") {
      S.licMsg = { ok: false, text: `Diese Lizenz gilt für »${st.firma}«. Bei »Deine Firma« steht ${S.einst.firma ? `»${S.einst.firma}«` : "noch nichts"}.` };
      S.licFirma = st.firma; render(); go2lizenz(); return;
    }
    S.einst.lizenz = t; await saveEinstNow();
    S.lic = st; S.licEntwurf = null; S.licEdit = false;
    S.licMsg = st.state === "abgelaufen" ? { ok: false, text: `Diese Lizenz ist am ${fmtDay(st.bis)} abgelaufen.` } : { ok: true, text: `Lizenz aktiviert für ${st.firma}. PDFs tragen keinen Testhinweis mehr.` };
    render(); go2lizenz();
  }
  const go2lizenz = () => { const el = $("#lizenz", app); if (el) el.scrollIntoView({ block: "start" }); };

  async function exportieren() {
    toast("Sicherung wird erstellt …", 10000);
    const protokolle = await FN.store.listProtocols();
    const fotos = (await FN.store.allPhotos()).map((r) => ({ id: r.id, protokollId: r.protokollId, type: r.type || "image/jpeg", buf: U.bufToB64(r.buf), orig: r.orig ? U.bufToB64(r.orig) : null }));
    const data = { app: "FotoNachweis", format: 1, version: VERSION, erstellt: new Date().toISOString(), einstellungen: S.einst, protokolle, fotos };
    const ok = await saveFile(`FotoNachweis-Sicherung-${isoDay()}.json`, new Blob([JSON.stringify(data)], { type: "application/json" }));
    if (!ok) return;
    S.einst.letzteSicherung = new Date().toISOString(); await saveEinstNow();
    if (S.view === "liste" || S.view === "einst") render();
    toast(`${anzahl(protokolle.length, "Protokoll", "Protokolle")} gesichert`);
  }
  async function importieren(file) {
    let data;
    try { data = JSON.parse(await file.text()); } catch (e) { toast("Diese Datei ist keine FotoNachweis-Sicherung."); return; }
    if (!data || data.app !== "FotoNachweis" || !Array.isArray(data.protokolle)) { toast("Diese Datei ist keine FotoNachweis-Sicherung."); return; }
    const vorhanden = new Set((await FN.store.listProtocols()).map((p) => p.id));
    const neu = data.protokolle.filter((p) => p && p.id && !vorhanden.has(p.id));
    const ids = new Set(neu.map((p) => p.id));
    for (const f of data.fotos || []) {
      if (ids.has(f.protokollId)) await FN.store.putPhoto({ id: f.id, protokollId: f.protokollId, type: f.type || "image/jpeg", buf: U.b64ToBuf(f.buf), orig: f.orig ? U.b64ToBuf(f.orig) : null });
    }
    for (const p of neu) await FN.store.putProtocol(P.normalize(p));
    const ein = data.einstellungen || {};
    if (!S.einst.firma && ein.firma) S.einst = { ...EINST0, ...ein, nummern: { ...(ein.nummern || {}) } };
    for (const [y, n] of Object.entries(ein.nummern || {})) S.einst.nummern[y] = Math.max(S.einst.nummern[y] || 0, n);
    await saveEinstNow(); await refreshLic(); await loadList();
    render();
    const doppelt = data.protokolle.length - neu.length;
    toast(`${neu.length} Protokolle geladen${doppelt ? `, ${doppelt} waren schon vorhanden` : ""}.`, 4000);
  }
  function kopieren(text) {
    const ok = () => toast("Text kopiert. Jetzt in WhatsApp oder E-Mail einfügen.");
    const markieren = () => { const ta = $("#nachricht-text", app); if (ta) { ta.focus(); ta.select(); } toast("Text ist markiert. Jetzt kopieren und einfügen.", 4000); };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, markieren);
      else markieren();
    } catch (e) { markieren(); }
  }

  /* ---------- Ereignisse ---------- */
  async function act(a, b) {
    const p = S.p;
    const item = (list) => list.find((x) => x.id === b.dataset.id);
    switch (a) {
      case "nachricht-kopieren": kopieren(($("#nachricht-text", app) || {}).value || nachrichtText(p)); break; // ohne await: muss im Klick passieren
      case "einst": await go("einst", b.dataset.ziel); break;
      case "zurueck": await go("liste"); break;
      case "vorlage": await go("vorlage"); break;
      case "neu": await neuesProtokoll(b.dataset.tpl); break;
      case "oeffnen": await oeffnen(b.dataset.id); break;
      case "step": await saveSoon.flush(); S.step = +b.dataset.i; S.fehler = null; prepStep(); render(); scrollTop(); break;
      case "haken": { const x = item(p.pruefliste); if (!x) break; x.ok = !x.ok; saveSoon(); render(); const el = $(`.check[data-id="${x.id}"]`, app); if (el) el.focus({ preventScroll: true }); break; }
      case "punkt-weg": p.pruefliste = p.pruefliste.filter((x) => x.id !== b.dataset.id); saveSoon(); render(); break;
      case "punkt-neu": {
        const inp = $("#neuer-punkt", app);
        if (!inp.value.trim()) { inp.focus(); break; }
        p.pruefliste.push({ id: uid(), text: inp.value.trim(), ok: false }); saveSoon(); render();
        $("#neuer-punkt", app).focus(); break;
      }
      case "raum-neu": raumHinzu(); break;
      case "raum-weg": raumWeg(b.dataset.id); break;
      case "zaehler-neu": p.zaehler.push({ id: uid(), art: "", nummer: "", stand: "" }); saveSoon(); render(); { const l = $$("[data-z][data-k='art']", app).pop(); if (l) l.focus(); } break;
      case "zaehler-weg": p.zaehler = p.zaehler.filter((x) => x.id !== b.dataset.id); saveSoon(); render(); break;
      case "schluessel-neu": p.schluessel.push({ id: uid(), art: "", anzahl: "" }); saveSoon(); render(); { const l = $$("[data-s][data-k='art']", app).pop(); if (l) l.focus(); } break;
      case "schluessel-weg": p.schluessel = p.schluessel.filter((x) => x.id !== b.dataset.id); saveSoon(); render(); break;
      case "markieren": await markieren(b.dataset.id); break;
      case "schaden": {
        const f = item(p.fotos); if (!f) break;
        f.schaden = !f.schaden; saveSoon(); render();
        const k = $(`[data-act="schaden"][data-id="${f.id}"]`, app); if (k) k.focus({ preventScroll: true });
        if (f.schaden) { const n = $(`[data-notiz="${f.id}"]`, app); toast(n && !n.value.trim() ? "Als Schaden gekennzeichnet. Kurz beschreiben, was zu sehen ist." : "Als Schaden gekennzeichnet"); }
        break;
      }
      case "ansehen": await ansehen(b.dataset.id); break;
      case "foto-loeschen":
        bestaetigen("Foto löschen?", "Das Foto wird aus dem Protokoll entfernt.", "Löschen", async () => {
          const id = b.dataset.id;
          p.fotos = p.fotos.filter((f) => f.id !== id);
          await FN.store.deletePhoto(id); dropURL(id); await saveP(); render(); toast("Foto gelöscht");
        });
        break;
      case "zeit-jetzt": { p.zeiten[b.dataset.k] = P.jetztHHMM(); saveSoon(); render(); const z = $(`#z-${b.dataset.k}`, app); if (z) z.focus({ preventScroll: true }); break; }
      case "sig-leeren": p.unterschriften[b.dataset.wer].striche = []; saveSoon(); render(); break;
      case "abschliessen": await abschliessen(); break;
      case "pdf-teilen": await pdfTeilen(); break;
      case "pdf-speichern": if (S.pdf && S.pdf.blob) await saveFile(S.pdf.name, S.pdf.blob); break;
      case "pdf-vorschau": await vorschau(); break;
      case "pdf-neu": preparePdf(); updateLeiste(); break;
      case "nachtrag": nachtragFenster(); break;
      case "loeschen": await loeschen(); break;
      case "logo-weg": S.einst.logo = null; await saveEinstNow(); render(); break;
      case "farbe": S.einst.farbe = b.dataset.farbe; await saveEinstNow(); render(); { const k = $(`.farbe[data-farbe="${b.dataset.farbe}"]`, app); if (k) k.focus({ preventScroll: true }); } break;
      case "lizenz-aktivieren": await lizenzAktivieren(); break;
      case "lizenz-aendern": S.licEdit = true; S.licMsg = null; render(); go2lizenz(); break;
      case "demo-lizenz": await lizenzAktivieren(window.FN_DEMO_LIZENZ); break;
      case "firma-uebernehmen": {
        S.einst.firma = S.licFirma; await saveEinstNow();
        const t = S.licEntwurf; S.licMsg = null; await lizenzAktivieren(t); break;
      }
      case "export": await exportieren(); break;
      default: break;
    }
  }

  app.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (!b || b.disabled || !app.contains(b)) return;
    if (b.tagName === "BUTTON" || b.getAttribute("role")) e.preventDefault();
    act(b.dataset.act, b).catch((err) => { console.warn(err); toast(fehlerText(err), 5000); });
  });
  app.addEventListener("keydown", (e) => {
    if ((e.key === " " || e.key === "Enter") && e.target.matches('.check[role="checkbox"]')) { e.preventDefault(); act("haken", e.target); }
    if (e.key === "Enter" && e.target.id === "neuer-punkt") { e.preventDefault(); act("punkt-neu", e.target); }
    if (e.key === "Enter" && e.target.id === "neuer-raum") { e.preventDefault(); raumHinzu(); }
  });
  app.addEventListener("input", (e) => {
    const el = e.target, d = el.dataset;
    if (d.suche !== undefined) { S.suche = el.value; const g = $("#gruppen", app); if (g) { g.innerHTML = gruppen(); fillImages(g); } return; }
    if (d.lizenz !== undefined) { S.licEntwurf = el.value; return; }
    if (d.e) {
      S.einst[d.e] = d.e === "praefix" ? el.value.toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 8) : d.e === "farbe" ? el.value.toUpperCase() : el.value;
      saveEinst();
      if (d.e === "firma") refreshLicSoon();
      if (d.e === "praefix") { const n = $("#naechste-nr", app); if (n) n.textContent = nextNr(false); }
      if (d.e === "farbe") { $$(".pdf-mini, .farbe.eigene", app).forEach((x) => x.style.setProperty("--f", el.value)); $$(".farbe[role=radio]", app).forEach((x) => x.setAttribute("aria-checked", "false")); const eg = $(".farbe.eigene", app); if (eg) eg.classList.add("an"); }
      return;
    }
    if (!S.p) return;
    if (d.nachricht !== undefined) { S.nachricht = { id: S.p.id, text: el.value }; return; }
    if (d.f) {
      setPath(S.p, d.f, el.value); saveSoon();
      if (d.f === "kunde.name") { const t = $("#kopf-titel", app); if (t) t.textContent = el.value || FN.template(S.p.vorlage).name; }
      return;
    }
    if (d.zeit) {
      S.p.zeiten[d.zeit] = el.value; saveSoon();
      const dd = P.dauer(S.p), out = $("#dauer", app);
      if (out) out.innerHTML = dd !== null ? `Dauer: <strong>${P.fmtDauer(dd)}</strong>` : S.p.zeiten.beginn && S.p.zeiten.ende ? '<span class="text-rot">Das Ende liegt vor dem Beginn.</span>' : "";
      return;
    }
    if (d.notiz) { const f = S.p.fotos.find((x) => x.id === d.notiz); if (f) { f.notiz = el.value; saveSoon(); } return; }
    if (d.z) { const z = S.p.zaehler.find((x) => x.id === d.z); if (z) { z[d.k] = el.value; saveSoon(); } return; }
    if (d.s) { const s = S.p.schluessel.find((x) => x.id === d.s); if (s) { s[d.k] = el.value; saveSoon(); } }
  });
  app.addEventListener("change", async (e) => {
    const el = e.target;
    try {
      if (el.dataset.upload) { const files = Array.from(el.files || []); el.value = ""; if (files.length) await addPhotos(files, el.dataset.upload, !!el.dataset.kamera, el.dataset.raum || null); return; }
      if (el.dataset.abwesend !== undefined) { S.p.unterschriften.kundeAbwesend = el.checked; await saveP(); render(); return; }
      if (el.dataset.e === "farbe") { await saveEinstNow(); render(); return; }
      if (el.id === "logo-datei" && el.files[0]) { await logoWaehlen(el.files[0]); return; }
      if (el.id === "import-datei" && el.files[0]) { const f = el.files[0]; el.value = ""; await importieren(f); }
    } catch (err) { console.warn(err); toast(fehlerText(err), 5000); }
  });
  window.addEventListener("pagehide", () => { saveSoon.flush(); });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") saveSoon.flush(); });
  /* Letzte Absicherung: unerwartete Fehler nie als englischen Text zeigen */
  window.addEventListener("unhandledrejection", (e) => { console.warn(e.reason); e.preventDefault(); toast(fehlerText(e.reason), 5000); });

  /* ---------- Start ---------- */
  async function boot() {
    const mode = await FN.store.init();
    S.storeWarn = mode === "arbeitsspeicher";
    try { S.einst = { ...EINST0, ...((await FN.store.getKV("einstellungen")) || {}) }; } catch (e) { S.einst = { ...EINST0 }; }
    S.einst.nummern = { ...(S.einst.nummern || {}) };
    if (DEMO && !(await FN.store.listProtocols()).length && FN.demo) {
      try {
        await FN.demo.seed({ S, makeProtocol, finalize, store: FN.store, saveEinst: saveEinstNow });
        S.einst = { ...EINST0, ...((await FN.store.getKV("einstellungen")) || {}) };
      } catch (e) { console.warn("Beispieldaten", e); }
    }
    await refreshLic();
    await loadList();
    let lizenzLink = null;
    if (!ART) {
      const m = /^#lizenz=(.+)$/.exec(location.hash);
      if (m) { lizenzLink = decodeURIComponent(m[1]); history.replaceState(null, "", location.pathname + location.search); }
    }
    render();
    if (lizenzLink) { await go("einst", "lizenz"); await lizenzAktivieren(lizenzLink); }
    // Vorführung: Download-Funktion erst nach der ersten Berührung anfragen, damit beim Start nichts nachgeladen wird
    if (ART) document.addEventListener("pointerdown", () => { downloads(); }, { once: true, capture: true });
    if (!ART && "serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
  }
  FN.app = { S, hashOf, codeOf };
  boot().catch((e) => {
    console.warn("Start", e);
    app.innerHTML = `<main class="wrap"><div class="hinweis fehler">${ic("alert")}<div><p>FotoNachweis konnte nicht starten. Bitte die Seite neu laden.</p><p class="small">Hilft das nicht: Browser aktualisieren oder ein anderes Gerät versuchen.</p></div></div></main>`;
  });
})();
