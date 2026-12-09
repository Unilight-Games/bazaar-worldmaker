// v0.51.0: one food in place of another (29zzv). On the system test map: a town that grows more protein than it eats and too little
// grain eats some of the protein in place of the grain (and the other way), up to the share set in the tuning panel (foodSwap,
// half by default), before the market; what it covers is no longer asked of the market, its card says so, more towns eat their
// fill, and set to 0 the rule is gone.
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ testmap: true, w: 1536, h: 900 });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  await p.waitForFunction(() => MME.shell.cur.rt.test.cities().length > 10, null, { timeout: 60000 }); await sl(3000);
  const settle = async () => { for (let n = 0, last = -1; n < 40; n++) { await sl(900); const v = await T(() => { const e = MME.shell.cur.rt.test.econ(); return e ? e.ver : -1; }); if (v === last && v >= 0) return; last = v; } };
  const read = () => T(() => { const x = MME.shell.cur.rt.test; return x.fitRead().map(r => ({ id: r.id, cov: r.cov, g: x.market(r.id).book.grain || null, p: x.market(r.id).book.protein || null, sw: x.swapOf(r.id) })); });
  const on = await read();
  const swapped = on.filter(r => r.sw), sh = swapped.find(r => r.sw.grain) || swapped[0];
  ok(swapped.length > 0 && !!sh, 'towns with one food over and the other short eat the one in place of the other', `${swapped.length} towns`);
  // the share: what was eaten in place is at most half the need of the short food, and no more than was over or short
  ok(swapped.every(r => Object.values(r.sw).every(([over, x, nS]) => x <= 0.5 * nS + 1e-9 && x > 0)), 'no more than half the need of the food it stands in for');
  // the card
  await p.click('#modes button[data-mode="trade"]'); await sl(300);
  await T(id => MME.shell.cur.rt.test.findGo('c', id), sh.id); await sl(700);
  const card = await T(() => document.getElementById('tradebody').textContent);
  ok(/กิน.+ที่เหลือแทน.+ที่ขาด/.test(card), 'the town\'s card says what it ate in place of what', (card.match(/กิน[^·]{0,60}ที่ขาด[^·]{0,12}/) || [''])[0]);
  // switched off from the tuning panel
  await p.click('#modes button[data-mode="econ"]'); await p.click('#ecoTab button[data-t="tune"]'); await sl(400);
  const field = await T(() => { const i = document.querySelector('#ecobody input[data-k="foodSwap"]'); if (!i) return false; for (let d = i.closest('details'); d; d = d.parentElement.closest('details')) d.open = true; return true; });
  ok(field, 'the share sits in the tuning panel');
  await p.fill('#ecobody input[data-k="foodSwap"]', '0'); await p.dispatchEvent('#ecobody input[data-k="foodSwap"]', 'change'); await settle();
  const off = await read(), byOff = Object.fromEntries(off.map(r => [r.id, r]));
  ok(await T(() => MME.shell.cur.rt.test.eco().tune.foodSwap === 0) && off.every(r => !r.sw), 'set to 0 the rule is gone');
  const shOff = byOff[sh.id], cat = Object.keys(sh.sw)[0];
  ok(!!shOff && sh[cat === 'grain' ? 'g' : 'p'][1] < shOff[cat === 'grain' ? 'g' : 'p'][1] - 1e-6, 'what it covers is no longer asked of the market', `${cat} asked ${shOff[cat === 'grain' ? 'g' : 'p'][1].toFixed(2)} without, ${sh[cat === 'grain' ? 'g' : 'p'][1].toFixed(2)} with`);
  const fedOn = on.filter(r => r.cov >= 0.98).length, fedOff = off.filter(r => r.cov >= 0.98).length;
  const hungryOn = on.filter(r => r.cov < 0.9).length, hungryOff = off.filter(r => r.cov < 0.9).length;
  ok(fedOn > fedOff && hungryOn < hungryOff, 'more towns eat their fill with it', `eat their fill ${fedOff} -> ${fedOn}; under 90% ${hungryOff} -> ${hungryOn}`);
  ok(errs.length === 0, 'no errors on the page', errs.slice(0, 3).join(' | '));
  console.log(fails ? `FAILED ${fails}` : 'ALL OK'); await browser.close(); process.exit(fails ? 1 : 0);
})().catch(e => { console.error('TEST FAILED', e); process.exit(1); });
