// sample picture: wheat set to grow in the forests, on the system test map
const open = require('./_open');
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000, testmap: process.env.KIND || true });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  await sl(5000);
  await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(); d.goods.wheat = { where: { sets: [{ c: [{ k: 'b', v: 'fokja' }] }] } }; t.ecoSet(d); }); await sl(10000);
  await p.click('#modes button[data-mode="econ"]'); await sl(300); await p.click('#ecoTab button[data-t="goods"]'); await sl(500);
  await T(() => document.querySelector('#ecobody .egood[data-g="wheat"]').click()); await sl(1500);
  await T(() => [...document.querySelectorAll('#ecobody h4')].find(h => /พื้นที่ที่เกิดได้/.test(h.textContent)).scrollIntoView()); await sl(600);
  await p.screenshot({ path: 'test/shots/121-grow.png' });
  console.log('wheat', (await T(() => MME.shell.cur.rt.test.goodSum('wheat'))).toFixed(2), 'errs', errs.length);
  await browser.close();
})();
