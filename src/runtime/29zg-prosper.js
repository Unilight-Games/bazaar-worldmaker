
// ---------- prosperity (v0.23.0) ----------
// The owner asked (28 Nov 2026) for a measure of how prosperous each community and each state is, in five levels, set against the
// other communities and states of the whole map: where its economy and the life of its people stand overall.
// A community's score, 0 to 100: its income a head against the map's (on a log scale, so twice the mean is as far above as half
// is below), how well its people live, how settled they are, how much its table holds and how healthy they are, weighed 40, 25, 15, 10 and 10. Its level is
// where the score falls among every community of the map, by fifths; a level is held back a step where people plainly live badly
// (well-being under 30) and lifted a step where they plainly live well (over 80), so a map of equals is not split by force.
// A state's score is its communities' scores weighed by their people, placed in the same ranking of all communities.
// The weights and the two guards are Claude's.
const PROS = [
  // v0.35.1 (the owner, 2 Dec 2026): the level reads the whole life of a place (income, well-being, peace, food, health), so its
  // words name how a place fares, and none of them is a word of money or of hunger alone
  ['ตกต่ำ', '#b04a3c', 'ชีวิตในชุมชนแย่กว่าแทบทุกที่ในแผนที่ ทั้งรายได้ ความเป็นอยู่ ความสงบ อาหาร และสุขภาพ'],
  ['อับเฉา', '#c8853c', 'ชีวิตในชุมชนด้อยกว่าส่วนใหญ่ของแผนที่ในหลายด้าน'],
  ['กลางเกณฑ์', '#c8b450', 'อยู่กลาง ๆ ของแผนที่'],
  ['เฟื่องฟู', '#7cae58', 'ชีวิตในชุมชนดีกว่าส่วนใหญ่ของแผนที่ในหลายด้าน'],
  ['รุ่งโรจน์', '#3c9c8c', 'อยู่ในกลุ่มที่ชีวิตดีที่สุดของแผนที่ ทั้งรายได้ ความเป็นอยู่ ความสงบ อาหาร และสุขภาพ'],
];
let PROSY = { city: new Map(), state: new Map(), sorted: [] };
function prosApply(rows) {
  const city = new Map(), state = new Map(); if (!rows || !rows.length) { PROSY = { city, state, sorted: [] }; return; }
  let ppl = 0, inc = 0; for (const r of rows) { ppl += r.people; inc += r.inc; } const mean = ppl > 0 ? inc / ppl : 0;
  const sc = rows.map(r => {
    const y = r.people > 0 ? r.inc / r.people : 0, iy = mean > 0 && y > 0 ? clamp(50 + 25 * Math.log2(y / mean), 0, 100) : 0;
    const f = typeof foodOf === 'function' ? foodOf(r.c.id) : null, fd = f ? clamp(f.low.length * 6, 0, 100) : 50;
    const hl = r.health ? r.health.score : 60;   // v0.23.0: and health (29zk), a tenth
    return 0.4 * iy + 0.25 * clamp(r.well == null ? 50 : r.well, 0, 100) + 0.15 * clamp(r.stab == null ? 50 : r.stab, 0, 100) + 0.1 * fd + 0.1 * hl;
  });
  const sorted = sc.slice().sort((a, b) => a - b), n = sorted.length;
  const rank = v => { let lo = 0, hi = n; while (lo < hi) { const m = (lo + hi) >> 1; if (sorted[m] < v) lo = m + 1; else hi = m; } return n > 1 ? lo / (n - 1) : 0.5; };
  const tierOf = (v, well) => { let t = Math.min(4, Math.floor(rank(v) * 5 - 1e-9)); if (t < 0) t = 0; if (well != null && well < 30) t = Math.max(0, t - 1); if (well != null && well > 80) t = Math.min(4, t + 1); return t; };
  rows.forEach((r, k) => { const t = tierOf(sc[k], r.well); city.set(r.c.id, { score: sc[k], tier: t }); r.pros = t; if (r.s) { const o = state.get(r.s.id) || { s: r.s, w: 0, sum: 0, well: 0 }; o.w += r.people; o.sum += sc[k] * r.people; o.well += (r.well || 0) * r.people; state.set(r.s.id, o); } });
  for (const o of state.values()) { o.score = o.w > 0 ? o.sum / o.w : 0; o.tier = tierOf(o.score, o.w > 0 ? o.well / o.w : null); }
  PROSY = { city, state, sorted };
}
{ const inc = ecoIncome; ecoIncome = function (rows) { const out = inc(rows); prosApply(out); return out; }; }
const prosChip = t => `<span class="chip0 pros" style="border-color:${PROS[t][1]};color:${PROS[t][1]}" title="${esc(PROS[t][2])}">${esc(PROS[t][0])}</span>`;
const prosCity = id => { if (!PROSY.city.size && ECON) ecoIncome(ecoGdp()); return PROSY.city.get(id) || null; };
const prosState = id => { if (!PROSY.state.size && ECON) ecoIncome(ecoGdp()); return PROSY.state.get(id) || null; };
// in the state's chips, the community's card, the peek, and the GDP tab
{ const sc = stateChips; stateChips = function (s, cnt) { const p = prosState(s.id); return sc(s, cnt) + (p ? prosChip(p.tier) : ''); }; }
{ const px = peekCityExtra; peekCityExtra = (c, E) => { const p = prosCity(c.id); return px(c, E) + (p ? `<div class="m">ความรุ่งเรือง: <b style="color:${PROS[p.tier][1]}">${esc(PROS[p.tier][0])}</b></div>` : ''); }; }
{
  const anchor = $('cfFood'); if (anchor && !$('cfPros')) { const d = document.createElement('div'); d.className = 'optrow'; d.id = 'cfPros'; anchor.insertAdjacentElement('beforebegin', d); }
  const fill = () => { const box = $('cfPros'); if (!box) return; const p = sel ? prosCity(sel) : null; if (!p) { box.hidden = true; box.innerHTML = ''; return; } box.hidden = false;
    box.innerHTML = `<div class="tr"><b>ความเจริญรุ่งเรือง</b> ${prosChip(p.tier)} <small>คะแนน ${Math.round(p.score)} จาก 100 · ระดับ ${p.tier + 1} จาก 5</small></div><div class="tr w">${esc(PROS[p.tier][2])}</div>`; };
  const rf = refreshForm; refreshForm = function () { rf(); fill(); };
  const rt = renderTradeCard; renderTradeCard = function () { rt(); if (mode === 'city') fill(); };
}
{ const g = ecoGdpHTML; ecoGdpHTML = function () { return g() + prosGdpHTML(); }; }
function prosGdpHTML() {
  if (!ECON) return ''; ecoIncome(ecoGdp()); const cnt = [0, 0, 0, 0, 0]; for (const p of PROSY.city.values()) cnt[p.tier]++;
  const st = [...PROSY.state.values()].sort((a, b) => b.score - a.score);
  return `<h4>ความเจริญรุ่งเรือง</h4><div class="tr w">ชุมชนแต่ละระดับ: ${PROS.map((p, t) => `${prosChip(t)} ${cnt[t]}`).join(' ')}</div>`
    + (st.length ? st.map(o => `<div class="tr"><i class="sdot" style="background:${o.s.color}"></i><a href="#" data-sopen="${o.s.id}">${esc(o.s.name)}</a> ${prosChip(o.tier)} <small>คะแนน ${Math.round(o.score)}</small></div>`).join('') : '')
    + `<p class="note">คะแนนรวมรายได้ต่อหัวเทียบค่าเฉลี่ยของแผนที่ (40%) ความเป็นอยู่ (25%) เสถียรภาพ (15%) ความหลากหลายของอาหาร (10%) และสุขภาพ (10%) แล้วจัดระดับตามอันดับในหมู่ชุมชนทั้งแผนที่ทีละหนึ่งในห้า รัฐใช้คะแนนเฉลี่ยของชุมชนถ่วงด้วยประชากร</p>`;
}
