// v0.34.0: the labour pool and the labour laws of workshops and fields
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000, testmap: process.env.TESTMAP_KIND || true });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  const rows = () => T(() => MME.shell.cur.rt.test.lawRows());
  const setLaw = async (L, own) => { await T(([L, own]) => { const t = MME.shell.cur.rt.test, d = t.eco(); d.states.forEach(s => { if (L && Object.keys(L).length) s.law = L; else delete s.law; delete s.reg; }); d.lawc = own || {}; delete d.regime; t.ecoSet(d); }, [L, own]); await settle(); };
  const sumW = (R, k) => { let a = 0, w = 0; for (const r of R) if (r[k] != null) { a += r[k] * (r.people || 0); w += r.people || 0; } return w ? a / w : 0; };
  await sl(5000);
  await setLaw({});
  // 1. the hands come from the grown: on the map as a whole the same, town by town not
  const R0 = await rows();
  ok(R0.length && R0.every(r => r.base > 0), 'every town has its labour reckoned', R0.length);
  ok(Math.abs(sumW(R0, 'base') - 1) < 0.03, 'the map as a whole works as before', sumW(R0, 'base').toFixed(3));
  const as = R0.map(r => r.a), mixed = Math.max(...as) - Math.min(...as) > 0.01;   // a map of one plain people has the same ages in every town until the years run
  const bs = R0.map(r => r.base); ok(!mixed || Math.max(...bs) - Math.min(...bs) > 0.02, 'a town with more children or old works less than one with more grown', Math.min(...bs).toFixed(2) + ' .. ' + Math.max(...bs).toFixed(2));
  const hi = R0.reduce((a, r) => r.a > a.a ? r : a), lo = R0.reduce((a, r) => r.a < a.a ? r : a);
  ok(!mixed || hi.base > lo.base, 'the town with the largest share of grown works the most', hi.a.toFixed(2) + ':' + hi.base.toFixed(2) + ' vs ' + lo.a.toFixed(2) + ':' + lo.base.toFixed(2));
  await T(() => MME.shell.cur.rt.test.hookOff(['sharePool'])); await settle();
  ok((await rows()).every(r => r.share == null), 'the shared pool switches off', '');
  await T(() => MME.shell.cur.rt.test.hookOff(['labPool'])); await settle();
  ok((await rows()).every(r => Math.abs(r.base - 1) < 1e-9), 'switched off, every town works as one', '');
  await T(() => MME.shell.cur.rt.test.hookOff([])); await settle();
  const made = R => R.reduce((a, r) => a + r.out * (r.people || 0), 0), digs = R => R.reduce((a, r) => a + r.dig * (r.people || 0), 0);
  // 2. each law moves its lever
  await setLaw({ hours: 'long' }); const Rl = await rows();
  ok(made(Rl) > made(R0) * 1.08, 'long hours make more in the workshops', (made(Rl) / made(R0)).toFixed(3));
  ok(Rl.every(r => r.die > 0), 'and kill more', Rl[0].die);
  const H = await T(() => MME.shell.cur.rt.test.health());
  ok(H.c.every(x => x.parts.some(p => /^แรงงาน: กะยาว/.test(p[0]) && p[1] < 0)), 'and the health of every town shows it', (H.c[0].parts.find(p => /^แรงงาน/.test(p[0])) || []).join(' '));
  await setLaw({ hours: 'long', safe: 'doc' }); const H2 = await T(() => MME.shell.cur.rt.test.health());
  ok(H2.c.every(x => { const a = x.parts.find(p => /^แรงงาน: กะยาว/.test(p[0])); return a && a[1] > -3; }), 'a doctor in the works halves what the long hours do to health', (H2.c[0].parts.find(p => /^แรงงาน: กะยาว/.test(p[0])) || []).join(' '));
  await setLaw({ kids: 'fac' }); const Rk = await rows();
  ok(Rk.every(r => r.kw > 0 && r.lq === 0.5 && r.kd > 1.2), 'children in the works: they work, they are kept from school, more of them die', JSON.stringify([Rk[0].kw, Rk[0].lq, Rk[0].kd]));
  ok(Rk.every(r => Math.abs(r.Q - r.lq) < 1e-9), 'with no years running, a town has had its law for a generation', Rk[0].Q);
  await setLaw({ kids: 'mine' }); const Rm = await rows();
  ok(digs(Rm) > digs(R0) * 1.1 && Math.abs(made(Rm) / made(R0) - 1) < 0.1, 'children in the mines dig more', (digs(Rm) / digs(R0)).toFixed(3));
  await setLaw({ pris: 'camp' }); const Rp = await rows();
  ok(Rp.every(r => r.pr === 0.04), 'labour camps hold a share of the people', Rp[0].pr);
  await setLaw({ harv: 'levy' }); const Rv = await rows();
  ok(Rv.every((r, k) => r.fld > R0[k].fld * 1.15 && (r.share == null || Math.abs(r.work / R0[k].work - 0.8) < 0.07)), 'the levy sends about a fifth of the workshops\' hands to the fields', (Rv[0].fld / R0[0].fld).toFixed(2) + ' ' + JSON.stringify(Rv.map((r, k) => +(r.work / R0[k].work).toFixed(3)).filter(v => Math.abs(v - 0.8) >= 0.07)));
  // fields and workshops draw on one pool: against the towns of its kind, a town whose fields take more makes less
  const byK = {}; for (const r of R0) if (r.share != null) (byK[r.ki] = byK[r.ki] || []).push(r);
  const kk = Object.values(byK).filter(a => a.length >= 3).sort((a, b) => b.length - a.length)[0] || [];
  const fHi = kk.reduce((a, r) => !a || r.fs > a.fs ? r : a, null), fLo = kk.reduce((a, r) => !a || r.fs < a.fs ? r : a, null);
  ok(kk.length >= 3 && fHi.fs > fLo.fs && fHi.share < fLo.share, 'of one kind, the town whose fields take more of its people has fewer hands for its workshops', fHi && (fHi.fs.toFixed(2) + ':' + fHi.share.toFixed(2) + ' vs ' + fLo.fs.toFixed(2) + ':' + fLo.share.toFixed(2)));
  const wm = (R, f) => { let a = 0, w = 0; for (const r of R) if (r.share != null) { a += r[f] * r.people; w += r.people; } return a / w; };
  ok(Math.abs(wm(R0, 'share') - 1) < 0.05, 'and the workshops of the map as a whole keep their hands', wm(R0, 'share').toFixed(3));
  await setLaw({ ten: 'slave' }); const Rs = await rows(), slaveOk = await T(() => MME.shell.cur.rt.test.eco().states.map(s => [s.id, s.slave || 'abol']));
  const abol = new Set(slaveOk.filter(x => x[1] === 'abol').map(x => x[0]));
  ok(Rs.filter(r => abol.has(r.st)).every(r => r.L.ten === 'slave') && Rs.every(r => typeof r.out === 'number'), 'slave fields in a state without slaves are set but inert', abol.size);
  // 3. the forms: the state card lists the seven, the dark ones marked
  await setLaw({});
  await p.click('#modes button[data-mode="econ"]'); await sl(300); await p.click('#ecoTab button[data-t="states"]').catch(() => {}); await sl(1200);
  const A = slaveOk[0][0];
  const card = await T(A => { const b = document.querySelector('[data-s="' + A + '"]'); if (!b) return null; const s = [...b.querySelectorAll('select[data-f^="law:"]')]; return { n: s.length, dark: [...b.querySelectorAll('select[data-f^="law:"] option')].filter(o => /ด้านมืด/.test(o.textContent)).length, t: (b.querySelector('.lawsec') || {}).textContent || '' }; }, A);
  ok(card && card.n === 7, 'the state card has the seven labour laws', card && card.n);
  ok(card && card.dark === 0, 'no measure carries a label after its name', card && card.dark);
  await T(A => { const el = document.querySelector('[data-s="' + A + '"] select[data-f="law:hours"]'); el.value = 'non'; el.dispatchEvent(new Event('change', { bubbles: true })); }, A); await settle();
  const sv = await T(A => (MME.shell.cur.rt.test.eco().states.find(s => s.id === A) || {}).law, A);
  ok(sv && sv.hours === 'non', 'choosing in the card sets the law and keeps it with the map', JSON.stringify(sv));
  // a town's own law
  const id = R0[0].id;
  await T(id => { const t = MME.shell.cur.rt.test, d = t.eco(); d.lawc = { [id]: { kids: 'app' } }; t.ecoSet(d); }, id); await settle();
  const Ro = await rows(), mine = Ro.find(r => r.id === id), other = Ro.find(r => r.id !== id && r.st === mine.st);
  ok(mine.L.kids === 'app' && mine.L.hours === (mine.st === A ? 'non' : 'one') && (!other || other.L.kids === 'no'), 'a town sets one law of its own and keeps its state\'s others', JSON.stringify(mine.L));
  const cc = await T(id => { const t = MME.shell.cur.rt.test, k = t.cities().findIndex(c => c.id === id); return t.cityCard(k); }, id);
  ok(/นโยบายแรงงานของเมือง/.test(cc) && /เด็กซึ่งเป็นร้อยละ \d+ ของคนในเมืองทำงานในโรงงาน/.test(cc), 'the town card tells what the laws do there', (cc.match(/เด็กซึ่งเป็นร้อยละ \d+[^·]*/) || [''])[0]);
  await T(id => { const t = MME.shell.cur.rt.test, d = t.eco(); d.states.forEach(s => s.law = { kids: 'fac' }); d.lawc = { [id]: { kids: 'no' } }; t.ecoSet(d); }, id); await settle();
  const Rn = await rows(), opt = Rn.find(r => r.id === id), sv2 = await T(id => (MME.shell.cur.rt.test.eco().lawc || {})[id], id);
  ok(opt.L.kids === 'no' && opt.kw === 0 && sv2 && sv2.kids === 'no', 'a town can opt out of its state\'s child labour, and keeps it with the map', JSON.stringify(sv2));
  // 4. an old map's order of work becomes the laws
  const sid = slaveOk[0][0], sid2 = (slaveOk[1] || slaveOk[0])[0];
  await T(([sid, sid2, id]) => { const t = MME.shell.cur.rt.test, d = t.eco(); d.states.forEach(s => { delete s.law; s.reg = s.id === sid ? 'sweat' : s.id === sid2 ? 'home' : ''; }); delete d.lawc; d.regime = { [id]: 'care' }; t.ecoSet(d); }, [sid, sid2, id]); await settle();
  const cv = await T(() => { const d = MME.shell.cur.rt.test.eco(); return { st: d.states.map(s => [s.id, s.law || null, s.reg || '']), lawc: d.lawc || null, regime: d.regime || null }; });
  const sl1 = cv.st.find(x => x[0] === sid), sl2 = cv.st.find(x => x[0] === sid2);
  ok(sl1[1] && sl1[1].hours === 'long' && !sl1[2], 'a state on long hours of the old order keeps long hours', JSON.stringify(sl1));
  ok(sid === sid2 || (sl2[1] && sl2[1].form === 'home'), 'a state of hand workshops keeps them', JSON.stringify(sl2));
  ok(cv.lawc && cv.lawc[id] && cv.lawc[id].hours === 'two' && cv.lawc[id].safe === 'ins' && (!cv.regime || !Object.keys(cv.regime).length), 'a town of two shifts with care becomes two shifts with insurance', JSON.stringify(cv.lawc));
  // 4b. the table of the laws' numbers: one measure at a time, kept with the map, and reset
  await setLaw({ pris: 'camp' });
  await p.click('#modes button[data-mode="econ"]'); await sl(300); await p.click('#ecoTab button[data-t="states"]').catch(() => {}); await sl(1200);
  const tb = await T(() => { const f = document.querySelector('[data-fold="laws"]'); if (!f) return null; f.open = true; return { opts: f.querySelectorAll('[data-lawsel] option').length, rows: f.querySelectorAll('[data-lawf]').length }; });
  ok(tb && tb.opts === 22 && tb.rows > 5, 'the states tab has the table of the laws\' numbers, every measure but the form of production', JSON.stringify(tb));
  await T(() => { const s = document.querySelector('[data-lawsel]'); s.value = 'pris:camp'; s.dispatchEvent(new Event('change', { bubbles: true })); }); await sl(600);
  await T(() => { const f = document.querySelector('[data-fold="laws"]'); if (f) f.open = true; const el = document.querySelector('[data-lawf="pris:camp:pr"]'); el.value = '0.08'; el.dispatchEvent(new Event('change', { bubbles: true })); }); await settle();
  const Rt = await rows(), sv3 = await T(() => MME.shell.cur.rt.test.eco().laws);
  ok(Rt.every(r => Math.abs(r.pr - 0.08) < 1e-9) && sv3 && sv3.v.pris.camp.pr === 0.08, 'a number set in the table moves every town under that law, and is kept with the map', JSON.stringify(sv3));
  await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(); d.laws = { v: { pris: { camp: { pr: 99 } } }, n: { pris: { camp: 'ค่ายกักกัน' } } }; t.ecoSet(d); }); await settle();
  const Rc = await rows(), nm = await T(() => { const o = [...document.querySelectorAll('select[data-f="law:pris"] option')].map(x => x.textContent); return o; });
  ok(Rc.every(r => Math.abs(r.pr - 0.2) < 1e-9), 'a number out of bounds is held to its bounds', Rc[0].pr);
  ok(nm.includes('ค่ายกักกัน'), 'a measure can be renamed', nm.join(' | '));
  // a state where one hand holds the power keeps the camps quieter
  const sidA = slaveOk[0][0];
  await T(([sid]) => { const t = MME.shell.cur.rt.test, d = t.eco(); d.laws = {}; d.states.forEach(s => { s.law = { pris: 'camp' }; if (s.id === sid) s.gov = 'junta'; else delete s.gov; }); t.ecoSet(d); }, [sidA]); await settle();
  const Ra = await rows(), ua = Ra.filter(r => r.st === sidA), ub = Ra.filter(r => r.st !== sidA && r.st && r.st !== '.');
  ok(ua.length && ub.length && ua.every(r => Math.abs(r.un - 4) < 1e-9) && ub.every(r => Math.abs(r.un - 8) < 1e-9), 'labour camps stir half the unrest under a military government', ua[0] && ua[0].un + ' vs ' + (ub[0] && ub[0].un));
  await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(); d.laws = { v: { pris: { camp: { pr: 0.08 } } } }; t.ecoSet(d); }); await settle();
  await p.click('#ecoTab button[data-t="states"]').catch(() => {}); await sl(1200);
  await T(() => { const f = document.querySelector('[data-fold="laws"]'); if (f) f.open = true; const b = document.querySelector('[data-lawreset]'); if (b) b.click(); }); await settle();
  const sv4 = await T(() => MME.shell.cur.rt.test.eco().laws || null), Rr = await rows();
  ok(!sv4 && Rr.every(r => Math.abs(r.pr - 0.04) < 1e-9), 'the reset brings every measure back to its default', JSON.stringify(sv4));
  // 5. switched off, the laws do nothing
  await T(() => MME.shell.cur.rt.test.hookOff(['lawWork'])); await settle();
  const Rz = await rows(); ok(Rz.every(r => Math.abs(r.out - r.base) < 1e-9 && r.dig === 1 && r.die === 0), 'switched off, no law moves a town', '');
  await T(() => MME.shell.cur.rt.test.hookOff([])); await setLaw({});
  const bc = await T(() => MME.shell.cur.rt.test.badCats()); ok(bc && !bc.length, 'after the tables are rebuilt, every good still has its class (the wild beasts\' goods were lost before v0.34.0)', JSON.stringify(bc));
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
  await browser.close();
  console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
