/* FotoNachweis – Protokoll-Hilfen, die Oberfläche und PDF gemeinsam nutzen:
   Räume, Foto-Nummern (V1, N1, F1 …), Schäden, Kennzeichnungen (bleibt, Wertanrechnung, Fundstück),
   Preis, Freigabe vor Arbeitsbeginn, Arbeitszeit, Nachrichten an den Kunden. */
FN.protokoll = (() => {
  const { uid, fmtDay, fmtDate, fmtTime } = FN.util;
  const VERSION = 3;

  /* Ältere Protokolle kennen manche Felder nicht: ergänzen.
     Entwürfe werden auf die aktuelle Version gehoben; abgeschlossene behalten ihre Version und damit ihren Prüfcode. */
  function normalize(p) {
    if (!p) return p;
    if (!Array.isArray(p.raeume)) p.raeume = [];
    if (!p.zeiten || typeof p.zeiten !== "object") p.zeiten = { beginn: "", ende: "" };
    if (!Array.isArray(p.nachtraege)) p.nachtraege = [];
    if (!p.preis || typeof p.preis !== "object") p.preis = { festpreis: "" };
    if (p.freigabe === undefined) p.freigabe = null;
    if (p.freigabe) {
      const fg = p.freigabe;
      for (const [k, v] of Object.entries({ status: "offen", punkte: [], name: "", rolle: "", art: "unterschrift", notiz: "", striche: [], png: null, zeit: null, fotos: [], hash: null, code: null, werbung: false, aufgehoben: [] })) {
        if (fg[k] === undefined || fg[k] === null && Array.isArray(v)) fg[k] = Array.isArray(v) ? [] : v;
      }
    }
    if (!p.fund || typeof p.fund !== "object") p.fund = { uebergeben: true, verbleib: "" };
    if (typeof p.werbung !== "boolean") p.werbung = false;
    /* Ablauf: »schnell« (Vorher, Unterschrift, Nachher) oder »ausfuehrlich« (6 Schritte). Nur Bedienung, gehört nicht zur Prüfsumme. */
    if (p.ablauf !== "schnell") p.ablauf = "ausfuehrlich";
    (p.fotos || []).forEach((f) => {
      if (f.raum === undefined) f.raum = null;
      if (f.schaden === undefined) f.schaden = false;
      if (f.art === undefined) f.art = null;
      if (f.wert === undefined) f.wert = "";
    });
    if (p.status !== "abgeschlossen" && (p.v || 1) < VERSION) p.v = VERSION;
    return p;
  }
  const raeumeAus = (namen) => (namen || []).map((name) => ({ id: uid(), name }));
  const raumName = (p, id) => { const r = id && p.raeume.find((x) => x.id === id); return r ? r.name : ""; };

  /* Räume in ihrer Reihenfolge, am Ende die Fotos ohne Raum. Fundstücke stehen für sich (funde). */
  function gruppen(p) {
    const gs = p.raeume.map((r) => ({ id: r.id, name: r.name, vorher: [], nachher: [] }));
    const rest = { id: null, name: p.raeume.length ? "Weitere Fotos" : "Fotos", vorher: [], nachher: [] };
    const byId = new Map(gs.map((g) => [g.id, g]));
    for (const f of p.fotos) {
      if (f.phase === "fund") continue;
      (byId.get(f.raum) || rest)[f.phase === "nachher" ? "nachher" : "vorher"].push(f);
    }
    return [...gs, rest];
  }
  const funde = (p) => p.fotos.filter((f) => f.phase === "fund");
  /* Nummern: vorher V1, V2 …, nachher N1, N2 … in der Reihenfolge der Räume, Fundstücke F1, F2 … */
  function labels(p) {
    const m = new Map();
    let v = 0, n = 0;
    for (const g of gruppen(p)) {
      g.vorher.forEach((f) => m.set(f.id, `V${++v}`));
      g.nachher.forEach((f) => m.set(f.id, `N${++n}`));
    }
    funde(p).forEach((f, i) => m.set(f.id, `F${i + 1}`));
    return m;
  }
  const ordnung = (l, f) => { const s = l.get(f.id) || "V0"; return ({ V: 0, N: 10000, F: 20000 }[s[0]] || 0) + parseInt(s.slice(1), 10); };
  const sortiert = (p, list) => { const l = labels(p); return list.sort((a, b) => ordnung(l, a) - ordnung(l, b)); };
  const schaeden = (p) => sortiert(p, p.fotos.filter((f) => f.schaden));
  const bleibt = (p) => sortiert(p, p.fotos.filter((f) => f.phase === "vorher" && f.art === "bleibt"));
  const werte = (p) => sortiert(p, p.fotos.filter((f) => f.phase === "vorher" && f.art === "wert"));

  /* Beträge: "1.890", "1890,50", "1 890 €", "1890.5" -> Zahl; leer oder unlesbar -> null */
  function betrag(s) {
    let t = String(s ?? "").replace(/[€\s ]/g, "").replace(/^EUR|EUR$/i, "");
    if (!t) return null;
    if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
    else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, "");
    if (!/^-?\d+(\.\d+)?$/.test(t)) return null;
    return Math.round(parseFloat(t) * 100) / 100;
  }
  /* 1890.5 -> "1.890,50 €" (ohne Abhängigkeit von der Spracheinstellung des Geräts) */
  function euro(n) {
    if (n === null || n === undefined || !isFinite(n)) return "";
    const neg = n < 0, c = Math.round(Math.abs(n) * 100);
    const ganz = String(Math.floor(c / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return `${neg ? "−" : ""}${ganz},${String(c % 100).padStart(2, "0")} €`;
  }
  /* Festpreis, Wertanrechnung und was zu zahlen ist */
  function preis(p) {
    const fest = betrag(p.preis && p.preis.festpreis);
    const posten = werte(p).map((f) => ({ f, wert: betrag(f.wert) }));
    const anrechnung = Math.round(posten.reduce((s, x) => s + (x.wert || 0), 0) * 100) / 100;
    const zahlen = fest === null ? null : Math.round((fest - anrechnung) * 100) / 100;
    return { fest, posten, anrechnung, zahlen, leer: fest === null && !posten.length };
  }

  /* Freigabe vor Arbeitsbeginn */
  const freigegeben = (p) => !!(p.freigabe && p.freigabe.status === "erteilt");
  /* Fotos, die der Auftraggeber freigegeben hat, sind gesperrt */
  const gesperrt = (p, f) => freigegeben(p) && p.freigabe.fotos.includes(f.id);
  const nachFreigabe = (p, f) => freigegeben(p) && f.phase === "vorher" && !p.freigabe.fotos.includes(f.id);
  const ROLLEN = ["Auftraggeber/in", "Eigentümer/in", "Erbe/Erbin", "Bevollmächtigte/r", "Gesetzliche/r Betreuer/in", "Nachlasspfleger/in", "Mieter/in", "Vermieter/in", "Hausverwaltung", "Sonstige"];
  function neueFreigabe(punkte) {
    return { status: "offen", punkte: (punkte || []).map((text) => ({ id: uid(), text, ok: false })), name: "", rolle: "", art: "unterschrift", notiz: "",
      striche: [], png: null, zeit: null, fotos: [], hash: null, code: null, werbung: false, aufgehoben: [] };
  }
  /* Einwilligung für Werbefotos: in der Freigabe oder beim Abschluss erteilt */
  const werbungOk = (p) => !!((freigegeben(p) && p.freigabe.werbung) || p.werbung);

  /* Arbeitszeit aus "08:30" und "12:45"; null, wenn unvollständig oder Ende vor Beginn */
  const minuten = (s) => { const m = /^(\d{1,2}):(\d{2})$/.exec(s || ""); return m ? +m[1] * 60 + +m[2] : null; };
  function dauer(p) {
    const a = minuten(p.zeiten && p.zeiten.beginn), b = minuten(p.zeiten && p.zeiten.ende);
    if (a === null || b === null || b < a) return null;
    return b - a;
  }
  const fmtDauer = (min) => (min === null || min === undefined ? "" : `${Math.floor(min / 60)}:${String(min % 60).padStart(2, "0")} h`);
  const jetztHHMM = (d = new Date()) => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;

  /* Link zu den Bewertungen: nur https */
  function bewertungsLink(s) {
    let t = String(s || "").trim();
    if (!t) return "";
    if (!/^[a-z]+:\/\//i.test(t)) t = "https://" + t;
    return /^https:\/\/[^\s/]+\.[^\s]+$/i.test(t) ? t : "";
  }
  const gruss = (p, einst) => ["Viele Grüße", p.mitarbeiter || einst.inhaber || "", einst.firma || ""];

  /* Begleittext für WhatsApp oder E-Mail */
  function nachricht(p, einst, tpl) {
    const fotos = p.fotos.length, sch = p.fotos.filter((f) => f.schaden).length, fu = funde(p).length;
    const link = bewertungsLink(einst.bewertung);
    const teile = [
      `Guten Tag${p.kunde.name ? " " + p.kunde.name : ""},`,
      "",
      `anbei erhalten Sie das ${tpl.titel} ${p.nr}${p.ort ? ` für ${p.ort}` : ""}${p.datum ? ` vom ${fmtDay(p.datum)}` : ""}.`,
      `Es enthält ${fotos} ${fotos === 1 ? "Foto" : "Fotos"}${sch ? `, ${sch} ${sch === 1 ? "dokumentierten Schaden" : "dokumentierte Schäden"}` : ""}${fu ? `, ${fu} ${fu === 1 ? "Fundstück" : "Fundstücke"}` : ""} und die Unterschriften.`,
      p.pruefcode ? `Prüfcode: ${p.pruefcode}` : "",
      "",
      einst.telefon ? `Bei Fragen erreichen Sie uns unter ${einst.telefon}.` : "",
      einst.telefon ? "" : null,
      link ? "Waren Sie zufrieden? Über eine kurze Bewertung freuen wir uns sehr:" : null,
      link || null,
      link ? "" : null,
      ...gruss(p, einst),
    ];
    return teile.filter((x) => x !== null).join("\n").replace(/\n{3,}/g, "\n\n").trim();
  }
  /* Begleittext zur Freigabe: vorher zur Bestätigung, nachher als Kopie für den Kunden */
  function nachrichtFreigabe(p, einst) {
    const fg = p.freigabe, ok = freigegeben(p);
    const teile = [
      `Guten Tag${p.kunde.name ? " " + p.kunde.name : ""},`,
      "",
      ok
        ? `anbei Ihre Freigabe vom ${fmtDate(fg.zeit)} um ${fmtTime(fg.zeit)} Uhr${p.ort ? ` für ${p.ort}` : ""}. Freigabe-Code: ${fg.code}`
        : `anbei die Fotos und Angaben vor Beginn der Arbeiten${p.ort ? ` für ${p.ort}` : ""}. Bitte prüfen Sie alles in Ruhe. Wenn es so stimmt, antworten Sie bitte mit »Einverstanden«. Erst dann fangen wir an.`,
      ok ? "Darin stehen die Gegenstände, die bleiben, die vereinbarten Preise und die Schäden, die schon vorher da waren." : "",
      "",
      einst.telefon ? `Bei Fragen erreichen Sie uns unter ${einst.telefon}.` : null,
      einst.telefon ? "" : null,
      ...gruss(p, einst),
    ];
    return teile.filter((x) => x !== null).join("\n").replace(/\n{3,}/g, "\n\n").trim();
  }

  return { VERSION, normalize, raeumeAus, raumName, gruppen, funde, labels, schaeden, bleibt, werte, betrag, euro, preis,
    freigegeben, gesperrt, nachFreigabe, ROLLEN, neueFreigabe, werbungOk, dauer, fmtDauer, minuten, jetztHHMM, bewertungsLink, nachricht, nachrichtFreigabe };
})();
