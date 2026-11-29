// v0.27.6: every brush shows its reach; [ and ] change the brush in hand
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000 });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const reach = () => T(() => MME.shell.cur.rt.test.reach ? null : null);
  const R = () => T(() => { const t = MME.shell.cur.rt.test; return t.brushReach ? t.brushReach() : null; });
  const at = await T(() => { const t = MME.shell.cur.rt.test, c = t.cityAll()[8]; return t.cityXY(c.id); });
  const hover = async () => { await p.mouse.move(at[0] + 3, at[1] + 2); await sl(150); await p.mouse.move(at[0], at[1]); await sl(300); };
  // the peoples
  await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(); d.kin = [{ id: 'k1', name: 'หนึ่ง', col: '#aa7733' }]; t.ecoSet(d); }); await sl(6000);
  await p.click('#modes button[data-mode="econ"]'); await sl(300); await p.click('#ecoTab button[data-t="kin"]'); await sl(700);
  await T(() => { const d = document.querySelector('#ecobody details[data-kid="k1"]'); d.open = true; d.querySelector('[data-kl="pick"]').click(); }); await sl(400);
  await hover(); let r = await R(); ok(r && r.n === 2 && r.cells >= 5 && r.tint === '170,119,51', 'the peoples brush shows its reach in the people\'s colour', JSON.stringify(r));
  await p.keyboard.press('BracketRight'); await sl(500); await hover(); r = await R(); ok(r && r.n === 3, '] makes the peoples brush larger', JSON.stringify(r));
  ok(await T(() => document.querySelector('#kinBrush [aria-pressed="true"]').textContent.includes('19')), 'and its card follows');
  // the special features
  await p.click('#modes button[data-mode="terrain"]'); await sl(500); await T(() => document.querySelector('#featPal .sw[data-f="a"]').click()); await sl(300);
  await hover(); r = await R(); ok(r && r.n === 3 && r.tint === '79,154,138' && r.cells <= r.all, 'the features brush shows its reach in the feature\'s colour, where it may lie', JSON.stringify(r));
  await p.keyboard.press('BracketLeft'); await p.keyboard.press('BracketLeft'); await sl(400); await hover(); r = await R(); ok(r && r.n === 1, '[ makes it smaller', JSON.stringify(r));
  // the climate brush keeps its own
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
  await browser.close(); console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
