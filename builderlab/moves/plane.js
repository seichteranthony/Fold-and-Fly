// The builder's lab for one-move changes: a small plane maker in which each joint has a name, and its place comes from the layout.
// Study code: no game file loads this one. It makes the shape of the game's own plane (proc/grow.js, stage 'matchstick plane', no cabin) for one or two bodies, with one difference:
// a bay has a width. A bay that is folded is narrow, and one pull opens it to a matchstick (48 mm). A wing end has a lean, from 0 (flat and straight) to 1 (raised 15 degrees and swept 20).
// So a plane that changes keeps its names: the same sticks between the same joints, whose places move.
'use strict';
const p = 48, CH = 4, BW = 24, BH = 41, SD = 40, FLAP = 0.5, GAP = 2, TI = Math.tan(3 * Math.PI / 180), ZP = -39, ZT = ZP - p, AHEAD = 8, KT = -7, KE = -9, FINUP = 2, TIPS = 3, RISE = 15 * Math.PI / 180, SWEEP = 20 * Math.PI / 180;
const ZTE = -CH * p * TI, zTop = (k) => (k >= 0 ? 0 : k <= -CH ? ZTE : k * p * TI);
const TRACK = 96, GEAR = { at: 1, brace: 2, stance: 8.5 * Math.PI / 180, pin: 30, back: 24 };

// ---- a layout ----
// wing, tail: the lines across the span, from left to right, each { id, x } (mm). bodies: [{ id, x, wing, tail (the ids of its two lines), off: [left, right] (how far its lower chords stand to each side), wheels: [-1, 1] }].
// lean: [left end, right end]. drop, dropT: { 'bay id': x } a lower joint of a wing spar, or of a tail spar, that does not stand under its bay's middle (while a bay is folded, a joint that stood before stays in its place)
// track: how far a body's wheels stand to each side (mm). tailOwn: the tail keeps its width while the wing changes alone
function one() { // the plane with one engine: three straight bays to each side of the body, then the raised end of three bays (form 0 of proc/grow.js)
  const line = (n) => [-3, -2, -1, 0, 1, 2, 3].map((i) => ({ id: n + i, x: i * p }));
  return { wing: line('r'), tail: line('r'), bodies: [{ id: 'A', x: 0, wing: 'r0', tail: 'r0', off: [BW, BW], track: [TRACK, TRACK], wheels: [-1, 1], engine: true }], lean: [1, 1], drop: {}, dropT: {} };
}
const copy = (P) => ({ wing: P.wing.map((q) => ({ ...q })), tail: P.tail.map((q) => ({ ...q })), bodies: P.bodies.map((b) => ({ ...b, off: b.off.slice(), track: b.track.slice(), wheels: b.wheels.slice() })), lean: P.lean.slice(), drop: { ...P.drop }, dropT: { ...P.dropT }, tailOwn: P.tailOwn });
const mix = (P, Q, s) => { // the layout on the way from P to Q (the same names): each number by its share s
  const R = copy(P), m = (a, b) => a + (b - a) * s;
  R.wing.forEach((q, i) => { q.x = m(q.x, Q.wing[i].x); }); R.tail.forEach((q, i) => { q.x = m(q.x, Q.tail[i].x); });
  R.bodies.forEach((b, i) => { const c = Q.bodies[i]; b.x = m(b.x, c.x); b.off = b.off.map((v, e) => m(v, c.off[e])); b.track = b.track.map((v, e) => m(v, c.track[e])); }); R.lean = R.lean.map((v, e) => m(v, Q.lean[e]));
  for (const [l, d] of [['wing', 'drop'], ['tail', 'dropT']]) { R[d] = {}; for (let i = 0; i + 1 < P[l].length; i++) { const id = bayId(P[l], i); R[d][id] = m(mid(P[l], P[d], i), mid(Q[l], Q[d], i)); } }
  return R;
};
const bayId = (l, i) => l[i].id + ':' + l[i + 1].id, mid = (l, d, i) => (d[bayId(l, i)] !== undefined ? d[bayId(l, i)] : (l[i].x + l[i + 1].x) / 2);

