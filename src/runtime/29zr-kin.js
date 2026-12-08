// ---------- peoples of the map: races the owner makes (v0.26.0) ----------
// The owner (29 Nov 2026): a way to make the peoples of the world. They are painted on the map like culture and faith, a town
// may hold several, and the years carry them with the people who move. What a people is: its body (how long it lives, how big
// it is and so how much it eats, how many children it bears, how well it stands sickness), where it lives (the heat and cold it
// bears, the ground it likes, whether it lives under the ground or by the water), what it eats and the work it is good at, and
// how it stands with the others: friend or foe, how quickly it breeds, whether its blood wins out in mixed children, and the
// pairs that cannot have children together at all. No people on the map changes nothing.
// The numbers below (how much each step moves health, food, work and unrest) are Claude's.
ECO.kin = []; ECO.kinc = new Array(N).fill(''); ECO.ckin = {};
const KIN = { pick: null, erase: false, n: 2, stamp: 0, city: new Map(), food: new Map(), dirty: null };
const kinById = id => id ? ECO.kin.find(x => x.id === id) || null : null;
// v0.27.2: a hex may hold several peoples (the owner, 29 Nov 2026): its value lists them, a people as many times as its share
// in quarters ('k1' alone, or 'k1,k2,k2'); painting a people in again adds a quarter, up to four
const kinCell = v => v ? v.split(',').filter(kinById) : [];
const kinPrim = v => { const L = kinCell(v); if (L.length < 2) return L[0] || ''; const n = {}; for (const r of L) n[r] = (n[r] || 0) + 1; return Object.entries(n).sort((a, b) => b[1] - a[1] || L.indexOf(a[0]) - L.indexOf(b[0]))[0][0]; };
KIN.pm = 'set';
// the ground, in seven kinds a people can like or shun
const KTER = { grass: ['ทุ่งหญ้า', 'gsvxcher'], forest: ['ป่า', 'fokja'], wet: ['ที่ลุ่มชื้นแฉะและนา', 'wmp'], dry: ['ทะเลทรายและดินแห้ง', 'dyu'], cold: ['แดนหนาวและน้ำแข็ง', 'tn'], hill: ['ภูเขา', 'M'], water: ['ชายน้ำ', 'SLi'] };
const KAFF = [[-2, 'ทนไม่ได้'], [-1, 'ไม่ชอบ'], [0, 'เฉย ๆ'], [1, 'ชอบ']];
const KHOME = { land: ['อยู่บนดินทั่วไป', ''], under: ['อยู่ใต้ดิน', 'ร้อนหนาวมีผลน้อยลงมาก ชอบภูเขา'], water: ['อยู่ครึ่งบกครึ่งน้ำ', 'ต้องมีทะเล ทะเลสาบ หรือแม่น้ำใกล้ ๆ'], tree: ['อยู่บนต้นไม้', 'ต้องมีป่ารอบตัว'] };
const KDIET = { all: ['กินทุกอย่าง', 1, 1], plant: ['กินพืชเป็นหลัก', 1.35, 0.25], meat: ['กินเนื้อเป็นหลัก', 0.3, 1.7], folk: ['กินคนเผ่าอื่น', 0.6, 1.2] };
const KWORK = {
  farm: ['ทำนาทำไร่', ['grain', 'herbs']], herd: ['เลี้ยงสัตว์ ล่าสัตว์ และประมง', ['protein', 'livestock', 'cloth']], wood: ['ป่าไม้', ['timber', 'fuel']],
  mine: ['ขุดแร่และสกัดหิน', ['stone', 'ore', 'coal', 'rare', 'mana', 'salt']], smith: ['ช่างโลหะ', ['tools', 'arms', 'tech', 'jewelry']],
  craft: ['งานฝีมือ', ['textile', 'clothing', 'leather', 'furniture', 'pottery', 'carpet', 'perfume', 'soap']], food: ['แปรรูปอาหาร', ['food', 'drink', 'oil', 'sugar', 'feed', 'fert']],
  build: ['ก่อสร้างและต่อเรือ', ['build', 'ships']], learn: ['ความรู้และการแพทย์', ['books', 'paper', 'medicine']],
};
const KWCAT = {}; for (const [k, [, cats]] of Object.entries(KWORK)) for (const c of cats) KWCAT[c] = k;
const KLV = [[-1, 'อ่อน', 0.8], [0, 'ปกติ', 1], [1, 'ถนัด', 1.25], [2, 'เชี่ยวชาญ', 1.5]];
const KREL = [[1, 'มิตร'], [0, 'เฉย ๆ'], [-1, 'ศัตรู']];
// the numbers a people carries, their range and their plain name
const KNUM = { life: [0.2, 100, 1, 'อายุขัย'], size: [0.2, 4, 1, 'ขนาดตัว'], birth: [0.2, 3, 1, 'อัตราเกิด (เท่า)'], res: [-2, 2, 0, 'ต้านทานโรค'],
  tl: [-50, 30, -30, 'หนาวที่สุดที่ทนได้ (°C เฉลี่ยหน้าหนาว)'], th: [0, 55, 38, 'ร้อนที่สุดที่ทนได้ (°C เฉลี่ยหน้าร้อน)'], breed: [0.2, 3, 1, 'ความเร็วในการแพร่พันธุ์'], dom: [0, 3, 1, 'ความเด่นของสายเลือด'] };
// v0.26.1: the owner (29 Nov 2026): lifespan, size, breeding speed and strength of blood are picked from five steps, not typed
const KSTEP = {
  life: [[0.5, 'สั้นมาก'], [0.75, 'สั้น'], [1, 'ปกติ'], [1.5, 'ยืน'], [3, 'ยืนมาก'], [100, 'อนันต์']],   // v0.26.2: the owner: never dies of age, only by accident or a killing
  size: [[0.4, 'เล็กมาก'], [0.7, 'เล็ก'], [1, 'ปกติ'], [1.6, 'ใหญ่'], [2.5, 'ใหญ่มาก']],
  res: [[-2, 'อ่อนแอมาก'], [-1, 'อ่อนแอ'], [0, 'ปกติ'], [1, 'ทนทาน'], [2, 'ทนทานมาก']],
  breed: [[0.4, 'ช้ามาก'], [0.7, 'ช้า'], [1, 'ปกติ'], [1.4, 'เร็ว'], [2, 'เร็วมาก']],
  dom: [[0, 'ด้อยมาก'], [0.5, 'ด้อย'], [1, 'ปกติ'], [2, 'เด่น'], [3, 'เด่นมาก']],
};
const kinSnap = (k, v) => { const L = KSTEP[k]; if (!L) return v; let b = L[0][0]; for (const [x] of L) if (Math.abs(x - v) < Math.abs(b - v)) b = x; return b; };
const KIMM = 100, kinIsImm = o => o.life >= KIMM;
const kinStepTxt = (k, v) => { const L = KSTEP[k], o = L && L.find(a => a[0] === v); if (!o) return String(v); if (k === 'life' && v >= KIMM) return o[1] + ' (ไม่แก่ตาย)'; return o[1] + (k === 'res' ? (v ? ' (สุขภาพ ' + (v > 0 ? '+' : '') + 5 * v + ')' : '') : k === 'dom' ? '' : ' (×' + v + ')'); };
const kinBlank = (id, name, col) => ({ id, name, col, life: 1, size: 1, birth: 1, res: 0, tl: -30, th: 38, home: 'land', aff: {}, diet: 'all', work: {}, rel: {}, breed: 1, dom: 1, nomix: [], tr: [] });
// a few starting shapes, plain and nameless: the owner names them
const KPRE = {
  '': ['ค่ากลาง', {}],
  small: ['ตัวเล็ก ลูกดก', { life: 0.75, size: 0.7, birth: 1.4, breed: 1.4, work: { farm: 1, craft: 1 }, tr: ['fertile', 'fastgrow', 'communal'] }],
  deep: ['อยู่ใต้ภูเขา', { life: 1.5, birth: 0.7, breed: 0.7, home: 'under', tl: -40, th: 32, aff: { hill: 1, grass: -1 }, work: { mine: 2, smith: 1 }, tr: ['darkvision', 'strong', 'highlander'] }],
  long: ['อายุยืน อยู่ในป่า', { life: 3, birth: 0.45, breed: 0.4, res: 1, aff: { forest: 1, dry: -1 }, work: { learn: 1, wood: 1, craft: 1 }, tr: ['ageless', 'clever', 'forestborn'] }],
  big: ['ร่างใหญ่', { life: 1.5, size: 2.5, birth: 0.6, breed: 0.7, work: { build: 1, mine: 1, learn: -1 }, tr: ['strong', 'glutton', 'scary'] }],
  tide: ['ชาวน้ำ', { home: 'water', diet: 'meat', aff: { water: 1, wet: 1, dry: -2 }, work: { herd: 1 }, tr: ['seafolk', 'agile'] }],
  wild: ['ป่าเถื่อน กินคน', { life: 0.75, birth: 1.25, breed: 1.4, res: 1, diet: 'folk', work: { herd: 1, learn: -1 }, tr: ['warrior', 'repugnant', 'predator'] }],
};
function kinClean(o, i, ids) {
  const b = kinBlank(o.id, ecoStr(o.name, 60) || 'ไม่มีชื่อ', HEXC.test(o.col) ? o.col : BELCOLS[(i + 3) % BELCOLS.length]);
  for (const [k, [lo, hi]] of Object.entries(KNUM)) if (o[k] != null && Number.isFinite(+o[k])) b[k] = kinSnap(k, clamp(+o[k], lo, hi));
  if (KHOME[o.home]) b.home = o.home; if (KDIET[o.diet]) b.diet = o.diet;
  for (const k of Object.keys(KTER)) { const v = o.aff && +o.aff[k]; if (v && KAFF.some(a => a[0] === v)) b.aff[k] = v; }
  for (const k of Object.keys(KWORK)) { const v = o.work && +o.work[k]; if (v && KLV.some(a => a[0] === v)) b.work[k] = v; }
  for (const [k, v] of Object.entries(o.rel || {})) if (ids.has(k) && (v === 1 || v === -1)) b.rel[k] = v;
  b.nomix = (Array.isArray(o.nomix) ? o.nomix : []).filter(k => ids.has(k) && k !== o.id).slice(0, 40);
  const tr = []; for (const t of Array.isArray(o.tr) ? o.tr : []) if (typeof KTR !== 'undefined' && KTR[t] && !tr.includes(t) && !(KTR[t][4] && tr.includes(KTR[t][4]))) tr.push(t); b.tr = tr;   // v0.26.2: its marks (29zrb)
  return b;
}
function kinChanged(tables) { KIN.stamp++; KIN.city.clear(); KIN.food.clear(); kinSheetKey = ''; KIN.dirty = null; ecoChanged(!!tables); requestDraw(); if (mode === 'econ' && ecoTab === 'kin') ecoRender(); }
{ const ec = econCompute; econCompute = function () { KIN.stamp++; KIN.city.clear(); KIN.food.clear(); return ec(); }; }

