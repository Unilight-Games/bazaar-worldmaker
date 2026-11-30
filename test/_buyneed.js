// with the rule off: what each town would spend, against what it makes, by rank
const open = require('./_open');
(async () => {
  const { browser, p } = await open({ w: 1400, h: 900, testmap: true });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  await sl(5000); await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(); d.tune = Object.assign({}, d.tune || {}, { buyOn: 0 }); t.ecoSet(d); }); await settle();
  const B = await T(() => MME.shell.cur.rt.test.buy());
  const W = await T(() => MME.shell.cur.rt.test.wire()), g = new Map(W.map(r => [r.id, r])), per = await T(() => MME.shell.cur.rt.test.eco().central ? 1 : 1);
  console.log('wire keys', Object.keys(W[0]).join(' '));
  for (const x of B.filter(x => x.ki <= 1)) console.log('  ', x.name, 'rank', x.ki, 'spent', x.spent.toFixed(2), 'make', x.y.toFixed(2), 'gdp', (g.get(x.id) || {}).gdp, 'inc', (g.get(x.id) || {}).inc);
  for (let ki = 0; ki < 5; ki++) { const L = B.filter(x => x.ki === ki); if (!L.length) continue; const r = L.map(x => x.spent / Math.max(1e-9, x.y)).sort((a, b) => a - b), s = L.map(x => x.spare / Math.max(1e-9, x.y)).sort((a, b) => a - b);
    console.log('rank', ki, 'towns', L.length, 'spend/make median', r[r.length >> 1].toFixed(2), 'max', r[r.length - 1].toFixed(2), '| spare/make median', s[s.length >> 1].toFixed(2)); }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
