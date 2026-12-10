#!/usr/bin/env python3
"""FotoNachweis – Lizenzschlüssel erzeugen und prüfen.

Nur du als Verkäufer hast den geheimen Schlüssel. Damit erzeugst du für jeden Kunden
eine Lizenz, die an seinen Firmennamen gebunden ist. Die App prüft die Lizenz mit dem
öffentlichen Schlüssel, der in js/license.js steht.

Einmalig vor dem ersten Verkauf:
    python3 tools/lizenz.py init
    -> legt tools/geheimer_schluessel.pem an (NIE weitergeben, NIE in Git hochladen,
       auf einem USB-Stick oder im Passwort-Manager sichern)
    -> trägt den passenden öffentlichen Schlüssel in js/license.js ein

Für jeden Kunden:
    python3 tools/lizenz.py erstellen --firma "Becker Entrümpelung" --bis 2027-12-31
    python3 tools/lizenz.py erstellen --firma "..." --bis 2027-12-31 --url https://deine-app.de/

Prüfen:
    python3 tools/lizenz.py pruefen FN1-....

Solange du "init" nicht ausgeführt hast, steht in js/license.js ein Demo-Schlüssel.
Dazu passen nur die fertigen Demo-Lizenzen in tools/demo_lizenzen.json.
"""
import argparse, base64, datetime, json, os, re, sys

try:
    from cryptography.hazmat.primitives import hashes, serialization
    from cryptography.hazmat.primitives.asymmetric import ec
    from cryptography.hazmat.primitives.asymmetric.utils import decode_dss_signature, encode_dss_signature
    from cryptography.exceptions import InvalidSignature
except ImportError:
    sys.exit("Bitte zuerst installieren:  pip install cryptography")

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(HERE)
LICENSE_JS = os.path.join(APP, "js", "license.js")
SECRET = os.path.join(HERE, "geheimer_schluessel.pem")
PAKETE = ("start", "betrieb")


def b64u(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()


def b64u_dec(s: str) -> bytes:
    return base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))


def load_private():
    if not os.path.exists(SECRET):
        sys.exit("Kein geheimer Schlüssel gefunden. Zuerst ausführen:  python3 tools/lizenz.py init")
    with open(SECRET, "rb") as f:
        return serialization.load_pem_private_key(f.read(), password=None)


def jwk_of(public_key) -> dict:
    n = public_key.public_numbers()
    return {"kty": "EC", "crv": "P-256", "x": b64u(n.x.to_bytes(32, "big")), "y": b64u(n.y.to_bytes(32, "big"))}


def public_from_app():
    src = open(LICENSE_JS, encoding="utf-8").read()
    m = re.search(r"const PUB = (\{.*?\});", src)
    if not m:
        sys.exit("Öffentlicher Schlüssel in js/license.js nicht gefunden.")
    jwk = json.loads(m.group(1))
    x = int.from_bytes(b64u_dec(jwk["x"]), "big")
    y = int.from_bytes(b64u_dec(jwk["y"]), "big")
    return ec.EllipticCurvePublicNumbers(x, y, ec.SECP256R1()).public_key()


def write_public_to_app(jwk: dict):
    src = open(LICENSE_JS, encoding="utf-8").read()
    new = re.sub(r"const PUB = \{.*?\};", "const PUB = " + json.dumps(jwk) + ";", src, count=1)
    open(LICENSE_JS, "w", encoding="utf-8").write(new)


def cmd_init(a):
    if os.path.exists(SECRET) and not a.neu:
        sys.exit("tools/geheimer_schluessel.pem gibt es schon. Ein neuer Schlüssel macht ALLE bisher "
                 "verkauften Lizenzen ungültig. Wenn du das wirklich willst: init --neu")
    key = ec.generate_private_key(ec.SECP256R1())
    pem = key.private_bytes(serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8, serialization.NoEncryption())
    fd = os.open(SECRET, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, "wb") as f:
        f.write(pem)
    write_public_to_app(jwk_of(key.public_key()))
    print("Fertig.")
    print("  Geheimer Schlüssel: tools/geheimer_schluessel.pem  -> sicher aufbewahren, nie weitergeben")
    print("  Öffentlicher Schlüssel steht jetzt in js/license.js -> App neu hochladen")
    print("Demo-Lizenzen funktionieren ab jetzt nicht mehr.")


