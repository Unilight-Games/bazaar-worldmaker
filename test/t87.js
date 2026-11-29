// v0.24.0: wild animals by region at one press (the owner, 29 Nov 2026)
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000 });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const eco = () => T(() => MME.shell.cur.rt.test.eco().wild || {});
  ok(Object.keys(await eco()).length === 0, 'Gresland starts with no animals of our world');
  await p.click('#modes button[data-mode="info"]'); await sl(400); await p.click('#ifTool button[data-t="animal"]'); await sl(800);
  ok(await T(() => !!document.querySelector('#infobody [data-wa="auto"]')), 'the animal card has the button');
  await T(() => document.querySelector('#infobody [data-wa="auto"]').click()); await sl(2500);
  const w = await eco(), on = Object.entries(w).filter(([, o]) => o.use).map(([id]) => id);
  ok(on.length >= 8, 'kinds with ground to live on are turned on', on.join(','));
  ok(on.includes('deer') || on.includes('boar') || on.includes('fox'), 'the common beasts of the woods are among them');
  const note = await T(() => (document.querySelector('#infobody p.note') || {}).textContent || '');
  ok(/ใส่สัตว์ตามภูมิภาค \d+ ชนิด/.test(note), 'the card says which kinds came and which had no place', note.slice(0, 160));
  ok(await T(() => document.querySelectorAll('#wPal button[data-ws]').length) === on.length, 'and they are in the palette');
  // an edited kind is left alone
  await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(); d.wild = { ...(d.wild || {}), lion: { use: 1, name: 'สิงห์ของข้า', t: [-60, 60], p: [0, 9000], on: 'gfo' } }; t.ecoSet(d); }); await sl(1500);
  await T(() => document.querySelector('#infobody [data-wa="auto"]').click()); await sl(2500);
  const w2 = await eco(); ok(w2.lion && w2.lion.name === 'สิงห์ของข้า', 'a kind the owner edited stays as the owner left it');
  ok(!errs.length, 'no errors', errs.join(' | '));
  await browser.close(); console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
