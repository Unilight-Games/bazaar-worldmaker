// ---------- the marks of a people (v0.26.2) ----------
// The owner (29 Nov 2026): a people should have many marks to choose from, about as many as the game he studied has, set out in
// groups so they are picked in order. Nine groups, seventy-nine marks. Each mark is a handful of numbers on what the engine
// already works out (work, food, health, births, reading, unrest, safety, the state's reach, how the peoples get on); the plain
// words of what it does are written from those numbers, so the two never drift apart. A people may carry any number of marks;
// two marks that undo each other cannot be held together. The numbers are Claude's.
// fx: multiplied: life birth breed wall plague famine viol crowd hate mix beasts grain protein; added: hp lit u sf well stab ctrl
// att tl th hostO; by kind: w (work, KWORK) cat (one good made or grown) need (one good wanted) aff (ground, added); flags: adapt
// bound solo sun
const KTRG = [
  ['body', 'ร่างกายและพละกำลัง'], ['birth', 'การเกิดและอายุขัย'], ['health', 'ภูมิคุ้มกันและสุขภาพ'], ['habitat', 'ถิ่นที่อยู่และการปรับตัว'],
  ['mind', 'สติปัญญาและการเรียนรู้'], ['temper', 'นิสัยและการอยู่ร่วมกัน'], ['war', 'การต่อสู้'], ['diet', 'การกินและการดำรงชีพ'], ['magic', 'พลังพิเศษ'],
];
const KTR = {
  // body
  strong: ['body', 'แข็งแรงบึกบึน', 'ยกของหนัก ขุด และสร้างได้มากกว่า', { w: { mine: 1.15, build: 1.15, wood: 1.1, farm: 1.05 } }, 'weak'],
  weak: ['body', 'บอบบาง', 'แรงน้อย งานหนักทำได้ไม่มาก', { w: { mine: 0.85, build: 0.85, wood: 0.9 } }, 'strong'],
  agile: ['body', 'ว่องไวปราดเปรียว', 'ล่าสัตว์เก่ง หลบภัยเก่ง', { w: { herd: 1.15 }, sf: 3 }, 'sluggish'],
  sluggish: ['body', 'เชื่องช้า', 'ทำงานช้ากว่าคนอื่นเล็กน้อย', { w: { herd: 0.9 }, wall: 0.97 }, 'agile'],
  enduring: ['body', 'อึดทน', 'ทนความลำบากได้นาน', { famine: 0.7, hp: 2 }, 'frail'],
  frail: ['body', 'เปราะบาง', 'บาดเจ็บง่าย ป่วยง่าย', { hp: -5, viol: 1.3 }, 'enduring'],
  smalleat: ['body', 'กินน้อย', 'ร่างกายใช้อาหารคุ้ม', { grain: 0.8, protein: 0.8 }, 'glutton'],
  glutton: ['body', 'กินจุ', 'กินมากและมีความสุขกับการกิน', { grain: 1.25, protein: 1.25, well: 1 }, 'smalleat'],
  sleepless: ['body', 'ไม่ต้องหลับนอน', 'ทำงานได้ทั้งวันทั้งคืน แต่ไม่เคยได้พัก', { wall: 1.08, well: -2 }],
  nocturnal: ['body', 'หากินกลางคืน', 'ตื่นตัวในความมืด ล่าและขุดได้ดีตอนกลางคืน', { w: { herd: 1.1, mine: 1.05 }, sf: -2 }],
  // birth and lifespan
  fertile: ['birth', 'เจริญพันธุ์สูง', 'มีลูกง่ายและมีลูกหลายคน', { birth: 1.25 }, 'infertile'],
  infertile: ['birth', 'มีลูกยาก', 'ครอบครัวเล็ก ลูกแต่ละคนมีค่ามาก', { birth: 0.75 }, 'fertile'],
  fastgrow: ['birth', 'โตเร็ว', 'เด็กโตเป็นผู้ใหญ่และมีลูกต่อได้เร็ว', { breed: 1.3 }, 'slowgrow'],
  slowgrow: ['birth', 'โตช้า', 'วัยเด็กยาวนาน ได้เรียนรู้มาก', { breed: 0.75, lit: 3 }, 'fastgrow'],
  ageless: ['birth', 'แก่ช้า', 'อยู่ในวัยทำงานได้นานกว่าคนอื่น', { life: 1.2 }, 'fastaging'],
  fastaging: ['birth', 'แก่เร็ว', 'ชีวิตสั้นแต่มีลูกเร็ว', { life: 0.8, birth: 1.1 }, 'ageless'],
  budding: ['birth', 'แตกหน่อ', 'ขยายพันธุ์จากตัวเอง ไม่ต้องมีคู่', { birth: 1.3, solo: 1 }],
  eggs: ['birth', 'ออกลูกเป็นไข่', 'วางไข่ครั้งละหลายฟอง แต่ไข่เสียง่ายยามอดอยาก', { birth: 1.15, famine: 1.2 }],
  broodcare: ['birth', 'เลี้ยงลูกร่วมกันทั้งเผ่า', 'เด็กทุกคนเป็นลูกของทุกคน', { birth: 1.05, hp: 2, well: 1 }],
  // health and immunity
  immune: ['health', 'ภูมิคุ้มกันดีเยี่ยม', 'โรคระบาดแทบไม่แตะต้อง', { plague: 0.5, hp: 4 }, 'sickly'],
  sickly: ['health', 'ป่วยง่าย', 'โรคเล็กน้อยก็ล้มป่วย', { plague: 1.5, hp: -4 }, 'immune'],
  regen: ['health', 'ฟื้นตัวเร็ว', 'แผลหายไวจนน่าตกใจ', { hp: 3, viol: 0.6 }],
  venomproof: ['health', 'ทนพิษ', 'พิษงูและพิษสัตว์ทำอะไรได้น้อย', { beasts: 0.6, hp: 1 }],
  cleanly: ['health', 'รักความสะอาด', 'อาบน้ำล้างมือเป็นนิสัย', { plague: 0.8, crowd: 0.7, need: { soap: 1.4 } }],
  crowdhardy: ['health', 'อยู่แออัดได้', 'อยู่กันแน่นโดยไม่ป่วย', { crowd: 0.4 }],
  // habitat
  adaptive: ['habitat', 'ปรับตัวเก่ง', 'อยู่ได้แทบทุกที่', { adapt: 1 }, 'bound'],
  bound: ['habitat', 'ติดถิ่น', 'อยู่ได้ดีแค่ในถิ่นของตัวเอง', { bound: 1 }, 'adaptive'],
  thickfur: ['habitat', 'ขนหนาทนหนาว', 'หนาวจัดก็ไม่สะทกสะท้าน แต่ร้อนง่าย', { tl: -15, th: -4 }, 'coldblood'],
  sunskin: ['habitat', 'ผิวทนแดด', 'แดดแรงและอากาศร้อนไม่เป็นปัญหา', { th: 10 }],
  coldblood: ['habitat', 'เลือดเย็น', 'ชอบความอุ่น ซึมเซาเมื่อหนาว', { th: 6, tl: 8 }, 'thickfur'],
  desertborn: ['habitat', 'เกิดในทะเลทราย', 'ประหยัดน้ำ อยู่กลางทรายได้', { aff: { dry: 1 }, th: 4 }],
  highlander: ['habitat', 'ชาวที่สูง', 'หายใจในอากาศเบาบางได้สบาย', { aff: { hill: 1 }, w: { mine: 1.05 } }],
  marshborn: ['habitat', 'ชาวบึง', 'อยู่กับน้ำขังและโคลน ไข้ป่าไม่ค่อยแตะ', { aff: { wet: 1 }, plague: 0.85 }],
  forestborn: ['habitat', 'ชาวพงไพร', 'รู้จักป่าเหมือนบ้าน', { aff: { forest: 1 }, w: { wood: 1.1 } }],
  plainsborn: ['habitat', 'ชาวทุ่ง', 'ขี่ม้าและต้อนสัตว์บนทุ่งกว้าง', { aff: { grass: 1 }, w: { herd: 1.05 } }],
  seafolk: ['habitat', 'ชาวทะเล', 'จับปลาและอยู่ริมน้ำมาหลายชั่วคน', { aff: { water: 1 }, cat: { protein: 1.1 } }],
  nomadic: ['habitat', 'เร่ร่อน', 'ย้ายตามฝูงสัตว์ ปกครองยาก', { w: { herd: 1.15 }, ctrl: -6 }],
  // mind
  clever: ['mind', 'ฉลาดหลักแหลม', 'คิดเร็ว เรียนเร็ว', { w: { learn: 1.2 }, lit: 8 }, 'slowwit'],
  slowwit: ['mind', 'เรียนรู้ช้า', 'ต้องสอนซ้ำหลายครั้ง', { w: { learn: 0.85 }, lit: -8 }, 'clever'],
  ingenious: ['mind', 'ช่างประดิษฐ์', 'คิดเครื่องมือและกลไกใหม่ ๆ เสมอ', { w: { smith: 1.15, craft: 1.1 }, cat: { tech: 1.2 } }],
  memory: ['mind', 'ความจำดีเลิศ', 'จำตำราได้ทั้งเล่ม', { lit: 5, cat: { books: 1.2 } }],
  curious: ['mind', 'ใฝ่รู้', 'อยากรู้อยากเห็นทุกเรื่อง', { lit: 4, att: 2 }],
  instinct: ['mind', 'สัญชาตญาณแรง', 'ทำตามสัญชาตญาณมากกว่าตำรา', { w: { herd: 1.15, learn: 0.9 } }],
  hivemind: ['mind', 'จิตรวมหมู่', 'คิดและรู้สึกร่วมกันทั้งเผ่า ไม่มีใครแตกแถว', { u: -15, well: -3, lit: -4, hate: 0.5 }],
  ancestral: ['mind', 'ความทรงจำบรรพบุรุษ', 'เกิดมาพร้อมความรู้ของบรรพบุรุษ แต่มีลูกช้าลง', { lit: 6, breed: 0.9 }],
  // temperament
  industrious: ['temper', 'ขยันขันแข็ง', 'ทำงานหนักโดยไม่ต้องมีใครสั่ง', { wall: 1.1, well: -1 }, 'lazy'],
  lazy: ['temper', 'เกียจคร้าน', 'ทำงานพอให้ผ่านวัน มีความสุขกับการพัก', { wall: 0.9, well: 3 }, 'industrious'],
  communal: ['temper', 'ชอบอยู่รวมหมู่', 'มีความสุขเมื่ออยู่กันเยอะ', { crowd: 0.6, well: 2 }, 'solitary'],
  solitary: ['temper', 'ชอบอยู่ลำพัง', 'อึดอัดเมื่อคนเยอะ', { crowd: 1.5, well: -2 }, 'communal'],
  charming: ['temper', 'มีเสน่ห์ต่อเผ่าอื่น', 'เผ่าอื่นชอบอยู่ใกล้และแต่งงานด้วย', { hate: 0.5, mix: 1.5 }, 'repugnant'],
  repugnant: ['temper', 'น่ารังเกียจในสายตาเผ่าอื่น', 'เผ่าอื่นไม่อยากอยู่เมืองเดียวกัน', { hostO: 10, mix: 0.5 }, 'charming'],
  docile: ['temper', 'เชื่อฟัง', 'ทำตามคำสั่งโดยไม่ตั้งคำถาม', { u: -8, stab: 3 }, 'rebellious'],
  rebellious: ['temper', 'ดื้อรั้นไม่ยอมใคร', 'ไม่ชอบถูกปกครอง', { u: 8, ctrl: -5 }, 'docile'],
  loyal: ['temper', 'ภักดี', 'ซื่อสัตย์ต่อผู้ปกครองของตน', { ctrl: 6, stab: 2 }],
  xenophobe: ['temper', 'หวาดระแวงคนแปลกหน้า', 'ไม่ไว้ใจใครที่ไม่ใช่พวกเดียวกัน', { hate: 1.6, att: -3 }],
  decadent: ['temper', 'ฟุ้งเฟ้อ', 'รักของสวยงามและความสำราญ', { need: { luxury: 1.5, drink: 1.3, jewelry: 1.3 }, well: 2, wall: 0.95 }, 'thrifty'],
  thrifty: ['temper', 'มัธยัสถ์', 'ใช้ของจนพังจึงซื้อใหม่', { need: { luxury: 0.7, jewelry: 0.7 }, well: -1, stab: 1 }, 'decadent'],
  // war
  warrior: ['war', 'นักรบโดยกำเนิด', 'จับอาวุธเป็นตั้งแต่เด็ก', { cat: { arms: 1.2 }, sf: 5, viol: 0.8 }, 'pacifist'],
  pacifist: ['war', 'รักสงบ', 'หลีกเลี่ยงการต่อสู้ทุกทาง', { cat: { arms: 0.7 }, sf: 3, u: -3 }, 'warrior'],
  scary: ['war', 'รูปร่างข่มขวัญ', 'โจรไม่กล้าเข้าใกล้ คนแปลกหน้าก็ไม่อยากมา', { sf: 5, att: -3 }],
  armored: ['war', 'เกราะกายธรรมชาติ', 'ผิวแข็งหรือเกล็ดหนา', { viol: 0.6, beasts: 0.6 }],
  predator: ['war', 'นักล่า', 'ล่าเหยื่อเก่ง สัตว์ร้ายก็หลบ', { cat: { protein: 1.15 }, beasts: 0.5 }],
  winged: ['war', 'มีปีกบินได้', 'ส่งข่าวและลาดตระเวนทางอากาศ', { ctrl: 5, sf: 2, w: { herd: 1.05 } }],
  feeble: ['war', 'ไม่ถนัดต่อสู้', 'ป้องกันตัวเองแทบไม่ได้', { sf: -4, viol: 1.2 }],
  // diet
  scavenger: ['diet', 'กินของเน่าได้', 'อยู่รอดยามขาดแคลน', { famine: 0.6, hp: -1 }],
  photosynth: ['diet', 'สังเคราะห์แสง', 'ได้พลังงานจากแดด', { sun: 1 }],
  lithovore: ['diet', 'กินหินแร่', 'กินหินและแร่แทนอาหาร', { grain: 0.3, protein: 0.3, need: { stone: 2, ore: 1.5 } }],
  bloodsucker: ['diet', 'ดื่มเลือด', 'ต้องการเลือดสด เผ่าอื่นหวาดกลัว', { protein: 1.3, hostO: 8 }],
  nectar: ['diet', 'กินน้ำหวานและผลไม้', 'ชอบของหวานมากกว่าเนื้อ', { grain: 1.1, protein: 0.5, need: { sugar: 2 } }],
  fasting: ['diet', 'ทนหิวได้นาน', 'อดอาหารได้หลายวันโดยไม่เป็นไร', { famine: 0.6 }],
  drinker: ['diet', 'ชอบสุราเมรัย', 'งานรื่นเริงไม่มีวันขาดเหล้า', { need: { drink: 1.6 }, well: 2, hp: -1 }],
  spicy: ['diet', 'ติดเครื่องเทศ', 'อาหารต้องรสจัด', { need: { herbs: 1.5 }, well: 1 }],
  // special powers
  manasense: ['magic', 'สัมผัสมานา', 'รู้ว่ามานาอยู่ตรงไหน และใช้มันเป็น', { cat: { mana: 1.5 }, need: { mana: 1.3 } }],
  magicward: ['magic', 'ต้านทานเวท', 'คาถาและคำสาปแทบไม่ได้ผล', { hp: 2, sf: 2 }],
  darkvision: ['magic', 'มองเห็นในที่มืด', 'ทำงานในเหมืองและอุโมงค์ได้โดยไม่ต้องใช้ไฟ', { w: { mine: 1.15 }, sf: 2 }],
  telepath: ['magic', 'โทรจิต', 'รู้ความคิดของกันและกัน โกหกยาก', { ctrl: 8, u: -4, sf: 3 }],
  shifter: ['magic', 'แปลงร่างได้', 'กลืนไปกับเผ่าอื่นได้ แต่ก็ไว้ใจยาก', { hate: 0.5, mix: 1.3, sf: -3 }],
  spirittalk: ['magic', 'สื่อสารกับวิญญาณ', 'ปรึกษาบรรพบุรุษได้ คนมาขอคำทำนาย', { well: 2, att: 2 }],
  luminous: ['magic', 'เรืองแสง', 'กายเรืองแสงอ่อน ๆ ในความมืด ผู้คนอยากมาเห็น', { att: 3, w: { mine: 1.05 } }],
};
const KTRMUL = ['life', 'birth', 'breed', 'wall', 'plague', 'famine', 'viol', 'crowd', 'hate', 'mix', 'beasts', 'grain', 'protein'], KTRADD = ['hp', 'lit', 'u', 'sf', 'well', 'stab', 'ctrl', 'att', 'tl', 'th', 'hostO'];
const KTRN = { life: 'อายุขัย', birth: 'อัตราเกิด', breed: 'การแพร่พันธุ์', wall: 'ผลผลิตทุกอย่าง', plague: 'โอกาสเกิดโรคระบาด', famine: 'ผลของความอดอยาก', viol: 'การตายจากการฆ่าและการปล้น', crowd: 'ผลของความแออัดต่อสุขภาพ', hate: 'ความเกลียดชังระหว่างเผ่า', mix: 'การแต่งงานข้ามเผ่า', beasts: 'ภัยจากสัตว์ร้าย', grain: 'กินธัญพืช', protein: 'กินเนื้อ',
  hp: 'สุขภาพ', lit: 'อ่านออก', u: 'ความไม่สงบ', sf: 'ความปลอดภัย', well: 'ความเป็นอยู่', stab: 'เสถียรภาพ', ctrl: 'การควบคุมของรัฐ', att: 'ความน่าย้ายเข้า', hostO: 'ความไม่สงบเมื่ออยู่กับเผ่าอื่น' };
