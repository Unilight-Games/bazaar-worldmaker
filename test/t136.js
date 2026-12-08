// v0.48.0: the bucket in every brush (the owner, 7 Dec 2026: pour it and the touching hexes of one kind become the kind in hand).
// Here, on the harsh test map, through the page's own buttons and a real press on the map:
//   - every row of brush sizes has the bucket (ground, climate, states, culture, peoples, government, zones, animals);
//   - poured with the ground, the states, a culture, a people and the climate brush, it changes exactly the touching hexes of
//     the kind pressed, leaves the hexes beside them as they were, and a press with a drag pours once;
//   - one undo takes the whole pour back;
//   - the English page names it.
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  let { browser, p, errs } = await open({ testmap: true, w: 1536, h: 900 });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms), t = 'MME.shell.cur.rt.test';
  const settle = async () => { let last = -1, same = 0; for (let k = 0; k < 400 && same < 6; k++) { await sl(400); const v = await T(() => MME.shell.cur.rt.test.econ().ver); if (v === last) same++; else { same = 0; last = v; } } };
  await settle();
  const layer = k => T(k => MME.shell.cur.rt.test.layerOf(k), k);
  const tool = o => T(o => MME.shell.cur.rt.test.tool(o), o);
  // a hex to press: of the kind asked, its region neither a single hex nor most of the map, and its centre on the map's canvas
  const pickHex = (want, sep) => T(([want, sep]) => {
    const x = MME.shell.cur.rt.test, g = x.grid(), r = document.getElementById('map').getBoundingClientRect();
    const L = x.layerOf(want.layer), val = i => sep ? L.split(sep)[i] : L[i], ground = x.layerOf('ground');
    const tried = new Set();
    for (let k = 0; k < 4000; k++) {
      const i = Math.floor((k * 7919 + 13) % g.N); if (tried.has(i)) continue; tried.add(i);
      if (want.land && /[SLi]/.test(ground[i])) continue; if (want.not != null && val(i) === want.not) continue;
      const [sx, sy] = x.toScreen(...x.hexC(i)); if (sx < r.left + 20 || sx > r.right - 20 || sy < r.top + 20 || sy > r.bottom - 20) continue;
      const e = document.elementFromPoint(sx, sy); if (!e || e.tagName !== 'CANVAS') continue;
      const reg = x.fillOf(i); if (reg.length < 3 || reg.length > (want.max || 1500)) continue;
      return { h: i, sx, sy, reg, was: val(i) };
    }
    return null;
  }, [want, sep || null]);
  const pour = async P => { await p.mouse.move(P.sx, P.sy); await p.mouse.down(); await p.mouse.move(P.sx + 60, P.sy + 40, { steps: 6 }); await p.mouse.up(); await sl(500); };
  const check = async (name, key, sep, want, P, before) => {
    const after = await layer(key), A = sep ? after.split(sep) : after, B = sep ? before.split(sep) : before;
    const inReg = P.reg.filter(i => A[i] === want).length, S = new Set(P.reg);
    let outside = 0; for (let i = 0; i < A.length; i++) if (!S.has(i) && A[i] !== B[i]) outside++;
    ok(inReg === P.reg.length, `${name}: every hex of the region is now the kind in hand`, inReg + ' of ' + P.reg.length);
    ok(outside === 0, `${name}: nothing outside the region changed, the drag after the press included`, outside + ' hexes');
  };
  // ---- the rows
  await p.click('#modes button[data-mode="terrain"]'); await sl(300);
  ok(await p.isVisible('#bsize button[data-n="9"]'), 'the ground brush has the bucket');
  await p.click('#modes button[data-mode="climate"]'); await sl(300); await tool({ cl: 'up', layer: 'p' }); await T(() => { const b = document.querySelector('#clTool button[data-t="up"]'); if (b) b.click(); });
  ok(await T(() => !!document.querySelector('#clBrush button[data-n="9"]')), 'the climate brush has the bucket');
  await p.click('#modes button[data-mode="econ"]'); await sl(400);
  const tabs = { states: '#ecoBrush', cul: '#belBrush', rel: '#belBrush', kin: '#kinBrush', adm: '#admBn' };
  for (const [tb, sel] of Object.entries(tabs)) { await p.click(`#ecoTab button[data-t="${tb}"]`); await sl(400); if (tb === 'states') await tool({ ecoPaint: (await T(() => MME.shell.cur.rt.test.eco().states[0].id)) }); await T(() => MME.shell.cur.rt.test.tool({})); await sl(200);
    ok(await T(s => !!document.querySelector(s + ' [data-n="9"], ' + s + ' [data-bn="9"]'), sel), `the ${tb} tab's brush has the bucket`); }
  await p.click('#modes button[data-mode="info"]'); await sl(300);
  for (const [ip, sel] of [['zone', '#szBn'], ['animal', '#wBn']]) { await tool({ ip }); await sl(400); ok(await T(s => !!document.querySelector(s + ' [data-bn="9"]'), sel), `the ${ip} brush has the bucket`); }
  // ---- the ground
  await p.click('#modes button[data-mode="terrain"]'); await sl(300);
  await p.click('#bsize button[data-n="9"]');
  let P = await pickHex({ layer: 'ground', land: true });
  const code = P.was === 'd' ? 'g' : 'd'; await tool({ b: code }); P.reg = await T(h => MME.shell.cur.rt.test.fillOf(h), P.h);
  const g0 = await layer('ground');
  await pour(P); await check('ground', 'ground', null, code, P, g0);
  await p.keyboard.press('Control+z'); await sl(600);
  ok((await layer('ground')) === g0, 'ground: one undo takes the whole pour back');
  await p.click('#bsize button[data-n="2"]');
  // ---- the states
  await p.click('#modes button[data-mode="econ"]'); await sl(300); await p.click('#ecoTab button[data-t="states"]'); await sl(400);
  const sid = await T(() => MME.shell.cur.rt.test.eco().states[1].id); await tool({ ecoPaint: sid }); await T(() => MME.shell.cur.rt.test.tool({})); await sl(200);
  await p.click('#ecoBrush button[data-n="9"]'); await sl(200);
  P = await pickHex({ layer: 'states', not: sid });
  const s0 = await layer('states'); await pour(P); await check('states', 'states', null, sid, P, s0);
  await settle();
  // ---- a culture
  await p.click('#ecoTab button[data-t="cul"]'); await sl(400);
  const cul = await T(() => (MME.shell.cur.rt.test.bel().cul[0] || {}).id);
  if (cul) {
    await tool({ bel: cul }); await T(() => MME.shell.cur.rt.test.tool({})); await p.click('#ecoTab button[data-t="cul"]'); await sl(400);
    await p.click('#belBrush [data-n="9"]'); await sl(300); await tool({ bel: cul });
    P = await pickHex({ layer: 'cul', land: true, not: cul, max: 40000 }, '|');
    const c0 = await layer('cul'); await pour(P); await check('culture', 'cul', '|', cul, P, c0);
  } else ok(false, 'the test map has a culture to pour');
  await settle();
  // ---- a people
  await p.click('#ecoTab button[data-t="kin"]'); await sl(400);
  const kin = await T(() => (MME.shell.cur.rt.test.eco().kin[0] || {}).id);
  if (kin) {
    await p.click('#kinBrush [data-n="9"]'); await sl(300); await tool({ kin });
    P = await pickHex({ layer: 'kin', land: true, not: kin, max: 40000 }, '|');
    const k0 = await layer('kin'); await pour(P); await check('peoples', 'kin', '|', kin, P, k0);
  } else ok(false, 'the test map has a people to pour');
  await settle();
  // ---- the climate: the band of the layer in view, raised by one step
  await p.click('#modes button[data-mode="climate"]'); await sl(400);
  await T(() => { const b = document.querySelector('#clLayer button[data-k="p"], #clLayer [data-l="p"]'); if (b) b.click(); }); await tool({ cl: 'up', layer: 'p' });
  await T(() => { const b = document.querySelector('#clTool button[data-t="up"]'); if (b) b.click(); }); await tool({ layer: 'p' });
  await p.click('#clBrush button[data-n="9"]'); await sl(300);
  P = await pickHex({ layer: 'ground', land: true });
  P.reg = await T(h => MME.shell.cur.rt.test.fillOf(h), P.h);
  const cp0 = JSON.parse(await layer('clp')); await pour(P); const cp1 = JSON.parse(await layer('clp'));
  const raised = P.reg.filter(i => cp1[i] != null && cp1[i] !== cp0[i]).length, other = Object.keys(cp1).filter(k => !P.reg.includes(+k) && cp1[k] !== cp0[k]).length;
  ok(raised === P.reg.length && other === 0, 'climate: the rain of the band poured on is raised, every hex of it and none beside', raised + ' of ' + P.reg.length + ', ' + other + ' outside');
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
  await browser.close();
  // ---- English
  ({ browser, p, errs } = await open({ testmap: true, page: 'en.html', w: 1536, h: 900 }));
  await p.click('#modes button[data-mode="terrain"]'); await sl(300);
  ok((await p.textContent('#bsize button[data-n="9"]')).trim() === 'Bucket', 'the English page calls it Bucket');
  await browser.close();
  console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error('TEST FAILED', e.message); process.exit(1); });
