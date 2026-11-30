// v0.31.0: the herds shield the most and cost something; each people's land and food; classes by people; following kin;
// the rates of a pre-industrial world
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000, testmap: true });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  const tl = () => T(() => MME.shell.cur.rt.test.tl()), idle = async () => { for (let k = 0; k < 900; k++) { await sl(800); const r = await tl(); if (!r.run && k > 1) return r; } };
  const one = async cope => { await T(cope => { const t = MME.shell.cur.rt.test, d = t.eco(), g = t.grid(), kc = []; for (let i = 0; i < g.N; i++) kc.push(i); d.kin = [{ id: 'k1', name: 'a', col: '#aa7733', cope }]; d.kinc = { k1: kc }; d.kinm = {}; d.kinw = {}; t.ecoSet(d); }, cope); await settle();
    return T(() => { const t = MME.shell.cur.rt.test, L = t.warmth().towns.filter(x => x.cw > 0.3), by = new Map(t.wire().map(r => [r.id, r])), avg = f => L.reduce((a, x) => a + f(x), 0) / Math.max(1, L.length);
      return { pen: avg(x => x.pen), hs: avg(x => by.get(x.id).hs), inc: avg(x => by.get(x.id).inc), ids: L.map(x => x.id) }; }); };
  const H = await one(['hearth']), F = await one(['fur']), M = await one(['migr']);
  ok(M.pen > F.pen && M.pen > H.pen * 0.25, 'the herds shield the cold towns most of all', [H.pen, F.pen, M.pen].map(v => v.toFixed(1)).join(' / '));
  ok(M.hs > H.hs + 8, 'and their health shows it', [H.hs, M.hs].map(v => v.toFixed(1)).join(' → '));
  ok(M.inc < F.inc * 0.99, 'but the work of the months away is lost', [F.inc, M.inc].map(v => Math.round(v)).join(' → '));
  const road = await T(ids => ids.map(id => MME.shell.cur.rt.test.dyn(id)).filter(x => x && x.dParts.some(p => /ตายระหว่างทางอพยพ/.test(p[0]))).length, M.ids);
  ok(road > 5, 'and some die on the road', road);
  // a divided year: the hosts of the herds
  await p.click('#modes button[data-mode="climate"]'); await sl(500); await T(() => { const d = document.querySelector('#clseasbox details'); if (d) d.open = true; const b = document.querySelector('#clseasbox [data-sa="split"]'); if (b) b.click(); }); await sl(4000);
  await p.click('#modes button[data-mode="view"]'); await sl(1500);
  const hosts = await T(() => MME.shell.cur.rt.test.dynAll().map(x => MME.shell.cur.rt.test.dyn(x.id)).filter(x => x && x.dParts.some(p => /ผู้อพยพหน้าหนาวมาแออัด/.test(p[0]))).length);
  ok(hosts >= 1, 'a town that takes in many for the winter grows crowded', hosts);
  // peoples of different diets: the land and food hold each its own
  await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(), g = t.grid(), m = {}; for (let i = 0; i < g.N; i++) m[i] = 'k1,k2,k3';
    d.kin = [{ id: 'k1', name: 'กินพืช', col: '#7fb070', diet: 'plant', rel: { k3: -1 } }, { id: 'k2', name: 'กินเนื้อ', col: '#c05040', diet: 'meat' }, { id: 'k3', name: 'ถูกเกลียด', col: '#7f8fb0' }];
    d.kinc = {}; d.kinm = m; d.kinw = {}; t.ecoSet(d); }); await settle();
  const id = await T(() => MME.shell.cur.rt.test.cityAll().sort((a, b) => (b.people || 0) - (a.people || 0))[0].id);
  const P = await T(id => MME.shell.cur.rt.test.pop(id), id);
  ok(P && Math.abs(P.info.k1.hold - P.info.k2.hold) > 0.02, 'the land and food hold a plant-eating and a meat-eating people differently', P && [P.info.k1.hold, P.info.k2.hold].map(v => v.toFixed(2)).join(' vs '));
  // classes by people
  await T(id => MME.shell.cur.rt.test.pickCity(id), id); await sl(1500);
  const txt = await T(() => (document.querySelector('#cfDyn .popkin') || {}).textContent || '');
  ok(/ชนชั้นสูง|ชนชั้นกลาง/.test(txt), 'the card shares the town\'s classes among its peoples', txt.slice(0, 200));
  // the years: following kin, and the rates
  await T(() => { const b = document.querySelector('#tlbar [data-tl="on"]'); if (b) b.click(); }); await sl(2500);
  const y0 = (await tl()).from; await T(y => MME.shell.cur.rt.test.tlGo(y), y0 + 30); await idle();
  const D = await T(() => MME.shell.cur.rt.test.dynCar()); const cn = D && D.cn ? Object.keys(D.cn).length : 0;
  ok(cn > 5, 'the roads people moved along are remembered, to draw more after them', cn);
  const Hh = await T(() => MME.shell.cur.rt.test.dynHist()), last = Hh.slice(-10).map(e => e[1]), av = k => last.reduce((a, w) => a + (w[k] || 0), 0) / last.length;
  ok(av('b') > 30 && av('b') < 55 && av('d') > 25 && av('d') < 55, 'births and deaths are those of a world before machines (per thousand)', av('b').toFixed(1) + ' / ' + av('d').toFixed(1));
  ok(av('kd') > 30, 'and many children die', av('kd').toFixed(1));
  await T(y => MME.shell.cur.rt.test.tlGo(y), y0); await idle();
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
  await browser.close(); console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
