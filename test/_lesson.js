const { chromium } = require('playwright');
(async () => {
  const want = process.argv.slice(2);
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 1536, height: 602 } }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html'); await p.waitForSelector('.mapcard');
  const idx = await p.evaluate(ids => { const out = []; MME.TUTOR.chapters.forEach((c, ci) => c.steps.forEach((s, si) => { if (ids.includes(s.id)) out.push([ci, si, s.id]); })); return out; }, want);
  await p.evaluate(at => localStorage.setItem('mme-tutor', JSON.stringify({ at, done: {} })), [idx[0][0], 0]);
  await p.click('#tuStart'); await p.waitForSelector('#tutor:not([hidden])', { timeout: 30000 }); await p.waitForTimeout(2500);
  // walk the chapter(s) from their start, pressing her buttons, so the state is as a learner would have it
  for (;;) {
    const cur = await p.evaluate(() => { const q = JSON.parse(localStorage.getItem('mme-tutor')); const c = MME.TUTOR.chapters[q.at[0]], s = c.steps[q.at[1]]; return { id: s.id, act: !!s.act && !document.getElementById('tuAct').disabled }; });
    await p.click('#tuText'); await p.waitForTimeout(1200);
    if (want.includes(cur.id)) {
      await p.waitForTimeout(1500);
      const r = await p.evaluate(() => { const tb = document.querySelector('#tutor .tu-box').getBoundingClientRect(); return [...document.querySelectorAll('.tu-spot')].map(el => { const r = el.getBoundingClientRect(); const cx = r.left + r.width / 2, cy = Math.min(innerHeight - 2, r.top + r.height / 2); const top = document.elementFromPoint(cx, cy); return (el.id || el.className) + ' ' + JSON.stringify([Math.round(r.left), Math.round(r.top), Math.round(r.bottom)]) + (r.bottom < 0 || r.top > innerHeight ? ' OFF' : '') + (r.bottom > tb.top && r.top < tb.bottom && r.right > tb.left && r.left < tb.right ? ' UNDERBOX' : '') + (top && (el === top || el.contains(top)) ? ' ok' : ' covered by ' + (top ? top.id || top.className : '-')); }); });
      console.log(cur.id, JSON.stringify(r)); console.log(await p.evaluate(() => { const m = document.getElementById('mapModes'), b = document.getElementById('mapbox').getBoundingClientRect(), mi = document.querySelector('.minimap'); return JSON.stringify({ st: [m.style.right, m.style.bottom, m.style.maxWidth], w: m.offsetWidth, box: [b.left, b.right, b.top, b.bottom], mini: mi.hidden, mr: mi.getBoundingClientRect().left, padr: document.getElementById('mapbox').dataset.padr, padl: document.getElementById('mapbox').dataset.padl }); })); await p.screenshot({ path: '/tmp/shots/lesson-' + cur.id + '.png' });
    }
    if (cur.act) { await p.click('#tuAct'); await p.waitForTimeout(2500); }
    if (cur.id === want[want.length - 1]) break;
    await p.click('#tuNext'); await p.waitForTimeout(400);
  }
  console.log('errors', JSON.stringify(errs)); await browser.close();
})();
