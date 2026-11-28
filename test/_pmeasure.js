const { chromium } = require('playwright');
(async () => { for (const url of ['http://localhost:8765/index.html']) {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await (await browser.newContext({ viewport: { width: 1536, height: 900 } })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(url); await p.waitForSelector('.mapcard[data-id="gresland"]', { timeout: 60000 }); await p.click('.mapcard[data-id="gresland"] [data-act="open"]');
  await p.waitForFunction(() => MME.shell.cur && MME.shell.cur.rt && MME.shell.cur.rt.state().editable && MME.shell.cur.rt.state().econ, null, { timeout: 120000 }); await p.waitForTimeout(3000);
  const r = await p.evaluate(() => { const t = MME.shell.cur.rt.test, e = t.econ(), g = t.gdp(); const pr = {}; for (const c of t.cities()) { const m = t.market(c.id); if (!m) continue; for (const [cat, v] of Object.entries(m.price)) { (pr[cat] || (pr[cat] = [])).push(v); } }
    const q = a => { a.sort((x, y) => x - y); return [a[0], a[a.length >> 1], a[Math.floor(a.length * 0.95)], a[a.length - 1]].map(x => +x.toFixed(2)).join('/'); };
    const short = g.reduce((a, r) => a + (r.met != null ? 0 : 0), 0);
    return { ms: e.ms, flows: e.flows, gflows: e.gflows, val: Math.round(e.val), gdp: Math.round(g.reduce((a, r) => a + r.gdp, 0)), well: +(g.reduce((a, r) => a + r.well * r.people, 0) / g.reduce((a, r) => a + r.people, 0)).toFixed(1), shortCities: t.cities().reduce((a, c) => a + c.short, 0), grain: q(pr.grain || []), protein: q(pr.protein || []), cloth: q(pr.cloth || []), luxury: q(pr.luxury || []), tools: q(pr.tools || []) }; });
  console.log(url.includes('8770') ? 'BEFORE' : 'AFTER ', JSON.stringify(r), errs.slice(0, 2)); await browser.close(); } })();