// ---- who lives in a town: its own hex counted three times and the six round it once; the owner may set one people for it;
// while the years run, what the moving and the births have made of it ----
function kinMix0(id) {
  if (!ECO.kin.length) return {}; const c = KIN.city.get(id); if (c && c.stamp === KIN.stamp) return c.m;
  let m = {}; const o = ECO.ckin[id];
  if (o === '-') m = {}; else if (o && kinById(o)) m = { [o]: 1 };
  else { const v = visibleCities().find(x => x.id === id), h = v ? (v.h != null ? v.h : hexAt(v.x, v.y)) : -1;
    if (h >= 0) { let t = 0; for (const i of brush(h, 2)) { const L = kinCell(ECO.kinc[i]); if (!L.length) continue; const w = i === h ? 3 : 1; for (const r of L) m[r] = (m[r] || 0) + w / L.length; t += w; } for (const r of Object.keys(m)) m[r] = Math.round(m[r] / t * 1000) / 1000; } }
  // v0.27.4: one people leads: the one the owner chose ('m:' and its id) or, left to the map, the one painted on the town's own hex,
  // holds at least the share set in the numbers tab; the others keep their proportions in the rest (the owner, 29 Nov 2026:
  // without it the towns came out a jumble)
  const lead = o && o.startsWith('m:') && kinById(o.slice(2)) ? o.slice(2) : !o ? kinTop(ECO.kinc[kinHexOf(id)] || '') : '';
  if (lead) m = kinLead(m, lead, TU('kinMain'));
  KIN.city.set(id, { stamp: KIN.stamp, m }); return m;
}
// the people that leads a hex: the only one, or the one with more parts than any other (a hex painted half and half leads with none)
const kinTop = v => { const L = kinCell(v); if (L.length < 2) return L[0] || ''; const n = {}; for (const r of L) n[r] = (n[r] || 0) + 1; const s = Object.entries(n).sort((a, b) => b[1] - a[1]); return s.length > 1 && s[0][1] === s[1][1] ? '' : s[0][0]; };
function kinLead(m, r, s) {
  const cur = m[r] || 0; if (cur >= s) return m; let rest = 0; for (const [k, v] of Object.entries(m)) if (k !== r) rest += v;
  if (!(rest > 0)) return { [r]: 1 }; const out = { [r]: s }; for (const [k, v] of Object.entries(m)) if (k !== r) out[k] = Math.round(v * (1 - s) / rest * 1000) / 1000; return out;
}
// v0.28.0: in the lifespan map mode a town where no one dies of age takes the far end of the scale, named so in the legend
{ const i = DSTAT.findIndex(x => x[0] === 'life'); if (i >= 0) { const g = DSTAT[i][5]; DSTAT[i] = ['life', DSTAT[i][1], DSTAT[i][2], DSTAT[i][3], DSTAT[i][4], id => { const H = typeof HEALTH !== 'undefined' && HEALTH.get(id); return H && H.imm >= 0.999 ? 999 : g(id); }, 'ชุมชนที่ไม่มีใครแก่ตายได้สีปลายสุด']; } }
Object.assign(ETUNE, { kinUneven: [1, 0, 3, 0.1, 'แรงของสิ่งที่แต่ละเผ่าเจอไม่เท่ากันในไทม์ไลน์ ทั้งพื้นที่ โรค ความอดอยาก การกดขี่ และการย้ายถิ่น (1 คือปกติ 0 คือปิด)', 'เผ่าพันธุ์'], kinMain: [0.65, 0.5, 1, 0.05, 'สัดส่วนอย่างน้อยของเผ่าหลักในชุมชน (0.65 คือเกือบสองในสาม)', 'เผ่าพันธุ์'] });
// v0.27.6: what the years carry stands only while the map under it is the same: a people painted again, or a main people chosen,
// in a later year takes the town afresh from that year (the key is the town's mix as the map alone would give it)
const kinKey = m => Object.entries(m).sort((a, b) => a[0] < b[0] ? -1 : 1).map(([r, s]) => r + ':' + s).join(',');
const kinMix = id => { if (!ECO.kin.length) return {}; const D = dynC(); const m = D && D.kin && D.kin[id]; return m && Object.keys(m).some(kinById) && (!D.ks || D.ks[id] == null || D.ks[id] === kinKey(kinMix0(id))) ? m : kinMix0(id); };
const kinEach = (m, f) => { let t = 0; for (const [r, s] of Object.entries(m)) { const o = kinById(r); if (o && s > 0) { f(o, s); t += s; } } return t; };
const kinAvg = (m, g, def) => { let a = 0; const t = kinEach(m, (o, s) => { a += s * g(o); }); return t > 0 ? a / t + def * (1 - Math.min(1, t)) : def; };

// how well a people lives where the town stands: the ground round it (two rings), the heat and cold of the year, its dwelling
const kinGround = new Map(); let kinGroundKey = '', kinGroundA = null;
function kinGroundAt(h) {
  const A0 = climEnsure(), key = String(ecoStamp); if (key !== kinGroundKey || A0 !== kinGroundA) { kinGroundKey = key; kinGroundA = A0; kinGround.clear(); }
  let g = kinGround.get(h); if (g) return g; g = { n: 0 }; for (const k of Object.keys(KTER)) g[k] = 0;
  for (const i of brush(h, 3)) { const b = eff(i); g.n++; for (const [k, [, s]] of Object.entries(KTER)) if (s.includes(b)) g[k]++; }
  for (const k of Object.keys(KTER)) g[k] /= Math.max(1, g.n);
  let wet = g.water > 0 || RV[h] === '1' || (typeof URVH !== 'undefined' && URVH.has(h)); for (let j = 0; j < 6 && !wet; j++) { const v = NB[h * 6 + j]; if (v >= 0 && RV[v] === '1') wet = true; } g.wet0 = wet;
  const A = climEnsure(); g.ts = h >= 0 && !isNaN(A.h[h]) ? A.ts[h] : 18; g.tw = h >= 0 && !isNaN(A.h[h]) ? A.tw[h] : 6;
  kinGround.set(h, g); return g;
}
function kinFit(o, h) {
  if (h < 0) return { f: 0, why: [] }; const g = kinGroundAt(h), why = []; let f = 0; const add = (t, v) => { if (Math.abs(v) >= 0.05) { f += v; why.push([t, Math.round(v * 100) / 100]); } };
  const X = kinTrFx(o);   // v0.26.2: its marks shift the heat and cold it bears and the ground it likes (29zrb)
  for (const [k, [n]] of Object.entries(KTER)) { const a = clamp((o.aff[k] || 0) + (X.aff[k] || 0), -2, 1); if (a && g[k] > 0.02) add((a > 0 ? 'ชอบ' : 'ไม่ถูกกับ') + n, a * g[k] * 1.5); }
  const soft = o.home === 'under' ? 0.35 : 1, cold = Math.max(0, o.tl + X.tl - g.tw) / 8, hot = Math.max(0, g.ts - o.th - X.th) / 6;
  if (cold) add('หนาวเกินที่ทนได้', -Math.min(2, cold) * soft); if (hot) add('ร้อนเกินที่ทนได้', -Math.min(2, hot) * soft);
  if (o.home === 'under') add('ภูเขาให้ขุดอยู่', 0.6 * g.hill);
  if (o.home === 'water') { if (!g.wet0) add('อยู่ห่างน้ำ', -1.5); else add('มีน้ำให้อยู่', 0.4); }
  if (o.home === 'tree' && g.forest < 0.25) add('ป่ารอบตัวไม่พอ', -1.2 * (1 - g.forest / 0.25));
  if (X.adapt && f < 0) f *= 0.5; if (X.bound) f *= 2;
  return { f: clamp(f, -3, 1.5), why };
}
const kinHexOf = id => { const v = visibleCities().find(x => x.id === id); return v ? (v.h != null ? v.h : hexAt(v.x, v.y)) : -1; };

