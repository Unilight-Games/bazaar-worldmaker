// v0.23.0: how long the economy's yearly reckoning blocks the page (it runs a moment after any edit, so a stroke begun just then
// waits for it). Long tasks over 50 ms after a recalculation, on Gresland with two states, and on a random large map.
const open = require('./_open');
(async () => {
  for (const o of [{}, { random: true, size: 'l', seed: 5 }]) {
    const { browser, p } = await open(o);
    await p.evaluate(() => { const t = MME.shell.cur.rt.test, d = t.eco(), g = t.grid(); let cells = ''; for (let i = 0; i < g.N; i++) { const c = i % g.COLS, r = (i / g.COLS) | 0; cells += r > g.ROWS * 0.1 && r < g.ROWS * 0.9 && c > g.COLS * 0.05 && c < g.COLS * 0.95 ? (c < g.COLS / 2 ? 'A' : 'B') : '.'; } d.cells = cells;
      d.states = [{ id: 'A', name: 'ตะวันตก', color: '#aa3333', sys: 'merc', rel: {} }, { id: 'B', name: 'ตะวันออก', color: '#3355aa', sys: 'merc', rel: {} }]; t.ecoSet(d); });
    await p.waitForTimeout(15000);
    const lt = await p.evaluate(() => new Promise(res => { const out = []; const ob = new PerformanceObserver(l => { for (const e of l.getEntries()) out.push(Math.round(e.duration)); }); ob.observe({ type: 'longtask', buffered: false }); MME.shell.cur.rt.recalc(); setTimeout(() => { ob.disconnect(); res(out); }, 9000); }));
    console.log(o.random ? 'random large' : 'Gresland', 'cities', await p.evaluate(() => MME.shell.cur.rt.state().cities), 'long tasks after a recalculation (ms):', JSON.stringify(lt));
    await browser.close();
  }
})();
