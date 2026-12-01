const open = require('./_open');
(async () => {
  const M = process.env.MAP || 'harsh';
  const { browser, p, errs } = await open({ w: 1400, h: 900, testmap: M });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  await sl(12000);
  const MADE = ['tools','arms','tech','ships','books','fert','feed','drink','food','medicine','jewelry','build','perfume','clothing','leather','paper','soap','oil','sugar','carpet'];
  const meas = () => T(MADE => { const t = MME.shell.cur.rt.test, s = t.sig(), n = t.normals(), g = t.gdp(); let made = 0, dig = 0; for (const [k, v] of Object.entries(s)) { if (k.startsWith('p.') && MADE.includes(k.slice(2))) made += v; if (k.startsWith('p.') && ['ore','metal','coal','fuel','stone','salt'].includes(k.slice(2))) dig += v; }
    const pw = g.reduce((a, r) => a + r.people, 0), well = g.reduce((a, r) => a + r.well * r.people, 0) / pw; return { made: +made.toFixed(1), dig: +dig.toFixed(1), food: +n.food.toFixed(3), health: +n.health.toFixed(1), death: +(1000 * n.death).toFixed(2), lit: +n.lit.toFixed(1), well: +well.toFixed(1), un: n.unrest != null ? +n.unrest.toFixed(1) : null }; }, MADE);
  const set = L => T(L => { const t = MME.shell.cur.rt.test, d = t.eco(); d.states.forEach(s => { if (L) s.law = L; else delete s.law; }); t.ecoSet(d); }, L);
  await set({}); await sl(7000); const out = {}; out.base = await meas();
  const opts = JSON.parse(process.env.OPTS || '[["hours","two"],["hours","long"],["hours","non"],["kids","app"],["kids","fac"],["kids","mine"],["pris","works"],["pris","lease"],["pris","camp"],["safe","doc"],["safe","ins"],["form","home"],["harv","fam"],["harv","levy"],["ten","share"],["ten","serf"],["ten","slave"]]');
  for (const [g, v] of opts) { await set({ [g]: v }); await sl(7000); out[g + ':' + v] = await meas(); }
  await set(null); await sl(5000);
  console.log(JSON.stringify(Object.keys(await T(() => MME.shell.cur.rt.test.normals()))));
  for (const [k, v] of Object.entries(out)) console.log(k.padEnd(12), JSON.stringify(v));
  console.log('errs', errs.slice(0, 3));
  await browser.close();
})();
