/* FotoNachweis – deine Angaben als Anbieter.
   Sie erscheinen in der App bei "Lizenz kaufen oder verlängern" und unter "Hilfe".
   Beispieldaten für Vorführungen: die App-Adresse mit ?demo=1 öffnen (nur auf einem Vorführgerät). */
window.FN_CONFIG = {
  verkaeufer: { name: "", telefon: "", email: "" },
};
window.FN_DEMO = /[?&]demo=1\b/.test(location.search);
