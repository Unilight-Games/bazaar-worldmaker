// ---------- the map modes as one small button (v0.27.2) ----------
// The owner (29 Nov 2026): the row of map modes was hard to use, covered the map and took too much room. It is now one small
// button in the corner that says which mode is on; pressed, it opens a list in four groups (the map, government, the peoples,
// the figures of the communities) and closes again once one is picked, or on a click elsewhere, or on Esc. L still steps
// through the modes. A figure's key sits under the button, small.
let mmOpen = false;
const ICMMX = { health: 'heart-beats', life: 'heart-beats', pros: 'coins', grow: 'family-house', unrest: 'fist', safe: 'checked-shield', lit: 'book-cover', legit: 'crown', infl: 'coins', food: 'wheat', plague: 'heart-beats', minor: 'family-tree', control: 'castle', soil: 'wheat', wood: 'mountains' };
mapModeRender = function () {
  const tab = mode === 'econ' && (ecoTab === 'adm' || ecoTab === 'cul' || ecoTab === 'rel' || ecoTab === 'kin') ? (ecoTab === 'adm' ? (admFillNow() === 3 ? 'st' : 'a' + admFillNow()) : ecoTab) : null;
  const L = mapModeList(), A = mapModeAll(), now = tab || mapModeNow(), cur = A.find(x => x[0] === now) || L[0], st = !tab ? dstatOf(now) : null;
  const key = now + '|' + !!tab + '|' + mmOpen + '|' + A.map(x => x[1]).join(); if (key === mmKey) return; mmKey = key;
  mmEl.classList.toggle('bytab', !!tab); mmEl.classList.toggle('open', mmOpen);
  const icon = k => ico(/^x:/.test(k) ? ICMMX[k.slice(2)] || 'gears' : ICMM[k] || 'mountains');
  const item = ([k, n, t]) => `<button type="button" data-mm="${k}" aria-pressed="${k === now}" title="${esc(t)}">${icon(k)}<span>${esc(n)}</span></button>`;
  const groups = [['แผนที่', L.filter(x => x[0] === '')], ['การปกครอง', L.filter(x => x[0] === 'st' || /^a[0-2]$/.test(x[0]))], ['ผู้คน', L.filter(x => x[0] === 'cul' || x[0] === 'rel' || x[0] === 'kin' || x[0] === 'move')], ['ค่าสถานะของชุมชน', A.filter(x => /^x:/.test(x[0]))]];
  mmEl.innerHTML = (mmOpen ? `<div class="mmpop" role="menu">${groups.filter(g => g[1].length).map(([gn, xs]) => `<div class="mmg"><div class="mmgt">${esc(gn)}</div>${xs.map(item).join('')}</div>`).join('')}<div class="mmhint">กด L เพื่อเปลี่ยนมุมมองทีละแบบ</div></div>` : '')
    + `<button type="button" class="mmbtn" data-mmopen="1" aria-expanded="${mmOpen}" title="${tab ? 'แท็บที่เปิดอยู่ระบายสีแผนที่เอง มุมมองที่เลือกจะกลับมาเมื่อออกจากแท็บ' : 'เลือกมุมมองแผนที่ (L)'}">${icon(now)}<span>${esc(cur[1])}</span><i>▾</i></button>`
    + (st ? dynLegend(st) : '');
  const sh = $('admShow'); if (sh) sh.checked = BEL.view === 'adm';
};
mmEl.addEventListener('click', e => {
  const o = e.target.closest('[data-mmopen]'); if (o) { e.stopPropagation(); mmOpen = !mmOpen; sfx('tick'); mapModeRender(); mapModePlace(); return; }
  if (e.target.closest('[data-mm]')) { mmOpen = false; setTimeout(() => { mapModeRender(); mapModePlace(); }, 0); }
}, true);
__on(document, 'pointerdown', e => { if (mmOpen && !mmEl.contains(e.target)) { mmOpen = false; mapModeRender(); } });
__on(document, 'keydown', e => { if (mmOpen && e.key === 'Escape') { mmOpen = false; mapModeRender(); } });
mmKey = ''; mapModeRender(); mapModePlace();
