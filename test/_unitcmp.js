// Gresland with the head count of a person-counted map: every town's people set by hand, a unit of a million
const open = require('./_open');
(async () => {
  const { browser, p, errs } = await open({ w: 1400, h: 900 });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  await sl(16000);
  const m = async tag => T(tag => { const t = MME.shell.cur.rt.test, n = t.normals ? t.normals() : null, wb = t.worldBook(); let made = 0, traded = 0; for (const v of Object.values(wb)) { made += v[0] || 0; traded += v[2] || 0; } return tag + ' ' + JSON.stringify({ ver: MME.VERSION, food: n && +n.food.toFixed(2), made: +made.toFixed(1), traded: +traded.toFixed(2) }); }, tag);
  console.log(await m('as is'));
  const U = +(process.env.UNIT || 1e6);
  await T(U => { const t = MME.shell.cur.rt.test, d = t.eco(), c = t.cities(); d.pop = {}; c.forEach(x => { d.pop[x.id] = Math.round(x.pop * 1000 * (1 + (x.id.length % 5))); }); d.unit = U; d.tier = ''; d.total = 0; t.ecoSet(d); }, U); await sl(12000);
  console.log(await m('people by hand, unit ' + U));
  console.log('errs', errs.slice(0, 2));
  await browser.close();
})();
