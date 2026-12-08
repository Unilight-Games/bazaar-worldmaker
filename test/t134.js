// v0.48.0: the year worked again with nothing changed gives the same numbers.
// Before: the return-way discount of a line, and the split of a town's heating between wood and coal by last year's prices,
// each sent a load or a split back and forth for ever, so the well-being of 42 of 44 communities on the harsh test map went
// up and down by up to 7.3% at every working, and the health of one community of 180 on the scaled map between 33 and 57.
// Now a line or a split that swings is held, the shown year worked again keeps no half of the old loads, and a map just opened
// is worked a round or two more while it still moves.
// Here, on both system test maps: after opening, three workings with nothing changed give the same numbers; after a change of a
// tax, two more do too; and with the three new rules switched off the harsh map swings again (so the test sees the fault).
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
const NEW = ['loadHold', 'fuelHold', 'loadHalf', 'openSettle'];
// the largest change of any number of any community between two readings, as a share of the larger of the two
const most = (a, b) => { let m = 0, at = ''; for (let i = 0; i < a.length; i++) for (const k of Object.keys(a[i])) { const x = a[i][k], y = b[i][k]; if (typeof x !== 'number' || typeof y !== 'number') continue; const r = Math.abs(x - y) / Math.max(1e-9, Math.abs(x), Math.abs(y)); if (r > m) { m = r; at = a[i].id + ' ' + k; } } return [m, at]; };
const pct = ([m, at]) => (100 * m).toFixed(3) + '% (' + at + ')';
(async () => {
  for (const kind of ['harsh', 'mild']) {
    const { browser, p, errs } = await open({ testmap: kind === 'mild' ? 'mild' : true, w: 1536, h: 900 });
    const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
    const ver = () => T(() => MME.shell.cur.rt.test.econ().ver);
    const settle = async () => { let last = -1, same = 0; for (let k = 0; k < 400 && same < 8; k++) { await sl(500); const v = await ver(); if (v === last) same++; else { same = 0; last = v; } } };
    const wire = () => T(() => MME.shell.cur.rt.test.wire());
    const again = async () => { const v0 = await ver(); await T(() => MME.shell.cur.rt.recalc()); await p.waitForFunction(v => MME.shell.cur.rt.test.econ().ver !== v, v0, { timeout: 120000 }); await settle(); return wire(); };
    await settle();
    const hooks = await T(() => MME.shell.cur.rt.test.hooks());
    ok(NEW.filter(h => h !== 'openSettle').every(h => hooks.includes(h)), kind + ': the new rules are asked', NEW.filter(h => !hooks.includes(h)).join(' ') || 'all');
    // ---- as opened
    let w = await wire(), worst = [0, ''];
    for (let k = 0; k < 3; k++) { const w2 = await again(); const m = most(w, w2); if (m[0] > worst[0]) worst = m; w = w2; }
    ok(worst[0] < 0.002, kind + ': three workings after opening, nothing changed, the same numbers', pct(worst));
    // ---- after a change
    await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(); d.states[0].fisc = Object.assign({}, d.states[0].fisc, { land: 0.25 }); t.ecoSet(d); }); await settle();
    w = await wire(); worst = [0, ''];
    for (let k = 0; k < 2; k++) { const w2 = await again(); const m = most(w, w2); if (m[0] > worst[0]) worst = m; w = w2; }
    ok(worst[0] < 0.002, kind + ': after a higher land tax, two workings with nothing changed, the same numbers', pct(worst));
    // ---- the fault, with the new rules off (harsh map only: the mild one never swung)
    if (kind === 'harsh') {
      await T(o => MME.shell.cur.rt.test.hookOff(o), NEW); await settle();
      for (let k = 0; k < 3; k++) await again();
      const a = await again(), b = await again(), c = await again();
      const ab = most(a, b), bc = most(b, c);
      ok(ab[0] > 0.005 && bc[0] > 0.005, 'harsh, new rules off: the numbers still move at every working', pct(ab) + ' then ' + pct(bc));
      await T(() => MME.shell.cur.rt.test.hookOff([])); await settle();
    }
    ok(!errs.length, kind + ': no page errors', errs.slice(0, 3).join(' | '));
    await browser.close();
  }
  console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error('TEST FAILED', e.message); process.exit(1); });
