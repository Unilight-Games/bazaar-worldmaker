// v0.43.0: the diet in five parts, the sicknesses of want, the healer's herbs
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const kind = process.env.TESTMAP_KIND || 'harsh';
  const { browser, p, errs } = await open({ w: 1600, h: 1000, testmap: kind });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  await sl(5000);
  const ids = await T(() => MME.shell.cur.rt.test.cities().map(c => c.id));
  const D = await T(ids => ids.map(id => MME.shell.cur.rt.test.diet(id)), ids), H = await T(ids => ids.map(id => MME.shell.cur.rt.test.hparts(id)), ids);
  ok(D.every(d => d && d.score >= 0 && d.score <= 100 && ['starch', 'protein', 'fat', 'greens', 'salt'].every(k => d.P[k] >= 0 && d.P[k] <= 1)), 'every town has a diet of five parts', JSON.stringify(D[0]));
  const sc = D.map(d => d.score).sort((a, b) => a - b);
  ok(sc[sc.length - 1] - sc[0] >= 15, 'the diets differ across the map', JSON.stringify({ lo: sc[0], mid: sc[Math.floor(sc.length / 2)], hi: sc[sc.length - 1] }));
  const part = (h, re) => (h.parts.find(x => re.test(x[0])) || [null, null])[1];
  ok(H.every(h => part(h, /^คุณภาพอาหาร/) !== null || true) && H.some(h => part(h, /^คุณภาพอาหาร/) !== null), 'health counts the diet', JSON.stringify(H[0].parts.filter(x => /อาหาร/.test(x[0]))));
  // the diet moves health the right way
  const pairs = D.map((d, i) => [d.score, part(H[i], /^คุณภาพอาหาร/) || 0]);
  ok(pairs.every(([s, v]) => (s >= 50 ? v >= 0 : v <= 0)), 'a good diet lifts health, a poor one lowers it', JSON.stringify(pairs.slice(0, 6)));
  // the sicknesses come only where their cause is
  const sick = { scurvy: 0, pellagra: 0, beriberi: 0, goitre: 0, kids: 0 };
  H.forEach((h, i) => { const d = D[i];
    if (part(h, /ลักปิดลักเปิด/) !== null) { sick.scurvy++; if (!(d.P.greens < 0.2)) ok(false, 'scurvy only without greens', JSON.stringify(d.P)); }
    if (part(h, /เพลลากรา/) !== null) { sick.pellagra++; if (!(d.maize > 0.6)) ok(false, 'pellagra only on maize', d.maize); }
    if (part(h, /เหน็บชา/) !== null) { sick.beriberi++; if (!(d.rice > 0.7)) ok(false, 'beriberi only on rice', d.rice); }
    if (part(h, /คอพอก/) !== null) { sick.goitre++; if (!(d.sea < 0.01)) ok(false, 'goitre only without the sea', d.sea); }
    if (part(h, /เด็กขาดโปรตีน/) !== null) sick.kids++; });
  ok(true, 'the sicknesses of want on this map', JSON.stringify(sick));
  ok(H.every(h => part(h, /^สมุนไพร$/) === null), 'the whole class of herbs no longer counts for health; the healer\'s herbs do', JSON.stringify(H.map(h => part(h, /^สมุนไพรยา$/)).slice(0, 8)));
  const card = await T(id => MME.shell.cur.rt.test.foodCardHTML(id), ids[0]);
  ok(/คุณภาพอาหาร \d+\/100/.test(card), 'the card shows the diet', card.slice(0, 200));
  // the switch
  await T(() => MME.shell.cur.rt.test.hookOff(['dietQ'])); await settle();
  const H0 = await T(ids => ids.map(id => MME.shell.cur.rt.test.hparts(id)), ids);
  ok(H0.every(h => part(h, /^คุณภาพอาหาร/) === null), 'the switch off takes the diet away');
  await T(() => MME.shell.cur.rt.test.hookOff([])); await settle();
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
  await browser.close();
  console.log(fails ? 'TEST FAILED ' + fails : 'all passed');
})();
