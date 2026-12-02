// v0.35.1 (the owner, 2 Dec 2026): the level words on the cards read naturally, no word is used twice across the figures, and
// prosperity, which reads the whole life of a place, uses no word of money or of hunger
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000, testmap: true });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  await sl(6000);
  const W = await T(() => MME.shell.cur.rt.test.tierWords());
  ok(JSON.stringify(W.pros) === JSON.stringify(['ตกต่ำ', 'อับเฉา', 'กลางเกณฑ์', 'เฟื่องฟู', 'รุ่งโรจน์']), 'prosperity has its five new words', W.pros.join(' '));
  ok(!W.pros.some(w => /ขัดสน|อดอยาก|ยากแค้น|ยากจน|มั่งคั่ง|รวย|หิว/.test(w)), 'none of them is a word of money or hunger', '');
  ok(JSON.stringify(W.hlv) === JSON.stringify(W.stat.health), 'the health chips and the health figure use the same words', W.hlv.join(' '));
  ok(JSON.stringify(W.dun) === JSON.stringify(W.stat.unrest), 'the unrest chips and the unrest figure use the same words', W.dun.join(' '));
  const all = [], seen = new Map();
  for (const [k, a] of Object.entries(W.stat)) if (k !== 'health' && k !== 'unrest') a.forEach(w => all.push([k, w]));
  W.stat.health.forEach(w => all.push(['health', w])); W.stat.unrest.forEach(w => all.push(['unrest', w])); W.pros.forEach(w => all.push(['pros', w])); W.fac.forEach(w => all.push(['fac', w]));
  for (const [k, w] of all) { if (!seen.has(w)) seen.set(w, []); seen.get(w).push(k); }
  const twice = [...seen].filter(([w, a]) => a.length > 1);
  ok(!twice.length, 'no level word is used twice across the figures', JSON.stringify(twice));
  const stems = ['มั่นคง', 'ปลอดภัย', 'ควบคุม', 'อ่านออก', 'ถูก', 'พร้อม', 'ถนัด'], heavy = stems.filter(s => all.filter(([k, w]) => w.includes(s)).length > 1);
  ok(!heavy.length, 'no stem runs through two levels', heavy.join(' '));
  const po = all.filter(([k, w]) => /^พอ/.test(w)); ok(po.length <= 1, 'at most one middle level begins with the same word for enough', po.map(x => x[1]).join(' '));
  for (const [k, a] of Object.entries(W.stat)) ok(new Set(a).size === a.length, k + ': its levels are all different', a.join(' '));
  const id = (await T(() => MME.shell.cur.rt.test.cities()))[0].id;
  const pr = await T(id => MME.shell.cur.rt.test.profile(id), id);
  ok(!/ คน(ไม่รู้หนังสือ|ตัวอักษร|พ่อค้า|อ่านประกาศ|การศึกษา|หนังสือ|เมืองปราชญ์)/.test(pr), 'the profile does not put a literacy level after the word for people', pr.slice(0, 120));
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
  await browser.close();
  console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
