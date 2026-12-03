/* FotoNachweis – Fotos verkleinern und Schäden markieren (Kreis, Pfeil, Stift) */
FN.image = (() => {
  const RED = "#E0261B";

  async function loadBitmap(blob) {
    if (window.createImageBitmap) {
      try { return await createImageBitmap(blob, { imageOrientation: "from-image" }); } catch (e) { /* weiter mit <img> */ }
    }
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(blob);
      const im = new Image();
      im.onload = () => { res(im); setTimeout(() => URL.revokeObjectURL(url), 2000); };
      im.onerror = () => { URL.revokeObjectURL(url); rej(new Error("Dieses Bildformat kann der Browser nicht lesen.")); };
      im.src = url;
    });
  }
  const sizeOf = (b) => ({ w: b.naturalWidth || b.width, h: b.naturalHeight || b.height });
  const toJpeg = (canvas, q) => new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error("Bild konnte nicht gespeichert werden."))), "image/jpeg", q));

  /* Auf höchstens 1600 px verkleinern: ca. 200–400 KB pro Foto, gut genug für jedes Gutachten */
  async function compress(blob, max = 1600, q = 0.72) {
    const bmp = await loadBitmap(blob);
    const { w, h } = sizeOf(bmp);
    const s = Math.min(1, max / Math.max(w, h));
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(w * s)); c.height = Math.max(1, Math.round(h * s));
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(bmp, 0, 0, c.width, c.height);
    if (bmp.close) bmp.close();
    return { blob: await toJpeg(c, q), w: c.width, h: c.height };
  }

  /* Zeichnet Markierungen; Koordinaten in Bildpixeln, k = Maßstab Bild -> Canvas */
  function drawShapes(ctx, shapes, k, lw, farbe = RED) {
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    for (const sh of shapes) {
      for (const pass of [0, 1]) {
        ctx.strokeStyle = pass ? farbe : "rgba(255,255,255,.85)";
        ctx.lineWidth = (pass ? lw : lw * 1.9) * k;
        ctx.beginPath();
        const [a, b] = sh.pts;
        if (sh.tool === "kreis") {
          const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2;
          const rx = Math.max(Math.abs(b[0] - a[0]) / 2, lw * 2), ry = Math.max(Math.abs(b[1] - a[1]) / 2, lw * 2);
          ctx.ellipse(cx * k, cy * k, rx * k, ry * k, 0, 0, Math.PI * 2);
        } else if (sh.tool === "pfeil") {
          const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), hl = lw * 4.5;
          ctx.moveTo(a[0] * k, a[1] * k); ctx.lineTo(b[0] * k, b[1] * k);
          for (const d of [-0.5, 0.5]) {
            ctx.moveTo(b[0] * k, b[1] * k);
            ctx.lineTo((b[0] - hl * Math.cos(ang + d)) * k, (b[1] - hl * Math.sin(ang + d)) * k);
          }
        } else {
          sh.pts.forEach((p, i) => (i ? ctx.lineTo(p[0] * k, p[1] * k) : ctx.moveTo(p[0] * k, p[1] * k)));
          if (sh.pts.length === 1) ctx.lineTo(sh.pts[0][0] * k + 0.1, sh.pts[0][1] * k);
        }
        ctx.stroke();
      }
    }
  }

  /* Vollbild-Editor. Ergebnis: neues JPEG oder null (abgebrochen / nichts markiert).
     Farbe je nach Zweck: Rot für Schäden, Grün für »Bleibt«, Orange für Wertanrechnung. */
  function annotate(blob, { titel = "Schaden markieren", farbe = RED } = {}) {
    return new Promise(async (resolve) => {
      let bmp;
      try { bmp = await loadBitmap(blob); } catch (e) { resolve(null); return; }
      const { w, h } = sizeOf(bmp);
      const lw = Math.max(4, Math.round(Math.max(w, h) / 170));
      const shapes = [];
      let tool = "kreis", cur = null, k = 1, dpr = 1;
      const el = document.createElement("div");
      el.className = "editor";
      el.setAttribute("role", "dialog");
      el.setAttribute("aria-modal", "true");
      el.setAttribute("aria-label", titel);
      el.innerHTML = `
        <div class="ed-top">
          <button class="btn btn-ghost-inv" data-ed="cancel">Abbrechen</button>
          <strong>${titel}</strong>
          <button class="btn btn-primary" data-ed="save">${FN.icon("check")} Fertig</button>
        </div>
        <div class="ed-stage"><canvas aria-label="Foto zum Markieren"></canvas></div>
        <p class="ed-hint">Tippe auf die Stelle oder ziehe mit dem Finger.</p>
        <div class="ed-tools" role="toolbar" aria-label="Werkzeuge">
          <button data-tool="kreis" aria-pressed="true">${FN.icon("circle")}<span>Kreis</span></button>
          <button data-tool="pfeil" aria-pressed="false">${FN.icon("arrow")}<span>Pfeil</span></button>
          <button data-tool="stift" aria-pressed="false">${FN.icon("scribble")}<span>Stift</span></button>
          <button data-ed="undo">${FN.icon("undo")}<span>Zurück</span></button>
        </div>`;
      document.body.appendChild(el);
      document.body.classList.add("no-scroll");
      el.style.setProperty("--ed-farbe", farbe);
      const stage = el.querySelector(".ed-stage"), cv = el.querySelector("canvas"), ctx = cv.getContext("2d");

      function layout() {
        const r = stage.getBoundingClientRect();
        k = Math.min(r.width / w, r.height / h);
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        cv.style.width = `${Math.round(w * k)}px`; cv.style.height = `${Math.round(h * k)}px`;
        cv.width = Math.round(w * k * dpr); cv.height = Math.round(h * k * dpr);
        draw();
      }
      function draw() {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(bmp, 0, 0, cv.width, cv.height);
        drawShapes(ctx, cur ? shapes.concat([cur]) : shapes, k * dpr, lw, farbe);
      }
      const pt = (e) => { const r = cv.getBoundingClientRect(); return [Math.max(0, Math.min(w, (e.clientX - r.left) / k)), Math.max(0, Math.min(h, (e.clientY - r.top) / k))]; };
      cv.addEventListener("pointerdown", (e) => { e.preventDefault(); cv.setPointerCapture(e.pointerId); const p = pt(e); cur = { tool, pts: [p, p] }; if (tool === "stift") cur.pts = [p]; draw(); });
      cv.addEventListener("pointermove", (e) => { if (!cur) return; const p = pt(e); if (tool === "stift") cur.pts.push(p); else cur.pts[1] = p; draw(); });
      const end = () => {
        if (!cur) return;
        const [a, b] = cur.pts;
        if (cur.tool !== "stift" && Math.hypot(b[0] - a[0], b[1] - a[1]) < lw * 2) {
          const r = Math.min(w, h) * 0.07; // Antippen = Kreis bzw. kurzer Pfeil an dieser Stelle
          cur.pts = cur.tool === "kreis" ? [[a[0] - r, a[1] - r], [a[0] + r, a[1] + r]] : [[a[0] - r * 2, a[1] + r * 2], a];
        }
        shapes.push(cur); cur = null; draw();
      };
      cv.addEventListener("pointerup", end);
      cv.addEventListener("pointercancel", () => { cur = null; draw(); });

      const close = (result) => {
        window.removeEventListener("resize", layout); document.removeEventListener("keydown", onKey);
        el.remove(); document.body.classList.remove("no-scroll");
        if (bmp.close) bmp.close();
        resolve(result);
      };
      const onKey = (e) => { if (e.key === "Escape") close(null); };
      el.addEventListener("click", async (e) => {
        const t = e.target.closest("[data-tool]");
        if (t) { tool = t.dataset.tool; el.querySelectorAll("[data-tool]").forEach((b) => b.setAttribute("aria-pressed", String(b === t))); return; }
        const a = e.target.closest("[data-ed]");
        if (!a) return;
        if (a.dataset.ed === "undo") { shapes.pop(); draw(); }
        if (a.dataset.ed === "cancel") close(null);
        if (a.dataset.ed === "save") {
          if (!shapes.length) { close(null); return; }
          const c = document.createElement("canvas"); c.width = w; c.height = h;
          const x = c.getContext("2d"); x.drawImage(bmp, 0, 0, w, h); drawShapes(x, shapes, 1, lw, farbe);
          const out = await toJpeg(c, 0.82);
          close(out);
        }
      });
      window.addEventListener("resize", layout);
      document.addEventListener("keydown", onKey);
      requestAnimationFrame(layout);
      el.querySelector('[data-ed="save"]').focus();
    });
  }

  const GRUEN = "#16934F", ORANGE = "#D9730D";
  return { compress, annotate, drawShapes, loadBitmap, RED, GRUEN, ORANGE };
})();
