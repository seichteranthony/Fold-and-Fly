// The two planes on each side of a slide (build 293): which part of the one is which part of the other. Tony, 2026-12-27, 16:35Z: "2 into one hull(and 4 into 3 hull, right now it extends the right end and builds the nose. This is incorrect. Split the middle again like 1 to 2.)"
// A plane with one engine more is the same plane, opened at its center body: the half on the side of the new hull (sg: 1 right, -1 left) stands a hull's way farther out with all that hangs on it, wing, engines, tail and cabin, and the new body fills the gap beside the center body. So nearly every part of the outer half has its like in the
// bigger plane, one hull's way on, and only the gap's parts are new. The likes come from the design's own places, so no table lists them. The hulls on the other side stay as they are, also where the bigger plane has another nose, or no cabin: the spider changes those afterwards, part by part
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.split = (function () {
  'use strict';
  const HALF = 24.5, EPS = 0.5; // mm: half of a body's width, and how near two places are one
  const INNER = 1, ENGINE = 2, TAIL = 3, SEAT = 4; // what a new part is: a part of the gap that the slide brings, the new hull's engine, the tail between the two bodies, or a part on the side that stays (the cabin's half there, and the engine's place on that hull: at the nose with the cabin's half, on the wing without it)
  const ends = (St, p) => (p < St.nS ? [St.lnk[4 * p], St.lnk[4 * p + 1]] : [0, 1, 2, 3].map((e) => St.sq[8 * (p - St.nS) + e]));
  function of(St, a) { // the slide between a engines and a + 1 (kept with the frame)
    const all = St._splits || (St._splits = []); if (all[a]) return all[a]; const n = St.n, nS = St.nS, m = nS + St.nQ, P = St.pos, D = 1000 * St.hullX[1], E = a, sg = Math.sign(St.hullX[E]), s = 2 * (a - 1), g = 2 * a; if (!(E < St.hullX.length)) return null;
    const key = (x, y, z) => Math.round(x / EPS) + ',' + Math.round(y / EPS) + ',' + Math.round(z / EPS), at = new Map(); for (let j = 0; j < n; j++) at.set(key(1000 * P[4 * j], 1000 * P[4 * j + 1], 1000 * P[4 * j + 2]), j);
    const J = new Int32Array(n).fill(-1); for (let j = 0; j < n; j++) { const q = at.get(key(1000 * P[4 * j] + sg * D, 1000 * P[4 * j + 1], 1000 * P[4 * j + 2])); if (q !== undefined) J[j] = q; } // each joint's like, one hull's way on
    const by = new Map(), name = (l) => l.slice().sort((x, y) => x - y).join(); for (let p = 0; p < m; p++) by.set((p < nS ? 's' : 'q') + name(ends(St, p)), p);
    const like = new Int32Array(m).fill(-1), back = new Int32Array(m).fill(-1), rides = new Uint8Array(m), has = (p, f) => f >= 0 && ((St.fmP[p] >> f) & 1) === 1, X = (p) => { const l = ends(St, p); let x = 0; for (const j of l) x += 1000 * P[4 * j] / l.length; return sg * x; }, small = (p) => has(p, s) || has(p, s - 1);
    const next = (p) => { const l = ends(St, p).map((j) => J[j]); if (l.some((j) => j < 0)) return -1; const q = by.get((p < nS ? 's' : 'q') + name(l)); return q === undefined ? -1 : q; };
    const put = (p, q, r) => { like[p] = q; back[q] = p; if (r) rides[q] = 1; }; // first the outer half, then what stays
    const hubs = St.props.map((fr) => (fr.length ? fr[0] : -1)).filter((j) => j >= 0), hub = hubs.filter((j) => Math.abs(sg * 1000 * P[4 * j] - D) < 1 && ((St.fmJ[j] >> g) & 1) === 1); // the new hull's engine: the sticks that hold its prop, and the paper on them. The spider builds all of it, so no part of the center body's own engine rides there
    const L = [], ofHub = (q) => ends(St, q).some((j) => hub.indexOf(j) >= 0); for (let p = 0; p < m; p++) if (small(p)) L.push([X(p), p]); for (const [x, p] of L) if (x > EPS) { const q = next(p); if (q >= 0 && has(q, g) && back[q] < 0 && !ofHub(q)) put(p, q, true); }
    for (const [x, p] of L) if (x <= HALF && like[p] < 0 && has(p, g) && back[p] < 0) put(p, p, false);
    const cls = new Uint8Array(m); // the new parts
    for (let q = 0; q < m; q++) { if (!has(q, g) || back[q] >= 0) continue; const l = ends(St, q), x = l.map((j) => sg * 1000 * P[4 * j]), mid = x.reduce((u, v) => u + v, 0) / x.length; if (mid < -HALF || mid > D + 2 * HALF || (mid < HALF && FBF.grown.cabin(St, q))) { cls[q] = SEAT; continue; }
      const tail = (q < nS ? St.part[q] === 'tail' || St.part[q] === 'spar' : true) && l.every((j) => 1000 * (P[4 * j + 1] + St.cg[1]) < -300) && x.some((v) => v > HALF + 1 && v < D - HALF - 1); cls[q] = tail ? TAIL : INNER; }
    for (let q = 0; q < nS; q++) if (cls[q] === INNER && ofHub(q)) cls[q] = ENGINE;
    for (let q = nS; q < m; q++) if (cls[q] === INNER) { let e1 = ofHub(q), t1 = false; for (let e = 0; e < 4; e++) { const k = St.sq[8 * (q - nS) + 4 + e]; if (k < nS && cls[k] === ENGINE) e1 = true; if (k < nS && cls[k] === TAIL) t1 = true; } if (e1) cls[q] = ENGINE; else if (t1) cls[q] = TAIL; }
    const stay = new Uint8Array(m); for (const [x, p] of L) if (like[p] < 0 && (x < -HALF || (x <= EPS && FBF.grown.cabin(St, p)))) stay[p] = 1; // stay: a part of the small plane alone that a slide leaves where it is
    const zone = new Uint8Array(m); for (const [x, p] of L) if (p < nS && St.part[p] !== 'crew' && St.part[p] !== 'gear') { const l = ends(St, p); if (Math.abs(x) <= HALF && l.every((j) => Math.abs(1000 * P[4 * j]) <= HALF)) zone[p] = 1; else if (l.some((j) => Math.abs(1000 * P[4 * j]) < 1) && l.every((j) => Math.abs(1000 * P[4 * j]) < 49)) zone[p] = 1; } // zone: the sticks of the center body, its pylon and the first bay of wing and tail beside it: there the new body goes in
    return (all[a] = { a: a, E: E, sg: sg, D: D, s: s, g: g, J: J, like: like, back: back, rides: rides, stay: stay, cls: cls, zone: zone, next: next, hubs: hubs }); }
  return { of: of, ends: ends, HALF: HALF, INNER: INNER, ENGINE: ENGINE, TAIL: TAIL, SEAT: SEAT };
})();
