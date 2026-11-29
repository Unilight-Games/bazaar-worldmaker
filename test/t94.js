// v0.26.2: the marks of a people: nine groups, many marks, each moving what it says; pairs that undo each other kept apart
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000 });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  const base = await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(), g = t.grid(), w = [], e = [], all = [];
    for (let i = 0; i < g.N; i++) { ((i % g.COLS) < g.COLS / 2 ? w : e).push(i); all.push(i); }
    let cells = ''; for (let i = 0; i < g.N; i++) cells += 'A'; d.cells = cells; d.states = [{ id: 'A', name: 'รัฐ', color: '#aa3333', sys: 'merc', gov: 'absmon', rel: {} }];
    d.kin = [{ id: 'k1', name: 'หนึ่ง', col: '#aa7733' }, { id: 'k2', name: 'สอง', col: '#33aa77' }]; d.kinc = { k1: w, k2: e }; return JSON.stringify(d); });
  const run = async f => { await T(([b, f]) => { const t = MME.shell.cur.rt.test, d = JSON.parse(b); new Function('d', f)(d); t.ecoSet(d); }, [base, f || '']); await settle(); return T(() => MME.shell.cur.rt.test.wire()); };
  const B = await run(''), bm = new Map(B.map(x => [x.id, x])), west = await T(ids => ids.filter(id => MME.shell.cur.rt.test.kin(id).k1 === 1), B.map(x => x.id));
  const dif = (A, k) => { let s = 0, n = 0; for (const a of A) if (west.includes(a.id)) { s += a[k] - bm.get(a.id)[k]; n++; } return n ? s / n : 0; };
  const L = [['clever', 'lit', v => v > 6], ['immune', 'hs', v => v > 2.5], ['hivemind', 'u', v => v < -5], ['scary', 'sf', v => v > 1], ['spirittalk', 'well', v => v > 1], ['ageless', 'life', v => v > 2], ['fertile', 'b', v => v > 1], ['loyal', 'ctrl', v => v > 3], ['curious', 'att', v => v > 1]];
  for (const [tr, k, good] of L) { const A = await run(`d.kin[0].tr=['${tr}']`), v = dif(A, k); ok(good(v), `${tr} moves ${k}`, v.toFixed(2)); }
  const food = async f => { await run(f); return T(id => MME.shell.cur.rt.test.kinFood(id), west[0]); };
  const f0 = await food(''), f1 = await food("d.kin[0].tr=['photosynth']"), f2 = await food("d.kin[0].tr=['lithovore']");
  ok(f1.g < f0.g && f2.g < f0.g * 0.5, 'the sun-fed and the stone-eaters eat less', JSON.stringify([f0.g, f1.g, f2.g]));
  await run("d.kin[0].tr=['strong']"); const w1 = await T(id => MME.shell.cur.rt.test.kinWork(id, 'ore'), west[0]); ok(w1 > 1.14, 'the strong dig more', w1);
  // the card: nine groups, at least seventy marks, opposites closed
  await run(''); await p.click('#modes button[data-mode="econ"]'); await sl(300); await p.click('#ecoTab button[data-t="kin"]'); await sl(800);
  await T(() => { document.querySelector('#ecobody details[data-kid="k1"]').open = true; }); await sl(200);
  const g = await T(() => ({ groups: document.querySelectorAll('#ecobody details[data-kid="k1"] details.ktrg').length, marks: document.querySelectorAll('#ecobody details[data-kid="k1"] [data-ktr]').length }));
  ok(g.groups === 9 && g.marks >= 70, 'nine groups of marks', JSON.stringify(g));
  await T(() => { const d = document.querySelector('#ecobody details[data-kid="k1"]'); d.querySelectorAll('details.ktrg')[0].open = true; const c = d.querySelector('[data-ktr="strong"]'); c.checked = true; c.dispatchEvent(new Event('change', { bubbles: true })); }); await sl(1200);
  ok(await T(() => MME.shell.cur.rt.test.eco().kin[0].tr.includes('strong')), 'ticking a mark gives it to the people');
  ok(await T(() => { const c = document.querySelector('#ecobody details[data-kid="k1"] [data-ktr="weak"]'); return c && c.disabled; }), 'and closes its opposite');
  await T(() => { const d = document.querySelector('#ecobody details[data-kid="k1"]'); d.scrollIntoView(); }); await sl(300);
  await (await p.$('#ecocard')).screenshot({ path: 'test/shots/t94-marks.png' });
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
  await browser.close(); console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
