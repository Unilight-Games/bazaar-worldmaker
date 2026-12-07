// v0.47.0: the society is worked out once for each state of the world, and the trade's runners rest when nothing runs.
// (1) ecoIncome(ecoGdp()) was asked for from some 45 places and worked out anew for each: the states' tab asked seven times
//     over and froze the page for 1.3 seconds on 180 communities. Now the rows are kept until something that feeds them moves.
//     Here: opening tabs works the rows out a few times, not dozens; the numbers are the same with the keeping switched off;
//     a change of a tax, a locked figure and a modifier switched off each give new numbers at once, kept or not.
// (2) The loop that draws boats and caravans wiped a canvas the size of the screen sixty times a second on a map with no
//     trade at all. Now it looks again twice a second until there is something to run.
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  let { browser, p, errs } = await open({ testmap: true, w: 1536, h: 900 });
  let T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { let last = -1, same = 0; for (let k = 0; k < 400 && same < 8; k++) { await sl(500); const v = await T(() => MME.shell.cur.rt.test.econ().ver); if (v === last) same++; else { same = 0; last = v; } } };
  const wire = () => T(() => JSON.stringify(MME.shell.cur.rt.test.wire())), once = () => T(() => MME.shell.cur.rt.test.once());
  await settle();
  // ---- (1) kept, and the same as not kept
  const w0 = await wire(), o0 = await once();
  await p.click('#modes button[data-mode="econ"]'); await sl(800);
  for (const t of ['states', 'gdp', 'orgs', 'kin', 'food']) { await p.click(`#ecoTab button[data-t="${t}"]`); await sl(700); }
  const o1 = await once(); const asked = (o1.hit - o0.hit) + (o1.miss - o0.miss), worked = o1.miss - o0.miss;
  ok(asked >= 15, 'five tabs ask for the rows many times', asked);
  ok(worked <= 8, 'and they are worked out no more than once for a press', worked + ' of ' + asked);
  const statesHtml = () => T(() => { document.querySelector('#ecoTab button[data-t="states"]').click(); return document.getElementById('ecobody').innerHTML; });
  const h1 = await statesHtml(); const w1 = await wire();
  ok(w1 === w0, 'opening tabs changes no number');
  const off = v => T(v => MME.shell.cur.rt.test.onceOff(v), v);
  // the same state of the world, asked with the keeping on and with it off (no working of the year in between: a year worked
  // out again is another year, kept rows or not)
  const both = async label => { await off(false); const wk = await wire(), hk = await statesHtml(); await off(true); const oA = await once(); const wf = await wire(), hf = await statesHtml(); const oB = await once(); await off(false);
    ok(oB.hit === oA.hit, label + ': switched off, nothing is kept', JSON.stringify([oA.hit, oB.hit]));
    ok(wk === wf, label + ': the numbers are the same kept or not', wk.length + ' characters');
    ok(hk === hf, label + ": the states' tab reads the same kept or not", hk.length + ' characters'); return wk; };
  const wA = await both('as opened');
  ok(wA === w0, 'asking either way changes no number');
  // ---- a change gives new numbers at once
  const tax = async v => { await T(v => { const t = MME.shell.cur.rt.test, d = t.eco(); d.states[0].fisc = Object.assign({}, d.states[0].fisc, { land: v }); t.ecoSet(d); }, v); await settle(); };
  await tax(0.3); const w3 = await both('after a higher land tax');
  ok(w3 !== w0, 'a higher land tax changes the numbers');
  const id3 = await T(() => MME.shell.cur.rt.test.cityAll()[3].id), wellOf = w => JSON.parse(w).find(r => r.id === id3).well;
  // a lock set with no working of the year after it: the rows kept from before the lock must not answer
  const before = wellOf(await wire());
  await T(id => { const t = MME.shell.cur.rt.test, d = t.eco(); d.lock = Object.assign({}, d.lock, { ['well|' + id]: { v: 80, why: 'test' } }); t.ecoSet(d); }, id3);
  const atOnce = wellOf(await wire());
  ok(before !== 80 && atOnce === 80, 'a figure locked is read at once, before the year is worked out again', before + ' -> ' + atOnce);
  await settle(); await both('with a figure locked');
  await T(() => MME.shell.cur.rt.test.hookOff(['dietQ'])); await settle(); const w6 = await both('with a modifier switched off');
  await T(() => MME.shell.cur.rt.test.hookOff([])); await settle(); const w7 = await both('with it on again');
  ok(w6 !== w7, 'a modifier switched off shows in the numbers');
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | ')); await browser.close();
  // ---- (2) the runners rest on a map with no trade, and run on one with trade
  const frames = async (p, ms) => { await p.evaluate(() => { const o = window.requestAnimationFrame; window.__n = 0; window.requestAnimationFrame = function (f) { window.__n++; return o.call(window, f); }; }); await p.waitForTimeout(ms); return p.evaluate(() => window.__n); };
  ({ browser, p, errs } = await open({ random: true, size: 's', seed: 5, w: 1536, h: 900 })); await p.waitForTimeout(5000);
  const idle = await frames(p, 4000);
  ok(idle <= 20, 'a map with no trade asks for a frame twice a second, not sixty times', idle + ' frames in 4 s');
  ok(!errs.length, 'no page errors on the empty map', errs.slice(0, 3).join(' | ')); await browser.close();
  ({ browser, p, errs } = await open({ testmap: true, w: 1536, h: 900 })); await p.waitForTimeout(9000);
  const busyN = await frames(p, 3000);
  ok(busyN >= 60, 'a map with trade keeps its runners moving', busyN + ' frames in 3 s');
  // a filter on a good nothing carries: the runners rest; the filter taken off: they run again
  const quiet = await p.evaluate(() => { const s = document.getElementById('tdCat'); if (!s) return null; const E = MME.shell.cur.rt.test; const opts = [...s.options].map(o => o.value).filter(Boolean); return opts; });
  if (quiet && quiet.length) {
    await p.click('#modes button[data-mode="trade"]'); await p.waitForTimeout(800);
    let rest = null; for (const v of quiet) { await p.evaluate(v => { const s = document.getElementById('tdCat'); s.value = v; s.dispatchEvent(new Event('change', { bubbles: true })); }, v); await p.waitForTimeout(700); const n = await frames(p, 1500); if (n <= 8) { rest = [v, n]; break; } }
    if (rest) { await p.evaluate(() => { const s = document.getElementById('tdCat'); s.value = ''; s.dispatchEvent(new Event('change', { bubbles: true })); }); await p.waitForTimeout(900); const again = await frames(p, 2000); ok(again >= 40, 'the runners rest under a filter nothing passes and run again when it is taken off', JSON.stringify(rest) + ' then ' + again); }
    else console.log('note: every good is carried on this map, the filter gave no rest to check');
  }
  ok(!errs.length, 'no page errors on the test map', errs.slice(0, 3).join(' | ')); await browser.close();
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
