/* FotoNachweis – Speicher auf dem Gerät (IndexedDB). Ohne IndexedDB: nur im Arbeitsspeicher. */
FN.store = (() => {
  let db = null;
  const mem = { protokolle: new Map(), fotos: new Map(), kv: new Map() };
  const clone = (v) => (v === undefined ? v : structuredClone(v));

  const openDB = () => new Promise((resolve) => {
    let done = false;
    const fin = (v) => { if (!done) { done = true; resolve(v); } };
    setTimeout(() => fin(null), 4000);
    try {
      // Vorführung (?demo=1) in eigener Datenbank, damit Beispieldaten nie zwischen echten Protokollen landen
      const r = indexedDB.open(window.FN_DEMO ? "fotonachweis-demo" : "fotonachweis", 1);
      r.onupgradeneeded = () => {
        const d = r.result;
        if (!d.objectStoreNames.contains("protokolle")) d.createObjectStore("protokolle", { keyPath: "id" });
        if (!d.objectStoreNames.contains("fotos")) d.createObjectStore("fotos", { keyPath: "id" }).createIndex("protokoll", "protokollId");
        if (!d.objectStoreNames.contains("kv")) d.createObjectStore("kv");
      };
      r.onsuccess = () => fin(r.result);
      r.onerror = () => fin(null);
      r.onblocked = () => fin(null);
    } catch (e) { fin(null); }
  });

  const run = (store, mode, fn) => new Promise((res, rej) => {
    const tx = db.transaction(store, mode);
    let out;
    const r = fn(tx.objectStore(store));
    if (r) r.onsuccess = () => { out = r.result; };
    tx.oncomplete = () => res(out);
    tx.onerror = () => rej(tx.error);
    tx.onabort = () => rej(tx.error || new Error("Speichern abgebrochen"));
  });

  async function init() {
    db = await openDB();
    return db ? "geraet" : "arbeitsspeicher";
  }

  const api = {
    init,
    get mode() { return db ? "geraet" : "arbeitsspeicher"; },
    async listProtocols() { return db ? run("protokolle", "readonly", (s) => s.getAll()) : [...mem.protokolle.values()].map(clone); },
    async getProtocol(id) { return db ? run("protokolle", "readonly", (s) => s.get(id)) : clone(mem.protokolle.get(id)); },
    async putProtocol(p) { if (db) await run("protokolle", "readwrite", (s) => s.put(p)); else mem.protokolle.set(p.id, clone(p)); },
    async photoIdsOf(pid) {
      if (db) return run("fotos", "readonly", (s) => s.index("protokoll").getAllKeys(pid));
      return [...mem.fotos.values()].filter((f) => f.protokollId === pid).map((f) => f.id);
    },
    async deleteProtocol(id) {
      const ids = await api.photoIdsOf(id);
      if (db) {
        await run("fotos", "readwrite", (s) => { ids.forEach((k) => s.delete(k)); });
        await run("protokolle", "readwrite", (s) => s.delete(id));
      } else { ids.forEach((k) => mem.fotos.delete(k)); mem.protokolle.delete(id); }
    },
    /* Foto: { id, protokollId, buf: ArrayBuffer (JPEG), orig: ArrayBuffer|null (vor dem Markieren) } */
    async getPhoto(id) { return db ? run("fotos", "readonly", (s) => s.get(id)) : clone(mem.fotos.get(id)); },
    async putPhoto(rec) { if (db) await run("fotos", "readwrite", (s) => s.put(rec)); else mem.fotos.set(rec.id, clone(rec)); },
    async deletePhoto(id) { if (db) await run("fotos", "readwrite", (s) => s.delete(id)); else mem.fotos.delete(id); },
    async allPhotos() { return db ? run("fotos", "readonly", (s) => s.getAll()) : [...mem.fotos.values()].map(clone); },
    async getKV(k) { return db ? run("kv", "readonly", (s) => s.get(k)) : clone(mem.kv.get(k)); },
    async setKV(k, v) { if (db) await run("kv", "readwrite", (s) => s.put(v, k)); else mem.kv.set(k, clone(v)); },
  };
  return api;
})();
