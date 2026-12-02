// v0.37.0: the area of a good in detail: ranges that fade, sets that grow or leave out, an area for a whole class, named
// areas, scattered deposits, painting by hand, and what lies on the map
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000, testmap: process.env.TESTMAP_KIND || true });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  const settle = async () => { await sl(1500); for (let k = 0; k < 40; k++) { const busy = await T(() => !!(MME.shell.cur.rt.test.econ() || {}).ms); if (busy) break; await sl(250); } await sl(3500); };
  const put = (fn, a) => T(([fn, a]) => { const t = MME.shell.cur.rt.test, d = t.eco(); new Function('d', 'a', fn)(d, a); t.ecoSet(d); }, [fn, a]);
  const setW = async (id, w) => { await put('d.goods[a[0]] = { ...(d.goods[a[0]] || {}) }; if (a[1]) d.goods[a[0]].where = a[1]; else delete d.goods[a[0]].where; if (!Object.keys(d.goods[a[0]]).length) delete d.goods[a[0]];', [id, w]); await settle(); };
  const sum = id => T(id => MME.shell.cur.rt.test.goodSum(id), id);
  const R = x => +(+x).toFixed(2);
  await sl(5000);
  await T(() => MME.shell.cur.rt.test.hookOff(['goodWhere0'])); await settle();   // v0.38.0: the areas by nature off, to test the owner's own
  const L = await T(() => { const t = MME.shell.cur.rt.test; return t.goodsList().filter(g => g.terms && !g.off).map(g => ({ id: g.id, cat: g.cat, s: t.goodSum(g.id) })).filter(g => g.s > 0).sort((a, b) => b.s - a.s); });
  const G = L[0], id = G.id, s0 = G.s, mate = L.find(g => g.cat === G.cat && g.id !== id);
  ok(!!mate, 'two goods of one class grow on the map', id + ' ' + (mate && mate.id));
  const m0 = mate ? mate.s : 0;
  // a range: the lower half of the land's height, then the same with a fade past its top
  const H = await T(() => MME.shell.cur.rt.test.landRange('h')), mid = Math.round(await T(() => MME.shell.cur.rt.test.landQuant('h', 0.4)));
  await setW(id, { lim: 1, sets: [{ c: [{ k: 'h', lo: H[0] - 10, hi: mid }] }] }); const sH = await sum(id);
  await setW(id, { lim: 1, sets: [{ c: [{ k: 'h', lo: H[0] - 10, hi: mid, f: (H[1] - H[0]) / 4 }] }] }); const sHf = await sum(id);
  ok(sH > 0 && sH < s0, 'the lower half of the land by height: less than all of it', JSON.stringify({ s0: R(s0), sH: R(sH), range: H.map(Math.round) }));
  ok(sHf >= sH - 1e-6 && sHf <= s0 + 1e-6, 'a fade past the top adds some from a little higher, no more than all', R(sHf));
  // sets: any that grows, less any left out
  await setW(id, { lim: 1, sets: [{ c: [{ k: 'r' }] }] }); const sR = await sum(id);
  await setW(id, { lim: 1, sets: [{ c: [{ k: 'nr', v: 'M', n: 2 }] }] }); const sM = await sum(id);
  await setW(id, { lim: 1, sets: [{ c: [{ k: 'r' }] }, { c: [{ k: 'nr', v: 'M', n: 2 }] }] }); const sOr = await sum(id);
  ok(sOr >= Math.max(sR, sM) - 1e-6 && sOr <= sR + sM + 1e-6, 'two sets: at least either, at most both together', JSON.stringify({ river: R(sR), mountains: R(sM), either: R(sOr) }));
  await setW(id, { lim: 1, sets: [{ ex: 1, c: [{ k: 'r' }] }] }); const sEx = await sum(id);
  const exH = await T(() => MME.shell.cur.rt.test.whereHexes({ sets: [{ ex: 1, c: [{ k: 'r' }] }] })), rvH = await T(() => MME.shell.cur.rt.test.whereHexes({ sets: [{ c: [{ k: 'r' }] }] }));
  ok(sEx < s0 && sEx > 0 && !rvH.some(i => exH.includes(i)), 'leaving the rivers out: less, and no river hex inside', JSON.stringify({ without: R(sEx), all: R(s0) }));
  // the hexes around and the slope
  await setW(id, { lim: 1, sets: [{ c: [{ k: 'ad', v: 'M', n: 1 }] }] }); const sAd = await sum(id);
  await setW(id, { lim: 1, sets: [{ c: [{ k: 'ad', v: 'M', n: 3 }] }] }); const sAd3 = await sum(id);
  ok(sAd3 <= sAd + 1e-6, 'three sides of mountains: no more than one side', JSON.stringify({ one: R(sAd), three: R(sAd3) }));
  const SL = await T(() => MME.shell.cur.rt.test.landRange('sl'));
  await setW(id, { lim: 1, sets: [{ c: [{ k: 'sl', lo: 0, hi: SL[1] / 4 }] }] }); const sSl = await sum(id);
  ok(sSl > 0 && sSl <= s0 + 1e-6, 'gentle slopes only', JSON.stringify({ sl: R(sSl), range: SL.map(Math.round) }));
  await setW(id, { lim: 1, sets: [{ c: [{ k: 'y', lo: 0, hi: 50 }] }] }); const sN = await sum(id);
  await setW(id, { lim: 1, sets: [{ c: [{ k: 'y', lo: 50, hi: 100 }] }] }); const sS = await sum(id);
  ok(Math.abs(sN + sS - s0) < 0.12 * s0, 'the north half and the south half come to the whole', JSON.stringify({ north: R(sN), south: R(sS) }));
  await setW(id, null);
  // the class: both goods take it; a good with its own keeps its own
  await put('d.cwhere = { [a[0]]: { lim: 1, sets: [{ c: [{ k: "r" }] }] } };', [G.cat]); await settle();
  const cA = await sum(id), cB = mate ? await sum(mate.id) : 0, wOf = x => T(x => (MME.shell.cur.rt.test.goodsList().find(g => g.id === x) || {}).where, x);
  const wa = await wOf(id), wb = await wOf(mate.id);
  ok(cA < s0 && cB < m0 && wa && wa.sets[0].c[0].k === 'r' && wb && wb.sets[0].c[0].k === 'r', 'an area for the class: both goods take it and grow less', JSON.stringify({ a: R(cA), b: R(cB), bWas: R(m0) }));
  await setW(id, { lim: 1, sets: [{ c: [{ k: 'nr', v: 'M', n: 2 }] }] });
  const wa2 = await wOf(id), wb2 = await wOf(mate.id);
  ok(wa2.sets[0].c[0].k === 'nr' && wb2.sets[0].c[0].k === 'r', 'a good with its own area keeps its own, the other the class\'s', '');
  await put('delete d.cwhere;', []); await setW(id, null);
  // a named area used by a good; changing it changes the good
  await put('d.wpre = [{ id: "p1", name: "ริมน้ำ", sets: [{ c: [{ k: "r" }] }] }]; d.goods[a[0]] = { where: { lim: 1, pre: "p1" } };', [id]); await settle();
  const pA = await sum(id);
  await put('d.wpre[0].sets = [{ c: [{ k: "nr", v: "M", n: 2 }] }];', []); await settle();
  const pB = await sum(id);
  ok(Math.abs(pA - sR) < 0.02 * s0 + 1e-6 && Math.abs(pB - sM) < 0.02 * s0 + 1e-6, 'a named area: the good follows it when it changes', JSON.stringify({ first: R(pA), then: R(pB) }));
  await put('delete d.wpre;', []); await setW(id, null);
  // scattered deposits: a share, the same hexes each time, others with another seed
  const n0 = await T(() => MME.shell.cur.rt.test.whereN({ sets: [{ c: [{ k: 'b', v: 'gshexvc' }] }] }));
  const dA = await T(() => MME.shell.cur.rt.test.whereHexes({ sets: [{ c: [{ k: 'b', v: 'gshexvc' }] }], dep: { d: 0.25, s: 5 } }));
  const dA2 = await T(() => MME.shell.cur.rt.test.whereHexes({ sets: [{ c: [{ k: 'b', v: 'gshexvc' }] }], dep: { d: 0.25, s: 5 } }));
  const dB = await T(() => MME.shell.cur.rt.test.whereHexes({ sets: [{ c: [{ k: 'b', v: 'gshexvc' }] }], dep: { d: 0.25, s: 6 } }));
  const same = dA.filter(i => dB.includes(i)).length;
  ok(dA.length > 0.18 * n0 && dA.length < 0.32 * n0, 'deposits take about the share asked', JSON.stringify({ area: n0, deposits: dA.length }));
  ok(JSON.stringify(dA) === JSON.stringify(dA2) && same < dA.length * 0.7, 'the same seed the same hexes, another seed mostly others', JSON.stringify({ shared: same }));
  // painted by hand: only those hexes; cut out again: none
  const some = (await T(() => MME.shell.cur.rt.test.whereHexes({ sets: [{ c: [{ k: 'r' }] }] }))).filter((x, k) => k % 2 === 0).slice(0, 400);   // the rivers grow some of it (above)
  await setW(id, { lim: 1, pa: some }); const sPa = await sum(id);
  await setW(id, { lim: 1, pa: some, pc: some }); const sPc = await sum(id);
  ok(sPa > 0 && sPa < s0 && sPc < 1e-6, 'painted hexes only, and none once cut out', JSON.stringify({ painted: R(sPa), cut: R(sPc) }));
  await setW(id, null);
  // what lies on the map
  const info = await T(() => MME.shell.cur.rt.test.mapInfo());
  if (info.states.length) { await setW(id, { lim: 1, sets: [{ c: [{ k: 'st', v: [info.states[0]] }] }] }); const sSt = await sum(id); ok(sSt < s0, 'in one state: less than the whole map', R(sSt)); }
  else console.log('skip states: none on this map');
  if (info.pts.length) { const n1 = await T(k => MME.shell.cur.rt.test.whereN({ sets: [{ c: [{ k: 'pt', v: [k], n: 2 }] }] }), info.pts[0]); ok(n1 > 0, 'near a kind of place: some hexes', n1); }
  else console.log('skip places: none on this map');
  await setW(id, null);
  // the card: a range from the list, the land's span shown; the class's card; painting on the map
  await p.click('#modes button[data-mode="econ"]'); await sl(300); await p.click('#ecoTab button[data-t="goods"]'); await sl(500);
  await T(id => document.querySelector(`#ecobody .egood[data-g="${id}"]`).click(), id); await sl(500);
  const sel = (f, v, ws) => T(([f, v, ws]) => { const e = document.querySelector(`#ecobody [data-f="${f}"]${ws != null ? `[data-ws="${ws}"]` : ''}`); e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); }, [f, v, ws]);
  await T(() => document.querySelector('#ecobody [data-a="whsnew"]').click()); await sl(300);
  await sel('whlim', '1'); await sl(300); await sel('whadd', 'p', 0); await sl(400);
  const card = await T(() => document.querySelector('#ecobody .eform').textContent);
  ok(/บนบกของแผนที่นี้อยู่ระหว่าง/.test(card) && /ไล่ระดับออกไปอีก/.test(card), 'a range in the card shows the land\'s span and a fade', '');
  await T(() => { const e = document.querySelector('#ecobody [data-f="whhi"]'); e.value = Math.round((+e.value + +document.querySelector('#ecobody [data-f="whlo"]').value) / 2); e.dispatchEvent(new Event('change', { bubbles: true })); }); await settle();
  const sP = await sum(id);
  ok(sP < s0, 'the drier half by rain: less', R(sP));
  // paint on the map
  await T(() => [...document.querySelectorAll('#ecobody [data-a="whpaint"]')].find(b => b.dataset.v === 'c').click()); await sl(300);
  const pt = await T(id => { const t = MME.shell.cur.rt.test, L = t.whereHexes(t.eco().goods[id].where); for (const i of L) { const c = t.hexCenter(i), s = t.toScreen(c[0], c[1]); if (s && s[0] > 450 && s[0] < 1050 && s[1] > 450 && s[1] < 850) return s; } return null; }, id);
  {
    if (pt) { await p.mouse.move(pt[0], pt[1]); await p.mouse.down(); await p.mouse.move(pt[0] + 30, pt[1] + 5, { steps: 4 }); await p.mouse.up(); await settle(); }
    const w = await T(id => MME.shell.cur.rt.test.eco().goods[id].where, id);
    ok(pt && w.pc && w.pc.length > 0, 'a stroke of the cutting brush is kept', JSON.stringify({ cut: w.pc && w.pc.length }));
  }
  await T(() => [...document.querySelectorAll('#ecobody [data-a="whpaint"]')].find(b => !b.dataset.v) && [...document.querySelectorAll('#ecobody [data-a="whpaint"]')].find(b => !b.dataset.v).click());
  await p.screenshot({ path: 'test/shots/118-good.png' });
  await T(c => document.querySelector(`#ecobody [data-a="whcat"][data-c="${c}"]`).click(), G.cat); await sl(500);
  const cc = await T(() => document.querySelector('#ecobody .eform').textContent);
  ok(/พื้นที่ที่เกิดได้ของทั้งหมวด/.test(cc), 'the class has its own card', '');
  // time: the year with eight different areas against none
  await setW(id, null); const t0 = (await T(() => MME.shell.cur.rt.test.econ())).ms;
  await put('const L = a; for (let k = 0; k < L.length; k++) d.goods[L[k]] = { where: { lim: 1, sets: [{ c: [{ k: "h", lo: -1000, hi: 300 + 150 * k, f: 200 }, { k: "nr", v: "Si", n: 1 + (k % 4) }] }] } };', L.slice(0, 8).map(g => g.id)); await settle();
  const t1 = (await T(() => MME.shell.cur.rt.test.econ())).ms;
  ok(t1 < t0 * 2.2 + 150, 'eight areas cost the year little time', JSON.stringify({ none: t0, eight: t1 }));
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
  await browser.close();
  console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
