/* FotoNachweis – erzeugt das PDF-Protokoll (A4) mit jsPDF */
FN.pdf = (() => {
  const { pdfText: T, fmtDT, fmtDay } = FN.util;
  const INK = [22, 33, 43], MUTED = [86, 99, 111], LINE = [206, 213, 219], ACCENT = [35, 70, 168], RED = [192, 38, 27], GREEN = [21, 127, 75];
  const QUELLE = { kamera: "Aufnahmezeit laut Foto", app: "in der App aufgenommen", datei: "Dateidatum" };

  /* p: Protokoll, einst: Firmendaten, tpl: Vorlage, fotos: [{...meta, data: dataURL}], lizenziert: bool */
  function build({ p, einst, tpl, fotos, lizenziert }) {
    if (!window.jspdf || !window.jspdf.jsPDF) throw new Error("Die PDF-Funktion ist noch nicht geladen. Bitte einen Moment warten und erneut versuchen.");
    const doc = new window.jspdf.jsPDF({ unit: "mm", format: "a4", compress: true });
    doc.setLineHeightFactor(1.3);
    doc.setProperties({ title: T(`${tpl.titel} ${p.nr}`), subject: T(p.kunde.name), creator: "FotoNachweis", author: T(einst.firma || "") });
    const W = 210, H = 297, M = 16, CW = W - 2 * M, BOTTOM = H - 20;
    let y = M;
    const color = (c) => doc.setTextColor(c[0], c[1], c[2]);
    const draw = (c) => doc.setDrawColor(c[0], c[1], c[2]);
    const font = (style, size) => { doc.setFont("helvetica", style); doc.setFontSize(size); };
    const lh = (size) => size * 0.3528 * 1.3;
    const wrap = (txt, width, style, size) => { font(style, size); return doc.splitTextToSize(T(txt), width); };
    const need = (h) => { if (y + h > BOTTOM) { doc.addPage(); y = M + 2; } };

    /* Kopf: Logo links, Firma rechts */
    let logoBottom = y;
    if (einst.logo) {
      try {
        const pr = doc.getImageProperties(einst.logo);
        const s = Math.min(46 / pr.width, 20 / pr.height);
        doc.addImage(einst.logo, pr.fileType, M, y, pr.width * s, pr.height * s, "logo");
        logoBottom = y + pr.height * s;
      } catch (e) { /* Logo unlesbar: weglassen */ }
    }
    font("bold", 11); color(INK);
    let fy = y + 4;
    doc.text(T(einst.firma || "Firmenname fehlt (Einstellungen)"), W - M, fy, { align: "right" });
    font("normal", 8.5); color(MUTED);
    const kontakt = [einst.strasse, einst.ort, [einst.telefon && `Tel. ${einst.telefon}`, einst.email].filter(Boolean).join("  ·  "), einst.web].filter(Boolean);
    kontakt.forEach((l) => { fy += 4; doc.text(T(l), W - M, fy, { align: "right" }); });
    y = Math.max(logoBottom, fy) + 5;
    draw(ACCENT); doc.setLineWidth(0.7); doc.line(M, y, W - M, y);
    y += 9;

    /* Titel */
    font("bold", 16); color(INK);
    const titel = wrap(tpl.titel, CW - 50, "bold", 16);
    doc.text(titel, M, y);
    font("bold", 10.5); color(ACCENT); doc.text(T(`Nr. ${p.nr}`), W - M, y, { align: "right" });
    y += (titel.length - 1) * lh(16) + 5.5;
    font("normal", 9); color(MUTED);
    doc.text(T(p.abgeschlossen ? `Abgeschlossen am ${fmtDT(p.abgeschlossen)}` : "Entwurf, noch nicht unterschrieben"), M, y);
    y += 9;

    /* Angaben in zwei Spalten */
    const infos = [
      ["Auftraggeber", [p.kunde.name, p.kunde.telefon, p.kunde.email].filter(Boolean).join("\n")],
      ["Einsatzort", p.ort],
      ["Auftrag", p.auftrag],
      ["Datum des Einsatzes", fmtDay(p.datum)],
      ["Mitarbeiter", p.mitarbeiter],
      ...tpl.felder.map((f) => [f.label, p.felder && p.felder[f.key]]),
    ].filter(([, v]) => v && String(v).trim());
    const colW = (CW - 10) / 2;
    for (let i = 0; i < infos.length; i += 2) {
      const row = infos.slice(i, i + 2).map(([k, v]) => ({ k, v: wrap(v, colW, "normal", 10) }));
      const hh = 4.6 + Math.max(...row.map((r) => r.v.length)) * lh(10) + 2.5;
      need(hh);
      row.forEach((r, j) => {
        const x = M + j * (colW + 10);
        font("bold", 7.2); color(MUTED); doc.text(T(r.k.toUpperCase()), x, y);
        font("normal", 10); color(INK); doc.text(r.v, x, y + 4.8);
      });
      y += hh;
    }

    const section = (title, minNext = 14) => {
      need(11 + minNext);
      y += 4;
      font("bold", 11.5); color(ACCENT); doc.text(T(title), M, y);
      draw(LINE); doc.setLineWidth(0.25); doc.line(M, y + 2.2, W - M, y + 2.2);
      y += 8.5;
    };
    const paragraph = (txt, size = 10, c = INK, style = "normal") => {
      const ls = wrap(txt, CW, style, size);
      ls.forEach((l) => { need(lh(size)); font(style, size); color(c); doc.text(l, M, y); y += lh(size); });
      y += 1.5;
    };
    const table = (head, rows, widths) => {
      need(9 + Math.min(rows.length, 3) * 7);
      font("bold", 7.2); color(MUTED);
      let x = M; head.forEach((h, i) => { doc.text(T(h.toUpperCase()), x, y); x += widths[i]; });
      const tw = widths.reduce((a, b) => a + b, 0);
      y += 2; draw(LINE); doc.setLineWidth(0.25); doc.line(M, y, M + tw, y); y += 5;
      rows.forEach((r) => {
        need(7);
        font("normal", 10); color(INK);
        x = M; r.forEach((c, i) => { doc.text(T(c || "-"), x, y); x += widths[i]; });
        y += 2.2; doc.line(M, y, M + tw, y); y += 5;
      });
      y += 1;
    };

    /* Prüfliste */
    if (p.pruefliste.length) {
      section("Prüfliste");
      p.pruefliste.forEach((it) => {
        const ls = wrap(it.text + (it.ok ? "" : "  (offen)"), CW - 8, "normal", 10);
        need(ls.length * lh(10) + 1.5);
        draw(it.ok ? ACCENT : MUTED); doc.setLineWidth(0.35); doc.rect(M, y - 3.3, 3.8, 3.8);
        if (it.ok) {
          draw(ACCENT); doc.setLineWidth(0.7);
          doc.line(M + 0.8, y - 1.5, M + 1.7, y - 0.4); doc.line(M + 1.7, y - 0.4, M + 3.2, y - 2.8);
        }
        font("normal", 10); color(it.ok ? INK : MUTED); doc.text(ls, M + 6.5, y);
        y += ls.length * lh(10) + 1.6;
      });
    }

    const zaehler = p.zaehler.filter((z) => (z.nummer || z.stand || "").trim());
    if (zaehler.length) { section("Zählerstände"); table(["Zähler", "Zählernummer", "Stand"], zaehler.map((z) => [z.art, z.nummer, z.stand]), [50, 70, 58]); }
    const schl = p.schluessel.filter((s) => String(s.anzahl || "").trim());
    if (schl.length) { section("Schlüssel"); table(["Schlüssel", "Anzahl"], schl.map((s) => [s.art, String(s.anzahl)]), [120, 58]); }
    if ((p.notizen || "").trim()) { section("Notizen"); paragraph(p.notizen); }

    /* Fotos: zwei pro Reihe */
    const fotoBlock = (title, list, kurz) => {
      if (!list.length) return;
      section(title, 60);
      const gap = 7, cw = (CW - gap) / 2, maxH = 66;
      for (let i = 0; i < list.length; i += 2) {
        const pair = list.slice(i, i + 2).map((f, j) => {
          const s = Math.min(cw / f.w, maxH / f.h);
          const cap = wrap(`${kurz}${i + j + 1}  ·  ${fmtDT(f.zeit)}  ·  ${QUELLE[f.quelle] || ""}${f.markiert ? "  ·  markiert" : ""}`, cw, "normal", 7.8);
          const note = (f.notiz || "").trim() ? wrap(f.notiz, cw, "normal", 9) : [];
          return { f, iw: f.w * s, ih: f.h * s, cap, note };
        });
        const hh = Math.max(...pair.map((q) => q.ih + 4 + q.cap.length * lh(7.8) + (q.note.length ? q.note.length * lh(9) + 0.5 : 0))) + 5;
        need(hh);
        pair.forEach((q, j) => {
          const x = M + j * (cw + gap);
          try { doc.addImage(q.f.data, "JPEG", x, y, q.iw, q.ih, `foto-${q.f.id}`, "NONE"); }
          catch (e) { draw(LINE); doc.rect(x, y, q.iw, q.ih); }
          draw(LINE); doc.setLineWidth(0.2); doc.rect(x, y, q.iw, q.ih);
          let cy = y + q.ih + 4;
          font("bold", 7.8); color(q.f.markiert ? RED : MUTED); doc.text(q.cap, x, cy); cy += q.cap.length * lh(7.8);
          if (q.note.length) { font("normal", 9); color(INK); doc.text(q.note, x, cy + 0.5); }
        });
        y += hh;
      }
    };
    fotoBlock("Fotos vor Beginn", fotos.filter((f) => f.phase === "vorher"), "V");
    fotoBlock("Fotos nach Abschluss", fotos.filter((f) => f.phase === "nachher"), "N");

    /* Bestätigung und Unterschriften: möglichst zusammen auf einer Seite, damit klar ist, was unterschrieben wurde */
    const u = p.unterschriften;
    const sw = (CW - 12) / 2, sh = 24;
    const anm = (p.anmerkungen || "").trim();
    const block = 4 + 8.5 + 11 + wrap(p.bestaetigung, CW, "normal", 10).length * lh(10) + 1.5
      + (anm ? lh(9) + 0.5 + wrap(anm, CW, "normal", 10).length * lh(10) + 1.5 : 0) + 3 + sh + 14;
    if (block <= BOTTOM - M - 2) need(block);
    section("Bestätigung", 50);
    paragraph(p.bestaetigung);
    if (anm) {
      need(12); font("bold", 9); color(INK); doc.text(T("Anmerkungen des Auftraggebers"), M, y); y += lh(9) + 0.5;
      paragraph(p.anmerkungen, 10);
    }
    need(sh + 20);
    y += 3;
    const sigBox = (x, rolle, s, ersatz) => {
      if (s && s.png) {
        try {
          const pr = doc.getImageProperties(s.png);
          const k = Math.min(sw / pr.width, (sh - 2) / pr.height);
          doc.addImage(s.png, "PNG", x, y + sh - pr.height * k, pr.width * k, pr.height * k, `sig-${rolle}`);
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

    if (p.nachtraege && p.nachtraege.length) {
      section("Nachträge nach dem Abschluss");
      p.nachtraege.forEach((n) => {
        need(10); font("bold", 8.5); color(MUTED); doc.text(T(`${fmtDT(n.zeit)}${n.von ? "  ·  " + n.von : ""}`), M, y); y += lh(8.5) + 0.3;
        paragraph(n.text);
      });
    }

    /* Fußzeile, Wasserzeichen der Testversion */
    const n = doc.getNumberOfPages();
    for (let i = 1; i <= n; i++) {
      doc.setPage(i);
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
      doc.text(T(`Nr. ${p.nr}${p.pruefcode ? `  ·  Prüfcode ${p.pruefcode}` : "  ·  Entwurf"}`), M, H - 10);
      doc.text(`Seite ${i} von ${n}`, W - M, H - 10, { align: "right" });
      if (lizenziert) { color(MUTED); doc.text(T("Erstellt mit FotoNachweis"), 105, H - 6.5, { align: "center" }); }
      else { font("bold", 7.5); color(RED); doc.text(T("Testversion von FotoNachweis, nicht lizenziert"), 105, H - 6.5, { align: "center" }); }
    }
    return doc.output("blob");
  }

  return { build, GREEN };
})();
