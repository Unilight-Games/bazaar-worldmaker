// v0.29.0 pictures: herds leaving the cold, the warmth of fed towns in the snow, the movement of people, the wild peoples, the race card
const open = require('./_open');
(async () => {
  const { browser, p, errs } = await open({ w: 1536, h: 860, testmap: true });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms), out = n => p.screenshot({ path: '/tmp/w29-' + n + '.png' });
  await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(), g = t.grid(), kc = [], wl = [];
    for (let i = 0; i < g.N; i++) { kc.push(i); const x = i % g.COLS, y = Math.floor(i / g.COLS); if (x < g.COLS * 0.32 && y < g.ROWS * 0.45 && (x * 7 + y * 3) % 2 === 0) wl.push(i); }
    d.kin = [{ id: 'k1', name: 'มนุษย์เกรส', col: '#c08a3e', cope: ['hearth', 'migr'] }, { id: 'k2', name: 'ชาวป่าหนาว', col: '#5f8f5a', cope: ['fur', 'burrow'], wild: { d: 2, danger: 4 } }];
    d.kinc = { k1: kc }; d.kinm = {}; d.kinw = { k2: wl }; t.ecoSet(d); });
  await sl(9000);
  // divide the year so there are seasons to pick
  await p.click('#modes button[data-mode="climate"]'); await sl(500); await T(() => { const d = document.querySelector('#clseasbox details'); if (d) d.open = true; const b = document.querySelector('#clseasbox [data-sa="split"]'); if (b) b.click(); }); await sl(5000);
  await p.click('#modes button[data-mode="view"]'); await sl(800);
  // the coldest season
  const S = await T(() => MME.shell.cur.rt.test.surf().seasons); let best = null, bn = -1;
  for (const [id] of S) { await T(id => { let n = 0; while (MME.shell.cur.rt.test.surf().seas !== id && n++ < 9) document.getElementById('seasonBtn').click(); }, id); await sl(1500); const n = await T(() => MME.shell.cur.rt.test.warmth().herdsNow); if (n > bn) { bn = n; best = id; } }
  await T(id => { let n = 0; while (MME.shell.cur.rt.test.surf().seas !== id && n++ < 9) document.getElementById('seasonBtn').click(); }, best); await sl(2500);
  await p.mouse.move(5, 400); await out('1-herds-whole');
  // zoom on the middle of the land for the herds
  const c0 = await T(() => { const t = MME.shell.cur.rt.test, L = t.warmth().towns.filter(x => x.ratio >= 0.85 && x.cw > 0.15); return L.length ? L[0].id : t.cityAll()[0].id; });
  let xy = await T(id => MME.shell.cur.rt.test.cityXY(id), c0);
  if (xy) { await p.mouse.move(xy[0], xy[1]); for (let k = 0; k < 6; k++) { await p.mouse.wheel(0, -300); await sl(250); } await sl(1500); await p.mouse.move(5, 400); await sl(800); await out('2-herds-near'); }
  // snow on, the warm rings
  await T(() => { const b = document.getElementById('surfBtn'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); }); await sl(3000); await out('3-snow-warmth');
  await T(() => { const b = document.getElementById('surfBtn'); if (b && b.getAttribute('aria-pressed') === 'true') b.click(); }); await sl(800);
  // the movement of people
  await p.click('#mapModes [data-mmopen]'); await sl(300); await p.click('#mapModes [data-mm="move"]'); await sl(2500); await out('4-moves');
  await p.click('#zout'); await sl(300); await p.click('#zout'); await sl(300); await p.click('#zout'); await sl(1500); await out('5-moves-whole');
  // the community card
  await T(id => MME.shell.cur.rt.test.pickCity(id), c0); await sl(1500); await T(() => { const e = document.getElementById('cfMove'); if (e) { const d = e.closest('details'); if (d) d.open = true; e.scrollIntoView({ block: 'center' }); } }); await sl(800); await out('6-card');
  // the peoples tab: the wild ones and the race card
  await p.click('#mapModes [data-mmopen]'); await sl(300); await p.click('#mapModes [data-mm=""]'); await sl(500);
  await p.click('#modes button[data-mode="econ"]'); await sl(600); await p.click('#ecoTab [data-t="kin"]'); await sl(1500);
  await T(() => { const d = document.querySelector('details[data-kid="k2"]'); if (d) d.open = true; }); await sl(800);
  await p.click('#zout'); await sl(300); await p.click('#zout'); await sl(1200);
  await T(() => { const e = document.querySelector('details[data-kid="k2"] [data-kcope]'); if (e) e.scrollIntoView({ block: 'center' }); }); await sl(600); await out('7-kin');
  console.log('herds now', bn, 'errors', errs.length, errs.slice(0, 3).join(' | '));
  await browser.close();
})().catch(e => { console.error('FAILED', e.message.slice(0, 600)); process.exit(1); });
