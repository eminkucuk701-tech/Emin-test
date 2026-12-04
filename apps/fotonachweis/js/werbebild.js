/* FotoNachweis – Vorher-Nachher-Bild für Werbung (1080 × 1350, Hochformat 4:5 für Instagram, Facebook und Google).
   Oben Vorher, unten Nachher, darunter ein Band in der Firmenfarbe mit Logo, Name und Kontakt.
   Wird nur angeboten, wenn der Auftraggeber eingewilligt hat. */
FN.werbebild = (() => {
  const BREITE = 1080, HOEHE = 1350, BAND = 150, FUGE = 8;
  const TITEL = '"Archivo", "Arial Narrow", "Helvetica Neue", Arial, sans-serif';
  const TEXT = '"IBM Plex Sans", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

  const laden = (src) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error("Bild fehlt")); im.src = src; });
  async function bildVon(blob) {
    const url = URL.createObjectURL(blob);
    try { return await laden(url); } finally { setTimeout(() => URL.revokeObjectURL(url), 1000); }
  }
  /* Füllt die Fläche, schneidet mittig zu */
  function cover(ctx, img, x, y, w, h) {
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    const s = Math.max(w / iw, h / ih), sw = w / s, sh = h / s;
    ctx.drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, x, y, w, h);
  }
  function rund(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function plakette(ctx, text, x, y, bg, fg) {
    ctx.font = `800 34px ${TITEL}`;
    const w = ctx.measureText(text).width + 44;
    ctx.fillStyle = bg; rund(ctx, x, y, w, 60, 30); ctx.fill();
    ctx.fillStyle = fg; ctx.textBaseline = "middle"; ctx.fillText(text, x + 22, y + 32);
  }
  /* Text kürzen, bis er passt */
  function passt(ctx, text, max) {
    let t = text;
    while (t.length > 3 && ctx.measureText(t).width > max) t = t.slice(0, -2);
    return t === text ? t : t.trimEnd() + "…";
  }

  async function erstellen({ vorher, nachher, einst }) {
    try { await Promise.all([document.fonts.load(`800 34px ${TITEL}`), document.fonts.load(`600 28px ${TEXT}`)]); } catch (e) { /* Ersatzschrift */ }
    const [a, b] = await Promise.all([bildVon(vorher), bildVon(nachher)]);
    const c = document.createElement("canvas");
    c.width = BREITE; c.height = HOEHE;
    const ctx = c.getContext("2d");
    const halb = (HOEHE - BAND - FUGE) / 2;
    ctx.fillStyle = "#FFFFFF"; ctx.fillRect(0, 0, BREITE, HOEHE);
    cover(ctx, a, 0, 0, BREITE, halb);
    cover(ctx, b, 0, halb + FUGE, BREITE, halb);

    const basis = FN.pdf.hexRgb(einst.farbe) || FN.pdf.hexRgb(FN.pdf.STANDARD_FARBE);
    const farbe = `rgb(${basis.join(",")})`;
    const lum = (0.2126 * basis[0] + 0.7152 * basis[1] + 0.0722 * basis[2]) / 255;
    const schrift = lum > 0.6 ? "#17222C" : "#FFFFFF";
    plakette(ctx, "VORHER", 36, 36, "rgba(14, 20, 24, .82)", "#FFFFFF");
    plakette(ctx, "NACHHER", 36, halb + FUGE + 36, farbe, schrift);

    /* Band unten: Logo, Firmenname, Kontakt */
    const by = HOEHE - BAND;
    ctx.fillStyle = farbe; ctx.fillRect(0, by, BREITE, BAND);
    let x = 44;
    if (einst.logo) {
      try {
        const logo = await laden(einst.logo);
        const lw = logo.naturalWidth || logo.width, lh = logo.naturalHeight || logo.height;
        const s = Math.min(230 / lw, 86 / lh), w = lw * s, h = lh * s;
        ctx.fillStyle = "#FFFFFF"; rund(ctx, x, by + (BAND - h) / 2 - 14, w + 28, h + 28, 16); ctx.fill();
        ctx.drawImage(logo, x + 14, by + (BAND - h) / 2, w, h);
        x += w + 28 + 32;
      } catch (e) { /* ohne Logo */ }
    }
    const max = BREITE - x - 44;
    ctx.fillStyle = schrift; ctx.textBaseline = "alphabetic";
    /* Langer Firmenname: erst kleiner schreiben, erst dann kürzen */
    const firma = einst.firma || "Vorher – Nachher";
    let groesse = 46;
    do { ctx.font = `800 ${groesse}px ${TITEL}`; } while (ctx.measureText(firma).width > max && (groesse -= 2) >= 34);
    const kontakt = [einst.telefon, einst.web || einst.ort].filter(Boolean).join("  ·  ");
    ctx.fillText(passt(ctx, firma, max), x, by + (kontakt ? 66 : 90));
    if (kontakt) {
      ctx.globalAlpha = 0.86; ctx.font = `500 30px ${TEXT}`;
      ctx.fillText(passt(ctx, kontakt, max), x, by + 112);
      ctx.globalAlpha = 1;
    }
    return new Promise((res, rej) => c.toBlob((blob) => (blob ? res(blob) : rej(new Error("Bild konnte nicht erstellt werden."))), "image/jpeg", 0.9));
  }

  /* Beweisfoto für die Antwort auf eine Beschwerde: das Foto aus dem Protokoll, oben Art, Nummer, Raum und Uhrzeit,
     unten die Belege (Freigabe-Code, Protokoll, Prüfcode) in einem Band in der Firmenfarbe */
  async function beweis({ foto, kopf, zeilen = [], einst = {} }) {
    try { await Promise.all([document.fonts.load(`800 34px ${TITEL}`), document.fonts.load(`600 28px ${TEXT}`)]); } catch (e) { /* Ersatzschrift */ }
    const img = await bildVon(foto);
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    const W = Math.max(960, Math.min(1600, iw)), H = Math.round((ih * W) / iw);
    const fs = Math.round(W / 40), rand = Math.round(fs * 1.1), zh = Math.round(fs * 1.5);
    const KOPF = Math.round(fs * 2.4);
    const firma = [einst.firma, einst.telefon].filter(Boolean).join("  ·  ");
    const c = document.createElement("canvas");
    const ctx = c.getContext("2d");
    /* Belege nie abschneiden: lange Zeilen umbrechen, damit Codes vollständig lesbar bleiben */
    ctx.font = `600 ${Math.round(fs * 0.86)}px ${TEXT}`;
    const umbrochen = [];
    for (const z of zeilen) {
      let zeile = "";
      for (const wort of String(z).split(" ")) {
        const probe = zeile ? `${zeile} ${wort}` : wort;
        if (zeile && ctx.measureText(probe).width > W - 2 * rand) { umbrochen.push(zeile); zeile = wort; } else zeile = probe;
      }
      if (zeile) umbrochen.push(zeile);
    }
    const FUSS = rand * 2 + umbrochen.length * zh + (firma ? Math.round(zh * 1.15) : 0);
    c.width = W; c.height = KOPF + H + FUSS;
    ctx.fillStyle = "#0E1418"; ctx.fillRect(0, 0, W, KOPF);
    ctx.drawImage(img, 0, KOPF, W, H);
    ctx.fillStyle = "#FFFFFF"; ctx.textBaseline = "middle"; ctx.font = `800 ${fs}px ${TITEL}`;
    ctx.fillText(passt(ctx, kopf, W - 2 * rand), rand, KOPF / 2 + 1);

    const basis = FN.pdf.hexRgb(einst.farbe) || FN.pdf.hexRgb(FN.pdf.STANDARD_FARBE);
    const lum = (0.2126 * basis[0] + 0.7152 * basis[1] + 0.0722 * basis[2]) / 255;
    const y0 = KOPF + H;
    ctx.fillStyle = `rgb(${basis.join(",")})`; ctx.fillRect(0, y0, W, FUSS);
    ctx.fillStyle = lum > 0.6 ? "#17222C" : "#FFFFFF"; ctx.textBaseline = "alphabetic";
    let y = y0 + rand + Math.round(zh * 0.72);
    ctx.font = `600 ${Math.round(fs * 0.86)}px ${TEXT}`;
    for (const z of umbrochen) { ctx.fillText(passt(ctx, z, W - 2 * rand), rand, y); y += zh; }
    if (firma) { ctx.globalAlpha = 0.85; ctx.font = `800 ${Math.round(fs * 0.86)}px ${TITEL}`; ctx.fillText(passt(ctx, firma, W - 2 * rand), rand, y + Math.round(zh * 0.15)); ctx.globalAlpha = 1; }
    return new Promise((res, rej) => c.toBlob((blob) => (blob ? res(blob) : rej(new Error("Bild konnte nicht erstellt werden."))), "image/jpeg", 0.9));
  }

  return { erstellen, beweis, BREITE, HOEHE };
})();
