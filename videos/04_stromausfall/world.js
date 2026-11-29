// Folge 4 – weltweiter Stromausfall. One canvas; every pixel is a function of t (scene-local seconds).
// Injected by build_hf.py: K (anchor times), SC (scene list), TIMEK (voice time -> seconds since blackout), DUR.
const W = 1080, H = 1920;
const cv = document.getElementById("w-canvas");
const ctx = cv.getContext("2d");
const IMG = {};
const PHOTOS = ["eu", "iberia", "stars", "italy"];
const NAMES = [...PHOTOS.flatMap((p) => [p + "_dark.jpg", p + "_lights.webp"]), "milkyway.jpg", "flashlight.png", "radio.png", "water.png", "canned.png", "candle.png"];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, u) => a + (b - a) * u;
const eio = (u) => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
const eout = (u) => 1 - Math.pow(1 - clamp(u), 3);
const backOut = (u) => { u = clamp(u); const c = 1.7; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
const win = (t, a, b, fi = 0.2, fo = 0.2) => clamp((t - a) / fi) * (1 - clamp((t - (b - fo)) / fo));
function rnd(i) { let x = (i | 0) ^ 0x9E3779B9; x = Math.imul(x ^ (x >>> 16), 0x85EBCA6B); x = Math.imul(x ^ (x >>> 13), 0xC2B2AE35); x ^= x >>> 16; return (x >>> 0) / 4294967296; }
const hash = (i) => rnd(i) * 2 - 1;   // -1..1, deterministic
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let x = Math.imul(seed ^ seed >>> 15, 1 | seed); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }

// flicker: 1 before t0, random on/off steps during dur, 0 after
function flickOut(t, t0, dur = 0.55) {
  if (t < t0) return 1;
  if (t > t0 + dur) return 0;
  const step = Math.floor((t - t0) * 24), u = (t - t0) / dur;
  return rnd(step * 7 + 3) > u * 1.05 ? 0.35 + 0.65 * rnd(step * 13 + 1) : 0.04;
}
function flickIn(t, t0, dur = 0.45) { return 1 - flickOut(t, t0, dur); }
function shake(t, t0, d = 0.45, amp = 14) {
  const u = (t - t0) / d; if (u < 0 || u > 1) return [0, 0];
  const f = Math.floor(t * 60), k = (1 - u) * amp;
  return [hash(f * 3 + 1) * k, hash(f * 5 + 2) * k];
}

