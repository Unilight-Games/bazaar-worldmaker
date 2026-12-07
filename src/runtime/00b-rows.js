// ---------- the rows the rules read back (v0.47.0) ----------
// A cause row is [text, amount], as in ["ความอดอยาก", 0.012]. The text is for the reader, and a few rules find a row again by
// it: the granary lightens the famine row, the deaths of old age are left out of the extra deaths, a people that lives crowded
// feels the crowding row more. Until v0.46.2 those rules looked with patterns written in Thai. The English build puts the
// rows' text into English and leaves a pattern as it is, so on the English page no rule found its row, and the same map gave
// another world there (on the system test map: deaths up to 2.7 times the Thai page's, health 0 where it was 2.8).
// Now a row a rule reads back takes its text from here, and the rule asks for the same name: the two cannot part, whatever the
// language. tools/i18n.js stops the build on a pattern that holds Thai unless its line carries the mark i18n:re, and test
// t129 opens one map in both languages and wants the same numbers.
const ROW = {
  age: 'อายุขัยราว',                                              // the deaths of old age: this, a space, the years, "ปี"
  fam: 'ความอดอยาก', famEat: 'ความอดอยาก (กินคนตายจึงรอดมากขึ้น)',
  plague: 'โรคระบาด', kill: 'การฆ่าและพิธีกรรม', raid: 'การปล้นสะดม', wildRaid: 'ถูกชนเผ่าในป่าปล้น',
  crowdH: 'คนอยู่แออัด โรคติดต่อง่าย', diet: 'อาหารของคนทั่วไป', rawMeat: 'วิตามินจากเนื้อและเครื่องในดิบในแดนไร้ผัก',
  scurvyCold: 'ขาดผักผลไม้ในแดนหนาว (โรคลักปิดลักเปิด)', scurvy: 'ขาดผักผลไม้ (โรคลักปิดลักเปิด)', fuelH: 'เชื้อเพลิงไม่พอให้ความอบอุ่น',
};
const rowIs = (p, ...names) => names.includes(p[0]);
const rowFam = p => p[0] === ROW.fam || p[0] === ROW.famEat;
const rowAge = p => typeof p[0] === 'string' && p[0].startsWith(ROW.age + ' ');
