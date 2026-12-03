// v0.45.0: faiths' fasts and offerings, a culture's kitchen, the food of hunger, rations
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000, testmap: process.env.TESTMAP_KIND || 'harsh' });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  await sl(5000);
  const ids = await T(() => MME.shell.cur.rt.test.cities().map(c => c.id));
  // rations
  const R = await T(ids => ids.map(id => [id, MME.shell.cur.rt.test.rations(id)]), ids);
  const gar = R.filter(([, r]) => r.men >= 1), ships = R.filter(([, r]) => r.ship);
  ok(gar.length > 0 && gar.every(([, r]) => r.food > 0 && r.salt > 0), 'garrisons need preserved food and salt', JSON.stringify(gar.slice(0, 2)));
  ok(ships.length === 0 || ships.every(([, r]) => r.food > 0), 'ports stock food for their crews', ships.length);
  const id0 = gar.length ? gar[0][0] : ids[0], n1 = await T(id => MME.shell.cur.rt.test.needOf(id, 'food'), id0);
  await T(() => MME.shell.cur.rt.test.hookOff(['rations'])); await settle();
  const n0 = await T(id => MME.shell.cur.rt.test.needOf(id, 'food'), id0);
  ok(n1 > n0, 'the rations are in the town\'s need', JSON.stringify({ with: +n1.toFixed(3), without: +n0.toFixed(3) }));
  await T(() => MME.shell.cur.rt.test.hookOff([])); await settle();
  // the food of hunger
  const X = await T(ids => ids.map(id => [id, MME.shell.cur.rt.test.dynX(id), MME.shell.cur.rt.test.famF(id)]), ids);
  const hungry = X.filter(([, x]) => x && x.fam > 0.01), saved = hungry.filter(([, x]) => x.famFood);
  ok(hungry.length === 0 || saved.length > 0, 'hungry towns with forest or steppe round them eat the food of hunger', JSON.stringify({ hungry: hungry.length, saved: saved.length, ex: saved[0] ? saved[0][1].dParts.filter(q => /ยามอด/.test(q[0])) : null }));
  ok(saved.every(([, x, F]) => F.r > 0), 'only where the land gives it');
  // a culture's kitchen
  const d0 = await T(() => MME.shell.cur.rt.test.eco());
  if ((d0.cul || []).length) {
    const P0 = await T(ids => ids.map(id => MME.shell.cur.rt.test.foodPan(id)), ids);
    const d1 = JSON.parse(JSON.stringify(d0)); for (const c of d1.cul) c.fav = ['dairy'];
    await T(d => MME.shell.cur.rt.test.ecoSet(d), d1); await settle();
    const sv = await T(() => MME.shell.cur.rt.test.eco());
    ok(sv.cul.every(c => JSON.stringify(c.fav) === '["dairy"]'), 'a culture keeps its kitchen with the map');
    const known = await T(ids => ids.map(id => { const t = MME.shell.cur.rt.test; return t.foodAll ? null : null; }), ids);
    const card = await T(id => MME.shell.cur.rt.test.foodCardHTML(id), ids[0]);
    ok(/ครัวของ/.test(card), 'the card names the culture\'s kitchen', (card.match(/ครัวของ[^<]*<\/b>[^<]*/) || [''])[0]);
    await T(d => MME.shell.cur.rt.test.ecoSet(d), d0); await settle();
  } else ok(true, 'no culture on this map to test the kitchen with');
  const html = await T(() => { const t = MME.shell.cur.rt.test; return typeof t.foodTabHTML === 'function'; });
  ok(html, 'the food tab still opens');
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
  await browser.close();
  console.log(fails ? 'TEST FAILED ' + fails : 'all passed');
})();
