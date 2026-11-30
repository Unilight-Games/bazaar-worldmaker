// measure: how much the migrants' way shields a cold town, against the hearth, thick fur and nothing to burn
const open = require('./_open');
(async () => {
  const { browser, p } = await open({ w: 1400, h: 900, testmap: true });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  const res = {};
  for (const cope of [['hearth'], ['fur'], ['migr'], ['hearth', 'migr']]) {
    await T(cope => { const t = MME.shell.cur.rt.test, d = t.eco(), g = t.grid(), kc = []; for (let i = 0; i < g.N; i++) kc.push(i); d.kin = [{ id: 'k1', name: 'a', col: '#aa7733', cope }]; d.kinc = { k1: kc }; d.kinm = {}; d.kinw = {}; t.ecoSet(d); }, cope); await settle();
    res[cope.join('+')] = await T(() => { const t = MME.shell.cur.rt.test, W = t.warmth(), L = W.towns.filter(x => x.cw > 0.3), W2 = t.wire(), by = new Map(W2.map(r => [r.id, r])), avg = f => L.reduce((a, x) => a + f(x), 0) / Math.max(1, L.length);
      return { n: L.length, fuelNeed: Math.round(avg(x => x.fuel)), ratio: +avg(x => x.ratio || 0).toFixed(2), pen: +avg(x => x.pen).toFixed(1), hs: +avg(x => (by.get(x.id) || {}).hs || 0).toFixed(1), life: +avg(x => (by.get(x.id) || {}).life || 0).toFixed(1), well: +avg(x => (by.get(x.id) || {}).well || 0).toFixed(1), inc: Math.round(avg(x => (by.get(x.id) || {}).inc || 0)), cs: +avg(x => x.fx.cs).toFixed(2), harm: +avg(x => x.fx.fuel).toFixed(2) }; });
  }
  console.log(JSON.stringify(res, null, 1)); await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
