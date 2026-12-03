/* FotoNachweis – erzeugt das PDF-Protokoll (A4) mit jsPDF.
   Aufbau: Kopf mit Logo und Firmenfarbe, »Auf einen Blick«, Angaben, Prüfliste, Zähler, Schlüssel,
   Schäden, Fotodokumentation nach Räumen (Vorher | Nachher nebeneinander, Zeitstempel im Bild),
   Bestätigung mit Unterschriften, Nachträge. */
FN.pdf = (() => {
  const { pdfText: T, fmtDT, fmtDay, fmtDate, fmtTime } = FN.util;
  const P = FN.protokoll;
  const INK = [22, 33, 43], MUTED = [86, 99, 111], LINE = [214, 220, 226], SOFT = [243, 245, 247], RED = [192, 38, 27], GREEN = [21, 127, 75], WHITE = [255, 255, 255];
  const QUELLE = { kamera: "Aufnahmezeit laut Foto", app: "in der App aufgenommen", datei: "Zeit laut Dateidatum" };
  const STANDARD_FARBE = "#2346A8";

  const hexRgb = (h) => { const m = /^#?([0-9a-f]{6})$/i.exec(String(h || "").trim()); if (!m) return null; const n = parseInt(m[1], 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  /* Firmenfarbe für Schrift und Linien: so weit abdunkeln, bis sie auf Weiß gut lesbar ist (Kontrast 4,5) */
  function lesbar(c) { let x = c; for (let i = 0; i < 24 && 1.05 / (lum(x) + 0.05) < 4.5; i++) x = mix(x, [0, 0, 0], 0.12); return x; }

  /* p: Protokoll, einst: Firmendaten, tpl: Vorlage, fotos: [{...meta, data: dataURL}], lizenziert: bool */
  function build({ p, einst, tpl, fotos, lizenziert }) {
    if (!window.jspdf || !window.jspdf.jsPDF) { const e = new Error("jsPDF fehlt"); e.name = "PdfNichtGeladen"; throw e; }
    P.normalize(p);
    const doc = new window.jspdf.jsPDF({ unit: "mm", format: "a4", compress: true });
    doc.setLineHeightFactor(1.3);
    doc.setProperties({ title: T(`${tpl.titel} ${p.nr}`), subject: T(p.kunde.name), creator: "FotoNachweis", author: T(einst.firma || "") });
    const W = 210, H = 297, M = 16, CW = W - 2 * M, TOP = 21, BOTTOM = H - 20;
    const BASIS = hexRgb(einst.farbe) || hexRgb(STANDARD_FARBE);
    const ACC = lesbar(BASIS), TINT = mix(BASIS, WHITE, 0.92), TINT_LINE = mix(BASIS, WHITE, 0.7);
    const daten = new Map(fotos.map((f) => [f.id, f]));
    const nr = P.labels(p);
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
    const titel = wrap(tpl.titel, CW - 58, "bold", 17);
    font("bold", 17); color(INK); doc.text(titel, M, y);
    font("bold", 6.8); color(MUTED); doc.text("PROTOKOLL-NR.", W - M, y - 5, { align: "right" });
    font("bold", 11.5); color(ACC); doc.text(T(p.nr), W - M, y + 0.4, { align: "right" });
    y += (titel.length - 1) * lh(17) + 6;
    const unter = wrap([p.kunde.name, p.ort].filter((x) => x && x.trim()).join("  ·  "), CW, "normal", 10);
    if (unter.length && unter[0]) { font("normal", 10); color(MUTED); doc.text(unter, M, y); y += unter.length * lh(10); }
    font("normal", 8.5); color(MUTED);
    const stand = p.abgeschlossen ? `Abgeschlossen am ${fmtDT(p.abgeschlossen)}` : "Entwurf, noch nicht abgeschlossen";
    doc.text(T(stand), M, y + 1);
    if (p.pruefcode) {
      const sw = doc.getTextWidth(T(stand + "   ·   "));
      font("bold", 8.5); color(INK); doc.text(T(`Prüfcode ${p.pruefcode}`), M + sw, y + 1);
      font("normal", 8.5); color(MUTED); doc.text(T("   ·   "), M + doc.getTextWidth(T(stand)), y + 1);
    }
    y += 7;

    /* ---------- Auf einen Blick ---------- */
    const v = p.fotos.filter((f) => f.phase === "vorher").length, n = p.fotos.length - v;
    const raeume = P.gruppen(p).filter((g) => g.vorher.length + g.nachher.length).length;
    const done = p.pruefliste.filter((x) => x.ok).length, sch = p.fotos.filter((f) => f.schaden).length, dauer = P.dauer(p);
    const kacheln = [
      [String(p.fotos.length), "Fotos", `${v} vorher · ${n} nachher`, ACC],
      [String(raeume), raeume === 1 ? "Raum / Bereich" : "Räume / Bereiche", "mit Fotos", ACC],
      p.pruefliste.length ? [`${done}/${p.pruefliste.length}`, "Prüfliste", done === p.pruefliste.length ? "vollständig" : `${p.pruefliste.length - done} offen`, done === p.pruefliste.length ? GREEN : ACC] : null,
      [String(sch), sch === 1 ? "Schaden" : "Schäden", sch ? "dokumentiert" : "keine festgestellt", sch ? RED : GREEN],
      dauer !== null ? [P.fmtDauer(dauer), "Arbeitszeit", `${p.zeiten.beginn} bis ${p.zeiten.ende} Uhr`, ACC] : null,
    ].filter(Boolean);
    const bh = 21, kw = CW / kacheln.length;
    fill(TINT); doc.roundedRect(M, y, CW, bh, 2.2, 2.2, "F");
    kacheln.forEach(([wert, label, sub, c], i) => {
      const x = M + i * kw + 5;
      if (i) { draw(TINT_LINE); doc.setLineWidth(0.25); doc.line(M + i * kw, y + 4, M + i * kw, y + bh - 4); }
      font("bold", 15); color(c); doc.text(T(wert), x, y + 9);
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
      ["Arbeitszeit", p.zeiten.beginn ? `${p.zeiten.beginn}${p.zeiten.ende ? ` bis ${p.zeiten.ende}` : ""} Uhr${dauer !== null ? ` (${P.fmtDauer(dauer)})` : ""}` : ""],
      ...tpl.felder.map((f) => [f.label, p.felder && p.felder[f.key]]),
    ].filter(([, val]) => val && String(val).trim());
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

    /* ---------- Prüfliste ---------- */
    if (p.pruefliste.length) {
      section("Prüfliste", 14, `${done} von ${p.pruefliste.length} erledigt`);
      p.pruefliste.forEach((it) => {
        const ls = wrap(it.text + (it.ok ? "" : "  (offen)"), CW - 8, "normal", 10);
        need(ls.length * lh(10) + 1.5);
        if (it.ok) { fill(ACC); doc.roundedRect(M, y - 3.4, 3.9, 3.9, 0.6, 0.6, "F"); draw(WHITE); doc.setLineWidth(0.6); doc.line(M + 0.85, y - 1.5, M + 1.7, y - 0.55); doc.line(M + 1.7, y - 0.55, M + 3.1, y - 2.6); }
        else { draw(MUTED); doc.setLineWidth(0.35); doc.roundedRect(M, y - 3.4, 3.9, 3.9, 0.6, 0.6, "S"); }
        font("normal", 10); color(it.ok ? INK : MUTED); doc.text(ls, M + 6.5, y);
        y += ls.length * lh(10) + 1.7;
      });
    }

    const zaehler = p.zaehler.filter((z) => (z.nummer || z.stand || "").trim());
    if (zaehler.length) { section("Zählerstände"); table(["Zähler", "Zählernummer", "Stand"], zaehler.map((z) => [z.art, z.nummer, z.stand]), [50, 70, 58]); }
    const schl = p.schluessel.filter((s) => String(s.anzahl || "").trim());
    if (schl.length) { section("Schlüssel"); table(["Schlüssel", "Anzahl"], schl.map((s) => [s.art, String(s.anzahl)]), [120, 58]); }
    if ((p.notizen || "").trim()) { section("Notizen"); paragraph(p.notizen); }

    /* Foto mit Zeitstempel-Leiste im Bild: Nummer, Datum und Uhrzeit, rot »SCHADEN« */
    const bild = (f, x, yy, w, h) => {
      const d = daten.get(f.id);
      fill(SOFT); doc.rect(x, yy, w, h, "F");
      try { if (d) doc.addImage(d.data, "JPEG", x, yy, w, h, `foto-${f.id}`, "NONE"); } catch (e) { /* Bild unlesbar: leere Fläche */ }
      const bar = 5.4;
      doc.saveGraphicsState();
      doc.setGState(new doc.GState({ opacity: 0.66 }));
      fill([10, 14, 18]); doc.rect(x, yy + h - bar, w, bar, "F");
      doc.restoreGraphicsState();
      font("bold", 7.2); color(WHITE);
      doc.text(T(`${nr.get(f.id) || ""}   ${fmtDate(f.zeit)}  ${fmtTime(f.zeit)} Uhr`), x + 2, yy + h - 1.75);
      if (f.schaden) {
        font("bold", 6.6); const tw = doc.getTextWidth("SCHADEN") + 3.6;
        fill(RED); doc.rect(x + w - tw - 1.2, yy + h - bar + 0.9, tw, bar - 1.8, "F");
        color(WHITE); doc.text("SCHADEN", x + w - tw / 2 - 1.2, yy + h - 1.75, { align: "center" });
      }
      draw(LINE); doc.setLineWidth(0.2); doc.rect(x, yy, w, h);
    };
    const passend = (f, w, hMax) => { const s = Math.min(w / (f.w || 4), hMax / (f.h || 3)); return { iw: (f.w || 4) * s, ih: (f.h || 3) * s }; };

    /* ---------- Schäden ---------- */
    const schaeden = P.schaeden(p);
    if (schaeden.length) {
      section("Festgestellte Schäden", 46, `${schaeden.length} ${schaeden.length === 1 ? "Eintrag" : "Einträge"}`);
      schaeden.forEach((f, i) => {
        const { iw, ih } = passend(f, 64, 48);
        const tx = M + 70, tw = CW - 70;
        const raum = P.raumName(p, f.raum) || "ohne Raum";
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

    /* ---------- Fotodokumentation nach Räumen ---------- */
    const gs = P.gruppen(p).filter((g) => g.vorher.length + g.nachher.length);
    if (gs.length) {
      section("Fotodokumentation", 80, "V = vor Beginn  ·  N = nach Abschluss");
      const gap = 6, cw = (CW - gap) / 2, hMax = 64;
      const zelle = (f) => {
        if (!f) return null;
        const { iw, ih } = passend(f, cw, hMax);
        const note = (f.notiz || "").trim() ? wrap(f.notiz, cw, "normal", 8.8) : [];
        const quelle = `${QUELLE[f.quelle] || ""}${f.markiert ? "  ·  rot markiert" : ""}`;
        return { f, iw, ih, note, quelle, h: ih + 3.6 + lh(7.2) + (note.length ? note.length * lh(8.8) + 0.6 : 0) };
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
            font("normal", 7.2); color(MUTED); doc.text(T(c.quelle), x, cy); cy += lh(7.2);
            if (c.note.length) { font("normal", 8.8); color(INK); doc.text(c.note, x, cy + 0.6); }
          });
          y += rh(r);
        });
        y += 1;
      });
    }

    /* ---------- Bestätigung und Unterschriften: möglichst zusammen auf einer Seite ---------- */
    const u = p.unterschriften;
    const sw = (CW - 12) / 2, sh = 24;
    const anm = (p.anmerkungen || "").trim();
    const block = 4 + 8.6 + 12 + wrap(p.bestaetigung, CW, "normal", 10).length * lh(10) + 1.5
      + (anm ? lh(9) + 0.5 + wrap(anm, CW, "normal", 10).length * lh(10) + 1.5 : 0) + 3 + sh + 14;
    if (block <= BOTTOM - TOP - 2) need(block);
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
      p.nachtraege.forEach((nt) => {
        need(10); font("bold", 8.5); color(MUTED); doc.text(T(`${fmtDT(nt.zeit)}${nt.von ? "  ·  " + nt.von : ""}`), M, y); y += lh(8.5) + 0.3;
        paragraph(nt.text);
      });
    }

    /* ---------- Kopf ab Seite 2, Fußzeile, Wasserzeichen der Testversion ---------- */
    const seiten = doc.getNumberOfPages();
    for (let i = 1; i <= seiten; i++) {
      doc.setPage(i);
      if (i > 1) {
        font("bold", 7.8); color(INK); doc.text(T(einst.firma || ""), M, 11.5);
        font("normal", 7.8); color(MUTED); doc.text(T(`${tpl.titel}  ·  ${p.nr}`), W - M, 11.5, { align: "right" });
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
      doc.text(T(`Nr. ${p.nr}${p.pruefcode ? `  ·  Prüfcode ${p.pruefcode}` : "  ·  Entwurf"}`), M, H - 10);
      doc.text(`Seite ${i} von ${seiten}`, W - M, H - 10, { align: "right" });
      if (lizenziert) { color(MUTED); doc.text(T("Erstellt mit FotoNachweis"), 105, H - 6.5, { align: "center" }); }
      else { font("bold", 7.5); color(RED); doc.text(T("Testversion von FotoNachweis, nicht lizenziert"), 105, H - 6.5, { align: "center" }); }
    }
    return doc.output("blob");
  }

  return { build, GREEN, STANDARD_FARBE, hexRgb, lesbar };
})();
