// The lab's loader: the game's CPU modules in node, in the page's order, from this tree (or from another at root). Usage: const F = require('./lab_load.js')(root, extra)
const path = require('path');
module.exports = function (root, extra) {
  root = root || path.join(__dirname, '..');
  const list = ['shared/build.js', 'shared/consts.js', 'shared/layout.js', 'shared/phys.js', 'shared/vec.js', 'proc/cards.js', 'proc/weigh.js', 'proc/grow.js', 'proc/frame.js', 'proc/lattice.js', 'proc/air.js', 'proc/mount.js', 'proc/valley.js', 'proc/road.js', 'proc/ground.js', 'proc/farm.js', 'proc/world.js', 'proc/pickups.js', 'proc/loot.js', 'proc/energy.js', 'proc/blocks.js',
    'proc/rng.js', 'proc/clock.js', 'proc/inputs.js', 'proc/ring.js', 'proc/slowmo.js', 'proc/motor.js', 'proc/sling.js', 'proc/keeper.js', 'proc/leave.js', 'proc/stands.js', 'proc/webs.js', 'test/cpu_step.js', 'test/cpu_air.js'].concat(extra || []);
  for (const f of list) { try { require(path.join(root, f)); } catch (e) { console.log('skip ' + f + ': ' + String(e.message).slice(0, 120)); } }
  const F = globalThis.FBF;
  F.lab = { sizes: sizes, stateOf: stateOf, setState: setState }; return F;
  function stateOf(O) { const plain = (o, deep) => { const r = {}; for (const k in o) { const v = o[k]; if (k === 'St' || k === 'B' || k === 'bm' || k === 'W' || k === 'home' || k === 'ct') continue; if (v === null || typeof v !== 'object' || ArrayBuffer.isView(v)) { if (typeof v !== 'function') r[k] = v; } else if (deep && !Array.isArray(v)) r[k] = plain(v, false); else if (Array.isArray(v) && v.every((e) => typeof e === 'number')) r[k] = v; } return r; }; return plain(O, true); } // build 218: the CPU step's state (its arrays and numbers), and back into a step of the same plane
  function setState(O, r) { for (const k in r) { const v = r[k]; if (v !== null && typeof v === 'object' && !ArrayBuffer.isView(v) && !Array.isArray(v)) { for (const q in v) { if (ArrayBuffer.isView(v[q]) && O[k][q]) O[k][q].set(v[q]); else O[k][q] = v[q]; } } else if (ArrayBuffer.isView(v) && O[k]) O[k].set(v); else O[k] = v; } }
  function sizes(St, text) { // build 205: the sizes of a growing plane, for the ground tools (tools/sit_test.js, tools/dive_test.js): each with its name, its form and its built joints. text: 'all', or a list. For the plane of
    // forms an entry is a form ('2': whole) or a form and a ring ('1:8': that form up to ring 8). 'all': every ring on the way to each form, from where the straight wing stands under the old tip (and, for the
    // second engine, from the ring of its wheel: until then the plane keeps its two side wheels, which an image of the new form does not have). For another plane an entry is a ring
    const GR = F.grown, b0 = GR.start(St), rk = GR.ranks(St, b0), out = [], many = St.forms > 1, add = (f, r) => { const w = GR.whole(St, f), b = new Uint8Array(St.n); for (let i = 0; i < St.n; i++) b[i] = w[i] && (b0[i] || rk.joint[i] <= r) ? 1 : 0; out.push({ name: (many ? 'form ' + f + (r < 255 ? ', ' : '') : '') + (r < 255 ? 'ring ' + r : ''), form: f, built: b }); };
    if (!many) { const last = GR.rings(St); for (const r of text === 'all' ? Array.from({ length: last + 1 }, (_, i) => i) : text.split(',').map(Number)) add(undefined, r); return out; }
    if (text !== 'all') { for (const e of text.split(',')) { const q = e.split(':').map(Number); add(q[0], q.length > 1 ? q[1] : 255); } return out; }
    const Z = GR.zones(St), w2 = St.wheels.find((j) => Z.own[j] === 1); for (const r of [0, 1, 2]) add(0, r);
    for (let f = 1; f < St.forms; f++) { const k = (f + 1) >> 1; if (f % 2) for (let r = Math.max(Z.base[k] + GR.PACE.from, f === 1 ? rk.joint[w2] : 0); r <= Z.base[k] + Z.nR[k]; r++) add(f, r); else add(f, 255); }
    return out;
  }
};
