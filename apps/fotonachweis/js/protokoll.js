/* FotoNachweis – Protokoll-Hilfen, die Oberfläche und PDF gemeinsam nutzen:
   Räume, Foto-Nummern (V1, N1 …), Schäden, Arbeitszeit, Nachricht an den Kunden. */
FN.protokoll = (() => {
  const { uid, fmtDay } = FN.util;

  /* Ältere Protokolle (Version 1) kennen keine Räume, Schäden und Arbeitszeiten: Felder ergänzen */
  function normalize(p) {
    if (!p) return p;
    if (!Array.isArray(p.raeume)) p.raeume = [];
    if (!p.zeiten || typeof p.zeiten !== "object") p.zeiten = { beginn: "", ende: "" };
    if (!Array.isArray(p.nachtraege)) p.nachtraege = [];
    (p.fotos || []).forEach((f) => {
      if (f.raum === undefined) f.raum = null;
      if (f.schaden === undefined) f.schaden = false;
    });
    return p;
  }
  const raeumeAus = (namen) => (namen || []).map((name) => ({ id: uid(), name }));
  const raumName = (p, id) => { const r = id && p.raeume.find((x) => x.id === id); return r ? r.name : ""; };

  /* Räume in ihrer Reihenfolge, am Ende die Fotos ohne Raum */
  function gruppen(p) {
    const gs = p.raeume.map((r) => ({ id: r.id, name: r.name, vorher: [], nachher: [] }));
    const rest = { id: null, name: p.raeume.length ? "Weitere Fotos" : "Fotos", vorher: [], nachher: [] };
    const byId = new Map(gs.map((g) => [g.id, g]));
    for (const f of p.fotos) (byId.get(f.raum) || rest)[f.phase === "nachher" ? "nachher" : "vorher"].push(f);
    return [...gs, rest];
  }
  /* Nummern: vorher V1, V2 …, nachher N1, N2 …, in der Reihenfolge der Räume */
  function labels(p) {
    const m = new Map();
    let v = 0, n = 0;
    for (const g of gruppen(p)) {
      g.vorher.forEach((f) => m.set(f.id, `V${++v}`));
      g.nachher.forEach((f) => m.set(f.id, `N${++n}`));
    }
    return m;
  }
  const schaeden = (p) => { const l = labels(p); return p.fotos.filter((f) => f.schaden).sort((a, b) => ordnung(l, a) - ordnung(l, b)); };
  const ordnung = (l, f) => { const s = l.get(f.id) || "V0"; return (s[0] === "V" ? 0 : 10000) + parseInt(s.slice(1), 10); };

  /* Arbeitszeit aus "08:30" und "12:45"; null, wenn unvollständig oder Ende vor Beginn */
  const minuten = (s) => { const m = /^(\d{1,2}):(\d{2})$/.exec(s || ""); return m ? +m[1] * 60 + +m[2] : null; };
  function dauer(p) {
    const a = minuten(p.zeiten && p.zeiten.beginn), b = minuten(p.zeiten && p.zeiten.ende);
    if (a === null || b === null || b < a) return null;
    return b - a;
  }
  const fmtDauer = (min) => (min === null || min === undefined ? "" : `${Math.floor(min / 60)}:${String(min % 60).padStart(2, "0")} h`);
  const jetztHHMM = (d = new Date()) => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;

  /* Begleittext für WhatsApp oder E-Mail */
  function nachricht(p, einst, tpl) {
    const fotos = p.fotos.length, sch = p.fotos.filter((f) => f.schaden).length;
    const teile = [
      `Guten Tag${p.kunde.name ? " " + p.kunde.name : ""},`,
      "",
      `anbei erhalten Sie das ${tpl.titel} ${p.nr}${p.ort ? ` für ${p.ort}` : ""}${p.datum ? ` vom ${fmtDay(p.datum)}` : ""}.`,
      `Es enthält ${fotos} ${fotos === 1 ? "Foto" : "Fotos"}${sch ? `, ${sch} ${sch === 1 ? "dokumentierten Schaden" : "dokumentierte Schäden"}` : ""} und die Unterschriften.`,
      p.pruefcode ? `Prüfcode: ${p.pruefcode}` : "",
      "",
      einst.telefon ? `Bei Fragen erreichen Sie uns unter ${einst.telefon}.` : "",
      einst.telefon ? "" : null,
      "Viele Grüße",
      p.mitarbeiter || einst.inhaber || "",
      einst.firma || "",
    ];
    return teile.filter((x) => x !== null).join("\n").replace(/\n{3,}/g, "\n\n").trim();
  }

  return { normalize, raeumeAus, raumName, gruppen, labels, schaeden, dauer, fmtDauer, minuten, jetztHHMM, nachricht };
})();
