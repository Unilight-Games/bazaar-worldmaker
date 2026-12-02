// ---------- the figures of the world, read like a tool (v0.25.0) ----------
// The owner (29 Nov 2026) took all of Claude's advice on making the figures read the way a game's do while the engine stays a
// tool for building worlds: (1) every figure breaks down into where it comes from, the same way everywhere; (2) every figure
// has named tiers, each with a line of description that can go straight into the lore; (3) every part is tagged with its
// source (the land, a culture, a faith, the state, an organisation, the economy, the people, an event, the owner); and the
// owner can lock any figure, with a reason, and the engine takes the locked value as given and works out the rest from it.
// Then (5) the reach of the state over each community, (6) what the people expect of a ruler and the groups that are unhappy,
// reported, never acted on by the engine, (4) events the owner places on the timeline, with plague left to chance or not,
// (7) stability and legitimacy moving year by year, (8) trying changes without saving them, and (9) each community and state
// written out as a paragraph to copy.

// ---- (3) where a part comes from ----
const SRCK = { land: ['ภูมิประเทศ', '#7fa35a'], cul: ['วัฒนธรรม', '#c8553d'], rel: ['ศาสนา', '#8a5ac8'], state: ['รัฐ', '#3d7ec8'], org: ['องค์กร', '#d9a24a'], econ: ['เศรษฐกิจ', '#c8a03d'], people: ['ผู้คน', '#5aa58f'], event: ['เหตุการณ์', '#d0443c'], lock: ['ผู้สร้างกำหนด', '#e07ab0'], base: ['ฐาน', '#8a8a8a'] };
const SRCW = [
  ['lock', ['ผู้สร้างกำหนด']], ['event', ['เหตุการณ์:', 'โรคระบาด', 'อดอยาก', 'ปล้น', 'ลุกฮือ', 'สงคราม', 'การปราบ']],
  ['org', ['องค์กร', 'ส่วนลดจาก']], ['state', ['กฎ', 'งบ', 'ภาษี', 'ระบอบ', 'รัฐ', 'นโยบาย', 'ความชอบธรรม', 'ผู้ปกครอง', 'ครองอำนาจ', 'ปกครองตนเอง', 'เขตชายแดน', 'การควบคุม', 'เมืองหลวง', 'ที่ตั้ง']],
  ['land', ['ไข้ป่า', 'แม่น้ำ', 'ทะเลสาบ', 'เนินเขา', 'แห้งแล้ง', 'หนาว', 'ภูเขา', 'บึง', 'ป่า', 'ดิน', 'นาขั้นบันได', 'ภูมิประเทศ', 'ระยะทาง', 'ทุรกันดาร']],
  ['econ', ['ความต้องการ', 'อาหาร', 'ยา', 'สบู่', 'สมุนไพร', 'ตำรา', 'กระดาษ', 'ปุ๋ย', 'มูลสัตว์', 'รายได้', 'เงินเฟ้อ', 'เงินฝืด', 'ของ', 'ความมั่งคั่ง', 'ช่องว่าง', 'ความเหลื่อมล้ำ', 'ที่ดิน', 'ผลิต', 'ทำนา']],
  ['people', ['คน', 'แออัด', 'ชนชั้น', 'ชนกลุ่มน้อย', 'อายุขัย', 'เมืองใหญ่', 'ชุมชน', 'วัด', 'โรงเรียน', 'สุขภาพ', 'เสถียรภาพ', 'ความไม่สงบ', 'ความปลอดภัย']],
];
function srcOf(label) {
  const t = String(label || ''); if (t === 'พื้นฐาน' || t.startsWith('ฐาน')) return 'base';
  for (const [k, z] of Object.entries(CULT)) if (z && z.name && t.includes(z.name)) return 'cul';
  for (const [k, z] of Object.entries(RELT)) if (z && z.name && t.includes(z.name)) return 'rel';
  if (ECO.orgs.some(o => o.name && t.includes(o.name))) return 'org';
  if (Object.values(GOV).some(g => g.name && t.includes(g.name.replace(/ \(.*\)$/, ''))) || Object.values(GTR).some(g => t.includes(g[0]))) return 'state';
  for (const s of ECO.cul) if (t.includes(s.name)) return 'cul'; for (const s of ECO.rel) if (t.includes(s.name)) return 'rel';
  const tl = t.toLowerCase(); for (const [k, ws] of SRCW) if (ws.some(w => tl.includes(String(w).toLowerCase()))) return k;
  return 'people';
}
const srcChip = k => `<i class="srcdot" style="background:${SRCK[k][1]}" title="${esc(SRCK[k][0])}"></i>`;

