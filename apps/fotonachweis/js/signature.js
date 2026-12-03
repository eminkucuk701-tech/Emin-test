/* FotoNachweis – Unterschrift mit dem Finger.
   Punkte werden relativ zur Feldbreite gespeichert ([x/b, y/b]); so passt die Unterschrift
   auch nach dem Drehen des Handys und kann jederzeit neu als PNG erzeugt werden. */
FN.signature = (() => {
  const INK = "#1D3A9E"; // Kugelschreiber-Blau

  function trace(ctx, stroke, scale) {
    ctx.beginPath();
    const p = stroke.map(([x, y]) => [x * scale, y * scale]);
    if (p.length === 1) { ctx.arc(p[0][0], p[0][1], ctx.lineWidth / 2, 0, Math.PI * 2); ctx.fill(); return; }
    ctx.moveTo(p[0][0], p[0][1]);
    for (let i = 1; i < p.length - 1; i++) {
      const mx = (p[i][0] + p[i + 1][0]) / 2, my = (p[i][1] + p[i + 1][1]) / 2;
      ctx.quadraticCurveTo(p[i][0], p[i][1], mx, my);
    }
    const l = p[p.length - 1]; ctx.lineTo(l[0], l[1]);
    ctx.stroke();
  }

  function pad(canvas, { strokes = [], onChange = () => {} } = {}) {
    const data = strokes.map((s) => s.map((p) => p.slice()));
    let cur = null, w = 0, h = 0, dpr = 1;
    const ctx = canvas.getContext("2d");
    function layout() {
      const r = canvas.getBoundingClientRect();
      if (!r.width) return;
      w = r.width; h = r.height; dpr = Math.min(window.devicePixelRatio || 1, 3);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      draw();
    }
    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = ctx.fillStyle = getComputedStyle(canvas).color || INK;
      ctx.lineWidth = Math.max(2, w * 0.0065); ctx.lineCap = "round"; ctx.lineJoin = "round";
      data.forEach((s) => trace(ctx, s, w));
    }
    const pt = (e) => { const r = canvas.getBoundingClientRect(); return [+((e.clientX - r.left) / w).toFixed(4), +((e.clientY - r.top) / w).toFixed(4)]; };
    const down = (e) => { e.preventDefault(); canvas.setPointerCapture(e.pointerId); cur = [pt(e)]; data.push(cur); draw(); };
    const move = (e) => {
      if (!cur) return;
      const p = pt(e), l = cur[cur.length - 1];
      if (Math.hypot(p[0] - l[0], p[1] - l[1]) * w < 1.5) return;
      cur.push(p); draw();
    };
    const up = () => { if (cur) { cur = null; onChange(data.map((s) => s.slice())); } };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
    const ro = window.ResizeObserver ? new ResizeObserver(layout) : null;
    if (ro) ro.observe(canvas); else window.addEventListener("resize", layout);
    layout();
    return {
      clear() { data.length = 0; draw(); onChange([]); },
      isEmpty: () => data.length === 0,
      destroy() { if (ro) ro.disconnect(); else window.removeEventListener("resize", layout); },
    };
  }

  /* Striche -> zugeschnittenes PNG mit durchsichtigem Hintergrund */
  function toPNG(strokes, width = 900) {
    if (!strokes || !strokes.length) return null;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    strokes.flat().forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); });
    const lw = Math.max(3, width * 0.0065), padPx = lw * 2;
    const c = document.createElement("canvas");
    c.width = Math.max(40, Math.ceil((x1 - x0) * width + padPx * 2));
    c.height = Math.max(30, Math.ceil((y1 - y0) * width + padPx * 2));
    const ctx = c.getContext("2d");
    ctx.translate(padPx - x0 * width, padPx - y0 * width);
    ctx.strokeStyle = ctx.fillStyle = INK; ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.lineJoin = "round";
    strokes.forEach((s) => trace(ctx, s, width));
    return c.toDataURL("image/png");
  }

  return { pad, toPNG, INK };
})();
