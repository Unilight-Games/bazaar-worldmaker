// sample pictures for v0.41–0.46: a town's pantry and diet, the food tab's groups, the wild beasts' head counts
const open = require('./_open');
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1100, testmap: process.env.KIND || 'mild' });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  await sl(6000);
  const id = await T(() => { const t = MME.shell.cur.rt.test; return t.cities().map(c => [c.id, (t.foodPan(c.id) || { have: [] }).have.length]).sort((a, b) => b[1] - a[1])[0][0]; });
  await p.click('#modes button[data-mode="city"]'); await sl(500);
  const pt = await T(id => { const t = MME.shell.cur.rt.test, c = t.cities().find(c => c.id === id), xy = t.hexCenter(c.h); return t.toScreen(xy[0], xy[1]); }, id);
  await p.mouse.click(pt[0], pt[1]); await sl(1500);
  await T(() => { const d = document.querySelector('details[data-fold="pantry"]'); if (d) d.open = true; let e = document.getElementById('cfFood'); while (e && e !== document.body) { e.style.maxHeight = 'none'; e.style.overflow = 'visible'; e = e.parentElement; } }); await sl(800);
  await p.locator('#cfFood').screenshot({ path: 'test/shots/foods-pantry.png' });
  // the food tab
  await T(() => { const b = document.querySelector('#modes button[data-mode="eco"]') || document.querySelector('#modes button[data-mode="econ"]'); if (b) b.click(); }); await sl(800);
  await T(() => { const b = document.querySelector('#ecoTab [data-t="food"]'); if (b) b.click(); }); await sl(1500);
  await T(() => { const d = document.querySelector('details[data-fold="fgrp0"]'); if (d) { d.open = true; d.scrollIntoView({ block: 'start' }); } }); await sl(800);
  await p.screenshot({ path: 'test/shots/foods-groups.png' });
  // the wild beasts
  await T(() => { const b = document.querySelector('#modes button[data-mode="info"]'); if (b) b.click(); }); await sl(600);
  await T(() => { const b = document.querySelector('#ifTool [data-t="animal"]'); if (b) b.click(); }); await sl(1500);
  await T(() => { const d = document.querySelector('details[data-wk="deer"], details.fk'); if (d) { d.open = true; d.dispatchEvent(new Event('toggle')); } }); await sl(1200);
  await T(() => { const d = document.querySelector('details[data-wk][open]'); if (d) d.scrollIntoView({ block: 'start' }); }); await sl(600);
  await p.screenshot({ path: 'test/shots/foods-wild.png' });
  console.log('town', id, 'errs', errs.length, errs.slice(0, 2));
  await browser.close();
})();
