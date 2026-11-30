// v0.31.0 pictures: the map's births, deaths and children's deaths over fifty years, on the system test map
const open = require('./_open');
(async () => {
  const { browser, p, errs } = await open({ w: 1536, h: 1300, testmap: true });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const tl = () => T(() => MME.shell.cur.rt.test.tl()), idle = async () => { for (let k = 0; k < 900; k++) { await sl(800); const r = await tl(); if (!r.run && k > 1) return r; } };
  await sl(5000); await T(() => { const b = document.querySelector('#tlbar [data-tl="on"]'); if (b) b.click(); }); await sl(2500);
  const y0 = (await tl()).from; await T(y => MME.shell.cur.rt.test.tlGo(y), y0 + 50); await idle();
  await p.click('#modes button[data-mode="econ"]'); await sl(600); await p.click('#ecoTab [data-t="gdp"]'); await sl(1500);
  for (const m of ['b', 'd', 'kd']) {
    await T(m => { const s = document.querySelector('select[data-dynm]'); s.value = m; s.dispatchEvent(new Event('change', { bubbles: true })); }, m); await sl(1200);
    await T(() => { let e = document.querySelector('select[data-dynm]'); while (e && e !== document.body) { const cs = getComputedStyle(e); if (/auto|scroll|hidden/.test(cs.overflowY)) { e.style.maxHeight = 'none'; e.style.height = 'auto'; e.style.overflow = 'visible'; } e = e.parentElement; } }); await sl(400);
    const h = await p.evaluateHandle(() => { const s = document.querySelector('select[data-dynm]'), a = s.closest('.erow'); let n = a.nextElementSibling; while (n && n.tagName !== 'svg' && !n.querySelector('svg')) n = n.nextElementSibling; return n || a; });
    await h.asElement().scrollIntoViewIfNeeded(); await sl(300); await h.asElement().screenshot({ path: `/tmp/w31-rate-${m}.png` });
  }
  console.log('errors', errs.length, errs.slice(0, 2).join(' | ')); await browser.close();
})().catch(e => { console.error('FAILED', e.message.slice(0, 600)); process.exit(1); });
