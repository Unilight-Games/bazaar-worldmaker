// v0.24.0: what slows the wearing of soil and forest, and what brings them back (the owner, 29 Nov 2026)
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000 });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(), g = t.grid(); let cells = ''; const all = [];
    for (let i = 0; i < g.N; i++) { const c = i % g.COLS, r = (i / g.COLS) | 0; cells += r > g.ROWS * 0.05 && r < g.ROWS * 0.95 && c > g.COLS * 0.03 && c < g.COLS * 0.97 ? 'A' : '.'; all.push(i); }
    d.cells = cells; d.states = [{ id: 'A', name: 'ทดสอบ', color: '#aa3333', sys: 'merc', gov: 'absmon', rel: {} }];
    d.cul = [{ id: 'c1', name: 'ชาวทดสอบ', col: '#996633', tr: [] }]; d.culc = { c1: all }; d.rel = [{ id: 'r1', name: 'ศาสนาทดสอบ', col: '#777777', tr: [] }]; d.relc = { r1: all }; t.ecoSet(d); }); await settle();
  const ids = await T(() => MME.shell.cur.rt.test.cityAll().map(c => c.id));
  const all = () => T(ids => ids.map(id => { const x = MME.shell.cur.rt.test.dyn(id); return x ? { id, ds: x.dSoil, care: x.care } : null; }).filter(Boolean), ids);
  const it = await T(() => MME.shell.cur.rt.test.intens()); console.log('     most intensive farming:', JSON.stringify(it.sort((a, b) => b[1] - a[1]).slice(0, 3)));
  const id0 = ids[0], step = (s0, i) => T(([s0, i, id]) => MME.shell.cur.rt.test.soilStep(s0, i, id), [s0, i, id0]), wstep = (w0, o) => T(([w0, o, id]) => MME.shell.cur.rt.test.woodStep(w0, o, id), [w0, o, id0]);
  const hard0 = await step(1, 2), rest0 = await step(0.6, 1), cut0 = await wstep(1, 0.5), grow0 = await wstep(0.5, 0);
  ok(hard0 < -0.01 && rest0 > 0 && cut0 < -0.005 && grow0 > 0, 'hard farming wears the soil and rest brings it back; cutting thins the forest and it grows back', JSON.stringify({ hard0, rest0, cut0, grow0 }));
  const a0 = await all(), worn = a0.filter(x => x.ds < -0.0005);
  await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(); d.cul[0].tr = ['rotation', 'forester']; d.rel[0].tr = ['fallowyear', 'sacredgrove']; d.states[0].land = 'both'; t.ecoSet(d); }); await settle();
  const a1 = await all(), m1 = new Map(a1.map(x => [x.id, x]));
  const hard1 = await step(1, 2), rest1 = await step(0.6, 1), cut1 = await wstep(1, 0.5), grow1 = await wstep(0.5, 0);
  ok(hard1 > hard0 * 0.3 && rest1 > rest0 * 1.4 && cut1 > cut0 * 0.2 && grow1 > grow0 * 2.5, 'rotation, a year of rest, groves, replanting and the state\'s law slow the wear and speed the return', JSON.stringify({ hard1, rest1, cut1, grow1 }));
  const c = a1[0].care; ok(c.dm < 0.2 && c.rm >= 3 && c.lm < 0.15 && c.gm >= 3, 'the care adds up', JSON.stringify({ dm: c.dm, rm: c.rm, lm: c.lm, gm: c.gm }));
  ok(c.soil.length >= 3 && c.forest.length >= 3, 'and names what helps', JSON.stringify([c.soil, c.forest]));
  ok(await T(() => MME.shell.cur.rt.test.eco().states[0].land === 'both'), 'the state keeps its land law');
  await p.click('#modes button[data-mode="econ"]'); await sl(300); await p.click('#ecoTab button[data-t="states"]'); await sl(800);
  ok(await T(() => { const s = document.querySelector('#ecobody [data-f="sland"]'); return !!s && s.value === 'both'; }), 'the state card has the law to choose');
  ok(!errs.length, 'no errors', errs.join(' | '));
  await browser.close(); console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
