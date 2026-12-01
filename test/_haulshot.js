const open = require('./_open');
(async () => {
  const { browser, p } = await open({ w: 1700, h: 1100, testmap: 'mild' });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  await sl(14000);
  console.log(await T(() => [...document.querySelectorAll('#modes button')].map(b => b.dataset.mode).join(',')));
  await p.click('#modes button[data-mode="trade"]').catch(e => console.log('no trade', e.message)); await sl(2500);
  await p.screenshot({ path: 'test/shots/shot-local.png' });
  await p.click('#modes button[data-mode="econ"]'); await sl(500);
  console.log(await T(() => [...document.querySelectorAll('#ecoTab button')].map(b => b.dataset.t).join(',')));
  await p.click('#ecoTab button[data-t="cats"]');
  await sl(1500);
  await T(() => { const f = document.querySelector('#ecobody details[data-fold="haul"]'); if (f) { f.open = true; f.id = 'haulfold'; } });
  await sl(500);
  const a = await p.$('#haulfold'); if (a) { await a.scrollIntoViewIfNeeded(); await a.screenshot({ path: 'test/shots/shot-haul.png' }); } else console.log('no haul fold');
  await browser.close();
})();
