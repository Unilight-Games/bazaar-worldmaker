const open = require('./_open');
(async () => {
  const { browser, p } = await open({ w: 1400, h: 900, testmap: process.env.KIND || 'harsh' });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  await sl(5000);
  if (process.env.ERA) { await T(e => { const t = MME.shell.cur.rt.test, d = t.eco(); d.states[0].era = e; t.ecoSet(d); }, process.env.ERA); await settle(); }
  for (let i = 0; i < +(process.env.N || 8); i++) { await T(o => MME.shell.cur.rt.test.hookOff(o ? o.split(',') : []), process.env.OFF || ''); await settle(); const s = await T(() => MME.shell.cur.rt.test.sig()); console.log(i, Object.values(s).map(v => v.toFixed(4)).join(' ')); }
  await browser.close();
})();
