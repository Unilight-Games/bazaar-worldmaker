// v0.23.1: zooming follows the pointer and feels natural (the owner, 29 Nov 2026): the point under the pointer stays under it,
// near the edges and while the map is smaller than the window too; a mouse notch is a modest step, a touchpad's small strokes small
// steps; zooming all the way out puts the map back in the middle
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ w: 1600, h: 1000 });
  const T = (f, a) => p.evaluate(f, a);
  await p.click('#modes button[data-mode="view"]'); await p.waitForTimeout(300); await T(() => document.getElementById('zfit').click()); await p.waitForTimeout(300);
  const box = await T(() => { const r = document.getElementById('map').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
  const at = (x, y) => T(([x, y]) => MME.shell.cur.rt.test.screenToMap(x, y), [x, y]);
  const scale = () => T(() => MME.shell.cur.rt.state().view[0]);
  const v0 = await T(() => MME.shell.cur.rt.state().view);
  for (const [fx, fy, name] of [[0.15, 0.8, 'near the bottom left'], [0.5, 0.5, 'in the middle'], [0.62, 0.15, 'near the top']]) {
    await T(() => document.getElementById('zfit').click()); await p.waitForTimeout(250);
    const x = box.x + box.w * fx, y = box.y + box.h * fy; await p.mouse.move(x, y); const m0 = await at(x, y);
    for (let k = 0; k < 3; k++) { await p.mouse.wheel(0, -100); await p.waitForTimeout(40); } await p.waitForTimeout(700);
    const m1 = await at(x, y), d = Math.hypot(m1[0] - m0[0], m1[1] - m0[1]);
    ok(d < 2, 'three notches in ' + name + ': the point under the pointer stays under it', JSON.stringify({ m0: m0.map(Math.round), m1: m1.map(Math.round), d: +d.toFixed(2) }));
  }
  await T(() => document.getElementById('zfit').click()); await p.waitForTimeout(250);
  const s0 = await scale(); await p.mouse.move(box.x + box.w * 0.5, box.y + box.h * 0.5); await p.mouse.wheel(0, -100); await p.waitForTimeout(700);
  const s1 = await scale(); ok(s1 / s0 > 1.1 && s1 / s0 < 1.3, 'one mouse notch is a modest step', +(s1 / s0).toFixed(3));
  for (let k = 0; k < 10; k++) { await p.mouse.wheel(0, -4); await p.waitForTimeout(16); } await p.waitForTimeout(700);
  const s2 = await scale(); ok(s2 / s1 > 1.02 && s2 / s1 < 1.12, 'ten small touchpad strokes make a small step together', +(s2 / s1).toFixed(3));
  // a glide: the scale moves over a few frames, not in one jump
  await p.mouse.wheel(0, -200); await p.waitForTimeout(20); const mid = await scale(); await p.waitForTimeout(700); const end = await scale();
  ok(mid > s2 && mid < end, 'the step glides over a few frames', JSON.stringify([+s2.toFixed(3), +mid.toFixed(3), +end.toFixed(3)]));
  // all the way out: back in the middle
  for (let k = 0; k < 12; k++) { await p.mouse.move(box.x + box.w * 0.3, box.y + box.h * 0.6); await p.mouse.wheel(0, 240); await p.waitForTimeout(40); } await p.waitForTimeout(900);
  const v1 = await T(() => MME.shell.cur.rt.state().view);
  ok(Math.abs(v1[0] - v0[0]) < 1e-6 && Math.abs(v1[1] - v0[1]) < 1 && Math.abs(v1[2] - v0[2]) < 1, 'zoomed all the way out, the map sits where fit puts it', JSON.stringify([v0, v1]));
  // dragging when zoomed in stops with the map's edge at the middle of the window
  await p.mouse.move(box.x + box.w * 0.5, box.y + box.h * 0.5); for (let k = 0; k < 6; k++) { await p.mouse.wheel(0, -120); await p.waitForTimeout(30); } await p.waitForTimeout(700);
  const vz = await T(() => MME.shell.cur.rt.state().view);
  await p.mouse.move(box.x + box.w * 0.5, box.y + box.h * 0.5); await p.mouse.down(); for (let k = 1; k <= 30; k++) { await p.mouse.move(box.x + box.w * 0.5 + k * 60, box.y + box.h * 0.5 + k * 40); await p.waitForTimeout(10); } await p.mouse.up(); await p.waitForTimeout(300);
  const edge = await T(() => { const t = MME.shell.cur.rt.test, r = document.getElementById('map').getBoundingClientRect(), [x, y] = t.mapXY(0, 0); return [x - r.left, y - r.top]; });
  const room = await T(() => { const b = document.getElementById('mapbox'); return [ +b.dataset.padl || 0, b.clientWidth - (+b.dataset.padr || 0), b.clientHeight ]; });
  ok(edge[0] <= (room[0] + room[1]) / 2 + 2 && edge[1] <= room[2] / 2 + 2 && edge[0] > room[0], 'a long drag stops with the map\'s corner near the middle of the window, the map still in sight', JSON.stringify({ edge: edge.map(Math.round), room }));
  ok(!errs.length, 'no page errors', JSON.stringify(errs.slice(0, 3)));
  await browser.close(); console.log(fails ? fails + ' FAILED' : 'ALL OK');
})();
