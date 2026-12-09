// v0.50.0: people fitted to what a community can feed (29zzu). On the system test map: the table of communities sifts the towns
// short of food, all are ticked, and "ปรับคนให้พอมีพอกิน" lists a first guess, then cuts the hungry towns a step at a time, working
// the year out between steps, until each eats at least 105% of its need or stops for a reason the result names (food sold away,
// land that feeds almost no one, or well-being held down by something else). The counts are written as counts of the owner's own,
// towns not ticked keep their counts, nothing grows unless asked, a cut that does not feed a town is taken back, and the result's
// own button (or one step of the economy's undo) brings every count back. The community's
// own form has the same button for itself. No town of the test map runs out of land, even at 5 km a hex (tried: two at 10 km,
// and cutting them did not feed them), so the crowded city is measured on Gresland at the middle level (the v0.50.0 notes).
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ testmap: true, w: 1536, h: 900 });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  await p.waitForFunction(() => MME.shell.cur.rt.test.cities().length > 10, null, { timeout: 60000 }); await sl(3000);
  const settle = async () => { for (let n = 0, last = -1; n < 40; n++) { await sl(900); const v = await T(() => { const e = MME.shell.cur.rt.test.econ(); return e ? e.ver : -1; }); if (v === last && v >= 0) return; last = v; } };
  const R0 = await T(() => MME.shell.cur.rt.test.fitRead()), by0 = Object.fromEntries(R0.map(r => [r.id, r]));
  const hungry = R0.filter(r => r.need > 0 && r.cov < 0.9).map(r => r.id);
  ok(hungry.length >= 10, 'the test map has hungry towns to fit', `${hungry.length} of ${R0.length} eat under 90% of their need`);
  // ---- the table: tick the hungry ----
  await p.click('#mtable'); await sl(400);
  await p.selectOption('#ctShort', 'food'); await sl(300);
  await p.click('#ctAll'); await sl(200);
  const ticked = await T(() => MME.shell.cur.rt.test.ctView().sel);
  ok(ticked.length > 0 && await T(() => !document.getElementById('ctFit').disabled), 'ticking the rows short of food offers the button', `${ticked.length} ticked`);
  const pop0 = await T(() => Object.assign({}, MME.shell.cur.rt.test.eco().pop || {})), undo0 = await T(() => MME.shell.cur.rt.state().undo);
  const others = R0.filter(r => !ticked.includes(r.id)).map(r => r.id);
  const ppl0 = await T(() => Object.fromEntries(MME.shell.cur.rt.test.gdp().map(r => [r.id, r.people])));
  await p.click('#ctFit'); await sl(300);
  const plan = await T(() => (document.querySelector('.ctfit') || {}).textContent || '');
  ok(/รอบแรกจะลองลด/.test(plan) && /ราว/.test(plan) && await T(() => !!document.getElementById('ctFitGo')), 'it first shows a guess, and changes nothing yet', plan.slice(0, 120));
  ok(JSON.stringify(await T(() => MME.shell.cur.rt.test.eco().pop || {})) === JSON.stringify(pop0), 'the guess writes no count');
  const t0 = Date.now(); await p.click('#ctFitGo');
  await p.waitForFunction(() => { const b = document.querySelector('.ctfit'); return b && /ปรับแล้ว/.test(b.textContent); }, null, { timeout: 120000 }); const ms = Date.now() - t0;
  await settle();
  const res = await T(() => document.querySelector('.ctfit').textContent);
  const R1 = await T(() => MME.shell.cur.rt.test.fitRead()), by1 = Object.fromEntries(R1.map(r => [r.id, r])), pop1 = await T(() => MME.shell.cur.rt.test.eco().pop || {});
  const fed0 = ticked.filter(id => by0[id].cov >= 0.98).length, fed1 = ticked.filter(id => by1[id] && by1[id].cov >= 0.98).length;
  const cutIds = ticked.filter(id => pop1[id] > 0 && pop1[id] < (pop0[id] || by0[id].base) - 1);
  // a town with land enough keeps a cut only if it comes to eat its fill (cut no further than half); one short of land may be cut
  // further. Most hungry towns of the test map are poor rather than crowded, so few are cut, and none comes to eat less
  const keptOk = cutIds.filter(id => by1[id] && (by1[id].cov >= 0.98 || by0[id].lack > 0.05) && pop1[id] >= 0.5 * (pop0[id] || by0[id].base) - 10 || by0[id].lack > 0.05);
  ok(keptOk.length === cutIds.length && ticked.every(id => !by1[id] || by1[id].cov >= by0[id].cov - 0.03), 'a cut is kept only where it feeds the town, never past half where land is enough, and no town eats less', `${cutIds.length} cut; ${fed0} -> ${fed1} of ${ticked.length} eat their fill (${(ms / 1000).toFixed(1)} s); ` + cutIds.map(id => `${id} ${Math.round(pop0[id] || by0[id].base)}->${pop1[id]} ${(100 * by0[id].cov).toFixed(0)}%->${(100 * by1[id].cov).toFixed(0)}%`).join(', '));
  const cut = ticked.filter(id => pop1[id] > 0 && pop1[id] < (pop0[id] || by0[id].base) - 1);
  ok(cut.every(id => pop1[id] >= 0.05 * (pop0[id] || by0[id].base) - 10), 'the counts are written as the owner\'s own, and none below a twentieth of what the town had', `${cut.length} towns cut`);
  ok(ticked.every(id => !(pop1[id] > (pop0[id] || by0[id].base) + 10)), 'nothing grows unless asked');
  ok(others.every(id => (pop1[id] || 0) === (pop0[id] || 0) && by1[id] && Math.abs(by1[id].base - by0[id].base) < 1), 'towns not ticked keep their counts', `${others.length} towns`);
  ok(/ปรับแล้ว/.test(res) && /ประชากรทั้งแผนที่/.test(res) && /(พอแล้ว|ขายอาหารออก|ผิดชนิด|หนึ่งในยี่สิบ|ความเป็นอยู่ยังต่ำ|ครึ่งหนึ่ง|ที่ดินไม่พอ)/.test(res), 'the result names what each town came to and why', res.slice(0, 160));
  const why = await T(() => [...document.querySelectorAll('.ctfit .fittab tbody tr')].map(tr => tr.lastElementChild.textContent));
  ok(why.length > 0 && why.every(w => w.trim().length > 0), 'every row of the result has its reason', why.slice(0, 4).join(' | '));
  // the result's own button, and the economy's undo
  await p.click('#ctFitUndo'); await settle();
  const popU = await T(() => MME.shell.cur.rt.test.eco().pop || {});
  ok(JSON.stringify(popU) === JSON.stringify(pop0), 'the result\'s button brings every count back', `${Object.keys(pop1).length} counts -> ${Object.keys(popU).length}`);
  await T(ids => MME.shell.cur.rt.test.fitRun(ids, false), ticked); await settle();
  const popF = await T(() => Object.keys(MME.shell.cur.rt.test.eco().pop || {}).length);
  await p.click('#ctClose'); await p.click('#modes button[data-mode="econ"]'); await sl(300);
  await T(() => document.getElementById('ecoUndo').click()); await settle();
  const popE = await T(() => MME.shell.cur.rt.test.eco().pop || {});
  ok(popF > Object.keys(pop0).length && JSON.stringify(popE) === JSON.stringify(pop0), 'and so does one step of the economy\'s undo', `${popF} counts -> ${Object.keys(popE).length}`);
  // growing, when asked: a town with food to spare
  const rich = R0.filter(r => r.need > 0 && r.cov >= 0.98 && r.q >= 2 && (r.well == null || r.well >= 50)).sort((a, b) => b.q - a.q)[0];
  if (rich) {
    const out = await T(id => MME.shell.cur.rt.test.fitRun([id], true), rich.id); await settle();
    const x = out && out.res[0];
    ok(!!x && x.to > x.from && x.to <= 3 * x.from + 10, 'asked to, a town with food to spare takes more people, at most three times', x ? `${x.from} -> ${x.to}, food ${(100 * x.cov0).toFixed(0)}% -> ${(100 * x.cov).toFixed(0)}%` : 'no result');
    await T(() => document.getElementById('ecoUndo').click()); await settle();
  } else ok(false, 'a town with food to spare is there to grow');
  // ---- the community's own form ----
  const one = R0.filter(r => r.need > 0 && r.cov < 0.6 && r.q < 0.6).sort((a, b) => b.base - a.base)[0];
  await T(() => MME.shell.cur.rt.test.tool({ mode: 'city' })); await sl(300);
  await T(id => MME.shell.cur.rt.test.findGo('c', id), one.id); await sl(500);   // in the city mode the search chooses the community on its form
  const hasBtn = await T(() => { const b = document.getElementById('cfFit'); return !!b && b.offsetParent !== null; });
  ok(hasBtn, 'the community\'s form has the button');
  await p.click('#cfFit'); await sl(300);
  const note = await T(() => document.getElementById('cfFitNote').textContent);
  ok(/อาหารตอนนี้/.test(note) && /ราว/.test(note), 'and shows its guess first', note.slice(0, 100));
  await p.click('#cfFitNote [data-fitgo]'); await p.waitForFunction(() => /→/.test(document.getElementById('cfFitNote').textContent) && !/กำลังคิด/.test(document.getElementById('cfFitNote').textContent), null, { timeout: 60000 }); await settle();
  const after = await T(id => ({ pop: (MME.shell.cur.rt.test.eco().pop || {})[id], field: document.getElementById('cfPop').value, note: document.getElementById('cfFitNote').textContent }), one.id);
  ok((after.pop > 0 && after.pop < one.base && +after.field === after.pop) || (!after.pop && after.field === '' && /ครึ่งหนึ่ง|ผิดชนิด|ขายอาหารออก/.test(after.note)), 'then writes the town\'s count into its field, or says why it left it', `${Math.round(one.base)} -> ${after.pop}: ${after.note.slice(0, 90)}`);
  ok(errs.length === 0, 'no errors on the page', errs.slice(0, 3).join(' | '));
  console.log(fails ? `FAILED ${fails}` : 'ALL OK'); await browser.close(); process.exit(fails ? 1 : 0);
})().catch(e => { console.error('TEST FAILED', e); process.exit(1); });
