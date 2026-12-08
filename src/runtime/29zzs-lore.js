// ---------- a name's history when the pointer rests on it (v0.48.0) ----------
// The owner, 8 Dec 2026: the foods, the wild animals, the regions, the peoples and each community can have a history written,
// and it shows when the pointer rests on the name. Before, a community's history showed only from the map (29p); an animal's,
// a people's and a region's were written in their cards and read only there; a dish had nowhere to keep one.
// Now a dish has its history too (the key 'd:<dish>', for the map's own dishes and the starting ones alike), and wherever one of
// those names stands in the side panel or in the card of the ground under the pointer, resting the pointer on it for a little
// under half a second brings up a card: what kind of thing it is, the short description it carries if it has one, the history
// written of it, and a button to read the whole of it or to write it.
// A name is found from the words under the pointer, so every list and card that prints the name has it without a mark put on
// each: the longest known name that covers the spot and stands apart (no Thai or Latin letter joined to it on either side, so a
// people's name inside a sentence, glued to the words around it, is a word of the sentence and brings nothing). A name two
// things share goes with the tab it is read in, else a community, a region, a people, an animal, a dish, in that order.
// On the map: the ground's card already names the region; it now carries the region's written history as well, and a place
// name on the map that is a region's name brings that region's history (a community's comes with its card, 29p).
// v0.49.0: a place name on the map has a history of its own too (key 'l:<name's id>'), written from its form in the names mode;
// the card over the name on the map shows it, and the card over the name in the side panel knows place names after regions.
const LORE_KIND = { c: 'ชุมชน', z: 'ภูมิภาค', x: 'เขตพิเศษ', l: 'ชื่อสถานที่บนแผนที่', k: 'เผ่าพันธุ์', a: 'สัตว์ป่า', d: 'อาหาร' };
const LORE_RANK = { c: 0, z: 1, x: 1, l: 1.5, k: 2, a: 3, d: 4 };   // v0.49.0: l, a place name on the map (written in its form, 15-tools)
const LORE_WAIT = 450, LORE_LEAVE = 260;
const LORE = { t: 0, hide: 0, x: 0, y: 0, cur: null, rect: null };
const loreHost = ($('setcard') && $('setcard').closest('aside') && $('setcard').closest('aside').parentElement) || document.body;
const loreEl = document.createElement('div'); loreEl.className = 'lorecard'; loreEl.hidden = true; loreEl.setAttribute('role', 'tooltip');
loreHost.appendChild(loreEl); __offs.push(() => loreEl.remove());
// every name the card knows, as it stands now (asked only once the pointer has rested, so built afresh each time)
function loreNames() {
  const out = [], add = (k, id, name) => { name = String(name || '').trim(); if (name.length >= 2) out.push({ k, id, name }); };
  for (const c of visibleCities()) add('c', c.id, c.name);
  const zs = new Set([...Object.keys(ZONE || {}), ...ED.zinfo.keys()]); for (const z of zs) if (z !== '.') add('z', z, zoneInfo(z).name);
  for (const z of ECO.sz || []) add('x', z.id, z.name);
  for (const L of visibleLabels()) add('l', L.id, L.text);
  for (const o of ECO.kin || []) add('k', o.id, o.name);
  for (const [s, o] of Object.entries(WK || {})) add('a', s, o.name);
  for (const d of DISH0.concat(ECO.dishes)) add('d', d.id, d.name);
  return out;
}
const loreJoined = ch => !!ch && /[฀-๿A-Za-z]/.test(ch);
const loreCtx = () => mode === 'econ' ? ({ food: 'd', kin: 'k' })[ecoTab] || '' : mode === 'info' && iptool === 'animal' ? 'a' : '';
// the name under the pointer, with the box it is drawn in, or nothing
function loreAt(x, y) {
  let node = null, off = 0;
  if (document.caretPositionFromPoint) { const p = document.caretPositionFromPoint(x, y); if (p) { node = p.offsetNode; off = p.offset; } }
  else if (document.caretRangeFromPoint) { const r = document.caretRangeFromPoint(x, y); if (r) { node = r.startContainer; off = r.startOffset; } }
  if (!node || node.nodeType !== 3) return null;
  const el = node.parentElement; if (!el || !el.closest('aside, #tip') || el.closest('input, select, textarea, option, .lorecard, .mmodal, [contenteditable="true"]')) return null;
  const t = node.nodeValue || '', ctx = loreCtx(); let best = null;
  const rank = n => (n.k === ctx ? -1 : LORE_RANK[n.k]);
  for (const n of loreNames()) {
    const L = n.name.length; if (L > t.length) continue;
    for (let i = t.indexOf(n.name, Math.max(0, off - L)); i >= 0 && i <= off; i = t.indexOf(n.name, i + 1)) {
      if (i + L < off || loreJoined(t[i - 1]) || loreJoined(t[i + L])) continue;
      if (!best || L > best.L || (L === best.L && rank(n) < rank(best.n))) best = { n, i, L };
    }
  }
  if (!best) return null;
  const r = document.createRange(); r.setStart(node, best.i); r.setEnd(node, best.i + best.L);
  const on = [...r.getClientRects()].some(b => x >= b.left - 1 && x <= b.right + 1 && y >= b.top - 1 && y <= b.bottom + 1);
  return on ? { ...best.n, key: best.n.k + ':' + best.n.id, rect: r.getBoundingClientRect() } : null;
}
// what the card says of it
function loreCardHTML(n) {
  let sub = LORE_KIND[n.k], short = '';
  if (n.k === 'c') {
    const c = visibleCities().find(v => v.id === n.id), E = ECON && ECON.cities.find(v => v.id === n.id), st = E && E.st ? ECO.states.find(s => s.id === E.st) : null;
    if (c) sub = (CK[c.kind] || CK.city).name + (st ? ' · ' + st.name : '') + (E ? ' · ' + socN(E.pop * ECO.unit) + ' คน' : ''); short = (c && c.note) || '';
  } else if (n.k === 'z') short = zoneInfo(n.id).lore || '';
  else if (n.k === 'x') { const z = ECO.sz.find(v => v.id === n.id); if (z && SZK[z.kind]) sub = SZK[z.kind].name; }
  else if (n.k === 'a') short = (WK[n.id] && WK[n.id].desc) || '';
  else if (n.k === 'd') { const d = DISH0.concat(ECO.dishes).find(v => v.id === n.id); if (d) { sub += ' · ' + (FKIND[d.kind] || ''); short = d.note || ''; } }
  const note = noteOf(n.key), title = 'ประวัติของ' + n.name;
  const btn = note ? (editable ? 'อ่านทั้งหมดหรือแก้' : 'อ่านทั้งหมด') : editable ? 'เขียนประวัติ' : '';
  return `<b>${esc(n.name)}</b><div class="m">${esc(sub)}</div>` + (short ? `<div class="lore">${esc(short)}</div>` : '')
    + (note ? `<div class="lorebody">${note}</div>` : `<div class="m lorenone">${editable ? 'ยังไม่มีประวัติ' : 'ยังไม่มีใครเขียนประวัติไว้'}</div>`)
    + (btn ? `<div class="btns"><button type="button" class="btn" data-note="${esc(n.key)}" data-nt="${esc(title)}">${btn}</button></div>` : '');
}
function loreShow(n) {
  LORE.cur = n; LORE.rect = n.rect; loreEl.innerHTML = loreCardHTML(n); loreEl.hidden = false;
  const r = n.rect, w = loreEl.offsetWidth, h = loreEl.offsetHeight, W = window.innerWidth, H = window.innerHeight;
  let top = r.bottom + 6; if (top + h > H - 6 && r.top - h - 6 >= 6) top = r.top - h - 6;
  loreEl.style.left = Math.max(6, Math.min(W - w - 6, r.left)) + 'px'; loreEl.style.top = Math.max(6, Math.min(H - h - 6, top)) + 'px';
}
function loreHide() { clearTimeout(LORE.t); clearTimeout(LORE.hide); LORE.t = LORE.hide = 0; LORE.cur = LORE.rect = null; loreEl.hidden = true; }
const loreInRect = (r, x, y, pad) => !!r && x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad;
__on(document, 'pointermove', e => {
  if (e.pointerType === 'touch') return;
  LORE.x = e.clientX; LORE.y = e.clientY;
  const onCard = !loreEl.hidden && loreEl.contains(e.target);
  if (onCard || (LORE.cur && loreInRect(LORE.rect, e.clientX, e.clientY, 3))) { clearTimeout(LORE.hide); LORE.hide = 0; clearTimeout(LORE.t); LORE.t = 0; return; }
  if (LORE.cur && !LORE.hide) LORE.hide = setTimeout(loreHide, LORE_LEAVE);
  clearTimeout(LORE.t); LORE.t = 0;
  if (!e.target || !e.target.closest || !e.target.closest('aside, #tip') || e.buttons) return;
  LORE.t = setTimeout(() => { LORE.t = 0; const n = loreAt(LORE.x, LORE.y); if (!n) return; if (LORE.cur && LORE.cur.key === n.key) { LORE.rect = n.rect; return; } clearTimeout(LORE.hide); LORE.hide = 0; loreShow(n); }, LORE_WAIT);
}, { passive: true });
__on(document, 'pointerdown', e => { if (!loreEl.contains(e.target)) loreHide(); }, true);
__on(document, 'wheel', e => { if (!loreEl.contains(e.target)) loreHide(); }, { passive: true, capture: true });
__on(document, 'scroll', () => loreHide(), true);
__on(window, 'keydown', e => { if (e.key === 'Escape' && !loreEl.hidden) loreHide(); });
loreEl.addEventListener('click', e => { if (e.target.closest('[data-note]')) setTimeout(loreHide, 0); });
loreEl.addEventListener('pointerleave', () => { if (LORE.cur && !LORE.hide) LORE.hide = setTimeout(loreHide, LORE_LEAVE); });

