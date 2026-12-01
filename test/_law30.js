// runs a test map thirty years with every state under one labour law (and optionally one age), and prints the world at years 5 and 30
const open = require('./_open');
(async () => {
  const OFF = JSON.parse(process.env.OFF || '[]'), KIND = process.env.KIND || 'harsh', LAW = JSON.parse(process.env.LAW || '{}'), ERA = process.env.ERA || '', Y = +(process.env.YEARS || 30);
  const { browser, p, errs } = await open(KIND === 'gres' ? { w: 1400, h: 900 } : { w: 1400, h: 900, testmap: KIND });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  const tl = () => T(() => MME.shell.cur.rt.test.tl());
  const idle = async (max = 2400) => { for (let k = 0; k < max; k++) { await sl(700); const r = await tl(); if (!r.run && k > 1) return r; } return tl(); };
  await sl(KIND === 'gres' ? 9000 : 5000); if (OFF.length) { await T(o => MME.shell.cur.rt.test.hookOff(o), OFF); await settle(); }
  await T(([L, e]) => { const t = MME.shell.cur.rt.test, d = t.eco(); d.states.forEach(s => { if (Object.keys(L).length) s.law = L; else delete s.law; if (e) s.era = e; }); t.ecoSet(d); }, [LAW, ERA]); await settle();
  await T(() => { const b = document.querySelector('#tlbar [data-tl="on"]'); if (b) b.click(); }); await sl(2500);
  const y0 = (await tl()).from, snap = async () => { const st = await T(() => MME.shell.cur.rt.test.stEcon()); let made = 0, dig = 0; for (const v of Object.values(st)) { made += v.made || 0; } return { made: +made.toFixed(2) }; };
  const out = { KIND, LAW, ERA, at: {} };
  for (const y of [5, Y]) { await T(y => MME.shell.cur.rt.test.tlGo(y), y0 + y); await idle(); const s = await snap(), hs = await T(() => MME.shell.cur.rt.test.dynHist()), w = hs[hs.length - 1][1];
    const D = await T(() => MME.shell.cur.rt.test.dynCar()), pm = Object.values(D && D.pm || {}); out.at[y] = { ...s, pmMax: +Math.max(...pm).toFixed(2), pmMin: +Math.min(...pm).toFixed(2), emptied: pm.filter(v => v <= 0.2).length, p: Math.round(w.p), hs: +w.hs.toFixed(1), lit: +w.lit.toFixed(1), u: +w.u.toFixed(1), life: +w.life.toFixed(1), g: +w.g.toFixed(2), fam: w.fam, rv: w.rv }; }
  out.errs = errs.length; console.log(JSON.stringify(out));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
