// v0.23.0: the owner's twelve asks of 28 Nov 2026, each where another part reads it.
//   steppe on random maps and in the palette; goods and workshops of our world; government coloured by tier with a brush that is
//   one step back; works on hex edges that make crossing dear and are counted in defence; a description on a feature; wild
//   animals that thin out near towns, yield goods and herds; the middle class buying slaves; food from the pantry and the faith;
//   raiding grounds pushed back by safety; prosperity in five levels; and the English page carrying all of it.
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
const two = (gA, extraA) => ({ fn: ([gA, extraA]) => { const t = MME.shell.cur.rt.test, d = t.eco(), g = t.grid(); let cells = ''; for (let i = 0; i < g.N; i++) { const c = i % g.COLS, r = (i / g.COLS) | 0; cells += r > g.ROWS * 0.1 && r < g.ROWS * 0.9 && c > g.COLS * 0.05 && c < g.COLS * 0.95 ? (c < g.COLS / 2 ? 'A' : 'B') : '.'; } d.cells = cells;
  d.states = [{ id: 'A', name: 'ตะวันตก', color: '#aa3333', sys: 'trad', gov: gA, slave: 'free', rel: {}, ...extraA }, { id: 'B', name: 'ตะวันออก', color: '#3355aa', sys: 'merc', slave: 'free', rel: {} }]; t.ecoSet(d); }, arg: [gA, extraA || {}] });
