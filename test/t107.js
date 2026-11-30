// v0.32.0: a town buys only as far as its money goes, the needful goods first
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000, testmap: true });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  const tune = async o => { await T(o => { const t = MME.shell.cur.rt.test, d = t.eco(); d.tune = Object.assign({}, d.tune || {}, o); t.ecoSet(d); }, o); await settle(); return T(() => MME.shell.cur.rt.test.buy()); };
  await sl(5000);
  const B = await tune({ buyOn: 1, buyCash: 0.25 });
  ok(B.every(x => x.spent <= x.have * 1.001 + 0.01), 'no town spends more than it has', B.filter(x => x.spent > x.have * 1.001 + 0.01).map(x => x.name).join(' '));
  const broke = B.filter(x => x.lack.length);
  ok(broke.length >= 1, 'some towns run out of money before they have bought all they want', broke.map(x => x.name).join(' '));
  ok(broke.every(x => !x.lack.includes('grain') && !x.lack.includes('protein')), 'with the usual coin, food is bought first and the fine goods go without', broke.map(x => x.name + ': ' + x.lack.slice(0, 3).join(',')).join(' | '));
  const B0 = await tune({ buyCash: 0 });
  const hungry = B0.filter(x => x.foodBroke > 0.01);
  ok(hungry.length >= 1, 'a town with no coin beyond what it can sell goes hungry for want of money', hungry.map(x => x.name).join(' '));
  const Boff = await tune({ buyOn: 0, buyCash: 0.25 });
  ok(Boff.every(x => !x.lack.length), 'with the rule off nobody runs out', Boff.filter(x => x.lack.length).length);
  await tune({ buyOn: 1 });
  const id = broke.length ? broke[0].id : B[0].id; await T(id => MME.shell.cur.rt.test.pickCity(id), id); await sl(1500);
  const txt = await T(() => (document.getElementById('cfBuy') || {}).textContent || '');
  ok(/เงินซื้อของปีนี้/.test(txt) && /ใช้ไป/.test(txt), 'the community card shows the year\'s purse', txt.slice(0, 160));
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
  await browser.close(); console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
