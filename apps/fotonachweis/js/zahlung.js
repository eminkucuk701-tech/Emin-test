/* FotoNachweis – Bezahlen vor der Abfahrt: GiroCode (EPC-QR-Code nach EPC069-12, Version 002, UTF-8) und IBAN-Prüfung.
   Der Kunde scannt den Code mit seiner Banking-App; Empfänger, IBAN, Betrag und Verwendungszweck sind dann ausgefüllt.
   QR-Erzeugung: js/vendor/qrcode.js (qrcode-generator, MIT-Lizenz). */
FN.zahlung = (() => {
  const P = FN.protokoll;
  const norm = (s) => String(s || "").replace(/\s+/g, "").toUpperCase();

  /* IBAN nach ISO 13616: Länderkürzel, Prüfziffer (Modulo 97), deutsche IBAN mit 22 Stellen */
  function ibanPruefen(s) {
    const iban = norm(s);
    if (!iban) return { ok: false, iban, fehler: "" };
    if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(iban)) return { ok: false, iban, fehler: "Eine IBAN beginnt mit dem Länderkürzel, zum Beispiel DE, gefolgt von Ziffern." };
    if (iban.startsWith("DE") && iban.length !== 22) return { ok: false, iban, fehler: `Eine deutsche IBAN hat 22 Stellen, hier sind es ${iban.length}.` };
    const zahl = (iban.slice(4) + iban.slice(0, 4)).replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) - 55));
    let rest = 0;
    for (const z of zahl) rest = (rest * 10 + Number(z)) % 97;
    if (rest !== 1) return { ok: false, iban, fehler: "Die IBAN hat einen Tippfehler: Die Prüfziffer stimmt nicht." };
    return { ok: true, iban, fehler: "" };
  }
  const ibanFormat = (s) => norm(s).replace(/(.{4})(?=.)/g, "$1 ");
  const einzeilig = (s, max) => String(s || "").replace(/\s+/g, " ").trim().slice(0, max);

  /* Inhalt des GiroCodes. Version 002: BIC darf im EWR leer bleiben. Betrag mit Punkt und zwei Nachkommastellen. */
  function epc({ name, iban, betrag, zweck }) {
    return ["BCD", "002", "1", "SCT", "", einzeilig(name, 70), norm(iban), `EUR${Number(betrag).toFixed(2)}`, "", "", einzeilig(zweck, 140)].join("\n");
  }

  /* Alles für den Code zu einem Protokoll, oder null: kein offener Betrag, keine gültige IBAN, GiroCode ausgeschaltet */
  function girocode(p, einst) {
    if (!einst || einst.girocode === false) return null;
    const pr = P.preis(p), ib = ibanPruefen(einst.iban);
    if (!ib.ok || pr.zahlen === null || pr.zahlen < 0.01 || pr.zahlen > 999999999.99) return null;
    const name = einzeilig(einst.kontoinhaber || einst.firma, 70);
    if (!name) return null;
    const zweck = einzeilig(`${p.nr} ${p.kunde && p.kunde.name ? p.kunde.name : ""}`, 140);
    return { name, iban: ib.iban, betrag: pr.zahlen, zweck, text: epc({ name, iban: ib.iban, betrag: pr.zahlen, zweck }) };
  }

  /* QR-Code als Raster (Fehlerkorrektur M, wie für den GiroCode vorgeschrieben) */
  function matrix(text) {
    const qr = window.qrcode(0, "M");
    window.qrcode.stringToBytes = window.qrcode.stringToBytesFuncs["UTF-8"];
    qr.addData(text, "Byte");
    qr.make();
    const n = qr.getModuleCount();
    return { n, dunkel: (r, c) => qr.isDark(r, c) };
  }
  /* Als SVG mit Ruhezone (4 Module), schwarz auf weiß in jedem Farbschema */
  function svg(text, label = "GiroCode") {
    const m = matrix(text), q = 4, w = m.n + 2 * q;
    let d = "";
    for (let r = 0; r < m.n; r++) {
      for (let c = 0; c < m.n; c++) {
        if (!m.dunkel(r, c)) continue;
        let l = 1;
        while (c + l < m.n && m.dunkel(r, c + l)) l++;
        d += `M${c + q} ${r + q}h${l}v1h-${l}z`;
        c += l - 1;
      }
    }
    return `<svg class="qr" viewBox="0 0 ${w} ${w}" role="img" aria-label="${label}" shape-rendering="crispEdges"><rect width="${w}" height="${w}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
  }

  return { ibanPruefen, ibanFormat, epc, girocode, matrix, svg };
})();
