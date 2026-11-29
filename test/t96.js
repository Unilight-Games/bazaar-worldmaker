// v0.27.2: the map modes as one small button with a list; several peoples painted into one hex
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000 });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3000); };
  // the button
  await p.click('#modes button[data-mode="view"]'); await sl(300);
  const r0 = await T(() => { const b = document.getElementById('mapModes').getBoundingClientRect(); return [b.width, b.height]; });
  ok(r0[0] < 260 && r0[1] < 60, 'closed, the map modes take a small corner', JSON.stringify(r0));
  await p.click('#mapModes [data-mmopen]'); await sl(250);
  const g = await T(() => [...document.querySelectorAll('#mapModes .mmgt')].map(x => x.textContent));
  ok(g.length === 4 && await T(() => document.querySelectorAll('#mapModes .mmpop [data-mm]').length >= 20), 'open, it lists the modes in four groups', g.join(' / '));
  await p.click('#mapModes [data-mm="x:lit"]'); await sl(500);
  ok(await T(() => !document.querySelector('#mapModes .mmpop') && MME.shell.cur.rt.test.view() === 'x:lit' && !!document.querySelector('#mapModes .mmleg')), 'picking one closes it and shows the key');
  await p.click('#mapModes [data-mmopen]'); await sl(200); await p.mouse.click(400, 500); await sl(200);
  ok(await T(() => !document.querySelector('#mapModes .mmpop')), 'a click elsewhere closes it');
  await p.keyboard.press('KeyL'); await sl(200); ok(await T(() => MME.shell.cur.rt.test.view() !== 'x:lit'), 'L still steps through the modes');
  await p.screenshot({ path: 'test/shots/t96-closed.png' }); await p.click('#mapModes [data-mmopen]'); await sl(250); await p.screenshot({ path: 'test/shots/t96-open.png' }); await p.click('#mapModes [data-mmopen]');
  // several peoples in one hex
  await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(), g = t.grid(), all = []; for (let i = 0; i < g.N; i++) all.push(i); d.kin = [{ id: 'k1', name: 'หนึ่ง', col: '#aa7733' }, { id: 'k2', name: 'สอง', col: '#33aa77' }]; d.kinc = { k1: all }; t.ecoSet(d); }); await settle();
  const c = await T(() => MME.shell.cur.rt.test.cityAll()[4]); const cid = c.id;
  await p.click('#modes button[data-mode="econ"]'); await sl(300); await p.click('#ecoTab button[data-t="kin"]'); await sl(700);
  await T(() => { const d = document.querySelector('#ecobody details[data-kid="k2"]'); d.open = true; d.querySelector('[data-kl="pick"]').click(); }); await sl(500);
  await T(() => document.querySelector('#kinPm [data-pm="add"]').click()); await sl(400);
  ok(await T(() => document.querySelector('#kinPm [data-pm="add"]').getAttribute('aria-pressed') === 'true'), 'the brush can add a people in');
  await T(() => document.querySelector('#kinBrush [data-n="1"]').click()); await sl(300);
  const at = await T(id => MME.shell.cur.rt.test.cityXY(id), cid);
  const paint = async () => { await p.mouse.move(at[0], at[1]); await p.mouse.down(); await sl(80); await p.mouse.up(); await sl(900); };
  await paint(); let e = await T(() => MME.shell.cur.rt.test.eco()); let mx = Object.values(e.kinm || {});
  ok(mx.some(v => v === 'k1,k2'), 'painting the second people in makes a hex of both', JSON.stringify(e.kinm));
  await paint(); e = await T(() => MME.shell.cur.rt.test.eco()); mx = Object.values(e.kinm || {}); ok(mx.some(v => v === 'k1,k2,k2'), 'painting again gives it a larger share', JSON.stringify(e.kinm));
  const m = await T(id => MME.shell.cur.rt.test.kin(id), cid); ok(m.k1 > 0 && m.k2 > 0, 'the town there holds both peoples', JSON.stringify(m));
  await T(() => { const t = MME.shell.cur.rt.test; t.ecoSet(t.eco()); }); await settle(); e = await T(() => MME.shell.cur.rt.test.eco()); ok(Object.values(e.kinm || {}).some(v => v === 'k1,k2,k2'), 'and the mix is kept when saved and loaded');
  await T(() => document.querySelector('#kinPm [data-pm="sub"]').click()); await sl(300); await paint(); e = await T(() => MME.shell.cur.rt.test.eco());
  ok(!Object.keys(e.kinm || {}).length && e.kinc.k1.length > 1000, 'taking the people out leaves the first one alone in the hex', JSON.stringify(e.kinm));
  await p.keyboard.press('Control+z'); await sl(800); e = await T(() => MME.shell.cur.rt.test.eco()); ok(Object.values(e.kinm || {}).some(v => v === 'k1,k2,k2'), 'undo brings the mix back');
  await p.screenshot({ path: 'test/shots/t96-mix.png' });
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
  await browser.close(); console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
