// runs a map 30 years with one state set to an age, and prints what came of each state
const open = require('./_open');
(async () => {
  const KIND = process.env.KIND || 'harsh', ERA = process.env.ERA || 'med', ERN = process.env.ERN || '', Y = +(process.env.YEARS || 30);
  const { browser, p, errs } = await open(KIND === 'gres' ? { w: 1400, h: 900 } : { w: 1400, h: 900, testmap: KIND });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  const tl = () => T(() => MME.shell.cur.rt.test.tl());
  const idle = async (max = 600) => { for (let k = 0; k < max; k++) { await sl(800); const r = await tl(); if (!r.run && k > 1) return r; } return tl(); };
  await sl(5000);
  await T(([e, n]) => { const t = MME.shell.cur.rt.test, d = t.eco(), s = d.states[0]; if (!s) return; if (e === 'med') delete s.era; else s.era = e; if (n) s.ern = n; else delete s.ern; t.ecoSet(d); }, [ERA, ERN]); await settle();
  const st0 = await T(() => MME.shell.cur.rt.test.stEcon());
  await T(() => { const b = document.querySelector('#tlbar [data-tl="on"]'); if (b) b.click(); }); await sl(2500);
  const y0 = (await tl()).from; await T(y => MME.shell.cur.rt.test.tlGo(y), y0 + Y); const r = await idle();
  const D = await T(() => MME.shell.cur.rt.test.dynCar()), st1 = await T(() => MME.shell.cur.rt.test.stEcon()), E = await T(() => MME.shell.cur.rt.test.era());
  const stOf = new Map(E.map(x => [x.id, x.st])), pmBy = {}; for (const [id, v] of Object.entries(D.pm || {})) { const s = stOf.get(id) || '-'; (pmBy[s] = pmBy[s] || []).push(v); }
  const hs = await T(() => MME.shell.cur.rt.test.dynHist());
  const out = { KIND, ERA, ERN, year: r.cur, states: {} };
  for (const s of Object.keys(st1)) { const a = st0[s] || {}, b = st1[s]; const pm = pmBy[s] || [1];
    out.states[s] = { p0: Math.round(a.people), p1: Math.round(b.people), grow: +(b.people / Math.max(1, a.people)).toFixed(2), pmMax: +Math.max(...pm).toFixed(2), emptied: pm.filter(v => v <= 0.2).length,
      made0: +(a.made || 0).toFixed(2), made1: +b.made.toFixed(2), price1: b.madePrice && +b.madePrice.toFixed(2), have1: +b.have.toFixed(1), spent1: +b.spent.toFixed(1), food1: b.food && +b.food.toFixed(2), fuel1: b.fuel && +b.fuel.toFixed(2) }; }
  out.world = hs.filter((h, i) => i % 10 === 0 || i === hs.length - 1).map(([y, w]) => [y, Math.round(w.p), +w.g.toFixed(1)]);
  out.errs = errs.length;
  console.log(JSON.stringify(out));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
