// v0.47.0: the market's link to a community chooses it. In the market, under a good, the communities that sell it are links.
// A click closed the market, moved the view and went to the trade, and there chose nothing: the handler called
// tradeSelectCity, a name no function ever had (the real one is selectTrade), behind a check that kept the error quiet.
const open = require('./_open');
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'ok   ' : 'FAIL ') + m, x === undefined ? '' : x); if (!c) fails++; };
(async () => {
  const { browser, p, errs } = await open({ testmap: true, w: 1536, h: 900 });
  const T = (f, a) => p.evaluate(f, a), sl = ms => p.waitForTimeout(ms);
  await sl(6000); await p.click('#mkBtn'); await sl(1500);
  // open goods one after another until one lists a seller
  const found = await T(async () => { const body = document.getElementById('mkBody'); for (const cat of [...new Set([...body.querySelectorAll('[data-cat]')].map(r => r.dataset.cat))]) { const r = body.querySelector('[data-cat="' + cat + '"]'); if (!r) continue; r.click(); await new Promise(f => setTimeout(f, 120)); const a = body.querySelector('[data-mkc]'); if (a) return { cat, id: a.dataset.mkc, name: a.textContent.trim() }; } return null; });
  ok(!!found, 'the market lists a community that sells a good', JSON.stringify(found));
  if (found) {
    await T(() => document.querySelector('#mkBody [data-mkc]').click()); await sl(1800);
    const st = await T(() => ({ mode: document.getElementById('mapbox').dataset.mode || (document.querySelector('#modes button.on') || {}).dataset?.mode, market: !document.getElementById('mkBody').offsetParent, head: (document.querySelector('#tradebody h3') || {}).textContent || '' }));
    ok(st.market, 'the click closes the market');
    ok(st.mode === 'trade', 'goes to the trade', st.mode);
    ok(st.head.includes(found.name), "and the community's own card is open there", JSON.stringify(st.head.slice(0, 60)) + ' wants ' + found.name);
  }
  ok(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
  await browser.close(); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
