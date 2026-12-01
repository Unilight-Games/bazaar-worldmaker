const open = require('./_open');
(async () => {
  const { browser, p } = await open({ w: 1700, h: 1100 });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  await sl(15000);
  for (let i = 0; i < 2; i++) { await T(() => MME.shell.cur.rt.test.hookOff([])); await sl(9000); }
  await p.click('#modes button[data-mode="trade"]'); await sl(2000);
  for (const k of ['stop', 'busy']) {
    const id = await T(k => MME.shell.cur.rt.test.pickLink(k), k); console.log(k, id); await sl(2500);
    await p.screenshot({ path: 'test/shots/shot-' + k + '.png' });
    const c = await p.$('#tradecard'); if (c) await c.screenshot({ path: 'test/shots/shot-' + k + '-card.png' });
  }
  await browser.close();
})();
