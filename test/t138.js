// v0.49.0: a journey keeps last year's way (29j). On the system test map, workings that move on with nothing else changed:
// with the hold, no busy line loses all its travellers from one working to the next; switched off, the count is reported for
// comparison. The ways go with what a held year starts from, so a recalculation still gives the same numbers.
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ testmap: true, w: 1536, h: 900 });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const ver = () => T(() => MME.shell.cur.rt.test.econ().ver);
  const settle = async () => { let last = -1, same = 0; for (let k = 0; k < 400 && same < 6; k++) { await sl(500); const v = await ver(); if (v === last) same++; else { same = 0; last = v; } } };
  const lines = () => T(() => Object.fromEntries(MME.shell.cur.rt.test.trv().links.map(L => [L.a + '~' + L.b, L.pax])));
  const moveOn = async (off, k) => { const v0 = await ver(); await T(o => MME.shell.cur.rt.test.hookOff(o), off.concat(k % 2 ? [] : ['zzMoveOn'])); await p.waitForFunction(v => MME.shell.cur.rt.test.econ().ver !== v, v0, { timeout: 120000 }); await settle(); };
  const run = async off => {
    await moveOn(off, 1); let prev = await lines(), flips = 0, busy = 0, worst = 0;
    for (let k = 0; k < 6; k++) {
      await moveOn(off, k); const cur = await lines();
      for (const id of new Set([...Object.keys(prev), ...Object.keys(cur)])) { const a = prev[id] || 0, b = cur[id] || 0, m = Math.max(a, b); if (m < 30) continue; busy++; const r = Math.abs(a - b) / m; if (r > 0.9) flips++; worst = Math.max(worst, r); }
      prev = cur;
    }
    return { flips, busy, worst };
  };
  await settle();
  const on = await run([]), off = await run(['trvHold']);
  console.log('   hold on', JSON.stringify(on), 'hold off', JSON.stringify(off));
  ok(on.busy > 20, 'the test map has busy lines to watch', on.busy);
  ok(on.flips === 0, 'with the hold, no busy line loses or gains nine tenths of its travellers from one working to the next', on.flips + ' (switched off: ' + off.flips + ')');
  ok(on.flips <= off.flips, 'and the hold swings no more than without it', on.flips + ' / ' + off.flips);
  // held: recalculating gives the same travellers on every line
  await T(() => MME.shell.cur.rt.test.hookOff([])); await settle();
  const a = await lines(); const v0 = await ver(); await T(() => MME.shell.cur.rt.recalc()); await p.waitForFunction(v => MME.shell.cur.rt.test.econ().ver !== v, v0); await settle(); const b = await lines();
  let d = 0; for (const id of Object.keys(a)) d = Math.max(d, Math.abs((a[id] || 0) - (b[id] || 0)));
  ok(d === 0, 'recalculating with nothing changed puts the same travellers on every line', d);
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
  await browser.close();
  console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error('TEST FAILED', e.message); process.exit(1); });
