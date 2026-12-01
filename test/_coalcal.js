const open = require('./_open');
(async () => {
  const { browser, p } = await open({ w: 1400, h: 900, testmap: process.env.KIND || 'harsh' });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  await sl(5000);
  for (const [era, en, dig] of JSON.parse(process.env.GRID || '[["enl",null,null],["ind",1,2],["ind",0.5,2],["ind",0.3,2],["ind",0.3,3],["mod",1.2,3],["mod",0.35,3]]')) {
    await T(([era, en, dig]) => { const t = MME.shell.cur.rt.test, d = t.eco(); const s = d.states[0]; s.era = era; delete s.ern; d.eras = { v: {}, n: {} }; if (en != null) d.eras.v[era] = { en, dig }; t.ecoSet(d); }, [era, en, dig]); await settle(); await T(() => MME.shell.cur.rt.test.hookOff([])); await settle();
    const R = await T(() => MME.shell.cur.rt.test.era()), A = R[0].st, mine = R.filter(x => x.st === A);
    const made = mine.reduce((a, x) => a + x.made, 0), w = mine.reduce((a, x) => a + x.pop, 0), fill = mine.filter(x => x.eFill != null).reduce((a, x) => a + x.eFill * x.pop, 0) / w, hs = mine.reduce((a, x) => a + (x.hs || 0) * x.pop, 0) / w;
    const st = await T(() => MME.shell.cur.rt.test.stEcon());
    console.log(process.env.KIND || 'harsh', era, en, dig, 'made', made.toFixed(2), 'fill', fill.toFixed(2), 'health', hs.toFixed(1), 'fuel', st[A].fuel && st[A].fuel.toFixed(2));
  }
  await browser.close();
})();
