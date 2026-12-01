const open = require('./_open');
(async () => {
  const { browser, p, errs } = await open({ w: 1400, h: 900, testmap: process.env.KIND || 'harsh' });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3000); };
  await sl(5000);
  const run = async off => { await T(o => MME.shell.cur.rt.test.hookOff(o), off); await settle(); return T(() => ({ s: MME.shell.cur.rt.test.sig(), e: MME.shell.cur.rt.test.logi(), n: MME.shell.cur.rt.test.netShape() })); };
  const a = await run(['netCache']), b = await run(['netCache']), c = await run([]), d = await run([]);
  const diff = (x, y) => Object.keys(x).filter(k => Math.abs(x[k] - y[k]) > 1e-9 * Math.max(1, Math.abs(x[k])));
  console.log('network same (nocache vs cache hit):', a.n === d.n, 'nocache vs nocache', a.n === b.n);
  console.log('nocache vs nocache', diff(a.s, b.s).length, 'cache fresh vs nocache', diff(b.s, c.s).length, 'cache hit vs nocache', diff(b.s, d.s).length, diff(b.s, d.s).slice(0, 5).join(','));
  console.log('links ms', a.e.prof.find(x => x[0] === 'links')[1] - a.e.prof.find(x => x[0] === 'plan')[1], '->', d.e.prof.find(x => x[0] === 'links')[1] - d.e.prof.find(x => x[0] === 'plan')[1], 'hits', await T(() => MME.shell.cur.rt.test.netHits()), 'errs', errs.length, errs.slice(0, 2).join(' | '));
  await browser.close();
})();
