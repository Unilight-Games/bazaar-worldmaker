// ---------- an organisation's treasury, and the goods it sells cheaper to a class (v0.24.0) ----------
// The owner (29 Nov 2026): an organisation should be able to lower the price of goods, so that some class can reach them, and
// have a treasury of its own. Its treasury opens with its founding capital and takes in what its branches send home (which
// used to go to the head office town). Out of it the organisation pays the discount: in each of its towns the chosen class
// (or everyone) buys the goods the organisation works with that much cheaper, and the organisation makes up the difference.
// When the treasury cannot cover all of it the discount shrinks to what it can pay. With the timeline on, what is left is
// carried to the next year; with it off, each year starts again from the founding capital.
let ORGBANK = new Map();                             // organisation → { start, in, want, pay, end, ratio, towns, by: Map(row → paid) }
const orgBankStart = o => { const D = dynC(); return D && D.otr && D.otr[o.id] != null ? D.otr[o.id] : o.base || 0; };
function orgBankYear(rows) {
  ORGBANK = new Map(); const E = ECON; if (!E || !rows || !rows.length || !ECO.orgs.length) return;
  const per = ECO.central.per, k2 = new Map(E.cities.map((c, k) => [c.id, k]));
  for (const o of ECO.orgs) {
    const B = { start: orgBankStart(o), in: ORGREM.get(o.id) || 0, want: 0, pay: 0, end: 0, ratio: 0, towns: 0, by: new Map() };
    if (o.cut > 0) for (const id of o.seats) {
      const k = k2.get(id); if (k == null) continue; const r = rows[k], c = E.cities[k]; if (!r) continue; let spend = 0;
      for (const cat of ECATS) { if (!orgFor(o, cat) || ECAT[cat].people) continue; const g = E.got[k] && E.got[k][cat]; if (!(g > 0)) continue; spend += g * (E.P1[k][cat] || 1) * ECAT[cat].v * catPV(E, k, cat) * per; }
      const share = !o.to ? 1 : r.clsW && r.clsW[o.to] != null ? r.clsW[o.to] : 0, w = spend * share * o.cut * orgAt(o, c);
      if (w > 0) { B.by.set(k, w); B.want += w; B.towns++; }
    }
    const have = Math.max(0, B.start + B.in); B.pay = Math.min(B.want, have); B.ratio = B.want > 0 ? B.pay / B.want : 0; B.end = B.start + B.in - B.pay;
    for (const [k, w] of B.by) B.by.set(k, w * B.ratio);
    ORGBANK.set(o.id, B);
  }
  // the class that buys cheaper is that much better off
  for (const o of ECO.orgs) {
    const B = ORGBANK.get(o.id); if (!B || !B.pay) continue;
    for (const [k, S] of B.by) {
      const r = rows[k]; if (!r || !(S > 0)) continue; r.inc += S; r.orgCut = (r.orgCut || 0) + S;
      const qs = o.to ? [o.to] : ['hi', 'mid', 'low', 'poor'];
      if (r.cls) { const ws = qs.map(q => r.clsW && r.clsW[q] || 0), wt = ws.reduce((a, x) => a + x, 0) || 1;
        qs.forEach((q, i) => { const g = r.cls[q]; if (!g || !(g.n > 0.5)) return; const s = S * ws[i] / wt, inc0 = Math.max(1e-9, g.inc); g.inc += s; const dw = 12 * Math.log2((inc0 + s) / inc0); g.well = clamp(g.well + dw, 0, q === 'poor' ? 30 : 100);
          const add = G => { const a = G && G[q]; if (a) { a.inc += s; a.wn += dw * g.n; } }; if (SOC && SOC.cls) add(SOC.cls); const bk = r.s && SOC && SOC.books.get(r.s.id); if (bk && bk.cls) add(bk.cls); }); }
      const v = clamp(20 * S / Math.max(1e-9, Math.abs(r.inc)), 0, 4); if (v >= 0.3) { r.well = clamp((r.well || 0) + v, 0, 100); if (r.wellWhy) r.wellWhy.push(['ส่วนลดจาก' + o.name, Math.round(v * 10) / 10]); }
    }
  }
}
{ const inc = ecoIncome; ecoIncome = function (rows) { const out = inc(rows); try { orgBankYear(out); } catch (err) { console.error('orgbank', err); } return out; }; }
{ const sa = simAdvance; simAdvance = function (C, E) { const N = sa(C, E); if (N.dyn && ORGBANK.size) { N.dyn.otr = {}; for (const [id, B] of ORGBANK) N.dyn.otr[id] = Math.round(B.end); } return N; }; }
function orgBankHTML(o) {
  if (!ECON) return ''; if (!ORGBANK.size) ecoIncome(ecoGdp()); const B = ORGBANK.get(o.id); if (!B) return '';
  const on = !!dynC(), cn = esc(ECO.central.name);
  return `<div class="tr"><b>คลังขององค์กร</b> ${on ? 'ต้นปี' : 'ทุนตั้งต้น'} ${ecoNumF(B.start)} · รับจากสาขา ${ecoNumF(B.in)} · จ่ายส่วนลด ${ecoNumF(B.pay)} · ${on ? 'เหลือยกไปปีหน้า' : 'เหลือ'} <b>${ecoNumF(B.end)}</b> ${cn}</div>`
    + (o.cut > 0 ? `<div class="tr w">${B.towns ? `ลดราคา${o.cat ? esc(ECAT[o.cat] ? ECAT[o.cat].name : o.cat) : 'สินค้าทุกประเภท'}ให้${esc(OCUTTO[o.to || ''])}ใน ${B.towns} เมือง ต้องใช้ปีละ ${ecoNumF(B.want)}${B.ratio < 0.999 ? ` คลังจ่ายได้ ${Math.round(B.ratio * 100)}% จึงลดได้จริงราว ${Math.round(o.cut * B.ratio * 100)}%` : ` ลดได้เต็ม ${Math.round(o.cut * 100)}%`}` : 'ยังไม่มีเมืองที่ชนชั้นนี้ซื้อสินค้าขององค์กร'}</div>` : '')
    + (on ? '' : `<p class="note">เปิดไทม์ไลน์แล้วเงินที่เหลือในคลังจะยกไปปีถัดไป</p>`);
}
