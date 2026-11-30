// the map's births, deaths and growth over fifty years, for setting the rates
const open = require('./_open');
(async () => {
  const { browser, p } = await open({ w: 1400, h: 900, testmap: !process.env.GRES });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const tl = () => T(() => MME.shell.cur.rt.test.tl()), idle = async () => { for (let k = 0; k < 900; k++) { await sl(800); const r = await tl(); if (!r.run && k > 1) return r; } };
  await sl(5000); if (process.env.TUNE) { await T(tu => { const t = MME.shell.cur.rt.test, d = t.eco(); d.tune = Object.assign({}, d.tune || {}, JSON.parse(tu)); t.ecoSet(d); }, process.env.TUNE); await sl(8000); }
  await T(() => { const b = document.querySelector('#tlbar [data-tl="on"]'); if (b) b.click(); }); await sl(2500);
  const y0 = (await tl()).from; await T(y => MME.shell.cur.rt.test.tlGo(y), y0 + (+process.env.YEARS || 50)); await idle();
  const H = await T(() => MME.shell.cur.rt.test.dynHist());
  const pick = H.filter((e, i) => i % 10 === 0 || i === H.length - 1).map(([y, w]) => [y, Math.round(w.p), +(w.b || 0).toFixed(1), +(w.d || 0).toFixed(1), +w.g.toFixed(1), +(w.kd || 0).toFixed(1), +w.life.toFixed(1), w.fam, w.pl]);
  console.log('year people birth death growth kidDeath life famine plague'); for (const r of pick) console.log(r.join(' '));
  const a = H[1][1].p, z = H[H.length - 1][1].p; console.log('growth over the run per year %', (100 * (Math.pow(z / a, 1 / (H.length - 2)) - 1)).toFixed(3));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
