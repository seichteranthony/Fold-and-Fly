// The builder's lab for one-move changes: the moves, as layouts. A move is two layouts with the same names, and the way between them.
// lay: new lines go into a bay that stands, 8 mm apart, so nothing that stands moves. pull: every folded bay opens to a matchstick.
'use strict';
const L = require('./plane.js'), p = L.p, FOLD = 8; // mm between two folded lines: four sticks side by side

const flat = (P) => { const Q = L.copy(P); Q.lean = [0, 0]; return Q; }; // the wing ends flat and straight
function pulled(P) { // every bay a matchstick wide, the left end of the wing where it stands
  const Q = L.copy(P), x0 = Q.wing[0].x; Q.wing.forEach((q, i) => { q.x = x0 + i * p; }); const at = new Map(Q.wing.map((q) => [q.id, q.x])); const t0 = Q.tail.findIndex((q) => q.id === Q.bodies[0].tail); Q.tail.forEach((q, i) => { q.x = Q.tailOwn ? at.get(Q.bodies[0].wing) + (i - t0) * p : at.get(q.id); }); Q.bodies.forEach((b) => { b.x = at.get(b.wing); b.off = [L.BW, L.BW]; b.track = [L.TRACK, L.TRACK]; }); Q.drop = {}; Q.dropT = {}; return Q;
}
const into = (P, after, ids, xs) => { for (const l of [P.wing, P.tail]) { const i = l.findIndex((q) => q.id === after); if (i >= 0) l.splice(i + 1, 0, ...ids.map((id, e) => ({ id: id, x: xs[e] }))); } };
function split(P) { // the body splits along its middle: the left half keeps the keel's top chord, the right half keeps the lower chord beside it, and each half gets what it lacks. The second engine comes with it, its prop still, so the nose is not light. One more wing rib stands between them
  const Q = L.copy(P), A = Q.bodies[0], x = A.x; into(Q, A.wing, ['s1', 'q0'], [x + FOLD, x + 2 * FOLD]); A.off = [L.BW, FOLD / 2]; A.wheels = [-1];
  Q.bodies.push({ id: 'B', x: x + 2 * FOLD, wing: 'q0', tail: 'q0', off: [FOLD / 2, L.BW - 2 * FOLD], track: [L.TRACK, L.TRACK - 2 * FOLD], wheels: [1], engine: true }); Q.drop['q0:r1'] = x + L.BW; return Q;
}
const splitWas = (n) => { const a = n.split('|'); if ('LBKG'.includes(a[0]) && a[0].length === 1 && a[1] === 'B' && a[a.length - 1] === '1') { a[1] = 'A'; return a.join('|'); } return a[0] === 'm' && a[1] === 'q0:r1' ? 'm|r0:r1|' + a[2] : (a[0] === 'L' || a[0] === 'B' || a[0] === 'K') && a[1] === 'A' && a[a.length - 1] === '1' ? 'none' : null; }; // the right lower chord, its wheel and the spar's lower joint beside it go to the new body
function spread(P) { // the two bodies move apart: four more ribs, folded beside the middle one, in the wing and in the tail
  const Q = L.copy(P), a = Q.bodies[0].x, m = a + p; into(Q, 's1', ['b1', 'b2'], [m + FOLD, m + 2 * FOLD]); into(Q, Q.bodies[0].wing, ['a1', 'a2'], [m - 2 * FOLD, m - FOLD]); Q.drop['r0:a1'] = a + L.BW; Q.drop['b2:q0'] = m + L.BW; return Q;
}
const spreadWas = (n) => { const a = n.split('|'); return a[0] === 'm' && a[1] === 'r0:a1' ? 'm|r0:s1|' + a[2] : a[0] === 'm' && a[1] === 'b2:q0' ? 'm|s1:q0|' + a[2] : null; };
module.exports = { flat: flat, pulled: pulled, split: split, splitWas: splitWas, spread: spread, spreadWas: spreadWas, FOLD: FOLD };
function longer(P) { // a longer wing: two more bays in each side, folded into the last straight bay, so the ends ride out as they stand. The tail stays
  const Q = L.copy(P); Q.tailOwn = true; const w = Q.wing, n = w.length, r = w[n - 2], l = w[1]; w.splice(n - 1, 0, { id: 'x1', x: r.x + FOLD }, { id: 'x2', x: r.x + 2 * FOLD }); w.splice(1, 0, { id: 'y1', x: l.x - 2 * FOLD }, { id: 'y2', x: l.x - FOLD }); Q.drop['x2:' + w[w.length - 1].id] = r.x + L.BW; Q.drop[w[0].id + ':y1'] = l.x - L.BW; return Q; }
const longerWas = (n) => { const a = n.split('|'); return a[0] !== 'm' ? null : a[1] === 'x2:r3' ? 'm|r2:r3|' + a[2] : a[1] === 'r-3:y1' ? 'm|r-3:r-2|' + a[2] : null; };
module.exports.longer = longer; module.exports.longerWas = longerWas; module.exports.longerAlias = [['x2', 'r2'], ['y1', 'r-2'], ['x1:x2', 'r1:r2'], ['y1:y2', 'r-2:r-1']];
// the lines that take over a stick's end from another line, for the count of what is tied again; and the names on the way back, when the folded parts come off
module.exports.splitAlias = [['q0', 'r0'], ['q0:r1', 'r0:r1'], ['r0:s1', 'r0:r1']]; module.exports.spreadAlias = [['a1', 's1'], ['b2', 's1'], ['r0:a1', 'r0:s1'], ['b2:q0', 's1:q0'], ['a1:a2', 's1:q0'], ['b1:b2', 'r0:s1'], ...[0, 2].flatMap((j) => [['y|a1:a2|' + j, 'K|B|' + j + '|-1'], ['y|b1:b2|' + j, 'K|A|' + j + '|1']])];
const turn = (names, was) => { const m = new Map(); for (const n of names) { const o = was(n); if (o && o !== 'none') m.set(o, n); } return (n) => m.get(n) || null; }; module.exports.turn = turn; // was, the other way around
