// v0.27.0: how rulers are chosen (elections, blood, electors, force, merit, the owner's own way) and the town stores in steps
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000 });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  const tl = () => T(() => MME.shell.cur.rt.test.tl());
  await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(), g = t.grid(); let cells = '';
    for (let i = 0; i < g.N; i++) { const c = i % g.COLS, r = (i / g.COLS) | 0; cells += r > g.ROWS * 0.05 && r < g.ROWS * 0.95 && c > g.COLS * 0.03 && c < g.COLS * 0.97 ? (c < g.COLS / 2 ? 'A' : 'B') : '.'; }
    d.cells = cells; d.states = [{ id: 'A', name: 'ราชอาณาจักร', color: '#aa3333', sys: 'merc', gov: 'absmon', rel: {} }, { id: 'B', name: 'สาธารณรัฐ', color: '#3355aa', sys: 'merc', gov: 'republic', rel: {}, lead: { m: 'census' } }]; t.ecoSet(d); }); await settle();
  const la = await T(() => MME.shell.cur.rt.test.lead('A')), lb = await T(() => MME.shell.cur.rt.test.lead('B'));
  ok(la.m === 'primo' && lb.m === 'census', 'a kingdom inherits by default; the republic votes by property as set', la.m + ' ' + lb.m);
  const LA = await T(() => MME.shell.cur.rt.test.legit('A')); ok(LA.parts.some(p => /วิธีขึ้นสู่อำนาจ/.test(p[0])), 'the way shows in legitimacy');
  const all = await T(() => MME.shell.cur.rt.test.dynAll().map(x => x.id)), bt = await T(ids => ids.map(id => MME.shell.cur.rt.test.dyn(id)).filter(x => x.uParts.some(u => /ไม่มีสิทธิ์เลือกตั้ง/.test(u[0]))).length, all);
  ok(bt > 5, 'where only the propertied vote, the rest are restless', bt);
  // the owner's own way
  await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(); d.states[0].lead = { m: 'custom', c: { name: 'สภาพ่อค้าเลือกทุกสามปี', who: { mid: 1, hi: 1 }, term: 3, fair: 2, risk: 0.1, swing: 0.5, skill: 0.1, coup: 0 } }; t.ecoSet(d); }); await settle();
  ok(await T(() => MME.shell.cur.rt.test.lead('A').m === 'custom'), 'an own way of choosing');
  await p.click('#modes button[data-mode="econ"]'); await sl(300); await p.click('#ecoTab button[data-t="states"]'); await sl(900);
  ok(await T(() => !!document.querySelector('#ecobody select[data-f="slead"]') && !!document.querySelector('#ecobody [data-lc="term"]')), 'the state card lets it be chosen and set');
  // stores
  const cid = all[3], rich = await T(() => [...MME.shell.cur.rt.test.dynAll()].sort((a, b) => (b.fr || 0) - (a.fr || 0))[0].id);
  // v0.28.1: and a town with food to spare (the ice made all[3] a hungry one)
  await T(id => { const t = MME.shell.cur.rt.test, d = t.eco(); d.store = { [id]: 4 }; t.ecoSet(d); }, cid); await settle();
  ok(await T(id => MME.shell.cur.rt.test.store(id).t === 4, cid), 'a town\'s store set to the top step');
  // the years
  await T(() => document.querySelector('#tlbar [data-tl="on"]').click()); await sl(2500);
  const y0 = (await tl()).from; await T(y => MME.shell.cur.rt.test.tlGo(y), y0 + 40); for (let k = 0; k < 500; k++) { await sl(800); const r = await tl(); if (!r.run && r.cur === y0 + 40) break; }
  const ha = await T(() => MME.shell.cur.rt.test.lead('A')), hb = await T(() => MME.shell.cur.rt.test.lead('B'));
  ok(ha.hist.length >= 8, 'the own way with a three-year term changes leaders often', ha.hist.length);
  ok(hb.hist.length >= 5, 'the republic held elections', hb.hist.length);
  const st = await T(([a, b]) => { const t = MME.shell.cur.rt.test, x = t.store(a); return Object.keys(x.stock).length ? x : t.store(b); }, [cid, rich]), small = all.find(id => id !== cid); const st2 = await T(id => MME.shell.cur.rt.test.store(id), small);
  ok(Object.keys(st.stock).length > 0, 'the stores hold goods', JSON.stringify(st.stock).slice(0, 120));
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
  await browser.close(); console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
