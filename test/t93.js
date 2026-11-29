// v0.26.2: the system test map (แผนที่ทดสอบระบบ): imported from its file, every tab drawn, every figure in range, every
// system present, and thirty years run with the peoples, the schools and the communities' own works all moving
const open = require('./_open'), fs = require('fs');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { chromium } = require('playwright');
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await (await browser.newContext({ viewport: { width: 1600, height: 1000 } })).newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  await p.goto('http://localhost:8765/index.html'); await p.waitForSelector('#newBtn', { timeout: 60000 });
  const file = fs.readFileSync(process.env.TESTMAP || 'test/shots/testmap.mapmaker.json', 'utf8');
  const id = await T(async f => { const v = document.getElementById('brVeil'); if (v) v.hidden = true; const m = await MME.store.importMap(JSON.parse(f), false); await MME.shell.openMap(m.id); return m.id; }, file);
  await p.waitForFunction(() => MME.shell.cur && MME.shell.cur.rt && MME.shell.cur.rt.state().editable && MME.shell.cur.rt.state().econ, null, { timeout: 180000 }); await sl(9000);
  const t = 'MME.shell.cur.rt.test';
  const eco = await T(() => MME.shell.cur.rt.test.eco());
  ok(eco.states.length === 5 && eco.states.some(s => s.sys === 'anar'), 'five states, one lawless', eco.states.map(s => s.gov).join(','));
  ok(eco.cul.length === 3 && eco.rel.length === 2 && eco.kin.length === 5, 'three cultures, two faiths, five peoples');
  ok(eco.kin.some(k => k.life === 100) && eco.kin.some(k => k.diet === 'folk') && eco.kin.some(k => k.nomix.length), 'an undying people, an eating one, a pair that cannot breed');
  ok(Object.keys(eco.edu || {}).length >= 5 && eco.orgs.length === 3 && Object.keys(eco.lock || {}).length === 2, 'schools, organisations and locks', JSON.stringify([Object.keys(eco.edu || {}).length, eco.orgs.length]));
  const nf = Object.values(eco.feat || {}).reduce((a, v) => a + (Array.isArray(v) ? v.length : 1), 0); ok(nf >= 30, 'features of the ground', nf);
  ok(await T(() => MME.shell.cur.rt.test.admCount() >= 8), 'units of government', await T(() => MME.shell.cur.rt.test.admCount()));
  ok(await T(() => MME.shell.cur.rt.test.events().length === 5), 'five events in the years');
  ok(await T(() => ['A', 'B', 'C', 'D'].map(s => MME.shell.cur.rt.test.lead(s).m).join() === 'partition,pr,custom,strongest'), 'four ways of choosing a ruler, one the owner\'s own');
  ok(await T(() => MME.shell.cur.rt.test.roadCount() >= 40), 'roads and a railway', await T(() => MME.shell.cur.rt.test.roadCount()));
  // every figure of every community in range, none missing
  const W = await T(() => MME.shell.cur.rt.test.wire()), bad = W.filter(r => ['well', 'stab', 'hs', 'u', 'sf', 'lit', 'pros'].some(k => !(r[k] >= 0 && r[k] <= 100)) || !(r.life > 0) || !(r.b > 0) || !(r.d > 0) || !Number.isFinite(r.inc));
  ok(W.length === 44 && !bad.length, 'every figure of all 44 communities is in range', bad.slice(0, 3).map(r => r.id).join(','));
  const mixed = await T(ids => ids.filter(id => Object.keys(MME.shell.cur.rt.test.kin(id)).length > 1).length, W.map(r => r.id)); ok(mixed >= 3, 'towns on the seams hold several peoples', mixed);
  const caps = W.filter(r => r.lit > 50).length; ok(caps >= 1, 'towns with schools read past the old ceiling', caps);
  // every tab of the economy drawn without an error
  await p.click('#modes button[data-mode="econ"]'); await sl(400);
  const tabs = await T(() => [...document.querySelectorAll('#ecoTab button[data-t]')].map(b => b.dataset.t));
  for (const k of tabs) { await p.click(`#ecoTab button[data-t="${k}"]`); await sl(900); }
  ok(tabs.length >= 12 && !errs.length, 'every economy tab draws: ' + tabs.join(' '), errs.slice(0, 2).join(' | '));
  // every map mode
  await T(() => { document.querySelector('#mapModes [data-mmopen]') && !document.querySelector('#mapModes .mmpop') && document.querySelector('#mapModes [data-mmopen]').click(); }); await sl(200); const all = await T(() => [...document.querySelectorAll('#mapModes [data-mm]')].map(b => b.dataset.mm)), mms = all.filter(k => !/^x:/.test(k)), xs = all.filter(k => /^x:/.test(k)); await p.click('#modes button[data-mode="view"]').catch(() => {});
  for (const k of all) { await T(() => { document.querySelector('#mapModes [data-mmopen]') && !document.querySelector('#mapModes .mmpop') && document.querySelector('#mapModes [data-mmopen]').click(); }); await sl(150); await T(k => document.querySelector(`#mapModes [data-mm="${k}"]`).click(), k); await sl(350); }
  ok(!errs.length, 'every map mode and figure wash: ' + mms.length + ' + ' + xs.length, errs.slice(0, 2).join(' | '));
  await T(() => { document.querySelector('#mapModes [data-mmopen]') && !document.querySelector('#mapModes .mmpop') && document.querySelector('#mapModes [data-mmopen]').click(); }); await sl(150); await T(() => document.querySelector('#mapModes [data-mm="kin"]').click()); await sl(800); await p.screenshot({ path: 'test/shots/t93-kin.png' });
  // a community's card and its peek
  await T(id => MME.shell.cur.rt.test.pickCity(id), W[2].id); await sl(1500);
  ok(await T(() => ['cfKin', 'cfEdu', 'cfGrow'].every(k => { const b = document.getElementById(k); return b && !b.hidden; })), 'the community form shows peoples, schools and its own works');
  // thirty years
  const y0 = (await T(() => MME.shell.cur.rt.test.tl())).from; await T(y => MME.shell.cur.rt.test.tlGo(y), y0 + 30);
  for (let k = 0; k < 500; k++) { await sl(800); const r = await T(() => MME.shell.cur.rt.test.tl()); if (!r.run && r.cur === y0 + 30) break; }
  const D = await T(() => MME.shell.cur.rt.test.dynCar()), W2 = await T(() => MME.shell.cur.rt.test.wire());
  ok(D && Object.keys(D.kin || {}).length > 30, 'the years carry the peoples', D && Object.keys(D.kin || {}).length);
  ok(Object.values(D.bt || {}).flat().length + Object.keys(D.pj || {}).length > 10, 'communities built their own works', JSON.stringify([...new Set(Object.values(D.bt || {}).flat())]));
  ok(Object.keys(D.qd || {}).length > 5 && Object.keys(D.lt || {}).length >= 1, 'bought goods for a better life; reading carried to the state\'s reach');
  ok(D.kn && Object.values(D.kn).some(v => v > 0), 'the states learnt', JSON.stringify(D.kn));
  ok(Object.values(D.rh || {}).flat().length >= 4, 'rulers changed over thirty years', JSON.stringify(Object.fromEntries(Object.entries(D.rh || {}).map(([k, v]) => [k, v.length]))));
  const bad2 = W2.filter(r => ['well', 'stab', 'hs', 'u', 'sf', 'lit', 'pros'].some(k => !(r[k] >= 0 && r[k] <= 100)) || !(r.life > 0) || !Number.isFinite(r.inc));
  ok(!bad2.length, 'after thirty years every figure is still in range', bad2.slice(0, 3).map(r => r.id).join(','));
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
  await browser.close(); console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