// ---- (1, 2) the figures: how each is read, its tiers and what each tier says ----
// tiers: [from, name, colour, a line for the lore]
const TIERC = ['#b04a3c', '#c8853c', '#c8b450', '#6aae5a', '#3c9c8c'];
const STAT = {
  health: { name: 'สุขภาพ', lock: 1, lo: 0, hi: 100, tiers: [[0, 'ทรุดโทรม', 'โรคชุกชุมไม่เว้นปี คนแก่ไม่ทันห้าสิบ เด็กรอดน้อย'], [35, 'อ่อนแอ', 'เจ็บป่วยบ่อย โรคระบาดแวะมาเป็นระยะ'], [50, 'ไม่ดีไม่ร้าย', 'เจ็บป่วยตามฤดู แต่คนส่วนใหญ่รอด'], [65, 'แข็งแรง', 'น้ำสะอาด อาหารพอ หมอและยาหาได้'], [80, 'สมบูรณ์', 'คนแข็งแรงอายุยืน โรคระบาดแทบไม่กล้ำกราย']] },
  well: { name: 'ความเป็นอยู่', lock: 1, lo: 0, hi: 100, tiers: [[0, 'ทุกข์ยาก', 'อดมื้อกินมื้อ ร่างกายและใจล้า'], [30, 'ลำบาก', 'มีกินแต่ไม่พอเหลือ ชีวิตตึงทุกวัน'], [50, 'เรียบง่าย', 'ไม่ร่ำรวย แต่ก็ไม่ขัดสน'], [70, 'อยู่สบาย', 'มีของใช้ครบและมีเวลาพัก'], [85, 'เปี่ยมสุข', 'ชีวิตที่คนเมืองอื่นอิจฉา']] },
  stab: { name: 'เสถียรภาพ', lock: 1, lo: 0, hi: 100, tiers: [[0, 'ระส่ำระสาย', 'คำสั่งของรัฐไปไม่ถึง ใครมีกำลังก็ตั้งกฎเอง'], [20, 'ง่อนแง่น', 'ข่าวลือแพร่เร็ว ขุนนางเริ่มเลือกข้าง'], [40, 'ประคองตัว', 'บ้านเมืองเดินไปได้ แต่สะดุดง่าย'], [60, 'มั่นคง', 'กฎหมายศักดิ์สิทธิ์ ผู้คนวางแผนอนาคตได้'], [80, 'เป็นปึกแผ่น', 'ระเบียบฝังลึกจนแทบไม่มีใครคิดท้าทาย']] },
  unrest: { name: 'ความไม่สงบ', lock: 1, lo: 0, hi: 100, rev: 1, tiers: [[0, 'สงบ', 'ผู้คนพอใจ ไม่มีเหตุวุ่นวาย'], [30, 'คุกรุ่น', 'บ่นและประท้วงเล็ก ๆ แต่ยังเสียภาษีตามปกติ'], [55, 'จลาจล', 'ปิดถนน เผาโกดัง ภาษีเข้ารัฐได้ราวหกในสิบ'], [75, 'ลุกฮือ', 'ไม่ยอมเสียภาษี ผลผลิตลดหนัก ผู้ปกครองเสียหน้า']] },
  safety: { name: 'ความปลอดภัย', lock: 1, lo: 0, hi: 100, tiers: [[0, 'อันตราย', 'ไม่มีใครเดินคนเดียวหลังตะวันตกดิน'], [25, 'เสี่ยงภัย', 'โจรล้วงกระเป๋าและโจรปล้นทางมีให้เห็นบ่อย'], [45, 'ต้องระวัง', 'ปลอดภัยในย่านดี แต่ตรอกมืดยังน่ากลัว'], [65, 'ปลอดภัย', 'พ่อค้าเดินทางได้โดยไม่ต้องจ้างองครักษ์'], [80, 'ไร้กังวล', 'ประตูบ้านไม่ต้องลงกลอน']] },
  lit: { name: 'การรู้หนังสือ', lock: 1, lo: 0, hi: 100, unit: '%', tiers: [[0, 'ไม่รู้หนังสือ', 'ตัวอักษรเป็นของนักบวชและเสมียนไม่กี่คน'], [5, 'ตัวอักษรหายาก', 'มีคนอ่านป้ายและสัญญาได้ไม่กี่หลังคาเรือน'], [15, 'พ่อค้าจดบัญชีเป็น', 'พ่อค้าและช่างจดบัญชีเองได้'], [30, 'อ่านประกาศกันได้', 'ใบประกาศติดกำแพงแล้วมีคนอ่านให้กันฟัง'], [50, 'การศึกษาแพร่หลาย', 'โรงเรียนมีทั่วไป หนังสือเป็นของในบ้าน ไม่ใช่ของในวัด'], [75, 'หนังสืออยู่ทุกบ้าน', 'เด็กเรียนจนอ่านคล่อง คนส่วนใหญ่เขียนจดหมายเองได้'], [90, 'เมืองปราชญ์', 'แทบไม่มีใครอ่านไม่ออก ตำราและใบปลิวขายกันทั่วตลาด']] },
  control: { name: 'การควบคุมของรัฐ', lock: 1, lo: 0, hi: 100, tiers: [[0, 'เอื้อมไม่ถึง', 'ชื่อรัฐอยู่บนแผนที่ แต่ในพื้นที่ไม่มีใครฟัง'], [25, 'หละหลวม', 'ส่วยมาบ้างไม่มาบ้าง ขุนนางท้องถิ่นตัดสินเอง'], [50, 'สั่งการได้บ้าง', 'คำสั่งไปถึงแต่ช้าและถูกตีความ'], [70, 'อยู่ในมือ', 'ข้าหลวงทำงานได้ ภาษีมาครบเกือบทั้งหมด'], [90, 'เบ็ดเสร็จ', 'รัฐอยู่ทุกหัวมุมถนน']] },
  grow: { name: 'ประชากรเพิ่มลด', lo: -15, hi: 15, unit: '‰', tiers: [[-99, 'กำลังร้าง', 'บ้านว่างมากกว่าบ้านมีคน'], [-10, 'ร่อยหรอ', 'คนตายและคนย้ายออกมากกว่าคนเกิดและคนย้ายเข้า'], [-2, 'ทรงตัว', 'คนเกิดพอดีกับคนตาย'], [2, 'เพิ่มขึ้น', 'ชุมชนขยายช้า ๆ ทุกปี'], [10, 'ขยายเร็ว', 'บ้านใหม่ขึ้นทุกฤดู ที่ดินเริ่มไม่พอ']] },
  food: { name: 'อาหาร', lo: 0.4, hi: 1.4, tiers: [[0, 'อดอยาก', 'คนล้มตายเพราะหิว'], [0.6, 'ขาดแคลน', 'กินไม่อิ่มเกือบทุกมื้อ'], [0.85, 'พอประทัง', 'พออยู่รอดแต่ไม่มีเหลือเก็บ'], [1, 'อิ่มท้อง', 'กินอิ่มทุกมื้อ'], [1.2, 'เหลือกินเหลือใช้', 'มีของเหลือขายและเก็บไว้ยามยาก']] },
  legit: { name: 'ความชอบธรรมของผู้ปกครอง', lock: 1, lo: 0, hi: 100, st: 1, tiers: [[0, 'ถูกท้าทาย', 'ทุกคนรู้ว่าบัลลังก์นี้แย่งชิงได้'], [25, 'บารมีสั่นคลอน', 'ขุนนางกระซิบถึงผู้อ้างสิทธิ์คนอื่น'], [45, 'เป็นที่ยอมรับ', 'คนส่วนใหญ่ยอมรับ แม้ไม่ได้รัก'], [60, 'ได้รับความภักดี', 'สิทธิในการปกครองไม่มีใครเถียง'], [80, 'ศักดิ์สิทธิ์', 'การท้าทายผู้ปกครองคือการท้าทายฟ้า']] },
};
const tierOf = (st, v) => { const T = STAT[st].tiers; let t = 0; for (let i = 0; i < T.length; i++) if (v >= T[i][0]) t = i; return t; };
const tierCol = (st, t) => STAT[st].rev ? ['#6cc07a', '#d8c25a', '#e08a3c', '#d0443c'][t] : TIERC[t];

// ---- (1) the owner's locks: a figure set by hand, with a reason ----
ECO.lock = {};
const lockKey = (st, id) => st + '|' + id, lockOf = (st, id) => ECO.lock[lockKey(st, id)] || null;
{
  const ld = ecoLoad, sr = ecoSerial;
  ecoLoad = function (b) { ld(b); ECO.lock = {}; for (const [k, o] of Object.entries((b && b.lock) || {}).slice(0, 2000)) { const [st] = k.split('|'); if (STAT[st] && STAT[st].lock && o && Number.isFinite(+o.v)) ECO.lock[k.slice(0, 200)] = { v: clamp(+o.v, -1000, 1000), why: ecoStr(o.why, 120) }; } ECO.plague = b && b.plague === 'manual' ? 'manual' : 'random'; };
  ecoSerial = function () { const o = sr(); if (Object.keys(ECO.lock).length) o.lock = JSON.parse(JSON.stringify(ECO.lock)); if (ECO.plague === 'manual') o.plague = 'manual'; return o; };
}
ECO.plague = 'random';
const lockPart = L => ['ผู้สร้างกำหนด' + (L.why ? ': ' + L.why : ''), 0, 'lock'];
// health: the figure itself, then what follows from it (lifespan, the risk of plague)
{ const ho = healthOf; healthOf = function (r, k) { const H = ho(r, k), L = lockOf('health', r.c.id); if (!L) return H; const s = clamp(L.v, 0, 100); H.parts.push([lockPart(L)[0], Math.round((s - H.score) * 10) / 10]); H.score = s; H.lv = s < 35 ? 0 : s < 50 ? 1 : s < 65 ? 2 : s < 80 ? 3 : 4; H.life = hLife(s); H.plague = s < 40 ? 2 : s < 62 ? 1 : 0; H.locked = L; return H; }; }

