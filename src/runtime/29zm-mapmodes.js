// ---------- map modes (v0.23.1) ----------
// The owner (28 Nov 2026): to look at the units of government there should be buttons on the map to press. A row of map modes
// sits just above the small map in the bottom right corner: the plain map, the
// states, each tier of government (counties, duchies, kingdoms, under the names the map gives them), culture and faith. One is on
// at a time; it shows in every tool, and it is this viewer's own: it changes nothing in the map and nobody else's screen.
// It takes the place of the old layer switch that went round off, culture, faith and government; L still steps through it.
const mmEl = document.createElement('div'); mmEl.className = 'mapmodes'; mmEl.id = 'mapModes'; mmEl.setAttribute('role', 'group'); mmEl.setAttribute('aria-label', 'มุมมองแผนที่'); $('mapbox').appendChild(mmEl);
let mmKey = '';
function mapModeNow() {
  if (BEL.view === 'cul' || BEL.view === 'rel' || /^x:/.test(BEL.view)) return BEL.view;
  if (BEL.view === 'adm') { const t = ADM.vt == null ? ECO.admv.fill : ADM.vt; return t === 3 ? 'st' : 'a' + t; }
  return '';
}
function mapModeList() {
  const NC = admNames(admCtx());
  return [['', 'ภูมิประเทศ', 'แผนที่อย่างเดียว ไม่ระบายสีทับ'], ['st', 'รัฐ', 'ระบายสีตามรัฐที่ถือครองที่ดิน'],
    ['a0', NC[0], 'ระบายสีตาม' + NC[0] + ' หน่วยที่เล็กที่สุด'], ['a1', NC[1], 'ระบายสีตาม' + NC[1]], ['a2', NC[2], 'ระบายสีตาม' + NC[2]],
    ['cul', 'วัฒนธรรม', 'ระบายสีตามวัฒนธรรมของผู้คน'], ['rel', 'ศาสนา', 'ระบายสีตามศาสนาของผู้คน']];
}
function mapModeSet(k, quiet) {
  if (k === 'cul' || k === 'rel' || /^x:/.test(k)) { BEL.view = k; ADM.vt = null; }   // v0.24.0: x:… is a figure of the communities (29zo)
  else if (k === 'st' || /^a[0-2]$/.test(k)) { BEL.view = 'adm'; ADM.vt = k === 'st' ? 3 : +k[1]; }
  else { BEL.view = ''; ADM.vt = null; }
  admSheetKey = ''; mapModeRender(); requestDraw();
  if (quiet) return;
  // a mode with nothing in it yet says where that is made
  if (k === 'st' && !ECO.states.length) flash('ยังไม่มีรัฐ ตั้งได้ที่ เศรษฐกิจ › รัฐและเขตแดน');
  else if (/^a/.test(k) && !ECO.adm.some(u => u.t >= +k[1])) flash('ยังไม่มีหน่วยการปกครองระดับนี้ ตั้งได้ที่ เศรษฐกิจ › การปกครอง');
  else if ((k === 'cul' || k === 'rel') && !belList(k).length) flash(k === 'cul' ? 'ยังไม่มีวัฒนธรรม ตั้งได้ที่ เศรษฐกิจ › วัฒนธรรม' : 'ยังไม่มีศาสนา ตั้งได้ที่ เศรษฐกิจ › ศาสนา');
}
const mapModeAll = () => [...mapModeList(), ...DSTAT.map(x => ['x:' + x[0], x[1], 'ระบายสีตาม' + x[1] + 'ของแต่ละชุมชน'])];
function mapModeStep(d) { const A = mapModeAll(), L = A.map(x => x[0]), i = L.indexOf(mapModeNow()); const k = L[(i + d + L.length) % L.length]; mapModeSet(k, true); flash('มุมมอง: ' + A.find(x => x[0] === k)[1]); }
function mapModeRender() {
  // a tab that colours the map in its own right (the government, culture, faith) is what the row shows while it is open
  const tab = mode === 'econ' && (ecoTab === 'adm' || ecoTab === 'cul' || ecoTab === 'rel') ? (ecoTab === 'adm' ? (admFillNow() === 3 ? 'st' : 'a' + admFillNow()) : ecoTab) : null;
  // on a narrow map (a phone) the row folds to one button that steps through the modes, as L does
  const L = mapModeList(), now = tab || mapModeNow(), small = box.clientWidth < 560, key = now + '|' + !!tab + '|' + small + '|' + L.map(x => x[1]).join(); if (key === mmKey) return; mmKey = key; mmEl.classList.toggle('bytab', !!tab);
  const st = !tab ? dstatOf(now) : null, leg = st ? dynLegend(st) : '';
  if (small) { const c = mapModeAll().find(x => x[0] === now) || L[0]; mmEl.innerHTML = `<button type="button" data-mmstep="1" aria-pressed="${!!now}" title="กดเพื่อเปลี่ยนมุมมอง (L)">มุมมอง: ${esc(c[1])}</button>` + leg; return; }
  mmEl.title = tab ? 'แท็บที่เปิดอยู่ระบายสีแผนที่เอง มุมมองที่เลือกจะกลับมาเมื่อออกจากแท็บ' : '';
  mmEl.innerHTML = `<span class="mmcap">มุมมอง</span>` + L.map(([k, n, t]) => `<button type="button" data-mm="${k}" aria-pressed="${k === now}" title="${esc(t)} (L)">${esc(n)}</button>`).join('')
    + `<select data-mmx="1" aria-label="ค่าสถานะ" title="ระบายสีตามค่าสถานะของชุมชน (L)"${st ? ' class="on"' : ''}><option value="">ค่าสถานะ…</option>${DSTAT.map(x => `<option value="x:${x[0]}"${'x:' + x[0] === now ? ' selected' : ''}>${esc(x[1])}</option>`).join('')}</select>` + leg;
  const sh = $('admShow'); if (sh) sh.checked = BEL.view === 'adm';
}
mmEl.addEventListener('change', e => { const el = e.target.closest('[data-mmx]'); if (!el) return; sfx('tick'); mapModeSet(el.value || ''); });
mmEl.addEventListener('click', e => { if (e.target.closest('[data-mmstep]')) { sfx('tick'); mapModeStep(1); return; } const b = e.target.closest('[data-mm]'); if (!b) return; sfx('tick'); mapModeSet(b.dataset.mm); });
// where it stands: just above the small map, or beside its button when it is folded
function mapModePlace() {
  const r = padR() + 10; if (GAME.mini && !mini.hidden) { mmEl.style.right = r + 'px'; mmEl.style.bottom = (10 + mini.offsetHeight + 6) + 'px'; }
  else { mmEl.style.right = (r + (miniTog.hidden ? 0 : (miniTog.offsetWidth || 80) + 6)) + 'px'; mmEl.style.bottom = '10px'; }
  mmEl.style.maxWidth = Math.max(200, Math.round((box.clientWidth - padR() - padL()) * 0.6)) + 'px';
  // a short map box brings the zoom buttons down to the corner: the row stands left of them
  { const zm = box.querySelector('.zoom'), z = zm ? zm.getBoundingClientRect() : null, a = mmEl.getBoundingClientRect(), b = box.getBoundingClientRect();
    if (z && z.height && a.left < z.right && a.right > z.left && a.top < z.bottom && a.bottom > z.top) mmEl.style.right = Math.round(b.right - z.left + 6) + 'px'; }
  // in a lesson her box may lie over the corner: the row stands above it, where she can point at it
  const tb = document.querySelector('#tutor:not([hidden]) .tu-box'); if (!tb) return;
  const t = tb.getBoundingClientRect(), a = mmEl.getBoundingClientRect(), b = box.getBoundingClientRect();
  if (t.height && a.bottom > t.top - 4 && a.left < t.right && a.right > t.left) mmEl.style.bottom = Math.max(10, Math.round(b.bottom - t.top + 6)) + 'px';
}
// a map box too short for both (a phone, a lesson on a low window): the small map gives way to the zoom buttons, which matter more
function miniRoom() {
  if (!GAME.mini) { miniTog.hidden = false; return; } mini.hidden = false; miniTog.hidden = false;
  const zm = box.querySelector('.zoom'); if (!zm) return; const a = zm.getBoundingClientRect(), b = mini.getBoundingClientRect();
  if (a.height && b.height && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top) { mini.hidden = true; miniTog.hidden = true; }
}
{ const hr = hudRender; hudRender = function () { hr(); miniRoom(); mapModeRender(); mapModePlace(); }; }
// the tabs that show a culture, a faith or the government in their own right keep the mode's button in step when they change it
{ const er = ecoRender; ecoRender = function () { er(); mapModeRender(); }; }
mapModeRender(); mapModePlace();
