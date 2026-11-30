// v0.27.5: what the land, the sickness, the hunger, the hatred and the rulers do falls on each people by its own nature
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000 });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms); const cerr = []; p.on('console', m => { if (m.type() === 'error') cerr.push(m.text()); });
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  const tl = () => T(() => MME.shell.cur.rt.test.tl());
  const idle = async (max = 500) => { for (let k = 0; k < max; k++) { await sl(800); const r = await tl(); if (!r.run && k > 1) return r; } return tl(); };
  const share = async () => { const D = await T(() => MME.shell.cur.rt.test.dynCar()); const L = Object.values(D && D.kin || {}); let a = 0; for (const m of L) a += m.k2 || 0; return { n: L.length, k2: L.length ? a / L.length : null }; };
  const setup = async (k2, cap) => { if ((await tl()).on) { await T(y => MME.shell.cur.rt.test.tlGo(y), (await tl()).from); await idle(); } await T(([k2, cap]) => { const t = MME.shell.cur.rt.test, d = t.eco(), g = t.grid(), m = {}; let cells = '';
    for (let i = 0; i < g.N; i++) { m[i] = 'k1,k2'; cells += 'A'; }
    d.cells = cells; d.states = [{ id: 'A', name: 'รัฐเดียว', color: '#aa3333', sys: 'merc', gov: 'absmon', rel: {} }];
    d.kin = [{ id: 'k1', name: 'หนึ่ง', col: '#aa7733', rel: k2.hate ? { k2: -1 } : {} }, Object.assign({ id: 'k2', name: 'สอง', col: '#33aa77' }, k2.o)]; d.kinc = {}; d.kinm = m;
    d.ckin = cap ? { [cap]: 'm:k1' } : {}; if (cap) d.states[0].cap = cap; t.ecoSet(d); }, [k2, cap]); await settle(); };
  const run = async n => { const y0 = (await tl()).from; await T(y => MME.shell.cur.rt.test.tlGo(y), y0); await idle(); await T(() => MME.shell.cur.rt.test.tlForget()); await T(y => MME.shell.cur.rt.test.tlGo(y), y0 + n); return idle(); };
  // control: two peoples alike in all but name stay near half and half
  await setup({ o: {} }, null);
  await T(() => document.querySelector('#tlbar [data-tl="on"]').click()); await sl(2500);
  const r0 = await run(15); console.log('     run', JSON.stringify({ cur: r0.cur, from: r0.from })); const c0 = await share(); console.log('     sample', JSON.stringify(Object.entries((await T(() => MME.shell.cur.rt.test.dynCar())).kin).slice(0, 3))); console.log('     console', cerr.slice(0, 3).join(' | ')); ok(c0.n > 20 && Math.abs(c0.k2 - 0.5) < 0.05, 'two peoples alike stay near half and half', JSON.stringify(c0));
  // a people that the land does not suit
  await setup({ o: { aff: { grass: -2, forest: -2, wet: -2, dry: -2, cold: -2, hill: -2 } } }, null);
  const r1 = await run(15); console.log('     run', JSON.stringify({ cur: r1.cur })); const c1 = await share(); console.log('     sample', JSON.stringify(Object.entries((await T(() => MME.shell.cur.rt.test.dynCar())).kin).slice(0, 3))); ok(c1.k2 <= 0.375, 'a people the land does not suit loses at least a quarter of its share in fifteen years', JSON.stringify({ alike: c0.k2, unfit: c1.k2 }));
  const id = await T(() => { const D = MME.shell.cur.rt.test.dynCar(); return Object.keys(D.kin).find(k => Object.keys(D.kin[k]).length > 1); });
  const kw = await T(id => MME.shell.cur.rt.test.kinWhy(id), id);
  ok(kw && kw.some(([n, P]) => n === 'สอง' && P.some(q => /ไม่เหมาะ/.test(q[0]))), 'the year says why', JSON.stringify(kw));
  await T(id => MME.shell.cur.rt.test.pickCity(id), id); await sl(800);
  const card = await T(() => document.getElementById('cfKin').textContent); ok(/ปีนี้แต่ละเผ่าเจอไม่เท่ากัน/.test(card), 'and so does the community card', card.slice(-120));
  // a people hated by the rulers' own
  const cap = await T(() => MME.shell.cur.rt.test.cityAll()[0].id);
  await setup({ o: {}, hate: 1 }, cap);
  await run(15); const c2 = await share(); ok(c2.k2 <= 0.375, 'a people the rulers hate loses at least a quarter of its share in fifteen years', JSON.stringify({ alike: c0.k2, hated: c2.k2 }));
  const kw2 = await T(() => { const t = MME.shell.cur.rt.test, D = t.dynCar(); for (const k of Object.keys(D.kin)) { const w = t.kinWhy(k); if (w && w.length) return w; } return null; });
  console.log('     rulers', JSON.stringify(await T(() => { const t = MME.shell.cur.rt.test; return t.kinRul(t.cityAll()[3].id); })), JSON.stringify(await T(c => MME.shell.cur.rt.test.kin(c), cap)));
  ok(kw2 && kw2.some(([n, P]) => n === 'สอง' && P.some(q => /กดขี่/.test(q[0]))), 'oppressed by rulers who are of the other people', JSON.stringify(kw2));
  // a later year's choice takes the town from that year on
  const y0 = (await tl()).from, town = await T(() => MME.shell.cur.rt.test.cityAll()[5].id);
  await T(y => MME.shell.cur.rt.test.tlGo(y), y0 + 10); await idle();
  await T(id => { const t = MME.shell.cur.rt.test, d = t.eco(); d.ckin = Object.assign({}, d.ckin, { [id]: 'k2' }); t.ecoSet(d); }, town); await settle(); await idle();
  const now = await T(id => MME.shell.cur.rt.test.kin(id), town); ok(now.k2 === 1, 'a people chosen in a later year shows at once', JSON.stringify(now));
  await T(y => MME.shell.cur.rt.test.tlGo(y), y0 + 13); await idle();
  const later = await T(id => MME.shell.cur.rt.test.kin(id), town); ok(later.k2 > 0.8, 'and the years carry it on', JSON.stringify(later));
  await T(y => MME.shell.cur.rt.test.tlGo(y), y0 + 5); await idle();
  const before = await T(id => MME.shell.cur.rt.test.kin(id), town); ok(!(before.k2 > 0.8), 'the years before it are as they were', JSON.stringify(before));
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
  await browser.close(); console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
