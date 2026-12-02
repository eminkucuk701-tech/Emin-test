/* Stempeluhr Pro – Speicher in Supabase (echter Betrieb).
   Alle Zugriffe laufen über die Datenbankfunktionen aus supabase/schema.sql:
   das Terminal mit Geräte-Token + PIN (t_*), der Chef angemeldet mit E-Mail und Passwort (m_*). */
(function (root) {
  "use strict";
  const TOKEN_KEY = "stempeluhr-pro.terminal-token";
  function create(cfg) {
    if (!root.supabase || !root.supabase.createClient) throw new Error("supabase-js fehlt");
    const sb = root.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, { auth: { persistSession: true, autoRefreshToken: true } });
    const isNet = (msg) => /fetch|network|load failed|timeout|offline/i.test(String(msg || ""));
    async function rpc(fn, args) {
      let res;
      try { res = await sb.rpc(fn, args); } catch (e) { const err = new Error("offline"); err.code = "offline"; throw err; }
      if (res.error) {
        const m = res.error.message || "", err = new Error(m);
        err.code = isNet(m) || res.status === 0 ? "offline" : (m.match(/^[a-z_]+$/) ? m : (res.error.code === "42501" ? "forbidden" : "server"));
        throw err;
      }
      return res.data;
    }
    const token = () => { try { return localStorage.getItem(TOKEN_KEY) || ""; } catch (e) { return ""; } };
    const terminal = {
      configured: () => !!token(),
      setToken(t) { try { if (t) localStorage.setItem(TOKEN_KEY, t); else localStorage.removeItem(TOKEN_KEY); } catch (e) { /* ignore */ } },
      info: () => rpc("t_info", { p_token: token() }),
      identify: (emp, pin) => rpc("t_identify", { p_token: token(), p_emp: emp, p_pin: pin }),
      punch: (emp, pin, action, at) => rpc("t_punch", { p_token: token(), p_emp: emp, p_pin: pin, p_action: action, p_at: at || null }),
      request: (emp, pin, r) => rpc("t_request", { p_token: token(), p_emp: emp, p_pin: pin, p_day: r.day, p_start: r.start || "", p_end: r.end || "", p_note: r.note || "" }),
    };
    const manager = {
      async session() { const { data } = await sb.auth.getSession(); return data.session ? { user: data.session.user } : null; },
      async login(email, password) { const { error } = await sb.auth.signInWithPassword({ email, password }); if (error) { const e = new Error(error.message); e.code = /invalid/i.test(error.message) ? "login" : isNet(error.message) ? "offline" : "server"; throw e; } return { ok: true }; },
      async signup(email, password) { const { data, error } = await sb.auth.signUp({ email, password }); if (error) { const e = new Error(error.message); e.code = /already/i.test(error.message) ? "exists" : /password/i.test(error.message) ? "weak" : "server"; throw e; } return { ok: true, confirm: !data.session }; },
      async logout() { await sb.auth.signOut(); return { ok: true }; },
      async resetPassword(email) { const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname + "#chef" }); if (error) { const e = new Error(error.message); e.code = isNet(error.message) ? "offline" : "server"; throw e; } return { ok: true }; },
      async updatePassword(password) { const { error } = await sb.auth.updateUser({ password }); if (error) { const e = new Error(error.message); e.code = /password/i.test(error.message) ? "weak" : "server"; throw e; } return { ok: true }; },
      onRecovery(cb) { sb.auth.onAuthStateChange((ev) => { if (ev === "PASSWORD_RECOVERY") cb(); }); },
      bootstrap: (name, land) => rpc("m_bootstrap", { p_name: name, p_land: land }),
      async load() {
        const d = await rpc("m_load", { p_from: null });
        return Object.assign(d, { absences: d.absences || [] });
      },
      saveEmployee: (p, pin) => rpc("m_save_employee", { p, p_pin: pin == null ? null : pin }),
      saveShift: (p, reason) => rpc("m_save_shift", { p, p_reason: reason || null }),
      deleteShift: (id, reason) => rpc("m_delete_shift", { p_id: id, p_reason: reason }),
      setAbsence: (emp, day, type, reason) => rpc("m_set_absence", { p_emp: emp, p_day: day, p_type: type || "", p_reason: reason || null }),
      resolveRequest: (id, status) => rpc("m_resolve_request", { p_id: id, p_status: status }),
      saveCompany: (name, settings) => rpc("m_save_company", { p_name: name, p_settings: settings }),
      saveLocation: (id, name) => rpc("m_save_location", { p_id: id || null, p_name: name }),
      createDevice: (name, loc) => rpc("m_create_device", { p_name: name, p_location: loc || null }),
      revokeDevice: (id) => rpc("m_revoke_device", { p_id: id }),
      eraseEmployee: (id) => rpc("m_erase_employee", { p_id: id }),
    };
    return { mode: "live", terminal, manager, demoPins: "" };
  }
  root.SUStoreSupabase = { create, TOKEN_KEY };
})(window);
