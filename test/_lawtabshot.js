const open = require('./_open');
(async () => {
  const { browser, p } = await open({ w: 1700, h: 1300, testmap: true });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  await sl(12000);
  await p.click('#modes button[data-mode="econ"]'); await sl(300); await p.click('#ecoTab button[data-t="states"]').catch(() => {}); await sl(1500);
  await T(() => { const s = document.querySelector('[data-lawsel]'); s.value = 'kids:fac'; s.dispatchEvent(new Event('change', { bubbles: true })); }); await sl(1200);
  await T(() => { const f = document.querySelector('[data-fold="laws"]'); f.open = true; const el = document.querySelector('[data-lawf="kids:fac:kd"]'); el.value = '1.5'; el.dispatchEvent(new Event('change', { bubbles: true })); }); await sl(3000);
  await T(() => { const f = document.querySelector('[data-fold="laws"]'); f.open = true; }); await sl(400);
  const f = await p.$('[data-fold="laws"]'); await f.scrollIntoViewIfNeeded(); await sl(300); await f.screenshot({ path: 'test/shots/shot-law-table.png' });
  await browser.close();
})();
