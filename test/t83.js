// v0.23.3: the owner's asks of 29 Nov 2026: a faith's food rule that names, as many as it likes, what its believers will not eat
// (first on cultures too; then the faiths alone); and twenty more marks of a culture's identity
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000 });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const food = () => T(() => MME.shell.cur.rt.test.foodAll());
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  // one culture and one faith over the whole map, no marks
  await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(), all = [...Array(t.grid().N).keys()]; d.cul = [{ id: 'c1', name: 'ชาวทดสอบ', col: '#777777', tr: [] }]; d.culc = { c1: all }; d.rel = [{ id: 'r1', name: 'ศาสนาทดสอบ', col: '#555555', tr: [] }]; d.relc = { r1: all }; t.ecoSet(d); }); await settle();
  const fish = L => L.some(d => /fish|shrimp|crab|seaweed|sushi|pla|kipper|clam|oyster/.test(d)), f0 = await food();
  const fishN0 = f0.filter(fish).length, alc0 = f0.filter(L => L.some(d => /wine|beer|ricewine|mead|rum|spirits/.test(d))).length, porkN0 = f0.filter(L => L.some(d => /^(roastpork|sausage)$/.test(d))).length;
  ok(fishN0 > 0 && alc0 > 0, 'before the rule, fish and strong drink reach many tables', JSON.stringify({ fishN0, alc0, porkN0 }));
  await p.click('#modes button[data-mode="econ"]'); await sl(300); await p.click('#ecoTab button[data-t="cul"]'); await sl(600);
  await T(() => { const d = document.querySelector('#ecobody details[data-bid="c1"]'); d.open = true; }); await sl(200);
  ok(await T(() => !document.querySelector('#ecobody details[data-bid="c1"] select[data-bban-add]')), 'a culture\'s card has no food rule');
  await p.click('#ecoTab button[data-t="rel"]'); await sl(600); await T(() => { document.querySelector('#ecobody details[data-bid="r1"]').open = true; }); await sl(200);
  ok(await T(() => !!document.querySelector('#ecobody details[data-bid="r1"] select[data-bban-add]')), 'a faith\'s card has the food rule');
  const add = v => T(v => { const s = document.querySelector('#ecobody details[data-bid="r1"] select[data-bban-add]'); s.value = v; s.dispatchEvent(new Event('change', { bubbles: true })); }, v);
  await add('sea'); await sl(300); await T(() => { document.querySelector('#ecobody details[data-bid="r1"]').open = true; }); await add('alcohol'); await sl(300); await T(() => { document.querySelector('#ecobody details[data-bid="r1"]').open = true; }); await add('pork'); await settle();
  let cul = await T(() => MME.shell.cur.rt.test.eco().rel[0]); ok(JSON.stringify(cul.ban) === JSON.stringify(['sea', 'alcohol', 'pork']), 'three things in the rule, kept with the faith', JSON.stringify(cul.ban));
  const f1 = await food(), fishN1 = f1.filter(fish).length, alc1 = f1.filter(L => L.some(d => /wine|beer|ricewine|mead|rum|spirits/.test(d))).length, porkN1 = f1.filter(L => L.some(d => /^(roastpork|sausage)$/.test(d))).length;
  ok(fishN1 === 0 && alc1 === 0 && porkN1 === 0, 'no fish, seafood, strong drink or pork reaches any believer\'s table', JSON.stringify({ fishN1, alc1, porkN1 }));
  ok(f1.every(L => L.length > 0), 'every community still has something to eat');
  ok(await T(() => document.querySelectorAll('#ecobody details[data-bid="r1"] .fban .chip0').length === 3), 'the card shows the three as chips');
  await T(() => { document.querySelector('#ecobody details[data-bid="r1"]').open = true; document.querySelector('#ecobody details[data-bid="r1"] [data-bban="sea"]').click(); }); await settle();
  cul = await T(() => MME.shell.cur.rt.test.eco().rel[0]); const f2 = await food();
  ok(JSON.stringify(cul.ban) === JSON.stringify(['alcohol', 'pork']) && f2.filter(fish).length > 0, 'taking one out of the rule brings fish back', JSON.stringify(cul.ban));
  // the old marks no pork and the strict dietary law (v0.23.3, the same as the food rule twice) open as the rule itself
  await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(); d.rel = [{ id: 'r1', name: 'ศาสนาเก่า', col: '#555555', tr: ['kosher', 'nopork', 'tolerant'] }]; t.ecoSet(d); }); await sl(1000);
  const old = await T(() => MME.shell.cur.rt.test.eco().rel[0]);
  ok(JSON.stringify(old.tr) === JSON.stringify(['tolerant']) && ['pork', 'shellfish', 'bug'].every(x => (old.ban || []).includes(x)), 'a faith with the old marks opens with them as its food rule', JSON.stringify(old));
  await p.click('#ecoTab button[data-t="rel"]'); await sl(500);
  ok(await T(() => !document.querySelector('#ecobody input[data-bt="nopork"], #ecobody input[data-bt="kosher"]')), 'and the two marks are no longer offered');
  await p.click('#ecoTab button[data-t="cul"]'); await sl(400);
  // twenty more marks of identity
  await p.click('#ecoTab button[data-t="cul"]'); await sl(500); await T(() => { document.querySelector('#ecobody details[data-bid="c1"]').open = true; });
  const NEW = ['teahouse', 'dairy', 'fishfolk', 'hunter', 'gardener', 'weaver', 'smith', 'monument', 'poet', 'clan', 'cleanly', 'midwife', 'bigfamily', 'smallfam', 'gambler', 'caravan', 'highland', 'finery', 'preserve', 'drinkers'];
  const have = await T(ids => ids.filter(id => document.querySelector(`#ecobody details[data-bid="c1"] input[data-bt="${id}"]`)), NEW);
  ok(have.length === 20, 'twenty new marks to tick', have.length);
  const hmean = () => T(() => { const h = MME.shell.cur.rt.test.health(); return h.c.reduce((a, c) => a + c.s, 0) / h.c.length; });
  const pop = () => T(() => MME.shell.cur.rt.test.cities().reduce((a, c) => a + c.pop, 0));
  const h0 = await hmean(), p0 = await pop();
  const tick = id => T(id => { const el = document.querySelector(`#ecobody details[data-bid="c1"] input[data-bt="${id}"]`); el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); }, id);
  // v0.46.1: the mark lifts the health of the culture's own towns by 3 (the map's mean moves by 3 times their share, about 1.9
  // on Gresland, which the old check of +2 over the whole map missed); measured on the towns that carry it
  const hby = () => T(() => Object.fromEntries(MME.shell.cur.rt.test.health().c.map(c => [c.id, c.s])));
  const b0 = await hby();
  await tick('cleanly'); await settle(); const h1 = await hmean(), b1 = await hby();
  // the mark is +3 in each of its towns; they also want a fifth more soap, and where soap is short the soap part falls, so
  // the town's health rises by less than 3 (measured on Gresland: 1.7)
  const marked = await T(() => MME.shell.cur.rt.test.health().c.filter(c => c.parts.some(p => p[0] === 'รักความสะอาด' && p[1] === 3)).map(c => c.id));
  const lift = marked.length ? marked.reduce((a, id) => a + (b1[id] - b0[id]), 0) / marked.length : 0;
  ok(marked.length > 0 && lift >= 1.2 && h1 > h0, 'love of cleanliness lifts health in its towns (+3, less what the soap it now wants costs where soap is short)', JSON.stringify({ towns: marked.length, lift: +lift.toFixed(2), mapMean: [h0.toFixed(1), h1.toFixed(1)] }));
  await T(() => { document.querySelector('#ecobody details[data-bid="c1"]').open = true; }); await tick('bigfamily'); await settle(); const p1 = await pop(); ok(p1 > p0 * 1.04, 'large families mean more people', [Math.round(p0), Math.round(p1)]);
  ok(!errs.length, 'no page errors', JSON.stringify(errs.slice(0, 3)));
  await browser.close(); console.log(fails ? fails + ' FAILED' : 'ALL OK');
})();