// ---- the parts of a layout, by name ----
function parts(P) {
  const S = [], K = [], seen = new Map(); let part = '', of = -1; const T = { truss: true }, H = { hull: true }, BR = { brace: true }, IN = { truss: true, brace: true }, FL = { flap: true }, WR = { wire: true };
  const stick = (a, b, mark) => { const k = a < b ? a + ' ' + b : b + ' ' + a; let s = seen.get(k); if (!s) { s = { id: k, na: a, nb: b, part: part, of: of }; S.push(s); seen.set(k, s); } if (mark) Object.assign(s, mark); return s.id; };
  const cell = (a, b, c, d, mark, top) => K.push({ id: 'k' + K.length, sticks: [stick(a, b, mark), stick(b, c, mark), stick(c, d, mark), stick(d, a, mark)], part: part, top: top || undefined });
  const strip = (ra, rb, ta, tb, top) => K.push({ id: 'k' + K.length, sticks: [stick(ra, ta, FL), stick(ra, rb), stick(rb, tb, FL)], part: part, free: true, top: top || undefined });
  const nW = P.wing.length, W = (r, j) => 'w|' + r + '|' + j;
  // the wing: the left end (from its tip in), the straight bays, the right end
  part = 'wing'; const ribs = [], Lr = P.wing[0].id, Rr = P.wing[nW - 1].id; for (let u = TIPS; u >= 1; u--) ribs.push('eL' + u); for (const q of P.wing) ribs.push(q.id); for (let u = 1; u <= TIPS; u++) ribs.push('eR' + u);
  const cols = []; for (let i = 0; i + 1 < ribs.length; i++) cols.push({ l: ribs[i], r: ribs[i + 1], id: ribs[i] + ':' + ribs[i + 1] });
  for (const c of cols) { for (let j = 0; j < CH; j++) cell(W(c.l, j), W(c.r, j), W(c.r, j + 1), W(c.l, j + 1)); // (a wing end's strip has its own spar at its root: the edge's line breaks there)
    const root = c.l === Rr ? 'l' : c.r === Lr ? 'r' : ''; strip(W(c.l, CH), W(c.r, CH), 'f|' + c.l + (root === 'l' ? '|e' : ''), 'f|' + c.r + (root === 'r' ? '|e' : '')); }
  part = 'spar'; for (const jj of [1, 3]) { for (const c of cols) { stick(W(c.l, jj), 'm|' + c.id + '|' + jj, BR); stick('m|' + c.id + '|' + jj, W(c.r, jj), BR); } for (let i = 0; i + 1 < cols.length; i++) stick('m|' + cols[i].id + '|' + jj, 'm|' + cols[i + 1].id + '|' + jj, BR); }
  // the bodies
  const beside = (b, s) => { const i = P.wing.findIndex((q) => q.id === b.wing); return s < 0 ? bayId(P.wing, i - 1) : bayId(P.wing, i); }, tl = (b, s) => { const i = P.tail.findIndex((q) => q.id === b.tail); return P.tail[i + s].id; };
  P.bodies.forEach((b, h) => { of = h; const N = b.id, Tk = (k) => 'T|' + N + '|' + k, Lk = (k, s) => 'L|' + N + '|' + k + '|' + s;
    part = 'keel'; for (let k = AHEAD; k >= -CH; k--) { stick(Tk(k), Lk(k, -1), T); stick(Tk(k), Lk(k, 1), T); stick(Lk(k, -1), Lk(k, 1), T); }
    for (let k = AHEAD; k > -CH; k--) { stick(Tk(k), Tk(k - 1), H); cell(Tk(k), Tk(k - 1), Lk(k - 1, -1), Lk(k, -1), T); cell(Tk(k - 1), Tk(k), Lk(k, 1), Lk(k - 1, 1), T); cell(Lk(k, -1), Lk(k - 1, -1), Lk(k - 1, 1), Lk(k, 1), T); }
    for (let j = 0; j <= CH; j++) stick(W(b.wing, j), Tk(-j), T); for (let j = 0; j < CH; j++) { stick(W(b.wing, j), W(b.wing, j + 1), T); cell(W(b.wing, j), W(b.wing, j + 1), Tk(-j - 1), Tk(-j), T); }
    // the pylon: from the wing's rear spar back to the tail
    const bT = (k) => (k === -CH || k === 1 - CH ? W(b.wing, -k) : 'b|' + N + '|' + k), bL = (k, s) => (k === 1 - CH ? 'm|' + beside(b, s) + '|3' : 'B|' + N + '|' + k + '|' + s), c = (k) => 'c|' + N + '|' + k;
    part = 'pylon'; for (let k = -CH; k >= KE; k--) { stick(bT(k), bL(k, -1), T); stick(bT(k), bL(k, 1), T); if (k > KT) stick(bL(k, -1), bL(k, 1), T); else { stick(bL(k, -1), c(k), T); stick(c(k), bL(k, 1), T); } }
    for (let k = 1 - CH; k > KE; k--) { stick(bT(k), bT(k - 1), T); for (const s of [-1, 1]) cell(bT(k), bT(k - 1), bL(k - 1, s), bL(k, s), T); if (k - 1 > KT) cell(bL(k, -1), bL(k - 1, -1), bL(k - 1, 1), bL(k, 1), T); }
    for (const s of [-1, 1]) { stick(bL(-CH, s), Tk(-CH), IN); stick(bL(-CH, s), Lk(-CH, s), IN); cell(bL(1 - CH, s), bL(-CH, s), Lk(-CH, s), Lk(1 - CH, s), IN); }
    part = 'tail'; const Kk = (j, s) => 'K|' + N + '|' + j + '|' + s, K0 = (j) => 'k0|' + N + '|' + j, Z = (l, j) => 'z|' + l + '|' + j;
    for (let j = 0; j <= 2; j++) for (const s of [-1, 1]) { stick(Z(b.tail, j), Kk(j, s), IN); stick(Kk(j, s), K0(j), IN); if (j < 2) stick(Kk(j, s), Kk(j + 1, s), IN); stick(bL(KT - j, s), Z(b.tail, j), IN); if (j !== 1) stick(bL(KT - j, s), Z(tl(b, s), j), IN); }
    part = 'spar'; for (const jj of [1, 3]) for (const s of [-1, 1]) stick('m|' + beside(b, s) + '|' + jj, Lk(-jj, s), BR);
    part = 'fin'; const at = (j, r) => (r === 0 ? K0(j) : r === 1 ? Z(b.tail, j) : r === 2 ? c(KT - j) : r === 3 ? bT(KT - j) : 'u|' + N + '|' + j + '|' + r), uf = (r) => 'uf|' + N + '|' + r;
    for (let r = 0; r < 3 + FINUP; r++) { for (let j = 0; j < 2; j++) cell(at(j, r), at(j + 1, r), at(j + 1, r + 1), at(j, r + 1)); strip(at(2, r), at(2, r + 1), uf(r === 1 ? '1u' : r), uf(r === 0 ? '1d' : r + 1)); }
    part = 'gear'; for (const s of b.wheels) { const Wh = 'G|' + N + '|' + s; stick(Wh, Lk(GEAR.at, s), WR); stick(Wh, Lk(GEAR.at, -s), WR); stick(Wh, Lk(GEAR.at + GEAR.brace, s), WR); } stick('P|' + N, Kk(2, 1), WR); stick('P|' + N, Kk(2, -1), WR); stick('P|' + N, Z(b.tail, 2), WR);
  });
  // the tailplane, one across all bodies: a bay beside a body holds on its lower chord
  part = 'tail'; const Z = (l, j) => 'z|' + l + '|' + j, tb = []; for (let i = 0; i + 1 < P.tail.length; i++) tb.push([P.tail[i].id, P.tail[i + 1].id]); const bodyAt = (l) => P.bodies.findIndex((b) => b.tail === l), near = (l, r) => (bodyAt(l) >= 0 ? bodyAt(l) : bodyAt(r) >= 0 ? bodyAt(r) : 0);
  for (const [l, r] of tb) { of = near(l, r); for (let j = 0; j < 2; j++) cell(Z(l, j), Z(r, j), Z(r, j + 1), Z(l, j + 1), null, true); strip(Z(l, 2), Z(r, 2), 'zf|' + l, 'zf|' + r, true); }
  const ty = (l, r, j) => (bodyAt(l) >= 0 ? 'K|' + P.bodies[bodyAt(l)].id + '|' + j + '|1' : bodyAt(r) >= 0 ? 'K|' + P.bodies[bodyAt(r)].id + '|' + j + '|-1' : 'y|' + l + ':' + r + '|' + j);
  for (const j of [0, 2]) tb.forEach(([l, r], i) => { of = near(l, r); const m = ty(l, r, j); stick(Z(l, j), m, BR); stick(m, Z(r, j), BR); if (i + 1 < tb.length) stick(m, ty(tb[i + 1][0], tb[i + 1][1], j), BR); });
  return { sticks: S, skins: K, cols: cols };
}

