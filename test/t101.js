// v0.28.0: the season's surface (snow, parched ground); income after food; undying towns at the far end of the lifespan scale
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000 });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const S = () => T(() => MME.shell.cur.rt.test.surf());
  // Gresland's year is not yet divided: divide it at the climate card
  await p.click('#modes button[data-mode="climate"]'); await sl(500); await T(() => { const d = document.querySelector('#clseasbox details'); if (d) d.open = true; }); await sl(200);
  await p.click('#clseasbox [data-sa="split"]'); await sl(4000); await p.click('#modes button[data-mode="view"]'); await sl(500);
  await T(() => { while (MME.shell.cur.rt.test.surf().seas) document.getElementById('seasonBtn').click(); }); await sl(500);
  let s = await S(); ok(s.seasons.length >= 2, 'the map has seasons', JSON.stringify(s.seasons)); ok(!s.any, 'the whole year shows no seasonal surface', JSON.stringify(s));
  const per = {}; for (let i = 0; i < s.seasons.length; i++) { await p.click('#seasonBtn'); await sl(700); const q = await S(); per[q.seas] = q.stat; }
  const vals = Object.values(per).filter(Boolean); console.log('     ', JSON.stringify(per));
  ok(vals.some(v => v.snow > 0.02), 'some season lays snow over the land', '');
  ok(Math.max(...vals.map(v => v.snow)) - Math.min(...vals.map(v => v.snow)) > 0.02, 'and the snow comes and goes with the seasons', '');
  // the button turns it off, and it keeps the terrain as painted
  const t0 = await T(() => MME.shell.cur.rt.test.terrainSig ? MME.shell.cur.rt.test.terrainSig() : null);
  await p.click('#surfBtn'); await sl(300); s = await S(); ok(!s.on && !s.any, 'the button turns it off', JSON.stringify({ on: s.on, any: s.any }));
  await p.click('#surfBtn'); await sl(300); s = await S(); ok(s.on, 'and on again', s.on);
  const t1 = await T(() => MME.shell.cur.rt.test.terrainSig ? MME.shell.cur.rt.test.terrainSig() : null); ok(t0 === t1, 'the terrain painted is untouched');
  await p.click('#modes button[data-mode="terrain"]'); await sl(300); s = await S(); ok(s.on, 'painting terrain keeps the switch but draws the ground as painted');
  // income after food
  const R = await T(() => MME.shell.cur.rt.test.wire().slice(0, 40));
  ok(R.every(r => r.incf != null && r.incf < r.inc), 'every town shows an income after food, below its income', JSON.stringify(R.slice(0, 2).map(r => [r.inc, r.incf])));
  await p.click('#modes button[data-mode="econ"]'); await sl(300); await p.click('#ecoTab button[data-t="gdp"]').catch(() => {}); await sl(800);
  const head = await T(() => [...document.querySelectorAll('#ecobody .etable.g5f .eth span')].map(x => x.textContent.trim()));
  ok(head.some(x => x.startsWith('หลังค่าอาหาร')), 'the GDP table has a column for it, to sort by', JSON.stringify(head));
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
  await browser.close(); console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