// ---------------------------------------------------------------- helpers
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function txt(s, x, y, size, color = "#FFFFFF", o = {}) {
  ctx.save();
  ctx.globalAlpha = (o.alpha ?? 1);
  ctx.font = `${o.weight || 900} ${size}px Poppins`;
  ctx.textAlign = o.align || "center"; ctx.textBaseline = "middle";
  if (o.glow) { ctx.shadowColor = o.glow; ctx.shadowBlur = o.glowR || 30; }
  if (o.stroke) { ctx.lineJoin = "round"; ctx.lineWidth = o.stroke; ctx.strokeStyle = o.strokeColor || "#000"; ctx.strokeText(s, x, y); }
  ctx.fillStyle = color; ctx.fillText(s, x, y);
  ctx.restore();
}
function chip(s, x, y, size, bg, fg, alpha = 1, scale = 1) {
  if (alpha <= 0.01 || scale <= 0.01) return;
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.font = `900 ${size}px Poppins`; const w = ctx.measureText(s).width + size * 1.1, h = size * 1.65;
  ctx.fillStyle = "rgba(0,0,0,.35)"; rr(-w / 2, -h / 2 + 8, w, h, h / 2); ctx.fill();
  ctx.fillStyle = bg; rr(-w / 2, -h / 2, w, h, h / 2); ctx.fill();
  ctx.fillStyle = fg; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(s, 0, 2); ctx.restore();
}
// photo with a lights layer; lights alpha la (0..1); optional wave that eats lights from right to left (wv 0..1)
const OFF = document.createElement("canvas"); OFF.width = 1215; OFF.height = 2160; const octx = OFF.getContext("2d");
function photo(name, t, s0, s1, t0, t1, la, wv = 0, waveDir = -1, ox = 0, oy = 0) {
  const u = clamp((t - t0) / Math.max(0.01, t1 - t0));
  const sc = lerp(s0, s1, u), w = 1215 * sc, h = 2160 * sc;
  const x = (W - w) / 2 + ox, y = (H - h) / 2 + oy;
  ctx.drawImage(IMG[name + "_dark.jpg"], x, y, w, h);
  if (la > 0.01) {
    octx.globalCompositeOperation = "source-over"; octx.clearRect(0, 0, 1215, 2160);
    octx.drawImage(IMG[name + "_lights.webp"], 0, 0);
    if (wv > 0) {
      octx.globalCompositeOperation = "destination-out";
      const edge = waveDir < 0 ? lerp(1500, -300, wv) : lerp(-300, 1500, wv);
      const g = octx.createLinearGradient(edge - 260, 0, edge + 260, 0);
      if (waveDir < 0) { g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,1)"); }
      else { g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(1, "rgba(0,0,0,0)"); }
      octx.fillStyle = g; octx.fillRect(0, 0, 1215, 2160);
      octx.globalCompositeOperation = "source-over";
    }
    ctx.save(); ctx.globalAlpha = la; ctx.globalCompositeOperation = "lighter";
    ctx.drawImage(OFF, x, y, w, h); ctx.restore();
  }
}
function nightSky(top = "#05070F", bot = "#141B2E", starA = 0.8, seed = 4) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(0.62, bot); g.addColorStop(1, bot);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (starA > 0) { const r = rng(seed); ctx.fillStyle = "#FFFFFF"; for (let i = 0; i < 160; i++) { const x = r() * W, y = r() * 1150, s = r() * 2 + 0.5; ctx.globalAlpha = starA * (0.4 + 0.6 * r()); ctx.fillRect(x, y, s, s); } ctx.globalAlpha = 1; }
}
// skyline: buildings with windows; lit = fraction of windows on (0..1), candle = few warm flickers
const SKY = (() => { const r = rng(11); const b = []; let x = -40; while (x < W + 40) { const w = 90 + r() * 140, h = 380 + r() * 620; b.push([x, w, h, r()]); x += w + 6 + r() * 18; } return b; })();
function skyline(t, base, lit, candle = 0, color = "#121A2B", hs = 1) {
  for (const [x, w, h0, s] of SKY) {
    const h = h0 * hs;
    ctx.fillStyle = color; ctx.fillRect(x, base - h, w, h + 600);
    const cols = Math.max(2, Math.floor(w / 34)), rows = Math.floor(h / 46);
    for (let i = 0; i < cols; i++) for (let j = 1; j < rows; j++) {
      const id = Math.floor(x * 7 + i * 131 + j * 977);
      const on = rnd(id) < lit;
      const cand = candle > 0 && rnd(id + 5) < candle * 0.04;
      if (!on && !cand) continue;
      const wx = x + 10 + i * (w - 20) / cols, wy = base - h + j * 46;
      if (cand) { const f = 0.6 + 0.4 * Math.sin(t * 13 + id) * Math.sin(t * 7.3 + id * 0.3); ctx.fillStyle = `rgba(255,170,70,${0.55 * f})`; }
      else ctx.fillStyle = rnd(id + 9) < 0.5 ? "rgba(255,214,140,.85)" : "rgba(255,236,190,.75)";
      ctx.fillRect(wx, wy, (w - 20) / cols - 10, 24);
    }
  }
}
function vignette(a = 0.65) {
  const g = ctx.createRadialGradient(W / 2, H * 0.45, 300, W / 2, H * 0.45, 1250);
  g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, `rgba(0,0,0,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
const GRAIN = [0, 1, 2, 3].map((k) => { const c = document.createElement("canvas"); c.width = 360; c.height = 640; const g = c.getContext("2d"); const d = g.createImageData(360, 640); const r = rng(100 + k); for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (r() - 0.5) * 120; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); return c; });
function grain(t, a = 0.09) { ctx.save(); ctx.globalAlpha = a; ctx.globalCompositeOperation = "overlay"; ctx.imageSmoothingEnabled = false; ctx.drawImage(GRAIN[Math.floor(t * 24) % 4], 0, 0, W, H); ctx.restore(); }
function stamp(s, x, y, t, t0, size = 92, color = "#E5372C", rot = -0.08) {
  if (t < t0) return; const u = clamp((t - t0) / 0.22);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(lerp(2.0, 1, eout(u)), lerp(2.0, 1, eout(u))); ctx.globalAlpha = clamp(u * 3);
  ctx.font = `900 ${size}px Poppins`; const w = ctx.measureText(s).width + 60, h = size * 1.35;
  ctx.strokeStyle = color; ctx.lineWidth = 10; rr(-w / 2, -h / 2, w, h, 18); ctx.stroke();
  ctx.fillStyle = color; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(s, 0, 4); ctx.restore();
}
function timeCard(s, t, t0) {  // big timestamp slam with RGB split
  const d = t - t0; if (d < 0 || d > 1.0) return;
  const a = d < 0.75 ? 1 : 1 - (d - 0.75) / 0.25;
  const sc = lerp(1.6, 1, eout(d / 0.18));
  const off = d < 0.25 ? (1 - d / 0.25) * 16 : 0;
  ctx.save(); ctx.translate(W / 2 - 90, 690); ctx.scale(sc, sc);
  txt(s, -off, 0, 132, "rgba(255,40,60,.85)", { alpha: a * 0.8 });
  txt(s, off, 0, 132, "rgba(40,200,255,.85)", { alpha: a * 0.8 });
  txt(s, 0, 0, 132, "#FFFFFF", { alpha: a, stroke: 10, strokeColor: "#000" });
  ctx.restore();
}
function person(cx, by, h, color = "#0B0F18") {  // simple silhouette
  const s = h / 172; ctx.save(); ctx.translate(cx, by); ctx.scale(s, s); ctx.fillStyle = color;
  rr(-34, -100, 68, 100, 30); ctx.fill(); ctx.beginPath(); ctx.arc(0, -132, 30, 0, 7); ctx.fill(); ctx.restore();
}

// ---------------------------------------------------------------- scenes
const S = {};
S.hook = (t, u, d) => {
  const lt = K.out; const wv = clamp((t - (lt + 0.45)) / 1.1);
  const la = t < lt ? 0.92 + 0.08 * Math.sin(t * 9) : flickOut(t, lt, 0.45) * 0 + (t < lt + 0.45 ? flickOut(t, lt, 0.45) : 1);
  photo("eu", t, 1.0, 1.08, 0, d, la, t > lt + 0.45 ? wv : 0, -1);
  if (t > lt + 0.45 && wv >= 1) { /* fully dark */ }
};
S.dark = (t, u, d, t0) => {
  const lt = K.menschen; const wv = clamp((t - lt) / 0.9);
  photo("italy", t, 1.06, 1.0, t0, t0 + d, 1, wv, 1);
  const n = Math.round(8e9 * eout((t - K.acht) / 0.9));
  if (t > K.acht - 0.05) {
    txt(n.toLocaleString("de-DE"), 450, 640, 96, "#FFD60A", { stroke: 12, strokeColor: "#000", glow: "rgba(255,200,60,.6)", glowR: 30 });
    txt("Menschen", 450, 735, 54, "#FFFFFF", { stroke: 9, strokeColor: "#000", alpha: clamp((t - K.acht) / 0.3) });
  }
  const blk = clamp((t - K.dunkel) / 0.6);
  if (blk > 0) { ctx.fillStyle = `rgba(0,0,0,${0.85 * blk})`; ctx.fillRect(0, 0, W, H); }
};
S.street = (t, u, d, t0) => {
  nightSky("#03050C", "#0E1424", 0.5, 7);
  const off = flickOut(t, K.ampeln, 0.35);
  skyline(t, 1180, 0.55 * off, 0, "#141C2E");
  // elevated train on a bridge
  ctx.fillStyle = "#06090F"; ctx.fillRect(0, 930, W, 26); for (let i = 0; i < 6; i++) ctx.fillRect(60 + i * 190, 956, 18, 240);
  const tb = K.zuege, tx = t < tb ? lerp(-900, 120, eout((t - t0) / Math.max(0.5, tb - t0 + 0.8))) : lerp(120, 300, eout((t - tb) / 1.3));
  const trainOn = flickOut(t, tb + 0.15, 0.4);
  for (let c = 0; c < 3; c++) {
    const cx = tx + c * 300; ctx.fillStyle = "#1A2233"; rr(cx, 850, 290, 78, 14); ctx.fill();
    for (let k = 0; k < 6; k++) { ctx.fillStyle = `rgba(255,236,190,${0.85 * trainOn})`; ctx.fillRect(cx + 18 + k * 45, 866, 30, 30); }
  }
  if (t > tb && t < tb + 0.8) { for (let k = 0; k < 6; k++) { ctx.fillStyle = `rgba(255,200,90,${1 - (t - tb) / 0.8})`; ctx.fillRect(tx + 870 + rnd(k + Math.floor(t * 30)) * 20, 930 + rnd(k * 3) * 10, 4, 4); } }
  // street + wet reflections
  const g = ctx.createLinearGradient(0, 1180, 0, H); g.addColorStop(0, "#10141E"); g.addColorStop(1, "#05070B"); ctx.fillStyle = g; ctx.fillRect(0, 1180, W, H - 1180);
  // cars with headlights (they keep their lights: car batteries)
  const brake = clamp((t - K.ampeln - 0.2) / 0.8);
  for (const [lane, dir, x0] of [[1235, 1, -200], [1320, -1, 1300]]) {
    const x = x0 + dir * (lerp(0, 520, eout(clamp((t - t0) / 1.6))) + lerp(0, 60, brake));
    ctx.fillStyle = "#0B0E15"; rr(x - 120, lane - 60, 240, 70, 18); ctx.fill(); rr(x - 70, lane - 100, 140, 50, 16); ctx.fill();
    const hx = x + dir * 125; ctx.save(); ctx.shadowColor = "rgba(255,245,220,.9)"; ctx.shadowBlur = 40; ctx.fillStyle = "#FFF6DA"; ctx.beginPath(); ctx.arc(hx, lane - 32, 11, 0, 7); ctx.fill(); ctx.restore();
    const beam = ctx.createLinearGradient(hx, 0, hx + dir * 420, 0); beam.addColorStop(0, "rgba(255,245,220,.30)"); beam.addColorStop(1, "rgba(255,245,220,0)");
    ctx.fillStyle = beam; ctx.beginPath(); ctx.moveTo(hx, lane - 40); ctx.lineTo(hx + dir * 420, lane - 110); ctx.lineTo(hx + dir * 420, lane + 50); ctx.closePath(); ctx.fill();
    const tail = x - dir * 122; ctx.fillStyle = `rgba(255,40,40,${0.5 + 0.5 * brake})`; ctx.fillRect(tail - 6, lane - 40, 12, 14);
    ctx.fillStyle = "rgba(255,240,210,.06)"; ctx.fillRect(hx - 30, lane + 20, 60, 260);
  }
  // traffic light (foreground)
  const tlx = 790, tly = 760;
  ctx.fillStyle = "#06080D"; ctx.fillRect(tlx - 12, tly + 200, 24, 640); rr(tlx - 62, tly - 40, 124, 300, 26); ctx.fill();
  const cols = ["#FF3B30", "#FFCC00", "#34C759"], lit = Math.floor((t - t0) * 1.2) % 3 === 0 ? 0 : 2;
  for (let i = 0; i < 3; i++) {
    const on = i === 0 ? off : 0; const cy = tly + 10 + i * 92;
    ctx.fillStyle = "#151A24"; ctx.beginPath(); ctx.arc(tlx, cy, 34, 0, 7); ctx.fill();
    if (on > 0.05) { ctx.save(); ctx.globalAlpha = on; ctx.shadowColor = cols[i]; ctx.shadowBlur = 60; ctx.fillStyle = cols[i]; ctx.beginPath(); ctx.arc(tlx, cy, 32, 0, 7); ctx.fill(); ctx.restore(); }
  }
};
S.elevator = (t, u, d, t0) => {
  ctx.fillStyle = "#07090E"; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#0E121B"; ctx.fillRect(240, 0, 600, H);
  for (const x of [262, 812]) { ctx.fillStyle = "#1B2130"; ctx.fillRect(x, 0, 8, H); }
  const em = 0.55 + 0.45 * (rnd(Math.floor(t * 9)) > 0.25 ? 1 : 0.2);
  ctx.save(); ctx.fillStyle = "#1C2230"; rr(300, 420, 480, 640, 18); ctx.fill();
  ctx.fillStyle = `rgba(255,150,60,${0.22 * em})`; rr(300, 420, 480, 640, 18); ctx.fill();
  ctx.fillStyle = `rgba(255,170,80,${0.9 * em})`; ctx.shadowColor = "rgba(255,150,60,1)"; ctx.shadowBlur = 40 * em; rr(500, 438, 80, 18, 8); ctx.fill(); ctx.restore();
  person(420, 1040, 300, "#05070B"); person(640, 1040, 320, "#05070B");
  // phone light cone from the right person
  const g = ctx.createRadialGradient(610, 760, 5, 610, 760, 260); g.addColorStop(0, "rgba(220,235,255,.55)"); g.addColorStop(1, "rgba(220,235,255,0)");
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(610, 760); ctx.arc(610, 760, 260, -2.2, -0.9); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.shadowColor = "#BFE0FF"; ctx.shadowBlur = 25; ctx.fillStyle = "#DDEBFF"; rr(598, 748, 26, 40, 5); ctx.fill(); ctx.restore();
  // alarm button blinking
  const bl = Math.floor(t * 4) % 2; ctx.fillStyle = bl ? "#FFCC00" : "#6B5A10"; ctx.beginPath(); ctx.arc(735, 700, 16, 0, 7); ctx.fill();
};
S.phone = (t, u, d, t0) => {
  ctx.fillStyle = "#04060B"; ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(450, 780, 50, 450, 780, 700); g.addColorStop(0, "rgba(90,120,200,.25)"); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const gl = (t > K.netz && t < K.netz + 0.35) || (t > K.netz + 0.9 && t < K.netz + 1.1);
  const jx = gl ? hash(Math.floor(t * 60)) * 18 : 0;
  ctx.save(); ctx.translate(450 + jx, 860); ctx.rotate(-0.04); ctx.scale(0.9, 0.9);
  ctx.fillStyle = "#111"; rr(-250, -480, 500, 960, 64); ctx.fill();
  const sg = ctx.createLinearGradient(0, -450, 0, 450); sg.addColorStop(0, "#1E2A4A"); sg.addColorStop(1, "#0C1222");
  ctx.fillStyle = sg; rr(-230, -460, 460, 920, 50); ctx.fill();
  txt("14:10", 0, -270, 120, "#FFFFFF", { weight: 800 });
  txt("Samstag, 29. November", 0, -180, 30, "#C9D6F0", { weight: 600 });
  // status bar: signal bars + battery
  const bars = t < K.netz ? 4 : t < K.netz + 0.6 ? 2 : t < K.netz + 1.1 ? 1 : 0;
  for (let i = 0; i < 4; i++) { ctx.fillStyle = i < bars ? "#FFFFFF" : "rgba(255,255,255,.25)"; ctx.fillRect(-190 + i * 16, -410 - i * 8, 11, 14 + i * 8); }
  txt(bars === 0 ? "Kein Netz" : "LTE", -80, -404, 26, bars === 0 ? "#FF6B60" : "#FFFFFF", { align: "left", weight: 700 });
  ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 3; rr(120, -420, 64, 30, 8); ctx.stroke(); ctx.fillStyle = "#34C759"; ctx.fillRect(124, -416, 36, 22);
  txt("64 %", 80, -404, 24, "#FFFFFF", { align: "right", weight: 700 });
  // notification
  const na = clamp((t - K.schwach) / 0.3);
  if (na > 0) { ctx.globalAlpha = na; ctx.fillStyle = "rgba(255,255,255,.92)"; rr(-210, -80, 420, 150, 30); ctx.fill();
    txt("Nachrichten", -185, -40, 26, "#5B6577", { align: "left", weight: 700 });
    txt("Nicht zugestellt", -185, 0, 34, "#14213D", { align: "left" });
    ctx.fillStyle = "#E5372C"; ctx.beginPath(); ctx.arc(170, -20, 22, 0, 7); ctx.fill(); txt("!", 170, -18, 32, "#FFFFFF"); ctx.globalAlpha = 1; }
  ctx.restore();
  if (gl) { ctx.save(); ctx.globalCompositeOperation = "screen"; ctx.globalAlpha = 0.5; ctx.fillStyle = "#FF0040"; ctx.fillRect(0, 600 + rnd(Math.floor(t * 50)) * 400, W, 14); ctx.fillStyle = "#00E0FF"; ctx.fillRect(0, 700 + rnd(Math.floor(t * 50) + 3) * 300, W, 8); ctx.restore(); }
};
S.tower = (t, u, d, t0) => {
  nightSky("#03050C", "#101828", 0.7, 9);
  const left = clamp(1 - (t - t0) / (d * 0.9));
  // lattice tower
  ctx.strokeStyle = "#1E2636"; ctx.lineWidth = 8; ctx.beginPath();
  ctx.moveTo(330, 1200); ctx.lineTo(450, 380); ctx.lineTo(570, 1200);
  for (let i = 0; i < 9; i++) { const y = 1200 - i * 90, w = lerp(120, 18, i / 9); ctx.moveTo(450 - w, y); ctx.lineTo(450 + w, y - 90); ctx.moveTo(450 + w, y); ctx.lineTo(450 - w, y - 90); }
  ctx.stroke();
  for (const [x, y] of [[400, 470], [500, 470], [450, 430]]) { ctx.fillStyle = "#1E2636"; ctx.fillRect(x - 14, y, 28, 70); }
  const red = left > 0.02 && Math.floor(t * 1.6) % 2 === 0;
  if (red) { ctx.save(); ctx.shadowColor = "#FF2020"; ctx.shadowBlur = 50; ctx.fillStyle = "#FF3030"; ctx.beginPath(); ctx.arc(450, 372, 14, 0, 7); ctx.fill(); ctx.restore(); }
  // battery gauge
  ctx.save(); ctx.translate(640, 760); ctx.fillStyle = "rgba(10,14,24,.85)"; rr(-10, -150, 260, 300, 30); ctx.fill();
  ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 6; rr(60, -110, 120, 200, 16); ctx.stroke(); ctx.fillStyle = "#FFFFFF"; ctx.fillRect(100, -126, 40, 16);
  const col = left > 0.5 ? "#34C759" : left > 0.2 ? "#FFCC00" : "#FF3B30"; ctx.fillStyle = col; ctx.fillRect(70, -100 + 180 * (1 - left), 100, 180 * left);
  ctx.restore();
  txt(`${Math.round(left * 100)} %`, 760, 980, 56, "#FFFFFF", { stroke: 8, strokeColor: "#000" });
  if (left <= 0.02) stamp("KEIN NETZ", 450, 640, t, t0 + d * 0.9, 84);
};
S.money = (t, u, d, t0) => {
  ctx.fillStyle = "#05070C"; ctx.fillRect(0, 0, W, H);
  const b1 = K.geld - 0.1, b2 = K.karte - 0.1, b3 = K.tank - 0.1;
  const which = t < b2 ? 0 : t < b3 ? 1 : 2, tb = [b1, b2, b3][which];
  const z = lerp(1.08, 1, eout((t - tb) / 0.25));
  ctx.save(); ctx.translate(450, 760); ctx.scale(z, z); ctx.translate(-450, -760);
  if (which === 0) {  // ATM
    ctx.fillStyle = "#2A303C"; rr(170, 440, 560, 900, 30); ctx.fill(); ctx.fillStyle = "#1A1F28"; rr(210, 500, 480, 330, 18); ctx.fill();
    const on = flickOut(t, K.geld + 0.25, 0.4);
    ctx.fillStyle = `rgba(30,90,200,${on})`; rr(230, 520, 440, 290, 12); ctx.fill();
    if (on > 0.3) { txt("BITTE WARTEN", 450, 665, 44, "#FFFFFF", { alpha: on }); } else { txt("AUSSER BETRIEB", 450, 665, 44, "#FF6B60", { alpha: 1 - on, glow: "#FF3B30", glowR: 20 }); }
    ctx.fillStyle = "#11151C"; rr(300, 820, 300, 40, 12); ctx.fill(); ctx.fillStyle = "#3A4250"; for (let i = 0; i < 12; i++) rr(300 + (i % 3) * 100, 900 + Math.floor(i / 3) * 70, 90, 56, 10), ctx.fill();
  } else if (which === 1) {  // card terminal
    ctx.save(); ctx.translate(450, 800); ctx.rotate(-0.1); ctx.fillStyle = "#1C222D"; rr(-200, -330, 400, 660, 40); ctx.fill();
    ctx.fillStyle = "#A7C4A0"; rr(-160, -280, 320, 200, 16); ctx.fill();
    txt("FEHLER", 0, -210, 54, "#1E2A1C"); txt("Zahlung abgelehnt", 0, -140, 30, "#1E2A1C", { weight: 700 });
    ctx.fillStyle = "#2B3342"; for (let i = 0; i < 12; i++) rr(-150 + (i % 3) * 105, -40 + Math.floor(i / 3) * 80, 90, 60, 12), ctx.fill();
    ctx.restore();
    ctx.save(); ctx.translate(690, 560); ctx.rotate(0.35); ctx.fillStyle = "#2F6FE0"; rr(-150, -95, 300, 190, 18); ctx.fill(); ctx.fillStyle = "#E8C24A"; rr(-110, -40, 60, 46, 8); ctx.fill(); ctx.restore();
  } else {  // fuel pump
    ctx.fillStyle = "#0A0D14"; ctx.fillRect(60, 300, 900, 70); ctx.fillStyle = "#1E2533"; rr(280, 520, 340, 720, 26); ctx.fill();
    ctx.fillStyle = "#0B0F16"; rr(320, 580, 260, 180, 14); ctx.fill(); txt("0,00 €", 450, 640, 54, "#3A4A3A", { weight: 800 }); txt("--,- L", 450, 710, 40, "#3A4A3A", { weight: 800 });
    ctx.strokeStyle = "#11151D"; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(620, 820); ctx.bezierCurveTo(760, 860, 780, 1100, 700, 1180); ctx.stroke();
    ctx.fillStyle = "#11151D"; rr(640, 1150, 110, 60, 14); ctx.fill();
    const s = clamp((t - (K.zapf - 0.1)) / 0.3);
    if (s > 0) { ctx.save(); ctx.globalAlpha = s; ctx.strokeStyle = "#FF3B30"; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(450, 930, 90, 0, 7); ctx.moveTo(386, 994); ctx.lineTo(514, 866); ctx.stroke(); txt("⚡", 450, 930, 1, "#000", { alpha: 0 }); ctx.restore();
      ctx.save(); ctx.globalAlpha = s; ctx.fillStyle = "#FFCC00"; ctx.beginPath(); ctx.moveTo(462, 870); ctx.lineTo(420, 940); ctx.lineTo(452, 940); ctx.lineTo(436, 995); ctx.lineTo(484, 915); ctx.lineTo(452, 915); ctx.closePath(); ctx.fill(); ctx.restore(); }
  }
  ctx.restore();
};
S.water = (t, u, d, t0) => {
  ctx.fillStyle = "#06080D"; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.translate(0, 130);
  // high-rise cross section on the left
  ctx.fillStyle = "#121722"; ctx.fillRect(90, 330, 330, 900); for (let j = 0; j < 9; j++) { ctx.fillStyle = "#1B2130"; ctx.fillRect(90, 330 + j * 100, 330, 6); }
  ctx.strokeStyle = "#2F80ED"; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(380, 1230); ctx.lineTo(380, 380); ctx.lineTo(560, 380); ctx.stroke();
  const flow = clamp(1 - (t - (K.pumpen - 0.2)) / 0.8);
  const pr = (t - t0) * 6 * flow + 2;  // impeller
  ctx.save(); ctx.translate(380, 1240); ctx.fillStyle = "#1E2533"; ctx.beginPath(); ctx.arc(0, 0, 46, 0, 7); ctx.fill(); ctx.strokeStyle = "#9FB3D9"; ctx.lineWidth = 8;
  for (let i = 0; i < 4; i++) { const a = pr + i * Math.PI / 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 34, Math.sin(a) * 34); ctx.stroke(); } ctx.restore();
  chip(flow > 0.05 ? "PUMPE" : "PUMPE AUS", 380, 1330, 34, flow > 0.05 ? "#1E2533" : "#E5372C", "#FFFFFF", 1, 1);
  // tap close-up
  ctx.save(); ctx.fillStyle = "#AEB7C0"; rr(560, 360, 200, 46, 18); ctx.fill(); rr(720, 380, 40, 140, 14); ctx.fill(); ctx.restore();
  const per = lerp(0.45, 1.6, clamp((t - t0) / d));
  for (let k = 0; k < 4; k++) {
    const ph = ((t - t0) / per + k * 0.25) % 1; const drop = (t - t0) < d * 0.85;
    if (!drop && ph > 0.3) continue;
    const y = 530 + ph * ph * 600; ctx.fillStyle = `rgba(110,170,255,${0.9 * (1 - ph)})`;
    ctx.beginPath(); ctx.ellipse(740, y, 9, 13, 0, 0, 7); ctx.fill();
  }
  ctx.fillStyle = "#1A2030"; rr(600, 1130, 280, 40, 14); ctx.fill();
  ctx.restore();
};
S.night = (t, u, d, t0) => {
  const k = eio((t - t0) / Math.max(0.8, d));
  const top = `rgb(${Math.round(lerp(40, 3, k))},${Math.round(lerp(60, 5, k))},${Math.round(lerp(110, 14, k))})`;
  const bot = `rgb(${Math.round(lerp(220, 14, k))},${Math.round(lerp(120, 20, k))},${Math.round(lerp(70, 36, k))})`;
  nightSky(top, bot, k * 0.9, 21);
  skyline(t, 1220, 0, 1);
};
S.orbit = (t, u, d, t0) => {
  const wv = clamp((t - K.staedte) / 1.0);
  photo("stars", t, 1.0, 1.06, t0, t0 + d, 1, wv, -1);
  if (t > K.hundert - 0.1) chip("seit über 100 Jahren", 450, 560, 50, "#FFD60A", "#111", clamp((t - K.hundert + 0.1) / 0.25), backOut((t - K.hundert + 0.1) / 0.4));
};
S.milky = (t, u, d, t0) => {
  ctx.fillStyle = "#020309"; ctx.fillRect(0, 0, W, H);
  const a = clamp((t - t0) / 1.6), tilt = lerp(-0.85, -0.7, clamp((t - t0) / d));
  ctx.save(); ctx.globalAlpha = a; ctx.translate(540, 760); ctx.rotate(tilt); ctx.scale(1.25, 1.25);
  ctx.drawImage(IMG["milkyway.jpg"], -1000, -1000, 2000, 2000); ctx.restore();
  const mw = clamp((t - K.milch) / 0.6); if (mw > 0) { ctx.save(); ctx.globalAlpha = mw * 0.35; ctx.globalCompositeOperation = "screen"; ctx.translate(540, 760); ctx.rotate(tilt); ctx.scale(1.25, 1.25); ctx.drawImage(IMG["milkyway.jpg"], -1000, -1000, 2000, 2000); ctx.restore(); }
  skyline(t, 1400, 0, 0.6, "#020308", 0.42);
  person(330, 1400, 170, "#020308");
};
S.day2 = (t, u, d, t0) => {
  ctx.fillStyle = "#06080D"; ctx.fillRect(0, 0, W, H);
  if (t < K.kranken - 0.1) {  // fridge
    ctx.fillStyle = "#1A1F29"; rr(160, 380, 580, 880, 30); ctx.fill(); ctx.fillStyle = "#0C0F15"; rr(190, 410, 520, 820, 20); ctx.fill();
    for (let j = 0; j < 4; j++) { ctx.fillStyle = "#222936"; ctx.fillRect(200, 560 + j * 170, 500, 10); }
    const r = rng(5); for (let i = 0; i < 9; i++) { ctx.fillStyle = ["#7A3B3B", "#3B5A7A", "#7A6A3B", "#3B7A52"][i % 4]; rr(220 + r() * 400, 470 + Math.floor(i / 3) * 170, 60 + r() * 40, 80, 10); ctx.fill(); }
    const temp = lerp(4, 14, clamp((t - t0) / (K.kranken - t0)));
    ctx.save(); ctx.translate(800, 760); ctx.fillStyle = "#1E2533"; rr(-40, -260, 80, 460, 40); ctx.fill(); ctx.fillStyle = "#FF3B30"; const hh = 380 * (temp / 20); rr(-18, 170 - hh, 36, hh, 18); ctx.fill(); ctx.beginPath(); ctx.arc(0, 180, 34, 0, 7); ctx.fill(); ctx.restore();
    txt(`${temp.toFixed(1).replace(".", ",")} °C`, 800, 1040, 54, temp > 8 ? "#FF6B60" : "#FFFFFF", { stroke: 8, strokeColor: "#000" });
  } else {  // hospital on emergency power
    nightSky("#03050C", "#0E1424", 0.6, 31);
    ctx.fillStyle = "#121827"; ctx.fillRect(140, 520, 620, 720);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) { const on = rnd(i * 17 + j * 31) < 0.3; ctx.fillStyle = on ? "rgba(200,230,255,.8)" : "#0A0E18"; ctx.fillRect(170 + i * 98, 560 + j * 92, 60, 50); }
    ctx.save(); ctx.shadowColor = "#FF3B30"; ctx.shadowBlur = 30; ctx.fillStyle = "#FF3B30"; ctx.fillRect(425, 440, 50, 150); ctx.fillRect(375, 490, 150, 50); ctx.restore();
    ctx.fillStyle = "#2A3344"; rr(560, 1080, 260, 160, 16); ctx.fill(); chip("NOTSTROM", 690, 1020, 34, "#FFCC00", "#111", 1, 1);
    for (let k = 0; k < 4; k++) { const ph = ((t * 1.3) + k * 0.25) % 1; ctx.fillStyle = `rgba(120,120,130,${0.5 * (1 - ph)})`; ctx.beginPath(); ctx.arc(800 + ph * 60, 1070 - ph * 220, 18 + ph * 40, 0, 7); ctx.fill(); }
    const fuel = clamp(1 - (t - K.kranken) / 6);
    ctx.save(); ctx.translate(450, 1370); ctx.fillStyle = "rgba(10,14,24,.85)"; rr(-230, -50, 460, 100, 50); ctx.fill(); ctx.fillStyle = "#3A4250"; rr(-130, -18, 300, 36, 18); ctx.fill(); ctx.fillStyle = fuel > 0.3 ? "#FFCC00" : "#FF3B30"; rr(-130, -18, 300 * fuel, 36, 18); ctx.fill(); txt("DIESEL", -180, 2, 26, "#FFFFFF"); ctx.restore();
  }
};
S.day3 = (t, u, d, t0) => {
  ctx.fillStyle = "#07090E"; ctx.fillRect(0, 0, W, H);
  for (let j = 0; j < 4; j++) { ctx.fillStyle = "#121722"; ctx.fillRect(80, 470 + j * 230, 820, 18); }   // empty shelves
  ctx.save(); ctx.translate(450, 790); ctx.rotate(-0.05); const z = lerp(0.9, 1, eout((t - t0) / 0.4)); ctx.scale(z * 0.92, z * 0.92);
  ctx.fillStyle = "#F2EFE8"; rr(-280, -330, 560, 660, 12); ctx.fill();
  txt("Deutscher Bundestag", 0, -270, 34, "#14213D", { weight: 800 }); txt("Studie zum großen Stromausfall", 0, -225, 28, "#3A4250", { weight: 600 });
  ctx.fillStyle = "#C9C4B8"; for (let i = 0; i < 9; i++) ctx.fillRect(-220, -160 + i * 42, 440 - (i % 3) * 60, 14);
  ctx.restore();
  stamp("VERSORGUNG KNAPP", 450, 820, t, K.knapp - 0.05, 66);
};
S.plant = (t, u, d, t0) => {
  nightSky("#060A16", "#1A2440", 0.6, 41);
  const moon = ctx.createRadialGradient(820, 420, 10, 820, 420, 300); moon.addColorStop(0, "rgba(220,230,255,.35)"); moon.addColorStop(1, "rgba(220,230,255,0)"); ctx.fillStyle = moon; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#EEF2FF"; ctx.beginPath(); ctx.arc(820, 420, 38, 0, 7); ctx.fill();
  ctx.fillStyle = "#2C3852";
  for (const [x, w] of [[180, 220], [430, 220]]) { ctx.beginPath(); ctx.moveTo(x, 1220); ctx.quadraticCurveTo(x + w * 0.2, 900, x + w * 0.12, 700); ctx.lineTo(x + w * 0.88, 700); ctx.quadraticCurveTo(x + w * 0.8, 900, x + w, 1220); ctx.fill(); }
  ctx.fillRect(700, 560, 60, 660); ctx.fillRect(160, 1180, 760, 60);
  if (Math.floor(t * 1.4) % 2 === 0) { ctx.save(); ctx.shadowColor = "#FF2020"; ctx.shadowBlur = 30; ctx.fillStyle = "#FF3030"; ctx.beginPath(); ctx.arc(730, 552, 10, 0, 7); ctx.fill(); ctx.restore(); }
  ctx.strokeStyle = "rgba(160,180,220,.35)"; ctx.lineWidth = 4; for (const [x, w] of [[180, 220], [430, 220]]) { ctx.beginPath(); ctx.moveTo(x + w * 0.12, 700); ctx.lineTo(x + w * 0.88, 700); ctx.stroke(); }
  // the loop: cable from the plant back into its own socket
  const p = clamp((t - (K.kraft - 0.1)) / 1.4);
  ctx.save(); ctx.strokeStyle = "#FFCC00"; ctx.lineWidth = 12; ctx.lineCap = "round"; ctx.setLineDash([2400]); ctx.lineDashOffset = 2400 * (1 - p);
  ctx.beginPath(); ctx.moveTo(760, 1210); ctx.bezierCurveTo(980, 1220, 1000, 520, 780, 470); ctx.bezierCurveTo(560, 420, 330, 520, 300, 690); ctx.stroke(); ctx.restore();
  if (p > 0.95) { txt("?", 450, 520, 160, "#FFCC00", { stroke: 12, strokeColor: "#000", alpha: clamp((p - 0.95) / 0.05) }); }
};
S.restart = (t, u, d, t0) => {
  const back = K.stueck - 0.3;
  if (t < back) {  // black-start plant: a dam
    nightSky("#060A16", "#1A2440", 0.6, 51);
    ctx.fillStyle = "#34405C"; ctx.beginPath(); ctx.moveTo(120, 1250); ctx.lineTo(260, 620); ctx.lineTo(820, 620); ctx.lineTo(960, 1250); ctx.fill();
    const on = flickIn(t, K.starten - 0.05, 0.4);
    for (let i = 0; i < 5; i++) { ctx.save(); ctx.globalAlpha = on; ctx.shadowColor = "#7FD4FF"; ctx.shadowBlur = 40; ctx.fillStyle = "#BFE8FF"; ctx.fillRect(300 + i * 100, 820, 50, 30); ctx.restore(); }
    for (let i = 0; i < 6; i++) { ctx.fillStyle = `rgba(120,180,255,${0.25 + 0.15 * Math.sin(t * 6 + i)})`; ctx.fillRect(330 + i * 80, 1100 + ((t * 300 + i * 40) % 140), 16, 40); }
    if (on > 0.5) chip("Schwarzstart", 540, 520, 46, "#7FD4FF", "#06101A", on, backOut((t - K.starten) / 0.4));
  } else {  // lights return over Europe, patch by patch
    const steps = 4, k = Math.floor(clamp((t - back) / 1.6) * steps + 0.0001);
    const prog = clamp((t - back) / 1.6);
    const la = prog >= 1 ? 1 : (k / steps) * (rnd(Math.floor(t * 20)) > 0.15 ? 1 : 0.6);
    photo("eu", t, 1.08, 1.0, back, back + 3, Math.max(0.05, la), 1 - prog, 1);
  }
};
S.iberia = (t, u, d, t0) => {
  const out = K.passiert; const wv = clamp((t - out) / 1.2);
  photo("iberia", t, 1.0, 1.1, t0, t0 + d, t < out ? 1 : (t < out + 0.4 ? flickOut(t, out, 0.4) * 0.6 + 0.4 : 1), t > out ? wv : 0, -1);
  chip("28. April 2025", 450, 470, 52, "#FFFFFF", "#14213D", clamp((t - K.april + 0.1) / 0.25), backOut((t - K.april + 0.1) / 0.4));
  if (t > out) txt("Visualisierung", 960, 1240, 22, "rgba(255,255,255,.7)", { align: "right", weight: 600 });
  if (t > K.sechzig - 0.1) {
    const n = Math.round(60 * eout((t - K.sechzig + 0.1) / 0.8));
    txt(`≈ ${n} Mio.`, 450, 640, 110, "#FFD60A", { stroke: 12, strokeColor: "#000", glow: "rgba(255,200,60,.5)" });
    txt("Menschen ohne Strom", 450, 740, 46, "#FFFFFF", { stroke: 8, strokeColor: "#000" });
  }
  if (t > K.zehnS - 0.1) chip("≈ 10 Stunden", 450, 860, 50, "#E5372C", "#FFFFFF", 1, backOut((t - K.zehnS + 0.1) / 0.4));
};
S.tips = (t, u, d, t0) => {
  ctx.fillStyle = "#05070C"; ctx.fillRect(0, 0, W, H);
  const beam = ctx.createRadialGradient(450, 760, 40, 450, 760, 640); beam.addColorStop(0, "rgba(255,240,200,.22)"); beam.addColorStop(1, "rgba(255,240,200,0)"); ctx.fillStyle = beam; ctx.fillRect(0, 0, W, H);
  const items = [["flashlight.png", "Taschenlampe", K.tip1], ["radio.png", "Batterie-Radio", K.tip1 + 0.35], ["canned.png", "Vorräte · 10 Tage", K.tip2], ["water.png", "2 L Wasser / Tag", K.tip3]];
  items.forEach(([img, lb, tt], i) => {
    const s = backOut((t - tt) / 0.45); if (t < tt) return;
    const x = i % 2 ? 640 : 260, y = i < 2 ? 560 : 870;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = "rgba(255,255,255,.07)"; rr(-170, -150, 340, 300, 30); ctx.fill();
    ctx.drawImage(IMG[img], -85, -125, 170, 170); ctx.restore();
    txt(lb, x, y + 105, 30, "#FFFFFF", { alpha: clamp((t - tt) / 0.3) });
  });
};
S.cta = (t, u, d, t0) => {
  const off = K.lichtAus;
  photo("eu", t, 1.04, 1.0, t0, t0 + d, t < off ? 1 : flickOut(t, off, 0.4), t > off + 0.4 ? 1 : 0, -1);
  chip("Schick's weiter ➜", 450, 520, 58, "#FFFFFF", "#14213D", win(t, t0 + 0.1, off, 0.25, 0.2), backOut((t - t0 - 0.1) / 0.45));
  const blk = clamp((t - off - 0.35) / 0.3); if (blk > 0) { ctx.fillStyle = `rgba(0,0,0,${blk})`; ctx.fillRect(0, 0, W, H); }
};

// ---------------------------------------------------------------- frame
const hud = document.getElementById("hud"), hClock = document.getElementById("h-clock"), hPill = document.getElementById("h-pill");
function blackoutSec(t) {
  if (t <= TIMEK[0][0]) return -1;
  for (let i = 0; i < TIMEK.length - 1; i++) {
    const [ta, sa, mode] = TIMEK[i], [tb, sb] = TIMEK[i + 1];
    if (t <= tb) { const u = tb > ta ? (t - ta) / (tb - ta) : 1; return mode === "roll" ? lerp(sa, sb, eio(u)) : lerp(sa, sb, u); }
  }
  return TIMEK[TIMEK.length - 1][1];
}
function fmtClock(s) {
  const day = Math.floor(s / 86400) + 1, r = s % 86400, h = Math.floor(r / 3600), m = Math.floor((r % 3600) / 60), ss = Math.floor(r % 60);
  return `Tag ${day} · ${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
}
function render(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
  let i = 0; while (i + 1 < SC.length && t >= SC[i + 1].s) i++;
  const sc = SC[i], d = (i + 1 < SC.length ? SC[i + 1].s : DUR) - sc.s, u = t - sc.s;
  const [sx, sy] = (() => { let a = [0, 0]; for (const [st, dd, amp] of K.shakes) { const s = shake(t, st, dd, amp); a = [a[0] + s[0], a[1] + s[1]]; } return a; })();
  const z = i > 0 ? lerp(1.07, 1, eout(u / 0.28)) : 1;
  ctx.save(); ctx.translate(W / 2 + sx, H * 0.42 + sy); ctx.scale(z, z); ctx.translate(-W / 2, -H * 0.42);
  S[sc.id](t, u, d, sc.s);
  ctx.restore();
  const cards = K.cards; for (const [s, tt] of cards) timeCard(s, t, tt);
  if (i > 0 && u < 0.09) { ctx.fillStyle = `rgba(0,0,0,${0.6 * (1 - u / 0.09)})`; ctx.fillRect(0, 0, W, H); }
  vignette(0.6); grain(t, 0.1);
  const bs = blackoutSec(t), showHud = t >= K.out && t < K.hudOff;
  hud.style.opacity = showHud ? "1" : "0";
  if (bs >= 0) hClock.textContent = fmtClock(bs);
  hPill.textContent = "● STROMAUSFALL";
}

const loadImg = (n) => new Promise((res) => { const im = new Image(); im.onload = () => res(); im.onerror = () => res(); im.src = `assets/img/${n}`; IMG[n] = im; });
Promise.all([...NAMES.map(loadImg), document.fonts.load("900 40px Poppins"), document.fonts.load("800 40px Poppins"), document.fonts.load("600 40px Poppins")]).then(() => {
  const tl = gsap.timeline({ paused: true });
  const st = { t: 0 };
  tl.fromTo(st, { t: 0 }, { t: DUR, duration: DUR, ease: "none", onUpdate: () => render(st.t) }, 0);
  render(0);
  window.__timelines["world"] = tl;
});
