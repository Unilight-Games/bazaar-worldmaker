// v0.30.0: each people counted by its own ages; births from the grown; children die apart
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000, testmap: true });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const tl = () => T(() => MME.shell.cur.rt.test.tl()), idle = async () => { for (let k = 0; k < 600; k++) { await sl(800); const r = await tl(); if (!r.run && k > 1) return r; } };
  await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(), g = t.grid(), m = {}; for (let i = 0; i < g.N; i++) m[i] = 'k1,k2,k3,k4';
    d.kin = [{ id: 'k1', name: 'ปกติ', col: '#c08a3e' }, { id: 'k2', name: 'ลูกดก', col: '#7fb070', birth: 1.6 }, { id: 'k3', name: 'อายุยืน', col: '#7f8fb0', life: 3 }, { id: 'k4', name: 'ไม่แก่ตาย', col: '#b07ad0', life: 100 }];
    d.kinc = {}; d.kinm = m; t.ecoSet(d); }); await sl(9000);
  const id = await T(() => MME.shell.cur.rt.test.cityAll().sort((a, b) => (b.people || 0) - (a.people || 0))[2].id);
  // with the timeline off the town already shows each people by age
  const P0 = await T(id => MME.shell.cur.rt.test.pop(id), id);
  ok(P0 && Object.keys(P0.info).length === 4, 'each people of the town is counted by its ages', P0 && Object.keys(P0.info).join(' '));
  const I = P0.info, sh = r => { const v = I[r]; return [v.a, v.w, v.o].map(q => q / (v.a + v.w + v.o)); };
  ok(sh('k3')[2] > sh('k1')[2], 'a long-lived people has more of its old', JSON.stringify({ k1: sh('k1').map(v => v.toFixed(2)), k3: sh('k3').map(v => v.toFixed(2)) }));
  const per = (r, q) => I[r][q] / Math.max(1e-9, I[r].a + I[r].w + I[r].o);
  ok(per('k2', 'born') > per('k1', 'born') * 1.3, 'a fertile people bears more for each of its people', [per('k1', 'born').toFixed(4), per('k2', 'born').toFixed(4)].join(' vs '));
  ok(I.k1.dc / I.k1.a > I.k1.da / I.k1.w * 1.5, 'children die more readily than the grown', [(I.k1.dc / I.k1.a).toFixed(4), (I.k1.da / I.k1.w).toFixed(4)].join(' vs '));
  ok(per('k4', 'dO') < per('k1', 'dO') * 0.5, 'the undying do not die of age', [per('k1', 'dO').toFixed(4), per('k4', 'dO').toFixed(4)].join(' vs '));
  // the timeline: the ages are carried, and the town's totals add up
  await T(() => { const b = document.querySelector('#tlbar [data-tl="on"]'); if (b) b.click(); }); await sl(2500);
  const y0 = (await tl()).from; await T(y => MME.shell.cur.rt.test.tlGo(y), y0 + 25); await idle();
  const ka = await T(id => MME.shell.cur.rt.test.ka(id), id), tot = ka ? Object.values(ka).reduce((a, v) => a + v[0] + v[1] + v[2], 0) : 0;
  ok(ka && Math.abs(tot - 1) < 0.02, 'the years carry each people\'s ages, adding to the town', tot.toFixed(3));
  const D = await T(() => MME.shell.cur.rt.test.dynCar()), m = D && D.kin && D.kin[id];
  ok(m && m.k2 > m.k1, 'over the years the fertile people gains on the rest', JSON.stringify(m));
  const kin = Object.entries(ka || {}).map(([r, v]) => [r, v[0] + v[1] + v[2]]), mm = Object.fromEntries(kin);
  ok(m && Object.keys(m).every(r => Math.abs((mm[r] || 0) - m[r]) < 0.02), 'the ages of each people follow its share of the town', JSON.stringify(mm));
  const W = await T(() => MME.shell.cur.rt.test.dynHist()); const last = W[W.length - 1][1];
  ok(last.g > -30 && last.g < 30, 'the map grows or shrinks at a believable pace (per thousand a year)', last.g.toFixed(1));
  // the card
  await T(id => MME.shell.cur.rt.test.pickCity(id), id); await sl(1500);
  const txt = await T(() => (document.querySelector('#cfDyn .popkin') || {}).textContent || '');
  ok(/เด็กตาย/.test(txt) && /ไม่แก่ตาย/.test(txt), 'the card shows each people by age, and child deaths', txt.slice(0, 160));
  await T(y => MME.shell.cur.rt.test.tlGo(y), y0); await idle();
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
  await browser.close(); console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
