// v0.34.0: thirty years under each labour law on both test maps (the second in the age of industry): no law is better than the
// plain one in everything, and the dark ones gain early and pay later
const { execFile } = require('child_process');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
const LAWS = [{}, { hours: 'two' }, { hours: 'long' }, { hours: 'non' }, { kids: 'app' }, { kids: 'fac' }, { kids: 'mine' }, { pris: 'lease' }, { pris: 'camp' }, { safe: 'ins' }, { harv: 'levy' }, { ten: 'serf' }];
const DARK = new Set(['hours:non', 'kids:fac', 'kids:mine', 'pris:lease', 'pris:camp', 'ten:serf']), PAID = new Set(['hours:two', 'safe:ins']);
const run = (KIND, ERA, LAW) => new Promise(res => execFile('node', [__dirname + '/_law30.js'], { env: Object.assign({}, process.env, { KIND, ERA, LAW: JSON.stringify(LAW) }), timeout: 900000 }, (e, so) => { const l = String(so || '').split('\n').find(x => x.startsWith('{')); res(l ? JSON.parse(l) : null); }));
(async () => {
  for (const [KIND, ERA] of [['harsh', ''], ['mild', 'ind']]) {
    const R = [], q = LAWS.slice(); const work = async () => { while (q.length) { const L = q.shift(); R.push([L, await run(KIND, ERA, L)]); } };
    await Promise.all([work(), work(), work()]);
    const B = R.find(([L]) => !Object.keys(L).length)[1];
    ok(B && !B.errs, KIND + ': the plain law runs thirty years', B && B.at[30].p);
    for (const [L, r] of R) {
      const k = Object.entries(L).map(([a, b]) => a + ':' + b)[0]; if (!k) continue;
      if (!r) { ok(false, KIND + ' ' + k + ' ran'); continue; }
      const a5 = r.at[5], a30 = r.at[30], b5 = B.at[5], b30 = B.at[30], pc = (x, y) => 100 * (x / y - 1);
      const loss = [pc(a30.made, b30.made) < -0.5 && 'made', pc(a30.p, b30.p) < -0.5 && 'people', a30.hs - b30.hs < -0.5 && 'health', a30.lit - b30.lit < -0.5 && 'literacy', a30.u - b30.u > 0.5 && 'unrest'].filter(Boolean);
      const row = `made ${pc(a5.made, b5.made).toFixed(1)}%→${pc(a30.made, b30.made).toFixed(1)}% people ${pc(a30.p, b30.p).toFixed(1)}% health ${(a30.hs - b30.hs).toFixed(1)} literacy ${(a30.lit - b30.lit).toFixed(1)} unrest ${(a30.u - b30.u).toFixed(1)}`;
      ok(!r.errs, KIND + ' ' + k + ': no page errors', r.errs);
      if (DARK.has(k)) {
        ok(pc(a5.made, b5.made) > 0, KIND + ' ' + k + ' (dark): gains in the first years', row);
        ok(loss.length >= 2, KIND + ' ' + k + ' (dark): pays in two things or more after thirty years', loss.join(' '));
      } else ok(loss.length >= 1 || PAID.has(k), KIND + ' ' + k + ': is not better than the plain law in everything' + (PAID.has(k) ? ' (it costs the town money)' : ''), (loss.join(' ') || '-') + ' · ' + row);
    }
  }
  console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})();
