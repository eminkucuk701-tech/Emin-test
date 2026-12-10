// Prüft die Live-Pfade (Supabase-Modus) mit einer nachgebauten Supabase-Verbindung: Startseite, Login, Terminal-Link, gesperrtes Gerät, Firmen-Einrichtung.
// Aufruf: node tests/live_smoke_test.js [Basis-URL]  (Webserver auf dem App-Ordner nötig)
const { chromium } = require("playwright");
const BASE = process.argv[2] || "http://127.0.0.1:8765/";
let fails = 0; const check = (n, c, i = "") => { console.log((c ? "ok   " : "FAIL ") + n + (c ? "" : "  -> " + i)); if (!c) fails++; };
const MOCK = () => {
  const state = { session: null, company: false, calls: [] };
  window.__mock = state;
  window.supabase = { createClient: () => ({
    auth: {
      getSession: async () => ({ data: { session: state.session } }),
      signInWithPassword: async ({ email, password }) => password === "richtig123" ? ((state.session = { user: { email } }), { error: null }) : { error: { message: "Invalid login credentials" } },
      signUp: async () => ({ data: { session: null }, error: null }), signOut: async () => { state.session = null; return {}; },
      resetPasswordForEmail: async () => ({ error: null }), updateUser: async () => ({ error: null }), onAuthStateChange: () => {},
    },
    rpc: async (fn, args) => {
      state.calls.push(fn);
      if (fn === "t_info") return { data: args.p_token === "gut" ? { company: { name: "Salon Test", settings: {} }, location: null, employees: [{ id: "x", name: "Mia", color: "#333", status: "out", since: null }] } : { error: "device" }, error: null };
      if (fn === "m_load") return state.company ? { data: { company: { id: "c", name: "Salon Test", settings: { land: "BY" } }, employees: [], shifts: [], absences: [], requests: [], devices: [], locations: [], audit: [] }, error: null } : { data: null, error: { message: "no_company" } };
      if (fn === "m_bootstrap") { state.company = true; return { data: { companyId: "c" }, error: null }; }
      return { data: null, error: { message: "server" } };
    },
  }) };
};
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext(); const errors = [];
  await ctx.addInitScript(MOCK);
  await ctx.route("**/js/config.js", (r) => r.fulfill({ contentType: "application/javascript", body: 'window.SU_CONFIG = { supabaseUrl: "https://example.supabase.co", supabaseAnonKey: "test" };' }));
  const p = await ctx.newPage(); p.on("pageerror", (e) => errors.push(String(e)));
  await p.goto(BASE + "index.html"); await p.waitForSelector("#lgChef"); check("unconfigured device shows landing page", true);
  await p.click("#lgChef"); await p.waitForSelector("#lf"); check("chef login form", true);
  await p.fill("#lfMail", "chef@salon.de"); await p.fill("#lfPw", "falsch123"); await p.click("#lf button.primary");
  await p.waitForFunction(() => document.getElementById("lfErr").textContent.length > 0); check("wrong password message", (await p.textContent("#lfErr")).includes("stimmt nicht"));
  await p.click("#lfForgot"); await p.waitForSelector("#toast:not([hidden])"); check("password reset mail", (await p.textContent("#toast")).includes("E-Mail"));
  await p.fill("#lfPw", "richtig123"); await p.click("#lf button.primary"); await p.waitForSelector("#su"); check("first login asks to set up the business", true);
  await p.fill("#suName", "Salon Test"); await p.selectOption("#suLand", "BY"); await p.click("#su button.primary");
  await p.waitForSelector(".cards, .empty"); check("after setup the team tab opens", (await p.textContent(".tabs [aria-selected=true]")).includes("Team"));
  await p.goto(BASE + "index.html?t=falsch#terminal"); await p.waitForSelector("#bChef"); check("revoked/unknown terminal link is blocked", true);
  check("token removed from address bar", !p.url().includes("t=falsch"), p.url());
  await p.goto(BASE + "index.html?t=gut"); await p.waitForSelector(".tile"); check("valid terminal link shows the team", (await p.textContent(".tile")).includes("Mia"));
  await p.goto("about:blank"); await p.goto(BASE + "index.html#access_token=x&type=recovery"); await p.waitForSelector("#npF"); check("password recovery link shows new-password form", true);
  check("no JS errors", errors.length === 0, errors.join(" | "));
  await b.close(); console.log(fails ? `\n${fails} FAILED` : "\nALL PASSED"); process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
