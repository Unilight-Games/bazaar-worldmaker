// v0.39.0: a town of canals and a town on islands: trade, health, safety, plague, ground to till
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000, testmap: process.env.TESTMAP_KIND || true });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  const marks = async (id, tr) => { await T(([id, tr]) => { const t = MME.shell.cur.rt.test, d = t.eco(); d.tr = d.tr || {}; if (tr.length) d.tr[id] = tr; else delete d.tr[id]; t.ecoSet(d); }, [id, tr]); await settle(); };
  const W = id => T(id => MME.shell.cur.rt.test.townWater(id), id);
  const part = (w, re) => (w.parts.find(x => re.test(x[0])) || [null, 0])[1];
  await sl(5000);
  // the town with the most trade
  const id = await T(() => { const t = MME.shell.cur.rt.test; return t.cities().map(c => [c.id, t.townWater(c.id).flows]).sort((a, b) => b[1] - a[1])[0][0]; });
  const w0 = await W(id), base = w0.tr.filter(k => k !== 'sewer' && k !== 'canal' && k !== 'island'), sew = w0.tr.includes('sewer');
  if (sew) { await marks(id, base); }
  const wa = await W(id);
  await marks(id, [...base, 'canal']); const w1 = await W(id);
  ok(w1.line < wa.line, 'canals: the lines of trade to the town cost less', JSON.stringify({ before: +wa.line.toFixed(3), canals: +w1.line.toFixed(3) }));
  const c1 = part(w1, /คลองน้ำนิ่งรับของเสีย/), m1 = part(w1, /ยุง/);
  ok(c1 < 0 && m1 <= 0 && w1.health < wa.health, 'canals: still water and mosquitoes cost health', JSON.stringify({ waste: c1, mosquito: m1, health: [Math.round(wa.health), Math.round(w1.health)] }));
  await marks(id, [...base, 'canal', 'sewer']); const w2 = await W(id);
  ok(part(w2, /คลองน้ำนิ่งรับของเสีย/) > c1, 'with water pipes and drains the canals cost less health', part(w2, /คลองน้ำนิ่งรับของเสีย/));
  await marks(id, [...base, 'island']); const w3 = await W(id);
  ok(w3.reach < wa.reach, 'an island: one hex less of ground worked (its fields still follow the land plan, which water limits on a real island)', JSON.stringify({ reach: [wa.reach, w3.reach], grain: [+wa.grain.toFixed(2), +w3.grain.toFixed(2)] }));
  ok(part(w3, /น้ำจืดมีน้อย/) < 0, 'an island: little fresh water costs health', part(w3, /น้ำจืดมีน้อย/));
  await T(() => MME.shell.cur.rt.test.hookOff(['waterTown'])); await settle(); const w4 = await W(id);
  ok(!part(w4, /น้ำจืดมีน้อย/) && w4.reach === w3.reach, 'the switch off takes the water away; the ground stays the mark\'s', '');
  await T(() => MME.shell.cur.rt.test.hookOff([])); await settle();
  // the years: safety and plague
  const tl = () => T(() => MME.shell.cur.rt.test.tl()), idle = async () => { for (let k = 0; k < 600; k++) { await sl(800); const r = await tl(); if (!r.run && k > 1) return r; } };
  await T(() => { const b = document.querySelector('#tlbar [data-tl="on"]'); if (b) b.click(); }); await sl(2500);
  const y0 = (await tl()).from; await T(y => MME.shell.cur.rt.test.tlGo(y), y0 + 2); await idle();
  const dI = await T(id => MME.shell.cur.rt.test.dyn(id), id);
  await marks(id, base); await T(() => MME.shell.cur.rt.test.tlForget()); await T(y => MME.shell.cur.rt.test.tlGo(y), y0); await idle(); await T(y => MME.shell.cur.rt.test.tlGo(y), y0 + 2); await idle();
  const d0 = await T(id => MME.shell.cur.rt.test.dyn(id), id);
  const sI = (dI.sParts.find(x => /ล้อมรอบด้วยน้ำ/.test(x[0])) || [0, 0])[1];
  ok(sI === 6, 'an island is safer: water all round', JSON.stringify(dI.sParts.slice(-3)));
  ok(dI.pr > d0.pr, 'and the plague comes easier by ship', JSON.stringify({ island: +dI.pr.toFixed(4), not: +d0.pr.toFixed(4) }));
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
  await browser.close();
  console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
