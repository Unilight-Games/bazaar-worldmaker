// ---------- twenty more marks of a culture's identity (v0.23.2) ----------
// The owner asked (29 Nov 2026) for twenty more choices for a culture's identity. Each works through the levers the marks
// already have: fx on the community (people, well-being, middle class, workshops, arms, books, visitors, holiness, reach,
// stability), need on what its people buy of a class of goods, HBEL on its health (29zk), fav on the dishes it likes best
// (29zf: a dish with one of these ingredients comes to its table half as often again), and open for trade with other cultures.
// The marks and their numbers are Claude's, for the owner to change.
Object.assign(CULT, {
  teahouse: { name: 'ร้านน้ำชา', why: 'ดื่มชาและกาแฟเป็นกิจวัตร ใช้สมุนไพรและเครื่องเทศมากขึ้น 15% ความเป็นอยู่ +0.5 ดึงนักท่องเที่ยว เมนูชา กาแฟ และโกโก้ขึ้นโต๊ะบ่อย', fx: { well: 0.5, att: 0.03 }, need: { herbs: 1.15 }, fav: ['tea', 'coffee', 'cocoa'] },
  dairy: { name: 'วัฒนธรรมนมเนย', why: 'กินนม เนย และนมม้าทุกมื้อ ต้องการเนื้อนมมากขึ้น 10% และปศุสัตว์มากขึ้น 10% เมนูนมเนยขึ้นโต๊ะบ่อย', need: { protein: 1.1, livestock: 1.1 }, fav: ['milk', 'butter', 'mare'] },
  fishfolk: { name: 'ชาวประมง', why: 'จับปลาเป็นอาชีพหลัก ต้องการเรือมากขึ้น 10% ความเป็นอยู่ +0.5 เมนูปลา กุ้ง หอย และสาหร่ายขึ้นโต๊ะบ่อย', fx: { well: 0.5 }, need: { ships: 1.1 }, fav: ['fish', 'fwfish', 'shellfish', 'seaweed'] },
  hunter: { name: 'นักล่าสัตว์', why: 'เก็บเกี่ยวได้ไกลขึ้นหนึ่งช่อง ทำอาวุธได้มากขึ้น 5% ใช้เส้นใยและหนังมากขึ้น 10% เมนูเนื้อสัตว์ป่าขึ้นโต๊ะบ่อย', fx: { reach: 1, arms: 1.05 }, need: { cloth: 1.1 }, fav: ['venison'] },
  gardener: { name: 'ชาวสวน', why: 'ปลูกผักผลไม้รอบบ้าน ความเป็นอยู่ +0.5 สุขภาพ +2 เมนูผัก ถั่ว และผลไม้ขึ้นโต๊ะบ่อย', fx: { well: 0.5 }, fav: ['veg', 'fruit', 'citrus', 'beans'] },
  weaver: { name: 'ช่างทอผ้า', why: 'ใช้เส้นใยมากขึ้น 20% งานช่างเพิ่ม 5% ชนชั้นกลางเพิ่ม 1%', fx: { ind: 1.05, mid: 0.01 }, need: { cloth: 1.2 } },
  smith: { name: 'ช่างตีเหล็ก', why: 'ใช้แร่มากขึ้น 15% และเชื้อเพลิงมากขึ้น 10% ทำอาวุธได้มากขึ้น 10% งานช่างเพิ่ม 5%', fx: { arms: 1.1, ind: 1.05 }, need: { ore: 1.15, fuel: 1.1 } },
  monument: { name: 'สร้างอนุสรณ์ยิ่งใหญ่', why: 'ใช้หินมากขึ้น 25% และวัสดุก่อสร้างมากขึ้น 20% ดึงนักท่องเที่ยวมาก ศักดิ์สิทธิ์ขึ้นเล็กน้อย', fx: { att: 0.08, holy: 0.2 }, need: { stone: 1.25, build: 1.2 } },
  poet: { name: 'กวีและนักร้อง', why: 'ดึงนักท่องเที่ยว ผลิตตำราเพิ่มเล็กน้อย ความเป็นอยู่ +0.5', fx: { att: 0.06, books: 0.1, well: 0.5 } },
  clan: { name: 'ระบบตระกูล', why: 'ตระกูลใหญ่ดูแลกันเอง เสถียรภาพ +2 ความเป็นอยู่ +0.5 ชนชั้นกลางลด 1%', fx: { stab: 2, well: 0.5, mid: -0.01 } },
  cleanly: { name: 'รักความสะอาด', why: 'กวาดบ้านและล้างมือเป็นนิสัย ใช้สบู่มากขึ้น 20% สุขภาพ +3', need: { soap: 1.2 } },
  midwife: { name: 'หมอตำแย', why: 'แม่และเด็กรอดมากขึ้น คนมากขึ้น 3% สุขภาพ +2', fx: { pop: 1.03 } },
  bigfamily: { name: 'ครอบครัวใหญ่', why: 'ลูกหลานมาก คนมากขึ้น 8% ใช้ธัญพืชมากขึ้น 5% ความเป็นอยู่ −0.5', fx: { pop: 1.08, well: -0.5 }, need: { grain: 1.05 } },
  smallfam: { name: 'ครอบครัวเล็ก', why: 'ลูกน้อยแต่เลี้ยงดี คนน้อยลง 6% ความเป็นอยู่ +1 ชนชั้นกลางเพิ่ม 2%', fx: { pop: 0.94, well: 1, mid: 0.02 } },
  gambler: { name: 'ชอบการพนัน', why: 'บ่อนและสนามแข่งดึงนักท่องเที่ยว ความเป็นอยู่ −0.5 เสถียรภาพ −1', fx: { att: 0.06, well: -0.5, stab: -1 } },
  caravan: { name: 'ชาวคาราวาน', why: 'ค้ากับต่างวัฒนธรรมไม่เสียค่าขนเพิ่ม ชนชั้นกลางเพิ่ม 2% ต้องการปศุสัตว์ใช้งานมากขึ้น 10%', fx: { mid: 0.02 }, need: { livestock: 1.1 }, open: 1 },
  highland: { name: 'ชาวเขา', why: 'อยู่บนที่สูงและพึ่งตัวเอง เสถียรภาพ +1 สุขภาพ +1 ใช้เชื้อเพลิงมากขึ้น 10%', fx: { stab: 1 }, need: { fuel: 1.1 } },
  finery: { name: 'แต่งกายประณีต', why: 'ใช้เสื้อผ้า เครื่องประดับ และน้ำหอมมากขึ้น 20% ชนชั้นกลางเพิ่ม 2% ดึงนักท่องเที่ยว', fx: { mid: 0.02, att: 0.03 }, need: { clothing: 1.2, jewelry: 1.2, perfume: 1.2 } },
  preserve: { name: 'ถนอมอาหาร', why: 'หมัก ดอง ตากแห้ง และรมควัน ใช้เกลือมากขึ้น 15% และอาหารแปรรูปมากขึ้น 15% เมนูของหมักดองขึ้นโต๊ะบ่อย', need: { salt: 1.15, food: 1.15 }, fav: ['pickle'] },
  drinkers: { name: 'ดื่มเก่ง', why: 'งานฉลองไม่ขาดเหล้า ใช้สุราและเครื่องดื่มหมักมากขึ้น 30% ความเป็นอยู่ +0.5 เสถียรภาพ −0.5 เมนูเครื่องดื่มมึนเมาขึ้นโต๊ะบ่อย', fx: { well: 0.5, stab: -0.5 }, need: { drink: 1.3 }, fav: ['*alc'] },
});
Object.assign(HBEL, { gardener: 2, cleanly: 3, midwife: 2, highland: 1 });
