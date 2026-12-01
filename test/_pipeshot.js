const open = require('./_open');
(async () => {
  const { browser, p } = await open({ w: 1600, h: 1000, testmap: true });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  await sl(5000);
  const P0 = await T(() => MME.shell.cur.rt.test.pipe());
  const big = P0.filter(x => x.heat > 0 && x.r != null).sort((a, b) => b.fuel - a.fuel)[0];
  await T(id => { const t = MME.shell.cur.rt.test, d = t.eco(); d.tr = d.tr || {}; d.tr[id] = ['dheat']; d.states[0].era = 'ind'; t.ecoSet(d); }, big.id); await sl(12000);
  await T(id => MME.shell.cur.rt.test.pickCity(id), big.id); await sl(2000);
  const a = await p.$('#cfTraits'); await a.scrollIntoViewIfNeeded(); await a.screenshot({ path: 'test/shots/shot-pipe-trait.png' });
  const b = await p.$('#cfMove'); await b.scrollIntoViewIfNeeded(); await b.screenshot({ path: 'test/shots/shot-pipe-fuel.png' });
  console.log(big.name, await T(() => (document.getElementById('cfMove') || {}).textContent.match(/เชื้อเพลิง[^·]*·[^·]*·?[^·]*/) + ''));
  await browser.close();
})();
