/* FotoNachweis – Protokoll-Hilfen, die Oberfläche und PDF gemeinsam nutzen:
   Räume, Foto-Nummern (V1, N1, F1 …), Schäden, Kennzeichnungen (bleibt, Wertanrechnung, Fundstück),
   Preis, Freigabe vor Arbeitsbeginn, Arbeitszeit, Nachrichten an den Kunden. */
FN.protokoll = (() => {
  const { uid, fmtDay, fmtDate, fmtTime } = FN.util;
  const VERSION = 5;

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
      for (const [k, v] of Object.entries({ status: "offen", punkte: [], name: "", rolle: "", art: "unterschrift", notiz: "", striche: [], png: null, zeit: null, fotos: [], hash: null, code: null, werbung: false, aufgehoben: [],
        agb: "", agbOk: false, widerruf: false, verbraucher: true, sofort: false, firma: null, textform: null })) {
        if (fg[k] === undefined || fg[k] === null && Array.isArray(v)) fg[k] = Array.isArray(v) ? [] : v;
      }
    }
    /* Abnahme durch den Kunden: "" (noch offen), "ok" (ohne Beanstandung) oder "maengel" (mit Vorbehalt, Mängel in den Anmerkungen) */
    if (!["", "ok", "maengel"].includes(p.abnahme)) p.abnahme = "";
    /* Bezahlung vor der Abfahrt: art "" (offen), "ueberweisung" oder "bar"; betrag ist der Betrag beim Eintragen (negativ = Auszahlung) */
    if (!p.zahlung || typeof p.zahlung !== "object") p.zahlung = { art: "", zeit: null, betrag: null };
    if (!["", "ueberweisung", "bar"].includes(p.zahlung.art)) p.zahlung.art = "";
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
      striche: [], png: null, zeit: null, fotos: [], hash: null, code: null, werbung: false, aufgehoben: [],
      agb: "", agbOk: false, widerruf: false, verbraucher: true, sofort: false, firma: null, textform: null };
  }

  /* ---------- Vertrag: Auftragsbedingungen und Widerruf ----------
     Bei der Freigabe werden die Auftragsbedingungen und die Firmendaten in der Freigabe festgehalten (fg.agb, fg.firma),
     damit spätere Änderungen in den Einstellungen die bestätigte Fassung nicht verändern. */
  const FIRMA_FELDER = ["firma", "strasse", "ort", "telefon", "email"];
  const firmaVon = (e) => Object.fromEntries(FIRMA_FELDER.map((k) => [k, String((e && e[k]) || "").trim()]));
  /* Was für eine vollständige Widerrufsbelehrung fehlt (Gestaltungshinweis 2: Name, Anschrift, Telefon, E-Mail) */
  function widerrufLuecken(e) {
    const f = firmaVon(e), out = [];
    if (!f.firma) out.push("Firmenname");
    if (!f.strasse || !f.ort) out.push("Anschrift");
    if (!f.telefon) out.push("Telefon");
    if (!f.email) out.push("E-Mail");
    return out;
  }
  const anschrift = (f) => [f.strasse, f.ort].filter(Boolean).join(", ");
  /* Ausdrückliches Verlangen nach sofortigem Beginn mit Kenntnis vom Erlöschen (§ 356 Abs. 5 Nr. 2 BGB) und vom Wertersatz (§ 357a Abs. 2 BGB) */
  const sofortText = (e) => `Ich verlange ausdrücklich, dass ${firmaVon(e).firma || "die Firma"} vor Ablauf der Widerrufsfrist mit den Arbeiten beginnt. Mir ist bekannt, dass mein Widerrufsrecht mit vollständiger Ausführung der Arbeiten erlischt und dass ich bei einem Widerruf für die bis dahin erbrachten Leistungen einen angemessenen Betrag (Wertersatz) zahlen muss.`;
  const AGB_SATZ = "Die Auftragsbedingungen habe ich erhalten und bin mit ihnen einverstanden.";
  /* Widerrufsbelehrung nach dem Muster der Anlage 1 zu Artikel 246a § 1 Absatz 2 Satz 2 EGBGB (Fassung ab 19.06.2026),
     ausgefüllt für einen Dienstleistungsvertrag außerhalb von Geschäftsräumen: Gestaltungshinweis 1 a, 2 und 6;
     3 (keine Widerrufsfunktion, der Vertrag wird nicht online geschlossen), 4 und 5 (keine Waren) entfallen. */
  function widerrufsBelehrung(e) {
    const f = firmaVon(e);
    return [
      ["titel", "Widerrufsbelehrung"],
      ["kopf", "Widerrufsrecht"],
      ["text", "Sie haben das Recht, binnen vierzehn Tagen ohne Angabe von Gründen diesen Vertrag zu widerrufen."],
      ["text", "Die Widerrufsfrist beträgt vierzehn Tage ab dem Tag des Vertragsabschlusses."],
      ["text", `Um Ihr Widerrufsrecht auszuüben, müssen Sie uns (${[f.firma, anschrift(f), f.telefon && `Telefon ${f.telefon}`, f.email && `E-Mail ${f.email}`].filter(Boolean).join(", ")}) mittels einer eindeutigen Erklärung (z.B. ein mit der Post versandter Brief oder eine E-Mail) über Ihren Entschluss, diesen Vertrag zu widerrufen, informieren. Sie können dafür das beigefügte Muster-Widerrufsformular verwenden, das jedoch nicht vorgeschrieben ist.`],
      ["text", "Zur Wahrung der Widerrufsfrist reicht es aus, dass Sie die Mitteilung über die Ausübung des Widerrufsrechts vor Ablauf der Widerrufsfrist absenden."],
      ["kopf", "Folgen des Widerrufs"],
      ["text", "Wenn Sie diesen Vertrag widerrufen, haben wir Ihnen alle Zahlungen, die wir von Ihnen erhalten haben, einschließlich der Lieferkosten (mit Ausnahme der zusätzlichen Kosten, die sich daraus ergeben, dass Sie eine andere Art der Lieferung als die von uns angebotene, günstigste Standardlieferung gewählt haben), unverzüglich und spätestens binnen vierzehn Tagen ab dem Tag zurückzuzahlen, an dem die Mitteilung über Ihren Widerruf dieses Vertrags bei uns eingegangen ist. Für diese Rückzahlung verwenden wir dasselbe Zahlungsmittel, das Sie bei der ursprünglichen Transaktion eingesetzt haben, es sei denn, mit Ihnen wurde ausdrücklich etwas anderes vereinbart; in keinem Fall werden Ihnen wegen dieser Rückzahlung Entgelte berechnet."],
      ["text", "Haben Sie verlangt, dass die Dienstleistungen während der Widerrufsfrist beginnen soll, so haben Sie uns einen angemessenen Betrag zu zahlen, der dem Anteil der bis zu dem Zeitpunkt, zu dem Sie uns von der Ausübung des Widerrufsrechts hinsichtlich dieses Vertrags unterrichten, bereits erbrachten Dienstleistungen im Vergleich zum Gesamtumfang der im Vertrag vorgesehenen Dienstleistungen entspricht."],
    ];
  }
  /* Muster-Widerrufsformular nach Anlage 2 zu Artikel 246a EGBGB; »zeile« ist eine Linie zum Ausfüllen */
  function widerrufsFormular(e) {
    const f = firmaVon(e);
    return [
      ["titel", "Muster-Widerrufsformular"],
      ["text", "(Wenn Sie den Vertrag widerrufen wollen, dann füllen Sie bitte dieses Formular aus und senden Sie es zurück.)"],
      ["punkt", `An ${[f.firma, anschrift(f), f.email].filter(Boolean).join(", ")}:`],
      ["punkt", "Hiermit widerrufe(n) ich/wir (*) den von mir/uns (*) abgeschlossenen Vertrag über den Kauf der folgenden Waren (*)/die Erbringung der folgenden Dienstleistung (*)"], ["zeile"],
      ["punkt", "Bestellt am (*)/erhalten am (*)"], ["zeile"],
      ["punkt", "Name des/der Verbraucher(s)"], ["zeile"],
      ["punkt", "Anschrift des/der Verbraucher(s)"], ["zeile"],
      ["punkt", "Unterschrift des/der Verbraucher(s) (nur bei Mitteilung auf Papier)"], ["zeile"],
      ["punkt", "Datum"], ["zeile"],
      ["klein", "(*) Unzutreffendes streichen."],
    ];
  }
  /* Vorlage für eigene Auftragsbedingungen. Muster ohne Gewähr: Teile in [eckigen Klammern] ergänzen und einmal prüfen lassen. */
  function agbVorlage(e) {
    const firma = firmaVon(e).firma || "[Firmenname]";
    return `Auftragsbedingungen von ${firma}

1. Geltung
Diese Bedingungen gelten für Entrümpelungen, Räumungen, Reinigungen und ähnliche Arbeiten, die wir für Sie ausführen. Was Sie im Protokoll mit uns vereinbaren und bestätigen, geht diesen Bedingungen vor.

2. Berechtigung
Sie versichern, dass Sie über die Räume und die Gegenstände darin verfügen dürfen, zum Beispiel als Eigentümer, Erbe, Bevollmächtigter oder mit Zustimmung des Berechtigten.

3. Räumung
Bei Räumungen räumen wir die vereinbarten Räume vollständig. Ausgenommen sind die Gegenstände, die im Protokoll mit »Bleibt« fotografiert sind. Alle übrigen Gegenstände geben Sie zur Entsorgung oder Verwertung frei; mit dem Abtransport gehen sie in unser Eigentum über. Gegenstände mit Wertanrechnung stehen mit Betrag im Protokoll.

4. Fundstücke
Bargeld, Wertsachen, Dokumente, Fotos und andere erkennbar persönliche Dinge, die wir bei der Arbeit finden, fotografieren wir sofort und übergeben sie Ihnen.

5. Zustand vor Beginn
Vor Beginn fotografieren wir die Räume, das Treppenhaus und die Zugänge und halten vorhandene Schäden fest. Sie können die Fotos prüfen und Ergänzungen verlangen, bevor wir anfangen.

6. Ihre Mitwirkung
Sie sorgen am vereinbarten Termin für den Zugang zu den Räumen und, soweit für die Arbeiten nötig, für Strom und Wasser. Gefahren, die Sie kennen (zum Beispiel Schimmel, Asbest, Ungeziefer, Chemikalien oder Waffen), teilen Sie uns vorher mit.

7. Preis und Mehraufwand
Es gilt der vereinbarte Preis. Zeigt sich ein Mehraufwand, der bei Vertragsschluss nicht erkennbar war (zum Beispiel verschlossene Räume oder Sondermüll), besprechen wir ihn mit Ihnen, bevor wir ihn ausführen.

8. Zahlung
Der Preis ist nach Abschluss der Arbeiten fällig [Zahlungsweise und Frist ergänzen, zum Beispiel: per Überweisung innerhalb von 7 Tagen nach Rechnung].

9. Haftung
Wir haften unbeschränkt für Schäden aus der Verletzung des Lebens, des Körpers oder der Gesundheit, für Schäden, die wir vorsätzlich oder grob fahrlässig verursachen, sowie nach dem Produkthaftungsgesetz. Bei leichter Fahrlässigkeit haften wir nur, wenn wir eine wesentliche Vertragspflicht verletzen, also eine Pflicht, deren Erfüllung die ordnungsgemäße Durchführung des Auftrags überhaupt erst ermöglicht und auf deren Einhaltung Sie regelmäßig vertrauen dürfen. In diesem Fall ist die Haftung auf den vertragstypischen, vorhersehbaren Schaden begrenzt. Diese Regeln gelten auch für unsere Mitarbeiter und Erfüllungsgehilfen.

10. Abnahme
Nach Abschluss sehen wir uns das Ergebnis gemeinsam an. Mängel, die Ihnen auffallen, tragen wir ins Protokoll ein und beheben sie im Rahmen der gesetzlichen Gewährleistung.

11. Widerrufsrecht
Sind Sie Verbraucher und wurde der Vertrag außerhalb unserer Geschäftsräume oder per Telefon, E-Mail oder Internet geschlossen, haben Sie ein gesetzliches Widerrufsrecht. Die Belehrung dazu erhalten Sie gesondert.

12. Fotos und Daten
Fotos und Angaben verwenden wir für die Durchführung und den Nachweis des Auftrags und bewahren sie auf, solange es dafür nötig ist. Für Werbung zeigen wir Fotos nur mit Ihrer gesonderten Einwilligung.`;
  }
  const platzhalter = (t) => (String(t || "").match(/\[[^\]]{2,}\]/g) || []);
  /* Gilt für diese Freigabe die neue Fassung mit Vertrag (Freigaben ab Version 4) */
  const mitVertrag = (fg) => !!(fg && fg.status === "erteilt" && (fg.v || 3) >= 4);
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


  /* ---------- »Einverstanden« per WhatsApp ----------
     Wird der Vertrag außerhalb der Geschäftsräume geschlossen, soll der Privatkunde sein Verlangen nach sofortigem Beginn
     auf einem dauerhaften Datenträger übermitteln. Die Unterschrift auf dem Handy wird darum mit seiner Antwort
     »Einverstanden« auf die Kopie ergänzt. Bei der schriftlichen Freigabe aus der Ferne kam die Zustimmung ohnehin schriftlich. */
  const textformNoetig = (fg) => !!(fg && mitVertrag(fg) && fg.widerruf && fg.verbraucher && fg.sofort && fg.art === "unterschrift");
  /* Vor dem Abschluss abgehakt (gehört zum Prüfcode) oder danach als Nachtrag festgehalten */
  const textformOk = (fg, p) => !textformNoetig(fg) || !!(fg.textform && fg.textform.zeit) || !!(p && (p.nachtraege || []).some((n) => n.textform));

  /* ---------- Bezahlung ---------- */
  const ZAHLART = { ueberweisung: "per Überweisung", bar: "in bar" };
  /* Vor dem Abschluss eingetragen (gehört zum Prüfcode) oder danach als Nachtrag */
  function bezahlt(p) {
    const z = p.zahlung || {};
    if (z.art) return { art: z.art, zeit: z.zeit, betrag: z.betrag ?? null, spaeter: false };
    const n = (p.nachtraege || []).find((x) => x.zahlung);
    return n ? { art: n.zahlung, zeit: n.zeit, betrag: n.betrag ?? null, spaeter: true } : null;
  }
  function zahlungSatz(p) {
    const b = bezahlt(p);
    if (!b) return "";
    const aus = b.betrag !== null && b.betrag < 0, betrag = b.betrag !== null ? `${euro(Math.abs(b.betrag))} ` : "";
    const wann = b.zeit ? ` am ${fmtDate(b.zeit)} um ${fmtTime(b.zeit)} Uhr` : "";
    return `${aus ? "Ausgezahlt an den Auftraggeber" : "Bezahlt"}: ${betrag}${ZAHLART[b.art]}${wann}.`;
  }

  /* ---------- Schutz-Check: wovor die Firma bei diesem Auftrag abgesichert ist ----------
     Jeder Punkt nennt den Vorwurf, gegen den er hilft, und was noch fehlt. Nur Anzeige, gehört nicht zum Prüfcode. */
  function absicherung(p, tpl, einst = {}) {
    const fg = p.freigabe, frei = freigegeben(p), fertig = p.status === "abgeschlossen", u = p.unterschriften || {};
    const mitFg = !!(tpl && tpl.freigabe);
    const vv = p.fotos.filter((f) => f.phase === "vorher"), nn = p.fotos.filter((f) => f.phase === "nachher");
    const vs = vv.filter((f) => f.schaden).length, fu = funde(p), pr = preis(p);
    const punkte = [];
    const add = (key, ok, titel, vor, tipp) => punkte.push({ key, ok: !!ok, titel, vor, tipp: ok ? "" : tipp || "" });
    add("vorher", vv.length, vv.length ? `Zustand vorher: ${vv.length === 1 ? "1 Foto" : `${vv.length} Fotos`} mit Uhrzeit` : "Zustand vorher fotografiert",
      "»Das war vorher nicht so.«", "Raum für Raum fotografieren, bevor ihr anfangt.");
    add("schaeden", vs || frei || (!mitFg && vv.length), vs ? `${vs === 1 ? "1 Vorschaden" : `${vs} Vorschäden`} markiert` : frei ? "Keine Vorschäden, vom Kunden bestätigt" : "Vorschäden geprüft",
      "»Den Kratzer habt ihr gemacht.«", "Böden, Türen, Wände und Treppenhaus anschauen. Was kaputt ist: fotografieren, »Schaden« antippen.");
    if (mitFg) {
      add("freigabe", frei, frei ? `Kunde hat vor Beginn unterschrieben (${fmtTime(fg.zeit)} Uhr)` : "Kunde unterschreibt vor Beginn",
        "»Das hätte nicht weg dürfen.« »So war das nicht ausgemacht.«", "Vor dem ersten Handgriff unterschreiben lassen.");
      const vertrag = frei && mitVertrag(fg), agb = vertrag ? !!fg.agb : !!String(einst.agb || "").trim();
      add("agb", agb && frei && fg.agbOk, agb && frei && fg.agbOk ? "Auftragsbedingungen bestätigt" : agb ? "Auftragsbedingungen bestätigen lassen" : "Keine Auftragsbedingungen",
        "»Davon wusste ich nichts.«", agb ? "Der Kunde hakt sie bei der Unterschrift ab." : "In den Einstellungen die Vorlage einsetzen und prüfen lassen.");
      if (fg && !fg.verbraucher) add("widerruf", true, "Firmenkunde: kein Widerrufsrecht", "»Ich widerrufe und zahle nichts.«");
      else if (vertrag && fg.widerruf && fg.sofort) {
        const ok = textformOk(fg, p);
        add("widerruf", ok, ok ? "Widerruf geregelt: Belehrung, sofortiger Beginn, schriftlich bestätigt" : "Widerruf: »Einverstanden« per WhatsApp fehlt",
          "»Ich widerrufe und zahle nichts.«", "Kopie per WhatsApp schicken, Kunde antwortet »Einverstanden«, dann abhaken.");
      } else add("widerruf", false, "Widerruf geregelt", "»Ich widerrufe und zahle nichts.«",
        einst.widerruf === false ? "In den Einstellungen die Widerrufsbelehrung einschalten." : "Bei der Unterschrift verlangt der Kunde, dass ihr sofort anfangt.");
      const ohne = gruppen(p).filter((g) => g.id && g.vorher.length && !g.nachher.length).map((g) => g.name);
      add("nachher", nn.length && !ohne.length, !nn.length ? "Ergebnis fotografiert" : ohne.length ? `Nachher-Foto fehlt: ${ohne.join(", ")}` : `Ergebnis: ${nn.length === 1 ? "1 Foto" : `${nn.length} Fotos`} nach der Arbeit`,
        "»Das war nicht sauber.« »Da steht noch was.«", "Jeden Raum nach der Arbeit aus demselben Winkel fotografieren.");
    }
    if (fu.length) {
      const ok = fu.every((f) => String(f.notiz || "").trim()) && (p.fund.uebergeben ? !u.kundeAbwesend : !!String(p.fund.verbleib || "").trim());
      add("funde", ok, `${fu.length === 1 ? "1 Fundstück" : `${fu.length} Fundstücke`} festgehalten${ok && p.fund.uebergeben ? " und übergeben" : ""}`,
        "»Da war noch Geld drin.«", "Beschreiben und dem Kunden übergeben, oder den Verbleib eintragen.");
    }
    if (mitFg) {
      if (u.kundeAbwesend) add("abnahme", false, "Abnahme durch den Kunden", "»Die Arbeit war schlecht.«", "Kunde war nicht da: Protokoll schicken, seine Antwort als Nachtrag festhalten.");
      else {
        const ok = p.abnahme === "ok" || (p.abnahme === "maengel" && !!String(p.anmerkungen || "").trim());
        add("abnahme", ok, p.abnahme === "ok" ? "Abnahme ohne Beanstandung" : p.abnahme === "maengel" ? "Abnahme mit Mängeln, schriftlich festgehalten" : "Abnahme durch den Kunden",
          "»Die Arbeit war schlecht.«", "Am Ende »Alles in Ordnung« oder die Mängel antippen lassen.");
      }
    }
    if (pr.zahlen !== null && Math.abs(pr.zahlen) >= 0.01) {
      const b = bezahlt(p), betrag = euro(Math.abs(b && b.betrag !== null ? b.betrag : pr.zahlen));
      add("zahlung", b, b ? `${pr.zahlen < 0 ? "Ausgezahlt" : "Bezahlt"}: ${betrag} ${ZAHLART[b.art]}` : pr.zahlen < 0 ? `Auszahlung offen: ${betrag}` : `Noch offen: ${betrag}`,
        "»Ich habe doch schon bezahlt.« Monatelang offene Rechnungen.", pr.zahlen < 0 ? "Auszahlung eintragen." : "Vor der Abfahrt kassieren: GiroCode zeigen, Kunde zahlt per Banking-App.");
    }
    add("pruefcode", fertig, fertig ? `Gesperrt mit Prüfcode ${p.pruefcode}` : "Mit Prüfcode gesperrt", "»Das PDF wurde nachträglich geändert.«", "Zum Schluss abschließen: Dann ist nichts mehr änderbar.");
    return { punkte, ok: punkte.filter((x) => x.ok).length, gesamt: punkte.length };
  }

  /* ---------- Antwort auf eine Beschwerde ----------
     Sachlich und freundlich, mit den Belegen aus dem Protokoll: Uhrzeit, Fotonummer, Unterschrift, Freigabe-Code, Prüfcode. */
  const THEMEN = [["schaden", "Schaden"], ["fehlt", "Etwas fehlt"], ["sauber", "Nicht sauber oder nicht leer"], ["preis", "Preis"], ["fund", "Fundstück"]];
  function reklamation(p, thema, fotoId, einst = {}) {
    const fg = p.freigabe, frei = freigegeben(p), nr = labels(p), u = p.unterschriften || {};
    const f = fotoId ? p.fotos.find((x) => x.id === fotoId) : null, raum = f ? raumName(p, f.raum) : "";
    const wann = (iso) => `am ${fmtDate(iso)} um ${fmtTime(iso)} Uhr`;
    const liste = (l) => l.map((x) => `${String(x.notiz || "").trim() || "ohne Beschreibung"} (${nr.get(x.id)})`).join(", ");
    const bestaetigt = frei ? `Den Zustand vor Beginn mit allen Fotos haben Sie ${wann(fg.zeit)} ${fg.art === "unterschrift" ? "mit Ihrer Unterschrift" : "schriftlich"} bestätigt (Freigabe-Code ${fg.code}).` : "";
    const fu = funde(p);
    const fundVerbleib = p.fund.uebergeben && !u.kundeAbwesend ? "Wir haben sie Ihnen übergeben, den Empfang haben Sie mit Ihrer Unterschrift bestätigt." : p.fund.verbleib ? `Verbleib laut Protokoll: ${p.fund.verbleib}.` : "";
    const kern = [];
    if (thema === "schaden") {
      const vv = p.fotos.filter((x) => x.phase === "vorher"), vs = vv.filter((x) => x.schaden).length;
      if (f && f.phase === "vorher") kern.push(`Vor Beginn der Arbeiten haben wir ${raum ? `den Bereich »${raum}«` : "die Räume"} ${wann(f.zeit)} fotografiert (Foto ${nr.get(f.id)}). ${f.schaden ? "Der Schaden ist darauf bereits zu sehen und im Protokoll als Vorschaden eingetragen." : "Das Foto zeigt den Zustand vor unserer Arbeit."}`);
      else kern.push(`Vor Beginn der Arbeiten haben wir alle Räume fotografiert (${vv.length === 1 ? "1 Foto" : `${vv.length} Fotos`})${vs ? ` und ${vs === 1 ? "einen vorhandenen Schaden" : `${vs} vorhandene Schäden`} im Protokoll eingetragen` : ""}.`);
      if (f && f.phase !== "vorher") kern.push(`Foto ${nr.get(f.id)} zeigt den Zustand ${f.phase === "nachher" ? "nach Abschluss" : "während der Arbeit"}, aufgenommen ${wann(f.zeit)}.`);
      kern.push(bestaetigt);
    } else if (thema === "fehlt") {
      const bl = bleibt(p);
      const was = bl.length ? `welche Gegenstände bleiben: ${liste(bl)}.` : "was bleibt. Als »Bleibt« war kein Gegenstand gekennzeichnet.";
      kern.push(frei ? `Mit Ihrer ${fg.art === "unterschrift" ? "Unterschrift" : "Zustimmung"} ${wann(fg.zeit)} haben Sie festgelegt, ${was}` : `Im Protokoll ist festgehalten, ${was}`);
      kern.push(`Alle übrigen Gegenstände waren zur Räumung freigegeben${frei && mitVertrag(fg) && fg.agb && fg.agbOk ? ", so wie es auch in unseren Auftragsbedingungen steht" : ""}.`);
      if (fu.length) kern.push(`Diese Fundstücke haben wir sofort festgehalten: ${liste(fu)}. ${fundVerbleib}`);
    } else if (thema === "sauber") {
      const nn = p.fotos.filter((x) => x.phase === "nachher");
      kern.push(nn.length ? `Nach Abschluss der Arbeiten haben wir jeden Bereich fotografiert (${nn.length === 1 ? "1 Foto" : `${nn.length} Fotos`}).` : "Nach Abschluss der Arbeiten haben wir das Ergebnis im Protokoll festgehalten.");
      if (f) kern.push(`Foto ${nr.get(f.id)}${raum ? ` (${raum})` : ""} zeigt den Zustand ${f.phase === "vorher" ? "vor Beginn" : "nach unserer Arbeit"}, aufgenommen ${wann(f.zeit)}.`);
      if (!u.kundeAbwesend && p.abnahme === "ok") kern.push(`Sie haben die Arbeit ${wann((u.kunde && u.kunde.zeit) || p.abgeschlossen)} ohne Beanstandung abgenommen.`);
      if (!u.kundeAbwesend && p.abnahme === "maengel") kern.push(`Bei der Abnahme haben Sie diese Mängel genannt: ${String(p.anmerkungen || "").trim()}`.replace(/([^.!?])$/, "$1."));
    } else if (thema === "preis") {
      const pr = preis(p), b = bezahlt(p);
      kern.push(pr.fest !== null ? `Vereinbart war ein Festpreis von ${euro(pr.fest)}${frei ? `, den Sie vor Beginn ${wann(fg.zeit)} ${fg.art === "unterschrift" ? "mit Ihrer Unterschrift" : "schriftlich"} bestätigt haben` : ""}.` : "Im Protokoll ist kein Festpreis eingetragen.");
      if (pr.posten.length) kern.push(`Für ${pr.posten.length === 1 ? "einen Gegenstand" : `${pr.posten.length} Gegenstände`}, die wir übernommen haben, haben wir ${euro(pr.anrechnung)} angerechnet (${liste(pr.posten.map((x) => x.f))}). ${pr.zahlen < 0 ? `Wir zahlen Ihnen damit ${euro(-pr.zahlen)} aus.` : `Zu zahlen sind damit ${euro(pr.zahlen)}.`}`);
      if (b) kern.push(b.betrag !== null && b.betrag < 0 ? `Den Betrag haben wir Ihnen ${wann(b.zeit)} ${ZAHLART[b.art]} ausgezahlt.` : `Den Betrag haben Sie ${wann(b.zeit)} ${ZAHLART[b.art]} bezahlt, vielen Dank.`);
    } else if (thema === "fund") {
      kern.push(fu.length ? `Während der Arbeit haben wir ${fu.length === 1 ? "ein Fundstück" : `${fu.length} Fundstücke`} sofort fotografiert und festgehalten: ${fu.map((x) => `${String(x.notiz || "").trim() || "ohne Beschreibung"} (${nr.get(x.id)}, ${fmtTime(x.zeit)} Uhr)`).join(", ")}. ${fundVerbleib}`
        : "Bei der Arbeit haben wir nichts gefunden, was wir Ihnen hätten übergeben müssen. Im Protokoll ist kein Fundstück eingetragen.");
    }
    const teile = [
      `Guten Tag${p.kunde.name ? " " + p.kunde.name : ""},`, "",
      `vielen Dank für Ihre Nachricht. Wir haben im Protokoll ${p.nr}${p.datum ? ` vom ${fmtDay(p.datum)}` : ""} nachgesehen.`, "",
      kern.filter(Boolean).join(" ").replace(/\s+/g, " ").trim(),
      f ? "" : null, f ? `Das Foto ${nr.get(f.id)} schicken wir Ihnen mit.` : null, "",
      `Das vollständige Protokoll${p.pruefcode ? ` mit dem Prüfcode ${p.pruefcode}` : ""} schicken wir Ihnen gern noch einmal. ${einst.telefon ? `Am Telefon klären wir das auch gern persönlich: ${einst.telefon}.` : "Gern klären wir das auch persönlich."}`, "",
      ...gruss(p, einst),
    ];
    return teile.filter((x) => x !== null).join("\n").replace(/\n{3,}/g, "\n\n").trim();
  }
  /* Zeilen zur Bezahlung in der Nachricht an den Kunden */
  function zahlZeilen(p, einst) {
    const b = bezahlt(p);
    if (b) return ["", b.betrag !== null && b.betrag < 0 ? `Den Betrag von ${euro(-b.betrag)} haben wir Ihnen ${ZAHLART[b.art]} ausgezahlt.` : `Den Betrag${b.betrag !== null ? ` von ${euro(b.betrag)}` : ""} haben wir ${ZAHLART[b.art]} erhalten. Vielen Dank!`];
    const g = FN.zahlung && FN.zahlung.girocode(p, einst);
    if (!g) return [];
    return ["", `Offener Betrag: ${euro(g.betrag)}`, `Empfänger: ${g.name}`, `IBAN: ${FN.zahlung.ibanFormat(g.iban)}`, `Verwendungszweck: ${g.zweck}`,
      "Im PDF steht dazu ein GiroCode: einfach mit der Banking-App scannen."];
  }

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
      ...zahlZeilen(p, einst),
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
    const fg = p.freigabe, ok = freigegeben(p), vertrag = ok ? mitVertrag(fg) : true;
    const agb = vertrag && (ok ? fg.agb : (einst.agb || "").trim()), wr = vertrag && (ok ? fg.widerruf : !!einst.widerruf) && fg.verbraucher;
    const anlagen = [agb && "unsere Auftragsbedingungen", wr && "die Widerrufsbelehrung mit Formular"].filter(Boolean).join(" und ");
    const teile = [
      `Guten Tag${p.kunde.name ? " " + p.kunde.name : ""},`,
      "",
      ok
        ? `anbei Ihre Freigabe vom ${fmtDate(fg.zeit)} um ${fmtTime(fg.zeit)} Uhr${p.ort ? ` für ${p.ort}` : ""}. Freigabe-Code: ${fg.code}`
        : `anbei die Fotos und Angaben vor Beginn der Arbeiten${p.ort ? ` für ${p.ort}` : ""}. Bitte prüfen Sie alles in Ruhe. Wenn es so stimmt, antworten Sie bitte mit »Einverstanden«. Erst dann fangen wir an.`,
      ok ? "Darin stehen die Gegenstände, die bleiben, die vereinbarten Preise und die Schäden, die schon vorher da waren." : "",
      anlagen ? `Am Ende des PDFs finden Sie ${anlagen}.` : null,
      ok && wr && fg.sofort ? "Bitte bestätigen Sie uns kurz mit »Einverstanden« auf diese Nachricht, dass wir wie besprochen sofort mit den Arbeiten beginnen." : null,
      "",
      einst.telefon ? `Bei Fragen erreichen Sie uns unter ${einst.telefon}.` : null,
      einst.telefon ? "" : null,
      ...gruss(p, einst),
    ];
    return teile.filter((x) => x !== null).join("\n").replace(/\n{3,}/g, "\n\n").trim();
  }

  return { VERSION, normalize, raeumeAus, raumName, gruppen, funde, labels, schaeden, bleibt, werte, betrag, euro, preis,
    freigegeben, gesperrt, nachFreigabe, ROLLEN, neueFreigabe, werbungOk, dauer, fmtDauer, minuten, jetztHHMM, bewertungsLink, nachricht, nachrichtFreigabe,
    firmaVon, widerrufLuecken, sofortText, AGB_SATZ, widerrufsBelehrung, widerrufsFormular, agbVorlage, platzhalter, mitVertrag,
    textformNoetig, textformOk, ZAHLART, bezahlt, zahlungSatz, absicherung, THEMEN, reklamation };
})();
