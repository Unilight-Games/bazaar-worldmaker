// v0.26.0: peoples the owner makes (painted, mixed, carried by the years), schooling (the community's and the state's), and
// communities that better themselves while the years run
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000 });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  const tl = () => T(() => MME.shell.cur.rt.test.tl());
  const idle = async (max = 400) => { for (let k = 0; k < max; k++) { await sl(800); const r = await tl(); if (!r.run && k > 1) return r; } return tl(); };
  // two states; nothing else yet
  await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(), g = t.grid(); let cells = '';
    for (let i = 0; i < g.N; i++) { const c = i % g.COLS, r = (i / g.COLS) | 0; cells += r > g.ROWS * 0.05 && r < g.ROWS * 0.95 && c > g.COLS * 0.03 && c < g.COLS * 0.97 ? (c < g.COLS / 2 ? 'A' : 'B') : '.'; }
    d.cells = cells; d.states = [{ id: 'A', name: 'ตะวันตก', color: '#aa3333', sys: 'merc', gov: 'absmon', rel: {} }, { id: 'B', name: 'ตะวันออก', color: '#3355aa', sys: 'merc', gov: 'absmon', rel: {} }]; t.ecoSet(d); }); await settle();
  const all0 = await T(() => MME.shell.cur.rt.test.dynAll()), ids = all0.map(x => x.id);
  ok(all0.length > 30, 'a map with communities', all0.length);
  const k0 = await T(id => MME.shell.cur.rt.test.kin(id), ids[0]); ok(k0 && !Object.keys(k0).length, 'no people made: no town has one');
  const gdp0 = await T(() => MME.shell.cur.rt.test.econ().gdp || 0);
  // two peoples: big eaters in the west, small breeders in the east, enemies who cannot have children together
  await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(), g = t.grid(); const w = [], e = [];
    for (let i = 0; i < g.N; i++) (i % g.COLS < g.COLS / 2 ? w : e).push(i);
    d.kin = [{ id: 'kbig', name: 'ร่างใหญ่', col: '#aa7733', size: 2.5, life: 1.5, birth: 0.6, work: { mine: 2, smith: 1 }, rel: { ksml: -1 }, nomix: ['ksml'], dom: 1 },
      { id: 'ksml', name: 'ตัวเล็ก', col: '#33aa77', size: 0.6, life: 0.8, birth: 1.4, breed: 1.5, work: { farm: 1 }, rel: { kbig: -1 }, nomix: ['kbig'], dom: 2 }];
    d.kinc = { kbig: w, ksml: e }; t.ecoSet(d); }); await settle();
  const mixes = await T(ids => ids.map(id => [id, MME.shell.cur.rt.test.kin(id)]), ids);
  const west = mixes.filter(([, m]) => m.kbig === 1).map(x => x[0]), east = mixes.filter(([, m]) => m.ksml === 1).map(x => x[0]), seam = mixes.filter(([, m]) => m.kbig > 0 && m.ksml > 0).map(x => x[0]);
  ok(west.length > 5 && east.length > 5, 'each town takes the people painted where it stands', JSON.stringify({ w: west.length, e: east.length }));
  ok(seam.length >= 1, 'towns on the seam hold both', seam.length);
  const fW = await T(id => MME.shell.cur.rt.test.kinFood(id), west[0]), fE = await T(id => MME.shell.cur.rt.test.kinFood(id), east[0]);
  ok(fW.g > 1.8 && fE.g < 0.8, 'big bodies eat more, small ones less', JSON.stringify({ fW, fE }));
  ok(await T(id => MME.shell.cur.rt.test.kinWork(id, 'ore'), west[0]) === 1.5 && await T(id => MME.shell.cur.rt.test.kinWork(id, 'grain'), east[0]) === 1.25, 'the work a people is good at yields more');
  const dW = await T(id => MME.shell.cur.rt.test.dyn(id), west[0]), dE = await T(id => MME.shell.cur.rt.test.dyn(id), east[0]);
  ok(dE.birth > dW.birth * 1.6, 'the small breeders are born faster', JSON.stringify({ w: dW.birth, e: dE.birth }));
  ok(dW.life > dE.life, 'the big ones live longer', JSON.stringify({ w: dW.life, e: dE.life }));
  if (seam.length) { const ds = await T(id => MME.shell.cur.rt.test.dyn(id), seam[0]); ok(ds.uParts.some(u => /ความเกลียดชัง/.test(u[0])), 'enemies in one town make it restless', JSON.stringify(ds.uParts)); }
  // a people that cannot stand the heat
  await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(); d.kin[0].th = 5; t.ecoSet(d); }); await settle();
  const fit = await T(id => MME.shell.cur.rt.test.kinFit('kbig', id), west[0]);
  ok(fit && fit.f < 0 && fit.why.some(w => /ร้อน/.test(w[0])), 'a people where it is too hot lives worse', JSON.stringify(fit));
  await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(); d.kin[0].th = 32; t.ecoSet(d); }); await settle();
  // the tab, the map mode, the form
  await p.click('#modes button[data-mode="econ"]'); await sl(300); await p.click('#ecoTab button[data-t="kin"]'); await sl(800);
  ok(await T(() => document.querySelectorAll('#ecobody details[data-kid]').length === 2 && !!document.querySelector('#ecobody [data-kn="ksml"]')), 'the tab lists the peoples with their relations');
  await T(() => document.querySelector('#ecobody [data-kl="new"]').click()); await sl(800);
  ok(await T(() => MME.shell.cur.rt.test.eco().kin.length === 3), 'a people can be added');
  await T(() => { const d = [...document.querySelectorAll('#ecobody details[data-kid]')].pop(); d.querySelector('[data-kl="del"]').click(); }); await sl(800);
  ok(await T(() => MME.shell.cur.rt.test.eco().kin.length === 2), 'and taken away');
  await T(() => { document.querySelector('#mapModes [data-mmopen]') && !document.querySelector('#mapModes .mmpop') && document.querySelector('#mapModes [data-mmopen]').click(); }); await sl(200); ok(await T(() => !!document.querySelector('#mapModes [data-mm="kin"]')), 'the map modes have the peoples'); await T(() => document.querySelector('#mapModes [data-mmopen]').click());
  await p.screenshot({ path: 'test/shots/t91-kin.png' });
  // schooling: an academy and a state policy
  const aId = west[1] || west[0];
  const lit0 = (await T(id => MME.shell.cur.rt.test.dyn(id), aId)).lit, h0 = await T(id => MME.shell.cur.rt.test.dyn(id).hs, aId);
  await T(id => { const t = MME.shell.cur.rt.test, d = t.eco(); d.edu = { [id]: ['academy', 'guild'] }; d.states[0].edu = 'public'; t.ecoSet(d); }, aId); await settle();
  const e1 = await T(id => MME.shell.cur.rt.test.edu(id), aId), d1 = await T(id => MME.shell.cur.rt.test.dyn(id), aId);
  ok(e1.inst.includes('academy') && e1.pol === 'public' && e1.cost > 0.04, 'schools and the policy add up, with their upkeep', JSON.stringify(e1));
  ok(d1.lit > lit0 + 20 && d1.lParts.some(x => /สถาบันวิชาการ/.test(x[0])), 'more people read', JSON.stringify({ lit0, lit: d1.lit }));
  console.log('     states:', JSON.stringify(await T(() => MME.shell.cur.rt.test.dynSt())));
  ok(d1.hs > h0 + 5, 'doctors make it healthier', JSON.stringify({ h0, h: d1.hs }));
  // the years: peoples move and breed, schools speed knowledge, communities build
  await T(() => document.querySelector('#tlbar [data-tl="on"]').click()); await sl(2500);
  const y0 = (await tl()).from; await T(y => MME.shell.cur.rt.test.tlGo(y), y0 + 25); const r = await idle();
  ok(r.cur === y0 + 25, 'twenty-five years worked out', r.cur);
  const D = await T(() => MME.shell.cur.rt.test.dynCar());
  ok(D && D.kin && Object.keys(D.kin).length > 20, 'the years carry each town\'s peoples', D && D.kin && Object.keys(D.kin).length);
  const moved = Object.values(D.kin || {}).filter(m => Object.keys(m).length > 1).length; ok(moved >= seam.length, 'people who moved took their people with them', JSON.stringify({ seam: seam.length, moved }));
  const stE = await T(() => MME.shell.cur.rt.test.dynSt()), lA = stE.find(o => o.id === 'A').lit, lB = stE.find(o => o.id === 'B').lit;
  ok(D.kn.A / lA > D.kn.B / lB, 'the scholars make the schooled state learn more for each reader', JSON.stringify({ kn: D.kn, lA, lB }));
  const nb = Object.values(D.bt || {}).reduce((a, L) => a + L.length, 0), np = Object.keys(D.pj || {}).length;
  ok(nb + np > 10, 'communities chose works and built them', JSON.stringify({ built: nb, now: np, kinds: [...new Set(Object.values(D.bt || {}).flat())] }));
  ok(Object.keys(D.qd || {}).length > 5, 'and buy more of the goods that make life better', Object.keys(D.qd || {}).length);
  const one = Object.keys(D.pj || {})[0] || Object.keys(D.bt || {})[0], g1 = await T(id => MME.shell.cur.rt.test.grow(id), one);
  ok(g1 && (g1.now || g1.built.length), 'a community knows what it is building', JSON.stringify(g1));
  // the owner stops a work
  const k1 = g1.now ? g1.now.k : g1.built[0];
  await T(([id, k]) => { const t = MME.shell.cur.rt.test, d = t.eco(); d.grow = { ban: { [id]: [k] } }; t.ecoSet(d); }, [one, k1]); await sl(3000); await idle();
  const g2 = await T(id => MME.shell.cur.rt.test.grow(id), one);
  ok(!(g2.now && g2.now.k === k1) && !g2.built.includes(k1), 'a work the owner stops is gone', JSON.stringify(g2));
  await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(); d.grow = { off: 1 }; t.ecoSet(d); }); await sl(3000); await idle();
  const g3 = await T(id => MME.shell.cur.rt.test.grow(id), one);
  ok(!g3.now && g3.qd === 0, 'off for the map, nothing new is built or bought', JSON.stringify(g3));
  await p.click('#modes button[data-mode="city"]').catch(() => {}); await sl(300); await T(id => MME.shell.cur.rt.test.pickCity(id), aId); await sl(1200);
  console.log('     form:', await T(() => { const b = document.getElementById('cfKin'); return b ? (b.hidden ? 'hidden ' : '') + b.textContent.slice(0, 200) : 'none'; }), await T(() => MME.shell.cur.rt.test.selected ? MME.shell.cur.rt.test.selected() : '?'));
  ok(await T(() => { const b = document.getElementById('cfKin'); return !!b && !b.hidden && /ร่างใหญ่|ตัวเล็ก/.test(b.textContent); }), 'the community form shows its peoples');
  await p.screenshot({ path: 'test/shots/t91-card.png' });
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
  await browser.close(); console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
