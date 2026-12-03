// v0.46.0: the grain class feeds by its energy
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000, testmap: process.env.TESTMAP_KIND || 'mild' });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  await sl(5000);
  const ids = await T(() => MME.shell.cur.rt.test.cities().map(c => c.id));
  const K = await T(ids => ids.map(id => MME.shell.cur.rt.test.kcal(id)), ids);
  ok(K.every(k => k && k.own > 0 && k.own <= 1.2 && k.bought > 0 && k.bought <= 1.2), 'every town\'s grain counts by its energy', JSON.stringify(K.slice(0, 5)));
  ok(K.some(k => k.own < 0.995), 'towns with gardens and orchards are fed a little less by them', K.filter(k => k.own < 0.995).length);
  const g1 = await T(() => { const b = MME.shell.cur.rt.test.buy(); return b.reduce((a, x) => a + x.grain, 0) / b.length; });
  await T(() => MME.shell.cur.rt.test.hookOff(['foodEnergy'])); await settle();
  const g0 = await T(() => { const b = MME.shell.cur.rt.test.buy(); return b.reduce((a, x) => a + x.grain, 0) / b.length; });
  const K0 = await T(ids => ids.map(id => MME.shell.cur.rt.test.kcal(id)), ids);
  ok(K0.every(k => k === null) && g0 >= g1 - 1e-9, 'the switch off counts every load as grain again', JSON.stringify({ on: +g1.toFixed(3), off: +g0.toFixed(3) }));
  ok(g0 - g1 < 0.08, 'and the map is not much hungrier for it', +(g0 - g1).toFixed(3));
  await T(() => MME.shell.cur.rt.test.hookOff([])); await settle();
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
  await browser.close();
  console.log(fails ? 'TEST FAILED ' + fails : 'all passed');
})();
