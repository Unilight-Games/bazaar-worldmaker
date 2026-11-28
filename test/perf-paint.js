// v0.23.0: how smooth a brush stroke is in every mode that paints (the owner felt a small stutter in some, 28 Nov 2026).
// A stroke of 90 pointer moves 8 ms apart across the map, with the processor slowed four times, as on a modest laptop. For each
// mode: the longest frame, the 95th percentile, and how many frames ran over 50 ms. node test/perf-paint.js [throttle]
const open = require('./_open');
const THR = +(process.argv[2] || 4);
(async () => {
  const { browser, ctx, p, errs } = await open();
  const T = (f, a) => p.evaluate(f, a);
  await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(), g = t.grid(); let cells = ''; for (let i = 0; i < g.N; i++) { const c = i % g.COLS, r = (i / g.COLS) | 0; cells += r > g.ROWS * 0.1 && r < g.ROWS * 0.9 && c > g.COLS * 0.05 && c < g.COLS * 0.95 ? (c < g.COLS / 2 ? 'A' : 'B') : '.'; } d.cells = cells;
    d.states = [{ id: 'A', name: 'ตะวันตก', color: '#aa3333', sys: 'merc', rel: {} }, { id: 'B', name: 'ตะวันออก', color: '#3355aa', sys: 'merc', rel: {} }]; t.ecoSet(d); });
  await p.waitForTimeout(5000);
  const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: THR });
  const box = await p.evaluate(() => { const r = document.getElementById('map').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
  const stroke = async (label, opts = {}) => {
    await p.waitForTimeout(800);
    await T(() => { window.__fr = []; window.__on = true; const loop = t => { if (!window.__on) return; window.__fr.push(t); requestAnimationFrame(loop); }; requestAnimationFrame(loop); });
    const x0 = box.x + box.w * 0.3, y0 = box.y + box.h * 0.35, x1 = box.x + box.w * 0.6, y1 = box.y + box.h * 0.65;
    if (opts.shift) await p.keyboard.down('Shift');
    await p.mouse.move(x0, y0); await p.mouse.down(opts.middle ? { button: 'middle' } : {});
    const t0 = Date.now();
    for (let k = 1; k <= 90; k++) { const f = k / 90; await p.mouse.move(x0 + (x1 - x0) * f + 30 * Math.sin(f * 12), y0 + (y1 - y0) * f); await p.waitForTimeout(8); }
    await p.mouse.up(opts.middle ? { button: 'middle' } : {}); if (opts.shift) await p.keyboard.up('Shift');
    const ms = Date.now() - t0; await p.waitForTimeout(1200);
    const fr = await T(() => { window.__on = false; const f = window.__fr, d = []; for (let i = 1; i < f.length; i++) d.push(f[i] - f[i - 1]); return d; });
    const s = fr.slice().sort((a, b) => a - b), p95 = s[Math.floor(s.length * 0.95)] || 0, max = s[s.length - 1] || 0, over = fr.filter(x => x > 50).length;
    console.log(label.padEnd(26), 'stroke', String(ms).padStart(5), 'ms | frames', String(fr.length).padStart(4), '| p95', p95.toFixed(0).padStart(4), '| max', max.toFixed(0).padStart(5), '| >50ms', over);
    await p.keyboard.press('Control+z'); await p.waitForTimeout(400);
  };
  const mode = async m => { await p.click(`#modes button[data-mode="${m}"]`); await p.waitForTimeout(500); };
  await mode('view'); await stroke('pan (middle button)', { middle: true }); await stroke('view: drag a city');
  await mode('terrain'); await p.click('#pal button:nth-child(12)'); await stroke('terrain');
  await p.click('#featPal .sw'); await stroke('feature');
  await mode('climate'); await p.click('#clTool button[data-t="up"]'); await stroke('climate up');
  await mode('econ'); await p.click('#ecoTab button[data-t="states"]'); await p.waitForTimeout(500); await p.click('#ecoPaintSeg button[data-p="B"]'); await stroke('states');
  await p.click('#ecoTab button[data-t="cul"]'); await p.waitForTimeout(500); await T(() => document.querySelector('[data-bl="states"]').click()); await p.waitForTimeout(1500); await T(() => document.querySelector('[data-bl="pick"]').click()); await stroke('culture');
  await p.click('#ecoTab button[data-t="adm"]'); await p.waitForTimeout(500); await T(() => document.querySelector('[data-aa="build"]').click()); await p.waitForTimeout(1500);
  await T(() => { const b = document.querySelector('#admLv button[data-lv="0"]'); b.click(); }); await p.waitForTimeout(300); await T(() => document.querySelector('.admtree a').click()); await p.waitForTimeout(300);
  await stroke('admin (shift drag)', { shift: true });
  await mode('info'); await p.click('#ifTool button[data-t="zone"]'); await p.waitForTimeout(400); await p.click('[data-sz="new"]').catch(() => {});
  await p.waitForTimeout(400); await p.click('[data-sz="pick"]').catch(() => {}); await stroke('zones');
  console.log('page errors:', errs.length ? errs.slice(0, 3) : 'none');
  await browser.close();
})();