// the plain words for what a mark does, written from its numbers
function kinTrText(fx) {
  const L = [], pc = v => (v > 1 ? '+' : '') + Math.round((v - 1) * 100) + '%', sg = v => (v > 0 ? '+' : '') + v;
  for (const k of KTRMUL) if (fx[k] != null) L.push(KTRN[k] + ' ' + pc(fx[k]));
  for (const k of KTRADD) if (fx[k] != null) { if (k === 'tl') L.push(fx.tl < 0 ? 'ทนหนาวขึ้น ' + -fx.tl + ' °C' : 'ทนหนาวลดลง ' + fx.tl + ' °C'); else if (k === 'th') L.push(fx.th > 0 ? 'ทนร้อนขึ้น ' + fx.th + ' °C' : 'ทนร้อนลดลง ' + -fx.th + ' °C'); else L.push(KTRN[k] + ' ' + sg(fx[k])); }
  for (const [w, v] of Object.entries(fx.w || {})) L.push(KWORK[w][0] + ' ' + pc(v));
  for (const [c, v] of Object.entries(fx.cat || {})) if (ECAT[c]) L.push('ผลิต' + ECAT[c].name + ' ' + pc(v));
  for (const [c, v] of Object.entries(fx.need || {})) if (ECAT[c]) L.push('ต้องการ' + ECAT[c].name + ' ' + pc(v));
  for (const [g, v] of Object.entries(fx.aff || {})) L.push((v > 0 ? 'ชอบ' : 'ไม่ชอบ') + KTER[g][0]);
  if (fx.adapt) L.push('ถิ่นที่ไม่ถูกกับเผ่าส่งผลแค่ครึ่งเดียว'); if (fx.bound) L.push('ถิ่นที่อยู่ส่งผลเป็นสองเท่า'); if (fx.solo) L.push('มีลูกกับเผ่าอื่นไม่ได้'); if (fx.sun) L.push('ในแดนที่อุ่นกินอาหารแค่ครึ่งเดียว ในแดนหนาวลดลงเล็กน้อย');
  return L.join(' · ');
}
// a people's marks as one set of numbers
const KTRC = new Map();
function kinTrFx(o) {
  const tr = (o && o.tr || []).filter(t => KTR[t]), key = tr.join(); let c = KTRC.get(key); if (c) return c;
  c = { w: {}, cat: {}, need: {}, aff: {} }; for (const k of KTRMUL) c[k] = 1; for (const k of KTRADD) c[k] = 0;
  for (const t of tr) { const fx = KTR[t][3];
    for (const k of KTRMUL) if (fx[k] != null) c[k] *= fx[k]; for (const k of KTRADD) if (fx[k] != null) c[k] += fx[k];
    for (const g of ['w', 'cat', 'need']) for (const [k, v] of Object.entries(fx[g] || {})) c[g][k] = (c[g][k] || 1) * v;
    for (const [k, v] of Object.entries(fx.aff || {})) c.aff[k] = (c.aff[k] || 0) + v;
    for (const f of ['adapt', 'bound', 'solo', 'sun']) if (fx[f]) c[f] = 1; }
  KTRC.set(key, c); return c;
}
// a town's peoples' marks, weighed by how many of each live there
const KTRT = new Map();
function kinTrTown(id) {
  const m = kinMix(id), key = KIN.stamp + '|' + (dynC() ? SIMC.y : '') + '|' + id; const c0 = KTRT.get(id); if (c0 && c0.key === key) return c0.v;
  const v = { w: {}, cat: {}, need: {} }; for (const k of KTRMUL) v[k] = 0; for (const k of KTRADD) v[k] = 0; let t = 0;
  kinEach(m, (o, s) => { const f = kinTrFx(o); t += s; for (const k of KTRMUL) v[k] += s * f[k]; for (const k of KTRADD) v[k] += s * f[k]; for (const g of ['w', 'cat', 'need']) for (const [k, x] of Object.entries(f[g])) v[g][k] = (v[g][k] || 0) + s * (x - 1); });
  for (const k of KTRMUL) v[k] += 1 - Math.min(1, t); for (const g of ['w', 'cat', 'need']) for (const k of Object.keys(v[g])) v[g][k] += 1;
  KTRT.set(id, { key, v }); return v;
}
const kinTrAny = () => ECO.kin.some(o => o.tr && o.tr.length);
// ---- where the marks bite ----
// work: by kind, by good, and all of it
{ const kw = kinWork; kinWork = function (id, cat) { const f = kw(id, cat); if (!kinTrAny()) return f; const v = kinTrTown(id), w = KWCAT[cat]; return f * v.wall * (w && v.w[w] || 1) * (v.cat[cat] || 1); }; }
// what they want beyond food
{ const sn = socNeed; socNeed = function (c, cat) { const v = sn(c, cat); if (!ECO.kin.length || SOC_FOOD.has(cat) || !kinTrAny()) return v; const n = kinTrTown(c.id).need[cat]; return n ? v * n : v; }; }
// health: the marks' points, and crowding felt more or less
{ const ho = healthOf; healthOf = function (r, k) {
  const H = ho(r, k); if (!ECO.kin.length || !kinTrAny()) return H; const id = r.c.id, v = kinTrTown(id); let d = 0;
  if (Math.abs(v.hp) >= 0.5) { H.parts.push(['คุณลักษณะของเผ่าพันธุ์', Math.round(v.hp * 10) / 10]); d += v.hp; }
  if (v.crowd !== 1) for (const p of H.parts) if (/^คนอยู่แออัด/.test(p[0])) { const x = p[1] * (v.crowd - 1); p[1] = Math.round((p[1] + x) * 10) / 10; d += x; }
  if (!d) return H; H.score += d; return hRedo(H, id);
}; }
// well-being and stability
{ const sa = socApply; socApply = function (rows) {
  const out = sa(rows); if (!ECO.kin.length || !kinTrAny()) return out;
  for (const r of rows) { const v = kinTrTown(r.c.id);
    if (Math.abs(v.well) >= 0.3) { r.well = clamp(r.well + v.well, 0, 100); if (r.wellWhy) r.wellWhy.push(['คุณลักษณะของเผ่าพันธุ์', Math.round(v.well * 10) / 10]); }
    if (Math.abs(v.stab) >= 0.3 && r.stab != null) { r.stab = clamp(r.stab + v.stab, 0, 100); if (r.stabWhy) r.stabWhy.push(['คุณลักษณะของเผ่าพันธุ์', Math.round(v.stab * 10) / 10]); } }
  return out;
}; }
// the year's figures: reading, unrest, safety, how good a place it is, hunger, killing, plague, the peoples others shun
function kinTrYear() {
  if (!ECO.kin.length || !kinTrAny()) return;
  for (const [id, x] of DYN.city) {
    const v = kinTrTown(id), n = 'คุณลักษณะของเผ่าพันธุ์';
    if (Math.abs(v.lit) >= 0.5) { x.lit = clamp(x.lit + v.lit, 0, 100); x.lParts.push([n, Math.round(v.lit * 10) / 10]); }
    if (Math.abs(v.u) >= 0.5) { x.u = clamp(x.u + v.u, 0, 100); x.uParts.push([n, Math.round(v.u * 10) / 10]); }
    if (Math.abs(v.sf) >= 0.5) { x.sf = clamp(x.sf + v.sf, 0, 100); x.sParts.push([n, Math.round(v.sf * 10) / 10]); }
    x.att += v.att; x.pr = clamp(x.pr * v.plague, 0, 0.5);
    const scale = (L, re, f, key) => { let d = 0; for (const p of L) if (re.test(p[0])) { const y = p[1] * (f - 1); p[1] += y; d += y; } if (key) x[key] += d; return d; };
    if (v.famine !== 1) { scale(x.dParts, /^ความอดอยาก/, v.famine, 'death'); const du = scale(x.uParts, /^ความอดอยาก/, v.famine); x.u = clamp(x.u + du, 0, 100); }
    if (v.viol !== 1) scale(x.dParts, /^(การฆ่าและพิธีกรรม|การปล้นสะดม)/, v.viol, 'death');
    // a people the others shun or fear: unrest by how many others share the town with it
    const m = kinMix(id); let ho = 0; kinEach(m, (o, s) => { const f = kinTrFx(o); if (f.hostO) ho += f.hostO * s * (1 - s); });
    if (ho >= 0.5) { x.u = clamp(x.u + ho, 0, 100); x.uParts.push(['เผ่าอื่นรังเกียจหรือหวาดกลัว', Math.round(ho * 10) / 10]); }
  }
}
{ const dy = dynYear; dynYear = function (rows) { dy(rows); try { kinTrYear(); } catch (err) { console.error('kintr', err); } }; }
// the state's reach
{ const co = ctrlOf; ctrlOf = function (id) { const o = co(id); if (!o || o._ktr || o.locked || !ECO.kin.length || !kinTrAny()) return o; o._ktr = 1; const v = kinTrTown(id).ctrl; if (Math.abs(v) < 0.5) return o; o.v = clamp(o.v + v, 0, 100); o.parts.push(['คุณลักษณะของเผ่าพันธุ์', Math.round(v * 10) / 10, 'people']); return o; }; }
{ const ec = econCompute; econCompute = function () { KTRT.clear(); return ec(); }; }

