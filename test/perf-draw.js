// v0.23.0: what one redraw of the map costs in each view (60 redraws in a row, the mean and the worst), no input at all.
const open = require('./_open');
(async () => {
  const { browser, p } = await open();
  const T = (f, a) => p.evaluate(f, a);
  await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(), g = t.grid(); let cells = ''; for (let i = 0; i < g.N; i++) { const c = i % g.COLS, r = (i / g.COLS) | 0; cells += r > g.ROWS * 0.1 && r < g.ROWS * 0.9 && c > g.COLS * 0.05 && c < g.COLS * 0.95 ? (c < g.COLS / 2 ? 'A' : 'B') : '.'; } d.cells = cells;
    d.states = [{ id: 'A', name: 'ตะวันตก', color: '#aa3333', sys: 'merc', rel: {} }, { id: 'B', name: 'ตะวันออก', color: '#3355aa', sys: 'merc', rel: {} }]; t.ecoSet(d); });
  await p.waitForTimeout(12000);
  const meas = async label => { await p.waitForTimeout(600); const r = await T(() => new Promise(res => { window.MME_PROF = {}; const rt = MME.shell.cur.rt, out = []; let last = 0, k = 0; const f = t => { if (last) out.push(t - last); last = t; rt.requestDraw(); if (++k < 62) requestAnimationFrame(f); else res(out); }; requestAnimationFrame(f); }));
    const s = r.slice(2).sort((a, b) => a - b); const P = await T(() => { const P = window.MME_PROF; delete P.__t; window.MME_PROF = null; return P; }); console.log(label.padEnd(22), 'mean', (s.reduce((a, b) => a + b, 0) / s.length).toFixed(1).padStart(6), 'ms | worst', s[s.length - 1].toFixed(1), '|', Object.entries(P).map(([k, v]) => k + ' ' + (v / 61).toFixed(1)).join(' ')); };
  const mode = async m => { await p.click(`#modes button[data-mode="${m}"]`); await p.waitForTimeout(500); };
  await mode('view'); await meas('view'); await p.click('#zin'); await p.click('#zin'); await meas('view zoomed in'); await p.click('#zfit');
  await mode('terrain'); await meas('terrain');
  await mode('climate'); await meas('climate');
  await mode('econ'); await p.click('#ecoTab button[data-t="states"]'); await meas('econ states');
  await p.click('#ecoTab button[data-t="cul"]'); await T(() => document.querySelector('[data-bl="states"]').click()); await meas('econ culture');
  await p.click('#ecoTab button[data-t="adm"]'); await T(() => document.querySelector('[data-aa="build"]').click()); await p.waitForTimeout(800); await meas('econ adm');
  await mode('trade'); await meas('trade');
  await browser.close();
})();