// ---- (4) events the owner places on the timeline ----
const EVK = {
  war: ['สงคราม', { stab: -8, well: -4, prod: -0.10, unrest: 10, death: 0.006, legit: -5 }],
  plague: ['โรคระบาด', { prod: -0.15, unrest: 12, death: 0.04, well: -4 }],
  famine: ['ทุพภิกขภัย', { grain: -0.4, unrest: 15, death: 0.02, well: -6 }],
  disaster: ['ภัยพิบัติ', { prod: -0.2, unrest: 6, death: 0.01, well: -5 }],
  golden: ['ยุคทอง', { prod: 0.1, well: 5, stab: 6, unrest: -8, legit: 6 }],
  reform: ['การปฏิรูป', { stab: -4, legit: -3, prod: 0.05, unrest: 4 }],
  holy: ['การฟื้นฟูศรัทธา', { stab: 4, legit: 4, unrest: -4, well: 1 }],
};
TL.events = [];
{ const tl = tlLoad; tlLoad = function (b) { tl(b); TL.events = []; for (const e of (b && Array.isArray(b.ev) ? b.ev : []).slice(0, 200)) if (e && EVK[e.k] && Number.isFinite(+e.from)) TL.events.push({ id: typeof e.id === 'string' ? e.id.slice(0, 20) : uid('e'), name: ecoStr(e.name, 60) || EVK[e.k][0], k: e.k, from: Math.round(+e.from), to: Math.max(Math.round(+e.from), Math.round(+e.to || +e.from)), sc: typeof e.sc === 'string' ? e.sc.slice(0, 80) : 'all', str: clamp(+e.str || 1, 0.25, 3) }); }; }
const evYear = () => TL.on ? (dynC() ? SIMC.y : TL.cur) : null;
// what the events of this year do to one community (and its state): each in full while it lasts, then fading over five years
function evAt(id, s) {
  const y = evYear(), out = { stab: 0, well: 0, prod: 0, grain: 0, unrest: 0, death: 0, legit: 0, list: [] }; if (y == null || !TL.events.length) return out;
  for (const e of TL.events) {
    if (y < e.from || y > e.to + 5) continue;
    if (e.sc !== 'all' && !(e.sc === 'C:' + id) && !(s && e.sc === 'S:' + s.id)) continue;
    const f = (y <= e.to ? 1 : 1 - (y - e.to) / 6) * e.str; if (f <= 0) continue;
    for (const [k, v] of Object.entries(EVK[e.k][1])) out[k] += v * f; out.list.push([e, f]);
  }
  return out;
}
const evStateAt = s => { const y = evYear(), out = { legit: 0, list: [] }; if (y == null) return out; for (const e of TL.events) { if (y < e.from || y > e.to + 5) continue; if (e.sc !== 'all' && e.sc !== 'S:' + s.id) continue; const f = (y <= e.to ? 1 : 1 - (y - e.to) / 6) * e.str; if (f > 0) { out.legit += (EVK[e.k][1].legit || 0) * f; out.list.push([e, f]); } } return out; };
const evLabel = (e, f) => 'เหตุการณ์: ' + e.name + (f < 0.999 * e.str ? ' (กำลังจาง)' : '');

// ---- (5) the reach of the state over each community ----
// From 100: less the farther from the capital (or the seat of a unit that governs it, which helps), less on rough ground, less
// where the people rise; more at the seat itself. The centre's tax leaks by what is out of reach. With the timeline on it
// grows back slowly (a few points a year) and falls at once.
const ROUGH = new Set(['M', 'm', 'w', 'j', 'd', 'y', 't', 'n']);
let ctrlKey = '', ctrlM = new Map();
function ctrlOf(id) {
  const E = ECON; if (!E) return null; const key = E.ver + '|' + (dynC() ? SIMC.y : '') + '|' + TU('farLeak') + '|' + TU('farFree') + '|' + Object.keys(ECO.lock).length;
  if (ctrlKey !== key) { ctrlKey = key; ctrlM = new Map(); } if (ctrlM.has(id)) return ctrlM.get(id);
  const c = E.cities.find(x => x.id === id), s = c ? govState(id) : null; if (!c || !s || s.sys === 'anar') { ctrlM.set(id, null); return null; }
  const at = new Map(E.cities.map(x => [x.id, x.h])), capId = dynCapId(s), hc = capId != null ? at.get(capId) : null, h = c.h, parts = [['พื้นฐาน', 100, 'base']]; let v = 100;
  const add = (t, x, k) => { if (Math.abs(x) >= 0.5) { v += x; parts.push([t, Math.round(x * 10) / 10, k]); } };
  let d = hc != null && h >= 0 ? dynHex(h, hc) * dynKm() : 0, seat = id === capId ? 'เมืองหลวง' : '';
  if (ECO.adm && ECO.adm.length && typeof admCity === 'function') { const ch = admCity(id); for (const t of [0, 1, 2]) { const u = ch[t]; if (!u || u.seat == null) continue; if (u.seat === id && !seat) seat = 'ที่ตั้งของ' + admTitle(u); const hs = at.get(u.seat); if (hs != null && h >= 0) d = Math.min(d, dynHex(h, hs) * dynKm() + 0.35 * d); } }
  add('ห่างที่ตั้งของรัฐราว ' + Math.round(d) + ' กม.', -100 * TU('farLeak') * Math.max(0, d - TU('farFree')) / 100, 'land');
  if (h >= 0) { let n = 0, r = 0; for (const i of brush(h, 2)) { const b = eff(i); if (isW(b)) continue; n++; if (ROUGH.has(b)) r++; } if (n) add('ภูมิประเทศทุรกันดารรอบเมือง', -15 * r / n, 'land'); }
  if (seat) add(seat, id === capId ? 15 : 8, 'state');
  const u0 = dynGet('un', id, 0); if (u0 > 20) add('ความไม่สงบเมื่อปีก่อน', -u0 / 4, 'people');
  const ev = evAt(id, s); if (ev.unrest > 0) add('เหตุการณ์ในปีนี้', -ev.unrest / 2, 'event');
  let target = clamp(v, 5, 100), out = target; const prev = dynGet('ct', id, null);
  if (prev != null && target > prev) { out = Math.min(target, prev + 6); if (out < target - 0.5) parts.push(['ค่อย ๆ กลับมาปีละไม่เกิน 6 (เป้าหมาย ' + Math.round(target) + ')', Math.round((out - target) * 10) / 10, 'state']); }
  const L = lockOf('control', id); if (L) { parts.push([lockPart(L)[0], Math.round((L.v - out) * 10) / 10, 'lock']); out = clamp(L.v, 0, 100); }
  const o = { v: out, target, parts, km: Math.round(d), locked: L }; ctrlM.set(id, o); return o;
}
// the centre's tax that never reaches it: what is out of the state's reach, at most six tenths
taxFar = (r, s) => { if (!s) return 0; const o = ctrlOf(r.c.id); return o ? clamp((100 - o.v) / 100, 0, 0.6) : 0; };

