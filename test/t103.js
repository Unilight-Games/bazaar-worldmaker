// v0.29.0: fuel and the ways with the cold, herds fleeing the cold, the peoples of the wild, and the movement of people
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000, testmap: true });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  const W = () => T(() => MME.shell.cur.rt.test.warmth());
  const setKin = async cope => { await T(cope => { const t = MME.shell.cur.rt.test, d = t.eco(), g = t.grid(), kc = []; for (let i = 0; i < g.N; i++) kc.push(i); d.kin = [{ id: 'k1', name: 'หนึ่ง', col: '#aa7733', cope }]; d.kinc = { k1: kc }; d.kinm = {}; t.ecoSet(d); }, cope); await settle(); };
  // the cold asks for fuel; the ways with it ask less
  await setKin(['hearth']); const a = await W(); const tot = L => L.towns.reduce((s, x) => s + x.fuel, 0);
  ok(a.towns.some(x => x.cw > 0.3), 'the cold towns need fuel', a.towns.filter(x => x.cw > 0.3).length);
  await setKin(['fur']); const b = await W(); ok(tot(b) < tot(a) * 0.7, 'a people with thick fur needs far less fuel', JSON.stringify({ hearth: Math.round(tot(a)), fur: Math.round(tot(b)) }));
  await setKin(['hiber']); const c = await W(); ok(c.towns.some(x => x.fx.hib > 0.05), 'a people asleep in the winter loses some work', Math.max(...c.towns.map(x => x.fx.hib)).toFixed(2));
  // short of fuel, health falls hard
  await setKin(['hearth']); await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(); d.goods = d.goods || {}; t.ecoSet(d); }); 
  const pens = (await W()).towns.filter(x => x.pen < 0); console.log('     towns short of fuel and sick for it:', pens.length, pens.slice(0, 3).map(x => [x.ratio && x.ratio.toFixed(2), x.pen]));
  ok(pens.every(x => x.pen <= -0.5), 'where fuel falls short in the cold, health falls by it', pens.length);
  // herds: divide the year, take the migrants' way, and the coldest season shows them walking
  await setKin(['migr']);
  await p.click('#modes button[data-mode="climate"]'); await sl(500); await T(() => { const d = document.querySelector('#clseasbox details'); if (d) d.open = true; }); await sl(200);
  await T(() => { const b = document.querySelector('#clseasbox [data-sa="split"]'); if (b) b.click(); }); await sl(4000); await p.click('#modes button[data-mode="view"]'); await sl(500);
  let h = await W(); ok(h.herds > 3, 'the migrants\' way makes herds that go to warmer places', h.herds);
  const S = await T(() => MME.shell.cur.rt.test.surf().seasons); let best = 0; for (const [id] of S) { await T(id => { let n = 0; while (MME.shell.cur.rt.test.surf().seas !== id && n++ < 9) document.getElementById('seasonBtn').click(); }, id); await sl(1200); best = Math.max(best, (await W()).herdsNow); }
  ok(best > 3, 'and in the cold season they are on the road', best);
  // the peoples of the wild
  await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(), g = t.grid(), L = []; for (let i = 0; i < g.N; i += 37) L.push(i); d.kin[0].wild = { d: 2, danger: 4 }; d.kinw = { k1: L }; t.ecoSet(d); }); await settle();
  // v0.41.0: counted per 100 km² (1 to 50), not per hex
  const w = await W(), km = (await p.evaluate(() => MME.shell.cur.rt.test.mapInfo())).km, d100 = w.wildPeople / w.wild / (0.866 * km * km) * 100;
  ok(w.wild > 50 && d100 >= 0.3 && d100 <= 60, 'the wild hexes hold a few people per 100 km²', JSON.stringify({ hexes: w.wild, people: w.wildPeople, per100: +d100.toFixed(2) }));
  const sf = await T(() => MME.shell.cur.rt.test.dynAll().filter(x => x.sf != null)); 
  const raided = await T(() => MME.shell.cur.rt.test.dynAll().map(x => MME.shell.cur.rt.test.dyn(x.id)).filter(x => x && x.sParts && x.sParts.some(p => /ชนเผ่าในป่า/.test(p[0]))).length);
  ok(raided > 5, 'a fierce people of the wild makes the towns near it less safe', raided);
  // the movement of people: the map mode and the card
  const mv = await W(); ok(mv.pairs > 20 && mv.moves > 20 && mv.moves <= 90, 'who moves where is known, and the map keeps the biggest routes', JSON.stringify({ pairs: mv.pairs, moves: mv.moves }));
  const cold = await T(() => MME.shell.cur.rt.test.moveDiag().colder); ok(cold.settled.q < 0.1 * cold.settled.all, 'few move into a town colder and shorter of fuel than the one they leave (v0.31.1)', JSON.stringify(cold));
  ok(mv.whys.length >= 2, 'the routes say why people leave', mv.whys.join(' '));
  await p.click('#mapModes [data-mmopen]'); await sl(300); const has = await T(() => !!document.querySelector('#mapModes [data-mm="move"]')); ok(has, 'the map modes offer the movement of people');
  await p.click('#mapModes [data-mm="move"]'); await sl(1200); ok(await T(() => !!document.querySelector('#mapModes .mvleg')), 'with its key');
  const id = await T(() => MME.shell.cur.rt.test.cityAll()[4].id); await T(id => MME.shell.cur.rt.test.pickCity(id), id); await sl(800);
  ok(await T(() => /การย้ายถิ่น/.test((document.getElementById('cfMove') || {}).textContent || '')), 'the community card tells who comes and goes');
  // the peoples of a town year by year
  const tl = () => T(() => MME.shell.cur.rt.test.tl()), idle = async () => { for (let k = 0; k < 400; k++) { await sl(800); const r = await tl(); if (!r.run && k > 1) return r; } };
  await T(() => { const b = document.querySelector('#tlbar [data-tl="on"]'); if (b) b.click(); }); await sl(2500);
  const y0 = (await tl()).from; await T(y => MME.shell.cur.rt.test.tlGo(y), y0 + 6); await idle(); await T(id => MME.shell.cur.rt.test.pickCity(id), id); await sl(1200);
  const hist = await T(() => { const s = document.querySelector('#cfMove svg.kinhist'); return s ? s.querySelectorAll('path').length : 0; });
    ok(hist >= 1, 'with the timeline running, the card charts each people of the town year by year', hist);
  await T(y => MME.shell.cur.rt.test.tlGo(y), y0); await idle();
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
  await browser.close(); console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
