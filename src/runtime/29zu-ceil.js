// ---------- ceilings: how high a community's figures can climb (v0.26.1) ----------
// The owner (29 Nov 2026): literacy should reach 100, but each step of its ceiling is unlocked by a kind of school; and the
// same for the community's other figures. A figure is worked out as before, then held under the highest ceiling the
// community has unlocked: reading by its schools and the state's policy, health by its healers, waterworks and hospitals,
// safety by its walls and forts. A ceiling the owner's lock goes past does not hold it: the owner's word stands.
// Well-being and the state's control are left without ceilings: the first comes from income and goods, the second from
// distance and seats of government, neither from a building. The steps and their heights are Claude's.
const CEIL = {
  lit: { name: 'การรู้หนังสือ', steps: [
    [25, 'ไม่มีที่สอนหนังสือ', () => true],
    [35, 'โรงฝึกช่างของกิลด์', h => h.edu('guild')],
    [50, 'โรงเรียนวัด อาราม หรือรัฐฝากศาสนาสอน', h => h.edu('temple') || h.kind('monastery') || h.pol('temple') || h.pol('elite')],
    [75, 'โรงเรียนของเมือง หรือโรงเรียนหลวง', h => h.edu('town') || h.pol('public')],
    [100, 'สถาบันวิชาการ', h => h.edu('academy')],
  ] },
  health: { name: 'สุขภาพ', steps: [
    [60, 'ไม่มีหมอและสาธารณสุข', () => true],
    [70, 'หมอพื้นบ้าน หมอของศาสนา หรือกฎสุขอนามัยของรัฐ', h => h.bel('folkmed') || h.bel('healers') || h.san()],
    [80, 'บ่อน้ำ คูระบายน้ำ หรือประปา', h => h.built('water') || h.tr('sewer')],
    [90, 'โรงหมอหรือโรงพยาบาล', h => h.tr('hospital')],
    [100, 'สถาบันวิชาการ', h => h.edu('academy')],
  ] },
  safety: { name: 'ความปลอดภัย', steps: [
    [65, 'ไม่มีเครื่องป้องกัน', () => true],
    [75, 'รั้วและกำแพงดิน', h => h.built('wall')],
    [85, 'กำแพงเมือง', h => h.tr('wall')],
    [100, 'ป้อมปราการ', h => h.tr('fort')],
  ] },
};
function ceilHas(id) {
  const v = visibleCities().find(c => c.id === id), s = typeof govState === 'function' ? govState(id) : null, b = typeof belCity === 'function' ? belCity(id) : null;
  const inst = typeof eduInst === 'function' ? eduInst(id) : [], tr = comTrX(id, v && v.kind), btr = [...(b && b.rel ? b.rel.tr : []), ...(b && b.cul ? b.cul.tr : [])];
  return { edu: k => inst.includes(k), kind: k => !!v && v.kind === k, pol: k => !!s && s.sys !== 'anar' && s.edu === k, bel: t => btr.includes(t), san: () => !!s && s.san && s.san !== 'none', tr: k => tr.includes(k), built: k => typeof growHas === 'function' && growHas(id, k) };
}
function ceilOf(st, id) {
  const C = CEIL[st]; if (!C) return null; const h = ceilHas(id); let at = 0;
  C.steps.forEach((s, i) => { if (s[2](h) && s[0] > C.steps[at][0]) at = i; });
  const v = C.steps[at][0], next = C.steps.filter(s => s[0] > v);
  return { v, by: C.steps[at][1], next: next.length ? next[0] : null, all: C.steps.map(s => [s[0], s[1], s[0] <= v]) };
}
const ceilPart = (st, o) => 'เพดาน' + CEIL[st].name + ' ' + o.v + ' (' + o.by + ')';
// reading and safety, on the year's figures; health, on the community's
function ceilYear() {
  for (const [id, x] of DYN.city) {
    for (const [st, f, P] of [['lit', 'lit', 'lParts'], ['safety', 'sf', 'sParts']]) {
      if (lockOf(st, id)) continue; const c = ceilOf(st, id); if (!c || !(x[f] > c.v)) continue;
      x[P].push([ceilPart(st, c), Math.round((c.v - x[f]) * 10) / 10, 'ceil']); x[f] = c.v;
    }
  }
}
{ const dy = dynYear; dynYear = function (rows) { dy(rows); try { ceilYear(); } catch (err) { console.error('ceil', err); } }; }
{ const ho = healthOf; healthOf = function (r, k) {
  const H = ho(r, k), id = r.c.id; if (lockOf('health', id)) return H; const c = ceilOf('health', id); if (!c || !(H.score > c.v)) return H;
  H.parts.push([ceilPart('health', c), Math.round((c.v - H.score) * 10) / 10, 'ceil']); H.score = c.v; return hRedo(H, id);
}; }
// in the figure's row: the ceiling on the bar, and what unlocks the next step
SRCK.ceil = ['เพดาน', '#8a8f99'];
{ const sg = statGet; statGet = function (st, id) {
  const o = sg(st, id); if (!o || !CEIL[st] || o.locked) return o; const c = ceilOf(st, id); if (!c) return o;
  o.cap = c.v; const t = 'เพดาน ' + c.v + ' ได้จาก ' + c.by + (c.next ? ' · ปลดถึง ' + c.next[0] + ' ด้วย ' + c.next[1] : '');
  o.extra = (o.extra ? o.extra + ' · ' : '') + t; return o;
}; }
