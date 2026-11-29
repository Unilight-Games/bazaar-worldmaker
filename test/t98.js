// v0.27.4: a mixed town dies at the summed rates of its peoples (a harmonic mean of their lifespans); the undying no longer
// stretch the lives of the rest; each people's lifespan shows in the community's cards
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000 });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  const setKin = async l2 => { await T(l2 => { const t = MME.shell.cur.rt.test, d = t.eco(), g = t.grid(), m = {}; for (let i = 0; i < g.N; i++) m[i] = 'k1,k2';
    d.kin = [{ id: 'k1', name: 'มนุษย์', col: '#aa7733', life: 1 }, { id: 'k2', name: 'เอลฟ์', col: '#33aa77', life: l2 }]; d.kinc = {}; d.kinm = m; t.ecoSet(d); }, l2); await settle(); };
  await setKin(3);
  const id = await T(() => MME.shell.cur.rt.test.cityAll()[6].id);
  const mix = await T(id => MME.shell.cur.rt.test.kin(id), id); ok(Math.abs((mix.k1 || 0) - 0.5) < 0.01 && Math.abs((mix.k2 || 0) - 0.5) < 0.01, 'the town is half and half', JSON.stringify(mix));
  const L = await T(id => MME.shell.cur.rt.test.kinLife(id), id); ok(Math.abs(L - 1.5) < 0.01, 'men (x1) and elves (x3) half and half live x1.5, not x2', L);
  const H = await T(id => MME.shell.cur.rt.test.health().c.find(x => x.id === id), id);
  ok(H && H.life > 20, 'the town has a lifespan', H && H.life);
  await T(id => MME.shell.cur.rt.test.pickCity(id), id); await sl(800);
  const card = await T(() => { const a = document.getElementById('cfHealth'), b = document.getElementById('cfKin'); return [a ? a.textContent : '', b ? b.textContent : '']; });
  ok(/อายุขัยแต่ละเผ่า \(ปี\): มนุษย์ \d+ · เอลฟ์ \d+/.test(card[0]), 'the health card gives each people its own lifespan', card[0].slice(-80));
  const m = card[0].match(/มนุษย์ (\d+) · เอลฟ์ (\d+)/); ok(m && Math.abs(+m[2] / +m[1] - 3) < 0.1 && H.life > +m[1] && H.life < +m[2], 'elves live three times as long, the town between them', m && [m[1], m[2], H.life].join(' / '));
  ok(/อายุขัยของทั้งชุมชน \(ปี\): \d+/.test(card[1]), 'the community card gives them and the whole town', card[1].slice(-120));
  await setKin(100);
  const L2 = await T(id => MME.shell.cur.rt.test.kinLife(id), id); ok(Math.abs(L2 - 1) < 0.01, 'with half the town undying, the mortal half lives as men do (it was x1.5)', L2);
  await T(id => MME.shell.cur.rt.test.pickCity(id), id); await sl(800);
  const c2 = await T(() => document.getElementById('cfHealth').textContent); ok(/เอลฟ์ ไม่แก่ตาย/.test(c2), 'the undying show as such', c2.slice(-60));
  const D = await T(id => MME.shell.cur.rt.test.dyn(id), id); ok(!D || D.life > 0, 'the year still counts', D && D.life);
  // a main people for each community
  await setKin(3);
  await T(id => { const t = MME.shell.cur.rt.test, d = t.eco(); d.ckin = { [id]: 'm:k2' }; t.ecoSet(d); }, id); await settle();
  let mx = await T(id => MME.shell.cur.rt.test.kin(id), id); ok(Math.abs(mx.k2 - 0.65) < 0.01 && Math.abs(mx.k1 - 0.35) < 0.01, 'the owner makes elves the main people: they hold 65%, men the rest', JSON.stringify(mx));
  await T(id => MME.shell.cur.rt.test.pickCity(id), id); await sl(600);
  const opts = await T(() => { const s = document.querySelector('#cfKin select[data-ck]'); return s ? [s.value, s.querySelectorAll('optgroup').length, s.options.length] : null; });
  ok(opts && opts[0] === 'm:k2' && opts[1] === 2 && opts[2] === 6, 'the community form offers a main people or a single people', JSON.stringify(opts));
  // left to the map, the people painted on the town's own hex leads
  const hx = await T(id => MME.shell.cur.rt.test.cityAll().find(c => c.id === id).h, id);
  await T(([id, hx]) => { const t = MME.shell.cur.rt.test, d = t.eco(); d.ckin = {}; d.kinm[hx] = undefined; delete d.kinm[hx]; d.kinc = { k1: [hx] }; t.ecoSet(d); }, [id, hx]); await settle();
  mx = await T(id => MME.shell.cur.rt.test.kin(id), id); ok(mx.k1 >= 0.649 && mx.k2 > 0, 'with no choice the people of its own hex leads, the others stay as minorities', JSON.stringify(mx));
  const other = await T(([id, hx]) => { const t = MME.shell.cur.rt.test; const c = t.cityAll().find(c => c.id !== id && c.h !== hx); return c ? t.kin(c.id) : null; }, [id, hx]);
  ok(other && Math.abs(other.k1 - 0.5) < 0.01, 'a town on a hex painted half and half has no main people forced on it', JSON.stringify(other));
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
  await browser.close(); console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
