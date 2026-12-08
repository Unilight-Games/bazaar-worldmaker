
// ---------- what people eat (v0.23.0) ----------
// The owner asked (28 Nov 2026) for food: what the economy and the faith of a place put on its people's plates, salted and grilled
// fish where fish and salt are plenty, bread where the grassland is ploughed for wheat; a starting list of dishes as wide as the
// goods allow, and dishes of the owner's own added later.
// How a community's table is set, each year after the trade:
//   pantry    every good it grew and every good the trade brought it, a head, turned into ingredients (wheat, fish, salt...);
//             a good of the owner's own counts as itself and as the kind of food its class is
//   dishes    a dish is cooked where each of its ingredients is in the pantry (an ingredient may be one of several, as
//             wheat or barley); the faith and the culture strike out what they forbid (pork, beef, meat, wine)
//   classes   a dish is dear, middling or cheap by its dearest ingredient; one the place has in plenty is cheaper there. The poor
//             eat the cheap ones, the middle class the middling too, the rich all
//   known for the dishes whose ingredients this place has most of, against the rest of the map
//   well      a table of many dishes for the common people lifts how well they live a little (up to +2), one of few lowers it
// Every dish, ingredient and number is Claude's starting set; the food tab turns dishes off and adds the owner's own.
const FTAG = {
  wheat: 'ข้าวสาลี', barley: 'ข้าวบาร์เลย์และข้าวไรย์', rice: 'ข้าว', millet: 'ข้าวฟ่างและข้าวโพด', potato: 'มันฝรั่งและพืชหัว', cassava: 'มันสำปะหลังและกล้วย',
  beans: 'ถั่ว', veg: 'ผัก', fruit: 'ผลไม้', citrus: 'ส้มและมะนาว', grape: 'องุ่น', olive: 'มะกอก', nuts: 'ถั่วเปลือกแข็ง', coconut: 'มะพร้าว', dates: 'อินทผลัม',
  fwfish: 'ปลาน้ำจืด', bug: 'แมลงและแมง', beef: 'เนื้อวัว', mutton: 'เนื้อแกะ', goat: 'เนื้อแพะ', pork: 'เนื้อหมู', chicken: 'ไก่และเป็ด', egg: 'ไข่', venison: 'เนื้อสัตว์ป่า', camel: 'อูฐ', yak: 'จามรี',
  mare: 'นมม้า', milk: 'นม', butter: 'เนย', fish: 'ปลา', shellfish: 'กุ้ง หอย และปู', seaweed: 'สาหร่าย', salt: 'เกลือ',
  pepper: 'พริกไทย', cinnamon: 'อบเชย', spice: 'กานพลูและจันทน์เทศ', ginger: 'ขิงและขมิ้น', chili: 'พริก', saffron: 'หญ้าฝรั่น', herb: 'สมุนไพร', mushroom: 'เห็ด',
  honey: 'น้ำผึ้ง', tea: 'ชา', coffee: 'กาแฟ', cocoa: 'โกโก้', sugarcane: 'อ้อย', sugar: 'น้ำตาล', oil: 'น้ำมันพืช', alcohol: 'สุราและเบียร์', pickle: 'ของหมักดอง',
  // v0.42.0 (the owner, 3 Dec 2026: the food system lacked groups and ingredients; Claude's set): the grains and beans of half
  // the world's kitchens, the onions of nearly every one, cheese on its own, the meat of horses and seals, blood and offal, fats,
  // the salty sauces, vinegar, and the herbs split into the kitchen's and the healer's
  maize: 'ข้าวโพด', oats: 'ข้าวโอ๊ต', soy: 'ถั่วเหลือง', peanut: 'ถั่วลิสง', sesame: 'งา', allium: 'หอมและกระเทียม', tomato: 'มะเขือเทศและพริกหยวก', squash: 'ฟักทองและแตง',
  cheese: 'เนยแข็ง', horse: 'เนื้อม้า', seal: 'เนื้อแมวน้ำและไขสัตว์ทะเล', offal: 'เลือดและเครื่องใน', lard: 'น้ำมันหมูและไขสัตว์',
  fishsauce: 'น้ำปลาและกะปิ', soysauce: 'ซีอิ๊วและเต้าเจี้ยว', vinegar: 'น้ำส้มสายชู', mherb: 'สมุนไพรยา',
};
FTAG.millet = 'ข้าวฟ่าง'; FTAG.herb = 'สมุนไพรครัว';
// groups: one ingredient that any of several fills
const FGROUP = { grain: ['wheat', 'barley', 'rice', 'millet', 'maize', 'oats'], meat: ['beef', 'mutton', 'goat', 'pork', 'chicken', 'venison', 'camel', 'yak', 'horse', 'seal'], anyspice: ['pepper', 'cinnamon', 'spice', 'ginger', 'chili', 'saffron'], sweet: ['sugar', 'sugarcane', 'honey', 'dates'],
  // v0.42.0: the ten groups the owner found missing, one list for the dishes and the faiths' food rules both
  starch: ['wheat', 'barley', 'rice', 'millet', 'maize', 'oats', 'potato', 'cassava'], seafood: ['fish', 'fwfish', 'shellfish', 'seaweed'], dairy: ['milk', 'butter', 'cheese', 'mare'],
  vegany: ['veg', 'allium', 'tomato', 'squash', 'mushroom', 'seaweed'], fruitany: ['fruit', 'citrus', 'grape', 'dates', 'olive', 'coconut'], legume: ['beans', 'soy', 'peanut', 'nuts', 'sesame'],
  fat: ['oil', 'butter', 'lard', 'olive', 'coconut', 'sesame'], salty: ['salt', 'fishsauce', 'soysauce'], ferment: ['alcohol', 'pickle', 'vinegar', 'cheese', 'fishsauce', 'soysauce'], anyherb: ['herb', 'mherb'],
  animal: ['beef', 'mutton', 'goat', 'pork', 'chicken', 'venison', 'camel', 'yak', 'horse', 'seal', 'offal', 'lard', 'fish', 'fwfish', 'shellfish', 'egg', 'milk', 'butter', 'cheese', 'mare', 'bug', 'honey'] };
const FGROUPN = { grain: 'ธัญพืชใดก็ได้', meat: 'เนื้อสัตว์ใดก็ได้', anyspice: 'เครื่องเทศใดก็ได้', sweet: 'ของหวานใดก็ได้',
  starch: 'แป้งและอาหารหลักใดก็ได้', seafood: 'ปลาและอาหารทะเลใดก็ได้', dairy: 'นมและผลิตภัณฑ์นมใดก็ได้', vegany: 'ผักใดก็ได้', fruitany: 'ผลไม้ใดก็ได้', legume: 'ถั่วใดก็ได้',
  fat: 'ไขมันและน้ำมันใดก็ได้', salty: 'เครื่องปรุงเค็มใดก็ได้', ferment: 'ของหมักใดก็ได้', anyherb: 'สมุนไพรใดก็ได้', animal: 'ของจากสัตว์ใดก็ได้' };
