// why do people still move into towns with no fuel? who moves in and out of the cold towns short of fuel
const open = require('./_open');
(async () => {
  const { browser, p } = await open({ w: 1400, h: 900, testmap: !process.env.GRES });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const tl = () => T(() => MME.shell.cur.rt.test.tl()), idle = async () => { for (let k = 0; k < 900; k++) { await sl(800); const r = await tl(); if (!r.run && k > 1) return r; } };
  await sl(6000); if (process.env.TUNE) { await T(tu => { const t = MME.shell.cur.rt.test, d = t.eco(); d.tune = Object.assign({}, d.tune || {}, JSON.parse(tu)); t.ecoSet(d); }, process.env.TUNE); await sl(8000); }
  const show = (R, tag) => { const L = R.towns; console.log(tag, 'distance:', JSON.stringify(R.dist)); console.log(tag, 'moves into a colder, worse-fuelled town:', JSON.stringify(R.colder)); const cold = L.filter(x => x.s > 0.05).sort((a, b) => b.s - a.s); const pos = cold.filter(x => (x.inn - x.out) > 0).length, tpos = cold.filter(x => x.tin > x.tout).length;
    console.log(tag, 'cold towns short of fuel', cold.length, '| gaining in the settled picture', pos, '| gaining in the timeline year', tpos);
    for (const x of cold.slice(0, 8)) console.log('  ', x.name, 'fuel', x.ratio && x.ratio.toFixed(2), 'cold', x.cw.toFixed(2), 'hurt', x.s.toFixed(2), 'settled in/out', Math.round(x.inn), Math.round(x.out), 'year in/out', Math.round(x.tin), Math.round(x.tout), 'att', x.att && x.att.toFixed(0)); };
  show(await T(() => MME.shell.cur.rt.test.moveDiag()), 'timeline off:');
  await T(() => { const b = document.querySelector('#tlbar [data-tl="on"]'); if (b) b.click(); }); await sl(2500);
  const y0 = (await tl()).from; await T(y => MME.shell.cur.rt.test.tlGo(y), y0 + 5); await idle();
  show(await T(() => MME.shell.cur.rt.test.moveDiag()), 'year 5:');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
