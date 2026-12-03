// v0.42.0: the ingredient groups, the new ingredients, what goods are on the plate, the owner's own ingredients and groups, the pantry
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000, testmap: process.env.TESTMAP_KIND || 'mild' });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  await sl(5000);
  const G = await T(() => MME.shell.cur.rt.test.foodGroups());
  const want = ['starch', 'seafood', 'dairy', 'vegany', 'fruitany', 'legume', 'fat', 'salty', 'ferment', 'anyherb'];
  ok(want.every(g => G.g[g] && G.g[g].length), 'the ten missing groups are there', want.filter(g => !G.g[g]).join());
  ok(['soy', 'allium', 'cheese', 'maize', 'oats', 'horse', 'seal', 'offal', 'vinegar', 'sesame', 'peanut', 'tomato', 'mherb', 'fishsauce', 'soysauce', 'lard'].every(t => G.tags.includes(t)), 'the missing ingredients are there');
  const ids = await T(() => MME.shell.cur.rt.test.cities().map(c => c.id));
  const P = await T(ids => ids.map(id => MME.shell.cur.rt.test.foodPan(id)), ids);
  const cnt = t => P.filter(f => f && f.pan[t] > 0).length;
  const seen = Object.fromEntries(['allium', 'cheese', 'offal', 'lard', 'vinegar', 'fishsauce', 'maize', 'oats', 'soy', 'horse', 'mherb', 'tomato'].map(t => [t, cnt(t)]));
  ok(seen.allium > 0 && seen.cheese > 0 && seen.offal > 0 && seen.lard > 0, 'gardens give onions, herds give cheese, offal and lard', JSON.stringify(seen));
  ok(seen.vinegar + seen.fishsauce > 0, 'the kitchen makes vinegar or fish sauce from what is there', JSON.stringify(seen));
  ok(P.some(f => f && f.have.length >= 8), 'a pantry lists its ingredients against the map', P.map(f => f ? f.have.length : 0).slice(0, 10).join());
  const html = await T(id => MME.shell.cur.rt.test.foodCardHTML(id), ids[0]);
  ok(/ตู้กับข้าว/.test(html) && /แป้งและอาหารหลัก/.test(html), 'the community card shows the pantry by group', html.slice(0, 160));
  ok(P.some(f => f && f.near.length), 'dishes one ingredient short are named', JSON.stringify(P.find(f => f && f.near.length).near.slice(0, 3)));
  // sulfur is not a herb any more; it is food only if the owner says so
  // a faith that bans a whole new group: no dairy dish reaches its table
  const d0 = await T(() => MME.shell.cur.rt.test.eco());
  const town = ids.map((id, k) => [id, P[k]]).find(([, f]) => f && f.dishes.includes('cheese'));
  ok(!!town, 'a town eats cheese', town && town[0]);
  if (town && (d0.rel || []).length) {
    const rel = await T(id => { const t = MME.shell.cur.rt.test, b = t.bel ? t.bel(id) : null; return b && b.rel ? b.rel.id : null; }, town[0]);
    const relId = rel || d0.rel[0].id, d1 = JSON.parse(JSON.stringify(d0)); for (const r of d1.rel) if (r.id === relId) r.ban = ['dairy'];
    await T(d => MME.shell.cur.rt.test.ecoSet(d), d1); await settle();
    const f1 = await T(id => MME.shell.cur.rt.test.foodPan(id), town[0]);
    ok(!rel || (!f1.dishes.includes('cheese') && f1.ban.includes('cheese')), 'a faith that will not eat dairy loses cheese (the group is the same list)', JSON.stringify({ rel, ban: f1.ban.slice(0, 6) }));
    await T(d => MME.shell.cur.rt.test.ecoSet(d), d0); await settle();
  }
  // the owner's own ingredient, from a good, and a group of it; and a good read as something else
  const d2 = JSON.parse(JSON.stringify(d0));
  d2.fing = [{ id: 'itest', name: 'แป้งทดสอบ', from: ['wheat', 'barley', 'millet', 'rice'] }];
  d2.fgrp = [{ id: 'qtest', name: 'กลุ่มทดสอบ', of: ['itest', 'allium'] }];
  d2.dishes = [...(d2.dishes || []), { id: 'dtest', name: 'เมนูทดสอบ', kind: 'main', need: ['qtest'], alc: 0, cls: 'low', note: '' }];
  d2.fgtag = { vegetables: ['cheese'] };
  await T(d => MME.shell.cur.rt.test.ecoSet(d), d2); await settle();
  const P2 = await T(ids => ids.map(id => MME.shell.cur.rt.test.foodPan(id)), ids);
  ok(P2.some(f => f && f.pan.itest > 0), 'the owner\'s ingredient comes from the goods he named', P2.filter(f => f && f.pan.itest > 0).length);
  ok(P2.some(f => f && f.dishes.includes('dtest')), 'a dish of the owner\'s group is cooked', P2.filter(f => f && f.dishes.includes('dtest')).length);
  const tab = await T(() => MME.shell.cur.rt.test.foodTabHTML());
  ok(/กลุ่มทดสอบ/.test(tab) && /แป้งทดสอบ/.test(tab) && /สินค้าแต่ละชนิดเป็นวัตถุดิบอะไร/.test(tab), 'the food tab shows the owner\'s groups, ingredients and the goods list');
  const al = P2.filter(f => f && f.pan.allium > 0).length;
  ok(al < seen.allium, 'a good the owner reads as cheese no longer gives onions', JSON.stringify({ before: seen.allium, after: al }));
  const sv = await T(() => MME.shell.cur.rt.test.eco());
  ok(sv.fing && sv.fgrp && sv.fgtag, 'saved with the map', JSON.stringify({ fing: !!sv.fing, fgrp: !!sv.fgrp, fgtag: !!sv.fgtag }));
  await T(d => MME.shell.cur.rt.test.ecoSet(d), d0); await settle();
  // the switch
  await T(() => MME.shell.cur.rt.test.hookOff(['foodGroups'])); await settle();
  const P3 = await T(ids => ids.map(id => MME.shell.cur.rt.test.foodPan(id)), ids);
  ok(P3.filter(f => f && f.pan.maize > 0).length === 0 && P3.filter(f => f && f.pan.vinegar > 0).length === 0, 'the switch off: no split goods and nothing made in the kitchen');
  await T(() => MME.shell.cur.rt.test.hookOff([])); await settle();
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
  await browser.close();
  console.log(fails ? 'TEST FAILED ' + fails : 'all passed');
})();