// ---- (7) stability that moves year by year, the owner's lock, and events ----
{ const ta = taxApply; taxApply = function (rows, book) {
  const out = ta(rows, book), D = dynC();
  for (const r of rows) {
    if (r.stab == null) continue; const id = r.c.id, ev = evAt(id, r.s);
    if (ev.stab) { r.stab = clamp(r.stab + ev.stab, 0, 100); for (const [e, f] of ev.list) if (EVK[e.k][1].stab) (r.stabWhy || (r.stabWhy = [])).push([evLabel(e, f), Math.round(EVK[e.k][1].stab * f * 10) / 10]); }
    r.stabT = r.stab;
    const prev = D && D.sb ? D.sb[id] : null; if (prev != null && Math.abs(r.stab - prev) > 0.5) { const nx = prev + clamp(r.stab - prev, -8, 8) * 0.6; (r.stabWhy || (r.stabWhy = [])).push(['ค่อย ๆ ขยับจากปีก่อน ' + Math.round(prev) + ' ไปหา ' + Math.round(r.stab), Math.round((nx - r.stab) * 10) / 10]); r.stab = nx; }
    const L = lockOf('stab', id); if (L) { (r.stabWhy || (r.stabWhy = [])).push([lockPart(L)[0], Math.round((L.v - r.stab) * 10) / 10]); r.stab = clamp(L.v, 0, 100); }
  }
  return out;
}; }
// legitimacy: what the people expect (6), events, the year-by-year move (7), the owner's lock
const LEGEXP = { empire: 10, absmon: 6, theocracy: 6, mandala: 4, khanate: 4, feudal: 4, elective: 2, conmon: 2 };
function legitExp(s) {
  const n = ECON ? ECON.cities.filter(c => govState(c.id) === s).length : 1, age = dynGet('age', s.id, 30), parts = [['พื้นฐาน', 30]]; let e = 30;
  const add = (t, v) => { if (Math.abs(v) >= 0.5) { e += v; parts.push([t, Math.round(v * 10) / 10]); } };
  add('รัฐใหญ่ ' + n + ' ชุมชน คนคาดหวังมากขึ้น', 4 * Math.log2(Math.max(1, n))); add((GOV[s.gov] || GOV['']).name.replace(/ \(.*\)$/, '') + ' ยิ่งสูงยิ่งต้องชอบธรรม', LEGEXP[s.gov] || 0);
  if (age > 60) add('ราชวงศ์เก่าแก่ คนยอมรับง่าย', -Math.min(10, (age - 60) / 10));
  return { v: clamp(e, 10, 90), parts };
}
{ const lo = legitOf; legitOf = function (s) {
  const L0 = lo(s); if (!L0) return L0; const D = dynC(), key = 'x' + (ECON ? ECON.ver : 0) + '|' + (D ? SIMC.y : '') + '|' + Object.keys(ECO.lock).length + '|' + TL.events.length + '|' + BEL.stamp;
  if (L0._k === key && L0._x) return L0._x;
  const parts = L0.parts.slice(); let L = L0.L; const ev = evStateAt(s);
  for (const [e, f] of ev.list) { const v = (EVK[e.k][1].legit || 0) * f; if (v) { L += v; parts.push([evLabel(e, f), Math.round(v * 10) / 10]); } }
  L = clamp(L, 0, 100); const target = L, prev = D && D.lg ? D.lg[s.id] : null;
  if (prev != null && Math.abs(L - prev) > 0.5) { const nx = prev + clamp(L - prev, -10, 10) * 0.5; parts.push(['ค่อย ๆ ขยับจากปีก่อน ' + Math.round(prev) + ' ไปหา ' + Math.round(L), Math.round((nx - L) * 10) / 10]); L = nx; }
  const lk = lockOf('legit', s.id); if (lk) { parts.push([lockPart(lk)[0], Math.round((lk.v - L) * 10) / 10]); L = clamp(lk.v, 0, 100); }
  const X = legitExp(s), gap = L - X.v;
  const v = { L, target, parts, exp: X, gap, stab: clamp(gap * 0.25, -10, 10), tax: 0.8 + 0.4 * L / 100, corr: 1.3 - 0.6 * L / 100, locked: lk };
  L0._k = key; L0._x = v; return v;
}; }

// ---- the figures as one: read any of them for a community or a state ----
let STATROWS = new Map(); let statRowsKey = '';
function statRows() { const k = ECON ? ECON.ver + '|' + ecoStamp + '|' + Object.keys(ECO.lock).length : ''; if (k !== statRowsKey) { statRowsKey = k; STATROWS = new Map(); if (ECON) ecoIncome(ecoGdp()).forEach(r => STATROWS.set(r.c.id, r)); } return STATROWS; }
function statGet(st, id) {
  const r = statRows().get(id), x = typeof dynCity === 'function' ? dynCity(id) : null, tag = L => L.map(p => [p[0], p[1], p[2] || srcOf(p[0])]);
  let o = null;
  if (st === 'health') { const H = typeof HEALTH !== 'undefined' && HEALTH.get(id); if (H) o = { v: H.score, parts: tag([['พื้นฐาน', 48], ...H.parts]), extra: 'อายุขัยราว ' + H.life + ' ปี', locked: H.locked }; }
  else if (st === 'well' && r && r.well != null) o = { v: r.well, parts: tag([['พื้นฐาน', 100], ...(r.wellWhy || [])]), locked: lockOf('well', id) };
  else if (st === 'stab' && r && r.stab != null) o = { v: r.stab, parts: tag([['พื้นฐาน', 55], ...(r.stabWhy || [])]), locked: lockOf('stab', id) };
  else if (st === 'unrest' && x) o = { v: x.u, parts: tag(x.uParts), locked: lockOf('unrest', id) };
  else if (st === 'safety' && x) o = { v: x.sf, parts: tag(x.sParts), locked: lockOf('safety', id) };
  else if (st === 'lit' && x) o = { v: x.lit, parts: tag([['พื้นฐาน', 3], ...x.lParts]), locked: lockOf('lit', id) };
  else if (st === 'control') { const c = ctrlOf(id); if (c) o = { v: c.v, parts: tag(c.parts), extra: c.v < 99.5 ? 'ภาษีส่วนกลางรั่ว ' + Math.round(clamp((100 - c.v) / 100, 0, 0.6) * 100) + '%' : '', locked: c.locked }; }
  else if (st === 'grow' && x) o = { v: 1000 * (x.birth - x.death) + (x.mg || 0), parts: [['เกิด', +(1000 * x.birth).toFixed(1), 'people'], ...x.dParts.map(([w, v]) => [w, -+(1000 * v).toFixed(1), srcOf(w)]), ...(x.mg ? [['ย้ายเข้าออกเมื่อปีก่อน', x.mg, 'people']] : [])], extra: 'ต่อพันคนต่อปี' };
  else if (st === 'food' && x) o = { v: x.fr, parts: [['อาหารที่หาได้เทียบกับที่กิน', +(x.fr * 100).toFixed(0), 'econ']], extra: x.months != null ? 'อาหารสำรอง ' + x.months.toFixed(1) + ' เดือน' : '' };
  else if (st === 'legit') { const s = ECO.states.find(q => q.id === id), L = s ? legitOf(s) : null; if (L) o = { v: L.L, parts: tag(L.parts.map((p, i) => i === 0 ? [p[0], p[1], 'state'] : p)), extra: 'ความคาดหวัง ' + Math.round(L.exp.v) + (L.gap >= 0 ? ' · เกินความคาดหวัง ' : ' · ต่ำกว่าความคาดหวัง ') + Math.abs(Math.round(L.gap)), locked: L.locked }; }
  if (!o) return null; o.t = tierOf(st, o.v); return o;
}
// the owner's locks on the figures worked out in 29zo: unrest, safety, reading; well-being
{ const inc = ecoIncome; ecoIncome = function (rows) {
  const out = inc(rows); let again = false;
  for (const r of out) { const id = r.c.id, ev = evAt(id, r.s);
    if (ev.well) { r.well = clamp(r.well + ev.well, 0, 100); for (const [e, f] of ev.list) if (EVK[e.k][1].well && r.wellWhy) r.wellWhy.push([evLabel(e, f), Math.round(EVK[e.k][1].well * f * 10) / 10]); again = true; }
    const L = lockOf('well', id); if (L) { if (r.wellWhy) r.wellWhy.push([lockPart(L)[0], Math.round((L.v - r.well) * 10) / 10]); r.well = clamp(L.v, 0, 100); again = true; } }
  if (again) { try { prosApply(out); dynYear(out); } catch (err) { console.error('stats', err); } }
  for (const [id, x] of DYN.city) for (const [st, f] of [['unrest', 'u', 'uParts'], ['safety', 'sf', 'sParts'], ['lit', 'lit', 'lParts']].map(a => [a[0], a])) { const L = lockOf(st, id); if (!L) continue; x[f[2]].push([lockPart(L)[0], Math.round((L.v - x[f[1]]) * 10) / 10]); x[f[1]] = clamp(L.v, 0, 100); }
  return out;
}; }

