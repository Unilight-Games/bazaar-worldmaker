// v0.33.0: thirty years with one state in a later age: it makes more, its coin follows what its goods fetch, and its
// neighbours are not emptied by it. Runs the same map twice, all in the middle age and then one state modern.
const { execFileSync } = require('child_process');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
const KIND = process.env.KIND || 'mild', run = era => JSON.parse(execFileSync('node', [__dirname + '/_ages30.js'], { env: Object.assign({}, process.env, { KIND, ERA: era }), timeout: 900000 }).toString().split('\n').find(l => l.startsWith('{')));
const M = run('med'), X = run(process.env.ERA2 || 'mod');
console.log(JSON.stringify({ med: M.states, mod: X.states }));
ok(M.year === X.year && M.year >= 1030 && !M.errs && !X.errs, 'thirty years worked out both times, without page errors', M.year + ' ' + X.year);
const A = Object.keys(X.states)[0], a0 = M.states[A], a1 = X.states[A];
ok(a1.made1 > a0.made1 * 1.4, 'the modern state makes far more in its workshops after thirty years', a0.made1 + ' -> ' + a1.made1);
ok(a1.price1 < a0.price1, 'and its glut sinks the price of what it makes', a0.price1 + ' -> ' + a1.price1);
ok(a1.have1 / a0.have1 <= 1.35 * a1.made1 / a0.made1, 'its coin follows its goods valued at what they fetch (before v0.33.0 it ran half as fast again: base worth)', (a1.have1 / a0.have1).toFixed(2) + ' vs ' + (a1.made1 / a0.made1).toFixed(2));
for (const s of Object.keys(X.states).filter(s => s !== A && M.states[s].p1 > 5000)) ok(Math.abs(X.states[s].p1 / M.states[s].p1 - 1) < 0.08, 'neighbour ' + s + ' keeps its people', M.states[s].p1 + ' -> ' + X.states[s].p1);
ok(Object.values(X.states).every(v => v.pmMax < 4.5) && Object.values(X.states).every(v => v.emptied <= 2), 'no town runs away or empties', JSON.stringify(Object.fromEntries(Object.entries(X.states).map(([s, v]) => [s, [v.pmMax, v.emptied]]))));
console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