// ---- what a town's peoples do to it ----
// food: a bigger body eats more (by the three-quarter power), and what it eats leans to grain or to meat
function kinFood(id) {
  const c = KIN.food.get(id); if (c && c.stamp === KIN.stamp && c.d === dynC()) return c.v; const m = kinMix(id);
  const h = kinHexOf(id), sun = o => { if (!kinTrFx(o).sun) return 1; const g = h >= 0 ? kinGroundAt(h) : null, t = g ? (g.ts + g.tw) / 2 : 12; return clamp(0.85 - 0.35 * (t / 10), 0.5, 0.85); };
  const v = { g: kinAvg(m, o => Math.pow(o.size, 0.75) * KDIET[o.diet][1] * kinTrFx(o).grain * sun(o), 1), p: kinAvg(m, o => Math.pow(o.size, 0.75) * KDIET[o.diet][2] * kinTrFx(o).protein * sun(o), 1) };
  KIN.food.set(id, { stamp: KIN.stamp, d: dynC(), v }); return v;
}
{ const sn = socNeed; socNeed = function (c, cat) { const v = sn(c, cat); if (!ECO.kin.length || !SOC_FOOD.has(cat)) return v; const f = kinFood(c.id); return v * (cat === 'grain' ? f.g : f.p); }; }
// work: each kind of work the people is good or bad at
let kinWork = (id, cat) => { const w = KWCAT[cat]; if (!w || !ECO.kin.length) return 1; return kinAvg(kinMix(id), o => { const l = KLV.find(a => a[0] === (o.work[w] || 0)); return l ? l[2] : 1; }, 1); };
{ const sm = socMake; socMake = function (c, m) { const v = sm(c, m); if (!ECO.kin.length) return v; const f = kinWork(c.id, m); return f !== 1 ? v * f : v; }; }
{ const sr = socRich; socRich = function (cities, prod) {
  if (ECO.kin.length) cities.forEach((c, k) => { for (const [gid, v] of [...prod[k]]) { if (gid.endsWith(':stock')) continue; const cat = catOf(gid); if (!ERAW.includes(cat)) continue; const f = kinWork(c.id, cat); if (f !== 1) prod[k].set(gid, v * f); } });
  return sr(cities, prod);
}; }
// health: how well they live where they are, how well they stand sickness; how long they live
// v0.26.2: the undying count for nothing in a town's lifespan: it is the lifespan of those who do die of age
const kinMortal = m => { const o = {}; for (const [r, v] of Object.entries(m)) { const k = kinById(r); if (k && !kinIsImm(k)) o[r] = v; } return o; };
// v0.27.4: the town's lifespan is that of its deaths: the rates of its peoples summed by share (a harmonic mean), so elves among
// men do not lengthen the lives of the men; the undying, left out here, no longer stretch the rest either (kinAvg filled their
// share with an ordinary lifespan)
const kinLife = id => { if (!ECO.kin.length) return 1; const m = kinMortal(kinMix(id)); let t = 0, r = 0; kinEach(m, (o, s) => { t += s; r += s / Math.max(0.05, o.life * kinTrFx(o).life); }); return t > 0 && r > 0 ? t / r : 1; };
const kinLives = (id, base) => { const out = []; kinEach(kinMix(id), (o, s) => out.push([o.name, kinIsImm(o) ? null : Math.max(5, Math.round(base * o.life * kinTrFx(o).life)), s])); return out.sort((a, b) => b[2] - a[2]); };
const kinLivesTxt = H => H && H.kl && H.kl.length > 1 ? 'อายุขัยแต่ละเผ่า (ปี): ' + H.kl.map(([n, y]) => n + ' ' + (y == null ? 'ไม่แก่ตาย' : y)).join(' · ') : '';
const kinImm = id => { if (!ECO.kin.length) return 0; let s = 0, t = 0; kinEach(kinMix(id), (o, v) => { t += v; if (kinIsImm(o)) s += v; }); return t > 0 ? s / t : 0; };
function hRedo(H, id) { H.score = clamp(H.score, 0, 100); H.lv = H.score < 35 ? 0 : H.score < 50 ? 1 : H.score < 65 ? 2 : H.score < 80 ? 3 : 4; H.plague = H.score < 40 ? 2 : H.score < 62 ? 1 : 0; H.life = Math.max(5, Math.round(hLife(H.score) * kinLife(id))); H.imm = kinImm(id); H.kl = kinLives(id, hLife(H.score)); return H; }
{ const ho = healthOf; healthOf = function (r, k) {
  const H = ho(r, k); if (!ECO.kin.length) return H; const id = r.c.id, m = kinMix(id); if (!Object.keys(m).length) return H;
  const h = kinHexOf(id), add = (t, v) => { if (Math.abs(v) >= 0.5) { H.parts.push([t, Math.round(v * 10) / 10]); H.score += v; } };
  kinEach(m, (o, s) => { const F = kinFit(o, h); add('ถิ่นที่อยู่ของ' + o.name, 5 * s * F.f); add('ความต้านทานโรคของ' + o.name, 5 * s * o.res); });
  return hRedo(H, id);
}; }
// births, unrest between peoples, the hunted, how good a place it is to move to: on the year's figures (29zo)
function kinYear() {
  if (!ECO.kin.length) return;
  for (const [id, x] of DYN.city) {
    const m = kinMix(id), L = Object.entries(m).filter(([r, s]) => kinById(r) && s > 0); if (!L.length) continue; x.kin = m;
    // v0.27.6: a town's minority counts its peoples as well as its cultures and faiths (the minorities' figure, and the seats they get)
    { let top = 0, t = 0; for (const [, s] of L) { t += s; top = Math.max(top, s); } if (t > 0) x.mn = Math.max(x.mn || 0, 1 - top / t); }
    const h = kinHexOf(id); let fit = 0; for (const [r, s] of L) fit += s * kinFit(kinById(r), h).f;
    x.birth *= kinAvg(m, o => o.birth * kinTrFx(o).birth, 1) * (1 + 0.06 * fit); x.att += 8 * fit;
    const im = kinImm(id); if (im > 0 && x.dParts.length) {          // those who never age die only by mischance, sickness, hunger or a blade
      const a = x.dParts[0], old = a[1]; a[1] = old * (1 - im); if (im >= 0.999) a[0] = 'ไม่มีใครแก่ตาย'; const acc = 0.003 * im; x.dParts.push(['อุบัติเหตุและการถูกฆ่าของผู้ไม่แก่ตาย', acc]); x.death += a[1] - old + acc; x.imm = im;
    }
    const uadd = (t, v) => { if (Math.abs(v) >= 0.5) { x.u += v; x.uParts.push([t, Math.round(v * 10) / 10]); } };
    for (let a = 0; a < L.length; a++) for (let b = a + 1; b < L.length; b++) {
      const A = kinById(L[a][0]), B = kinById(L[b][0]), sa = L[a][1], sb = L[b][1], hate = (A.rel[B.id] === -1) + (B.rel[A.id] === -1), love = (A.rel[B.id] === 1) + (B.rel[A.id] === 1);
      const hm = Math.sqrt(kinTrFx(A).hate * kinTrFx(B).hate);
      if (hate) uadd('ความเกลียดชังระหว่าง' + A.name + 'กับ' + B.name, 40 * sa * sb * hate * hm);
      else if (love) uadd('มิตรภาพระหว่าง' + A.name + 'กับ' + B.name, -10 * sa * sb * love);
      for (const [E, P, se, sp] of [[A, B, sa, sb], [B, A, sb, sa]]) if (E.diet === 'folk' && P.diet !== 'folk') { uadd(E.name + 'ล่า' + P.name + 'เป็นอาหาร', 60 * se * sp); const d = 0.01 * se * sp; x.death += d; x.dParts.push([P.name + 'ถูกล่ากินโดย' + E.name, d]); }
    }
    x.u = clamp(x.u, 0, 100);
  }
}
{ const dy = dynYear; dynYear = function (rows) { dy(rows); try { kinYear(); } catch (err) { console.error('kin', err); } }; }

