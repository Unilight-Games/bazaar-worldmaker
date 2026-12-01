// v0.33.0: the normal values of both system test maps: what each map is for stays true, and nothing runs off its range
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
const R = (v, a, b) => v != null && v >= a && v <= b;
(async () => {
  for (const kind of ['mild', 'harsh']) {
    const { browser, p, errs } = await open({ w: 1400, h: 900, testmap: kind });
    const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
    await sl(9000);
    const n = await T(() => MME.shell.cur.rt.test.normals());
    console.log(kind, JSON.stringify(n));
    if (kind === 'mild') {
      ok(R(n.food, 0.9, 1.3), 'mild: the land feeds its people', n.food.toFixed(2));
      ok(R(n.fuel, 0.85, 1.5), 'mild: and keeps them warm', n.fuel && n.fuel.toFixed(2));
      ok(n.birth > n.death, 'mild: more are born than die', n.birth.toFixed(4) + ' > ' + n.death.toFixed(4));
      ok(R(n.health, 45, 75), 'mild: health is middling to good', n.health.toFixed(1));
      ok(n.broke <= n.towns / 5, 'mild: few towns run out of money', n.broke + ' of ' + n.towns);
    } else {
      ok(R(n.food, 0.3, 0.75), 'harsh: the land falls well short of food', n.food.toFixed(2));
      ok(R(n.fuel, 0.3, 0.85), 'harsh: and of fuel', n.fuel && n.fuel.toFixed(2));
      ok(n.coldTowns >= 10, 'harsh: many towns are cold', n.coldTowns);
      ok(R(n.health, 30, 60), 'harsh: health is poor to middling', n.health.toFixed(1));
    }
    ok(R(n.birth, 0.02, 0.065) && R(n.death, 0.015, 0.07), kind + ': births and deaths in the range of a world before the industrial revolution', n.birth.toFixed(4) + ' / ' + n.death.toFixed(4));
    ok(R(n.lit, 3, 70), kind + ': reading in range', n.lit.toFixed(1));
    ok(!errs.length, kind + ': no page errors', errs.slice(0, 3).join(' | '));
    await browser.close();
  }
  console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
