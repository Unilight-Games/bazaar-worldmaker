// ---------- icons on the tabs, the map modes and the figures (v0.27.1) ----------
// Each tab of the economy, each map mode and each figure of a community wears an icon from the owner's set (29zz), so the
// eye finds them before it reads them. The words stay beside every icon.
const ICTAB = { goods: 'wheat', cats: 'price-tag', states: 'flying-flag', adm: 'castle', cul: 'family-tree', rel: 'church', kin: 'dna2', army: 'crossed-swords', food: 'knife-fork', orgs: 'gear-hammer', gdp: 'coins', tune: 'gears' };
const ICMM = { '': 'mountains', st: 'flying-flag', a0: 'castle', a1: 'castle', a2: 'castle', cul: 'family-tree', rel: 'church', kin: 'dna2' };
const ICSTAT = { health: 'heart-beats', well: 'house', stab: 'scales', unrest: 'fist', safety: 'checked-shield', lit: 'book-cover', control: 'castle', grow: 'family-house', food: 'wheat', legit: 'crown' };
function icDress(root, sel, key, map) { if (!root) return; for (const b of root.querySelectorAll(sel)) { if (b.querySelector('svg.ico')) continue; const n = map[b.dataset[key]]; if (n) b.insertAdjacentHTML('afterbegin', ico(n)); } }
{ const er = ecoRender; ecoRender = function () { const v = er.apply(this, arguments); icDress($('ecoTab'), 'button[data-t]', 't', ICTAB); return v; }; }
{ const mr = mapModeRender; mapModeRender = function () { const v = mr.apply(this, arguments); icDress(mmEl, 'button[data-mm]', 'mm', ICMM); return v; }; }
{ const sl = statLine; statLine = function (st, id, scope) { const h = sl(st, id, scope); return ICSTAT[st] ? h.replace('<span class="sname">', '<span class="sname">' + ico(ICSTAT[st])) : h; }; }
icDress($('ecoTab'), 'button[data-t]', 't', ICTAB);
