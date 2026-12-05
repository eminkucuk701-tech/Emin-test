/* FotoNachweis – Hilfsfunktionen (Datum, Escaping, Prüfsummen, Base64) */
window.FN = window.FN || {};
FN.util = (() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const uid = () => {
    try { return crypto.randomUUID(); } catch (e) { return "id" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); }
  };

  const pad = (n) => String(n).padStart(2, "0");
  const asDate = (v) => (v instanceof Date ? v : new Date(v));
  const fmtDate = (v) => { const d = asDate(v); return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`; };
  const fmtTime = (v) => { const d = asDate(v); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const fmtDT = (v) => `${fmtDate(v)}, ${fmtTime(v)} Uhr`;
  const isoDay = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const fmtDay = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ""); return m ? `${m[3]}.${m[2]}.${m[1]}` : ""; };
  const fmtBytes = (n) => (n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1).replace(".", ",")} MB`);

  const debounce = (fn, ms) => {
    let t = null, last = [];
    const f = (...a) => { last = a; clearTimeout(t); t = setTimeout(() => { t = null; fn(...last); }, ms); };
    f.flush = () => { if (t) { clearTimeout(t); t = null; return fn(...last); } };
    return f;
  };

  /* Stabile JSON-Form: gleiche Daten ergeben immer denselben Text (Grundlage für den Prüfcode) */
  const canonical = (v) => {
    if (v === null || v === undefined || typeof v !== "object") return JSON.stringify(v ?? null);
    if (Array.isArray(v)) return "[" + v.map(canonical).join(",") + "]";
    return "{" + Object.keys(v).filter((k) => v[k] !== undefined).sort().map((k) => JSON.stringify(k) + ":" + canonical(v[k])).join(",") + "}";
  };

  /* SHA-256: Web Crypto, wenn verfügbar; sonst eigene Umsetzung (z. B. bei http im Heimnetz) */
  const enc = new TextEncoder();
  const toBytes = (x) => (typeof x === "string" ? enc.encode(x) : x instanceof ArrayBuffer ? new Uint8Array(x) : new Uint8Array(x.buffer, x.byteOffset, x.byteLength));
  const hex = (buf) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
    0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
    0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
    0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]);
  const rotr = (x, n) => (x >>> n) | (x << (32 - n));
  function sha256js(bytes) {
    const l = bytes.length, n = ((l + 9 + 63) >> 6) << 6;
    const m = new Uint8Array(n); m.set(bytes); m[l] = 0x80;
    const dv = new DataView(m.buffer);
    dv.setUint32(n - 4, (l * 8) >>> 0); dv.setUint32(n - 8, Math.floor((l * 8) / 4294967296));
    const H = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
    const W = new Uint32Array(64);
    for (let o = 0; o < n; o += 64) {
      for (let i = 0; i < 16; i++) W[i] = dv.getUint32(o + i * 4);
      for (let i = 16; i < 64; i++) {
        const a = W[i - 15], b = W[i - 2];
        W[i] = (W[i - 16] + (rotr(a, 7) ^ rotr(a, 18) ^ (a >>> 3)) + W[i - 7] + (rotr(b, 17) ^ rotr(b, 19) ^ (b >>> 10))) | 0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const t1 = (h + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + W[i]) | 0;
        const t2 = ((rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] += a; H[1] += b; H[2] += c; H[3] += d; H[4] += e; H[5] += f; H[6] += g; H[7] += h;
    }
    return Array.from(H, (x) => x.toString(16).padStart(8, "0")).join("");
  }
  async function sha256(x) {
    const b = toBytes(x);
    if (globalThis.crypto && crypto.subtle) {
      try { return hex(await crypto.subtle.digest("SHA-256", b)); } catch (e) { /* weiter mit eigener Umsetzung */ }
    }
    return sha256js(b);
  }

  /* Base64 für Datensicherung und Lizenz */
  const bufToB64 = (buf) => {
    const b = new Uint8Array(buf); let s = "";
    for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
    return btoa(s);
  };
  const b64ToBuf = (b64) => { const s = atob(b64); const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b.buffer; };
  const b64uToBytes = (s) => new Uint8Array(b64ToBuf(s.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (s.length % 4)) % 4)));
  const blobToDataURL = (blob) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); r.readAsDataURL(blob); });
  const bufToDataURL = (buf, type = "image/jpeg") => `data:${type};base64,${bufToB64(buf)}`;

  /* Text für die PDF-Standardschrift (nur westeuropäische Zeichen) */
  const PDF_MAP = { "„": '"', "“": '"', "”": '"', "»": '"', "«": '"', "‚": "'", "‘": "'", "’": "'", "–": "-", "—": "-", "−": "-", "…": "...", " ": " ", "•": "-", "→": "->", " ": " ", " ": " " };
  const pdfText = (s) => String(s ?? "")
    .replace(/[„“”»«‚‘’–—−… •→  ]/g, (c) => PDF_MAP[c])
    .replace(/\r\n?/g, "\n")
    .replace(/[^\n\x20-\x7e¡-ÿ€]/g, "");

  /* Dateiname nur aus ASCII-Zeichen: Umlaute werden umgeschrieben, weil manche Systeme und Mailprogramme sie verwerfen */
  const UMLAUT = { ä: "ae", ö: "oe", ü: "ue", Ä: "Ae", Ö: "Oe", Ü: "Ue", ß: "ss" };
  const fileName = (s) => String(s).replace(/[äöüÄÖÜß]/g, (c) => UMLAUT[c]).normalize("NFKD").replace(/[^\x20-\x7e]/g, "")
    .replace(/[\\/:*?"<>|]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 120) || "Protokoll";

  return { $, $$, esc, uid, pad, fmtDate, fmtTime, fmtDT, isoDay, fmtDay, fmtBytes, debounce, canonical, sha256, sha256js, hex,
    bufToB64, b64ToBuf, b64uToBytes, blobToDataURL, bufToDataURL, pdfText, fileName };
})();
