const { chromium } = require('playwright');
(async () => { const port = process.argv[2] || '8765';
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }); const p = await ctx.newPage();
  await p.goto('http://localhost:' + port + '/index.html'); await p.waitForSelector('.mapcard'); await p.click('#tuStart'); await p.waitForSelector('#tutor:not([hidden])'); await p.waitForTimeout(2500);
  for (let k = 0; k < 7; k++) { await p.click('#tuText'); await p.waitForTimeout(100); await p.click('#tuNext'); await p.waitForTimeout(400); }
  await p.waitForTimeout(1200);
  console.log(await p.evaluate(() => { const r = e => { const x = document.querySelector(e); if (!x) return null; const b = x.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)]; }; return JSON.stringify({ zin: r('#zin'), mini: r('.minimap'), mm: r('#mapModes'), tl: r('#tlbar'), box: r('#mapbox'), hint: r('#toolbar .hint'), scroll: scrollY, ih: innerHeight }); }));
  await p.screenshot({ path: '/tmp/shots/narrow-' + port + '.png', fullPage: true }); await browser.close(); })();