// v0.27.5: what falls on each people of a town more or less than on the rest this year: the land, the plague, the hunger, the
// rulers' hatred; the year's step (kinStep) and the community card (the reasons) both read it
const kinRulers = (s, memo) => { if (!s || s.sys === 'anar') return null; let o = memo ? memo.get(s.id) : undefined; if (o !== undefined) return o; o = null;
  try { const cap = typeof dynCapId === 'function' ? dynCapId(s) : s.cap, m = cap ? kinMix(cap) : null, top = m ? Object.entries(m).sort((a, b) => b[1] - a[1])[0] : null, M = typeof leadOf === 'function' ? leadOf(s) : null; if (top) o = { r: top[0], minor: M && M.p ? M.p.minor || 0 : 0 }; } catch (err) { o = null; }
  if (memo) memo.set(s.id, o); return o; };
const kinHated = (m, r) => { const o = kinById(r); if (!o) return 0; let v = 0; for (const [q, s] of Object.entries(m)) { if (q === r || !(s > 0)) continue; const Q = kinById(q); if (Q && Q.rel[r] === -1) v += s * Math.sqrt(kinTrFx(Q).hate * kinTrFx(o).hate); } return v; };
function kinUneven(id, k, x, m, E, fit, memo) {
  const F = o => kinTrFx(o), ids = Object.keys(m).filter(r => kinById(r) && m[r] > 0), ex = {}, why = {};
  const part = is => { let v = 0; for (const p of x.dParts || []) if (is(p)) v += p[1]; return v; };
  const plD = part(p => rowIs(p, ROW.plague)), faD = part(rowFam), MK = E && E.MK && E.MK[k], have = cat => { const b = MK && MK[cat]; return b && b[1] > 0 ? clamp((b[0] - b[3] + b[2]) / b[1], 0, 1.5) : 1; };
  const sg = Math.max(0, 1 - have('grain')), sp = Math.max(0, 1 - have('protein')), R = kinRulers(govState(id), memo);
  const plW = o => clamp(1 - 0.3 * o.res, 0.3, 1.9) * F(o).plague, faW = o => { const d = KDIET[o.diet] || KDIET.all; return F(o).famine * (0.4 + (d[1] * sg + d[2] * sp) / Math.max(0.1, d[1] + d[2])); };
  let plM = 0, faM = 0; for (const r of ids) { const o = kinById(r); plM += m[r] * plW(o); faM += m[r] * faW(o); }
  for (const r of ids) {
    const o = kinById(r), f = fit(r), parts = [];
    // v0.28.0 (the owner, 30 Nov 2026): six times the first strength: a people the land does not suit, or its rulers hate, loses at
    // least a quarter of its share in fifteen years
    const eh = clamp(-0.036 * f, -0.03, 0.12); if (Math.abs(eh) > 1e-4) parts.push([eh > 0 ? 'อยู่ในพื้นที่ที่ไม่เหมาะกับตัว' : 'อยู่ในพื้นที่ที่เหมาะกับตัว', eh]);
    const ep = plD > 0 && plM > 0 ? plD * (plW(o) / plM - 1) : 0; if (Math.abs(ep) > 1e-4) parts.push([ep > 0 ? 'ป่วยหนักกว่าคนอื่นในโรคระบาด' : 'ทนโรคระบาดได้ดีกว่า', ep]);
    const ef = faD > 0 && faM > 0 ? faD * (faW(o) / faM - 1) : 0; if (Math.abs(ef) > 1e-4) parts.push([ef > 0 ? 'อดหนักกว่าเพราะของที่กินขาด' : 'อดน้อยกว่าเพราะกินของที่ยังมี', ef]);
    let es = 0; if (R && R.r !== r && kinById(R.r) && kinById(R.r).rel[r] === -1) { es = 0.036 * Math.sqrt(F(kinById(R.r)).hate * F(o).hate) * (R.minor > 0 ? 1.5 : R.minor < 0 ? 0.5 : 1); parts.push(['ถูกกดขี่โดยผู้ปกครองที่เป็น' + kinById(R.r).name, es]); }
    if (kinHated(m, r) > 0.02) parts.push(['ถูกเกลียดจึงย้ายออกมากกว่าเผ่าอื่น', 0]);
    ex[r] = eh + ep + ef + es; why[r] = parts;
  }
  return { ex, why, ids };
}
// the reasons, for the community card, while the years run
const kinWhyNow = id => { if (!ECO.kin.length || !ECON || !dynC()) return []; const k = ECON.cities.findIndex(c => c.id === id), x = typeof dynCity === 'function' ? dynCity(id) : null; if (k < 0 || !x) return [];
  const m = kinMix(id), h = kinHexOf(id), U = kinUneven(id, k, x, m, ECON, r => kinFit(kinById(r), h).f, null); if (U.ids.length < 2) return []; return U.ids.map(r => [kinById(r).name, U.why[r]]).filter(e => e[1].length); };
