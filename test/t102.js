// v0.28.1: frozen waters: rivers, lakes and the coastal sea freeze in the cold, to the eye and in the trade
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000 });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  const tune = async o => { await T(o => { const t = MME.shell.cur.rt.test, d = t.eco(); d.tune = Object.assign({}, d.tune, o); t.ecoSet(d); }, o); await settle(); };
  const wet = () => T(() => MME.shell.cur.rt.test.lines().reduce((a, L) => a + (L.wet || 0), 0));
  // Gresland's year is not divided: the swing between its winter and summer decides how long each water lies frozen
  let I = await T(() => MME.shell.cur.rt.test.ice()); console.log('     ', JSON.stringify({ water: I.water, river: I.river, fish: I.fish }));
  ok(I.river > 0.1, 'Gresland\'s rivers lie frozen part of the year', I.river.toFixed(2));
  ok(I.water > 0, 'and some of its lakes and coastal sea', I.water.toFixed(3));
  ok(I.towns.some(t => t[1] > 0.1), 'some towns fish frozen waters', I.towns.filter(t => t[1] > 0.1).length);
  const w2 = await wet(), f2 = I.fish;
  await tune({ iceCost: 0, iceFish: 0 }); const w0 = await wet(); const I0 = await T(() => MME.shell.cur.rt.test.ice());
  ok(w0 > w2, 'with the ice set to nothing, more goes by water', JSON.stringify({ ice: w2, none: w0 }));
  ok(I0.fish > f2, 'and the fishing is greater', JSON.stringify({ ice: f2, none: I0.fish }));
  await tune({ iceCost: 2, iceFish: 0.7 });
  // to the eye: divide the year, then the coldest season shows frozen waters
  await p.click('#modes button[data-mode="climate"]'); await sl(500); await T(() => { const d = document.querySelector('#clseasbox details'); if (d) d.open = true; }); await sl(200);
  await T(() => { const b = document.querySelector('#clseasbox [data-sa="split"]'); if (b) b.click(); }); await sl(4000); await p.click('#modes button[data-mode="view"]'); await sl(500);
  const S = await T(() => MME.shell.cur.rt.test.surf().seasons); let best = null;
  for (const [id] of S) { await T(id => { let n = 0; while (MME.shell.cur.rt.test.surf().seas !== id && n++ < 9) document.getElementById('seasonBtn').click(); }, id); await sl(1500); const q = await T(() => MME.shell.cur.rt.test.surf()); if (!best || q.stat.snow > best.stat.snow) best = q; }
  ok(best && best.any, 'the coldest season draws its surface, the frozen waters with it', best && best.seas);
  I = await T(() => MME.shell.cur.rt.test.ice()); ok(I.river > 0.1, 'with seasons, the rivers still freeze part of the year', I.river.toFixed(2));
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
  await browser.close(); console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
