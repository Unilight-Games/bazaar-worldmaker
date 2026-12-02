// what the natural areas of v0.38.0 change on a system test map (KIND=mild for the other)
const open = require('./_open');
(async () => {
  const { browser, p, errs } = await open({ w: 1400, h: 900, testmap: process.env.KIND || true });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  await sl(5000);
  const snap = () => T(() => { const t = MME.shell.cur.rt.test, o = {}; for (const g of t.goodsList()) o[g.id] = +t.goodSum(g.id).toFixed(2); const n = t.normals(); return { g: o, food: +n.food.toFixed(2), fuel: n.fuel != null ? +(+n.fuel).toFixed(2) : null, flows: t.haulSum().flows, ms: t.econ().ms }; });
  const on = await snap();
  await T(() => MME.shell.cur.rt.test.hookOff(['goodWhere0'])); await settle();
  const off = await snap();
  await T(() => MME.shell.cur.rt.test.hookOff([])); await settle(); const on2 = await snap();
  await T(() => MME.shell.cur.rt.test.ecoSet(MME.shell.cur.rt.test.eco())); await settle(); const on3 = await snap();
  console.log('ms off', off.ms, 'on first', on.ms, 'on again', on2.ms, on3.ms);
  console.log('food', off.food, '->', on.food, '| fuel', off.fuel, '->', on.fuel, '| flows', off.flows, '->', on.flows, '| ms', off.ms, on.ms);
  const rows = Object.keys(on.g).filter(k => Math.abs(on.g[k] - off.g[k]) > 0.05).map(k => [k, off.g[k], on.g[k]]).sort((a, b) => (b[1] - b[2]) - (a[1] - a[2]));
  console.log(rows.map(r => r.join(':')).join('  '));
  console.log('errs', errs.length, errs.slice(0, 2).join(' | '));
  await browser.close();
})();
