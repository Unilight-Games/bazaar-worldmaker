// v0.41.0: the peoples of the wild by the square kilometre, and the head of the wild beasts
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000, testmap: process.env.TESTMAP_KIND || true });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  await sl(5000);
  // a people on ten hexes, thin
  const kid = await T(() => { const d = MME.shell.cur.rt.test.eco(); return (d.kin || [])[0] && d.kin[0].id; });
  ok(!!kid, 'the test map has a people', kid);
  const hexes = await T(() => MME.shell.cur.rt.test.landList(10));
  ok(hexes.length === 10, 'ten land hexes to put the people on', hexes.join());
  const counts = {};
  for (const d of [1, 2, 3]) counts[d] = await T(([id, L, d]) => MME.shell.cur.rt.test.kinWildSet(id, L, d), [kid, hexes, d]);
  const info = await T(() => MME.shell.cur.rt.test.mapInfo());
  const area = 0.866 * info.km * info.km;
  ok(counts[1].n >= 10 * Math.max(1, area / 100 * 1 * 0.3) && counts[1].n <= 10 * Math.max(1, area / 100 * 3 * 1.3) + 10, 'thin: 1 to 3 people per 100 km² over the hex', JSON.stringify({ km: info.km, area: Math.round(area), n: counts[1].n }));
  ok(counts[3].n > counts[2].n && counts[2].n > counts[1].n, 'thicker is more', JSON.stringify([counts[1].n, counts[2].n, counts[3].n]));
  const lab = await T(() => MME.shell.cur.rt.test.kinWildLabel(2));
  ok(/คนต่อ 100 ตร\.กม\./.test(lab), 'the card names the thickness per 100 km² and per hex', lab);
  await T(() => MME.shell.cur.rt.test.hookOff(['wildArea'])); await sl(800);
  const old = await T(id => MME.shell.cur.rt.test.kinWildSum(id), kid);
  ok(old.n <= 10 * 100 && old.n >= 10 * 30 * 0.3, 'the switch off gives the old counts per hex (30 to 100 a hex, thick)', old.n);
  await T(() => MME.shell.cur.rt.test.hookOff([])); await sl(800);
  // the beasts: head counts, and a thicker kind gives more
  const H = await T(() => MME.shell.cur.rt.test.wildHeads());
  const kinds = Object.entries(H).filter(([, v]) => v > 0);
  ok(kinds.length >= 3, 'the beasts of the map have head counts', JSON.stringify(H));
  const pick = kinds.sort((a, b) => b[1] - a[1])[0][0];
  const sum = () => T(s => { const t = MME.shell.cur.rt.test; let a = 0; for (const c of t.cities()) { const w = t.wildOf(c.id); if (!w) continue; } const E = t.econ(); return t.goodSum ? t.goodSum('an.' + s + '.protein') + t.goodSum('an.' + s + '.cloth') + t.goodSum('an.' + s + '.luxury') + t.goodSum('an.' + s + '.fuel') : null; }, pick);
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  const y0 = await sum();
  const k0 = await T(s => MME.shell.cur.rt.test.wildKm(s, null), pick);
  await T(([s, v]) => MME.shell.cur.rt.test.wildKm(s, v), [pick, k0 * 2]); await settle();
  const y1 = await sum(), H1 = await T(() => MME.shell.cur.rt.test.wildHeads());
  ok(H1[pick] > H[pick] * 1.8, 'twice the head per km², about twice the head', JSON.stringify({ s: pick, before: H[pick], after: H1[pick] }));
  ok(y1 > y0 * 1.3, 'and the hunters take more', JSON.stringify({ before: y0, after: y1 }));
  await T(s => MME.shell.cur.rt.test.wildKm(s, null), pick);
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
  await browser.close();
  console.log(fails ? 'TEST FAILED ' + fails : 'all passed');
})();
