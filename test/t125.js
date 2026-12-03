// v0.44.0: fresh food spoils on the way, what a town can keep, the winter's greens
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000, testmap: process.env.TESTMAP_KIND || 'mild' });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  await sl(5000);
  const F = await T(() => MME.shell.cur.rt.test.freshAll());
  ok(F.length > 0 && F.every(f => f.spoil > 0 && (f.cat === 'protein' || f.cat === 'grain')), 'fresh food bought from afar loses some on the way', JSON.stringify(F.slice(0, 3)));
  const ids = await T(() => MME.shell.cur.rt.test.cities().map(c => c.id));
  const R = await T(ids => ids.map(id => MME.shell.cur.rt.test.fresh(id)), ids);
  ok(R.every(r => r && r.keep && ['fish', 'meat', 'dairy', 'veg', 'fruit'].every(q => r.keep[q] >= 0 && r.keep[q] <= 0.9)), 'every town can keep a share of each kind of fresh food', JSON.stringify(R[0].keep));
  ok(R.every(r => r.keep.fish >= r.keep.salt * 0.6 - 1e-9), 'salt keeps fish', JSON.stringify(R.slice(0, 4).map(r => [+r.keep.salt.toFixed(2), +r.keep.fish.toFixed(2)])));
  const to = F[0] && ids[F[0].to];
  const card = to ? await T(id => MME.shell.cur.rt.test.foodCardHTML(id), to) : '';
  ok(/เก็บรักษาได้/.test(card), 'the card shows what the town can keep and what spoiled', card.match(/เก็บรักษาได้[^<]*<\/b>[^<]*/) ? card.match(/เก็บรักษาได้[^<]*<\/b>[^<]*/)[0] : card.slice(-200));
  const D = await T(ids => ids.map(id => MME.shell.cur.rt.test.diet(id)), ids);
  ok(D.every(d => d.winter != null), 'the diet knows the cold season', JSON.stringify(D.slice(0, 5).map(d => +d.winter.toFixed(2))));
  // v0.46.1: traders weigh the spoilage; a far fresh trade is worth less than a near one
  const pairs = await T(() => { const t = MME.shell.cur.rt.test, C = t.cities(); const fishy = C.filter(c => t.freshRisk(c.id, C[0].id, 'protein') > 0); if (!fishy.length) return null; const a = fishy[0]; const near = C.filter(c => c.id !== a.id).map(c => [c.id, t.freshRisk(a.id, c.id, 'protein')]).sort((x, y) => x[1] - y[1]); return { a: a.id, near: near[0], far: near[near.length - 1] }; });
  ok(pairs && pairs.far[1] > pairs.near[1], 'a trader expects more of a fresh load to spoil the farther it goes', JSON.stringify(pairs));
  const all1 = await T(() => MME.shell.cur.rt.test.freshAll().reduce((a, f) => a + f.spoil, 0));
  await T(() => MME.shell.cur.rt.test.hookOff(['freshTrade'])); await settle();
  const all0 = await T(() => MME.shell.cur.rt.test.freshAll().reduce((a, f) => a + f.spoil, 0));
  ok(all1 <= all0 + 1e-6, 'weighing it, less is lost on the roads', JSON.stringify({ weighed: +all1.toFixed(4), not: +all0.toFixed(4) }));
  await T(() => MME.shell.cur.rt.test.hookOff([])); await settle();
  // the owner's freshness
  const fish = await T(() => MME.shell.cur.rt.test.freshOfId('seafish'));
  ok(fish && fish[0] === 'fish', 'sea fish is fresh fish by default', JSON.stringify(fish));
  const d0 = await T(() => MME.shell.cur.rt.test.eco()), d1 = JSON.parse(JSON.stringify(d0)); d1.gfresh = { seafish: 'none', wheat: 'veg' };
  await T(d => MME.shell.cur.rt.test.ecoSet(d), d1); await settle();
  const f2 = await T(() => [MME.shell.cur.rt.test.freshOfId('seafish'), MME.shell.cur.rt.test.freshOfId('wheat')]);
  ok(f2[0] === null && f2[1] && f2[1][0] === 'veg', 'the owner makes sea fish keep and wheat spoil like greens', JSON.stringify(f2));
  const gcard = await T(() => MME.shell.cur.rt.test.goodCardHTML('wheat'));
  ok(/ความสด/.test(gcard) && /ตั้งเอง/.test(gcard), 'the good\'s card has the choice', gcard.slice(0, 120));
  const sv = await T(() => MME.shell.cur.rt.test.eco());
  ok(sv.gfresh && sv.gfresh.seafish === 'none', 'saved with the map');
  await T(d => MME.shell.cur.rt.test.ecoSet(d), d0); await settle();
  await T(() => MME.shell.cur.rt.test.hookOff(['fresh'])); await settle();
  const F0 = await T(() => MME.shell.cur.rt.test.freshAll());
  ok(F0.length === 0, 'the switch off: nothing spoils');
  await T(() => MME.shell.cur.rt.test.hookOff([])); await settle();
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
  await browser.close();
  console.log(fails ? 'TEST FAILED ' + fails : 'all passed');
})();
