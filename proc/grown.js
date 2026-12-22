// The plane as the growth stands (build 156; spec 3.2, 5.4 and 9.1). Tony, 2026-12-13: "small to big growing plane flies through medium dense woods". 2026-12-11: "We are meant to grow from the
// small plane to the big plane and heal damage o[n]e stick and square at a time". The engine holds the whole design, the big plane. A flight starts with the design's middle (start), and the
// spider builds the rest in flight, a part at a time (particle/frame.wgsl's join: grwA, grwS, grwB). A joint that is not built is a gone joint, as a joint of a part that left the step
// (build 152). So the start is the plane as it would stand after its outer parts left: image makes that state for home (the engine's hom, which frame.wgsl's pre, pieH and airH read at
// home), and the step needs no state of its own for the growth.
// The image's marks: a stick between two joints that are not built 64 (frame.wgsl's B_GONE); a stick with one such joint 96 (B_SEV | B_GONE: it holds nothing and shows nothing, as the join
// leaves a new joint's other sticks); a paper square with a corner that is not built 255 (Q_NONE: no paper is there, and no edge of it counts as peeled). Its pieces are the search's own:
// each joint's piece is the least joint that it holds to through live links, and the plane is the heaviest piece of built joints.
// ranks gives the order in which the growth reaches the parts: rings outward from the start along the span, and each part's side.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.grown = (function () {
  'use strict';
  const X0 = 0.30; // the start plane: the joints within X0 (m) of the middle line, that hold together: the whole body with its nose and its prop, both booms with their props and the tail, and the
  // wing out to the booms' stations. 696 of the big daddy's 1098 joints, 148 of 231 g. Claude's number, from build 156's study of the big daddy's parts as rigid planes. The big daddy's
  // wing is flat out to 0.29 m and rises from there, most at its tips, so a plane without its outer wing has little to bring a dropped wing up again, and its two fins turn it into the
  // slip. Whether such a plane holds a straight line then hangs on its speed: nose-heavy, it flies fast at a small attack, and a dropped wing dies out. With the whole nose every span
  // from 0.30 m to the whole wing holds its line (a bank halves in 1.3 to 5 s). With the nose cut at 0.75 m, which glides twice as flat, no span below 0.8 m does (a bank doubles in 0.3
  // to 3 s), and on the CPU step that plane spiralled within 10 s while the spider built. So the start plane keeps its nose: it dives at first (7.0 m/s, 1 in 1.5 on its three props) and
  // flattens out as the wing grows
  const STATION = 0.043; // the span that a ring of the growth takes (m): about one station of the wing. Claude's number. Build 157: the count of rings comes from the plane's own span (rings), since the
  // page's plane is a stage of the family: 16 rings on the big daddy (build 156's number), 5 on the one prop
  const MID = 0.005; // a part within MID (m) of the middle line is on neither side
  const Q_NONE = 255, GONE = 64, SEV = 32;
  function whole(St) { return new Uint8Array(St.n).fill(1); }
  function x0(St) { return St.start > 0 ? St.start : X0; } // build 159: the start plane's half span (m). A stage may name its own (proc/grow.js: the one hull's 0.192 m); the others keep X0
  function reach(St) { let xs = x0(St); for (let i = 0; i < St.n; i++) xs = Math.max(xs, Math.abs(St.pos[i * 4])); return xs; } // the farthest joint from the middle line (m), the start's half span at the least
  function rings(St) { const Z = zones(St); return (Z ? Z.total : Math.max(1, Math.round((reach(St) - x0(St)) / STATION))) + (St.crew ? 1 : 0); } // the rings from the start plane to the whole plane (build 169: the crew level is the last ring, after the hulls)
  // Build 166, a plane of hulls (proc/grow.js's hulls; Tony, 2026-12-15: the plane "grows smoothly from one prop to two props with an oddly big wing on one side, and then two props ...
  // And it grows on to 5 props and more, in one smooth grow"). The growth goes a hull at a time, in the order of the design's hulls. Each hull has a zone of the wing: the first hull's
  // reaches from the start plane out to the next hull's rib on each side, and a later hull's reaches from its own rib out to the next hull's rib on its side, or to the wing's tip. A
  // zone's rings go outward along the span, as the rings of a plane with one hull do. A hull's own joints (its keel, its tail, its fin, its gear) come with its zone's rings by their
  // way along the keel from the middle of the wing's chord: the nose forward and the tail back, each a share of its length a ring (PACE), and the gear with the zone's last ring. So
  // the hull's weight comes on as the wing beyond it grows, and the balance point stays near the middle of the lift: a zone's wing is 0.29 m of lift to one side, and a hull is 27 g
  // at its inner edge. The rigid trims show the wing's strips that each ring needs (tools/hulls_trim.js)
  const TOLX = 1e-4; // m: a joint on a hull's rib belongs to the zone inside it
  const PACE = { nose: 0.7, tail: 1 }; // the share of a zone's rings in which a hull's nose and its tail are whole (1: with the zone's last ring). Claude's numbers, from the rigid trims along the growth: the tail's weight and the gear's come last, and the nose with its prop a little sooner (a nose in 0.45 of the rings put the hull's weight on before the wing's lift, and the wing's strips went past their travel in the zone's first ring)
  function zones(St) {
    const hx = St.hullX || [], K = hx.length; if (K < 2 || !St.of) return null;
    if (St._zones) return St._zones;
    const n = St.n, nS = St.nS, P = St.pos, X = x0(St), ax = (k) => Math.abs(hx[k]), sideOf = (sg) => { const L = []; for (let k = 1; k < K; k++) if (Math.sign(hx[k]) === sg) L.push(k); return L.sort((a, b) => ax(a) - ax(b)); }, S = [sideOf(-1), sideOf(1)];
    const tip = [0, 0]; for (let i = 0; i < n; i++) { const x = P[i * 4]; if (x < 0) tip[0] = Math.max(tip[0], -x); else tip[1] = Math.max(tip[1], x); }
    const z0 = new Float64Array(K), z1 = new Float64Array(K), nR = new Int32Array(K), base = new Int32Array(K);
    z0[0] = X; z1[0] = Math.max(S[0].length ? ax(S[0][0]) : tip[0], S[1].length ? ax(S[1][0]) : tip[1]);
    for (let sg = 0; sg < 2; sg++) for (let t = 0; t < S[sg].length; t++) { const k = S[sg][t]; z0[k] = ax(k); z1[k] = t + 1 < S[sg].length ? ax(S[sg][t + 1]) : tip[sg]; }
    let total = 0; for (let k = 0; k < K; k++) { nR[k] = Math.max(1, Math.round((z1[k] - z0[k]) / STATION)); const twin = St.pairs && k >= 2 && Math.abs(hx[k] + hx[k - 1]) < TOLX && base[k - 1] === total - nR[k - 1]; if (twin) base[k] = base[k - 1]; else { base[k] = total; total += nR[k]; } } // (St.pairs: a hull and the hull across the middle line from it grow in the same rings, a part and then its twin)
    // each joint: on the wing or its spars (a stick of no hull holds it), or a hull's own; and each hull's wing rib (its leading and trailing ends) and its keel's two ends, along y
    const wing = new Uint8Array(n), own = new Int8Array(n).fill(-1), gearJ = new Uint8Array(n).fill(1), le = new Float64Array(K).fill(-Infinity), te = new Float64Array(K).fill(Infinity), y1 = new Float64Array(K).fill(-Infinity), y0 = new Float64Array(K).fill(Infinity);
    for (let k = 0; k < nS; k++) { const a = St.lnk[k * 4], b = St.lnk[k * 4 + 1], h = St.of[k]; if (St.part[k] !== 'gear') { gearJ[a] = 0; gearJ[b] = 0; } if (h < 0) { wing[a] = 1; wing[b] = 1; } else { if (own[a] < 0) own[a] = h; if (own[b] < 0) own[b] = h; } } // gearJ: a joint that only the gear's wires hold (a wheel's, a pin's tip)
    for (let i = 0; i < n; i++) { const y = P[i * 4 + 1]; if (wing[i]) { for (let k = 0; k < K; k++) if (Math.abs(P[i * 4] - hx[k]) < TOLX) { le[k] = Math.max(le[k], y); te[k] = Math.min(te[k], y); } } else if (own[i] >= 0) { y1[own[i]] = Math.max(y1[own[i]], y); y0[own[i]] = Math.min(y0[own[i]], y); } }
    const gearNb = []; for (let k = 0; k < nS; k++) if (St.part[k] === 'gear') { const a = St.lnk[k * 4], b = St.lnk[k * 4 + 1]; if (gearJ[a] && !gearJ[b]) (gearNb[a] || (gearNb[a] = [])).push(b); if (gearJ[b] && !gearJ[a]) (gearNb[b] || (gearNb[b] = [])).push(a); } // build 173: each wheel's and pin's anchors, the hull's joints that its wires hold on to
    const zoneOf = (x) => { const L = S[x < 0 ? 0 : 1], d = Math.abs(x); let k = 0; for (const j of L) if (d > ax(j) + TOLX) k = j; return k; };
    const inZone = (k, f) => base[k] + Math.max(1, Math.min(nR[k], Math.ceil(f * nR[k] - 1e-9)));
    const ringOf = (i) => { // the ring of a joint that is not built
      const h = wing[i] ? -1 : own[i];
      if (h >= 1) { if (gearJ[i]) { let r = 0; for (const j of gearNb[i]) r = Math.max(r, ringOf(j)); return r; } const y = P[i * 4 + 1], mid = 0.5 * (le[h] + te[h]), f = y > mid ? (y - mid) / Math.max(1e-9, y1[h] - mid) * PACE.nose : (mid - y) / Math.max(1e-9, mid - y0[h]) * PACE.tail; return inZone(h, Math.min(1, f)); } // a hull's joint by its way along the keel from the middle of the wing's chord. A wheel and the pin (build 173, the sit test): with the last joint that their wires hold on to, so the hull stands on its gear once its keel can carry it. Builds 166 to 172 brought them with the zone's last ring, and a growing plane sat on a hull's bare keel before that (rings 4 to 8: it tipped onto the second hull's keel and wing, and did not come to rest)
      const k = zoneOf(P[i * 4]); return inZone(k, Math.max(0, (Math.abs(P[i * 4]) - z0[k]) / Math.max(1e-9, z1[k] - z0[k])));
    };
    return (St._zones = { K: K, base: base, nR: nR, z0: z0, z1: z1, total: total, ringOf: ringOf, zoneOf: zoneOf, own: own, wing: wing });
  }
  function start(St) { // 1 for each joint of the start plane
    const n = St.n, P = St.pos, b = new Uint8Array(n), par = new Int32Array(n), ms = new Float64Array(n), find = (i) => { while (par[i] !== i) { par[i] = par[par[i]]; i = par[i]; } return i; };
    const first = new Uint8Array(n).fill(St.of ? 0 : 1); if (St.of) for (let k = 0; k < St.nS; k++) if (St.of[k] <= 0) { first[St.lnk[k * 4]] = 1; first[St.lnk[k * 4 + 1]] = 1; } // build 171: a joint that only a later hull's sticks hold comes with that hull (the tailplane's sections join, so the next hull's section reaches into the start's span)
    const X = x0(St); for (let i = 0; i < n; i++) { b[i] = Math.abs(P[i * 4]) <= X + 1e-6 && !(St.levJ && St.levJ[i] > 0) && first[i] ? 1 : 0; par[i] = i; } // (build 169: a joint of the crew level comes with that level. Build 174: so does each level's: the first hull's wheel under its keel comes with the second engine's wheels)
    for (let k = 0; k < St.nS; k++) { const i = St.lnk[k * 4], j = St.lnk[k * 4 + 1]; if (b[i] && b[j]) { const ri = find(i), rj = find(j); if (ri < rj) par[rj] = ri; else if (rj < ri) par[ri] = rj; } }
    let best = -1; for (let i = 0; i < n; i++) if (b[i]) ms[find(i)] += St.jointMass[i];
    for (let i = 0; i < n; i++) if (b[i] && par[i] === i && (best < 0 || ms[i] > ms[best])) best = i;
    for (let i = 0; i < n; i++) if (b[i] && find(i) !== best) b[i] = 0; // a joint that the cut left with no way to the rest comes with the growth
    return b;
  }
  function levelsOn(St, built) { const on = [false, false, false]; if (St.levJ) for (let i = 0; i < St.n; i++) if (built[i] && St.levJ[i] > 0) on[St.levJ[i]] = true; return on; } // build 174: each level of the frame is on once a joint that comes with it is built
  function image(St, built) { // the plane with the joints of built, as home makes it. mrk, lab, gone, main, count: a read's record of it (proc/stands.js's record). cnt: the summary's counts of
    // its marks (the broken glued ends, the peeled edges, the severed sticks), so no search for the pieces starts at home. M, c: its mass and its balance point at rest. m (build 170): each
    // joint's mass from the parts that the image holds (proc/frame.js's masses; a joint that it does not hold keeps the design's)
    const n = St.n, nS = St.nS, nQ = St.nQ, lnk = St.lnk, mrk = new Uint32Array(nS + nQ), lab = new Uint32Array(n), gone = new Uint32Array(n), par = new Int32Array(n), ms = new Float64Array(n);
    const find = (i) => { while (par[i] !== i) { par[i] = par[par[i]]; i = par[i]; } return i; }, join = (a, b) => { const ra = find(a), rb = find(b); if (ra < rb) par[rb] = ra; else if (rb < ra) par[ra] = rb; }; // the lower joint stays the root
    let sev = 0, M = 0, cx = 0, cy = 0, cz = 0, nb = 0;
    const lev = levelsOn(St, built), bt = St.levJ ? Uint8Array.from(built, (v, i) => (v && !(St.levJ[i] < 0 && lev[-St.levJ[i]]) ? 1 : 0)) : built; // build 169: the plane has the crew level once a joint of it is built, and then the parts that leave at that level are not there. Build 174: so for each level (bt: the joints there, without a level's leaving joints)
    const out = (q) => St.lvl && St.lvl[q] < 0 && lev[-St.lvl[q]];
    for (let i = 0; i < n; i++) { par[i] = i; gone[i] = bt[i] ? 0 : 1; }
    for (let k = 0; k < nS; k++) { const a = bt[lnk[k * 4]], b = bt[lnk[k * 4 + 1]]; mrk[k] = a && b ? (out(k) ? GONE : 0) : !a && !b ? GONE : SEV | GONE; if (mrk[k] & SEV) sev++; else if (mrk[k] === 0 || (!a && !b)) join(lnk[k * 4], lnk[k * 4 + 1]); } // (a stick that left at a level between two joints that stay: not built, and no link)
    for (let s = 0; s < nQ; s++) { let on = !out(nS + s); for (let e = 0; e < 4; e++) if (!bt[St.sq[s * 8 + e]]) on = false; mrk[nS + s] = on ? 0 : Q_NONE; }
    for (let t = 0; t < St.nT; t++) if (FBF.energy.share(St, mrk, nS + t) > 0) join(lnk[(nS + t) * 4], lnk[(nS + t) * 4 + 1]); // a paper tie that holds a share of its square's field is a live link too
    const jm = FBF.frame.masses(St, mrk, St.jointMass.slice());
    for (let i = 0; i < n; i++) { lab[i] = find(i); ms[lab[i]] += jm[i]; }
    let main = -1, count = 0;
    for (let i = 0; i < n; i++) if (lab[i] === i) { count++; if (bt[i] && (main < 0 || ms[i] > ms[main])) main = i; }
    for (let i = 0; i < n; i++) if (bt[i] && lab[i] === main) { const w = jm[i]; M += w; cx += w * St.pos[i * 4]; cy += w * St.pos[i * 4 + 1]; cz += w * St.pos[i * 4 + 2]; nb++; }
    return { built: bt, mrk: mrk, lab: lab, gone: gone, main: main, count: count, cnt: [0, 0, sev], M: M, c: [cx / M, cy / M, cz / M], m: jm, joints: nb, step: -1, gen: 0 };
  }
  function ranks(St, built) { // each part's place in the growth's order (a stick k at k, a paper square s at sticks + s). ring: 0 for a part of the start, then 1 to rings(St) outward: a joint's ring comes
    // from its way along the span, and a part comes with its last joint. side: -1 for a part left of the middle line, 1 right of it, 0 on it
    const n = St.n, nS = St.nS, P = St.pos, rj = new Uint8Array(n), ring = new Uint8Array(nS + St.nQ), side = new Int8Array(nS + St.nQ), xs = reach(St), RINGS = rings(St), X = x0(St), Z = zones(St);
    const CR = St.crew ? RINGS : 0, R0 = RINGS - (St.crew ? 1 : 0); // build 169: the crew level's ring (0: none), after the hulls' rings
    let R2 = 0; if (Z && St.levJ) for (const j of St.wheels) if (St.levJ[j] === 0 && Z.own[j] >= 1) { const r = Z.ringOf(j); if (!R2 || r < R2) R2 = r; } // build 174: the ring of level 2, the second engine's wheels: the first wheel of a later hull, as the growth from the start plane brings it (the design's, whatever plane the ranks start from)
    for (let i = 0; i < n; i++) if (!built[i]) rj[i] = St.levJ && St.levJ[i] === 1 && CR ? CR : St.levJ && St.levJ[i] === 2 && R2 ? R2 : Z ? Z.ringOf(i) : Math.max(1, Math.min(R0, Math.ceil((xs > X ? Math.max(0, (Math.abs(P[i * 4]) - X) / (xs - X)) : 0) * R0 - 1e-9)));
    const sd = (x) => (x > MID ? 1 : x < -MID ? -1 : 0);
    for (let k = 0; k < nS; k++) { const a = St.lnk[k * 4], b = St.lnk[k * 4 + 1]; ring[k] = Math.max(rj[a], rj[b]); side[k] = sd(0.5 * (P[a * 4] + P[b * 4])); }
    for (let s = 0; s < St.nQ; s++) { const c = [St.sq[s * 8], St.sq[s * 8 + 1], St.sq[s * 8 + 2], St.sq[s * 8 + 3]]; ring[nS + s] = Math.max(rj[c[0]], rj[c[1]], rj[c[2]], rj[c[3]]); side[nS + s] = sd(0.25 * (P[c[0] * 4] + P[c[1] * 4] + P[c[2] * 4] + P[c[3] * 4])); }
    // mirror: each part's twin on the other side of the middle line, or -1 (the design is the same on both sides). The spider builds a part and then its twin, so no weight, no lift and no prop stands on one side alone for long
    const q = (v) => Math.sign(v) * Math.round(Math.abs(v) * 2e4), at = new Map(), jm = new Int32Array(n), sk = new Map(), qk = new Map(), mirror = new Int32Array(nS + St.nQ).fill(-1);
    for (let i = 0; i < n; i++) at.set(q(P[i * 4]) + ',' + q(P[i * 4 + 1]) + ',' + q(P[i * 4 + 2]), i);
    for (let i = 0; i < n; i++) { const t = at.get(q(-P[i * 4]) + ',' + q(P[i * 4 + 1]) + ',' + q(P[i * 4 + 2])); jm[i] = t === undefined ? -1 : t; }
    const pair = (a, b) => (a < b ? a * n + b : b * n + a), four = (c) => c.slice().sort((x, y) => x - y).join(',');
    for (let k = 0; k < nS; k++) sk.set(pair(St.lnk[k * 4], St.lnk[k * 4 + 1]), k);
    for (let s = 0; s < St.nQ; s++) qk.set(four([St.sq[s * 8], St.sq[s * 8 + 1], St.sq[s * 8 + 2], St.sq[s * 8 + 3]]), s);
    for (let k = 0; k < nS; k++) { const a = jm[St.lnk[k * 4]], b = jm[St.lnk[k * 4 + 1]]; if (a >= 0 && b >= 0) { const t = sk.get(pair(a, b)); if (t !== undefined && t !== k) mirror[k] = t; } }
    for (let s = 0; s < St.nQ; s++) { const c = [jm[St.sq[s * 8]], jm[St.sq[s * 8 + 1]], jm[St.sq[s * 8 + 2]], jm[St.sq[s * 8 + 3]]]; if (c.every((j) => j >= 0)) { const t = qk.get(four(c)); if (t !== undefined && t !== s) mirror[nS + s] = nS + t; } }
    for (let q = 0; q < nS + St.nQ; q++) if (mirror[q] >= 0 && ring[mirror[q]] !== ring[q]) mirror[q] = -1; // build 166: a twin counts only in the part's own ring. On a plane of hulls a zone on one side has no twin: the plane is lopsided while a hull grows
    const out = new Uint8Array(nS + St.nQ); if (St.lvl) for (let q = 0; q < nS + St.nQ; q++) if (St.lvl[q] === -1 && CR) out[q] = CR; else if (St.lvl[q] === -2 && R2) out[q] = R2; // build 169: the ring at which each part leaves the plane (0: never): the first hull's web, at the crew level. Build 174: the first hull's side wheels, at the second engine's wheels
    const setOf = new Uint8Array(RINGS + 1); let sets = 1; // build 204: the sets of the growth, which the spider puts up whole (proc/spider.js's gates): 0 the start plane and the first hull's own wing, then a set for each further hull (its zone: an engine with its wing and its tail), and last the crew level. setOf: each ring's set
    if (Z) { for (let k = 1; k < Z.K; k++) for (let r = Z.base[k] + 1; r <= Z.base[k] + Z.nR[k]; r++) setOf[r] = k; sets = Z.K; } if (CR) setOf[CR] = sets++;
    return { ring: ring, side: side, mirror: mirror, joint: rj, last: RINGS, crew: CR, swap: R2, out: out, setOf: setOf, sets: sets };
  }
  function pulls(St, t, built, mrk) { // build 166: prop t pulls once its band spar is built (proc/frame.js's keels: the band runs along it from the prop's hook to the rear hook), from a record's marks
    // (a stick that is not built has GONE) or else from the built joints (a stick with both ends built is built, as image makes it). Build 166's growth flight found why: the second hull's prop pulled
    // as soon as the spider glued the first stick to its joint, on a nose of a few sticks, and cracked 40 glued ends of it in 5 s
    for (const k of St.keels[t]) if (mrk ? (mrk[k] & GONE) !== 0 : !(built[St.lnk[k * 4]] && built[St.lnk[k * 4 + 1]])) return false;
    return true;
  }
  function share(x, lo, hi, d) { // build 167: a prop's share of the lever's pull, from the trim's differential d (-1 to 1) and the place x of the prop along the span among the props that pull
    // (lo, hi: the leftmost and the rightmost). The lever sets the top pull of every prop, and the trim lowers the pull of the props on one side to hold the yaw: d > 0 lowers the right
    // props (the rightmost by d, the leftmost not), so the nose turns right; d < 0 lowers the left props. One prop, or props in one place, take the whole pull. The GPU's own: frame.wgsl's
    // share; test/cpu_air.js's forces and proc/trim.js take this one
    if (!(hi - lo > 1e-6)) return 1;
    return d > 0 ? 1 - d * (x - lo) / (hi - lo) : 1 + d * (hi - x) / (hi - lo);
  }
  function engines(St, on, mrk) { let n = 0; St.props.forEach((fr, t) => { if (fr.length && on[fr[0]] && pulls(St, t, on, mrk)) n++; }); return n; } // build 203: the engines on the plane that pull: a prop whose joint is on the plane and whose band spar is built (by a read's marks, or else by the built joints)
  function props(St, built, mrk) { const out = []; St.props.forEach((fr, t) => { if ((built || mrk) && !pulls(St, t, built, mrk)) return; for (const j of fr) if (!built || built[j]) out.push(j); }); return out; } // the joints where a prop pulls: every prop's (no built and no marks), or those of the props that pull on a plane (built: its joints; mrk: a record's marks)
  return { start: start, whole: whole, image: image, ranks: ranks, rings: rings, props: props, pulls: pulls, engines: engines, share: share, zones: zones, PACE: PACE, X0: X0, Q_NONE: Q_NONE };
})();
