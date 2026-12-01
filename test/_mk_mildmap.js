// v0.33.0: builds "แผนที่ทดสอบระบบ (อบอุ่น)": a temperate, fed map, the plain counterpart of the harsh test map. Three states,
// one people, one faith, towns on rivers, on the coast and on dry ground, coal in its hills. Saved as test/shots/mildmap.mapmaker.json.
const open = require('./_open'), fs = require('fs');
const SEED = +(process.env.SEED || 4417), NT = +(process.env.NTOWN || 60);
(async () => {
  const { browser, p, errs } = await open({ random: true, size: process.env.SIZE || 'm', seed: SEED, title: 'แผนที่ทดสอบระบบ (อบอุ่น)', land: 55, km: 40, climate: process.env.CLIM || 'temperate', w: 1500, h: 950 });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const ready = () => p.waitForFunction(() => MME.shell.cur && MME.shell.cur.rt && MME.shell.cur.rt.state().editable && MME.shell.cur.rt.state().econ, null, { timeout: 180000 });
  const settle = async () => { await sl(1500); for (let k = 0; k < 60; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(4000); };
  const reopen = async (id, docs) => { await T(async ([id, docs]) => { await MME.shell.closeMap(); for (const [k, v] of Object.entries(docs)) await MME.store.putDoc(id, k, v); await MME.shell.openMap(id); }, [id, docs]); await ready(); await sl(3000); };
  const id = await T(() => MME.shell.cur.meta.id);
  const plan = await T(([NT, MIND]) => {
    const t = MME.shell.cur.rt.test, g = t.grid(), gr = t.ground(), N = g.N, C = g.COLS; let sd = 4417; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const water = b => b === 'S' || b === 'L', xy = i => t.hexC(i), d2 = (a, b) => { const A = xy(a), B = xy(b); return Math.hypot(A[0] - B[0], A[1] - B[1]); };
    const RVH = new Set(t.riverHexes()), land = []; for (let i = 0; i < N; i++) if (!water(gr[i]) && gr[i] !== 'n' && gr[i] !== 'M') land.push(i);
    const nb = i => { const r = (i / C) | 0, c = i % C, o = []; for (const [dr, dc] of [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const rr = r + dr, cc = c + dc; if (rr >= 0 && cc >= 0 && cc < C && rr * C + cc < N) o.push(rr * C + cc); } return o; };
    const coast = i => nb(i).some(j => gr[j] === 'S'), river = i => RVH.has(i) || nb(i).some(j => RVH.has(j));
    const pick = [], minD = xy(C)[0] * MIND, ok = i => pick.every(j => d2(i, j) > minD);
    // a third on rivers, a third on the coast, a third on dry ground
    const pools = [land.filter(i => river(i) && !coast(i)), land.filter(coast), land.filter(i => !river(i) && !coast(i))];
    for (let k = 0; k < 40000 && pick.length < NT; k++) { const L = pools[pick.length % 3]; if (!L.length) continue; const i = L[(rnd() * L.length) | 0]; if (ok(i)) pick.push(i); }
    const caps = [pick[0]]; while (caps.length < 3) { let best = -1, bd = -1; for (const i of pick) { const d = Math.min(...caps.map(j => d2(i, j))); if (d > bd) { bd = d; best = i; } } caps.push(best); }
    const names = ['ลิเวน', 'มาร์ดอน', 'ซิลบรู', 'ออเรล', 'เพนวิค', 'ทาเลน', 'ฮอลเมอร์', 'แอชฟอร์ด', 'คอร์วัล', 'เวสเทน', 'บริมลีย์', 'ดาร์เนล', 'ฟอสวิค', 'เกลนมอร์', 'ไฮธ์', 'ไอเวล', 'เคลลิน', 'ลอนเดล', 'เมอร์รัน', 'นอร์ธัม', 'โอเคิร์น', 'พรีสตัน', 'ควินเนล', 'รอสเวล', 'แซนด์วิค', 'ทอร์ฟิลด์', 'อัลเวน', 'เวลบี', 'วินเทอร์', 'ยาร์โรว์', 'เซลมอร์', 'แอมเบิล', 'บาร์ลิน', 'ซินเดอร์', 'ดีลมอร์', 'เอ็ดวิน'];
    // most people live in villages, as in a world before the great towns: two cities, six towns, the rest villages and hamlets
    const kinds = NT > 60 ? (n => n % 25 === 0 ? 'city' : n % 7 === 0 ? 'town' : n % 6 === 0 ? 'hamlet' : 'village') : (n => n < 3 ? 'city' : n < 9 ? 'town' : n % 6 === 0 ? 'hamlet' : 'village');
    const cities = pick.map((i, n) => { const [x, y] = xy(i); const cap = caps.indexOf(i); return { id: 'mm' + n, name: names[n % names.length], kind: cap >= 0 ? 'capital' : kinds(n), note: '', x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, h: i, coast: coast(i), river: river(i) }; });
    const CIMP = { capital: 3, city: 3, town: 2, village: 1, hamlet: 1 }, cls = (a, b) => { const m = Math.min(CIMP[a.kind] || 2, CIMP[b.kind] || 2); return m >= 3 ? 'royal' : m >= 2 ? 'laterite' : 'cart'; };
    const seen = new Set(), routes = [];
    for (const a of cities) { const L = cities.filter(b => b !== a).map(b => [b, Math.hypot(a.x - b.x, a.y - b.y)]).sort((p, q) => p[1] - q[1]).slice(0, 2); for (const [b] of L) { const k = [a.id, b.id].sort().join('|'); if (seen.has(k)) continue; seen.add(k); routes.push({ id: 'r' + routes.length, t: 'road', cls: cls(a, b), a: a.id, b: b.id, via: [] }); } }
    return { cities, caps: caps.map(i => pick.indexOf(i)), routes, mix: [cities.filter(c => c.river && !c.coast).length, cities.filter(c => c.coast).length, cities.filter(c => !c.river && !c.coast).length] };
  }, [NT, +(process.env.MIND || 0.055)]);
  // the fields: dry ground, scrub and forest round each settlement (two hexes) cleared to grass, as a settled temperate land is
  const terr = await T(async ([id, hs]) => { const t = MME.shell.cur.rt.test, g = t.grid(), gr = t.ground(), C = g.COLS, N = g.N, d = await MME.store.getDoc(id, 'terrain'); const cells = d.cells.split('');
    const nb = i => { const r = (i / C) | 0, c = i % C, o = []; for (const [dr, dc] of [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const rr = r + dr, cc = c + dc; if (rr >= 0 && cc >= 0 && cc < C && rr * C + cc < N) o.push(rr * C + cc); } return o; };
    let n = 0; for (const h of hs) { let ring = new Set([h]); for (let k = 0; k < 2; k++) for (const u of [...ring]) for (const v of nb(u)) ring.add(v); for (const i of ring) if ('dxfoj'.includes(gr[i])) { cells[i] = i % 3 ? 'g' : 'v'; n++; } }
    d.cells = cells.join(''); return { d, n }; }, [id, plan.cities.map(c => c.h)]);
  console.log('cleared to fields', terr.n);
  await reopen(id, { terrain: terr.d, cities: { v: 1, cities: plan.cities.map(({ id, name, kind, note, x, y }) => ({ id, name, kind, note, x, y })), hidden: [] }, routes: { v: 1, routes: plan.routes, hidden: [] } });
  console.log('communities', plan.cities.length, 'river/coast/dry', plan.mix.join('/'));
  await T(plan => {
    const t = MME.shell.cur.rt.test, d = t.eco(), g = t.grid(), gr = t.ground(), N = g.N, xy = i => t.hexC(i), cs = plan.cities, cap = plan.caps.map(k => cs[k]);
    const water = b => b === 'S' || b === 'L', near = (i, seeds) => { const [x, y] = xy(i); let b = 0, bd = Infinity; seeds.forEach((s, k) => { const dd = Math.hypot(x - s.x, y - s.y); if (dd < bd) { bd = dd; b = k; } }); return b; };
    let cells = ''; for (let i = 0; i < N; i++) cells += water(gr[i]) ? '.' : 'ABC'[near(i, cap)];
    d.cells = cells;
    d.states = [
      { id: 'A', name: 'ราชอาณาจักรลิเวน', color: '#b0413e', sys: 'feud', gov: 'absmon', rel: {} },
      { id: 'B', name: 'สาธารณรัฐมาร์ดอน', color: '#3d6fb0', sys: 'merc', gov: 'merchrep', rel: {} },
      { id: 'C', name: 'แคว้นซิลบรู', color: '#4f8a4e', sys: 'trad', gov: 'absmon', rel: {} },
    ];
    const land = []; for (let i = 0; i < N; i++) if (!water(gr[i])) land.push(i);
    d.kin = [{ id: 'kh', name: 'มนุษย์', col: '#d9b38c', rel: {}, tr: [] }]; d.kinc = { kh: land };
    d.world = { name: 'โลกทดสอบระบบ (อบอุ่น)', year: '1000', era: 'ยุคทดสอบ' };
    d.notes = Object.assign(d.notes || {}, { w: '<p>แผนที่ทดสอบระบบแผ่นที่สอง อากาศอบอุ่น อาหารและเชื้อเพลิงพอ มีสามรัฐ เมืองริมแม่น้ำ ริมทะเล และบนที่แห้งอย่างละหนึ่งในสาม ใช้ตรวจคู่กับแผนที่ทดสอบแผ่นแรกที่หนาวและขาดแคลน</p>' });
    t.ecoSet(d);
  }, plan);
  await settle();
  const r = await T(() => MME.shell.cur.rt.test.normals ? MME.shell.cur.rt.test.normals() : null);
  console.log('normals', JSON.stringify(r));
  await T(async () => { await MME.shell.cur.rt.flush(); }); await sl(1500);
  await p.screenshot({ path: 'test/shots/mildmap.png' });
  await T(async () => { await MME.shell.closeMap(); }); await sl(1500);
  const f = await T(async id => { const f = await MME.store.exportMap(id); f.meta.title = 'แผนที่ทดสอบระบบ (อบอุ่น)'; return JSON.stringify(f); }, id);
  fs.writeFileSync(process.env.OUT || 'test/shots/mildmap.mapmaker.json', f);
  console.log('file', (f.length / 1024).toFixed(0) + ' KB', errs.length ? 'ERRS ' + errs.slice(0, 3).join(' | ') : 'no errors');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
