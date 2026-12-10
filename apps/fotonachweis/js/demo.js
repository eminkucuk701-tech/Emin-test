/* FotoNachweis – Beispieldaten für die Vorführung (nur wenn window.FN_DEMO gesetzt ist).
   Die "Fotos" sind gezeichnete Beispielbilder und als solche beschriftet. */
FN.demo = (() => {
  const W = 1200, H = 900;
  if (!CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h) { this.rect(x, y, w, h); };
  }
  let zufall = 7;
  const rnd = () => { zufall = (zufall * 16807) % 2147483647; return zufall / 2147483647; };

  function room(ctx, { wand = ["#E9E3D6", "#D9D1C0"], boden = "#A87C52", dunkel = false } = {}) {
    let g = ctx.createLinearGradient(0, 0, 0, 560);
    g.addColorStop(0, wand[0]); g.addColorStop(1, wand[1]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, 560);
    g = ctx.createLinearGradient(0, 560, 0, H);
    g.addColorStop(0, boden); g.addColorStop(1, shade(boden, -40));
    ctx.fillStyle = g; ctx.fillRect(0, 560, W, H - 560);
    ctx.strokeStyle = "rgba(0,0,0,.18)"; ctx.lineWidth = 2;
    for (let i = -8; i <= 8; i++) { ctx.beginPath(); ctx.moveTo(600 + i * 60, 560); ctx.lineTo(600 + i * 190, H); ctx.stroke(); }
    ctx.fillStyle = "#F4F1EA"; ctx.fillRect(0, 548, W, 14);
    if (!dunkel) {
      g = ctx.createLinearGradient(0, 110, 0, 380); g.addColorStop(0, "#9CC3E6"); g.addColorStop(1, "#DDEBF5");
      ctx.fillStyle = "#F7F5F0"; ctx.fillRect(742, 102, 316, 296);
      ctx.fillStyle = g; ctx.fillRect(758, 118, 284, 264);
      ctx.fillStyle = "#F7F5F0"; ctx.fillRect(894, 118, 12, 264); ctx.fillRect(758, 244, 284, 12);
    }
    ctx.fillStyle = shade(wand[1], -18); ctx.fillRect(110, 190, 210, 372);
    ctx.fillStyle = shade(wand[1], -30); ctx.beginPath(); ctx.arc(290, 390, 8, 0, 7); ctx.fill();
  }
  function shade(hex, d) {
    const n = parseInt(hex.slice(1), 16);
    const c = (v) => Math.max(0, Math.min(255, v + d));
    return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`;
  }
  function karton(ctx, x, y, w, h) {
    ctx.fillStyle = "#B98A57"; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "#A47645"; ctx.fillRect(x + w * 0.72, y, w * 0.28, h);
    ctx.fillStyle = "rgba(240,230,200,.75)"; ctx.fillRect(x + w * 0.44, y, w * 0.1, h * 0.35);
    ctx.strokeStyle = "rgba(60,40,20,.35)"; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
  }
  function sofa(ctx, x, y) {
    ctx.fillStyle = "#5B6B4E"; ctx.beginPath(); ctx.roundRect(x, y, 380, 170, 26); ctx.fill();
    ctx.fillStyle = "#6E7F60"; ctx.beginPath(); ctx.roundRect(x + 24, y + 60, 160, 80, 14); ctx.fill(); ctx.beginPath(); ctx.roundRect(x + 196, y + 60, 160, 80, 14); ctx.fill();
    ctx.fillStyle = "#3D2B1F"; ctx.fillRect(x + 20, y + 170, 16, 22); ctx.fillRect(x + 344, y + 170, 16, 22);
  }
  function sack(ctx, x, y, r) {
    ctx.fillStyle = "#23272B"; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.8, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.beginPath(); ctx.ellipse(x - r * 0.35, y - r * 0.3, r * 0.28, r * 0.16, -0.6, 0, 7); ctx.fill();
  }
  function textur(ctx, n = 9000) {
    for (let i = 0; i < n; i++) { ctx.fillStyle = rnd() > 0.5 ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.05)"; ctx.fillRect(rnd() * W, rnd() * H, 2, 2); }
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.85);
    g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.28)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  function etikett(ctx) {
    ctx.font = "600 26px system-ui, sans-serif";
    const t = "BEISPIELBILD", w = ctx.measureText(t).width;
    ctx.fillStyle = "rgba(0,0,0,.55)"; ctx.fillRect(W - w - 44, H - 62, w + 28, 40);
    ctx.fillStyle = "#fff"; ctx.fillText(t, W - w - 30, H - 33);
  }
  const SZENEN = {
    zimmerVoll(ctx) {
      room(ctx); sofa(ctx, 360, 470);
      karton(ctx, 820, 520, 170, 130); karton(ctx, 850, 420, 140, 100); karton(ctx, 1000, 560, 150, 120);
      sack(ctx, 230, 760, 70); sack(ctx, 330, 790, 60);
      ctx.strokeStyle = "#4A3A2A"; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(1120, 300); ctx.lineTo(1120, 520); ctx.stroke();
      ctx.fillStyle = "#E8D9B5"; ctx.beginPath(); ctx.moveTo(1070, 300); ctx.lineTo(1170, 300); ctx.lineTo(1150, 240); ctx.lineTo(1090, 240); ctx.fill();
    },
    schaden(ctx) {
      room(ctx, { wand: ["#E7E2D8", "#D8D2C5"] });
      ctx.strokeStyle = "#5B3A22"; ctx.lineWidth = 5; ctx.beginPath();
      ctx.moveTo(470, 700); ctx.lineTo(540, 690); ctx.lineTo(600, 712); ctx.lineTo(690, 698); ctx.lineTo(740, 716); ctx.stroke();
      ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(500, 704); ctx.lineTo(560, 698); ctx.stroke();
      FN.image.drawShapes(ctx, [{ tool: "kreis", pts: [[420, 630], [800, 780]] }], 1, 8);
    },
    keller(ctx) {
      room(ctx, { wand: ["#B9B6AE", "#9C988F"], boden: "#7C7A74", dunkel: true });
      ctx.fillStyle = "#6B5A45";
      for (const y of [260, 400, 540]) ctx.fillRect(620, y, 460, 16);
      ctx.fillRect(620, 240, 14, 330); ctx.fillRect(1066, 240, 14, 330);
      karton(ctx, 650, 300, 120, 100); karton(ctx, 790, 320, 100, 80); karton(ctx, 660, 450, 150, 90);
      ctx.fillStyle = "#C7C9CC"; ctx.fillRect(930, 460, 60, 80); ctx.fillRect(1000, 470, 50, 70);
      sack(ctx, 300, 720, 80);
    },
    zimmerLeer(ctx) { room(ctx, { boden: "#B08458" }); ctx.fillStyle = "rgba(255,255,255,.10)"; ctx.beginPath(); ctx.ellipse(880, 700, 260, 60, -0.2, 0, 7); ctx.fill(); },
    kellerLeer(ctx) { room(ctx, { wand: ["#BDBAB2", "#A19D94"], boden: "#83817B", dunkel: true }); ctx.fillStyle = "#6B5A45"; ctx.fillRect(620, 240, 14, 330); ctx.fillRect(1066, 240, 14, 330); for (const y of [260, 400, 540]) ctx.fillRect(620, y, 460, 16); },
    kueche(ctx) {
      room(ctx, { wand: ["#EDE6D8", "#DDD3C1"], boden: "#8F8A82" });
      ctx.fillStyle = "#C9CED2"; ctx.fillRect(60, 360, 640, 200);
      ctx.fillStyle = "#AEB5BA"; for (let x = 70; x < 690; x += 160) ctx.fillRect(x, 380, 150, 170);
      ctx.fillStyle = "#3F474D"; ctx.fillRect(50, 340, 660, 26);
      ctx.fillStyle = "#D8DCDF"; ctx.fillRect(60, 120, 640, 150);
      ctx.strokeStyle = "rgba(0,0,0,.18)"; ctx.lineWidth = 3; for (let x = 220; x < 700; x += 160) { ctx.beginPath(); ctx.moveTo(x, 120); ctx.lineTo(x, 270); ctx.stroke(); }
      karton(ctx, 120, 250, 120, 92); karton(ctx, 270, 270, 100, 72); sack(ctx, 520, 760, 74); karton(ctx, 820, 560, 160, 120);
      ctx.fillStyle = "#8C3B2E"; ctx.fillRect(420, 296, 70, 46); ctx.fillStyle = "#E7E1D2"; ctx.fillRect(560, 300, 56, 42);
    },
    kuecheSauber(ctx) {
      room(ctx, { wand: ["#EFE9DC", "#E0D7C6"], boden: "#97928A" });
      ctx.fillStyle = "#CDD2D6"; ctx.fillRect(60, 360, 640, 200);
      ctx.fillStyle = "#B4BBC0"; for (let x = 70; x < 690; x += 160) ctx.fillRect(x, 380, 150, 170);
      ctx.fillStyle = "#3F474D"; ctx.fillRect(50, 340, 660, 26);
      ctx.fillStyle = "#DDE1E4"; ctx.fillRect(60, 120, 640, 150);
      ctx.strokeStyle = "rgba(0,0,0,.18)"; ctx.lineWidth = 3; for (let x = 220; x < 700; x += 160) { ctx.beginPath(); ctx.moveTo(x, 120); ctx.lineTo(x, 270); ctx.stroke(); }
      ctx.fillStyle = "rgba(255,255,255,.16)"; ctx.beginPath(); ctx.ellipse(700, 740, 300, 70, -0.15, 0, 7); ctx.fill();
    },
    kommode(ctx) {
      room(ctx, { wand: ["#E6DECF", "#D3C8B3"], boden: "#9A6E47" });
      ctx.fillStyle = "#6E4126"; ctx.fillRect(430, 300, 440, 270);
      ctx.fillStyle = "#86532F"; ctx.fillRect(414, 284, 472, 22);
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = "#7B4A2B"; ctx.fillRect(452, 322 + i * 80, 396, 68);
        ctx.strokeStyle = "rgba(30,15,5,.45)"; ctx.lineWidth = 3; ctx.strokeRect(452, 322 + i * 80, 396, 68);
        ctx.fillStyle = "#D9B26A";
        for (const x of [560, 740]) { ctx.beginPath(); ctx.arc(x, 356 + i * 80, 9, 0, 7); ctx.fill(); }
      }
      ctx.fillStyle = "#4A2A17"; ctx.fillRect(440, 570, 26, 40); ctx.fillRect(834, 570, 26, 40);
      ctx.fillStyle = "#2F3A40"; ctx.fillRect(644, 204, 12, 82);
      ctx.fillStyle = "#EEDDB4"; ctx.beginPath(); ctx.moveTo(592, 206); ctx.lineTo(708, 206); ctx.lineTo(682, 146); ctx.lineTo(618, 146); ctx.closePath(); ctx.fill();
    },
    fund(ctx) {
      let g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#8B5E3C"); g.addColorStop(1, "#6C472D");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "rgba(0,0,0,.13)"; ctx.lineWidth = 3;
      for (let y = 30; y < H; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.bezierCurveTo(300, y + 18, 800, y - 18, W, y + 6); ctx.stroke(); }
      ctx.save(); ctx.translate(390, 460); ctx.rotate(-0.12);
      ctx.fillStyle = "#8FB28A"; ctx.fillRect(-210, -215, 300, 120);
      ctx.fillStyle = "#C9A55C"; ctx.fillRect(-150, -240, 300, 120);
      ctx.fillStyle = "#F1E9D6"; ctx.fillRect(-270, -150, 540, 310);
      ctx.strokeStyle = "rgba(120,100,70,.55)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-270, -150); ctx.lineTo(0, 40); ctx.lineTo(270, -150); ctx.stroke();
      ctx.restore();
      ctx.save(); ctx.translate(880, 330); ctx.rotate(0.18);
      ctx.fillStyle = "#9E2B25"; ctx.fillRect(-120, -165, 240, 330);
      ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.fillRect(-80, -100, 160, 18); ctx.fillRect(-80, -66, 110, 12);
      ctx.restore();
      ctx.strokeStyle = "#E2B93B"; ctx.lineWidth = 16; ctx.beginPath(); ctx.ellipse(880, 712, 62, 54, 0.3, 0, 7); ctx.stroke();
      ctx.fillStyle = "#DDF3FF"; ctx.beginPath(); ctx.moveTo(918, 640); ctx.lineTo(944, 614); ctx.lineTo(970, 640); ctx.lineTo(944, 666); ctx.closePath(); ctx.fill();
    },
    dachboden(ctx) {
      let g = ctx.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, "#D2C4AA"); g.addColorStop(1, "#B8A88B");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, 560);
      g = ctx.createLinearGradient(0, 560, 0, H); g.addColorStop(0, "#8A6A48"); g.addColorStop(1, "#5E452F");
      ctx.fillStyle = g; ctx.fillRect(0, 560, W, H - 560);
      ctx.strokeStyle = "rgba(0,0,0,.2)"; ctx.lineWidth = 2;
      for (let x = -200; x < W + 200; x += 90) { ctx.beginPath(); ctx.moveTo(x, 560); ctx.lineTo(x + (x - 600) * 0.6, H); ctx.stroke(); }
      ctx.fillStyle = "#6B5038";
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(430, 0); ctx.lineTo(0, 480); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(W - 430, 0); ctx.lineTo(W, 480); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#4E3926"; ctx.lineWidth = 18;
      for (const x of [150, 300]) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(0, x * 1.12); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(W - x, 0); ctx.lineTo(W, x * 1.12); ctx.stroke();
      }
      ctx.fillStyle = "#F1EDE4"; ctx.fillRect(520, 60, 160, 120); ctx.fillStyle = "#A8C8E2"; ctx.fillRect(532, 72, 136, 96);
      karton(ctx, 230, 560, 170, 130); karton(ctx, 260, 462, 140, 100); karton(ctx, 770, 600, 190, 120);
      ctx.fillStyle = "#5C4636"; ctx.fillRect(470, 610, 230, 140); ctx.fillStyle = "#3A2B20"; ctx.fillRect(560, 590, 50, 22);
      ctx.strokeStyle = "rgba(0,0,0,.3)"; ctx.lineWidth = 3; ctx.strokeRect(470, 610, 230, 140);
      sack(ctx, 1030, 790, 70);
    },
    bad(ctx) {
      room(ctx, { wand: ["#E4EEF0", "#CFDDE0"], boden: "#9AA6A8" });
      ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.lineWidth = 2;
      for (let x = 0; x < W; x += 80) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 548); ctx.stroke(); }
      for (let y = 0; y < 548; y += 80) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      ctx.fillStyle = "#FBFCFC"; ctx.beginPath(); ctx.roundRect(420, 380, 320, 120, 30); ctx.fill();
      ctx.fillStyle = "#AEB7BA"; ctx.fillRect(560, 340, 40, 44);
    },
  };
  function foto(name) {
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const ctx = c.getContext("2d");
    SZENEN[name](ctx); textur(ctx); etikett(ctx);
    return new Promise((res) => c.toBlob((b) => res(b), "image/jpeg", 0.72));
  }
  function logo() {
    const c = document.createElement("canvas"); c.width = 520; c.height = 160;
    const x = c.getContext("2d");
    x.fillStyle = "#1F3B73"; x.beginPath(); x.roundRect(8, 16, 128, 128, 26); x.fill();
    x.strokeStyle = "#fff"; x.lineWidth = 9; x.lineJoin = "round";
    x.beginPath(); x.moveTo(36, 60); x.lineTo(72, 42); x.lineTo(108, 60); x.lineTo(108, 104); x.lineTo(72, 122); x.lineTo(36, 104); x.closePath(); x.stroke();
    x.beginPath(); x.moveTo(36, 60); x.lineTo(72, 78); x.lineTo(108, 60); x.moveTo(72, 78); x.lineTo(72, 122); x.stroke();
    x.fillStyle = "#1F3B73"; x.font = "800 50px system-ui, sans-serif"; x.fillText("MUSTER", 158, 82);
    x.fillStyle = "#4B5A6B"; x.font = "500 24px system-ui, sans-serif"; x.fillText("Entrümpelung Rhein-Main", 160, 118);
    return c.toDataURL("image/png");
  }
  /* Handschrift-ähnliche Unterschrift aus Schleifen */
  function unterschrift(s = 1) {
    const striche = [], pts = [];
    for (let i = 0; i <= 120; i++) {
      const t = i / 120;
      pts.push([+(0.08 + 0.62 * t + 0.03 * Math.sin(t * Math.PI * (10 + s * 2))).toFixed(4), +(0.2 + 0.055 * Math.sin(t * Math.PI * (7 + s)) * (1 - 0.4 * t) - 0.02 * Math.cos(t * Math.PI * 22)).toFixed(4)]);
    }
    striche.push(pts);
    striche.push([[0.14, 0.27], [0.4, 0.262], [0.62, 0.27], [0.74, 0.258]]);
    return striche;
  }

  const fotoCache = new Map();
  async function addFoto(store, p, name, phase, zeit, notiz = "", { raum = "", markiert = false, schaden = false, art = null, wert = "" } = {}) {
    if (!fotoCache.has(name)) fotoCache.set(name, await (await foto(name)).arrayBuffer());
    const id = FN.util.uid();
    await store.putPhoto({ id, protokollId: p.id, type: "image/jpeg", buf: fotoCache.get(name).slice(0), orig: null });
    const r = raum && p.raeume.find((x) => x.name === raum);
    p.fotos.push({ id, phase, zeit: zeit.toISOString(), quelle: "kamera", notiz, markiert, schaden, art, wert, raum: r ? r.id : null, w: W, h: H });
  }
  const zeit = (d) => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;

  async function seed({ S, makeProtocol, finalize, gewaehren, store, saveEinst }) {
    const jetzt = new Date();
    const tag = (d, h, m) => { const x = new Date(jetzt); x.setDate(x.getDate() + d); x.setHours(h, m, 0, 0); return x; };
    Object.assign(S.einst, {
      firma: "Muster Entrümpelung Rhein-Main", inhaber: "Tom Berger (Beispiel)", strasse: "Musterweg 7", ort: "60311 Frankfurt am Main",
      telefon: "069 123 456 78", email: "info@muster-entruempelung.example", web: "", logo: logo(), farbe: "#1F3B73", mitarbeiter: "Tom Berger", praefix: "FP",
      bewertung: "https://g.page/r/muster-entruempelung-beispiel/review",
      // Schneller Ablauf mit gespeicherter Unterschrift, wie nach dem ersten echten Einsatz
      ablauf: "schnell", sig: { name: "Tom Berger", striche: unterschrift(2) },
      widerruf: true,
      // Beispiel-IBAN aus der Bankdokumentation: In der Vorführung bitte nichts überweisen
      iban: "DE89370400440532013000", kontoinhaber: "Muster Entrümpelung Rhein-Main", girocode: true,
    });
    // Auftragsbedingungen aus der Vorlage, Platzhalter ausgefüllt
    S.einst.agb = FN.protokoll.agbVorlage(S.einst).replace(/\[Zahlungsweise[^\]]*\]/, "vor Ort per Überweisung (GiroCode) oder in bar, sonst innerhalb von 7 Tagen nach Rechnung");

    /* 1. Abgeschlossen: Wohnungsübergabe, Kunde nicht anwesend (vor 6 Tagen) */
    const a = makeProtocol(FN.template("uebergabe"), tag(-6, 10, 0), "ausfuehrlich");
    Object.assign(a, { ort: "Gutleutstraße 41, 2. OG rechts, 60329 Frankfurt", auftrag: "Übergabe nach Entrümpelung", datum: FN.util.isoDay(tag(-6, 10, 0)), mitarbeiter: "Tom Berger" });
    a.kunde = { name: "Hausverwaltung Mainblick (Beispiel)", telefon: "", email: "" };
    a.felder = { art: "Auszug", partei: "Hausverwaltung" };
    a.pruefliste.forEach((x) => { x.ok = true; });
    a.zaehler.forEach((z, i) => { z.nummer = `1ESY${71203 + i * 7}`; z.stand = ["18.432,7", "2.981,4", "412,05", "188,31", "6.115"][i] || ""; });
    a.schluessel.forEach((s, i) => { s.anzahl = ["2", "2", "1", "1"][i] || ""; });
    await addFoto(store, a, "zimmerLeer", "vorher", tag(-6, 10, 4), "Wohnzimmer, leer übergeben", { raum: "Wohnzimmer" });
    await addFoto(store, a, "kuecheSauber", "vorher", tag(-6, 10, 6), "Küche gereinigt, Geräte bleiben", { raum: "Küche" });
    await addFoto(store, a, "bad", "vorher", tag(-6, 10, 7), "Bad ohne Schäden", { raum: "Bad" });
    a.zeiten = { beginn: zeit(tag(-6, 10, 0)), ende: zeit(tag(-6, 10, 20)) };
    a.unterschriften.mitarbeiter = { name: "Tom Berger", striche: unterschrift(2), png: null, zeit: null };
    a.unterschriften.kundeAbwesend = true;
    a.unterschriften.abwesendGrund = "Schlüssel an den Hausmeister übergeben, Hausverwaltung per Telefon informiert";
    await finalize(a, tag(-6, 10, 20));
    a.geaendert = tag(-6, 10, 20).toISOString();
    await store.putProtocol(a);

    /* 2. Abgeschlossen: Haushaltsauflösung (gestern) mit Freigabe vor Beginn, »Bleibt«, Wertanrechnung und Fundstück */
    const b = makeProtocol(FN.template("entruempelung"), tag(-1, 8, 40), "ausfuehrlich");
    Object.assign(b, { ort: "Lindenstraße 12, 3. OG links, 60311 Frankfurt", auftrag: "Haushaltsauflösung, Angebot 2026-118", datum: FN.util.isoDay(tag(-1, 8, 40)), mitarbeiter: "Tom Berger" });
    b.kunde = { name: "Sabine Becker (Beispiel)", telefon: "0171 0000000", email: "" };
    b.felder = { umfang: "28", entsorgung: "Wertstoffhof Frankfurt-Ost" };
    b.pruefliste.forEach((x) => { x.ok = true; });
    b.preis.festpreis = "1.890";
    b.notizen = "Fotoalben und Dokumente im Wohnzimmerschrank an Frau Becker übergeben. Keller: Regal bleibt auf Wunsch der Hausverwaltung.";
    b.zaehler.forEach((z, i) => { if (i === 0) { z.nummer = "1ESY4471209"; z.stand = "23.118,4"; } });
    b.schluessel.forEach((s, i) => { s.anzahl = ["1", "2", "1", ""][i]; });
    await addFoto(store, b, "zimmerVoll", "vorher", tag(-1, 9, 12), "Wohnzimmer vor Beginn", { raum: "Wohnzimmer" });
    await addFoto(store, b, "schaden", "vorher", tag(-1, 9, 15), "Kratzer im Parkett vor der Balkontür, ca. 25 cm, schon vorher vorhanden", { raum: "Wohnzimmer", markiert: true, schaden: true });
    await addFoto(store, b, "kommode", "vorher", tag(-1, 9, 17), "Biedermeier-Kommode, Ankauf durch die Firma", { raum: "Wohnzimmer", art: "wert", wert: "250" });
    await addFoto(store, b, "kueche", "vorher", tag(-1, 9, 18), "Einbauküche mit Geräten bleibt in der Wohnung", { raum: "Küche", art: "bleibt" });
    await addFoto(store, b, "keller", "vorher", tag(-1, 9, 21), "Kellerabteil Nr. 14, Holzregal bleibt", { raum: "Keller", art: "bleibt" });
    Object.assign(b.freigabe, { name: "Sabine Becker", rolle: "Erbe/Erbin", art: "unterschrift", striche: unterschrift(1), werbung: true, agbOk: true, verbraucher: true, sofort: true });
    b.freigabe.punkte.forEach((x) => { x.ok = true; });
    await gewaehren(b, tag(-1, 9, 26));
    // Kopie per WhatsApp geschickt, Frau Becker hat mit »Einverstanden« geantwortet
    b.freigabe.textform = { zeit: tag(-1, 9, 31).toISOString() };
    await addFoto(store, b, "fund", "fund", tag(-1, 11, 47), "Umschlag mit Bargeld und Sparbuch, im Nachttisch gefunden", { raum: "Schlafzimmer" });
    await addFoto(store, b, "zimmerLeer", "nachher", tag(-1, 15, 38), "Wohnzimmer besenrein", { raum: "Wohnzimmer" });
    await addFoto(store, b, "kuecheSauber", "nachher", tag(-1, 15, 41), "Küche leer und besenrein", { raum: "Küche" });
    await addFoto(store, b, "kellerLeer", "nachher", tag(-1, 15, 44), "Keller geräumt, Holzregal steht noch", { raum: "Keller" });
    b.zeiten = { beginn: "08:45", ende: "15:50" };
    b.anmerkungen = "Kratzer im Parkett war schon vorher da.";
    b.abnahme = "ok";
    // Vor der Abfahrt per GiroCode bezahlt: 1.890 € Festpreis minus 250 € Wertanrechnung
    b.zahlung = { art: "ueberweisung", zeit: tag(-1, 15, 49).toISOString(), betrag: 1640 };
    b.unterschriften.kunde = { name: "Sabine Becker", striche: unterschrift(1), png: null, zeit: null };
    b.unterschriften.mitarbeiter = { name: "Tom Berger", striche: unterschrift(2), png: null, zeit: null };
    await finalize(b, tag(-1, 15, 52));
    b.nachtraege = [{ id: FN.util.uid(), zeit: tag(0, 8, 5).toISOString(), text: "Frau Becker hat telefonisch bestätigt, dass die Kellertür vorher schon klemmte.", von: "Tom Berger" }];
    b.geaendert = tag(0, 8, 5).toISOString();
    await store.putProtocol(b);

    /* 3. In Arbeit: Endreinigung (heute), schneller Ablauf. Die Kundin war nicht da, deshalb ohne Unterschrift vor Beginn. */
    const c = makeProtocol(FN.template("reinigung"), tag(0, 8, 30), "schnell");
    c.freigabe = null;
    Object.assign(c, { ort: "Lindenstraße 12, 3. OG links, 60311 Frankfurt", auftrag: "Endreinigung nach Haushaltsauflösung", mitarbeiter: "Tom Berger" });
    c.kunde = { name: "Sabine Becker (Beispiel)", telefon: "0171 0000000", email: "" };
    c.felder = { art: "Endreinigung", flaeche: "74" };
    await addFoto(store, c, "kuecheSauber", "vorher", tag(0, 8, 39), "Küche vor der Reinigung", { raum: "Küche" });
    await addFoto(store, c, "bad", "vorher", tag(0, 8, 44), "", { raum: "Bad" });
    await addFoto(store, c, "zimmerLeer", "vorher", tag(0, 8, 41), "Wohnzimmer vor der Reinigung", { raum: "Wohnräume" });
    await addFoto(store, c, "kuecheSauber", "nachher", tag(0, 11, 5), "Küche fertig, Schränke innen gereinigt", { raum: "Küche" });
    c.zeiten = { beginn: "08:35", ende: "" };
    c.geaendert = tag(0, 8, 45).toISOString();
    await store.putProtocol(c);

    /* 4. In Arbeit: Keller und Dachboden (heute), schneller Ablauf: Fotos gemacht, Unterschrift des Kunden noch offen */
    const d = makeProtocol(FN.template("entruempelung"), tag(0, 9, 0), "schnell");
    Object.assign(d, { ort: "Am Mühlberg 3, 61348 Bad Homburg", auftrag: "Keller und Dachboden räumen, Angebot 2026-131", mitarbeiter: "Tom Berger" });
    d.kunde = { name: "Familie Yilmaz (Beispiel)", telefon: "0176 0000000", email: "" };
    d.raeume = FN.protokoll.raeumeAus(["Dachboden", "Keller"]);
    d.felder = { umfang: "9", entsorgung: "Wertstoffhof Bad Homburg" };
    d.preis.festpreis = "690";
    await addFoto(store, d, "dachboden", "vorher", tag(0, 9, 8), "Dachboden komplett räumen, auch die Koffer", { raum: "Dachboden" });
    await addFoto(store, d, "keller", "vorher", tag(0, 9, 12), "Holzregal bleibt, gehört zum Haus", { raum: "Keller", art: "bleibt" });
    d.freigabe.name = "Murat Yilmaz";
    d.zeiten = { beginn: "09:05", ende: "" };
    d.geaendert = tag(0, 9, 14).toISOString();
    await store.putProtocol(d);

    await saveEinst();
  }

  return { seed, unterschrift };
})();
