// v0.49.0: the way a state's incomers spread works again (29zzfb MOVE_WAY). On the system test map, the state with the most
// communities is set to each way in turn: clumped, the incomers crowd into fewer towns (the busiest takes a larger share than by
// pull) and its smallest third of towns get fewer; evenly, its largest town takes a smaller share and the smallest third more. Switched off (moveWay), clumped and
// by pull come out nearly the same, as they did from v0.31.2 to v0.48.0.
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ testmap: true, w: 1536, h: 900 });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const ver = () => T(() => MME.shell.cur.rt.test.econ().ver);
  const settle = async () => { let last = -1, same = 0; for (let k = 0; k < 400 && same < 6; k++) { await sl(500); const v = await ver(); if (v === last) same++; else { same = 0; last = v; } } };
  await settle();
  const st = await T(() => { const rows = MME.shell.cur.rt.test.gdp(), n = {}; for (const r of rows) if (r.st) n[r.st] = (n[r.st] || 0) + 1; return Object.entries(n).sort((a, b) => b[1] - a[1])[0]; });
  console.log('   state', st[0], 'with', st[1], 'communities');
  const share = async (mode, off) => {
    const v0 = await ver();
    await T(([s, mode, off]) => { const t = MME.shell.cur.rt.test, d = t.eco(); d.states.find(x => x.id === s).spread = mode; t.hookOff(off ? ['moveWay'] : []); t.ecoSet(d); }, [st[0], mode, off]);
    await p.waitForFunction(v => MME.shell.cur.rt.test.econ().ver !== v, v0, { timeout: 120000 }); await settle();
    return T(s => { const g = MME.shell.cur.rt.test.gdp().filter(r => r.st === s), tin = g.reduce((a, r) => a + r.demo.in, 0), byIn = [...g].sort((a, b) => b.demo.in - a.demo.in), small = [...g].sort((a, b) => a.demo.base - b.demo.base).slice(0, Math.ceil(g.length / 3));
      const big = [...g].sort((a, b) => b.demo.base - a.demo.base)[0];
      return { tin, top: tin > 0 ? byIn[0].demo.in / tin : 0, big: tin > 0 ? big.demo.in / tin : 0, small: tin > 0 ? small.reduce((a, r) => a + r.demo.in, 0) / tin : 0 }; }, st[0]);
  };
  const nat = await share('nat'), clump = await share('clump'), even = await share('even'), clumpOff = await share('clump', true), natOff = await share('nat', true);
  const f = o => `the busiest town ${(100 * o.top).toFixed(1)}%, the largest ${(100 * o.big).toFixed(1)}%, the smallest third ${(100 * o.small).toFixed(1)}%`;
  console.log('   by pull', f(nat), '| clumped', f(clump), '| evenly', f(even), '| switched off: clumped', f(clumpOff), 'by pull', f(natOff));
  ok(nat.tin > 0 && clump.tin > 0 && even.tin > 0, 'people move into the state\'s towns under every way', [nat.tin, clump.tin, even.tin].map(Math.round).join(' / '));
  ok(clump.top > nat.top * 1.2 && clump.small < nat.small, 'clumped: the incomers crowd into fewer towns, the small towns get fewer', f(clump) + ' against ' + f(nat));
  ok(even.big < nat.big && even.small > nat.small * 1.2, 'evenly: the largest town takes less, the smallest third more', f(even) + ' against ' + f(nat));
  ok(Math.abs(clumpOff.top - natOff.top) < Math.abs(clump.top - nat.top), 'switched off, the way set counts for less, as before this version', f(clumpOff) + ' against ' + f(natOff));
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
  await browser.close();
  console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error('TEST FAILED', e.message); process.exit(1); });
