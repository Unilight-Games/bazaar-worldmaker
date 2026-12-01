// v0.33.0: the logistics fixes: local tracks, how full a line runs, the network kept, ages and railways, reach by kilometre,
// and the carriage table with the Roman proportions and the cost of going upriver
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const KIND = process.env.KIND || 'mild';
  const { browser, p, errs } = await open({ w: 1500, h: 950, testmap: KIND });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  const t = f => T(f);
  await sl(6000);
  // 1. local tracks
  const L0 = await t(() => MME.shell.cur.rt.test.logi()), D0 = await T(() => MME.shell.cur.rt.test.detour(30));
  ok(L0.local > 5, 'communities near each other have local tracks', L0.local);
  ok(D0.med < 2.2 && D0.max < 12, 'nearby towns no longer go round through two centres', JSON.stringify({ med: D0.med, p90: D0.p90, max: D0.max }));
  await T(() => MME.shell.cur.rt.test.hookOff(['localLinks'])); await settle();
  const D1 = await T(() => MME.shell.cur.rt.test.detour(30));
  ok(D1.med > D0.med, 'without them the trade goes round again', D1.med + ' > ' + D0.med);
  await T(() => MME.shell.cur.rt.test.hookOff([])); await settle();
  // 2. how full a line runs
  const L1 = await t(() => MME.shell.cur.rt.test.logi());
  ok(L1.volTop.every(x => x.cap > 0 && x.g >= 1), 'every busy line has a comfort and a crowding cost', JSON.stringify(L1.volTop.slice(0, 3)));
  // 3. the network kept: the same lines, laid once
  const n1 = await t(() => MME.shell.cur.rt.test.netShape()); await T(() => MME.shell.cur.rt.test.hookOff(['netCache'])); await settle();
  const n0 = await t(() => MME.shell.cur.rt.test.netShape()); await T(() => MME.shell.cur.rt.test.hookOff([])); await settle();
  ok(n0 === n1, 'the kept network is the network laid anew');
  const L2 = await t(() => MME.shell.cur.rt.test.logi()), lay = e => e.prof.find(x => x[0] === 'links')[1] - e.prof.find(x => x[0] === 'plan')[1];
  ok(lay(L2) < 40, 'and a year that keeps it hardly spends time on it', lay(L2) + ' ms');
  // 4. reach by kilometre
  ok(Math.abs(L2.EMAX - Math.min(4000, Math.max(40, 320 / L2.km))) < 1e-6, 'the searches reach as far in kilometres whatever the hex', L2.EMAX.toFixed(1) + ' at ' + (L2.km * 34).toFixed(0) + ' km a hex');
  // 5. the carriage table: the Roman proportions make the sea cheap and the river dear upstream
  const wet0 = await t(() => MME.shell.cur.rt.test.wetCosts());
  await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(); d.haul = { p: 'roman', v: { sea: 0.12, river: 0.42, small: 1, up: 2, quay: 1, bank: 1, rail: 1, road: 1, land: 1 } }; t.ecoSet(d); }); await settle();
  const wet1 = await t(() => MME.shell.cur.rt.test.wetCosts()), sv = await t(() => MME.shell.cur.rt.test.eco().haul);
  ok(sv && sv.p === 'roman' && sv.v.up === 2, 'the table is kept with the map', JSON.stringify(sv));
  ok(wet1.w < wet0.w * 0.6, 'the Roman sea and rivers carry far cheaper', wet0.w.toFixed(1) + ' -> ' + wet1.w.toFixed(1));
  ok(wet1.asym > 0, 'and upriver costs more than down on some line', wet1.asym);
  // the table in the classes of goods
  await p.click('#modes button[data-mode="econ"]'); await sl(300); await p.click('#ecoTab button[data-t="cats"]').catch(() => {}); await sl(1000);
  const sel = await T(() => { const s = document.querySelector('#ecobody [data-haulp]'); return s ? s.value : null; });
  ok(sel === 'roman', 'the classes tab shows the preset', sel);
  await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(); delete d.haul; t.ecoSet(d); }); await settle();
  ok(!(await t(() => MME.shell.cur.rt.test.eco().haul)), 'and back to the defaults it is not saved at all');
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
  await browser.close();
  // 6. railways before the industrial age, on the harsh map (its two first capitals are joined by rail)
  {
    const { browser, p, errs } = await open({ w: 1400, h: 900, testmap: 'harsh' });
    const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
    const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
    await sl(6000);
    const railNT = async e => { await T(e => { const t = MME.shell.cur.rt.test, d = t.eco(); for (const s of d.states) { if (e === 'med') delete s.era; else s.era = e; delete s.ern; } t.ecoSet(d); }, e); await settle(); return T(() => MME.shell.cur.rt.test.railLine()); };
    const m = await railNT('med'), i = await railNT('ind');
    ok(m && i && m.rail > 0, 'the harsh map has a railway line', JSON.stringify(m));
    ok(m && i && m.cost > i.cost * 1.3, 'before the industrial age a railway costs as a royal road; after, as a railway', m && m.cost.toFixed(2) + ' -> ' + i.cost.toFixed(2));
    ok(m && /ยังไม่ถึงยุคที่มีทางรถไฟ/.test(m.card) && !/ยังไม่ถึงยุคที่มีทางรถไฟ/.test(i.card), 'and its card says so', m && m.card.slice(0, 80));
    await railNT('med');
    ok(!errs.length, 'no page errors (harsh)', errs.slice(0, 3).join(' | '));
    await browser.close();
  }
  // 7. stops where a line passes a town, the busy-line and return-way discounts (the owner, 1 Dec 2026), on the harsh map
  {
    const { browser, p, errs } = await open({ w: 1400, h: 900, testmap: 'harsh' });
    const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
    const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
    await sl(6000);
    const pb = await T(() => MME.shell.cur.rt.test.passBy()), hs = await T(() => MME.shell.cur.rt.test.haulSum());
    ok(pb.linesThroughTowns > 0 && pb.alreadyLinked === pb.linesThroughTowns, 'every town a line passes trades on it, by a line of its own or a stop', JSON.stringify(pb));
    ok(hs.stops > 0, 'the harsh map has stops', hs.stops);
    for (let k = 0; k < 2; k++) { await T(() => MME.shell.cur.rt.test.hookOff([])); await settle(); }
    const on = await T(() => MME.shell.cur.rt.test.haulSum());
    ok(on.dsc > 0.01 && on.dsc <= 0.25 + 1e-9, 'busy lines carry cheaper, within a quarter', on.dsc);
    ok(on.bk > 0 && on.bk <= 0.3 + 1e-9, 'and the return way cheaper again, within three tenths', on.bk);
    await T(() => MME.shell.cur.rt.test.hookOff(['density', 'backhaul', 'passStops'])); await settle();
    const off = await T(() => MME.shell.cur.rt.test.haulSum()), pb0 = await T(() => MME.shell.cur.rt.test.passBy());
    ok(off.dsc === 0 && off.bk === 0 && off.stops === 0, 'all three switch off', JSON.stringify(off));
    ok(pb0.alreadyLinked < pb0.linesThroughTowns, 'without stops some passed towns have no line to either end', JSON.stringify(pb0));
    await T(() => { const t = MME.shell.cur.rt.test; t.hookOff([]); const d = t.eco(); d.haul = { p: 'custom', v: { sea: 1, river: 1, small: 1, up: 1, quay: 1, bank: 1, rail: 1, road: 1, land: 1, dens: 0, back: 0 } }; t.ecoSet(d); }); await settle(); await T(() => MME.shell.cur.rt.test.hookOff([])); await settle();
    const z = await T(() => MME.shell.cur.rt.test.haulSum()), sv = await T(() => MME.shell.cur.rt.test.eco().haul);
    ok(z.dsc === 0 && z.bk === 0, 'the carriage table sets both to nothing', JSON.stringify(z));
    ok(sv && sv.v.dens === 0 && sv.v.back === 0, 'and keeps them with the map', JSON.stringify(sv));
    await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(); delete d.haul; t.ecoSet(d); }); await settle();
    ok(!errs.length, 'no page errors (stops and discounts)', errs.slice(0, 3).join(' | '));
    await browser.close();
  }
  console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
