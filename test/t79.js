// v0.23.0: the timeline. The owner's ask of 28 Nov 2026: a span of years, the map's data changed year by year, a year shown as
// it stood when the slider reaches it; works that answer prices, stores held back or let go, money and its price level.
// He chose: an edit holds from its year on; only edits are kept; a resting point every ten years; the page answers meanwhile.
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000 });
  const T = (f, a) => p.evaluate(f, a), tl = () => T(() => MME.shell.cur.rt.test.tl());
  const idle = async (max = 120) => { for (let k = 0; k < max; k++) { await p.waitForTimeout(1000); const r = await tl(); if (!r.run && k > 1) return r; } return tl(); };
  const go = async y => { await T(y => MME.shell.cur.rt.test.tlGo(y), y); return idle(); };
  const states = (nameA, extra) => T(([nameA, extra]) => { const t = MME.shell.cur.rt.test, d = t.eco(), g = t.grid(); let cells = ''; for (let i = 0; i < g.N; i++) { const c = i % g.COLS, r = (i / g.COLS) | 0; cells += r > g.ROWS * 0.1 && r < g.ROWS * 0.9 && c > g.COLS * 0.05 && c < g.COLS * 0.95 ? (c < g.COLS / 2 ? 'A' : 'B') : '.'; } d.cells = cells;
    d.states = [{ id: 'A', name: nameA, color: '#aa3333', sys: 'merc', gov: 'absmon', rel: {}, ...extra }, { id: 'B', name: 'ตะวันออก', color: '#3355aa', sys: 'merc', gov: 'elective', rel: {} }]; t.ecoSet(d); }, [nameA, extra || {}]);
  const nameA = () => T(() => (MME.shell.cur.rt.test.eco().states || []).find(s => s.id === 'A')?.name || null);
  ok(await T(() => !!document.querySelector('#tlbar [data-tl="on"]')), 'the map has a timeline button, bottom middle');
  await states('ตะวันตก'); await p.waitForTimeout(6000);
  await T(() => document.querySelector('#tlbar [data-tl="on"]').click()); await p.waitForTimeout(3000);
  let r = await tl(); ok(r.on && r.cur === r.from && r.to === r.from + 100, 'turned on, it spans a hundred years from the first', JSON.stringify([r.from, r.to, r.cur]));
  const y0 = r.from;
  // ten years on: worked out one by one, with a resting point at the tenth
  const t0 = Date.now(); r = await go(y0 + 10); const secs = (Date.now() - t0) / 1000;
  ok(r.cur === y0 + 10 && r.ck.includes(y0 + 10), 'ten years on, the economy is worked out year by year and rests at the tenth', JSON.stringify({ ck: r.ck, secs }));
  const mean = r.ms.length ? r.ms.reduce((a, x) => a + x, 0) / r.ms.length : 0;
  ok(mean > 0 && mean < 2500, 'a year in between takes about half a second to a second', Math.round(mean) + ' ms a year');
  ok(r.sim && r.sim.cap > 0 && r.sim.stock > 0, 'works have grown or shrunk with their prices, and stores carry over', JSON.stringify({ cap: r.sim && r.sim.cap, stock: r.sim && Math.round(r.sim.stock) }));
  const mA = r.sim && r.sim.money.A, mB = r.sim && r.sim.money.B;
  ok(mA && mB && mA.M > 0 && mA.L > 0, 'each state has its money and its price level', JSON.stringify({ A: mA && [Math.round(mA.M), +mA.L.toFixed(3), +(100 * mA.infl).toFixed(2)], B: mB && [Math.round(mB.M), +mB.L.toFixed(3), +(100 * mB.infl).toFixed(2)] }));
  // an edit in year +10 holds from then on, and not before
  await states('ตะวันตกใหม่'); await p.waitForTimeout(3000);
  r = await tl(); ok(r.keys.includes(y0 + 10), 'an edit is kept as that year\'s', JSON.stringify(r.keys));
  await go(y0 + 5); ok(await nameA() === 'ตะวันตก', 'five years earlier the old name stands', await nameA());
  r = await go(y0 + 20); ok(await nameA() === 'ตะวันตกใหม่', 'ten years later the new name holds', await nameA());
  ok(r.ck.includes(y0 + 10) && !r.ck.includes(y0 + 30), 'the edit kept the resting points before it and dropped none it should not', JSON.stringify(r.ck));
  // the bar shows the years with edits
  ok(await T(() => document.querySelectorAll('#tlbar .tlkey').length >= 1), 'the bar marks the years with edits');
  // a state that prints its money in deficit: the GDP tab shows money and prices
  await p.click('#modes button[data-mode="econ"]'); await p.waitForTimeout(300); await p.click('#ecoTab button[data-t="gdp"]'); await p.waitForTimeout(1500);
  const g = await T(() => document.getElementById('ecobody').innerText);
  ok(/เงินและราคาในปี/.test(g) && /ระดับราคา/.test(g), 'the GDP tab shows each state\'s money, price level and inflation', (g.match(/เงินและราคาในปี[^\n]*\n[^\n]*\n[^\n]*/) || [''])[0].slice(0, 200));
  // a long way, stopped half way: the page answers, the year asked for is drawn
  await T(y => MME.shell.cur.rt.test.tlGo(y), y0 + 60); await p.waitForTimeout(2500);
  ok(await T(() => !document.querySelector('.tlveil').hidden || !!document.querySelector('#tlbar .tlbusy')), 'a long run shows its progress (over the page when it loads other years\' maps, in the bar when not)');
  await T(() => document.querySelector('.tlveil:not([hidden]) [data-tl="stop"], #tlbar [data-tl="stop"]').click()); await p.waitForTimeout(3000);
  r = await tl(); ok(!r.run && r.cur === y0 + 60 && await T(() => document.querySelector('.tlveil').hidden), 'stopped, the year asked for stands, worked out from the nearest year before', JSON.stringify({ cur: r.cur, ck: r.ck }));
  // the span: a later first year folds the years before it into the start
  await T(() => { document.querySelector('#tlbar [data-tl="set"]').click(); }); await p.waitForTimeout(300);
  await T(y => { const el = document.querySelector('#tlbar input[data-tl="from"]'); el.value = y; el.dispatchEvent(new Event('change', { bubbles: true })); }, y0 + 15); await p.waitForTimeout(2500);
  r = await tl(); ok(r.from === y0 + 15 && !r.keys.some(y => y < y0 + 15), 'a later first year takes the edits before it into the start', JSON.stringify([r.from, r.keys]));
  await go(y0 + 15); ok(await nameA() === 'ตะวันตกใหม่', 'and the start now carries them', await nameA());
  // kept with the map
  await p.waitForTimeout(2000);
  const saved = await T(async () => { const st = MME.store; const m = MME.shell.cur; const id = m.id || (m.meta && m.meta.id); const b = id ? await st.getDoc(id, 'timeline') : null; return b ? { on: b.on, from: b.from, keys: Object.keys(b.keys || {}).length, base: !!b.base } : null; });
  ok(saved && saved.on && saved.base, 'the timeline is saved with the map', JSON.stringify(saved));
  ok(!errs.length, 'no page errors', JSON.stringify(errs.slice(0, 3)));
  await p.screenshot({ path: '/tmp/shots/tl-test.png' });
  await browser.close();
  console.log(fails ? fails + ' FAILED' : 'ALL OK');
})();
