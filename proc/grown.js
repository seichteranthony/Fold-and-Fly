// The plane as the growth stands (build 156; spec 3.2, 5.4 and 9.1). Tony, 2026-12-13: "small to big growing plane flies through medium dense woods". 2026-12-11: "We are meant to grow from the
// small plane to the big plane and heal damage o[n]e stick and square at a time". The engine holds the whole design, the big plane. A flight starts with the design's middle (start), and the
// spider builds the rest in flight, a part at a time (particle/frame.wgsl's join: grwA, grwS, grwB). A joint that is not built is a gone joint, as a joint of a part that left the step
// (build 152). So the start is the plane as it would stand after its outer parts left: image makes that state for home (the engine's hom, which frame.wgsl's pre, pieH and airH read at
// home), and the step needs no state of its own for the growth.
// The image's marks: a stick between two joints that are not built 64 (frame.wgsl's B_GONE); a stick with one such joint 96 (B_SEV | B_GONE: it holds nothing and shows nothing, as the join
// leaves a new joint's other sticks); a paper square with a corner that is not built 255 (Q_NONE: no paper is there, and no edge of it counts as peeled). Its pieces are the search's own:
// each joint's piece is the least joint that it holds to through live links, and the plane is the heaviest piece of built joints.
// ranks gives the order in which the growth reaches the parts: rings outward from the start along the span, and each part's twin.
// Build 205 (Tony, 2026-12-22, 11:40: "split half the crew cab, so two props is an equal balanced plane, which is then modified back down when more engines are added ... The cabin is meant to go on and off
// between each engine upgrade."): the game's plane goes from form to form (proc/grow.js's forms). The frame holds the parts of every form, and each part and joint has the forms that hold it (proc/frame.js's
// fmP and fmJ). An image is a plane in one form: the parts of the other forms are not built. Builds 169 to 204 had two levels in their place (the cabin, and the second engine's wheels).
// Build 209 (Tony, 2026-12-22, 21:04: "Can't the tail pylons come out of the back of the wing? Then we can put wheels on just the fuselages, two split on one fuselage"): the right hull changes with the
// forms. It is a fuselage while the plane has two fuselages, and an engine on the wing while the plane has the whole cabin. What takes a part's place stands before the part comes off (after below).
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
  const Q_NONE = 255, GONE = 64, SEV = 32, NOW = 255, OWN = 254; // NOW: a part that comes off at once (ranks's leave). OWN (build 220): a part of a hull that the plane shall not have: it comes off with its engine, from the outside in
  const cabin = (St, p) => (p < St.nS ? St.part[p] === 'crew' : (St.fmP[p] & 0xAB) === 0); // is part p one of the cabin's: a stick of its frame, or a square that only forms with a cabin have (not the start's form 0, and not the forms of an odd number)
  const bitOf = (St, f) => (St.forms > 1 ? 1 << (f === undefined ? St.forms - 1 : f) : 1); // build 205: the bit of form f (none given: the last one)
  function whole(St, f) { const b = bitOf(St, f), o = new Uint8Array(St.n); for (let i = 0; i < St.n; i++) o[i] = St.fmJ[i] & b ? 1 : 0; return o; } // the joints of the plane in form f, whole (none given: the last form)
  function x0(St) { return St.start > 0 ? St.start : X0; } // build 159: the start plane's half span (m). A stage may name its own (proc/grow.js: the one hull's 0.192 m); the others keep X0
  function reach(St) { let xs = x0(St); for (let i = 0; i < St.n; i++) xs = Math.max(xs, Math.abs(St.pos[i * 4])); return xs; } // the farthest joint from the middle line (m), the start's half span at the least
  function rings(St) { const Z = zones(St); return Z ? Z.total : Math.max(1, Math.round((reach(St) - x0(St)) / STATION)); } // the rings from the start plane to the whole plane
  // Build 166, a plane of hulls (proc/grow.js's hulls; Tony, 2026-12-15: the plane "grows smoothly from one prop to two props with an oddly big wing on one side, and then two props ...
  // And it grows on to 5 props and more, in one smooth grow"). The growth goes a hull at a time, in the order of the design's hulls. Build 205: each hull comes with its form, and its parts are its
  // zone's: the straight wing from half a hull's way before its rib to half a way past it, a tip past that, and its keel, its tail, its fin and its gear. So a part's zone comes from the first form that
  // holds it. A zone's rings go outward along the span, a bay of the wing a ring. The hull's own joints begin once the wing reaches its rib, by their way along the keel from the middle of the wing's
  // chord, forward and back, the keel before the rest (PACE). So the hull's weight comes on as the wing beyond it grows. The last ring holds the cabin's halves
  const PACE = { from: 3, keel: 0.6, aft: 0.7, rest: 1, tail: 0.8 }; // the ring of a zone at which its hull begins (the wing reaches the hull's rib there), and the shares of the rings after it in which its keel (a fuselage, or a boom with its pylon) is whole ahead of the wing and behind it (aft), and the rest of it: ahead, and its tail and its fin behind. Claude's numbers, from the rigid trims along the growth (tools/hulls_trim.js): a prop pulls once its whole keel stands, so the keel comes first, and the plane does not drag a dead engine for long. Build 209 (aft 0.6 and tail 0.7 before): the right fuselage comes in pops, so the second engine pulls 20 s sooner. Build 211 (tail 0.85 before): the trim needs up to 1.12 of its free travel there, and more than all of it for 6 s
  function firstForm(m) { let f = 0; while (f < 16 && !((m >> f) & 1)) f++; return f; }
  const zoneOfForm = (f) => (f + 1) >> 1; // the hull that comes with form f: the forms 1, 3, 5 and 7 bring the hulls 1 to 4
  function zones(St) {
    const hx = St.hullX || [], K = hx.length; if (K < 2 || !(St.forms > 1)) return null;
    if (St._zones) return St._zones;
    const n = St.n, nS = St.nS, P = St.pos, BAY = FBF.PHYS.build.stick.length, X = x0(St), HB = 0.5 * Math.abs(hx[1]); // HB: half a hull's way along the span
    const nR = new Int32Array(K), base = new Int32Array(K), tip = new Float64Array(K), wing = new Uint8Array(n), own = new Int8Array(n).fill(-1), zone = new Int8Array(n), gearJ = new Uint8Array(n).fill(1), crewJ = new Uint8Array(n).fill(1), keelJ = new Uint8Array(n);
    for (let k = 0; k < nS; k++) { const a = St.lnk[k * 4], b = St.lnk[k * 4 + 1], h = St.of[k]; if (St.part[k] !== 'gear') { gearJ[a] = 0; gearJ[b] = 0; } if (St.part[k] !== 'crew') { crewJ[a] = 0; crewJ[b] = 0; } if (St.part[k] === 'keel' || St.part[k] === 'pylon') { keelJ[a] = 1; keelJ[b] = 1; } if (h < 0) { wing[a] = 1; wing[b] = 1; } else { if (own[a] < 0) own[a] = h; if (own[b] < 0) own[b] = h; } } // gearJ: a joint that only the gear's wires hold (a wheel's, a pin's tip). crewJ: one that only the cabin's sticks hold
    for (let i = 0; i < n; i++) { if (crewJ[i]) continue; zone[i] = !wing[i] && own[i] > 0 ? own[i] : zoneOfForm(firstForm(St.fmJ[i])); if (wing[i]) tip[zone[i]] = Math.max(tip[zone[i]], Math.abs(P[i * 4])); } // a hull's own joint has its hull's zone, whatever its forms (build 209: the right hull's fuselage and its engine on the wing)
    const z0 = (k) => (k ? Math.abs(hx[k]) - HB : X); let total = 0; for (let k = 0; k < K; k++) { nR[k] = Math.max(1, Math.round((tip[k] - z0(k)) / BAY + 0.1)); base[k] = total; total += nR[k]; } const crew = total + 1; // (a tip's bay is a little shorter along the span than the straight wing's)
    let chord = 0; const mid = new Float64Array(K), y1 = new Float64Array(K).fill(-Infinity), y0 = new Float64Array(K).fill(Infinity); { let le = -Infinity, te = Infinity; for (let i = 0; i < n; i++) if (St.wingJ[i] && Math.abs(P[i * 4]) < 1e-4) { le = Math.max(le, P[i * 4 + 1]); te = Math.min(te, P[i * 4 + 1]); } mid.fill(0.5 * (le + te)); chord = le - te; }
    for (let i = 0; i < n; i++) if (!wing[i] && !crewJ[i] && own[i] >= 0) { y1[own[i]] = Math.max(y1[own[i]], P[i * 4 + 1]); y0[own[i]] = Math.min(y0[own[i]], P[i * 4 + 1]); } // each hull's two ends along y
    const gearNb = []; for (let k = 0; k < nS; k++) if (St.part[k] === 'gear') { const a = St.lnk[k * 4], b = St.lnk[k * 4 + 1]; if (gearJ[a] && !gearJ[b]) (gearNb[a] || (gearNb[a] = [])).push(b); if (gearJ[b] && !gearJ[a]) (gearNb[b] || (gearNb[b] = [])).push(a); } // build 173: each wheel's and pin's anchors, the hull's joints that its wires hold on to
    const inZone = (k, r) => base[k] + Math.max(1, Math.min(nR[k], Math.ceil(r - 1e-9))), wheel2 = St.wheels.find((j) => own[j] === 1);
    const ringOf = (i) => { // the ring of a joint
      if (crewJ[i]) return crew; const k = zone[i];
      if (!wing[i] && own[i] === 0 && k > 0) return ringOf(wheel2); // the middle hull's wheel under its keel comes with the right hull's wheel (build 174)
      if (!wing[i] && k > 0) { if (gearJ[i]) { let r = 0; for (const j of gearNb[i]) r = Math.max(r, ringOf(j)); return St.gearKind[i] === 1 ? Math.min(r + 1, base[k] + nR[k] - 1) : r; } // a wheel and the pin (build 173, the sit test): with the last joint that their wires hold on to, so the hull stands on its gear once its keel can carry it. Build 212: a wheel one ring later, once the keel's bays from the wing to its wires are whole. On springy legs each wheel takes its share of the weight at once, and a half-built keel broke under it
        const y = P[i * 4 + 1], f = (y > mid[k] ? (y - mid[k]) / Math.max(1e-9, y1[k] - mid[k]) : (mid[k] - y) / Math.max(1e-9, mid[k] - y0[k])) * (keelJ[i] ? (y > mid[k] ? PACE.keel : PACE.aft) : y > mid[k] ? PACE.rest : PACE.tail); return inZone(k, PACE.from + Math.min(1, f) * (nR[k] - PACE.from)); }
      return inZone(k, (Math.abs(P[i * 4]) - z0(k)) / BAY - 0.1); // (the wing by its bays: a rib's joint with the bay inside it)
    };
    return (St._zones = { K: K, base: base, nR: nR, total: crew, crew: crew, ringOf: ringOf, own: own, wing: wing, zone: zone, mid: mid[0], chord: chord }); // mid, chord: the middle of the wing's chord on the design's middle line, and that chord (m)
  }
  const TAILLIFT = 0.34; // build 220: how much a square of tailplane lifts against a square of wing in level flight: it stands three degrees flatter, and in the wing's downwash. From 110 rigid trims of half-built planes (tools/way_trim.js): with the wing's lift at a quarter of its chord, the planes that need no elevator have their
  // balance point at the center of lift of their paper, within 7 mm
  function lift(St) { // build 220: each paper square's part in the plane's lift, for the balance of a plane that changes (proc/spider.js's tilt): w its area seen from above (m^2; a tailplane's by TAILLIFT, none for a body, a fin or the cabin), x, y the place of its lift (m): along the plane a wing's lies a quarter of the chord ahead of its middle, as thin wings have it
    if (St._lift) return St._lift; const P = St.pos, w = new Float64Array(St.nQ), y = new Float64Array(St.nQ), x = new Float64Array(St.nQ), ahead = 0.25 * zones(St).chord; for (let s = 0; s < St.nQ; s++) { const j = [0, 1, 2, 3].map((e) => St.sq[s * 8 + e] * 4), ks = [0, 1, 2, 3].map((e) => St.sq[s * 8 + 4 + e]).filter((k) => k < St.nS).map((k) => St.part[k]);
      const wing = ks.includes('wing') && j.every((i) => St.wingJ[i / 4]), tail = !wing && ks.includes('tail') && !ks.includes('fin'); if (!wing && !tail) continue;
      w[s] = 0.5 * Math.abs((P[j[2]] - P[j[0]]) * (P[j[3] + 1] - P[j[1] + 1]) - (P[j[2] + 1] - P[j[0] + 1]) * (P[j[3]] - P[j[1]])) * (tail ? TAILLIFT : 1); y[s] = 0.25 * (P[j[0] + 1] + P[j[1] + 1] + P[j[2] + 1] + P[j[3] + 1]) + (wing ? ahead : 0); x[s] = 0.25 * (P[j[0]] + P[j[1]] + P[j[2]] + P[j[3]]); }
    return (St._lift = { w: w, x: x, y: y }); }
  function start(St) { // 1 for each joint of the start plane
    const n = St.n, P = St.pos, b = new Uint8Array(n), par = new Int32Array(n), ms = new Float64Array(n), find = (i) => { while (par[i] !== i) { par[i] = par[par[i]]; i = par[i]; } return i; };
    const X = x0(St), fb = bitOf(St, 0); for (let i = 0; i < n; i++) { b[i] = Math.abs(P[i * 4]) <= X + 1e-6 && (St.fmJ[i] & fb) ? 1 : 0; par[i] = i; } // (build 205: of the first form)
    for (let k = 0; k < St.nS; k++) { const i = St.lnk[k * 4], j = St.lnk[k * 4 + 1]; if (b[i] && b[j] && (St.fmP[k] & fb)) { const ri = find(i), rj = find(j); if (ri < rj) par[rj] = ri; else if (rj < ri) par[ri] = rj; } }
    let best = -1; for (let i = 0; i < n; i++) if (b[i]) ms[find(i)] += St.jointMass[i];
    for (let i = 0; i < n; i++) if (b[i] && par[i] === i && (best < 0 || ms[i] > ms[best])) best = i;
    for (let i = 0; i < n; i++) if (b[i] && find(i) !== best) b[i] = 0; // a joint that the cut left with no way to the rest comes with the growth
    return b;
  }
  function image(St, built, form, has, sq, dress) { // the plane in a form (build 205; none given: the last one) with the joints of built, as home makes it. has (build 292, proc/slide.js): in place of the two, 1 for each part that stands, and sq (build 293): each square's own mark then (none: whole). mrk, lab, gone, main, count: a read's record of it (proc/stands.js's record). cnt: the summary's counts of
    // its marks (the broken glued ends, the peeled edges, the severed sticks), so no search for the pieces starts at home. M, c: its mass and its balance point at rest. m (build 170): each
    // joint's mass from the parts that the image holds (proc/frame.js's masses; a joint that it does not hold keeps the design's). dress (build 343): each square's count with its material, for a plane that does not start in paper (proc/loot.js's dress; none: all paper)
    const n = St.n, nS = St.nS, nQ = St.nQ, lnk = St.lnk, mrk = new Uint32Array(nS + nQ), lab = new Uint32Array(n), gone = new Uint32Array(n), par = new Int32Array(n), ms = new Float64Array(n);
    const find = (i) => { while (par[i] !== i) { par[i] = par[par[i]]; i = par[i]; } return i; }, join = (a, b) => { const ra = find(a), rb = find(b); if (ra < rb) par[rb] = ra; else if (rb < ra) par[ra] = rb; }; // the lower joint stays the root
    let sev = 0, ends = 0, edges = 0, M = 0, cx = 0, cy = 0, cz = 0, nb = 0;
    const fb = bitOf(St, form), bt = has ? new Uint8Array(n) : Uint8Array.from(built, (v, i) => (v && (St.fmJ[i] & fb) ? 1 : 0)), out = has ? (q) => has[q] === 0 : (q) => (St.fmP[q] & fb) === 0; if (has) for (let k = 0; k < nS; k++) if (has[k]) { bt[lnk[k * 4]] = 1; bt[lnk[k * 4 + 1]] = 1; } // build 205: bt the joints there, and out: a part of the other forms
    for (let i = 0; i < n; i++) { par[i] = i; gone[i] = bt[i] ? 0 : 1; }
    for (let k = 0; k < nS; k++) { const a = bt[lnk[k * 4]], b = bt[lnk[k * 4 + 1]]; mrk[k] = a && b ? (out(k) ? SEV | GONE : 0) : !a && !b ? GONE : SEV | GONE; if (mrk[k] & SEV) sev++; else if (mrk[k] === 0 || (!a && !b)) join(lnk[k * 4], lnk[k * 4 + 1]); } // (a stick of the other forms between two joints that stay: not built, and no link. Build 219: with the mark SEV too, as a take leaves it. Without it the step held two sticks of the half cabins in a plane with the whole cabin, unseen, and one of them cracked the nose when its other joint left)
    for (let s = 0; s < nQ; s++) { let on = !out(nS + s); for (let e = 0; e < 4; e++) if (!bt[St.sq[s * 8 + e]]) on = false; mrk[nS + s] = on ? (sq ? sq[s] : 0) : Q_NONE; if (on && sq && sq[s] !== Q_NONE) { const w = sq[s]; if (w & FBF.energy.SPLIT) ends += 4096; for (let e = 0; e < 4; e++) if ((w >> e) & 1 && !((w >> (4 + e)) & 1)) edges++; } }
    for (let t = 0; t < St.nT; t++) if (FBF.energy.joins(St, mrk, nS + t)) join(lnk[(nS + t) * 4], lnk[(nS + t) * 4 + 1]); // a paper tie that holds a share of its square's field is a live link too
    const jm = FBF.frame.masses(St, mrk, St.jointMass.slice(), dress);
    for (let i = 0; i < n; i++) { lab[i] = find(i); ms[lab[i]] += jm[i]; }
    let main = -1, count = 0;
    for (let i = 0; i < n; i++) if (lab[i] === i) { count++; if (bt[i] && (main < 0 || ms[i] > ms[main])) main = i; }
    for (let i = 0; i < n; i++) if (bt[i] && lab[i] === main) { const w = jm[i]; M += w; cx += w * St.pos[i * 4]; cy += w * St.pos[i * 4 + 1]; cz += w * St.pos[i * 4 + 2]; nb++; }
    return { built: bt, mrk: mrk, lab: lab, gone: gone, main: main, count: count, cnt: [ends, edges, sev], M: M, c: [cx / M, cy / M, cz / M], m: jm, joints: nb, step: -1, gen: 0, dress: dress || null };
  }
  function ranks(St, built) { // each part's place in the growth's order (a stick k at k, a paper square s at sticks + s). ring: 0 for a part of the start, then 1 to rings(St) outward: a joint's ring comes
    // from its way along the span, and a part comes with its last joint. side: -1 for a part left of the middle line, 1 right of it, 0 on it
    const n = St.n, nS = St.nS, m = nS + St.nQ, P = St.pos, rj = new Uint8Array(n), ring = new Uint8Array(m), side = new Int8Array(m), xs = reach(St), RINGS = rings(St), X = x0(St), Z = zones(St), four = (s) => [St.sq[s * 8], St.sq[s * 8 + 1], St.sq[s * 8 + 2], St.sq[s * 8 + 3]];
    for (let i = 0; i < n; i++) if (!built[i]) rj[i] = Z ? Z.ringOf(i) : Math.max(1, Math.min(RINGS, Math.ceil((xs > X ? Math.max(0, (Math.abs(P[i * 4]) - X) / (xs - X)) : 0) * RINGS - 1e-9)));
    const sd = (x) => (x > MID ? 1 : x < -MID ? -1 : 0);
    const fill = (rj, ring) => { for (let k = 0; k < nS; k++) ring[k] = Z && St.part[k] === 'crew' ? Z.crew : Math.max(rj[St.lnk[k * 4]], rj[St.lnk[k * 4 + 1]]); for (let s = 0; s < St.nQ; s++) { const c = four(s); ring[nS + s] = Z && cabin(St, nS + s) ? Z.crew : Math.max(rj[c[0]], rj[c[1]], rj[c[2]], rj[c[3]]); } return ring; }; fill(rj, ring);
    for (let k = 0; k < nS; k++) side[k] = sd(0.5 * (P[St.lnk[k * 4] * 4] + P[St.lnk[k * 4 + 1] * 4])); for (let s = 0; s < St.nQ; s++) { const c = four(s); side[nS + s] = sd(0.25 * (P[c[0] * 4] + P[c[1] * 4] + P[c[2] * 4] + P[c[3] * 4])); }
    // twins: each part's mirror image about a line along y at x = c, or -1. The spider builds a part and then its twin, so no weight, no lift and no prop stands on one side alone for long. Build 205: a plane with
    // an even count of engines has its middle half a hull's way right of the design's line, so its cabin's two halves are twins about that line. A twin counts only in the part's own ring, and in a form that
    // both share: on a plane of hulls a zone on one side has no twin, and the plane is lopsided while a hull grows
    const q = (v) => Math.sign(v) * Math.round(Math.abs(v) * 2e4), at = new Map(), sk = new Map(), qk = new Map(), pair = (a, b) => (a < b ? a * n + b : b * n + a), key4 = (c) => c.slice().sort((x, y) => x - y).join(',');
    for (let i = 0; i < n; i++) at.set(q(P[i * 4]) + ',' + q(P[i * 4 + 1]) + ',' + q(P[i * 4 + 2]), i);
    for (let k = 0; k < nS; k++) sk.set(pair(St.lnk[k * 4], St.lnk[k * 4 + 1]), k); for (let s = 0; s < St.nQ; s++) qk.set(key4(four(s)), s);
    const across = (c) => { const jm = new Int32Array(n); for (let i = 0; i < n; i++) { const t = at.get(q(2 * c - P[i * 4]) + ',' + q(P[i * 4 + 1]) + ',' + q(P[i * 4 + 2])); jm[i] = t === undefined ? -1 : t; } return jm; }; // each joint's own twin
    const twins = (jm, ring) => { const mirror = new Int32Array(m).fill(-1);
      for (let k = 0; k < nS; k++) { const a = jm[St.lnk[k * 4]], b = jm[St.lnk[k * 4 + 1]]; if (a >= 0 && b >= 0) { const t = sk.get(pair(a, b)); if (t !== undefined && t !== k) mirror[k] = t; } }
      for (let s = 0; s < St.nQ; s++) { const f = four(s).map((j) => jm[j]); if (f.every((j) => j >= 0)) { const t = qk.get(key4(f)); if (t !== undefined && t !== s) mirror[nS + s] = nS + t; } }
      for (let p = 0; p < m; p++) if (mirror[p] >= 0 && (ring[mirror[p]] !== ring[p] || !(St.fmP[p] & St.fmP[mirror[p]]))) mirror[p] = -1; return mirror; };
    const mid0 = across(0), mirror = twins(mid0, ring);
    // Build 220 (Tony, 2026-12-24, 09:57: "Mark the correct bits and let the spider bring it down equally"): the order about the middle of the plane that she works toward: even[0] for an odd count of engines (its middle hull), even[1] for an even count (half a hull's way right of the design's line). Two hulls as far from that
    // middle on its two sides are a pair and share their rings, so a pair goes up and comes down on both sides at once. In the forms where the two hulls of a pair are alike (alike), a joint and its twin take the later ring of the two: the design's right hull is as long as its fuselage, so by its own rings the prop of its hub on the wing
    // stood two rings before the left hull's, and the plane banked for 360 parts. ring, joint: as above in that order; mirror: each part's twin about that middle; base: the ring before each hull's first one
    const right = Z ? St.wheels.find((j) => Z.own[j] === 1) : -1, even = [0, 1].map((par) => { if (!Z) return { ring: ring, joint: rj, mirror: mirror, base: null, mid: 0, turn: Array.from(ring) }; const mid = par ? 0.5 * St.hullX[1] : 0, jm = par ? across(mid) : mid0, alike = par ? -1 : ~St.fmJ[right], far = (k) => (k ? Math.round(Math.abs(St.hullX[k] - mid) * 1e4) : -1), base = new Int32Array(Z.K), of = new Int8Array(RINGS + 1), RM = new Uint8Array(RINGS + 1);
      const hs = Array.from({ length: Z.K }, (_, k) => k).sort((a, b) => far(a) - far(b) || a - b); let at = 0; for (let i = 0; i < Z.K;) { let j = i, w = 0; while (j < Z.K && far(hs[j]) === far(hs[i])) w = Math.max(w, Z.nR[hs[j++]]); for (; i < j; i++) base[hs[i]] = at; at += w; }
      for (let k = 0; k < Z.K; k++) for (let r = Z.base[k] + 1; r <= Z.base[k] + Z.nR[k]; r++) of[r] = k; for (let r = 1; r <= RINGS; r++) RM[r] = r === Z.crew ? r : base[of[r]] + r - Z.base[of[r]];
      const r0 = rj.map((r) => RM[r]), r1 = r0.map((r, i) => { const t = jm[i]; return t >= 0 && r > 0 && r0[t] > 0 && r0[t] !== Z.crew && (St.fmJ[i] & St.fmJ[t] & alike) ? Math.max(r, r0[t]) : r; }), rg = fill(r1, new Uint8Array(m)); return { ring: rg, joint: r1, mirror: twins(jm, rg), base: base, mid: mid, turn: Array.from(rg, (r) => { let b = 0; if (r === Z.crew) b = r; else for (const v of base) if (v < r && v > b) b = v; return b * 100 + r - b; }) }; }); // turn: a part's place in the order as one number: a pair of hulls after the other (100), and in it ring by ring
    const setOf = new Uint8Array(RINGS + 1); let sets = 1; // build 204: the sets of the growth, which the spider puts up whole (proc/spider.js's gates): 0 the start plane and the first hull's own wing, then a set for each further hull (its zone: an engine with its wing and its tail), and last the cabin. setOf: each ring's set
    if (Z) { for (let k = 1; k < Z.K; k++) for (let r = Z.base[k] + 1; r <= Z.base[k] + Z.nR[k]; r++) setOf[r] = k; sets = Z.K; setOf[Z.crew] = sets++; }
    const end = new Int8Array(m); if (Z) for (let p = 0; p < m; p++) { const j = p < nS ? [St.lnk[p * 4], St.lnk[p * 4 + 1]] : four(p - nS); if (setOf[ring[p]] > 0 && !j.every((i) => Z.wing[i])) end[p] = j.reduce((a, i) => a + P[i * 4 + 1], 0) / j.length > Z.mid ? 1 : -1; } // build 220: 1 for a part of a further hull or of the cabin that lies ahead of the wing's middle, -1 for one behind it, 0 for the wing's own and for the start plane's
    if (Z) St.keels.forEach((ks) => { for (const k of ks) if (setOf[ring[k]] > 0) end[k] = 1; }); // an engine's whole band spar counts with its nose, since the engine pulls with it alone
    const hub = new Uint8Array(m); if (Z) St.props.forEach((fr) => { for (const J of fr) { const h = Z.own[J]; if (h > 0) for (let e = St.inc[J]; e < St.inc[J + 1]; e++) { const k = St.inc[e] >> 1; if (k < nS && setOf[ring[k]] > 0 && setOf[ring[k]] < sets - 1) hub[k] = h; } } }); // build 220: the hull whose engine a stick holds at its own joint, or 0
    // build 205: a modification (alt) is a part that some later form takes off again: a tip, a half of the cabin, and (build 209) the right hull's fuselage, its nose as an engine on the wing, and the wheels. The
    // spider builds these in pops, and takes them off in the order of away, from the outside in: each joint's way from the parts that stay (depth, in sticks), a stick by its two joints' ways, and the paper first
    // leave(T), build 220: for the form T that she works toward, the ring (in that form's own order, even) whose parts stand before she takes off a part that T does not have (NOW: at once). A tip leaves once the straight wing stands under it, so the lift stays even. The parts of a hull that T does not have come off with
    // their engine (OWN). Build 209, one rule for the rest: what leaves a plane with two fuselages (a half of the whole cabin, the pair of wheels, the right hull's nose on the wing) waits until the right hull's fuselage stands with its wheel, and what leaves a plane with the whole cabin (that fuselage, the single wheels,
    // the web under the cabin) waits until the cabin stands. So the plane keeps its balance, its stance and its engines
    const alt = new Uint8Array(m), away = new Int16Array(m), lv = []; let leave = () => (lv[0] || (lv[0] = new Uint8Array(m).fill(NOW))); if (St.forms > 1) {
      const all = (1 << St.forms) - 1, keep = (f) => (f & all) === (all & ~((1 << firstForm(f)) - 1)), dep = new Int16Array(n).fill(-1), Q = []; for (let p = 0; p < m; p++) alt[p] = keep(St.fmP[p]) ? 0 : 1;
      for (let k = 0; k < nS; k++) if (!alt[k]) for (const j of [St.lnk[k * 4], St.lnk[k * 4 + 1]]) if (dep[j] < 0) { dep[j] = 0; Q.push(j); }
      for (let h = 0; h < Q.length; h++) for (let e = St.inc[Q[h]]; e < St.inc[Q[h] + 1]; e++) { const k = St.inc[e] >> 1; if (k >= nS) continue; const j = St.lnk[k * 4 + 1 - (St.inc[e] & 1)]; if (dep[j] < 0) { dep[j] = dep[Q[h]] + 1; Q.push(j); } }
      const leaves = (f) => { let t = firstForm(f); while (t < St.forms && (f >> t) & 1) t++; return t; }, fus = firstForm(St.fmJ[right]); // leaves: the first form without a part that the form before it has
      leave = (T) => { if (lv[T]) return lv[T]; const E = FBF.grow.engines(T), W = even[E % 2 ? 0 : 1], two = (St.fmJ[right] >> T) & 1, o = (lv[T] = new Uint8Array(m).fill(NOW)); let fuse = 0; for (let k = 0; k < nS; k++) if (alt[k] && St.of[k] === 1 && St.part[k] === 'keel' && firstForm(St.fmP[k]) === fus) fuse = Math.max(fuse, W.ring[k]); // two: T has two fuselages. fuse: the last ring of the right one
        for (let p = 0; p < m; p++) { if ((St.fmP[p] >> T) & 1) continue; const h = setOf[ring[p]]; if (h !== sets - 1 && h >= E) { o[p] = OWN; continue; } if (h === sets - 1) { o[p] = two ? fuse : NOW; continue; }
          const j = p < nS ? [St.lnk[p * 4], St.lnk[p * 4 + 1]] : four(p - nS); if (j.every((i) => Z.wing[i])) { const f = leaves(St.fmP[p]), z = zoneOfForm(f); o[p] = f < St.forms && z < E ? W.base[z] + PACE.from : NOW; } else o[p] = two ? fuse : T > 0 ? Z.crew : NOW; } return o; };
      for (let p = 0; p < m; p++) if (alt[p]) away[p] = p < nS ? Math.max(0, dep[St.lnk[p * 4]]) + Math.max(0, dep[St.lnk[p * 4 + 1]]) : 1000 + four(p - nS).reduce((a, j) => a + Math.max(0, dep[j]), 0); }
    return { ring: ring, side: side, mirror: mirror, joint: rj, last: RINGS, crew: Z ? Z.crew : 0, setOf: setOf, sets: sets, alt: alt, away: away, even: even, leave: leave, end: end, hub: hub, own: Z ? Z.own : null };
  }
  function outer(St, f) { // build 207: what each part of form f is to the plane, for a repair that lacks parts (proc/spider.js): 2 a part of its cabin, 1 a part of one
    // of the wing's two ends (its last bays past the outermost hulls' own wing), 0 every other part: the plane's core. A plane of one form has its core alone
    const m = St.nS + St.nQ, all = St._outer || (St._outer = []); if (all[f]) return all[f]; const c = new Uint8Array(m), hx = St.hullX || []; if (!(St.forms > 1) || hx.length < 2) return (all[f] = c);
    const HB = 0.5 * Math.abs(hx[1]), on = Array.from(hx).slice(0, FBF.grow.engines(f)), hi = Math.max(...on) + HB, lo = Math.min(...on) - HB, js = [], wing = new Uint8Array(St.n).fill(1); for (let k = 0; k < St.nS; k++) if (St.of[k] >= 0) { wing[St.lnk[k * 4]] = 0; wing[St.lnk[k * 4 + 1]] = 0; } // wing: a joint that no hull's stick holds (the wing with its spar; the tailplane is its hulls')
    for (let p = 0; p < m; p++) { if (!((St.fmP[p] >> f) & 1)) continue; if (cabin(St, p)) { c[p] = 2; continue; }
      js.length = 0; if (p < St.nS) js.push(St.lnk[p * 4], St.lnk[p * 4 + 1]); else for (let e = 0; e < 4; e++) js.push(St.sq[(p - St.nS) * 8 + e]); let a = Infinity, b = -Infinity, w = true; for (const j of js) { if (!wing[j]) w = false; const x = St.pos[j * 4]; if (x < a) a = x; if (x > b) b = x; }
      if (w && ((a >= hi - 1e-4 && b > hi + 1e-3) || (b <= lo + 1e-4 && a < lo - 1e-3))) c[p] = 1; }
    return (all[f] = c);
  }
  const LIFT = 16, SPARE = 8, MOST = 63, ROW = 8, FLAT = 4, HELD = 10, STIFF = 50; // build 222: the levels of a part's need (needs)
  function level(St, s) { // build 222: does the square s lie more level than upright
    const P = St.pos, v = (a, b) => [0, 1, 2].map((c) => P[St.sq[s * 8 + b] * 4 + c] - P[St.sq[s * 8 + a] * 4 + c]), a = v(0, 2), b = v(1, 3), x = a[1] * b[2] - a[2] * b[1], y = a[2] * b[0] - a[0] * b[2], z = a[0] * b[1] - a[1] * b[0]; return z * z > 0.75 * (x * x + y * y + z * z); }
  function needs(St, f) { // build 222 (Tony, 2026-12-24, 09:57: "The paper/sticks needs a debuild priority, so that when I'm low on paper, selective targeted coverings are moved where they're needed for flight and authority.", "Paper is always shifted to maintain control authority, then lift.", 09:59: "Non structural Coverings I mean."
    // and 10:21: "We are gonna do the same thing for all the sticks"): how much the plane in form f needs each of its parts, 0 to MOST. Paper: 0 the cabin's, FLAT the level faces of the hulls and the pylons, then the wing's by its rows across the span, from LIFT for the back one, ROW levels each, STIFF the faces of the hulls and the pylons that stand, 56 the wing's control strips, and MOST the tail and the fins.
    // A hull is a truss with no stick across its bays, so its paper alone keeps a bay square. Its weight and the engine's load the faces that stand, and a level face only holds it sideways. In the lab the start plane with none of that paper cracked its nose in level flight. So a face that stands gives its paper only for a stick across (proc/spider.js's swap),
    // and with that stick it needs its paper at HELD alone (Tony, 09:57: "Paper is a lot of our strength. Put sticks across the diagonal as needed for the depapering process.")
    // A row goes from the wing's two ends inward, and the front row goes last. So a lean wing keeps its span and gets narrow. The rigid trims say why: with its rows off from the back the plane with one engine flies level at 75% charge with 26 of its 48 wing squares gone, and with the same bays off at both ends with 17 (two engines: 34 against 22 of 72, three: 42 against 27 of 96).
    // Sticks: 0 the cabin's, SPARE the tail's braces (in the lab the plane flies level without them, and without the wing's spar braces its joints break), LIFT the wing's two ends (outer), and MOST the rest. When parts run short, the part with the least need gives its stick or its paper to the place with the most
    const m = St.nS + St.nQ, all = St._needs || (St._needs = []); if (all[f]) return all[f]; const o = new Uint8Array(m).fill(MOST), cl = outer(St, f), nS = St.nS, wing = new Map(); let lo = Infinity, hi = -Infinity; if (!(St.forms > 1)) return (all[f] = o);
    for (let k = 0; k < nS; k++) o[k] = cl[k] === 2 ? 0 : cl[k] === 1 ? LIFT : St.brace[k] && St.part[k] === 'tail' ? SPARE : MOST;
    for (let s = 0; s < St.nQ; s++) { const p = nS + s; if (cl[p] === 2 || cabin(St, p)) { o[p] = 0; continue; } const c = {}; let free = false, x = 0, y = 0; for (let e = 0; e < 4; e++) { x += 0.25 * St.pos[St.sq[s * 8 + e] * 4]; y += 0.25 * St.pos[St.sq[s * 8 + e] * 4 + 1]; const k = St.sq[s * 8 + 4 + e]; if (k === FBF.frame.NONE) free = true; else c[St.part[k]] = (c[St.part[k]] || 0) + 1; }
      const w = Object.keys(c).sort((a, b) => c[b] - c[a])[0]; if (w === 'wing') { const has = (St.fmP[p] >> f) & 1; if (has) { lo = Math.min(lo, x); hi = Math.max(hi, x); } if (free) o[p] = 56; else if (!has) o[p] = LIFT; else { const at = Math.round(1000 * x / 12); if (!wing.has(at)) wing.set(at, []); wing.get(at).push([p, x, y]); } } else if (!free && (w === 'keel' || w === 'pylon')) o[p] = level(St, s) ? FLAT : STIFF; }
    for (const bay of wing.values()) { bay.sort((a, b) => a[2] - b[2]); bay.forEach(([p, x], i) => { o[p] = LIFT + ROW * Math.min(3, i) + Math.round((ROW - 1) * (1 - Math.min(1, Math.abs(x - 0.5 * (lo + hi)) / (0.5 * (hi - lo))))); }); } return (all[f] = o); // (a bay's squares, from its back edge)
  }
  function cabJ(St, f) { // build 209: 1 for each joint of form f that the cabin alone holds: no other part of that form is on it
    const all = St._cabJ || (St._cabJ = []); if (all[f]) return all[f]; const b = 1 << f, c = new Uint8Array(St.n); for (let i = 0; i < St.n; i++) c[i] = f > 0 && (St.fmJ[i] & b) ? 1 : 0;
    for (let k = 0; k < St.nS; k++) if ((St.fmP[k] & b) && !cabin(St, k)) { c[St.lnk[k * 4]] = 0; c[St.lnk[k * 4 + 1]] = 0; } return (all[f] = c);
  }
  function split(St, on) { // build 205: the place between the wing's two halves on the plane as it stands (bays from the design's middle line: FBF.FLAP.split): the middle of its wing's span, or 0 with no wing
    let lo = Infinity, hi = -Infinity; for (let i = 0; i < St.n; i++) if (St.wingJ[i] && on[i]) { const x = St.pos[i * 4]; if (x < lo) lo = x; if (x > hi) hi = x; }
    return lo <= hi ? Math.round(500 * (lo + hi) / FBF.PHYS.build.stick.length) / 1000 : 0;
  }
  function pulls(St, t, built, mrk) { // build 166: prop t pulls once its band spar is built (proc/frame.js's keels: the band runs along it from the prop's hook to the rear hook), from a record's marks
    // (a stick that is not built has GONE) or else from the built joints (a stick with both ends built is built, as image makes it). Build 166's growth flight found why: the second hull's prop pulled
    // as soon as the spider glued the first stick to its joint, on a nose of a few sticks, and cracked 40 glued ends of it in 5 s
    // Build 209: the right hull has two places for its one engine, at its fuselage's nose and at its hub on the wing, and while she changes one for the other both can stand. Then the fuselage's engine pulls
    // (St.propTwin: for the hub, the fuselage's prop). So the hull's engine goes over from one to the other with the first stick that comes off, and it does not stop
    return spar(St, t, built, mrk) && !(St.propTwin[t] >= 0 && spar(St, St.propTwin[t], built, mrk));
  }
  function spar(St, t, built, mrk) { for (const k of St.keels[t]) if (mrk ? (mrk[k] & GONE) !== 0 : !(built[St.lnk[k * 4]] && built[St.lnk[k * 4 + 1]])) return false; return true; } // is prop t's band spar whole
  function wheelAt(St, t, on, mrk) { // build 209: does prop t's place hold its hull's one engine now, for the hamster's wheel there: its joint is on the plane, and of a hull's two places the hub has it once it pulls
    const at = (i) => St.props[i].length > 0 && on[St.props[i][0]] === 1; if (!at(t)) return false; const hub = St.propTwin[t] >= 0 ? t : St.propTwin.indexOf(t);
    return hub < 0 || !at(hub) || !at(St.propTwin[hub]) || pulls(St, hub, on, mrk) === (t === hub);
  }
  function share(x, lo, hi, d) { // build 167: a prop's share of the lever's pull, from the trim's differential d (-1 to 1) and the place x of the prop along the span among the props that pull
    // (lo, hi: the leftmost and the rightmost). The lever sets the top pull of every prop, and the trim lowers the pull of the props on one side to hold the yaw: d > 0 lowers the right
    // props (the rightmost by d, the leftmost not), so the nose turns right; d < 0 lowers the left props. One prop, or props in one place, take the whole pull. The GPU's own: frame.wgsl's
    // share; test/cpu_air.js's forces and proc/trim.js take this one
    if (!(hi - lo > 1e-6)) return 1;
    return d > 0 ? 1 - d * (x - lo) / (hi - lo) : 1 + d * (hi - x) / (hi - lo);
  }
  function engines(St, on, mrk) { let n = 0; St.props.forEach((fr, t) => { if (fr.length && on[fr[0]] && pulls(St, t, on, mrk)) n++; }); return n; } // build 203: the engines on the plane that pull: a prop whose joint is on the plane and whose band spar is built (by a read's marks, or else by the built joints)
  function places(St) { // build 215: the engines' places along the span, from left to right. of: each prop's place (the right fuselage has two props at one place, of which one pulls), n: their count, ent: the place of each entry of the step's props' table (a joint of a prop each: proc/air.js)
    const xs = []; for (const x of St.propX || []) if (!xs.some((v) => Math.abs(v - x) < 1e-4)) xs.push(x); xs.sort((a, b) => a - b); const of = Array.from(St.propX || [], (x) => xs.findIndex((v) => Math.abs(v - x) < 1e-4)), ent = []; (St.props || []).forEach((fr, t) => { for (let i = 0; i < fr.length; i++) ent.push(of[t]); }); return { n: xs.length, of: of, ent: ent, x: xs }; }
  function fitted(St, on) { let n = 0; for (const fr of St.props || []) if (fr.length && on[fr[0]] === 1) n++; return n; } // build 222: the props' places that are on the plane, whether their engine works or not
  function mask(St, on, mrk) { const of = St.places || (St.places = places(St)); let m = 0; St.props.forEach((fr, t) => { if (fr.length && on[fr[0]] && pulls(St, t, on, mrk)) m |= 1 << of.of[t]; }); return m; } // build 215: the places whose engine works (engines counts them), as bits
  function props(St, built, mrk) { const out = [], fb = bitOf(St); St.props.forEach((fr, t) => { if ((built || mrk) ? !pulls(St, t, built, mrk) : !(St.propF[t] & fb)) return; for (const j of fr) if (!built || built[j]) out.push(j); }); return out; } // the joints where a prop pulls: every prop's of the last form (no built and no marks), or those of the props that pull on a plane (built: its joints; mrk: a record's marks)
  return { start: start, lift: lift, whole: whole, image: image, ranks: ranks, rings: rings, outer: outer, needs: needs, LIFT: LIFT, SPARE: SPARE, HELD: HELD, STIFF: STIFF, cabin: cabin, cabJ: cabJ, split: split, spar: spar, NOW: NOW, OWN: OWN, props: props, pulls: pulls, wheelAt: wheelAt, engines: engines, fitted: fitted, places: places, mask: mask, share: share, zones: zones, PACE: PACE, X0: X0, Q_NONE: Q_NONE };
})();
