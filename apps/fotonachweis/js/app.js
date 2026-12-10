/* FotoNachweis – Oberfläche */
(() => {
  const U = FN.util, P = FN.protokoll;
  const { $, $$, esc, uid, fmtDT, fmtTime, isoDay, fmtDay, fmtBytes } = U;
  const ic = FN.icon;
  const VERSION = "3.3";
  const CFG = window.FN_CONFIG || {};
  const ART = !!window.FN_ARTIFACT, DEMO = !!window.FN_DEMO;
  /* Schritte als Schlüssel; die Freigabe vor Arbeitsbeginn gibt es nur, wenn sie im Protokoll eingeschaltet ist.
     Schneller Ablauf: Vorher (Kunde, Adresse, Fotos), Unterschrift des Kunden, Nachher (Fotos, Abnahme). Ausführlich: 6 Schritte. */
  const SCHRITT_NAME = { auftrag: "Auftrag", vorher: "Vorher", freigabe: "Freigabe", pruef: "Prüfliste", nachher: "Nachher", abschluss: "Abschluss", svorher: "Vorher", sfreigabe: "Unterschrift", snachher: "Nachher" };
  const schnell = (p) => !!(p && p.ablauf === "schnell");
  const schritte = (p) => (schnell(p)
    ? ["svorher", ...(p.freigabe ? ["sfreigabe"] : []), "snachher"]
    : ["auftrag", "vorher", ...(p && p.freigabe ? ["freigabe"] : []), "pruef", "nachher", "abschluss"]);
  const istFreigabe = (k) => k === "freigabe" || k === "sfreigabe";
  const istEnde = (k) => k === "abschluss" || k === "snachher";
  /* iPhone/iPad im Safari-Tab: iOS darf dort gespeicherte Daten nach 7 Tagen ohne Nutzung löschen, auf dem Home-Bildschirm nicht */
  const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const STANDALONE = navigator.standalone === true || (window.matchMedia && matchMedia("(display-mode: standalone)").matches);
  const SICHERUNG_TAGE = 30;
  const QUELLE = { kamera: "Zeit laut Foto", app: "in der App aufgenommen", datei: "Dateidatum" };
  const PHASE = { vorher: "vor Beginn", nachher: "nach Abschluss", fund: "Fundstück" };
  const STANDARD_FARBE = FN.pdf.STANDARD_FARBE;
  const FARBEN = [["#2346A8", "Blau"], ["#14305E", "Marineblau"], ["#0F6E78", "Petrol"], ["#1E7A46", "Grün"], ["#2F3A45", "Anthrazit"], ["#8E1F38", "Bordeaux"], ["#C2560C", "Orange"], ["#5B3FA6", "Violett"]];
  const GESPERRT = "Dieses Foto gehört zur Freigabe des Auftraggebers und kann nicht mehr geändert werden.";
  /* Nach der Freigabe nicht mehr änderbar, weil der Auftraggeber sie bestätigt hat */
  const FREIGABE_FELDER = ["kunde.name", "ort", "datum", "preis.festpreis"];
  const EINST0 = { firma: "", inhaber: "", strasse: "", ort: "", telefon: "", email: "", web: "", bewertung: "", logo: null, farbe: STANDARD_FARBE, mitarbeiter: "", praefix: "FP", nummern: {}, eigene: {}, lizenz: "", letzteSicherung: null, ablauf: "schnell", sig: null, agb: "", widerruf: true, iban: "", kontoinhaber: "", girocode: true };
  const S = {
    einst: { ...EINST0 }, liste: [], view: "liste", p: null, step: 0, suche: "", lic: { state: "test" },
    urls: new Map(), pads: [], verify: {}, fverify: {}, pdf: null, fehler: null, fgFehler: null, licMsg: null, licEntwurf: null, licEdit: false, licFirma: null, storeWarn: false,
    dl: undefined, nachricht: null, raumWahl: null, mehr: {}, sigMerken: true,
  };
  const schritt = () => schritte(S.p)[S.step];
  const app = $("#app");

  /* ---------- Hilfen ---------- */
  let toastT;
  function toast(msg, ms = 2800) {
    const t = $("#toast");
    if (!t) return;
    t.textContent = msg; t.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, ms);
  }
  function toastWeg() { const t = $("#toast"); clearTimeout(toastT); if (t) t.hidden = true; }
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
  const marken = (p) => FN.template(p.vorlage).marken || [];
  const eigene = (tplId) => (S.einst.eigene && S.einst.eigene[tplId]) || {};
  let shareOK = null;
  function shareFiles() {
    if (shareOK === null) shareOK = kannTeilen("t.pdf", "application/pdf");
    return shareOK;
  }
  function kannTeilen(name, type) {
    try { return !ART && !!(navigator.canShare && navigator.canShare({ files: [new File(["x"], name, { type })] })); } catch (e) { return false; }
  }
  function kontaktZeile(label) {
    const v = CFG.verkaeufer || {};
    if (!v.telefon && !v.email) return "";
    const teile = [v.name, v.telefon && `Tel. ${v.telefon}`, v.email].filter(Boolean).map(esc).join(" · ");
    return `<p class="small muted">${esc(label)}: <span style="user-select:all">${teile}</span></p>`;
  }
  function rechtLinks() {
    const r = CFG.rechtliches || {};
    const links = [["Impressum", r.impressum], ["Datenschutz", r.datenschutz]].filter(([, url]) => !ART && url);
    return links.length ? `<p class="small">${links.map(([t, url]) => `<a href="${esc(url)}" target="_blank" rel="noopener">${t}</a>`).join(" · ")}</p>` : "";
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
        p.fotos.push({ id, phase, zeit: zeit.toISOString(), quelle, notiz: "", markiert: false, schaden: false, art: null, wert: "", raum: raum || null, w, h });
        ok++;
      } catch (e) { fehler++; }
    }
    // Arbeitsbeginn: beim ersten Foto am Einsatztag automatisch eintragen (änderbar im Abschluss)
    if (ok && !p.zeiten.beginn && heute(p)) p.zeiten.beginn = P.jetztHHMM();
    await saveP();
    requestPersist();
    if (S.p === p) render();
    toast(fehler ? `${ok} gespeichert, ${fehler} konnten nicht gelesen werden. Bitte als JPG aufnehmen.` : ok === 1 ? (phase === "fund" ? "Fundstück gespeichert. Kurz beschreiben, was es ist." : "Foto gespeichert") : `${ok} Fotos gespeichert`);
  }

  /* Markieren: Rot für Schäden, Grün für »Bleibt«, Orange für Wertgegenstände */
  async function markieren(id) {
    const p = S.p, f = p.fotos.find((x) => x.id === id);
    const rec = await FN.store.getPhoto(id);
    if (!f || !rec) return;
    const I = FN.image;
    const opt = f.schaden ? { titel: "Schaden markieren", farbe: I.RED }
      : f.art === "bleibt" ? { titel: "Markieren, was bleibt", farbe: I.GRUEN }
        : f.art === "wert" ? { titel: "Wertgegenstand markieren", farbe: I.ORANGE }
          : { titel: f.phase === "fund" ? "Fundstück markieren" : "Im Foto markieren", farbe: I.RED };
    const out = await I.annotate(new Blob([rec.buf], { type: "image/jpeg" }), opt);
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
  function makeProtocol(t, now = new Date(), ablauf = S.einst.ablauf === "ausfuehrlich" ? "ausfuehrlich" : "schnell") {
    const e = eigene(t.id), sch = ablauf === "schnell";
    return {
      ablauf,
      v: P.VERSION, id: uid(), nr: nextNr(true), vorlage: t.id, status: "entwurf", erstellt: now.toISOString(), geaendert: now.toISOString(),
      kunde: { name: "", telefon: "", email: "" }, ort: "", auftrag: "", datum: isoDay(now), mitarbeiter: S.einst.mitarbeiter || "",
      felder: Object.fromEntries(t.felder.map((f) => [f.key, ""])),
      raeume: P.raeumeAus(e.raeume || t.raeume),
      pruefliste: sch ? [] : (e.pruefliste || t.pruefliste).map((text) => ({ id: uid(), text, ok: false })),
      zaehler: t.zaehler.map((art) => ({ id: uid(), art, nummer: "", stand: "" })),
      schluessel: t.schluessel.map((art) => ({ id: uid(), art, anzahl: "" })),
      zeiten: { beginn: "", ende: "" },
      preis: { festpreis: "" },
      // Im schnellen Ablauf unterschreibt der Kunde immer vor Beginn, sofern die Vorlage das kennt
      freigabe: (sch ? !!t.freigabe : t.freigabe && t.freigabe.an) ? P.neueFreigabe(e.freigabe || t.freigabe.punkte) : null,
      fund: { uebergeben: true, verbleib: "" }, werbung: false, zahlung: { art: "", zeit: null, betrag: null },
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
     Ab Version 2 gehören Räume, Schäden und Arbeitszeit dazu, ab Version 3 Preis, Kennzeichnungen, Freigabe und Fundstücke.
     Ältere Protokolle behalten ihre Prüfsumme. */
  async function hashOf(p) {
    P.normalize(p);
    const ver = p.v || 1, v2 = ver >= 2, v3 = ver >= 3, v4 = ver >= 4;
    const fotos = [];
    for (const f of p.fotos) {
      const rec = await FN.store.getPhoto(f.id);
      const x = { id: f.id, phase: f.phase, zeit: f.zeit, quelle: f.quelle, notiz: f.notiz, markiert: !!f.markiert, sha: rec ? await U.sha256(rec.buf) : "fehlt" };
      if (v2) { x.raum = P.raumName(p, f.raum); x.schaden = !!f.schaden; }
      if (v3) { x.art = f.art || null; x.wert = f.art === "wert" ? String(f.wert || "") : ""; }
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
    if (v3) {
      const fg = p.freigabe;
      inhalt.v = 3;
      inhalt.preis = { festpreis: String(p.preis.festpreis || "") };
      inhalt.freigabe = fg ? {
        status: fg.status, zeit: fg.zeit, art: fg.art, name: fg.name, rolle: fg.rolle, notiz: fg.notiz, werbung: !!fg.werbung,
        punkte: fg.punkte.map((x) => ({ text: x.text, ok: !!x.ok })), png: fg.png ? await U.sha256(fg.png) : null,
        fotos: fg.fotos.slice(), hash: fg.hash, code: fg.code,
        aufgehoben: fg.aufgehoben.map((a) => ({ zeit: a.zeit, code: a.code, name: a.name, am: a.am })),
      } : null;
      inhalt.fund = P.funde(p).length ? { uebergeben: !!p.fund.uebergeben, verbleib: p.fund.verbleib || "" } : null;
      inhalt.werbung = !!p.werbung;
    }
    if (v4) { inhalt.v = 4; inhalt.abnahme = p.abnahme || ""; }
    /* Ab Version 5: Bezahlung vor der Abfahrt und das »Einverstanden« des Privatkunden auf die Kopie */
    if (ver >= 5) {
      const z = p.zahlung || {};
      inhalt.v = 5;
      inhalt.zahlung = { art: z.art || "", zeit: z.zeit || null, betrag: z.betrag ?? null };
      if (inhalt.freigabe) inhalt.freigabe.textform = p.freigabe.textform ? { zeit: p.freigabe.textform.zeit } : null;
    }
    return U.sha256(U.canonical(inhalt));
  }
  const codeOf = (hash) => hash.slice(0, 12).toUpperCase().match(/.{4}/g).join("-");

  /* Eigene Prüfsumme der Freigabe: Name, Ort, Preis, Bestätigung und die freigegebenen Fotos (Bytes, Kennzeichnung, Notiz).
     Diese Daten sind nach der Freigabe gesperrt, deshalb lässt sie sich jederzeit nachprüfen. */
  async function freigabeHash(p) {
    const fg = p.freigabe, ids = new Set(fg.fotos), fotos = [];
    for (const f of p.fotos) {
      if (!ids.has(f.id)) continue;
      const rec = await FN.store.getPhoto(f.id);
      fotos.push({ id: f.id, zeit: f.zeit, quelle: f.quelle, raum: P.raumName(p, f.raum), art: f.art || null, wert: f.art === "wert" ? String(f.wert || "") : "",
        notiz: f.notiz, schaden: !!f.schaden, markiert: !!f.markiert, sha: rec ? await U.sha256(rec.buf) : "fehlt" });
    }
    const inhalt = {
      nr: p.nr, kunde: p.kunde.name, ort: p.ort, datum: p.datum, festpreis: String(p.preis.festpreis || ""),
      zeit: fg.zeit, art: fg.art, name: fg.name, rolle: fg.rolle, notiz: fg.notiz, werbung: !!fg.werbung,
      punkte: fg.punkte.map((x) => ({ text: x.text, ok: !!x.ok })), png: fg.png ? await U.sha256(fg.png) : null, fotos,
    };
    /* Ab Version 4: Auftragsbedingungen (Wortlaut), Widerruf und die Firmendaten der Belehrung. Ältere Freigaben behalten ihren Code. */
    if ((fg.v || 3) >= 4) inhalt.vertrag = { v: 4, agb: fg.agb ? await U.sha256(fg.agb) : "", agbOk: !!fg.agbOk, widerruf: !!fg.widerruf, verbraucher: !!fg.verbraucher, sofort: !!fg.sofort, firma: fg.firma };
    return U.sha256(U.canonical(inhalt));
  }
  async function gewaehren(p, now = new Date()) {
    const fg = p.freigabe;
    if (fg.art === "unterschrift") fg.png = FN.signature.toPNG(fg.striche);
    else { fg.png = null; fg.striche = []; }
    fg.zeit = now.toISOString(); fg.status = "erteilt";
    fg.fotos = vorher(p).map((f) => f.id);
    /* Bestätigte Fassung festhalten: Auftragsbedingungen und Firmendaten für die Widerrufsbelehrung */
    fg.v = 4;
    fg.agb = (S.einst.agb || "").trim();
    if (!fg.agb) fg.agbOk = false;
    fg.widerruf = !!S.einst.widerruf;
    if (!fg.widerruf || !fg.verbraucher) fg.sofort = false;
    fg.firma = P.firmaVon(S.einst);
    fg.hash = await freigabeHash(p); fg.code = codeOf(fg.hash);
    return p;
  }

  async function finalize(p, now = new Date()) {
    P.normalize(p);
    const u = p.unterschriften, t = now.toISOString();
    u.mitarbeiter.png = FN.signature.toPNG(u.mitarbeiter.striche); u.mitarbeiter.zeit = t;
    if (u.kundeAbwesend) { u.kunde.png = null; u.kunde.zeit = null; p.werbung = false; } else { u.kunde.png = FN.signature.toPNG(u.kunde.striche); u.kunde.zeit = t; }
    if (u.kundeAbwesend || !mitAbnahme(p)) p.abnahme = "";
    { const z = P.preis(p).zahlen; if (z === null || Math.abs(z) < 0.01) p.zahlung = { art: "", zeit: null, betrag: null }; }
    if (p.zeiten.beginn && !p.zeiten.ende && p.datum === isoDay(now)) p.zeiten.ende = P.jetztHHMM(now);
    p.abgeschlossen = t; p.status = "abgeschlossen";
    p.hash = await hashOf(p); p.pruefcode = codeOf(p.hash);
    return p;
  }
  function preisFehler(p, out) {
    const nr = P.labels(p);
    if (String(p.preis.festpreis || "").trim() && P.betrag(p.preis.festpreis) === null) out.push("Der Festpreis ist keine Zahl, z. B. 1.890 oder 1890,50 (Schritt 1).");
    P.werte(p).forEach((f) => { if (P.betrag(f.wert) === null) out.push(`Wertanrechnung ${nr.get(f.id)}: Betrag fehlt (Schritt 2).`); });
  }
  /* Abnahme der Arbeit gibt es bei Aufträgen mit Freigabe (Entrümpelung, Reinigung, Handwerk, Umzug, frei), nicht bei der Wohnungsübergabe */
  const mitAbnahme = (p) => { const t = FN.template(p.vorlage); return !!(t && t.freigabe); };
  const zahlungGeaendert = (p) => { const z = p.zahlung, n = P.preis(p).zahlen; return !!(z && z.art && z.betrag !== null && n !== null && Math.abs(z.betrag - n) >= 0.01); };
  function pruefen(p) {
    const f = [], u = p.unterschriften, nr = P.labels(p), fu = P.funde(p);
    if (!p.kunde.name.trim()) f.push("Name des Kunden fehlt (Schritt 1).");
    if (!p.ort.trim()) f.push("Einsatzort fehlt (Schritt 1).");
    if (!p.fotos.length) f.push("Mindestens ein Foto ist nötig.");
    preisFehler(p, f);
    if (zahlungGeaendert(p)) f.push("Der Betrag hat sich geändert, nachdem die Bezahlung eingetragen wurde. Bitte bei »Bezahlung« neu eintragen.");
    fu.forEach((x) => { if (!x.notiz.trim()) f.push(`Fundstück ${nr.get(x.id)}: bitte kurz beschreiben, was gefunden wurde.`); });
    if (fu.length && p.fund.uebergeben && u.kundeAbwesend) f.push("Der Auftraggeber ist nicht da und kann die Fundstücke nicht entgegennehmen. Bitte bei »Fundstücke« angeben, wo sie bleiben.");
    if (fu.length && !p.fund.uebergeben && !p.fund.verbleib.trim()) f.push("Bitte angeben, wo die Fundstücke bleiben.");
    if (p.zeiten.beginn && p.zeiten.ende && P.dauer(p) === null) f.push("Das Ende der Arbeitszeit liegt vor dem Beginn.");
    if (!u.mitarbeiter.name.trim()) f.push("Name des Mitarbeiters fehlt.");
    if (!u.mitarbeiter.striche.length) f.push("Unterschrift des Mitarbeiters fehlt.");
    if (u.kundeAbwesend) { if (!u.abwesendGrund.trim()) f.push("Bitte angeben, warum der Kunde nicht anwesend ist."); }
    else {
      if (mitAbnahme(p)) {
        if (!p.abnahme) f.push("Bitte antippen, ob der Kunde die Arbeit ohne Beanstandung oder mit Mängeln abnimmt.");
        else if (p.abnahme === "maengel" && !(p.anmerkungen || "").trim()) f.push("Bitte die Mängel kurz beschreiben, die der Kunde beanstandet.");
      }
      if (!u.kunde.name.trim()) f.push("Name des Kunden unter der Unterschrift fehlt.");
      if (!u.kunde.striche.length) f.push("Unterschrift des Kunden fehlt.");
    }
    return f;
  }
  function freigabeFehler(p) {
    const fg = p.freigabe, out = [];
    if (!p.kunde.name.trim() || !p.ort.trim()) out.push("Kunde und Einsatzort fehlen (Schritt 1).");
    if (!vorher(p).length) out.push(`Mindestens ein Foto vor Beginn ist nötig (Schritt ${schnell(p) ? 1 : 2}).`);
    preisFehler(p, out);
    if (!fg.punkte.length) out.push("Es gibt keinen Punkt, den der Auftraggeber bestätigt.");
    else if (!schnell(p) && fg.punkte.some((x) => !x.ok)) out.push("Noch nicht alle Punkte bestätigt.");
    if (!fg.name.trim()) out.push("Name des Auftraggebers fehlt.");
    if (!fg.rolle) out.push(schnell(p) ? "Bitte antippen, als was der Kunde unterschreibt, zum Beispiel als Erbe." : "Bitte angeben, als was der Auftraggeber freigibt, zum Beispiel als Erbe.");
    if (fg.art === "unterschrift" && !fg.striche.length) out.push("Unterschrift des Auftraggebers fehlt.");
    if (fg.art === "schriftlich" && !fg.notiz.trim()) out.push("Bitte eintragen, wie und wann der Auftraggeber schriftlich zugestimmt hat.");
    const e = S.einst;
    if ((e.agb || "").trim() && !fg.agbOk) out.push("Der Kunde muss die Auftragsbedingungen bestätigen (Haken bei »Vertrag«).");
    if (P.platzhalter(e.agb).length) out.push("In den Auftragsbedingungen stehen noch Platzhalter in eckigen Klammern (Einstellungen).");
    if (e.widerruf && fg.verbraucher) {
      const l = P.widerrufLuecken(e);
      if (l.length) out.push(`Für die Widerrufsbelehrung fehlen in den Einstellungen: ${l.join(", ")}.`);
      if (!fg.sofort) out.push("Der Kunde muss verlangen, dass ihr sofort anfangt (Haken bei »Vertrag«). Ohne diesen Haken bekommt ihr bei einem Widerruf nichts für die Arbeit.");
    }
    return out;
  }

  /* ---------- PDF ---------- */
  const pdfName = (p) => `${U.fileName(`${p.nr} ${p.kunde.name || "Protokoll"}`)}.pdf`;
  async function jspdfReady() {
    for (let i = 0; i < 50 && !(window.jspdf && window.jspdf.jsPDF); i++) await new Promise((r) => setTimeout(r, 100));
  }
  async function fotoDaten(p, filter = () => true) {
    const out = [];
    for (const f of p.fotos) { if (!filter(f)) continue; const rec = await FN.store.getPhoto(f.id); if (rec) out.push({ ...f, data: U.bufToDataURL(rec.buf) }); }
    return out;
  }
  async function preparePdf() {
    const p = S.p;
    if (!p) return;
    S.pdf = { id: p.id, blob: null };
    try {
      const fotos = await fotoDaten(p);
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
  /* Freigabe als eigenes, kurzes PDF: vorher zur Bestätigung, nachher als Kopie für den Kunden */
  async function freigabePdf() {
    const p = S.p;
    await saveSoon.flush();
    const fotos = await fotoDaten(p, (f) => f.phase === "vorher");
    await jspdfReady();
    const blob = FN.pdf.build({ p, einst: S.einst, tpl: FN.template(p.vorlage), fotos, lizenziert: FN.license.gilt(S.lic), modus: "freigabe" });
    return { blob, name: `${U.fileName(`${p.nr} Freigabe ${p.kunde.name || ""}`)}.pdf` };
  }
  function updateLeiste() { const l = $(".leiste", app); if (l) l.outerHTML = leiste(); }

  /* Speichern in der eingebetteten Vorführung: über die Download-Funktion von Claude, erst nach der ersten Berührung angefragt */
  let dlPromise = null;
  function downloads() {
    if (!dlPromise) {
      dlPromise = (async () => {
        try { return window.claude && typeof window.claude.use === "function" ? (await window.claude.use("downloads")) || null : null; }
        catch (e) { return null; }
      })().then((d) => { const zuvor = S.dl; S.dl = d; if (zuvor === undefined && !d && S.view === "protokoll") updateLeiste(); return d; });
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
  async function pdfTeilen(d = S.pdf, text = S.p ? nachrichtText(S.p) : "") {
    if (!d || !d.blob) return;
    const file = new File([d.blob], d.name, { type: "application/pdf" });
    try { await navigator.share({ files: [file], title: d.name, text }); }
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
  async function vorschau(d = S.pdf, text = S.p ? nachrichtText(S.p) : "") {
    if (!d || !d.blob || !S.p) return;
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
      if (b && b.dataset.v === "teilen") await pdfTeilen(d, text);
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
      const ks = schritte(S.p), key = ks[S.step];
      const zurueck = S.step > 0 ? `<button class="btn btn-zurueck" data-act="step" data-i="${S.step - 1}" aria-label="Zurück zu ${SCHRITT_NAME[ks[S.step - 1]]}">${ic("back")}</button>` : "";
      let vor;
      if (key === "abschluss") vor = `<button class="btn btn-primary" data-act="abschliessen">${ic("lock")} Abschließen</button>`;
      else if (key === "snachher") vor = `<button class="btn btn-primary" data-act="abschliessen">${ic("lock")} Fertig · PDF erstellen</button>`;
      else if (key === "freigabe" && !P.freigegeben(S.p)) vor = `<button class="btn btn-primary" data-act="freigabe-erteilen">${ic("freigabe")} Freigabe erteilen</button>`;
      else if (key === "sfreigabe" && !P.freigegeben(S.p)) vor = `<button class="btn btn-primary" data-act="freigabe-erteilen">${ic("freigabe")} ${S.p.freigabe.art === "schriftlich" ? "Zustimmung eintragen" : "Unterschrift bestätigen"}</button>`;
      else vor = `<button class="btn btn-primary" data-act="step" data-i="${S.step + 1}">Weiter: ${SCHRITT_NAME[ks[S.step + 1]]} ${ic("next")}</button>`;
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
  function schutzPill(p) {
    const a = P.absicherung(p, FN.template(p.vorlage), S.einst);
    return `<span class="pill pill-schutz ${a.ok === a.gesamt ? "voll" : ""}" title="Schutz-Check">${ic("shield")} ${a.ok}/${a.gesamt}</span>`;
  }
  function karte(p) {
    const t = FN.template(p.vorlage), f = p.fotos[0], sch = p.fotos.filter((x) => x.schaden).length;
    const fg = p.freigabe && p.status !== "abgeschlossen"
      ? (P.freigegeben(p) ? `<span class="pill pill-fertig">${ic("check")} Freigegeben</span>` : `<span class="pill pill-offen">${ic("freigabe")} Freigabe offen</span>`) : "";
    return `<button class="karte" data-act="oeffnen" data-id="${esc(p.id)}"><span class="karte-bild">${f ? `<img data-foto="${esc(f.id)}" alt="">` : ic(t.icon)}</span><span class="karte-text"><strong>${esc(p.kunde.name || "Kunde noch nicht eingetragen")}</strong><span>${esc(p.ort || t.name)}</span><span><span class="mono">${esc(p.nr)}</span> · ${esc(t.name)} · ${anzahl(p.fotos.length, "Foto", "Fotos")}${sch ? ` · <span class="text-rot">${anzahl(sch, "Schaden", "Schäden")}</span>` : ""}</span><span class="karte-status">${pill(p)}${fg}${schutzPill(p)}</span></span></button>`;
  }
  function gruppen() {
    const [offen, fertig] = filtered();
    const g = (titel, list) => (list.length ? `<section class="gruppe"><div class="gruppe-titel"><h2>${titel}</h2><span class="muted small">${list.length}</span></div>${list.map(karte).join("")}</section>` : "");
    return g("In Arbeit", offen) + g("Abgeschlossen", fertig) || `<p class="muted">Kein Protokoll passt zu »${esc(S.suche)}«.</p>`;
  }
  function willkommen() {
    const schritt = (n, titel, text) => `<li><span class="ablauf-nr">${n}</span><div><strong>${titel}</strong><p class="muted small">${text}</p></div></li>`;
    return `<section class="blatt willkommen"><div class="willkommen-kopf"><div class="marke-zeichen gross">${ic("camera")}</div><div><h1>Willkommen bei FotoNachweis</h1><p class="muted">Erst unterschreiben, dann loslegen. Fotoprotokoll mit Freigabe, fertig als PDF, bevor du vom Hof fährst.</p></div></div>
      <ol class="ablauf">${schritt(1, "Firma einrichten", "Name, Logo und Firmenfarbe stehen oben auf jedem PDF.")}${schritt(2, "Vorher fotografieren und freigeben lassen", "Raum für Raum fotografieren, Schäden, »Bleibt« und Wertsachen kennzeichnen. Der Kunde unterschreibt, bevor das erste Teil bewegt wird.")}${schritt(3, "Nachher fotografieren und senden", "Fundstücke festhalten, Kunde unterschreibt die Abnahme, das PDF geht per WhatsApp oder E-Mail raus.")}</ol>
      <div class="btn-row"><button class="btn btn-primary" data-act="einst">${ic("settings")} Firma einrichten</button></div></section>`;
  }
  function vListe() {
    let h = "";
    const neu = !DEMO && !S.einst.firma && !S.liste.length;
    if (DEMO) h += hinweis("", "image", ART ? "Vorführung mit Beispieldaten. Probier alles aus: Freigabe unterschreiben, Fotos kennzeichnen, Fundstücke, PDF. Beim nächsten Öffnen beginnt sie wieder mit den Beispielen." : "Vorführung mit Beispieldaten. Probier alles aus: Freigabe, neue Protokolle, Fotos, Unterschrift, PDF. Echte Protokolle liegen getrennt davon.");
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

  function stepDone(p, key) {
    if (key === "auftrag") return !!(p.kunde.name.trim() && p.ort.trim());
    if (key === "vorher") return vorher(p).length > 0;
    if (key === "freigabe") return P.freigegeben(p);
    if (key === "pruef") return p.pruefliste.length > 0 && p.pruefliste.every((x) => x.ok);
    if (key === "nachher") return nachher(p).length > 0;
    if (key === "svorher") return !!(p.kunde.name.trim() && p.ort.trim() && vorher(p).length);
    if (key === "sfreigabe") return P.freigegeben(p);
    return false;
  }
  function vEditor() {
    const p = S.p, t = FN.template(p.vorlage), ks = schritte(p);
    const nav = `<nav class="schritte${ks.length > 5 ? " viele" : ""}" style="--n:${ks.length}" aria-label="Schritte">${ks.map((k, i) => {
      const done = stepDone(p, k);
      return `<button class="schritt ${done ? "erledigt" : ""}" data-act="step" data-i="${i}" data-schritt="${k}" ${i === S.step ? 'aria-current="step"' : ""}><span class="schritt-nr">${done && i !== S.step ? ic("check") : i + 1}</span><span class="schritt-label">${SCHRITT_NAME[k]}</span></button>`;
    }).join("")}</nav>`;
    const body = {
      auftrag: () => stepAuftrag(p, t), vorher: () => stepFotos(p, "vorher"), freigabe: () => stepFreigabe(p, t),
      pruef: () => stepPruef(p), nachher: () => stepFotos(p, "nachher"), abschluss: () => stepAbschluss(p),
      svorher: () => sVorher(p, t), sfreigabe: () => sFreigabe(p), snachher: () => sNachher(p, t),
    }[ks[S.step]]();
    return nav + body;
  }
  function feld(path, label, val, { type = "text", ph = "", req = false, auto = "off", mode = "", ro = false } = {}) {
    const id = `f-${path.replace(/\./g, "-")}`;
    return `<div class="feld"><label for="${id}">${esc(label)}${req ? ' <span class="pflicht" aria-hidden="true">*</span>' : ""}</label><input type="${type}" id="${id}" data-f="${path}" value="${esc(val)}" placeholder="${esc(ph)}" autocomplete="${auto}" ${mode ? `inputmode="${mode}"` : ""} ${req ? "required" : ""} ${ro ? "readonly" : ""}></div>`;
  }
  const raumNeu = () => `<div class="check-neu"><input type="text" id="neuer-raum" placeholder="Raum oder Bereich hinzufügen, z. B. Dachboden" aria-label="Neuer Raum oder Bereich" autocomplete="off"><button class="btn" data-act="raum-neu">${ic("plus")} <span>Hinzufügen</span></button></div>`;
  const standardKnopf = (was, t) => `<button class="btn btn-klein btn-leise" data-act="standard" data-was="${was}">${ic("save")} Als Standard für »${esc(t.name)}« speichern</button>`;
  /* Preis: Festpreis, Wertanrechnung, zu zahlen */
  function preisInfo(p) {
    const roh = String(p.preis.festpreis || "").trim(), pr = P.preis(p);
    if (roh && pr.fest === null) return '<span class="text-rot">Bitte eine Zahl eintragen, z. B. 1.890 oder 1890,50.</span>';
    if (pr.leer) return "";
    const teile = [];
    if (pr.fest !== null) teile.push(`Festpreis ${P.euro(pr.fest)}`);
    if (pr.posten.length) teile.push(`Wertanrechnung −${P.euro(pr.anrechnung)}`);
    if (pr.zahlen !== null && pr.posten.length) teile.push(`${pr.zahlen < 0 ? "Auszahlung an den Kunden" : "Zu zahlen"} <strong>${P.euro(Math.abs(pr.zahlen))}</strong>`);
    return teile.join(" · ");
  }
  function stepAuftrag(p, t) {
    const lock = P.freigegeben(p);
    const chips = p.raeume.map((r) => {
      const n = p.fotos.filter((f) => f.raum === r.id).length;
      return `<span class="chip">${ic("home")}<span>${esc(r.name)}${n ? ` <span class="muted">· ${n}</span>` : ""}</span><button data-act="raum-weg" data-id="${esc(r.id)}" aria-label="Raum entfernen: ${esc(r.name)}">${ic("x")}</button></span>`;
    }).join("");
    const fgMoeglich = t.freigabe !== null && t.freigabe !== undefined;
    return `${lock ? hinweis("ok", "lock", `Freigabe erteilt am ${fmtDT(p.freigabe.zeit)}. Kunde, Einsatzort, Datum und Preis sind seitdem gesperrt.`) : ""}
      <section class="blatt"><div><h2>Auftrag</h2><p class="muted small">${esc(t.titel)}</p></div>
      <div class="felder">${feld("kunde.name", "Kunde / Auftraggeber", p.kunde.name, { req: true, ph: "Vor- und Nachname oder Firma", ro: lock })}${feld("kunde.telefon", "Telefon", p.kunde.telefon, { type: "tel", ph: "für Rückfragen" })}${feld("kunde.email", "E-Mail", p.kunde.email, { type: "email", ph: "für den PDF-Versand" })}</div>
      <div class="felder">${feld("ort", "Einsatzort", p.ort, { req: true, ph: "Straße, Hausnummer, Etage, Ort", ro: lock })}${feld("auftrag", "Auftrag / Bezeichnung", p.auftrag, { ph: "z. B. Auftrag 2026-118" })}</div>
      <div class="felder">${feld("datum", "Datum des Einsatzes", p.datum, { type: "date", ro: lock })}${feld("mitarbeiter", "Mitarbeiter vor Ort", p.mitarbeiter, { ph: "Name" })}${t.felder.map((x) => feld(`felder.${x.key}`, x.label, p.felder[x.key] || "", { ph: x.ph })).join("")}</div>
    </section>
    ${t.preis !== false ? `<section class="blatt" id="preis"><div><h2>Preis</h2><p class="muted small">Freiwillig. Steht in der Freigabe und im PDF.${marken(p).includes("wert") ? " Wertanrechnungen aus den Fotos werden abgezogen." : ""}</p></div>
      <div class="felder">${feld("preis.festpreis", "Festpreis laut Angebot (€)", p.preis.festpreis, { ph: "z. B. 1.890", mode: "decimal", ro: lock })}</div><p class="small" id="preis-info">${preisInfo(p)}</p></section>` : ""}
    ${fgMoeglich ? `<section class="blatt" id="freigabe-wahl"><label class="schalter lang"><input type="checkbox" data-fg-schalter ${p.freigabe ? "checked" : ""} ${lock ? "disabled" : ""}><span><strong>Freigabe vor Arbeitsbeginn</strong><span class="small muted">Der Auftraggeber bestätigt vor dem ersten Handgriff, was bleibt, was weg darf und welche Schäden schon da waren.</span></span></label></section>` : ""}
    <section class="blatt" id="raeume"><div><h2>Räume und Bereiche</h2><p class="muted small">Fotos werden Raum für Raum aufgenommen. Im PDF stehen Vorher und Nachher je Raum nebeneinander.</p></div>
      ${chips ? `<div class="chips">${chips}</div>` : '<p class="muted small">Noch keine Räume. Fotos landen dann unter »Fotos«.</p>'}${raumNeu()}<div>${standardKnopf("raeume", t)}</div></section>
    <div class="btn-row"><button class="btn btn-klein btn-leise" data-act="ablauf" data-wert="schnell">${ic("next")} Schneller Ablauf (3 Schritte)</button><button class="btn btn-klein btn-danger" data-act="loeschen">${ic("trash")} Entwurf löschen</button></div>`;
  }
  /* Foto-Kachel mit Kennzeichnungen. Fotos aus der Freigabe sind gesperrt. */
  function fotoTags(f) {
    return [
      f.schaden && `<span class="foto-tag foto-schaden">${ic("flag")} Schaden</span>`,
      f.art === "bleibt" && `<span class="foto-tag bleibt">${ic("bleibt")} Bleibt</span>`,
      f.art === "wert" && `<span class="foto-tag wert" data-wert-tag="${esc(f.id)}">${ic("wert")} ${esc(P.euro(P.betrag(f.wert)) || "Wert")}</span>`,
      f.phase === "fund" && `<span class="foto-tag fund">${ic("fund")} Fund</span>`,
    ].filter(Boolean).join("");
  }
  function fotoKachel(f, label, edit) {
    const p = S.p, lock = !!(p && P.gesperrt(p, f)), spaet = !!(p && P.nachFreigabe(p, f));
    const darf = edit && !lock, mk = p ? marken(p) : [];
    const zeit = `${fmtDT(f.zeit)} · ${QUELLE[f.quelle] || ""}${f.markiert ? " · markiert" : ""}${spaet ? " · nach der Freigabe" : ""}`;
    const tags = fotoTags(f);
    const ph = f.phase === "fund" ? "Was wurde gefunden, wo? z. B. Goldring, Nachttisch Schlafzimmer"
      : f.schaden ? "Schaden beschreiben, z. B. Kratzer 10 cm an der Tür"
        : f.art === "bleibt" ? "Was bleibt? z. B. Vitrine links, Esstisch"
          : f.art === "wert" ? "Gegenstand, z. B. Biedermeier-Kommode" : "Notiz, z. B. Kratzer an der Tür";
    const knopf = (act, art, icon, text, an) => `<button class="btn btn-klein tag-knopf ${art}" data-act="${act}" ${act === "art" ? `data-art="${art}"` : ""} data-id="${esc(f.id)}" aria-pressed="${!!an}">${ic(icon)} ${text}</button>`;
    const kennz = f.phase === "fund" ? "" : `<div class="foto-aktionen tags">${knopf("schaden", "schaden", "flag", "Schaden", f.schaden)}${f.phase === "vorher" && mk.includes("bleibt") ? knopf("art", "bleibt", "bleibt", "Bleibt", f.art === "bleibt") : ""}${f.phase === "vorher" && mk.includes("wert") ? knopf("art", "wert", "wert", "Wert", f.art === "wert") : ""}</div>`;
    let info;
    if (darf) {
      info = `<input type="text" data-notiz="${esc(f.id)}" value="${esc(f.notiz)}" placeholder="${esc(ph)}" aria-label="Notiz zu Foto ${label}">
        ${f.art === "wert" ? `<label class="betrag-feld"><span>Anrechnung</span><input type="text" data-wert="${esc(f.id)}" value="${esc(f.wert)}" inputmode="decimal" placeholder="Betrag in €" aria-label="Wertanrechnung für Foto ${label} in Euro"></label>` : ""}
        ${kennz}<div class="foto-aktionen"><button class="btn btn-klein" data-act="markieren" data-id="${esc(f.id)}">${ic("pen")} Markieren</button><button class="btn btn-klein btn-danger" data-act="foto-loeschen" data-id="${esc(f.id)}" aria-label="Foto ${label} löschen">${ic("trash")}</button></div>`;
    } else {
      info = `${f.notiz ? `<p class="foto-notiz">${esc(f.notiz)}</p>` : ""}${edit && lock ? `<p class="foto-sperre">${ic("lock")} Teil der Freigabe</p>` : ""}`;
    }
    return `<figure class="foto ${f.schaden ? "ist-schaden" : ""} ${f.art ? "ist-" + f.art : ""} ${f.phase === "fund" ? "ist-fund" : ""}" style="margin:0"><button class="foto-bild" data-act="ansehen" data-id="${esc(f.id)}" aria-label="Foto ${label} groß ansehen"><img data-foto="${esc(f.id)}" alt="Foto ${label}"><span class="foto-marke ${f.markiert ? "rot" : ""}">${label}</span>${tags ? `<span class="foto-tags">${tags}</span>` : ""}</button>
      <figcaption class="foto-info"><span class="foto-zeit">${zeit}</span>${info}</figcaption></figure>`;
  }
  function uploadKnoepfe(phase, raum, name, vergleich = false) {
    const r = esc(raum || "");
    return `<div class="raum-knoepfe"><label class="btn btn-primary btn-klein datei">${ic("camera")} Foto<input type="file" accept="image/*" capture="environment" data-upload="${phase}" data-raum="${r}" data-kamera="1" aria-label="${esc(name)}: Foto mit der Kamera aufnehmen"></label><label class="btn btn-klein datei">${ic("image")} <span>Galerie</span><input type="file" accept="image/*" multiple data-upload="${phase}" data-raum="${r}" aria-label="${esc(name)}: Fotos aus der Galerie wählen"></label>${vergleich ? `<button class="btn btn-klein" data-act="vergleich" data-raum="${r}" aria-label="${esc(name)}: Vergleichsfoto mit dem Vorher-Bild als Vorlage">${ic("ebenen")} <span>Vergleich</span></button>` : ""}</div>`;
  }
  const zurFreigabe = (p) => (p.freigabe && !P.freigegeben(p)
    ? hinweis("warn", "alert", "Noch keine Freigabe vom Auftraggeber. Holt sie ein, bevor das erste Teil bewegt wird.", `<button class="btn btn-klein" data-act="zur-freigabe">${ic("freigabe")} Zur Freigabe</button>`) : "");
  function stepFotos(p, phase) {
    const nr = P.labels(p);
    const list = p.fotos.filter((f) => f.phase === phase);
    const mk = marken(p);
    const titel = phase === "vorher" ? "Fotos vor Beginn" : "Fotos nach Abschluss";
    const kennz = [mk.includes("bleibt") && "»Bleibt«", mk.includes("wert") && "»Wert« für die Wertanrechnung"].filter(Boolean);
    const tipp = phase === "vorher"
      ? `Raum für Raum fotografieren, bevor ihr anfangt. Vorhandene Schäden mit »Schaden« kennzeichnen und rot markieren.${kennz.length ? ` Was der Kunde behält oder anrechnen lässt, mit ${kennz.join(" oder ")} kennzeichnen.` : ""}`
      : "Dieselben Stellen noch einmal fotografieren. Das Vorher-Foto steht zum Vergleich dabei.";
    const kamera = phase === "nachher" && FN.kamera && FN.kamera.moeglich();
    let oben = "";
    if (phase === "vorher" && P.freigegeben(p)) oben = hinweis("ok", "lock", `Freigabe erteilt am ${fmtDT(p.freigabe.zeit)}. Die freigegebenen Fotos sind gesperrt. Neue Fotos werden als »nach der Freigabe« vermerkt.`);
    if (phase === "nachher") oben = zurFreigabe(p);
    const kopf = `${oben}<section class="blatt"><div class="blatt-kopf"><div><h2>${titel}</h2><p class="muted small">${tipp}</p></div><span class="pill ${list.length ? "pill-fertig" : "pill-entwurf"}">${anzahl(list.length, "Foto", "Fotos")}</span></div></section>`;
    let fund = "";
    if (phase === "nachher" && mk.includes("fund")) {
      const fu = P.funde(p);
      fund = `<section class="raum fund-karte" id="fundstuecke"><div class="raum-kopf"><div><h3>${ic("fund")} Fundstücke</h3><span class="small muted">Geld, Schmuck, Dokumente oder Fotos gefunden? Sofort fotografieren und beschreiben. Sie gehören dem Auftraggeber.</span></div>${uploadKnoepfe("fund", null, "Fundstück")}</div>
        ${fu.length ? `<div class="fotos">${fu.map((f) => fotoKachel(f, nr.get(f.id), true)).join("")}</div>` : ""}</section>`;
    }
    const karten = P.gruppen(p).map((g) => {
      const eigeneFotos = g[phase], ref = phase === "nachher" ? g.vorher : [];
      if (g.id === null && !eigeneFotos.length && p.raeume.length && !ref.length) {
        return `<section class="raum raum-rest"><div class="raum-kopf"><div><h3>Weitere Fotos</h3><span class="small muted">ohne Raum, z. B. Fassade oder Treppenhaus</span></div>${uploadKnoepfe(phase, null, "Weitere Fotos")}</div></section>`;
      }
      return `<section class="raum" data-raum-karte="${esc(g.id || "")}"><div class="raum-kopf"><div><h3>${esc(g.name)}</h3><span class="small muted">${eigeneFotos.length ? anzahl(eigeneFotos.length, "Foto", "Fotos") : "noch kein Foto"}</span></div>${uploadKnoepfe(phase, g.id, g.name, kamera && ref.length > 0)}</div>
        ${ref.length ? `<div class="referenz"><span class="etikett">So sah es vorher aus</span><div class="referenz-bilder">${ref.map((f) => `<button class="referenz-bild" data-act="ansehen" data-id="${esc(f.id)}" aria-label="Vorher-Foto ${nr.get(f.id)} ansehen"><img data-foto="${esc(f.id)}" alt=""><span>${nr.get(f.id)}</span>${f.art === "bleibt" ? `<i class="ref-tag bleibt">${ic("bleibt")}</i>` : ""}</button>`).join("")}</div></div>` : ""}
        ${eigeneFotos.length ? `<div class="fotos">${eigeneFotos.map((f) => fotoKachel(f, nr.get(f.id), true)).join("")}</div>` : ""}</section>`;
    }).join("");
    return `${kopf}${fund}${karten}<section class="blatt">${raumNeu()}</section>`;
  }
  /* Einträge mit Vorschaubild: Bleibt, Wertanrechnung, Fundstücke */
  function eintragListe(p, list, typ) {
    const nr = P.labels(p);
    return `<div class="eintraege">${list.map((f) => {
      const raum = P.raumName(p, f.raum);
      const betrag = typ === "wert" ? P.euro(P.betrag(f.wert)) : "";
      const leer = { bleibt: "Ohne Beschreibung", wert: "Gegenstand ohne Beschreibung", fund: "Fundstück ohne Beschreibung", schaden: "Schaden ohne Beschreibung" }[typ];
      return `<button class="eintrag ${typ}" data-act="ansehen" data-id="${esc(f.id)}"><span class="eintrag-bild"><img data-foto="${esc(f.id)}" alt=""></span><span class="eintrag-text"><strong>${esc(f.notiz || leer)}</strong><span class="small muted">${nr.get(f.id)}${raum ? ` · ${esc(raum)}` : ""}${typ === "fund" ? ` · gefunden ${fmtDT(f.zeit)}` : ""}</span></span>${betrag ? `<span class="eintrag-betrag mono">${esc(betrag)}</span>` : ""}</button>`;
    }).join("")}</div>`;
  }
  function preisBlatt(p) {
    const pr = P.preis(p);
    if (pr.leer) return "";
    const zeilen = [
      pr.fest !== null && ["Festpreis laut Angebot", P.euro(pr.fest), ""],
      pr.posten.length && [`Wertanrechnung (${anzahl(pr.posten.length, "Gegenstand", "Gegenstände")})`, `−${P.euro(pr.anrechnung)}`, ""],
      pr.zahlen !== null && pr.posten.length && [pr.zahlen < 0 ? "Auszahlung an den Auftraggeber" : "Zu zahlen", P.euro(Math.abs(pr.zahlen)), "summe"],
    ].filter(Boolean);
    return `<section class="blatt" id="preis-blatt"><h2>${pr.posten.length ? "Preis und Wertanrechnung" : "Preis"}</h2>${pr.posten.length ? eintragListe(p, pr.posten.map((x) => x.f), "wert") : ""}<div class="preis">${zeilen.map(([l, w, c]) => `<div class="preis-zeile ${c}"><span>${esc(l)}</span><span class="mono">${esc(w)}</span></div>`).join("")}</div></section>`;
  }
  const aufgehobenListe = (fg) => (fg.aufgehoben.length ? `<div class="small muted">${fg.aufgehoben.map((a) => `Frühere Freigabe vom ${fmtDT(a.zeit)} (${esc(a.name)}, Code ${esc(a.code)}) wurde am ${fmtDT(a.am)} aufgehoben.`).join("<br>")}</div>` : "");
  function fgStand(p) {
    const ver = S.fverify[p.id];
    return ver === undefined ? "Wird geprüft …" : ver ? "Unverändert seit der Freigabe" : "Achtung: Die Daten der Freigabe passen nicht mehr zum Freigabe-Code.";
  }
  function fgSiegel(p) {
    const fg = p.freigabe, ver = S.fverify[p.id];
    const wie = fg.art === "unterschrift" ? "mit Unterschrift auf dem Gerät" : "schriftlich bestätigt";
    return `<section class="siegel fg-siegel ${ver === false ? "gebrochen" : ""}" aria-live="polite">${ic(ver === false ? "alert" : "freigabe")}<div><div class="etikett">Freigabe vor Arbeitsbeginn</div><strong>Erteilt am ${fmtDT(fg.zeit)}</strong><p class="small">${esc(fg.name)}${fg.rolle ? ` (${esc(fg.rolle)})` : ""}, ${wie}</p><p class="small">Freigabe-Code <span class="mono fg-code">${esc(fg.code)}</span> · <span class="fg-stand">${fgStand(p)}</span></p></div></section>`;
  }
  /* Freigabe als Siegel mit allem, was der Auftraggeber bestätigt hat */
  function freigabeKarte(p) {
    const fg = p.freigabe;
    if (!fg) return "";
    if (!P.freigegeben(p)) return `<section class="blatt"><h2>Freigabe vor Arbeitsbeginn</h2>${hinweis("warn", "alert", "Vor Beginn der Arbeiten wurde keine Freigabe eingeholt.")}${aufgehobenListe(fg)}</section>`;
    const nr = P.labels(p);
    const spaet = p.fotos.filter((f) => P.nachFreigabe(p, f));
    return `${fgSiegel(p)}
      <section class="blatt" id="freigabe-inhalt"><h2>Das hat der Auftraggeber bestätigt</h2><div class="checks">${fg.punkte.map((x) => `<div class="check-lese">${ic("check")}<span>${esc(x.text)}</span></div>`).join("")}${vertragLese(fg)}</div>
        ${fg.art === "unterschrift" && fg.png ? `<div class="sig-bilder"><div class="sig-bild"><img src="${esc(fg.png)}" alt="Unterschrift zur Freigabe"><strong>${esc(fg.name)}</strong><span class="small muted">${fmtDT(fg.zeit)}</span></div></div>` : `<div><div class="etikett">Schriftliche Bestätigung</div><p>${esc(fg.notiz)}</p></div>`}
        <p class="small">${fg.werbung ? "Einverstanden, dass Vorher-Nachher-Fotos ohne Namen und Adresse für Werbung gezeigt werden." : "Keine Einwilligung für Werbefotos in der Freigabe."}</p>
        ${spaet.length ? `<p class="small muted">Nach der Freigabe aufgenommen: ${spaet.map((f) => nr.get(f.id)).join(", ")}</p>` : ""}${aufgehobenListe(fg)}</section>`;
  }
  function freigabeListen(p, nurFreigegeben) {
    const im = (f) => !nurFreigegeben || p.freigabe.fotos.includes(f.id);
    const bl = P.bleibt(p).filter(im), vs = P.schaeden(p).filter((f) => f.phase === "vorher" && im(f));
    return `${bl.length ? `<section class="blatt" id="bleibt-liste"><div><h2>Das bleibt</h2><p class="muted small">${anzahl(bl.length, "Gegenstand wird", "Gegenstände werden")} nicht geräumt.</p></div>${eintragListe(p, bl, "bleibt")}</section>` : ""}
      ${preisBlatt(p)}
      ${vs.length ? `<section class="blatt"><div><h2>Schäden vor Beginn</h2><p class="muted small">Waren schon da, bevor die Arbeit begann.</p></div>${eintragListe(p, vs, "schaden")}</section>` : ""}`;
  }
  function stepFreigabe(p, t) {
    const fg = p.freigabe;
    if (P.freigegeben(p)) {
      const tf = textformBlock(p);
      return `${freigabeKarte(p)}${tf}${tf && !fg.textform ? "" : `
        <section class="blatt"><div><h2>Kopie für den Auftraggeber</h2><p class="muted small">Schick ihm die Freigabe gleich als PDF. Dann hat er schwarz auf weiß, was bleibt und was vereinbart ist.</p></div><div class="btn-row"><button class="btn btn-primary" data-act="fg-pdf">${ic("share")} Freigabe-PDF ansehen und senden</button></div></section>`}${freigabeListen(p, true)}
        <div><button class="btn btn-klein btn-danger" data-act="freigabe-aufheben">${ic("undo")} Freigabe aufheben</button></div>`;
    }
    const vv = vorher(p), sch = vv.filter((f) => f.schaden).length, bl = P.bleibt(p).length, pr = P.preis(p), mk = marken(p);
    const fehler = S.fgFehler && S.fgFehler.length
      ? `<div class="hinweis fehler" id="fehler" tabindex="-1">${ic("alert")}<div><p><strong>Noch nicht bereit für die Freigabe:</strong></p><ul class="anleitung">${S.fgFehler.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div></div>` : "";
    const kz = [
      [String(vv.length), "Fotos", "vor Beginn", vv.length ? "" : "rot"],
      [String(sch), sch === 1 ? "Vorschaden" : "Vorschäden", sch ? "fotografiert" : "keine", ""],
      mk.includes("bleibt") || bl ? [String(bl), "Bleibt", bl ? "beim Kunden" : "nichts", ""] : null,
      pr.posten.length ? [P.euro(pr.anrechnung), "Anrechnung", anzahl(pr.posten.length, "Gegenstand", "Gegenstände"), ""] : null,
      pr.fest !== null ? [P.euro(pr.posten.length ? Math.abs(pr.zahlen) : pr.fest), pr.posten.length ? (pr.zahlen < 0 ? "Auszahlung" : "Zu zahlen") : "Festpreis", pr.posten.length ? `Festpreis ${P.euro(pr.fest)}` : "laut Angebot", ""] : null,
    ].filter(Boolean);
    const done = fg.punkte.filter((x) => x.ok).length;
    const rollen = `<div class="feld"><label for="f-freigabe-rolle">Gibt frei als <span class="pflicht" aria-hidden="true">*</span></label><select id="f-freigabe-rolle" data-f="freigabe.rolle"><option value="">Bitte wählen</option>${P.ROLLEN.map((r) => `<option ${fg.rolle === r ? "selected" : ""}>${esc(r)}</option>`).join("")}</select></div>`;
    return `${fehler}<section class="blatt"><div class="blatt-kopf"><div><h2>Freigabe vor Arbeitsbeginn</h2><p class="muted small">Bevor das erste Teil bewegt wird: Der Auftraggeber bestätigt, was bleibt, was weg darf und welche Schäden schon da waren. Danach sind die Fotos gesperrt.</p></div><span class="pill pill-entwurf">Offen</span></div>
        <div class="kennzahlen">${kz.map(([w, l, s, c]) => `<div class="kennzahl ${c}"><strong>${esc(w)}</strong><span>${esc(l)}</span><small>${esc(s)}</small></div>`).join("")}</div>
        ${vv.length ? "" : hinweis("warn", "camera", "Noch keine Fotos vor Beginn. Erst Raum für Raum fotografieren (Schritt 2).", `<button class="btn btn-klein" data-act="step" data-i="1">Zu den Fotos</button>`)}
        ${schadenHinweis(p, 1)}</section>
      ${freigabeListen(p, false)}
      <section class="blatt"><div class="blatt-kopf"><div><h2>Das bestätigt der Auftraggeber</h2><p class="muted small">Gemeinsam durchgehen und antippen.</p></div><span class="pill ${fg.punkte.length && done === fg.punkte.length ? "pill-fertig" : "pill-entwurf"}">${done} von ${fg.punkte.length}</span></div>
        <div class="checks" role="group" aria-label="Punkte der Freigabe">${fg.punkte.map((x) => `<div class="check" role="checkbox" tabindex="0" aria-checked="${!!x.ok}" data-act="fg-haken" data-id="${x.id}"><span class="check-box">${ic("check")}</span><span>${esc(x.text)}</span><button class="check-del" data-act="fg-punkt-weg" data-id="${x.id}" aria-label="Punkt entfernen">${ic("x")}</button></div>`).join("")}</div>
        <div class="check-neu"><input type="text" id="neuer-fg-punkt" placeholder="Eigenen Punkt hinzufügen" aria-label="Eigener Punkt für die Freigabe" autocomplete="off"><button class="btn" data-act="fg-punkt-neu">${ic("plus")} <span>Hinzufügen</span></button></div>
        <div>${standardKnopf("freigabe", t)}</div></section>
      <section class="blatt" id="vertrag"><div><h2>Vertrag</h2><p class="muted small">Der Auftraggeber bestätigt die Auftragsbedingungen und, als Privatkunde, dass ihr sofort anfangen sollt.</p></div>${vertragInhalt(p) || ohneVertrag()}</section>
      <section class="blatt"><h2>Wer gibt frei?</h2><div class="felder">${feld("freigabe.name", "Name in Druckbuchstaben", fg.name, { req: true })}${rollen}</div></section>
      <section class="blatt"><h2>Wie gibt er frei?</h2>
        <div class="wahl" role="radiogroup" aria-label="Wie gibt der Auftraggeber frei?">
          <label class="wahl-option"><input type="radio" name="fg-art" value="unterschrift" data-fg-art ${fg.art === "unterschrift" ? "checked" : ""}><span><strong>Unterschrift hier auf dem Handy</strong><span class="small muted">Der Auftraggeber ist vor Ort.</span></span></label>
          <label class="wahl-option"><input type="radio" name="fg-art" value="schriftlich" data-fg-art ${fg.art === "schriftlich" ? "checked" : ""}><span><strong>Schriftlich bestätigt</strong><span class="small muted">Per WhatsApp, E-Mail oder SMS, wenn er nicht vor Ort ist.</span></span></label>
        </div>
        ${fg.art === "unterschrift" ? sigBlock("freigabe", "Unterschrift Auftraggeber", fg, { name: false })
          : `${feld("freigabe.notiz", "Wie und wann hat er zugestimmt?", fg.notiz, { req: true, ph: "z. B. per WhatsApp am 03.12. um 07:58 Uhr: »Einverstanden«" })}<p class="muted small">Schick ihm vorher das Freigabe-PDF (unten). Mach einen Screenshot von seiner Antwort.</p>`}
        <label class="schalter lang"><input type="checkbox" data-fg-werbung ${fg.werbung ? "checked" : ""}><span>Einverstanden, dass Vorher-Nachher-Fotos ohne Namen und Adresse für Werbung der Firma gezeigt werden. <span class="muted">Freiwillig.</span></span></label>
        <p class="small muted">Mit der Freigabe bestätigt der Auftraggeber die Punkte oben sowie die aufgeführten Fotos, Kennzeichnungen und Preise.</p></section>
      <section class="blatt"><div><h2>Auftraggeber nicht vor Ort?</h2><p class="muted small">Schick ihm die Freigabe als PDF. Er prüft die Fotos und antwortet mit »Einverstanden«. Dann wählst du oben »Schriftlich bestätigt«.</p></div><div class="btn-row"><button class="btn" data-act="fg-pdf">${ic("doc")} Freigabe-PDF ansehen und senden</button></div></section>`;
  }
  const reihe = (list, key, arten) => list.map((z) => `<div class="reihe ${key === "s" ? "zwei" : ""}">${arten.map(([k, ph, mode]) => `<input type="text" data-${key}="${z.id}" data-k="${k}" value="${esc(z[k])}" placeholder="${ph}" aria-label="${ph}${k !== "art" ? " " + esc(z.art) : ""}" ${mode ? `inputmode="${mode}"` : ""}>`).join("")}<button class="check-del" data-act="${key === "z" ? "zaehler" : "schluessel"}-weg" data-id="${z.id}" aria-label="Zeile entfernen">${ic("x")}</button></div>`).join("");
  const zaehlerBlatt = (p) => `<section class="blatt"><h2>Zählerstände</h2>${p.zaehler.length ? `<div class="reihen">${reihe(p.zaehler, "z", [["art", "Zähler"], ["nummer", "Zählernummer"], ["stand", "Stand", "decimal"]])}</div>` : ""}<div><button class="btn btn-klein" data-act="zaehler-neu">${ic("plus")} Zähler hinzufügen</button></div></section>`;
  const schluesselBlatt = (p) => `<section class="blatt"><h2>Schlüssel</h2>${p.schluessel.length ? `<div class="reihen">${reihe(p.schluessel, "s", [["art", "Schlüssel"], ["anzahl", "Anzahl", "numeric"]])}</div>` : ""}<div><button class="btn btn-klein" data-act="schluessel-neu">${ic("plus")} Schlüssel hinzufügen</button></div></section>`;
  const zeitFeld = (p, k, label) => `<div class="feld"><label for="z-${k}">${label}</label><div class="zeit-zeile"><input type="time" id="z-${k}" data-zeit="${k}" value="${esc(p.zeiten[k] || "")}"><button class="btn btn-klein" data-act="zeit-jetzt" data-k="${k}">Jetzt</button></div></div>`;
  const dauerText = (p) => { const d = P.dauer(p); return d !== null ? `Dauer: <strong>${P.fmtDauer(d)}</strong>` : ""; };
  function stepPruef(p) {
    const done = p.pruefliste.filter((x) => x.ok).length, t = FN.template(p.vorlage);
    return `${zurFreigabe(p)}<section class="blatt"><div class="blatt-kopf"><div><h2>Prüfliste</h2><p class="muted small">Antippen zum Abhaken.</p></div><span class="pill ${p.pruefliste.length && done === p.pruefliste.length ? "pill-fertig" : "pill-entwurf"}">${done} von ${p.pruefliste.length}</span></div>
      <div class="checks" role="group" aria-label="Prüfliste">${p.pruefliste.map((x) => `<div class="check" role="checkbox" tabindex="0" aria-checked="${!!x.ok}" data-act="haken" data-id="${x.id}"><span class="check-box">${ic("check")}</span><span>${esc(x.text)}</span><button class="check-del" data-act="punkt-weg" data-id="${x.id}" aria-label="Punkt entfernen: ${esc(x.text)}">${ic("x")}</button></div>`).join("")}</div>
      <div class="check-neu"><input type="text" id="neuer-punkt" placeholder="Eigenen Prüfpunkt hinzufügen" aria-label="Eigener Prüfpunkt" autocomplete="off"><button class="btn" data-act="punkt-neu">${ic("plus")} <span>Hinzufügen</span></button></div>
      <div>${standardKnopf("pruefliste", t)}</div>
    </section>
    ${zaehlerBlatt(p)}
    ${schluesselBlatt(p)}
    <section class="blatt"><div class="feld"><label for="f-notizen">Notizen</label><textarea id="f-notizen" data-f="notizen" placeholder="Besonderheiten, Absprachen, Restarbeiten">${esc(p.notizen)}</textarea></div></section>`;
  }
  function sigBlock(who, title, s, { name = true } = {}) {
    return `<div class="unterschrift"><div class="sig-kopf"><h2>${title}</h2><button class="btn btn-klein" data-act="sig-leeren" data-wer="${who}">Neu</button></div>
      ${name ? feld(`unterschriften.${who}.name`, "Name in Druckbuchstaben", s.name, {}) : ""}
      <div class="sig-feld"><canvas data-pad="${who}" role="img" aria-label="${title}: mit dem Finger hier unterschreiben"></canvas><span class="sig-x" aria-hidden="true">✕</span><span class="sig-linie"></span><span class="sig-hilfe">${s.striche.length ? "" : "Mit dem Finger unterschreiben"}</span></div></div>`;
  }
  function kennzahlen(p) {
    const v = vorher(p).length, n = nachher(p).length, fu = P.funde(p).length, done = p.pruefliste.filter((x) => x.ok).length;
    const raeume = P.gruppen(p).filter((g) => g.vorher.length + g.nachher.length).length, sch = p.fotos.filter((f) => f.schaden).length, d = P.dauer(p), fg = p.freigabe;
    const k = [
      [String(p.fotos.length), "Fotos", `${v} vorher · ${n} nachher${fu ? ` · ${fu} Fund` : ""}`, ""],
      fg ? (P.freigegeben(p) ? [fmtTime(fg.zeit), "Freigabe", fg.name || "erteilt", "gut"] : ["fehlt", "Freigabe", "nicht eingeholt", "rot"])
        : [String(raeume), raeume === 1 ? "Raum" : "Räume", "mit Fotos", ""],
      p.pruefliste.length ? [`${done}/${p.pruefliste.length}`, "Prüfliste", done === p.pruefliste.length ? "vollständig" : `${p.pruefliste.length - done} offen`, done === p.pruefliste.length ? "gut" : ""] : null,
      [String(sch), sch === 1 ? "Schaden" : "Schäden", sch ? "dokumentiert" : "keine festgestellt", sch ? "rot" : "gut"],
      d !== null ? [P.fmtDauer(d), "Arbeitszeit", `${p.zeiten.beginn} bis ${p.zeiten.ende} Uhr`, ""] : null,
    ].filter(Boolean);
    return `<div class="kennzahlen">${k.map(([w, l, s, c]) => `<div class="kennzahl ${c}"><strong>${esc(w)}</strong><span>${esc(l)}</span><small>${esc(s)}</small></div>`).join("")}</div>`;
  }
  const fundSatz = (p) => (p.fund.uebergeben && !p.unterschriften.kundeAbwesend
    ? "Die Fundstücke wurden dem Auftraggeber übergeben. Er bestätigt den Empfang mit seiner Unterschrift."
    : `Verbleib der Fundstücke: ${p.fund.verbleib || "nicht angegeben"}`);
  const werbeSchalter = (p) => `<label class="schalter lang"><input type="checkbox" data-werbung ${p.werbung ? "checked" : ""}><span>Einverstanden, dass Vorher-Nachher-Fotos ohne Namen und Adresse für Werbung der Firma gezeigt werden. <span class="muted">Freiwillig.</span></span></label>`;
  const fundWahl = (p) => `<div class="wahl" role="radiogroup" aria-label="Verbleib der Fundstücke">
          <label class="wahl-option"><input type="radio" name="fund" value="ja" data-fund ${p.fund.uebergeben ? "checked" : ""}><span><strong>An den Auftraggeber übergeben</strong><span class="small muted">Er bestätigt den Empfang mit seiner Unterschrift.</span></span></label>
          <label class="wahl-option"><input type="radio" name="fund" value="nein" data-fund ${p.fund.uebergeben ? "" : "checked"}><span><strong>Anders geregelt</strong><span class="small muted">Zum Beispiel in Verwahrung bis zur Übergabe.</span></span></label>
        </div>${p.fund.uebergeben ? "" : feld("fund.verbleib", "Wo bleiben die Fundstücke?", p.fund.verbleib, { req: true, ph: "z. B. im Büro verwahrt, Übergabe am Freitag" })}`;
  function stepAbschluss(p) {
    const done = p.pruefliste.filter((x) => x.ok).length, u = p.unterschriften, fg = p.freigabe, fu = P.funde(p);
    const auftragOk = p.kunde.name.trim() && p.ort.trim();
    const v = vorher(p).length, n = nachher(p).length;
    const ohneNachher = P.gruppen(p).filter((g) => g.id && g.vorher.length && !g.nachher.length).map((g) => g.name);
    const mitFg = !!FN.template(p.vorlage).freigabe;
    const items = [
      [auftragOk ? "ok" : "fehlt", auftragOk ? `${p.kunde.name}, ${p.ort}` : "Kunde und Einsatzort fehlen (Schritt 1)"],
      [!p.pruefliste.length || done === p.pruefliste.length ? "ok" : "warn", p.pruefliste.length ? `${done} von ${p.pruefliste.length} Prüfpunkten erledigt` : "Keine Prüfpunkte"],
      mitFg ? null : [v ? "ok" : "warn", v ? `${anzahl(v, "Foto", "Fotos")} vor Beginn` : "Keine Fotos vor Beginn"],
      mitFg ? null : [n ? "ok" : "warn", n ? `${anzahl(n, "Foto", "Fotos")} nach Abschluss` : "Keine Fotos nach Abschluss"],
      !mitFg && ohneNachher.length ? ["warn", `Noch kein Nachher-Foto: ${ohneNachher.join(", ")}`] : null,
    ].filter(Boolean);
    const li = ([cls, text]) => `<li class="${cls}">${ic(cls === "ok" ? "check" : "alert")}<span>${esc(text)}</span></li>`;
    const fehler = S.fehler && S.fehler.length
      ? `<div class="hinweis fehler" id="fehler" tabindex="-1">${ic("alert")}<div><p><strong>Noch nicht fertig:</strong></p><ul class="anleitung">${S.fehler.map((f) => `<li>${esc(f)}</li>`).join("")}</ul></div></div>` : "";
    const zeit = (k, label) => zeitFeld(p, k, label);
    const fundBlatt = fu.length ? `<section class="blatt" id="funde"><div><h2>Fundstücke</h2><p class="muted small">${anzahl(fu.length, "Fundstück", "Fundstücke")} gefunden. Sie gehören dem Auftraggeber.</p></div>${eintragListe(p, fu, "fund")}
        ${fundWahl(p)}</section>` : "";
    const werbung = u.kundeAbwesend ? "" : fg && P.freigegeben(p) && fg.werbung
      ? `<p class="small muted">${ic("check")} Einwilligung für Werbefotos liegt aus der Freigabe vor.</p>`
      : werbeSchalter(p);
    return `${fehler}${textformBlock(p, { nurOffen: true })}<section class="blatt"><h2>Zusammenfassung</h2>${kennzahlen(p)}<ul class="liste-status">${items.map(li).join("")}</ul></section>
      ${schutzKarte(p)}
      ${fundBlatt}
      <section class="blatt"><div><h2>Arbeitszeit</h2><p class="muted small">Der Beginn wird beim ersten Foto eingetragen, das Ende beim Abschließen. Beides lässt sich ändern.</p></div><div class="felder">${zeit("beginn", "Beginn")}${zeit("ende", "Ende")}</div><p class="small" id="dauer">${dauerText(p)}</p></section>
      ${zahlungBlatt(p)}
      <section class="blatt"><div class="feld"><label for="f-bestaetigung">Bestätigungstext</label><textarea id="f-bestaetigung" data-f="bestaetigung">${esc(p.bestaetigung)}</textarea></div>
        <div class="feld"><label for="f-anmerkungen">Anmerkungen des Kunden</label><textarea id="f-anmerkungen" data-f="anmerkungen" placeholder="z. B. Kratzer im Flur war schon vorher da. Oder: Beanstandung am Fenster im Bad.">${esc(p.anmerkungen)}</textarea></div></section>
      <section class="blatt">${sigBlock("mitarbeiter", "Unterschrift Mitarbeiter", u.mitarbeiter)}</section>
      <section class="blatt"><label class="schalter"><input type="checkbox" id="abwesend" data-abwesend ${u.kundeAbwesend ? "checked" : ""}> Kunde ist nicht anwesend</label>
        ${u.kundeAbwesend ? feld("unterschriften.abwesendGrund", "Grund", u.abwesendGrund, { req: true, ph: "z. B. Schlüssel vom Hausmeister erhalten" }) : `${abnahmeWahl(p)}${p.abnahme === "maengel" ? '<p class="small">Die Mängel oben bei »Anmerkungen des Kunden« eintragen.</p>' : ""}${werbung}${sigBlock("kunde", "Unterschrift Kunde", u.kunde)}`}</section>
      ${hinweis("", "lock", "Mit »Abschließen« wird das Protokoll gesperrt und bekommt einen Prüfcode. Danach sind nur noch Nachträge möglich.")}`;
  }

  /* ---------- Schneller Ablauf: Vorher, Unterschrift, Nachher ---------- */
  const fehlerBox = (list, titel) => (list && list.length
    ? `<div class="hinweis fehler" id="fehler" tabindex="-1">${ic("alert")}<div><p><strong>${esc(titel)}</strong></p><ul class="anleitung">${list.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div></div>` : "");
  const restName = (p) => (p.raeume.length ? "Sonstiges" : "Fotos");
  /* Gewählter Raum für die großen Foto-Knöpfe; ohne Wahl der erste Raum */
  function raumAktiv(p) {
    const w = S.raumWahl && S.raumWahl.pid === p.id ? S.raumWahl.raum : undefined;
    if (w === null || (w && p.raeume.some((r) => r.id === w))) return w;
    return p.raeume.length ? p.raeume[0].id : null;
  }
  const refStreifen = (p, list, titel) => {
    const nr = P.labels(p);
    return `<div class="referenz"><span class="etikett">${esc(titel)}</span><div class="referenz-bilder">${list.map((f) => `<button class="referenz-bild" data-act="ansehen" data-id="${esc(f.id)}" aria-label="Foto ${nr.get(f.id)} ansehen"><img data-foto="${esc(f.id)}" alt=""><span>${nr.get(f.id)}</span>${f.schaden ? `<i class="ref-tag schaden">${ic("flag")}</i>` : f.art === "bleibt" ? `<i class="ref-tag bleibt">${ic("bleibt")}</i>` : ""}</button>`).join("")}</div></div>`;
  };
  /* Kompakte Kachel: Kennzeichnen mit einem Tipp. Ein Textfeld gibt es nur bei Schaden, »Bleibt« und Fundstücken. */
  function kachelS(f, label) {
    const p = S.p, lock = P.gesperrt(p, f), spaet = P.nachFreigabe(p, f), mk = marken(p), tags = fotoTags(f);
    const knopf = (act, art, icon, text, an) => `<button class="btn btn-klein tag-knopf ${art}" data-act="${act}" ${act === "art" ? `data-art="${art}"` : ""} data-id="${esc(f.id)}" aria-pressed="${!!an}">${ic(icon)} ${text}</button>`;
    const zeit = `${isoDay(new Date(f.zeit)) === p.datum ? `${fmtTime(f.zeit)} Uhr` : fmtDT(f.zeit)}${f.quelle === "datei" ? " · Dateidatum" : ""}${spaet ? " · nach der Unterschrift" : ""}`;
    let unten;
    if (lock) unten = `<p class="foto-sperre">${ic("lock")} Vom Kunden bestätigt</p>${f.notiz ? `<p class="foto-notiz">${esc(f.notiz)}</p>` : ""}`;
    else {
      const kennz = f.phase === "vorher" ? knopf("schaden", "schaden", "flag", "Schaden", f.schaden) + (mk.includes("bleibt") ? knopf("art", "bleibt", "bleibt", "Bleibt", f.art === "bleibt") : "") : "";
      const notiz = f.phase === "fund" || f.schaden || f.art || f.notiz;
      const ph = f.phase === "fund" ? "Was wurde gefunden, wo? z. B. Goldring, Nachttisch" : f.schaden ? "Was ist kaputt? z. B. Kratzer an der Tür" : f.art === "bleibt" ? "Was bleibt? z. B. Vitrine links" : "Notiz";
      unten = `<div class="foto-aktionen tags">${kennz}<button class="btn btn-klein btn-danger" data-act="foto-loeschen" data-id="${esc(f.id)}" aria-label="Foto ${label} löschen">${ic("trash")}</button></div>
        ${notiz ? `<input type="text" data-notiz="${esc(f.id)}" value="${esc(f.notiz)}" placeholder="${esc(ph)}" aria-label="Notiz zu Foto ${label}">` : ""}
        ${f.schaden || f.phase === "fund" ? `<button class="btn btn-klein" data-act="markieren" data-id="${esc(f.id)}">${ic("pen")} Im Foto einkreisen</button>` : ""}`;
    }
    return `<figure class="foto kompakt ${f.schaden ? "ist-schaden" : ""} ${f.art ? "ist-" + f.art : ""} ${f.phase === "fund" ? "ist-fund" : ""}" style="margin:0"><button class="foto-bild" data-act="ansehen" data-id="${esc(f.id)}" aria-label="Foto ${label} groß ansehen"><img data-foto="${esc(f.id)}" alt="Foto ${label}"><span class="foto-marke ${f.markiert ? "rot" : ""}">${label}</span>${tags ? `<span class="foto-tags">${tags}</span>` : ""}</button>
      <figcaption class="foto-info"><span class="foto-zeit">${zeit}</span>${unten}</figcaption></figure>`;
  }
  /* Räume als Leiste, ein großer Kamera-Knopf für den gewählten Raum, darunter die Fotos dieses Raums */
  function fotoBereich(p, phase) {
    const nr = P.labels(p), aktiv = raumAktiv(p), gs = P.gruppen(p);
    const g = gs.find((x) => x.id === aktiv) || gs[gs.length - 1];
    const name = aktiv ? g.name : restName(p), r = esc(aktiv || "");
    const liste = g[phase], ref = phase === "nachher" ? g.vorher : [];
    const gesamt = p.fotos.filter((f) => f.phase === phase).length;
    const chips = [...p.raeume.map((x) => [x.id, x.name]), [null, restName(p)]].map(([id, n]) => {
      const k = gs.find((x) => x.id === id), anz = k ? k[phase].length : 0;
      return `<button class="raum-chip ${anz ? "hat" : ""}" aria-pressed="${id === aktiv}" data-act="raum-wahl" data-raum="${esc(id || "")}">${esc(n)}${anz ? `<span class="raum-anz" aria-label=", ${anzahl(anz, "Foto", "Fotos")}">${anz}</span>` : ""}</button>`;
    }).join("");
    const vergleich = phase === "nachher" && ref.length && FN.kamera && FN.kamera.moeglich();
    const titel = phase === "vorher" ? "Fotos vor Beginn" : "Fotos nach der Arbeit";
    const tipp = phase === "vorher"
      ? `Raum antippen, dann fotografieren. Was schon kaputt ist: »Schaden« antippen.${marken(p).includes("bleibt") ? " Was der Kunde behält: »Bleibt«." : ""}`
      : "Dieselben Stellen noch einmal fotografieren. Das Vorher-Foto steht zum Vergleich dabei.";
    return `<section class="blatt foto-bereich" id="fotos-${phase}">
      <div class="blatt-kopf"><div><h2>${titel}</h2><p class="muted small">${tipp}</p></div><span class="pill ${gesamt ? "pill-fertig" : "pill-entwurf"}">${anzahl(gesamt, "Foto", "Fotos")}</span></div>
      <div class="raum-wahl" role="group" aria-label="Raum wählen">${chips}<button class="raum-chip neu" data-act="raum-fenster">${ic("plus")} Raum</button></div>
      <div class="gross-knoepfe"><label class="btn btn-primary btn-gross datei">${ic("camera")} <span>Foto · ${esc(name)}</span><input type="file" accept="image/*" capture="environment" data-upload="${phase}" data-raum="${r}" data-kamera="1" aria-label="${esc(name)}: Foto mit der Kamera aufnehmen"></label><label class="btn datei">${ic("image")} <span>Galerie</span><input type="file" accept="image/*" multiple data-upload="${phase}" data-raum="${r}" aria-label="${esc(name)}: Fotos aus der Galerie wählen"></label>${vergleich ? `<button class="btn" data-act="vergleich" data-raum="${r}" aria-label="${esc(name)}: Vergleichsfoto mit dem Vorher-Bild als Vorlage">${ic("ebenen")} <span>Vergleich</span></button>` : ""}</div>
      ${ref.length ? refStreifen(p, ref, `So sah ${name} vorher aus`) : ""}
      ${liste.length ? `<div class="fotos">${liste.map((f) => kachelS(f, nr.get(f.id))).join("")}</div>` : `<p class="muted small">Noch kein Foto in »${esc(name)}«.</p>`}
    </section>`;
  }
  function sVorher(p, t) {
    const lock = P.freigegeben(p), fgMoeglich = t.freigabe !== null && t.freigabe !== undefined;
    return `${lock ? hinweis("ok", "lock", `Der Kunde hat am ${fmtDT(p.freigabe.zeit)} unterschrieben. Name, Adresse und die bestätigten Fotos sind gesperrt. Neue Fotos werden als »nach der Unterschrift« vermerkt.`) : ""}
      <section class="blatt" id="kunde"><div class="felder">${feld("kunde.name", "Kunde", p.kunde.name, { req: true, ph: "Vor- und Nachname oder Firma", ro: lock })}${feld("ort", "Adresse", p.ort, { req: true, ph: "Straße, Hausnummer, Etage, Ort", ro: lock })}</div>
        <details class="mehr" data-mehr="vorher" ${S.mehr.vorher ? "open" : ""}><summary>Mehr Angaben <span class="muted small">Telefon, Preis, Datum …</span></summary><div class="mehr-inhalt">
          <div class="felder">${feld("kunde.telefon", "Telefon", p.kunde.telefon, { type: "tel", ph: "für Rückfragen" })}${feld("kunde.email", "E-Mail", p.kunde.email, { type: "email", ph: "für den PDF-Versand" })}${t.preis !== false ? feld("preis.festpreis", "Festpreis laut Angebot (€)", p.preis.festpreis, { ph: "z. B. 1.890", mode: "decimal", ro: lock }) : ""}</div>
          ${t.preis !== false ? `<p class="small" id="preis-info">${preisInfo(p)}</p>` : ""}
          <div class="felder">${feld("datum", "Datum", p.datum, { type: "date", ro: lock })}${feld("mitarbeiter", "Mitarbeiter vor Ort", p.mitarbeiter, { ph: "Name" })}${feld("auftrag", "Auftrag / Bezeichnung", p.auftrag, { ph: "z. B. Auftrag 2026-118" })}${t.felder.map((x) => feld(`felder.${x.key}`, x.label, p.felder[x.key] || "", { ph: x.ph })).join("")}</div>
          ${fgMoeglich ? `<label class="schalter lang"><input type="checkbox" data-fg-schalter ${p.freigabe ? "checked" : ""} ${lock ? "disabled" : ""}><span><strong>Kunde unterschreibt vor Beginn</strong><span class="small muted">Empfohlen. Er bestätigt die Fotos und Vorschäden, bevor ihr anfangt.</span></span></label>` : ""}
          <div class="btn-row"><button class="btn btn-klein btn-leise" data-act="ablauf" data-wert="ausfuehrlich">${ic("doc")} Ausführlicher Ablauf</button><button class="btn btn-klein btn-danger" data-act="loeschen">${ic("trash")} Entwurf löschen</button></div>
          <p class="small muted">Ausführlich: 6 Schritte mit Prüfliste, Zählerständen, Wertanrechnung und Arbeitszeit.</p>
        </div></details></section>
      ${fotoBereich(p, "vorher")}`;
  }
  const ROLLEN_ENTRUEMPELUNG = ["Eigentümer/in", "Erbe/Erbin", "Bevollmächtigte/r", "Mieter/in", "Hausverwaltung", "Sonstige"];
  const ROLLEN_KURZ = ["Auftraggeber/in", "Eigentümer/in", "Mieter/in", "Hausverwaltung", "Sonstige"];
  const rollenVon = (p) => (p.vorlage === "entruempelung" ? ROLLEN_ENTRUEMPELUNG : ROLLEN_KURZ);

  /* ---------- Vertrag: Auftragsbedingungen, Widerruf, Abnahme ---------- */
  const textBloecke = (list) => list.map(([art, text]) => (art === "titel" ? `<h4>${esc(text)}</h4>` : art === "kopf" ? `<h5>${esc(text)}</h5>`
    : art === "zeile" ? '<span class="zeile" aria-hidden="true"></span>' : `<p class="${art === "klein" ? "small muted" : art}">${esc(text)}</p>`)).join("");
  /* Was der Kunde vor Beginn zum Vertrag bestätigt: AGB-Haken, Privat- oder Firmenkunde, sofortiger Beginn */
  function vertragInhalt(p) {
    const fg = p.freigabe, e = S.einst, agb = (e.agb || "").trim(), lu = P.widerrufLuecken(e), teile = [];
    if (agb) {
      teile.push(`<details class="mehr lesen" id="agb-lesen"><summary>Auftragsbedingungen lesen</summary><div class="mehr-inhalt"><div class="vertrag-text">${esc(agb)}</div></div></details>
        ${P.platzhalter(agb).length ? hinweis("warn", "alert", "In den Auftragsbedingungen stehen noch Platzhalter in eckigen Klammern.", `<button class="btn btn-klein" data-act="einst" data-ziel="agb">Ergänzen</button>`) : ""}
        <label class="schalter lang pflicht-haken"><input type="checkbox" data-fg-agb ${fg.agbOk ? "checked" : ""}><span>${esc(P.AGB_SATZ)}</span></label>`);
    }
    if (e.widerruf) {
      const opt = (wert, an, titel, text) => `<label class="wahl-option"><input type="radio" name="fg-kunde" value="${wert}" data-fg-kunde ${an ? "checked" : ""}><span><strong>${titel}</strong><span class="small muted">${text}</span></span></label>`;
      teile.push(`<div class="wahl" role="radiogroup" aria-label="Art des Kunden">${opt("privat", fg.verbraucher, "Privatkunde", "Hat ein Widerrufsrecht.")}${opt("firma", !fg.verbraucher, "Firmenkunde", "Firma oder Gewerbe, Auftrag für den Betrieb.")}</div>`);
      if (fg.rolle === "Hausverwaltung") teile.push(hinweis("", "alert", "Hausverwaltung: Gehört das Haus einer Firma, zum Beispiel einer Wohnungsgesellschaft, »Firmenkunde« wählen. Gehört es einer Privatperson oder einer Eigentümergemeinschaft, »Privatkunde« lassen. Im Zweifel »Privatkunde«: Dann ist die Belehrung dabei."));
      if (fg.verbraucher) {
        teile.push(`${lu.length ? hinweis("warn", "alert", `Für die Widerrufsbelehrung fehlen in den Einstellungen: ${lu.join(", ")}.`, `<button class="btn btn-klein" data-act="einst" data-ziel="firma">Firmendaten ergänzen</button>`) : ""}
          <details class="mehr lesen" id="widerruf-lesen"><summary>Widerrufsbelehrung lesen</summary><div class="mehr-inhalt"><div class="vertrag-text">${textBloecke(P.widerrufsBelehrung(e))}</div></div></details>
          <label class="schalter lang pflicht-haken"><input type="checkbox" data-fg-sofort ${fg.sofort ? "checked" : ""}><span>${esc(P.sofortText(e))}</span></label>
          <p class="small muted">Belehrung und Widerrufsformular stehen in der Kopie für den Kunden. Schick sie ihm gleich nach der Unterschrift.</p>`);
      }
    }
    return teile.join("");
  }
  const ohneVertrag = () => `<p class="small muted">Eigene Auftragsbedingungen und die Widerrufsbelehrung richtest du in den Einstellungen ein. <button class="btn btn-klein btn-leise" data-act="einst" data-ziel="agb">Einstellungen</button></p>`;
  /* Nach der Unterschrift: was zum Vertrag bestätigt ist */
  function vertragZeilen(fg) {
    if (!P.mitVertrag(fg)) return [];
    return [
      fg.agb && fg.agbOk ? P.AGB_SATZ : null,
      fg.widerruf && fg.verbraucher && fg.sofort ? "Privatkunde: hat verlangt, dass ihr sofort anfangt, und kennt Erlöschen des Widerrufsrechts und Wertersatz." : null,
      fg.widerruf && !fg.verbraucher ? "Firmenkunde: Auftrag gewerblich erteilt." : null,
    ].filter(Boolean);
  }
  const vertragLese = (fg) => vertragZeilen(fg).map((t) => `<div class="check-lese">${ic("check")}<span>${esc(t)}</span></div>`).join("");
  const schadenHinweis = (p, i) => (vorher(p).length && !vorher(p).some((f) => f.schaden)
    ? hinweis("warn", "flag", "Noch kein Vorschaden markiert. Böden, Türen, Wände, Treppenhaus und Aufzug angeschaut? Was schon kaputt ist: fotografieren und »Schaden« antippen.", `<button class="btn btn-klein" data-act="step" data-i="${i}">Zu den Fotos</button>`) : "");
  function abnahmeWahl(p) {
    if (!mitAbnahme(p)) return "";
    const opt = (wert, titel, text) => `<label class="wahl-option"><input type="radio" name="abnahme" value="${wert}" data-abnahme ${p.abnahme === wert ? "checked" : ""}><span><strong>${titel}</strong><span class="small muted">${text}</span></span></label>`;
    return `<div class="feld"><span class="label" id="abnahme-label">Abnahme <span class="pflicht" aria-hidden="true">*</span></span><div class="wahl" role="radiogroup" aria-labelledby="abnahme-label">${opt("ok", "Alles in Ordnung", "Der Kunde nimmt die Arbeit ohne Beanstandung ab.")}${opt("maengel", "Es gibt Mängel", "Der Kunde nimmt unter Vorbehalt ab. Die Mängel eintragen.")}</div></div>`;
  }
  const abnahmeSatz = (p) => (p.abnahme === "ok" ? "Der Auftraggeber hat die Arbeit ohne Beanstandung abgenommen."
    : p.abnahme === "maengel" ? "Der Auftraggeber hat die Arbeit unter Vorbehalt der aufgeführten Mängel abgenommen." : "");
  function sFreigabe(p) {
    const fg = p.freigabe;
    if (P.freigegeben(p)) {
      const vz = vertragLese(fg), tf = textformBlock(p);
      return `${fgSiegel(p)}${tf}${tf && !fg.textform ? "" : `
        <section class="blatt"><div><h2>Kopie für den Kunden</h2><p class="muted small">Gleich per WhatsApp schicken. Dann hat er schwarz auf weiß, was vereinbart ist${fg.widerruf && fg.verbraucher && P.mitVertrag(fg) ? ", und die Widerrufsbelehrung ist zugestellt" : ""}.</p></div><div class="btn-row"><button class="btn btn-primary" data-act="fg-pdf">${ic("share")} Freigabe-PDF senden</button></div></section>`}
        ${vz ? `<section class="blatt" id="vertrag"><h2>Vertrag</h2><div class="checks">${vz}</div></section>` : ""}
        ${freigabeListen(p, true)}
        <div><button class="btn btn-klein btn-danger" data-act="freigabe-aufheben">${ic("undo")} Unterschrift aufheben</button></div>`;
    }
    const vv = vorher(p), sch = vv.filter((f) => f.schaden).length, bl = P.bleibt(p).length, fern = fg.art === "schriftlich";
    const kz = [
      [String(vv.length), "Fotos", "vor Beginn", vv.length ? "" : "rot"],
      [String(sch), sch === 1 ? "Vorschaden" : "Vorschäden", sch ? "fotografiert" : "keine", ""],
      marken(p).includes("bleibt") || bl ? [String(bl), "Bleibt", bl ? "beim Kunden" : "nichts", ""] : null,
    ].filter(Boolean);
    let rollen = rollenVon(p);
    if (fg.rolle && !rollen.includes(fg.rolle)) rollen = [fg.rolle, ...rollen];
    return `${fehlerBox(S.fgFehler, "Noch nicht bereit:")}
      <section class="blatt"><div><h2>Kunde bestätigt vor Beginn</h2><p class="muted small">Gib dem Kunden das Handy. Er sieht die Fotos, liest die Punkte und unterschreibt. Danach sind die Fotos gesperrt.</p></div>
        <div class="kennzahlen">${kz.map(([w, l, x, c]) => `<div class="kennzahl ${c}"><strong>${esc(w)}</strong><span>${esc(l)}</span><small>${esc(x)}</small></div>`).join("")}</div>
        ${vv.length ? refStreifen(p, vv, "Alle Fotos vor Beginn") : hinweis("warn", "camera", "Noch keine Fotos vor Beginn. Erst Raum für Raum fotografieren.", `<button class="btn btn-klein" data-act="step" data-i="0">Zu den Fotos</button>`)}
        ${schadenHinweis(p, 0)}</section>
      ${freigabeListen(p, false)}
      <section class="blatt" id="bestaetigen"><h2>${fern ? "Der Kunde bestätigt schriftlich:" : "Mit meiner Unterschrift bestätige ich:"}</h2>
        <ul class="bestaetigt-text">${fg.punkte.map((x) => `<li>${ic("check")}<span>${esc(x.text)}</span></li>`).join("")}</ul>
        ${vertragInhalt(p) ? `<div class="vertrag" id="vertrag"><h3>Vertrag</h3>${vertragInhalt(p)}</div>` : ohneVertrag()}
        <div class="felder">${feld("freigabe.name", "Name", fg.name, { req: true, ph: "Vor- und Nachname" })}</div>
        <div class="feld"><span class="label" id="rolle-label">Unterschreibt als <span class="pflicht" aria-hidden="true">*</span></span><div class="chips rollen" role="group" aria-labelledby="rolle-label">${rollen.map((r) => `<button class="chip-wahl" aria-pressed="${fg.rolle === r}" data-act="fg-rolle" data-rolle="${esc(r)}">${esc(r)}</button>`).join("")}</div></div>
        ${fern ? `${feld("freigabe.notiz", "Wie und wann hat er zugestimmt?", fg.notiz, { req: true, ph: "z. B. per WhatsApp am 03.12. um 07:58 Uhr: »Einverstanden«" })}<p class="muted small">Mach einen Screenshot von seiner Antwort.</p><div><button class="btn btn-klein" data-act="fg-vorort">${ic("pen")} Doch hier unterschreiben</button></div>`
          : sigBlock("freigabe", "Unterschrift Kunde", fg, { name: false })}
        <label class="schalter lang"><input type="checkbox" data-fg-werbung ${fg.werbung ? "checked" : ""}><span>Einverstanden, dass Vorher-Nachher-Fotos ohne Namen und Adresse für Werbung der Firma gezeigt werden. <span class="muted">Freiwillig.</span></span></label></section>
      ${fern ? "" : `<details class="mehr" id="nicht-da"><summary>Kunde ist nicht da?</summary><div class="mehr-inhalt">
        <ol class="anleitung small"><li>Freigabe-PDF per WhatsApp schicken.</li><li>Er antwortet »Einverstanden«.</li><li>Zustimmung hier eintragen.</li></ol>
        <div class="btn-row"><button class="btn" data-act="fg-pdf">${ic("share")} Freigabe-PDF senden</button><button class="btn" data-act="fg-fern">${ic("pen")} Zustimmung eintragen</button></div>
        <p class="small muted">Geht beides nicht, könnt ihr ohne Bestätigung weitermachen. Dann zeigen nur die Fotos mit Uhrzeit, wie es vorher aussah.</p>
        <div><button class="btn btn-klein btn-danger" data-act="fg-ohne">Ohne Bestätigung weiter</button></div></div></details>`}`;
  }
  const gleicheStriche = (a, b) => JSON.stringify(a || []) === JSON.stringify(b || []);
  const sigGemerkt = (s) => !!(S.einst.sig && s.striche.length && s.name.trim() && gleicheStriche(s.striche, S.einst.sig.striche));
  function sNachher(p, t) {
    const u = p.unterschriften, fu = P.funde(p), nr = P.labels(p), fg = p.freigabe;
    const v = vorher(p).length, n = nachher(p).length, fuOk = fu.every((f) => f.notiz.trim());
    const ohneNachher = P.gruppen(p).filter((g) => g.id && g.vorher.length && !g.nachher.length).map((g) => g.name);
    /* Ohne Freigabe-Vorlage (Wohnungsübergabe) zeigt der Schutz-Check keine Nachher-Fotos: dafür die kurze Liste */
    const items = t.freigabe ? [] : [
      [n ? "ok" : "warn", n ? `${anzahl(n, "Foto", "Fotos")} nach der Arbeit` : "Noch keine Fotos nach der Arbeit"],
      ohneNachher.length ? ["warn", `Noch kein Nachher-Foto: ${ohneNachher.join(", ")}`] : null,
    ].filter(Boolean);
    const li = ([cls, text]) => `<li class="${cls}">${ic(cls === "ok" ? "check" : "alert")}<span>${esc(text)}</span></li>`;
    const fund = marken(p).includes("fund") ? `<section class="raum fund-karte" id="fundstuecke"><div class="raum-kopf"><div><h3>${ic("fund")} Fundstücke</h3><span class="small muted">Geld, Schmuck, Dokumente gefunden? Sofort fotografieren. Sie gehören dem Kunden.</span></div>${uploadKnoepfe("fund", null, "Fundstück")}</div>
        ${fu.length ? `<div class="fotos">${fu.map((f) => kachelS(f, nr.get(f.id))).join("")}</div>${fundWahl(p)}` : ""}</section>` : "";
    const werbung = fg && P.freigegeben(p) && fg.werbung ? `<p class="small muted">${ic("check")} Einwilligung für Werbefotos liegt aus der Unterschrift vor Beginn vor.</p>` : werbeSchalter(p);
    const offen = S.mehr.nachher !== undefined ? S.mehr.nachher : !t.freigabe && (p.zaehler.length + p.schluessel.length > 0);
    const weitere = `<details class="mehr blatt" data-mehr="nachher" ${offen ? "open" : ""}><summary>Weitere Angaben <span class="muted small">Arbeitszeit${p.zaehler.length ? ", Zähler" : ""}${p.schluessel.length ? ", Schlüssel" : ""}, Notizen</span></summary><div class="mehr-inhalt">
        <div class="felder">${zeitFeld(p, "beginn", "Beginn")}${zeitFeld(p, "ende", "Ende")}</div><p class="small muted">Der Beginn steht automatisch beim ersten Foto, das Ende beim Fertigstellen.</p><p class="small" id="dauer">${dauerText(p)}</p>
        ${p.zaehler.length || t.zaehler.length ? zaehlerBlatt(p) : ""}${p.schluessel.length || t.schluessel.length ? schluesselBlatt(p) : ""}
        <div class="feld"><label for="f-notizen">Notizen</label><textarea id="f-notizen" data-f="notizen" placeholder="Besonderheiten, Absprachen, Restarbeiten">${esc(p.notizen)}</textarea></div></div></details>`;
    const kunde = `<section class="blatt" id="abnahme"><div><h2>Abnahme durch den Kunden</h2><p class="bestaetigt-satz">${esc(p.bestaetigung)}</p></div>
        <label class="schalter"><input type="checkbox" id="abwesend" data-abwesend ${u.kundeAbwesend ? "checked" : ""}> Kunde ist nicht da</label>
        ${u.kundeAbwesend ? feld("unterschriften.abwesendGrund", "Grund", u.abwesendGrund, { req: true, ph: "z. B. Schlüssel vom Hausmeister erhalten" })
          : `${abnahmeWahl(p)}
        ${p.abnahme === "maengel" ? `<div class="feld"><label for="f-anmerkungen">Welche Mängel? <span class="pflicht" aria-hidden="true">*</span></label><textarea id="f-anmerkungen" data-f="anmerkungen" placeholder="z. B. Fenster im Bad noch verschmiert, Kellerraum 2 nicht ganz leer">${esc(p.anmerkungen)}</textarea></div>` : ""}
        ${sigBlock("kunde", "Unterschrift Kunde", u.kunde)}
        ${p.abnahme === "maengel" ? "" : `<details class="mehr" ${(p.anmerkungen || "").trim() ? "open" : ""}><summary>Anmerkung des Kunden</summary><div class="mehr-inhalt"><textarea id="f-anmerkungen" data-f="anmerkungen" aria-label="Anmerkung des Kunden" placeholder="z. B. Kratzer im Flur war schon vorher da">${esc(p.anmerkungen)}</textarea></div></details>`}
        ${werbung}`}</section>`;
    const ma = sigGemerkt(u.mitarbeiter)
      ? `<div class="unterschrift"><div class="sig-kopf"><h2>Unterschrift Mitarbeiter</h2><button class="btn btn-klein" data-act="sig-leeren" data-wer="mitarbeiter">Neu</button></div><div class="sig-gemerkt"><img src="${esc(FN.signature.toPNG(u.mitarbeiter.striche, 600))}" alt="Gespeicherte Unterschrift von ${esc(u.mitarbeiter.name)}"><span><strong>${esc(u.mitarbeiter.name)}</strong><span class="small muted">Gespeicherte Unterschrift, wird mit Uhrzeit eingesetzt</span></span></div></div>`
      : `${sigBlock("mitarbeiter", "Unterschrift Mitarbeiter", u.mitarbeiter)}<label class="schalter"><input type="checkbox" data-sig-merken ${S.sigMerken ? "checked" : ""}> Unterschrift auf diesem Handy merken</label>`;
    return `${fehlerBox(S.fehler, "Noch nicht fertig:")}
      ${fg && !P.freigegeben(p) ? hinweis("warn", "alert", "Der Kunde hat vor Beginn noch nicht unterschrieben. Holt das nach, bevor ihr anfangt.", `<button class="btn btn-klein" data-act="zur-freigabe">${ic("freigabe")} Zur Unterschrift</button>`) : ""}
      ${textformBlock(p, { nurOffen: true })}
      ${fotoBereich(p, "nachher")}${fund}
      ${items.length ? `<section class="blatt"><h2>Stand</h2><ul class="liste-status">${items.map(li).join("")}</ul></section>` : ""}
      ${schutzKarte(p)}
      ${weitere}${kunde}${zahlungBlatt(p)}<section class="blatt">${ma}</section>
      ${hinweis("", "lock", "»Fertig« sperrt das Protokoll mit Prüfcode und erstellt das PDF. Danach sind nur noch Nachträge möglich.")}`;
  }

  /* ---------- »Einverstanden« per WhatsApp ----------
     Privatkunde, Vertrag beim Kunden zu Hause, Unterschrift auf dem Handy: Er soll das sofortige Anfangen zusätzlich selbst
     schriftlich schicken (dauerhafter Datenträger). Dafür antwortet er auf die Kopie mit »Einverstanden«. */
  function textformBlock(p, { nurOffen = false } = {}) {
    const fg = p.freigabe;
    if (!fg || !P.freigegeben(p) || !P.textformNoetig(fg)) return "";
    const tf = fg.textform;
    if (tf && tf.zeit) return nurOffen ? "" : `<section class="blatt textform fertig" id="textform"><label class="schalter lang"><input type="checkbox" data-fg-textform checked><span><strong>»Einverstanden« ist da</strong><span class="small muted">Eingetragen am ${fmtDT(tf.zeit)}. Den Screenshot der Antwort aufheben.</span></span></label></section>`;
    return `<section class="blatt textform" id="textform"><div><h2>${ic("chat")} Vor dem Start: »Einverstanden« per WhatsApp</h2><p class="small muted">Das Gesetz will, dass ein Privatkunde das sofortige Anfangen selbst schriftlich schickt. Die Unterschrift auf eurem Handy allein ist dafür unsicher. Schick ihm die Kopie, er antwortet mit »Einverstanden«. Eine Minute, und euer Lohn ist auch bei einem Widerruf gesichert.</p></div>
      <div class="btn-row"><button class="btn btn-primary" data-act="fg-pdf">${ic("share")} Kopie per WhatsApp senden</button></div>
      <label class="schalter lang pflicht-haken"><input type="checkbox" data-fg-textform><span><strong>Kunde hat mit »Einverstanden« geantwortet</strong><span class="small muted">Per WhatsApp, E-Mail oder SMS. Den Screenshot aufheben.</span></span></label></section>`;
  }

  /* ---------- Schutz-Check: wovor die Firma bei diesem Auftrag abgesichert ist ---------- */
  function schutzKarte(p) {
    const a = P.absicherung(p, FN.template(p.vorlage), S.einst), fertig = p.status === "abgeschlossen", alle = a.ok === a.gesamt;
    const knopf = (x) => {
      if (x.ok || !fertig) return "";
      if (x.key === "zahlung") return `<button class="btn btn-klein" data-act="zahlung-nachtrag">${ic("check")} Bezahlung eintragen</button>`;
      if (x.key === "widerruf" && P.textformNoetig(p.freigabe)) return `<button class="btn btn-klein" data-act="textform-nachtrag">${ic("chat")} »Einverstanden« ist da</button>`;
      return "";
    };
    const unter = alle ? "Alles abgesichert. Bei einer Beschwerde hast du jeden Beleg." : fertig ? "So gut ist dieser Auftrag abgesichert." : "Wovor du bei diesem Auftrag abgesichert bist. Rot heißt: noch offen.";
    return `<section class="blatt schutz ${alle ? "voll" : ""}" id="schutz" aria-labelledby="schutz-titel">
      <div class="schutz-kopf"><span class="schutz-schild">${ic("shield")}</span><div><h2 id="schutz-titel">Schutz-Check</h2><p class="small muted">${unter}</p></div><div class="schutz-zahl"><strong>${a.ok}</strong><span>von ${a.gesamt}</span></div></div>
      <div class="schutz-balken" role="progressbar" aria-label="Abgesichert" aria-valuemin="0" aria-valuemax="${a.gesamt}" aria-valuenow="${a.ok}"><span style="width:${Math.round((100 * a.ok) / a.gesamt)}%"></span></div>
      <ul class="schutz-liste">${a.punkte.map((x) => `<li class="${x.ok ? "ok" : "offen"}" data-schutz="${x.key}">${ic(x.ok ? "check" : "alert")}<div><strong>${esc(x.titel)}</strong><span class="small muted">Schützt vor: ${esc(x.vor)}</span>${x.tipp ? `<span class="small tipp">${esc(x.tipp)}</span>` : ""}${knopf(x)}</div></li>`).join("")}</ul></section>`;
  }

  /* ---------- Bezahlung vor der Abfahrt ---------- */
  function zahlungBlatt(p) {
    const pr = P.preis(p);
    if (pr.zahlen === null || Math.abs(pr.zahlen) < 0.01) return "";
    if (!p.zahlung) p.zahlung = { art: "", zeit: null, betrag: null };
    const aus = pr.zahlen < 0, z = p.zahlung, betrag = P.euro(Math.abs(pr.zahlen));
    const g = aus ? null : FN.zahlung.girocode(p, S.einst);
    const opt = (wert, titel, text) => `<label class="wahl-option"><input type="radio" name="zahlung" value="${wert}" data-zahlung ${z.art === wert ? "checked" : ""}><span><strong>${titel}</strong><span class="small muted">${text}</span></span></label>`;
    const giro = aus || z.art ? "" : g ? `<button class="btn btn-primary btn-block" data-act="girocode">${ic("qr")} GiroCode zeigen</button>`
      : S.einst.girocode === false ? "" : `<p class="small muted">Mit deiner IBAN in den Einstellungen zeigt die App hier einen GiroCode: Der Kunde scannt ihn mit seiner Banking-App, Empfänger, Betrag und Verwendungszweck sind schon ausgefüllt. <button class="btn btn-klein btn-leise" data-act="einst" data-ziel="bank">IBAN eintragen</button></p>`;
    const geaendert = zahlungGeaendert(p);
    return `<section class="blatt" id="zahlung"><div class="blatt-kopf"><div><h2>${aus ? "Auszahlung" : "Bezahlung"}</h2><p class="muted small">${aus ? "Die Wertanrechnung ist höher als der Preis. Ihr zahlt dem Auftraggeber den Rest aus." : "Vor der Abfahrt kassieren: keine Rechnung hinterherschicken, kein Mahnen, kein Warten."}</p></div><span class="pill ${z.art ? "pill-fertig" : "pill-entwurf"}">${z.art ? "Erledigt" : "Offen"}</span></div>
      <div class="zahl-betrag"><span>${aus ? "Auszahlung an den Auftraggeber" : "Zu zahlen"}</span><strong class="mono">${esc(betrag)}</strong></div>
      ${giro}
      <div class="wahl" role="radiogroup" aria-label="${aus ? "Auszahlung" : "Bezahlung"}">${opt("", "Noch offen", aus ? "Wird später ausgezahlt." : g ? "Der GiroCode steht im PDF, der Kunde zahlt später." : "Die Rechnung folgt.")}${opt("ueberweisung", aus ? "Überwiesen" : "Per Überweisung bezahlt", aus ? "Ihr habt den Betrag überwiesen." : "Echtzeitüberweisungen sind in Sekunden da. Erst antippen, wenn das Geld auf dem Konto ist.")}${opt("bar", aus ? "Bar ausgezahlt" : "Bar erhalten", aus ? "Der Auftraggeber bestätigt den Empfang mit seiner Unterschrift." : "Die Quittung steht im PDF.")}</div>
      ${geaendert ? hinweis("warn", "alert", `Der Betrag hat sich nach dem Eintragen geändert (eingetragen waren ${P.euro(Math.abs(z.betrag))}).`, `<button class="btn btn-klein" data-act="zahlung-neu">${esc(`${betrag} ${P.ZAHLART[z.art]} ${aus ? "ausgezahlt" : "erhalten"}`)}</button>`) : ""}
      ${!aus && z.art !== "ueberweisung" ? '<p class="small muted">Gut zu wissen: Privatkunden können Arbeitskosten oft von der Steuer absetzen (§ 35a EStG). Das geht nur mit Rechnung und Überweisung, nicht mit Bargeld.</p>' : ""}</section>`;
  }
  /* Nach dem Abschluss: bezahlt, oder GiroCode zeigen und Bezahlung als Nachtrag eintragen */
  function zahlungFertig(p) {
    const pr = P.preis(p);
    if (pr.zahlen === null || Math.abs(pr.zahlen) < 0.01) return "";
    const b = P.bezahlt(p), aus = pr.zahlen < 0;
    if (b) return `<section class="blatt" id="zahlung"><h2>${aus ? "Auszahlung" : "Bezahlung"}</h2><p>${ic("check")} ${esc(P.zahlungSatz(p))}${b.spaeter ? " (Nachtrag)" : ""}</p></section>`;
    const g = aus ? null : FN.zahlung.girocode(p, S.einst);
    return `<section class="blatt" id="zahlung"><div class="blatt-kopf"><div><h2>${aus ? "Auszahlung" : "Bezahlung"}</h2><p class="muted small">${aus ? "Auszahlung an den Auftraggeber" : "Noch offen"}: <strong class="mono">${esc(P.euro(Math.abs(pr.zahlen)))}</strong></p></div><span class="pill pill-entwurf">Offen</span></div>
      <div class="btn-row">${g ? `<button class="btn btn-primary" data-act="girocode">${ic("qr")} GiroCode zeigen</button>` : ""}<button class="btn" data-act="zahlung-nachtrag">${ic("check")} ${aus ? "Auszahlung" : "Bezahlung"} eintragen</button></div></section>`;
  }

  function siegel(p) {
    const ver = S.verify[p.id];
    const text = ver === undefined ? "Wird geprüft …" : ver ? `Unverändert seit ${fmtDT(p.abgeschlossen)}` : "Achtung: Die gespeicherten Daten passen nicht mehr zum Prüfcode.";
    return `<section class="siegel ${ver === false ? "gebrochen" : ""}" aria-live="polite">${ic(ver === false ? "alert" : "shield")}<div><div class="etikett">Prüfcode</div><div class="mono">${esc(p.pruefcode)}</div><p class="small">${text}</p></div></section>`;
  }
  const nachrichtText = (p) => (S.nachricht && S.nachricht.id === p.id ? S.nachricht.text : P.nachricht(p, S.einst, FN.template(p.vorlage)));
  function werbeBlatt(p) {
    if (!P.gruppen(p).some((g) => g.vorher.length && g.nachher.length)) return "";
    if (!P.werbungOk(p)) return `<section class="blatt"><div><h2>Vorher-Nachher-Bild</h2><p class="muted small">Ein fertiges Werbebild mit Logo für Instagram, Facebook oder Google entsteht mit einem Tipp. Dafür muss der Auftraggeber in der Freigabe oder beim Abschluss zugestimmt haben. Bei diesem Auftrag hat er das nicht.</p></div></section>`;
    return `<section class="blatt" id="werbebild"><div><h2>Vorher-Nachher-Bild</h2><p class="muted small">Der Auftraggeber hat zugestimmt, dass ihr Vorher-Nachher-Fotos ohne Namen und Adresse für Werbung zeigt. Achte darauf, dass keine Personen, Namen oder Hausnummern zu sehen sind.</p></div><div class="btn-row"><button class="btn btn-primary" data-act="werbebild">${ic("bild")} Werbebild erstellen</button></div></section>`;
  }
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
    const schaeden = P.schaeden(p), bl = P.bleibt(p), fu = P.funde(p);
    const sigImg = (rolle, x) => `<div class="sig-bild">${x && x.png ? `<img src="${esc(x.png)}" alt="Unterschrift ${rolle}">` : ""}<strong>${esc(rolle)}${x && x.name ? `: ${esc(x.name)}` : ""}</strong>${x && x.zeit ? `<span class="small muted">${fmtDT(x.zeit)}</span>` : ""}</div>`;
    return `${siegel(p)}
      ${FN.license.gilt(S.lic) ? "" : hinweis("warn", "lock", "Testversion: Das PDF trägt den Hinweis »Testversion«.", `<button class="btn btn-klein" data-act="einst" data-ziel="lizenz">Lizenz eingeben</button>`)}
      <section class="blatt"><div><h2>${esc(t.titel)}</h2><p class="muted small">Abgeschlossen am ${fmtDT(p.abgeschlossen)}</p></div>${kennzahlen(p)}<dl class="daten">${daten.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl></section>
      ${schutzKarte(p)}
      ${freigabeKarte(p)}
      ${preisBlatt(p)}${zahlungFertig(p)}
      ${bl.length ? `<section class="blatt"><h2>Gegenstände, die bleiben</h2>${eintragListe(p, bl, "bleibt")}</section>` : ""}
      ${schaeden.length ? `<section class="blatt"><h2>Festgestellte Schäden</h2><div class="schaeden">${schaeden.map((f, i) => `<button class="schaden-zeile" data-act="ansehen" data-id="${esc(f.id)}"><span class="schaden-bild"><img data-foto="${esc(f.id)}" alt=""></span><span><strong>Schaden ${i + 1}: ${esc(P.raumName(p, f.raum) || "ohne Raum")}</strong><span class="small muted">${nr.get(f.id)} · ${f.phase === "vorher" ? "bei Ankunft bereits vorhanden" : "nach der Arbeit festgestellt"}</span><span class="small">${esc(f.notiz || "Keine Beschreibung")}</span></span></button>`).join("")}</div></section>` : ""}
      ${fu.length ? `<section class="blatt" id="funde"><h2>Fundstücke</h2>${eintragListe(p, fu, "fund")}<p class="small">${esc(fundSatz(p))}</p></section>` : ""}
      ${p.pruefliste.length ? `<section class="blatt"><h2>Prüfliste</h2><div class="checks">${p.pruefliste.map((x) => `<div class="check-lese ${x.ok ? "" : "offen"}">${ic(x.ok ? "check" : "x")}<span>${esc(x.text)}${x.ok ? "" : " (offen)"}</span></div>`).join("")}</div></section>` : ""}
      ${z.length ? `<section class="blatt"><h2>Zählerstände</h2><div class="tabelle-wrap"><table class="tabelle"><thead><tr><th>Zähler</th><th>Nummer</th><th>Stand</th></tr></thead><tbody>${z.map((x) => `<tr><td>${esc(x.art)}</td><td class="mono">${esc(x.nummer)}</td><td class="mono">${esc(x.stand)}</td></tr>`).join("")}</tbody></table></div></section>` : ""}
      ${s.length ? `<section class="blatt"><h2>Schlüssel</h2><div class="tabelle-wrap"><table class="tabelle"><thead><tr><th>Schlüssel</th><th>Anzahl</th></tr></thead><tbody>${s.map((x) => `<tr><td>${esc(x.art)}</td><td class="mono">${esc(x.anzahl)}</td></tr>`).join("")}</tbody></table></div></section>` : ""}
      ${(p.notizen || "").trim() ? `<section class="blatt"><h2>Notizen</h2><p style="white-space:pre-line">${esc(p.notizen)}</p></section>` : ""}
      <section class="blatt"><h2>Fotodokumentation</h2>${doku || '<p class="muted small">Keine Fotos.</p>'}</section>
      ${werbeBlatt(p)}
      <section class="blatt"><h2>Bestätigung</h2><p>${esc(p.bestaetigung)}</p>${p.abnahme ? `<p><strong>${esc(abnahmeSatz(p))}</strong></p>` : ""}${(p.anmerkungen || "").trim() ? `<div><div class="etikett">${p.abnahme === "maengel" ? "Mängel laut Kunde" : "Anmerkungen des Kunden"}</div><p style="white-space:pre-line">${esc(p.anmerkungen)}</p></div>` : ""}
        <div class="sig-bilder">${u.kundeAbwesend ? `<div class="sig-bild"><p class="muted">Kunde nicht anwesend. Grund: ${esc(u.abwesendGrund)}</p><strong>Auftraggeber</strong></div>` : sigImg("Auftraggeber", u.kunde)}${sigImg("Mitarbeiter", u.mitarbeiter)}</div></section>
      <section class="blatt" id="beschwerde"><div><h2>Kunde beschwert sich?</h2><p class="muted small">Thema antippen: Die App schreibt eine sachliche Antwort mit Uhrzeiten, Unterschrift und Freigabe-Code aus dem Protokoll. Dazu ein Beweisfoto mit Datum und Code im Bild.</p></div><div class="btn-row"><button class="btn" data-act="reklamation">${ic("chat")} Antwort mit Beweisfoto</button></div></section>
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
    const eigeneFarbe = !FARBEN.some(([hex]) => hex === farbe);
    const speicherText = { geraet: "liegen nur auf diesem Gerät", arbeitsspeicher: "liegen nur vorübergehend in diesem Browserfenster", vorfuehrung: "bleiben in der Vorführung nur bis zum Schließen erhalten" }[FN.store.mode];
    const linkOk = !e.bewertung || P.bewertungsLink(e.bewertung);
    return `<section class="blatt" id="firma"><div><h2>Deine Firma</h2><p class="muted small">Steht oben auf jedem PDF.</p></div>
        <div class="felder">${f("firma", "Firmenname", { ph: "z. B. Becker Entrümpelung", auto: "organization" })}${f("inhaber", "Inhaber", { ph: "Vor- und Nachname" })}</div>
        <div class="felder">${f("strasse", "Straße und Hausnummer", { auto: "address-line1" })}${f("ort", "PLZ und Ort", { auto: "address-level2" })}</div>
        <div class="felder">${f("telefon", "Telefon", { type: "tel", auto: "tel" })}${f("email", "E-Mail", { type: "email", auto: "email" })}${f("web", "Webseite", { type: "url", ph: "optional" })}</div>
        <div class="feld"><span class="label">Logo</span><div class="logo-zeile"><div class="logo-vorschau">${e.logo ? `<img src="${esc(e.logo)}" alt="Logo">` : "kein Logo"}</div><label class="btn btn-klein datei">${ic("upload")} Logo wählen<input type="file" id="logo-datei" accept="image/png,image/jpeg,image/webp" aria-label="Logo wählen"></label>${e.logo ? `<button class="btn btn-klein btn-danger" data-act="logo-weg">Entfernen</button>` : ""}</div></div>
        <div class="feld"><span class="label" id="farbe-label">Firmenfarbe im PDF</span>
          <div class="farben" role="radiogroup" aria-labelledby="farbe-label">${FARBEN.map(([hex, name]) => `<button class="farbe" role="radio" aria-checked="${hex === farbe}" data-act="farbe" data-farbe="${hex}" style="--f:${hex}" aria-label="${name}" title="${name}"></button>`).join("")}<label class="farbe eigene ${eigeneFarbe ? "an" : ""}" style="--f:${esc(farbe)}" title="Eigene Farbe"><input type="color" data-e="farbe" value="${esc(farbe.toLowerCase())}" aria-label="Eigene Farbe wählen">${ic("palette")}</label></div>
          <div class="pdf-mini" aria-hidden="true" style="--f:${esc(farbe)}"><div class="pdf-mini-kopf">${e.logo ? `<img src="${esc(e.logo)}" alt="">` : "<span></span>"}<b>${esc(e.firma || "Deine Firma")}</b></div><i></i><strong>Protokoll</strong><div class="pdf-mini-blick"><span></span><span></span><span></span></div></div>
          <p class="muted small">Für den Balken oben, Überschriften und Kennzahlen im PDF. Lädst du ein Logo hoch, schlägt die App die Farbe aus dem Logo vor.</p></div>
      </section>
      ${vertragBlatt()}
      ${bankBlatt()}
      <section class="blatt" id="bewertungen"><div><h2>Bewertungen sammeln</h2><p class="muted small">Zufriedene Kunden bekommen mit dem PDF einen Link zu deinen Google-Bewertungen, in der Nachricht und als Link im PDF. Den Link findest du in deinem Google-Unternehmensprofil unter »Nach Rezensionen fragen«.</p></div>
        <div class="feld"><label for="e-bewertung">Link zu deinen Bewertungen</label><input type="url" id="e-bewertung" data-e="bewertung" value="${esc(e.bewertung || "")}" placeholder="https://g.page/r/…/review" autocomplete="off" inputmode="url"></div>
        <p class="small ${linkOk ? "muted" : "text-rot"}" id="bewertung-info">${linkOk ? (e.bewertung ? "Wird in Nachricht und PDF eingefügt." : "Ohne Link entfällt die Bitte um eine Bewertung.") : "Das ist kein gültiger Link. Am besten direkt aus Google kopieren, er beginnt mit https://"}</p></section>
      <section class="blatt"><h2>Protokolle</h2><div class="felder">${f("mitarbeiter", "Standard-Mitarbeiter", { ph: "wird in neue Protokolle eingetragen" })}${f("praefix", "Kürzel für Nummern", { ph: "FP" })}</div><p class="muted small">Nächstes Protokoll: <span class="mono" id="naechste-nr">${esc(nextNr(false))}</span></p></section>
      ${ablaufBlatt()}
      ${eigeneBlatt()}
      ${lizenzBlatt()}
      <section class="blatt" id="sicherung"><div><h2>Datensicherung</h2><p class="muted small">Alle Protokolle und Fotos ${speicherText}. Speichere einmal im Monat eine Sicherung, zum Beispiel in deiner E-Mail oder Cloud. Geht das Handy verloren, lädst du sie auf dem neuen Gerät.</p></div>
        <p class="small" id="speicher-info">${anzahl(S.liste.length, "Protokoll", "Protokolle")}</p>${e.letzteSicherung ? `<p class="small muted">Letzte Sicherung: ${fmtDT(e.letzteSicherung)}</p>` : ""}
        <div class="btn-row"><button class="btn" data-act="export">${ic("save")} Sicherung speichern</button><label class="btn datei">${ic("upload")} Sicherung laden<input type="file" id="import-datei" accept="application/json,.json" aria-label="Sicherung laden"></label></div></section>
      <section class="blatt" id="installieren"><h2>App aufs Handy holen</h2><ol class="anleitung"><li><strong>iPhone:</strong> in Safari unten auf Teilen tippen, dann »Zum Home-Bildschirm«.</li><li><strong>Android:</strong> in Chrome oben rechts das Menü öffnen, dann »App installieren« oder »Zum Startbildschirm hinzufügen«.</li></ol><p class="muted small">Danach startet FotoNachweis wie eine normale App und funktioniert auch ohne Internet.</p></section>
      <section class="blatt"><h2>Hilfe</h2>${kontaktZeile("Fragen, Lizenz, Einrichtung")}<p class="muted small">FotoNachweis ${VERSION}. Die Unterschrift mit dem Finger ist eine einfache elektronische Signatur. Zusammen mit Fotos, Uhrzeiten und Prüfcode dient sie als Beweis, ersetzt aber keine gesetzlich vorgeschriebene Schriftform.</p>${rechtLinks()}</section>`;
  }
  const agbInfo = (t) => {
    const ph = P.platzhalter(t);
    if (!String(t || "").trim()) return "Ohne Text gibt es keine AGB-Bestätigung.";
    return ph.length ? `<span class="text-rot">Noch ${anzahl(ph.length, "Platzhalter", "Platzhalter")} in eckigen Klammern ergänzen, zum Beispiel ${esc(ph[0])}.</span>` : "Der Kunde bestätigt sie vor Beginn. Sie kommen als Anlage ins PDF.";
  };
  const widerrufInfo = (e) => {
    const lu = P.widerrufLuecken(e);
    if (!e.widerruf) return ["muted", "Aus. Bei Privatkunden fehlt dann die Belehrung, und bei einem Widerruf bekommt ihr womöglich nichts für die Arbeit."];
    return lu.length ? ["text-rot", `Es fehlen noch: ${lu.join(", ")} (oben bei »Deine Firma«).`] : ["muted", "Firmendaten vollständig. Die Belehrung kommt als Anlage ins PDF."];
  };
  function vertragBlatt() {
    const e = S.einst, [wc, wt] = widerrufInfo(e);
    return `<section class="blatt" id="agb"><div><h2>Auftragsbedingungen und Widerruf</h2><p class="muted small">Der Kunde bestätigt beides vor Beginn mit seiner Unterschrift. Beides kommt als Anlage ins PDF.</p></div>
      <div class="feld"><label for="e-agb">Deine Auftragsbedingungen (AGB)</label><textarea id="e-agb" data-e="agb" rows="9" placeholder="Eigene AGB einfügen oder die Vorlage einsetzen. Leer lassen: keine AGB.">${esc(e.agb || "")}</textarea></div>
      <p class="small muted" id="agb-info">${agbInfo(e.agb)}</p>
      <div class="btn-row"><button class="btn btn-klein" data-act="agb-vorlage">${ic("doc")} Vorlage einsetzen</button></div>
      ${hinweis("", "alert", "Die Vorlage ist ein Muster ohne Gewähr und keine Rechtsberatung. Lass deine Fassung einmal von einem Anwalt, der Handwerkskammer oder deinem Fachverband prüfen.")}
      <label class="schalter lang"><input type="checkbox" data-e-widerruf ${e.widerruf ? "checked" : ""}><span><strong>Widerrufsbelehrung für Privatkunden</strong><span class="small muted">Amtliches Muster (Fassung ab 19. Juni 2026) mit deinen Firmendaten. Der Kunde verlangt mit seiner Unterschrift, dass ihr sofort anfangt. Widerruft er später, muss er die geleistete Arbeit bezahlen.</span></span></label>
      <p class="small ${wc}" id="widerruf-info">${esc(wt)}</p></section>`;
  }
  /* Bankverbindung für den GiroCode */
  const ibanInfo = (e) => {
    const r = FN.zahlung.ibanPruefen(e.iban);
    if (!String(e.iban || "").trim()) return ["muted", "Ohne IBAN gibt es keinen GiroCode."];
    if (!r.ok) return ["text-rot", r.fehler];
    return (e.kontoinhaber || e.firma || "").trim() ? ["muted", `Gültige IBAN. Empfänger im GiroCode: ${(e.kontoinhaber || e.firma).trim()}.`] : ["text-rot", "Bitte den Kontoinhaber eintragen, oder oben den Firmennamen."];
  };
  function bankBlatt() {
    const e = S.einst, [ic1, it] = ibanInfo(e);
    return `<section class="blatt" id="bank"><div><h2>Bezahlen vor Ort</h2><p class="muted small">Am Ende zeigt die App einen GiroCode. Der Kunde scannt ihn mit seiner Banking-App: Empfänger, IBAN, Betrag und Verwendungszweck sind ausgefüllt. Mit Echtzeitüberweisung ist das Geld da, bevor ihr losfahrt.</p></div>
      <div class="felder"><div class="feld"><label for="e-iban">IBAN</label><input type="text" id="e-iban" data-e="iban" value="${esc(FN.zahlung.ibanFormat(e.iban))}" placeholder="DE00 0000 0000 0000 0000 00" autocomplete="off" autocapitalize="characters" spellcheck="false" class="mono"></div>
        <div class="feld"><label for="e-kontoinhaber">Kontoinhaber</label><input type="text" id="e-kontoinhaber" data-e="kontoinhaber" value="${esc(e.kontoinhaber || "")}" placeholder="${esc(e.firma || "wie bei der Bank")}" autocomplete="off"></div></div>
      <p class="small ${ic1}" id="iban-info">${esc(it)}</p>
      <label class="schalter lang"><input type="checkbox" data-e-girocode ${e.girocode !== false ? "checked" : ""}><span><strong>GiroCode in App und PDF</strong><span class="small muted">Ist noch etwas offen, steht der Code auch im PDF und die Bankdaten in der Nachricht an den Kunden.</span></span></label></section>`;
  }
  function ablaufBlatt() {
    const e = S.einst, sch = e.ablauf !== "ausfuehrlich";
    const opt = (wert, an, titel, text) => `<label class="wahl-option"><input type="radio" name="ablauf" value="${wert}" data-e="ablauf" ${an ? "checked" : ""}><span><strong>${titel}</strong><span class="small muted">${text}</span></span></label>`;
    return `<section class="blatt" id="ablauf"><div><h2>Ablauf beim Kunden</h2><p class="muted small">Gilt für neue Protokolle. In jedem Protokoll lässt sich der Ablauf noch wechseln.</p></div>
      <div class="wahl" role="radiogroup" aria-label="Ablauf für neue Protokolle">${opt("schnell", sch, "Schnell: 3 Schritte", "Vorher fotografieren, Kunde unterschreibt, nachher fotografieren. Für den Alltag.")}${opt("ausfuehrlich", !sch, "Ausführlich: 6 Schritte", "Zusätzlich Prüfliste, Zählerstände, Schlüssel, Wertanrechnung und Arbeitszeit.")}</div>
      ${e.sig && e.sig.striche && e.sig.striche.length ? `<div class="sig-gemerkt"><img src="${esc(FN.signature.toPNG(e.sig.striche, 600))}" alt="Gespeicherte Unterschrift"><span><strong>${esc(e.sig.name || "Mitarbeiter")}</strong><span class="small muted">Gespeicherte Unterschrift auf diesem Handy</span></span><button class="btn btn-klein btn-danger" data-act="sig-vergessen">Löschen</button></div>` : '<p class="small muted">Deine Unterschrift kann sich die App beim ersten »Fertig« merken. Danach setzt sie sie automatisch ein.</p>'}</section>`;
  }
  function eigeneBlatt() {
    const e = S.einst.eigene || {}, was = { raeume: "Räume", pruefliste: "Prüfliste", freigabe: "Punkte der Freigabe" };
    const zeilen = [];
    for (const t of FN.templates) for (const k of Object.keys(was)) {
      if (e[t.id] && Array.isArray(e[t.id][k])) zeilen.push(`<div class="eigene-zeile"><span><strong>${esc(t.name)}:</strong> ${was[k]} (${e[t.id][k].length})</span><button class="btn btn-klein" data-act="standard-weg" data-tpl="${t.id}" data-was="${k}">Zurücksetzen</button></div>`);
    }
    return `<section class="blatt" id="vorlagen"><div><h2>Eigene Vorlagen</h2><p class="muted small">Räume, Prüfliste und die Punkte der Freigabe lassen sich in jedem Protokoll anpassen. Mit »Als Standard speichern« starten neue Protokolle derselben Art damit.</p></div>${zeilen.length ? `<div class="eigene">${zeilen.join("")}</div>` : '<p class="small muted">Noch nichts angepasst.</p>'}</section>`;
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
  function sheet(html, { onOpen, onClose, cls = "" } = {}) {
    const el = document.createElement("div");
    el.className = "schleier";
    el.innerHTML = `<div class="sheet ${cls}" role="dialog" aria-modal="true">${html}</div>`;
    const close = () => { el.remove(); document.removeEventListener("keydown", key); document.body.classList.remove("no-scroll"); if (onClose) onClose(); };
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
    const nr = P.labels(p), gs = P.gruppen(p);
    const reihe = [...gs.flatMap((g) => g.vorher), ...gs.flatMap((g) => g.nachher), ...P.funde(p)];
    let i = Math.max(0, reihe.findIndex((x) => x.id === id));
    const offen = p.status !== "abgeschlossen";
    const { el, close } = overlay("ansicht", "Foto");
    let geaendert = false;
    el.onClose = () => { if (geaendert && S.p === p) render(); };
    const zeichnen = async () => {
      const f = reihe[i], label = nr.get(f.id), raum = P.raumName(p, f.raum), darf = offen && !P.gesperrt(p, f);
      const optionen = [...p.raeume.map((r) => [r.id, r.name]), ["", p.raeume.length ? "Weitere Fotos (ohne Raum)" : "Fotos"]];
      el.setAttribute("aria-label", `Foto ${label}`);
      const tags = [f.schaden && `<span class="foto-schaden statisch">${ic("flag")} Schaden</span>`, f.art === "bleibt" && `<span class="foto-tag bleibt statisch">${ic("bleibt")} Bleibt</span>`,
        f.art === "wert" && `<span class="foto-tag wert statisch">${ic("wert")} ${esc(P.euro(P.betrag(f.wert)) || "Wert")}</span>`, f.phase === "fund" && `<span class="foto-tag fund statisch">${ic("fund")} Fund</span>`].filter(Boolean).join("");
      el.innerHTML = `<div class="ansicht-top"><div class="ansicht-titel"><strong class="mono">${label}</strong>${raum ? `<span>${esc(raum)}</span>` : ""}${tags}</div><button class="btn btn-ghost-inv" data-zu>${ic("x")} Schließen</button></div>
        <div class="ansicht-bild"><img alt="Foto ${label}" src="${await photoURL(f.id)}">${reihe.length > 1 ? `<button class="ansicht-pfeil links" data-nav="-1" aria-label="Vorheriges Foto">${ic("back")}</button><button class="ansicht-pfeil rechts" data-nav="1" aria-label="Nächstes Foto">${ic("next")}</button>` : ""}</div>
        <div class="ansicht-unten"><p>${i + 1} von ${reihe.length} · ${PHASE[f.phase] || ""} · ${fmtDT(f.zeit)} · ${QUELLE[f.quelle] || ""}${f.notiz ? ` · ${esc(f.notiz)}` : ""}</p>
          ${darf ? `<div class="ansicht-werkzeug"><label class="ansicht-feld"><span>Raum</span><select data-raum-wahl aria-label="Raum für dieses Foto">${optionen.map(([rid, n]) => `<option value="${esc(rid)}" ${(f.raum || "") === rid ? "selected" : ""}>${esc(n)}</option>`).join("")}</select></label>${f.phase === "fund" ? "" : `<button class="btn btn-ghost-inv btn-klein" data-schaden aria-pressed="${!!f.schaden}">${ic("flag")} ${f.schaden ? "Kein Schaden" : "Als Schaden kennzeichnen"}</button>`}${f.markiert ? '<button class="btn btn-ghost-inv btn-klein" data-weg>Markierung entfernen</button>' : ""}</div>`
            : offen ? `<p class="small">${ic("lock")} Teil der Freigabe, nicht mehr änderbar.</p>` : ""}</div>`;
    };
    const gehe = async (d) => { i = (i + d + reihe.length) % reihe.length; await zeichnen(); const b = $(`[data-nav="${d}"]`, el); if (b) b.focus(); };
    el.addEventListener("click", async (e) => {
      try {
        if (e.target.closest("[data-zu]")) { close(); return; }
        const nav = e.target.closest("[data-nav]");
        if (nav) { await gehe(+nav.dataset.nav); return; }
        const f = reihe[i];
        if (P.gesperrt(p, f)) return;
        if (e.target.closest("[data-schaden]")) { f.schaden = !f.schaden; geaendert = true; await saveP(); await zeichnen(); $("[data-schaden]", el).focus(); toast(f.schaden ? "Als Schaden gekennzeichnet" : "Kennzeichnung entfernt"); }
        if (e.target.closest("[data-weg]")) { await markierungWeg(f.id); await zeichnen(); }
      } catch (err) { toast(fehlerText(err), 5000); }
    });
    el.addEventListener("change", async (e) => {
      if (!e.target.matches("[data-raum-wahl]") || P.gesperrt(p, reihe[i])) return;
      reihe[i].raum = e.target.value || null; geaendert = true;
      await saveP(); await zeichnen(); toast("Raum geändert");
    });
    el.onKey = (e) => { if (e.key === "ArrowRight") gehe(1); if (e.key === "ArrowLeft") gehe(-1); };
    await zeichnen();
    $("[data-zu]", el).focus();
  }
  async function nachtragHinzu(eintrag, meldung = "Nachtrag gespeichert") {
    const p = S.p;
    p.nachtraege = p.nachtraege || [];
    p.nachtraege.push({ id: uid(), zeit: new Date().toISOString(), von: S.einst.mitarbeiter || "", ...eintrag });
    await saveP(); render(); preparePdf(); if (meldung) toast(meldung);
  }
  function nachtragFenster({ titel = "Nachtrag", text = "", extra = {}, hilfe = "" } = {}) {
    sheet(`<h2>${esc(titel)}</h2><p class="muted small">${esc(hilfe || "Erscheint mit Datum und Uhrzeit im PDF. Das unterschriebene Protokoll bleibt unverändert.")}</p><div class="feld"><label for="nachtrag-text">Text</label><textarea id="nachtrag-text" placeholder="z. B. Kunde meldet sich wegen der Kellertür, Termin am Freitag">${esc(text)}</textarea></div><div class="btn-row"><button class="btn" data-sheet-close>Abbrechen</button><button class="btn btn-primary" data-ok>Nachtrag speichern</button></div>`, {
      onOpen: (el, close) => {
        const ta = $("#nachtrag-text", el); ta.focus();
        $("[data-ok]", el).addEventListener("click", async () => {
          const t = ta.value.trim();
          if (!t) { ta.focus(); return; }
          close(); await nachtragHinzu({ text: t, ...extra });
        });
      },
    });
  }
  /* GiroCode groß zeigen: schwarz auf weiß, auch im dunklen Modus */
  function girocodeFenster(p) {
    const g = FN.zahlung.girocode(p, S.einst);
    if (!g) { toast("Für den GiroCode fehlt eine gültige IBAN (Einstellungen)."); return; }
    const offen = p.status !== "abgeschlossen";
    toastWeg();
    const { el, close } = overlay("giro", "GiroCode");
    el.innerHTML = `<div class="giro-karte"><div class="giro-kopf"><strong>Bezahlen mit GiroCode</strong><button class="btn btn-klein" data-zu aria-label="Schließen">${ic("x")}</button></div>
      ${FN.zahlung.svg(g.text, `GiroCode über ${P.euro(g.betrag)}`)}
      <div class="giro-betrag mono">${esc(P.euro(g.betrag))}</div>
      <p class="small">Banking-App öffnen, »Scannen« oder »Foto-Überweisung« wählen und den Code scannen. Alles ist ausgefüllt.</p>
      ${DEMO ? '<p class="small giro-demo"><strong>Vorführung:</strong> Das ist eine Beispiel-IBAN. Bitte nichts überweisen.</p>' : ""}
      <dl class="giro-daten"><div><dt>Empfänger</dt><dd>${esc(g.name)}</dd></div><div><dt>IBAN</dt><dd class="mono">${esc(FN.zahlung.ibanFormat(g.iban))}</dd></div><div><dt>Verwendungszweck</dt><dd>${esc(g.zweck)}</dd></div></dl>
      <div class="btn-row"><button class="btn" data-zu>Schließen</button><button class="btn btn-primary" data-giro-bezahlt>${ic("check")} Geld ist da</button></div></div>`;
    el.addEventListener("click", async (e) => {
      if (e.target === el || e.target.closest("[data-zu]")) { close(); return; }
      if (!e.target.closest("[data-giro-bezahlt]")) return;
      close();
      try {
        if (offen) { p.zahlung = { art: "ueberweisung", zeit: new Date().toISOString(), betrag: P.preis(p).zahlen }; await saveP(); render(); const z = $("#zahlung", app); if (z) z.scrollIntoView({ block: "center" }); toast("Bezahlt per Überweisung. Steht so im PDF."); }
        else await nachtragHinzu({ text: `Bezahlt: ${P.euro(g.betrag)} per Überweisung.`, zahlung: "ueberweisung", betrag: P.preis(p).zahlen }, "Bezahlung eingetragen");
      } catch (err) { toast(fehlerText(err), 5000); }
    });
    $("[data-zu]", el).focus();
  }
  function zahlungNachtragFenster() {
    const p = S.p, pr = P.preis(p);
    if (pr.zahlen === null || Math.abs(pr.zahlen) < 0.01 || P.bezahlt(p)) return;
    const aus = pr.zahlen < 0, betrag = P.euro(Math.abs(pr.zahlen));
    sheet(`<h2>${aus ? "Auszahlung" : "Bezahlung"} eintragen</h2><p class="muted small">${esc(betrag)}. Wird als Nachtrag mit Datum und Uhrzeit im PDF vermerkt, das Protokoll selbst bleibt unverändert.</p>
      <div class="btn-row"><button class="btn btn-primary" data-art="ueberweisung">${aus ? "Überwiesen" : "Per Überweisung bezahlt"}</button><button class="btn" data-art="bar">${aus ? "Bar ausgezahlt" : "Bar erhalten"}</button></div>
      <div><button class="btn btn-klein btn-leise" data-sheet-close>Abbrechen</button></div>`, {
      onOpen: (el, close) => {
        $("[data-art]", el).focus();
        el.addEventListener("click", async (e) => {
          const b = e.target.closest("[data-art]");
          if (!b) return;
          close();
          try { await nachtragHinzu({ text: `${aus ? "Ausgezahlt" : "Bezahlt"}: ${betrag} ${P.ZAHLART[b.dataset.art]}.`, zahlung: b.dataset.art, betrag: pr.zahlen }, aus ? "Auszahlung eingetragen" : "Bezahlung eingetragen"); }
          catch (err) { toast(fehlerText(err), 5000); }
        });
      },
    });
  }

  /* ---------- Kunde beschwert sich: Antwort mit Belegen und Beweisfoto ---------- */
  const PHASE_GROSS = { vorher: "VORHER", nachher: "NACHHER", fund: "FUNDSTÜCK" };
  async function beweisBild(p, f) {
    const rec = await FN.store.getPhoto(f.id);
    if (!rec) throw new Error("Foto fehlt");
    const nr = P.labels(p), fg = p.freigabe, raum = P.raumName(p, f.raum);
    const kopf = [PHASE_GROSS[f.phase] || "FOTO", `Foto ${nr.get(f.id)}`, raum, fmtDT(f.zeit)].filter(Boolean).join("  ·  ");
    const zeilen = [
      f.schaden && f.phase === "vorher" ? `Vorschaden: ${f.notiz || "im Protokoll eingetragen"}` : f.art === "bleibt" ? `Bleibt beim Kunden: ${f.notiz || "ohne Beschreibung"}` : f.notiz ? `Notiz: ${f.notiz}` : "",
      P.freigegeben(p) && fg.fotos.includes(f.id) ? `Vom Auftraggeber vor Beginn bestätigt: ${fmtDT(fg.zeit)} · Freigabe-Code ${fg.code}` : "",
      `Protokoll ${p.nr}${p.datum ? ` vom ${fmtDay(p.datum)}` : ""}${p.pruefcode ? ` · Prüfcode ${p.pruefcode}` : ""}`,
    ].filter(Boolean);
    return FN.werbebild.beweis({ foto: new Blob([rec.buf], { type: rec.type || "image/jpeg" }), kopf, zeilen, einst: S.einst });
  }
  function reklamationFenster(p) {
    const nr = P.labels(p), vv = vorher(p), nn = nachher(p);
    const st = { thema: "schaden", foto: null, text: "", blob: null, url: null, gemerkt: false, token: 0 };
    const teilenBild = kannTeilen("t.jpg", "image/jpeg"), teilenText = !ART && !!navigator.share, speichern = !(ART && S.dl === null);
    const kandidaten = () => ({
      schaden: [...vv.filter((f) => f.schaden), ...vv.filter((f) => !f.schaden), ...nn],
      fehlt: [...P.bleibt(p), ...vv.filter((f) => f.art !== "bleibt")],
      sauber: [...nn, ...vv],
      fund: P.funde(p),
      preis: P.werte(p),
    }[st.thema] || []);
    const themaName = () => (P.THEMEN.find(([k]) => k === st.thema) || [, ""])[1];
    const neuText = () => { st.text = P.reklamation(p, st.thema, st.foto, S.einst); };
    let sh = null;
    const zeichnen = () => {
      if (!sh) return;
      const ks = kandidaten(), oben = sh.scrollTop;
      const knoepfe = [
        `<button class="btn" data-rek="kopieren">${ic("copy")} Text kopieren</button>`,
        st.foto && teilenBild ? `<button class="btn btn-primary" data-rek="senden" ${st.blob ? "" : "disabled"}>${ic("share")} Mit Foto senden</button>` : "",
        st.foto && !teilenBild && speichern ? `<button class="btn btn-primary" data-rek="bild" ${st.blob ? "" : "disabled"}>${ic("download")} Beweisfoto speichern</button>` : "",
        !st.foto && teilenText ? `<button class="btn btn-primary" data-rek="senden">${ic("share")} Senden</button>` : "",
      ].filter(Boolean).join("");
      sh.innerHTML = `<div class="blatt-kopf"><h2>Antwort auf eine Beschwerde</h2><button class="btn btn-klein" data-sheet-close aria-label="Schließen">${ic("x")}</button></div>
        <div class="feld"><span class="label" id="rek-thema">Worum geht es?</span><div class="chips" role="group" aria-labelledby="rek-thema">${P.THEMEN.map(([k, t]) => `<button class="chip-wahl" aria-pressed="${st.thema === k}" data-thema="${k}">${esc(t)}</button>`).join("")}</div></div>
        ${ks.length ? `<div class="feld"><span class="label" id="rek-foto">Beweisfoto <span class="muted small">antippen, freiwillig</span></span><div class="rek-fotos" role="group" aria-labelledby="rek-foto">${ks.map((f) => `<button class="rek-foto" aria-pressed="${st.foto === f.id}" data-foto-wahl="${esc(f.id)}" aria-label="Foto ${nr.get(f.id)}"><img data-foto="${esc(f.id)}" alt=""><span class="mono">${nr.get(f.id)}</span>${f.schaden ? `<i class="rek-marke">${ic("flag")}</i>` : ""}</button>`).join("")}</div></div>` : ""}
        ${st.foto ? `<div class="rek-bild">${st.url ? `<img src="${st.url}" alt="Beweisfoto mit Datum und Code">` : '<p class="small muted">Beweisfoto wird erstellt …</p>'}</div>` : ""}
        <div class="feld"><label for="rek-text">Antwort an den Kunden</label><textarea id="rek-text" rows="11">${esc(st.text)}</textarea></div>
        <div class="btn-row">${knoepfe}</div>
        <p class="small muted">Sachlich bleiben, nichts zugeben, was nicht stimmt. Die Antwort wird als Nachtrag mit Uhrzeit im Protokoll vermerkt.</p>`;
      fillImages(sh);
      sh.scrollTop = oben;
    };
    const bild = async () => {
      const tok = ++st.token;
      st.blob = null;
      if (st.url) { URL.revokeObjectURL(st.url); st.url = null; }
      if (!st.foto) return;
      try {
        const blob = await beweisBild(p, p.fotos.find((x) => x.id === st.foto));
        if (tok !== st.token || !sh || !sh.isConnected) return;
        st.blob = blob; st.url = URL.createObjectURL(blob); zeichnen();
      } catch (e) { console.warn("Beweisfoto", e); if (tok === st.token) { st.foto = null; neuText(); zeichnen(); toast("Das Beweisfoto konnte nicht erstellt werden."); } }
    };
    const merken = async (wie) => {
      if (st.gemerkt) return;
      st.gemerkt = true;
      p.nachtraege.push({ id: uid(), zeit: new Date().toISOString(), von: S.einst.mitarbeiter || "", text: `Kunde hat sich beschwert (${themaName()}). Antwort mit den Belegen aus dem Protokoll${st.foto ? ` und Foto ${nr.get(st.foto)}` : ""} ${wie}.` });
      await saveP();
    };
    const name = () => `${U.fileName(`Beweisfoto ${p.nr} ${nr.get(st.foto) || ""}`)}.jpg`;
    neuText();
    sheet("", {
      cls: "sheet-breit",
      onClose: () => { st.token++; if (st.url) URL.revokeObjectURL(st.url); if (st.gemerkt && S.p === p) { render(); preparePdf(); } },
      onOpen: (el) => {
        sh = $(".sheet", el); sh.setAttribute("aria-label", "Antwort auf eine Beschwerde");
        zeichnen();
        el.addEventListener("input", (e) => { if (e.target.id === "rek-text") st.text = e.target.value; });
        el.addEventListener("click", (e) => {
          const th = e.target.closest("[data-thema]");
          if (th) { st.thema = th.dataset.thema; st.foto = null; bild(); neuText(); zeichnen(); const k = $(`[data-thema="${st.thema}"]`, sh); if (k) k.focus({ preventScroll: true }); return; }
          const fw = e.target.closest("[data-foto-wahl]");
          if (fw) { st.foto = st.foto === fw.dataset.fotoWahl ? null : fw.dataset.fotoWahl; neuText(); zeichnen(); bild(); const k = $(`[data-foto-wahl="${fw.dataset.fotoWahl}"]`, sh); if (k) k.focus({ preventScroll: true }); return; }
          const b = e.target.closest("[data-rek]");
          if (!b || b.disabled) return;
          const text = ($("#rek-text", sh) || {}).value || st.text;
          if (b.dataset.rek === "kopieren") {
            const ok = () => { toast("Text kopiert. Jetzt in WhatsApp oder E-Mail einfügen."); merken("zum Senden kopiert"); };
            const markieren = () => { const ta = $("#rek-text", sh); if (ta) { ta.focus(); ta.select(); } toast("Text ist markiert. Jetzt kopieren und einfügen.", 4000); };
            try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, markieren); else markieren(); } catch (err) { markieren(); }
            return;
          }
          if (b.dataset.rek === "senden") {
            const daten = st.foto && st.blob ? { files: [new File([st.blob], name(), { type: "image/jpeg" })], text } : { text };
            navigator.share(daten).then(() => merken("gesendet"), (err) => { if (err && err.name === "AbortError") return; if (st.blob) saveFile(name(), st.blob); });
            return;
          }
          if (b.dataset.rek === "bild" && st.blob) saveFile(name(), st.blob).then((ok) => { if (ok) merken("mit Beweisfoto vorbereitet"); });
        });
      },
    });
  }
  /* Vorher-Nachher-Bild für Werbung (nur mit Einwilligung des Auftraggebers) */
  async function werbebildFenster(p) {
    const paare = P.gruppen(p).filter((g) => g.vorher.length && g.nachher.length);
    if (!paare.length || !P.werbungOk(p)) return;
    let g = paare[0], blob = null, url = null;
    const { el, close } = overlay("ansicht werbe", "Vorher-Nachher-Bild");
    el.onClose = () => { if (url) URL.revokeObjectURL(url); };
    const teilen = kannTeilen("t.jpg", "image/jpeg"), speichern = !(ART && S.dl === null);
    const name = () => `${U.fileName(`Vorher-Nachher ${g.name} ${S.einst.firma || ""}`)}.jpg`;
    el.innerHTML = `<div class="ansicht-top"><div class="vorschau-titel"><strong>Vorher-Nachher-Bild</strong><span>1080 × 1350 Pixel, passend für Instagram, Facebook und Google</span></div><button class="btn btn-ghost-inv" data-zu>${ic("x")} Schließen</button></div>
      <div class="werbe-buehne"><p class="vorschau-status">Bild wird erstellt …</p><img alt="Vorher-Nachher-Bild" hidden></div>
      <div class="vorschau-unten werbe-unten">${paare.length > 1 ? `<label class="ansicht-feld"><span>Raum</span><select data-werbe-raum aria-label="Raum für das Bild">${paare.map((x) => `<option value="${esc(x.id || "")}">${esc(x.name)}</option>`).join("")}</select></label>` : ""}${speichern ? `<button class="btn ${teilen ? "btn-ghost-inv" : "btn-primary"}" data-w="speichern" disabled>${ic("download")} Speichern</button>` : ""}${teilen ? `<button class="btn btn-primary" data-w="teilen" disabled>${ic("share")} Teilen</button>` : ""}</div>`;
    const zeichnen = async () => {
      const img = $(".werbe-buehne img", el), st = $(".werbe-buehne .vorschau-status", el);
      $$("[data-w]", el).forEach((b) => { b.disabled = true; });
      try {
        /* Lieber ein Übersichtsfoto als eine Schadensaufnahme, und immer ohne Markierungen */
        const wahl = (list) => list.find((f) => !f.schaden) || list[0];
        const [rv, rn] = await Promise.all([FN.store.getPhoto(wahl(g.vorher).id), FN.store.getPhoto(wahl(g.nachher).id)]);
        const jpeg = (r) => new Blob([r.orig || r.buf], { type: "image/jpeg" });
        blob = await FN.werbebild.erstellen({ vorher: jpeg(rv), nachher: jpeg(rn), einst: S.einst });
        if (!el.isConnected) return;
        if (url) URL.revokeObjectURL(url);
        url = URL.createObjectURL(blob); img.src = url; img.hidden = false; st.hidden = true;
        el.dataset.fertig = "1";
        $$("[data-w]", el).forEach((b) => { b.disabled = false; });
      } catch (e) {
        console.warn("Werbebild", e);
        st.hidden = false; img.hidden = true; st.textContent = "Das Bild konnte nicht erstellt werden. Bitte noch einmal versuchen.";
      }
    };
    el.addEventListener("click", async (e) => {
      if (e.target.closest("[data-zu]")) { close(); return; }
      const b = e.target.closest("[data-w]");
      if (!b || !blob) return;
      if (b.dataset.w === "speichern") await saveFile(name(), blob);
      if (b.dataset.w === "teilen") {
        try { await navigator.share({ files: [new File([blob], name(), { type: "image/jpeg" })] }); }
        catch (err) { if (!err || err.name !== "AbortError") await saveFile(name(), blob); }
      }
    });
    el.addEventListener("change", (e) => { if (e.target.matches("[data-werbe-raum]")) { g = paare.find((x) => (x.id || "") === e.target.value) || paare[0]; zeichnen(); } });
    $("[data-zu]", el).focus();
    await zeichnen();
  }
  /* Vergleichskamera: Das Vorher-Foto liegt halb durchsichtig über dem Kamerabild, damit Nachher genau gleich aussieht */
  async function vergleichsKamera(raum) {
    const p = S.p, g = P.gruppen(p).find((x) => (x.id || null) === raum);
    if (!g || !g.vorher.length) return;
    const nr = P.labels(p), referenzen = [];
    for (const f of g.vorher) referenzen.push({ url: await photoURL(f.id), w: f.w || 4, h: f.h || 3, label: nr.get(f.id) });
    await FN.kamera.oeffnen({ titel: `Vergleichsfoto · ${g.name}`, referenzen, onFoto: (blob) => addPhotos([blob], "nachher", true, raum) });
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
    if (S.view === "protokoll" && S.p && S.p.status !== "abgeschlossen") attachPads();
    if (S.view === "einst") speicherInfo();
  }
  function attachPads() {
    $$("canvas[data-pad]", app).forEach((cv) => {
      const s = cv.dataset.pad === "freigabe" ? S.p.freigabe : S.p.unterschriften[cv.dataset.pad];
      if (!s) return;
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
    if (view !== "protokoll") { S.p = null; S.fehler = null; S.fgFehler = null; }
    if (view === "liste") await loadList();
    S.view = view;
    render();
    scrollTop();
    if (ziel) { const el = document.getElementById(ziel); if (el) el.scrollIntoView({ block: "start" }); }
  }
  function prepStep() {
    const p = S.p, key = schritt();
    if (istEnde(key)) {
      const u = p.unterschriften;
      if (!u.kunde.name.trim()) u.kunde.name = (P.freigegeben(p) && p.freigabe.name) || p.kunde.name;
      if (!u.mitarbeiter.name.trim()) u.mitarbeiter.name = p.mitarbeiter;
      if (key === "snachher") sigEinsetzen(p);
    }
    if (istFreigabe(key) && !P.freigegeben(p)) {
      if (!p.freigabe.name.trim()) p.freigabe.name = p.kunde.name;
      // Im schnellen Ablauf ist der Auftraggeber meist auch der Unterschreibende; bei Entrümpelungen muss die Rolle bewusst gewählt werden
      if (key === "sfreigabe" && !p.freigabe.rolle && p.vorlage !== "entruempelung") p.freigabe.rolle = "Auftraggeber/in";
    }
  }
  /* Gespeicherte Unterschrift des Mitarbeiters einsetzen, wenn der Name passt. Zeit und Prüfsumme entstehen erst beim Fertigstellen. */
  function sigEinsetzen(p) {
    const m = p.unterschriften.mitarbeiter, g = S.einst.sig;
    if (!g || !Array.isArray(g.striche) || !g.striche.length || m.striche.length) return;
    if (m.name.trim() && g.name && m.name.trim().toLowerCase() !== g.name.trim().toLowerCase()) return;
    m.striche = JSON.parse(JSON.stringify(g.striche));
    if (!m.name.trim()) m.name = g.name || "";
    saveSoon();
  }
  const ersterOffenerSchritt = (p) => { const ks = schritte(p); const i = ks.findIndex((k) => !istEnde(k) && !stepDone(p, k)); return i < 0 ? ks.length - 1 : i; };
  function geheZuSchritt(i) {
    const ks = schritte(S.p);
    S.step = Math.max(0, Math.min(ks.length - 1, i));
    S.fehler = null; S.fgFehler = null;
    prepStep(); render(); scrollTop();
  }
  function freigabePruefen(p) {
    if (!P.freigegeben(p)) return;
    freigabeHash(p).then((h) => {
      S.fverify[p.id] = h === p.freigabe.hash;
      const el = $(".fg-siegel", app);
      if (el && S.p && S.p.id === p.id) { el.classList.toggle("gebrochen", !S.fverify[p.id]); const st = $(".fg-stand", el); if (st) st.textContent = fgStand(p); if (!S.fverify[p.id]) el.querySelector(".i").outerHTML = ic("alert"); }
    }).catch(() => { delete S.fverify[p.id]; });
  }
  async function oeffnen(id) {
    const p = P.normalize(await FN.store.getProtocol(id));
    if (!p) { toast("Protokoll nicht gefunden."); return; }
    S.p = p; S.view = "protokoll"; S.fehler = null; S.fgFehler = null; S.nachricht = null;
    // Bei jedem Öffnen neu prüfen, nie ein altes Ergebnis anzeigen
    if (p.status === "abgeschlossen") delete S.verify[p.id];
    delete S.fverify[p.id];
    const ks = schritte(p);
    let i = ersterOffenerSchritt(p);
    if (ks[i] === "pruef" && p.pruefliste.length === 0) i++;
    S.step = i;
    prepStep();
    render(); scrollTop();
    freigabePruefen(p);
    if (p.status === "abgeschlossen") {
      hashOf(p).then((h) => { S.verify[p.id] = h === p.hash; const el = $(".siegel:not(.fg-siegel)", app); if (el && S.p && S.p.id === p.id) el.outerHTML = siegel(p); })
        .catch(() => { S.verify[p.id] = undefined; });
      preparePdf();
    }
  }
  async function neuesProtokoll(tplId) {
    const p = makeProtocol(FN.template(tplId));
    await FN.store.putProtocol(p);
    await saveEinstNow();
    requestPersist();
    S.p = p; S.step = 0; S.view = "protokoll"; S.fehler = null; S.fgFehler = null; S.raumWahl = null; S.mehr = {};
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
    const m = S.p.unterschriften.mitarbeiter;
    if (schnell(S.p) && S.sigMerken && !sigGemerkt(m)) { S.einst.sig = { name: m.name.trim(), striche: JSON.parse(JSON.stringify(m.striche)) }; await saveEinstNow(); }
    await finalize(S.p);
    await saveP();
    S.verify[S.p.id] = true;
    render(); scrollTop();
    toast("Abgeschlossen. Das PDF wird erstellt.");
    preparePdf();
  }
  async function freigabeErteilen() {
    await saveSoon.flush();
    const p = S.p, fehler = freigabeFehler(p);
    if (fehler.length) {
      S.fgFehler = fehler; render(); scrollTop();
      const box = $("#fehler", app); if (box) box.focus();
      return;
    }
    S.fgFehler = null;
    // Im schnellen Ablauf bestätigt die Unterschrift alle aufgeführten Punkte auf einmal
    if (schnell(p)) p.freigabe.punkte.forEach((x) => { x.ok = true; });
    await gewaehren(p);
    await saveP();
    S.fverify[p.id] = true;
    render(); scrollTop();
    toast(schnell(p) ? "Unterschrieben. Ihr könnt anfangen." : "Freigabe erteilt. Ihr könnt anfangen.", 3500);
  }
  function ohneBestaetigung() {
    const p = S.p;
    bestaetigen("Ohne Bestätigung weiter?", "Dann fehlt die Unterschrift des Kunden vor Beginn: Er hat weder die Vorschäden noch die Auftragsbedingungen bestätigt, und bei Privatkunden fehlt das Verlangen, sofort anzufangen. Die Fotos mit Uhrzeit bleiben im Protokoll. Ihr könnt die Unterschrift später wieder einschalten (Vorher, »Mehr Angaben«).", "Ohne Bestätigung weiter", async () => {
      // Gab es schon eine aufgehobene Freigabe, bleibt sie als offener Vermerk im Protokoll
      if (!p.freigabe.aufgehoben.length) p.freigabe = null;
      await saveP();
      geheZuSchritt(schritte(p).indexOf("snachher"));
      toast("Weiter ohne Bestätigung");
    });
  }
  function ablaufWechseln(wert) {
    const p = S.p, t = FN.template(p.vorlage), std = eigene(t.id).pruefliste || t.pruefliste;
    if (p.ablauf === wert) return;
    if (wert === "ausfuehrlich" && !p.pruefliste.length) p.pruefliste = std.map((text) => ({ id: uid(), text, ok: false }));
    // Unberührte Standard-Prüfliste fällt im schnellen Ablauf weg, damit sie nicht als »offen« im PDF steht
    if (wert === "schnell" && p.pruefliste.every((x, i) => !x.ok && x.text === std[i]) && p.pruefliste.length === std.length) p.pruefliste = [];
    p.ablauf = wert;
    saveSoon();
    S.step = ersterOffenerSchritt(p); S.fehler = null; S.fgFehler = null;
    prepStep(); render(); scrollTop();
    toast(wert === "schnell" ? "Schneller Ablauf: Vorher, Unterschrift, Nachher" : "Ausführlicher Ablauf mit 6 Schritten");
  }
  function raumFenster() {
    sheet(`<h2>Raum hinzufügen</h2><div class="feld"><label for="raum-name">Name des Raums oder Bereichs</label><input type="text" id="raum-name" placeholder="z. B. Dachboden" autocomplete="off"></div><div class="btn-row"><button class="btn" data-sheet-close>Abbrechen</button><button class="btn btn-primary" data-ok>${ic("plus")} Hinzufügen</button></div>`, {
      onOpen: (el, close) => {
        const inp = $("#raum-name", el); inp.focus();
        const ok = () => {
          const name = inp.value.trim(), p = S.p;
          if (!name) { inp.focus(); return; }
          const da = p.raeume.find((r) => r.name.toLowerCase() === name.toLowerCase());
          const r = da || { id: uid(), name };
          if (!da) p.raeume.push(r);
          S.raumWahl = { pid: p.id, raum: r.id };
          close(); saveSoon(); render();
          toast(da ? `»${name}« gibt es schon, ist jetzt gewählt.` : `Raum »${name}« hinzugefügt`);
        };
        $("[data-ok]", el).addEventListener("click", ok);
        inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); ok(); } });
      },
    });
  }
  function freigabeAufheben() {
    const p = S.p, fg = p.freigabe;
    bestaetigen("Freigabe aufheben?", "Die Unterschrift wird gelöscht und die Fotos sind wieder änderbar. Im Protokoll bleibt vermerkt, dass es eine frühere Freigabe gab. Danach muss der Auftraggeber neu freigeben.", "Freigabe aufheben", async () => {
      fg.aufgehoben.push({ zeit: fg.zeit, code: fg.code, name: fg.name, am: new Date().toISOString() });
      Object.assign(fg, { status: "offen", zeit: null, png: null, striche: [], fotos: [], hash: null, code: null, notiz: "", werbung: false, agbOk: false, sofort: false, textform: null });
      fg.punkte.forEach((x) => { x.ok = false; });
      delete S.fverify[p.id];
      await saveP(); render(); scrollTop(); toast("Freigabe aufgehoben");
    });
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
    if (p.fotos.some((f) => f.raum === id && P.gesperrt(p, f))) { toast(`In »${r.name}« liegen freigegebene Fotos. Der Raum bleibt deshalb.`, 4000); return; }
    const weg = () => { p.fotos.forEach((f) => { if (f.raum === id) f.raum = null; }); p.raeume = p.raeume.filter((x) => x.id !== id); saveSoon(); render(); };
    const n = p.fotos.filter((f) => f.raum === id).length;
    if (!n) { weg(); return; }
    bestaetigen(`»${r.name}« entfernen?`, `${anzahl(n, "Foto bleibt", "Fotos bleiben")} erhalten und ${n === 1 ? "steht" : "stehen"} danach unter »Weitere Fotos«.`, "Raum entfernen", weg);
  }
  function freigabeSchalter(an) {
    const p = S.p, t = FN.template(p.vorlage);
    if (P.freigegeben(p)) return;
    p.freigabe = an ? P.neueFreigabe(eigene(t.id).freigabe || (t.freigabe && t.freigabe.punkte) || []) : null;
    saveSoon(); render();
    toast(an ? "Freigabe vor Arbeitsbeginn eingeschaltet" : "Freigabe ausgeschaltet");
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
    if (!S.einst.firma && ein.firma) S.einst = { ...EINST0, ...ein, nummern: { ...(ein.nummern || {}) }, eigene: { ...(ein.eigene || {}) } };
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
    const foto = () => { const f = item(p.fotos); if (f && P.gesperrt(p, f)) { toast(GESPERRT, 4000); return null; } return f; };
    switch (a) {
      case "nachricht-kopieren": kopieren(($("#nachricht-text", app) || {}).value || nachrichtText(p)); break; // ohne await: muss im Klick passieren
      case "einst": await go("einst", b.dataset.ziel); break;
      case "zurueck": await go("liste"); break;
      case "vorlage": await go("vorlage"); break;
      case "neu": await neuesProtokoll(b.dataset.tpl); break;
      case "oeffnen": await oeffnen(b.dataset.id); break;
      case "step": await saveSoon.flush(); geheZuSchritt(+b.dataset.i); break;
      case "zur-freigabe": await saveSoon.flush(); geheZuSchritt(schritte(p).findIndex(istFreigabe)); break;
      case "raum-wahl": {
        S.raumWahl = { pid: p.id, raum: b.dataset.raum || null }; render();
        const k = $(`.raum-chip[data-raum="${b.dataset.raum}"]`, app); if (k) k.focus({ preventScroll: true });
        break;
      }
      case "raum-fenster": raumFenster(); break;
      case "fg-rolle": {
        if (P.freigegeben(p)) break;
        p.freigabe.rolle = b.dataset.rolle;
        saveSoon(); render();
        const k = $(`.chip-wahl[data-rolle="${b.dataset.rolle}"]`, app); if (k) k.focus({ preventScroll: true });
        break;
      }
      case "fg-fern": {
        const fg = p.freigabe; if (P.freigegeben(p)) break;
        fg.art = "schriftlich";
        if (!fg.notiz.trim()) fg.notiz = `per WhatsApp am ${fmtDay(isoDay())} um ${P.jetztHHMM()} Uhr: »Einverstanden«`;
        await saveP(); render();
        { const n = $("#f-freigabe-notiz", app); if (n) { n.scrollIntoView({ block: "center" }); n.focus({ preventScroll: true }); } }
        toast("Zustimmung eintragen: Uhrzeit und Wortlaut prüfen.", 3500);
        break;
      }
      case "fg-vorort": if (!P.freigegeben(p)) { p.freigabe.art = "unterschrift"; await saveP(); render(); } break;
      case "fg-ohne": ohneBestaetigung(); break;
      case "agb-vorlage": {
        const setzen = async () => { S.einst.agb = P.agbVorlage(S.einst); await saveEinstNow(); render(); const t = $("#e-agb", app); if (t) { t.scrollIntoView({ block: "center" }); t.focus({ preventScroll: true }); } toast("Vorlage eingesetzt. Bitte die eckigen Klammern ergänzen.", 4000); };
        if ((S.einst.agb || "").trim()) bestaetigen("Vorlage einsetzen?", "Dein bisheriger Text wird durch die Vorlage ersetzt.", "Vorlage einsetzen", setzen);
        else await setzen();
        break;
      }
      case "ablauf": await saveSoon.flush(); ablaufWechseln(b.dataset.wert); break;
      case "sig-vergessen": S.einst.sig = null; await saveEinstNow(); render(); { const el = $("#ablauf", app); if (el) el.scrollIntoView({ block: "start" }); } toast("Gespeicherte Unterschrift gelöscht"); break;
      case "haken": { const x = item(p.pruefliste); if (!x) break; x.ok = !x.ok; saveSoon(); render(); const el = $(`.check[data-act="haken"][data-id="${x.id}"]`, app); if (el) el.focus({ preventScroll: true }); break; }
      case "punkt-weg": p.pruefliste = p.pruefliste.filter((x) => x.id !== b.dataset.id); saveSoon(); render(); break;
      case "punkt-neu": {
        const inp = $("#neuer-punkt", app);
        if (!inp.value.trim()) { inp.focus(); break; }
        p.pruefliste.push({ id: uid(), text: inp.value.trim(), ok: false }); saveSoon(); render();
        $("#neuer-punkt", app).focus(); break;
      }
      case "fg-haken": { const x = item(p.freigabe.punkte); if (!x) break; x.ok = !x.ok; saveSoon(); render(); const el = $(`.check[data-act="fg-haken"][data-id="${x.id}"]`, app); if (el) el.focus({ preventScroll: true }); break; }
      case "fg-punkt-weg": p.freigabe.punkte = p.freigabe.punkte.filter((x) => x.id !== b.dataset.id); saveSoon(); render(); break;
      case "fg-punkt-neu": {
        const inp = $("#neuer-fg-punkt", app);
        if (!inp.value.trim()) { inp.focus(); break; }
        p.freigabe.punkte.push({ id: uid(), text: inp.value.trim(), ok: false }); saveSoon(); render();
        $("#neuer-fg-punkt", app).focus(); break;
      }
      case "freigabe-erteilen": await freigabeErteilen(); break;
      case "freigabe-aufheben": freigabeAufheben(); break;
      case "fg-pdf": {
        toast("Freigabe-PDF wird erstellt …", 30000);
        try { const d = await freigabePdf(); toastWeg(); await vorschau(d, P.nachrichtFreigabe(p, S.einst)); }
        catch (e) { console.warn("Freigabe-PDF", e); toast(fehlerText(e, "Das PDF konnte nicht erstellt werden."), 6000); }
        break;
      }
      case "standard": {
        const t = FN.template(p.vorlage), was = b.dataset.was;
        const liste = was === "raeume" ? p.raeume.map((r) => r.name) : was === "pruefliste" ? p.pruefliste.map((x) => x.text) : p.freigabe ? p.freigabe.punkte.map((x) => x.text) : null;
        if (!liste) break;
        S.einst.eigene = { ...(S.einst.eigene || {}) };
        S.einst.eigene[t.id] = { ...(S.einst.eigene[t.id] || {}), [was]: liste };
        await saveEinstNow();
        toast(`Gespeichert. Neue Protokolle »${t.name}« starten so.`, 3500);
        break;
      }
      case "standard-weg": {
        const e = S.einst.eigene && S.einst.eigene[b.dataset.tpl];
        if (e) { delete e[b.dataset.was]; if (!Object.keys(e).length) delete S.einst.eigene[b.dataset.tpl]; }
        await saveEinstNow(); render();
        { const el = $("#vorlagen", app); if (el) el.scrollIntoView({ block: "start" }); }
        toast("Zurückgesetzt auf die Vorlage");
        break;
      }
      case "raum-neu": raumHinzu(); break;
      case "raum-weg": raumWeg(b.dataset.id); break;
      case "zaehler-neu": p.zaehler.push({ id: uid(), art: "", nummer: "", stand: "" }); saveSoon(); render(); { const l = $$("[data-z][data-k='art']", app).pop(); if (l) l.focus(); } break;
      case "zaehler-weg": p.zaehler = p.zaehler.filter((x) => x.id !== b.dataset.id); saveSoon(); render(); break;
      case "schluessel-neu": p.schluessel.push({ id: uid(), art: "", anzahl: "" }); saveSoon(); render(); { const l = $$("[data-s][data-k='art']", app).pop(); if (l) l.focus(); } break;
      case "schluessel-weg": p.schluessel = p.schluessel.filter((x) => x.id !== b.dataset.id); saveSoon(); render(); break;
      case "markieren": { const f = foto(); if (f) await markieren(f.id); break; }
      case "schaden": {
        const f = foto(); if (!f) break;
        f.schaden = !f.schaden; saveSoon(); render();
        const k = $(`[data-act="schaden"][data-id="${f.id}"]`, app); if (k) k.focus({ preventScroll: true });
        if (f.schaden) { const n = $(`[data-notiz="${f.id}"]`, app); toast(n && !n.value.trim() ? "Als Schaden gekennzeichnet. Kurz beschreiben, was zu sehen ist." : "Als Schaden gekennzeichnet"); }
        break;
      }
      case "art": {
        const f = foto(); if (!f) break;
        const art = b.dataset.art;
        f.art = f.art === art ? null : art;
        saveSoon(); render();
        const k = $(`[data-act="art"][data-art="${art}"][data-id="${f.id}"]`, app); if (k) k.focus({ preventScroll: true });
        if (f.art === "wert") toast("Wertanrechnung: Gegenstand beschreiben und Betrag eintragen.", 3500);
        else if (f.art === "bleibt") toast("Gekennzeichnet: bleibt beim Kunden");
        break;
      }
      case "ansehen": await ansehen(b.dataset.id); break;
      case "foto-loeschen": {
        const f = foto(); if (!f) break;
        bestaetigen("Foto löschen?", "Das Foto wird aus dem Protokoll entfernt.", "Löschen", async () => {
          const id = f.id;
          p.fotos = p.fotos.filter((x) => x.id !== id);
          await FN.store.deletePhoto(id); dropURL(id); await saveP(); render(); toast("Foto gelöscht");
        });
        break;
      }
      case "vergleich": await vergleichsKamera(b.dataset.raum || null); break;
      case "werbebild": await werbebildFenster(p); break;
      case "zeit-jetzt": { p.zeiten[b.dataset.k] = P.jetztHHMM(); saveSoon(); render(); const z = $(`#z-${b.dataset.k}`, app); if (z) z.focus({ preventScroll: true }); break; }
      case "sig-leeren": if (b.dataset.wer === "freigabe") p.freigabe.striche = []; else p.unterschriften[b.dataset.wer].striche = []; saveSoon(); render(); break;
      case "abschliessen": await abschliessen(); break;
      case "pdf-teilen": await pdfTeilen(); break;
      case "pdf-speichern": if (S.pdf && S.pdf.blob) await saveFile(S.pdf.name, S.pdf.blob); break;
      case "pdf-vorschau": await vorschau(); break;
      case "pdf-neu": preparePdf(); updateLeiste(); break;
      case "nachtrag": nachtragFenster(); break;
      case "girocode": girocodeFenster(p); break;
      case "zahlung-nachtrag": zahlungNachtragFenster(); break;
      case "zahlung-neu": {
        if (p.status === "abgeschlossen" || !p.zahlung.art) break;
        p.zahlung = { ...p.zahlung, zeit: new Date().toISOString(), betrag: P.preis(p).zahlen };
        await saveP(); render(); { const z = $("#zahlung", app); if (z) z.scrollIntoView({ block: "center" }); } toast("Bezahlung neu eingetragen");
        break;
      }
      case "textform-nachtrag": nachtragFenster({ titel: "»Einverstanden« eingetroffen", hilfe: "Uhrzeit und Weg so eintragen, wie sie in der Nachricht des Kunden stehen. Den Screenshot aufheben.", text: `Der Auftraggeber hat auf die Kopie der Freigabe mit »Einverstanden« geantwortet: per WhatsApp am ${fmtDay(p.datum || isoDay())} um … Uhr.`, extra: { textform: true } }); break;
      case "reklamation": reklamationFenster(p); break;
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
    if ((e.key === " " || e.key === "Enter") && e.target.matches('.check[role="checkbox"]')) { e.preventDefault(); act(e.target.dataset.act, e.target); }
    if (e.key === "Enter" && e.target.id === "neuer-punkt") { e.preventDefault(); act("punkt-neu", e.target); }
    if (e.key === "Enter" && e.target.id === "neuer-fg-punkt") { e.preventDefault(); act("fg-punkt-neu", e.target); }
    if (e.key === "Enter" && e.target.id === "neuer-raum") { e.preventDefault(); raumHinzu(); }
  });
  app.addEventListener("input", (e) => {
    const el = e.target, d = el.dataset;
    if (d.suche !== undefined) { S.suche = el.value; const g = $("#gruppen", app); if (g) { g.innerHTML = gruppen(); fillImages(g); } return; }
    if (d.lizenz !== undefined) { S.licEntwurf = el.value; return; }
    if (d.e) {
      S.einst[d.e] = d.e === "praefix" ? el.value.toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 8) : d.e === "farbe" ? el.value.toUpperCase() : d.e === "iban" ? el.value.replace(/\s+/g, "").toUpperCase() : el.value;
      saveEinst();
      if (d.e === "firma") refreshLicSoon();
      if (d.e === "agb") { const i = $("#agb-info", app); if (i) i.innerHTML = agbInfo(el.value); }
      if (["firma", "strasse", "ort", "telefon", "email"].includes(d.e)) { const i = $("#widerruf-info", app); if (i) { const [c, t] = widerrufInfo(S.einst); i.className = `small ${c}`; i.textContent = t; } }
      if (d.e === "praefix") { const n = $("#naechste-nr", app); if (n) n.textContent = nextNr(false); }
      if (["iban", "kontoinhaber", "firma"].includes(d.e)) { const i = $("#iban-info", app); if (i) { const [c, t] = ibanInfo(S.einst); i.className = `small ${c}`; i.textContent = t; } }
      if (d.e === "farbe") { $$(".pdf-mini, .farbe.eigene", app).forEach((x) => x.style.setProperty("--f", el.value)); $$(".farbe[role=radio]", app).forEach((x) => x.setAttribute("aria-checked", "false")); const eg = $(".farbe.eigene", app); if (eg) eg.classList.add("an"); }
      if (d.e === "bewertung") {
        const ok = !el.value.trim() || P.bewertungsLink(el.value), info = $("#bewertung-info", app);
        if (info) { info.className = `small ${ok ? "muted" : "text-rot"}`; info.textContent = ok ? (el.value.trim() ? "Wird in Nachricht und PDF eingefügt." : "Ohne Link entfällt die Bitte um eine Bewertung.") : "Das ist kein gültiger Link. Am besten direkt aus Google kopieren, er beginnt mit https://"; }
      }
      return;
    }
    if (!S.p) return;
    if (d.nachricht !== undefined) { S.nachricht = { id: S.p.id, text: el.value }; return; }
    if (d.f) {
      if (P.freigegeben(S.p) && FREIGABE_FELDER.includes(d.f)) return;
      setPath(S.p, d.f, el.value); saveSoon();
      if (d.f === "kunde.name") { const t = $("#kopf-titel", app); if (t) t.textContent = el.value || FN.template(S.p.vorlage).name; }
      if (d.f === "preis.festpreis") { const i = $("#preis-info", app); if (i) i.innerHTML = preisInfo(S.p); }
      return;
    }
    if (d.zeit) {
      S.p.zeiten[d.zeit] = el.value; saveSoon();
      const dd = P.dauer(S.p), out = $("#dauer", app);
      if (out) out.innerHTML = dd !== null ? `Dauer: <strong>${P.fmtDauer(dd)}</strong>` : S.p.zeiten.beginn && S.p.zeiten.ende ? '<span class="text-rot">Das Ende liegt vor dem Beginn.</span>' : "";
      return;
    }
    if (d.notiz) { const f = S.p.fotos.find((x) => x.id === d.notiz); if (f && !P.gesperrt(S.p, f)) { f.notiz = el.value; saveSoon(); } return; }
    if (d.wert) {
      const f = S.p.fotos.find((x) => x.id === d.wert);
      if (f && !P.gesperrt(S.p, f)) { f.wert = el.value; saveSoon(); const t = $(`[data-wert-tag="${f.id}"]`, app); if (t) t.lastChild.textContent = ` ${P.euro(P.betrag(el.value)) || "Wert"}`; }
      return;
    }
    if (d.z) { const z = S.p.zaehler.find((x) => x.id === d.z); if (z) { z[d.k] = el.value; saveSoon(); } return; }
    if (d.s) { const s = S.p.schluessel.find((x) => x.id === d.s); if (s) { s[d.k] = el.value; saveSoon(); } }
  });
  app.addEventListener("change", async (e) => {
    const el = e.target, d = el.dataset;
    try {
      if (d.upload) { const files = Array.from(el.files || []); el.value = ""; if (files.length) await addPhotos(files, d.upload, !!d.kamera, d.raum || null); return; }
      if (d.abwesend !== undefined) { S.p.unterschriften.kundeAbwesend = el.checked; await saveP(); render(); return; }
      if (d.sigMerken !== undefined) { S.sigMerken = el.checked; return; }
      if (d.e === "ablauf") { S.einst.ablauf = el.value; await saveEinstNow(); return; }
      if (d.fgSchalter !== undefined) { freigabeSchalter(el.checked); return; }
      if (d.fgArt !== undefined) { S.p.freigabe.art = el.value; await saveP(); render(); return; }
      if (d.fgWerbung !== undefined) { S.p.freigabe.werbung = el.checked; saveSoon(); return; }
      if (d.fgAgb !== undefined) { if (!P.freigegeben(S.p)) { S.p.freigabe.agbOk = el.checked; saveSoon(); } return; }
      if (d.fgSofort !== undefined) { if (!P.freigegeben(S.p)) { S.p.freigabe.sofort = el.checked; saveSoon(); } return; }
      if (d.fgKunde !== undefined) { if (!P.freigegeben(S.p)) { S.p.freigabe.verbraucher = el.value === "privat"; await saveP(); render(); } return; }
      if (d.fgTextform !== undefined) {
        const p = S.p, fg = p.freigabe;
        if (p.status === "abgeschlossen" || !P.freigegeben(p)) return;
        fg.textform = el.checked ? { zeit: new Date().toISOString() } : null;
        await saveP(); render();
        if (el.checked) toast("Eingetragen. Den Screenshot der Antwort aufheben.", 3500);
        return;
      }
      if (d.zahlung !== undefined) {
        const p = S.p;
        if (p.status === "abgeschlossen") return;
        p.zahlung = el.value ? { art: el.value, zeit: new Date().toISOString(), betrag: P.preis(p).zahlen } : { art: "", zeit: null, betrag: null };
        await saveP(); render();
        { const z = $("#zahlung", app); if (z) z.scrollIntoView({ block: "nearest" }); }
        if (el.value) toast(el.value === "bar" ? "Bar erhalten. Die Quittung steht im PDF." : "Per Überweisung bezahlt. Steht so im PDF.", 3500);
        return;
      }
      if (d.eGirocode !== undefined) { S.einst.girocode = el.checked; await saveEinstNow(); return; }
      if (d.eWiderruf !== undefined) { S.einst.widerruf = el.checked; await saveEinstNow(); const i = $("#widerruf-info", app); if (i) { const [c, t] = widerrufInfo(S.einst); i.className = `small ${c}`; i.textContent = t; } return; }
      if (d.abnahme !== undefined) {
        S.p.abnahme = el.value; await saveP(); render();
        if (el.value === "maengel") { const a = $("#f-anmerkungen", app); if (a) { a.scrollIntoView({ block: "center" }); a.focus({ preventScroll: true }); } }
        return;
      }
      if (d.werbung !== undefined) { S.p.werbung = el.checked; saveSoon(); return; }
      if (d.fund !== undefined) { S.p.fund.uebergeben = el.value === "ja"; await saveP(); render(); return; }
      if (d.e === "farbe") { await saveEinstNow(); render(); return; }
      if (el.id === "logo-datei" && el.files[0]) { await logoWaehlen(el.files[0]); return; }
      if (el.id === "import-datei" && el.files[0]) { const f = el.files[0]; el.value = ""; await importieren(f); }
    } catch (err) { console.warn(err); toast(fehlerText(err), 5000); }
  });
  /* Aufgeklappte Bereiche (»Mehr Angaben«) bleiben beim Neuzeichnen offen */
  app.addEventListener("toggle", (e) => { const el = e.target; if (el && el.matches && el.matches("details[data-mehr]")) S.mehr[el.dataset.mehr] = el.open; }, true);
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
    S.einst.eigene = { ...(S.einst.eigene || {}) };
    if (DEMO && !(await FN.store.listProtocols()).length && FN.demo) {
      try {
        await FN.demo.seed({ S, makeProtocol, finalize, gewaehren, store: FN.store, saveEinst: saveEinstNow });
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
  FN.app = { S, hashOf, codeOf, freigabeHash };
  boot().catch((e) => {
    console.warn("Start", e);
    app.innerHTML = `<main class="wrap"><div class="hinweis fehler">${ic("alert")}<div><p>FotoNachweis konnte nicht starten. Bitte die Seite neu laden.</p><p class="small">Hilft das nicht: Browser aktualisieren oder ein anderes Gerät versuchen.</p></div></div></main>`;
  });
})();
