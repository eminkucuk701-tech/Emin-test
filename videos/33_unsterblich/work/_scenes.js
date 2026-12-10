// ---------------------------------------------------------------- Folge 33 "Niemand stirbt mehr?" – scene base (the scenes themselves are in _scenes3.js; _scenes2.js keeps Folge 32's helpers)
function scene3d(S, lt, A, E, sky, build) { GROUND = []; FACES = []; OVER = []; shot(S, lt, A); env(E); rolled(() => { skyDraw(...sky); build(); flush(); }); }
function scn(lt, e, tg, fov, E, sky, build, o = {}) {   // free camera path (e, tg computed by the scene) with the same handheld noise as shot()
  GROUND = []; FACES = []; OVER = [];
  const hd = (o.hand ?? 1) * Math.min(Math.hypot(...v3.sub(e, tg)), 12) * 0.006, n = (k) => Math.sin(lt * (1.3 + k * 0.37) + k * 2.1) * 0.6 + Math.sin(lt * (2.9 + k * 0.53) + k) * 0.4;
  setCam(v3.add(e, [n(1) * hd, n(2) * hd * 0.7, n(3) * hd]), v3.add(tg, [n(4) * hd * 1.2, n(5) * hd, 0]), fov);
  ROLL = (o.roll || 0) + n(6) * 0.004 * (o.hand ?? 1); env(E); rolled(() => { skyDraw(...sky); build(); flush(); });
}
const HALL0 = 0;   // (Folge 32's hall scenes are not used here)
const DRAW = {};
