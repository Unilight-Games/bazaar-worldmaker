// v0.35.1: a map whose head of the model stands for too many people grows far more food than it eats and trades nothing; the
// GDP tab and the network card say so, and a button sets the head that brings the food back near what is eaten
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000, testmap: process.env.TESTMAP_KIND || true });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  const warn = async () => { await p.click('#modes button[data-mode="econ"]'); await sl(300); await p.click('#ecoTab button[data-t="gdp"]').catch(() => {}); await sl(1200); return T(() => { const w = document.querySelector('#ecobody .glutwarn'); return w ? w.textContent : ''; }); };
  const st = () => T(() => { const t = MME.shell.cur.rt.test; return { flows: t.haulSum().flows, food: t.normals().food, unit: t.eco().unit }; });
  await sl(5000);
  const s0 = await st(), w0 = await warn();
  ok(!w0, 'a map that eats what it grows has no warning', s0.food.toFixed(2));
  await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(); d.pop = {}; t.cities().forEach(c => { d.pop[c.id] = Math.round(c.pop * d.unit); }); d.unit = 1e6; d.tier = ''; d.total = 0; t.ecoSet(d); }); await settle();
  const s1 = await st(), w1 = await warn();
  ok(s1.food >= 3 && s1.flows < s0.flows / 3, 'the head made a million: far more food than is eaten, and little trade', JSON.stringify({ food: +s1.food.toFixed(1), flows: s1.flows, was: s0.flows }));
  ok(/มากกว่าที่คนกินราว/.test(w1), 'the GDP tab says why', w1.slice(0, 80));
  await p.click('#modes button[data-mode="trade"]'); await sl(1200);
  const net = await T(() => document.querySelector('#tradebody') ? document.querySelector('#tradebody').textContent : '');
  ok(/มากกว่าที่คนกินราว/.test(net), 'and so does the network card', '');
  await p.click('#modes button[data-mode="econ"]'); await sl(300); await p.click('#ecoTab button[data-t="gdp"]').catch(() => {}); await sl(800);
  await T(() => document.querySelector('#ecobody [data-glutfix]').click()); await settle();
  const s2 = await st(), w2 = await warn();
  ok(s2.unit < 1e6 && s2.food < 3 && s2.flows > s1.flows * 3, 'the button sets a head that brings the food near what is eaten and the trade back', JSON.stringify({ unit: s2.unit, food: +s2.food.toFixed(2), flows: s2.flows }));
  ok(!w2, 'and the warning goes', w2.slice(0, 60));
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
  await browser.close();
  console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