// ---- the years: the peoples go with the people who move, breed at their own pace, mix where they may (29zo) ----
function kinStep(C, E, D) {
  if (!ECO.kin.length) return; const cs = E.cities, n = cs.length, X = DYN.city, D0 = C.dyn || {}; D.kin = {};
  D.ks = {}; const mix = cs.map(c => { const m0 = kinMix0(c.id), key = kinKey(m0), m = D0.kin && D0.kin[c.id], same = !D0.ks || D0.ks[c.id] == null || D0.ks[c.id] === key; D.ks[c.id] = key; return { ...(m && same && Object.keys(m).some(kinById) ? m : m0) }; }), P = cs.map(c => c.people || 0);
  // v0.30.0: each people's births and deaths are already counted by its ages (29zzg): start from what they came to
  cs.forEach((c, k) => { const KA = D.ka && D.ka[c.id]; if (!KA) return; const o = {}; let t = 0; for (const [r, v] of Object.entries(KA)) { const q = v[0] + v[1] + v[2]; if (q > 0 && kinById(r)) { o[r] = q; t += q; } } if (t > 0) { for (const r of Object.keys(o)) o[r] /= t; mix[k] = o; } });
  // v0.27.5 (the owner, 30 Nov 2026): what the land, the sickness, the hunger, the hatred and the rulers do falls on each people
  // by its own nature, where before it fell on the whole town alike
  const F = o => kinTrFx(o), FIT = new Map(), fitOf = (k, r) => { const key = k + '|' + r; let v = FIT.get(key); if (v === undefined) { const o = kinById(r); v = o ? kinFit(o, kinHexOf(cs[k].id)).f : 0; FIT.set(key, v); } return v; };
  const hated = kinHated;
  // moving: who goes is not a fair slice of the town: the hated and those who live badly there leave first, and each goes where its
  // own people already are and where the land suits it
  const prev = mix.map(m => ({ ...m })), sent = cs.map(() => ({})), recv = cs.map(() => ({})), inn = new Float64Array(n), out = new Float64Array(n);
  const U = TU('kinUneven'), push = (k, r) => 1 + U * (2 * hated(prev[k], r) + 0.5 * Math.max(0, -fitOf(k, r))), pull = (j, r) => (0.25 + (prev[j][r] || 0)) * clamp(1 + 0.3 * U * fitOf(j, r), 0.3, 1.6) * Math.max(0.2, 1 - 0.6 * U * hated(prev[j], r));
  for (const [k, j, q] of DYNMOVE) { if (!(q > 0)) continue; out[k] += q; inn[j] += q; const w = {}; let t = 0;
    for (const [r, s] of Object.entries(prev[k])) { if (!(s > 0) || !kinById(r)) continue; const v = s * push(k, r) * pull(j, r); w[r] = v; t += v; }
    if (!(t > 0)) continue; for (const r of Object.keys(w)) { const a = q * w[r] / t; sent[k][r] = (sent[k][r] || 0) + a; recv[j][r] = (recv[j][r] || 0) + a; } }
  cs.forEach((c, k) => { if (!inn[k] && !out[k]) return; const m = prev[k], nm = {}; let t = 0;
    for (const r of new Set([...Object.keys(m), ...Object.keys(recv[k])])) { const v = Math.max(0, (m[r] || 0) * P[k] - (sent[k][r] || 0)) + (recv[k][r] || 0); if (v > 0) { nm[r] = v; t += v; } }
    if (t > 0) { for (const r of Object.keys(nm)) nm[r] /= t; mix[k] = nm; } });
  const RUL = new Map();
  cs.forEach((c, k) => {
    const x = X.get(c.id), m = mix[k], ids = Object.keys(m).filter(r => kinById(r) && m[r] > 0), KA = D.ka && D.ka[c.id];
    if (x && ids.length > 1) {
      const B = x.birth || 0.03, Dd = x.death || 0.02, bb = kinAvg(m, o => o.birth * o.breed * F(o).birth * F(o).breed, 1), il = kinAvg(m, o => 1 / (o.life * F(o).life), 1), nm = {};
      const { ex } = kinUneven(c.id, k, x, m, E, r => fitOf(k, r), RUL);
      let em = 0; for (const r of ids) em += m[r] * ex[r];
      // each breeds at its own pace and dies at its own age, and bears what falls on it more or less than the rest
      for (const r of ids) { const o = kinById(r); nm[r] = m[r] * Math.max(0.5, 1 + (KA ? 0 : B * (o.birth * o.breed * F(o).birth * F(o).breed / bb - 1) - Dd * ((1 / (o.life * F(o).life)) / il - 1)) - (ex[r] - em) * TU('kinUneven')); }
      // children of mixed couples: the stronger blood takes them; some pairs have none
      for (let a = 0; a < ids.length; a++) for (let b = a + 1; b < ids.length; b++) {
        const A = kinById(ids[a]), Bk = kinById(ids[b]); if (A.nomix.includes(Bk.id) || Bk.nomix.includes(A.id) || F(A).solo || F(Bk).solo) continue;
        const w = (A.rel[Bk.id] === -1 || Bk.rel[A.id] === -1) ? 0.1 : (A.rel[Bk.id] === 1 && Bk.rel[A.id] === 1) ? 1 : 0.6, da = A.dom, db = Bk.dom; if (da + db <= 0) continue;
        const kids = B * 2 * m[A.id] * m[Bk.id] * w * Math.sqrt(A.breed * Bk.breed * F(A).mix * F(Bk).mix), t = kids * (da / (da + db) - 0.5);
        nm[A.id] += t; nm[Bk.id] -= t;
      }
      // a people that eats the others thins them
      for (const r of ids) { const o = kinById(r); if (o.diet !== 'folk') continue; for (const q of ids) if (q !== r && kinById(q).diet !== 'folk') nm[q] -= 0.01 * m[r] * m[q]; }
      let t = 0; for (const r of ids) { nm[r] = Math.max(0, nm[r]); t += nm[r]; }
      const keep = Object.entries(nm).filter(([, v]) => t > 0 && v / t >= 0.004).sort((a, b) => b[1] - a[1]).slice(0, 6), t2 = keep.reduce((a, e) => a + e[1], 0);
      mix[k] = Object.fromEntries(keep.map(([r, v]) => [r, simRound(v / t2)]));
    }
    if (Object.keys(mix[k]).length) D.kin[c.id] = mix[k];
  });
}
{ const da = dynAdvance; dynAdvance = function (C, E) { const D = da(C, E); try { kinStep(C, E, D); } catch (err) { console.error('kin', err); } return D; }; }

// ---- the document ----
{
  const ld = ecoLoad, sr = ecoSerial;
  ecoLoad = function (b) {
    ld(b); b = b || {}; const raw = (Array.isArray(b.kin) ? b.kin : []).filter(o => o && typeof o.id === 'string' && /^[a-z0-9]{1,16}$/.test(o.id)).slice(0, 40), ids = new Set();
    for (const o of raw) ids.add(o.id); const seen = new Set(); ECO.kin = []; raw.forEach((o, i) => { if (seen.has(o.id)) return; seen.add(o.id); ECO.kin.push(kinClean(o, i, ids)); });
    ECO.kinc = new Array(N).fill(''); if (b.kinc && typeof b.kinc === 'object') for (const [id, l] of Object.entries(b.kinc)) { if (!kinById(id) || !Array.isArray(l)) continue; for (const i of l.slice(0, N)) if (Number.isInteger(i) && i >= 0 && i < N) ECO.kinc[i] = id; }
    if (b.kinm && typeof b.kinm === 'object') for (const [k, v] of Object.entries(b.kinm).slice(0, N)) { const i = +k; if (!(Number.isInteger(i) && i >= 0 && i < N) || typeof v !== 'string') continue; const L = kinCell(v).slice(0, 4); if (L.length) ECO.kinc[i] = L.join(','); }
    ECO.ckin = {}; for (const [id, v] of Object.entries(b.ckin || {}).slice(0, 4000)) if (typeof v === 'string' && (v === '-' || kinById(v) || (v.startsWith('m:') && kinById(v.slice(2))))) ECO.ckin[ecoStr(id, 120)] = v;
    KIN.stamp++; KIN.city.clear(); KIN.food.clear(); kinSheetKey = ''; KIN.dirty = null; if (KIN.pick && !kinById(KIN.pick)) KIN.pick = null;
  };
  ecoSerial = function () {
    const o = sr(); if (!ECO.kin.length) return o;
    o.kin = JSON.parse(JSON.stringify(ECO.kin)); const c = {}, mx = {}; ECO.kinc.forEach((id, i) => { if (!id) return; if (id.includes(',')) mx[i] = id; else (c[id] || (c[id] = [])).push(i); }); o.kinc = c; if (Object.keys(mx).length) o.kinm = mx;
    if (Object.keys(ECO.ckin).length) o.ckin = { ...ECO.ckin }; return o;
  };
}
{ const ap = applyOp; applyOp = function (op, dir, fx) { if (op.k !== 'kin') return ap(op, dir, fx); for (const [i, x, y] of op.ch) ECO.kinc[i] = dir > 0 ? y : x; kinChanged(false); }; }

