const open = require('./_open');
(async () => {
  const { browser, p } = await open({ w: 1400, h: 900, testmap: process.env.MAP || 'harsh' });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  await sl(12000);
  const out = {};
  for (const r of ['shift', 'home', 'sweat', 'care']) {
    await T(r => { const t = MME.shell.cur.rt.test, d = t.eco(); d.states.forEach(s => s.reg = r === 'shift' ? '' : r); t.ecoSet(d); }, r); await sl(9000);
    out[r] = await T(() => { const MADE = ['tools','arms','tech','ships','books','fert','feed','drink','food','medicine','jewelry','build','perfume','clothing','leather','paper','soap','oil','sugar','carpet'], t = MME.shell.cur.rt.test, s = t.sig(), n = t.normals(); let made = 0; for (const [k, v] of Object.entries(s)) if (k.startsWith('p.') && MADE.includes(k.slice(2))) made += v; return { made: +made.toFixed(1), food: +n.food.toFixed(3), health: +n.health.toFixed(1), birth: +n.birth.toFixed(4), death: +n.death.toFixed(4), lit: +n.lit.toFixed(1), broke: n.broke }; });
  }
  console.log(JSON.stringify(out));
  await browser.close();
})();
