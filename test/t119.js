// v0.38.0: on a map made from scratch the goods that live and grow take an area by their nature in the real world
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000, testmap: process.env.TESTMAP_KIND || true });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  const t = f => T(f);
  await sl(5000);
  const L = await t(() => Object.fromEntries(MME.shell.cur.rt.test.goodsList().map(g => [g.id, g.where])));
  ok(L.wheat && L.rice && L.cattle && L.cotton, 'the crops and the herds have an area by nature', '');
  ok(!L.iron && !L.seafish && !L.stone && !L.rocksalt, 'the ores, the fish, the stone and the salt do not', '');
  ok(L.rice.sets.length === 3 && L.rice.sets.some(s => s.c.some(c => c.k === 'r')), 'rice grows where it rains enough, or by a river or a lake', '');
  // every hex where rice may grow is warm enough, and wet enough or by water
  const bad = await t(() => { const T = MME.shell.cur.rt.test, H = T.whereHexes(T.goodsList().find(g => g.id === 'rice').where); let n = 0, cold = 0; for (const i of H) { const c = T.climHex(i); n++; if (c.ts < 17) cold++; } return { n, cold }; });
  ok(bad.cold === 0, 'no hex too cold for rice is in its area', JSON.stringify(bad));
  const n0 = await t(() => ({ food: MME.shell.cur.rt.test.normals().food, reindeer: MME.shell.cur.rt.test.goodSum('reindeer'), wheat: MME.shell.cur.rt.test.goodSum('wheat') }));
  await t(() => MME.shell.cur.rt.test.hookOff(['goodWhere0'])); await settle();
  const n1 = await t(() => ({ food: MME.shell.cur.rt.test.normals().food, reindeer: MME.shell.cur.rt.test.goodSum('reindeer'), wheat: MME.shell.cur.rt.test.goodSum('wheat') }));
  ok(n0.food >= 0.85 * n1.food, 'the food the map grows stays near what it was', JSON.stringify({ with: +n0.food.toFixed(2), without: +n1.food.toFixed(2) }));
  await t(() => MME.shell.cur.rt.test.hookOff([])); await settle();
  // the card: the area by nature shown; no limit; back to nature; an edit makes it the good's own
  await p.click('#modes button[data-mode="econ"]'); await sl(300); await p.click('#ecoTab button[data-t="goods"]'); await sl(500);
  await t(() => document.querySelector('#ecobody .egood[data-g="wheat"]').click()); await sl(500);
  const card = await t(() => document.querySelector('#ecobody .eform').textContent);
  ok(/พื้นที่ตั้งต้นตามธรรมชาติ/.test(card) && /ชุดที่ 3/.test(card), 'the wheat card shows its area by nature, three sets', '');
  await t(() => document.querySelector('#ecobody [data-a="whall"]').click()); await settle();
  const w1 = await t(() => MME.shell.cur.rt.test.eco().goods.wheat), s1 = await t(() => MME.shell.cur.rt.test.goodSum('wheat'));
  ok(w1 && w1.where && w1.where.all === 1 && s1 >= n0.wheat - 1e-6, 'no area limit: kept, and the wheat grows where its rule says', JSON.stringify({ was: +n0.wheat.toFixed(2), now: +s1.toFixed(2) }));
  await t(() => document.querySelector('#ecobody [data-a="whclear"]').click()); await settle();
  ok(!(await t(() => MME.shell.cur.rt.test.eco().goods.wheat)), 'back to the area by nature', '');
  await t(() => { const e = document.querySelector('#ecobody [data-f="whlo"][data-ws="0"]'); e.value = 15; e.dispatchEvent(new Event('change', { bubbles: true })); }); await settle();
  const w2 = await t(() => MME.shell.cur.rt.test.eco().goods.wheat);
  ok(w2 && w2.where && w2.where.sets.length === 3 && w2.where.sets[0].c[0].lo === 15, 'an edit makes the area the good\'s own, from its nature', JSON.stringify(w2 && w2.where.sets[0].c[0]));
  await p.screenshot({ path: 'test/shots/119-wheat.png' });
  // the class's area comes before the nature
  await t(() => { const T = MME.shell.cur.rt.test, d = T.eco(); delete d.goods.wheat; d.cwhere = { grain: { sets: [{ c: [{ k: 'r' }] }] } }; T.ecoSet(d); }); await settle();
  const w3 = await t(() => MME.shell.cur.rt.test.goodsList().find(g => g.id === 'rice').where);
  ok(w3 && w3.sets.length === 1 && w3.sets[0].c[0].k === 'r', 'an area for the class comes before the nature', '');
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
  await browser.close();
  console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
