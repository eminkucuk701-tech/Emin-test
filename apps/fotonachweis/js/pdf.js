/* FotoNachweis – erzeugt die PDFs (A4) mit jsPDF.
   Protokoll: Kopf mit Logo und Firmenfarbe, »Auf einen Blick«, Angaben, Freigabe vor Arbeitsbeginn, Preis und Wertanrechnung,
   Gegenstände die bleiben, Prüfliste, Zähler, Schlüssel, Schäden, Fundstücke, Fotodokumentation nach Räumen
   (Vorher | Nachher nebeneinander, Zeitstempel im Bild), Bestätigung mit Unterschriften, Bewertung, Nachträge.
   Freigabe (modus "freigabe"): das kurze PDF, das der Auftraggeber vor Arbeitsbeginn bestätigt oder als Kopie bekommt. */
FN.pdf = (() => {
  const { pdfText: T, fmtDT, fmtDay, fmtDate, fmtTime } = FN.util;
  const P = FN.protokoll;
  const INK = [22, 33, 43], MUTED = [86, 99, 111], LINE = [214, 220, 226], SOFT = [243, 245, 247], WHITE = [255, 255, 255];
  const RED = [192, 38, 27], GREEN = [21, 127, 75], ORANGE = [176, 80, 6], VIOLETT = [109, 52, 186];
  const QUELLE = { kamera: "Aufnahmezeit laut Foto", app: "in der App aufgenommen", datei: "Zeit laut Dateidatum" };
  const STANDARD_FARBE = "#2346A8";

  const hexRgb = (h) => { const m = /^#?([0-9a-f]{6})$/i.exec(String(h || "").trim()); if (!m) return null; const n = parseInt(m[1], 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  /* Firmenfarbe für Schrift und Linien: so weit abdunkeln, bis sie auf Weiß gut lesbar ist (Kontrast 4,5) */
  function lesbar(c) { let x = c; for (let i = 0; i < 24 && 1.05 / (lum(x) + 0.05) < 4.5; i++) x = mix(x, [0, 0, 0], 0.12); return x; }
  const anz = (n, eins, mehr) => `${n} ${n === 1 ? eins : mehr}`;

  /* p: Protokoll, einst: Firmendaten, tpl: Vorlage, fotos: [{...meta, data: dataURL}], lizenziert: bool, modus: "protokoll" | "freigabe" */
  function build({ p, einst, tpl, fotos, lizenziert, modus = "protokoll" }) {
    if (!window.jspdf || !window.jspdf.jsPDF) { const e = new Error("jsPDF fehlt"); e.name = "PdfNichtGeladen"; throw e; }
    P.normalize(p);
    const fg = p.freigabe, FG = modus === "freigabe" && !!fg, frei = P.freigegeben(p);
    const titelText = FG ? "Freigabe vor Arbeitsbeginn" : tpl.titel;
    const doc = new window.jspdf.jsPDF({ unit: "mm", format: "a4", compress: true });
    doc.setLineHeightFactor(1.3);
    doc.setProperties({ title: T(`${titelText} ${p.nr}`), subject: T(p.kunde.name), creator: "FotoNachweis", author: T(einst.firma || "") });
    const W = 210, H = 297, M = 16, CW = W - 2 * M, TOP = 21, BOTTOM = H - 20;
    const BASIS = hexRgb(einst.farbe) || hexRgb(STANDARD_FARBE);
    const ACC = lesbar(BASIS), TINT = mix(BASIS, WHITE, 0.92), TINT_LINE = mix(BASIS, WHITE, 0.7);
    const daten = new Map(fotos.map((f) => [f.id, f]));
    const nr = P.labels(p);
    /* Im Freigabe-PDF nur die Fotos vor Beginn; nach der Freigabe nur die freigegebenen */
    const imFoto = (f) => !FG || (f.phase === "vorher" && (!frei || fg.fotos.includes(f.id)));
    /* Vertrag: nach der Freigabe die bestätigte Fassung (ab Version 4), im Entwurf der Freigabe die aktuellen Einstellungen */
    const vertragFrei = frei && P.mitVertrag(fg), vertragEntwurf = FG && !frei;
    const mitVertrag = !!fg && (vertragFrei || vertragEntwurf);
    const firmaV = vertragFrei ? fg.firma || {} : einst;
    const agbText = !mitVertrag ? "" : vertragFrei ? fg.agb || "" : (einst.agb || "").trim();
    const widerrufAn = mitVertrag && (vertragFrei ? !!fg.widerruf : !!einst.widerruf);
    const mitWiderruf = widerrufAn && !!fg.verbraucher;
    const vertragPunkte = !mitVertrag ? [] : [
      agbText && { text: `${P.AGB_SATZ} (siehe Anlage)`, ok: !!fg.agbOk },
      mitWiderruf && { text: P.sofortText(firmaV), ok: !!fg.sofort },
      widerrufAn && !fg.verbraucher && { text: "Ich erteile den Auftrag gewerblich (als Firma oder Unternehmer), nicht als Privatperson.", ok: true },
    ].filter(Boolean);
    let y = 14;
    const color = (c) => doc.setTextColor(c[0], c[1], c[2]);
    const draw = (c) => doc.setDrawColor(c[0], c[1], c[2]);
    const fill = (c) => doc.setFillColor(c[0], c[1], c[2]);
    const font = (style, size) => { doc.setFont("helvetica", style); doc.setFontSize(size); };
    const lh = (size) => size * 0.3528 * 1.3;
    const wrap = (txt, width, style, size) => { font(style, size); return doc.splitTextToSize(T(txt), width); };
    const need = (h) => { if (y + h > BOTTOM) { doc.addPage(); y = TOP + 2; return true; } return false; };

    /* ---------- Kopf: Logo links, Firma rechts, Band in Firmenfarbe ---------- */
    let logoBottom = y;
    if (einst.logo) {
      try {
        const pr = doc.getImageProperties(einst.logo);
        const s = Math.min(50 / pr.width, 19 / pr.height);
        doc.addImage(einst.logo, pr.fileType, M, y, pr.width * s, pr.height * s, "logo");
        logoBottom = y + pr.height * s;
      } catch (e) { /* Logo unlesbar: weglassen */ }
    }
    font("bold", 11); color(INK);
    let fy = y + 4;
    doc.text(T(einst.firma || "Firmenname fehlt (Einstellungen)"), W - M, fy, { align: "right" });
    font("normal", 8.3); color(MUTED);
    const kontakt = [[einst.strasse, einst.ort].filter(Boolean).join(", "), [einst.telefon && `Tel. ${einst.telefon}`, einst.email].filter(Boolean).join("  ·  "), einst.web].filter(Boolean);
    kontakt.forEach((l) => { fy += 3.9; doc.text(T(l), W - M, fy, { align: "right" }); });
    y = Math.max(logoBottom, fy) + 4.5;
    fill(BASIS); doc.rect(M, y, CW, 1.2, "F");
    y += 10;

    /* ---------- Titel ---------- */
    const titel = wrap(titelText, CW - 58, "bold", 17);
    font("bold", 17); color(INK); doc.text(titel, M, y);
    font("bold", 6.8); color(MUTED); doc.text("PROTOKOLL-NR.", W - M, y - 5, { align: "right" });
    font("bold", 11.5); color(ACC); doc.text(T(p.nr), W - M, y + 0.4, { align: "right" });
    y += (titel.length - 1) * lh(17) + 6;
    const unter = wrap([p.kunde.name, p.ort].filter((x) => x && x.trim()).join("  ·  "), CW, "normal", 10);
    if (unter.length && unter[0]) { font("normal", 10); color(MUTED); doc.text(unter, M, y); y += unter.length * lh(10); }
    font("normal", 8.5); color(MUTED);
    const stand = FG ? (frei ? `Freigegeben am ${fmtDT(fg.zeit)}` : `Entwurf zur Freigabe, Stand ${fmtDT(new Date())}`)
      : p.abgeschlossen ? `Abgeschlossen am ${fmtDT(p.abgeschlossen)}` : "Entwurf, noch nicht abgeschlossen";
    const code = FG ? (frei ? `Freigabe-Code ${fg.code}` : "") : p.pruefcode ? `Prüfcode ${p.pruefcode}` : "";
    doc.text(T(stand), M, y + 1);
    if (code) {
      const sw = doc.getTextWidth(T(stand + "   ·   "));
      font("bold", 8.5); color(INK); doc.text(T(code), M + sw, y + 1);
      font("normal", 8.5); color(MUTED); doc.text(T("   ·   "), M + doc.getTextWidth(T(stand)), y + 1);
    }
    y += 7;

    /* Freigabe-Entwurf: was der Auftraggeber tun soll */
    if (FG && !frei) {
      const ls = wrap("Bitte prüfen Sie die Fotos und Angaben in Ruhe. Wenn alles stimmt, antworten Sie auf unsere Nachricht mit »Einverstanden«. Erst dann beginnen wir mit der Arbeit. Sie können dieses Blatt auch ausdrucken und unterschreiben.", CW - 10, "normal", 9.5);
      const hh = ls.length * lh(9.5) + 9.5;
      fill(TINT); doc.roundedRect(M, y, CW, hh, 2, 2, "F");
      fill(BASIS); doc.rect(M, y, 1.3, hh, "F");
      font("bold", 9.5); color(INK); doc.text(T("So geht es weiter"), M + 5, y + 5.6);
      font("normal", 9.5); doc.text(ls, M + 5, y + 5.6 + lh(9.5));
      y += hh + 6;
    }

    /* ---------- Auf einen Blick ---------- */
    const vorherFotos = p.fotos.filter((f) => f.phase === "vorher" && imFoto(f));
    const v = p.fotos.filter((f) => f.phase === "vorher").length, n = p.fotos.filter((f) => f.phase === "nachher").length, fu = FG ? [] : P.funde(p);
    const raeume = P.gruppen(p).filter((g) => g.vorher.length + g.nachher.length).length;
    const done = p.pruefliste.filter((x) => x.ok).length, dauer = P.dauer(p);
    const schaeden = P.schaeden(p).filter(imFoto), bleibt = P.bleibt(p).filter(imFoto);
    const pr0 = P.preis(p), posten = pr0.posten.filter((x) => imFoto(x.f));
    const anrechnung = Math.round(posten.reduce((s, x) => s + (x.wert || 0), 0) * 100) / 100;
    const pr = { fest: pr0.fest, posten, anrechnung, zahlen: pr0.fest === null ? null : Math.round((pr0.fest - anrechnung) * 100) / 100, leer: pr0.fest === null && !posten.length };
    const marken = (tpl.marken || []);
    const kacheln = FG ? [
      [String(vorherFotos.length), "Fotos", "vor Beginn", ACC],
      [String(schaeden.length), schaeden.length === 1 ? "Vorschaden" : "Vorschäden", schaeden.length ? "fotografiert" : "keine festgestellt", schaeden.length ? RED : GREEN],
      marken.includes("bleibt") || bleibt.length ? [String(bleibt.length), "Bleibt", bleibt.length ? "beim Auftraggeber" : "nichts", GREEN] : null,
      posten.length ? [P.euro(anrechnung), "Wertanrechnung", anz(posten.length, "Gegenstand", "Gegenstände"), ORANGE] : null,
      pr.fest !== null ? [P.euro(posten.length ? Math.abs(pr.zahlen) : pr.fest), posten.length ? (pr.zahlen < 0 ? "Auszahlung" : "Zu zahlen") : "Festpreis", posten.length ? `Festpreis ${P.euro(pr.fest)}` : "laut Angebot", ACC] : null,
    ].filter(Boolean) : [
      [String(p.fotos.length), "Fotos", `${v} vorher · ${n} nachher${fu.length ? ` · ${fu.length} Fund` : ""}`, ACC],
      fg ? (frei ? [fmtTime(fg.zeit), "Freigabe", `erteilt am ${fmtDate(fg.zeit)}`, GREEN] : ["fehlt", "Freigabe", "nicht eingeholt", RED])
        : [String(raeume), raeume === 1 ? "Raum / Bereich" : "Räume / Bereiche", "mit Fotos", ACC],
      p.pruefliste.length ? [`${done}/${p.pruefliste.length}`, "Prüfliste", done === p.pruefliste.length ? "vollständig" : `${p.pruefliste.length - done} offen`, done === p.pruefliste.length ? GREEN : ACC] : null,
      [String(schaeden.length), schaeden.length === 1 ? "Schaden" : "Schäden", schaeden.length ? "dokumentiert" : "keine festgestellt", schaeden.length ? RED : GREEN],
      dauer !== null ? [P.fmtDauer(dauer), "Arbeitszeit", `${p.zeiten.beginn} bis ${p.zeiten.ende} Uhr`, ACC] : null,
    ].filter(Boolean);
    const bh = 21, kw = CW / kacheln.length;
    fill(TINT); doc.roundedRect(M, y, CW, bh, 2.2, 2.2, "F");
    kacheln.forEach(([wert, label, sub, c], i) => {
      const x = M + i * kw + 5;
      if (i) { draw(TINT_LINE); doc.setLineWidth(0.25); doc.line(M + i * kw, y + 4, M + i * kw, y + bh - 4); }
      let gr = 15;
      font("bold", gr);
      while (gr > 9 && doc.getTextWidth(T(wert)) > kw - 7) font("bold", (gr -= 1));
      color(c); doc.text(T(wert), x, y + 9);
      font("bold", 6.6); color(INK); doc.text(T(label.toUpperCase()), x, y + 13.6);
      font("normal", 7); color(MUTED); doc.text(T(sub), x, y + 17.2, { maxWidth: kw - 7 });
    });
    y += bh + 7;

    /* ---------- Angaben in zwei Spalten ---------- */
    const infos = [
      ["Auftraggeber", [p.kunde.name, p.kunde.telefon, p.kunde.email].filter(Boolean).join("\n")],
      ["Einsatzort", p.ort],
      ["Auftrag", p.auftrag],
      ["Datum des Einsatzes", fmtDay(p.datum)],
      ["Mitarbeiter", p.mitarbeiter],
      FG ? null : ["Arbeitszeit", p.zeiten.beginn ? `${p.zeiten.beginn}${p.zeiten.ende ? ` bis ${p.zeiten.ende}` : ""} Uhr${dauer !== null ? ` (${P.fmtDauer(dauer)})` : ""}` : ""],
      ...tpl.felder.map((f) => [f.label, p.felder && p.felder[f.key]]),
    ].filter((x) => x && x[1] && String(x[1]).trim());
    const colW = (CW - 10) / 2;
    for (let i = 0; i < infos.length; i += 2) {
      const row = infos.slice(i, i + 2).map(([k, val]) => ({ k, v: wrap(val, colW, "normal", 10) }));
      const hh = 4.6 + Math.max(...row.map((r) => r.v.length)) * lh(10) + 2.6;
      need(hh);
      row.forEach((r, j) => {
        const x = M + j * (colW + 10);
        font("bold", 6.9); color(MUTED); doc.text(T(r.k.toUpperCase()), x, y);
        font("normal", 10); color(INK); doc.text(r.v, x, y + 4.7);
      });
      y += hh;
    }

    const section = (title, minNext = 14, rechts = "") => {
      need(12 + minNext);
      y += 4;
      fill(BASIS); doc.rect(M, y - 3.6, 1.3, 4.6, "F");
      font("bold", 11.5); color(INK); doc.text(T(title), M + 3.6, y);
      if (rechts) { font("normal", 8); color(MUTED); doc.text(T(rechts), W - M, y, { align: "right" }); }
      draw(LINE); doc.setLineWidth(0.25); doc.line(M, y + 2.4, W - M, y + 2.4);
      y += 8.6;
    };
    const paragraph = (txt, size = 10, c = INK, style = "normal") => {
      const ls = wrap(txt, CW, style, size);
      ls.forEach((l) => { need(lh(size)); font(style, size); color(c); doc.text(l, M, y); y += lh(size); });
      y += 1.5;
    };
    const table = (head, rows, widths) => {
      need(9 + Math.min(rows.length, 3) * 7);
      const tw = widths.reduce((a, b) => a + b, 0);
      fill(SOFT); doc.rect(M, y - 3.8, tw, 5.8, "F");
      font("bold", 6.9); color(MUTED);
      let x = M + 1.5; head.forEach((h, i) => { doc.text(T(h.toUpperCase()), x, y); x += widths[i]; });
      y += 7;
      rows.forEach((r) => {
        need(7);
        font("normal", 10); color(INK);
        x = M + 1.5; r.forEach((c, i) => { doc.text(T(c || "-"), x, y); x += widths[i]; });
        y += 2.3; draw(LINE); doc.setLineWidth(0.2); doc.line(M, y, M + tw, y); y += 4.9;
      });
      y += 1;
    };
    /* Abhaken: gefülltes Kästchen mit Haken, leer, oder leer zum Ausfüllen auf Papier */
    const kaestchen = (x, yy, an) => {
      if (an) { fill(ACC); doc.roundedRect(x, yy - 3.4, 3.9, 3.9, 0.6, 0.6, "F"); draw(WHITE); doc.setLineWidth(0.6); doc.line(x + 0.85, yy - 1.5, x + 1.7, yy - 0.55); doc.line(x + 1.7, yy - 0.55, x + 3.1, yy - 2.6); }
      else { draw(MUTED); doc.setLineWidth(0.35); doc.roundedRect(x, yy - 3.4, 3.9, 3.9, 0.6, 0.6, "S"); }
    };
    const haken = (items, { papier = false } = {}) => items.forEach((it) => {
      const an = !papier && !!it.ok;
      const ls = wrap(it.text + (an || papier ? "" : "  (offen)"), CW - 8, "normal", 10);
      need(ls.length * lh(10) + 1.5);
      kaestchen(M, y, an);
      font("normal", 10); color(an || papier ? INK : MUTED); doc.text(ls, M + 6.5, y);
      y += ls.length * lh(10) + 1.7;
    });

    /* Foto mit Zeitstempel-Leiste im Bild: Nummer, Datum und Uhrzeit, Kennzeichnungen als farbige Marken */
    const markenVon = (f) => [
      f.schaden && ["SCHADEN", RED], f.art === "bleibt" && ["BLEIBT", GREEN],
      f.art === "wert" && [P.euro(P.betrag(f.wert)) || "WERT", ORANGE], f.phase === "fund" && ["FUND", VIOLETT],
    ].filter(Boolean);
    const bild = (f, x, yy, w, h) => {
      const d = daten.get(f.id);
      fill(SOFT); doc.rect(x, yy, w, h, "F");
      try { if (d) doc.addImage(d.data, "JPEG", x, yy, w, h, `foto-${f.id}`, "NONE"); } catch (e) { /* Bild unlesbar: leere Fläche */ }
      const bar = 5.4;
      doc.saveGraphicsState();
      doc.setGState(new doc.GState({ opacity: 0.66 }));
      fill([10, 14, 18]); doc.rect(x, yy + h - bar, w, bar, "F");
      doc.restoreGraphicsState();
      const text = T(w < 60 ? nr.get(f.id) || "" : `${nr.get(f.id) || ""}   ${fmtDate(f.zeit)}  ${fmtTime(f.zeit)} Uhr`);
      font("bold", 7.2); color(WHITE);
      doc.text(text, x + 2, yy + h - 1.75);
      const links = x + 2 + doc.getTextWidth(text) + 1.5;
      let rx = x + w - 1.2;
      for (const [label, c] of markenVon(f)) {
        font("bold", 6.6);
        const tw = doc.getTextWidth(T(label)) + 3.6;
        if (rx - tw < links) break;
        fill(c); doc.rect(rx - tw, yy + h - bar + 0.9, tw, bar - 1.8, "F");
        color(WHITE); doc.text(T(label), rx - tw / 2, yy + h - 1.75, { align: "center" });
        rx -= tw + 1;
      }
      draw(LINE); doc.setLineWidth(0.2); doc.rect(x, yy, w, h);
    };
    const passend = (f, w, hMax) => { const s = Math.min(w / (f.w || 4), hMax / (f.h || 3)); return { iw: (f.w || 4) * s, ih: (f.h || 3) * s }; };
    const raumVon = (f) => P.raumName(p, f.raum);
    const spaet = (f) => (P.nachFreigabe(p, f) ? "  ·  nach der Freigabe aufgenommen" : "");
    /* Eintrag mit kleinem Foto: Bleibt, Wertanrechnung, Fundstück */
    const fotoZeile = (f, { titel: tt, sub, betrag, farbe = INK }) => {
      const thumb = 34;
      const { iw, ih } = passend(f, thumb, 25.5);
      const tx = M + thumb + 5, textW = CW - thumb - 5 - (betrag ? 36 : 0);
      const tl = wrap(tt, textW, "bold", 10);
      const sl = sub ? wrap(sub, textW, "normal", 8.3) : [];
      const th = tl.length * lh(10) + (sl.length ? sl.length * lh(8.3) + 1 : 0) + 2;
      const hh = Math.max(ih, th) + 4;
      need(hh);
      bild(f, M, y, iw, ih);
      font("bold", 10); color(INK); doc.text(tl, tx, y + 3.8);
      if (sl.length) { font("normal", 8.3); color(MUTED); doc.text(sl, tx, y + 3.8 + tl.length * lh(10) + 0.4); }
      if (betrag) { font("bold", 10.5); color(farbe); doc.text(T(betrag), W - M, y + 3.8, { align: "right" }); }
      y += hh;
      draw(LINE); doc.setLineWidth(0.2); doc.line(M, y - 2, W - M, y - 2);
    };

    /* ---------- Freigabe vor Arbeitsbeginn (im Protokoll) ---------- */
    /* Unterschrift oder schriftliche Bestätigung links, Freigabe-Code rechts */
    const fgBestaetigt = () => {
      const lw = 78, bx = M + lw + 10, bw = CW - lw - 10, sh = 20;
      const notiz = fg.art === "schriftlich" ? wrap(fg.notiz || "-", lw, "normal", 10) : [];
      const hl = fg.art === "unterschrift" ? sh + 11 : 5 + notiz.length * lh(10) + 11;
      const info = wrap("Prüfsumme über Fotos, Kennzeichnungen, Preise und Bestätigung zum Zeitpunkt der Freigabe.", bw - 8, "normal", 7.6);
      const hr = 16 + info.length * lh(7.6);
      const hh = Math.max(hl, hr);
      need(hh + 4);
      y += 2;
      const wer = T(`Auftraggeber: ${fg.name}${fg.rolle ? ` (${fg.rolle})` : ""}`);
      if (fg.art === "unterschrift") {
        if (fg.png) {
          try {
            const ip = doc.getImageProperties(fg.png);
            const k = Math.min(lw / ip.width, (sh - 2) / ip.height);
            doc.addImage(fg.png, "PNG", M, y + sh - ip.height * k, ip.width * k, ip.height * k, "sig-freigabe");
          } catch (e) { /* ohne Bild */ }
        }
        draw(INK); doc.setLineWidth(0.3); doc.line(M, y + sh + 1, M + lw, y + sh + 1);
        font("bold", 9); color(INK); doc.text(wer, M, y + sh + 5.5);
        font("normal", 7.8); color(MUTED); doc.text(T(`unterschrieben am ${fmtDT(fg.zeit)}`), M, y + sh + 9.5);
      } else {
        font("bold", 6.9); color(MUTED); doc.text(T("SCHRIFTLICH BESTÄTIGT"), M, y + 3);
        font("normal", 10); color(INK); doc.text(notiz, M, y + 3 + lh(10) + 0.5);
        const ny = y + 3 + notiz.length * lh(10) + 5;
        font("bold", 9); color(INK); doc.text(wer, M, ny);
        font("normal", 7.8); color(MUTED); doc.text(T(`eingetragen am ${fmtDT(fg.zeit)}`), M, ny + 4);
      }
      fill(TINT); doc.roundedRect(bx, y, bw, hr, 2, 2, "F");
      font("bold", 6.9); color(MUTED); doc.text("FREIGABE-CODE", bx + 4, y + 5.6);
      font("bold", 13); color(ACC); doc.text(T(fg.code || "-"), bx + 4, y + 11.6);
      font("normal", 7.6); color(MUTED); doc.text(info, bx + 4, y + 15.8);
      y += hh + 4;
    };
    const aufgehoben = () => fg && fg.aufgehoben.forEach((a) => paragraph(`Eine frühere Freigabe vom ${fmtDT(a.zeit)} (${a.name}, Freigabe-Code ${a.code}) wurde am ${fmtDT(a.am)} aufgehoben.`, 8.3, MUTED));
    const werbeSatz = "Der Auftraggeber ist einverstanden, dass Vorher-Nachher-Fotos ohne Namen und Adresse für Werbung der Firma gezeigt werden.";
    if (!FG && fg) {
      if (frei) {
        section("Freigabe vor Arbeitsbeginn", 40, `erteilt am ${fmtDT(fg.zeit)}`);
        paragraph(`Vor Beginn der Arbeiten hat ${fg.name}${fg.rolle ? ` (${fg.rolle})` : ""} die ${anz(fg.fotos.length, "Aufnahme", "Aufnahmen")} vor Beginn mit ihren Kennzeichnungen und Preisen freigegeben und bestätigt:`);
        haken(fg.punkte);
        haken(vertragPunkte);
        if (P.textformNoetig(fg) && fg.textform && fg.textform.zeit) paragraph(`Zusätzlich schriftlich: Der Auftraggeber hat auf die Kopie dieser Freigabe mit »Einverstanden« geantwortet und damit verlangt, dass sofort begonnen wird (eingetragen am ${fmtDT(fg.textform.zeit)}).`, 8.8, INK);
        if (fg.werbung) paragraph(werbeSatz, 8.8, MUTED);
        fgBestaetigt();
        const spaeter = p.fotos.filter((f) => P.nachFreigabe(p, f)).map((f) => nr.get(f.id));
        if (spaeter.length) paragraph(`Nach der Freigabe aufgenommen und nicht Teil der Freigabe: ${spaeter.join(", ")}.`, 8.3, MUTED);
      } else {
        section("Freigabe vor Arbeitsbeginn", 14);
        paragraph("Vor Beginn der Arbeiten wurde keine Freigabe des Auftraggebers eingeholt.", 10, RED, "bold");
      }
      aufgehoben();
    }

    /* ---------- Bezahlung: Quittung oder GiroCode zum Scannen ---------- */
    const girocode = (g, x, y0, size) => {
      const m = FN.zahlung.matrix(g.text), q = 2, mod = size / (m.n + 2 * q);
      fill(WHITE); doc.rect(x, y0, size, size, "F");
      fill([0, 0, 0]);
      for (let r = 0; r < m.n; r++) {
        for (let c = 0; c < m.n; c++) {
          if (!m.dunkel(r, c)) continue;
          let l = 1;
          while (c + l < m.n && m.dunkel(r, c + l)) l++;
          doc.rect(x + (c + q) * mod, y0 + (r + q) * mod, l * mod, mod + 0.02, "F");
          c += l - 1;
        }
      }
    };
    function bezahlung() {
      const b = P.bezahlt(p), zahlen = P.preis(p).zahlen;
      if (zahlen === null || Math.abs(zahlen) < 0.01) return;
      if (b) {
        const aus = b.betrag !== null ? b.betrag < 0 : zahlen < 0, quittung = b.art === "bar" && !aus;
        const satz = quittung
          ? `Betrag von ${P.euro(Math.abs(b.betrag ?? zahlen))} in bar erhalten am ${fmtDT(b.zeit)}${b.spaeter ? " (Nachtrag)" : ""}. ${p.mitarbeiter || einst.inhaber ? `Für ${einst.firma || "die Firma"}: ${p.mitarbeiter || einst.inhaber}` : ""}`.trim()
          : `${P.zahlungSatz(p)}${b.spaeter ? " (Nachtrag)" : ""}`;
        const ls = wrap(satz, CW - 12, "normal", 9.5);
        const hh = 8.5 + ls.length * lh(9.5);
        need(hh + 4);
        fill(mix(GREEN, WHITE, 0.9)); doc.roundedRect(M, y, CW, hh, 2, 2, "F");
        fill(GREEN); doc.rect(M, y, 1.3, hh, "F");
        font("bold", 9.5); color(GREEN); doc.text(T(quittung ? "QUITTUNG" : aus ? "AUSGEZAHLT" : "BEZAHLT"), M + 5, y + 5.4);
        font("normal", 9.5); color(INK); doc.text(ls, M + 5, y + 5.4 + lh(9.5));
        y += hh + 5;
        return;
      }
      const g = zahlen > 0 ? FN.zahlung.girocode(p, einst) : null;
      if (!g) return;
      const size = 34, hh = size + 8;
      need(hh + 4);
      fill(TINT); doc.roundedRect(M, y, CW, hh, 2, 2, "F");
      girocode(g, M + 4, y + 4, size);
      const tx = M + size + 10, tw = W - M - 4 - tx;
      font("bold", 11); color(INK); doc.text(T("Bezahlen mit GiroCode"), tx, y + 8);
      const hilfe = wrap("Mit der Banking-App scannen: Empfänger, IBAN, Betrag und Verwendungszweck sind ausgefüllt.", tw, "normal", 8.3);
      font("normal", 8.3); color(MUTED); doc.text(hilfe, tx, y + 12.5);
      let ty = y + 12.5 + hilfe.length * lh(8.3) + 2;
      [["Betrag", P.euro(g.betrag)], ["Empfänger", g.name], ["IBAN", FN.zahlung.ibanFormat(g.iban)], ["Zweck", g.zweck]].forEach(([k, v]) => {
        font("bold", 7); color(MUTED); doc.text(T(k.toUpperCase()), tx, ty);
        font(k === "Betrag" ? "bold" : "normal", 9.2); color(INK); doc.text(T(v), tx + 22, ty, { maxWidth: tw - 22 });
        ty += 4.6;
      });
      y += hh + 5;
    }

    /* ---------- Preis und Wertanrechnung ---------- */
    if (!pr.leer) {
      section(posten.length ? "Preis und Wertanrechnung" : "Preis", 26, posten.length ? anz(posten.length, "Gegenstand", "Gegenstände") : "");
      if (posten.length) paragraph("Diese Gegenstände übernimmt die Firma. Ihr Wert wird auf den Preis angerechnet.", 8.8, MUTED);
      posten.forEach(({ f, wert }) => fotoZeile(f, {
        titel: f.notiz || "Gegenstand ohne Beschreibung", sub: `${nr.get(f.id)}${raumVon(f) ? `  ·  ${raumVon(f)}` : ""}${spaet(f)}`,
        betrag: wert === null ? "Betrag fehlt" : `−${P.euro(wert)}`, farbe: ORANGE,
      }));
      const zeilen = [
        pr.fest !== null && ["Festpreis laut Angebot", P.euro(pr.fest), false],
        posten.length && [`Wertanrechnung (${anz(posten.length, "Gegenstand", "Gegenstände")})`, `−${P.euro(anrechnung)}`, false],
        pr.zahlen !== null && posten.length && [pr.zahlen < 0 ? "Auszahlung an den Auftraggeber" : "Zu zahlen", P.euro(Math.abs(pr.zahlen)), true],
      ].filter(Boolean);
      const hh = zeilen.length * 6.6 + 4;
      need(hh + 2);
      fill(TINT); doc.roundedRect(M, y, CW, hh, 2, 2, "F");
      let zy = y + 6.2;
      zeilen.forEach(([label, wert, fett]) => {
        if (fett) { draw(TINT_LINE); doc.setLineWidth(0.3); doc.line(M + 4, zy - 4.6, W - M - 4, zy - 4.6); }
        font(fett ? "bold" : "normal", fett ? 11 : 10); color(INK);
        doc.text(T(label), M + 4, zy); doc.text(T(wert), W - M - 4, zy, { align: "right" });
        zy += 6.6;
      });
      y += hh + 4;
      if (!FG) bezahlung();
    }

    /* ---------- Gegenstände, die bleiben ---------- */
    if (bleibt.length) {
      section("Gegenstände, die bleiben", 30, anz(bleibt.length, "Gegenstand", "Gegenstände"));
      paragraph("Diese Gegenstände werden nicht geräumt und bleiben beim Auftraggeber.", 8.8, MUTED);
      bleibt.forEach((f) => fotoZeile(f, { titel: f.notiz || "Ohne Beschreibung", sub: `${nr.get(f.id)}${raumVon(f) ? `  ·  ${raumVon(f)}` : ""}${spaet(f)}` }));
    }

    /* ---------- Prüfliste, Zähler, Schlüssel, Notizen ---------- */
    if (!FG) {
      if (p.pruefliste.length) { section("Prüfliste", 14, `${done} von ${p.pruefliste.length} erledigt`); haken(p.pruefliste); }
      const zaehler = p.zaehler.filter((z) => (z.nummer || z.stand || "").trim());
      if (zaehler.length) { section("Zählerstände"); table(["Zähler", "Zählernummer", "Stand"], zaehler.map((z) => [z.art, z.nummer, z.stand]), [50, 70, 58]); }
      const schl = p.schluessel.filter((s) => String(s.anzahl || "").trim());
      if (schl.length) { section("Schlüssel"); table(["Schlüssel", "Anzahl"], schl.map((s) => [s.art, String(s.anzahl)]), [120, 58]); }
      if ((p.notizen || "").trim()) { section("Notizen"); paragraph(p.notizen); }
    }

    /* ---------- Schäden ---------- */
    if (schaeden.length) {
      section(FG ? "Schäden vor Beginn" : "Festgestellte Schäden", 46, anz(schaeden.length, "Eintrag", "Einträge"));
      if (FG) paragraph("Diese Schäden waren schon da, bevor die Arbeit begann.", 8.8, MUTED);
      schaeden.forEach((f, i) => {
        const { iw, ih } = passend(f, 64, 48);
        const tx = M + 70, tw = CW - 70;
        const raum = raumVon(f) || "ohne Raum";
        const notiz = wrap((f.notiz || "").trim() || "Keine Beschreibung eingetragen.", tw, "normal", 10);
        const th = 6 + lh(8.3) * 2 + notiz.length * lh(10);
        const hh = Math.max(ih, th) + 6;
        need(hh);
        bild(f, M, y, iw, ih);
        font("bold", 10.5); color(RED); doc.text(T(`Schaden ${i + 1}: ${raum}`), tx, y + 4);
        font("normal", 8.3); color(MUTED);
        doc.text(T(`${nr.get(f.id)}  ·  ${f.phase === "vorher" ? "bei Ankunft bereits vorhanden" : "nach der Arbeit festgestellt"}`), tx, y + 4 + lh(8.3) + 0.6);
        doc.text(T(`${fmtDT(f.zeit)}  ·  ${QUELLE[f.quelle] || ""}${f.markiert ? "  ·  im Foto rot markiert" : ""}`), tx, y + 4 + 2 * lh(8.3) + 0.6);
        font("normal", 10); color(INK); doc.text(notiz, tx, y + 6 + 2 * lh(8.3) + 2.4);
        y += hh;
      });
    }

    /* ---------- Fundstücke ---------- */
    const u = p.unterschriften;
    const uebergeben = p.fund.uebergeben && !u.kundeAbwesend;
    if (fu.length) {
      section("Fundstücke", 30, anz(fu.length, "Fundstück", "Fundstücke"));
      paragraph("Bei der Arbeit gefunden und sofort fotografiert. Fundstücke gehören dem Auftraggeber.", 8.8, MUTED);
      fu.forEach((f) => fotoZeile(f, { titel: f.notiz || "Fundstück ohne Beschreibung", sub: `${nr.get(f.id)}  ·  gefunden am ${fmtDT(f.zeit)}${raumVon(f) ? `  ·  ${raumVon(f)}` : ""}`, farbe: VIOLETT }));
      paragraph(uebergeben ? "Die Fundstücke wurden dem Auftraggeber übergeben. Er bestätigt den Empfang mit seiner Unterschrift." : `Verbleib der Fundstücke: ${p.fund.verbleib || "nicht angegeben"}`, 10, INK, "bold");
    }

    /* ---------- Fotodokumentation nach Räumen ---------- */
    const gs = P.gruppen(p).map((g) => ({ ...g, vorher: g.vorher.filter(imFoto), nachher: FG ? [] : g.nachher })).filter((g) => g.vorher.length + g.nachher.length);
    if (gs.length) {
      section(FG ? "Fotos vor Beginn" : "Fotodokumentation", 80, FG ? "V = vor Beginn" : "V = vor Beginn  ·  N = nach Abschluss");
      const gap = 6, cw = (CW - gap) / 2, hMax = 64;
      const zelle = (f) => {
        if (!f) return null;
        const { iw, ih } = passend(f, cw, hMax);
        const note = (f.notiz || "").trim() ? wrap(f.notiz, cw, "normal", 8.8) : [];
        const quelle = `${QUELLE[f.quelle] || ""}${f.markiert ? "  ·  markiert" : ""}${spaet(f)}`;
        const ql = wrap(quelle, cw, "normal", 7.2);
        return { f, iw, ih, note, ql, h: ih + 3.6 + ql.length * lh(7.2) + (note.length ? note.length * lh(8.8) + 0.6 : 0) };
      };
      gs.forEach((g) => {
        const vergleich = g.vorher.length && g.nachher.length;
        const reihen = [];
        if (vergleich) for (let i = 0; i < Math.max(g.vorher.length, g.nachher.length); i++) reihen.push([zelle(g.vorher[i]), zelle(g.nachher[i])]);
        else { const l = [...g.vorher, ...g.nachher]; for (let i = 0; i < l.length; i += 2) reihen.push([zelle(l[i]), zelle(l[i + 1])]); }
        const rh = (r) => Math.max(...r.filter(Boolean).map((c) => c.h)) + 5;
        const kopf = () => {
          fill(TINT); doc.rect(M, y, CW, 7.4, "F");
          font("bold", 10); color(INK); doc.text(T(g.name), M + 2.5, y + 5);
          font("normal", 8); color(MUTED);
          doc.text(T([g.vorher.length && `${g.vorher.length} vorher`, g.nachher.length && `${g.nachher.length} nachher`].filter(Boolean).join("  ·  ")), W - M - 2.5, y + 5, { align: "right" });
          y += 10.4;
          if (vergleich) {
            font("bold", 6.9); color(MUTED);
            doc.text("VORHER", M, y); doc.text("NACHHER", M + cw + gap, y);
            y += 2.6;
          }
        };
        need(10.4 + (vergleich ? 2.6 : 0) + rh(reihen[0]));
        kopf();
        reihen.forEach((r, ri) => {
          if (ri && need(rh(r))) kopf();
          r.forEach((c, j) => {
            if (!c) return;
            const x = M + j * (cw + gap);
            bild(c.f, x, y, c.iw, c.ih);
            let cy = y + c.ih + 3.6;
            font("normal", 7.2); color(MUTED); doc.text(c.ql, x, cy); cy += c.ql.length * lh(7.2);
            if (c.note.length) { font("normal", 8.8); color(INK); doc.text(c.note, x, cy + 0.6); }
          });
          y += rh(r);
        });
        y += 1;
      });
    }

    if (FG) {
      /* ---------- Freigabe-PDF: Bestätigung des Auftraggebers, möglichst auf einer Seite ---------- */
      const punkteH = [...fg.punkte, ...vertragPunkte].reduce((s, x) => s + wrap(x.text, CW - 8, "normal", 10).length * lh(10) + 1.7, 0);
      const block = 12 + 8.6 + lh(10) * 2 + punkteH + 14 + (frei ? 36 : 42);
      if (block <= BOTTOM - TOP - 2) need(block);
      section("Bestätigung des Auftraggebers", 40);
      paragraph(frei ? "Der Auftraggeber hat vor Beginn der Arbeiten die Fotos, Kennzeichnungen und Preise in diesem Blatt freigegeben und bestätigt:" : "Mit seiner Zustimmung gibt der Auftraggeber die Fotos, Kennzeichnungen und Preise in diesem Blatt frei und bestätigt:");
      haken(fg.punkte, { papier: !frei });
      haken(vertragPunkte, { papier: !frei });
      if (frei) {
        if (fg.werbung) paragraph(werbeSatz, 8.8, MUTED);
        fgBestaetigt();
      } else {
        const ls = wrap("Freiwillig: Einverstanden, dass Vorher-Nachher-Fotos ohne Namen und Adresse für Werbung der Firma gezeigt werden.", CW - 8, "normal", 9);
        need(ls.length * lh(9) + 2);
        kaestchen(M, y, false); font("normal", 9); color(MUTED); doc.text(ls, M + 6.5, y); y += ls.length * lh(9) + 4;
        need(34);
        const lw = (CW - 12) / 2;
        y += 14;
        draw(INK); doc.setLineWidth(0.3); doc.line(M, y, M + lw, y); doc.line(M + lw + 12, y, W - M, y);
        font("normal", 7.8); color(MUTED);
        doc.text("Ort, Datum", M, y + 4);
        doc.text(T(`Unterschrift Auftraggeber${fg.name || p.kunde.name ? `: ${fg.name || p.kunde.name}` : ""}`), M + lw + 12, y + 4);
        y += 10;
        paragraph("Oder einfach auf unsere Nachricht mit »Einverstanden« antworten.", 9, INK, "bold");
      }
      aufgehoben();
    } else {
      /* ---------- Bestätigung und Unterschriften: möglichst zusammen auf einer Seite ---------- */
      const sw = (CW - 12) / 2, sh = 24;
      const anm = (p.anmerkungen || "").trim();
      const funde = fu.length && uebergeben ? `Die Fundstücke ${fu.map((f) => nr.get(f.id)).join(", ")} wurden dem Auftraggeber übergeben.` : "";
      const werbung = p.werbung && !u.kundeAbwesend ? werbeSatz : "";
      const abnahme = u.kundeAbwesend ? "" : p.abnahme === "ok" ? "Abnahme: Der Auftraggeber hat die Arbeit ohne Beanstandung abgenommen."
        : p.abnahme === "maengel" ? "Abnahme unter Vorbehalt: Der Auftraggeber hat die unten aufgeführten Mängel beanstandet." : "";
      const block = 4 + 8.6 + 12 + wrap(p.bestaetigung, CW, "normal", 10).length * lh(10) + 1.5 + (abnahme ? wrap(abnahme, CW, "bold", 10).length * lh(10) + 1.5 : 0)
        + (funde ? wrap(funde, CW, "normal", 10).length * lh(10) + 1.5 : 0) + (werbung ? wrap(werbung, CW, "normal", 8.8).length * lh(8.8) + 1.5 : 0)
        + (anm ? lh(9) + 0.5 + wrap(anm, CW, "normal", 10).length * lh(10) + 1.5 : 0) + 3 + sh + 14;
      if (block <= BOTTOM - TOP - 2) need(block);
      section("Bestätigung", 50);
      paragraph(p.bestaetigung);
      if (abnahme) paragraph(abnahme, 10, p.abnahme === "maengel" ? ORANGE : INK, "bold");
      if (funde) paragraph(funde);
      if (werbung) paragraph(werbung, 8.8, MUTED);
      if (anm) {
        need(12); font("bold", 9); color(INK); doc.text(T(p.abnahme === "maengel" && !u.kundeAbwesend ? "Mängel laut Auftraggeber" : "Anmerkungen des Auftraggebers"), M, y); y += lh(9) + 0.5;
        paragraph(p.anmerkungen, 10);
      }
      need(sh + 20);
      y += 3;
      const sigBox = (x, rolle, s, ersatz) => {
        if (s && s.png) {
          try {
            const ip = doc.getImageProperties(s.png);
            const k = Math.min(sw / ip.width, (sh - 2) / ip.height);
            doc.addImage(s.png, "PNG", x, y + sh - ip.height * k, ip.width * k, ip.height * k, `sig-${rolle}`);
          } catch (e) { /* ohne Bild */ }
        } else if (ersatz) {
          font("normal", 9); color(MUTED); doc.text(wrap(ersatz, sw, "normal", 9), x, y + 8);
        }
        draw(INK); doc.setLineWidth(0.3); doc.line(x, y + sh + 1, x + sw, y + sh + 1);
        font("bold", 9); color(INK); doc.text(T(`${rolle}${s && s.name ? ": " + s.name : ""}`), x, y + sh + 5.5);
        font("normal", 7.8); color(MUTED);
        if (s && s.zeit) doc.text(T(`unterschrieben am ${fmtDT(s.zeit)}`), x, y + sh + 9.5);
      };
      sigBox(M, "Auftraggeber", u.kundeAbwesend ? null : u.kunde, u.kundeAbwesend ? `Auftraggeber war nicht anwesend. Grund: ${u.abwesendGrund || "-"}` : "");
      sigBox(M + sw + 12, "Mitarbeiter", u.mitarbeiter, "");
      y += sh + 14;

      /* Bitte um eine Bewertung mit anklickbarem Link */
      const link = P.bewertungsLink(einst.bewertung);
      if (link && p.status === "abgeschlossen") {
        const hh = 14;
        need(hh + 4);
        fill(TINT); doc.roundedRect(M, y, CW, hh, 2, 2, "F");
        fill(BASIS); doc.rect(M, y, 1.3, hh, "F");
        font("bold", 9.5); color(INK); doc.text(T("Waren Sie zufrieden? Über eine kurze Bewertung freuen wir uns sehr."), M + 5, y + 5.6);
        font("normal", 8.6);
        let zeige = T(link);
        while (zeige.length > 12 && doc.getTextWidth(zeige) > CW - 10) zeige = zeige.slice(0, -4) + "...";
        color(ACC); doc.textWithLink(zeige, M + 5, y + 10.4, { url: link });
        y += hh + 6;
      }

      if (p.nachtraege && p.nachtraege.length) {
        section("Nachträge nach dem Abschluss");
        p.nachtraege.forEach((nt) => {
          need(10); font("bold", 8.5); color(MUTED); doc.text(T(`${fmtDT(nt.zeit)}${nt.von ? "  ·  " + nt.von : ""}`), M, y); y += lh(8.5) + 0.3;
          paragraph(nt.text);
        });
      }
    }

    /* ---------- Anlagen: Auftragsbedingungen, Widerrufsbelehrung, Muster-Widerrufsformular ---------- */
    const bloecke = (list) => list.forEach(([art, text]) => {
      if (art === "titel") { need(16); font("bold", 13); color(INK); doc.text(T(text), M, y); y += lh(13) + 2.5; }
      else if (art === "kopf") { need(14); y += 1.5; font("bold", 10.5); color(INK); doc.text(T(text), M, y); y += lh(10.5) + 0.8; }
      else if (art === "zeile") { need(10); y += 5.5; draw(MUTED); doc.setLineWidth(0.25); doc.line(M, y, W - M, y); y += 5; }
      else if (art === "klein") paragraph(text, 8.3, MUTED);
      else paragraph(text, 9.8);
    });
    const anlagen = [agbText && "agb", mitWiderruf && "widerruf"].filter(Boolean);
    anlagen.forEach((a, i) => {
      doc.addPage(); y = TOP + 2;
      const nrA = anlagen.length > 1 ? `Anlage ${i + 1}` : "Anlage";
      if (a === "agb") {
        section(`${nrA}: Auftragsbedingungen`, 20, vertragFrei ? `bestätigt am ${fmtDT(fg.zeit)}` : "");
        const zeilen = String(agbText).replace(/\r/g, "").split("\n");
        let erste = true;
        zeilen.forEach((z) => {
          const t = z.trim();
          if (!t) { y += 1.2; return; }
          if (erste && t.length < 90) { need(14); font("bold", 12); color(INK); doc.text(wrap(t, CW, "bold", 12), M, y); y += wrap(t, CW, "bold", 12).length * lh(12) + 2; }
          else if (/^(\d{1,2}\.|§\s*\d+)\s*\S/.test(t) && t.length < 70) { need(12); y += 0.6; font("bold", 9.2); color(INK); doc.text(T(t), M, y); y += lh(9.2) + 0.2; }
          else { const ls = wrap(t, CW, "normal", 8.8); ls.forEach((l) => { need(lh(8.8)); font("normal", 8.8); color(INK); doc.text(l, M, y); y += lh(8.8); }); y += 0.8; }
          erste = false;
        });
      } else {
        section(`${nrA}: Widerrufsrecht für Privatkunden`, 20);
        bloecke(P.widerrufsBelehrung(firmaV));
        doc.addPage(); y = TOP + 2;
        bloecke(P.widerrufsFormular(firmaV));
      }
    });

    /* ---------- Kopf ab Seite 2, Fußzeile, Wasserzeichen der Testversion ---------- */
    const seiten = doc.getNumberOfPages();
    const fuss = FG ? `Nr. ${p.nr}  ·  ${frei ? `Freigabe-Code ${fg.code}` : "Entwurf zur Freigabe"}` : `Nr. ${p.nr}${p.pruefcode ? `  ·  Prüfcode ${p.pruefcode}` : "  ·  Entwurf"}`;
    for (let i = 1; i <= seiten; i++) {
      doc.setPage(i);
      if (i > 1) {
        font("bold", 7.8); color(INK); doc.text(T(einst.firma || ""), M, 11.5);
        font("normal", 7.8); color(MUTED); doc.text(T(`${titelText}  ·  ${p.nr}`), W - M, 11.5, { align: "right" });
        fill(BASIS); doc.rect(M, 13.6, CW, 0.6, "F");
      }
      if (!lizenziert) {
        doc.saveGraphicsState();
        doc.setGState(new doc.GState({ opacity: 0.11 }));
        font("bold", 70); color(RED);
        const tw = doc.getTextWidth("TESTVERSION"), a = (35 * Math.PI) / 180;
        doc.text("TESTVERSION", 105 - (Math.cos(a) * tw) / 2, 160 + (Math.sin(a) * tw) / 2, { angle: 35 });
        doc.restoreGraphicsState();
      }
      draw(LINE); doc.setLineWidth(0.25); doc.line(M, H - 14, W - M, H - 14);
      font("normal", 7.5); color(MUTED);
      doc.text(T(fuss), M, H - 10);
      doc.text(`Seite ${i} von ${seiten}`, W - M, H - 10, { align: "right" });
      if (lizenziert) { color(MUTED); doc.text(T("Erstellt mit FotoNachweis"), 105, H - 6.5, { align: "center" }); }
      else { font("bold", 7.5); color(RED); doc.text(T("Testversion von FotoNachweis, nicht lizenziert"), 105, H - 6.5, { align: "center" }); }
    }
    return doc.output("blob");
  }

  return { build, GREEN, STANDARD_FARBE, hexRgb, lesbar };
})();
