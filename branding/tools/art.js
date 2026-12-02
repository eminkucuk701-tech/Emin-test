// Renders clean background art (no captions, no HUD) for the series covers with the Folge 24 scene code.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const V = '/home/user/Emin-test/videos';
const files = [V + '/portfolio/common/_prims.js', V + '/portfolio/common/_base.js', V + '/24_allein_tag2/work/_scenes.js', V + '/25_trailer/work/_trailer.js'];
const ARTS = [
  { name: 'art_tag1', id: 'face', t: 1.05, S: { s: 0, mood: 'scared', look: -0.4 }, z: 1.0, fx: 540, fy: 1150 },
  { name: 'art_tag2', id: 'face', t: 79.6, S: { s: 77.5, mood: 'shout', bg: 'warm', radio: 1, act: [[79.0, 80.0]] }, z: 1.0, fx: 540, fy: 1150 },
  { name: 'art_trailer', id: 'counter', t: 3.0, S: { s: 0, r0: 0.12, r1: 2.0 }, z: 1.0, fx: 540, fy: 960 },
];
(async () => {
  const pre = 'const SPOTK = { hud: { show: 999 } }; const COVER = true; const DUR = 100;\n';
  const js = pre + files.map((f) => fs.readFileSync(f, 'utf8')).join('\n');
  const html = '<!doctype html><html><head><style>@font-face{font-family:"Montserrat";font-weight:100 900;src:url("file://' + V + '/24_allein_tag2/assets/fonts/Montserrat.ttf")}@font-face{font-family:"JetBrains Mono";font-weight:700;src:url("file://' + V + '/24_allein_tag2/assets/fonts/JetBrainsMono-Bold.ttf")}</style></head><body style="margin:0"><canvas id="w-canvas" width="1080" height="1920"></canvas><div style="font-family:Montserrat;font-weight:900;position:absolute;opacity:0">ABC</div><div style="font-family:\'JetBrains Mono\';font-weight:700;position:absolute;opacity:0">123</div><script>' + js + '</scr' + 'ipt></body></html>';
  const page = path.join(__dirname, 'art.html'); fs.writeFileSync(page, html);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto('file://' + page); await p.evaluate(() => Promise.all([document.fonts.load('900 60px Montserrat'), document.fonts.load('700 60px "JetBrains Mono"')]));
  for (const A of ARTS) {
    await p.evaluate((A) => {
      ctx = MAIN; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, 1080, 1920);
      ctx.save(); ctx.translate(540, 960); ctx.scale(A.z, A.z); ctx.translate(-A.fx, -A.fy);
      const S = Object.assign({ e: A.t + 5 }, A.S); DRAW[A.id](A.t, A.t - S.s, S); ctx.restore();
    }, A);
    await (await p.$('#w-canvas')).screenshot({ path: path.join(__dirname, A.name + '.png') });
  }
  await b.close(); console.log('done');
})();
