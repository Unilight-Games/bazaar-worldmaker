// shared: open Gresland (or a new random map) in a test browser and give back the page
const { chromium } = require('playwright');
module.exports = async function open(opts = {}) {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: opts.w || 1536, height: opts.h || 900 } });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/' + (opts.page || 'index.html'));
  if (opts.random) {
    await p.waitForSelector('#newBtn'); await p.evaluate(() => { const v = document.getElementById('brVeil'); if (v) v.hidden = true; });
    await p.click('#newBtn'); await p.waitForTimeout(400);
    await p.evaluate(o => { const r = document.getElementById('nmSize-' + (o.size || 's')); if (r) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); }
      const s = document.getElementById('nmSeed'); s.value = o.seed || 12; s.dispatchEvent(new Event('input')); document.getElementById('nmTitle').value = o.title || 'ทดสอบ';
      for (const [k, v] of [['nmLand', o.land], ['nmKm', o.km]]) { const e = document.getElementById(k); if (e && v != null) { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); } } }, opts);
    await p.waitForTimeout(500); await p.evaluate(() => document.getElementById('nmCreate').click());
  } else {
    await p.waitForSelector('.mapcard[data-id="gresland"]', { timeout: 60000 }); await p.click('.mapcard[data-id="gresland"] [data-act="open"]');
  }
  await p.waitForFunction(() => MME.shell.cur && MME.shell.cur.rt && MME.shell.cur.rt.state().editable && MME.shell.cur.rt.state().econ, null, { timeout: 120000 });
  await p.waitForTimeout(2500);
  return { browser, ctx, p, errs };
};
