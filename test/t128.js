// v0.46.2: a canal is still water behind locks. The owner cut a canal between Luxonia and Estrecreek and the line between them
// still sailed round by sea: a canal was costed as a river (0.22 a hex, twice that against the way it was drawn), and under the
// Roman carriage table a coastal lane cost about an eighth of that. Now a canal step costs a sheltered lane's price under the
// map's sea multiplier, the same both ways, and counts toward a line's capacity as sea.
// On a new random map: two coastal towns across an isthmus, whose boats sail far round; a canal cut between them; the line takes it.
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ random: true, size: 'm', seed: +(process.env.SEED || 12), w: 1500, h: 950 });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const ready = () => p.waitForFunction(() => MME.shell.cur && MME.shell.cur.rt && MME.shell.cur.rt.state().editable && MME.shell.cur.rt.state().econ, null, { timeout: 180000 });
  const settle = async () => { await sl(1500); for (let k = 0; k < 60; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(4000); };
  // an isthmus: two coastal land hexes on one sea, a few hexes apart over land, far apart by water
  const pick = await T(() => {
    const t = MME.shell.cur.rt.test, g = t.grid(), gr = t.ground(), N = g.N, C = [];
    for (let i = 0; i < N; i++) C.push(t.hexC(i));
    const dx = Math.hypot(C[1][0] - C[0][0], C[1][1] - C[0][1]), cell = dx * 1.2;
    const bins = new Map(), key = (x, y) => Math.floor(x / cell) + ',' + Math.floor(y / cell);
    C.forEach((c, i) => { const k = key(c[0], c[1]); if (!bins.has(k)) bins.set(k, []); bins.get(k).push(i); });
    const nb = i => { const out = [], cx = Math.floor(C[i][0] / cell), cy = Math.floor(C[i][1] / cell); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const j of bins.get((cx + a) + ',' + (cy + b)) || []) if (j !== i && Math.hypot(C[j][0] - C[i][0], C[j][1] - C[i][1]) < dx * 1.1) out.push(j); return out; };
    const sea = i => gr[i] === 'S', land = i => !sea(i) && gr[i] !== 'L' && gr[i] !== 'M';
    const coast = [];
    for (let i = 0; i < N; i++) if (land(i)) { const w = nb(i).filter(sea); if (w.length) coast.push([i, w[0]]); }
    // water distance from a sea hex, by hex steps
    const wdist = s => { const d = new Int32Array(N).fill(-1); d[s] = 0; let q = [s]; while (q.length) { const nx = []; for (const u of q) for (const v of nb(u)) if (sea(v) && d[v] < 0) { d[v] = d[u] + 1; nx.push(v); } q = nx; } return d; };
    let best = null, tries = 0;
    for (let a = 0; a < coast.length && tries < 160; a += 7) {
      tries++; const [ha, wa] = coast[a], D = wdist(wa);
      for (const [hb, wb] of coast) {
        const d = Math.hypot(C[ha][0] - C[hb][0], C[ha][1] - C[hb][1]) / dx;
        if (d < 4 || d > 9 || D[wb] < 0) continue;
        const r = D[wb] / d;
        if (r >= 3 && (!best || r > best.r)) best = { ha, hb, d: +d.toFixed(1), water: D[wb], r: +r.toFixed(2) };
      }
    }
    return best;
  });
  ok(!!pick, 'an isthmus with a long way round by sea', JSON.stringify(pick));
  if (!pick) { await browser.close(); process.exit(1); }
  const id = await T(() => MME.shell.cur.meta.id);
  await T(async ([id, ha, hb]) => {
    const t = MME.shell.cur.rt.test, A = t.hexC(ha), B = t.hexC(hb);
    const cities = { v: 1, cities: [{ id: 'cA', name: 'เมืองตะวันตก', kind: 'capital', note: '', x: A[0], y: A[1] }, { id: 'cB', name: 'เมืองตะวันออก', kind: 'city', note: '', x: B[0], y: B[1] }], hidden: [] };
    await MME.shell.closeMap(); await MME.store.putDoc(id, 'cities', cities); await MME.shell.openMap(id);
  }, [id, pick.ha, pick.hb]);
  await ready(); await sl(3000);
  // the Roman table, as on the owner's Gresland
  await T(() => { const t = MME.shell.cur.rt.test, e = t.eco(); e.haul = { p: 'roman', v: { sea: 0.12, river: 0.42, small: 1, up: 2, quay: 1, bank: 1, rail: 1, road: 1, land: 1, dens: 1, back: 1 } }; t.ecoSet(e); });
  await settle();
  const line = () => T(() => { const t = MME.shell.cur.rt.test, L = t.lines().find(L => (L.a === 'cA' && L.b === 'cB') || (L.a === 'cB' && L.b === 'cA')); const S = JSON.parse(t.netShape()).L.find(x => (x[2] === 'cA' && x[3] === 'cB') || (x[2] === 'cB' && x[3] === 'cA')); return { wet: L ? L.wet : null, dry: L ? L.dry : null, cost: S ? S[4] : null, f: S ? S[6] : null, g: S ? S[7] : null }; });
  const before = await line();
  ok(before.cost !== null, 'the two towns trade before the canal', JSON.stringify(before));
  await T(([ha, hb]) => { const t = MME.shell.cur.rt.test, A = t.hexC(ha), B = t.hexC(hb), n = 12, pts = []; for (let i = 0; i <= n; i++) pts.push([A[0] + (B[0] - A[0]) * i / n, A[1] + (B[1] - A[1]) * i / n]); t.riverDraw(pts, 'canal'); }, [pick.ha, pick.hb]);
  await settle();
  const after = await line();
  ok(after.wet !== null && after.dry === 0 && after.wet <= Math.ceil(pick.d) + 3, 'the line takes the canal', JSON.stringify({ before, after, isthmus: pick.d, round: pick.water }));
  ok(after.cost < before.cost, 'and costs less than the way round', JSON.stringify([before.cost, after.cost]));
  ok(Math.abs(after.f - after.g) < 0.02 * Math.max(after.f, after.g), 'a canal costs the same both ways (no current)', JSON.stringify([after.f, after.g]));
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
  await browser.close(); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