// ---- the places (mm) of a layout's joints, by name ----
function places(P, names) {
  const wx = new Map(P.wing.map((q) => [q.id, q.x])), tx = new Map(P.tail.map((q) => [q.id, q.x])), body = new Map(P.bodies.map((b) => [b.id, b])), nW = P.wing.length, L = P.wing[0], R = P.wing[nW - 1], drop = new Map(), dropT = new Map(); for (let i = 0; i + 1 < nW; i++) drop.set(bayId(P.wing, i), mid(P.wing, P.drop, i)); for (let i = 0; i + 1 < P.tail.length; i++) dropT.set(bayId(P.tail, i), mid(P.tail, P.dropT, i));
  const end = (e, s) => { const g = RISE * s, w = SWEEP * s, c = Math.cos(g), t = c * Math.tan(w), l = Math.hypot(c, t, Math.sin(g)); return { d: [p * c / l, -p * t / l, p * Math.sin(g) / l], g: g }; }, EL = end(0, P.lean[0]), ER = end(1, P.lean[1]); // a wing end's way along the span, a matchstick a bay at every lean, so its sticks keep their length
  const rib = (r) => { if (wx.has(r)) return [wx.get(r), 0, 0]; const E = r[1] === 'L' ? EL : ER, sg = r[1] === 'L' ? -1 : 1, u = +r.slice(2), x0 = sg < 0 ? L.x : R.x; return [x0 + sg * u * E.d[0], u * E.d[1], u * E.d[2]]; };
  const W = (r, j) => { const q = rib(r); return [q[0], q[1] - j * p, q[2] - j * p * TI]; }, y0 = (KT) * p, C2 = ZT - BH;
  const pinZ = C2 - GEAR.pin, wheelZ = pinZ - Math.tan(GEAR.stance) * (GEAR.at * p - (KE * p - GEAR.back)) + 1000 * module.exports.wheelR / Math.cos(GEAR.stance), zs = [ZT - BH, ZT, ZTE - BH, ZTE, ZTE + p, ZTE + 2 * p], out = new Map();
  for (const n of names) { const a = n.split('|'); let q;
    if (a[0] === 'w') q = W(a[1], +a[2]);
    else if (a[0] === 'f') { q = W(a[1], CH + FLAP); if (a[2]) { const s = a[1] === L.id ? -1 : 1, d = (s < 0 ? EL : ER).d; q = [q[0] + s * GAP * d[0] / p, q[1] + GAP * d[1] / p, q[2] + GAP * d[2] / p]; } }
    else if (a[0] === 'm') { const [l, r] = a[1].split(':'), jj = +a[2]; if (drop.has(a[1])) q = [drop.get(a[1]), -jj * p, -jj * p * TI - SD]; else { const A = W(l, jj), B = W(r, jj), s = l[0] === 'e' && l[1] === 'L' ? -1 : 1, g = (s < 0 ? EL : ER).g; q = [(A[0] + B[0]) / 2 + s * SD * Math.sin(g), (A[1] + B[1]) / 2, (A[2] + B[2]) / 2 - SD * Math.cos(g)]; } }
    else if (a[0] === 'z') q = [tx.get(a[1]), y0 - (+a[2]) * p, ZT];
    else if (a[0] === 'zf') q = [tx.get(a[1]), y0 - (2 + FLAP) * p, ZT];
    else if (a[0] === 'y') q = [dropT.get(a[1]), y0 - (+a[2]) * p, ZT - BH];
    else { const b = body.get(a[1]), x = b.x, o = (s) => x + s * b.off[s < 0 ? 0 : 1];
      if (a[0] === 'T') q = [x, +a[2] * p, ZP]; else if (a[0] === 'L') q = [o(+a[3]), +a[2] * p, ZP - BH]; else if (a[0] === 'b') q = [x, +a[2] * p, zTop(+a[2])]; else if (a[0] === 'B') q = [o(+a[3]), +a[2] * p, zTop(+a[2]) - BH]; else if (a[0] === 'c') q = [x, +a[2] * p, ZTE - BH];
      else if (a[0] === 'K') q = [o(+a[3]), y0 - (+a[2]) * p, ZT - BH]; else if (a[0] === 'k0') q = [x, y0 - (+a[2]) * p, ZT - BH]; else if (a[0] === 'u') q = [x, y0 - (+a[2]) * p, zs[+a[3]]];
      else if (a[0] === 'uf') q = [x, (KE - FLAP) * p, a[2] === '1u' ? zs[1] + GAP : a[2] === '1d' ? zs[1] - GAP : zs[+a[2]]];
      else if (a[0] === 'G') q = [x + (+a[2]) * b.track[+a[2] < 0 ? 0 : 1], GEAR.at * p, wheelZ]; else if (a[0] === 'P') q = [x, KE * p - GEAR.back, pinZ]; }
    if (!q || q.some((v) => !Number.isFinite(v))) throw new Error('no place for ' + n); out.set(n, q); }
  return out;
}

