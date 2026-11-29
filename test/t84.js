// v0.24.0: organisation cards fold (the owner, 29 Nov 2026: they took too much room)
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000 });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  await p.click('#modes button[data-mode="econ"]'); await sl(300); await p.click('#ecoTab button[data-t="orgs"]'); await sl(600);
  for (let i = 0; i < 3; i++) { await T(() => document.querySelector('#ecobody [data-a="onew"]').click()); await sl(700); }
  let st = await T(() => [...document.querySelectorAll('#ecobody details.orgfold')].map(d => d.open));
  ok(st.length === 3, 'three organisations, each a card that folds', JSON.stringify(st));
  await T(() => document.querySelector('#ecobody [data-a="foldall"][data-v="0"]').click()); await sl(500);
  st = await T(() => [...document.querySelectorAll('#ecobody details.orgfold')].map(d => d.open));
  ok(st.every(x => !x), 'fold all closes every card', JSON.stringify(st));
  const h1 = await T(() => document.getElementById('ecobody').scrollHeight);
  await T(() => { const d = document.querySelector('#ecobody details.orgfold'); d.open = true; }); await sl(300);
  await T(() => document.querySelector('#ecobody [data-a="onew"]').click()); await sl(700);
  st = await T(() => [...document.querySelectorAll('#ecobody details.orgfold')].map(d => d.open));
  ok(st[0] && !st[1] && !st[2] && st[3], 'an opened card stays open when the list is drawn again, and a new one opens', JSON.stringify(st));
  await T(() => document.querySelector('#ecobody [data-a="foldall"][data-v="1"]').click()); await sl(500);
  const h2 = await T(() => document.getElementById('ecobody').scrollHeight);
  ok(h2 > h1 * 2, 'folded the list is far shorter', JSON.stringify({ h1, h2 }));
  ok(await T(() => /สำนักงานใหญ่|ยังไม่ตั้ง/.test(document.querySelector('#ecobody details.orgfold summary').textContent)), 'the folded line still says where it stands');
  ok(!errs.length, 'no errors', errs.join(' | '));
  await browser.close(); console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
