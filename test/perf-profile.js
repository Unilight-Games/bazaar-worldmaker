// v0.23.0: where the time of a stroke goes: a CPU profile of one stroke, the functions that took the most of it by their own time.
// node test/perf-profile.js <view|states|terrain|culture|admin>
const open = require('./_open');
const which = process.argv[2] || 'view';
(async () => {
  const { browser, ctx, p } = await open();
  const T = (f, a) => p.evaluate(f, a);
  await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(), g = t.grid(); let cells = ''; for (let i = 0; i < g.N; i++) { const c = i % g.COLS, r = (i / g.COLS) | 0; cells += r > g.ROWS * 0.1 && r < g.ROWS * 0.9 && c > g.COLS * 0.05 && c < g.COLS * 0.95 ? (c < g.COLS / 2 ? 'A' : 'B') : '.'; } d.cells = cells;
    d.states = [{ id: 'A', name: 'ตะวันตก', color: '#aa3333', sys: 'merc', rel: {} }, { id: 'B', name: 'ตะวันออก', color: '#3355aa', sys: 'merc', rel: {} }]; t.ecoSet(d); });
  await p.waitForTimeout(5000);
  const mode = async m => { await p.click(`#modes button[data-mode="${m}"]`); await p.waitForTimeout(500); };
  if (which === 'terrain') { await mode('terrain'); await p.click('#pal button:nth-child(12)'); }
  if (which === 'states') { await mode('econ'); await p.click('#ecoTab button[data-t="states"]'); await p.waitForTimeout(500); await p.click('#ecoPaintSeg button[data-p="B"]'); }
  if (which === 'culture') { await mode('econ'); await p.click('#ecoTab button[data-t="cul"]'); await p.waitForTimeout(500); await T(() => document.querySelector('[data-bl="states"]').click()); await p.waitForTimeout(1500); await T(() => document.querySelector('[data-bl="pick"]').click()); }
  await p.waitForTimeout(+(process.argv[3] || 1500));
  const box = await T(() => { const r = document.getElementById('map').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
  const cdp = await ctx.newCDPSession(p); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 }); await cdp.send('Profiler.start');
  const x0 = box.x + box.w * 0.3, y0 = box.y + box.h * 0.35, x1 = box.x + box.w * 0.6, y1 = box.y + box.h * 0.65; const t0 = Date.now();
  if (which === 'idle') await p.waitForTimeout(6000); else if (which === 'econ') { await T(() => MME.shell.cur.rt.recalc()); await p.waitForTimeout(4000); } else { await p.mouse.move(x0, y0); await p.mouse.down();
  for (let k = 1; k <= 60; k++) { const f = k / 60; await p.mouse.move(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f); await p.waitForTimeout(8); }
  await p.mouse.up(); } await p.waitForTimeout(800); const ms = Date.now() - t0;
  const { profile } = await cdp.send('Profiler.stop');
  const self = new Map(), byId = new Map(profile.nodes.map(n => [n.id, n])), dt = profile.timeDeltas; const cnt = new Map();
  for (const s of profile.samples) cnt.set(s, (cnt.get(s) || 0) + 1);
  let total = 0; for (const [id, c] of cnt) { const n = byId.get(id), f = n.callFrame, k = (f.functionName || '(anon)') + ' ' + (f.url.split('/').pop() || '') + ':' + (f.lineNumber + 1); self.set(k, (self.get(k) || 0) + c); total += c; }
  console.log(which, 'stroke', ms, 'ms; samples', total);
  for (const [k, c] of [...self].sort((a, b) => b[1] - a[1]).slice(0, 22)) console.log(String((100 * c / total).toFixed(1)).padStart(5) + '%', k);
  await browser.close();
})();
