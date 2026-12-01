const open = require('./_open');
(async () => {
  const { browser, p } = await open({ w: 1600, h: 1000, testmap: true });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  await sl(5000);
  const A = await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(); const s = d.states[0]; s.era = 'ind'; s.ern = 'coal'; t.ecoSet(d); return s.id; });
  await sl(9000);
  await p.click('#modes button[data-mode="econ"]'); await sl(300); await p.click('#ecoTab button[data-t="states"]').catch(() => {}); await sl(1500);
  const el = await p.$('[data-s="' + A + '"] .ssec:has([data-f="sera"])');
  await el.scrollIntoViewIfNeeded(); await sl(300);
  await el.screenshot({ path: 'test/shots/shot-era.png' });
  await p.click('[data-s="' + A + '"] [data-f="sera"]').catch(() => {});
  await browser.close();
})();
