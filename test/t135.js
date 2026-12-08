// v0.48.0: a word while the economy waits to be worked out or is being worked out, the panels faded meanwhile, and a pause.
// v0.48.0, the same day: the word is the save status's own and the pause a switch on the map (a row of their own cost the map
// 31 pixels at 1,440 wide). Here, on the harsh test map: after an edit the word shows and the economy panel fades, and both go once the year is worked
// out; paused, three edits in a row work nothing out and the word says the edits wait; going on works the year out and
// settles (its distance from the same edits made one by one is printed); the English page says it in English; a page that only looks has none.
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  let { browser, p, errs } = await open({ testmap: true, w: 1536, h: 900 });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const ver = () => T(() => MME.shell.cur.rt.test.econ().ver), busy = () => T(() => MME.shell.cur.rt.test.busy());
  const settle = async () => { let last = -1, same = 0; for (let k = 0; k < 400 && same < 8; k++) { await sl(500); const v = await ver(); if (v === last) same++; else { same = 0; last = v; } } };
  const tax = v => T(v => { const t = MME.shell.cur.rt.test, d = t.eco(); d.states[0].fisc = Object.assign({}, d.states[0].fisc, { land: v }); t.ecoSet(d); }, v);
  const wire = () => T(() => JSON.stringify(MME.shell.cur.rt.test.wire().map(r => [r.id, +r.well.toFixed(6), +r.inc.toFixed(6)])));
  await settle();
  await p.click('#modes button[data-mode="econ"]'); await sl(600);
  let b = await busy();
  ok(b.shown && !b.dirty && b.text === '', 'settled: the switch shows on the map and no word', JSON.stringify(b));
  const bar = () => T(() => { const m = document.getElementById('map').getBoundingClientRect(); return Math.round(m.top); });
  const top0 = await bar();
  // ---- an edit: the word and the fading, then gone
  // read in the same moment as the edit: the year is worked out 120 ms later and holds the page while it works, so a reading
  // taken after a wait can land after it; the panel's fading is read with its transition held, so the value it fades to shows
  const v0 = await ver();
  const seen = await T(v => { const t = MME.shell.cur.rt.test, d = t.eco(); d.states[0].fisc = Object.assign({}, d.states[0].fisc, { land: v }); t.ecoSet(d);
    const el = document.getElementById('ecobody'), tr = el.style.transition; el.style.transition = 'none'; const op = +getComputedStyle(el).opacity; el.style.transition = tr;
    return { b: t.busy(), status: document.getElementById('status').textContent, op, top: Math.round(document.getElementById('map').getBoundingClientRect().top) }; }, 0.2);
  b = seen.b;
  ok(b.dirty && b.text === 'กำลังคิดเศรษฐกิจ' && seen.status === 'กำลังคิดเศรษฐกิจ', 'after an edit the save status says the economy is being worked out', b.text + ' / ' + seen.status);
  ok(seen.top === top0, 'and the map does not move for it', top0 + ' / ' + seen.top);
  ok(b.stale && seen.op < 0.9, 'and the economy panel fades', seen.op);
  await settle(); b = await busy();
  ok((await ver()) > v0 && !b.dirty && b.text === '' && !b.stale && !/คิดเศรษฐกิจ/.test(await p.textContent('#status')), 'once worked out: the word and the fading are gone', JSON.stringify(b));
  // ---- paused: three edits, nothing worked out
  await p.click('#mapbox [data-hud="econ"]'); b = await busy();
  ok(b.paused && (await T(() => document.querySelector('#mapbox [data-hud="econ"]').getAttribute('aria-pressed'))) === 'false', 'the switch pauses', b.text);
  const v1 = await ver();
  await tax(0.3); await sl(300); await tax(0.35); await sl(300); await tax(0.4); await sl(2500);
  b = await busy();
  ok((await ver()) === v1, 'paused: three edits work nothing out', (await ver()) + ' = ' + v1);
  ok(b.dirty && b.text === 'พักการคิดไว้ มีงานแก้รอคิด' && (await p.textContent('#status')) === b.text, 'and the save status says the edits wait', b.text);
  ok(await T(() => document.querySelector('#mapbox [data-hud="econ"]').textContent === 'คิดเศรษฐกิจ ○'), 'the switch shows it is off');
  // ---- going on: once
  await p.click('#mapbox [data-hud="econ"]'); await settle(); b = await busy();
  const v2 = await ver(); const wPaused = await wire();
  ok(!b.paused && !b.dirty && b.text === '', 'going on: worked out, nothing waits', JSON.stringify(b));
  ok(v2 > v1, 'and the year was worked out', v1 + ' -> ' + v2);
  { const v3 = await ver(); await T(() => MME.shell.cur.rt.recalc()); await p.waitForFunction(v => MME.shell.cur.rt.test.econ().ver !== v, v3, { timeout: 120000 }); await settle();
    const A = JSON.parse(wPaused), B = JSON.parse(await wire()); let m = 0; for (let i = 0; i < A.length; i++) for (const j of [1, 2]) m = Math.max(m, Math.abs(A[i][j] - B[i][j]) / Math.max(1e-9, Math.abs(A[i][j]), Math.abs(B[i][j])));
    ok(m < 0.002, 'and worked out again with nothing changed it gives the same numbers', (100 * m).toFixed(4) + '%'); }
  // the same three edits unpaused, from the same start, on a fresh page: the same numbers
  await browser.close();
  ({ browser, p, errs } = await open({ testmap: true, w: 1536, h: 900 }));
  await settle(); await tax(0.2); await settle(); await tax(0.3); await settle(); await tax(0.35); await settle(); await tax(0.4); await settle();
  const wPlain = await wire();
  // shares on a floor of 5: next to 0 a share means nothing (a well-being of 0 against 0.17)
  let at = ''; const most = (() => { const A = JSON.parse(wPaused), B = JSON.parse(wPlain); let m = 0; for (let i = 0; i < A.length; i++) for (const j of [1, 2]) { const r = Math.abs(A[i][j] - B[i][j]) / Math.max(5, Math.abs(A[i][j]), Math.abs(B[i][j])); if (r > m) { m = r; at = A[i][0] + ' ' + ['', 'well', 'inc'][j] + ' ' + A[i][j] + ' / ' + B[i][j]; } } return m; })();
  // said, not asked: the lines held still (29zzj) rest on whichever side of their swing the path left them, and where a load
  // rides a line all or nothing two paths can settle a community on opposite sides (up to a quarter of its income on this map)
  console.log('info paused then gone on, against the same edits one by one: the largest difference ' + (100 * most).toFixed(2) + '% (' + at + ')');
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
  await browser.close();
  // ---- English
  ({ browser, p, errs } = await open({ testmap: true, page: 'en.html', w: 1536, h: 900 }));
  await settle(); await p.click('#mapbox [data-hud="econ"]'); await tax(0.3); await sl(1500);
  const en = await T(() => [document.getElementById('status').textContent, document.querySelector('#mapbox [data-hud="econ"]').textContent]);
  ok(en[0] === 'Economy paused, edits waiting' && en[1] === 'Economy ○', 'the English page says it in English', en.join(' | '));
  ok(!errs.length, 'English: no page errors', errs.slice(0, 3).join(' | '));
  await browser.close();
  console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error('TEST FAILED', e.message); process.exit(1); });
