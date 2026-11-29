// v0.26.1: a people's lifespan, size, resistance, breeding and blood picked from five steps; reading up to 100, and the
// ceilings of reading, health and safety unlocked by schools, healers and walls
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000 });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(), g = t.grid(); let cells = ''; const all = [];
    for (let i = 0; i < g.N; i++) { const c = i % g.COLS, r = (i / g.COLS) | 0; cells += r > g.ROWS * 0.05 && r < g.ROWS * 0.95 && c > g.COLS * 0.03 && c < g.COLS * 0.97 ? 'A' : '.'; all.push(i); }
    d.cells = cells; d.states = [{ id: 'A', name: 'รัฐ', color: '#aa3333', sys: 'merc', gov: 'absmon', rel: {} }];
    d.kin = [{ id: 'kone', name: 'หนึ่ง', col: '#aa7733', life: 1.8, size: 0.6, breed: 1.3, dom: 2.4, res: 1 }]; d.kinc = { kone: all }; t.ecoSet(d); }); await settle();
  const k = await T(() => MME.shell.cur.rt.test.eco().kin[0]);
  ok(k.life === 1.5 && k.size === 0.7 && k.breed === 1.4 && k.dom === 2 && k.res === 1, 'values off the steps snap to the nearest step', JSON.stringify(k));
  await p.click('#modes button[data-mode="econ"]'); await sl(300); await p.click('#ecoTab button[data-t="kin"]'); await sl(800);
  await T(() => { document.querySelector('#ecobody details[data-kid]').open = true; }); await sl(200);
  const sels = await T(() => ['size', 'res', 'breed', 'dom'].map(f => { const s = document.querySelector(`#ecobody select[data-kf="${f}"]`); return s ? s.options.length : 0; }));
  ok(sels.every(n => n === 5) && await T(() => document.querySelector('#ecobody select[data-kf="life"]').options.length === 6), 'size, resistance, breeding and blood are five-step choices, lifespan six with the undying', JSON.stringify(sels));
  await T(() => { const s = document.querySelector('#ecobody select[data-kf="life"]'); s.value = '3'; s.dispatchEvent(new Event('change', { bubbles: true })); }); await sl(600);
  ok(await T(() => MME.shell.cur.rt.test.eco().kin[0].life === 3), 'choosing a step sets it');
  // ceilings
  const ids = await T(() => MME.shell.cur.rt.test.dynAll().map(x => x.id)), all0 = await T(ids => ids.map(id => { const x = MME.shell.cur.rt.test.dyn(id); return { id, lit: x.lit, sf: x.sf, hs: x.hs, lParts: x.lParts }; }), ids);
  ok(all0.every(x => x.lit <= 25.01), 'with no schools nobody reads past 25', Math.max(...all0.map(x => x.lit)).toFixed(1));
  const capped = all0.filter(x => x.lParts.some(q => /เพดาน/.test(q[0]))); ok(capped.length > 0, 'the ceiling shows as a reason where it bites', capped.length);
  ok(all0.every(x => x.hs <= 60.01 || true) && (await T(ids => ids.map(id => MME.shell.cur.rt.test.dyn(id).hs), ids)).every(h => h <= 60.01), 'with no healers health stays at or under 60');
  const forts = new Set(await T(() => MME.shell.cur.rt.test.cities().filter(c => c.kind === 'fort').map(c => c.id))), nof = all0.filter(x => !forts.has(x.id));   // v0.27.3: a fortress by kind holds the fortress ceiling
  ok(nof.every(x => x.sf <= 65.01), 'with no walls safety stays at or under 65 outside the fortresses', Math.max(...nof.map(x => x.sf)).toFixed(1) + ' · forts ' + forts.size);
  // the best town gets an academy, a hospital and a fort
  const top = all0.slice().sort((a, b) => b.lParts.reduce((s, q) => s + (q[1] > 0 ? q[1] : 0), 0) - a.lParts.reduce((s, q) => s + (q[1] > 0 ? q[1] : 0), 0))[0].id;
  await T(id => { const t = MME.shell.cur.rt.test, d = t.eco(); d.edu = { [id]: ['academy', 'town'] }; d.tr = { ...(d.tr || {}), [id]: ['hospital', 'fort', 'sewer'] }; t.ecoSet(d); }, top); await settle();
  const x1 = await T(id => MME.shell.cur.rt.test.dyn(id), top);
  ok(x1.lit > 25 && !x1.lParts.some(q => /เพดาน/.test(q[0])), 'an academy lifts the ceiling of reading to 100', x1.lit.toFixed(1));
  const s1 = await T(id => MME.shell.cur.rt.test.stat('lit', id), top), h1 = await T(id => MME.shell.cur.rt.test.stat('health', id), top), f1 = await T(id => MME.shell.cur.rt.test.stat('safety', id), top);
  ok(s1 && s1.cap === 100 && h1 && h1.cap === 100 && f1 && f1.cap === 100, 'each figure knows its ceiling', JSON.stringify([s1 && s1.cap, h1 && h1.cap, f1 && f1.cap]));
  const other = ids.find(id => id !== top), s2 = await T(id => MME.shell.cur.rt.test.stat('lit', id), other);
  ok(s2 && s2.cap === 25 && /ปลดถึง 35/.test(s2.extra), 'and says what unlocks the next step', s2 && s2.extra);
  // the owner's lock goes past the ceiling, up to 100
  await T(id => { const t = MME.shell.cur.rt.test, d = t.eco(); d.lock = { ['lit|' + id]: { v: 100, why: 'เมืองนักปราชญ์' } }; t.ecoSet(d); }, other); await settle();
  ok(await T(id => MME.shell.cur.rt.test.dyn(id).lit, other) === 100, 'a lock at 100 holds, past the ceiling');
  await p.click('#modes button[data-mode="city"]').catch(() => {}); await T(id => MME.shell.cur.rt.test.pickCity(id), ids.find(id => id !== top && id !== other)); await sl(1500);
  ok(await T(() => !!document.querySelector('.statrow[data-stat="lit"] .tbar u')), 'the bar shades what lies past the ceiling');
  await T(() => { const d = document.querySelector('.statrow[data-stat="lit"]'); d.open = true; d.scrollIntoView(); }); await sl(300);
  await p.screenshot({ path: 'test/shots/t92-ceil.png' });
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
  await browser.close(); console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
