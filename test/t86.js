// v0.24.0: the life of the communities over the years: births, deaths, moving, mixing, plague, soil, unrest, legitimacy,
// reading, safety, leaking tax, food in store; stat map modes and charts; and the frightening marks
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000, testmap: true });   // v0.32.0: on the system test map (the owner: always the test map)
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  const tl = () => T(() => MME.shell.cur.rt.test.tl());
  const idle = async (max = 400) => { for (let k = 0; k < max; k++) { await sl(800); const r = await tl(); if (!r.run && k > 1) return r; } return tl(); };
  // two states, two cultures (west and east), one faith
  await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(), g = t.grid(); let cells = ''; const cw = [], ce = [], all = [];
    for (let i = 0; i < g.N; i++) { const c = i % g.COLS, r = (i / g.COLS) | 0; cells += r > g.ROWS * 0.05 && r < g.ROWS * 0.95 && c > g.COLS * 0.03 && c < g.COLS * 0.97 ? (c < g.COLS / 2 ? 'A' : 'B') : '.'; (c < g.COLS / 2 ? cw : ce).push(i); all.push(i); }
    d.cells = cells; d.states = [{ id: 'A', name: 'ตะวันตก', color: '#aa3333', sys: 'merc', gov: 'theocracy', rel: {} }, { id: 'B', name: 'ตะวันออก', color: '#3355aa', sys: 'merc', gov: 'absmon', rel: {} }];
    d.cul = [{ id: 'c1', name: 'ชาวตะวันตก', col: '#996633', tr: [] }, { id: 'c2', name: 'ชาวตะวันออก', col: '#336699', tr: [] }]; d.culc = { c1: cw, c2: ce };
    d.rel = [{ id: 'r1', name: 'ศาสนาหนึ่ง', col: '#777777', tr: [] }]; d.relc = { r1: all }; t.ecoSet(d); }); await settle();
  if (process.env.TUNE) { await T(tu => { const t = MME.shell.cur.rt.test, d = t.eco(); d.tune = Object.assign({}, d.tune || {}, JSON.parse(tu)); t.ecoSet(d); }, process.env.TUNE); await settle(); }
  const tr = await T(() => MME.shell.cur.rt.test.traits());
  ok(['cannibal', 'headhunt', 'bloodfeud', 'berserk', 'grimlaw', 'bonehouse'].every(k => tr.cul.includes(k)) && ['humansac', 'flowerwar', 'witchhunt', 'deathcult', 'flagellant', 'endocannibal', 'retainer', 'keepdead'].every(k => tr.rel.includes(k)), 'the frightening marks are there to choose');
  let all0 = await T(() => MME.shell.cur.rt.test.dynAll());
  ok(all0.length > 30 && all0.every(x => x.b > 0 && x.d > 0 && x.u >= 0 && x.u <= 100 && x.sf >= 0 && x.sf <= 100 && x.lit >= 0 && x.lit <= 95), 'every community has births, deaths, unrest, safety and reading in range', all0.length);
  const cts = await T(ids => ids.map(id => MME.shell.cur.rt.test.ctrl(id)).filter(Boolean).map(c => c.v), all0.map(x => x.id)); ok(cts.some(v => v < 90), 'far from the seat the state\'s reach is looser and the centre\'s tax leaks (v0.25.0: as the state\'s reach)', Math.min(...cts).toFixed(1));
  const L = await T(() => MME.shell.cur.rt.test.legit('A'));
  ok(L && L.L > 0 && L.parts.length >= 3, 'a state has a legitimacy, with its reasons', JSON.stringify(L && L.parts));
  ok(await T(() => MME.shell.cur.rt.test.dynSt().length === 2), 'and each state its averages');
  // the frightening marks bite: feud and cannibalism in the east
  const east = all0.filter((x, i) => true); const before = await T(() => MME.shell.cur.rt.test.dynAll());
  await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(); d.cul[1].tr = ['bloodfeud', 'cannibal']; t.ecoSet(d); }); await settle();
  const after = await T(() => MME.shell.cur.rt.test.dynAll()), bm = new Map(before.map(x => [x.id, x])), ch = after.filter(x => bm.has(x.id) && x.d > bm.get(x.id).d + 0.003 && x.sf < bm.get(x.id).sf - 8);
  ok(ch.length >= 8, 'blood feud kills more and makes towns less safe', ch.length);   // v0.33.0: 10 once the small towns plough their own fields, at the edge of the old bound of more than 10
  await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(); d.cul[1].tr = []; t.ecoSet(d); }); await settle();
  // the stat map modes
  await T(() => { document.querySelector('#mapModes [data-mmopen]') && !document.querySelector('#mapModes .mmpop') && document.querySelector('#mapModes [data-mmopen]').click(); }); await sl(200); ok(await T(() => !!document.querySelector('#mapModes [data-mm="x:unrest"]')), 'the map mode list has the figures');
  await T(() => document.querySelector('#mapModes [data-mm="x:unrest"]').click()); await sl(800);
  ok(await T(() => MME.shell.cur.rt.test.view() === 'x:unrest' && !!document.querySelector('#mapModes .mmleg')), 'choosing one washes the map and shows its key');
  await T(() => { document.querySelector('#mapModes [data-mmopen]') && !document.querySelector('#mapModes .mmpop') && document.querySelector('#mapModes [data-mmopen]').click(); }); await sl(200); await T(() => document.querySelector('#mapModes [data-mm="x:lit"]').click()); await sl(600);
  await T(() => { document.querySelector('#mapModes [data-mmopen]') && !document.querySelector('#mapModes .mmpop') && document.querySelector('#mapModes [data-mmopen]').click(); }); await sl(200); await T(() => document.querySelector('#mapModes [data-mm=""]').click()); await sl(300);
  ok(await T(() => MME.shell.cur.rt.test.view() === '' && !document.querySelector('#mapModes .mmleg')), 'and the plain map takes it off');
  // the years
  await T(() => { const b = document.querySelector('#tlbar [data-tl="on"]'); if (b) b.click(); }); await sl(2500);
  const y0 = (await tl()).from;
  await T(y => MME.shell.cur.rt.test.tlGo(y), y0 + 30); const r = await idle();
  ok(r.cur === y0 + 30 && !r.run, 'thirty years worked out', JSON.stringify({ cur: r.cur }));
  if (process.env.SHOWPM) console.log('     biggest towns by growth', JSON.stringify(await T(() => { const t = MME.shell.cur.rt.test, D = t.dynCar(), n = new Map(t.cityAll().map(c => [c.id, c.name])); return Object.entries(D.pm).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([id, v]) => [n.get(id), v]); })));
  const D = await T(() => MME.shell.cur.rt.test.dynCar());
  ok(D && Object.keys(D.pm).length > 20 && Object.keys(D.ag).length > 30, 'people were born and died: the towns grew or shrank, and their ages shifted', D && Object.keys(D.pm).length);
  ok(D && (D.rh && D.rh.A && D.rh.A.length ? D.age.A >= 0 && D.age.A < 30 : D.age.A === 60), 'the rulers have held thirty more years, or the years since the last change of ruler (v0.27.0)', D && JSON.stringify([D.age.A, D.rh && D.rh.A && D.rh.A.length]));
  ok(D && D.kn.A > 0 && D.kn.B > 0, 'the states have built up knowledge', JSON.stringify(D && D.kn));
  ok(D && Object.keys(D.mix).length > 0, 'people moved and mixed: some towns hold another culture too', D && Object.keys(D.mix).length);
  ok(D && Object.keys(D.mg).length > 0, 'and some moved this last year', D && Object.keys(D.mg).length);
  const hs = await T(() => MME.shell.cur.rt.test.dynHist());
  ok(hs.length >= 25, 'each year is kept for the charts', hs.length);
  const pm = Object.values(D.pm), mx = Math.max(...pm), mn = Math.min(...pm);
  // v0.31.2: a town that has almost no fuel in a cold land now loses its people to warm towns near by; those are left out
  const frozen = new Set((await T(() => MME.shell.cur.rt.test.moveDiag().towns)).filter(x => x.ratio != null && x.ratio < 0.15 && x.cw > 0.5).map(x => x.id));
  const emptied = Object.entries(D.pm).filter(([id, v]) => v <= 0.2), fl = emptied.filter(([id]) => !frozen.has(id)).length;
  // on the system test map (44 communities, much of it hungry) the fed towns take in the hungry at the yearly cap of four in a
  // hundred, so a few come to three and a half times in thirty years (1.045 a year at most): more than that would be a runaway
  ok(mx < 3.75 && fl <= 2, 'no town runs away, and hardly any empties out, in thirty years (but those freezing with no fuel)', JSON.stringify({ mn, mx, fl, frozenEmptied: emptied.length - fl }));
  console.log('     world over the years:', JSON.stringify(hs.filter((h, i) => i % 10 === 0 || i === hs.length - 1).map(([y, w]) => [y, Math.round(w.p), +w.g.toFixed(1), +w.u.toFixed(1), +w.lit.toFixed(1), w.pl, w.fam, w.rv])));
  await p.click('#modes button[data-mode="econ"]'); await sl(300); await p.click('#ecoTab button[data-t="gdp"]').catch(() => {}); await sl(1200);
  ok(await T(() => !!document.querySelector('#ecobody svg.dynchart')), 'the overview draws the chart');
  await T(() => { const s = document.querySelector('#ecobody select[data-dynm]'); s.value = 'lit'; s.dispatchEvent(new Event('change', { bubbles: true })); }); await sl(600);
  ok(await T(() => !!document.querySelector('#ecobody svg.dynchart[aria-label="การรู้หนังสือ (%)"]')), 'and another figure on asking');
  // the city card
  await p.click('#modes button[data-mode="city"]').catch(() => {}); await sl(300);
  const cid = await T(() => MME.shell.cur.rt.test.cityAll()[0].id); await T(id => MME.shell.cur.rt.test.select && MME.shell.cur.rt.test.select(id), cid); await sl(800);
  ok(!errs.length, 'no errors', errs.join(' | '));
  await browser.close(); console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