// ---- what the air sees ----
// Folded bays are one sheet to the air, not a row of narrow wings: a line that stands nearer than NEAR to the one before it makes no panel of its own, and two rudders side by side are one.
const NEAR = 30; // mm
function outline(P) { // the lifting paper alone, on the lines that stand apart: { sticks, skins }, each square with the name of the square of the plane that it stands on (its bay's first line, its row)
  const keep = (l) => { const o = [l[0]]; for (let i = 1; i < l.length; i++) { if (i + 1 < l.length ? l[i].x - o[o.length - 1].x >= NEAR : true) { if (i + 1 === l.length) while (o.length > 1 && l[i].x - o[o.length - 1].x < NEAR) o.pop(); o.push(l[i]); } } return o.map((q) => q.id); };
  const S = [], K = [], seen = new Map(); let part = ''; const stick = (a, b, mark) => { const k = a < b ? a + ' ' + b : b + ' ' + a; let s = seen.get(k); if (!s) { s = { id: k, na: a, nb: b, part: part }; S.push(s); seen.set(k, s); } if (mark) Object.assign(s, mark); return s.id; };
  const cell = (a, b, c, d, on) => K.push({ id: 'o' + K.length, sticks: [stick(a, b), stick(b, c), stick(c, d), stick(d, a)], part: part, on: on }), strip = (ra, rb, ta, tb, on) => K.push({ id: 'o' + K.length, sticks: [stick(ra, ta, { flap: true }), stick(ra, rb), stick(rb, tb, { flap: true })], part: part, free: true, on: on });
  const W = (r, j) => 'w|' + r + '|' + j, Z = (l, j) => 'z|' + l + '|' + j, Lr = P.wing[0].id, Rr = P.wing[P.wing.length - 1].id, w = keep(P.wing), t = keep(P.tail), ribs = []; for (let u = TIPS; u >= 1; u--) ribs.push('eL' + u); ribs.push(...w); for (let u = 1; u <= TIPS; u++) ribs.push('eR' + u);
  part = 'wing'; for (let i = 0; i + 1 < ribs.length; i++) { const l = ribs[i], r = ribs[i + 1]; for (let j = 0; j < CH; j++) cell(W(l, j), W(r, j), W(r, j + 1), W(l, j + 1), W(l, j) + ' ' + W(l, j + 1)); strip(W(l, CH), W(r, CH), 'f|' + l + (l === Rr ? '|e' : ''), 'f|' + r + (r === Lr ? '|e' : ''), 'f|' + l + (l === Rr ? '|e' : '') + ' ' + W(l, CH)); }
  part = 'tail'; for (let i = 0; i + 1 < t.length; i++) { const l = t[i], r = t[i + 1]; for (let j = 0; j < 2; j++) cell(Z(l, j), Z(r, j), Z(r, j + 1), Z(l, j + 1), Z(l, j) + ' ' + Z(l, j + 1)); strip(Z(l, 2), Z(r, 2), 'zf|' + l, 'zf|' + r, 'zf|' + l + ' ' + Z(l, 2)); }
  part = 'fin'; let last = -1e9; for (const b of P.bodies) { if (b.x - last < NEAR) continue; last = b.x; const N = b.id, at = (j, r) => (r === 0 ? 'k0|' + N + '|' + j : r === 1 ? Z(b.tail, j) : r === 2 ? 'c|' + N + '|' + (KT - j) : r === 3 ? 'b|' + N + '|' + (KT - j) : 'u|' + N + '|' + j + '|' + r), uf = (r) => 'uf|' + N + '|' + r;
    for (let r = 0; r < 3 + FINUP; r++) { for (let j = 0; j < 2; j++) cell(at(j, r), at(j + 1, r), at(j + 1, r + 1), at(j, r + 1), at(j, r) + ' ' + at(j, r + 1)); strip(at(2, r), at(2, r + 1), uf(r === 1 ? '1u' : r), uf(r === 0 ? '1d' : r + 1), at(2, r) + ' ' + at(2, r + 1)); } }
  return { sticks: S, skins: K };
}

