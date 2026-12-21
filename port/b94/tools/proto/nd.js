// Reference only, from the build 94 session (see FBF_handoff_restart.md, M1). It ran against a probe copy of build 94's flight.js that exported more internals, so it does not run from this folder.
// Prototype: a geometric nested dissection of the frame's joints: split at the median along the longest spread, the joints on
// one side that touch the other side are the cut (the node owns them); a leaf holds at most leafMax joints
'use strict';
function ndTree(J, edges, leafMax) {
  const n = J.length, nb = []; for (let i = 0; i < n; i++) nb.push([]);
  for (const [i, j] of edges) { if (i === j) continue; nb[i].push(j); nb[j].push(i); }
  const nodes = []; // { parent, kids, own }
  const side = new Int8Array(n);
  const make = (list, parent) => {
    const id = nodes.length; nodes.push({ parent: parent, kids: [], own: null });
    if (list.length <= leafMax) { nodes[id].own = list; return id; }
    let ax = 0, w = -1; for (let a = 0; a < 3; a++) { let lo = Infinity, hi = -Infinity; for (const j of list) { lo = Math.min(lo, J[j][a]); hi = Math.max(hi, J[j][a]); } if (hi - lo > w) { w = hi - lo; ax = a; } }
    const s = list.slice().sort((p, q) => J[p][ax] - J[q][ax] || p - q), h = s.length >> 1;
    for (const j of list) side[j] = 0; for (let k = 0; k < s.length; k++) side[s[k]] = k < h ? 1 : 2;
    // a vertex cut: on the smaller boundary side, the joints with a neighbor on the other side
    const bnd = [[], []]; for (const j of list) { const sj = side[j]; if (nb[j].some((q) => side[q] && side[q] !== sj)) bnd[sj - 1].push(j); }
    const cut = bnd[0].length <= bnd[1].length ? bnd[0] : bnd[1], inCut = new Set(cut);
    const L = s.slice(0, h).filter((j) => !inCut.has(j)), R = s.slice(h).filter((j) => !inCut.has(j));
    for (const j of list) side[j] = 0;
    nodes[id].own = cut;
    if (L.length) nodes[id].kids.push(make(L, id));
    if (R.length) nodes[id].kids.push(make(R, id));
    return id;
  };
  const all = []; for (let i = 0; i < n; i++) if (nb[i].length) all.push(i);
  make(all, -1);
  return nodes;
}
module.exports = { ndTree: ndTree };
