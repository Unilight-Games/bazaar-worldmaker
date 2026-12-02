// v0.40.0: an area the owner sets makes the good grow there; a limit keeps only the good's own rule
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000, testmap: process.env.TESTMAP_KIND || true });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  const setW = async (id, w) => { await T(([id, w]) => { const t = MME.shell.cur.rt.test, d = t.eco(); if (w) d.goods[id] = { where: w }; else delete d.goods[id]; t.ecoSet(d); }, [id, w]); await settle(); };
  const sum = id => T(id => MME.shell.cur.rt.test.goodSum(id), id), R = x => +(+x).toFixed(3);
  await sl(5000);
  // a good of the grain that grows on open ground, set to the forests, where its rules give nothing
  const id = 'wheat', s0 = await sum(id);
  const forest = { sets: [{ c: [{ k: 'b', v: 'fokja' }] }] };
  await setW(id, { lim: 1, ...forest }); const sLim = await sum(id);
  await setW(id, forest); const sGrow = await sum(id);
  ok(sLim < 1e-6, 'a limit to the forests: no wheat, its rules give none there', R(sLim));
  ok(sGrow > 0, 'an area in the forests: the wheat grows there', R(sGrow));
  await setW(id, { ...forest, rate: 0.01 }); const sLow = await sum(id);
  await setW(id, { ...forest, rate: 0.1 }); const sHigh = await sum(id);
  ok(sHigh > sLow && sLow > 0, 'its own yield for each hex: more yield, more wheat', JSON.stringify({ low: R(sLow), high: R(sHigh), auto: R(sGrow) }));
  // where its rules give more, the rules hold: the open ground grows no less than the limit there
  const open_ = { sets: [{ c: [{ k: 'b', v: 'gshexv' }] }] };
  await setW(id, { lim: 1, ...open_ }); const oLim = await sum(id);
  await setW(id, open_); const oGrow = await sum(id);
  ok(oGrow >= oLim - 1e-6, 'on its own ground the area grows no less than its rule', JSON.stringify({ limit: R(oLim), grow: R(oGrow) }));
  await setW(id, null);
  ok(Math.abs((await sum(id)) - s0) < 0.02 * s0 + 1e-6, 'with no area of its own, as before (its area by nature)', '');
  // the card: the choice and the warning
  await p.click('#modes button[data-mode="econ"]'); await sl(300); await p.click('#ecoTab button[data-t="goods"]'); await sl(500);
  await setW(id, { lim: 1, ...forest });
  await T(() => document.querySelector('#ecobody .egood[data-g="wheat"]').click()); await sl(600);
  const c1 = await T(() => document.querySelector('#ecobody .eform').textContent);
  ok(/ปีนี้ไม่มีเมืองไหนเก็บสินค้านี้ได้/.test(c1), 'a limit that yields nothing: the card says so', '');
  await T(() => { const e = document.querySelector('#ecobody [data-f="whlim"]'); e.value = '0'; e.dispatchEvent(new Event('change', { bubbles: true })); }); await settle();
  const w = await T(() => MME.shell.cur.rt.test.eco().goods.wheat.where), s2 = await sum(id);
  const c2 = await T(() => document.querySelector('#ecobody .eform').textContent);
  ok(!w.lim && s2 > 0 && /ผลผลิตต่อช่อง/.test(c2), 'choosing that it grows in every hex: kept, the wheat grows, the yield field shows', JSON.stringify({ sum: R(s2) }));
  await p.screenshot({ path: 'test/shots/121-grow.png' });
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
  await browser.close();
  console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