// ---- (6) the unhappy, as a report: who they are, what they want, how strong; the engine never acts on it ----
const FACK = {
  secede: ['กลุ่มแยกตัว', 'ต้องการปกครองตัวเองตามวัฒนธรรมของตน'], faith: ['กลุ่มศรัทธา', 'ต้องการให้รัฐยอมรับหรือหันมานับถือศาสนาของตน'],
  throne: ['กลุ่มหนุนผู้อ้างสิทธิ์', 'ไม่ยอมรับผู้ปกครอง ต้องการคนใหม่ขึ้นแทน'], bread: ['กลุ่มขนมปัง', 'ต้องการอาหารและการช่วยเหลือ'],
  tax: ['กลุ่มต้านภาษี', 'ต้องการให้ลดภาษี'], autonomy: ['กลุ่มท้องถิ่นนิยม', 'ต้องการให้ส่วนกลางปล่อยให้ปกครองกันเอง'],
};
function factionsOf(s) {
  if (!ECON || !s || s.sys === 'anar') return []; const rows = statRows(), L = legitOf(s), capId = dynCapId(s), rb = capId ? belCity(capId) : { cul: null, rel: null };
  let tot = 0; const G = new Map();
  for (const c of ECON.cities) {
    if (govState(c.id) !== s) continue; const x = dynCity(c.id), r = rows.get(c.id); if (!x) continue; tot += x.people;
    const b = belCity(c.id), u = x.u, tax = r && r.stabWhy ? -(r.stabWhy.find(w => w[0] === 'ภาระภาษี') || [0, 0])[1] : 0, ct = ctrlOf(c.id);
    let k = '';
    if (u >= 40 && b.cul && rb.cul && b.cul !== rb.cul) k = 'secede'; else if (u >= 40 && b.rel && rb.rel && b.rel !== rb.rel) k = 'faith';
    else if (u >= 45 && L && L.gap < 0) k = 'throne'; else if (u >= 35 && (x.fam > 0.2 || x.fr < 0.75)) k = 'bread';
    else if (u >= 35 && tax >= 10) k = 'tax'; else if (u >= 35 && ct && ct.v < 50) k = 'autonomy';
    if (!k) continue; const key = k + (k === 'secede' ? ':' + b.cul.id : k === 'faith' ? ':' + b.rel.id : '');
    const g = G.get(key) || G.set(key, { k, who: k === 'secede' ? b.cul : k === 'faith' ? b.rel : null, n: 0, p: 0, u: 0, list: [] }).get(key); g.n++; g.p += x.people; g.u += u * x.people; g.list.push(c.name);
  }
  return [...G.values()].map(g => { g.share = tot > 0 ? g.p / tot : 0; g.u /= Math.max(1, g.p); g.lv = g.share >= 0.2 && g.u >= 70 ? 2 : g.share >= 0.1 && g.u >= 55 ? 1 : 0; return g; }).sort((a, b) => b.share * b.u - a.share * a.u);
}
const FACLV = ['กำลังก่อตัว', 'เริ่มเคลื่อนไหว', 'จวนแตกหัก'];   // v0.35.1: no word of the unrest levels again
function factionsHTML(s) {
  const F = factionsOf(s); if (!F.length) return `<div class="tr w">ยังไม่มีกลุ่มที่ไม่พอใจรวมตัวกัน</div>`;
  return F.slice(0, 6).map(g => `<div class="tr w"><b>${esc(FACK[g.k][0])}${g.who ? 'ของ' + esc(g.who.name) : ''}</b> <span class="chip0" style="border-color:${['#c8b450', '#e08a3c', '#d0443c'][g.lv]};color:${['#c8b450', '#e08a3c', '#d0443c'][g.lv]}">${FACLV[g.lv]}</span> ${g.n} ชุมชน ${Math.round(g.share * 100)}% ของคน ไม่พอใจ ${Math.round(g.u)} · ${esc(FACK[g.k][1])} <small>(${g.list.slice(0, 4).map(esc).join(' · ')}${g.list.length > 4 ? ' …' : ''})</small></div>`).join('')
    + `<p class="note">รายงานนี้บอกว่าใครไม่พอใจและแรงแค่ไหน ระบบไม่ให้กลุ่มไหนแยกตัวหรือยึดอำนาจเอง จะให้เกิดขึ้นในโลกหรือไม่ เป็นเรื่องที่ผู้สร้างตัดสิน</p>`;
}

// ---- (1, 2) how a figure is shown: its tier bar, its line, and where it comes from ----
function statBar(st, v, cap) {
  const S = STAT[st], T = S.tiers, lo = S.lo, hi = S.hi, at = clamp((v - lo) / (hi - lo), 0, 1), cp = cap != null ? clamp((cap - lo) / (hi - lo), 0, 1) : 1;
  const seg = T.map((t, i) => { const a = clamp((Math.max(lo, t[0]) - lo) / (hi - lo), 0, 1), b = i + 1 < T.length ? clamp((T[i + 1][0] - lo) / (hi - lo), 0, 1) : 1; return `<i style="left:${(a * 100).toFixed(1)}%;width:${((b - a) * 100).toFixed(1)}%;background:${tierCol(st, i)}"></i>`; }).join('');
  return `<span class="tbar">${seg}${cp < 1 ? `<u style="left:${(cp * 100).toFixed(1)}%" title="เพดาน"></u>` : ''}<b style="left:${(at * 100).toFixed(1)}%"></b></span>`;   // v0.26.1: past the ceiling the bar is shaded (29zu)
}
const statFmt = (st, v) => st === 'food' ? Math.round(v * 100) + '%' : st === 'grow' ? (v > 0 ? '+' : '') + v.toFixed(1) + '‰' : Math.round(v) + (STAT[st].unit === '%' ? '%' : '');
function statLine(st, id, scope) {
  const o = statGet(st, id); if (!o) return ''; const S = STAT[st], T = S.tiers[o.t], nx = S.tiers[o.t + 1], dis = editable ? '' : ' disabled';
  const parts = o.parts.filter(p => Math.abs(p[1]) >= 0.05 || p[2] === 'lock').sort((a, b) => (a[2] === 'base' ? -1 : 0) - (b[2] === 'base' ? -1 : 0) || Math.abs(b[1]) - Math.abs(a[1]));
  const sum = parts.reduce((a, p) => { const k = p[2]; a[k] = (a[k] || 0) + p[1]; return a; }, {});
  return `<details class="statrow" data-stat="${st}" data-sid="${esc(id)}"><summary><span class="sname">${esc(S.name)}</span>${statBar(st, o.v, o.cap)}<b class="sval" style="color:${tierCol(st, o.t)}">${statFmt(st, o.v)}</b> <span class="stier" style="color:${tierCol(st, o.t)}">${esc(T[1])}</span>${o.locked ? ' <span class="slock" title="ผู้สร้างล็อกค่านี้">ล็อก</span>' : ''}</summary>`
    + `<div class="sbody"><div class="sdesc">${esc(T[2])}${o.extra ? ' · ' + esc(o.extra) : ''}${nx ? ` <small>ถึงขั้น${esc(nx[1])}ที่ ${statFmt(st, nx[0])}</small>` : ''}</div>`
    + `<div class="ssrc">${Object.entries(sum).filter(([k]) => k !== 'base').map(([k, v]) => `<span>${srcChip(k)}${esc(SRCK[k][0])} ${v > 0 ? '+' : ''}${Math.round(v * 10) / 10}</span>`).join('')}</div>`
    + `<div class="sparts">${parts.map(([w, v, k]) => `<div>${srcChip(k)}<span>${esc(w)}</span><b>${k === 'lock' && !v ? '' : (v > 0 && k !== 'base' ? '+' : '') + (Math.round(v * 10) / 10)}</b></div>`).join('')}</div>`
    + (S.lock && editable ? (o.locked ? `<div class="btns"><button type="button" class="btn" data-slock="off">ปลดล็อก</button></div>` : `<div class="erow slockrow"><label>ล็อกที่ <input type="number" data-slv min="${S.lo}" max="${S.hi}" step="1" value="${Math.round(o.v)}" style="width:5em"${dis}></label><input type="text" data-slw maxlength="120" placeholder="เหตุผล เช่น เมืองของภาคีนักฆ่า"${dis} style="flex:1"><button type="button" class="btn" data-slock="on"${dis}>ล็อก</button></div>`) : '')
    + `</div></details>`;
}
function statPanel(id) { return `<div class="statpanel">${['well', 'stab', 'health', 'unrest', 'safety', 'lit', 'control', 'grow', 'food'].map(st => statLine(st, id)).join('')}</div>`; }
document.addEventListener('click', e => {
  const b = e.target.closest ? e.target.closest('[data-slock]') : null; if (!b || !editable) return; const d = b.closest('[data-stat]'); if (!d) return;
  const st = d.dataset.stat, id = d.dataset.sid, k = lockKey(st, id);
  if (b.dataset.slock === 'off') delete ECO.lock[k];
  else { const v = +d.querySelector('[data-slv]').value; if (!Number.isFinite(v)) return; ECO.lock[k] = { v: clamp(v, STAT[st].lo, STAT[st].hi), why: (d.querySelector('[data-slw]').value || '').trim().slice(0, 120) }; }
  LEGC.clear(); ecoChanged(false); flash(b.dataset.slock === 'off' ? 'ปลดล็อก' + STAT[st].name : 'ล็อก' + STAT[st].name + 'แล้ว'); setTimeout(() => { refreshForm(); if (mode === 'econ') ecoRender(); }, 400);
});