// ---- the game's build (what proc/frame.js reads) of a layout ----
function build(P, F, o) {
  const G = parts(P), names = new Set(); for (const s of G.sticks) { names.add(s.na); names.add(s.nb); } const at = places(P, names), m = (n) => at.get(n).map((v) => v / 1000), eng = P.bodies.filter((b) => b.engine), lumps = [], wheels = [], pins = [];
  P.bodies.forEach((b) => { for (const s of b.wheels) { lumps.push({ at: m('G|' + b.id + '|' + s), mass: F.PHYS.build.gear.wheel, wheel: true }); wheels.push(m('G|' + b.id + '|' + s)); } pins.push(m('P|' + b.id)); });
  const B = { sticks: G.sticks.map((s) => Object.assign({}, s, { a: m(s.na), b: m(s.nb), mirror: null })), skins: G.skins, bands: 4, blades: 2, lumps: lumps, pods: [], gear: { wheels: wheels, pin: pins[0], pins: pins, radius: F.PHYS.build.gear.radius }, hulls: P.bodies.map((b) => b.x / 1000), reach: 0.288, forms: 1, longs: 0, props: eng.map((b) => ({ at: m('T|' + b.id + '|' + AHEAD), of: P.bodies.indexOf(b), nose: true })), propMass: 0.005, pairs: false, grown: null, start: 4 * 0.048, layout: P };
  return { B: B, names: [...names], cols: G.cols };
}
module.exports = { outline: outline, p: p, one: one, copy: copy, mix: mix, parts: parts, places: places, build: build, bayId: bayId, BW: BW, TIPS: TIPS, TRACK: TRACK, wheelR: 0 };
