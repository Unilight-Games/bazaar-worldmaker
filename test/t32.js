// v0.11.0: slaves as labour bought and sold, out of poverty, under the law each state chooses.
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 1536, height: 760 } });
  const errs = []; let bad = 0;
  const ok = (name, v, extra) => { if (!v) bad++; console.log((v ? 'ok   ' : 'FAIL ') + name + (extra != null ? ' | ' + extra : '')); };
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push('PAGEERR ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/fonts\.g|Failed to load resource/.test(m.text())) errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:8765/index.html'); await p.waitForSelector('.mapcard[data-id="gresland"]', { timeout: 60000 }); await p.click('.mapcard[data-id="gresland"] [data-act="open"]');
  await p.waitForFunction(() => MME.shell.cur && MME.shell.cur.rt && MME.shell.cur.rt.state().editable && MME.shell.cur.rt.state().econ, null, { timeout: 90000 });
  const settle = async () => { for (let n = 0, last = -1; n < 40; n++) { await p.waitForTimeout(2200); const v = await p.evaluate(() => { const e = MME.shell.cur.rt.test.econ(); return e ? e.ver : -1; }); if (v === last && v >= 0) return; last = v; } };
  const lab = () => p.evaluate(() => MME.shell.cur.rt.test.labor());
  const set = async f => { await p.evaluate(f); await settle(); return lab(); };
  const base = await p.evaluate(() => MME.shell.cur.rt.test.econ());
  const free = await lab(), sumP = L => L.rows.reduce((a, r) => a + r.people, 0);
  const off = await set(() => { const x = MME.shell.cur.rt.test, e = x.eco(); e.noSlave = 1; x.ecoSet(e); });
  ok('with no states every city trades freely, and slaves rise where cities are poor', !!free && free.tot.held > 0 && free.flows.length > 0, `${free.tot.held} held, ${free.tot.moved} sold away, ${free.flows.length} routes`);
  ok('switched off for the world, there are none', off === null);
  const P0 = Math.round(await p.evaluate(() => MME.shell.cur.rt.test.gdp().reduce((a, r) => a + r.people, 0)));
  ok('slaves count among the people of the city that holds them, and nobody is counted twice', Math.abs(sumP(free) - P0) <= free.rows.length && free.rows.some(r => r.bought > 0) && free.rows.some(r => r.out > 0), `${sumP(free)} of ${P0}`);
  const seller = free.rows.filter(r => r.out > 0), buyer = free.rows.filter(r => r.bought > 0), ph = r => r.inc / r.people;
  ok('the poor sell and the rich buy', seller.reduce((a, r) => a + ph(r), 0) / seller.length < buyer.reduce((a, r) => a + ph(r), 0) / buyer.length);
  const share = L => (L ? L.tot.held : 0) / sumP(L || free);
  const crowd = await set(() => { const x = MME.shell.cur.rt.test, e = x.eco(); e.noSlave = 0; e.tier = 'high'; x.ecoSet(e); });
  // v0.50.0: since v0.23.0 the crowding that makes free hands cheap is counted against the map's own scale of people (the owner
  // found too few slaves): a map of billions has cities of millions and they are not all crowded for it, so the share holds
  ok('a map of billions keeps about the share of slaves a map of millions has (crowding is counted against the map\'s own scale, v0.23.0)', share(crowd) > share(free) * 0.7 && share(crowd) < share(free) * 1.3, `${(100 * share(free)).toFixed(2)}% of people at the start, ${(100 * share(crowd)).toFixed(3)}% with two billion`);
  await p.selectOption('#tierSel', 'mid'); await settle();
  ok('the level of people is set on the map itself', await p.evaluate(() => MME.shell.cur.rt.test.eco().tier === 'mid' && document.getElementById('tierSel').value === 'mid' && document.getElementById('tierNum').hidden && [...document.getElementById('tierSel').options].map(o => o.value).join() === 'low,mid,high,own'));
  await p.selectOption('#tierSel', 'own'); await p.waitForTimeout(400);
  ok('a number of one\'s own opens a box on the map, holding what the map held', await p.evaluate(() => { const n = document.getElementById('tierNum'); return !n.hidden && document.activeElement === n && n.value === '300,000,000' && MME.shell.cur.rt.test.eco().tier === 'own'; }));
  await p.fill('#tierNum', '45 ล้าน'); await p.press('#tierNum', 'Enter'); await settle();
  ok('and the number written there is the people of the map', await p.evaluate(() => { const x = MME.shell.cur.rt.test, e = x.eco(), ppl = x.gdp().reduce((a, r) => a + r.people, 0); return e.tier === 'own' && e.total === 4.5e7 && Math.abs(ppl - 4.5e7) / 4.5e7 < 0.01 && document.getElementById('tierNum').value === '45,000,000'; }));
  await p.fill('#tierNum', 'abc'); await p.press('#tierNum', 'Enter'); await p.waitForTimeout(300);
  ok('what cannot be read is refused, and the old number comes back', await p.evaluate(() => MME.shell.cur.rt.test.eco().total === 4.5e7 && document.getElementById('tierNum').value === '45,000,000'));
  await p.selectOption('#tierSel', 'low'); await settle();
  await p.evaluate(() => { const x = MME.shell.cur.rt.test, e = x.eco(); e.tier = ''; e.total = 0; x.ecoSet(e); }); await settle();   // three million, held by the head from here on (as the list's old first choice left it)
  const mk = law => `(() => { const x = MME.shell.cur.rt.test, g = x.grid(), e = x.eco(); let cells = ''; for (let i = 0; i < g.N; i++) cells += i % g.COLS < g.COLS * ${law.split || 0.5} ? 'A' : 'B'; e.noSlave = 0; e.states = [{ id: 'A', name: 'รัฐเอ', color: '#d9534f', sys: 'cap', cur: '', rate: 1, rel: ${law.rel || '{}'}, slave: '${law.a}' }, { id: 'B', name: 'รัฐบี', color: '#4f8fd9', sys: 'cap', cur: '', rate: 1, rel: ${law.relB || '{}'}, slave: '${law.b}' }]; e.cells = cells; x.ecoSet(e); })()`;
  const stOf = async () => p.evaluate(() => Object.fromEntries(MME.shell.cur.rt.test.cities().map(c => [c.id, c.st])));
  const ff = await set(mk({ a: 'free', b: 'free' })); const st = await stOf(); const crossOf = L => L ? L.flows.filter(f => st[f.a] !== st[f.b]).reduce((a, f) => a + f.n, 0) : 0;
  const aa = await set(mk({ a: 'abol', b: 'abol' }));
  const af = await set(mk({ a: 'abol', b: 'free' }));
  // v0.50.0: on Gresland as it stands every sale falls inside state B (the buyers and their nearest sellers stand together), so
  // the border is moved between the biggest buyer and the middle of its sellers, to give a free trade something to carry across
  const cut = await p.evaluate(fl => { const x = MME.shell.cur.rt.test, g = x.grid(), col = Object.fromEntries(x.cities().map(c => [c.id, c.h % g.COLS])), by = {}; for (const f of fl) (by[f.b] = by[f.b] || []).push(f); const [j, fs] = Object.entries(by).sort((a, b) => b[1].reduce((s, f) => s + f.n, 0) - a[1].reduce((s, f) => s + f.n, 0))[0] || []; if (!j) return 0.5; const sc = fs.map(f => col[f.a]).sort((a, b) => a - b), mid = sc[Math.floor(sc.length / 2)]; return (col[j] + mid) / 2 / g.COLS; }, ff.flows);
  const ff2 = await set(mk({ a: 'free', b: 'free', split: cut.toFixed(4) })); const st2 = await stOf(), crossOf2 = L => L ? L.flows.filter(f => st2[f.a] !== st2[f.b]).reduce((a, f) => a + f.n, 0) : 0;
  const pp = await set(mk({ a: 'pat', b: 'pat', split: cut.toFixed(4) }));
  const rv = await set(mk({ a: 'free', b: 'free', rel: "{ B: 'rival' }", relB: "{ A: 'rival' }", split: cut.toFixed(4) }));
  ok('two states that abolished it have none', aa === null || aa.tot.held === 0);
  ok('a state that abolished it neither holds, buys nor sells while its neighbour trades freely', !!af && af.rows.filter(r => st[r.id] === 'A').every(r => !r.held && !r.out && !r.bought) && af.rows.some(r => st[r.id] === 'B' && r.held > 0));
  ok('patronage holds fewer than a free trade and deals only inside the state', !!pp && pp.tot.held > 0 && pp.tot.held < ff2.tot.held && crossOf2(pp) === 0 && crossOf2(ff2) > 0, `free ${ff2.tot.held} patronage ${pp.tot.held}; across the border ${crossOf2(ff2)} free, ${crossOf2(pp)} under patronage (border at ${(100 * cut).toFixed(1)}% of the width)`);
  ok('rivals do not deal in people', crossOf2(rv) === 0 && crossOf2(ff2) > 0);
  await set(mk({ a: 'free', b: 'free' }));   // back to the halves the pages below were written on
  const econ = await p.evaluate(() => MME.shell.cur.rt.test.econ());
  // since v0.15.0 a slave in the fields is a hand on the land, and the slaves a city holds put free hands out of work, so the law reaches the harvest; with the hands left out of the harvest it reaches nothing else of the goods
  // v0.50.0: since v0.48.0 every edit moves what the year keeps once (last year's prices, the classes of each people, 29yh), and the
  // slaves' income reaches the classes the next year reads; so the law reaches the goods by that much too. Measured on Gresland
  // with the fields' hands left out: the goods moved 0.3% to 0.5% between laws, as much as setting the same law twice moved them.
  // The check holds the law to within 1% of the goods, where before it was to the last digit
  ok('the law of slaves changes the year\'s trade in goods only through the hands on the land', (await p.evaluate(async () => { const x = MME.shell.cur.rt.test, wait = () => new Promise(r => setTimeout(r, 9000)); let e = x.eco(); e.tune = Object.assign({}, e.tune, { effGrain: 0, effHerd: 0, effFibre: 0, effDig: 0, effHerb: 0, effWild: 0 }); x.ecoSet(e); await wait(); const v1 = x.econ().goods; e = x.eco(); e.states.forEach(s => s.slave = 'abol'); x.ecoSet(e); await wait(); return Math.abs(x.econ().goods - v1) < 0.01 * v1; })), econ.goods.toFixed(2));
  // the pages
  await p.click('#modes button[data-mode="econ"]'); await p.click('#ecoTab button[data-t="states"]'); await p.waitForSelector('#ecobody select[data-f="sslave"]');
  await p.selectOption('#ecobody .eform[data-s="B"] select[data-f="sslave"]', 'free'); await settle();
  ok('each state\'s form has the three laws, and the choice is kept in the document', await p.evaluate(() => [...document.querySelectorAll('#ecobody .eform[data-s="A"] select[data-f="sslave"] option')].map(o => o.value).join() === 'abol,pat,free' && MME.shell.cur.rt.test.eco().states.find(s => s.id === 'B').slave === 'free'));
  await p.click('#ecoTab button[data-t="gdp"]'); await p.waitForSelector('#ecobody details[data-fold="gsl"]'); await p.click('#ecobody details[data-fold="gsl"] > summary');
  const txt = await p.textContent('#ecobody details[data-fold="gsl"]');
  ok('the GDP tab counts them, city by city, with the routes that sell most', /ทาสทั้งแผนที่/.test(txt) && /ทาสในเมือง/.test(txt) && /ราคาคนละ/.test(txt));
  await p.click('#modes button[data-mode="trade"]'); await p.waitForSelector('#tradebody [data-a="slaveshow"]'); await p.click('#tradebody [data-a="slaveshow"]'); await p.waitForTimeout(500);
  ok('the trade view draws the routes when asked', await p.evaluate(() => document.querySelector('#tradebody [data-a="slaveshow"]').getAttribute('aria-pressed') === 'true'));
  const spot = await p.evaluate(() => { const t = MME.shell.cur.rt.test, g = t.grid(), cs = new Set(t.cities().map(c => c.h)); for (let r = Math.floor(g.ROWS * 0.4); r < g.ROWS * 0.7; r++) for (let c = Math.floor(g.COLS * 0.6); c < g.COLS * 0.9; c++) { const i = r * g.COLS + c; if (!cs.has(i)) { const xy = t.hexXY(i), b = document.getElementById('map').getBoundingClientRect(); if (xy[0] > b.left + 30 && xy[0] < b.right - 30 && xy[1] > b.top + 30 && xy[1] < b.bottom - 30) return xy; } } return null; });
  await p.mouse.click(spot[0], spot[1]); await p.waitForTimeout(500); const card = await p.textContent('#tradebody');
  ok('a state\'s card says its law and what it bought and sold in people', /แรงงานทาส/.test(card) && /ค้าทาสเสรี/.test(card) && /ซื้อเข้า/.test(card));
  await p.screenshot({ path: '/tmp/t32.png' });
  console.log('errors', errs.length + bad, errs.slice(0, 4).join(' | '));
  await browser.close();
})().catch(e => { console.error('TEST FAILED', e.message.slice(0, 900)); process.exit(1); });
