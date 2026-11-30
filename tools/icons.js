// picks the icons the interface uses out of the owner's icon file (game-icons.net, CC BY 3.0) into src/runtime/29zz-icons.js
// node tools/icons.js <flag-icons.js>
const fs = require('fs'); global.window = {}; require(require('path').resolve(process.argv[2])); const F = window.FED_ICONS, m = new Map(F.list.map(x => [x[0], x[1]]));
const want = 'wheat flying-flag castle family-tree church dna2 crossed-swords knife-fork gear-hammer coins gears house scales heart-beats fist book-cover family-house crown mountains muscle-up egg-clutch brain drama-masks crystal-ball granary hammer-nails vote gavel mailed-fist scroll-quill well road stone-wall chest barn locked-chest crystal-cluster price-tag cargo-crate checked-shield meat fireplace campfire footsteps fur-shirt night-sleep wood-cabin wood-pile goblin-camp camping-tent volcano thermometer-hot snowflake-1'.split(' ');
const out = {}; for (const w of want) { if (!m.has(w)) throw new Error('missing ' + w); out[w] = m.get(w); }
fs.writeFileSync('src/runtime/29zz-icons.js', `// ---------- icons (v0.27.1) ----------
// The owner (29 Nov 2026) gave his icon set for the interface. These few are taken from it by tools/icons.js.
// ${F.credit}
const ICONS = ${JSON.stringify(out)};
const ICONCREDIT = ${JSON.stringify(F.credit)};
// an icon as inline SVG, in the colour of the text round it
const ico = (n, cls) => ICONS[n] ? \`<svg class="ico\${cls ? ' ' + cls : ''}" viewBox="0 0 512 512" aria-hidden="true"><path d="\${ICONS[n]}"/></svg>\` : '';
`);
console.log(Object.keys(out).length, 'icons');