// ---- on the map: the ground's card carries the region's history, and a place name that is a region's name brings it ----
function loreZoneOfLabel(text) { text = String(text || '').trim(); if (!text) return null; for (const z of new Set([...Object.keys(ZONE || {}), ...ED.zinfo.keys()])) if (z !== '.' && zoneInfo(z).name === text) return z; return null; }
{
  const st = showTip; showTip = function (id, mx, my, e) {
    st.apply(this, arguments);
    try {
      const pk = pickAt(mx, my), lid = pk && pk.k === 'label' ? pk.id : null, lab = lid ? (visibleLabels().find(l => l.id === lid) || {}).text : '';
      const cut = t => t.length > 260 ? t.slice(0, 259) + '…' : t;
      const lt = lid ? noteText(noteOf('l:' + lid)) : '';   // v0.49.0: the place name's own history
      let add = lt ? `<div class="lorebit"><span class="s">${esc('ประวัติของ' + lab)}</span><div class="lore">${esc(cut(lt))}</div></div>` : '';
      const zl = lab ? loreZoneOfLabel(lab) : null, zc = zl || zoneOf(id);
      if (zc && zc !== '.') { const t = noteText(noteOf('z:' + zc)); if (t || zl) { const z = zoneInfo(zc); add += `<div class="lorebit"><span class="s">${esc(zl ? z.name : 'ประวัติของ' + z.name)}</span>`
        + (zl && z.lore ? ` · ${esc(z.lore)}` : '') + (t ? `<div class="lore">${esc(cut(t))}</div>` : '') + `</div>`; } }
      if (add) tip.set(tipBody.innerHTML + add, tipEl.style.getPropertyValue('--c'));
    } catch (err) { console.error('lore', err); }
  };
}
