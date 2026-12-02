// sample pictures of the area a good may grow in, on the system test map (KIND=mild for the other)
const open = require('./_open');
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000, testmap: process.env.KIND || true });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  await sl(5000);
  const id = process.env.GOOD || 'wheat', w = JSON.parse(process.env.WHERE || '{"r":1}');
  const s0 = await T(id => MME.shell.cur.rt.test.goodSum(id), id);
  await T(([id, w]) => { const t = MME.shell.cur.rt.test, d = t.eco(); d.goods[id] = { where: w }; t.ecoSet(d); }, [id, w]); await settle();
  const s1 = await T(id => MME.shell.cur.rt.test.goodSum(id), id);
  console.log(id, JSON.stringify(w), 'before', s0.toFixed(1), 'after', s1.toFixed(1));
  await p.click('#modes button[data-mode="econ"]'); await sl(300); await p.click('#ecoTab button[data-t="goods"]'); await sl(500);
  await T(id => document.querySelector(`#ecobody .egood[data-g="${id}"]`).click(), id); await sl(1500);
  await T(() => [...document.querySelectorAll('#ecobody h4')].find(h => /พื้นที่ที่เกิดได้/.test(h.textContent)).scrollIntoView()); await sl(600);
  await p.screenshot({ path: process.env.OUT || 'test/shots/117-where-card.png' });
  console.log('errs', errs.length);
  await browser.close();
})();
