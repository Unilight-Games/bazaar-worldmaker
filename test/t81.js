// v0.23.1: the owner's three asks of 28 Nov 2026: a brush size for the wild animals; the units of government painted as a
// state's land is painted; buttons on the map to look at the units
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000 });
  const T = (f, a) => p.evaluate(f, a), t = () => 'MME.shell.cur.rt.test';
  const mm = () => T(() => MME.shell.cur.rt.test.mm()), st = () => T(() => MME.shell.cur.rt.state());
  const box = await T(() => { const r = document.getElementById('map').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
  const drag = async (x0, x1, y, right) => { await p.mouse.move(box.x + box.w * x0, box.y + box.h * y); await p.mouse.down({ button: right ? 'right' : 'left' }); for (let k = 0; k <= 20; k++) { await p.mouse.move(box.x + box.w * (x0 + (x1 - x0) * k / 20), box.y + box.h * y); await p.waitForTimeout(10); } await p.mouse.up({ button: right ? 'right' : 'left' }); await p.waitForTimeout(500); };
  // ---- 1. the wild animals' brush has its size in sight ----
  await p.click('#modes button[data-mode="info"]'); await p.waitForTimeout(300); await p.click('#ifTool button[data-t="animal"]'); await p.waitForTimeout(400);
  await T(() => document.querySelector('[data-wa="earth"]').click()); await p.waitForTimeout(800);
  await T(() => document.querySelector('#wPal .sw[data-ws="deer"]').click()); await p.waitForTimeout(300);
  ok(await T(() => document.querySelectorAll('#wBn button').length === 5 && !!document.querySelector('#wBn button.bkt')), 'the animals card shows four brush sizes and the bucket');   // v0.48.0 added the bucket to every brush
  await T(() => document.querySelector('#wBn button[data-bn="4"]').click()); await p.waitForTimeout(200);
  ok((await mm()).bsize === 4 && await T(() => document.querySelector('#wBn button[data-bn="4"]').getAttribute('aria-pressed') === 'true'), 'picking 37 hexes takes, and the button says so');
  await p.mouse.move(box.x + box.w * 0.5, box.y + box.h * 0.5); await p.waitForTimeout(200);
  let r = await T(() => MME.shell.cur.rt.test.reach()); ok(r && r.n === 4 && r.all === 37, 'the reach under the pointer shows the 37 hexes the brush will paint', JSON.stringify(r));
  const w0 = await T(() => (MME.shell.cur.rt.test.eco().wadd || {}).deer || []);
  await drag(0.45, 0.45, 0.5); const w1 = await T(() => (MME.shell.cur.rt.test.eco().wadd || {}).deer || []);
  ok(w1.length - w0.length >= 30, 'one press paints the whole brush of range', w1.length - w0.length);
  await p.keyboard.press('BracketLeft'); await p.waitForTimeout(200);
  ok((await mm()).bsize === 3 && await T(() => document.querySelector('#wBn button[data-bn="3"]').getAttribute('aria-pressed') === 'true'), '[ makes the brush smaller and the card follows');
  await T(() => document.querySelector('#wTool button[data-wt="pin"]').click()); await p.waitForTimeout(200);
  ok(await T(() => !document.getElementById('wBn')), 'the pin tool needs no size');
  await p.click('#ifTool button[data-t="zone"]'); await p.waitForTimeout(300);
  ok(await T(() => document.querySelectorAll('#szBn button').length === 5 && !!document.querySelector('#szBn button.bkt')), 'the special zones card shows the sizes too');
  // ---- 2. government painted as a state's land is ----
  await T(() => { const t = MME.shell.cur.rt.test, d = t.eco(), g = t.grid(); let cells = ''; for (let i = 0; i < g.N; i++) { const c = i % g.COLS, r = (i / g.COLS) | 0; cells += r > g.ROWS * 0.1 && r < g.ROWS * 0.9 && c > g.COLS * 0.05 && c < g.COLS * 0.95 ? (c < g.COLS / 2 ? 'A' : 'B') : '.'; } d.cells = cells;
    d.states = [{ id: 'A', name: 'ตะวันตก', color: '#aa3333', sys: 'merc', gov: 'absmon', rel: {} }, { id: 'B', name: 'ตะวันออก', color: '#3355aa', sys: 'merc', gov: 'elective', rel: {} }]; d.adm = []; d.admc = {}; t.ecoSet(d); });
  await p.waitForTimeout(3000);
  await p.click('#modes button[data-mode="econ"]'); await p.waitForTimeout(300); await p.click('#ecoTab button[data-t="adm"]'); await p.waitForTimeout(600);
  ok(await T(() => !document.getElementById('admPaintRow').hidden && document.querySelectorAll('#admPT button').length === 4), 'the government tab has a row to paint with, a tier to pick');
  ok(await T(() => !document.getElementById('admBrush')), 'the old switch for the brush is gone');
  // the owner's ruling the same night: a unit is painted out from a community
  ok(await T(() => document.querySelectorAll('#admPM button').length === 3), 'the row has no paint, paint from a community, and erase');
  const cities = await T(() => MME.shell.cur.rt.test.cityAll().filter(c => c.st === 'A'));
  const scr = async c => T(([x, y]) => MME.shell.cur.rt.test.mapXY(x, y), [c.x, c.y]);
  // two communities of the west, far enough apart, with land between them
  // v0.46.1: both must lie on the map itself, not under a card that floats over it (the second one used to fall under the
  // side card, so the drag from it never reached the map: the old failure of this test)
  const onMap = async c => { const [x, y] = await T(([x, y]) => MME.shell.cur.rt.test.mapXY(x, y), [c.x, c.y]); return T(([x, y]) => { const e = document.elementFromPoint(x, y); const ok1 = e && e.tagName === 'CANVAS'; const e2 = document.elementFromPoint(x - 50, y), e3 = document.elementFromPoint(x + 70, y), e4 = document.elementFromPoint(x, y - 80), e5 = document.elementFromPoint(x, y + 60); return !!ok1 && [e2, e3, e4, e5].every(q => q && q.tagName === 'CANVAS'); }, [x, y]); };
  cities.sort((a, b) => a.x - b.x); let ca = null; for (const c of cities.slice(Math.floor(cities.length * 0.3)).concat(cities)) if (await onMap(c)) { ca = c; break; }
  let cb = null; for (const c of cities) { const d = Math.hypot(c.x - ca.x, c.y - ca.y); if (c !== ca && d > 120 && d < 400 && await onMap(c)) { cb = c; break; } } cb = cb || cities.find(c => c !== ca);
  const sdrag = async (from, dx, dy, right) => { const [x, y] = await scr(from); await p.mouse.move(x, y); await p.mouse.down({ button: right ? 'right' : 'left' }); for (let k = 1; k <= 20; k++) { await p.mouse.move(x + dx * k / 20, y + dy * k / 20); await p.waitForTimeout(10); } await p.mouse.up({ button: right ? 'right' : 'left' }); await p.waitForTimeout(500); };
  await T(() => document.querySelector('#admPT button[data-pt="0"]').click()); await T(() => document.querySelector('#admPM button[data-pm="paint"]').click()); await p.waitForTimeout(200);
  await T(() => document.querySelector('#admBn button[data-bn="2"]').click()); await p.waitForTimeout(100);
  // a press away from any community paints nothing
  const n0 = (await T(() => MME.shell.cur.rt.test.adm())).units.length, u0 = (await st()).undo;
  { const [x, y] = await scr(ca); await p.mouse.move(x, y + 140); await p.mouse.down(); await p.mouse.move(x + 30, y + 140); await p.mouse.up(); await p.waitForTimeout(300); }
  ok((await T(() => MME.shell.cur.rt.test.adm())).units.length === n0 && (await st()).undo === u0, 'a drag that does not start on a community paints nothing');
  { const [x, y] = await scr(ca); await p.mouse.move(x, y); await p.waitForTimeout(200); }
  r = await T(() => MME.shell.cur.rt.test.reach()); ok(r && r.n === 2, 'over a community the brush shows its reach', JSON.stringify(r));
  await sdrag(ca, 60, 0);
  ok((await mm()).fillNow === 0, 'while painting counties the map is coloured by counties, whatever tier it is set to show', (await mm()).fillNow);
  let A = await T(() => MME.shell.cur.rt.test.adm()); let k1 = A.units.find(u => u.t === 0 && u.seat === ca.id);
  ok(k1 && k1.name === ca.name && k1.hexes >= 5 && (await st()).undo === u0 + 1, 'from a community with no county, the drag makes its county, named for it and seated in it, and paints its land, one step back', JSON.stringify(k1 && [k1.name, k1.hexes]));
  const h1 = k1.hexes; await sdrag(ca, 0, 50);
  A = await T(() => MME.shell.cur.rt.test.adm()); ok(A.units.find(u => u.id === k1.id).hexes > h1 && A.units.filter(u => u.seat === ca.id).length === 1, 'a second drag from it grows the same county');
  await sdrag(cb, -40, 0);
  A = await T(() => MME.shell.cur.rt.test.adm()); const k2 = A.units.find(u => u.t === 0 && u.seat === cb.id); ok(k2 && k2.hexes >= 3, 'another community gets its own county', k2 && k2.name);
  // a duchy, from the first community: made over its county; then carried over the second county and over empty land
  await T(() => document.querySelector('#admPT button[data-pt="1"]').click()); await p.waitForTimeout(200);
  ok((await mm()).fillNow === 1, 'painting duchies, the colours follow the duchies');
  { const [x, y] = await scr(cb); await p.mouse.move(x, y); await p.waitForTimeout(250); }
  r = await T(() => MME.shell.cur.rt.test.reach()); ok(r && r.cells >= (await T(id => MME.shell.cur.rt.test.adm().units.find(u => u.id === id).hexes, k2.id)), 'the reach of a duchy brush shows the whole county it would take', JSON.stringify(r));
  const [ax, ay] = await scr(ca), [bx, by] = await scr(cb);
  await sdrag(ca, bx - ax, by - ay); await sdrag(ca, 0, -70);
  A = await T(() => MME.shell.cur.rt.test.adm()); const U = id => A.units.find(u => u.id === id), d1 = A.units.find(u => u.t === 1 && u.seat === ca.id);
  ok(d1 && U(k1.id).up === d1.id && U(k2.id).up === d1.id, 'a duchy painted out from a community takes its county and the counties the drag reaches', d1 && d1.name);
  const fresh = A.units.filter(u => u.t === 0 && u.up === d1.id && u.id !== k1.id && u.id !== k2.id);
  ok(d1.hexes === fresh.reduce((a, u) => a + u.hexes, 0) + U(k1.id).hexes + U(k2.id).hexes, 'land with no county becomes counties under it, and the duchy is the sum of its counties', JSON.stringify(fresh.map(u => [u.name, u.hexes])));
  // erase at the duchies' tier, and the right button from a community
  await T(() => document.querySelector('#admPM button[data-pm="erase"]').click()); await p.waitForTimeout(200);
  await sdrag(cb, 2, 0);
  A = await T(() => MME.shell.cur.rt.test.adm()); ok(U(k2.id).up === '' && U(k2.id).hexes > 0, 'erasing at the duchies\' tier takes the county out of its duchy, and it keeps its land');
  await T(() => document.querySelector('#admPT button[data-pt="0"]').click()); await T(() => document.querySelector('#admPM button[data-pm="paint"]').click()); await p.waitForTimeout(200);
  const hk = U(k1.id).hexes; await sdrag(ca, 0, 50, true);
  A = await T(() => MME.shell.cur.rt.test.adm()); ok(U(k1.id).hexes < hk, 'the right button from a community takes land out of its county', [hk, U(k1.id).hexes]);
  // the state, from the same row
  await T(() => document.querySelector('#admPM button[data-pm=""]').click()); await p.waitForTimeout(200);
  ok((await mm()).pm === '' && await T(() => !document.getElementById('mapbox').classList.contains('ecopaint')), 'no paint puts the brush down');
  ok((await mm()).fillNow === (await mm()).fill, 'and the map goes back to the tier it is set to show');
  // ---- 2b. the owner's ruling of 29 Nov: a state's border that takes in a unit takes it whole ----
  const cnt = id => T(id => { const d = MME.shell.cur.rt.test.eco(), hs = (d.admc || {})[id] || [], z = {}; for (const i of hs) z[d.cells[i]] = (z[d.cells[i]] || 0) + 1; return { n: hs.length, z }; }, id);
  let K = await cnt(k1.id); ok(K.n > 1 && K.z.A === K.n, 'the county lies in the west', JSON.stringify(K));
  await p.click('#ecoTab button[data-t="states"]'); await p.waitForTimeout(500);
  await T(() => { document.querySelector('#ecoPaintSeg button[data-p="B"]').click(); }); await p.waitForTimeout(200); await T(() => document.querySelector('#ecoBrush button[data-n="1"]').click()); await p.waitForTimeout(200);
  // a hex of the county's own, on its edge with nothing else of it under a one-hex brush
  const hx = await T(id => { const t = MME.shell.cur.rt.test, hs = (t.eco().admc || {})[id]; const [x, y] = t.hexC(hs[0]); return t.mapXY(x, y); }, k1.id);
  { const [x, y] = hx; await p.mouse.move(x, y); await p.waitForTimeout(250); }
  r = await T(() => MME.shell.cur.rt.test.reach()); ok(r && r.n === 1 && r.cells >= K.n, 'the state brush shows the whole county it would take', JSON.stringify(r));
  { await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(800); }
  K = await cnt(k1.id); ok(K.z.B === K.n, 'one hex of the east\'s brush on the county takes all of it into the east', JSON.stringify(K));
  await p.keyboard.press('Control+z'); await p.waitForTimeout(800);
  K = await cnt(k1.id); ok(K.z.A === K.n, 'and one undo gives it all back', JSON.stringify(K));
  await T(() => { document.querySelector('#ecoPaintSeg button[data-p=""]').click(); }); await p.waitForTimeout(200);
  // ---- 3. map modes on the map ----
  ok(await T(() => document.querySelectorAll('#mapModes button[data-mm]').length === 0 && !!document.querySelector('#mapModes .mmbtn')), 'the map modes sit on the map as one small button'); await T(() => document.querySelector('#mapModes .mmbtn').click()); await p.waitForTimeout(200);
  // v0.46.1: the eight of v0.23 and those added since (the peoples v0.26.0, the movement of people v0.29.0)
  ok(await T(() => ['', 'st', 'a0', 'a1', 'a2', 'cul', 'rel', 'kin', 'move'].every(m => document.querySelector(`#mapModes .mmpop button[data-mm="${m}"]`))), 'pressed, it lists the map modes and the figures'); await T(() => document.querySelector('#mapModes .mmbtn').click());
  await p.click('#modes button[data-mode="view"]'); await p.waitForTimeout(400);
  const fill0 = (await mm()).fill, und0 = (await st()).undo;
  await p.click('#mapModes [data-mmopen]'); await p.click('#mapModes [data-mm="a1"]'); await p.waitForTimeout(400);
  m = await mm(); ok(m.view === 'adm' && m.vt === 1 && m.now === 'a1', 'the duchies mode shows the duchies in the plain view', JSON.stringify(m));
  ok(m.fill === fill0 && (await st()).undo === und0, 'a map mode is the viewer\'s own: the map is not changed');
  await p.screenshot({ path: '/tmp/shots/t81-duchy.png' });
  await p.click('#mapModes [data-mmopen]'); await p.click('#mapModes [data-mm="st"]'); await p.waitForTimeout(300); ok((await mm()).now === 'st', 'the states mode');
  await p.keyboard.press('KeyL'); await p.waitForTimeout(200); ok((await mm()).now === 'a0', 'L steps to the next mode', (await mm()).now);
  await p.click('#mapModes [data-mmopen]'); await p.click('#mapModes [data-mm=""]'); await p.waitForTimeout(200); ok((await mm()).view === '', 'and the plain map again');
  // where it stands: above the small map, clear of the timeline
  const place = await T(() => { const a = document.getElementById('mapModes').getBoundingClientRect(), mi = document.querySelector('.minimap').getBoundingClientRect(), tl = document.getElementById('tlbar').getBoundingClientRect(), ov = (x, y) => x.left < y.right && x.right > y.left && x.top < y.bottom && x.bottom > y.top; return { above: a.bottom <= mi.top + 1, rightAligned: Math.abs(a.right - mi.right) < 3, tl: ov(a, tl), mi: ov(a, mi) }; });
  ok(place.above && place.rightAligned && !place.tl && !place.mi, 'the modes sit right above the small map, clear of it and of the timeline', JSON.stringify(place));
  await p.keyboard.press('KeyH'); await p.waitForTimeout(1600);
  const place2 = await T(() => { const a = document.getElementById('mapModes').getBoundingClientRect(), mt = document.querySelector('.minitog').getBoundingClientRect(), tl = document.getElementById('tlbar').getBoundingClientRect(), ov = (x, y) => x.left < y.right && x.right > y.left && x.top < y.bottom && x.bottom > y.top; return { tog: ov(a, mt), tl: ov(a, tl) }; });
  ok(!place2.tog && !place2.tl, 'with the small map folded they stand beside its button, and the timeline makes room', JSON.stringify(place2));
  await p.keyboard.press('KeyH'); await p.waitForTimeout(300);
  ok(!errs.length, 'no page errors', JSON.stringify(errs.slice(0, 3)));
  await browser.close(); console.log(fails ? fails + ' FAILED' : 'ALL OK');
})();
