// Clean scene frames (no HUD, no captions) from the v3 Bunker world, for the cover.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const P = '/home/user/Emin-test/videos/26_bunker_v3';
(async () => {
  const src = fs.readFileSync(P + '/compositions/world.html', 'utf8'); const js = src.split('<script>')[1].split('</script>')[0];
  const html = `<!doctype html><html><head><style>@font-face{font-family:"Montserrat";font-weight:100 900;src:url("file://${P}/assets/fonts/Montserrat.ttf")}@font-face{font-family:"JetBrains Mono";font-weight:700;src:url("file://${P}/assets/fonts/JetBrainsMono-Bold.ttf")}</style></head><body style="margin:0"><canvas id="w-canvas" width="1080" height="1920"></canvas><script>window.gsap={timeline:()=>({fromTo(){return this}})};window.__timelines={};</script><script>${js}\nwindow.__film=film;</script></body></html>`;
  const page = path.join(__dirname, 'clean26.html'); fs.writeFileSync(page, html);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto('file://' + page); await p.waitForTimeout(800);
  for (const t of process.argv.slice(2).map(Number)) {
    await p.evaluate((t) => { ctx = MAIN; ctx.setTransform(1, 0, 0, 1, 0, 0); window.__film(t); }, t);
    await (await p.$('#w-canvas')).screenshot({ path: path.join(__dirname, `clean26_${t}.png`) });
  }
  await b.close(); console.log('done');
})();
