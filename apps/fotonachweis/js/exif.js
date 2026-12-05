/* FotoNachweis – liest das Aufnahmedatum (EXIF DateTimeOriginal) aus einem JPEG */
FN.exif = (() => {
  function readAscii(dv, off, len) {
    let s = "";
    for (let i = 0; i < len && off + i < dv.byteLength; i++) {
      const c = dv.getUint8(off + i);
      if (c === 0) break;
      s += String.fromCharCode(c);
    }
    return s;
  }

  function readIFD(dv, tiff, off, le, want) {
    const out = {};
    if (tiff + off + 2 > dv.byteLength) return out;
    const n = dv.getUint16(tiff + off, le);
    for (let i = 0; i < n; i++) {
      const e = tiff + off + 2 + i * 12;
      if (e + 12 > dv.byteLength) break;
      const tag = dv.getUint16(e, le);
      if (!want.includes(tag)) continue;
      const type = dv.getUint16(e + 2, le), count = dv.getUint32(e + 4, le);
      if (type === 2) { // ASCII
        const at = count <= 4 ? e + 8 : tiff + dv.getUint32(e + 8, le);
        out[tag] = readAscii(dv, at, count);
      } else if (type === 4 || type === 13) { // LONG / IFD
        out[tag] = dv.getUint32(e + 8, le);
      }
    }
    return out;
  }

  /* "2026:12:03 09:14:22" (+ optional "+01:00") -> Date */
  function parse(s, offset) {
    const m = /^(\d{4}):(\d{2}):(\d{2})[ T](\d{2}):(\d{2}):(\d{2})/.exec(s || "");
    if (!m) return null;
    const [y, mo, d, h, mi, se] = m.slice(1).map(Number);
    if (y < 1990 || mo < 1 || mo > 12 || d < 1 || d > 31 || h > 23 || mi > 59 || se > 59) return null;
    let date;
    const o = /^([+-])(\d{2}):(\d{2})$/.exec(offset || "");
    if (o) {
      const sign = o[1] === "-" ? -1 : 1;
      date = new Date(Date.UTC(y, mo - 1, d, h, mi, se) - sign * (Number(o[2]) * 60 + Number(o[3])) * 60000);
    } else {
      date = new Date(y, mo - 1, d, h, mi, se);
    }
    return isNaN(date.getTime()) ? null : date;
  }

  function dateTaken(buf) {
    try {
      const dv = new DataView(buf);
      if (dv.byteLength < 4 || dv.getUint16(0) !== 0xffd8) return null;
      let p = 2;
      while (p + 4 <= dv.byteLength) {
        if (dv.getUint8(p) !== 0xff) return null;
        const marker = dv.getUint8(p + 1);
        if (marker === 0xda || marker === 0xd9) return null; // Bilddaten beginnen: kein EXIF gefunden
        const size = dv.getUint16(p + 2);
        if (marker === 0xe1 && readAscii(dv, p + 4, 4) === "Exif") {
          const tiff = p + 10;
          const order = dv.getUint16(tiff);
          if (order !== 0x4949 && order !== 0x4d4d) return null;
          const le = order === 0x4949;
          const ifd0 = readIFD(dv, tiff, dv.getUint32(tiff + 4, le), le, [0x0132, 0x8769]);
          if (ifd0[0x8769]) {
            const ex = readIFD(dv, tiff, ifd0[0x8769], le, [0x9003, 0x9011]);
            const d = parse(ex[0x9003], ex[0x9011]);
            if (d) return d;
          }
          return parse(ifd0[0x0132]);
        }
        p += 2 + size;
      }
    } catch (e) { /* kaputte Datei: kein Datum */ }
    return null;
  }

  return { dateTaken, parse };
})();
