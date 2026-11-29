// v0.27.3: what a community's kind does, set right: a camp works one hex more ground than a village and a hamlet one less,
// a fortress by kind counts as carrying the fortress mark (weapons, beasts, the safety ceiling) once, roads by kind
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000 });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  await settle();
  const ids = await T(() => MME.shell.cur.rt.test.cities().filter(c => c.kind === 'village').slice(0, 3).map(c => c.id));
  ok(ids.length === 3, 'three villages to work on', ids.join(','));
  const setKind = async (id, k) => { await T(([id, k]) => { const t = MME.shell.cur.rt.test; t.pickCity(id); const s = document.getElementById('cfKind'); s.value = k; s.dispatchEvent(new Event('change')); }, [id, k]); await sl(200); };
  const reach0 = await T(id => MME.shell.cur.rt.test.gdp().find(r => r.id === id).reach, ids[0]);
  await setKind(ids[0], 'camp'); await setKind(ids[1], 'hamlet'); await setKind(ids[2], 'fort'); await settle();
  const g = await T(ids => { const R = MME.shell.cur.rt.test.gdp(); return ids.map(id => R.find(r => r.id === id).reach); }, ids);
  const ring = await T(() => MME.shell.cur.rt.test.comFx(MME.shell.cur.rt.test.cities().find(c => c.kind === 'village').id).reach);
  ok(ring === 0, 'a village adds no reach', ring);
  const fx = await T(ids => ids.map(id => MME.shell.cur.rt.test.comFx(id)), ids);
  ok(fx[0].reach === 1 && fx[1].reach === -1, 'a camp works one hex more and a hamlet one less', JSON.stringify([fx[0].reach, fx[1].reach]));
  ok(g[0] <= Math.max(reach0 + 1, 6) + 0.01, 'a camp no longer reaches twice as far as a village', JSON.stringify([reach0, g]));
  ok(fx[2].arms === 1.5 && fx[2].well === 2, 'a fortress by kind makes half again the weapons and is safer', JSON.stringify([fx[2].arms, fx[2].well]));
  await T(id => { const t = MME.shell.cur.rt.test, d = t.eco(); d.tr = Object.assign({}, d.tr, { [id]: ['fort'] }); t.ecoSet(d); }, ids[2]); await settle();
  const fx2 = await T(id => MME.shell.cur.rt.test.comFx(id), ids[2]);
  ok(fx2.arms === 1.5 && fx2.well === 2, 'the fortress mark on a fortress does not count twice', JSON.stringify([fx2.arms, fx2.well]));
  await T(id => { const t = MME.shell.cur.rt.test, d = t.eco(); delete d.tr[id]; t.ecoSet(d); }, ids[2]); await settle();
  const cap = await T(id => (MME.shell.cur.rt.test.stat('safety', id) || {}).cap, ids[2]);
  ok(cap === 100, 'a fortress lifts its safety ceiling to 100', cap);
  const w = await T(id => MME.shell.cur.rt.test.wildOf(id), ids[2]); ok(w && w.walled, 'and keeps half the beasts out', JSON.stringify(w && w.walled));
  await T(id => MME.shell.cur.rt.test.pickCity(id), ids[2]); await sl(300);
  const box = await T(() => { const i = document.querySelector('#cfTraits input[data-tr="fort"]'); return i ? [i.checked, i.disabled] : null; });
  ok(box && box[0] && box[1], 'its form shows the fortress mark as given by the kind', JSON.stringify(box));
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
  await browser.close(); console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
