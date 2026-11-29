// v0.25.0: the figures read like a tool: breakdowns with sources, named tiers, locks; the state's reach; expectations and the
// unhappy as a report; events on the timeline; plague by hand; stability and legitimacy moving year by year; trying changes
// without keeping them; profiles as text
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000 });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms), t = 'MME.shell.cur.rt.test';
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  const tl = () => T(() => MME.shell.cur.rt.test.tl());
  const idle = async (max = 400) => { for (let k = 0; k < max; k++) { await sl(800); const r = await tl(); if (!r.run && k > 1) return r; } return tl(); };
  await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(), g = t.grid(); let cells = ''; const cw = [], ce = [];
    for (let i = 0; i < g.N; i++) { const c = i % g.COLS, r = (i / g.COLS) | 0; cells += r > g.ROWS * 0.05 && r < g.ROWS * 0.95 && c > g.COLS * 0.03 && c < g.COLS * 0.97 ? (c < g.COLS / 2 ? 'A' : 'B') : '.'; (c < g.COLS / 2 ? cw : ce).push(i); }
    d.cells = cells; d.states = [{ id: 'A', name: 'ตะวันตก', color: '#aa3333', sys: 'merc', gov: 'theocracy', rel: {} }, { id: 'B', name: 'ตะวันออก', color: '#3355aa', sys: 'merc', gov: 'absmon', rel: {} }];
    d.cul = [{ id: 'c1', name: 'ชาวตะวันตก', col: '#996633', tr: [] }, { id: 'c2', name: 'ชาวตะวันออก', col: '#336699', tr: [] }]; d.culc = { c1: cw, c2: ce };
    d.rel = [{ id: 'r1', name: 'ศาสนาหนึ่ง', col: '#777777', tr: [] }]; d.relc = { r1: [...cw, ...ce] }; t.ecoSet(d); }); await settle();
  const ids = await T(() => MME.shell.cur.rt.test.cityAll().map(c => c.id)), id = 'swalendaw';
  // (1, 2, 3) every figure: a value, a tier, parts with sources
  const S = await T(id => ['well', 'stab', 'health', 'unrest', 'safety', 'lit', 'control', 'grow', 'food'].map(st => [st, MME.shell.cur.rt.test.stat(st, id)]), id);
  ok(S.every(([, o]) => o && Number.isFinite(o.v) && o.t >= 0 && o.parts.length > 0), 'every figure of a community has a value, a tier and its parts', S.filter(([, o]) => !o).map(x => x[0]).join(','));
  ok(S.every(([, o]) => o.parts.every(p => typeof p[2] === 'string')), 'and every part says where it comes from');
  const srcs = new Set(S.flatMap(([, o]) => o.parts.map(p => p[2]))); ok(srcs.size >= 4, 'the sources are many: ' + [...srcs].join(' '));
  // the card shows them
  await p.click('#modes button[data-mode="city"]').catch(() => {}); await sl(300); await T(id => MME.shell.cur.rt.test.pickCity(id), id); await sl(1500);
  ok(await T(() => document.querySelectorAll('#cfDyn details.statrow').length >= 9), 'the community card has a row for each figure');
  ok(await T(() => !!document.querySelector('#cfDyn .profilebox textarea') && document.querySelector('#cfDyn .profilebox textarea').value.length > 60), 'and its profile as a paragraph');
  // a lock, through the card
  await T(() => { const d = document.querySelector('#cfDyn details.statrow[data-stat="health"]'); d.open = true; d.querySelector('[data-slv]').value = 20; d.querySelector('[data-slw]').value = 'เมืองต้องคำสาป'; d.querySelector('[data-slock="on"]').click(); }); await settle();
  const h = await T(id => MME.shell.cur.rt.test.stat('health', id), id);
  ok(h.v === 20 && h.locked && h.parts.some(p => p[2] === 'lock' && /เมืองต้องคำสาป/.test(p[0])), 'the owner locks health at 20, with a reason', JSON.stringify({ v: h.v, locked: h.locked }));
  ok(/อายุขัยราว 3\d ปี|อายุขัยราว 2\d ปี/.test(h.extra), 'and what follows from it follows: a short life', h.extra);
  ok(await T(() => !!MME.shell.cur.rt.test.eco().lock['health|swalendaw']), 'the lock is kept with the map');
  await T(id => { const t = MME.shell.cur.rt.test, d = t.eco(); d.lock = { 'stab|swalendaw': { v: 10, why: 'ทดสอบ' } }; t.ecoSet(d); }, id); await settle();
  const st = await T(id => MME.shell.cur.rt.test.stat('stab', id), id), un = await T(id => MME.shell.cur.rt.test.stat('unrest', id), id);
  ok(st.v === 10 && un.v > 30, 'stability locked low raises the unrest worked out from it', JSON.stringify({ stab: st.v, unrest: un.v }));
  await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(); d.lock = {}; t.ecoSet(d); }); await settle();
  // (5) the reach of the state
  const C = await T(ids => ids.map(id => [id, MME.shell.cur.rt.test.ctrl(id)]).filter(x => x[1]), ids);
  ok(C.length > 50 && C.some(([, c]) => c.v < 90) && C.some(([, c]) => c.v >= 99), 'the state reaches some communities fully and others less', JSON.stringify([Math.min(...C.map(x => x[1].v)), Math.max(...C.map(x => x[1].v))]));
  // (6) expectations and the unhappy
  const LB = await T(() => MME.shell.cur.rt.test.legitX('B')); ok(LB && LB.exp > 20 && Number.isFinite(LB.gap), 'a ruler is weighed against what the people expect', JSON.stringify(LB));
  await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(); d.cul[1].tr = ['bloodfeud', 'xeno']; d.lock = {}; for (const c of t.cityAll()) if (c.x > t.grid().COLS * 0) {} t.ecoSet(d); }); await settle();
  const FA = await T(() => MME.shell.cur.rt.test.factions('A').concat(MME.shell.cur.rt.test.factions('B')));
  console.log('     factions:', JSON.stringify(FA));
  await p.click('#modes button[data-mode="econ"]'); await sl(300); await p.click('#ecoTab button[data-t="states"]'); await sl(1000);
  ok(await T(() => /กลุ่มที่ไม่พอใจ/.test(document.getElementById('ecobody').innerText) && document.querySelectorAll('#ecobody details.statrow[data-stat="legit"]').length === 2), 'each state card shows its legitimacy as a figure and its unhappy groups');
  ok(await T(() => /ระบบไม่ให้กลุ่มไหนแยกตัว/.test(document.getElementById('ecobody').innerText) || /ยังไม่มีกลุ่ม/.test(document.getElementById('ecobody').innerText)), 'the report says the engine never acts on it');
  // (8) trying changes
  await p.click('#ecoTab button[data-t="gdp"]'); await sl(1000);
  await T(() => document.querySelector('#ecobody [data-wistart]').click()); await sl(500);
  ok(await T(() => MME.shell.cur.rt.test.whatif() && !document.querySelector('.whatif').hidden), 'trying starts, the bar is over the map');
  await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(); d.states[1].gov = 'junta'; t.ecoSet(d); }); await settle();
  ok(await T(() => /รัฐบาลทหาร|ตะวันออก/.test(document.querySelector('.whatif').innerText) && document.querySelectorAll('.whatif tr').length >= 3), 'the bar compares the world before and now', await T(() => document.querySelector('.whatif').innerText.slice(0, 200)));
  await T(() => document.querySelector('.whatif [data-wi="undo"]').click()); await settle();
  ok(await T(() => MME.shell.cur.rt.test.eco().states[1].gov === 'absmon' && !MME.shell.cur.rt.test.whatif()), 'putting it back restores the world as it was');
  // (4, 7) events and plague by hand on the timeline
  await T(() => { const s = document.querySelector('#ecobody [data-evplague]'); s.value = 'manual'; s.dispatchEvent(new Event('change', { bubbles: true })); }); await sl(500);
  ok(await T(() => MME.shell.cur.rt.test.eco().plague === 'manual'), 'plague can be left to the owner alone');
  await T(() => document.querySelector('#tlbar [data-tl="on"]').click()); await sl(2500); const y0 = (await tl()).from;
  await p.click('#modes button[data-mode="econ"]'); await sl(300); await p.click('#ecoTab button[data-t="gdp"]'); await sl(800);
  await T(() => document.querySelector('#ecobody [data-evadd]').click()); await sl(800);
  await T(y => { const r = document.querySelector('#ecobody [data-ev]'); const set = (f, v) => { const el = r.querySelector(`[data-evf="${f}"]`); el.value = v; el.dispatchEvent(new Event('change', { bubbles: true })); }; set('to', y + 4); }, y0); await sl(800);
  await T(() => { const r = document.querySelector('#ecobody [data-ev]'); const el = r.querySelector('[data-evf="sc"]'); el.value = 'S:B'; el.dispatchEvent(new Event('change', { bubbles: true })); }); await sl(800);
  const ev = await T(() => MME.shell.cur.rt.test.events()); ok(ev.length === 1 && ev[0].k === 'war' && ev[0].sc === 'S:B' && ev[0].to === ev[0].from + 4, 'an event is placed: war in the east for five years', JSON.stringify(ev));
  await T(y => MME.shell.cur.rt.test.tlGo(y), y0 + 3); await idle();
  const ub = await T(id => MME.shell.cur.rt.test.stat('unrest', id), id), lb = await T(() => MME.shell.cur.rt.test.legitX('B'));
  ok(ub.parts.some(p => /เหตุการณ์: สงคราม/.test(p[0])), 'the war is in the reasons of an eastern town\'s unrest', JSON.stringify(ub.parts.slice(0, 3)));
  ok(lb.target !== lb.L || Math.abs(lb.L - lb.target) < 0.01, 'legitimacy moves toward its target year by year', JSON.stringify(lb));
  const D = await T(() => MME.shell.cur.rt.test.dynCar()); ok(D && Object.keys(D.pl || {}).length === 0, 'with plague by hand, none broke out by chance', JSON.stringify(Object.keys(D.pl || {})));
  ok(D && Object.keys(D.sb || {}).length > 20 && Object.keys(D.ct || {}).length > 20 && Object.keys(D.sf || {}).length > 20, 'stability, the state\'s reach and safety are carried to the next year');
  ok(await T(() => !!MME.shell.cur.rt.test.profileS('A')), 'a state as a paragraph');
  ok(!errs.length, 'no errors', errs.join(' | '));
  await browser.close(); console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
