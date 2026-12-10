/* FotoNachweis – Lizenzprüfung.
   Eine Lizenz sieht so aus: FN1-<Daten>.<Signatur>. Die Daten nennen Firma, Paket und Ablaufdatum,
   die Signatur stammt vom geheimen Schlüssel des Verkäufers (tools/lizenz.py).
   PUB ist der öffentliche Gegenschlüssel; "python3 tools/lizenz.py init" ersetzt ihn durch deinen eigenen. */
FN.license = (() => {
  const PUB = {"kty": "EC", "crv": "P-256", "x": "qyIaOLx0VFCN52aXmxSXaAAG8ff-0N1NCv8pKet7fpY", "y": "b6vYcoYkNoDEPrYLjK9bnOYCzo7OdhiHH8C7o4-OR0A"};
  const KULANZ_TAGE = 14;
  const PAKETE = { start: "Start", betrieb: "Betrieb" };
  const norm = (s) => String(s || "").toLocaleLowerCase("de-DE").replace(/\s+/g, " ").trim();
  let keyPromise = null;

  function importKey() {
    if (!keyPromise) {
      keyPromise = (globalThis.crypto && crypto.subtle)
        ? crypto.subtle.importKey("jwk", PUB, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]).catch(() => null)
        : Promise.resolve(null);
    }
    return keyPromise;
  }

  /* Prüft nur die Signatur. Ergebnis: { daten } oder { fehler } */
  async function lesen(text) {
    const m = /^FN1-([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)$/.exec(String(text || "").replace(/\s+/g, ""));
    if (!m) return { fehler: "Das ist kein FotoNachweis-Lizenzschlüssel. Er beginnt mit FN1-." };
    const key = await importKey();
    if (!key) return { fehler: "Die Lizenz kann in diesem Browser nicht geprüft werden. Öffne die App über https." };
    let sig, daten;
    try {
      sig = FN.util.b64uToBytes(m[2]);
      daten = JSON.parse(new TextDecoder().decode(FN.util.b64uToBytes(m[1])));
    } catch (e) { return { fehler: "Der Lizenzschlüssel ist unvollständig. Bitte komplett kopieren." }; }
    if (sig.length !== 64) return { fehler: "Der Lizenzschlüssel ist unvollständig. Bitte komplett kopieren." };
    const ok = await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, key, sig, new TextEncoder().encode(m[1]));
    if (!ok) return { fehler: "Dieser Lizenzschlüssel ist nicht gültig. Bitte beim Anbieter nachfragen." };
    if (!daten || typeof daten.f !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(daten.b || "")) return { fehler: "Der Lizenzschlüssel enthält keine gültigen Angaben." };
    return { daten };
  }

  /* Status für die App:
     test        keine Lizenz eingetragen
     ok          gültig
     kulanz      abgelaufen, aber noch in den 14 Kulanztagen (PDFs ohne Hinweis, Banner in der App)
     abgelaufen  abgelaufen
     firma       Lizenz gehört zu einem anderen Firmennamen
     ungueltig   Schlüssel kaputt oder gefälscht */
  async function status(text, firma, jetzt = new Date()) {
    if (!String(text || "").trim()) return { state: "test" };
    const r = await lesen(text);
    if (r.fehler) return { state: "ungueltig", fehler: r.fehler };
    const d = r.daten;
    const info = { firma: d.f, paket: PAKETE[d.p] || d.p, bis: d.b, nr: d.n || "" };
    if (norm(d.f) !== norm(firma)) return { state: "firma", ...info };
    const [y, mo, da] = d.b.split("-").map(Number);
    const ende = new Date(y, mo - 1, da, 23, 59, 59);
    const tage = Math.floor((jetzt - ende) / 86400000);
    if (jetzt <= ende) return { state: "ok", tageRest: Math.ceil((ende - jetzt) / 86400000), ...info };
    if (tage < KULANZ_TAGE) return { state: "kulanz", kulanzRest: KULANZ_TAGE - tage, ...info };
    return { state: "abgelaufen", ...info };
  }

  const gilt = (st) => st && (st.state === "ok" || st.state === "kulanz");
  return { lesen, status, gilt, norm };
})();
