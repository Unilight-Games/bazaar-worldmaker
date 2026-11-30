const open = require('./_open');
(async () => {
  const { browser, p } = await open({ w: 1400, h: 900, testmap: true });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  await sl(5000); const R = {};
  for (const on of [0, 1]) { await T(([on, tu]) => { const t = MME.shell.cur.rt.test, d = t.eco(); d.tune = Object.assign({}, d.tune || {}, { buyOn: on }, JSON.parse(tu)); t.ecoSet(d); }, [on, process.env.TUNE || '{}']); await settle(); R[on] = await T(() => MME.shell.cur.rt.test.wire()); }
  const keys = Object.keys(R[0][0]).filter(k => typeof R[0][0][k] === 'number');
  const d = keys.map(k => [k, R[1].reduce((a, r, i) => a + (r[k] - R[0][i][k]), 0) / R[0].length]).filter(x => Math.abs(x[1]) > 0.01).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
  const inc0 = R[0].reduce((a, r) => a + r.inc, 0) / R[0].length; console.log('income before', inc0.toFixed(0)); console.log(JSON.stringify(d.slice(0, 8).map(([k, v]) => [k, +v.toFixed(3)])));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
