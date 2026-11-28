const open = require('./_open');
(async () => {
  const { browser, p } = await open();
  for (const m of ['terrain', 'climate', 'econ', 'info']) {
    await p.click(`#modes button[data-mode="${m}"]`); await p.waitForTimeout(600);
    const ids = await p.evaluate(() => [...document.querySelectorAll('#side [id], #opts [id], #ecoTab button, #ifTool button, #clTool button')].filter(e => e.offsetParent).map(e => (e.id || '') + (e.dataset.t ? '[t=' + e.dataset.t + ']' : '') + (e.dataset.b ? '[b=' + e.dataset.b + ']' : '')).slice(0, 80).join(' '));
    console.log(m, ':', ids);
  }
  await browser.close();
})();
