// sample picture for v0.46.1: the freshness of a good in its card
const open = require('./_open');
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1100, testmap: 'mild' });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  await sl(6000);
  await p.click('#modes button[data-mode="econ"]'); await sl(800);
  await T(() => { const b = document.querySelector('#ecoTab [data-t="goods"]'); if (b) b.click(); }); await sl(800);
  await T(() => { const b = document.querySelector('[data-a="gsel"][data-g="seafish"]'); if (b) b.click(); }); await sl(1500);
  await T(() => { const s = document.querySelector('[data-gfresh]'); if (s) s.closest('.eform').scrollIntoView({ block: 'start' }); let e = document.getElementById('ecobody'); while (e && e !== document.body) { e.style.maxHeight = 'none'; e.style.overflow = 'visible'; e = e.parentElement; } }); await sl(800);
  const el = await p.$('#ecobody .eform'); if (el) await el.screenshot({ path: 'test/shots/fresh-good.png' });
  console.log('errs', errs.length, errs.slice(0, 2)); await browser.close();
})();
