// v0.33.0: each state's age and the power its works run on
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000, testmap: true });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  const setSt = async (f) => { await T(f => { const t = MME.shell.cur.rt.test, d = t.eco(); for (const s of d.states) { const v = f[s.id] || f['*']; if (!v) continue; if (v[0] === 'med') delete s.era; else s.era = v[0]; if (v[1]) s.ern = v[1]; else delete s.ern; } t.ecoSet(d); }, f); await settle(); return T(() => MME.shell.cur.rt.test.era()); };
  await sl(5000);
  const sts = await T(() => MME.shell.cur.rt.test.eco().states.map(s => [s.id, s.name]));
  ok(sts.length >= 2, 'the test map has states', sts.map(x => x[1]).join(' '));
  const sum = (R, st, k) => R.filter(x => x.st === st).reduce((a, x) => a + (x[k] || 0), 0);
  const avg = (R, st, k) => { const r = R.filter(x => x.st === st && x[k] != null), w = r.reduce((a, x) => a + x.pop, 0); return w ? r.reduce((a, x) => a + x[k] * x.pop, 0) / w : null; };
  const A = sts[0][0];
  const R0 = await setSt({ '*': ['med'] });
  ok(R0.every(x => x.era === 'med' && !(x.eNeed > 0)), 'unset states stand in the middle age and burn nothing for their works');
  const rows = [];
  for (const e of ['med', 'ren', 'exp', 'enl', 'ind', 'mod']) { const R = await setSt({ [A]: [e] }); rows.push([e, sum(R, A, 'made'), avg(R, A, 'lit'), avg(R, A, 'hs'), avg(R, A, 'birth'), avg(R, A, 'eFill'), R.find(x => x.st === A).en]); }
  console.log(rows.map(r => r.map(v => typeof v === 'number' ? Math.round(v * 1000) / 1000 : v).join('\t')).join('\n'));
  ok(rows[5][1] > rows[0][1] * 1.8, 'a modern state makes far more in its workshops than a middle-age one', rows[0][1].toFixed(2) + ' -> ' + rows[5][1].toFixed(2));
  ok(rows[5][2] > rows[0][2] + 20, 'and reads more', rows[0][2].toFixed(1) + ' -> ' + rows[5][2].toFixed(1));
  ok(rows[5][3] > rows[0][3] + 10, 'and is healthier', rows[0][3].toFixed(1) + ' -> ' + rows[5][3].toFixed(1));
  ok(rows[5][4] < rows[0][4], 'and bears fewer children', rows[0][4].toFixed(4) + ' -> ' + rows[5][4].toFixed(4));
  ok(rows[4][6] === 'coal' && rows[5][6] === 'mix' && rows[0][6] === 'wood', 'each age has its own power by default', rows.map(r => r[6]).join(' '));
  // the power: water and wind need no fuel but depend on the site
  const Rf = await setSt({ [A]: ['ind', 'flow'] });
  const fl = Rf.filter(x => x.st === A && x.eNeed != null);
  ok(fl.every(x => x.en === 'flow'), 'water and wind can be chosen in the industrial age');
  const dry = fl.filter(x => x.port === 0), wet = fl.filter(x => x.port === 1);
  ok(!dry.length || !wet.length || Math.max(...dry.map(x => x.eFill)) < Math.min(...wet.map(x => x.eFill)), 'a town on a river gets more from its mills than one on dry ground', dry.length + ' dry, ' + wet.length + ' wet');
  const Rbad = await setSt({ [A]: ['med', 'oil'] });
  ok(Rbad.filter(x => x.st === A).every(x => x.en === 'wood'), 'oil is not offered in the middle age: the state falls back on wood');
  // the card
  await setSt({ [A]: ['ind', 'coal'] });
  await p.click('#modes button[data-mode="econ"]'); await sl(300); await p.click('#ecoTab button[data-t="states"]').catch(() => {}); await sl(1200);
  const card = await T(A => { const b = document.querySelector('[data-s="' + A + '"]'); return b ? { t: b.textContent, era: (b.querySelector('[data-f="sera"]') || {}).value, ern: (b.querySelector('[data-f="sern"]') || {}).value, grp: [...b.querySelectorAll('[data-f="sera"] optgroup')].map(g => g.label) } : null; }, A);
  ok(card && card.era === 'ind' && card.ern === 'coal', 'the state card shows the age and the power', card && card.era + ' ' + card.ern);
  ok(card && card.grp.join('|') === 'ก่อนปฏิวัติอุตสาหกรรม|หลังปฏิวัติอุตสาหกรรม', 'the ages fall in two groups', card && card.grp.join('|'));
  ok(card && /ได้พลังงานเฉลี่ยร้อยละ \d+/.test(card.t), 'the card tells how far the works are powered', card && (card.t.match(/ได้พลังงานเฉลี่ยร้อยละ \d+/) || [''])[0]);
  // it is saved
  const sv = await T(A => (MME.shell.cur.rt.test.eco().states.find(s => s.id === A) || {}).era, A);
  ok(sv === 'ind', 'the age is kept with the map', sv);
  // a class of the owner's own as power: coal moved into it, and the state's works buy that class alone
  await T(A => { const t = MME.shell.cur.rt.test, d = t.eco(); d.ucats = (d.ucats || []).concat([{ id: 'uvapor', name: 'ผลึกไอน้ำ', col: '#66aacc', v: 2, bulk: 0.5, need: 0, en: 1, ep: 0.8, ef: 'ind' }]); d.goods = d.goods || {}; d.goods.coal = Object.assign({}, d.goods.coal || {}, { cat: 'uvapor' }); for (const s of d.states) { if (s.id === A) { s.era = 'ind'; s.ern = 'uvapor'; } else { delete s.era; delete s.ern; } } t.ecoSet(d); }, A); await settle();
  const Ru = await T(() => MME.shell.cur.rt.test.era());
  const ua = Ru.filter(x => x.st === A);
  ok(ua.every(x => x.en === 'uvapor'), 'a state can run on a class the owner made', ua.map(x => x.en).join(' '));
  const dem = await T(() => { const t = MME.shell.cur.rt.test; return t.eraNeed ? t.eraNeed('uvapor') : null; });
  ok(dem && dem.mine > 0 && dem.other === 0, 'only the towns of that state want it', JSON.stringify(dem));
  const sv2 = await T(A => { const d = MME.shell.cur.rt.test.eco(); return [(d.states.find(s => s.id === A) || {}).ern, (d.ucats.find(u => u.id === 'uvapor') || {}).en]; }, A);
  ok(sv2[0] === 'uvapor' && sv2[1] === 1, 'the choice and the class are kept with the map', sv2.join(' '));
  await p.click('#ecoTab button[data-t="states"]').catch(() => {}); await sl(1200);
  const grp2 = await T(A => [...document.querySelectorAll('[data-s="' + A + '"] [data-f="sern"] optgroup')].map(g => g.label + ':' + g.children.length), A);
  ok(grp2.some(x => /^พลังงานที่สร้างเอง:1/.test(x)), 'the card lists the owner\'s own power apart', grp2.join(' '));
  const R2 = await setSt({ [A]: ['enl'] });
  ok(R2.filter(x => x.st === A).every(x => x.en !== 'uvapor'), 'a power set to start in a later age is not used before it', R2.find(x => x.st === A).en);
  await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(); d.ucats = (d.ucats || []).filter(u => u.id !== 'uvapor'); if (d.goods && d.goods.coal) delete d.goods.coal.cat; t.ecoSet(d); }); await settle();
  // a community heated by pipes: the boilers' own share, and a fifth more of it for each workshop
  const P0 = await T(() => MME.shell.cur.rt.test.pipe());
  const inA = new Set((await T(() => MME.shell.cur.rt.test.era())).filter(x => x.st === sts[0][0]).map(x => x.id)), big = P0.filter(x => x.heat > 0 && inA.has(x.id)).sort((a, b) => b.fuel - a.fuel)[0];
  await T(id => { const t = MME.shell.cur.rt.test, d = t.eco(); d.tr = d.tr || {}; d.tr[id] = [...new Set([...(d.tr[id] || []), 'dheat'])]; t.ecoSet(d); }, big.id); await settle();
  const P1 = await T(() => MME.shell.cur.rt.test.pipe()), b1 = P1.find(x => x.id === big.id), b0 = P0.find(x => x.id === big.id);
  ok(b1.pipe > 0.08 && Math.abs(b1.pipe - Math.min(0.6, 0.08 * (1 + 0.2 * b1.n))) < 1e-9, 'the pipes give 8% and a fifth more of it for each standard workshop the town burns as much fuel as', b1.n.toFixed(1) + ' standard workshops, ' + Math.round(100 * b1.pipe) + '%');
  ok(b1.fuel < b0.fuel - 0.5 * b0.heat * b1.pipe, 'the town needs less fuel for its heat', b0.fuel.toFixed(3) + ' -> ' + b1.fuel.toFixed(3));
  ok(b1.r == null || b0.r == null || b1.r >= b0.r - 1e-6, 'and is no colder for it', b0.r + ' -> ' + b1.r);
  ok(P1.filter(x => x.id !== big.id).every(x => !x.pipe), 'no other town has pipes');
  // only the workshops that burn fuel count: under mills a middle-age town counts its forges and kilns, an industrial one on coal counts every workshop
  const P2 = await setSt({ [A]: ['ind', 'coal'] }).then(() => T(() => MME.shell.cur.rt.test.pipe())), P3 = await setSt({ [A]: ['ind', 'flow'] }).then(() => T(() => MME.shell.cur.rt.test.pipe()));
  const st = await T(id => MME.shell.cur.rt.test.era().find(x => x.id === id).st, big.id), b2 = P2.find(x => x.id === big.id), b3 = P3.find(x => x.id === big.id);
  ok(st === A && b2.n > b3.n * 1.5, 'water and wind burn nothing: under mills only the forges and kilns count, under coal every machine too', 'coal ' + b2.n.toFixed(1) + ', mills ' + b3.n.toFixed(1) + ', middle age ' + b1.n.toFixed(1));
  await setSt({ [A]: ['med'] });
  await T(id => { const t = MME.shell.cur.rt.test, d = t.eco(); if (d.tr && d.tr[id]) { d.tr[id] = d.tr[id].filter(k => k !== 'dheat'); if (!d.tr[id].length) delete d.tr[id]; } t.ecoSet(d); }, big.id); await settle();
  // the ages of this map: a number changed, an age renamed, kept with the map, and put back
  const Rt0 = await setSt({ [A]: ['med'] }), m0 = sum(Rt0, A, 'made');
  await p.click('#ecoTab button[data-t="states"]').catch(() => {}); await sl(1000);
  await T(() => { const f = document.querySelector('#ecobody details[data-fold="eras"]'); if (f) f.open = true; }); await sl(300);
  await T(() => { const el = document.querySelector('#ecobody [data-eraf="med|ind"]'); el.value = '1.6'; el.dispatchEvent(new Event('change', { bubbles: true })); }); await settle();
  await T(() => { const sl = document.querySelector('#ecobody [data-erasel]'); sl.value = 'ind'; sl.dispatchEvent(new Event('change', { bubbles: true })); }); await sl(800);
  await T(() => { const el = document.querySelector('#ecobody [data-eran="ind"]'); el.value = 'ยุคไอน้ำ'; el.dispatchEvent(new Event('change', { bubbles: true })); }); await settle();
  const Rt1 = await T(() => MME.shell.cur.rt.test.era()), m1 = sum(Rt1, A, 'made'), ev = await T(() => MME.shell.cur.rt.test.eco().eras);
  ok(ev && ev.v.med && ev.v.med.ind === 1.6 && ev.n.ind === 'ยุคไอน้ำ', 'a number and a name changed are kept with the map', JSON.stringify(ev));
  ok(m1 > m0 * 1.1, 'and the changed number works (the middle age made 1.6 times as handy)', m0.toFixed(2) + ' -> ' + m1.toFixed(2));
  const opt = await T(A => { const o = document.querySelector('#ecobody [data-s="' + A + '"] [data-f="sera"] option[value="ind"]'); return o ? o.textContent : ''; }, A);
  ok(opt === 'ยุคไอน้ำ', 'the state card shows the new name', opt);
  await T(() => document.querySelector('#ecobody [data-erareset]').click()); await settle();
  const ev2 = await T(() => MME.shell.cur.rt.test.eco().eras);
  ok(!ev2, 'and the button puts the ages back', JSON.stringify(ev2));
  await setSt({ '*': ['med'] });
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
  await browser.close(); console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