// ---- in the people's card: the marks, group by group ----
function kinTrHTML(o, dis) {
  const on = new Set(o.tr || []), chips = [...on].filter(t => KTR[t]).map(t => `<span class="kinchip" title="${esc(KTR[t][2] + ' · ' + kinTrText(KTR[t][3]))}">${esc(KTR[t][1])}</span>`).join(' ');
  return `<div class="tr"><b>คุณลักษณะ</b> <small>${on.size} อย่าง</small></div>` + (chips ? `<div class="tr">${chips}</div>` : '<div class="tr w">ยังไม่มีคุณลักษณะ เลือกได้จากหมวดด้านล่าง</div>')
    + KTRG.map(([g, gn]) => { const ids = Object.keys(KTR).filter(t => KTR[t][0] === g), n = ids.filter(t => on.has(t)).length;
      return `<details class="ktrg" data-fold="kt:${o.id}:${g}"${GDPV['kt:' + o.id + ':' + g] ? ' open' : ''}><summary>${ico({ body: 'muscle-up', birth: 'egg-clutch', health: 'heart-beats', habitat: 'mountains', mind: 'brain', temper: 'drama-masks', war: 'crossed-swords', diet: 'meat', magic: 'crystal-ball' }[g])}${esc(gn)} <small>${n ? n + ' จาก ' : ''}${ids.length}</small></summary><div class="ktrlist">`
        + ids.map(t => { const z = KTR[t], bad = z[4] && on.has(z[4]); return `<label class="ktr${on.has(t) ? ' on' : ''}" title="${esc(z[2])}"><input type="checkbox" data-ktr="${t}"${on.has(t) ? ' checked' : ''}${bad ? ' disabled' : dis}><span><b>${esc(z[1])}</b><small>${esc(z[2])}</small><em>${esc(kinTrText(z[3]))}</em>${z[4] ? `<i>ถือคู่กับ${esc(KTR[z[4]][1])}ไม่ได้</i>` : ''}</span></label>`; }).join('') + `</div></details>`; }).join('');
}
$('ecobody').addEventListener('change', e => {
  if (ecoTab !== 'kin' || !editable) return; const el = e.target; if (!el.dataset || !el.dataset.ktr) return; const d = el.closest('[data-kid]'), o = d ? kinById(d.dataset.kid) : null, t = el.dataset.ktr; if (!o || !KTR[t]) return;
  const s = new Set(o.tr || []); if (el.checked) { s.add(t); if (KTR[t][4]) s.delete(KTR[t][4]); } else s.delete(t); o.tr = Object.keys(KTR).filter(k => s.has(k));
  KTRC.clear(); KTRT.clear(); kinChanged(true);
});
// the folds stay as they were left
$('ecobody').addEventListener('toggle', e => { const d = e.target; if (!d.dataset || !d.dataset.fold || !/^kt:/.test(d.dataset.fold)) return; if (d.open) GDPV[d.dataset.fold] = 1; else delete GDPV[d.dataset.fold]; }, true);