// ---- (9) a community and a state as a paragraph ----
function profileCity(id) {
  const v = visibleCities().find(c => c.id === id), E = ECON, ec = E && E.cities.find(c => c.id === id); if (!v || !ec) return '';
  const s = govState(id), b = belCity(id), kind = (CK[v.kind] || CK.city).name, g = st => { const o = statGet(st, id); return o ? STAT[st].tiers[o.t][1] : null; }, H = HEALTH.get(id), x = dynCity(id);
  const L = [];
  L.push(`${v.name || 'ชุมชนไม่มีชื่อ'} เป็น${kind}${s ? 'ของ' + s.name : 'ที่ไม่ขึ้นกับรัฐใด'} มีผู้คนราว ${Math.round(ec.people).toLocaleString('en-US')} คน${b.cul ? ' เป็นชาว' + b.cul.name.replace(/^ชาว/, '') : ''}${b.rel ? ' นับถือ' + b.rel.name : ''}`);
  const tr = comTr(id).map(k => COMT[k] && COMT[k].name).filter(Boolean); if (tr.length) L.push('เป็นที่รู้จักในฐานะ' + tr.join(' ') );
  if (g('well')) L.push(`ชีวิตความเป็นอยู่${g('well')} บ้านเมือง${g('stab') || ''}${x ? ' ความปลอดภัยอยู่ในขั้น' + g('safety') : ''}`);
  if (H) L.push(`สุขภาพ${HLV[H.lv][0]} อายุขัยเฉลี่ยราว ${H.life} ปี`);
  if (x) { L.push(`การรู้หนังสืออยู่ในขั้น${g('lit')} อ่านออกเขียนได้ราว ${Math.round(x.lit)}%`); const u = STAT.unrest.tiers[tierOf('unrest', x.u)][1]; L.push(`ผู้คน${u === 'สงบ' ? 'อยู่กันอย่างสงบ' : 'อยู่ในภาวะ' + u}`); if (x.pl) L.push('ปีนี้มีโรคระบาด'); if (x.fam > 0.3) L.push('ปีนี้อดอยาก'); }
  const c = ctrlOf(id); if (c && c.v < 70) L.push(`อำนาจของรัฐ${STAT.control.tiers[tierOf('control', c.v)][1]}`);
  const f = typeof foodOf === 'function' ? foodOf(id) : null; if (f && f.known && f.known.length) L.push('ขึ้นชื่อเรื่อง' + f.known.slice(0, 3).map(d => d.name).join(' '));
  return L.join(' ') + '';
}
function profileState(s) {
  const o = dynState(s.id), L = legitOf(s), F = factionsOf(s), g = (st, v) => STAT[st].tiers[tierOf(st, v)][1], capId = dynCapId(s), cap = capId && visibleCities().find(c => c.id === capId), b = capId ? belCity(capId) : {};
  const out = [`${s.name} เป็น${(GOV[s.gov] || GOV['']).name.replace(/ \(.*\)$/, '')}${cap ? ' มีเมืองหลวงที่' + cap.name : ''}${o ? ' ผู้คนราว ' + Math.round(o.p).toLocaleString('en-US') + ' คน' : ''}${b.rel ? ' ผู้ปกครองนับถือ' + b.rel.name : ''}`];
  if (L) out.push(`ผู้ปกครอง${g('legit', L.L)}${L.gap < 0 ? ' และต่ำกว่าที่ผู้คนคาดหวัง' : ''}`);
  if (o) out.push(`ผู้คนโดยรวม${g('unrest', o.u) === 'สงบ' ? 'สงบ' : g('unrest', o.u)} ความปลอดภัยอยู่ในขั้น${g('safety', o.sf)} อ่านออกเขียนได้ราว ${Math.round(o.lit)}%`);
  if (F.length) out.push('ภายในมี' + F.slice(0, 3).map(f => FACK[f.k][0] + (f.who ? 'ของ' + f.who.name : '') + FACLV[f.lv]).join(' '));
  return out.join(' ');
}
const profileBox = t => `<details class="efold profilebox"><summary>โปรไฟล์เป็นข้อความ</summary><textarea readonly rows="5" style="width:100%">${esc(t)}</textarea><div class="btns"><button type="button" class="btn" data-copyprof="1">คัดลอก</button></div></details>`;
document.addEventListener('click', e => { const b = e.target.closest ? e.target.closest('[data-copyprof]') : null; if (!b) return; const t = b.closest('.profilebox').querySelector('textarea'); t.select(); try { navigator.clipboard.writeText(t.value).then(() => flash('คัดลอกโปรไฟล์แล้ว'), () => { document.execCommand('copy'); flash('คัดลอกโปรไฟล์แล้ว'); }); } catch (err) { document.execCommand('copy'); flash('คัดลอกโปรไฟล์แล้ว'); } });

// ---- the state's card: legitimacy as a figure, the expectation, the unhappy, the paragraph ----
{ const rs = raidStateHTML; raidStateHTML = function (s) { const h = rs(s); if (!ECON || s.sys === 'anar') return h; return h + `<h4>ค่าสถานะของรัฐ</h4><div class="statpanel">${statLine('legit', s.id)}</div><h4>กลุ่มที่ไม่พอใจ</h4>${factionsHTML(s)}${profileBox(profileState(s))}`; }; }

