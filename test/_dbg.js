const fs = require('fs'); const { chromium } = require('playwright');
(async () => { const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const p = await (await browser.newContext({ viewport: { width: 1500, height: 900 } })).newPage(); const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms); const ce = new Map(); p.on('console', m => { if (m.type() === 'error') { const k = m.text().slice(0, 300); ce.set(k, (ce.get(k) || 0) + 1); } });
  await p.goto('http://localhost:8765/index.html'); await p.waitForSelector('#newBtn');
  await T(async f => { const m = await MME.store.importMap(JSON.parse(f), false); await MME.shell.openMap(m.id); }, fs.readFileSync('test/shots/testmap.mapmaker.json', 'utf8'));
  await p.waitForFunction(() => MME.shell.cur && MME.shell.cur.rt && MME.shell.cur.rt.state().econ, null, { timeout: 180000 }); await sl(8000);
  for (const y of [1012]) { await T(y => MME.shell.cur.rt.test.tlGo(y), y); for (let k = 0; k < 200; k++) { await sl(500); const r = await T(() => MME.shell.cur.rt.test.tl()); if (!r.run && r.cur === y) break; }
    const D = await T(() => MME.shell.cur.rt.test.dynCar()); const pj = Object.entries(D.pj || {}).slice(0, 3); console.log(y, JSON.stringify(pj), 'bt', JSON.stringify(D.bt), 'qd', Object.keys(D.qd || {}).length, 'lt', Object.keys(D.lt || {}).length, 'ipc', Object.keys(D.ipc || {}).length); }
  console.log([...ce].slice(0, 6)); await browser.close(); })();
