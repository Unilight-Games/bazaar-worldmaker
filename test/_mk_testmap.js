// builds "แผนที่ทดสอบระบบ": one map that sets every system going at once, saved as a map file for the library
const open = require('./_open'), fs = require('fs');
(async () => {
  const { browser, p, errs } = await open({ random: true, size: 'm', seed: 2611, title: 'แผนที่ทดสอบระบบ', land: 62, km: 60, w: 1500, h: 950 });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const ready = () => p.waitForFunction(() => MME.shell.cur && MME.shell.cur.rt && MME.shell.cur.rt.state().editable && MME.shell.cur.rt.state().econ, null, { timeout: 180000 });
  const settle = async () => { await sl(1500); for (let k = 0; k < 60; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(4000); };
  const reopen = async (id, docs) => { await T(async ([id, docs]) => { await MME.shell.closeMap(); for (const [k, v] of Object.entries(docs)) await MME.store.putDoc(id, k, v); await MME.shell.openMap(id); }, [id, docs]); await ready(); await sl(3000); };
  const id = await T(() => MME.shell.cur.meta.id);
  // ---- 1. communities: spread over every kind of ground, of every kind ----
  const plan = await T(() => {
    const t = MME.shell.cur.rt.test, g = t.grid(), gr = t.ground(), N = g.N, C = g.COLS; let sd = 2611; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const water = b => b === 'S' || b === 'L', xy = i => t.hexC(i), d2 = (a, b) => { const A = xy(a), B = xy(b); return Math.hypot(A[0] - B[0], A[1] - B[1]); };
    const land = []; for (let i = 0; i < N; i++) if (!water(gr[i]) && gr[i] !== 'n') land.push(i);
    const coast = i => { const r = (i / C) | 0, c = i % C; for (const [dr, dc] of [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, -1]]) { const j = (r + dr) * C + c + dc; if (j >= 0 && j < N && gr[j] === 'S') return true; } return false; };
    const groups = { grass: 'gsvxcher', forest: 'fokja', wet: 'wmp', dry: 'dyu', cold: 't', hill: 'M', steppe: 'x', jungle: 'j' }, pick = [], minD = xy(C)[0] * 0.075;
    const ok = i => pick.every(j => d2(i, j) > minD);
    for (const [gname, set] of Object.entries(groups)) { const L = land.filter(i => set.includes(gr[i])); for (let k = 0; k < 3 && L.length; k++) { const i = L[(rnd() * L.length) | 0]; if (ok(i)) pick.push(i); } }
    for (let k = 0; k < 20000 && pick.length < 44; k++) { const i = land[(rnd() * land.length) | 0]; if (ok(i)) pick.push(i); }
    // four capitals as far apart as they can be
    const caps = [pick[0]]; while (caps.length < 4) { let best = -1, bd = -1; for (const i of pick) { const d = Math.min(...caps.map(j => d2(i, j))); if (d > bd) { bd = d; best = i; } } caps.push(best); }
    const names = ['อัสตาร์', 'เบรินโฮลด์', 'คาเลมัน', 'ดูร์กาซ', 'เอลเวน', 'ฟาราซ', 'กอร์ม', 'ฮาลิน', 'อิสเวล', 'จอร์วิก', 'คาริส', 'ลูเนีย', 'มอร์ดัน', 'นาเรธ', 'โอเซล', 'เพรนดอร์', 'ควินทาร์', 'ริวาเลน', 'ซาลมาร์', 'ทอร์เวน', 'อุลดาร์', 'วาเลส', 'วินเทิร์ฟ', 'ซานดอร์', 'ยอร์มุน', 'เซฟีร์', 'แอชโฮลด์', 'บรามวิก', 'คอร์เวล', 'ดาริส', 'เอมเบอร์', 'ฟินมาร์ก', 'เกลนดาล', 'ฮาร์โรว์', 'ไอร์เวน', 'จาสเปอร์', 'เคสทรัล', 'ลินเดน', 'มาร์โรว์', 'นอร์ธัม', 'ออเรน', 'พาเลน', 'เคเวล', 'รูวาน'];
    const kinds = ['city', 'city', 'town', 'town', 'town', 'village', 'village', 'village', 'hamlet', 'hamlet', 'monastery', 'camp', 'waystation', 'fort'];
    const cities = pick.map((i, n) => { const [x, y] = xy(i); const cap = caps.indexOf(i); return { id: 'tm' + n, name: names[n % names.length], kind: cap >= 0 ? 'capital' : kinds[n % kinds.length], note: '', x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, h: i, coast: coast(i), b: gr[i] }; });
    // roads: each community to its two nearest, the class by the two ends; a railway between the first two capitals
    const CIMP = { capital: 3, city: 3, fort: 2, town: 2, village: 1 }, cls = (a, b) => { const m = Math.min(CIMP[a.kind] || 2, CIMP[b.kind] || 2); return m >= 3 ? 'royal' : m >= 2 ? 'laterite' : 'cart'; };
    const seen = new Set(), routes = [];
    for (const a of cities) { const L = cities.filter(b => b !== a).map(b => [b, Math.hypot(a.x - b.x, a.y - b.y)]).sort((p, q) => p[1] - q[1]).slice(0, 2); for (const [b] of L) { const k = [a.id, b.id].sort().join('|'); if (seen.has(k)) continue; seen.add(k); routes.push({ id: 'rd' + routes.length, t: 'road', cls: cls(a, b), a: a.id, b: b.id, via: [] }); } }
    const c0 = cities[pick.indexOf(caps[0])], c1 = cities[pick.indexOf(caps[1])]; routes.push({ id: 'rl0', t: 'road', cls: 'rail', a: c0.id, b: c1.id, via: [] });
    return { cities, caps: caps.map(i => pick.indexOf(i)), N, C, routes };
  });
  await reopen(id, { cities: { v: 1, cities: plan.cities.map(({ id, name, kind, note, x, y }) => ({ id, name, kind, note, x, y })), hidden: [] }, routes: { v: 1, routes: plan.routes, hidden: [] } });
  console.log('roads', plan.routes.length, 'communities', plan.cities.length, 'kinds', [...new Set(plan.cities.map(c => c.kind))].join(','));
  // ---- 2. the economy: states, beliefs, peoples, schools, marks, organisations, wildlife, locks, notes ----
  await T(plan => {
    const t = MME.shell.cur.rt.test, d = t.eco(), g = t.grid(), gr = t.ground(), N = g.N, xy = i => t.hexC(i), cs = plan.cities, cap = plan.caps.map(k => cs[k]);
    const water = b => b === 'S' || b === 'L', near = (i, seeds) => { const [x, y] = xy(i); let b = 0, bd = Infinity; seeds.forEach((s, k) => { const dd = Math.hypot(x - s.x, y - s.y) * (s.w || 1); if (dd < bd) { bd = dd; b = k; } }); return b; };
    // four states and a strip of lawless land between two of them
    const SID = ['A', 'B', 'C', 'D', 'E'], far = cs.slice().sort((a, b) => Math.min(...cap.map(q => Math.hypot(b.x - q.x, b.y - q.y))) - Math.min(...cap.map(q => Math.hypot(a.x - q.x, a.y - q.y))))[0], seedsS = [...cap, far].map((c, k) => ({ x: c.x, y: c.y, w: k === 4 ? 1.6 : 1 })); let cells = '';
    for (let i = 0; i < N; i++) { if (water(gr[i])) { cells += '.'; continue; } cells += SID[near(i, seedsS)]; }
    d.cells = cells;
    d.states = [
      { id: 'A', name: 'ราชอาณาจักรอัสตาร์', color: '#b0413e', sys: 'feud', gov: 'absmon', rel: { B: 'rival' }, san: 'basic', edu: 'temple', land: 'rotate', lead: { m: 'partition' }, store: 'granary' },
      { id: 'B', name: 'สาธารณรัฐเบรินโฮลด์', color: '#3d6fb0', sys: 'merc', gov: 'merchrep', rel: { A: 'rival', C: 'ally' }, san: 'strict', edu: 'public', fisc: { land: 0.08, vat: 0.08 }, lead: { m: 'pr' }, store: 'reserve' },
      { id: 'C', name: 'เทวาธิปไตยคาเลมัน', color: '#8a5ac8', sys: 'trad', gov: 'theocracy', rel: { B: 'ally' }, edu: 'elite', land: 'forest', lead: { m: 'custom', c: { name: 'สภาปราชญ์และนักบวชเลือกทุกเจ็ดปี (ทดสอบวิธีกำหนดเอง)', who: { cler: 1, sch: 1, mid: 0.5 }, term: 7, fair: 3, risk: 0.08, swing: 0.3, skill: 0.15, coup: 0 } } },
      { id: 'D', name: 'ข่านาเตดูร์กาซ', color: '#c8953d', sys: 'trad', gov: 'khanate', rel: {}, fisc: { land: 0.25 }, lead: { m: 'strongest' } },
      { id: 'E', name: 'ดินแดนไร้รัฐ', color: '#777777', sys: 'anar', gov: 'tribal', rel: {} },
    ];
    // cultures: three, not along the borders, so towns hold minorities; one with frightening ways
    const land = []; for (let i = 0; i < N; i++) if (!water(gr[i])) land.push(i);
    const seedsC = [cs[1], cs[9], cs[17]].map(c => ({ x: c.x, y: c.y })), culc = { c1: [], c2: [], c3: [] };
    for (const i of land) culc['c' + (near(i, seedsC) + 1)].push(i);
    d.cul = [{ id: 'c1', name: 'ชาวที่ราบ', col: '#c8553d', tr: ['bigfamily', 'scholarly'] }, { id: 'c2', name: 'ชาวป่า', col: '#4f8a4e', tr: ['folkmed', 'insular'] }, { id: 'c3', name: 'ชาวเขาเลือดร้อน', col: '#7a4e8a', tr: ['bloodfeud', 'headhunt'] }];
    d.culc = culc;
    const relc = { r1: [], r2: [] }, dg = i => { const [x, y] = xy(i); return x + y * 1.3; }, med = land.map(dg).sort((a, b) => a - b)[land.length >> 1]; for (const i of land) relc[dg(i) < med ? 'r1' : 'r2'].push(i);
    d.rel = [{ id: 'r1', name: 'ศาสนาแห่งแสง', col: '#e0c060', tr: ['healers', 'mission'], tithe: 0.08, seat: '', orgs: [] }, { id: 'r2', name: 'ลัทธิผู้ไม่ตาย', col: '#555577', tr: ['keepdead', 'flagellant'], tithe: 0.05, seat: '', orgs: [] }];
    d.relc = relc;
    // peoples: five, with friends, foes, a pair that cannot have children together, one undying and one that eats the others
    const seedsK = [cs[0], cs[6], cs[12], cs[20], cs[30]].map((c, k) => ({ x: c.x, y: c.y, w: [1, 1.2, 1.4, 1.1, 1.6][k] })), kinc = { kh: [], kd: [], ke: [], kb: [], kw: [] }, KK = ['kh', 'kd', 'ke', 'kb', 'kw'];
    for (const i of land) kinc[KK[near(i, seedsK)]].push(i);
    d.kin = [
      { id: 'kh', name: 'มนุษย์', col: '#d9b38c', rel: { kd: 1, kw: -1 }, tr: ['adaptive', 'industrious', 'curious'] },
      { id: 'kd', name: 'คนใต้ภูเขา', col: '#8a7060', life: 1.5, birth: 0.7, breed: 0.7, home: 'under', tl: -40, th: 32, aff: { hill: 1, grass: -1 }, work: { mine: 2, smith: 1 }, rel: { kh: 1, ke: -1 }, dom: 2, tr: ['darkvision', 'strong', 'highlander', 'loyal'] },
      { id: 'ke', name: 'คนป่าผู้ไม่แก่ตาย', col: '#5fa86a', life: 100, birth: 0.45, breed: 0.4, res: 1, aff: { forest: 1, dry: -1 }, work: { learn: 1, wood: 1, craft: 1 }, rel: { kd: -1 }, nomix: ['kb'], dom: 0.5, tr: ['clever', 'forestborn', 'photosynth', 'xenophobe'] },
      { id: 'kb', name: 'คนร่างยักษ์', col: '#a06040', size: 2.5, birth: 0.6, breed: 0.7, work: { build: 1, mine: 1, learn: -1 }, nomix: ['ke'], tr: ['glutton', 'scary', 'thickfur', 'slowwit'] },
      { id: 'kw', name: 'เผ่ากินคน', col: '#802020', life: 0.75, birth: 1.25, breed: 1.4, res: 1, diet: 'folk', work: { herd: 1, learn: -1 }, rel: { kh: -1 }, tr: ['warrior', 'repugnant', 'predator', 'fertile'] },
    ];
    d.kinc = kinc; d.ckin = { [cs[3].id]: 'kd' };
    // the communities' marks, schools and own works
    d.tr = {}; d.edu = {};
    cs.forEach((c, n) => { const tr = []; if (c.kind === 'capital') tr.push('wall', 'sewer', 'trade'); if (c.coast && (c.kind === 'city' || c.kind === 'capital' || c.kind === 'town')) tr.push('port'); if (c.kind === 'fort') tr.push('fort'); if (n === 2) tr.push('slum', 'hospital'); if (c.kind === 'monastery') tr.push('holy'); if (tr.length) d.tr[c.id] = [...new Set(tr)]; });
    d.edu[cap[0].id] = ['temple']; d.edu[cap[1].id] = ['academy', 'town']; d.edu[cap[2].id] = ['academy']; d.edu[cs[5].id] = ['guild']; d.edu[cs[7].id] = ['town', 'guild']; d.edu[cs[11].id] = ['temple'];
    d.store = { [cs[5].id]: 4, [cs[6].id]: 3, [cs[7].id]: 0 };
    d.regime = { [cs[4].id]: 'sweat', [cs[8].id]: 'home' };
    // organisations: a guild, a trading league, a charity that sells cheap to the poor and keeps a treasury
    const sOf = c => cells[c.h];
    d.orgs = [
      { id: 'otg', name: 'กิลด์ช่างเหล็กแห่งภูเขา', kind: 'guild', color: '#d9a24a', cat: 'tools', prod: 0.15, val: 0.1, well: 0, haul: 0, net: 0, base: 0, seats: [cs[6].id, cs[13].id, cap[1].id], hq: cap[1].id },
      { id: 'ota', name: 'สมาคมพ่อค้าทะเล', kind: 'assoc', color: '#4fb0c9', cat: '', prod: 0, val: 0, well: 0, haul: 0.15, net: 1, base: 0, seats: cs.filter(c => c.coast).slice(0, 4).map(c => c.id), hq: (cs.find(c => c.coast) || cap[1]).id },
      { id: 'otc', name: 'มูลนิธิเมล็ดข้าว', kind: 'charity', color: '#7cc47f', cat: 'grain', prod: 0, val: 0, well: 0.1, haul: 0, net: 0, base: 0, seats: [cap[0].id, cs[10].id], hq: cap[0].id, cut: 0.3, to: 'poor' },
    ];
    // wildlife: what lives where, with its danger as it comes
    d.wild = {}; for (const k of ['wolf', 'bear', 'tiger', 'boar', 'horse', 'aurochs', 'croc', 'elephant', 'lion', 'camel']) d.wild[k] = { use: 1 };
    // locks the owner set, with their reasons
    d.lock = { ['lit|' + cs[14].id]: { v: 90, why: 'เมืองของสมาคมนักปราชญ์ (ทดสอบการล็อก)' }, ['safety|' + cs[15].id]: { v: 20, why: 'เมืองโจร (ทดสอบการล็อก)' } };
    // the notes: what this map is for
    d.world = { name: 'โลกทดสอบระบบ', year: '1000', era: 'ยุคทดสอบ' };
    d.notes = Object.assign(d.notes || {}, { w: '<p>แผนที่นี้สร้างขึ้นเพื่อทดสอบทุกระบบของ Bazaar Worldmaker พร้อมกัน: ภูมิประเทศทุกกลุ่ม ชุมชนทุกชนิด รัฐสี่รัฐต่างระบอบกับดินแดนไร้รัฐ วัฒนธรรมและศาสนาที่ไม่ตรงพรมแดน คุณลักษณะที่น่ากลัว เผ่าพันธุ์ห้าเผ่า (มีมิตร ศัตรู คู่ที่มีลูกด้วยกันไม่ได้ ผู้ไม่แก่ตาย และเผ่ากินคน) โรงเรียนและนโยบายการศึกษา องค์กรสามแบบ วิธีเลือกผู้นำสี่แบบรวมแบบกำหนดเอง คลังหลายขั้น สัตว์ป่า ค่าที่ล็อก ลักษณะพิเศษของพื้นที่ และเหตุการณ์ในไทม์ไลน์</p><p>ข้อมูลทุกอย่างในแผนที่นี้แต่งขึ้นเพื่อทดสอบ ไม่ใช่ลอร์</p>' });
    t.ecoSet(d);
  }, plan);
  await settle();
  // the features of the ground where they fit
  const feat = await T(plan => { const t = MME.shell.cur.rt.test, out = {}; const hs = plan.cities.map(c => c.h); for (const [code, k] of [['a', 0], ['c', 3], ['d', 5], ['e', 8], ['g', 10], ['i', 12], ['j', 14], ['n', 16], ['q', 18], ['t', 20]]) { const h = hs[k]; const L = []; for (let dd = -2; dd <= 2; dd++) L.push(h + dd); out[code] = t.featPaint(L, code); } return out; }, plan);
  console.log('features painted', JSON.stringify(feat));
  await T(() => { const t = MME.shell.cur.rt.test; t.ecoSet(t.eco()); }); await settle();
  // units of government, divided by the engine itself in each state
  await p.click('#modes button[data-mode="econ"]'); await sl(300); await p.click('#ecoTab button[data-t="adm"]').catch(() => {}); await sl(1200);
  for (const s of ['A', 'B', 'C', 'D']) { await T(s => { const b = document.querySelector(`#ecobody [data-aa="build"][data-s="${s}"]`); if (b) b.click(); }, s); await sl(1500); }
  console.log('units', await T(() => MME.shell.cur.rt.test.admCount ? MME.shell.cur.rt.test.admCount() : '?'));
  await settle(); await T(async () => { await MME.shell.cur.rt.flush(); }); await sl(1500);
  // ---- 3. the years: events, then the timeline on ----
  const tl0 = await T(() => MME.shell.cur.rt.test.tl());
  const cap0 = plan.cities[plan.caps[0]].id;
  await T(async () => { await MME.shell.cur.rt.flush(); });
  const tlDoc = { v: 2, on: false, from: 1000, to: 1300, cur: 1000, base: null, ks: {}, ev: [
    { id: 'ev1', name: 'สงครามชิงพรมแดน', k: 'war', from: 1010, to: 1013, sc: 'S:A', str: 1 },
    { id: 'ev2', name: 'โรคดำ', k: 'plague', from: 1020, to: 1021, sc: 'all', str: 1 },
    { id: 'ev3', name: 'ยุคทองของสาธารณรัฐ', k: 'golden', from: 1015, to: 1030, sc: 'S:B', str: 1 },
    { id: 'ev4', name: 'ข้าวยากหมากแพง', k: 'famine', from: 1025, to: 1026, sc: 'S:D', str: 1.5 },
    { id: 'ev5', name: 'น้ำท่วมใหญ่', k: 'disaster', from: 1005, to: 1005, sc: 'C:' + cap0, str: 1 },
  ] };
  await reopen(id, { timeline: tlDoc });
  await settle();
  await T(() => { const b = document.querySelector('#tlbar [data-tl="on"]'); if (b) b.click(); }); await sl(4000);
  await T(async () => { await MME.shell.cur.rt.flush(); }); await sl(2000);
  const st = await T(() => ({ tl: MME.shell.cur.rt.test.tl(), ev: MME.shell.cur.rt.test.events().length, cities: MME.shell.cur.rt.test.cityAll().length, states: MME.shell.cur.rt.test.stCount ? MME.shell.cur.rt.test.stCount() : null }));
  console.log('state', JSON.stringify(st));
  await p.screenshot({ path: 'test/shots/testmap.png' });
  // ---- 4. the file ----
  await T(async () => { await MME.shell.closeMap(); }); await sl(1500);
  const f = await T(async id => { const f = await MME.store.exportMap(id); f.meta.title = 'แผนที่ทดสอบระบบ'; return JSON.stringify(f); }, id);
  fs.writeFileSync('test/shots/testmap.mapmaker.json', f);
  console.log('file', (f.length / 1024).toFixed(0) + ' KB', errs.length ? 'ERRS ' + errs.slice(0, 3).join(' | ') : 'no errors');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