// how dear an ingredient is: 0 cheap, 1 middling, 2 dear (one a place has in plenty counts a step cheaper there)
const FTIER = { cheese: 1, horse: 1, seal: 1, sesame: 1, soysauce: 1, beef: 1, mutton: 1, goat: 1, pork: 1, chicken: 1, venison: 1, camel: 1, yak: 1, butter: 1, shellfish: 1, grape: 1, olive: 1, nuts: 1, citrus: 1, dates: 1, honey: 1, sugar: 1, sugarcane: 1, tea: 1, oil: 1, alcohol: 1, pepper: 2, cinnamon: 2, spice: 2, saffron: 2, coffee: 2, cocoa: 2 };
// the goods of both worlds, as ingredients (a good not named here counts by its class: grain, meat, salt, herbs)
const GTAG = {
  wheat: ['wheat'], barley: ['barley'], rice: ['rice'], millet: ['millet'], tubers: ['potato'], dates: ['dates', 'fruit'], plantain: ['cassava'], pulses: ['beans'], vegetables: ['veg', 'allium', 'squash'],
  fruit: ['fruit'], citrus: ['citrus', 'fruit'], olives: ['olive'], nuts: ['nuts'], coconut: ['coconut'], cattle: ['beef', 'milk', 'butter', 'cheese', 'offal', 'lard'], sheep: ['mutton', 'offal', 'lard'], goats: ['goat', 'milk', 'cheese'],
  insects: ['bug'], silk: ['bug'], pigs: ['pork', 'lard', 'offal'], poultry: ['chicken', 'egg'], lakefish: ['fish', 'fwfish'], seafish: ['fish'], shellfish: ['shellfish'], reindeer: ['venison', 'milk', 'offal'], game: ['venison', 'offal'], camel: ['camel', 'milk'],
  yak: ['yak', 'milk', 'butter', 'cheese'], horses: ['mare', 'horse'], oxen: ['beef', 'offal'], sulfur: [], spiritsap: [], seasalt: ['salt'], rocksalt: ['salt'], spice: ['pepper'], cinnamon: ['cinnamon'], cloves: ['spice'], ginger: ['ginger'], chili: ['chili'],
  saffron: ['saffron'], herbs: ['herb', 'mherb', 'mushroom'], honey: ['honey'], tea: ['tea'], sugar: ['sugarcane'], cocoa: ['cocoa'], coffee: ['coffee'], wine: ['grape'],
  // Gresland's own
  amber: ['wheat'], gloam: ['rice', 'bug'], blackwater: ['rice'], soulshape: ['fruit'], stonetuber: ['potato'], sunbeet: ['veg'], oasisfruit: ['dates', 'fruit'], windgoblet: ['veg'], waterrope: ['veg'],
  amberdairy: ['milk', 'butter', 'cheese'], dodod: ['egg', 'chicken'], bison: ['beef', 'offal', 'lard'], cavehog: ['pork', 'lard', 'offal'], drake: ['egg', 'venison'], dragonalgae: ['seaweed'], phantomgame: ['venison'],
  desertsalt: ['salt'], minesalt: ['salt'], phantomsalt: ['salt'], plainsalt: ['salt'], coriander: ['herb'], cliffmush: ['mushroom'], crimsonvein: ['mushroom'], guardian: ['mherb'],
  bloodroot: ['honey', 'mherb'], bluebird: ['honey'], shadowflora: ['mherb'],
};
const GCATTAG = { grain: ['wheat'], protein: ['beef'], salt: ['salt'], herbs: ['herb'] };
// v0.42.0: a good whose ingredient follows the warmth and the rain of the place it grows (Claude's split): the millet of a warm,
// wet land is maize; the barley of a cool, wet one gives oats too; the beans of a warm, wet one are soy; the nuts of a hot land
// are groundnuts and sesame; the garden of a warm land grows tomatoes and peppers. Shares by degrees, 0 to 1.
const FSPLIT = {
  millet: (ts, p) => { const m = clamp((ts - 18) / 6, 0, 1) * clamp((p - 500) / 400, 0, 1); return [['millet', 1 - m], ['maize', m]]; },
  barley: (ts, p) => { const o = clamp((20 - ts) / 6, 0, 1) * clamp((p - 450) / 300, 0, 1); return [['barley', 1], ['oats', o * 0.6]]; },
  pulses: (ts, p) => { const y = clamp((ts - 18) / 6, 0, 1) * clamp((p - 700) / 400, 0, 1); return [['beans', 1 - 0.5 * y], ['soy', y]]; },
  nuts: (ts, p) => { const h = clamp((ts - 22) / 5, 0, 1); return [['nuts', 1], ['peanut', h * 0.7], ['sesame', h * clamp((1400 - p) / 600, 0, 1) * 0.5]]; },
  vegetables: (ts, p) => [['veg', 1], ['allium', 1], ['squash', 1], ['tomato', clamp((ts - 16) / 6, 0, 1) * 0.6]],
};
// made from what is in the pantry (a share of the lesser input): cheese from milk and salt, vinegar from wine and fruit, the fish
// sauces from fish and salt, soy sauce from soy and salt
const FDERIVE = [['cheese', ['milk', 'salt'], 0.25], ['vinegar', ['alcohol|grape|fruit'], 0.08], ['fishsauce', ['fish|fwfish|shellfish', 'salt'], 0.2], ['soysauce', ['soy', 'salt'], 0.3]];
const MADETAG = { oil: ['oil'], sugar: ['sugar'], drink: ['alcohol'], food: ['pickle'] };
// v0.42.0 (the owner, 3 Dec 2026): the owner's own ingredients (each from the goods he names), his own groups (of any
// ingredients), and his own list of what a good of the map is on the plate (in place of Claude's)
const FUSR = { ing: [], grp: [], gt: {}, stamp: 0, keys: new Set() };
function fusrApply() {
  for (const k of FUSR.keys) { delete FTAG[k]; delete FGROUP[k]; delete FGROUPN[k]; } FUSR.keys.clear();
  for (const u of FUSR.ing) { FTAG[u.id] = u.name; FUSR.keys.add(u.id); }
  for (const g of FUSR.grp) { FGROUP[g.id] = g.of.filter(t => t in FTAG); FGROUPN[g.id] = g.name; FUSR.keys.add(g.id); }
  FUSR.stamp++;
}
// the dishes: id, name, kind, ingredients ('a|b' is either), and a mark (a: an intoxicating drink)
const FKIND = { staple: 'อาหารหลัก', main: 'กับข้าว', side: 'เครื่องเคียง', sweet: 'ของหวาน', drink: 'เครื่องดื่ม' };
const DISH0 = [
  ['bread', 'ขนมปังข้าวสาลี', 'staple', ['wheat']],
  ['flat', 'แผ่นแป้งย่าง (นานและโรตี)', 'staple', ['wheat|barley|millet']],
  ['rye', 'ขนมปังดำข้าวไรย์', 'staple', ['barley']],
  ['gruel', 'ข้าวต้มบาร์เลย์และข้าวโอ๊ต', 'staple', ['barley|oats', 'salt|milk']],
  ['rice', 'ข้าวสวย', 'staple', ['rice']],
  ['congee', 'ข้าวต้มและโจ๊ก', 'staple', ['rice', 'salt']],
  ['noodle', 'เส้นก๋วยเตี๋ยวและบะหมี่', 'staple', ['rice|wheat', 'salt']],
  ['tortilla', 'แผ่นแป้งข้าวโพด', 'staple', ['maize']],
  ['ugali', 'โจ๊กข้าวฟ่างข้น', 'staple', ['millet']],
  ['potato', 'มันฝรั่งต้มและอบ', 'staple', ['potato']],
  ['cassava', 'มันสำปะหลังนึ่งและกล้วยต้ม', 'staple', ['cassava']],
  ['saltfish', 'ปลาย่างเกลือ', 'main', ['fish', 'salt']],
  ['curedfish', 'ปลาหมักเกลือและปลาร้า', 'main', ['fish', 'salt']],
  ['fishsauce', 'น้ำปลาและน้ำบูดู', 'side', ['fish|shellfish', 'salt']],
  ['fishstew', 'แกงปลาและต้มยำ', 'main', ['fish', 'herb|chili|pepper|ginger']],
  ['fishrice', 'ข้าวคลุกปลาย่าง', 'main', ['rice', 'fish']],
  ['shellsoup', 'ซุปหอยและกุ้ง', 'main', ['shellfish']],
  ['seaweed', 'สาหร่ายนึ่งและซุปสาหร่าย', 'side', ['seaweed']],
  ['roastbeef', 'เนื้อวัวย่าง', 'main', ['beef']],
  ['beefstew', 'สตูเนื้อกับผัก', 'main', ['beef', 'veg|potato']],
  ['kebab', 'แกะย่างเสียบไม้ (เคบับ)', 'main', ['mutton|goat']],
  ['pilaf', 'ข้าวหุงเครื่องเทศกับเนื้อแกะ (พิลาฟ)', 'main', ['rice', 'mutton|goat', 'pepper|saffron|cinnamon']],
  ['sausage', 'ไส้กรอกและแฮม', 'main', ['pork', 'salt']],
  ['roastpork', 'หมูย่างและหมูแดง', 'main', ['pork']],
  ['chicken', 'ไก่ย่างและไก่ต้ม', 'main', ['chicken']],
  ['eggs', 'ไข่เจียวและไข่ต้ม', 'side', ['egg']],
  ['curry', 'แกงเผ็ดเครื่องเทศ', 'main', ['meat|fish', 'chili|pepper|ginger', 'coconut|milk']],
  ['dal', 'แกงถั่ว (ดาล)', 'main', ['beans', 'anyspice']],
  ['beanstew', 'ถั่วตุ๋น', 'main', ['beans']],
  ['smoked', 'เนื้อสัตว์ป่ารมควัน', 'main', ['venison', 'salt']],
  ['jerky', 'เนื้อตากแห้ง', 'main', ['meat', 'salt']],
  ['dumpling', 'เกี๊ยวและซาลาเปาไส้เนื้อ', 'main', ['wheat', 'meat']],
  ['pie', 'พายเนื้อ', 'main', ['wheat', 'meat', 'butter|oil']],
  ['fried', 'ของทอด', 'side', ['oil', 'meat|fish|veg']],
  ['buttertea', 'ชาเนยจามรี', 'drink', ['tea', 'butter|yak', 'salt']],
  ['kumis', 'นมม้าหมัก (คูมิส)', 'drink', ['mare'], 'a'],
  ['camelmilk', 'นมอูฐและเนื้ออูฐย่าง', 'main', ['camel']],
  ['yakstew', 'สตูจามรี', 'main', ['yak']],
  ['cheese', 'เนยแข็งและโยเกิร์ต', 'side', ['milk', 'salt']],
  ['soup', 'ซุปผักและซุปถั่ว', 'main', ['veg|beans']],
  ['salad', 'ผักสดคลุกน้ำมันมะกอก', 'side', ['veg', 'olive|oil']],
  ['olives', 'มะกอกดองกับขนมปังจิ้มน้ำมัน', 'side', ['olive', 'wheat|salt']],
  ['mushroom', 'เห็ดผัดและซุปเห็ด', 'side', ['mushroom']],
  ['pickles', 'ผักดองเกลือ', 'side', ['veg', 'salt']],
  ['preserves', 'ของหมักดองและเนื้อเค็มจากโรงงาน', 'side', ['pickle']],
  ['herbsoup', 'ต้มสมุนไพร', 'side', ['herb']],
  ['coconut', 'แกงกะทิ', 'main', ['coconut', 'meat|fish|veg']],
  ['honeycake', 'ขนมปังน้ำผึ้ง', 'sweet', ['honey', 'wheat|barley']],
  // insects and their kin (v0.23.0, the owner asked for fried bugs): where the paddies and the warm wet lands give them, or the silk house its pupae
  ['friedbugs', 'แมลงทอด (จิ้งหรีด ตั๊กแตน ดักแด้)', 'side', ['bug', 'oil|salt']],
  ['roastbugs', 'แมลงคั่วเกลือและแมลงย่างไม้', 'side', ['bug', 'salt']],
  ['spiders', 'แมงมุมทอดและแมงป่องเสียบไม้', 'side', ['bug', 'oil']],
  ['antegg', 'แกงไข่มดแดงและยำไข่มด', 'main', ['bug', 'herb|veg']],
  ['bugpaste', 'น้ำพริกแมงดาและน้ำพริกแมลง', 'side', ['bug', 'chili|pepper|herb']],
  ['bugrice', 'ข้าวเหนียวกับแมลงคั่ว', 'main', ['rice|millet', 'bug']],
  ['grubs', 'หนอนรถด่วนและตัวอ่อนแมลงผัด', 'side', ['bug', 'oil|herb']],
  ['beebrood', 'ผึ้งรวงและตัวอ่อนผึ้งกับน้ำผึ้ง', 'sweet', ['bug', 'honey']],
  ['bugflour', 'ขนมแป้งจิ้งหรีด', 'sweet', ['bug', 'wheat|millet|cassava']],
  ['sweets', 'ขนมหวานน้ำตาล', 'sweet', ['sugar|sugarcane']],
  ['datecake', 'ขนมอินทผลัม', 'sweet', ['dates']],
  ['fruit', 'ผลไม้สดและผลไม้แห้ง', 'sweet', ['fruit|citrus|grape|dates']],
  ['halva', 'ฮัลวาและขนมถั่ว', 'sweet', ['nuts', 'sugar|honey']],
  ['cocoa', 'เครื่องดื่มโกโก้', 'drink', ['cocoa', 'sugar|honey']],
  ['coconutsweet', 'ขนมกะทิ', 'sweet', ['coconut', 'sugar|sugarcane|rice']],
  ['spicecake', 'ขนมปังเครื่องเทศ', 'sweet', ['wheat', 'cinnamon|spice|ginger', 'sugar|honey']],
  ['tea', 'ชา', 'drink', ['tea']],
  ['coffee', 'กาแฟ', 'drink', ['coffee']],
  ['juice', 'น้ำผลไม้', 'drink', ['citrus|fruit']],
  ['wine', 'ไวน์องุ่น', 'drink', ['grape'], 'a'],
  ['beer', 'เบียร์และเอล', 'drink', ['barley|wheat'], 'a'],
  ['ricewine', 'สาโทและเหล้าขาว', 'drink', ['rice'], 'a'],
  ['mead', 'เหล้าน้ำผึ้ง (มีด)', 'drink', ['honey'], 'a'],
  ['rum', 'เหล้ารัมและเหล้าอ้อย', 'drink', ['sugarcane'], 'a'],
  ['spirits', 'สุราจากโรงสุรา', 'drink', ['alcohol'], 'a'],
  // v0.42.0: dishes of the new ingredients (Claude's set)
  ['polenta', 'โพเลนตาและขนมปังข้าวโพด', 'staple', ['maize']],
  ['oatcake', 'ขนมปังและแผ่นแป้งข้าวโอ๊ต', 'staple', ['oats']],
  ['tofu', 'เต้าหู้และน้ำเต้าหู้', 'side', ['soy']],
  ['miso', 'ซุปเต้าเจี้ยว', 'side', ['soysauce', 'seaweed|veg|allium']],
  ['stirfry', 'ผัดผักใส่กระเทียม', 'side', ['vegany', 'allium', 'fat']],
  ['onionsoup', 'ซุปหัวหอม', 'side', ['allium', 'butter|lard|cheese']],
  ['cheesebread', 'ขนมปังกับเนยแข็ง', 'side', ['wheat|barley|oats', 'cheese']],
  ['horsemeat', 'เนื้อม้าและไส้กรอกม้า', 'main', ['horse']],
  ['sealmeat', 'เนื้อแมวน้ำและไขทะเล', 'main', ['seal']],
  ['bloodsausage', 'ไส้กรอกเลือดและเครื่องในตุ๋น', 'main', ['offal', 'grain|salt']],
  ['sesame', 'ขนมงาและงาคั่ว', 'sweet', ['sesame', 'sugar|honey']],
  ['peanut', 'ถั่วลิสงคั่วและซอสถั่ว', 'side', ['peanut']],
  ['tomato', 'ซอสมะเขือเทศและยำมะเขือ', 'side', ['tomato', 'salt|oil|allium']],
  ['squash', 'ฟักทองต้มและแกงฟัก', 'side', ['squash']],
  ['sourpickle', 'ผักดองน้ำส้ม', 'side', ['vegany', 'vinegar']],
  ['currypaste', 'เครื่องแกงและน้ำพริกแกง', 'side', ['herb', 'chili|pepper|ginger', 'allium']],
  ['herbtea', 'ชาสมุนไพร', 'drink', ['anyherb']],
  ['herbwine', 'เหล้าดองสมุนไพร', 'drink', ['mherb', 'alcohol'], 'a'],
  ['fishsaucedip', 'น้ำจิ้มน้ำปลาและกะปิ', 'side', ['fishsauce', 'chili|allium|citrus']],
].map(([id, name, kind, need, f]) => ({ id, name, kind, need, alc: f === 'a' ? 1 : 0, base: 1 }));
// what a faith or a culture keeps off the plate (v0.23.0, Claude's set beside the old)
Object.assign(RELT, {
  nobeef: { name: 'วัวศักดิ์สิทธิ์', why: 'ไม่กินเนื้อวัว ดื่มนมได้' },
  noalcohol: { name: 'ห้ามสุรา', why: 'ไม่ดื่มสุราและเบียร์ ซื้อเครื่องดื่มหมักน้อยลงมาก ความเป็นอยู่ +0.5', fx: { well: 0.5 }, need: { drink: 0.2 } },
});
Object.assign(CULT, {
  spicy: { name: 'ชอบรสจัด', why: 'ใช้เครื่องเทศมากขึ้น 20% อาหารเครื่องเทศเป็นของขึ้นชื่อ', need: { herbs: 1.2 } },
  sweettooth: { name: 'ชอบของหวาน', why: 'ใช้น้ำตาลและขนมหวานมากขึ้น 30%', need: { sugar: 1.3 } },
  bugeater: { name: 'กินแมลง', why: 'แมลงและแมงเป็นของกินทั่วไป อาหารแมลงขึ้นโต๊ะมากขึ้นครึ่งหนึ่ง' },
  feast: { name: 'งานเลี้ยงใหญ่', why: 'ใช้เนื้อสัตว์และเครื่องดื่มหมักมากขึ้น ดึงนักท่องเที่ยวเล็กน้อย', fx: { att: 0.03 }, need: { protein: 1.1, drink: 1.2 } },
});
// v0.23.3: no pork and the strict dietary law went into the faith's food rule (the owner, 29 Nov 2026: they were the same thing
// twice); a map that had them gets the same rule in their place when it opens
const FBAN_OLD = { nopork: ['pork'], kosher: ['pork', 'shellfish', 'bug'] };
const FBAN = { nobeef: ['beef'], veggie: ['beef', 'mutton', 'goat', 'pork', 'chicken', 'venison', 'camel', 'yak', 'horse', 'seal', 'offal', 'lard', 'fish', 'fwfish', 'shellfish', 'bug'] };
// v0.23.3 (the owner, 29 Nov 2026): a faith's food rule names what its believers will not eat, as many things as it likes (first
// on cultures and faiths both; the owner then put it on the faiths alone): an ingredient, or a whole group (all meat, all fish and seafood, all milk, all strong drink). A dish that needs only a
// banned ingredient does not reach their table; one with another way to make it is made that way.
// v0.42.0: the rule's groups are the dishes' groups (the owner's own groups too); 'sea' is the old name of the seafood group
const BANG = { meat: FGROUP.meat, sea: FGROUP.seafood, dairy: FGROUP.dairy, animal: FGROUP.animal, alcohol: ['alcohol'] };
const BANGN = { meat: 'เนื้อสัตว์ทุกชนิด', sea: 'ปลาและอาหารทะเลทุกชนิด', dairy: 'นมและผลิตภัณฑ์จากนม', animal: 'ทุกอย่างที่มาจากสัตว์', alcohol: 'สุราและเครื่องดื่มมึนเมาทุกชนิด' };
const banList = t => BANG[t] || FGROUP[t] || [t];
const banName = t => BANGN[t] || FGROUPN[t] || FTAG[t] || t;
const banOk = t => typeof t === 'string' && (t in BANG || t in FTAG || t in FGROUP);
const BANOPT = () => [...Object.keys(BANGN), ...Object.keys(FGROUPN).filter(t => !['meat', 'seafood', 'dairy', 'animal'].includes(t)), ...Object.keys(FTAG).filter(t => t !== 'alcohol')];
belBanRow = (o, dis) => {
  const ban = o.ban || [];
  return `<div class="tr"><b>กฎอาหาร</b> <span class="w">ไม่กินอาหารที่ทำจาก</span></div><div class="erow fban">`
    + (ban.length ? ban.map(t => `<span class="chip0">${esc(banName(t))}${dis ? '' : `<button type="button" class="lnk" data-bban="${esc(t)}" title="เอาออกจากกฎ">×</button>`}</span>`).join('') : '<span class="w">ยังไม่มี กินได้ทุกอย่าง</span>')
    + `<select data-bban-add="1"${dis}><option value="">เพิ่มสิ่งที่ไม่กิน…</option>${BANOPT().filter(t => !ban.includes(t)).map(t => `<option value="${t}">${esc(banName(t))}</option>`).join('')}</select></div>`;
};
{
  const ld = ecoLoad; ecoLoad = function (b) {
    ld(b); b = b || {};
    for (const k of ['rel']) for (const o of ECO[k] || []) { const raw = (Array.isArray(b[k]) ? b[k] : []).find(x => x && x.id === o.id); const old = raw && Array.isArray(raw.tr) ? raw.tr.flatMap(t => FBAN_OLD[t] || []) : []; const ban = [...new Set([...(raw && Array.isArray(raw.ban) ? raw.ban : []), ...old].filter(banOk))].slice(0, 40); if (ban.length) o.ban = ban; else delete o.ban; }
  };
}
$('ecobody').addEventListener('change', e => {
  const el = e.target; if (!el.dataset || !el.dataset.bbanAdd || ecoTab !== 'rel' || !editable || !banOk(el.value)) return;
  const d = el.closest('[data-bid]'), o = d ? belById(ecoTab, d.dataset.bid) : null; if (!o) return;
  o.ban = [...new Set([...(o.ban || []), el.value])]; belChanged(true);
});
$('ecobody').addEventListener('click', e => {
  const b = e.target.closest ? e.target.closest('[data-bban]') : null; if (!b || ecoTab !== 'rel' || !editable) return;
  const d = b.closest('[data-bid]'), o = d ? belById(ecoTab, d.dataset.bid) : null; if (!o) return;
  o.ban = (o.ban || []).filter(t => t !== b.dataset.bban); if (!o.ban.length) delete o.ban; belChanged(true);
});
// the dishes a culture or a faith is fond of come to its table more often (v0.23.2: a mark may name the ingredients, as fav)
const favMore = (d, tr) => { let x = 1; for (const t of tr) { const z = CULT[t] || RELT[t]; if (!z || !z.fav) continue; if (z.fav.includes('*alc') ? d.alc : d.need.some(r => r.split('|').some(q => z.fav.includes(q)))) x *= 1.4; } return x; };
let cuisineMore = (d, b) => 1;   // v0.45.0: a culture's kitchen (29zzp)
ECO.dishes = []; ECO.dishOff = {};
{
  const ld = ecoLoad, sr = ecoSerial;
  ecoLoad = function (b) {
    ld(b); b = b || {}; ECO.dishes = []; ECO.dishOff = {};
    for (const d of (Array.isArray(b.dishes) ? b.dishes : []).slice(0, 300)) {
      if (!d || typeof d.id !== 'string' || !/^d[a-z0-9]{2,20}$/.test(d.id) || ECO.dishes.some(x => x.id === d.id)) continue;
      const need = (Array.isArray(d.need) ? d.need : []).filter(x => typeof x === 'string' && x.length <= 80).slice(0, 6);
      ECO.dishes.push({ id: d.id, name: ecoStr(d.name, 60) || 'อาหารใหม่', kind: FKIND[d.kind] ? d.kind : 'main', need, alc: d.alc ? 1 : 0, cls: ['', 'hi', 'mid', 'low'].includes(d.cls) ? d.cls : '', note: ecoStr(d.note, 300) });
    }
    for (const [k, v] of Object.entries(b.dishOff || {}).slice(0, 200)) if (v && DISH0.some(x => x.id === k)) ECO.dishOff[k] = 1;
  };
  ecoSerial = function () { const o = sr(); if (ECO.dishes.length) o.dishes = ECO.dishes.map(d => ({ ...d })); if (Object.keys(ECO.dishOff).length) o.dishOff = { ...ECO.dishOff }; return o; };
}
{
  const ld = ecoLoad, sr = ecoSerial, okT = t => typeof t === 'string' && t.length <= 40;
  ecoLoad = function (b) {
    ld(b); b = b || {}; FUSR.ing = []; FUSR.grp = []; FUSR.gt = {};
    for (const u of (Array.isArray(b.fing) ? b.fing : []).slice(0, 120)) if (u && /^i[a-z0-9]{2,20}$/.test(u.id) && !FUSR.ing.some(x => x.id === u.id)) FUSR.ing.push({ id: u.id, name: ecoStr(u.name, 40) || 'วัตถุดิบใหม่', from: (Array.isArray(u.from) ? u.from : []).filter(okT).slice(0, 30) });
    for (const g of (Array.isArray(b.fgrp) ? b.fgrp : []).slice(0, 60)) if (g && /^q[a-z0-9]{2,20}$/.test(g.id) && !FUSR.grp.some(x => x.id === g.id)) FUSR.grp.push({ id: g.id, name: ecoStr(g.name, 40) || 'กลุ่มใหม่', of: (Array.isArray(g.of) ? g.of : []).filter(okT).slice(0, 60) });
    for (const [id, L] of Object.entries(b.fgtag || {}).slice(0, 400)) if (okT(id) && Array.isArray(L)) FUSR.gt[id] = L.filter(okT).slice(0, 12);
    fusrApply();
  };
  ecoSerial = function () { const o = sr(); if (FUSR.ing.length) o.fing = FUSR.ing.map(u => ({ ...u, from: u.from.slice() })); if (FUSR.grp.length) o.fgrp = FUSR.grp.map(g => ({ ...g, of: g.of.slice() })); if (Object.keys(FUSR.gt).length) o.fgtag = JSON.parse(JSON.stringify(FUSR.gt)); return o; };
}
const dishAll = () => DISH0.filter(d => !ECO.dishOff[d.id]).concat(ECO.dishes);
const ftagName = t => FTAG[t] || FGROUPN[t] || (GBY.get(t) ? GBY.get(t).name : t);
// ---- a year's pantries ----
let FOOD = null;
function foodYear() {
  const E = ECON; if (!E || !E.prod) return null;
  const key = E.ver + '|' + BEL.stamp + '|' + JSON.stringify(ECO.dishes) + JSON.stringify(ECO.dishOff) + JSON.stringify((ECO.rel || []).map(o => o.ban || 0)) + '|' + FUSR.stamp;
  if (FOOD && FOOD.key === key) return FOOD;
  const n = E.cities.length, P = E.cities.map(() => new Map());
  // v0.42.0: a good's ingredients are the owner's own list for it if he gave one, else Claude's; a good that splits by the
  // warmth and rain of the place it grew (FSPLIT) is read at the town that grew it, a traded one at the town that sent it
  const A = climEnsure(), clim = k => { const h = E.cities[k] ? E.cities[k].h : -1; return h >= 0 && !isNaN(A.h[h]) ? [BLANK || !HOOK.on('wildWarm') ? (A.ts[h] + A.tw[h]) / 2 : A.ts[h] - 8, A.p[h]] : [12, 800]; };
  const CL = E.cities.map((c, k) => clim(k)), fsplit = HOOK.on('foodGroups');
  const add = (k, id, x, from) => {
    if (!(x > 0)) return; const M = P[k], cat = catOf(id); M.set(id, (M.get(id) || 0) + x);   // the good itself, for a dish of the owner's that names it
    const own = fsplit ? FUSR.gt[id] : null;
    if (!own && fsplit && FSPLIT[id]) { const [ts, pr] = CL[from != null && from >= 0 ? from : k]; for (const [t, sh] of FSPLIT[id](ts, pr)) if (sh > 0) M.set(t, (M.get(t) || 0) + x * sh); }
    else { const tags = own || GTAG[id] || (ECAT[cat] && ECAT[cat].made ? MADETAG[cat] : GCATTAG[cat]) || null; if (tags) for (const t of tags) M.set(t, (M.get(t) || 0) + x); }
    if (fsplit) for (const u of FUSR.ing) if (u.from.includes(id)) M.set(u.id, (M.get(u.id) || 0) + x);
  };
  for (let k = 0; k < n; k++) for (const [id, x] of E.prod[k]) add(k, id, x, k);
  for (let k = 0; k < n; k++) { const mk = E.MK && E.MK[k]; if (!mk) continue; for (const m of EMADEC) if (mk[m] && MADETAG[m]) add(k, m, mk[m][0], k); }
  for (const f of E.flows) for (const [id, x] of Object.entries(f.goods || {})) add(f.to, id.split(':')[0] in ECAT ? id.split(':')[0] : id, x, f.from);
  // made in the kitchen from what is there (cheese, vinegar, the fish and soy sauces)
  if (fsplit) for (let k = 0; k < n; k++) { const M = P[k]; for (const [t, need, sh] of FDERIVE) { let v = Infinity; for (const r of need) v = Math.min(v, Math.max(0, ...r.split('|').map(q => M.get(q) || 0))); if (v > 0 && v < Infinity) M.set(t, (M.get(t) || 0) + v * sh); } }
  // per head, and the map's mean of each ingredient over the communities that have it at all
  const mean = new Map(), cnt = new Map();
  for (let k = 0; k < n; k++) { const pop = Math.max(0.2, E.cities[k].pop); for (const [t, x] of P[k]) { const v = x / pop; P[k].set(t, v); mean.set(t, (mean.get(t) || 0) + v); cnt.set(t, (cnt.get(t) || 0) + 1); } }
  for (const [t, s] of mean) mean.set(t, s / cnt.get(t));
  const dishes = dishAll(), out = new Map(), seen = new Map();
  for (let k = 0; k < n; k++) {
    const c = E.cities[k], M = P[k], b = typeof belCity === 'function' ? belCity(c.id) : null, tr = [...(b && b.rel ? b.rel.tr : []), ...(b && b.cul ? b.cul.tr : [])];
    const ban = new Set(), why = []; for (const t of tr) if (FBAN[t]) { for (const x of FBAN[t]) ban.add(x); why.push((RELT[t] || CULT[t]).name); }
    let dry = tr.includes('noalcohol'); if (dry) why.push(RELT.noalcohol.name);
    for (const o of [b && b.rel]) if (o && o.ban && o.ban.length) { for (const t of o.ban) for (const x of banList(t)) ban.add(x); if (o.ban.includes('alcohol')) dry = true; why.push(o.name + ' ไม่กิน' + o.ban.map(banName).join(' ')); }
    const has = t => { if (FGROUP[t]) return Math.max(0, ...FGROUP[t].filter(x => !ban.has(x)).map(has)); if (ban.has(t)) return 0; const v = M.get(t) || 0; return v >= Math.max(0.004, 0.2 * (mean.get(t) || 0)) ? v : 0; };   // a trickle does not make a dish: a fifth of the map's usual amount
    const rich = t => { if (FGROUP[t]) return Math.max(0, ...FGROUP[t].map(rich)); const v = M.get(t) || 0, m = mean.get(t) || 1e-9; return v / m; };
    const list = [], near = [];
    for (const d of dishes) {
      if (d.alc && dry) continue; let ok = true, sc = Infinity, tier = 0, banned = false, miss = [];
      for (const req of d.need) {
        const alts = req.split('|'), best = alts.map(t => [t, has(t)]).filter(x => x[1] > 0).sort((a, b) => rich(b[0]) - rich(a[0]))[0];
        if (!best) { ok = false; if (alts.some(t => ban.has(t) || (FGROUP[t] && FGROUP[t].every(x => ban.has(x))))) banned = true; miss.push(req); if (miss.length > 1) break; continue; }
        sc = Math.min(sc, rich(best[0])); const tt = FGROUP[best[0]] ? 0 : (FTIER[best[0]] || 0); tier = Math.max(tier, rich(best[0]) > 1.6 ? Math.max(0, tt - 1) : tt);
      }
      if (!ok) { if (miss.length === 1 && d.need.length > 1 && !banned) near.push({ d, miss: miss[0] }); continue; }
      if (!d.need.length) continue;
      const fav = tr.includes('spicy') && d.need.some(r => /pepper|chili|ginger|cinnamon|spice|saffron|anyspice/.test(r)) ? 1.5 : tr.includes('sweettooth') && d.kind === 'sweet' ? 1.5 : tr.includes('feast') && (d.alc || d.need.some(r => /meat|beef|mutton|pork/.test(r))) ? 1.3 : tr.includes('bugeater') && d.need.includes('bug') ? 1.5 : 1;
      list.push({ d, sc: sc * fav * favMore(d, tr) * cuisineMore(d, b), tier: d.cls === 'hi' ? 2 : d.cls === 'mid' ? 1 : d.cls === 'low' ? 0 : tier });
    }
    list.sort((a, b) => b.sc - a.sc);
    const eat = q => list.filter(x => x.tier <= q).map(x => x.d);
    const low = eat(0), varN = new Set(low.map(d => d.id)).size;
    const well = clamp((varN - 6) * 0.2, -1.5, 2);
    const madeOnly = d => d.need.every(r => r.split('|').every(t => t === 'alcohol' || t === 'pickle' || t === 'oil' || t === 'sugar'));
    const known = list.filter(x => !madeOnly(x.d)).slice(0, 5).map(x => x.d);   // what the ground gives, not what any workshop sells
    const have = []; for (const [t, v] of M) { if (!(t in FTAG) || ban.has(t)) continue; const m = mean.get(t) || 0; if (v >= Math.max(0.004, 0.2 * m)) have.push([t, m > 0 ? v / m : 1, v]); }
    have.sort((a, b) => b[1] - a[1]);
    out.set(c.id, { id: c.id, pan: M, ban, near, have, staples: list.filter(x => x.d.kind === 'staple').slice(0, 3).map(x => x.d), known, hi: eat(2), mid: eat(1), low, why, well, n: list.length });
    for (const x of list) seen.set(x.d.id, (seen.get(x.d.id) || 0) + 1);
  }
  FOOD = { key, out, seen, mean }; return FOOD;
}
function foodOf(id) { const F = foodYear(); return F ? F.out.get(id) || null : null; }
function foodWell(r) { const f = foodOf(r.c.id); return f ? Math.round(f.well * 10) / 10 : 0; }
const dishNames = (L, k) => L.slice(0, k).map(d => esc(d.name)).join(' · ');
// ---- in the community's card and its peek ----
{
  const anchor = $('cfTraits'); if (anchor && !$('cfFood')) { const d = document.createElement('div'); d.className = 'optrow foodrow'; d.id = 'cfFood'; anchor.insertAdjacentElement('afterend', d); }
  const fill = () => {
    const box = $('cfFood'); if (!box) return; const f = sel ? foodOf(sel) : null; if (!f) { box.innerHTML = ''; box.hidden = true; return; } box.hidden = false;
    box.innerHTML = `<div class="tr"><b>อาหารการกิน</b> <small>${f.n} เมนู</small></div>`
      + (f.staples.length ? `<div class="tr w">อาหารหลัก: ${dishNames(f.staples, 3)}</div>` : `<div class="tr w">ไม่มีอาหารหลักที่ทำเองได้ อาศัยของที่ซื้อมาแบบดิบ ๆ</div>`)
      + (f.known.length ? `<div class="tr w">ขึ้นชื่อ: ${dishNames(f.known, 5)}</div>` : '')
      + `<div class="tr w">ชนชั้นสูงกิน ${f.hi.length} เมนู · ชนชั้นกลาง ${f.mid.length} · ชนชั้นล่าง ${f.low.length}${f.low.length ? ' (' + dishNames(f.low, 4) + ')' : ''}</div>`
      + (f.why.length ? `<div class="tr w">ข้อห้าม: ${f.why.map(esc).join(' · ')}</div>` : '')
      + (Math.abs(f.well) >= 0.1 ? `<div class="tr w">ความหลากหลายของอาหารคนทั่วไป: ความเป็นอยู่ ${f.well > 0 ? '+' : ''}${f.well.toFixed(1)}</div>` : '')
      + foodPantryHTML(f);
  };
  const rf = refreshForm; refreshForm = function () { rf(); fill(); };
  const rt = renderTradeCard; renderTradeCard = function () { rt(); if (mode === 'city') fill(); };
}
// v0.42.0 (the owner, 3 Dec 2026): what is in the community's pantry, group by group, how much against the map's usual, and the
// dishes one ingredient short of its table
const fLv = r => r >= 2 ? 'มาก' : r >= 0.7 ? 'พอมี' : 'น้อย';
const FPANG = ['starch', 'meat', 'seafood', 'dairy', 'vegany', 'fruitany', 'legume', 'fat', 'salty', 'anyspice', 'anyherb', 'sweet', 'ferment'];
function foodPantryHTML(f) {
  if (!f.have || !HOOK.on('foodGroups')) return '';
  const R = new Map(f.have.map(x => [x[0], x[1]])), used = new Set(), rows = [];
  for (const g of [...FPANG, ...FUSR.grp.map(x => x.id)]) { const L = (FGROUP[g] || []).filter(t => R.has(t)); if (!L.length && FUSR.keys.has(g)) continue; for (const t of L) used.add(t); rows.push(`<div class="tr w"><b>${esc(FGROUPN[g] ? FGROUPN[g].replace(/ใดก็ได้$/ /* i18n:re */, '') : g)}</b>: ${L.length ? L.map(t => `${esc(FTAG[t])} <small>(${fLv(R.get(t))})</small>`).join(' · ') : '<span class="neg">ไม่มี</span>'}</div>`); }
  const rest = f.have.filter(x => !used.has(x[0])); if (rest.length) rows.push(`<div class="tr w"><b>อื่น ๆ</b>: ${rest.map(x => `${esc(FTAG[x[0]])} <small>(${fLv(x[1])})</small>`).join(' · ')}</div>`);
  const near = (f.near || []).slice(0, 8).map(x => `${esc(x.d.name)} <small>(ขาด${esc(x.miss.split('|').map(ftagName).join('หรือ'))})</small>`);
  return `<details class="efold" data-fold="pantry"><summary>ตู้กับข้าว <small>${f.have.length} อย่าง เทียบกับชุมชนอื่นในแผนที่</small></summary><div class="eform">${rows.join('')}${near.length ? `<div class="tr w"><b>ขาดอีกอย่างเดียวก็ทำได้</b>: ${near.join(' · ')}</div>` : ''}</div></details>`;
}
{ const px = peekCityExtra; peekCityExtra = (c, E) => { const f = foodOf(c.id); return px(c, E) + (f && f.known.length ? `<div class="s">ขึ้นชื่อเรื่อง ${dishNames(f.known, 3)}</div>` : ''); }; }
// ---- the food tab ----
{
  const row = $('ecoTab'); if (row && !row.querySelector('[data-t="food"]')) { const b = document.createElement('button'); b.type = 'button'; b.dataset.t = 'food'; b.textContent = 'อาหาร'; row.insertBefore(b, row.querySelector('[data-t="orgs"]')); }
  const er = ecoRender; ecoRender = function () {
    if (ecoTab !== 'food') return er();
    ecoTab = 'tune'; er(); ecoTab = 'food'; if ($('ecocard').hidden) return;
    segPick('ecoTab', 't', ecoTab, t => { ecoTab = t; ecoRender(); requestDraw(); if (window.MME && MME.shell && MME.shell.reveal) MME.shell.reveal('ecocard'); });
    $('ecoHead').textContent = 'อาหารการกิน: เมนูจากของที่แต่ละที่มี'; $('ecoHint').textContent = 'เมนูหนึ่งทำได้ในชุมชนที่มีวัตถุดิบครบ ทั้งที่ผลิตเองและที่ค้ามา ศาสนาและวัฒนธรรมตัดเมนูที่ห้ามออก ปิดเมนูตั้งต้นที่ไม่อยากให้มี หรือเพิ่มเมนูของตัวเองได้ข้างล่าง';
    $('ecobody').innerHTML = foodHTML();
  };
}
let foodSel = null;
function foodHTML() {
  const F = foodYear(), dis = editable ? '' : ' disabled', nC = ECON ? ECON.cities.length : 0;
  const tagOpts = cur => `<option value="">ไม่ใช้</option><optgroup label="กลุ่ม">${Object.entries(FGROUPN).map(([k, v]) => `<option value="${k}"${k === cur ? ' selected' : ''}>${esc(v)}</option>`).join('')}</optgroup><optgroup label="วัตถุดิบ">${Object.entries(FTAG).map(([k, v]) => `<option value="${k}"${k === cur ? ' selected' : ''}>${esc(v)}</option>`).join('')}</optgroup><optgroup label="สินค้าของแผนที่">${EGOODS.concat(ECO.custom || []).map(g => `<option value="${esc(g.id)}"${g.id === cur ? ' selected' : ''}>${esc(g.name)}</option>`).join('')}</optgroup>`;
  let h = '';
  if (F && nC) {
    const top = dishAll().map(d => [d, F.seen.get(d.id) || 0]).filter(x => x[1]).sort((a, b) => b[1] - a[1]);
    h += `<h4>เมนูที่พบมากที่สุดในแผนที่</h4><div class="tr w">${top.slice(0, 14).map(([d, k]) => `${esc(d.name)} <small>${k}/${nC}</small>`).join(' · ') || 'ยังไม่มีชุมชนไหนทำอาหารได้'}</div>`;
  }
  h += `<h4>เมนูของแผนที่นี้</h4>`;
  if (ECO.dishes.length) h += ECO.dishes.map(d => {
    const open = foodSel === d.id;
    return `<details class="efold scard" data-dish="${d.id}"${open ? ' open' : ''}><summary>${esc(d.name)} <small>${FKIND[d.kind]} · ${d.need.map(r => r.split('|').map(ftagName).map(esc).join(' หรือ ')).join(' + ') || 'ยังไม่มีวัตถุดิบ'}${F ? ' · ' + (F.seen.get(d.id) || 0) + ' ชุมชน' : ''}</small></summary><div class="eform">`
      + `<div class="erow"><label>ชื่อ <input type="text" data-df="name" maxlength="60" value="${esc(d.name)}"${dis}></label><label>ประเภท <select data-df="kind"${dis}>${Object.entries(FKIND).map(([k, v]) => `<option value="${k}"${k === d.kind ? ' selected' : ''}>${v}</option>`).join('')}</select></label>`
      + `<label>ใครกิน <select data-df="cls"${dis}><option value="">ตามราคาวัตถุดิบ</option><option value="hi"${d.cls === 'hi' ? ' selected' : ''}>ชนชั้นสูง</option><option value="mid"${d.cls === 'mid' ? ' selected' : ''}>ชนชั้นกลางขึ้นไป</option><option value="low"${d.cls === 'low' ? ' selected' : ''}>ทุกชนชั้น</option></select></label><label><input type="checkbox" data-df="alc"${d.alc ? ' checked' : ''}${dis}> มีแอลกอฮอล์</label></div>`
      + `<div class="erow">${[0, 1, 2, 3, 4].map(i => { const r = (d.need[i] || '').split('|'); return `<label>วัตถุดิบ ${i + 1} <select data-dn="${i}" data-alt="0"${dis}>${tagOpts(r[0] || '')}</select> หรือ <select data-dn="${i}" data-alt="1"${dis}>${tagOpts(r[1] || '')}</select></label>`; }).join('')}</div>`
      + `<div class="erow"><label style="flex:1">คำอธิบาย <input type="text" data-df="note" maxlength="300" value="${esc(d.note || '')}" style="width:100%"${dis}></label></div>`
      + `<div class="btns"><button type="button" class="btn" data-note="d:${d.id}" data-nt="${esc('ประวัติของ' + d.name)}">${noteOf('d:' + d.id) ? 'อ่านหรือแก้ประวัติ' : 'เขียนประวัติ'}</button><button type="button" class="btn warn" data-fa="del"${dis}>ลบเมนูนี้</button></div></div></details>`;
  }).join(''); else h += '<p class="note">ยังไม่มีเมนูที่เพิ่มเอง</p>';
  h += `<div class="btns"><button type="button" class="btn" data-fa="new"${dis}>เพิ่มเมนู</button></div>`;
  h += `<details class="efold" data-fold="dish0"><summary>เมนูตั้งต้น ${DISH0.length} เมนู <small>เอาติ๊กออกเพื่อปิดเมนูในแผนที่นี้</small></summary><div class="eform"><div class="polset">`
    + DISH0.map(d => `<label title="${esc(d.need.map(r => r.split('|').map(ftagName).join(' หรือ ')).join(' + '))}"><input type="checkbox" data-d0="${d.id}"${ECO.dishOff[d.id] ? '' : ' checked'}${dis}> ${esc(d.name)}${F ? ` <small>${F.seen.get(d.id) || 0}</small>` : ''}</label>`).join('') + `</div></div></details>`;
  h += foodUsrHTML(dis);
  h += `<p class="note">ข้อห้ามด้านอาหารตั้งได้ในกฎอาหารของแต่ละศาสนา เลือกได้หลายอย่างว่าผู้ศรัทธาไม่กินอาหารที่ทำจากอะไร หรือในคุณลักษณะของศาสนา (วัวศักดิ์สิทธิ์ ห้ามสุรา มังสวิรัติ) และของวัฒนธรรม (ชอบรสจัด ชอบของหวาน งานเลี้ยงใหญ่)</p>`;
  return h;
}
// v0.42.0: the groups (Claude's to read, the owner's to edit), the owner's own ingredients, and what each good of the map is
const FOODCATS = ['grain', 'protein', 'salt', 'herbs', 'sugar', 'oil', 'drink', 'food', 'livestock'];
const fTagDef = id => { if (FSPLIT[id]) return FSPLIT[id](22, 1200).map(x => x[0]); const cat = catOf(id); return GTAG[id] || (ECAT[cat] && ECAT[cat].made ? MADETAG[cat] : GCATTAG[cat]) || []; };
const fTagOpts = (skip, groups) => `${groups ? `<optgroup label="กลุ่ม">${Object.entries(FGROUPN).filter(([k]) => !skip.includes(k)).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('')}</optgroup>` : ''}<optgroup label="วัตถุดิบ">${Object.entries(FTAG).filter(([k]) => !skip.includes(k)).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('')}</optgroup>`;
const fChip = (name, attr, dis) => `<span class="chip0">${esc(name)}${dis ? '' : `<button type="button" class="lnk" ${attr} title="เอาออก">×</button>`}</span>`;
function foodUsrHTML(dis) {
  let h = `<h4>กลุ่มวัตถุดิบ</h4><details class="efold" data-fold="fgrp0"><summary>กลุ่มตั้งต้น ${Object.keys(FGROUP).length - FUSR.grp.length} กลุ่ม <small>ใช้ได้ทั้งในเมนูและกฎอาหารของศาสนา</small></summary><div class="eform">`
    + Object.entries(FGROUPN).filter(([k]) => !FUSR.keys.has(k)).map(([k, v]) => `<div class="tr w"><b>${esc(v)}</b>: ${(FGROUP[k] || []).map(t => esc(FTAG[t] || t)).join(' · ')}</div>`).join('') + `</div></details>`;
  h += FUSR.grp.map(g => `<div class="scard eform" data-fg="${g.id}"><div class="erow"><label>ชื่อกลุ่ม <input type="text" data-fgf="name" maxlength="40" value="${esc(g.name)}"${dis}></label><button type="button" class="btn warn" data-fga="del"${dis}>ลบกลุ่ม</button></div>`
    + `<div class="erow fban">${g.of.map(t => fChip(FTAG[t] || t, `data-fgx="${esc(t)}"`, dis)).join('') || '<span class="w">ยังไม่มีวัตถุดิบ</span>'}<select data-fgadd="1"${dis}><option value="">เพิ่มวัตถุดิบ…</option>${fTagOpts(g.of, false)}</select></div></div>`).join('');
  h += `<div class="btns"><button type="button" class="btn" data-fga="new"${dis}>เพิ่มกลุ่มวัตถุดิบ</button></div>`;
  h += `<h4>วัตถุดิบของแผนที่นี้</h4>` + (FUSR.ing.length ? FUSR.ing.map(u => `<div class="scard eform" data-fi="${u.id}"><div class="erow"><label>ชื่อวัตถุดิบ <input type="text" data-fif="name" maxlength="40" value="${esc(u.name)}"${dis}></label><button type="button" class="btn warn" data-fia="del"${dis}>ลบวัตถุดิบ</button></div>`
    + `<div class="erow fban"><span class="w">ได้จาก</span>${u.from.map(id => fChip(GBY.get(id) ? GBY.get(id).name : id, `data-fix="${esc(id)}"`, dis)).join('') || '<span class="w">ยังไม่มีสินค้า</span>'}<select data-fiadd="1"${dis}><option value="">เพิ่มสินค้า…</option>${fGoods().filter(g => !u.from.includes(g.id)).map(g => `<option value="${esc(g.id)}">${esc(g.name)}</option>`).join('')}</select></div></div>`).join('') : '<p class="note">ยังไม่มีวัตถุดิบที่เพิ่มเอง</p>');
  h += `<div class="btns"><button type="button" class="btn" data-fia="new"${dis}>เพิ่มวัตถุดิบ</button></div>`;
  h += `<details class="efold" data-fold="fgtag"><summary>สินค้าแต่ละชนิดเป็นวัตถุดิบอะไร <small>${Object.keys(FUSR.gt).length} ชนิดที่ตั้งเอง</small></summary><div class="eform">`
    + fGoods().map(g => { const own = FUSR.gt[g.id], L = own || fTagDef(g.id); return `<div class="erow fban" data-fgt="${esc(g.id)}"><span class="lbl">${esc(g.name)}</span>${L.length ? L.map(t => own ? fChip(FTAG[t] || t, `data-fgtx="${esc(t)}"`, dis) : `<span class="chip0 w">${esc(FTAG[t] || t)}</span>`).join('') : '<span class="w">ไม่ใช่อาหาร</span>'}${FSPLIT[g.id] && !own ? '<small class="w">ตามอากาศของที่ปลูก</small>' : ''}<select data-fgtadd="1"${dis}><option value="">เพิ่ม…</option>${fTagOpts(L, false)}</select>${own ? `<button type="button" class="btn" data-fgta="reset"${dis}>คืนค่า</button>` : `<button type="button" class="btn" data-fgta="none"${dis} title="ไม่นับเป็นอาหาร">ไม่ใช่อาหาร</button>`}</div>`; }).join('') + `</div></details>`;
  return h;
}
const fGoods = () => EGOODS.concat(ECO.custom || []).filter(g => FOODCATS.includes(catOf(g.id)) && !(ECO.goods[g.id] && ECO.goods[g.id].off)).map(g => ({ id: g.id, name: (GBY.get(g.id) || g).name }));
const fUsrChanged = () => { fusrApply(); ecoChanged(true); ecoRender(); };
$('ecobody').addEventListener('change', e => {
  if (ecoTab !== 'food' || !editable) return; const el = e.target, v = el.value;
  const g = el.closest('[data-fg]'), u = el.closest('[data-fi]'), gt = el.closest('[data-fgt]'), G = g && FUSR.grp.find(x => x.id === g.dataset.fg), U = u && FUSR.ing.find(x => x.id === u.dataset.fi);
  if (G && el.dataset.fgf === 'name') { G.name = v.trim().slice(0, 40) || G.name; fUsrChanged(); }
  else if (G && el.dataset.fgadd && v && v in FTAG) { G.of = [...new Set([...G.of, v])]; fUsrChanged(); }
  else if (U && el.dataset.fif === 'name') { U.name = v.trim().slice(0, 40) || U.name; fUsrChanged(); }
  else if (U && el.dataset.fiadd && v) { U.from = [...new Set([...U.from, v])]; fUsrChanged(); }
  else if (gt && el.dataset.fgtadd && v && v in FTAG) { const id = gt.dataset.fgt; FUSR.gt[id] = [...new Set([...(FUSR.gt[id] || fTagDef(id)), v])]; fUsrChanged(); }
});
$('ecobody').addEventListener('click', e => {
  if (ecoTab !== 'food' || !editable) return; const b = e.target.closest ? e.target.closest('button') : null; if (!b) return; const d = b.dataset;
  const g = b.closest('[data-fg]'), u = b.closest('[data-fi]'), gt = b.closest('[data-fgt]'), rid = p => { let id; do { id = p + Math.random().toString(36).slice(2, 8); } while (FUSR.ing.some(x => x.id === id) || FUSR.grp.some(x => x.id === id)); return id; };
  if (d.fga === 'new') FUSR.grp.push({ id: rid('q'), name: 'กลุ่มใหม่', of: [] });
  else if (d.fga === 'del' && g) FUSR.grp = FUSR.grp.filter(x => x.id !== g.dataset.fg);
  else if (d.fgx && g) { const G = FUSR.grp.find(x => x.id === g.dataset.fg); if (G) G.of = G.of.filter(t => t !== d.fgx); }
  else if (d.fia === 'new') FUSR.ing.push({ id: rid('i'), name: 'วัตถุดิบใหม่', from: [] });
  else if (d.fia === 'del' && u) { FUSR.ing = FUSR.ing.filter(x => x.id !== u.dataset.fi); for (const G of FUSR.grp) G.of = G.of.filter(t => t !== u.dataset.fi); }
  else if (d.fix && u) { const U = FUSR.ing.find(x => x.id === u.dataset.fi); if (U) U.from = U.from.filter(t => t !== d.fix); }
  else if (d.fgtx && gt) { const id = gt.dataset.fgt; FUSR.gt[id] = (FUSR.gt[id] || []).filter(t => t !== d.fgtx); }
  else if (d.fgta === 'reset' && gt) delete FUSR.gt[gt.dataset.fgt];
  else if (d.fgta === 'none' && gt) FUSR.gt[gt.dataset.fgt] = [];
  else return;
  fUsrChanged();
});
$('ecobody').addEventListener('change', e => {
  if (ecoTab !== 'food' || !editable) return; const el = e.target;
  if (el.dataset.d0) { if (el.checked) delete ECO.dishOff[el.dataset.d0]; else ECO.dishOff[el.dataset.d0] = 1; ecoChanged(true); ecoRender(); return; }
  const box = el.closest('[data-dish]'), d = box && ECO.dishes.find(x => x.id === box.dataset.dish); if (!d) return; foodSel = d.id;
  if (el.dataset.df === 'name') d.name = el.value.trim().slice(0, 60) || 'อาหารใหม่';
  else if (el.dataset.df === 'kind') d.kind = FKIND[el.value] ? el.value : 'main';
  else if (el.dataset.df === 'cls') d.cls = ['hi', 'mid', 'low'].includes(el.value) ? el.value : '';
  else if (el.dataset.df === 'alc') d.alc = el.checked ? 1 : 0;
  else if (el.dataset.df === 'note') d.note = el.value.slice(0, 300);
  else if (el.dataset.dn != null) {
    const reqs = [0, 1, 2, 3, 4].map(i => [...box.querySelectorAll(`[data-dn="${i}"]`)].map(s => s.value).filter(Boolean).join('|'));
    d.need = reqs.filter(Boolean);
  } else return;
  ecoChanged(true); ecoRender();
});
$('ecobody').addEventListener('click', e => {
  if (ecoTab !== 'food' || !editable) return; const b = e.target.closest ? e.target.closest('[data-fa]') : null; if (!b) return;
  if (b.dataset.fa === 'new') { let id; do { id = 'd' + Math.random().toString(36).slice(2, 9); } while (ECO.dishes.some(x => x.id === id)); ECO.dishes.push({ id, name: 'อาหารใหม่', kind: 'main', need: ['grain'], alc: 0, cls: '', note: '' }); foodSel = id; }
  else if (b.dataset.fa === 'del') { const box = b.closest('[data-dish]'); ECO.dishes = ECO.dishes.filter(x => x.id !== box.dataset.dish); }
  else return;
  ecoChanged(true); ecoRender();
});
