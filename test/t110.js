// v0.33.0: every modifier that changes a year's numbers changes them: switched off, the year comes out different
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
const EXPECT = ['climNeed', 'fuelMul', 'eraWant', 'eraHeat', 'eraInd', 'eraWork', 'heatPipe', 'eraDig', 'eraHaul', 'eraYield', 'eraMed', 'eraBirth', 'eraLit', 'eraWarm', 'buyPx', 'landSmall', 'localLinks', 'capacity', 'reachKm'].concat((process.env.EXTRA || '').split(',').filter(Boolean));
(async () => {
  const { browser, p, errs } = await open({ w: 1400, h: 900, testmap: process.env.KIND || 'harsh' });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  await sl(5000);
  // a later age in one state, coal, and heating pipes in its largest town, so that every modifier has something to do
  await T(SETUP => { const t = MME.shell.cur.rt.test, d = t.eco(), s = d.states[0]; s.era = 'ind'; s.ern = 'coal'; const P = t.pipe(), E = t.era(); const big = E.filter(x => x.st === s.id).sort((a, b) => b.pop - a.pop)[0]; d.tr = d.tr || {}; d.tr[big.id] = [...new Set([...(d.tr[big.id] || []), 'dheat'])]; if (SETUP) eval(SETUP); t.ecoSet(d); }, process.env.SETUP || '');
  for (let i = 0; i < 3; i++) { await T(() => MME.shell.cur.rt.test.hookOff([])); await settle(); }
  const base = await T(() => MME.shell.cur.rt.test.sig()), ran = await T(() => MME.shell.cur.rt.test.hooks());
  // last year's prices carry into the next, so the same year worked again wobbles a little: that is the floor a change must clear
  await T(() => MME.shell.cur.rt.test.hookOff([])); await settle(); const b2 = await T(() => MME.shell.cur.rt.test.sig());
  const keys = Object.keys(base).filter(k => Math.abs(base[k]) > 1e-6), wob = Object.fromEntries(keys.map(k => [k, Math.abs(base[k] - (b2[k] || 0))])), noise = Math.max(...keys.map(k => wob[k] / Math.abs(base[k]))), tol0 = 5;
  console.log('     wobble of a year worked again', noise.toExponential(2));
  // a modifier with nothing on this map to act on is left out, and said so (one people of the hearth and no warm ground: fuelMul is 1)
  if (await T(() => MME.shell.cur.rt.test.fuelOnes())) { EXPECT.splice(EXPECT.indexOf('fuelMul'), 1); console.log('     fuelMul has nothing to act on here'); }
  if (!(base['m.coal'] > 1e-3)) { EXPECT.splice(EXPECT.indexOf('eraWarm'), 1); console.log('     no coal changes hands here: eraWarm has nothing to act on'); }
  const miss = EXPECT.filter(n => !ran.includes(n));
  ok(!miss.length, 'every modifier ran', miss.join(' '));
  const diff = (a, b, f) => Object.keys(a).filter(k => Math.abs(a[k]) > 1e-6 && Math.abs(a[k] - (b[k] || 0)) > Math.max(1e-3 * Math.abs(a[k]), f * (wob[k] || 0)));   // a change must clear a tenth of a percent and five times the key's own wobble   // last year's prices carry into the next: repeated years wobble by about 1e-4
  for (const n of EXPECT) {
    await T(n => MME.shell.cur.rt.test.hookOff([n]), n); await settle(); await T(n => MME.shell.cur.rt.test.hookOff([n]), n); await settle();
    const s = await T(() => MME.shell.cur.rt.test.sig()), d = diff(base, s, tol0);
    ok(d.length > 0, 'switching off ' + n + ' changes the year', d.slice(0, 6).join(',') + (d.length > 6 ? ' +' + (d.length - 6) : ''));
  }
  for (let i = 0; i < 3; i++) { await T(() => MME.shell.cur.rt.test.hookOff([])); await settle(); }
  const again = await T(() => MME.shell.cur.rt.test.sig());
  // a year worked again carries last year's prices, so switching back lands near the start, not on it: within a hundredth overall
  let dn = 0, dd = 0; for (const k of keys) { dn += Math.abs(base[k] - (again[k] || 0)); dd += Math.abs(base[k]); }
  ok(dn / dd < 0.01, 'with all back on, the year comes back to within a hundredth of where it was', (dn / dd).toExponential(2));
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
  await browser.close(); console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
