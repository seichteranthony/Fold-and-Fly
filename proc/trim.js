// The auto trim (build 161; spec 9.4). Tony, 2026-12-15: "the trim accounts off-balance configuration so the plane remains mostly stable as it goes". 2026-12-13: "The auto trims are meant to
// 95% cover the deflections of things like hamster traversal weight, damage trim, and engine management but leave a taste so the planes activities matter and the player needs to help correct
// large losses". As build 138 shipped: "keeping trim compensated best and soonest it can be". At build 78: every trim must compute "from the forces of the continuously changing plane as it
// flies, so nothing ever needs retuning".
// It finds the trim of the plane as it stands (proc/stands.js: its joints, its mass, its balance point, its marks) on the rigid lattice (proc/lattice.js's aero, as proc/air.js's rigid trim):
// the strips' angles at which that plane flies straight, with level wings, on its props' pull. At one attack, six numbers balance the three forces and the three moments about the balance
// point: the speed, the slip, the pitch, and three strip angles (the wing's two sides against each other, the tail's, the fins').
// The attack (build 216; Tony, 2026-12-22, 21:04: "It's meant to hold enough thrust/speed for stable level flight. Higher trends us up. Lower trends us down.  It should work together with the auto trim, not against."): the trim holds one attack whatever the
// engines pull, so more thrust climbs and less thrust sinks, at about the same speed. (Builds 163 to 215 looked for the attack at which the plane flew level on its pull, so more thrust made it faster, and it did not climb.) The attack is the front
// side's edge, a little under the attack of the plane's flattest path (LIFT: where a degree more attack still lifts the path by 0.3 degrees, so a pull on
// the tail still lifts the plane, and the attack does not jump about as parts come and go). Over the design's attack it goes only as far as each surface keeps FREE of its travel, so
// a lopsided plane, which needs its strips and the speed that gives them power, stays near the design's attack. The design's attack is the whole design's own in its level flight with flat strips (ref): the search's start. On the
// pull that holds the whole design level, the whole plane's trim is every strip flat (spec 9.4, build 135), and no plane needs a tune of its own.
// (Builds 161 and 162 held the design's attack at every size. That kept a small plane fast, 4.5 m/s with a sink of 0.30 m/s where its front side's edge has 3.8 m/s and 0.06 m/s, and it
// took from a short hull what a short hull gives: a balance point farther back, and with it a wing at a larger angle. Spec 9.1 and 9.4.)
// The keeper (proc/keeper.js) takes COVER of those angles as each surface's angle with no finger on it, and moves the strips there at the flaps' rate. A finger's pull adds to it.
// In flight the angles reach the steps as inputs of kind 9 in the log (proc/inputs.js), so a replay takes them at the same steps: the page asks for a solve after each read of the structure
// (proc/main.js's readDone), the solve runs in slices (work: one call of the lattice's air a slice), and its angles join the log at the next step. Home's plane has its trim from the plant,
// and a cruise starts at that trim's own flight (start).
// The trim is a balance of the standing forces on the rigid plane. It does not bring a bank back: the plane's own roll does that, slowly, and the player.
// What build 161's flights on the CPU step found (tools/fly_trim.js, tools/strip_posed.js): the live air on a plane posed with bent strips agrees with this lattice to a part in a
// thousand, but the live wing twists under its strips' load, so the strips turn the live plane with about 6 parts in 10 of the rigid power. A plane whose left wing ends two bays short
// spirals at 56 degrees of bank with flat strips, and flies a steady turn at 29 degrees with this trim. To hold wings level the trim must also read the flight (spec 9.4: Tony's call).
// Build 162 (Tony's call A): the keeper's lean reads the bank and takes up what this balance leaves (proc/keeper.js), and the one hull's spars are tied to its keel (proc/grow.js),
// which gives the strips more of their rigid power. With both, that plane holds its wings within 3 degrees and comes level in 5 s.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.trim = (function () {
  'use strict';
  const PHYS = FBF.PHYS, FL = FBF.FLAP, D2R = Math.PI / 180;
  const COVER = 0.95; // the share of the trim's angles that the strips take (Tony's "95% cover ... but leave a taste")
  const ARM = 0.1;    // m: a moment counts as its force at this arm in the balance (proc/air.js's trim)
  const EPS = 3.5e-4; // rad (0.02 degrees): a new trim within this of the trim that acts sends no input
  const DEPS = 0.002; // build 167: nor a props' differential within this of the one that acts (0.2% of a prop's pull)
  const LEPS = 0.005; // build 216: nor a level flight's thrust within this share of the one that acts
  const TOL = 1e-9, ITS = 14, H = 1e-5; // the balance's residual at its end (of the weight), the most rounds, and the step of a slope
  const GOOD = 1e-4;  // of the weight: a solve that leaves more than this found no balance (a plane that no strips can hold), and its angles do not act
  const LEVELTOL = 0.001; // rad: a path this near to level counts as level for a cruise's start (level)
  const LIFT = FBF.air.LIFT; // rad a rad: the plane's front side is where a degree more attack lifts its path by this much of a degree at the least. The trim keeps the plane there, so a pull on the tail still lifts it; the front side's edge lies a degree or two under the attack of the flattest path. Claude's number (build 163; build 209: it stands in proc/air.js, whose design flight lies at that edge too)
  const STOL = 0.002; // rad a rad: a path's slope with the attack this near to LIFT is at the front side's edge (the attack within a hundredth of a degree of it)
  const STEP = 2 * D2R, OUTS = 20, REACH = 0.1 * D2R, UTOL = 0.005; // the search's longest step in the attack, its most attacks, and how near it comes to the end of the strips' travel (in the attack, and in the travel's share)
  const FREE = 0.5;   // the share of each surface's travel that the trim keeps free when it takes the attack over the design's: for the lean, for a finger, and for what the live wing's twist takes of the strips' power (build 161). Claude's number
  const KEEP = 0.25, SIZE = [1, 0.1, 0.1, 0.1, 0.1, 0.1]; // build 224 (Claude's numbers): a round along old slopes counts when it leaves this share of the balance's rest at the most; and the size of each of the balance's six numbers (m/s, rad), for the slopes' correction
  const ZERO = [0, 0, 0];
  const WARM = { a: 0.5 * D2R, at: 0.15 * D2R, V: 0.03, u: 2 * D2R, air: 0.02, stay: 0.012, rough: 0.06, tol: 0.99e-4, near: 0.0075, slow: 0.025, dV: 0.01, du: 5e-3, light: 12, n: 24, M: 0.02, c: 0.002, pull: 0.3, thr: 0.01 }; // build 380 (Claude's numbers): when a solve in flight may use what the last one has
  // a, V, u: how far the flight may be from the one at which the slopes were taken (the attack, the speed's share, a strip's angle in rad), and at: the attack, where the path's own slope comes from them (its change with the attack is half in theirs). air: the share of a surface's paper that may differ since then (apart) while the search for the attack uses them, and rough: while the attack stays
  // tol: what a round of the search leaves of the balance (of the weight). dV, du: a step this small (the speed's share, a strip in rad) is taken along the slopes with no call to look at it: the next solve sees what it left. near: a path's slope this near to LIFT ends the search, and the last bit of the attack goes along the slope
  // The attack stays from one solve to the next while the plane is nearly the one of the last search: stay (its paper), M (its mass's share), c (its balance point, m), pull (of the pull that holds it level) or thr (with feathers: the throttle's share), and n solves at the most. light: the most solves in a row with no call at all, since a new stick's own drag waits for the next call
  // slow: the share of the paper and of the speed for how the plane turns
  function apart(Tr, p, q) { // build 380: how far two planes are apart for the air: of each surface of the lattice (a wing's half, the tail, a fin) the share of its paper that differs, the largest. p, q: each panel's paper (stands)
    const P = Tr.Air.L.model.panels, A = Tr.dif || (Tr.dif = new Float64Array(2 * Tr.Air.L.model.surfaces.length)); A.fill(0); for (let k = 0; k < P.length; k++) { const s = 2 * P[k].surf, c = P[k].area; A[s] += c * Math.abs(p[k] - q[k]); A[s + 1] += c * Math.max(p[k], q[k]); }
    let m = 0; for (let s = 0; s < A.length; s += 2) if (A[s] > 0) m = Math.max(m, A[s] / A[s + 1]); return m; }
  function sees(Tr, sx) { // build 380: what the air sees of a plane: each panel's square as its mark has it and what it is made of, or -1 where one of its corners is not there; and last how many of the squares wear feathers
    const St = Tr.St, L = Tr.Air.L, N = Tr.N, k = new Int32Array(2 * N + 1), v = sx.vane, on = sx.on; let w = 0;
    for (let i = 0; i < N; i++) { const h = i * 4, H4 = L.host, q = L.sq[i]; k[i] = on[H4[h]] && on[H4[h + 1]] && on[H4[h + 2]] && on[H4[h + 3]] ? (sx.mrk ? sx.mrk[St.nS + q] & 0x7fffffff : 0) : -1; if (v) k[N + i] = v[q] >>> 12; }
    if (v) for (let q = 0; q < St.nQ; q++) if (FBF.air.feather(v, q) && (sx.mrk[St.nS + q] & 15) !== 15) w++; k[2 * N] = w; return k; }
  function make(St, Air) { // Tr. tipOf: for each joint, the spar whose tip it is, or -1; strip: the panels with such a joint (a flap's strip); fio: the lattice's frame for a call (each panel's
    // normal: the design's own, or a strip's with its flap bent); aref: the design's flight at each pull (ref); job: the solve that runs; want: 1 when the plane changed since the last
    // solve began; sent: the angles that act (the last sent, or home's); a: the attack of the last solve in flight, or home's (the next search's start), else NaN; pull: its pull; last: the newest
    // solve's result; n, ms: the solves in flight and their time
    const L = Air.L, N = L.N, fl = St.flap, tipOf = new Int32Array(St.n).fill(-1), strip = [], nrm = L.model.panels.map((p) => p.n);
    for (let f = 0; f < fl.n; f++) tipOf[fl.tip[f]] = f;
    for (let k = 0; k < N; k++) { let any = false; for (let e = 0; e < 4; e++) if (tipOf[L.host[k * 4 + e]] >= 0) any = true; if (any) { strip.push(k); nrm[k] = [0, 0, 0]; } }
    const own = new Uint8Array(N); for (const k of strip) own[k] = 1; // own: 1 for a strip's panel, whose normal here is its own
    const Tr = { St: St, Air: Air, N: N, tipOf: tipOf, strip: strip, own: own, on: L.model.panels, flat: strip.map(() => [0, 0, 0]), bent: strip.map(() => [0, 0, 0]), fio: { N: nrm, V: null, pf: new Float64Array(3 * N) }, Q: new Float64Array(12), ang: new Float64Array(5), vb: [0, 0, 0], aref: null, job: null, q: null, want: false, must: false, mk: null, parts: -1, next: 0, sent: new Float64Array(NUM), a: NaN, pull: NaN, still: 0, last: null, n: 0, ms: 0, t0: 0, from: 0, lag: 0, sum: 0, slice: 0, tail: 0, skips: 0, keep: null };
    Tr.ang.fill(0); corners(Tr, Tr.ang, Tr.flat); // each strip panel's normal from its square's corners with flat strips: bend turns the design's normal by the change from it
    bend(Tr, Tr.ang);
    return Tr;
  }
  function corners(Tr, a, out) { // each strip panel's normal from its square's four joints, with each spar's tip turned about its root by its angle (proc/frame.js's flaps: a[0..3] the
    // wing's left half, its right half, the tail, the fins, in rad; a[4], build 205, the split between the wing's halves: FBF.FLAP.angle), as the step turns the spar's rest direction
    const St = Tr.St, L = Tr.Air.L, P = St.pos, fl = St.flap, Q = Tr.Q;
    for (let t = 0; t < Tr.strip.length; t++) {
      const k = Tr.strip[t];
      for (let e = 0; e < 4; e++) {
        const j = L.host[k * 4 + e], f = Tr.tipOf[j]; let x = P[j * 4], y = P[j * 4 + 1], z = P[j * 4 + 2];
        if (f >= 0) {
          const an = FL.angle(a, fl.g[f], fl.rib[f], a[4]), r = fl.root[f], ax = fl.axis[f], dx = x - P[r * 4], dy = y - P[r * 4 + 1], dz = z - P[r * 4 + 2], c = Math.cos(an), s = Math.sin(an);
          const along = ax[0] * dx + ax[1] * dy + ax[2] * dz, cx = ax[1] * dz - ax[2] * dy, cy = ax[2] * dx - ax[0] * dz, cz = ax[0] * dy - ax[1] * dx;
          x = P[r * 4] + dx * c + cx * s + ax[0] * along * (1 - c); y = P[r * 4 + 1] + dy * c + cy * s + ax[1] * along * (1 - c); z = P[r * 4 + 2] + dz * c + cz * s + ax[2] * along * (1 - c);
        }
        Q[e * 3] = x; Q[e * 3 + 1] = y; Q[e * 3 + 2] = z;
      }
      const ux = Q[6] - Q[0], uy = Q[7] - Q[1], uz = Q[8] - Q[2], vx = Q[9] - Q[3], vy = Q[10] - Q[4], vz = Q[11] - Q[5]; // the square's diagonals, corner 0 to 2 and 1 to 3
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const d = L.side[k] / Math.hypot(nx, ny, nz);
      out[t][0] = nx * d; out[t][1] = ny * d; out[t][2] = nz * d;
    }
  }
  function bend(Tr, a, S) { // the lattice's frame with the strips at the angles a, on the panels S of the plane as it stands (proc/air.js's view; none: the design's. Build 341: a wing's feathers are arched, so its panels' own normals differ): a strip panel's normal is the design's, turned as its square's own normal turned from flat
    const P = S || Tr.Air.L.model.panels, Nn = Tr.fio.N; corners(Tr, a, Tr.bent); if (Tr.on !== P) { Tr.on = P; for (let k = 0; k < Tr.N; k++) if (!Tr.own[k]) Nn[k] = P[k].n; }
    for (let t = 0; t < Tr.strip.length; t++) {
      const k = Tr.strip[t], n0 = P[k].n, f = Tr.flat[t], b = Tr.bent[t], o = Nn[k];
      let x = n0[0] + b[0] - f[0], y = n0[1] + b[1] - f[1], z = n0[2] + b[2] - f[2]; const d = 1 / Math.hypot(x, y, z); // (the square's own normal and the panel's lie within a degree of each other, so the sum is the turn: the live air's moments on a plane posed with bent strips agree with this to a part in a thousand)
      o[0] = x * d; o[1] = y * d; o[2] = z * d;
    }
  }
  function ref(Tr) { // the whole design's level flight with flat strips (proc/air.js's level): the design's attack, where a solve's search starts and over which the strips' free travel
    // counts. Build 164: one flight for the design, since a prop's pull now changes with its lever and its band (builds 161 to 163: the design's flight at the solve's own pull)
    if (!Tr.aref) Tr.aref = FBF.air.design(Tr.Air, Tr.St); // (a design with no prop: its glide. Build 169: the design at its last level, proc/air.js's design)
    return Tr.aref;
  }
  function solve6(J, r, d) { // the step d that brings J d = -r nearest (6 by 6, by its normal form with a small weight on each number's own size, so a number that moves nothing stays)
    const A = new Float64Array(36), b = new Float64Array(6);
    for (let i = 0; i < 6; i++) { for (let j = 0; j < 6; j++) { let s = 0; for (let k = 0; k < 6; k++) s += J[k * 6 + i] * J[k * 6 + j]; A[i * 6 + j] = s; } let s = 0; for (let k = 0; k < 6; k++) s += J[k * 6 + i] * r[k]; b[i] = -s; }
    for (let i = 0; i < 6; i++) A[i * 6 + i] = A[i * 6 + i] * (1 + 1e-9) + 1e-12;
    for (let c = 0; c < 6; c++) { // Gauss with a pivot
      let p = c; for (let i = c + 1; i < 6; i++) if (Math.abs(A[i * 6 + c]) > Math.abs(A[p * 6 + c])) p = i;
      if (p !== c) { for (let j = 0; j < 6; j++) { const t = A[c * 6 + j]; A[c * 6 + j] = A[p * 6 + j]; A[p * 6 + j] = t; } const t = b[c]; b[c] = b[p]; b[p] = t; }
      const q = A[c * 6 + c]; for (let i = c + 1; i < 6; i++) { const f = A[i * 6 + c] / q; if (f === 0) continue; for (let j = c; j < 6; j++) A[i * 6 + j] -= f * A[c * 6 + j]; b[i] -= f * b[c]; }
    }
    for (let i = 5; i >= 0; i--) { let s = b[i]; for (let j = i + 1; j < 6; j++) s -= A[i * 6 + j] * d[j]; d[i] = s / A[i * 6 + i]; }
  }
  function less(St, sx) { let m = 0; for (let s = 0; s < St.nQ; s++) if ((sx.mrk[St.nS + s] & 15) !== 15 && FBF.loot.kindOf(sx.vane[s]) > 0) m += 4 * St.mshare[St.nS + 2 * s] * (1 - FBF.loot.weightOf(sx.vane[s])); return m; } // build 358: how much lighter (kg) its feathers make a plane: the paper in their place is a quarter at each of a square's corners (proc/frame.js's masses)
  function* job(Tr, sx, pull, a0, q0, Vn) { // the solve for the plane sx ({ on, c, M, mrk }: proc/stands.js's Sx, or proc/grown.js's image with on) at a pull on each prop. It yields after each call
    // of the lattice's air. a0: the attack where its search starts (the last solve's in flight), else the design's. Returns d (the four surfaces' angles for the keeper, rad: COVER of the
    // trim's, within the flaps' limit), raw (the trim's own), and the flight there: V, beta (the slip), th (the pitch), a (the attack), gam (the path's angle, th - a), use (the largest
    // strip angle against the free travel), end (how the search ended: level, edge, reach, rounds, or no balance), rn (what is left of the balance, of the weight), ok (it found a balance), its (the balances' rounds), outs (the attacks), calls
    const St = Tr.St, Air = Tr.Air, P = St.pos, W = sx.M * PHYS.g, cg = [sx.c[0], sx.c[1], sx.c[2]], R = ref(Tr);
    const seen = sees(Tr, sx), worn = seen[2 * Tr.N] > 0, hung = St.hung ? Array.from(St.hung) : []; let vw = null, m = null, stands = null; // stands: each panel's paper
    function* look() { const keep = Tr.keep || (Tr.keep = { panels: null, want: new Uint8Array(Tr.N), form: FBF.lattice.form(Air.L.model, Air.inv64) }); vw = FBF.air.view(Air, St, sx.on, sx.mrk, sx.vane, keep); m = vw.model; Tr.on = null; /* (build 380: the panels' objects are the last solve's, with this plane's numbers) */ yield; m.lc = yield* FBF.lattice.follow(keep.form, keep.want); if (vw.paper) vw.paper.lc = m.lc; stands = Float64Array.from(m.panels, (p) => p.fill); } // the plane's lattice, for calls of its air. Build 380: only when a solve needs one
    const pl = St.places || (St.places = FBF.grown.places(St)), pa = FBF.grown.props(St, sx.on, sx.mrk), pj = pa.filter((j) => !(((sx.still || 0) >> pl.of[St.propOf[j]]) & 1)); // build 166: the props that pull, by the read's marks (a prop pulls once its band spar is built). Build 215: but not one that is off (sx.still: the places of those, as bits), so the trim flies the plane straight on the others
    const ang = Tr.ang, vb = Tr.vb, lim = 1.5 * FL.limit * D2R, sp = FBF.grown.split(St, sx.on); ang[4] = sp; // (sp, build 205: the split between the halves of the wing that stands)
    let calls = 0, its = 0, held = false, ca = 1, sa = 0, x0 = q0 && q0.x ? q0.x : null, bow = q0 && q0.bow < 0 ? q0.bow : NaN, base0 = null; // base0 (build 380): where J's slopes were last taken anew. held (build 224): J holds the slopes of a balance near x. x0, bow: from the last solve in flight (q0): its balance, and how fast the path's slope fell with the attack there (rad a rad, a rad)
     // ca, sa: the attack of the balance that ev takes
    const px = pj.map((j) => St.propX[St.propOf[j]]); let plo = Infinity, phi = -Infinity; for (const j of pa) { const v = St.propX[St.propOf[j]]; plo = Math.min(plo, v); phi = Math.max(phi, v); } // build 167: each pulling joint's prop place, and the span of the props that pull (build 215: with those that are off, as the step's share has it)
    const multi = px.some((v) => Math.abs(v - px[0]) > 1e-6), free = (1 - FREE) * FL.limit * D2R / COVER; // build 168: the yaw's number (x[5]) on a plane whose props pull at two places or more: the fins to the end of their free travel (free), and past it the props' differential (proc/grown.js's share), d = -(|x[5]| - free) / free with the sign that turns the nose the same way (fins toward -x turn the nose left, d < 0 lowers the left props, which turns it left too). One number, so the engines take only what passes the fins' free travel, and the fins come back when less will do
    const finsOf = (u) => multi ? Math.max(-free, Math.min(free, u)) : u, difOf = (u) => multi && Math.abs(u) > free ? -Math.sign(u) * (Math.abs(u) - free) / free : 0;
    const ev = (x, r) => { // the balance at x: the speed, the bank, the pitch, and the three strip angles. Build 166: the plane flies with no slip, and its bank is the balance's second
      // number (builds 161 to 165: level wings, and the slip). A lopsided plane has its props' pull and its drag off its balance point's line, so its fins must push sideways to hold its
      // nose straight. With level wings only a slip could take that push up, and the sticks and the small fins give so little side force that the slip went past any flight. A bank of a
      // few degrees does it with the plane's own weight: the lift leans against the fins' push (a plane with one engine out flies so)
      ang[0] = x[3]; ang[1] = -x[3]; ang[2] = x[4]; ang[3] = finsOf(x[5]); bend(Tr, ang, m.panels);
      const V = x[0]; vb[0] = 0; vb[1] = V * ca; vb[2] = -V * sa;
      now = FBF.lattice.aero(m, vb, ZERO, ZERO, null, null, Tr.fio); calls++; return bal(now, x, r);
    };
    let now = null, base = null; // build 224: the air's last call, and the one at the balance x
    let gives = (V) => 1; const bal = (q, x, r) => { const F = q.F, M = q.M; // the air's push q with the props' pull and the weight, at x
      let Fy = F[1], Mx = M[0] - (cg[1] * F[2] - cg[2] * F[1]), Mz = M[2] - (cg[0] * F[1] - cg[1] * F[0]); const My = M[1] - (cg[2] * F[0] - cg[0] * F[2]);
      const dd = difOf(x[5]); for (let t = 0; t < pj.length; t++) { const j = pj[t], pt = pull * gives(x[0]) * FBF.grown.share(px[t], plo, phi, dd); Fy += pt; Mx -= (P[j * 4 + 2] - cg[2]) * pt; Mz += (P[j * 4] - cg[0]) * pt; } // each prop pulls along the nose at its joint, its share of the pull (build 167)
      const cth = Math.cos(x[2]); r[0] = (F[0] + W * cth * Math.sin(x[1])) / W; r[1] = (Fy - W * Math.sin(x[2])) / W; r[2] = (F[2] - W * cth * Math.cos(x[1])) / W; r[3] = Mx / (W * ARM); r[4] = My / (W * ARM); r[5] = Mz / (W * ARM); // the weight in the plane's own axes (x to the right wing, y to the nose, z up) at the pitch x[2] and the bank x[1] (the right wing down: the weight pulls toward +x)
      return Math.sqrt(r[0] * r[0] + r[1] * r[1] + r[2] * r[2] + r[3] * r[3] + r[4] * r[4] + r[5] * r[5]);
    };
    const live = !!(q0 && q0.x), tol = live ? WARM.tol : TOL, x = new Array(6), r = new Float64Array(6), r2 = new Float64Array(6), J = new Float64Array(36), d = new Float64Array(6), e6 = new Float64Array(6), y = new Array(6);
    const ok = (v) => v[0] > 0.5 && Math.abs(v[1]) < 0.6 && Math.abs(v[2]) < 1.2 && Math.abs(v[3]) <= lim && Math.abs(v[4]) <= lim && Math.abs(v[5]) <= (multi ? 2 * free : lim); // a flight, and strips in reach (build 167: the props' differential within -1 to 1) (half again the flaps' limit, so a trim past the limit still shows its way)
    function* slopes() { base0 = { a: Math.atan2(sa, ca), V: x[0], u: [x[3], x[4], x[5]], stands: stands }; for (let k = 0; k < 6; k++) { const hk = k === 5 && multi && x[5] < 0 ? -H : H; for (let i = 0; i < 6; i++) y[i] = x[i]; y[k] += hk; if (k === 1 || k === 2 || (k === 5 && multi && Math.abs(x[5]) > free)) bal(base, y, r2); else { ev(y, r2); yield; } for (let i = 0; i < 6; i++) J[i * 6 + k] = (r2[i] - r[i]) / hk; } } // J: how the balance at x (r) changes with each of x's numbers. (build 168: the yaw's slope from the side away from 0, so past the fins' free travel it is the engines'. Build 224: the bank, the pitch and the engines' share do not change the air's push, so their slopes take no call)
    const learn = () => { let dd = 0; for (let i = 0; i < 6; i++) dd += d[i] * d[i] / (SIZE[i] * SIZE[i]); if (dd > 0) for (let i = 0; i < 6; i++) { let e = r2[i] - r[i]; for (let k = 0; k < 6; k++) e -= J[i * 6 + k] * d[k]; for (let k = 0; k < 6; k++) J[i * 6 + k] += e * d[k] / (SIZE[k] * SIZE[k] * dd); } }; // the slopes take what the step d did, from r to r2 (Broyden's rule, each number on its own size)
    function* at(a) { // the balance at the attack a, from x (in place; r holds what is left at x): six numbers for the three forces and the three moments. Returns the size of what is left
      // Build 224: a round goes along the slopes that J holds from the balance before (held), and corrects them by what the step did (Broyden's rule, each number on its own size). It asks for new slopes, four calls, only when such a round leaves more than KEEP of what was left. Up to build 223 each round
      // took new slopes: a solve took about 110 calls, and the phone makes one a refresh. So a trim acted 1 to 2 s after its read, and a plane that grew its long wing fell 13.8 m on its old trims (Tony's log of build 223)
      ca = Math.cos(a); sa = Math.sin(a);
      let nr = ev(x, r), it = 0; base = now; yield;
      for (; it < ITS && nr > tol; it++) {
        if (held) {
          solve6(J, r, d); for (let i = 0; i < 6; i++) y[i] = x[i] + d[i]; let n2 = Infinity; if (ok(y)) { n2 = ev(y, r2); yield; }
          if (n2 < KEEP * nr) { learn(); for (let i = 0; i < 6; i++) { x[i] = y[i]; r[i] = r2[i]; } nr = n2; base = now; continue; }
        }
        yield* slopes(); held = true;
        solve6(J, r, d);
        let al = 1, moved = false;
        for (; al > 1 / 128; al *= 0.5) { for (let i = 0; i < 6; i++) y[i] = x[i] + al * d[i]; if (!ok(y)) continue; const n2 = ev(y, r2); yield; if (n2 < nr) { for (let i = 0; i < 6; i++) { x[i] = y[i]; r[i] = r2[i]; } nr = n2; base = now; moved = true; break; } }
        if (!moved) break;
      }
      its += it; return nr;
    }
    const fits = (a) => base0 !== null && Math.abs(a - base0.a) < WARM.at && Math.abs(x[0] / base0.V - 1) < WARM.V && Math.max(Math.abs(x[3] - base0.u[0]), Math.abs(x[4] - base0.u[1]), Math.abs(x[5] - base0.u[2])) < WARM.u && apart(Tr, stands, base0.stands) <= WARM.air; // build 380: J's slopes, taken at base0 and corrected since then, still serve: a flight near that one, and nearly the same plane
    if (q0 && q0.J && q0.multi === multi && q0.x) { J.set(q0.J); base0 = q0.base0; held = true; } // (build 380: and they go from one solve to the next. Up to build 379 each solve took them anew, four calls at the least, and four more for the turn below)
    function* turn(a) { // at the balance x of the attack a: how the path's angle changes with the attack, d(th - a)/da. The balance holds along the attack, so J dx = -(the balance's own
      // change with the attack): d takes dx/da, each number's change with the attack (the next attack's start)
      if (!(live && held && fits(a))) { yield* slopes(); held = true; } // (a solve with no last one takes them anew at each attack, as before)
      ca = Math.cos(a + H); sa = Math.sin(a + H); ev(x, r2); yield; ca = Math.cos(a); sa = Math.sin(a);
      for (let i = 0; i < 6; i++) r2[i] = (r2[i] - r[i]) / H;
      solve6(J, r2, d);
      return d[2] - 1;
    }
    function* cold(a) { // a balance's start at the attack a (build 172): level wings, flat strips, the design's path, and the speed at which the air with flat strips lifts the weight there
      // (the air's lift goes with the speed squared, so one call at the design's speed gives it). Builds 161 to 171 took the design's speed scaled by the weight alone, as if the plane had
      // the design's whole wing. For a small part of a plane of hulls that start was far too slow (build 171's plane at ring 6, 62.8 g: 1.90 m/s, where 3.2 m/s holds its weight). From
      // there the first step asked the fins for 28 degrees, the next step left the strips' reach, and the search found no balance where one stood (spec 16: 22 of 96 reads in a growth
      // flight). At an attack where the air does not lift the plane the start keeps the design's speed: no speed holds the weight there
      x[0] = R.V; x[1] = 0; x[2] = a + R.gam; x[3] = 0; x[4] = 0; x[5] = 0; ca = Math.cos(a); sa = Math.sin(a);
      ev(x, r); yield;
      const lift = r[2] + Math.cos(x[2]); // the air's force along the plane's z at the design's speed, of the weight (ev's r[2] less the weight's part, with level wings)
      if (lift > 0) x[0] = R.V * Math.sqrt(Math.cos(x[2]) / lift);
    }
    // The search for the attack (build 163; build 216: for the front side's edge alone). g is the path's angle (th - a) and s its slope with the attack (rad a rad). The plane's front side is where s is LIFT at the least: a
    // degree more attack lifts the path by that much of a degree, so a pull on the tail still lifts the plane. The attack that is sought is the front side's edge (s is LIFT: a little under the attack of the flattest path, where s is
    // none; near that top the attack would jump about with each part that the plane gains or loses). Over the design's attack the search goes only as far as each surface
    // keeps FREE of its travel (u, the largest strip angle against that, is 1 at the most): a lopsided plane needs its strips, and speed is their power.
    // lo: the highest attack found under the one that is sought; hi: the lowest found over it (1: it is past the front side's edge; 2: its strips are past their free travel; 3: no balance, the strips are out of reach).
    // Each next attack: the slope's own line through the last two balances toward the edge; u's line between lo and hi toward the free travel's end; the middle of lo and hi when a step leaves them. No step is longer than
    // STEP. The answer is the search's last balance, or, when the search ends at its most attacks, the balance nearest the edge of those on the front side within the free travel.
    const use = () => Math.max(Math.abs(x[3]) / free, Math.abs(x[4]) / free, Math.abs(finsOf(x[5])) / free, Math.abs(difOf(x[5])) / (1 - FREE)); // (build 167: the props' differential keeps FREE of its range too)
    const pulls = (dif) => { let t = 0; for (const v of px) t += pull * gives(x[0]) * FBF.grown.share(v, plo, phi, dif); return t; }, holds = (a, dif) => { const sum = pulls(dif), g = x[2] - a, dl = (sum * Math.cos(a) - W * Math.sin(g)) / (W * Math.cos(g) - sum * Math.sin(a)); return W * dl / (Math.cos(a) + dl * Math.sin(a)); }; // build 216: the thrust in all (N) that holds the plane level at the attack a of the balance x: from its drag over its lift there (dl)
    // Build 341: a plane that wears feathers has less drag than with paper, and at the front side's edge it would only fly slower. Tony wants it "faster", on the "same engine". So it flies at the lower attack at which the same throttle takes it along the same path as with paper: what the feathers save is speed. paper: the level flight with
    // paper in their place (proc/air.js's edge: its speed V, its thrust). Build 358 ("Like 50% for golden eagle."): the same throttle is the same power, so at V over paper.V times the speed it pulls that much less (builds 341 to 357: what a prop with fixed blades pulls there, which is none at 1.7 times the speed; the blades' pitch goes with the plane now: gear, below). So at a pull P the feathers' plane is on
    // the paper plane's path when the drag that it saves is the pull that its speed costs it, P (V / paper.V - 1). In level flight, and with less thrust (a glide stays fast), P is its own drag, so it flies level on the paper plane's power. more: the two sides' share, over 1 when it is too fast
    // Build 343: the line ends where this plane's own props end (Tr.V0; none given: props that are matched to the paper plane's speed), and the pull is that of the speed at which it was read (Vn): at another speed the same throttle gives another pull (gives). Build 341 took the pull as it was, whatever the attack: a plane that rolled fast on the road with the throttle up read a
    // small pull, so the trim held it at the fast attack of level flight, and it left the ground late and did not climb. And its line ended at 1.7 times the speed of the paper plane as it stood, so a start plane, which is faster than what its props are matched to, went faster than they could pull it
    // Build 380: which of the last solve's numbers still serve (WARM). calm: its engines pull. bare: the air sees the same plane, so its last call of the air serves too, with another weight, balance point or pull
    const calm = live && held && !!q0.from && q0.pulls === pj.length && (sx.still || 0) === q0.off && !(Math.abs(a0 - q0.a) > 1e-12), far = (k) => Math.abs(sx.M / k.M - 1) > WARM.M || Math.hypot(cg[0] - k.c[0], cg[1] - k.c[1], cg[2] - k.c[2]) > WARM.c;
    let bare = calm && alike(q0.seen, seen) && alike(q0.hung, hung) && q0.light < WARM.light; if (bare) stands = q0.stands; else yield* look();
    let paperAt = null; if (worn) { const Mp = sx.M + less(St, sx), k = calm ? q0.paperAt : null; paperAt = k && Math.abs(Mp / k.M - 1) < 2 * WARM.M && Math.hypot(cg[0] - k.c[0], cg[1] - k.c[1], cg[2] - k.c[2]) < WARM.c && apart(Tr, stands, k.stands) <= WARM.stay ? k : null; if (!paperAt) { if (m === null) yield* look(); const e = yield* FBF.air.edge(Air, St, Object.assign({}, sx, { M: Mp }), vw.paper, k && apart(Tr, stands, k.stands) <= WARM.rough ? k.way : null); Tr.on = null; paperAt = { V: e.V, pull: e.pull, a: e.a, way: e.way, M: Mp, c: cg, stands: stands }; } }
    const kp = paperAt ? (sx.M + less(St, sx)) / paperAt.M : 1, paper = paperAt ? { V: paperAt.V * Math.sqrt(kp), pull: paperAt.pull * kp, a: paperAt.a } : null /* (its lift and its drag both grow with the speed squared, so a little more weight only flies faster) */, V0 = paper ? Math.max(Tr.V0 || paper.V / FBF.motor.X, 1.05 * paper.V) : 0, line = (V) => Math.max(0.05 * (V0 - (paper ? paper.V : 0)), V0 - V), lies = (a) => x[0] / Math.sqrt(Math.cos(x[2] - a)), more = (a) => { const dif = difOf(x[5]), T = holds(a, dif); return (T + Math.max(T, pulls(dif)) * (lies(a) / paper.V - 1)) / paper.pull; }; // lies: the speed of level flight at the attack a
    const reads = paper !== null && Number.isFinite(Vn); if (reads) { const ln = line(Vn); gives = (V) => line(V) / ln; }
    let best = null, end = 'no balance', nr = 0, from = null, light = 0, sought = null; const thr = reads ? pull / line(Vn) : 0, small = (q) => Math.abs(q[0]) <= WARM.dV * x[0] && Math.abs(q[3]) <= WARM.du && Math.abs(q[4]) <= WARM.du && Math.abs(q[5]) <= WARM.du;
    // Build 380: the short way. The spider sends some five parts a second, and each asked for a whole search: some 24 calls of the air, now 7. But a part changes the balance by a thousandth of the weight, and the attack that the search looks for by nearly nothing. So while the plane is nearly the one of the last search, the attack
    // stays, and one step along the slopes brings the balance back: from the last call's own air when the air sees the same plane (a stick, another pull), else from one call. A step that is not small gets a call to look at it. from: the last call: its balance, its attack and its air
    for (let way = bare ? 0 : 1; way < 2 && best === null && calm; way++) {
      const so = q0.sought, a = way === 0 ? q0.from.a : q0.a; if (way === 1 && m === null) { yield* look(); bare = false; }
      if (so.n >= WARM.n || far(so) || apart(Tr, stands, so.stands) > WARM.stay || (reads ? Math.abs(thr / so.thr - 1) > WARM.thr : Math.abs(pull - so.pull) * pj.length > WARM.pull * q0.level)) break;
      ca = Math.cos(a); sa = Math.sin(a); const x1 = way === 0 ? q0.from.x : q0.x; for (let i = 0; i < 6; i++) x[i] = x1[i];
      if (way === 0) { now = q0.from.air; nr = bal(now, x, r); } else { nr = ev(x, r); yield; } base = now; let good = false;
      for (let k = 0; k < 4; k++) {
        if (!(base0 !== null && Math.abs(a - base0.a) < WARM.a && Math.abs(x[0] / base0.V - 1) < WARM.V && Math.max(Math.abs(x[3] - base0.u[0]), Math.abs(x[4] - base0.u[1]), Math.abs(x[5] - base0.u[2])) < WARM.u && apart(Tr, stands, base0.stands) <= WARM.rough)) { if (way === 0) break; yield* slopes(); }
        solve6(J, r, d); if (small(d)) { good = true; break; } if (way === 0) break;
        for (let i = 0; i < 6; i++) y[i] = x[i] + d[i]; if (!ok(y)) break; const n2 = ev(y, r2); yield; if (!(n2 < KEEP * nr)) break; learn(); for (let i = 0; i < 6; i++) { x[i] = y[i]; r[i] = r2[i]; } nr = n2; base = now; its++;
      }
      if (!good) continue; const f = way === 0 ? q0.from : { x: x.slice(), a: a, air: { F: Array.from(base.F), M: Array.from(base.M) } }, da = q0.a - a; for (let i = 0; i < 6; i++) x[i] += d[i] + q0.dx[i] * da;
      if (!ok(x) || (q0.end !== 'edge' && Math.abs(use() - q0.use) > 2 * UTOL) || use() > Math.max(1, q0.use + 2 * UTOL)) continue; // (at the end of the strips' free travel the attack goes with them: a new search)
      from = f; light = way === 0 ? q0.light + 1 : 0; sought = Object.assign({}, so, { n: so.n + 1 }); end = q0.end; let to = q0.a; if (paper && LIFT * more(to) < q0.s1) { const x2 = x.slice(), f = (t) => { for (let i = 0; i < 6; i++) x[i] = x2[i] + q0.dx[i] * t; return more(q0.a + t) - 1; }; let t0 = 0, f0 = f(0), t1 = 1e-3 * Math.sign(f0), f1 = f(t1); for (let k = 0; k < 4 && Math.abs(f1) > 1e-5 && f1 !== f0; k++) { const t2 = Math.max(-WARM.a, Math.min(WARM.a, t1 - f1 * (t1 - t0) / (f1 - f0))); t0 = t1; f0 = f1; t1 = t2; f1 = f(t1); } to = q0.a + t1; } /* (with feathers the attack is where the drag that they save has become speed: more is 1. That goes with every part, and the balance's own change with the attack, dx, gives it with no call) */
      best = { a: to, x: x.slice(), s1: q0.s1, dx: q0.dx, nr: nr };
    }
    let outsAll = 0;
    function* search() { // the search for the attack, Returns its best balance, how it ended, and what is left there
    let a = Number.isFinite(a0) ? a0 : R.a, lo = -Infinity, hi = Infinity, sLo = 0, uLo = 0, sHi = 0, uHi = 0, kindHi = 0, hardLo = false, cur = null, was = null, over = false, best = null, any = null, outs = 0, end = 'no balance', nr = 0;
    if (x0 && Number.isFinite(a0)) for (let i = 0; i < 6; i++) x[i] = x0[i]; else yield* cold(a); // (build 224: x0: the last solve's own balance, at its attack)
    for (;;) {
      nr = yield* at(a); outs++;
      if (nr < GOOD) {
        const s1 = yield* turn(a), xn = x.slice(); if (live) { solve6(J, r, e6); for (let i = 0; i < 6; i++) x[i] += e6[i]; } /* (build 380: what tol left) */ const g = x[2] - a, s = paper ? Math.min(reads ? s1 : s1 - pulls(difOf(x[5])) / line(x[0]) * d[0] / W, LIFT * more(a)) : s1, u = use(); // (build 341: with feathers the attack is too high too where the plane is slower than it could be: LIFT times more takes the slope's place there, and it is LIFT where more is 1. And in its slope counts what the props pull more as it slows down (d[0]: its speed's change with the attack; with the pull's own speed the balance has it), so with the throttle up it climbs as steeply as with paper, at more speed)
        was = cur; cur = { a: a, g: g, s: s, s1: s1, u: u, nr: nr, x: x.slice(), dx: Array.from(d), from: { x: xn, a: a, air: base } }; over = a > R.a && u > 1; if (was !== null && Math.abs(cur.a - was.a) > 1e-4) { const b1 = (cur.s - was.s) / (cur.a - was.a); if (b1 < 0) bow = b1; } const off = Math.abs(s - LIFT);
        if (any === null || (!over && off < Math.abs(any.s - LIFT))) any = cur;
        if (over) { hi = a; kindHi = 2; uHi = u; }
        else {
          if (s >= LIFT - STOL && (best === null || off < Math.abs(best.s - LIFT))) best = cur;
          if (s < LIFT - STOL) { hi = a; kindHi = 1; sHi = s; }
          else if (s > LIFT + STOL) { if (u > 1 - UTOL && a >= R.a) { end = 'reach'; best = cur; break; } lo = a; sLo = s; uLo = u; hardLo = false; } // (at the free travel's end, at the design's attack or over it: more attack has no strips for it)
          else { end = 'edge'; best = cur; break; }
          if (live && !paper && bow < 0 && off < WARM.near) { const to = a + (LIFT - s) / bow, da = to - a; best = { a: to, g: g + s * da, s: LIFT, s1: LIFT, u: u, nr: nr, x: x.map((v, i) => v + d[i] * da), dx: cur.dx, from: cur.from }; end = 'edge'; break; } // (build 380)
        }
      } else if (cur === null) { if (x0) { x0 = null; held = false; } else { if (a === R.a) break; a = R.a; } yield* cold(a); continue; } // no balance at the search's start: once more with no last balance (build 224), then from the design's attack, and no trim when that has none
      else if (a > cur.a) { hi = a; kindHi = 3; } else { lo = a; hardLo = true; }
      if (outs >= OUTS) { end = 'rounds'; break; } if (outs >= 3) { base0 = null; if (live && outs === 3) { lo = -Infinity; hi = Infinity; hardLo = false; kindHi = 0; was = null; } } // (build 380: slopes that were carried over and do not settle it: new ones at each attack from here on, and what the old ones said does not count)
      if ((hardLo || kindHi >= 2) && hi - lo < REACH) { end = 'reach'; break; }
      let an; const soft = Number.isFinite(lo) && !hardLo;
      if (over) an = soft && uLo <= 1 ? lo + (hi - lo) * (1 - uLo) / (uHi - uLo) : Math.max(R.a, cur.a - STEP); // past the free travel: toward its end
      else if (cur.s > LIFT + STOL) { // under the edge
        if (kindHi === 1) an = lo + (hi - lo) * (sLo - LIFT) / (sLo - sHi); // the front side ends between lo and hi: toward its edge
        else { an = was !== null && was.a !== cur.a && (was.s - cur.s) * (cur.a - was.a) > 0 ? cur.a + (cur.s - LIFT) * (cur.a - was.a) / (was.s - cur.s) : bow < 0 ? cur.a + (LIFT - cur.s) / bow : cur.a + STEP; if (kindHi === 2 && !(an < hi) && uLo <= 1) an = lo + (hi - lo) * (1 - uLo) / (uHi - uLo); } // the slope's own line toward the edge, or toward the free travel's end when that comes first
        if (cur.u > 1 && an > R.a) an = R.a; // under the design's attack with its strips past their free travel: up to the design's attack at the most
      }
      else if (soft) an = lo + (hi - lo) * (sLo - LIFT) / (sLo - sHi); // past the front side's edge: toward it
      else an = bow < 0 ? cur.a + (LIFT - cur.s) / bow : cur.a - STEP; // (build 224: the last solve's bow gives the first step, in place of STEP)
      an = Math.max(cur.a - STEP, Math.min(cur.a + STEP, an));
      if (!(an > lo && an < hi)) an = 0.5 * (lo + hi);
      for (let i = 0; i < 6; i++) x[i] = cur.x[i] + cur.dx[i] * (an - cur.a);
      if (!ok(x)) for (let i = 0; i < 6; i++) x[i] = cur.x[i];
      a = an;
    }
    if (best === null) best = any;
    outsAll += outs; return { best: best, end: end, nr: nr };
    }
    // Build 167: the yaw. The fins go first (Claude's pick from the measurement below, asked of Tony with build 167 as A; B would take the engines first), and the props' differential
    // takes what passes the fins' free travel (proc/grown.js's share: it lowers the pull of the props on one side). Lowering a prop's pull costs the plane more than the fins' drag: on
    // the matchstick plane's left side (rings 10 to 15) with the engines first and flat fins the plane sank 0.37 to 0.54 m/s, and with the fins first 0.07 to 0.20 m/s. Build 168:
    // one number for both (finsOf, difOf above). Build 167 held the fins at their free travel's end in a second search, and at a higher attack, where less fin would do, the
    // differential then turned the other way: on the five-hull plane with its left outer prop lost it lowered the left props by half
    if (best === null) { if (m === null) yield* look(); const res = yield* search(); best = res.best; end = res.end; nr = res.nr; if (best !== null) from = best.from; sought = { stands: stands, M: sx.M, c: cg, pull: pull, thr: thr, n: 0 }; }
    let a = R.a; if (best !== null) { for (let i = 0; i < 6; i++) x[i] = best.x[i]; a = best.a; nr = best.nr; }
    const cl = (v) => Math.max(-FL.limit * D2R, Math.min(FL.limit * D2R, COVER * v));
    const fins = finsOf(x[5]), dif = difOf(x[5]);
    const flat = holds(a, dif);
    // Build 358: the gear (proc/motor.js's M.g): how much faster than with paper this plane flies level on the same power, 1 for a plane of paper. The drag at a speed V is p V^2 + i / V^2 (what the air rubs, and what the lift costs). Both come from this balance: its drag, and how fast that changes with the attack and the speed. So the gear is the same with the throttle up, where the answer is a slower flight
    let gear = 1; if (paper && best !== null) { const V = lies(a), Da = -W * best.s1 - (reads ? pulls(dif) / line(x[0]) * best.dx[0] : 0), b = best.dx[0] < 0 ? 0.5 * V * Da / best.dx[0] : 0, p = Math.max(0, 0.5 * (flat + b)) / (V * V), i = Math.max(0, 0.5 * (flat - b)) * V * V, need = paper.pull * paper.V; let lo = Math.pow(i / Math.max(3 * p, 1e-12), 0.25), hi = 2 * paper.V; for (let k = 0; k < 30 && lo < hi; k++) { const m = 0.5 * (lo + hi); if (p * m * m * m + i / m > need) hi = m; else lo = m; } gear = Math.max(1, Math.min(2, lo / paper.V)); }
    const arms = new Float64Array(5); for (const j of pa) arms[pl.of[St.propOf[j]]] = P[j * 4] - cg[0]; let dq = 0, db = 0, df = 0; // build 335: how far each engine stands beside the balance point (m, by its place), and how the wing's strips, the bank and the fins answer 1 N m that the engines turn the nose with (rad)
    const answer = (T) => ({ ok: best !== null, paper: paper, x: x.slice(), J: held ? Float64Array.from(J) : null, base0: base0, bow: bow, from: from, sought: sought, light: light, seen: seen, hung: hung, stands: stands, paperAt: paperAt, s1: best ? best.s1 : NaN, dx: best ? best.dx : null, d: [cl(x[3]), cl(-x[3]), cl(x[4]), cl(fins)], raw: [x[3], -x[3], x[4], fins], dif: dif, split: sp, V: x[0], level: flat, beta: 0, bank: x[1], th: x[2], a: a, gam: x[2] - a, use: use(), end: end, rn: nr, its: its, outs: outsAll, calls: calls, props: pj.length, pulls: pj.length, multi: multi, ease: T.ease, hang: T.hang, stiff: T.stiff, bears: T.bears, turns: T, arms: arms, pull: pull, off: sx.still || 0, dq: T.dq, db: T.db, df: T.df, gear: gear });
    const same = (T) => (T && Math.abs(a - T.a) < WARM.a && Math.abs(x[0] / T.V - 1) < WARM.slow && (sx.still || 0) === T.still && apart(Tr, stands, T.stands) <= WARM.slow ? T : null); // build 380: how the plane turns (seven calls) changes little from one part to the next, so the last numbers serve for nearly the same plane in nearly the same flight
    if (best !== null && q0 && q0.turns && !same(q0.turns)) yield answer(q0.turns); // and else the new angles act now, with the last of those numbers, and the answer with new ones comes seven calls later (work)
    let ease = 0, hang = 0, stiff = 1, bears = 0, last = null; if (best !== null && !(last = same(q0 && q0.turns))) { if (m === null) yield* look(); // build 244: how this plane turns about its nose and about its span, from its own air at this balance: six calls more. The moments about the balance point from a degree more of the wing's strips against each other, a degree more of the tail's, a degree more attack, a roll, and a yaw
      const V = x[0], e = D2R, u = 0.2, w3 = [0, 0, 0], M2 = [0, 0, 0, 0], turned = (dq, dt, da, wy, wz, dn) => { ang[0] = x[3] + dq; ang[1] = -ang[0]; ang[2] = x[4] + dt; ang[3] = fins + (dn || 0); bend(Tr, ang, m.panels); w3[1] = wy; w3[2] = wz; vb[0] = -(wy * cg[2] - wz * cg[1]); vb[1] = V * Math.cos(a + da) - wz * cg[0]; vb[2] = -V * Math.sin(a + da) + wy * cg[0]; const q = FBF.lattice.aero(m, vb, w3, ZERO, null, null, Tr.fio); calls++; M2[0] = q.M[0] - (cg[1] * q.F[2] - cg[2] * q.F[1]); M2[1] = q.M[1] - (cg[2] * q.F[0] - cg[0] * q.F[2]); M2[2] = q.M[2] - (cg[0] * q.F[1] - cg[1] * q.F[0]); M2[3] = q.F[0]; };
      turned(0, 0, 0, 0, 0); const mx = M2[0], my = M2[1], mz = M2[2], fx = M2[3]; yield; turned(e, 0, 0, 0, 0); const md = (M2[1] - my) / e, zq = (M2[2] - mz) / e, xq = (M2[3] - fx) / e; yield; turned(0, 0, 0, 0, 0, e); const mn = (M2[1] - my) / e, zn = (M2[2] - mz) / e, xn = (M2[3] - fx) / e; yield; turned(0, 0, 0, u, 0); const mp = (M2[1] - my) / u; yield; turned(0, 0, 0, 0, u); const mr = (M2[1] - my) / u; yield; turned(0, e, 0, 0, 0); const mt = (M2[0] - mx) / e; yield; turned(0, 0, e, 0, 0); const ma = (M2[0] - mx) / e; yield;
      if (md > 0 && mp < 0) { ease = -md / mp / V; hang = Math.max(0, -mr * PHYS.g * V / md); } if (mt < 0) stiff = Math.max(-2, Math.min(2, ma / mt)); bears = Math.max(0, md) * FL.limit * D2R / W;
      { const rq = md > 0 ? -mn / md : 0, z = zn + zq * rq; if (Math.abs(z) > 1e-6) { const n1 = -1 / z, q1 = rq * n1; df = COVER * n1; dq = COVER * q1; db = -(xn * n1 + xq * q1) / (W * Math.cos(x[2]) * Math.cos(x[1])); } } } // (build 335: the fins turn the nose back, the wing's strips take the roll that they give, and the bank leans the weight against their push) // ease: the roll's speed (rad/s) that a rad of strip gives at 1 m/s of airspeed, and it grows with the airspeed. hang: the strip (rad) that holds a rad of bank in a steady turn at 1 m/s, and it falls with the airspeed's square: in a turn the outer wing flies faster, which rolls the plane farther. stiff: the tail's strip (rad) that a rad more attack takes (none on a plane whose balance point stands where its lift grows, below 0 past it). bears (build 339, for the goose): how far out on the wing (m) a load as heavy as the plane could hang, and the wing's strips at their stop still held it level
    const turns = last || { ease: ease, hang: hang, stiff: stiff, bears: bears, dq: dq, db: db, df: df, a: a, V: x[0], still: sx.still || 0, stands: stands }; return answer(turns);
  }
  function level(Tr, sx, pull) { // build 166: the plane sx in level flight: the pull on each of its props that holds its height at the trim's attack, and the trim there (build 216: at one attack, so the pull goes up or down by the weight's part along the path). Returns { r: the trim's flight, pull }. A cruise in the air starts there
    let r = solve(Tr, sx, pull), p = pull; const np = Math.max(1, r.props || 1);
    for (let it = 0; it < 5 && r.ok && Math.abs(r.gam) > LEVELTOL; it++) { p = Math.max(0, p + sx.M * PHYS.g * Math.sin(-r.gam) / np); const q = solve(Tr, sx, p); if (!q.ok) break; r = q; }
    return { r: r, pull: p };
  }
  function solve(Tr, sx, pull) { const g = job(Tr, sx, pull); let r; do r = g.next(); while (!r.done); return r.value; } // the solve at once, from the design's attack (the plant, a test)
  function start(r, Wd) { // build 163: a cruise's start at the trim's own flight r (solve's): the plane at that pitch, with level wings, its balance point Wd.W.cruise m over the ground above home,
    // at that speed along that path and slip, its nose along the throws' direction (+y). As proc/air.js's start (the rigid flight with flat strips), which it takes the place of
    const vy = r.V * Math.cos(r.a), vz = -r.V * Math.sin(r.a), c = Math.cos(r.th), s = Math.sin(r.th), bk = r.bank || 0, cr = Math.cos(bk), sr = Math.sin(bk), wx = vz * sr, wz = vz * cr; // build 166: with the trim's bank (the right wing down), about the nose, and then the pitch. The velocity lies in the plane's own plane of symmetry: no slip
    return { v: [wx, vy * c - wz * s, vy * s + wz * c], q: [Math.sin(r.th / 2) * Math.cos(bk / 2), Math.cos(r.th / 2) * Math.sin(bk / 2), Math.sin(r.th / 2) * Math.sin(bk / 2), Math.cos(r.th / 2) * Math.cos(bk / 2)], c: [0, 0, Math.fround(Wd.ground + Wd.W.cruise)], trim: r };
  }
  function glide(Tr, Wd) { // build 209: the whole plane's glide with its props still, for the accept test and the motor's numbers: { v, q, c, trim } as proc/air.js's start gives it. A plane of hulls glides at its auto trim, and strips holds
    // its strips' angles, which the keeper takes at the glide's start: with flat strips build 209's plane flies near its stall and swings up and down more and more. Another plane glides with flat strips (build 131)
    const St = Tr.St; if (St.hullX && St.hullX.length > 1) { const im = FBF.grown.image(St, FBF.grown.whole(St)), r = solve(Tr, { on: im.built, c: im.c, M: im.M, mrk: im.mrk }, 0); if (r.ok) return Object.assign(start(r, Wd), { strips: r.d, split: r.split }); }
    return FBF.air.start(Tr.Air, St, Wd);
  }
  function ask(Tr, soft) { Tr.want = true; if (!soft) Tr.must = true; } // a new solve. soft (build 240): only when the plane differs from the one that the last solve looked at (after a read of the structure)
  function heed(Tr, Sp) { const n = Sp.built + Sp.took, x = Sp.nx || 0; if (n !== Tr.parts || x !== Tr.next) { Tr.parts = n; Tr.next = x; ask(Tr, true); } } // build 240: the spider sent a part, or the part that she works on comes in some steps. The solve begins now (work looks at the plane with that part in place), so its angles come with the part. Up to build 239 they came after the next read, half a second later
  function looks(Tr, q) { const n = q.mrk.length, m = new Uint32Array(n + Tr.St.nQ); m.set(q.mrk); if (q.vane) for (let s = 0; s < Tr.St.nQ; s++) m[n + s] = q.vane[s] >>> 12; return m; } // build 341: what a solve sees of a plane: its marks, and (build 355) what each square is made of, since each kind of feather has its own drag
  function alike(a, b) { if (a === null || a.length !== b.length) return false; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; }
  const NUM = 23, NEAR = [EPS, EPS, EPS, EPS, EPS, DEPS, 0, 0, EPS, 0, 0, 0.02, 1e-3, 1e-3, 1e-3, 1e-3, 1e-3, 1e-3, 0.5, 0.01, 0.01, 0.01, 0.01], PART = [0, 0, 0, 0, 0, 0, 0, LEPS, 0, 0.02, 0.02, 0, 0, 0, 0, 0, 0, 0.02, 0, 0.05, 0.05, 0.05, 0]; // build 244: how near a number of a new answer must lie to the one that acts to count as the same: NEAR, and PART of the one that acts
  function numbers(q) { return [q.d[0], q.d[1], q.d[2], q.d[3], q.bank, q.dif, q.split, q.level, q.a, q.ease, q.hang, q.stiff, q.arms[0], q.arms[1], q.arms[2], q.arms[3], q.arms[4], q.pull, q.off, q.dq, q.db, q.df, q.gear]; } // build 244: a solve's answer as the log and the keeper take it (inputs of kind 9, x the place here): each surface's angle, the bank at which the plane flies straight with them (build 166), the props' differential (167), the wing's split (205),
    // the thrust that holds the plane level (216), the attack (240), how the plane turns: ease, hang and stiff (243: job), and from build 335 on what it takes against engines that pull unevenly: each engine's place beside the balance point, the pull that the solve gave each one, the places that it left out (bits), and dq, db and df. Build 358: the gear of the props
  function reset(Tr, act, a, pull) { // act: the numbers that act (numbers: home's, or the keeper's acts after a snapshot's way back), or null: flat strips
    Tr.job = null; Tr.tail = 0; Tr.skips = 0; Tr.want = false; Tr.must = false; Tr.mk = null; Tr.parts = -1; Tr.next = 0; Tr.q = null; Tr.a = Number.isFinite(a) ? a : NaN; Tr.pull = Number.isFinite(pull) ? pull : NaN; Tr.still = 0; for (let i = 0; i < NUM; i++) Tr.sent[i] = act && Number.isFinite(act[i]) ? act[i] : 0; } // home, a new flight or a snapshot's way back: no solve runs. a: the attack of those angles' flight when it is known (home's), where the next solve's search starts
  function work(Tr, Sx, pull, ms, k, Sp, V) { // Sp (build 240): the spider, or none: a solve then looks at the plane with the parts that she sent in place (proc/spider.js's ahead). // in flight, each refresh: slices of the solve for ms at the most (one at the least). Returns the new angles once, when a solve ends with angles that differ
    // from those that act, else null. A solve reads the plane as it stands at its own start; a read that comes while it runs asks for the next solve
    if (Tr.job !== null && Tr.tail > 0 && Tr.want && Tr.skips < 3) { Tr.job = null; Tr.tail = 0; Tr.skips++; } // build 380: a new plane comes first, and how the plane turns waits, three times in a row at the most
    if (Tr.job === null) { if (!Tr.want) return null; const must = Tr.must, q = Sp ? FBF.spider.ahead(Sp, Sx) : { on: Uint8Array.from(Sx.on), c: [Sx.c[0], Sx.c[1], Sx.c[2]], M: Sx.M, mrk: Sx.mrk.slice(), vane: Sx.vane ? Sx.vane.slice() : null, still: Sx.still || 0 }; Tr.want = false; Tr.must = false; const mk = looks(Tr, q); if (!must && alike(Tr.mk, mk)) return null; Tr.mk = mk; Tr.job = job(Tr, q, pull, Tr.a, Tr.q, V); Tr.t0 = 0; Tr.from = k || 0; Tr.pull = pull; Tr.still = Sx.still || 0; } // (pull: the pull of the solve that runs or ran last; the page asks again when the engine's pull moved from it)
    let t = performance.now(), r; const from = t, end = t + ms; do { r = Tr.job.next(); const n = performance.now(); Tr.slice += 0.2 * (n - t - Tr.slice); t = n; } while (!r.done && !r.value && t + Tr.slice < end); // (build 380: a slice more only when it fits. Up to build 379 one more began at any time before the end, so a phone whose slice took 1.7 of the 2 ms spent 3.4)
    Tr.t0 += t - from; if (!r.done && !r.value) return null;
    if (r.done) { Tr.job = null; Tr.ms = Tr.t0; Tr.sum += Tr.t0; Tr.tail = 0; Tr.skips = 0; } else Tr.tail++; // (a value before the end: the new angles act now, and seven more calls say how the plane turns with them)
    if (Tr.tail < 2) Tr.lag = Math.max(Tr.lag, (k || 0) - Tr.from); Tr.last = r.value; Tr.n++; // (build 224: k: the newest step. lag: the most steps from a solve's read to its end, and sum the ms of all solves, for the accept test's long wing)
    if (!r.value.ok) return null; // no balance: the trim that acts stays
    Tr.a = r.value.a; Tr.q = r.value; // the next solve's search starts at this attack, and (build 224) from this balance
    const v = numbers(r.value); let differ = false; for (let i = 0; i < NUM; i++) if (Math.abs(v[i] - Tr.sent[i]) > NEAR[i] + PART[i] * Math.abs(Tr.sent[i])) differ = true; if (!differ) return null;
    for (let i = 0; i < NUM; i++) Tr.sent[i] = v[i];
    return Tr.sent;
  }
  return { make: make, ref: ref, job: job, solve: solve, level: level, start: start, glide: glide, ask: ask, heed: heed, looks: looks, alike: alike, reset: reset, work: work, numbers: numbers, bend: bend, COVER: COVER, EPS: EPS, FREE: FREE, LIFT: LIFT };
})();
