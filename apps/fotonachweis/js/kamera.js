/* FotoNachweis – Vergleichskamera.
   Das Vorher-Foto liegt halb durchsichtig über dem Kamerabild. So entsteht das Nachher-Foto aus demselben Winkel,
   und Vorher und Nachher lassen sich im PDF direkt vergleichen. Das Foto wird auf das Seitenverhältnis des Vorher-Fotos zugeschnitten. */
FN.kamera = (() => {
  const { esc } = FN.util;
  const ic = FN.icon;
  const moeglich = () => !window.FN_ARTIFACT && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) && window.isSecureContext !== false;

  /* referenzen: [{ url, w, h, label }], onFoto(blob) speichert das Foto */
  async function oeffnen({ titel, referenzen, onFoto }) {
    if (!referenzen.length) return;
    let i = 0, stream = null, fertig = 0;
    const el = document.createElement("div");
    el.className = "ansicht kamera";
    el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", titel);
    const zuvor = document.activeElement;
    const schliessen = () => {
      if (stream) stream.getTracks().forEach((t) => t.stop());
      stream = null;
      el.remove(); document.removeEventListener("keydown", taste); document.body.classList.remove("no-scroll");
      if (zuvor && zuvor.isConnected) zuvor.focus({ preventScroll: true });
    };
    const taste = (e) => { if (e.key === "Escape") schliessen(); };
    document.addEventListener("keydown", taste);
    el.innerHTML = `<div class="ansicht-top"><div class="vorschau-titel"><strong>${esc(titel)}</strong><span id="kamera-info"></span></div><button class="btn btn-ghost-inv" data-zu>${ic("x")} Fertig</button></div>
      <div class="kamera-mitte"><div class="kamera-buehne"><video playsinline muted autoplay aria-label="Kamerabild"></video><img class="kamera-vorlage" alt=""><p class="kamera-status" role="status">Kamera wird gestartet …</p></div></div>
      <div class="kamera-unten">
        <label class="kamera-regler"><span>Vorlage</span><input type="range" min="0" max="85" value="45" data-deckung aria-label="Deckkraft des Vorher-Fotos"></label>
        <div class="kamera-reihe"><div class="kamera-refs" role="group" aria-label="Vorher-Fotos">${referenzen.map((r, k) => `<button class="kamera-ref" data-ref="${k}" aria-label="Vorlage ${esc(r.label)}"><img src="${esc(r.url)}" alt=""><span>${esc(r.label)}</span></button>`).join("")}</div>
        <button class="kamera-ausloeser" data-foto aria-label="Foto aufnehmen" disabled><span></span></button></div>
      </div>`;
    document.body.appendChild(el); document.body.classList.add("no-scroll");
    const video = el.querySelector("video"), vorlage = el.querySelector(".kamera-vorlage"), status = el.querySelector(".kamera-status");
    const ausloeser = el.querySelector("[data-foto]"), info = el.querySelector("#kamera-info"), buehne = el.querySelector(".kamera-buehne");
    const zeigen = () => {
      const r = referenzen[i];
      vorlage.src = r.url;
      buehne.style.setProperty("--ar", String(r.w / r.h));
      el.querySelectorAll(".kamera-ref").forEach((b, k) => { b.setAttribute("aria-current", k === i ? "true" : "false"); b.classList.toggle("erledigt", k < fertig && k !== i); });
      info.textContent = `Vorlage ${r.label} · ${i + 1} von ${referenzen.length}${fertig ? ` · ${fertig} aufgenommen` : ""}`;
    };
    zeigen();
    vorlage.style.opacity = "0.45";
    el.addEventListener("input", (e) => { if (e.target.matches("[data-deckung]")) vorlage.style.opacity = String(e.target.value / 100); });
    el.addEventListener("click", async (e) => {
      if (e.target.closest("[data-zu]")) { schliessen(); return; }
      const ref = e.target.closest("[data-ref]");
      if (ref) { i = +ref.dataset.ref; zeigen(); return; }
      if (e.target.closest("[data-foto]") && stream && video.videoWidth) {
        ausloeser.disabled = true;
        try {
          const blob = await aufnehmen(video, referenzen[i]);
          buehne.classList.add("blitz"); setTimeout(() => buehne.classList.remove("blitz"), 220);
          await onFoto(blob);
          fertig++;
          if (i < referenzen.length - 1) { i++; zeigen(); }
          else { info.textContent = `Alle ${referenzen.length} Vergleichsfotos aufgenommen`; setTimeout(() => { if (el.isConnected) schliessen(); }, 700); }
        } catch (err) {
          status.hidden = false; status.textContent = "Das Foto konnte nicht gespeichert werden. Bitte noch einmal versuchen.";
        } finally { ausloeser.disabled = false; }
      }
    });
    el.querySelector("[data-zu]").focus();
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1440 } }, audio: false });
      if (!el.isConnected) { stream.getTracks().forEach((t) => t.stop()); return; }
      video.srcObject = stream;
      await video.play().catch(() => {});
      status.hidden = true; ausloeser.disabled = false;
      el.dataset.bereit = "1";
    } catch (e) {
      const name = (e && e.name) || "";
      status.textContent = name === "NotAllowedError" || name === "SecurityError"
        ? "Kein Zugriff auf die Kamera. Bitte den Zugriff in den Einstellungen des Browsers erlauben oder die normale Kamera mit »Foto« nutzen."
        : "Die Kamera lässt sich hier nicht starten. Bitte die normale Kamera mit »Foto« nutzen.";
    }
  }

  /* Bild aus dem Video im Seitenverhältnis der Vorlage ausschneiden (wie auf dem Bildschirm zu sehen) */
  function aufnehmen(video, ref) {
    const vw = video.videoWidth, vh = video.videoHeight, ar = ref.w / ref.h;
    let sw = vw, sh = vw / ar;
    if (sh > vh) { sh = vh; sw = vh * ar; }
    const s = Math.min(1, 1600 / Math.max(sw, sh));
    const c = document.createElement("canvas");
    c.width = Math.round(sw * s); c.height = Math.round(sh * s);
    c.getContext("2d").drawImage(video, (vw - sw) / 2, (vh - sh) / 2, sw, sh, 0, 0, c.width, c.height);
    return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("Bild fehlt"))), "image/jpeg", 0.92));
  }

  return { moeglich, oeffnen };
})();