def cmd_erstellen(a):
    if a.paket not in PAKETE:
        sys.exit("Paket muss 'betrieb' sein ('start' gibt es nur noch für alte Lizenzen).")
    try:
        datetime.date.fromisoformat(a.bis)
    except ValueError:
        sys.exit("--bis bitte als JJJJ-MM-TT angeben, z. B. 2027-12-31")
    firma = " ".join(a.firma.split())
    if len(firma) < 2:
        sys.exit("Firmenname fehlt.")
    payload = {"f": firma, "p": a.paket, "b": a.bis, "a": datetime.date.today().isoformat()}
    if a.nr:
        payload["n"] = a.nr
    body = b64u(json.dumps(payload, ensure_ascii=False, separators=(",", ":")).encode("utf-8"))
    key = load_private()
    if jwk_of(key.public_key()) != jwk_of(public_from_app()):
        sys.exit("Der öffentliche Schlüssel in js/license.js passt nicht zu deinem geheimen Schlüssel. "
                 "Hast du 'init' ausgeführt und die App danach neu hochgeladen?")
    der = key.sign(body.encode(), ec.ECDSA(hashes.SHA256()))
    r, s = decode_dss_signature(der)
    lizenz = "FN1-" + body + "." + b64u(r.to_bytes(32, "big") + s.to_bytes(32, "big"))
    print(lizenz)
    if a.url:
        print()
        print("Link zum Freischalten (per WhatsApp an den Kunden):")
        print(a.url.rstrip("#") + "#lizenz=" + lizenz)
    print()
    print(f"Firma: {firma} | Paket: {a.paket} | gültig bis {a.bis}")
    print("Wichtig: In der App muss der Firmenname genau so eingetragen sein (Groß/klein egal).")


def verify(lizenz: str, public_key):
    m = re.fullmatch(r"FN1-([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)", lizenz.strip())
    if not m:
        return None, "Format stimmt nicht"
    sig = b64u_dec(m.group(2))
    if len(sig) != 64:
        return None, "Signatur hat die falsche Länge"
    der = encode_dss_signature(int.from_bytes(sig[:32], "big"), int.from_bytes(sig[32:], "big"))
    try:
        public_key.verify(der, m.group(1).encode(), ec.ECDSA(hashes.SHA256()))
    except InvalidSignature:
        return None, "Signatur ungültig (falscher Schlüssel oder verändert)"
    return json.loads(b64u_dec(m.group(1))), None


def cmd_pruefen(a):
    data, err = verify(a.lizenz, public_from_app())
    if err:
        sys.exit("UNGÜLTIG: " + err)
    print("GÜLTIG:", json.dumps(data, ensure_ascii=False))


def main():
    ap = argparse.ArgumentParser(description="Lizenzen für FotoNachweis")
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("init", help="eigenen geheimen Schlüssel anlegen")
    p.add_argument("--neu", action="store_true", help="vorhandenen Schlüssel ersetzen (macht alte Lizenzen ungültig)")
    p.set_defaults(fn=cmd_init)
    p = sub.add_parser("erstellen", help="Lizenz für einen Kunden erzeugen")
    p.add_argument("--firma", required=True)
    p.add_argument("--paket", default="betrieb", help="betrieb (Standard); start nur für alte Lizenzen")
    p.add_argument("--bis", required=True, help="gültig bis JJJJ-MM-TT")
    p.add_argument("--nr", help="deine Lizenz- oder Rechnungsnummer (optional)")
    p.add_argument("--url", help="Adresse deiner App, dann gibt es einen Freischalt-Link")
    p.set_defaults(fn=cmd_erstellen)
    p = sub.add_parser("pruefen", help="Lizenz prüfen")
    p.add_argument("lizenz")
    p.set_defaults(fn=cmd_pruefen)
    a = ap.parse_args()
    a.fn(a)


if __name__ == "__main__":
    main()
