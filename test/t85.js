// v0.24.0: an organisation's own treasury, and goods sold cheaper to one class (the owner, 29 Nov 2026)
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000 });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  const ids = await T(() => MME.shell.cur.rt.test.cityAll().slice(0, 6).map(c => c.id));
  const poorOf = () => T(ids => { const t = MME.shell.cur.rt.test; return ids.map(id => { const x = t.dyn(id); return x; }) && null; }, ids);
  // an organisation of bread with a head office and five branches, rich at the start, selling grain to the poorest at half price
  const setOrg = (cut, base) => T(([ids, cut, base]) => { const t = MME.shell.cur.rt.test, d = t.eco(); d.orgs = [{ id: 'obread1', name: 'โรงทานข้าว', kind: 'charity', color: '#aa7744', cat: 'grain', prod: 0, val: 0, well: 0, haul: 0, net: 0, base, seats: ids, hq: ids[0], cut, to: 'poor' }]; t.ecoSet(d); }, [ids, cut, base]);
  await setOrg(0, 1e6); await settle();
  const cls0 = await T(ids => MME.shell.cur.rt.test.clsOf ? null : null, ids);
  let b = await T(() => MME.shell.cur.rt.test.bank());
  ok(b.obread1 && b.obread1.pay === 0 && b.obread1.end >= 1e6, 'no discount: the treasury keeps its founding capital and what the branches send', JSON.stringify(b.obread1));
  await setOrg(0.5, 1e9); await settle();
  b = await T(() => MME.shell.cur.rt.test.bank());
  ok(b.obread1.want > 0 && b.obread1.ratio === 1 && b.obread1.towns > 0, 'half price on grain for the poorest: a rich treasury pays it all', JSON.stringify(b.obread1));
  ok(Math.abs(b.obread1.end - (b.obread1.start + b.obread1.in - b.obread1.pay)) < 1, 'the books balance');
  const want = b.obread1.want;
  await setOrg(0.5, want * 0.25); await settle();
  b = await T(() => MME.shell.cur.rt.test.bank());
  ok(b.obread1.ratio < 1 && b.obread1.end >= -1, 'a poor treasury pays only what it has, and the discount shrinks', JSON.stringify(b.obread1));
  // the card shows it
  await p.click('#modes button[data-mode="econ"]'); await sl(300); await p.click('#ecoTab button[data-t="orgs"]'); await sl(800);
  await T(() => { const d = document.querySelector('#ecobody details.orgfold'); d.open = true; }); await sl(200);
  ok(await T(() => /คลังขององค์กร/.test(document.querySelector('#ecobody details.orgfold').textContent) && !!document.querySelector('#ecobody [data-f="cut"]') && !!document.querySelector('#ecobody [data-f="oto"]')), 'the card has the discount, the class and the treasury');
  await T(() => { const s = document.querySelector('#ecobody [data-f="oto"]'); s.value = 'mid'; s.dispatchEvent(new Event('change', { bubbles: true })); }); await settle();
  ok(await T(() => MME.shell.cur.rt.test.eco().orgs[0].to === 'mid'), 'the class can be changed in the card');
  ok(!errs.length, 'no errors', errs.join(' | '));
  await browser.close(); console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