// ---- (4) the events, and plague by chance or by hand, in the overview while the timeline is on ----
function eventsHTML() {
  const dis = editable && !tlGuest() ? '' : ' disabled', sc = [['all', 'ทั้งแผนที่'], ...ECO.states.map(s => ['S:' + s.id, 'รัฐ ' + s.name]), ...visibleCities().slice(0, 400).map(c => ['C:' + c.id, c.name || c.id])];
  let h = `<h4>เหตุการณ์ตามปี</h4><div class="erow"><label class="ef"><span>โรคระบาด</span><select data-evplague="1"${dis}><option value="random"${ECO.plague !== 'manual' ? ' selected' : ''}>ให้ระบบสุ่มตามความเสี่ยง</option><option value="manual"${ECO.plague === 'manual' ? ' selected' : ''}>ปักเองเท่านั้น</option></select></label><button type="button" class="btn" data-evadd="1"${dis}>เพิ่มเหตุการณ์</button></div>`;
  if (!TL.on) return h + `<p class="note">เปิดไทม์ไลน์ก่อน แล้วปักสงคราม โรคระบาด ทุพภิกขภัย ภัยพิบัติ ยุคทอง การปฏิรูป หรือการฟื้นฟูศรัทธาลงบนปีที่ต้องการ ระบบคิดผลให้ทุกปีที่มันเกิด และค่อย ๆ จางไปห้าปีหลังจบ</p>`;
  for (const e of TL.events) h += `<div class="eform evrow" data-ev="${esc(e.id)}"><div class="erow"><input type="text" data-evf="name" maxlength="60" value="${esc(e.name)}" style="flex:1"${dis}><select data-evf="k"${dis}>${Object.entries(EVK).map(([k, z]) => `<option value="${k}"${k === e.k ? ' selected' : ''}>${esc(z[0])}</option>`).join('')}</select></div>`
    + `<div class="erow"><label>ปี <input type="number" data-evf="from" value="${e.from}" style="width:6em"${dis}></label><label>ถึง <input type="number" data-evf="to" value="${e.to}" style="width:6em"${dis}></label><label>ที่ <select data-evf="sc"${dis}>${sc.map(([k, n]) => `<option value="${esc(k)}"${k === e.sc ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label><label>แรง <input type="number" data-evf="str" min="0.25" max="3" step="0.25" value="${e.str}" style="width:4.5em"${dis}></label><button type="button" class="btn warn" data-evdel="1"${dis}>ลบ</button></div>`
    + `<div class="tr w">${Object.entries(EVK[e.k][1]).map(([k, v]) => ({ stab: 'เสถียรภาพ', well: 'ความเป็นอยู่', prod: 'ผลผลิต', grain: 'ธัญพืช', unrest: 'ความไม่สงบ', death: 'คนตาย', legit: 'ความชอบธรรม' }[k] + ' ' + (v > 0 ? '+' : '') + (k === 'prod' || k === 'grain' ? Math.round(v * e.str * 100) + '%' : k === 'death' ? (v * e.str * 1000).toFixed(0) + ' ต่อพัน' : Math.round(v * e.str)))).join(' · ')} · จางไปห้าปีหลังจบ</div></div>`;
  return h + (TL.events.length ? '' : `<p class="note">ยังไม่มีเหตุการณ์</p>`);
}
function evChanged(y) { if (Number.isFinite(y)) simForget(y - 1); else simForget(TL.from); SIMK.forEach((v, k) => { if (k >= y) SIMK.delete(k); }); tlChanged(); ecoChanged(false); setTimeout(() => ecoRender(), 300); }
$('ecobody').addEventListener('click', e => {
  if (!editable || tlGuest()) return; const a = e.target.closest('[data-evadd],[data-evdel]'); if (!a) return;
  if (a.dataset.evadd) { const y = TL.on ? TL.cur : 0; TL.events.push({ id: uid('e'), name: 'สงคราม', k: 'war', from: y, to: y + 2, sc: 'all', str: 1 }); evChanged(y); }
  else { const row = a.closest('[data-ev]'), ev = TL.events.find(x => x.id === row.dataset.ev); if (!ev) return; TL.events = TL.events.filter(x => x !== ev); evChanged(ev.from); }
});
$('ecobody').addEventListener('change', e => {
  const el = e.target; if (!editable || tlGuest()) return;
  if (el.dataset.evplague) { ECO.plague = el.value === 'manual' ? 'manual' : 'random'; simForget(TL.from); ecoChanged(false); return; }
  const f = el.dataset.evf; if (!f) return; const row = el.closest('[data-ev]'), ev = row && TL.events.find(x => x.id === row.dataset.ev); if (!ev) return; const y0 = ev.from;
  if (f === 'name') ev.name = el.value.trim().slice(0, 60) || EVK[ev.k][0]; else if (f === 'k' && EVK[el.value]) { if (ev.name === EVK[ev.k][0]) ev.name = EVK[el.value][0]; ev.k = el.value; }
  else if (f === 'from') { ev.from = Math.round(+el.value || ev.from); if (ev.to < ev.from) ev.to = ev.from; } else if (f === 'to') ev.to = Math.max(ev.from, Math.round(+el.value || ev.to));
  else if (f === 'sc') ev.sc = el.value; else if (f === 'str') ev.str = clamp(+el.value || 1, 0.25, 3);
  evChanged(Math.min(y0, ev.from));
});

// ---- (8) trying changes without keeping them ----
// While trying, nothing the owner changes in the economy, the states, the cultures, the faiths, the laws, the organisations or the
// figures is saved or sent to the room. A bar over the map compares the world as it was with the world as it is now; keeping
// the changes saves them, putting them back restores the world as it was. Changes to the ground itself are not part of it.
let WHATIF = null;
const wiSum = () => { if (!ECON) return null; const rows = ecoIncome(ecoGdp()); const W = { p: 0, gdp: 0, well: 0, stab: 0, u: 0, lit: 0 }; const S = {};
  for (const r of rows) { const x = DYN.city.get(r.c.id), p = r.people; W.p += p; W.gdp += r.gdp; W.well += (r.well || 0) * p; W.stab += (r.stab || 0) * p; if (x) { W.u += x.u * p; W.lit += x.lit * p; } if (r.s) { const o = S[r.s.id] || (S[r.s.id] = { name: r.s.name, p: 0, gdp: 0, well: 0, stab: 0, u: 0 }); o.p += p; o.gdp += r.gdp; o.well += (r.well || 0) * p; o.stab += (r.stab || 0) * p; if (x) o.u += x.u * p; } }
  const n = o => { for (const k of ['well', 'stab', 'u', 'lit']) if (o[k] != null) o[k] /= Math.max(1, o.p); return o; }; n(W); for (const o of Object.values(S)) { n(o); const s = ECO.states.find(q => q.name === o.name), L = s ? legitOf(s) : null; o.L = L ? L.L : null; } return { W, S }; };
const wiEl = document.createElement('div'); wiEl.className = 'whatif'; wiEl.hidden = true; $('mapbox').appendChild(wiEl);
function wiStart() { if (WHATIF || !editable) return; WHATIF = { snap: JSON.stringify(ecoSerial()), tl: JSON.stringify(TL.events), base: wiSum() }; wiRender(); flash('กำลังลอง: การแก้จะยังไม่ถูกบันทึก'); }
function wiEnd(keep) { const W = WHATIF; if (!W) return; WHATIF = null; wiEl.hidden = true; if (!keep) { ecoLoad(JSON.parse(W.snap)); TL.events = JSON.parse(W.tl); } ecoChanged(true); if (keep) tlChanged(); flash(keep ? 'เก็บการเปลี่ยนไว้แล้ว' : 'คืนโลกเป็นแบบเดิมแล้ว'); ecoRender(); refreshForm(); }
function wiRender() {
  if (!WHATIF) { wiEl.hidden = true; return; } wiEl.hidden = false; const A = WHATIF.base, B = wiSum(); if (!A || !B) return;
  const d = (a, b, f, good) => { const x = b - a, cls = Math.abs(x) < 1e-6 ? '' : (x > 0) === good ? 'up' : 'dn'; return `<b class="${cls}">${f(b)}</b>${Math.abs(x) >= 0.05 ? ` <small class="${cls}">(${x > 0 ? '+' : ''}${f(x)})</small>` : ''}`; };
  const f0 = v => Math.round(v).toLocaleString('en-US'), f1 = v => (Math.round(v * 10) / 10).toString();
  const row = (n, a, b) => `<tr><td>${esc(n)}</td><td>${d(a.gdp, b.gdp, f0, true)}</td><td>${d(a.well, b.well, f1, true)}</td><td>${d(a.stab, b.stab, f1, true)}</td><td>${d(a.u, b.u, f1, false)}</td>${a.L != null || b.L != null ? `<td>${d(a.L || 0, b.L || 0, f1, true)}</td>` : '<td></td>'}</tr>`;
  wiEl.innerHTML = `<div class="wihead"><b>กำลังลองถ้าเกิดว่า</b> <small>การแก้เศรษฐกิจ รัฐ ความเชื่อ องค์กร และค่าสถานะ ยังไม่ถูกบันทึก</small><span class="gap"></span><button type="button" class="btn" data-wi="keep">เก็บการเปลี่ยน</button><button type="button" class="btn warn" data-wi="undo">คืนแบบเดิม</button></div>`
    + `<table class="witab"><tr><th></th><th>GDP</th><th>ความเป็นอยู่</th><th>เสถียรภาพ</th><th>ความไม่สงบ</th><th>ชอบธรรม</th></tr>${row('ทั้งแผนที่', A.W, B.W)}${Object.keys(B.S).map(k => A.S[k] ? row(B.S[k].name, A.S[k], B.S[k]) : '').join('')}</table>`;
}
wiEl.addEventListener('click', e => { const b = e.target.closest('[data-wi]'); if (b) wiEnd(b.dataset.wi === 'keep'); });
{ const es = ecoSaveNow; ecoSaveNow = function () { if (WHATIF) { ecoDirty = true; return; } return es(); }; }
{ const ts = tlSaveNow; tlSaveNow = function () { if (WHATIF) { tlDirty = true; return; } return ts(); }; }
{ const ec = econCompute; econCompute = function () { const E = ec(); if (WHATIF) setTimeout(wiRender, 0); return E; }; }
document.addEventListener('click', e => { const b = e.target.closest ? e.target.closest('[data-wistart]') : null; if (b) wiStart(); });

// ---- the overview: the events, and the button to try ----
{ const g = ecoGdpHTML; ecoGdpHTML = function () { return `<div class="btns" style="margin:0 0 8px"><button type="button" class="btn" data-wistart="1"${editable && !WHATIF ? '' : ' disabled'} title="ลองเปลี่ยนรัฐ ความเชื่อ กฎ หรือองค์กร แล้วเทียบผลก่อนตัดสินใจเก็บ">ลองถ้าเกิดว่า</button></div>` + g() + eventsHTML(); }; }
// the stat map mode for the reach of the state takes the place of the leaking tax
{ const i = DSTAT.findIndex(x => x[0] === 'leak'); if (i >= 0) DSTAT[i] = ['control', 'การควบคุมของรัฐ', 0, 100, 1, id => { const c = ctrlOf(id); return c ? c.v : null; }]; }

// ---- the state under the pointer (the owner, 29 Nov 2026): rest the pointer on a state's ground and its figures come up ----
// Only while looking at the map, the economy or the places, so the card never pops up in the middle of painting or drawing.
const PEEKST = new Set(['view', 'econ', 'info']);
{ const pt = peekTarget; peekTarget = function (mx, my) {
  const t = pt(mx, my); if (t || !PEEKST.has(mode) || !ECO.states.length) return t;
  const h = hexAt(mx, my); if (h < 0) return null; const s = ECOX.byKey && ECOX.byKey.get(ECO.cells[h]); return s && s.sys !== 'anar' ? { key: 's:' + s.id, s, h } : null;
}; }
{ const ph = peekHTML; peekHTML = function (t) { return t.s ? peekStateHTML(t.s) : ph(t); }; }
function peekStateHTML(s) {
  if (!ECON) return `<b>${esc(s.name)}</b>`; ecoIncome(ecoGdp());
  const o = dynState(s.id), L = legitOf(s), capId = dynCapId(s), cap = capId && visibleCities().find(c => c.id === capId), F = factionsOf(s), ev = evStateAt(s), g = (st, v) => STAT[st].tiers[tierOf(st, v)][1], col = (st, v) => tierCol(st, tierOf(st, v));
  const n = ECON.cities.filter(c => govState(c.id) === s), ct = n.map(c => ctrlOf(c.id)).filter(Boolean), ctA = ct.length ? ct.reduce((a, c) => a + c.v, 0) / ct.length : null;
  const row = (st, v, txt) => `<div class="s"><span class="pk">${esc(STAT[st].name)}</span> <b style="color:${col(st, v)}">${txt != null ? txt : Math.round(v)}</b> <span style="color:${col(st, v)}">${esc(g(st, v))}</span></div>`;
  let h = `<b>${esc(s.name)}</b><div class="m">${esc((GOV[s.gov] || GOV['']).name.replace(/ \(.*\)$/, ''))}${cap ? ' · เมืองหลวง ' + esc(cap.name) : ''} · ${n.length} ชุมชน${o ? ' · ' + socN(o.p) + ' คน' : ''}</div>`;
  if (L) h += row('legit', L.L) + `<div class="s">ความคาดหวัง ${Math.round(L.exp.v)} · ${Math.abs(L.gap) < 1 ? 'พอดีกับที่คนคาดหวัง' : (L.gap > 0 ? 'เกินความคาดหวัง ' : 'ต่ำกว่าความคาดหวัง ') + Math.abs(Math.round(L.gap))}</div>`;
  if (o) h += row('unrest', o.u) + row('safety', o.sf) + row('lit', o.lit, Math.round(o.lit) + '%');
  if (ctA != null) h += row('control', ctA);
  if (o) h += `<div class="s">สุขภาพเฉลี่ย ${Math.round(o.hs)} · อายุขัยราว ${Math.round(o.life)} ปี · ผลผลิตรวม ${socN(o.gdp)}${o.infl != null ? ' · เงินเฟ้อ ' + (o.infl * 100).toFixed(1) + '%' : ''}</div>`;
  if (F.length) h += `<div class="s">${F.slice(0, 2).map(f => `${esc(FACK[f.k][0])}${f.who ? 'ของ' + esc(f.who.name) : ''} ${FACLV[f.lv]} (${Math.round(f.share * 100)}%)`).join(' · ')}</div>`;
  if (ev.list.length) h += `<div class="s">${ev.list.map(([e]) => esc(e.name)).join(' · ')}</div>`;
  return h;
}
