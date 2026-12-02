/* Stempeluhr Pro – Oberfläche: Terminal (Tablet im Laden) und Chef-Bereich (Handy/PC). */
(function () {
  "use strict";
  const C = window.SUCalc;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const cfg = window.SU_CONFIG || {};
  const params = new URLSearchParams(location.search);
  const SB_URL = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js";
  const LOGO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4.3l2.6 1.7M9.5 2.8h5M12 2.8V5"/></svg>';
  const CHECK = (col) => `<svg viewBox="0 0 24 24" fill="none" stroke="${col}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M7.5 12.5l3 3 6-6.5"/></svg>`;
  const EMPLOYMENT = { vollzeit: "Vollzeit", teilzeit: "Teilzeit", minijob: "Minijob", aushilfe: "Aushilfe", azubi: "Azubi", werkstudent: "Werkstudent" };
  const WD = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
  const MONTHS = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
  const monthName = (ym) => `${MONTHS[Number(ym.slice(5, 7)) - 1]} ${ym.slice(0, 4)}`;
  const shiftMonth = (ym, n) => { const [y, m] = ym.split("-").map(Number); const d = new Date(y, m - 1 + n, 1); return `${d.getFullYear()}-${C.pad(d.getMonth() + 1)}`; };
  const todayKey = () => C.dkey(new Date());
  const dmy = (k) => `${k.slice(8, 10)}.${k.slice(5, 7)}.${k.slice(0, 4)}`;
  const initials = (n) => String(n || "?").trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  const avatar = (e, cls = "") => `<span class="avatar ${cls}" style="background:${esc(e.color || "#6B7785")}" aria-hidden="true">${esc(initials(e.name))}</span>`;
  const firstName = (n) => String(n || "").split(/\s+/)[0];
  const ERR = {
    pin: "Falsche PIN.", employee: "Diese Person ist nicht mehr freigeschaltet.", device: "Dieses Gerät ist nicht mehr als Terminal freigeschaltet.",
    state: "Der Stempel-Status hat sich geändert. Bitte noch einmal versuchen.", future: "Die Uhrzeit des Geräts stimmt nicht.", too_old: "Die Buchung ist älter als 3 Tage.",
    order: "Das Ende liegt vor dem Anfang.", too_long: "Mehr als 16 Stunden am Stück. Bitte prüfen.", reason_required: "Bitte einen Grund angeben.",
    pin_taken: "Diese PIN hat schon jemand anderes.", pin_format: "Die PIN braucht genau 4 Ziffern.", pin_required: "Bitte eine PIN vergeben.",
    offline: "Keine Internetverbindung.", login: "E-Mail oder Passwort stimmt nicht.", exists: "Für diese E-Mail gibt es schon ein Konto. Bitte anmelden.",
    weak: "Das Passwort ist zu kurz (mindestens 8 Zeichen).", no_company: "Noch keine Firma angelegt.", not_found: "Nicht gefunden.", day: "Das Datum liegt zu weit zurück.",
    too_many: "Es gibt schon viele offene Anträge. Bitte beim Chef melden.", forbidden: "Keine Berechtigung.", server: "Da ist etwas schiefgelaufen. Bitte noch einmal versuchen.",
  };
  const errText = (e) => (e && (ERR[e.code] || ERR[e.error])) || (e && e.message) || ERR.server;
  let store = null;
  const ss = { get(k) { try { return sessionStorage.getItem(k); } catch (e) { return ss.mem[k] || null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { ss.mem[k] = v; } }, mem: {} };

  // ---------------------------------------------------------------- small UI kit
  let toastT = 0;
  function toast(msg) { const t = $("toast"); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => (t.hidden = true), 3200); }
  let onModalClose = null, idleT = 0;
  function openModal(html, opts = {}) {
    const m = $("modalIn"); m.className = "modal-in" + (opts.wide ? " wide" : ""); m.onclick = null; m.onkeydown = null; m.innerHTML = html; $("modal").hidden = false;
    onModalClose = opts.onClose || null; const f = m.querySelector("[data-autofocus]") || m.querySelector("input, select, button"); if (f) f.focus({ preventScroll: true }); armIdle();
  }
  function closeModal() { if ($("modal").hidden) return; $("modal").hidden = true; $("modalIn").innerHTML = ""; clearTimeout(idleT); const c = onModalClose; onModalClose = null; if (c) c(); }
  function armIdle() { clearTimeout(idleT); if (document.body.classList.contains("mode-terminal")) idleT = setTimeout(closeModal, 30000); }   // terminal: never leave a personal screen open
  $("modal").addEventListener("click", (e) => { if (e.target === $("modal")) closeModal(); });
  ["pointerdown", "keydown"].forEach((ev) => document.addEventListener(ev, () => { if (!$("modal").hidden) armIdle(); }, true));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });
  function saveFile(name, text, mime) {
    const blob = new Blob([text], { type: mime || "text/plain;charset=utf-8" });
    if (window.claude && typeof window.claude.use === "function") {
      window.claude.use("downloads").then((d) => { if (!d) return toast("Dateien speichern geht in dieser Ansicht nicht."); return d.save({ filename: name, data: blob }).then(() => toast("Gespeichert."), (e) => toast(e && e.code === "declined" ? "Abgebrochen." : "Speichern hat nicht geklappt.")); });
      return;
    }
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; document.head.append(s); }); }
  const greet = () => { const h = new Date().getHours(); return h < 11 ? "Guten Morgen" : h < 17 ? "Hallo" : "Guten Abend"; };

  // PIN pad: onSubmit(pin) resolves {ok:true} or {error, wait}
  function pinPad(title, sub, onSubmit) {
    let pin = "", busy = false;
    openModal(`<h2 id="mt">${esc(title)}</h2><p class="hint">${esc(sub)}</p><div class="dots" id="dots">${"<i></i>".repeat(4)}</div><p class="err" id="pinErr" role="alert"></p>
      <div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button type="button" data-k="${n}">${n}</button>`).join("")}<button type="button" data-k="back" aria-label="Ziffer löschen">⌫</button><button type="button" data-k="0">0</button><button type="button" class="ok" data-k="ok">OK</button></div>
      <button type="button" class="btn quiet" data-k="cancel">Abbrechen</button>`);
    const box = $("modalIn"), draw = () => box.querySelectorAll("#dots i").forEach((d, i) => d.classList.toggle("on", i < pin.length));
    const submit = async () => {
      if (busy) return; if (pin.length < 4) { $("pinErr").textContent = "Die PIN hat 4 Ziffern."; return; }
      busy = true; let r; try { r = await onSubmit(pin); } catch (e) { r = { error: e.code || "server" }; } busy = false;
      if (!r || r.ok || !$("pinErr")) return;
      pin = ""; draw(); $("pinErr").textContent = r.error === "locked" ? `Zu viele Versuche. Bitte ${Math.max(1, Math.ceil((r.wait || 60) / 60))} Min. warten.` : errText(r);
      const d = $("dots"); d.classList.remove("shake"); void d.offsetWidth; d.classList.add("shake");
    };
    const press = (k) => { if (k === "cancel") return closeModal(); if (k === "ok") return submit(); if (k === "back") pin = pin.slice(0, -1); else if (pin.length < 4) pin += k; draw(); $("pinErr").textContent = ""; if (pin.length === 4) setTimeout(submit, 100); };
    box.onclick = (e) => { const b = e.target.closest("[data-k]"); if (b) press(b.dataset.k); };
    box.onkeydown = (e) => { if (/^\d$/.test(e.key)) press(e.key); else if (e.key === "Backspace") press("back"); else if (e.key === "Enter") { e.preventDefault(); press("ok"); } };
    box.tabIndex = -1; box.focus();
  }

  // ---------------------------------------------------------------- TERMINAL
  const QKEY = "stempeluhr-pro.queue", FKEY = "stempeluhr-pro.failed", IKEY = "stempeluhr-pro.info";
  const ls = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } } };
  const Terminal = {
    info: null, offline: false, filter: "", timers: [],
    async open() {
      document.body.className = "mode-terminal"; Chef.stopTimers();
      $("app").innerHTML = `<div class="term wrap"><header class="tbar"><div class="brand"><span class="logo">${LOGO}</span><div><b id="tCompany">Stempeluhr</b><span id="tLoc"></span></div></div>
        <div class="bigclock"><b id="tClock">--:--</b><span id="tDate"></span></div></header>
        <main class="tmain" id="tMain"><p class="hint">Lade …</p></main>
        <footer class="tfoot"><span id="tQueue"></span><span class="row">${store.mode === "demo" ? `<span>Demo-PINs: ${esc(store.demoPins)}</span>` : ""}<button type="button" class="btn small" id="toChef">Chef-Bereich</button></span></footer></div>`;
      $("toChef").onclick = () => (location.hash = "chef");
      this.tick(); this.stop(); this.timers = [setInterval(() => this.tick(), 1000), setInterval(() => this.refresh(), 30000), setInterval(() => this.sync(), 20000)];
      window.addEventListener("online", () => this.sync());
      this.keepAwake(); await this.refresh(); this.sync();
    },
    stop() { this.timers.forEach(clearInterval); this.timers = []; },
    tick() { const d = new Date(); if (!$("tClock")) return; $("tClock").textContent = `${C.pad(d.getHours())}:${C.pad(d.getMinutes())}`; $("tDate").textContent = d.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" }); },
    async keepAwake() { try { if ("wakeLock" in navigator && document.visibilityState === "visible") await navigator.wakeLock.request("screen"); } catch (e) { /* not allowed here */ } document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") this.keepAwake(); }, { once: true }); },
    async refresh() {
      try { const r = await store.terminal.info(); if (r.error) return this.blocked(r.error); this.info = r; this.offline = false; ls.set(IKEY, r); }
      catch (e) { this.offline = true; this.info = this.info || ls.get(IKEY, null); }
      this.render();
    },
    blocked() { $("tMain").innerHTML = `<div class="panel"><h2>Dieses Gerät ist kein Terminal mehr</h2><p class="hint">Der Chef hat es entfernt. Melde dich als Chef an und richte es unter Einstellungen → Terminals neu ein.</p><div class="row"><button type="button" class="btn primary" id="bChef">Zum Chef-Bereich</button></div></div>`; $("bChef").onclick = () => (location.hash = "chef"); },
    render() {
      const i = this.info, main = $("tMain"); if (!main) return;
      if (!i) { main.innerHTML = `<div class="notice">Keine Verbindung. Sobald das Internet wieder da ist, geht es weiter.</div>`; return; }
      $("tCompany").textContent = i.company.name; $("tLoc").textContent = i.location ? i.location.name : "";
      const list = i.employees.filter((e) => !this.filter || e.name.toLowerCase().includes(this.filter.toLowerCase()));
      const tiles = list.map((e) => {
        const st = e.status === "in" ? `Da seit ${C.fmtTime(e.since)}` : e.status === "break" ? `Pause seit ${C.fmtTime(e.since)}` : "Nicht da";
        return `<button type="button" class="tile ${e.status === "out" ? "" : e.status}" data-emp="${esc(e.id)}">${avatar(e)}<b>${esc(e.name)}</b><span class="st ${e.status === "out" ? "out" : ""}">${st}</span></button>`;
      }).join("");
      const focused = document.activeElement && document.activeElement.id === "tSearch";
      main.innerHTML = `${this.offline ? `<div class="notice">Offline. Stempeln geht trotzdem: Die Buchungen werden gesendet, sobald das Internet wieder da ist.</div>` : ""}
        <h1>${greet()}! Tippe auf deinen Namen.</h1>
        ${i.employees.length > 12 ? `<input type="search" class="search" id="tSearch" placeholder="Name suchen" value="${esc(this.filter)}" aria-label="Name suchen">` : ""}
        ${i.employees.length ? `<div class="tiles">${tiles}</div>` : `<div class="empty">Noch keine Mitarbeiter angelegt. Das geht im Chef-Bereich unter „Team“.</div>`}`;
      if ($("tSearch")) { $("tSearch").oninput = (e) => { this.filter = e.target.value; this.render(); }; if (focused) { const s = $("tSearch"); s.focus(); s.setSelectionRange(s.value.length, s.value.length); } }
      main.querySelectorAll("[data-emp]").forEach((b) => (b.onclick = () => this.tap(b.dataset.emp)));
      this.renderQueue();
    },
    renderQueue() {
      const q = ls.get(QKEY, []), f = ls.get(FKEY, []), el = $("tQueue"); if (!el) return;
      el.innerHTML = (q.length ? `<span class="badge-off">${q.length} Buchung${q.length === 1 ? "" : "en"} warten auf Internet</span> ` : "") +
        (f.length ? `<span class="badge-off">${f.length} Offline-Buchung${f.length === 1 ? "" : "en"} abgelehnt, bitte Chef informieren</span>` : "");
    },
    tap(id) {
      const e = this.info.employees.find((x) => x.id === id); if (!e) return;
      pinPad(`${greet()}, ${firstName(e.name)}`, "Gib deine PIN ein.", async (pin) => {
        let r; try { r = await store.terminal.identify(id, pin); } catch (err) { if (err.code === "offline") { this.offlineSheet(e, pin); return { ok: true }; } throw err; }
        if (r.ok) this.sheet(e, pin, r); return r;
      });
    },
    sheet(e, pin, data) {
      const now = Date.now(), today = todayKey(), emp = data.employee, settings = data.settings || {};
      const d = { shifts: data.shifts, absences: data.absences }, st = C.statusOf(data.shifts, now), rep = C.monthReport(emp, d, today.slice(0, 7), settings, now, today);
      const bal = C.balance(emp, d, settings, now, today), vac = C.vacation(emp, d, Number(today.slice(0, 4)), today, settings.land);
      const acts = st.status === "out" ? `<div class="acts"><button type="button" class="big in" data-act="in" data-autofocus>Kommen</button></div>`
        : st.status === "in" ? `<div class="acts two"><button type="button" class="big break" data-act="break_start">Pause</button><button type="button" class="big out" data-act="out">Gehen</button></div>`
        : `<div class="acts two"><button type="button" class="big in" data-act="break_end" data-autofocus>Pause beenden</button><button type="button" class="big out" data-act="out">Gehen</button></div>`;
      const stLine = st.status === "in" ? `Eingestempelt seit ${C.fmtTime(st.since)}` : st.status === "break" ? `In Pause seit ${C.fmtTime(st.since)}` : "Nicht eingestempelt";
      const staleNote = st.stale ? `<div class="notice">Am ${dmy(C.dkey(new Date(st.stale.start)))} hast du nicht ausgestempelt. Tippe auf „Stempeln vergessen?“ und schreib, wann du gegangen bist.</div>` : "";
      openModal(`<div class="who">${avatar(emp)}<div><b id="mt">${esc(emp.name)}</b><span class="hint">${stLine}</span></div></div>
        <div class="stats"><div class="stat"><span>Heute</span><b>${C.fmtDur(rep.totals.today)}</b></div><div class="stat"><span>Stundenkonto</span><b class="${bal.saldo > 0.5 ? "plus" : bal.saldo < -0.5 ? "minus" : ""}">${C.fmtSigned(bal.saldo)}</b></div>
          <div class="stat"><span>Diesen Monat</span><b>${C.fmtDur(rep.totals.ist)}</b></div><div class="stat"><span>Resturlaub ${today.slice(0, 4)}</span><b>${vac.rest} Tage</b></div></div>
        ${staleNote}${acts}
        <div class="row"><button type="button" class="btn" data-x="times">Meine Zeiten</button><button type="button" class="btn" data-x="fix">Stempeln vergessen?</button><button type="button" class="btn quiet" data-x="close">Fertig</button></div>`);
      $("modalIn").onclick = (ev) => {
        const a = ev.target.closest("[data-act]"); if (a) return this.punch(e, pin, a.dataset.act, a);
        const x = ev.target.closest("[data-x]"); if (!x) return;
        if (x.dataset.x === "close") closeModal(); else if (x.dataset.x === "times") this.myTimes(e, pin, data, today.slice(0, 7)); else this.fixForm(e, pin);
      };
    },
    offlineSheet(e, pin) {
      const st = e.status;
      const acts = st === "out" ? `<button type="button" class="big in" data-act="in">Kommen</button>` : st === "in" ? `<div class="acts two"><button type="button" class="big break" data-act="break_start">Pause</button><button type="button" class="big out" data-act="out">Gehen</button></div>`
        : `<div class="acts two"><button type="button" class="big in" data-act="break_end">Pause beenden</button><button type="button" class="big out" data-act="out">Gehen</button></div>`;
      openModal(`<div class="who">${avatar(e)}<div><b id="mt">${esc(e.name)}</b><span class="hint">Offline: Die PIN wird geprüft, sobald das Internet wieder da ist.</span></div></div>${acts}<button type="button" class="btn quiet" data-x="close">Abbrechen</button>`);
      $("modalIn").onclick = (ev) => { const a = ev.target.closest("[data-act]"); if (a) return this.queuePunch(e, pin, a.dataset.act); if (ev.target.closest("[data-x]")) closeModal(); };
    },
    async punch(e, pin, action, btn) {
      $("modalIn").querySelectorAll("button").forEach((b) => (b.disabled = true));
      let r; try { r = await store.terminal.punch(e.id, pin, action); } catch (err) { if (err.code === "offline") return this.queuePunch(e, pin, action); r = { error: err.code || "server" }; }
      if (!r.ok) { toast(errText(r)); closeModal(); return this.refresh(); }
      this.confirm(e, action, r.at, false); this.refresh();
    },
    queuePunch(e, pin, action) {
      const q = ls.get(QKEY, []); q.push({ emp: e.id, name: e.name, pin, action, at: Date.now() }); ls.set(QKEY, q);
      const next = { in: "in", break_start: "break", break_end: "in", out: "out" }[action]; if (this.info) { const x = this.info.employees.find((y) => y.id === e.id); if (x) { x.status = next; x.since = Date.now(); } }
      this.confirm(e, action, Date.now(), true); this.render();
    },
    confirm(e, action, at, offline) {
      const words = { in: ["Eingestempelt", "Schönen Arbeitstag!"], break_start: ["Pause gestartet", "Gute Pause!"], break_end: ["Pause beendet", "Weiter geht's!"], out: ["Ausgestempelt", "Schönen Feierabend!"] }[action];
      openModal(`<div class="done">${CHECK(action === "break_start" ? "var(--break)" : action === "out" ? "var(--muted)" : "var(--in)")}<b id="mt">${words[0]}</b><span class="t">${C.fmtTime(at)} Uhr</span>
        <span>${esc(firstName(e.name))}, ${words[1]}</span>${offline ? `<span class="pill warn">Offline gespeichert, wird später gesendet</span>` : ""}</div><button type="button" class="btn" data-autofocus>OK</button>`);
      $("modalIn").onclick = (ev) => { if (ev.target.closest("button")) closeModal(); };
      setTimeout(() => { if ($("modalIn").querySelector(".done")) closeModal(); }, 3200);
    },
    myTimes(e, pin, data, ym) {
      const now = Date.now(), today = todayKey(), settings = data.settings || {}, rep = C.monthReport(data.employee, { shifts: data.shifts, absences: data.absences }, ym, settings, now, today);
      const rows = rep.days.filter((d) => d.shifts.length || d.absence || d.holidayName).map((d) => {
        const times = d.shifts.map((s) => `${C.fmtTime(s.start)}–${s.end == null ? "jetzt" : C.fmtTime(s.end)}`).join(", ");
        const label = d.absence ? C.ABSENCES[d.absence].label : d.holidayName || "";
        return `<div class="dayrow"><span class="mono">${WD[C.parseKey(d.key).getDay()]} ${d.key.slice(8)}.${d.key.slice(5, 7)}.</span><span class="t">${esc(times || label)}</span><b class="mono">${d.net ? C.fmtDur(d.net) : ""}</b></div>`;
      }).join("");
      openModal(`<h2 id="mt">Meine Zeiten</h2><div class="monthbar"><button type="button" class="btn small" data-m="-1" aria-label="Vormonat">‹</button><b>${monthName(ym)}</b><button type="button" class="btn small" data-m="1" aria-label="Nächster Monat" ${ym >= today.slice(0, 7) ? "disabled" : ""}>›</button></div>
        <div class="stats"><div class="stat"><span>Gearbeitet</span><b>${C.fmtDur(rep.totals.ist)}</b></div><div class="stat"><span>Saldo (bis gestern)</span><b class="${rep.totals.saldo > 0.5 ? "plus" : rep.totals.saldo < -0.5 ? "minus" : ""}">${C.fmtSigned(rep.totals.saldo)}</b></div></div>
        <div class="daylist">${rows || '<p class="hint">Keine Einträge in diesem Monat.</p>'}</div>
        <p class="hint">Fehlt etwas? Mit „Stempeln vergessen?“ schickst du dem Chef eine Korrektur.</p><button type="button" class="btn" data-x="back">Zurück</button>`, { wide: true });
      $("modalIn").onclick = (ev) => { const m = ev.target.closest("[data-m]"); if (m) return this.myTimes(e, pin, data, shiftMonth(ym, Number(m.dataset.m))); if (ev.target.closest("[data-x]")) this.sheet(e, pin, data); };
    },
    fixForm(e, pin) {
      const t = todayKey(), min = C.addDays(t, -60);
      openModal(`<h2 id="mt">Stempeln vergessen?</h2><p class="hint">Der Chef bekommt eine Nachricht und trägt die Zeit nach.</p>
        <form class="form" id="fixF" novalidate><label for="fxDay">Tag<input type="date" id="fxDay" value="${t}" min="${min}" max="${t}"></label>
          <div class="grid2"><label for="fxIn">Gekommen um<input type="time" id="fxIn"></label><label for="fxOut">Gegangen um<input type="time" id="fxOut"></label></div>
          <label for="fxNote">Nachricht<textarea id="fxNote" maxlength="300" placeholder="z. B. Ausstempeln vergessen, war bis 14 Uhr da."></textarea></label>
          <p class="err" id="fxErr" role="alert"></p><div class="row"><button class="btn primary">Senden</button><button type="button" class="btn quiet" id="fxCancel">Abbrechen</button></div></form>`);
      $("fxCancel").onclick = closeModal;
      $("fixF").onsubmit = async (ev) => {
        ev.preventDefault(); const day = $("fxDay").value; if (!day) return void ($("fxErr").textContent = "Bitte den Tag wählen.");
        if (!$("fxIn").value && !$("fxOut").value && !$("fxNote").value.trim()) return void ($("fxErr").textContent = "Bitte eine Uhrzeit oder eine Nachricht angeben.");
        let r; try { r = await store.terminal.request(e.id, pin, { day, start: $("fxIn").value, end: $("fxOut").value, note: $("fxNote").value.trim() }); } catch (err) { r = { error: err.code || "server" }; }
        if (!r.ok) return void ($("fxErr").textContent = errText(r));
        closeModal(); toast("Gesendet. Der Chef kümmert sich darum.");
      };
    },
    async sync() {
      let q = ls.get(QKEY, []); if (!q.length || store.mode === "demo") return this.renderQueue();
      const failed = ls.get(FKEY, []);
      while (q.length) {
        const it = q[0]; let r;
        try { r = await store.terminal.punch(it.emp, it.pin, it.action, it.at); } catch (e) { if (e.code === "offline") break; r = { error: e.code || "server" }; }
        if (!r.ok && r.error !== "state") failed.push({ name: it.name, action: it.action, at: it.at, error: r.error });
        q.shift(); ls.set(QKEY, q);
      }
      ls.set(FKEY, failed.slice(-30)); this.renderQueue(); if (!q.length) this.refresh();
    },
  };

  // ---------------------------------------------------------------- CHEF
  const Chef = {
    D: null, tab: "today", month: todayKey().slice(0, 7), emp: null, timers: [],
    stopTimers() { this.timers.forEach(clearInterval); this.timers = []; },
    async open() {
      document.body.className = "mode-chef"; Terminal.stop(); this.stopTimers();
      if (store.mode === "demo" && !ss.get("su.demoChef")) return this.demoGate();
      let s = null; try { s = await store.manager.session(); } catch (e) { /* offline */ }
      if (!s) return this.loginView();
      try { await this.reload(); } catch (e) { if (e.code === "no_company") return this.setupView(); $("app").innerHTML = `<div class="wrap cmain"><div class="notice">${esc(errText(e))}</div></div>`; return; }
      this.render(); this.timers = [setInterval(() => { if ($("modal").hidden && this.tab === "today") this.reload().then(() => this.render()).catch(() => {}); }, 60000)];
    },
    demoGate() {
      $("app").innerHTML = `<div class="wrap cmain" style="max-width:460px"><div class="panel"><div class="brand"><span class="logo">${LOGO}</span><div><b>Chef-Bereich</b><span>Demo</span></div></div>
        <p class="hint">In der Demo ist die Chef-PIN 0000. In der echten App meldest du dich mit E-Mail und Passwort an.</p><button type="button" class="btn primary" id="dg">Chef-PIN eingeben</button><button type="button" class="btn quiet" id="dgBack">Zurück zum Terminal</button></div></div>`;
      $("dgBack").onclick = () => (location.hash = "terminal");
      $("dg").onclick = () => pinPad("Chef-Bereich", "Demo-PIN: 0000", async (p) => { if (p !== "0000") return { error: "pin" }; ss.set("su.demoChef", "1"); closeModal(); this.open(); return { ok: true }; });
    },
    loginView(mode = "login") {
      $("app").innerHTML = `<div class="wrap cmain" style="max-width:460px"><div class="panel"><div class="brand"><span class="logo">${LOGO}</span><div><b>Stempeluhr</b><span>${mode === "login" ? "Chef-Anmeldung" : "Neues Konto für deinen Betrieb"}</span></div></div>
        <form class="form" id="lf" novalidate><label for="lfMail">E-Mail<input type="email" id="lfMail" autocomplete="email" required></label>
          <label for="lfPw">Passwort<input type="password" id="lfPw" autocomplete="${mode === "login" ? "current-password" : "new-password"}" minlength="8" required></label>
          <p class="err" id="lfErr" role="alert"></p><button class="btn primary">${mode === "login" ? "Anmelden" : "Konto anlegen"}</button></form>
        ${mode === "login" ? `<button type="button" class="btn quiet" id="lfForgot">Passwort vergessen?</button>` : ""}
        <button type="button" class="btn quiet" id="lfSwitch">${mode === "login" ? "Noch kein Konto? Jetzt registrieren" : "Schon registriert? Anmelden"}</button>
        ${store.terminal.configured() ? `<button type="button" class="btn quiet" id="lfTerm">Zurück zum Terminal</button>` : ""}</div></div>`;
      $("lfSwitch").onclick = () => this.loginView(mode === "login" ? "signup" : "login");
      if ($("lfForgot")) $("lfForgot").onclick = async () => {
        const mail = $("lfMail").value.trim(); if (!mail) return void ($("lfErr").textContent = "Bitte zuerst die E-Mail-Adresse eintragen.");
        try { await store.manager.resetPassword(mail); $("lfErr").textContent = ""; toast("Falls es das Konto gibt, kommt gleich eine E-Mail mit einem Link."); } catch (e) { $("lfErr").textContent = errText(e); }
      };
      if ($("lfTerm")) $("lfTerm").onclick = () => (location.hash = "terminal");
      $("lf").onsubmit = async (ev) => {
        ev.preventDefault(); const mail = $("lfMail").value.trim(), pw = $("lfPw").value;
        if (!mail || pw.length < 8) return void ($("lfErr").textContent = "Bitte E-Mail und ein Passwort mit mindestens 8 Zeichen eingeben.");
        try {
          if (mode === "login") { await store.manager.login(mail, pw); this.open(); }
          else { const r = await store.manager.signup(mail, pw); if (r.confirm) { $("lfErr").textContent = ""; toast("Fast fertig: Bitte bestätige die E-Mail, dann anmelden."); this.loginView("login"); } else this.open(); }
        } catch (e) { $("lfErr").textContent = errText(e); }
      };
    },
    newPasswordView() {
      document.body.className = "mode-chef"; Terminal.stop(); this.stopTimers();
      $("app").innerHTML = `<div class="wrap cmain" style="max-width:460px"><div class="panel"><h2>Neues Passwort festlegen</h2>
        <form class="form" id="npF" novalidate><label for="npPw">Neues Passwort<input type="password" id="npPw" autocomplete="new-password" minlength="8"></label>
          <p class="err" id="npErr" role="alert"></p><button class="btn primary">Speichern</button></form></div></div>`;
      $("npF").onsubmit = async (ev) => { ev.preventDefault(); const pw = $("npPw").value; if (pw.length < 8) return void ($("npErr").textContent = ERR.weak);
        try { await store.manager.updatePassword(pw); toast("Passwort geändert."); history.replaceState(null, "", location.pathname + "#chef"); this.open(); } catch (e) { $("npErr").textContent = errText(e); } };
    },
    setupView() {
      $("app").innerHTML = `<div class="wrap cmain" style="max-width:520px"><div class="panel"><h2>Willkommen! Richte deinen Betrieb ein.</h2>
        <form class="form" id="su" novalidate><label for="suName">Name des Betriebs<input type="text" id="suName" maxlength="60" placeholder="z. B. Salon Haarmonie"></label>
          <label for="suLand">Bundesland (für die Feiertage)<select id="suLand">${Object.entries(C.LAENDER).map(([k, v]) => `<option value="${k}" ${k === "NW" ? "selected" : ""}>${v}</option>`).join("")}</select></label>
          <p class="err" id="suErr" role="alert"></p><button class="btn primary">Weiter</button></form></div></div>`;
      $("su").onsubmit = async (ev) => { ev.preventDefault(); try { await store.manager.bootstrap($("suName").value.trim(), $("suLand").value); this.tab = "team"; this.open(); } catch (e) { $("suErr").textContent = errText(e); } };
    },
    async reload() {
      const D = await store.manager.load(); this.D = D;
      this.absBy = {}; for (const a of D.absences || []) (this.absBy[a.employeeId] || (this.absBy[a.employeeId] = {}))[a.day] = a.type;
      this.shiftsBy = {}; for (const s of D.shifts || []) (this.shiftsBy[s.employeeId] || (this.shiftsBy[s.employeeId] = [])).push(s);
    },
    data(id) { return { shifts: this.shiftsBy[id] || [], absences: this.absBy[id] || {} }; },
    S() { return Object.assign({ land: "NW", autoBreak: true, night: { from: "20:00", to: "06:00" }, minijobLimit: 603 }, this.D.company.settings || {}); },
    active() { return this.D.employees.filter((e) => e.active !== false); },
    render() {
      const open = (this.D.requests || []).filter((r) => r.status === "offen").length;
      const tabs = [["today", "Heute"], ["month", "Monat"], ["requests", `Anträge${open ? `<span class="count">${open}</span>` : ""}`], ["team", "Team"], ["settings", "Einstellungen"], ["audit", "Protokoll"]];
      $("app").innerHTML = `<div class="chef"><header class="cbar"><div class="cbar-in wrap"><div class="brand"><span class="logo">${LOGO}</span><div><b>${esc(this.D.company.name)}</b><span>Chef-Bereich${store.mode === "demo" ? " · Demo" : ""}</span></div></div>
          <div class="row"><button type="button" class="btn small" id="cTerm">Terminal</button>${store.mode === "live" ? `<button type="button" class="btn small quiet" id="cOut">Abmelden</button>` : ""}</div></div>
          <nav class="tabs wrap" role="tablist">${tabs.map(([k, l]) => `<button type="button" role="tab" data-tab="${k}" aria-selected="${this.tab === k || (k === "month" && this.tab === "emp")}">${l}</button>`).join("")}</nav></header>
        <main class="cmain wrap" id="cMain">${this.view()}</main></div>`;
      $("cTerm").onclick = () => (location.hash = "terminal");
      if ($("cOut")) $("cOut").onclick = async () => { await store.manager.logout(); this.loginView(); };
      document.querySelectorAll("[data-tab]").forEach((b) => (b.onclick = () => { this.tab = b.dataset.tab; this.render(); }));
      this.wire();
    },
    view() { return { today: () => this.vToday(), month: () => this.vMonth(), emp: () => this.vEmp(), requests: () => this.vRequests(), team: () => this.vTeam(), settings: () => this.vSettings(), audit: () => this.vAudit() }[this.tab](); },

    // ---- today
    vToday() {
      const now = Date.now(), today = todayKey(), S = this.S(), act = this.active();
      const st = act.map((e) => ({ e, s: C.statusOf(this.data(e.id).shifts, now), day: C.buildDays(e, this.data(e.id).shifts, this.data(e.id).absences, S, now)(today) }));
      const inn = st.filter((x) => x.s.status === "in"), brk = st.filter((x) => x.s.status === "break");
      const planned = st.filter((x) => x.s.status === "out" && x.day.target > 0 && !x.day.shifts.length), away = st.filter((x) => x.day.absence);
      const forgot = act.flatMap((e) => this.data(e.id).shifts.filter((s) => s.end == null && now - s.start > 12 * 3600e3).map((s) => ({ e, s })));
      const reqs = (this.D.requests || []).filter((r) => r.status === "offen");
      const ym = today.slice(0, 7), mj = act.filter((e) => e.employment === "minijob" && e.wage).map((e) => ({ e, r: C.monthReport(e, this.data(e.id), ym, S, now, today).totals })).filter((x) => x.r.projected > S.minijobLimit || x.r.earnings > S.minijobLimit * 0.85);
      const yday = C.addDays(today, -1), warnY = act.map((e) => { const r = C.monthReport(e, this.data(e.id), yday.slice(0, 7), S, now, today); const d = r.days.find((x) => x.key === yday); return d && d.warn.length ? { e, w: d.warn } : null; }).filter(Boolean);
      const loc = (s) => { const l = (this.D.locations || []).find((x) => s && x.id === s.locationId); return l && (this.D.locations || []).length > 1 ? ` · ${esc(l.name)}` : ""; };
      const prow = (x, right) => `<div class="prow"><span>${avatar(x.e, "sm")}<span>${esc(x.e.name)}</span></span>${right}</div>`;
      return `<div class="kpis"><div class="kpi"><span>Jetzt da</span><b>${inn.length}</b></div><div class="kpi"><span>In Pause</span><b>${brk.length}</b></div>
          <div class="kpi"><span>Heute eingeplant, noch nicht da</span><b>${planned.length}</b></div><div class="kpi ${reqs.length ? "alert" : ""}"><span>Offene Anträge</span><b>${reqs.length}</b></div></div>
        ${forgot.length ? `<div class="notice">Ausstempeln vergessen? ${forgot.map((x) => `<button type="button" class="linkbtn" data-fix="${esc(x.s.id)}">${esc(x.e.name)} (seit ${C.fmtTime(x.s.start)} Uhr am ${dmy(C.dkey(new Date(x.s.start)))})</button>`).join(", ")}. Tippe auf den Namen, um das Ende einzutragen. Nach 16 Stunden zählt eine offene Schicht nicht mehr, bis sie korrigiert ist.</div>` : ""}
        ${mj.map((x) => `<div class="notice">Minijob-Grenze: ${esc(x.e.name)} liegt bei ${C.fmtEuro(x.r.earnings)}, bis Monatsende voraussichtlich ${C.fmtEuro(x.r.projected)} (Grenze ${C.fmtEuro(S.minijobLimit)}).</div>`).join("")}
        <div class="cols"><div class="panel"><h2>Anwesend</h2><div class="plist">${inn.map((x) => prow(x, `<span class="pill in">seit ${C.fmtTime(x.s.since)}${loc(x.s.shift)}</span>`)).join("") || '<p class="hint">Gerade niemand.</p>'}</div>
            ${brk.length ? `<h2>In Pause</h2><div class="plist">${brk.map((x) => prow(x, `<span class="pill break">seit ${C.fmtTime(x.s.since)}</span>`)).join("")}</div>` : ""}</div>
          <div class="panel"><h2>Noch nicht da</h2><div class="plist">${planned.map((x) => prow(x, `<span class="pill">Soll ${C.fmtDur(x.day.target)}</span>`)).join("") || '<p class="hint">Alle Eingeplanten sind da oder waren schon da.</p>'}</div>
            ${away.length ? `<h2>Abwesend</h2><div class="plist">${away.map((x) => prow(x, `<span class="pill">${C.ABSENCES[x.day.absence].label}</span>`)).join("")}</div>` : ""}</div>
          <div class="panel"><h2>Hinweise von gestern</h2><div class="plist">${warnY.map((x) => prow(x, x.w.map((w) => `<span class="pill warn">${esc(w)}</span>`).join(" "))).join("") || '<p class="hint">Keine Auffälligkeiten.</p>'}</div>
            ${reqs.length ? `<button type="button" class="btn" data-go="requests">${reqs.length} offene Anträge ansehen</button>` : ""}</div></div>`;
    },

    // ---- month (team table)
    vMonth() {
      const now = Date.now(), today = todayKey(), S = this.S(), ym = this.month;
      const rows = this.active().map((e) => {
        const d = this.data(e.id), r = C.monthReport(e, d, ym, S, now, today).totals, b = C.balance(e, d, S, now, today), v = C.vacation(e, d, Number(ym.slice(0, 4)), today, S.land);
        const mjWarn = e.employment === "minijob" && r.projected != null && r.projected > S.minijobLimit;
        return `<tr class="click" data-emp="${esc(e.id)}"><td><span class="namecell">${avatar(e, "sm")}${esc(e.name)}</span></td><td>${EMPLOYMENT[e.employment] || ""}</td>
          <td class="num">${C.fmtDur(r.ist)}</td><td class="num">${C.fmtDur(r.sollToDate)}</td><td class="num ${r.saldo > 0.5 ? "plus" : r.saldo < -0.5 ? "minus" : ""}">${C.fmtSigned(r.saldo)}</td>
          <td class="num ${b.saldo > 0.5 ? "plus" : b.saldo < -0.5 ? "minus" : ""}">${C.fmtSigned(b.saldo)}</td><td class="num">${v.rest}</td><td class="num">${r.sickDays || ""}</td>
          <td class="num">${r.night ? C.fmtDur(r.night) : ""}</td><td class="num">${r.sunday ? C.fmtDur(r.sunday) : ""}</td><td class="num">${r.holiday ? C.fmtDur(r.holiday) : ""}</td>
          <td class="num">${r.earnings != null ? C.fmtEuro(r.earnings) : ""}${mjWarn ? ' <span class="pill warn">Grenze</span>' : ""}</td><td>${r.warnDays ? `<span class="pill warn">${r.warnDays} ${r.warnDays === 1 ? "Tag" : "Tage"}</span>` : ""}</td></tr>`;
      }).join("");
      return `<div class="panel"><div class="phead"><div class="monthbar"><button type="button" class="btn small" data-m="-1" aria-label="Vormonat">‹</button><b>${monthName(ym)}</b><button type="button" class="btn small" data-m="1" aria-label="Nächster Monat">›</button></div>
          <div class="row"><button type="button" class="btn small" id="csvPay">Lohn-Übersicht (CSV)</button><button type="button" class="btn small" id="csvAll">Alle Buchungen (CSV)</button></div></div>
        ${rows ? `<div class="tablewrap"><table><thead><tr><th>Mitarbeiter</th><th>Art</th><th class="num">Ist</th><th class="num">Soll</th><th class="num">Saldo</th><th class="num">Stundenkonto</th><th class="num">Resturlaub</th><th class="num">Krank</th><th class="num">Nacht</th><th class="num">Sonntag</th><th class="num">Feiertag</th><th class="num">Verdienst</th><th>Hinweise</th></tr></thead><tbody>${rows}</tbody></table></div>
          <p class="hint">Ist, Soll und Saldo zählen bis gestern. Urlaub, Krankheit, Berufsschule und Feiertage gelten als gearbeitet. Nachtstunden: ${esc(S.night.from)}–${esc(S.night.to)} Uhr. Tippe auf eine Person für die Tage.</p>`
          : `<div class="empty">Noch keine Mitarbeiter. Leg sie unter „Team“ an.</div>`}</div>`;
    },

    // ---- one employee, one month
    vEmp() {
      const e = this.D.employees.find((x) => x.id === this.emp); if (!e) { this.tab = "month"; return this.vMonth(); }
      const now = Date.now(), today = todayKey(), S = this.S(), ym = this.month, d = this.data(e.id), rep = C.monthReport(e, d, ym, S, now, today), t = rep.totals, b = C.balance(e, d, S, now, today);
      const opts = (sel) => `<option value="">—</option>` + Object.entries(C.ABSENCES).map(([k, v]) => `<option value="${k}" ${k === sel ? "selected" : ""}>${v.label}</option>`).join("");
      const rows = rep.days.map((x) => {
        const wd = C.parseKey(x.key).getDay(), future = x.key > today;
        const chips = x.shifts.map((s) => { const p = C.shiftParts(s, now); return `<button type="button" class="chip ${s.end == null ? "open" : ""} ${s.source !== "terminal" ? "edited" : ""} ${s.offline ? "offline" : ""}" data-shift="${esc(s.id)}" title="${s.source !== "terminal" ? "vom Chef nachgetragen oder geändert" : s.offline ? "offline gestempelt" : "am Terminal gestempelt"}">${C.fmtTime(s.start)}–${s.end == null ? "läuft" : C.fmtTime(s.end)}${p.breakMin ? ` · P ${Math.round(p.breakMin)}` : ""}</button>`; }).join("");
        const notes = x.warn.map((w) => `<span class="pill warn">${esc(w)}</span>`).concat(x.deduct ? [`<span class="pill">${Math.round(x.deduct)} Min. Pause abgezogen</span>`] : []).concat(x.holidayName ? [`<span class="pill">${esc(x.holidayName)}</span>`] : []).join(" ");
        return `<tr class="${x.key === today ? "today" : ""} ${!x.base && !x.shifts.length ? "off" : ""}"><td class="mono">${WD[wd]} ${x.key.slice(8)}.${x.key.slice(5, 7)}.</td><td><div class="chips">${chips || (future ? "" : '<span class="hint">—</span>')}</div></td>
          <td class="num">${x.shifts.length ? C.fmtDur(x.net) : ""}</td><td class="num">${x.target ? C.fmtDur(x.target) : ""}</td>
          <td><select data-abs="${x.key}" aria-label="Abwesenheit am ${dmy(x.key)}">${opts(x.absence)}</select></td><td>${notes}</td></tr>`;
      }).join("");
      return `<div class="panel"><div class="phead"><div class="emphead">${avatar(e)}<div><h2>${esc(e.name)}</h2><span class="hint">${EMPLOYMENT[e.employment] || ""} · ${String(e.weekly).replace(".", ",")} Std./Woche · ${(e.workdays || []).slice().sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map((x) => WD[x]).join(", ")}</span></div></div>
          <div class="row"><button type="button" class="btn small" data-go="month">← Team</button><button type="button" class="btn small" id="printSheet">Stundenzettel</button><button type="button" class="btn small primary" id="addShift">Zeit nachtragen</button></div></div>
        <div class="monthbar"><button type="button" class="btn small" data-m="-1" aria-label="Vormonat">‹</button><b>${monthName(ym)}</b><button type="button" class="btn small" data-m="1" aria-label="Nächster Monat">›</button></div>
        <div class="kpis"><div class="kpi"><span>Ist</span><b class="mono">${C.fmtDur(t.ist)}</b></div><div class="kpi"><span>Saldo Monat (bis gestern)</span><b class="mono ${t.saldo > 0.5 ? "plus" : t.saldo < -0.5 ? "minus" : ""}">${C.fmtSigned(t.saldo)}</b></div>
          <div class="kpi"><span>Stundenkonto gesamt</span><b class="mono ${b.saldo > 0.5 ? "plus" : b.saldo < -0.5 ? "minus" : ""}">${C.fmtSigned(b.saldo)}</b></div>${t.earnings != null ? `<div class="kpi"><span>Verdienst bisher</span><b class="mono">${C.fmtEuro(t.earnings)}</b></div>` : ""}</div>
        <div class="tablewrap"><table><thead><tr><th>Tag</th><th>Zeiten</th><th class="num">Ist</th><th class="num">Soll</th><th>Abwesend</th><th>Hinweise</th></tr></thead><tbody>${rows}</tbody></table></div>
        <p class="hint">Tippe auf eine Zeit, um sie zu ändern. Gestrichelt: vom Chef nachgetragen oder geändert. Jede Änderung steht mit Grund im Protokoll.</p></div>`;
    },

    // ---- requests
    vRequests() {
      const list = (this.D.requests || []).slice().sort((a, b) => (a.status === "offen" ? 0 : 1) - (b.status === "offen" ? 0 : 1) || b.created - a.created);
      const name = (id) => (this.D.employees.find((e) => e.id === id) || { name: "Gelöscht" }).name;
      return `<div class="panel"><h2>Korrektur-Anträge</h2>${list.length ? `<div class="tablewrap"><table><thead><tr><th>Mitarbeiter</th><th>Tag</th><th>Zeiten</th><th>Nachricht</th><th>Status</th><th></th></tr></thead><tbody>${list.map((r) => `<tr><td><b>${esc(name(r.employeeId))}</b></td><td class="mono">${dmy(r.day)}</td>
          <td class="mono">${esc(r.start || "?")}–${esc(r.end || "?")}</td><td>${esc(r.note || "")}</td><td><span class="pill ${r.status === "offen" ? "warn" : ""}">${esc(r.status)}</span></td>
          <td>${r.status === "offen" ? `<div class="row"><button type="button" class="btn small primary" data-req="${esc(r.id)}">Übernehmen</button><button type="button" class="btn small" data-rej="${esc(r.id)}">Ablehnen</button></div>` : ""}</td></tr>`).join("")}</tbody></table></div>`
        : `<div class="empty">Keine Anträge. Mitarbeiter schicken sie am Terminal mit „Stempeln vergessen?“.</div>`}</div>`;
    },

    // ---- team
    vTeam() {
      const list = this.D.employees.slice().sort((a, b) => (a.active === false) - (b.active === false) || a.sort - b.sort);
      return `<div class="panel"><div class="phead"><h2>Team</h2><button type="button" class="btn primary small" id="addEmp">Mitarbeiter anlegen</button></div>
        ${list.length ? `<div class="cards">${list.map((e) => `<div class="card ${e.active === false ? "inactive" : ""}"><div class="emphead">${avatar(e)}<div><b>${esc(e.name)}</b><span class="hint">${EMPLOYMENT[e.employment] || ""}${e.active === false ? " · ausgeschieden" : ""}</span></div></div>
            <span class="hint">${String(e.weekly).replace(".", ",")} Std./Woche · ${(e.workdays || []).slice().sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map((x) => WD[x]).join(", ") || "keine festen Tage"}${e.wage ? ` · ${C.fmtEuro(Number(e.wage))}/Std.` : ""} · ${e.vacationDays} Urlaubstage</span>
            <div class="row"><button type="button" class="btn small" data-editemp="${esc(e.id)}">Bearbeiten</button>${e.active !== false ? `<button type="button" class="btn small" data-openemp="${esc(e.id)}">Zeiten</button>` : `<button type="button" class="btn small danger" data-erase="${esc(e.id)}">Endgültig löschen</button>`}</div></div>`).join("")}</div>`
          : `<div class="empty">Leg hier dein Team an: Name, PIN, Wochenstunden und Arbeitstage.</div>`}</div>`;
    },

    // ---- settings
    vSettings() {
      const S = this.S(), base = location.origin + location.pathname;
      return `<div class="cols"><div class="panel"><h2>Betrieb</h2><form class="form" id="coF" novalidate>
            <label for="coName">Name<input type="text" id="coName" maxlength="60" value="${esc(this.D.company.name)}"></label>
            <label for="coLand">Bundesland (Feiertage)<select id="coLand">${Object.entries(C.LAENDER).map(([k, v]) => `<option value="${k}" ${k === S.land ? "selected" : ""}>${v}</option>`).join("")}</select></label>
            <label class="check" for="coAuto"><input type="checkbox" id="coAuto" ${S.autoBreak ? "checked" : ""}>Gesetzliche Pause automatisch abziehen, wenn keine gestempelt wurde (ab 6 Std. 30 Min., ab 9 Std. 45 Min.)</label>
            <div class="grid2"><label for="coNf">Nachtstunden ab<input type="time" id="coNf" value="${esc(S.night.from)}"></label><label for="coNt">bis<input type="time" id="coNt" value="${esc(S.night.to)}"></label></div>
            <label for="coMj">Minijob-Grenze pro Monat (€)<input type="number" id="coMj" min="0" step="1" value="${esc(S.minijobLimit)}"></label>
            <p class="hint">2026 liegt die Minijob-Grenze bei 603 €, ab 2027 bei 633 €. Nachtstunden für steuerfreie Zuschläge: meist 20–6 Uhr.</p>
            <button class="btn primary">Speichern</button></form></div>
          <div class="panel"><h2>Standorte</h2><div class="plist">${(this.D.locations || []).map((l) => `<div class="prow"><span>${esc(l.name)}</span><button type="button" class="btn small" data-renloc="${esc(l.id)}">Umbenennen</button></div>`).join("")}</div>
            <button type="button" class="btn small" id="addLoc">Standort hinzufügen</button></div>
          <div class="panel"><h2>Terminals</h2><p class="hint">Ein Terminal ist ein Tablet oder Handy im Laden, auf dem das Team stempelt. Es braucht kein Chef-Passwort.</p>
            <div class="plist">${(this.D.devices || []).map((v) => `<div class="prow"><span>${esc(v.name)}</span><span class="row"><span class="hint">${v.lastSeen ? "zuletzt " + new Date(v.lastSeen).toLocaleString("de-DE", { dateStyle: "short", timeStyle: "short" }) : "noch nie benutzt"}</span><button type="button" class="btn small danger" data-revoke="${esc(v.id)}">Entfernen</button></span></div>`).join("") || '<p class="hint">Noch kein Terminal.</p>'}</div>
            <button type="button" class="btn small primary" id="addDev">Neues Terminal einrichten</button></div>
          ${store.mode === "demo" ? `<div class="panel"><h2>Demo</h2><p class="hint">Setzt die Beispiel-Bäckerei mit frischen Zeiten zurück.</p><button type="button" class="btn small" id="resetDemo">Demo zurücksetzen</button></div>` : ""}</div>
        <p class="hint">Adresse dieser App: ${esc(base)}</p>`;
    },

    // ---- audit
    vAudit() {
      const name = (id) => (id ? (this.D.employees.find((e) => e.id === id) || { name: "Gelöscht" }).name : "");
      const sh = (s) => (s && s.start ? `${dmy(C.dkey(new Date(s.start)))} ${C.fmtTime(s.start)}–${s.end ? C.fmtTime(s.end) : "offen"}` : "");
      const det = (a) => { const d = a.detail || {}; if (d.vorher && d.nachher && d.vorher.start) return `${sh(d.vorher)} → ${sh(d.nachher)}`; if (d.neu) return sh(d.neu); if (d.vorher && d.vorher.start) return sh(d.vorher); if (d.tag) return `${dmy(d.tag)}: ${d.vorher ? C.ABSENCES[d.vorher].label : "—"} → ${d.nachher ? C.ABSENCES[d.nachher].label : "—"}`; return d.name ? esc(d.name) : ""; };
      const list = this.D.audit || [];
      return `<div class="panel"><h2>Änderungsprotokoll</h2><p class="hint">Jede Änderung an Zeiten und Abwesenheiten wird mit Uhrzeit, Person und Grund festgehalten. Das schützt dich und dein Team bei Streit und bei Prüfungen.</p>
        ${list.length ? `<div class="tablewrap"><table class="audit"><thead><tr><th>Wann</th><th>Wer</th><th>Was</th><th>Mitarbeiter</th><th>Details</th><th>Grund</th></tr></thead><tbody>${list.map((a) => `<tr><td class="mono">${new Date(a.at).toLocaleString("de-DE", { dateStyle: "short", timeStyle: "short" })}</td><td>${esc(a.actor)}</td><td>${esc(a.action)}</td><td>${esc(name(a.employeeId))}</td><td class="mono">${det(a)}</td><td>${esc(a.reason || "")}</td></tr>`).join("")}</tbody></table></div>`
          : `<div class="empty">Noch keine Änderungen.</div>`}</div>`;
    },

    // ---- events
    wire() {
      const m = $("cMain");
      m.onclick = (ev) => {
        const t = ev.target;
        const go = t.closest("[data-go]"); if (go) { this.tab = go.dataset.go; return this.render(); }
        const mb = t.closest("[data-m]"); if (mb) { this.month = shiftMonth(this.month, Number(mb.dataset.m)); return this.render(); }
        const row = t.closest("[data-emp]"); if (row) { this.emp = row.dataset.emp; this.tab = "emp"; return this.render(); }
        const oe = t.closest("[data-openemp]"); if (oe) { this.emp = oe.dataset.openemp; this.tab = "emp"; return this.render(); }
        const fx = t.closest("[data-fix]"); if (fx) { const s = this.D.shifts.find((x) => x.id === fx.dataset.fix); if (s) this.shiftEditor(this.D.employees.find((e) => e.id === s.employeeId), s); return; }
        const ch = t.closest("[data-shift]"); if (ch) { const s = this.D.shifts.find((x) => x.id === ch.dataset.shift); if (s) this.shiftEditor(this.D.employees.find((e) => e.id === s.employeeId), s); return; }
        if (t.closest("#addShift")) return this.shiftEditor(this.D.employees.find((e) => e.id === this.emp), null);
        if (t.closest("#printSheet")) return this.timeSheet(this.D.employees.find((e) => e.id === this.emp));
        if (t.closest("#csvPay")) return this.csvPay(); if (t.closest("#csvAll")) return this.csvAll();
        const rq = t.closest("[data-req]"); if (rq) return this.takeRequest(rq.dataset.req);
        const rj = t.closest("[data-rej]"); if (rj) return this.act(() => store.manager.resolveRequest(rj.dataset.rej, "abgelehnt"), "Abgelehnt.");
        if (t.closest("#addEmp")) return this.empEditor(null);
        const ee = t.closest("[data-editemp]"); if (ee) return this.empEditor(this.D.employees.find((e) => e.id === ee.dataset.editemp));
        const er = t.closest("[data-erase]"); if (er) return this.eraseEmp(er.dataset.erase);
        if (t.closest("#addLoc")) return this.locEditor(null); const rl = t.closest("[data-renloc]"); if (rl) return this.locEditor((this.D.locations || []).find((l) => l.id === rl.dataset.renloc));
        if (t.closest("#addDev")) return this.devEditor(); const rv = t.closest("[data-revoke]"); if (rv) return this.confirmBox("Terminal entfernen?", "Auf diesem Gerät kann danach niemand mehr stempeln.", "Entfernen", () => this.act(() => store.manager.revokeDevice(rv.dataset.revoke), "Terminal entfernt."));
        if (t.closest("#resetDemo")) return this.confirmBox("Demo zurücksetzen?", "Alle Änderungen in der Demo gehen verloren.", "Zurücksetzen", () => this.act(() => store.manager.resetDemo(), "Demo zurückgesetzt."));
      };
      m.onchange = (ev) => { const s = ev.target.closest("[data-abs]"); if (s) this.act(() => store.manager.setAbsence(this.emp, s.dataset.abs, s.value || null, null), "Gespeichert."); };
      const coF = $("coF"); if (coF) coF.onsubmit = (ev) => { ev.preventDefault();
        const settings = Object.assign(this.S(), { land: $("coLand").value, autoBreak: $("coAuto").checked, night: { from: $("coNf").value || "20:00", to: $("coNt").value || "06:00" }, minijobLimit: Number($("coMj").value) || 603 });
        this.act(() => store.manager.saveCompany($("coName").value.trim(), settings), "Gespeichert."); };
    },
    async act(fn, msg) { try { await fn(); closeModal(); await this.reload(); this.render(); if (msg) toast(msg); return true; } catch (e) { toast(errText(e)); return false; } },
    confirmBox(title, text, okLabel, onOk) {
      openModal(`<h2 id="mt">${esc(title)}</h2><p>${esc(text)}</p><div class="row"><button type="button" class="btn primary" id="cbOk">${esc(okLabel)}</button><button type="button" class="btn quiet" id="cbNo">Abbrechen</button></div>`);
      $("cbOk").onclick = () => onOk(); $("cbNo").onclick = closeModal;
    },

    // ---- shift editor (times, breaks, reason)
    shiftEditor(e, s, prefill) {
      if (!e) return; const isNew = !s, day = s ? C.dkey(new Date(s.start)) : (prefill && prefill.day) || todayKey();
      const brs = s ? (s.breaks || []).map((b) => [C.fmtTime(b.s), b.e == null ? "" : C.fmtTime(b.e)]) : [];
      const locs = this.D.locations || [];
      const brRow = (a = "", b = "") => `<div class="breakrow"><label>Pause von<input type="time" data-bs value="${a}"></label><label>bis<input type="time" data-be value="${b}"></label><button type="button" class="btn small quiet" data-delbr aria-label="Pause entfernen">✕</button></div>`;
      openModal(`<h2 id="mt">${isNew ? "Zeit nachtragen" : "Zeit ändern"}</h2><p class="hint">${esc(e.name)}</p>
        <form class="form" id="shF" novalidate><label for="shDay">Tag<input type="date" id="shDay" value="${day}" ${isNew ? "" : "disabled"}></label>
          <div class="grid2"><label for="shIn">Kommen<input type="time" id="shIn" value="${s ? C.fmtTime(s.start) : (prefill && prefill.start) || ""}"></label><label for="shOut">Gehen<input type="time" id="shOut" value="${s && s.end != null ? C.fmtTime(s.end) : (prefill && prefill.end) || ""}"></label></div>
          <div id="brs">${brs.map(([a, b]) => brRow(a, b)).join("")}</div><button type="button" class="btn small" id="addBr">Pause hinzufügen</button>
          ${isNew && locs.length > 1 ? `<label for="shLoc">Standort<select id="shLoc">${locs.map((l) => `<option value="${esc(l.id)}">${esc(l.name)}</option>`).join("")}</select></label>` : ""}
          <label for="shWhy">Grund ${isNew ? "(freiwillig)" : "(Pflicht, steht im Protokoll)"}<input type="text" id="shWhy" maxlength="200" value="${esc((prefill && prefill.reason) || "")}" placeholder="z. B. Ausstempeln vergessen, laut Dienstplan"></label>
          <p class="hint">„Gehen“ leer lassen, wenn die Person noch da ist. Liegt eine Uhrzeit vor „Kommen“, zählt sie zum nächsten Tag (Nachtschicht).</p>
          <p class="err" id="shErr" role="alert"></p>
          <div class="row"><button class="btn primary">Speichern</button>${isNew ? "" : '<button type="button" class="btn danger" id="shDel">Löschen</button>'}<button type="button" class="btn quiet" id="shNo">Abbrechen</button></div></form>`, { wide: true });
      $("addBr").onclick = () => $("brs").insertAdjacentHTML("beforeend", brRow());
      $("brs").onclick = (ev) => { const x = ev.target.closest("[data-delbr]"); if (x) x.parentElement.remove(); };
      $("shNo").onclick = closeModal;
      if (!isNew) $("shDel").onclick = () => { const why = $("shWhy").value.trim(); if (!why) return void ($("shErr").textContent = "Bitte zuerst einen Grund für das Löschen angeben."); this.act(() => store.manager.deleteShift(s.id, why), "Zeit gelöscht."); };
      $("shF").onsubmit = (ev) => {
        ev.preventDefault(); const k = $("shDay").value, a = $("shIn").value, b = $("shOut").value, why = $("shWhy").value.trim();
        if (!k || !a) return void ($("shErr").textContent = "Tag und Kommen-Zeit fehlen.");
        if (!isNew && !why) return void ($("shErr").textContent = ERR.reason_required);
        const start = C.at(k, a); let end = b ? C.at(k, b) : null; if (end != null && end <= start) end = C.at(C.addDays(k, 1), b);
        if (end == null && start > Date.now()) return void ($("shErr").textContent = "Eine offene Zeit darf nicht in der Zukunft beginnen.");
        const breaks = []; for (const r of $("brs").querySelectorAll(".breakrow")) {
          const bs = r.querySelector("[data-bs]").value, be = r.querySelector("[data-be]").value; if (!bs) continue;
          let s0 = C.at(k, bs); if (s0 < start) s0 = C.at(C.addDays(k, 1), bs); let e0 = be ? C.at(k, be) : null; if (e0 != null && e0 <= s0) e0 = C.at(C.addDays(k, 1), be);
          if (end != null && (s0 > end || (e0 != null && e0 > end))) return void ($("shErr").textContent = "Eine Pause liegt außerhalb der Arbeitszeit.");
          if (e0 == null && end != null) return void ($("shErr").textContent = "Bitte das Ende der Pause angeben.");
          breaks.push({ s: s0, e: e0 });
        }
        const p = { id: s ? s.id : null, employeeId: e.id, locationId: s ? s.locationId : ($("shLoc") ? $("shLoc").value : (locs[0] && locs[0].id) || null), start, end, breaks, source: prefill && prefill.request ? "antrag" : "chef" };
        this.act(async () => { await store.manager.saveShift(p, why || (prefill && prefill.reason) || null); if (prefill && prefill.request) await store.manager.resolveRequest(prefill.request, "erledigt"); }, isNew ? "Zeit nachgetragen." : "Zeit geändert.");
      };
    },
    takeRequest(id) {
      const r = (this.D.requests || []).find((x) => x.id === id); if (!r) return; const e = this.D.employees.find((x) => x.id === r.employeeId); if (!e) return;
      const open = (this.shiftsBy[e.id] || []).find((s) => s.end == null && C.dkey(new Date(s.start)) === r.day);
      if (open) return this.shiftEditor(e, open, { end: r.end || "", reason: "Korrektur auf Antrag: " + (r.note || "Ausstempeln vergessen"), request: id });
      this.shiftEditor(e, null, { day: r.day, start: r.start || "", end: r.end || "", reason: "Korrektur auf Antrag: " + (r.note || ""), request: id });
    },

    // ---- employee editor
    empEditor(e) {
      const isNew = !e, x = e || { name: "", employment: "teilzeit", weekly: 20, workdays: [1, 2, 3, 4, 5], wage: "", vacationDays: 24, start: todayKey(), startBalance: 0, color: ["#0F766E", "#C2410C", "#7C3AED", "#2563EB", "#DB2777", "#65A30D"][this.D.employees.length % 6], active: true };
      openModal(`<h2 id="mt">${isNew ? "Mitarbeiter anlegen" : "Mitarbeiter bearbeiten"}</h2>
        <form class="form" id="emF" novalidate><label for="emName">Name<input type="text" id="emName" maxlength="60" value="${esc(x.name)}"></label>
          <div class="grid2"><label for="emPin">PIN zum Stempeln<input type="password" id="emPin" inputmode="numeric" maxlength="4" autocomplete="new-password" placeholder="${isNew ? "4 Ziffern" : "leer = bleibt gleich"}"></label>
            <label for="emType">Beschäftigung<select id="emType">${Object.entries(EMPLOYMENT).map(([k, v]) => `<option value="${k}" ${k === x.employment ? "selected" : ""}>${v}</option>`).join("")}</select></label></div>
          <div class="grid2"><label for="emWeek">Stunden pro Woche<input type="number" id="emWeek" min="0" max="60" step="0.5" value="${esc(x.weekly)}"></label><label for="emWage">Stundenlohn € (freiwillig)<input type="number" id="emWage" min="0" step="0.01" value="${esc(x.wage == null ? "" : x.wage)}"></label></div>
          <div><span class="lbl" id="emDaysL">Arbeitstage</span><div class="days" role="group" aria-labelledby="emDaysL">${[1, 2, 3, 4, 5, 6, 0].map((d) => `<label for="emD${d}"><input type="checkbox" id="emD${d}" value="${d}" ${(x.workdays || []).includes(d) ? "checked" : ""}>${WD[d]}</label>`).join("")}</div></div>
          <div class="grid2"><label for="emVac">Urlaubstage pro Jahr<input type="number" id="emVac" min="0" max="60" step="0.5" value="${esc(x.vacationDays)}"></label><label for="emStart">Zeiterfassung ab<input type="date" id="emStart" value="${esc(x.start)}"></label></div>
          <div class="grid2"><label for="emBal">Übertrag Stundenkonto (Std.)<input type="number" id="emBal" step="0.25" value="${esc((Number(x.startBalance) || 0) / 60)}"></label><label for="emCol">Farbe<input type="color" id="emCol" value="${esc(x.color || "#0F766E")}"></label></div>
          ${isNew ? "" : `<label class="check" for="emAct"><input type="checkbox" id="emAct" ${x.active === false ? "checked" : ""}>Ausgeschieden (nicht mehr am Terminal)</label>`}
          <p class="err" id="emErr" role="alert"></p><div class="row"><button class="btn primary">Speichern</button><button type="button" class="btn quiet" id="emNo">Abbrechen</button></div></form>`, { wide: true });
      $("emNo").onclick = closeModal;
      $("emF").onsubmit = (ev) => {
        ev.preventDefault(); const name = $("emName").value.trim(), pin = $("emPin").value.trim(), days = [1, 2, 3, 4, 5, 6, 0].filter((d) => $("emD" + d).checked), weekly = Number($("emWeek").value);
        if (!name) return void ($("emErr").textContent = "Der Name fehlt.");
        if ((isNew || pin) && !/^\d{4}$/.test(pin)) return void ($("emErr").textContent = ERR.pin_format);
        if (weekly > 0 && !days.length) return void ($("emErr").textContent = "Bitte mindestens einen Arbeitstag wählen.");
        const p = { id: e ? e.id : null, name, employment: $("emType").value, weekly, workdays: days, wage: $("emWage").value === "" ? null : Number($("emWage").value), vacationDays: Number($("emVac").value) || 0,
          start: $("emStart").value || todayKey(), startBalance: Math.round((Number($("emBal").value) || 0) * 60), color: $("emCol").value, active: isNew ? true : !$("emAct").checked, sort: e ? e.sort : this.D.employees.length };
        this.act(() => store.manager.saveEmployee(p, pin || null), isNew ? `${name} angelegt.` : "Gespeichert.").then((ok) => { if (!ok) { /* keep modal: re-open with message */ } });
      };
    },
    eraseEmp(id) {
      const e = this.D.employees.find((x) => x.id === id); if (!e) return;
      this.confirmBox(`${e.name} endgültig löschen?`, "Alle Zeiten, Abwesenheiten und Anträge dieser Person werden gelöscht. Arbeitszeiten musst du meist zwei Jahre aufbewahren: Exportiere sie vorher als CSV.", "Endgültig löschen", () => this.act(() => store.manager.eraseEmployee(id), "Gelöscht."));
    },
    locEditor(l) {
      openModal(`<h2 id="mt">${l ? "Standort umbenennen" : "Standort hinzufügen"}</h2><form class="form" id="loF" novalidate><label for="loName">Name<input type="text" id="loName" maxlength="60" value="${esc(l ? l.name : "")}" placeholder="z. B. Filiale Bahnhof"></label>
        <div class="row"><button class="btn primary">Speichern</button><button type="button" class="btn quiet" id="loNo">Abbrechen</button></div></form>`);
      $("loNo").onclick = closeModal; $("loF").onsubmit = (ev) => { ev.preventDefault(); const n = $("loName").value.trim(); if (n) this.act(() => store.manager.saveLocation(l ? l.id : null, n), "Gespeichert."); };
    },
    devEditor() {
      const locs = this.D.locations || [];
      openModal(`<h2 id="mt">Neues Terminal</h2><form class="form" id="dvF" novalidate><label for="dvName">Name<input type="text" id="dvName" maxlength="40" value="Tablet ${esc(locs[0] ? locs[0].name : "")}"></label>
        ${locs.length > 1 ? `<label for="dvLoc">Standort<select id="dvLoc">${locs.map((l) => `<option value="${esc(l.id)}">${esc(l.name)}</option>`).join("")}</select></label>` : ""}
        <div class="row"><button class="btn primary">Erstellen</button><button type="button" class="btn quiet" id="dvNo">Abbrechen</button></div></form>`);
      $("dvNo").onclick = closeModal;
      $("dvF").onsubmit = async (ev) => {
        ev.preventDefault(); let tok; try { tok = await store.manager.createDevice($("dvName").value.trim(), $("dvLoc") ? $("dvLoc").value : (locs[0] && locs[0].id)); } catch (e) { return toast(errText(e)); }
        const link = store.mode === "demo" ? `${location.origin}${location.pathname}?demo=1#terminal` : `${location.origin}${location.pathname}?t=${encodeURIComponent(tok)}#terminal`;
        let qr = ""; if (window.qrcode) { const q = window.qrcode(0, "M"); q.addData(link); q.make(); qr = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); }
        openModal(`<h2 id="mt">Terminal bereit</h2><p>Öffne diesen Link auf dem Tablet im Laden oder scanne den QR-Code. Danach dort „Zum Startbildschirm hinzufügen“.</p><div class="qr" aria-label="QR-Code zum Terminal-Link">${qr}</div>
          <div class="copyrow"><input type="text" id="dvLink" readonly value="${esc(link)}" aria-label="Terminal-Link"><button type="button" class="btn small" id="dvCopy">Kopieren</button></div>
          <p class="hint">${store.mode === "demo" ? "Demo: In der echten App öffnet dieser Link das Terminal eures Ladens. " : ""}Der Link ist wie ein Schlüssel: Teile ihn nicht öffentlich. Ein verlorenes Tablet entfernst du hier unter „Terminals“.</p>
          <div class="row">${store.mode === "live" ? `<button type="button" class="btn" id="dvHere">Dieses Gerät als Terminal nutzen</button>` : ""}<button type="button" class="btn primary" id="dvOk">Fertig</button></div>`, { onClose: () => this.reload().then(() => this.render()) });
        $("dvCopy").onclick = () => { const i = $("dvLink"); (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(i.value) : Promise.reject()).then(() => toast("Kopiert."), () => { i.focus(); i.select(); toast("Markiert, jetzt kopieren."); }); };
        $("dvOk").onclick = closeModal; if ($("dvHere")) $("dvHere").onclick = () => { store.terminal.setToken(tok); closeModal(); location.hash = "terminal"; };
      };
    },

    // ---- exports
    csvPay() {
      const now = Date.now(), today = todayKey(), S = this.S(), ym = this.month, q = (v) => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`;
      const lines = [["Mitarbeiter", "Beschäftigung", "Monat", "Ist (Std.)", "Soll (Std.)", "Saldo Monat (Std.)", "Stundenkonto (Std.)", "Urlaubstage", "Krankheitstage", "Nachtstunden", "Sonntagsstunden", "Feiertagsstunden", "Stundenlohn", "Verdienst (€)"].map(q).join(";")];
      for (const e of this.active()) {
        const d = this.data(e.id), r = C.monthReport(e, d, ym, S, now, today).totals, b = C.balance(e, d, S, now, today);
        const sgn = (m) => (m < 0 ? "-" : "") + C.fmtHoursDec(Math.abs(m));
        lines.push([e.name, EMPLOYMENT[e.employment] || "", ym, C.fmtHoursDec(r.ist), C.fmtHoursDec(r.sollToDate), sgn(r.saldo), sgn(b.saldo), r.vacationDays, r.sickDays, C.fmtHoursDec(r.night), C.fmtHoursDec(r.sunday), C.fmtHoursDec(r.holiday),
          e.wage ? String(e.wage).replace(".", ",") : "", r.earnings != null ? r.earnings.toFixed(2).replace(".", ",") : ""].map(q).join(";"));
      }
      saveFile(`lohn-uebersicht-${ym}.csv`, "﻿" + lines.join("\r\n") + "\r\n", "text/csv;charset=utf-8");
    },
    csvAll() {
      const now = Date.now(), today = todayKey(), S = this.S(), ym = this.month, q = (v) => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`;
      const lines = [["Mitarbeiter", "Datum", "Kommen", "Gehen", "Pause (Min.)", "Arbeitszeit (Std.)", "Abwesenheit", "Quelle", "Hinweise"].map(q).join(";")];
      for (const e of this.active()) for (const d of C.monthReport(e, this.data(e.id), ym, S, now, today).days) {
        if (!d.shifts.length && !d.absence) continue;
        if (!d.shifts.length) { lines.push([e.name, dmy(d.key), "", "", "", "", C.ABSENCES[d.absence].label, "", ""].map(q).join(";")); continue; }
        d.shifts.forEach((s, i) => { const p = C.shiftParts(s, now); lines.push([e.name, dmy(d.key), C.fmtTime(s.start), s.end == null ? "" : C.fmtTime(s.end), Math.round(p.breakMin + (i === 0 ? d.deduct : 0)), C.fmtHoursDec(p.net - (i === 0 ? d.deduct : 0)),
          d.absence ? C.ABSENCES[d.absence].label : "", s.source === "terminal" ? (s.offline ? "Terminal (offline)" : "Terminal") : "Chef", d.warn.join(", ")].map(q).join(";")); });
      }
      saveFile(`buchungen-${ym}.csv`, "﻿" + lines.join("\r\n") + "\r\n", "text/csv;charset=utf-8");
    },
    timeSheet(e) {
      if (!e) return; const now = Date.now(), today = todayKey(), S = this.S(), ym = this.month, rep = C.monthReport(e, this.data(e.id), ym, S, now, today);
      const rows = rep.days.filter((d) => d.shifts.length || d.absence || d.holidayName).map((d) => {
        const p = d.shifts.map((s) => C.shiftParts(s, now)), brk = Math.round(p.reduce((a, x) => a + x.breakMin, 0) + d.deduct);
        return `<tr><td>${WD[C.parseKey(d.key).getDay()]} ${dmy(d.key)}</td><td>${d.shifts.length ? C.fmtTime(d.shifts[0].start) : ""}</td><td>${d.shifts.length ? (d.shifts[d.shifts.length - 1].end ? C.fmtTime(d.shifts[d.shifts.length - 1].end) : "offen") : ""}</td><td>${d.shifts.length ? brk : ""}</td><td>${d.shifts.length ? C.fmtDur(d.net) : ""}</td><td>${d.absence ? C.ABSENCES[d.absence].label : esc(d.holidayName || "")}</td></tr>`;
      }).join("");
      const html = `<div class="printview"><h2>Stundenzettel ${monthName(ym)}</h2><p>${esc(this.D.company.name)} · ${esc(e.name)} · ${EMPLOYMENT[e.employment] || ""}</p>
        <table><thead><tr><th>Tag</th><th>Beginn</th><th>Ende</th><th>Pause (Min.)</th><th>Dauer</th><th>Bemerkung</th></tr></thead><tbody>${rows}</tbody></table>
        <p>Summe: <b>${C.fmtDur(rep.totals.ist)} Std.</b>${rep.totals.earnings != null ? ` · Verdienst: ${C.fmtEuro(rep.totals.earnings)}` : ""} · Erstellt am ${dmy(today)}</p>
        <p style="font-size:.8rem">Aufzeichnung von Beginn, Ende und Dauer der täglichen Arbeitszeit (u. a. nach § 17 Mindestlohngesetz).</p><div class="sign"><div>Datum, Unterschrift Arbeitnehmer/in</div><div>Datum, Unterschrift Arbeitgeber</div></div></div>`;
      $("print").innerHTML = html;
      const file = `<!doctype html><html lang="de"><head><meta charset="utf-8"><title>Stundenzettel ${esc(e.name)} ${ym}</title><style>body{font-family:system-ui,sans-serif;margin:24px;color:#111}table{width:100%;border-collapse:collapse;font-size:10pt}th,td{border-bottom:1px solid #999;padding:4px 6px;text-align:left}.sign{display:flex;gap:40px;margin-top:40px}.sign div{flex:1;border-top:1px solid #000;padding-top:4px;font-size:9pt}</style></head><body>${html}</body></html>`;
      const canPrint = !window.SU_FORCE_DEMO;
      openModal(`${html}<div class="row">${canPrint ? '<button type="button" class="btn primary" id="prGo">Drucken</button>' : ""}<button type="button" class="btn ${canPrint ? "" : "primary"}" id="prSave">Als Datei speichern</button><button type="button" class="btn quiet" id="prNo">Schließen</button></div>`, { wide: true });
      $("prNo").onclick = closeModal; $("prSave").onclick = () => saveFile(`stundenzettel-${e.name.replace(/[^A-Za-z0-9ÄÖÜäöüß]+/g, "-")}-${ym}.html`, file, "text/html;charset=utf-8");
      if ($("prGo")) $("prGo").onclick = () => { try { window.print(); } catch (err) { toast("Drucken geht in dieser Ansicht nicht."); } };
    },
  };

  // ---------------------------------------------------------------- landing for a live app that is not a terminal yet
  function landing() {
    document.body.className = "mode-chef"; Terminal.stop();
    $("app").innerHTML = `<div class="wrap cmain" style="max-width:560px"><div class="panel"><div class="brand"><span class="logo">${LOGO}</span><div><b>Stempeluhr</b><span>Zeiterfassung für dein Team</span></div></div>
      <p>Dieses Gerät ist noch kein Terminal. Melde dich als Chef an und richte es unter <b>Einstellungen → Terminals</b> ein, oder öffne den Terminal-Link, den du dort bekommst.</p>
      <div class="row"><button type="button" class="btn primary" id="lgChef">Zum Chef-Bereich</button></div></div></div>`;
    $("lgChef").onclick = () => (location.hash = "chef");
  }

  // ---------------------------------------------------------------- boot + routing
  function route() {
    closeModal(); const h = location.hash.replace("#", "");
    if (h === "chef") return Chef.open();
    if (store.mode === "demo" || store.terminal.configured()) return Terminal.open();
    return landing();
  }
  async function boot() {
    const demo = params.has("demo") || !cfg.supabaseUrl || !cfg.supabaseAnonKey || window.SU_FORCE_DEMO;
    if (demo) store = window.SUStoreLocal.create();
    else {
      try { if (!window.supabase) await loadScript(SB_URL); store = window.SUStoreSupabase.create(cfg); }
      catch (e) { $("app").innerHTML = `<div class="wrap cmain"><div class="notice">Die App konnte nicht starten. Prüfe die Internetverbindung und lade die Seite neu.</div></div>`; return; }
      const t = params.get("t"); if (t) { store.terminal.setToken(t); history.replaceState(null, "", location.pathname + "#terminal"); }
    }
    if (store.mode === "live") { const recovering = /type=recovery/.test(location.hash); store.manager.onRecovery(() => Chef.newPasswordView()); if (recovering) return Chef.newPasswordView(); }
    window.addEventListener("hashchange", route); route();
    if ("serviceWorker" in navigator && location.protocol === "https:" && !window.SU_FORCE_DEMO) navigator.serviceWorker.register("sw.js").catch(() => {});
  }
  boot();
})();
