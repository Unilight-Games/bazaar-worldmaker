// v0.46.0: thirty years with the food changes of v0.41–0.46 on, against the same years with them off
const open = require('./_open');
(async () => {
  const KIND = process.env.KIND || 'harsh', Y = +(process.env.YEARS || 30), OFF = (process.env.OFF || '').split(',').filter(Boolean);
  const { browser, p, errs } = await open(KIND === 'gres' ? { w: 1400, h: 900 } : { w: 1400, h: 900, testmap: KIND });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const tl = () => T(() => MME.shell.cur.rt.test.tl());
  const idle = async (max = 900) => { for (let k = 0; k < max; k++) { await sl(800); const r = await tl(); if (!r.run && k > 1) return r; } return tl(); };
  await sl(5000);
  if (OFF.length) { await T(o => MME.shell.cur.rt.test.hookOff(o), OFF); await sl(6000); }
  const w0 = await T(() => MME.shell.cur.rt.test.warmth ? null : null);
  await T(() => { const b = document.querySelector('#tlbar [data-tl="on"]'); if (b) b.click(); }); await sl(2500);
  const y0 = (await tl()).from; await T(y => MME.shell.cur.rt.test.tlGo(y), y0 + Y); const r = await idle();
  const hs = await T(() => MME.shell.cur.rt.test.dynHist());
  const B = await T(() => { const b = MME.shell.cur.rt.test.buy(); return { grain: b.reduce((a, x) => a + x.grain, 0) / b.length, protein: b.reduce((a, x) => a + x.protein, 0) / b.length }; });
  const H = await T(() => { const h = MME.shell.cur.rt.test.health(); return h.c.reduce((a, c) => a + c.s, 0) / h.c.length; });
  const out = { KIND, OFF: OFF.length ? 'off' : 'on', year: r.cur, world: hs.filter((h, i) => i % 10 === 0 || i === hs.length - 1).map(([y, w]) => [y, Math.round(w.p), +w.g.toFixed(1), w.fam, +(w.life || 0).toFixed(1)]), grain: +B.grain.toFixed(3), protein: +B.protein.toFixed(3), health: +H.toFixed(1), errs: errs.length };
  console.log(JSON.stringify(out));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
