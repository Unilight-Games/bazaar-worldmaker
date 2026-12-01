const open = require('./_open');
(async () => {
  const { browser, p } = await open({ w: 1400, h: 900, testmap: true });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  await sl(5000);
  for (const e of ['med', 'ind', 'mod']) {
    await T(e => { const t = MME.shell.cur.rt.test, d = t.eco(); const s = d.states[0]; if (e === 'med') delete s.era; else s.era = e; delete s.ern; t.ecoSet(d); }, e); await sl(12000);
    const r = await T(() => MME.shell.cur.rt.test.coalDiag());
    console.log(e, JSON.stringify(r));
  }
  await browser.close();
})();
