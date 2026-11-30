// what buying only as far as a town can pay does: on the system test map, with it on and off
const open = require('./_open');
(async () => {
  const { browser, p, errs } = await open({ w: 1400, h: 900, testmap: true });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  await sl(5000);
  for (const on of [0, 1]) {
    await T(([on, tu]) => { const t = MME.shell.cur.rt.test, d = t.eco(); d.tune = Object.assign({}, d.tune || {}, { buyOn: on }, JSON.parse(tu)); t.ecoSet(d); }, [on, process.env.TUNE || '{}']); await settle();
    const B = await T(() => MME.shell.cur.rt.test.buy()), W = await T(() => MME.shell.cur.rt.test.wire()), by = new Map(W.map(r => [r.id, r]));
    const n = B.length, hungry = B.filter(x => x.grain < 0.85 || x.protein < 0.7), broke = B.filter(x => x.lack.length), poorFood = B.filter(x => x.foodBroke > 0.01);
    const avg = f => B.reduce((a, x) => a + f(x), 0) / n, w = x => by.get(x.id) || {};
    console.log(on ? 'buying only as far as money goes' : 'buying without money', JSON.stringify({ towns: n, hungry: hungry.length, outOfMoney: broke.length, foodUnpaid: poorFood.length, grainFed: +avg(x => Math.min(1.5, x.grain)).toFixed(3), proteinFed: +avg(x => Math.min(1.5, x.protein)).toFixed(3), health: +avg(x => w(x).hs || 0).toFixed(1), well: +avg(x => w(x).well || 0).toFixed(1), spentShare: on ? +avg(x => x.have > 0 ? x.spent / x.have : 0).toFixed(2) : null }));
    if (on) { const L = B.filter(x => x.lack.length).sort((a, b) => b.foodBroke - a.foodBroke).slice(0, 6); for (const x of L) console.log('   ', x.name, 'grain', x.grain.toFixed(2), 'protein', x.protein.toFixed(2), 'lack', x.lack.slice(0, 5).join(','), 'income/hs', (w(x).inc || 0).toFixed(0), (w(x).hs || 0).toFixed(0)); }
  }
  console.log('errors', errs.length, errs.slice(0, 2).join(' | ')); await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
