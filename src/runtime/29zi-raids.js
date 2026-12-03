
// ---------- raiding (v0.23.0) ----------
// The owner asked (28 Nov 2026) for raiders: tribal states raid their neighbours more than others; the land beside a raiding state
// becomes a danger zone, a raiding ground, where communities lose goods; a community holds them off only with a strong army of its
// state or troops and works of its own; a safe community pushes its safety out around it; a raider with many or good troops
// reaches further; where safety and raiding meet, they weigh their strength and push each other back.
// How it is reckoned each year, after the trade and the armies:
//   raiders   each state's will to raid comes from its form of government (a council of tribes and a khanate most, a land without
//             a state much, a feudal kingdom or a junta some, the rest little), or from what the owner set; times the strength of
//             its army is its raiding strength. Allies are not raided, nor its own land.
//   reach     from the raider's own edge, over the land of others, as far as its strength carries: three hexes for each doubling
//             of twice its strength against the map's mean army, up to fourteen (under a hex and a half, no raiding ground); walls, moats and fences on the way slow it
//   safety    every community not of the raider has a strength of its own: its state's army (its garrison seats most), a fort, a
//             ring of walls, the works on the edges near it, and its size; it spreads as far as that strength carries
//   the front at each hex the raiders' pressure, falling off with the distance, is weighed against the safety there; the raiding
//             ground is the hexes where the raiders win, reached from the raider's own edge only through hexes they also win,
//             so a ring of safe communities holds the raiders back behind it
//   loss      a community on the raiding ground loses a share of its year's income, more where the raiders win by more (6% to
//             35%); seven tenths of it goes to the raider's communities, by their people; its people live worse by a point
//             for every 2% lost; and where the raider keeps slaves, some of its people are carried off as captives
// Every number is Claude's, for the owner to tune in the numbers tab.
Object.assign(ETUNE, {
  raidReach: [1, 0, 4, 0.05, 'คูณระยะที่ผู้ปล้นแผ่เขตปล้นออกไป', 'การปล้นสะดม'],
  raidSafe: [1, 0, 4, 0.05, 'คูณกำลังและรัศมีความปลอดภัยของชุมชน', 'การปล้นสะดม'],
  raidTake: [1, 0, 4, 0.05, 'คูณส่วนของรายได้ที่ชุมชนในเขตปล้นเสียไป', 'การปล้นสะดม'],
  raidCapt: [0.01, 0, 0.1, 0.001, 'ส่วนของคนในชุมชนที่ถูกปล้นซึ่งถูกจับเป็นเชลย เมื่อรัฐผู้ปล้นถือทาสได้', 'การปล้นสะดม'],
});
const RAIDGOV = { tribal: 1, khanate: 1.2, feudal: 0.35, junta: 0.4, mandala: 0.3, empire: 0.25, company: 0.2, elective: 0.2, absmon: 0.15, theocracy: 0.15 };
const ERAID = { auto: ['ตามระบอบการปกครอง', ''], never: ['ไม่ปล้น', 0], low: ['ปล้นบ้าง', 0.4], high: ['ปล้นเป็นอาชีพ', 1.3] };
function raidWill(s) { if (!s) return 0; if (ERAID[s.raid] && s.raid !== 'auto') return ERAID[s.raid][1]; if (s.sys === 'anar') return 0.8; return RAIDGOV[s.gov] != null ? RAIDGOV[s.gov] : 0.08; }
let RAID = { key: '', zone: new Int16Array(0), safe: new Float32Array(0), press: new Float32Array(0), by: new Map(), st: new Map(), cap: null }, raidShow = false;
function raidHeap() { const H = []; return { push(t, i) { H.push([t, i]); let q = H.length - 1; while (q) { const p = (q - 1) >> 1; if (H[p][0] <= H[q][0]) break; [H[p], H[q]] = [H[q], H[p]]; q = p; } }, pop() { const t = H[0], l = H.pop(); if (H.length) { H[0] = l; let q = 0; for (;;) { const x = 2 * q + 1, y = x + 1; let m = q; if (x < H.length && H[x][0] < H[m][0]) m = x; if (y < H.length && H[y][0] < H[m][0]) m = y; if (m === q) break; [H[m], H[q]] = [H[q], H[m]]; q = m; } } return t; }, get n() { return H.length; } }; }
function raidCompute() {
  const E = ECON; if (!E || !ECO.states.length) { RAID = { key: '', zone: new Int16Array(N).fill(-1), safe: new Float32Array(N), press: new Float32Array(N), by: new Map(), st: new Map(), cap: null }; return RAID; }
  const key = E.ver + '|' + (typeof edgeStamp !== 'undefined' ? edgeStamp : 0) + '|' + ARMY.ver + '|' + ECO.states.map(s => s.id + (s.gov || '') + (s.raid || '') + s.sys + JSON.stringify(s.rel)).join() + '|' + ['raidReach', 'raidSafe', 'raidTake'].map(TU).join();
  if (RAID.key === key) return RAID;
  const pows = [...ARMY.st.values()].map(R => R.pow).filter(x => x > 0), ref = pows.length ? pows.reduce((a, b) => a + b, 0) / pows.length : 1;   // the map's mean army
  const stix = new Map(ECO.states.map((s, i) => [s.id, i])), friend = (a, b) => a === b || (a && b && (a.rel[b.id] === 'ally' || b.rel[a.id] === 'ally'));
  const edgeSlow = (u, k) => (typeof EDGEC !== 'undefined' ? EDGEC[u * 6 + k] : 0);
  // the raiders' pressure, from each raider's own edge
  const press = new Float32Array(N), who = new Int16Array(N).fill(-1), stat = new Map();
  for (const s of ECO.states) {
    const R = ARMY.st.get(s.id);
    // v0.46.1: the herders of a tribal state or a khanate (or a state the owner set to raid for a living) ride out on their own
    // horses with their own bows: past the men the treasury pays, the rest of what its people can field raid at half strength.
    // Since the armies were bought with money (v0.32.0) a poor khanate fielded a few hundred and raided no one (t78)
    const levy = R && HOOK.on('levyRaid') && (raidWill(s) >= 1 || s.raid === 'high') && R.men > 0 ? 0.5 * R.pow / R.men * Math.max(0, R.want - R.men) : 0;
    const will = raidWill(s), R2 = R, pow = R2 ? R2.pow + levy : s.sys === 'anar' ? ref * 0.5 : 0, str = will * pow; if (!(str > 0)) continue;
    const reach = clamp(3 * Math.log2(1 + 2 * str / Math.max(1e-9, ref)) * TU('raidReach'), 0, 14); if (reach < 1.5) continue;   // a state that hardly raids reaches under a hex and a half: no raiding ground
    const dist = new Float32Array(N).fill(Infinity), H = raidHeap();
    for (let i = 0; i < N; i++) { if (ECO.cells[i] !== s.id || isW(eff(i))) continue; for (let k = 0; k < 6; k++) { const v = NB[i * 6 + k]; if (v < 0 || isW(eff(v))) continue; const z = ECO.cells[v], o = z && z !== '.' ? ECO.states[stix.get(z)] : null; if (z === s.id || friend(s, o)) continue; const t = 1 + edgeSlow(i, k); if (t < dist[v]) { dist[v] = t; H.push(t, v); } } }
    while (H.n) { const [t, u] = H.pop(); if (t > dist[u] || t > reach) continue; for (let k = 0; k < 6; k++) { const v = NB[u * 6 + k]; if (v < 0 || isW(eff(v))) continue; const z = ECO.cells[v], o = z && z !== '.' ? ECO.states[stix.get(z)] : null; if (z === s.id || friend(s, o)) continue; const nt = t + (eff(v) === 'M' ? 2 : 1) + edgeSlow(u, k); if (nt < dist[v] && nt <= reach) { dist[v] = nt; H.push(nt, v); } } }
    let n = 0; for (let i = 0; i < N; i++) { if (!(dist[i] <= reach)) continue; const p = str * (1 - dist[i] / (reach + 1)); if (p > press[i]) { press[i] = p; who[i] = stix.get(s.id); } n++; }
    stat.set(s.id, { s, will, pow, str, reach, hexes: 0, cities: 0, took: 0, capt: 0, ground: n });
  }
  // the safety of every community, spread round it
  const safe = new Float32Array(N), cs = E.cities;
  for (let k = 0; k < cs.length; k++) {
    const c = cs[k], h = c.h != null ? c.h : hexAt(c.x, c.y); if (h < 0) continue; const s = c.sto || null, R = s ? ARMY.st.get(s.id) : null;
    const garrison = R ? R.pow * (R.seats.includes(c.id) ? (R.seats[0] === c.id ? 0.4 : 0.6 / Math.max(1, R.seats.length - 1)) : 0.08 / Math.max(1, cs.length / Math.max(1, ECO.states.length))) : 0;
    const tr = comTr(c.id), works = typeof edgeDefOf === 'function' && ECO.edges.size ? edgeDefOf(c).def : 0;
    const D = (garrison + ref * (0.04 * Math.sqrt(Math.max(0.1, c.pop)) + (c.kind === 'fort' ? 0.3 : 0) + (tr.includes('fort') ? 0.25 : 0) + (tr.includes('wall') ? 0.2 : 0) + (tr.includes('island') && HOOK.on('waterTown') ? 0.3 : 0) + 0.05 * works)) * TU('raidSafe');
    const rad = clamp(1 + 2 * Math.log2(1 + D / Math.max(1e-9, ref)), 0, 8), ring = brush(h, Math.ceil(rad) + 1);
    for (const i of ring) { const d = Math.hypot(CX[i] - CX[h], CY[i] - CY[h]) / DY; if (d > rad) continue; const v = D * (1 - d / (rad + 1)); if (v > safe[i]) safe[i] = v; }
  }
  // the front: the hexes the raiders win, reached from their edge through such hexes only
  const zone = new Int16Array(N).fill(-1), q = [];
  for (let i = 0; i < N; i++) { if (who[i] < 0 || press[i] <= safe[i]) continue; const sid = ECO.states[who[i]].id; let edge = false; for (let k = 0; k < 6 && !edge; k++) { const v = NB[i * 6 + k]; if (v >= 0 && ECO.cells[v] === sid) edge = true; } if (edge) { zone[i] = who[i]; q.push(i); } }
  for (let h = 0; h < q.length; h++) { const u = q[h]; for (let k = 0; k < 6; k++) { const v = NB[u * 6 + k]; if (v < 0 || zone[v] >= 0 || who[v] !== zone[u] || press[v] <= safe[v]) continue; zone[v] = zone[u]; q.push(v); } }
  for (let i = 0; i < N; i++) if (zone[i] >= 0) { const o = stat.get(ECO.states[zone[i]].id); if (o) o.hexes++; }
  RAID = { key, zone, safe, press, by: new Map(), st: stat, cap: null, ref }; return RAID;
}
// the year's losses, in the people's income, before their lot is reckoned (29g)
{
  const sa = socApply; socApply = function (rows) {
    const Rd = raidCompute(); Rd.by.clear(); Rd.cap = new Float64Array(rows.length); for (const o of Rd.st.values()) { o.cities = 0; o.took = 0; o.capt = 0; }
    if (Rd.st.size && rows.length) {
      const gain = new Map();
      rows.forEach((r, k) => {
        const c = r.c, h = c.h != null ? c.h : hexAt(c.x, c.y); if (h < 0) return; const z = Rd.zone[h]; if (z < 0) return; const s = ECO.states[z]; if (!s) return;
        const win = clamp((Rd.press[h] - Rd.safe[h]) / Math.max(1e-9, Rd.press[h]), 0, 1), share = clamp((0.06 + 0.29 * win) * TU('raidTake'), 0, 0.6), lost = Math.max(0, r.inc) * share;
        r.inc -= lost; r.raid = { by: s, share, lost }; const o = Rd.st.get(s.id); o.cities++; o.took += lost; gain.set(s.id, (gain.get(s.id) || 0) + 0.7 * lost);
        const law = s.sys === 'anar' ? 'free' : s.slave; if (law && law !== 'abol') { const n = r.people * TU('raidCapt') * (0.5 + win); r.raid.capt = n; o.capt += n; Rd.by.set(k, { s, n }); }
      });
      for (const [sid, g] of gain) { const mine = rows.map((r, k) => [r, k]).filter(([r]) => r.s && r.s.id === sid), tot = mine.reduce((a, [r]) => a + r.people, 0); if (!(tot > 0)) continue; for (const [r] of mine) { r.inc += g * r.people / tot; r.raidGot = (r.raidGot || 0) + g * r.people / tot; } }
      // the captives go to the raider's greatest communities, where its law lets them be held or sold
      for (const [k, x] of Rd.by) { const mine = rows.map((r, j) => [r, j]).filter(([r]) => r.s && r.s.id === x.s.id).sort((a, b) => b[0].people - a[0].people).slice(0, 3); if (!mine.length) continue; for (const [, j] of mine) Rd.cap[j] += x.n / mine.length; rows[k].people = Math.max(1, rows[k].people - x.n); }
    }
    const out = sa(rows);
    rows.forEach(r => { if (!r.raid) return; const pen = Math.round(r.raid.share * 50 * 10) / 10; r.well = clamp((r.well || 0) - pen, 0, 100); if (r.wellWhy) r.wellWhy.push(['ถูก' + r.raid.by.name + 'ปล้นสะดม', -pen]); });
    return out;
  };
}
// ---- on the map: the raiding grounds in the raider's colour, hatched; the safe ground round the communities faintly ----
let raidCv = null, raidCvKey = '';
function raidSheet() {
  const Rd = RAID, key = Rd.key + '|' + ECO.states.map(s => s.color).join(); if (raidCv && raidCvKey === key) return raidCv; raidCvKey = key;
  if (!raidCv) { raidCv = document.createElement('canvas'); raidCv.width = Math.max(1, Math.ceil(G.w / (2 * SHK))); raidCv.height = Math.max(1, Math.ceil(G.h / (2 * SHK))); }
  const c = raidCv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, raidCv.width, raidCv.height); c.setTransform(0.5 / SHK, 0, 0, 0.5 / SHK, 0, 0);
  c.beginPath(); for (let i = 0; i < N; i++) if (Rd.safe[i] > 0 && Rd.zone[i] < 0 && !isW(eff(i)) && Rd.safe[i] >= Rd.press[i]) hexPath(c, i, 1.02); c.fillStyle = 'rgba(120,200,170,.16)'; c.fill();
  const by = new Map(); for (let i = 0; i < N; i++) if (Rd.zone[i] >= 0) (by.get(Rd.zone[i]) || by.set(Rd.zone[i], []).get(Rd.zone[i])).push(i);
  for (const [z, hs] of by) {
    const s = ECO.states[z]; if (!s) continue; c.save(); c.beginPath(); for (const i of hs) hexPath(c, i, 1.02); c.globalAlpha = 0.28; c.fillStyle = s.color; c.fill(); c.globalAlpha = 1; c.clip();
    c.beginPath(); for (let x = -G.h; x < G.w; x += R * 1.1) { c.moveTo(x, 0); c.lineTo(x + G.h, G.h); } c.lineWidth = R * 0.22; c.strokeStyle = 'rgba(150,20,20,.55)'; c.stroke(); c.restore();
  }
  return raidCv;
}
{ const dg = drawOverGround; drawOverGround = function (c, w, h, live) { if (dg) dg(c, w, h, live); if (!live || !raidShow || !ECON) return; raidCompute(); if (!RAID.st.size) return; const s = raidSheet(); c.drawImage(s, 0, 0, s.width * 2 * SHK, s.height * 2 * SHK); }; }
{
  const ctl = document.querySelector('#mapbox .ctl'); if (ctl && !$('raidBtn')) { const b = document.createElement('button'); b.type = 'button'; b.id = 'raidBtn'; b.setAttribute('aria-pressed', 'false'); b.textContent = 'เขตปล้น'; b.title = 'แสดงเขตปล้นสะดม (ลายเส้นสีของรัฐผู้ปล้น) และพื้นที่ปลอดภัยรอบชุมชน'; ctl.insertBefore(b, $('seasonBtn')); b.onclick = () => { raidShow = !raidShow; b.setAttribute('aria-pressed', String(raidShow)); requestDraw(); }; }
}
{ const px = peekCityExtra; peekCityExtra = (c, E) => { if (!ECON || !RAID.st.size) return px(c, E); const h = c.h != null ? c.h : hexAt(c.x, c.y), z = h >= 0 ? RAID.zone[h] : -1; return px(c, E) + (z >= 0 && ECO.states[z] ? `<div class="s">ในเขตปล้นของ${esc(ECO.states[z].name)}</div>` : h >= 0 && RAID.press[h] > 0 ? `<div class="s">ต้านการปล้นไว้ได้</div>` : ''); }; }
// ---- in a state's card and the GDP tab ----
$('ecobody').addEventListener('change', e => {
  const el = e.target; if (!editable || el.dataset.f !== 'sraid') return; const box0 = el.closest('[data-s]'), s = box0 && ECO.states.find(x => x.id === box0.dataset.s); if (!s || !ERAID[el.value]) return;
  if (el.value === 'auto') delete s.raid; else s.raid = el.value; ecoChanged(false); ecoRender();
});
{ const ld = ecoLoad; ecoLoad = function (b) { ld(b); const raw = new Map(((b && Array.isArray(b.states)) ? b.states : []).filter(x => x && typeof x.id === 'string').map(x => [x.id, x])); for (const s of ECO.states) { const r = raw.get(s.id); if (r && ERAID[r.raid] && r.raid !== 'auto') s.raid = r.raid; } }; }
function raidStateHTML(s) {
  const dis = editable ? '' : ' disabled', o = RAID.st.get(s.id), cur = s.raid || 'auto', will = raidWill(s);
  let h = `<label class="ef"><span>การปล้นสะดม</span><select data-f="sraid"${dis}>${Object.entries(ERAID).map(([k, v]) => `<option value="${k}"${k === cur ? ' selected' : ''}>${v[0]}</option>`).join('')}</select></label>`;
  h += `<div class="tr w">${cur === 'auto' ? 'ตามระบอบ: ' + (will >= 1 ? 'ปล้นบ่อย' : will >= 0.3 ? 'ปล้นบ้าง' : will > 0.1 ? 'ปล้นนาน ๆ ครั้ง' : 'แทบไม่ปล้น') + ' · ' : ''}${o ? `ปล้นได้ไกล ${o.reach.toFixed(1)} ช่อง เขตปล้นตอนนี้ ${o.hexes} ช่อง ${o.cities} ชุมชน ได้ของ ${ecoNumF(o.took * 0.7)} ${esc(ECO.central.name)}${o.capt >= 1 ? ` เชลย ${ecoNumF(Math.round(o.capt))} คน` : ''}` : 'ปีนี้ไม่ได้ปล้นใคร'}</div>`;
  const hit = [...RAID.st.values()].filter(x => x.s !== s);
  if (ECON && hit.length) { let n = 0; for (const c of ECON.cities) if (c.sto === s) { const hh = c.h != null ? c.h : hexAt(c.x, c.y); if (hh >= 0 && RAID.zone[hh] >= 0) n++; } if (n) h += `<div class="tr w neg">ชุมชนของรัฐนี้ ${n} แห่งอยู่ในเขตปล้นของรัฐอื่น เพิ่มกองทัพ ป้อม หรือกำแพงเพื่อดันเขตปล้นออกไป</div>`; }
  return h;
}
{ const g = ecoGdpHTML; ecoGdpHTML = function () { return g() + raidGdpHTML(); }; }
function raidGdpHTML() {
  if (!ECON) return ''; ecoIncome(ecoGdp()); const L = [...RAID.st.values()].filter(o => o.hexes || o.cities).sort((a, b) => b.took - a.took); if (!L.length) return '';
  return `<h4>การปล้นสะดม</h4>` + L.map(o => `<div class="tr"><i class="sdot" style="background:${o.s.color}"></i><a href="#" data-sopen="${o.s.id}">${esc(o.s.name)}</a> <span class="w">เขตปล้น ${o.hexes} ช่อง · ${o.cities} ชุมชน · ได้ ${ecoNumF(o.took * 0.7)} ${esc(ECO.central.name)}${o.capt >= 1 ? ` · เชลย ${ecoNumF(Math.round(o.capt))} คน` : ''}</span></div>`).join('')
    + `<p class="note">กดปุ่ม "เขตปล้น" บนแผนที่เพื่อดูเขตปล้น (ลายเส้นสีของรัฐผู้ปล้น) และพื้นที่ปลอดภัยรอบชุมชน (สีเขียวจาง)</p>`;
}
