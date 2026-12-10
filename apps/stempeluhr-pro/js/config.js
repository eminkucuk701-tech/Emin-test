/* Stempeluhr Pro – Verbindung zur eigenen Datenbank.
   Leer lassen = Demo-Modus (alles bleibt nur auf diesem Gerät).
   Für den echten Betrieb: Werte aus Supabase → Project Settings → API eintragen (siehe SETUP.md).
   Der "anon key" ist öffentlich gedacht; die Daten schützt die Datenbank selbst (nur Funktionen, keine direkten Tabellenzugriffe). */
window.SU_CONFIG = {
  supabaseUrl: "",
  supabaseAnonKey: "",
};
