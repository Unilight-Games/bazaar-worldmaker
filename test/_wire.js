// the wiring audit: each lever pulled alone against one baseline, and what every community figure did
const open = require('./_open');
(async () => {
  const { browser, p, errs } = await open({ w: 1400, h: 900 });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { await sl(1200); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3200); };
  const base = await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(), g = t.grid(); let cells = ''; const w = [], e = [], all = [];
    for (let i = 0; i < g.N; i++) { const c = i % g.COLS, r = (i / g.COLS) | 0; const L = c < g.COLS / 2; cells += r > g.ROWS * 0.05 && r < g.ROWS * 0.95 && c > g.COLS * 0.03 && c < g.COLS * 0.97 ? (L ? 'A' : 'B') : '.'; (L ? w : e).push(i); all.push(i); }
    d.cells = cells; d.states = [{ id: 'A', name: 'ก', color: '#aa3333', sys: 'merc', gov: 'absmon', rel: {} }, { id: 'B', name: 'ข', color: '#3355aa', sys: 'merc', gov: 'absmon', rel: {} }];
    d.cul = [{ id: 'c1', name: 'วัฒนธรรม', col: '#996633', tr: [] }]; d.culc = { c1: all }; d.rel = [{ id: 'r1', name: 'ศาสนา', col: '#777777', tr: [] }]; d.relc = { r1: all };
    d.kin = [{ id: 'k1', name: 'หนึ่ง', col: '#aa7733' }, { id: 'k2', name: 'สอง', col: '#33aa77' }]; d.kinc = { k1: w, k2: e };
    d.wild = { wolf: { use: 1, danger: 0 }, bear: { use: 1, danger: 0 }, tiger: { use: 1, danger: 0 }, boar: { use: 1, danger: 0 } };
    return JSON.stringify(d); });
  const run = async f => { await T(([b, f]) => { const t = MME.shell.cur.rt.test, d = JSON.parse(b); new Function('d', f)(d); t.ecoSet(d); }, [base, f || '']); await settle(); return T(() => MME.shell.cur.rt.test.wire()); };
  const B = await run('');
  const L = [
    ['race big body', "d.kin[0].size=2.5"], ['race farmers', "d.kin[0].work={farm:2,herd:2}"], ['race hardy', "d.kin[0].res=2"], ['race undying', "d.kin[0].life=100"],
    ['race hates', "const odd = d.kinc.k1.filter((_, i) => i % 2); d.kinc.k1 = d.kinc.k1.filter((_, i) => !(i % 2)); d.kinc.k2 = d.kinc.k2.concat(odd); d.kin[0].rel={k2:-1}; d.kin[1].rel={k1:-1}"],
    ['race too hot', "d.kin[0].th=0"], ['race long-lived', "d.kin[0].life=3"], ['race frail', "d.kin[0].res=-2"],  ['academy everywhere', "d.edu={}; for (const c of MME.shell.cur.rt.test.cityAll()) d.edu[c.id]=['academy','town']"],
    ['state school policy', "d.states[0].edu='public'"], ['wall+fort', "d.tr={}; for (const c of MME.shell.cur.rt.test.cityAll()) d.tr[c.id]=['wall','fort']"],
    ['hospital+sewer', "d.tr={}; for (const c of MME.shell.cur.rt.test.cityAll()) d.tr[c.id]=['hospital','sewer']"], ['culture feud', "d.cul[0].tr=['bloodfeud']"],
    ['faith healers', "d.rel[0].tr=['healers']"], ['sanitation strict', "d.states[0].san='strict'"], ['beasts deadly', "for (const k in d.wild) d.wild[k].danger=5"],
    ['heavy land tax', "d.states[0].fisc={land:0.35}"],
  ];
  const keys = ['well', 'stab', 'inc', 'incf', 'hs', 'life', 'b', 'd', 'u', 'sf', 'lit', 'fr', 'att', 'ctrl', 'pros'];
  const rows = [];
  for (const [n, f] of L) {
    const A = await run(f), bm = new Map(B.map(x => [x.id, x])), out = {};
    for (const k of keys) { let s = 0, m = 0; for (const a of A) { const b = bm.get(a.id); if (!b || a[k] == null || b[k] == null) continue; const dlt = a[k] - b[k], sc = k === 'incf' ? Math.max(1e-6, Math.abs(b.inc)) : Math.max(1e-6, Math.abs(b[k]) + (k === 'inc' ? 0 : 1)); s += k === 'inc' || k === 'incf' ? dlt / sc : dlt; m++; } out[k] = m ? s / m : 0; }
    rows.push([n, out]); console.log(n.padEnd(20), keys.map(k => (k + ' ' + (k === 'inc' || k === 'incf' ? (100 * out[k]).toFixed(1) + '%' : out[k].toFixed(k === 'b' || k === 'd' || k === 'fr' ? 3 : 1))).padEnd(13)).join(''));
  }
  require('fs').writeFileSync('test/shots/wire.json', JSON.stringify(rows));
  console.log(errs.join(' | ') || 'no errors'); await browser.close();
})();
