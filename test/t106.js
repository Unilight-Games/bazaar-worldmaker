// v0.31.3: in the season shown, no ship sails on a frozen river, lake or coast
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  // on the system test map (the owner: always the test map); its trade does not cross ice in an ordinary winter, so the test makes
  // one season a hard one, thirty degrees colder, to freeze the southern waters its boats use
  const { browser, p, errs } = await open({ w: 1536, h: 860, testmap: true });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  await sl(5000);
  await p.click('#modes button[data-mode="climate"]'); await sl(500); await T(() => { const d = document.querySelector('#clseasbox details'); if (d) d.open = true; const b = document.querySelector('#clseasbox [data-sa="split"]'); if (b) b.click(); }); await sl(4000);
  await p.click('#modes button[data-mode="view"]'); await sl(800);
  await T(() => { const b = document.querySelector('#fxSeg [data-m="ships"]'); if (b) b.click(); }); await sl(800);
  const all = await T(() => MME.shell.cur.rt.test.fxIce());
  ok(all && all.wet > 10 && all.frozen === 0, 'with the whole year shown, the boats sail and no water counts as frozen', JSON.stringify(all));
  { const S0 = await T(() => MME.shell.cur.rt.test.surf().seasons); await T(id => MME.shell.cur.rt.test.seasDt(id, -30), S0[0][0]); await sl(6000); }
  const S = await T(() => MME.shell.cur.rt.test.surf().seasons); let best = null;
  for (const [id] of S) { await T(id => { let n = 0; while (MME.shell.cur.rt.test.surf().seas !== id && n++ < 9) document.getElementById('seasonBtn').click(); }, id); await sl(800); const r = await T(() => MME.shell.cur.rt.test.fxIce()); if (!best || r.frozen > best.frozen) best = r; }
  ok(best.frozen > 20, 'the coldest season freezes rivers and lakes', JSON.stringify(best));
  ok(best.linesOnIce > 0 && best.onIce > 0, 'and some boats\' ways cross that ice, so the picture leaves them out there', JSON.stringify(best));
  // the picture: the frozen season, zoomed on the frozen north
  await T(id => { let n = 0; while (MME.shell.cur.rt.test.surf().seas !== id && n++ < 9) document.getElementById('seasonBtn').click(); }, best.seas); await sl(1500);
  const xy = await T(() => { const t = MME.shell.cur.rt.test; const c = t.cityAll().sort((a, b) => (b.people || 0) - (a.people || 0))[1]; return t.cityXY(c.id); });
  if (xy) { await p.mouse.move(xy[0], xy[1]); for (let k = 0; k < 4; k++) { await p.mouse.wheel(0, -300); await sl(250); } } await p.mouse.move(5, 400); await sl(2500);
  await p.screenshot({ path: '/tmp/w313-winter.png' });
  await T(() => { let n = 0; while (MME.shell.cur.rt.test.surf().seas !== '' && n++ < 9) document.getElementById('seasonBtn').click(); }); await sl(2500);
  await p.screenshot({ path: '/tmp/w313-year.png' });
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
  await browser.close(); console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
