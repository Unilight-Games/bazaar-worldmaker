// v0.47.0: a closed map lets go. Until v0.46.2 every map opened stayed in memory after it was closed, whole: the timeline's
// veil was hung on the page's body and never taken down, four click listeners and one resize listener sat on the document
// and the window, a timer kept ticking, and window.__ed held the last map. Six openings of the system test map left 69 MB of
// script memory and 13,400 nodes where one leaves 22 MB and 3,600; the listeners of maps long closed still answered every click.
// Here: the test map opened and closed four times; after the first closing the page must weigh the same after each later one.
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, ctx, p, errs } = await open({ testmap: true, w: 1536, h: 900 });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const cdp = await ctx.newCDPSession(p); await cdp.send('Performance.enable'); await cdp.send('HeapProfiler.enable');
  const weigh = async () => { for (let k = 0; k < 3; k++) { await cdp.send('HeapProfiler.collectGarbage'); await sl(300); } const m = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x => [x.name, x.value])); return { mb: m.JSHeapUsedSize / 1e6, nodes: m.Nodes, lis: m.JSEventListeners, veils: await T(() => document.querySelectorAll('.tlveil').length), ed: await T(() => window.__ed == null) }; };
  const ready = () => p.waitForFunction(() => MME.shell.cur && MME.shell.cur.rt && MME.shell.cur.rt.state().editable && MME.shell.cur.rt.state().econ, null, { timeout: 180000 });
  const id = await T(() => MME.shell.cur.meta.id); await sl(4000);
  const openW = await weigh(); const W = [];
  for (let k = 1; k <= 4; k++) {
    await T(async () => { await MME.shell.closeMap(''); }); await sl(1500); W.push(await weigh());
    if (k < 4) { await T(id => { MME.shell.openMap(id); }, id); await ready(); await sl(5000); }
  }
  const a = W[0], z = W[3];
  console.log('open: ' + JSON.stringify(openW)); W.forEach((w, i) => console.log('closed ' + (i + 1) + ': ' + JSON.stringify(w)));
  ok(openW.veils === 1, 'an open map has one veil on the page', openW.veils);
  ok(W.every(w => w.veils === 0), 'a closed map takes its veil with it', W.map(w => w.veils).join(' '));
  ok(W.every(w => w.ed), 'and the handles the tests read no longer point at it');
  ok(a.nodes < openW.nodes * 0.6, 'closing the map gives back its nodes', openW.nodes + ' -> ' + a.nodes);
  ok(z.nodes <= a.nodes + 40, 'the page has no more nodes after the fourth closing than after the first', a.nodes + ' ' + z.nodes);
  ok(z.lis <= a.lis + 10, 'nor more listeners', a.lis + ' ' + z.lis);
  ok(z.mb <= a.mb + 4, 'nor more than 4 MB more script memory (a kept map was about 10 MB a time)', a.mb.toFixed(1) + ' ' + z.mb.toFixed(1));
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
  await browser.close(); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