// ---- on the map: a wash of colour while its tab is open or its map mode is on ----
const kinShown = () => mode === 'econ' && ecoTab === 'kin' ? true : mode === 'econ' && (ecoTab === 'cul' || ecoTab === 'rel' || ecoTab === 'adm') ? false : BEL.view === 'kin';
let kinCv = null, kinSheetKey = '', kinSheetBase = '', kinMidKey = ''; const kinMid = new Map();
function kinSheetHex(c, list) {
  const a = ECO.kinc, col = new Map(ECO.kin.map(o => [o.id, o.col])), by = new Map();
  const mixed = []; for (const i of list) { const v = a[i]; if (!v) continue; const id = kinPrim(v); if (!col.has(id)) continue; (by.get(id) || by.set(id, []).get(id)).push(i); if (v.includes(',')) mixed.push(i); }
  for (const [id, hs] of by) { c.beginPath(); for (const i of hs) hexPath(c, i, 1.03); c.fillStyle = col.get(id); c.fill(); }
  for (const i of mixed) { const L = kinCell(a[i]); c.save(); c.beginPath(); hexPath(c, i, 1.0); c.clip(); const w = R * 0.42; let k = 0; for (let x = -2 * R; x < 2 * R; x += w, k++) { c.fillStyle = col.get(L[k % L.length]); c.beginPath(); c.moveTo(CX[i] + x, CY[i] - R); c.lineTo(CX[i] + x + w, CY[i] - R); c.lineTo(CX[i] + x + w - R, CY[i] + R); c.lineTo(CX[i] + x - R, CY[i] + R); c.closePath(); c.fill(); } c.restore(); }
  c.strokeStyle = 'rgba(20,20,24,.7)'; c.lineWidth = 1.2; c.beginPath();
  for (const i of list) { if (!a[i]) continue; for (let j = 0; j < 6; j++) { const v = NB[i * 6 + j]; if (v < 0 || a[v] === a[i] || (!a[v] && isW(eff(v)))) continue; const e = EDGE[j], t0 = e * Math.PI / 3, t1 = (e + 1) * Math.PI / 3; c.moveTo(CX[i] + R * Math.cos(t0), CY[i] + R * Math.sin(t0)); c.lineTo(CX[i] + R * Math.cos(t1), CY[i] + R * Math.sin(t1)); } }
  c.stroke();
}
function kinSheet() {
  const base = ECO.kin.map(x => x.col).join(''), key = KIN.stamp + '|' + base; if (key === kinSheetKey && kinCv) return kinCv;
  if (kinCv && KIN.dirty && KIN.dirty.size && kinSheetBase === base) {
    const c = kinCv.getContext('2d'), ring = new Set(KIN.dirty); for (const i of KIN.dirty) for (let j = 0; j < 6; j++) { const v = NB[i * 6 + j]; if (v >= 0) ring.add(v); }
    const far = new Set(ring); for (const i of ring) for (let j = 0; j < 6; j++) { const v = NB[i * 6 + j]; if (v >= 0) far.add(v); }
    c.save(); c.setTransform(1 / (3 * SHK), 0, 0, 1 / (3 * SHK), 0, 0); c.beginPath(); for (const i of ring) hexPath(c, i, 1.06);
    c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.fill(); c.globalCompositeOperation = 'source-over'; c.clip();
    kinSheetHex(c, [...far]); c.restore(); KIN.dirty.clear(); kinSheetKey = key; return kinCv;
  }
  kinSheetKey = key; kinSheetBase = base; if (KIN.dirty) KIN.dirty.clear();
  if (!kinCv) { kinCv = document.createElement('canvas'); kinCv.width = Math.max(1, Math.ceil(G.w / (3 * SHK))); kinCv.height = Math.max(1, Math.ceil(G.h / (3 * SHK))); }
  const c = kinCv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, kinCv.width, kinCv.height); c.setTransform(1 / (3 * SHK), 0, 0, 1 / (3 * SHK), 0, 0);
  const all = []; for (let i = 0; i < N; i++) all.push(i); kinSheetHex(c, all); return kinCv;
}
{ const dg = drawOverGround; drawOverGround = function (c, w, h, live) { if (dg) dg(c, w, h, live); if (!live || !kinShown() || !ECO.kin.length) return; const s = kinSheet(); c.save(); c.globalAlpha = 0.42; c.drawImage(s, 0, 0, s.width * 3 * SHK, s.height * 3 * SHK); c.restore(); }; }
{ const top = drawOnTop; drawOnTop = function (c, px) {
  if (top) top(c, px); if (!kinShown() || !ECO.kin.length) return; const a = ECO.kinc, key = KIN.stamp + '|' + ECO.kin.length;
  if (kinMidKey !== key) { kinMidKey = key; kinMid.clear(); for (let i = 0; i < N; i++) { const id = kinPrim(a[i]); if (!id) continue; const m = kinMid.get(id) || kinMid.set(id, [0, 0, 0]).get(id); m[0] += CX[i]; m[1] += CY[i]; m[2]++; } }
  for (const o of ECO.kin) { const m = kinMid.get(o.id); if (!m || m[2] < 3) continue; c.font = `italic 600 ${13 * px}px serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 3 * px; c.strokeStyle = 'rgba(16,16,20,.8)'; c.strokeText(o.name, m[0] / m[2], m[1] / m[2]); c.fillStyle = '#fff2d4'; c.fillText(o.name, m[0] / m[2], m[1] / m[2]); }
}; }
// a map mode of its own, beside culture and faith (29zm)
{ const ml = mapModeList; mapModeList = function () { const L = ml(), at = L.findIndex(x => x[0] === 'rel'); L.splice(at + 1, 0, ['kin', 'เผ่าพันธุ์', 'ระบายสีตามเผ่าพันธุ์ของผู้คน']); return L; }; }
{ const mn = mapModeNow; mapModeNow = function () { return BEL.view === 'kin' ? 'kin' : mn(); }; }
{ const ms = mapModeSet; mapModeSet = function (k, quiet) { if (k !== 'kin') return ms(k, quiet); BEL.view = 'kin'; ADM.vt = null; admSheetKey = ''; mapModeRender(); requestDraw(); if (!quiet && !ECO.kin.length) flash('ยังไม่มีเผ่าพันธุ์ สร้างได้ที่ เศรษฐกิจ › เผ่าพันธุ์'); }; }

// ---- painting, from its tab ----
let kinAct = null;
function kinPaintAt(e) {
  const [mx, my] = toMap(e.clientX, e.clientY), ids = brushPath(kinAct, mx, my, KIN.n); if (!ids.length) return; const a = ECO.kinc, p = KIN.pick;
  for (const i of ids) {
    if (isW(eff(i)) && !kinAct.erase) continue; const was = kinAct.ch.has(i) ? kinAct.ch.get(i)[0] : a[i], L = kinCell(was);   // one stroke changes a hex once
    let want = kinAct.erase ? '' : kinAct.pm === 'add' ? (L.length ? (L.length >= 4 ? [...L.slice(1), p] : [...L, p]).join(',') : p) : kinAct.pm === 'sub' ? L.filter(r => r !== p).join(',') : p;
    if (a[i] === want && was === want) continue; kinAct.ch.set(i, [was, want]); a[i] = want;
  }
  KIN.stamp++; if (!KIN.dirty) KIN.dirty = new Set(); for (const i of ids) KIN.dirty.add(i); requestDrawHexes(ids, mx, my, KIN.n);
}
box.addEventListener('pointerdown', e => {
  if (mode !== 'econ' || ecoTab !== 'kin' || !editable || spaceDown || e.target !== cv || (e.button !== 0 && e.button !== 2) || (!KIN.pick && !KIN.erase && e.button !== 2)) return;
  e.stopPropagation(); e.preventDefault(); kinAct = { ch: new Map(), erase: KIN.erase || e.button === 2, pm: KIN.pm }; kinPaintAt(e);
}, true);
box.addEventListener('contextmenu', e => { if (mode === 'econ' && ecoTab === 'kin') e.preventDefault(); });
__on(window, 'pointermove', e => { if (kinAct) kinPaintAt(e); });
__on(window, 'pointerup', () => { if (!kinAct) return; requestDraw(); const ch = [...kinAct.ch].map(([i, [a, b]]) => [i, a, b]).filter(x => x[1] !== x[2]); kinAct = null; if (ch.length) { pushOp({ k: 'kin', ch }); kinChanged(false); } });
function kinNewId() { let id; do { id = 'k' + Math.random().toString(36).slice(2, 8); } while (kinById(id)); return id; }
function kinFill(id) {                           // the people over every land hex that has none yet
  const ch = []; for (let i = 0; i < N; i++) if (!ECO.kinc[i] && !isW(eff(i))) { ch.push([i, '', id]); ECO.kinc[i] = id; }
  if (ch.length) pushOp({ k: 'kin', ch }); kinChanged(true);
}

// ---- the tab ----
{
  const row = $('ecoTab'); if (row && !row.querySelector('[data-t="kin"]')) { const b = document.createElement('button'); b.type = 'button'; b.dataset.t = 'kin'; b.textContent = 'เผ่าพันธุ์'; const at = row.querySelector('[data-t="rel"]'); row.insertBefore(b, at ? at.nextSibling : null); }
  const er = ecoRender; ecoRender = function () {
    if (ecoTab !== 'kin') return er();
    ecoTab = 'tune'; er(); ecoTab = 'kin'; if ($('ecocard').hidden) return;
    segPick('ecoTab', 't', ecoTab, t => { ecoTab = t; ecoRender(); requestDraw(); if (window.MME && MME.shell && MME.shell.reveal) MME.shell.reveal('ecocard'); });
    $('ecoHead').textContent = 'เผ่าพันธุ์';
    $('ecoHint').textContent = editable ? 'สร้างเผ่าพันธุ์ เลือกแล้วลากบนแผนที่เพื่อระบาย คลิกขวาค้างเพื่อลบ ใช้วิธีเพิ่มเข้าไปเพื่อให้หลายเผ่าอยู่ในช่องเดียวกัน ชุมชนรับเผ่าพันธุ์ของช่องที่ตั้งกับหกช่องรอบ ๆ ไทม์ไลน์พาเผ่าพันธุ์ไปกับคนที่ย้ายถิ่น' : '';
    $('ecobody').innerHTML = kinHTML();
  };
}
const kinSel = (attr, cur, opts, dis) => `<select ${attr}${dis}>${opts.map(([v, t]) => `<option value="${v}"${String(v) === String(cur) ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
function kinHTML() {
  const dis = editable ? '' : ' disabled', cnt = {}; let nmix = 0; for (const v of ECO.kinc) { const L = kinCell(v); if (L.length > 1) nmix++; for (const r of L) cnt[r] = (cnt[r] || 0) + 1 / L.length; } for (const r of Object.keys(cnt)) cnt[r] = Math.round(cnt[r]);
  const cs = ECON ? ECON.cities : [], pop = {}; for (const c of cs) kinEach(kinMix(c.id), (o, s) => { pop[o.id] = (pop[o.id] || 0) + s * (c.people || 0); });
  let h = `<div class="btns" style="margin:0 0 6px"><button type="button" class="btn" data-kl="new"${dis}>เพิ่มเผ่าพันธุ์</button><label>เริ่มจากแบบ ${kinSel('id="kinPre"', '', Object.entries(KPRE).map(([k, v]) => [k, v[0]]), dis)}</label></div>`
    + `<div class="erow"><span class="lbl">แปรง</span><div class="seg" id="kinBrush">${[[1, '1 ช่อง'], [2, '7 ช่อง'], [3, '19 ช่อง'], [4, '37 ช่อง'], [FILL, 'ถังสี']].map(([v, t]) => `<button type="button" data-n="${v}" aria-pressed="${KIN.n === v}">${t}</button>`).join('')}</div><label><input type="checkbox" id="kinErase"${KIN.erase ? ' checked' : ''}${dis}> ลบออก</label></div>`
    + `<div class="erow"><span class="lbl">วิธีระบาย</span><div class="seg" id="kinPm">${[['set', 'แทนที่', 'ช่องนั้นเหลือเผ่าที่เลือกเผ่าเดียว'], ['add', 'เพิ่มเข้าไป', 'เพิ่มเผ่าที่เลือกเข้าไปในช่อง ระบายซ้ำเพื่อเพิ่มสัดส่วนทีละหนึ่งในสี่'], ['sub', 'เอาเผ่านี้ออก', 'เอาเผ่าที่เลือกออกจากช่อง เผ่าอื่นอยู่ต่อ']].map(([v, t, w]) => `<button type="button" data-pm="${v}" aria-pressed="${KIN.pm === v}" title="${w}">${t}</button>`).join('')}</div></div>`
    + (nmix ? `<div class="tr w">มี ${nmix} ช่องที่หลายเผ่าอยู่ร่วมกัน (ลายทางบนแผนที่)</div>` : '');
  for (const o of ECO.kin) {
    const on = KIN.pick === o.id, others = ECO.kin.filter(x => x !== o);
    h += `<details class="efold scard" data-kid="${o.id}"${on ? ' open' : ''}><summary><i class="sdot" style="background:${o.col}"></i>${esc(o.name)} <small>${cnt[o.id] || 0} ช่อง · ราว ${socN(pop[o.id] || 0)} คน${(() => { const W = typeof wildSum === 'function' ? wildSum(o.id) : null; return W && W.h ? ' · ในป่า ' + W.h + ' ช่อง ราว ' + socN(W.n) + ' คน' : ''; })()}</small></summary><div class="eform">`
      + `<div class="btns"><button type="button" class="btn${on ? ' on' : ''}" data-kl="pick"${dis}>${on ? 'กำลังระบาย' : 'ระบายเผ่านี้'}</button><button type="button" class="btn" data-kl="fill"${dis}>ลงช่องที่ยังว่างทั้งแผนที่</button><button type="button" class="btn" data-note="k:${o.id}" data-nt="${esc(o.name)}">${noteOf('k:' + o.id) ? 'ข้อมูล' : 'เขียนข้อมูล'}</button></div>`
      + `<div class="erow"><input type="color" data-kf="col" value="${o.col}"${dis}><input type="text" data-kf="name" maxlength="60" value="${esc(o.name)}" style="flex:1"${dis}></div>`
      + `<div class="tr"><b>ร่างกาย</b></div><div class="erow kinnum">${['life', 'size', 'birth', 'res'].map(k => kinField(o, k, dis)).join('')}</div>`
      + `<div class="tr"><b>ถิ่นที่อยู่</b></div><div class="erow kinnum">${['tl', 'th'].map(k => `<label>${esc(KNUM[k][3])} <input type="number" data-kf="${k}" min="${KNUM[k][0]}" max="${KNUM[k][1]}" step="1" value="${o[k]}"${dis}></label>`).join('')}<label>ที่อยู่ ${kinSel('data-kf="home"', o.home, Object.entries(KHOME).map(([k, v]) => [k, v[0]]), dis)}</label></div>`
      + `<div class="erow kinnum">${Object.entries(KTER).map(([k, [n]]) => `<label>${esc(n)} ${kinSel(`data-ka="${k}"`, o.aff[k] || 0, KAFF, dis)}</label>`).join('')}</div>`
      + `<div class="tr"><b>อาหารและงานถนัด</b></div><div class="erow kinnum"><label>อาหาร ${kinSel('data-kf="diet"', o.diet, Object.entries(KDIET).map(([k, v]) => [k, v[0]]), dis)}</label>${Object.entries(KWORK).map(([k, [n]]) => `<label>${esc(n)} ${kinSel(`data-kw="${k}"`, o.work[k] || 0, KLV.map(a => [a[0], a[1]]), dis)}</label>`).join('')}</div>`
      + `<div class="tr"><b>ความสัมพันธ์และการแพร่พันธุ์</b></div><div class="erow kinnum">${['breed', 'dom'].map(k => kinField(o, k, dis)).join('')}</div>`
      + (others.length ? others.map(x => `<div class="erow kinrel"><i class="sdot" style="background:${x.col}"></i><span style="flex:1">ต่อ${esc(x.name)}</span>${kinSel(`data-kr="${x.id}"`, o.rel[x.id] || 0, KREL, dis)}<label><input type="checkbox" data-kn="${x.id}"${o.nomix.includes(x.id) ? ' checked' : ''}${dis}> มีลูกด้วยกันไม่ได้</label></div>`).join('') : '<div class="tr w">มีเผ่าพันธุ์เดียว ความสัมพันธ์ตั้งได้เมื่อมีเผ่าอื่น</div>')
      + kinTrHTML(o, dis)
      + `<div class="tr w">${esc(kinSum(o))}</div>`
      + `<div class="btns"><button type="button" class="btn warn" data-kl="del"${dis}>ลบเผ่าพันธุ์นี้</button></div></div></details>`;
  }
  if (!ECO.kin.length) h += `<p class="note">ยังไม่มีเผ่าพันธุ์ ทุกชุมชนเป็นคนแบบกลาง ๆ กดเพิ่มเผ่าพันธุ์ เลือกแบบตั้งต้นได้ แล้วปรับค่าเอง</p>`;
  return h + `<p class="note">อายุขัยคูณอายุขัยที่สุขภาพให้ ขนาดตัวทำให้กินธัญพืชและเนื้อมากขึ้นตามตัว (ยกกำลังสามในสี่) อาหารเอียงไปทางพืชหรือเนื้อ งานถนัดคูณผลผลิตของงานนั้น ถิ่นที่ไม่ถูกกับเผ่าทำให้สุขภาพและการเกิดลดลง คนอยากย้ายเข้าน้อยลง ชุมชนที่มีเผ่าเป็นศัตรูกันอยู่ด้วยกันไม่สงบ เผ่าที่กินคนเผ่าอื่นทำให้เผ่าอื่นตายและไม่สงบหนัก ในไทม์ไลน์ เผ่าที่แพร่พันธุ์เร็วกว่าเพิ่มสัดส่วน ลูกของคู่ต่างเผ่าเป็นของเผ่าที่สายเลือดเด่นกว่ามากกว่า จึงกลืนเผ่าอื่นได้ เว้นคู่ที่มีลูกด้วยกันไม่ได้</p>`;
}
function kinField(o, k, dis) {
  if (KSTEP[k]) return `<label>${esc(KNUM[k][3])} ${kinSel(`data-kf="${k}"`, kinSnap(k, o[k]), KSTEP[k].map(([v]) => [v, kinStepTxt(k, v)]), dis)}</label>`;
  return `<label>${esc(KNUM[k][3])} <input type="number" data-kf="${k}" min="${KNUM[k][0]}" max="${KNUM[k][1]}" step="0.1" value="${o[k]}"${dis}></label>`;
}
function kinSum(o) {
  const L = []; if (o.life !== 1) L.push('อายุขัย ' + kinStepTxt('life', o.life)); if (o.size !== 1) L.push('กิน ×' + Math.round(Math.pow(o.size, 0.75) * 100) / 100); if (o.birth !== 1) L.push('เกิด ×' + o.birth); if (o.res) L.push('ต้านทานโรค ' + kinStepTxt('res', o.res)); if (o.breed !== 1) L.push('แพร่พันธุ์ ' + kinStepTxt('breed', o.breed)); if (o.dom !== 1) L.push('สายเลือด ' + kinStepTxt('dom', o.dom));
  if (o.home !== 'land') L.push(KHOME[o.home][0] + (KHOME[o.home][1] ? ' (' + KHOME[o.home][1] + ')' : '')); if (o.diet !== 'all') L.push(KDIET[o.diet][0]);
  for (const [k, v] of Object.entries(o.work)) { const l = KLV.find(a => a[0] === v); if (l) L.push(KWORK[k][0] + ' ×' + l[2]); }
  return L.length ? L.join(' · ') : 'ค่ากลางทุกอย่าง';
}
$('ecobody').addEventListener('click', e => {
  if (ecoTab !== 'kin') return; const nb = e.target.closest ? e.target.closest('#kinBrush button') : null; if (nb) { KIN.n = +nb.dataset.n; ecoRender(); return; } const pb = e.target.closest ? e.target.closest('#kinPm button') : null; if (pb) { KIN.pm = pb.dataset.pm; ecoRender(); return; }
  const b = e.target.closest ? e.target.closest('[data-kl]') : null; if (!b || !editable) return; const a = b.dataset.kl, d = b.closest('[data-kid]'), o = d ? kinById(d.dataset.kid) : null;
  if (a === 'new') { const id = kinNewId(), p = KPRE[($('kinPre') || {}).value || ''] || KPRE[''], k = kinBlank(id, p[0] === 'ค่ากลาง' ? 'เผ่าพันธุ์ใหม่' : p[0], BELCOLS[(ECO.kin.length + 3) % BELCOLS.length]); ECO.kin.push(Object.assign(k, JSON.parse(JSON.stringify(p[1])))); KIN.pick = id; KIN.erase = false; kinChanged(true); }
  else if (a === 'pick' && o) { KIN.pick = KIN.pick === o.id ? null : o.id; KIN.erase = false; ecoRender(); }
  else if (a === 'fill' && o) kinFill(o.id);
  else if (a === 'del' && o) {
    const ch = []; ECO.kinc.forEach((v, i) => { const L = kinCell(v); if (L.includes(o.id)) ch.push([i, v, L.filter(r => r !== o.id).join(',')]); }); for (const [i, , y] of ch) ECO.kinc[i] = y; ECO.kin.splice(ECO.kin.indexOf(o), 1);
    for (const x of ECO.kin) { delete x.rel[o.id]; x.nomix = x.nomix.filter(q => q !== o.id); } for (const [c, v] of Object.entries(ECO.ckin)) if (v === o.id || v === 'm:' + o.id) delete ECO.ckin[c];
    if (KIN.pick === o.id) KIN.pick = null; if (ch.length) pushOp({ k: 'kin', ch }); kinChanged(true);
  }
});
$('ecobody').addEventListener('change', e => {
  if (ecoTab !== 'kin' || !editable) return; const el = e.target; if (el.id === 'kinErase') { KIN.erase = el.checked; return; } if (el.id === 'kinPre') return;
  const d = el.closest('[data-kid]'), o = d ? kinById(d.dataset.kid) : null; if (!o) return; const f = el.dataset.kf;
  if (f === 'name') o.name = el.value.trim().slice(0, 60) || o.name;
  else if (f === 'col') { if (HEXC.test(el.value)) o.col = el.value; }
  else if (f && KNUM[f]) { const v = +el.value; if (Number.isFinite(v)) o[f] = kinSnap(f, clamp(Math.round(v * 100) / 100, KNUM[f][0], KNUM[f][1])); }
  else if (f === 'home' && KHOME[el.value]) o.home = el.value;
  else if (f === 'diet' && KDIET[el.value]) o.diet = el.value;
  else if (el.dataset.ka) { const v = +el.value; if (v) o.aff[el.dataset.ka] = v; else delete o.aff[el.dataset.ka]; }
  else if (el.dataset.kw) { const v = +el.value; if (v) o.work[el.dataset.kw] = v; else delete o.work[el.dataset.kw]; }
  else if (el.dataset.kr) { const v = +el.value; if (v) o.rel[el.dataset.kr] = v; else delete o.rel[el.dataset.kr]; }
  else if (el.dataset.kn) { const x = kinById(el.dataset.kn); if (!x) return; const on = el.checked; for (const [p, q] of [[o, x], [x, o]]) { const s = new Set(p.nomix); if (on) s.add(q.id); else s.delete(q.id); p.nomix = [...s]; } }
  else return;
  kinChanged(true);
});

// ---- the community's own peoples, in its form; and in the peek ----
const kinBar = m => { const L = Object.entries(m).filter(([r, s]) => kinById(r) && s > 0).sort((a, b) => b[1] - a[1]); return L.map(([r, s]) => { const o = kinById(r); return `<span class="kinchip"><i class="sdot" style="background:${o.col}"></i>${esc(o.name)} ${Math.round(s * 100)}%</span>`; }).join(' '); };
{
  const anchor = $('cfTraits'); if (anchor && !$('cfKin')) { const d = document.createElement('div'); d.className = 'optrow'; d.id = 'cfKin'; anchor.insertAdjacentElement('beforebegin', d); }
  const fill = () => {
    const box = $('cfKin'); if (!box) return; const v = sel ? visibleCities().find(c => c.id === sel) : null; if (!v || !ECO.kin.length) { box.hidden = true; box.innerHTML = ''; return; } box.hidden = false;
    const dis = editable ? '' : ' disabled', cur = ECO.ckin[sel] || '', m = kinMix(sel), h = kinHexOf(sel), lines = [];
    kinEach(m, (o, s) => { const F = kinFit(o, h); lines.push(o.name + ': ' + (F.why.length ? F.why.map(w => w[0]).join(' ') : 'อยู่ได้ตามปกติ')); });
    const f = kinFood(sel);
    box.innerHTML = `<label>${ico('dna2')}เผ่าพันธุ์ <select data-ck="1"${dis}><option value="">ตามพื้นที่ (เผ่าในช่องที่ตั้งเป็นเผ่าหลัก)</option><option value="-"${cur === '-' ? ' selected' : ''}>ไม่มี</option><optgroup label="เผ่าหลัก ที่เหลือตามพื้นที่">${ECO.kin.map(o => `<option value="m:${o.id}"${'m:' + o.id === cur ? ' selected' : ''}>${esc(o.name)} เป็นเผ่าหลัก</option>`).join('')}</optgroup><optgroup label="เผ่าเดียว">${ECO.kin.map(o => `<option value="${o.id}"${o.id === cur ? ' selected' : ''}>${esc(o.name)} ทั้งชุมชน</option>`).join('')}</optgroup></select></label>`
      + (Object.keys(m).length ? `<div class="tr">${kinBar(m)}</div><div class="tr w">${esc(lines.join(' · '))} · กินธัญพืช ×${Math.round(f.g * 100) / 100} เนื้อ ×${Math.round(f.p * 100) / 100} · ${(() => { const H = typeof hCity === 'function' ? hCity(sel) : null, t = kinLivesTxt(H); if (kinImm(sel) >= 0.999) return 'ไม่แก่ตาย'; if (H && t) return t + ' · อายุขัยของทั้งชุมชน (ปี): ' + H.life + (kinImm(sel) > 0.005 ? ' · ผู้ไม่แก่ตายไม่ถูกนับ ' + Math.round(kinImm(sel) * 100) + '%' : ''); return H ? 'อายุขัย (ปี): ' + H.life : 'อายุขัย ×' + Math.round(kinLife(sel) * 100) / 100; })()}${dynC() ? ' · สัดส่วนนี้เป็นของปีที่แสดง' : ''}</div>${(() => { const W = kinWhyNow(sel); return W.length ? `<div class="tr w">ปีนี้แต่ละเผ่าเจอไม่เท่ากัน: ${esc(W.map(([n, P]) => n + ' ' + P.map(q => q[0]).join(' ')).join(' · '))}</div>` : ''; })()}` : '<div class="tr w">ไม่มีเผ่าพันธุ์ในช่องที่ตั้ง</div>');
  };
  const rf = refreshForm; refreshForm = function () { rf(); fill(); };
  __on(document, 'change', e => { const el = e.target; if (!el.dataset || !el.dataset.ck || !sel || !editable) return; if (el.value) ECO.ckin[sel] = el.value; else delete ECO.ckin[sel]; kinChanged(false); });
}
{ const sg = statGet; statGet = function (st, id) { const o = sg(st, id); if (!o || st !== 'health' || !ECO.kin.length) return o; const im = kinImm(id); if (im > 0.005) o.extra = (o.extra || '') + (im >= 0.999 ? ' · ทุกคนไม่แก่ตาย' : ' · ผู้ไม่แก่ตาย ' + Math.round(im * 100) + '%'); return o; }; }
{ const px = peekCityExtra; peekCityExtra = (c, E) => { const m = ECO.kin.length ? kinMix(c.id) : {}; return px(c, E) + (Object.keys(m).length ? `<div class="m">${kinBar(m)}</div>` : ''); }; }
