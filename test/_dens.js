const open = require('./_open');
(async () => {
  const M = process.env.MAP || 'harsh', o = M === 'gres' ? {} : { testmap: M };
  const { browser, p } = await open(Object.assign({ w: 1400, h: 900 }, o));
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms), W = M === 'gres' ? 9000 : 5000;
  await sl(M === 'gres' ? 15000 : 12000);
  const run = async off => { for (let i = 0; i < 4; i++) { await T(off => MME.shell.cur.rt.test.hookOff(off), off); await sl(W); }
    return T(() => { const t = MME.shell.cur.rt.test, n = t.normals(), d = t.detour(), h = t.haulSum(), l = t.logi(); return { ...h, food: +n.food.toFixed(3), fuel: +n.fuel.toFixed(3), health: +n.health.toFixed(1), detMed: d.med, topU: Math.max(...l.volTop.map(x => x.u || 0)), over: l.over }; }); };
  const r = { off: await run(['density', 'backhaul', 'passStops']), stopsOnly: await run(['density', 'backhaul']), all: await run([]) };
  console.log(M, JSON.stringify(r));
  await browser.close();
})();