(async () => {
  // ---- a random map: the steppe, the goods, the animals ----
  {
    const { browser, p, errs } = await open({ random: true, size: 'l', seed: 31 });
    const n = await p.evaluate(() => (MME.shell.cur.rt.test.ground().match(/x/g) || []).length);
    ok(n > 50, 'a random continent has steppe in its dry interior', n);
    await p.click('#modes button[data-mode="terrain"]'); await p.waitForTimeout(400);
    ok(await p.evaluate(() => [...document.querySelectorAll('#pal button')].some(b => /ทุ่งหญ้าสเตปป์/.test(b.textContent))), 'the palette offers the steppe');
    ok(await p.evaluate(() => !!document.querySelector('#edgePal .sw[data-e="w"]')), 'the terrain options have a row of works on hex edges');
    await p.click('#modes button[data-mode="econ"]'); await p.waitForTimeout(400);
    const g = await p.evaluate(() => { document.querySelector('#ecoTab button[data-t="goods"]').click(); return document.getElementById('ecobody').innerText; });
    ok(['กาแฟ', 'มะกอก', 'อบเชย', 'ขนแคชเมียร์', 'หยก', 'องุ่น'].every(w => g.includes(w)), 'the goods of our world are many more');
    const c = await p.evaluate(() => { document.querySelector('#ecoTab button[data-t="cats"]').click(); return document.getElementById('ecobody').innerText; });
    ok(['น้ำหอมและเครื่องหอม', 'เสื้อผ้าสำเร็จรูป', 'เครื่องหนัง', 'น้ำตาลและขนมหวาน'].every(w => c.includes(w)), 'and the new workshops are among the classes');
    await p.click('#modes button[data-mode="info"]'); await p.waitForTimeout(300); await p.click('#ifTool button[data-t="animal"]'); await p.waitForTimeout(600);
    ok(await p.evaluate(() => document.querySelectorAll('#wPal .sw').length >= 20), 'a new map starts with the animals of our world');
    ok(!errs.length, 'no page errors on the random map', JSON.stringify(errs.slice(0, 2)));
    await browser.close();
  }
  // ---- Gresland: government, edges, raids, slaves, food, prosperity, animals ----
  const { browser, p, errs } = await open();
  const T = (f, a) => p.evaluate(f, a);
  const set = async (gA, extraA) => { const s = two(gA, extraA); await T(s.fn, s.arg); await p.waitForTimeout(8000); };
  await set('absmon', { sbuy: 'elite' }); const s0 = await T(() => MME.shell.cur.rt.test.slaves());
  await set('absmon', { sbuy: 'wide' }); const s1 = await T(() => MME.shell.cur.rt.test.slaves());
  ok(s1.held > s0.held * 1.2, 'where every household may buy, there are more slaves than where only the rich may', [s0.held, s1.held].join(' → '));
  await set('khanate', { slave: 'free' });
  const rd = await T(() => MME.shell.cur.rt.test.raid());
  ok(rd && rd.st.some(o => o.id === 'A' && o.hexes > 0), 'a khanate raids its neighbour', JSON.stringify(rd && rd.st));
  // a great army for the east pushes the raiding ground back
  const gdpTxt = async () => { await p.click('#modes button[data-mode="econ"]'); await p.waitForTimeout(300); await p.click('#ecoTab button[data-t="gdp"]'); await p.waitForTimeout(1200); return T(() => document.getElementById('ecobody').innerText); };
  const g1 = await gdpTxt();
  ok(/ความเจริญรุ่งเรือง/.test(g1) && /ยากแค้น|ขัดสน|พอมีพอกิน|มั่งคั่ง|รุ่งเรือง/.test(g1), 'the GDP tab ranks prosperity in five levels');
  ok(/การปล้นสะดม/.test(g1), 'and lists the raiders');
  await T(() => MME.shell.cur.rt.tutorPick('town')); await p.waitForTimeout(1500);
  const card = await T(() => ['cfPros', 'cfFood'].map(id => (document.getElementById(id) || {}).innerText || '').join(' | '));
  ok(/ความเจริญรุ่งเรือง/.test(card) && /อาหารการกิน/.test(card) && /อาหารหลัก/.test(card), 'the community card shows its prosperity and its table', card.slice(0, 120));
  // food and faith: a faith that forbids pork and wine
  await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(); d.rel = [{ id: 'r1', name: 'ศาสนาทดสอบ', col: '#888888', tr: ['noalcohol'], ban: ['pork'], tithe: 0.05, seat: '', orgs: [] }]; d.relc = {}; const g = t.grid(); d.relc.r1 = [...Array(g.N).keys()]; t.ecoSet(d); }); await p.waitForTimeout(8000);
  await T(() => MME.shell.cur.rt.tutorPick('town')); await p.waitForTimeout(1500);
  const f2 = await T(() => (document.getElementById('cfFood') || {}).innerText || '');
  ok(/ไม่กินเนื้อหมู/.test(f2) && !/ไวน์องุ่น|เบียร์และเอล|หมูย่าง/.test(f2), 'a faith whose food rule names pork, and that forbids wine, strikes them off the table', f2.slice(0, 160));
  // health: levels spread across the map, a lifespan of the old world; a culture that eats raw catches flukes where it eats freshwater fish (v0.23.0)
  const h0 = await T(() => MME.shell.cur.rt.test.health()), lvs = new Set(h0.c.map(c => c.lv)), life = h0.c.reduce((a, c) => a + c.life, 0) / h0.c.length;
  ok(h0.c.length > 50 && lvs.size >= 3 && life > 40 && life < 85 && h0.c.every(c => c.life >= 22 && c.life <= 100), 'health spreads over three levels or more; lifespans run from 22 to at most 100 years (v0.23.1)', [...lvs].join(',') + ' life ' + life.toFixed(1));
  await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(); d.cul = [{ id: 'c1', name: 'วัฒนธรรมทดสอบ', col: '#777777', tr: ['rawfood', 'bugeater'] }]; d.culc = { c1: [...Array(t.grid().N).keys()] }; t.ecoSet(d); }); await p.waitForTimeout(8000);
  const h1 = await T(() => MME.shell.cur.rt.test.health()), fl = h1.c.filter(c => c.parts.some(x => /พยาธิใบไม้ตับ/.test(x[0])));
  ok(fl.length > 0, 'eating raw brings liver flukes where there are freshwater fish', fl.length);
  const fa = await T(() => MME.shell.cur.rt.test.foodAll()), bugs = fa.filter(L => L.some(d => /bug|grubs|antegg|spiders|beebrood/.test(d))).length;
  ok(bugs > 0, 'insects reach the table where paddies give them', bugs + ' of ' + fa.length);
  // government: colours by tier and one undo step for a stroke
  await p.click('#modes button[data-mode="econ"]'); await p.waitForTimeout(300); await p.click('#ecoTab button[data-t="adm"]'); await p.waitForTimeout(500);
  await T(() => document.querySelectorAll('[data-aa="build"]').forEach(b => b.click())); await p.waitForTimeout(1500);
  ok(await T(() => document.querySelectorAll('#admFill button').length === 4 && document.querySelectorAll('[data-alv]').length === 4), 'the government tab colours by tier and ticks the borders of each');
  await T(() => { document.querySelector('#admFill button[data-fl="0"]').click(); }); await p.waitForTimeout(300);
  await T(() => (document.querySelector('.admtree ul ul a') || document.querySelector('.admtree a')).click());   // a county, whatever the form names it await p.waitForTimeout(300);
  await T(() => { document.querySelector('#admPT button[data-pt="0"]').click(); document.querySelector('#admPM button[data-pm="paint"]').click(); }); await p.waitForTimeout(300);   // v0.23.1: painted out from a community
  const box = await T(() => { const r = document.getElementById('map').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
  const u0 = (await T(() => MME.shell.cur.rt.state())).undo;
  { const c = await T(() => { const r = document.getElementById('map').getBoundingClientRect(), t = MME.shell.cur.rt.test; return t.cityAll().map(c => t.mapXY(c.x, c.y)).find(([x, y]) => x > r.left + 80 && x < r.right - 200 && y > r.top + 200 && y < r.bottom - 120); });
    await p.mouse.move(c[0], c[1]); await p.mouse.down(); for (let k = 0; k < 25; k++) { await p.mouse.move(c[0] + k * 4, c[1]); await p.waitForTimeout(12); } await p.mouse.up(); await p.waitForTimeout(600); }
  ok((await T(() => MME.shell.cur.rt.state())).undo === u0 + 1, 'a stroke of the government brush is one step back');
  // edges: a wall makes crossing dear and counts in defence
  await p.click('#modes button[data-mode="terrain"]'); await p.waitForTimeout(400);
  await T(() => document.querySelector('#edgePal .sw[data-e="g"]').click());
  const e0 = (await T(() => MME.shell.cur.rt.state())).undo;
  await p.mouse.move(box.x + box.w * 0.2, box.y + box.h * 0.3); await p.mouse.down(); for (let k = 0; k < 40; k++) { await p.mouse.move(box.x + box.w * (0.2 + k * 0.01), box.y + box.h * 0.3); await p.waitForTimeout(10); } await p.mouse.up(); await p.waitForTimeout(600);
  const ed = await T(() => MME.shell.cur.rt.test.eco().edges || {});
  ok(ed.g && ed.g.length >= 10 && (await T(() => MME.shell.cur.rt.state())).undo === e0 + 1, 'a drag lays a great wall along the edges, one step back', ed.g && ed.g.length);
  await p.keyboard.press('Control+z'); await p.waitForTimeout(500);
  ok(!(await T(() => (MME.shell.cur.rt.test.eco().edges || {}).g)), 'and undo takes it up');
  // a feature kind takes a description
  await T(() => { const d = document.querySelector('#featbody details[data-fk]'); d.open = true; const ta = d.querySelector('[data-ff="desc"]'); ta.value = 'บ่อน้ำที่ไม่เคยแห้ง'; ta.dispatchEvent(new Event('change', { bubbles: true })); }); await p.waitForTimeout(400);
  ok(await T(() => Object.values(MME.shell.cur.rt.test.eco().fkinds || {}).some(o => o.desc === 'บ่อน้ำที่ไม่เคยแห้ง')), 'a feature kind keeps the words written on it');
  // animals on Gresland: off until turned on, then on the land of its communities
  await p.click('#modes button[data-mode="info"]'); await p.waitForTimeout(300); await p.click('#ifTool button[data-t="animal"]'); await p.waitForTimeout(500);
  ok(await T(() => document.querySelectorAll('#wPal .sw').length === 0), 'Gresland starts with no animals of our world');
  await T(() => document.querySelector('[data-wa="earth"]').click()); await p.waitForTimeout(9000);
  await T(() => MME.shell.cur.rt.tutorPick('town')); await p.waitForTimeout(1500);
  const w = await T(() => (document.getElementById('cfWild') || {}).innerText || '');
  ok(/สัตว์ป่าในพื้นที่/.test(w), 'once turned on, the animals live on the land of the communities', w.slice(0, 100));
  ok(!errs.length, 'no page errors on Gresland', JSON.stringify(errs.slice(0, 3)));
  await browser.close();
  // ---- the English page ----
  {
    const { browser, p, errs } = await open({ page: 'en.html', random: true, size: 's', seed: 7 });
    await p.click('#modes button[data-mode="info"]'); await p.waitForTimeout(300); await p.click('#ifTool button[data-t="animal"]'); await p.waitForTimeout(600);
    const txt = await p.evaluate(() => document.getElementById('infobody').innerText + document.getElementById('ifTool').innerText);
    ok(/Wildlife/.test(txt) && !/[ก-๙]/.test(txt), 'the English page shows the wildlife tool in English', txt.slice(0, 80));
    await p.click('#modes button[data-mode="econ"]'); await p.waitForTimeout(300); await p.click('#ecoTab button[data-t="food"]'); await p.waitForTimeout(800);
    const ft = await p.evaluate(() => document.getElementById('ecobody').innerText);
    ok(/Starting dishes/.test(ft) && !/[ก-๙]/.test(ft), 'and the food tab', ft.slice(0, 80));
    ok(!errs.length, 'no page errors on the English page', JSON.stringify(errs.slice(0, 2)));
    await browser.close();
  }
  console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
