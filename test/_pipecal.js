const open = require('./_open');
(async () => { const { browser, p } = await open({ w: 1400, h: 900, testmap: process.env.KIND || 'mild' }); const T = (f, a) => p.evaluate(f, a); await p.waitForTimeout(6000);
  await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(); d.tr = d.tr || {}; for (const c of t.cityAll()) d.tr[c.id] = [...new Set([...(d.tr[c.id] || []), 'dheat'])]; t.ecoSet(d); }); await p.waitForTimeout(12000);
  const P = await T(() => MME.shell.cur.rt.test.pipe()); const by = {}; for (const x of P) (by[x.ki] = by[x.ki] || []).push(x);
  for (const [ki, L] of Object.entries(by)) console.log('ki', ki, 'n', L.length, 'burnt avg', (L.reduce((a, x) => a + x.b, 0) / L.length).toFixed(4), 'equiv avg', (L.reduce((a, x) => a + x.n, 0) / L.length).toFixed(2), 'pipe avg', (L.reduce((a, x) => a + x.pipe, 0) / L.length).toFixed(3), 'coal share', (L.reduce((a, x) => a + (x.cShare || 0), 0) / L.length).toFixed(3));
  await browser.close(); })();
