/* ==== FBF:FLIGHT BEGIN ==== */
/*
  Fold -> Build -> Fly: flight model (build 02, milestone M1).
  Aerodynamics: a vortex lattice on the folded panels. Thin paper edges lose leading-edge
  suction, so the suction of each strip turns into vortex lift at its leading edge (Lamar's form
  of the Polhamus suction analogy). A smooth
  blend to flat-plate pressure drag covers stall and tumbles. Skin friction follows the
  laminar flat-plate law. Rigid body: 6-DOF, semi-implicit, 120 Hz.
  Units: SI with radians inside. Fold angles stay in degrees, as in the fold list.
*/
var FLY = (function () {
  'use strict';

  const PHYS = {
    air: { rho: 1.225, nu: 1.5e-5 },  // air density (kg/m^3) and kinematic viscosity (m^2/s) at sea level
    g: 9.81,                           // m/s^2
    rate: 120,                         // physics steps per second (spec B2)
    plate: {
      cn90: 1.17,                      // flat-plate normal-force coefficient broadside (Hoerner, square plate)
      stallBase: 12,                   // deg: stall onset of a high aspect ratio flat plate
      stallLowAR: 30,                  // deg: extra stall delay as the aspect ratio falls toward zero
      stallARScale: 1.4,               // aspect ratio scale of that delay
      stallWidth: 3.5                  // deg: width of the smooth stall blend
    },
    lattice: { strip: 0.015, chord: 0.03, maxStrips: 8, maxChord: 6, budget: 320 }, // vortex lattice spacing (m) and caps; a matchstick plane with more panels than the budget gets coarser panels (build 74: the step costs as the panels squared)
    sling: { k: 8, drawMax: 0.25, bandMass: 0.0006, efficiency: 0.9, handHeight: 1.5, swayDegPerN: 0.75 }, // base slingshot (spec D3)
    tab: { min: -30, max: 45 },        // deg: range of a trim tab bend
    rudder: { max: 6, chord: 0.02 },   // deg either way, and m: the tail's rear corner of the keel bends as a rudder
    wind: {                            // the valley air: calm under the tree canopy, gusty above it
      canopy: 10,                      // m: height of the treeline above the ground
      canopyWind: 0.8,                 // m/s: gentle wind inside the canopy, blowing away from the goal
      topWind: 2,                      // m/s: wind above the canopy; its direction is fickle
      canopyGust: 0.12,                // m/s: gust strength inside the canopy
      topGust: 0.08,                   // steady turbulence above the canopy, as a share of the wind
      gust: { spacing: [40, 90], length: [15, 30], peak: [1.2, 2.4], canopy: 0.2 }, // now and then a gust rolls through: m apart, m long, m/s at its peak above the trees, share felt inside the canopy
      gustMin: 2, gustMax: 30          // m: the smallest and largest gust eddies
    },
    trim: { minStaticMargin: 0.05,     // a correct trim must be stable in pitch: neutral point at least 5% of the mean chord behind the CG
      attached: 0.85,                  // and keep the flow at least 85% attached on every lifting panel (build 71): near the soft stall a plane slowly spirals
      maxSideslip: 3, maxBank: 8 },    // deg: a folded plane is flyable when its straight trim needs no more crab or bank than this
    spider: { stick: 0.2, patch: 0.1, batch: 4, speed: 4.5, // s: the spider puts back a stick, patches a paper panel; s between rebuilds; m/s it walks to each job
      catch: [0.9, 0.2], reel: [0.01, 0.045],         // its webs catch a part that breaks loose this long after the break (s), and it reels them in at m/s: [the starting spider, the fully upgraded one]
      grip: 4, double: 0.4, snug: 0.02,               // Hz a caught part swings at on fresh webs; s for the webs' stiffness to double while the part stays out of place; it reels each web 2% shorter than the stick it stands in for
      tight: 1, settle: 0.3,                          // deg and s: a part that stays this close to its place this long is held; a caught part still this long is built in where it hangs
      mass: 0.00025,                                  // kg: the spider's weight, a quarter gram
      look: 60, horizon: 30, drift: 5, bank: 3,      // she aims at the far end of the valley: at least 60 m and 30 s of flight ahead, so the plane centers over about 30 s; she turns the track onto that aim over 5 s (much quicker than the centering, so it does not swoop), with at most 3 deg of bank
      steady: 0.005, share: 0.04, pull: 10,          // rad/s: a roll slower than this is not growing; strength: the share of an edge's travel she uses at most (0.1 at full strength), and deg/s she changes it
      wits: 1.5, foresee: 2, ease: 4, firm: 0.8, sense: 0.08 }, // deg of error she lets be; s she looks ahead in the roll; s she takes an error back over; s she changes the roll rate over; s she takes to feel a roll
    birds: {                           // birds of the valley, 1.5 times life size, after Tony's SKY RATS doc: one role each
      scale: 1.5, high: 1, wait: 60, rock: 0.03, grip: 10, peck: 3, // a plane above the treetops for 60 s draws the next bird (below them it breaks off); kg of a rock; a strike's force in the bird's weights: talons, beak
      kinds: { // role; span (m), mass (kg), cruise and dash speed (m/s), turn rate (rad/s), at life size; passes before it leaves
        crow: { name: 'crow', role: 'trader', tier: 0, span: 0.2, mass: 0.02, cruise: 11, dash: 18, turn: 2.5 }, // small, for now; its kind may change
        merlin: { name: 'merlin', role: 'nipper', tier: 1, span: 0.6, mass: 0.2, cruise: 14, dash: 24, turn: 3.2, passes: 4 },
        falcon: { name: 'peregrine falcon', role: 'harrier', tier: 2, span: 1.0, mass: 0.9, cruise: 15, dash: 30, turn: 2.6, passes: 3 },
        raven: { name: 'raven', role: 'dropper', tier: 1, span: 1.2, mass: 1.2, cruise: 12, dash: 20, turn: 2.2, passes: 3 },
        eagle: { name: 'golden eagle', role: 'butcher', tier: 5, span: 2.1, mass: 4.5, cruise: 13, dash: 26, turn: 1.4, passes: 2 },
        starlings: { name: 'starlings', role: 'swarm', tier: 2, span: 0.4, mass: 0.08, cruise: 16, dash: 20, turn: 2.8, passes: 1, flock: 24 }, // one bite each, then done (Tony, build 61)
      },
      wares: ['a bent key', 'a bottle cap', 'a blue button', 'a glass marble', 'a ring pull', 'a thimble', 'a foil star', 'a lost earring', 'a toy wheel', 'a doll\'s shoe'],
      taunts: ['Still here!', 'You missed a spot!', 'Nice tail. Shame if something happened to it.'] // the Tail Nipper's, from Tony's doc
    },
    damage: { micro: 7 }, // the perf spec's damage classes (build 85): a small break is 1 to 7 sticks
    slowmo: { window: 10, half: 30, floor: 0.15, ease: 1 }, // slow motion (Tony, build 88): each stick lost in the last window s of real time counts, fading out over it, and so does each stick of a part that hangs loose; past a small break (damage.micro) time runs at 1 / (1 + sticks past it / half), never slower than floor; it speeds up again over ease s of real time (a play-feel number)
    hamster: { mass: 0.0015, speed: 0.6, rate: 0.02, ground: 0.1, groundH: 0.25, windAt: 0.5, topUp: 0.75, even: 0.1, keepUp: 1.2, over: 2, overRate: 0.75 }, // ...; the manager idles a prop to be wound at half charge, or from three quarters while every prop is within 10% of the rest (build 82); keepUp: the margin his winding keeps over the power of level flight, in the bands a plane needs // Captain Chris P. Hamster: kg, m/s along the wing, the share of a full band he winds each second, that share on the ground, and how near the ground counts (Tony, build 57)
    build: {                           // the matchstick plane (spec section 5)
      stick: { length: 0.048, mass: 0.00009, width: 0.0021, cd: 1.08, cdEdge: 0.27 }, // a wooden matchstick: 48 mm, 0.09 g, 2.1 mm square; drag coefficient bare, and along a paper edge
      paper: 0.0225,                   // kg/m^2: thin covering paper
      prop: 0.0005, wheel: 0.0015,      // kg: a prop at each hull's nose, and the hamster's wheel behind it (as heavy as the hamster); bands weigh nothing, so capacity can grow wild
      joint: 0.0015,                   // m: stick ends this close form a joint
      rupture: 55e6,                   // Pa: bending strength of aspen and poplar, the woods of matchsticks
      paperPerStick: 0.0012,           // m^2: covering paper that comes with each matchstick (spec 5.2)
      contactTime: 0.002,              // s: how long an impact on wood or bark lasts; force = impulse / time
      groundTime: 0.01,                // s: an impact on grass and soil at 1 m/s lasts this long, because the ground gives (shorter when harder)
      wood: 9e9,                       // Pa: stiffness of aspen along the grain
      glue: { E: 2e7, t: 3e-4, strength: 3e6, endGrain: 0.3 }, // dried craft glue, leathery: its stiffness (Pa), the blob at a butt joint (m), the stress it holds (Pa), and the share of that a butt joint on end grain holds in tension
      paperShear: 2e4,                 // N/m: the covering paper's shear stiffness (shear modulus times thickness)
      damping: 0.3                     // share of critical damping when the frame bends: the glue is lossy, so a wobble dies in a swing or two
    },
    motor: {                           // the rubber motor and its prop (spec 5.4, 9.4)
      energy: 1000, bandMass: 0.0005,  // J/kg: what an office rubber band stores at full winds, and the rubber in one band (for its energy only: in the game a band adds no weight)
      turns: 400,                      // full winds for one band; bands side by side take fewer (turns ~ 1/sqrt(bands))
      idlePull: 0.01,                 // standby: a prop turns just fast enough to pull 1% of its full pull
      liftOff: 2,                     // at full power the props pull this many times the drag of the glide (raised from 1.25 at build 74: the cap came before counter-rotating props and the throttle trim)
      oneDown: 1.5,                   // with one prop idle to be wound, the rest pull this many times level flight's drag at half charge (build 82): the bare frame's glide sizes it, and one-sided flight drags more
      lever: { open: 0.67, hold: 4 }, // per second: a prop brake loosens at most this fast (1.5 s from held to free), and sets this fast
      prop: { CT0: 0.1, J0: 1, CQ0: 0.0085, CQz: 0.03, stopDrag: 0.036 }, // stopDrag: drag area of a still blade per diameter squared (a blade of 6% of D squared at a drag coefficient of 0.6) // CQz: the share of its torque a prop still takes where it pulls nothing (its blades' own drag) // thrust and torque coefficients: CT = CT0 (1 - J/J0), CQ = CQ0 (1 - J^2/(2 J0^2)); each plane's prop diameter is matched to it
      snapFrom: 0.85,                  // past this share of full winds, each turn may snap the band
      windStep: 0.1                    // each extra winding pickup lets the band take 10% more turns
    },
    course: {                          // the endless run
      riverLd: 4.22,                                  // the river valley's floor falls 1 m in every 4.22 m, the glide of the first sample glider it was cut for (build 80: the sample planes are gone)
      margin: 0.05,                    // the floor falls this share steeper than the dart's glide over the ground
      bowl: 60,                        // m: radius of the valley's cross-section
      bendAmp: 12, bendLen: 260,       // m: the valley winds from side to side
      cell: 10,                        // m: trees and pickups are laid out in cells along the valley
      meadow: { share: 0.15, length: 360 }, // the floor's slope swings 15% each way over 360 m: steeper runs, then gentler meadows; same mean
      channel: 8,                      // m: half-width of the clear channel along the valley's middle; few trees grow in it
      thermal: { every: 40, chance: [0.25, 0.6], radius: [7, 12], core: [2.5, 4.5], top: 60 }, // per 40 m cell, steep run to meadow; m; m/s; m
      riverThermal: { every: 40, chance: [0.45, 0.85], radius: [9, 15], core: [3, 5], top: 60 }, // the river's: more, wider and stronger, over its sunny gravel
      slope: { speed: 3, depth: 8, sun: [0.8, 0.6], min: 0.17 },  // sunlit slopes: warm air creeps uphill at up to this speed (m/s), in a layer this deep (m); the sun's direction
      treeHeight: [10, 15], trunkRadius: [0.16, 0.26],
      grabRadius: 0.35,                // m: a pickup this close to the plane's center is collected
      tapRange: 60,                    // m: a tap collects a pickup this close to the plane (the matchstick plane cannot dive for them)
      restitution: 0.2, friction: 0.5, wheel: 0.08, // paper on grass and bark; a leg's small wheel rolling on short grass
      stopSpeed: 0.4, stopTime: 0.6,   // m/s and s: slower than this for this long, the plane has stopped
      runway: { length: 25, halfWidth: 4 }, // m: a garage's strip
      garage: { first: 1800, every: 5400, drop: 50 } // m: the paper run's first garage (3:00 at 10 m/s, Tony), the next ones after it, and the cliff below each strip
    }
  };
  const D2R = Math.PI / 180;
  const DEBUG = { noSuction: false, noLegCore: false }; // noSuction: vortex lift off; noLegCore: the build 81 wake-leg core off; for comparison runs

  /* ---------- small vector, matrix and quaternion helpers ---------- */
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = (a) => Math.hypot(a[0], a[1], a[2]);
  const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const mv = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
  const mtv = (M, v) => [M[0] * v[0] + M[3] * v[1] + M[6] * v[2], M[1] * v[0] + M[4] * v[1] + M[7] * v[2], M[2] * v[0] + M[5] * v[1] + M[8] * v[2]];
  function mm(A, B) {
    const C = new Array(9);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) C[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
    return C;
  }
  function rotm(axis, ang) {
    const x = axis[0], y = axis[1], z = axis[2], c = Math.cos(ang), s = Math.sin(ang), C = 1 - c;
    return [c + x * x * C, x * y * C - z * s, x * z * C + y * s, y * x * C + z * s, c + y * y * C, y * z * C - x * s, z * x * C - y * s, z * y * C + x * s, c + z * z * C];
  }
  function inv3(M) {
    const a = M[0], b = M[1], c = M[2], d = M[3], e = M[4], f = M[5], g = M[6], h = M[7], i = M[8];
    const A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g, det = a * A + b * B + c * C;
    return [A / det, -(b * i - c * h) / det, (b * f - c * e) / det, B / det, (a * i - c * g) / det, -(a * f - c * d) / det, C / det, -(a * h - b * g) / det, (a * e - b * d) / det];
  }
  function qmul(a, b) {
    return [a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
      a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
  }
  function qnorm(q) { const l = Math.hypot(q[0], q[1], q[2], q[3]) || 1; return [q[0] / l, q[1] / l, q[2] / l, q[3] / l]; }
  function qToM(q) { // body -> world
    const w = q[0], x = q[1], y = q[2], z = q[3];
    return [1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y), 2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x), 2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)];
  }
  function mToQ(m) {
    const t = m[0] + m[4] + m[8];
    let q;
    if (t > 0) { const s = Math.sqrt(t + 1) * 2; q = [0.25 * s, (m[7] - m[5]) / s, (m[2] - m[6]) / s, (m[3] - m[1]) / s]; }
    else if (m[0] > m[4] && m[0] > m[8]) { const s = Math.sqrt(1 + m[0] - m[4] - m[8]) * 2; q = [(m[7] - m[5]) / s, 0.25 * s, (m[1] + m[3]) / s, (m[2] + m[6]) / s]; }
    else if (m[4] > m[8]) { const s = Math.sqrt(1 + m[4] - m[0] - m[8]) * 2; q = [(m[2] - m[6]) / s, (m[1] + m[3]) / s, 0.25 * s, (m[5] + m[7]) / s]; }
    else { const s = Math.sqrt(1 + m[8] - m[0] - m[4]) * 2; q = [(m[3] - m[1]) / s, (m[2] + m[6]) / s, (m[5] + m[7]) / s, 0.25 * s]; }
    return qnorm(q);
  }
  function qStep(q, w, dt) { // body rates w over dt
    const a = len(w) * dt;
    if (a < 1e-14) return q;
    const ax = mul(w, 1 / len(w)), s = Math.sin(a / 2);
    return qnorm(qmul(q, [Math.cos(a / 2), ax[0] * s, ax[1] * s, ax[2] * s]));
  }

  /* ---------- lifting surfaces from the folded plane ---------- */
  function inPoly2(P, u, w) { // convex polygon, either winding
    let pos = false, neg = false;
    for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length], c = (b[0] - a[0]) * (w - a[1]) - (b[1] - a[1]) * (u - a[0]);
      if (c > 1e-12) pos = true; else if (c < -1e-12) neg = true;
      if (pos && neg) return false;
    }
    return true;
  }
  /*
    One surface from one panel, or a mid-surface from panels stacked close together. Every surface lays
    its strips along the same flow direction (dref, the wing root chord), so the strips of the keel and
    the wings meet edge to edge at the wing root and no trailing leg crosses a control point.
  */
  function basis(n, dref) {
    let e1 = sub(dref, mul(n, dot(n, dref)));
    if (len(e1) < 1e-6) e1 = sub([1, 0, 0], mul(n, n[0]));
    e1 = norm(e1);
    return [e1, cross(n, e1)];
  }
  function makeSurface(group, dref) {
    let nsum = [0, 0, 0], csum = [0, 0, 0], asum = 0;
    const n0 = group[0].normal;
    for (const p of group) { const s = dot(p.normal, n0) < 0 ? -1 : 1; nsum = add(nsum, mul(p.normal, s * p.area)); csum = add(csum, mul(p.centroid, p.area)); asum += p.area; }
    const n = group.length === 1 ? group[0].surf.n : norm(nsum), c0 = group.length === 1 ? group[0].surf.c0 : mul(csum, 1 / asum);
    const b = basis(n, dref), e1 = b[0], e2 = b[1], polys = [];
    for (const p of group) for (const V of p.surf.faces3) polys.push(V.map((v) => { const q = sub(v, c0); return [dot(q, e1), dot(q, e2)]; }));
    return { name: group.map((p) => p.name).join(' + '), n: n, e1: e1, e2: e2, c0: c0, polys: polys, control: group.length === 1 ? group[0].control : null, area: asum };
  }
  /* Flow reference: the forward direction of the wing fold hinges, kept in the symmetry plane. */
  function flowRef(res) {
    let d = [0, 0, 0];
    for (const id of ['wingL', 'wingR']) if (res.hinges && res.hinges[id]) d = add(d, norm(sub(res.hinges[id].A, res.hinges[id].B)));
    d[0] = 0;
    return len(d) > 1e-6 ? norm(d) : [0, 1, 0];
  }
  function surfacesOf(res) {
    const dref = flowRef(res);
    const P = res.panels, used = new Set(), out = [], ctrlOf = new Map(), isCtrl = new Set();
    P.forEach((p, i) => {
      if (!p.control) return;
      const parentKey = p.bodies[0].split('>').slice(0, -1).join('>') || 'root';
      const j = P.findIndex((q, k) => k !== i && q.bodies.indexOf(parentKey) >= 0);
      if (j >= 0 && !ctrlOf.has(j)) { ctrlOf.set(j, p); isCtrl.add(i); }
    });
    for (let i = 0; i < P.length; i++) {
      if (used.has(i) || isCtrl.has(i)) continue;
      const a = P[i], group = [a];
      used.add(i);
      for (let j = i + 1; j < P.length; j++) {
        if (used.has(j)) continue;
        const b = P[j];
        if (a.control || b.control) continue;
        if (Math.abs(dot(a.normal, b.normal)) < Math.cos(15 * D2R)) continue;
        const q = sub(b.centroid, a.surf.c0);
        if (Math.abs(dot(q, a.normal)) > 0.006) continue;          // not stacked closely
        const u = dot(q, a.surf.e1), w = dot(q, a.surf.e2);
        if (!a.surf.polys.some((pp) => inPoly2(pp, u, w))) continue; // side by side, not stacked (engine basis)
        group.push(b); used.add(j);
      }
      const s = makeSurface(group, dref);
      if (group.length === 1 && ctrlOf.has(i)) {
        const c = ctrlOf.get(i);
        s.ctrl = { id: c.control, n: c.normal, polys: c.surf.faces3.map((V) => V.map((v) => { const q = sub(v, s.c0); return [dot(q, s.e1), dot(q, s.e2)]; })) };
        s.area += c.area; s.name += ' + ' + c.name;
      }
      out.push(s);
    }
    for (const s of out) {
      if (s.ctrl || Math.abs(s.n[2]) >= 0.7) continue;
      let umin = Infinity;
      for (const P2 of s.polys) for (const q of P2) umin = Math.min(umin, q[0]);
      const cut = umin + PHYS.rudder.chord, polys = [];
      for (const P2 of s.polys) { // keep the part of each piece behind the hinge
        const o = [];
        for (let i = 0; i < P2.length; i++) {
          const a = P2[i], b = P2[(i + 1) % P2.length], ia = a[0] <= cut, ib = b[0] <= cut;
          if (ia) o.push(a);
          if (ia !== ib) { const t = (cut - a[0]) / (b[0] - a[0]); o.push([cut, a[1] + (b[1] - a[1]) * t]); }
        }
        if (o.length >= 3) polys.push(o);
      }
      if (polys.length) { s.ctrl = { id: 'rudder', n: s.n, polys: polys }; s.name += ' + rudder'; }
    }
    return out;
  }

  /* ---------- vortex lattice ---------- */
  function extentAt(polys, w) { // chordwise extent [trailing u, leading u] of the union at span station w
    let lo = Infinity, hi = -Infinity;
    for (const P of polys) {
      for (let i = 0; i < P.length; i++) {
        const a = P[i], b = P[(i + 1) % P.length];
        if ((a[1] - w) * (b[1] - w) > 0) continue;
        if (Math.abs(b[1] - a[1]) < 1e-12) { lo = Math.min(lo, a[0], b[0]); hi = Math.max(hi, a[0], b[0]); continue; }
        const u = a[0] + (b[0] - a[0]) * (w - a[1]) / (b[1] - a[1]);
        if (u < lo) lo = u;
        if (u > hi) hi = u;
      }
    }
    return hi > lo ? [lo, hi] : null;
  }
  function fillOf(s, ua0, ua1, ub0, ub1, wa, wb) { // the share of a lattice panel that has paper under it: 1 on a whole sheet, about half on a checkerboard (build 74)
    if (!s.cells || s.cells.length < 2) return 1;
    const polys = s.polys.concat(s.ctrl ? s.ctrl.polys : [], ...(s.ctrls || []).map((c) => c.polys)); let hit = 0;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const fw = (i + 0.5) / 4, fu = (j + 0.5) / 4, w = wa + (wb - wa) * fw, le = ua0 + (ub0 - ua0) * fw, te = ua1 + (ub1 - ua1) * fw, u = le + (te - le) * fu; if (polys.some((P) => inPoly2(P, u, w))) hit++; }
    return hit / 16;
  }
  let LAT = null; // the lattice numbers buildModel meshes with: PHYS.lattice, or coarser for a big plane
  function meshSurface(s, si) {
    if (s.ctrls) return meshMulti(s, si);
    const L = LAT || PHYS.lattice, all = s.ctrl ? s.polys.concat(s.ctrl.polys) : s.polys, upright = Math.abs(s.n[2]) < 0.7;
    let wmin = Infinity, wmax = -Infinity;
    for (const P of all) for (const p of P) { if (p[1] < wmin) wmin = p[1]; if (p[1] > wmax) wmax = p[1]; }
    const span = wmax - wmin;
    let cmax = 0;
    for (let i = 0; i <= 10; i++) { const e = extentAt(all, wmin + span * (0.02 + 0.96 * i / 10)); if (e) cmax = Math.max(cmax, e[1] - e[0]); }
    const ns = clamp(Math.round(span / L.strip), 2, L.maxStrips), nc = clamp(Math.round(cmax / L.chord), 1, L.maxChord);
    const edges = [];
    for (let i = 0; i <= ns; i++) {
      const w = wmin + span * i / ns, inset = span * 1e-4, wq = i === 0 ? w + inset : (i === ns ? w - inset : w);
      const e = extentAt(all, wq) || extentAt(all, w) || [0, 0];
      let hinge = e[0];
      if (s.ctrl) { const t = extentAt(s.ctrl.polys, wq); if (t) hinge = clamp(t[1], e[0], e[1]); }
      edges.push({ w: w, te: e[0], le: e[1], hinge: hinge });
    }
    const at = (u, w) => add(s.c0, add(mul(s.e1, u), mul(s.e2, w)));
    const out = [];
    const quad = (ua0, ua1, ub0, ub1, wa, wb, n, control, chord, strip, front, cosL) => {
      const area = 0.5 * ((ua0 - ua1) + (ub0 - ub1)) * Math.abs(wb - wa);
      if (area < 1e-10) return;
      const um0 = 0.5 * (ua0 + ub0), um1 = 0.5 * (ua1 + ub1), wm = 0.5 * (wa + wb);
      const Qa = at(ua0 + 0.25 * (ua1 - ua0), wa), Qb = at(ub0 + 0.25 * (ub1 - ub0), wb);
      out.push({
        surf: si, Qa: Qa, Qb: Qb, l: sub(Qb, Qa), M: mul(add(Qa, Qb), 0.5), wake: mul(s.e1, -1),
        C: at(um0 + 0.75 * (um1 - um0), wm), Pc: at(um0 + 0.5 * (um1 - um0), wm), n: n, area: area,
        chord: Math.max(1e-3, chord), control: control, corners: [at(ua0, wa), at(ub0, wb), at(ub1, wb), at(ua1, wa)],
        strip: strip, front: front && !upright, roundLE: !!s.roundLE, cosL: cosL, e1: s.e1, fill: fillOf(s, ua0, ua1, ub0, ub1, wa, wb),
        alphaS: 0, alphaW: 0, legCore2: 0, wakeA: null, wakeB: null, shareA: null, shareB: null, gs: 0 // set by buildModel: here so every panel has one shape (build 86)
      });
    };
    for (let i = 0; i < ns; i++) {
      const a = edges[i], b = edges[i + 1], chord = 0.5 * ((a.le - a.te) + (b.le - b.te));
      const cosL = Math.abs(b.w - a.w) / Math.max(1e-12, Math.hypot(b.le - a.le, b.w - a.w)); // cosine of the leading-edge sweep
      const tab = s.ctrl && ((a.hinge - a.te) > 1e-4 || (b.hinge - b.te) > 1e-4);
      const nw = tab ? Math.max(1, nc - 1) : nc, ae = tab ? a.hinge : a.te, be = tab ? b.hinge : b.te;
      for (let j = 0; j < nw; j++) {
        const f0 = j / nw, f1 = (j + 1) / nw;
        quad(a.le - (a.le - ae) * f0, a.le - (a.le - ae) * f1, b.le - (b.le - be) * f0, b.le - (b.le - be) * f1, a.w, b.w, s.n, s.control || null, chord, i, j === 0, cosL);
      }
      if (tab) quad(a.hinge, a.te, b.hinge, b.te, a.w, b.w, s.ctrl.n, s.ctrl.id, chord, i, false, cosL);
    }
    return { panels: out, span: span, ns: ns, nc: nc };
  }
  /* A surface with several bending regions (a build's merged wing): the strips break at each region's edges, and each strip
     takes the region that covers its middle. A surface with one region (the paper dart) keeps the mesher above. */
  function meshMulti(s, si) {
    const L = LAT || PHYS.lattice, CT = s.ctrls, all = s.polys.concat(...CT.map((c) => c.polys)), upright = Math.abs(s.n[2]) < 0.7;
    let wmin = Infinity, wmax = -Infinity;
    for (const P of all) for (const p of P) { if (p[1] < wmin) wmin = p[1]; if (p[1] > wmax) wmax = p[1]; }
    const span = wmax - wmin;
    let cmax = 0;
    for (let i = 0; i <= 10; i++) { const e = extentAt(all, wmin + span * (0.02 + 0.96 * i / 10)); if (e) cmax = Math.max(cmax, e[1] - e[0]); }
    const ns = clamp(Math.round(span / L.strip), 2, L.maxStrips), nc = clamp(Math.round(cmax / L.chord), 1, L.maxChord), ws = [];
    for (let i = 0; i <= ns; i++) ws.push(wmin + span * i / ns);
    for (const c of CT) { let a = Infinity, b = -Infinity; for (const P of c.polys) for (const p of P) { a = Math.min(a, p[1]); b = Math.max(b, p[1]); } for (const w of [a, b]) if (w > wmin + 1e-3 && w < wmax - 1e-3 && ws.every((x) => Math.abs(x - w) > 1e-3)) ws.push(w); }
    ws.sort((a, b) => a - b);
    const inset = span * 1e-4, edges = ws.map((w, i) => { const wq = i === 0 ? w + inset : (i === ws.length - 1 ? w - inset : w), e = extentAt(all, wq) || extentAt(all, w) || [0, 0]; return { w: w, te: e[0], le: e[1] }; });
    const at = (u, w) => add(s.c0, add(mul(s.e1, u), mul(s.e2, w))), out = [];
    const quad = (ua0, ua1, ub0, ub1, wa, wb, n, control, chord, strip, front, cosL) => {
      const area = 0.5 * ((ua0 - ua1) + (ub0 - ub1)) * Math.abs(wb - wa);
      if (area < 1e-10) return;
      const um0 = 0.5 * (ua0 + ub0), um1 = 0.5 * (ua1 + ub1), wm = 0.5 * (wa + wb);
      const Qa = at(ua0 + 0.25 * (ua1 - ua0), wa), Qb = at(ub0 + 0.25 * (ub1 - ub0), wb);
      out.push({ surf: si, Qa: Qa, Qb: Qb, l: sub(Qb, Qa), M: mul(add(Qa, Qb), 0.5), wake: mul(s.e1, -1), C: at(um0 + 0.75 * (um1 - um0), wm), Pc: at(um0 + 0.5 * (um1 - um0), wm), n: n, area: area,
        chord: Math.max(1e-3, chord), control: control, corners: [at(ua0, wa), at(ub0, wb), at(ub1, wb), at(ua1, wa)], strip: strip, front: front && !upright, roundLE: !!s.roundLE, cosL: cosL, e1: s.e1, fill: fillOf(s, ua0, ua1, ub0, ub1, wa, wb),
        alphaS: 0, alphaW: 0, legCore2: 0, wakeA: null, wakeB: null, shareA: null, shareB: null, gs: 0 });
    };
    for (let i = 0; i + 1 < edges.length; i++) {
      const a = edges[i], b = edges[i + 1], wm = 0.5 * (a.w + b.w), ctl = CT.find((c) => extentAt(c.polys, wm)) || null, chord = 0.5 * ((a.le - a.te) + (b.le - b.te));
      const hin = (ed, toward) => { if (!ctl) return ed.te; const t = extentAt(ctl.polys, ed.w + (toward - ed.w) * 1e-3) || extentAt(ctl.polys, wm); return t ? clamp(t[1], ed.te, ed.le) : ed.te; };
      const ha = hin(a, b.w), hb = hin(b, a.w), cosL = Math.abs(b.w - a.w) / Math.max(1e-12, Math.hypot(b.le - a.le, b.w - a.w));
      const tab = ctl && ((ha - a.te) > 1e-4 || (hb - b.te) > 1e-4), nw = tab ? Math.max(1, nc - 1) : nc, ae = tab ? ha : a.te, be = tab ? hb : b.te;
      for (let j = 0; j < nw; j++) { const f0 = j / nw, f1 = (j + 1) / nw; quad(a.le - (a.le - ae) * f0, a.le - (a.le - ae) * f1, b.le - (b.le - be) * f0, b.le - (b.le - be) * f1, a.w, b.w, s.n, null, chord, i, j === 0, cosL); }
      if (tab) quad(ha, a.te, hb, b.te, a.w, b.w, ctl.n, ctl.id, chord, i, false, cosL);
    }
    return { panels: out, span: span, ns: edges.length - 1, nc: nc };
  }
  const FOUR_PI = 4 * Math.PI;
  const CORE2 = 0.0005 * 0.0005; // vortex core radius 0.5 mm, about the paper boundary layer
  function segInd(P, A, B, out, s) { // unit vortex segment A->B, induced velocity at P, scaled by s
    const r1x = P[0] - A[0], r1y = P[1] - A[1], r1z = P[2] - A[2], r2x = P[0] - B[0], r2y = P[1] - B[1], r2z = P[2] - B[2];
    const cx = r1y * r2z - r1z * r2y, cy = r1z * r2x - r1x * r2z, cz = r1x * r2y - r1y * r2x, c2 = cx * cx + cy * cy + cz * cz;
    const r0x = B[0] - A[0], r0y = B[1] - A[1], r0z = B[2] - A[2], r02 = r0x * r0x + r0y * r0y + r0z * r0z;
    if (c2 < 1e-12 * r02 + 1e-24) return;
    const l1 = Math.sqrt(r1x * r1x + r1y * r1y + r1z * r1z), l2 = Math.sqrt(r2x * r2x + r2y * r2y + r2z * r2z);
    const k = s * (r0x * (r1x / l1 - r2x / l2) + r0y * (r1y / l1 - r2y / l2) + r0z * (r1z / l1 - r2z / l2)) / (FOUR_PI * (c2 + CORE2 * r02));
    out[0] += k * cx; out[1] += k * cy; out[2] += k * cz;
  }
  function semiInd(P, A, d, out, s, core2, from) { // unit vortex from A to infinity along unit d, scaled by s; core2: a wider core's square, for points more than from (m) down the leg
    const r1x = P[0] - A[0], r1y = P[1] - A[1], r1z = P[2] - A[2];
    const cx = d[1] * r1z - d[2] * r1y, cy = d[2] * r1x - d[0] * r1z, cz = d[0] * r1y - d[1] * r1x, c2 = cx * cx + cy * cy + cz * cz;
    if (c2 < 1e-14) return;
    const l1 = Math.sqrt(r1x * r1x + r1y * r1y + r1z * r1z), along = d[0] * r1x + d[1] * r1y + d[2] * r1z;
    const k = s * (1 + along / l1) / (FOUR_PI * (c2 + (core2 && along > from ? core2 : CORE2)));
    out[0] += k * cx; out[1] += k * cy; out[2] += k * cz;
  }
  /*
    Trailing legs run aft along the chord direction of their own surface. They follow the strip edges,
    so no leg ever passes through a control point of its own surface, whatever angle the surfaces meet at.
  */
  /* On a matchstick plane a trailing leg stands for the sheet of wake one strip wide behind it, so where it passes another surface
     behind its own strip (in the wake, more than a chord down the leg) it acts with a core half its strip wide (build 81: the edge leg of a wing panel that ended at a boom ran through the fin there, and
     the fin felt a false forward push of 276 mN). On its own surface the leg keeps the paper's core, so each surface solves as before.
     Where two surfaces of one wing meet at a break, their legs start at the same points: those legs run one way, and each surface takes
     the other's as its own, so they cancel to the step in circulation as legs within one surface do. */
  function horseshoe(P, p, out, legCore2, sEval) { // sEval: the surface P lies on; a leg it shares across a break acts on it as its own
    out[0] = out[1] = out[2] = 0;
    const ca = legCore2 && !(p.shareA && p.shareA.has(sEval)) ? legCore2 : 0, cb = legCore2 && !(p.shareB && p.shareB.has(sEval)) ? legCore2 : 0;
    semiInd(P, p.Qa, p.wakeA || p.wake, out, -1, ca, p.chord); segInd(P, p.Qa, p.Qb, out, 1); semiInd(P, p.Qb, p.wakeB || p.wake, out, 1, cb, p.chord);
  }
  /* Jobs (build 86, perf step P3): work too big for one frame is a generator that yields between slices. drain() runs one to
     its end at once, so the same code serves a test, a build view, and a job that a frame runs a slice at a time. */
  const nowMs = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  function drain(g) { let r = g.next(); while (!r.done) r = g.next(); return r.value; }
  const JOB_WORK = 1e5; // multiply-adds between yields: about 0.1 ms on a desktop when the code runs hot, and a few ms on a phone the first time it runs, when it runs cold
  function luDecompose(A, N) { return drain(luDecomposeGen(A, N)); }
  function* luDecomposeGen(A, N) {
    const a = Float64Array.from(A), piv = new Int32Array(N);
    for (let i = 0; i < N; i++) piv[i] = i;
    let work = 0;
    for (let k = 0; k < N; k++) {
      if ((work += (N - k) * (N - k)) > JOB_WORK) { work = 0; yield 'lu'; }
      let p = k, mx = Math.abs(a[k * N + k]);
      for (let i = k + 1; i < N; i++) { const v = Math.abs(a[i * N + k]); if (v > mx) { mx = v; p = i; } }
      if (p !== k) { for (let j = 0; j < N; j++) { const t = a[k * N + j]; a[k * N + j] = a[p * N + j]; a[p * N + j] = t; } const t = piv[k]; piv[k] = piv[p]; piv[p] = t; }
      const d = a[k * N + k];
      if (Math.abs(d) < 1e-300) continue;
      for (let i = k + 1; i < N; i++) { const f = a[i * N + k] / d; a[i * N + k] = f; if (f !== 0) for (let j = k + 1; j < N; j++) a[i * N + j] -= f * a[k * N + j]; }
    }
    return { a: a, piv: piv, N: N };
  }
  function luSolve(lu, b, x) {
    const a = lu.a, piv = lu.piv, N = lu.N;
    for (let i = 0; i < N; i++) x[i] = b[piv[i]];
    for (let i = 0; i < N; i++) { let s = x[i]; for (let j = 0; j < i; j++) s -= a[i * N + j] * x[j]; x[i] = s; }
    for (let i = N - 1; i >= 0; i--) { let s = x[i]; for (let j = i + 1; j < N; j++) s -= a[i * N + j] * x[j]; x[i] = s / a[i * N + i]; }
    return x;
  }
  /* The lattice's solved form (build 92, additive step 2). S is the inverse of the full lattice's influence matrix; its column for a
     panel is one solve with the factors the lattice already keeps, worked out the first time that panel loses its last paper and kept
     from then on. When paper is lost, each lattice panel with no paper left (the dead set D) leaves the solve exactly, with nothing
     solved again: the live panels L solve to G_L = y_L - S_LD S_DD^-1 y_D, where y solves the full lattice with no flow asked of the
     dead panels, and G_D = 0. Only S_DD, a block as small as D, is factored when D changes. A panel with some paper left keeps its
     share of the flow (its fill), as before. */
  function deadSolve(m, G) {
    const dk = m.dk, k = dk.length, N = m.N, S = m.dS, y = m.dz, z = m.dz2;
    for (let t = 0; t < k; t++) y[t] = G[dk[t]];
    luSolve(m.dLU, y, z);
    for (let t = 0; t < k; t++) { const c = S[t], w = z[t]; if (w !== 0) for (let i = 0; i < N; i++) G[i] -= c[i] * w; }
    for (let t = 0; t < k; t++) G[dk[t]] = 0;
  }
  function deadPanels(P) { // the dead set, its columns of the solved form, and the block S_DD, factored (build 92)
    const m = P.model, ps = m.panels, N = m.N, dk = [];
    if (P.fillCov) for (let k = 0; k < N; k++) if (ps[k].fill === 0 && P.fillCov[k]) dk.push(k);
    if (!dk.length) { m.dk = null; return; }
    const k = dk.length, M = new Float64Array(k * k), cols = dk.map((j) => { let c = m.S.get(j); if (!c) { const e = new Float64Array(N); e[j] = 1; c = luSolve(m.lu, e, new Float64Array(N)); m.S.set(j, c); } return c; }); // a column the first time its panel dies
    for (let a = 0; a < k; a++) for (let c = 0; c < k; c++) M[a * k + c] = cols[c][dk[a]];
    m.dLU = luDecompose(M, k); m.dz = new Float64Array(k); m.dz2 = new Float64Array(k); m.dS = cols; m.dk = Int32Array.from(dk);
  }
  function buildModel(surfaces, controls, sticks) { return drain(buildModelGen(surfaces, controls, sticks)); }
  function* buildModelGen(surfaces, controls, sticks) {
    let panels = [], meshes = [];
    const mesh = function* (lat) { panels = []; meshes = []; for (let si = 0; si < surfaces.length; si++) { LAT = lat; const m = meshSurface(surfaces[si], si); LAT = null; meshes.push(m); for (const p of m.panels) panels.push(p); yield 'mesh'; } }; // LAT is set only while one surface is meshed, so no other mesh sees it between slices
    yield* mesh(null);
    if (sticks && panels.length > PHYS.lattice.budget) { // a big matchstick plane: fewer, larger panels, so the step and the trim keep pace (the dart never comes near the budget)
      const L = PHYS.lattice, f = Math.sqrt(L.budget / panels.length);
      yield* mesh({ strip: L.strip / f, chord: L.chord / f, maxStrips: Math.max(2, Math.floor(L.maxStrips * f)), maxChord: Math.max(1, Math.floor(L.maxChord * f)) });
    }
    // stall onset from aspect ratio: horizontal surfaces count as one wing, upright ones stand alone
    let xmin = Infinity, xmax = -Infinity, ah = 0;
    surfaces.forEach((s, si) => {
      if (Math.abs(s.n[2]) < 0.7) return;
      for (const p of panels) if (p.surf === si) for (const c of p.corners) { xmin = Math.min(xmin, c[0]); xmax = Math.max(xmax, c[0]); }
      for (const p of panels) if (p.surf === si) ah += p.area;
    });
    const arWing = ah > 0 ? (xmax - xmin) * (xmax - xmin) / ah : 1;
    surfaces.forEach((s, si) => {
      let a = 0; for (const p of panels) if (p.surf === si) a += p.area;
      s.aspect = Math.abs(s.n[2]) >= 0.7 ? arWing : meshes[si].span * meshes[si].span / Math.max(a, 1e-9);
      s.alphaS = (PHYS.plate.stallBase + PHYS.plate.stallLowAR * Math.exp(-s.aspect / PHYS.plate.stallARScale)) * D2R;
    });
    for (const p of panels) { p.alphaS = surfaces[p.surf].alphaS; p.alphaW = PHYS.plate.stallWidth * D2R; p.legCore2 = 0.25 * dot(p.l, p.l); } // a leg's sheet core: half its strip wide
    if (sticks) { // legs that start at one point on surfaces that meet at a break: one direction, and each surface's own
      const at = new Map(), kq = (q) => Math.round(q[0] * 2000) + ',' + Math.round(q[1] * 2000) + ',' + Math.round(q[2] * 2000);
      for (const p of panels) for (const e of ['A', 'B']) { const k = kq(e === 'A' ? p.Qa : p.Qb); if (!at.has(k)) at.set(k, []); at.get(k).push([p, e]); }
      for (const list of at.values()) { const ss = new Set(list.map((x) => x[0].surf)); if (ss.size < 2) continue; let d = [0, 0, 0]; for (const x of list) d = add(d, x[0].wake); d = norm(d); for (const x of list) { x[0]['wake' + x[1]] = d; x[0]['share' + x[1]] = ss; } }
    }
    const sid = new Map();
    for (const p of panels) { const k = p.surf + ':' + p.strip; if (!sid.has(k)) sid.set(k, sid.size); p.gs = sid.get(k); }
    for (const p of panels) { const f = p.fill, c = p.control; p.fill = 0.5; p.fill = f; p.control = ''; p.control = c; } // a break writes a panel's fill in flight, and a loose part its control: written once here, these fields are ones the compiled lattice code knows can change (build 86: the first break and the first shear each threw that code away, and a few steps ran ten times slower)
    const N = panels.length, A = new Float64Array(N * N), Wx = new Float64Array(N * N), Wy = new Float64Array(N * N), Wz = new Float64Array(N * N), t = [0, 0, 0];
    for (let i = 0; i < N; i++) {
      const Ci = panels[i].C, ni = panels[i].n, Mi = panels[i].M;
      for (let j = 0; j < N; j++) {
        const lc = sticks && !DEBUG.noLegCore && panels[j].surf !== panels[i].surf ? panels[j].legCore2 : 0, si = panels[i].surf; // another surface's wake leg: its sheet's core
        horseshoe(Ci, panels[j], t, lc, si); A[i * N + j] = t[0] * ni[0] + t[1] * ni[1] + t[2] * ni[2];
        horseshoe(Mi, panels[j], t, lc, si); Wx[i * N + j] = t[0]; Wy[i * N + j] = t[1]; Wz[i * N + j] = t[2];
      }
      if (i & 1) yield 'influence';
    }
    const lu = yield* luDecomposeGen(A, N);
    return { ws: new Float64Array(N), Rmap: new Map(), cover: null, dead: null, deadSkin: null, S: new Map(), dk: null, dS: null, dLU: null, dz: null, dz2: null, // filled in later, but here from the start, so every model has one shape (build 86); S, dk...: the solved form's columns, and the panels with no paper left (build 92)
      pn: new Float64Array(N), pf: sticks ? new Float64Array(3 * N) : null, sticks: sticks || null, surfaces: surfaces, panels: panels, N: N, lu: lu, Wx: Wx, Wy: Wy, Wz: Wz, controls: controls || {}, arWing: arWing,
      b: new Float64Array(N), G: new Float64Array(N), nrm: panels.map((p) => p.n), nStrips: sid.size,
      T: new Float64Array(sid.size), Ns: new Float64Array(sid.size), KJ: new Float64Array(3 * N) };
  }

  /*
    Aerodynamic force and moment about the CG, in body axes.
    vb: CG velocity, wb: body rates, windB: air velocity (all body axes). defl: radians per control.
  */
  function aero(model, vb, wb, windB, defl, windAt, fio) { // fio: a bending frame's panel normals and speeds (in), and panel forces (out)
    const P = model.panels, N = model.N, b = model.b, G = model.G, nrm = model.nrm, rho = PHYS.air.rho, nu = PHYS.air.nu;
    const R = model.Rmap; R.clear(); // each control's turn, by its name: a map, so a loose part's new zone gives no object a new shape (build 86)
    for (const id in model.controls) { const d = defl && defl[id] ? defl[id] : 0; if (d) R.set(id, rotm(model.controls[id].axisInc, d)); }
    for (let k = 0; k < N; k++) { const c = P[k].control, nb = fio ? fio.N[k] : P[k].n, Rc = c ? R.get(c) : undefined; nrm[k] = Rc ? mv(Rc, nb) : nb; }
    const fv = fio ? fio.V : null; // each panel's own speed as the frame bends
    // air velocity relative to the paper at body point r; with windAt, gusts vary across the plane
    const uAt = windAt ? (r) => { const w = windAt(r); return [w[0] - (vb[0] + wb[1] * r[2] - wb[2] * r[1]), w[1] - (vb[1] + wb[2] * r[0] - wb[0] * r[2]), w[2] - (vb[2] + wb[0] * r[1] - wb[1] * r[0])]; }
      : (r) => [windB[0] - (vb[0] + wb[1] * r[2] - wb[2] * r[1]), windB[1] - (vb[1] + wb[2] * r[0] - wb[0] * r[2]), windB[2] - (vb[2] + wb[0] * r[1] - wb[1] * r[0])];
    for (let i = 0; i < N; i++) { const u = uAt(P[i].C), n = nrm[i]; if (fv) { u[0] -= fv[3 * i]; u[1] -= fv[3 * i + 1]; u[2] -= fv[3 * i + 2]; } b[i] = -(u[0] * n[0] + u[1] * n[1] + u[2] * n[2]); }
    const dk = model.dk; if (dk) for (let t = 0; t < dk.length; t++) b[dk[t]] = 0; // a panel with no paper left holds no flow (build 92)
    luSolve(model.lu, b, G);
    if (dk) deadSolve(model, G); // and leaves the solve exactly
    let Fx = 0, Fy = 0, Fz = 0, Mx = 0, My = 0, Mz = 0, stalled = 0, attached = 1;
    const by = model.diag ? model.surfaces.map(() => [0, 0, 0, 0, 0, 0]) : null;
    const Wx = model.Wx, Wy = model.Wy, Wz = model.Wz, T = model.T, Ns = model.Ns, KJ = model.KJ;
    T.fill(0); Ns.fill(0);
    // each panel's attached share, from its own angle to the local air (the same blend as below). On a matchstick plane a
    // stalled panel's circulation induces only that share on the others (build 72): a wing falling flat no longer drives
    // huge sideways forces on its fins through an attached-flow circulation it does not have
    const ws = model.ws || (model.ws = new Float64Array(N)), shareInd = !!model.sticks;
    for (let k = 0; k < N; k++) { const p = P[k], n = nrm[k], uc = uAt(p.Pc); if (fv) { uc[0] -= fv[3 * k]; uc[1] -= fv[3 * k + 1]; uc[2] -= fv[3 * k + 2]; } const un = uc[0] * n[0] + uc[1] * n[1] + uc[2] * n[2], ut = Math.hypot(uc[0] - un * n[0], uc[1] - un * n[1], uc[2] - un * n[2]); ws[k] = 1 / (1 + Math.exp((Math.abs(Math.atan2(un, ut)) - p.alphaS) / p.alphaW)); }
    // pass 1: Kutta-Joukowski force on each bound vortex; each strip sums its leading-edge thrust
    for (let k = 0; k < N; k++) {
      const p = P[k], n = nrm[k], m = p.M;
      const u0 = uAt(m);
      let ux = u0[0], uy = u0[1], uz = u0[2];
      if (fv) { ux -= fv[3 * k]; uy -= fv[3 * k + 1]; uz -= fv[3 * k + 2]; }
      const row = k * N;
      if (shareInd) for (let j = 0; j < N; j++) { const g = G[j] * ws[j] * P[j].fill; ux += Wx[row + j] * g; uy += Wy[row + j] * g; uz += Wz[row + j] * g; }
      else for (let j = 0; j < N; j++) { const g = G[j]; ux += Wx[row + j] * g; uy += Wy[row + j] * g; uz += Wz[row + j] * g; }
      const l = p.l, g = rho * G[k];
      const fx = g * (uy * l[2] - uz * l[1]), fy = g * (uz * l[0] - ux * l[2]), fz = g * (ux * l[1] - uy * l[0]);
      KJ[3 * k] = fx; KJ[3 * k + 1] = fy; KJ[3 * k + 2] = fz;
      Ns[p.gs] += fx * n[0] + fy * n[1] + fz * n[2];
      if (!p.control) T[p.gs] += fx * p.e1[0] + fy * p.e1[1] + fz * p.e1[2];
    }
    // pass 2: thin paper keeps only the normal force. The thrust a strip would get from leading-edge
    // suction becomes vortex lift at its leading edge instead (Lamar's form of the Polhamus analogy).
    for (let k = 0; k < N; k++) {
      const p = P[k], n = nrm[k], m = p.M;
      const fn = KJ[3 * k] * n[0] + KJ[3 * k + 1] * n[1] + KJ[3 * k + 2] * n[2];
      let nVortex = fn;
      if (p.front && !DEBUG.noSuction && T[p.gs] > 0) nVortex += (Ns[p.gs] >= 0 ? 1 : -1) * T[p.gs] / Math.max(p.cosL, 0.15);
      const uc = uAt(p.Pc);
      if (fv) { uc[0] -= fv[3 * k]; uc[1] -= fv[3 * k + 1]; uc[2] -= fv[3 * k + 2]; }
      const un = uc[0] * n[0] + uc[1] * n[1] + uc[2] * n[2];
      const tx = uc[0] - un * n[0], ty = uc[1] - un * n[1], tz = uc[2] - un * n[2], ut = Math.hypot(tx, ty, tz);
      const alpha = Math.atan2(un, ut), q = 0.5 * rho * (un * un + ut * ut);
      const w = 1 / (1 + Math.exp((Math.abs(alpha) - p.alphaS) / p.alphaW));
      if (w < 0.5) stalled += p.area;
      if (w < attached && Math.abs(n[2]) >= 0.7) attached = w; // the lifting panels' flow: 1 fully attached, 0 a flat plate
      const nForce = w * nVortex + (1 - w) * PHYS.plate.cn90 * q * p.area * Math.sin(alpha);
      model.pn[k] = nForce; // each panel's normal force, kept for the paper's creases
      const re = Math.max(ut * p.chord / nu, 100), cf = 1.328 / Math.sqrt(re), ff = cf * rho * ut * p.area; // both sides
      // a round leading edge (a matchstick) keeps its suction: the whole Kutta-Joukowski force, as in attached flow
      const pf = (1 - w) * PHYS.plate.cn90 * q * p.area * Math.sin(alpha);
      const Fn = p.roundLE ? [w * KJ[3 * k] + n[0] * pf, w * KJ[3 * k + 1] + n[1] * pf, w * KJ[3 * k + 2] + n[2] * pf] : [n[0] * nForce, n[1] * nForce, n[2] * nForce], Ff = [tx * ff, ty * ff, tz * ff];
      if (shareInd && p.fill < 1) for (let d = 0; d < 3; d++) { Fn[d] *= p.fill; Ff[d] *= p.fill; } // only the paper under the panel pushes
      const ap = lerp(p.Pc, m, w);
      if (model.pf) { model.pf[3 * k] = Fn[0] + Ff[0]; model.pf[3 * k + 1] = Fn[1] + Ff[1]; model.pf[3 * k + 2] = Fn[2] + Ff[2]; } // each panel's own push, for the cut loads (build 74)
      if (fio) { fio.pf[3 * k] = Fn[0] + Ff[0]; fio.pf[3 * k + 1] = Fn[1] + Ff[1]; fio.pf[3 * k + 2] = Fn[2] + Ff[2]; }
      Fx += Fn[0] + Ff[0]; Fy += Fn[1] + Ff[1]; Fz += Fn[2] + Ff[2];
      Mx += ap[1] * Fn[2] - ap[2] * Fn[1] + p.Pc[1] * Ff[2] - p.Pc[2] * Ff[1];
      My += ap[2] * Fn[0] - ap[0] * Fn[2] + p.Pc[2] * Ff[0] - p.Pc[0] * Ff[2];
      Mz += ap[0] * Fn[1] - ap[1] * Fn[0] + p.Pc[0] * Ff[1] - p.Pc[1] * Ff[0];
      if (by) {
        const s = by[p.surf], F = [Fn[0] + Ff[0], Fn[1] + Ff[1], Fn[2] + Ff[2]];
        s[0] += F[0]; s[1] += F[1]; s[2] += F[2];
        s[3] += ap[1] * Fn[2] - ap[2] * Fn[1] + p.Pc[1] * Ff[2] - p.Pc[2] * Ff[1];
        s[4] += ap[2] * Fn[0] - ap[0] * Fn[2] + p.Pc[2] * Ff[0] - p.Pc[0] * Ff[2];
        s[5] += ap[0] * Fn[1] - ap[1] * Fn[0] + p.Pc[0] * Ff[1] - p.Pc[1] * Ff[0];
      }
    }
    const uMid = (r) => [windB[0] - (vb[0] + wb[1] * r[2] - wb[2] * r[1]), windB[1] - (vb[1] + wb[2] * r[0] - wb[0] * r[2]), windB[2] - (vb[2] + wb[0] * r[1] - wb[1] * r[0])];
    if (model.sticks) for (let si = 0; si < model.sticks.length; si++) { // matchsticks: cross-flow drag on each, at its middle (a dead one has none)
      const st = model.sticks[si]; if (model.dead && model.dead[si]) continue;
      const u = uMid(st.mid), ua = u[0] * st.d[0] + u[1] * st.d[1] + u[2] * st.d[2], px = u[0] - ua * st.d[0], py = u[1] - ua * st.d[1], pz = u[2] - ua * st.d[2];
      const k = 0.5 * rho * st.cd * st.w * st.L * Math.hypot(px, py, pz), f = [k * px, k * py, k * pz];
      Fx += f[0]; Fy += f[1]; Fz += f[2];
      Mx += st.mid[1] * f[2] - st.mid[2] * f[1]; My += st.mid[2] * f[0] - st.mid[0] * f[2]; Mz += st.mid[0] * f[1] - st.mid[1] * f[0];
    }
    if (model.cover) for (const cv of model.cover) { if (model.deadSkin && cv.k >= 0 && model.deadSkin[cv.k]) continue; // covering paper on a truss: skin friction along it, no lift (lost paper has none)
      const u = uMid(cv.c), n = cv.n, un = u[0] * n[0] + u[1] * n[1] + u[2] * n[2], tx = u[0] - un * n[0], ty = u[1] - un * n[1], tz = u[2] - un * n[2], ut = Math.hypot(tx, ty, tz);
      const k = 0.5 * rho * ut * cv.area * 1.328 / Math.sqrt(Math.max(ut * cv.chord / nu, 100)), f = [k * tx, k * ty, k * tz];
      Fx += f[0]; Fy += f[1]; Fz += f[2];
      Mx += cv.c[1] * f[2] - cv.c[2] * f[1]; My += cv.c[2] * f[0] - cv.c[0] * f[2]; Mz += cv.c[0] * f[1] - cv.c[1] * f[0];
    }
    return { F: [Fx, Fy, Fz], M: [Mx, My, Mz], stalledArea: stalled, attached: attached, bySurface: by };
  }

  /* ---------- the plane ---------- */
  function makePlane(res) {
    const controls = {};
    for (const id in res.hinges) {
      if (id.indexOf('trim') !== 0) continue;
      const f = res.folds.find((x) => x.id === id);
      controls[id] = { id: id, axisInc: res.hinges[id].axisInc, A: res.hinges[id].A, B: res.hinges[id].B, fold: f.angle };
    }
    const surfaces = surfacesOf(res), model = buildModel(surfaces, controls);
    const rp = model.panels.filter((q) => q.control === 'rudder');
    if (rp.length) { // hinge at the front of the rudder row, upright; turning about +z swings the trailing edge to the right
      let zmin = Infinity, zmax = -Infinity, yh = 0;
      for (const q of rp) for (const c of [q.corners[0], q.corners[1]]) { zmin = Math.min(zmin, c[2]); zmax = Math.max(zmax, c[2]); yh += c[1]; }
      yh /= 2 * rp.length;
      controls.rudder = { id: 'rudder', axisInc: [0, 0, 1], A: [0, yh, zmin], B: [0, yh, zmax], fold: 0, hingeY: yh };
    }
    const m = res.mass.m, I = res.mass.Ib.slice();
    const pts = [];
    for (const F of res.pose.faces) for (const v of F.V) pts.push(res.mass.toBody(v));
    let area = 0, xmin = Infinity, xmax = -Infinity;
    for (const s of surfaces) if (Math.abs(s.n[2]) >= 0.7) area += s.area;
    for (const p of pts) { xmin = Math.min(xmin, p[0]); xmax = Math.max(xmax, p[0]); }
    const dref = flowRef(res);
    const reach = pts.reduce((s, p) => Math.max(s, len(p)), 0);
    return { res: res, model: model, m: m, I: I, Iinv: inv3(I), c: [0, 0, 0], pts: pts, reach: reach, controls: controls, wingArea: area, span: xmax - xmin, dref: dref, wingIncidence: Math.atan2(dref[2], dref[1]) }; // c: the balance point from the body's origin, which for a paper plane is the balance point itself
  }
  function planeFromList(list) {
    const r = FBF.solve(list);
    if (!r.ok) return { err: r.err };
    return makePlane(r);
  }

  /* ---------- steady flight and the trim solver (spec A8) ---------- */
  /* Body -> world for path angle gamma, heading psi (positive turns left), bank phi, attack alpha, sideslip beta. */
  function bodyToWorld(alpha, beta, phi, gamma, psi) {
    const d = [-Math.sin(psi) * Math.cos(gamma), Math.cos(psi) * Math.cos(gamma), Math.sin(gamma)];
    const x0 = [Math.cos(psi), Math.sin(psi), 0], z0 = cross(x0, d);
    const xw = sub(mul(x0, Math.cos(phi)), mul(z0, Math.sin(phi))), zw = add(mul(x0, Math.sin(phi)), mul(z0, Math.cos(phi)));
    const W = [xw[0], d[0], zw[0], xw[1], d[1], zw[1], xw[2], d[2], zw[2]];
    const ca = Math.cos(alpha), sa = Math.sin(alpha), cb = Math.cos(beta), sb = Math.sin(beta);
    const Rz = [cb, -sb, 0, sb, cb, 0, 0, 0, 1], Rx = [1, 0, 0, 0, ca, -sa, 0, sa, ca];
    return mm(W, mm(Rz, Rx));
  }
  /* The trim's pitch share (Tony, build 71: the auto trim uses whatever tabs it needs). Each surface that pitches the plane
     (the two wing tabs, the tail's elevator) takes a share of the pitch trim in proportion to how hard it pitches the plane,
     so the least total bend trims it: a tail far behind does most of the work, wing tabs near the balance point little. */
  function aeroAtC(P, a) { return P.c ? sub(a.M, cross(P.c, a.F)) : a.M; } // the air's moment about the balance point, from the moment about the body's origin (build 91: a matchstick plane's origin stays put on its airframe)
  function pitchShare(P) { return P._pitch || drain(pitchShareGen(P)); }
  function* pitchShareGen(P) { // yields after each look at the air
    if (P._pitch) return P._pitch;
    const V = 4, a = 4 * D2R, vb = [0, V * Math.cos(a), -V * Math.sin(a)], h = 0.01, M = (d) => aeroAtC(P, aero(P.model, vb, [0, 0, 0], [0, 0, 0], d))[0];
    let pT = 0, pE = 0;
    if (P.controls.trimL && P.controls.trimR) { const u = M({ trimL: h, trimR: h }); yield 'pitch share'; pT = (u - M({ trimL: -h, trimR: -h })) / (4 * h); yield 'pitch share'; } // per wing tab
    if (P.controls.elev) { const u = M({ elev: h }); yield 'pitch share'; pE = (u - M({ elev: -h })) / (2 * h); yield 'pitch share'; }
    const top = Math.max(Math.abs(pT), Math.abs(pE));
    return (P._pitch = top > 0 ? { tab: pT / top, elev: pE / top } : { tab: 1, elev: 0 });
  }
  function deflFor(P, ds, dd) { // the trim: the pitch trim ds spread over the wing tabs and the elevator by their share, and the wing tabs apart (dd) for roll
    const d = {}, sh = pitchShare(P);
    if (P.controls.trimL) d.trimL = sh.tab * ds + dd;
    if (P.controls.trimR) d.trimR = sh.tab * ds - dd;
    if (P.controls.elev && sh.elev) d.elev = sh.elev * ds;
    return d;
  }
  function trimResidual(P, alpha, x) {
    const V = x[0], gamma = x[1], beta = x[2], phi = x[3];
    const R = bodyToWorld(alpha, beta, phi, gamma, 0);
    const vb = [V * Math.sin(beta), V * Math.cos(beta) * Math.cos(alpha), -V * Math.cos(beta) * Math.sin(alpha)];
    const a = aero(P.model, vb, [0, 0, 0], [0, 0, 0], deflFor(P, x[4], x[5]));
    const W = P.m * PHYS.g, gb = mtv(R, [0, 0, -W]), Lr = 0.1, Mc = aeroAtC(P, a); // the moment about the balance point, where the weight acts
    return [(a.F[0] + gb[0]) / W, (a.F[1] + gb[1]) / W, (a.F[2] + gb[2]) / W, Mc[0] / (W * Lr), Mc[1] / (W * Lr), Mc[2] / (W * Lr)];
  }
  function solveN(J, r) { // Gaussian elimination, n x n
    const n = r.length, A = J.map((row, i) => row.concat([r[i]]));
    for (let k = 0; k < n; k++) {
      let p = k; for (let i = k + 1; i < n; i++) if (Math.abs(A[i][k]) > Math.abs(A[p][k])) p = i;
      if (Math.abs(A[p][k]) < 1e-14) return null;
      const t = A[k]; A[k] = A[p]; A[p] = t;
      for (let i = k + 1; i < n; i++) { const f = A[i][k] / A[k][k]; for (let j = k; j <= n; j++) A[i][j] -= f * A[k][j]; }
    }
    const x = new Array(n).fill(0);
    for (let i = n - 1; i >= 0; i--) { let s = A[i][n]; for (let j = i + 1; j < n; j++) s -= A[i][j] * x[j]; x[i] = s / A[i][i]; }
    return x;
  }
  const n2 = (r) => Math.sqrt(r.reduce((s, v) => s + v * v, 0));
  function newtonTrim(P, alpha, x0) { return drain(newtonTrimGen(P, alpha, x0)); }
  function* newtonTrimGen(P, alpha, x0) { // yields after each look at the air (one lattice solve)
    let x = x0.slice(), r = trimResidual(P, alpha, x), rn = n2(r);
    yield 'trim';
    const h = [1e-5, 1e-6, 1e-6, 1e-6, 1e-6, 1e-6];
    for (let it = 0; it < 30 && rn > 1e-11; it++) {
      const J = [[], [], [], [], [], []];
      for (let j = 0; j < 6; j++) {
        const xp = x.slice(); xp[j] += h[j];
        const rp = trimResidual(P, alpha, xp);
        yield 'trim';
        for (let i = 0; i < 6; i++) J[i][j] = (rp[i] - r[i]) / h[j];
      }
      const dx = solveN(J, r.map((v) => -v));
      if (!dx) return null;
      let t = 1, moved = false;
      for (let ls = 0; ls < 14; ls++) {
        const xn = x.map((v, i) => v + t * dx[i]);
        if (xn[0] > 0.3 && xn[0] < 60 && xn[1] < 0.5 && xn[1] > -1.5) {
          const rr = trimResidual(P, alpha, xn), nn = n2(rr);
          yield 'trim';
          if (nn < rn) { x = xn; r = rr; rn = nn; moved = true; break; }
        }
        t *= 0.5;
      }
      if (!moved) break;
    }
    return rn < 1e-7 ? { x: x, rn: rn } : null;
  }
  function tabTargets(P, x) {
    const t = {};
    for (const id in P.controls) {
      const d = deflFor(P, x[4], x[5])[id];
      t[id] = P.controls[id].fold + (d === undefined ? 0 : d / D2R);
    }
    return t;
  }
  /* Static margin at a trim state: how far the neutral point sits behind the CG, in mean chords. */
  function staticMargin(P, alpha, x) {
    const h = 0.002, V = x[0], b = x[2], defl = deflFor(P, x[4], x[5]);
    const at = (a) => aero(P.model, [V * Math.sin(b), V * Math.cos(b) * Math.cos(a), -V * Math.cos(b) * Math.sin(a)], [0, 0, 0], [0, 0, 0], defl);
    const A = at(alpha + h), B = at(alpha - h);
    const lift = (r, a) => r.F[2] * Math.cos(a) + r.F[1] * Math.sin(a);
    const dL = (lift(A, alpha + h) - lift(B, alpha - h)) / (2 * h), dM = (aeroAtC(P, A)[0] - aeroAtC(P, B)[0]) / (2 * h);
    return -dM / dL / (P.wingArea / Math.max(P.span, 1e-3));
  }
  /*
    Correct trim: the best steady straight glide among the stable ones (static margin of at least
    PHYS.trim.minStaticMargin), tabs inside their range. A plane cannot hold an unstable glide hands-off.
    If no glide is stable, the best glide stands and the result says it is unstable.
  */
  function findTrim(P) { return drain(findTrimGen(P)); }
  function* findTrimGen(P) {
    yield* pitchShareGen(P);
    const S = P.wingArea || 0.02;
    let guess = P.glide && P.glide.V && P.glide.glide > 0 ? [P.glide.V, -Math.atan(1 / P.glide.glide), 0, 0, 0, 0] : [Math.sqrt(2 * P.m * PHYS.g / (PHYS.air.rho * S * 0.12)), -0.2, 0, 0, 0, 0];
    let stableOnly = true;
    const evalAt = function* (deg) {
      const r = yield* newtonTrimGen(P, deg * D2R, guess);
      if (!r) return { ld: -Infinity, raw: -Infinity, deg: deg };
      const tg = tabTargets(P, r.x);
      for (const id in tg) if (tg[id] < PHYS.tab.min || tg[id] > PHYS.tab.max) return { ld: -Infinity, raw: -Infinity, deg: deg };
      guess = r.x;
      const vb = [r.x[0] * Math.sin(r.x[2]), r.x[0] * Math.cos(r.x[2]) * Math.cos(deg * D2R), -r.x[0] * Math.cos(r.x[2]) * Math.sin(deg * D2R)];
      const ar = aero(P.model, vb, [0, 0, 0], [0, 0, 0], deflFor(P, r.x[4], r.x[5]));
      yield 'trim';
      if (ar.stalledArea > 0 || ar.attached < PHYS.trim.attached) return { ld: -Infinity, raw: -Infinity, deg: deg, stall: true }; // no part of the wing stalled, and the flow on every lifting panel stays mostly attached
      const ld = -1 / Math.tan(r.x[1]), sm = staticMargin(P, deg * D2R, r.x);
      yield 'trim';
      const ok = !stableOnly || sm >= PHYS.trim.minStaticMargin;
      return { ld: ok ? ld : -Infinity, raw: ld, sm: sm, deg: deg, x: r.x, rn: r.rn };
    };
    let best = { ld: -Infinity };
    const scan = [];
    let stallRun = 0; for (let d = -4; d <= 30; d += 1) { const e = yield* evalAt(d); scan.push(e); if (e.ld > best.ld) best = e; stallRun = e.stall ? stallRun + 1 : 0; if (stallRun >= 3) break; } // past three angles in a row where it trims but the flow comes off, every higher angle does too and counts for nothing (build 74: the scan cost seconds on a big plane)
    if (!Number.isFinite(best.ld)) { // no stable glide: take the best glide and say so
      stableOnly = false;
      for (const e of scan) if (Number.isFinite(e.raw) && e.raw > (Number.isFinite(best.ld) ? best.ld : -Infinity)) best = Object.assign({}, e, { ld: e.raw });
      if (!Number.isFinite(best.ld)) return { ok: false, err: 'no steady glide between -4 and 30 degrees of attack', scan: scan };
    }
    let lo = Math.max(0.5, best.deg - 1), hi = best.deg + 1;
    const gr = (Math.sqrt(5) - 1) / 2;
    guess = best.x;
    let c = hi - gr * (hi - lo), d = lo + gr * (hi - lo), fc = yield* evalAt(c), fd = yield* evalAt(d);
    for (let i = 0; i < 18; i++) {
      if (fc.ld > fd.ld) { hi = d; d = c; fd = fc; c = hi - gr * (hi - lo); fc = yield* evalAt(c); }
      else { lo = c; c = d; fc = fd; d = lo + gr * (hi - lo); fd = yield* evalAt(d); }
    }
    const fin = fc.ld > fd.ld ? fc : fd, top = fin.ld > best.ld ? fin : best;
    const x = top.x, smTop = staticMargin(P, top.deg * D2R, x);
    yield 'trim';
    return {
      ok: true, alpha: top.deg * D2R, V: x[0], gamma: x[1], beta: x[2], phi: x[3], ds: x[4], dd: x[5], ld: top.ld, residual: top.rn,
      tabTarget: tabTargets(P, x), sink: x[0] * Math.sin(-x[1]), sm: smTop, stable: stableOnly, scan: scan.map((e) => ({ deg: e.deg, ld: e.raw, sm: e.sm }))
    };
  }
  /* The trim of a plane rebuilt after a break or a mend (build 86, perf step P3): it is the old plane less a few parts (or plus a
     few), so its trim lies near the old one. One Newton solve from the old trim, at the old attack, finds it: a few dozen looks at
     the air instead of the full search's hundreds. null when that solve fails, leaves the tabs' range, or is not stable: then the
     full search runs. */
  function* warmTrimGen(P, old) {
    if (!old || !old.ok || typeof old.alpha !== 'number') return null;
    yield* pitchShareGen(P);
    const r = yield* newtonTrimGen(P, old.alpha, [old.V, old.gamma, old.beta, old.phi, old.ds, old.dd]);
    if (!r) return null;
    const tg = tabTargets(P, r.x);
    for (const id in tg) if (tg[id] < PHYS.tab.min || tg[id] > PHYS.tab.max) return null;
    const sm = staticMargin(P, old.alpha, r.x);
    yield 'trim';
    if (!(sm >= PHYS.trim.minStaticMargin)) return null;
    const x = r.x;
    return { ok: true, alpha: old.alpha, V: x[0], gamma: x[1], beta: x[2], phi: x[3], ds: x[4], dd: x[5], ld: -1 / Math.tan(x[1]), residual: r.rn, tabTarget: tg, sink: x[0] * Math.sin(-x[1]), sm: sm, stable: true, scan: [], warm: true };
  }

  /* ---------- slingshot (spec D3, D4) and valley ---------- */
  function slingSpeed(draw, m) { const S = PHYS.sling; return Math.sqrt(S.efficiency * S.k * draw * draw / (m + S.bandMass / 3)); }
  function notchDraw(V, m) { const S = PHYS.sling; return V * Math.sqrt((m + S.bandMass / 3) / (S.efficiency * S.k)); }
  function swayAmp(draw) { return PHYS.sling.swayDegPerN * PHYS.sling.k * draw * D2R; } // radians
  /*
    The course: an endless valley that falls away ahead and winds from side to side. Its floor falls at the
    reference dart's glide over the ground in the canopy headwind, a share steeper by the course margin, so a
    trimmed dart glides on and a bounce costs only speed. Trees stand loose along the valley, and matchsticks and
    rubber bands float between them. At the run's time mark a flat runway opens ahead.
    opts (tests only): trees, pickups and thermals as lists, or false for none; bends: false for a straight valley.
  */
  function makeCourse(dartTrim, seed, opts) {
    const C = PHYS.course, W = PHYS.wind, o = opts || {}, river = o.kind === 'river';
    // The paper run's floor falls 5% steeper than the reference dart's glide over the ground in the canopy headwind, so a good
    // dart flies on. The river's floor falls 5% less steeply than the sample matchstick plane's glide in the river's calm air,
    // so a plane sinks slowly toward it and needs its bands and the thermals to go on.
    const ground = river ? PHYS.course.riverLd : (dartTrim.V * Math.cos(dartTrim.gamma) - W.canopyWind) / dartTrim.sink;
    const slope = (river ? 1 - C.margin : 1 + C.margin) / ground;
    const course = { slope: slope, seed: seed, runway: null };
    const center = o.bends === false ? () => 0 : (y) => {
      const ramp = clamp((y - (o.kind === 'river' ? 60 : 30)) / 80, 0, 1), L = C.bendLen;
      return ramp * C.bendAmp * (Math.sin(2 * Math.PI * y / L) + 0.45 * Math.sin(2 * Math.PI * y / (0.47 * L) + 1.3));
    };
    const rngOf = (k) => { let a = (seed * 1013 + k * 7919 + 12345) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
    const kph = 2 * Math.PI / C.meadow.length, bowl = C.bowl, y00 = river ? 25 : 0; // the river's floor starts at the foot of its canyon wall
    const swing = (y) => slope * (y + C.meadow.share * (1 - Math.cos(kph * y)) / kph); // drop of the floor; its slope is slope * (1 + share * sin)
    // the paper run: the floor's slope swings around the reference glide. The river: a runway's end, a 50 m canyon wall, then the same floor
    const G = C.garage, L = C.runway.length, gY = (k) => (river ? G.every * (k + 1) : G.first + G.every * k); // the garages: a strip on a plateau, then a cliff. The paper run: the same slope below (Tony, build 63). The river: every 5400 m after its start, stairs of long flats (build 64)
    const paperFall = (y) => {
      if (y < G.first) return swing(y);
      const k = Math.floor((y - G.first) / G.every), y0 = gY(k), u = y - y0, below = G.drop * k; // k garages lie wholly behind
      if (u <= L) return swing(y0) + below; // the strip: flat
      if (u <= 2 * L) { const s2 = (u - L) / L, w = s2 * s2 * (3 - 2 * s2); return (1 - w) * (swing(y0) + below) + w * (swing(y) + below + G.drop); } // the cliff
      return swing(y) + below + G.drop;
    };
    const riverFall = (y) => { // the river: its start strip, the canyon wall, then stairs: a long flat, and a cliff after each garage's strip
      if (y <= 0) return 0;
      if (y < 25) { const s2 = y / 25; return G.drop * s2 * s2 * (3 - 2 * s2); }
      const k = Math.floor((y - L) / G.every); if (k < 1) return G.drop; // the cliffs behind: k
      const u = y - (k * G.every + L); if (u < L) { const s2 = u / L; return G.drop * (k + s2 * s2 * (3 - 2 * s2)); }
      return G.drop * (k + 1);
    };
    const nearGarage = (y, m) => { if (y < gY(0) - m) return false; const k = Math.round((y - gY(0)) / G.every); for (const kk of [k - 1, k, k + 1]) { if (kk < 0) continue; const y0 = gY(kk); if (y >= y0 - m && y <= y0 + 2 * L + m) return true; } return false; };
    const fall = river ? riverFall : paperFall;
    const meadow = (y) => clamp(-Math.sin(kph * (y - y00)), 0, 1);           // 1 in the gentlest part of a meadow
    const so = (seed % 997) * 7.31; // each course gets its own hills
    const floorHalf = (yy) => 9 + 3.5 * vnoise2(yy * 0.012 + so, 3.3); // the valley floor's half-width wanders, about 6 to 12 m
    const shape = (x, yy) => { // the cross-section: a gentle floor, then walls that steepen as they climb
      const w = Math.max(0, Math.abs(x - center(yy)) - floorHalf(yy));
      return Math.pow(w, 1.5) * 0.06 * (60 / bowl) * (1 + 0.25 * vnoise2(yy * 0.02 + so, x * 0.01));
    };
    const clampY = (y) => Math.max(y, river ? -60 : -10);
    const h = (x, y) => {
      const yy = clampY(y), dx = Math.abs(x - center(yy));
      if ((river && yy < 25) || nearGarage(yy, 6)) return -fall(yy) + shape(x, yy); // the strips and the cliffs stay clean
      return -fall(yy) + shape(x, yy) + fbm(x * 0.035 + so, yy * 0.035) * (0.3 + Math.min(1, Math.max(0, dx - 10) / 30) * 5) + 0.25 * Math.sin(0.11 * x + 0.07 * yy) * Math.sin(0.05 * yy + 0.4); // ridges and gullies grow up the walls
    };
    const hSmooth = (x, y) => { const yy = clampY(y); return -fall(yy) + shape(x, yy); };
    // thermals: wide columns of rising air over open ground, most often in the meadows, centered in the clear channel
    const thermCells = new Map(), fixedTherms = Array.isArray(o.thermals) ? o.thermals : null;
    const thermAt = (ti) => {
      if (thermCells.has(ti)) return thermCells.get(ti);
      const T = o.kind === 'river' ? C.riverThermal : C.thermal, r = rngOf(100003 + ti), y0 = ti * T.every, out = [];
      if (o.thermals === undefined && y0 >= 30 && r() < T.chance[0] + (T.chance[1] - T.chance[0]) * meadow(y0 + T.every / 2)) {
        const y = y0 + r() * T.every;
        out.push({ x: center(y) + (r() * 2 - 1) * 5, y: y, R: T.radius[0] + r() * (T.radius[1] - T.radius[0]), W: T.core[0] + r() * (T.core[1] - T.core[0]) });
      }
      thermCells.set(ti, out);
      return out;
    };
    const thermOk = (t) => !nearGarage(t.y, 10);
    const updraft = (pt, agl) => {
      let up = 0;
      const each = (t) => { if (!thermOk(t)) return; const q = Math.hypot(pt[0] - t.x, pt[1] - t.y) / t.R; up += t.W * (Math.exp(-q * q) - 0.2 * Math.exp(-((q - 1.8) / 0.6) * ((q - 1.8) / 0.6))); };
      if (fixedTherms) fixedTherms.forEach(each);
      else { const ti = Math.floor(pt[1] / C.thermal.every); for (let k = ti - 1; k <= ti + 1; k++) thermAt(k).forEach(each); }
      return up * clamp(agl / 2, 0, 1) * clamp((C.thermal.top - agl) / 20, 0, 1); // the column starts at the ground and fades at its top
    };
    const normal = (x, y) => { const e = 0.05; return norm([-(h(x + e, y) - h(x - e, y)) / (2 * e), -(h(x, y + e) - h(x, y - e)) / (2 * e), 1]); };
    const slopeFlow = (pt, agl) => { // on a slope that faces the sun, warm air creeps uphill along the ground, in a thin layer
      if (o.kind !== 'river') return [0, 0, 0]; // the paper stage keeps its own air
      const n = normal(pt[0], pt[1]), s = Math.hypot(n[0], n[1]); if (s < C.slope.min || Math.abs(n[0]) < 2 * Math.abs(n[1])) return [0, 0, 0]; // only the valley's side walls: not its floor and banks, nor the canyon's end wall
      const S = C.slope, lit = Math.max(0, (n[0] * S.sun[0] + n[1] * S.sun[1]) / s), U = S.speed * lit * Math.exp(-Math.max(0, agl) / S.depth);
      return [-U * n[0] / s * n[2], -U * n[1] / s * n[2], U * s]; // uphill along the slope: its rise is the slope's sine
    };
    // frozen turbulence: a few eddies from 2 to 30 m, swept along by the mean wind; bigger eddies carry more
    let ws = 1234; const wr = () => { ws = (ws * 1103515245 + 12345) % 2147483648; return ws / 2147483648; };
    const modes = [];
    for (let i = 0; i < 9; i++) {
      const lam = W.gustMin * Math.pow(W.gustMax / W.gustMin, i / 8), th = wr() * 2 * Math.PI, ph = Math.acos(2 * wr() - 1);
      const kd = [Math.sin(ph) * Math.cos(th), Math.sin(ph) * Math.sin(th), Math.cos(ph)];
      modes.push({ k: mul(kd, 2 * Math.PI / lam), a: norm(cross(kd, norm([wr() - 0.5, wr() - 0.5, wr() - 0.5]))), ph: wr() * 2 * Math.PI, w: Math.pow(lam / W.gustMax, 1 / 3) });
    }
    const wnorm = Math.sqrt(modes.reduce((s, m) => s + m.w * m.w, 0) / 2);
    // gusts: each a smooth one-minus-cosine bump in the air that drifts with the wind; s runs along the moving air
    const gustCells = new Map(), GS = W.gust;
    const gustCell = (gi) => {
      if (gustCells.has(gi)) return gustCells.get(gi);
      let a = (seed * 7907 + gi * 104729 + 99991) >>> 0; const r = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      const L = GS.length[0] + r() * (GS.length[1] - GS.length[0]), pk = GS.peak[0] + r() * (GS.peak[1] - GS.peak[0]), ang = r() * 2 * Math.PI;
      const g = { s0: gi * 60 + r() * 20, L: L, A: [pk * Math.cos(ang), pk * 0.3 * (r() - 0.5), pk * 0.6 * Math.sin(ang)] }; // mostly across and up or down
      gustCells.set(gi, g); return g;
    };
    const gustAt = (s) => { const gi = Math.floor(s / 60), out = [0, 0, 0]; for (let k = gi - 1; k <= gi; k++) { const g = gustCell(k), u = s - g.s0; if (u > 0 && u < g.L) { const b = 0.5 * (1 - Math.cos(2 * Math.PI * u / g.L)); out[0] += g.A[0] * b; out[1] += g.A[1] * b; out[2] += g.A[2] * b; } } return out; };
    // the air feels the ground smoothed over 30 m along the valley: wind does not jump from calm to strong at a cliff's edge
    const hAir = (x, y) => (hSmooth(x, y - 15) + hSmooth(x, y - 7.5) + hSmooth(x, y) + hSmooth(x, y + 7.5) + hSmooth(x, y + 15)) / 5;
    // The river's air has no steady wind and no constant turbulence: only a gust now and then, and the thermals
    // ("it should just be occasional gusts"). The paper run keeps a gentle headwind in the canopy, which sets its slope; above the
    // trees its wind is fickle: it swings round, now ahead, now across, now behind (Tony, build 57).
    const steady = river ? 0 : 1, fph = 6.2832 * (((Number(seed) || 0) * 0.6180339) % 1), fickle = (t) => fph + 3.2 * Math.sin(6.2832 * t / 61 + fph) + 2.1 * Math.sin(6.2832 * t / 37 + 2 * fph); // it swings back and forth past a full turn, so head, tail and cross winds come about as often
    const wind = (pt, t) => {
      const agl = pt[2] - hAir(pt[0], pt[1]);
      const top = clamp((agl - W.canopy + 1.5) / 3, 0, 1), climb = clamp((agl - W.canopy) / 10, 0, 1);
      const U = steady * (W.canopyWind + (W.topWind - W.canopyWind) * top * (0.5 + 0.5 * climb));
      const sigma = steady * (W.canopyGust + (W.topGust * U - W.canopyGust) * top);
      let gx = 0, gy = 0, gz = 0;
      if (sigma > 0) for (const m of modes) {
        const s = Math.sin(m.k[0] * pt[0] + m.k[1] * (pt[1] + U * t) + m.k[2] * pt[2] + m.ph) * m.w;
        gx += m.a[0] * s; gy += m.a[1] * s; gz += m.a[2] * s;
      }
      const f = sigma / wnorm, G = gustAt(pt[1] + U * t), gk = (W.gust.canopy + (1 - W.gust.canopy) * top) * clamp(agl / 2, 0, 1);
      const sf = slopeFlow(pt, agl), th = fickle(t), Ut = steady * W.topWind * (0.5 + 0.5 * climb), ux = top * Ut * Math.sin(th), uy = -(1 - top) * steady * W.canopyWind - top * Ut * Math.cos(th);
      return [ux + gx * f + G[0] * gk + sf[0], uy + gy * f + G[1] * gk + sf[1], gz * f * clamp(agl / 2, 0, 1) + G[2] * gk + updraft(pt, agl) + sf[2]]; // a headwind in the canopy, fickle above it; gusts fade at the ground; slopes in the sun lift
    };
    // trees and pickups, laid out cell by cell from the seed
    const cells = new Map();
    const cellAt = (ci) => {
      if (cells.has(ci)) return cells.get(ci);
      const r = rngOf(ci), trees = [], picks = [], y0 = ci * C.cell;
      if (o.trees === undefined && y0 >= 20) {
        const md = 1 - 0.5 * meadow(y0 + C.cell / 2);
        for (let i = 0; i < 6; i++) { // candidate spots: groves and clearings from a slow noise, few trees in the channel, more up the walls
          const y = y0 + r() * C.cell, x = center(y) + (r() * 2 - 1) * 46, dx = Math.abs(x - center(y)), fh = floorHalf(y);
          const grove = clamp(0.5 + 0.9 * fbm(x * 0.02 + so * 0.5, y * 0.02 + 5.1), 0, 1), p = grove * md * (dx < C.channel ? 0.06 : (dx < fh ? 0.3 : 0.62));
          const pick = r(), sp = r(), hz = r(), rb = r();
          if (pick > p) continue;
          const z = h(x, y), H = C.treeHeight[0] - 2 + (C.treeHeight[1] + 2 - C.treeHeight[0] + 2) * Math.pow(hz, 1.6), rB = C.trunkRadius[0] + rb * (C.trunkRadius[1] - C.trunkRadius[0]);
          const conifer = sp < (dx > fh ? 0.42 : 0.22), birch = !conifer && sp > 0.86;
          trees.push(conifer ? growConifer(r, x, y, z, H * 1.1, rB) : growTree(r, x, y, z, H, rB, birch ? 'birch' : 'broadleaf'));
        }
      }
      if (o.trees === undefined && river && y0 >= 30 && r() < 0.14) { // the river: now and then a tree leans over the water or lies across it
        const lie = r() < 0.5, tilt = (lie ? 76 + 10 * r() : 25 + 25 * r()) * D2R, H = C.treeHeight[0] + r() * (C.treeHeight[1] - C.treeHeight[0]);
        const y = y0 + r() * C.cell, side = r() < 0.5 ? -1 : 1, reach = 0.8 * H * Math.sin(tilt), dx = 1.5 + r() * Math.max(0, Math.min(floorHalf(y), reach - 1) - 1.5), x = center(y) + side * dx;
        const az = (r() - 0.5) * 0.6, rB = C.trunkRadius[0] + r() * (C.trunkRadius[1] - C.trunkRadius[0]), z = h(x, y); // it falls toward the far bank, give or take 17 degrees
        trees.push(tipTree(growTree(r, x, y, z, H, rB, r() < 0.2 ? 'birch' : 'broadleaf'), [x, y, z], [-side * Math.cos(az), Math.sin(az), 0], tilt));
      }
      const room0 = 0.6 + (o.span || 0); // m of clear air around a pickup: 0.6 m, plus the plane's span
      if (o.pickups === undefined) { // matchsticks and bands (the river: motor parts) wait in the roomiest holes among the branches
        let k = 1;
        for (const t of trees) {
          if (!t.crown || t.kind === 'conifer' || r() > 0.75) continue;
          let best = null, room = 0; const spots = [];
          for (let i = 0; i < 28; i++) {
            const az = r() * 6.283, el = Math.acos(2 * r() - 1), kk = Math.cbrt(r()) * 0.85, cr = t.crown;
            const p = [cr.c[0] + kk * cr.rx * Math.cos(az) * Math.sin(el), cr.c[1] + kk * cr.rx * Math.sin(az) * Math.sin(el), cr.c[2] + kk * cr.rz * Math.cos(el)];
            if (p[2] < h(p[0], p[1]) + 1.2) continue;
            let gap = Infinity;
            for (const g of t.segs) if (g.depth !== 3) gap = Math.min(gap, len(sub(p, closestOnSeg(p, g.a, g.b))) - g.r);
            spots.push({ p: p, gap: gap }); if (gap > room) { room = gap; best = p; }
          }
          const rk = r(), kindOf = (u) => (river ? (u < 0.4 ? 'band' : (u < 0.8 ? 'blade' : 'wind')) : (u < 0.6 ? 'stick' : 'band')); // the river: blades common enough to build a stock (Tony, build 70)
          if (best && room >= room0) {
            const taken = [best]; picks.push({ id: ci * 100 + (k++), kind: kindOf(rk), p: best, hole: room });
            for (const sp of spots.sort((a, b) => b.gap - a.gap)) { if (taken.length >= 3) break; if (sp.gap >= room0 && taken.every((q) => len(sub(q, sp.p)) >= 1)) { taken.push(sp.p); picks.push({ id: ci * 100 + (k++), kind: kindOf((rk + 0.37 * taken.length) % 1), p: sp.p, hole: sp.gap }); } } // the paper run: up to two more in the next widest gaps (Tony, build 63)
          }
        }
      }
      if (o.pickups === undefined && y0 >= 10 && r() < (river ? 1 : 0.9)) { // the paper run: three times as many as before (Tony, build 63)
        const y = y0 + r() * C.cell, x = center(y) + (r() * 2 - 1) * 8, z = h(x, y) + 0.8 + r() * 3.2;
        const rk = r(), kind = river ? (rk < 0.5 ? 'band' : (rk < 0.75 ? 'blade' : 'wind')) : (rk < 0.6 ? 'stick' : 'band'); // the paper run finds matchsticks, the river finds motor parts
        const p = [x, y, z];
        if (!trees.some((t) => t.segs.some((g) => g.depth !== 3 && len(sub(p, closestOnSeg(p, g.a, g.b))) - g.r < room0))) picks.push({ id: ci * 100 + 99, kind: kind, p: p });
      }
      const c = { trees: trees, picks: picks };
      cells.set(ci, c);
      return c;
    };
    const near = (y, f) => { const ci = Math.floor(y / C.cell); for (let k = ci - 1; k <= ci + 1; k++) f(cellAt(k)); };
    const fixedTrees = Array.isArray(o.trees) ? o.trees : null, fixedPicks = Array.isArray(o.pickups) ? o.pickups : null;
    const eachTree = (y, f) => {
      const ok = (t) => !nearGarage(t.y, 8); // no trees on a garage's strip or cliff
      if (fixedTrees) { for (const t of fixedTrees) if (ok(t)) f(t); return; }
      near(y, (c) => { for (const t of c.trees) if (ok(t)) f(t); });
    };
    course.h = h; course.normal = normal; course.center = center; course.wind = wind; course.meadow = meadow; course.floorHalf = floorHalf;
    course.grove = (x, y) => clamp(0.5 + 0.9 * fbm(x * 0.02 + so * 0.5, y * 0.02 + 5.1), 0, 1);
    course.thermalsIn = (y0, y1) => { if (fixedTherms) return fixedTherms.filter((t) => t.y >= y0 && t.y < y1 && thermOk(t)); const out = []; for (let k = Math.floor(y0 / C.thermal.every); k <= Math.floor(y1 / C.thermal.every); k++) for (const t of thermAt(k)) if (thermOk(t)) out.push(t); return out; };
    course.treesIn = (y0, y1) => { const out = []; if (fixedTrees) return fixedTrees.filter((t) => t.y >= y0 && t.y < y1); for (let k = Math.floor(y0 / C.cell); k <= Math.floor(y1 / C.cell); k++) for (const t of cellAt(k).trees) if (!course.runway || course.river || t.y < course.runway.y - 8) out.push(t); return out; };
    course.picksIn = (y0, y1) => { const out = []; if (fixedPicks) return fixedPicks.filter((q) => q.p[1] >= y0 && q.p[1] < y1); for (let k = Math.floor(y0 / C.cell); k <= Math.floor(y1 / C.cell); k++) for (const q of cellAt(k).picks) out.push(q); return out; };
    course.segsNear = (p, rad) => { const out = []; eachTree(p[1], (t) => { for (const g of t.segs) if (g.depth !== 3 && len(sub(p, closestOnSeg(p, g.a, g.b))) < rad + g.r) out.push(g); }); return out; };
    course.picksNear = (p, rad) => { const out = []; const test = (q) => { if (len(sub(p, q.p)) < rad) out.push(q); };
      if (fixedPicks) fixedPicks.forEach(test); else near(p[1], (c) => c.picks.forEach(test)); return out; };
    if (river) course.runway = { y: -26, x: 0, length: 25, halfWidth: 4 }; // the strip the matchstick plane leaves from
    course.river = river;
    course.runwaysIn = (y0, y1) => { // the strips in a stretch of valley: the river's one to leave from, or the paper run's garages
      const out = [];
      if (river && course.runway && course.runway.y + course.runway.length >= y0 && course.runway.y <= y1) out.push(course.runway); // the river's start strip, then its garages
      for (let k = Math.max(0, Math.floor((y0 - L - G.first) / G.every)); ; k++) { const y = gY(k); if (y > y1) break; if (y + L >= y0) out.push({ y: y, x: center(y), length: L, halfWidth: C.runway.halfWidth, k: k }); }
      return out;
    };
    course.nextRunway = (y) => course.runwaysIn(y, y + G.every + 2 * L)[0] || null;
    course.runwayNear = (x, y) => course.runwaysIn(y - 2 * L, y + 12).find((R) => y >= R.y - 10 && y <= R.y + R.length && Math.abs(x - R.x) <= R.halfWidth + 8) || null; // on a garage's plateau, or just short of it
    course.onRunway = (x, y) => course.runwaysIn(y - 1, y + 1).some((R) => y >= R.y && y <= R.y + R.length && Math.abs(x - R.x) <= R.halfWidth);
    return course;
  }
  /*
    A broadleaf tree. Its crown is an egg of leaves around a trunk that runs up as a leader. Limbs leave the trunk
    in a spiral (137.5 degrees apart, as buds set), bow out and up to the crown's outline, and fork into branches;
    sprays of twigs fan along the outline, and the leaves mass there. Wood tapers from a flared foot to fine tips.
    Depth: 0 trunk, 1 limb, 2 branch, 3 twig. v0 and v1 run along the wood for the bark pattern.
  */
  function growTree(rnd, x, y, z, H, rBase, kind) {
    const segs = [], blobs = [], birch = kind === 'birch';
    if (birch) rBase *= 0.55; // slender
    const cz = z + 0.6 * H, rx = 0.33 * H * (0.85 + 0.3 * rnd()) * (birch ? 0.62 : 1), rz = 0.38 * H * (0.9 + 0.2 * rnd());
    const shell = (az, el, k) => [x + k * rx * Math.cos(az) * Math.sin(el), y + k * rx * Math.sin(az) * Math.sin(el), cz + k * rz * Math.cos(el)];
    const bow = (p, mid, tg, n) => { const out = []; for (let i = 1; i <= n; i++) { const t = i / n; out.push(add(add(mul(p, (1 - t) * (1 - t)), mul(mid, 2 * t * (1 - t))), mul(tg, t * t))); } return out; };
    const wood = (p, pts, r0, r1, depth) => { let q = p, v = 0; pts.forEach((q2, i) => { const L = len(sub(q2, q)); segs.push({ a: q, b: q2, r: r0 + (r1 - r0) * i / pts.length, r2: r0 + (r1 - r0) * (i + 1) / pts.length, depth: depth, v0: v, v1: v + L, trunk: depth === 0 }); v += L; q = q2; }); };
    const leaf = (c, s) => blobs.push({ c: c, s: s, ph: rnd() * 6.283 });
    const foot = [x, y, z - 0.3], top = [x + (rnd() - 0.5) * 0.1 * H, y + (rnd() - 0.5) * 0.1 * H, z + 0.84 * H];
    const along = (f) => add(foot, mul(sub(top, foot), f));
    wood(foot, bow(foot, add(along(0.5), [(rnd() - 0.5) * 0.05 * H, (rnd() - 0.5) * 0.05 * H, 0]), top, 4), rBase * 1.3, rBase * 0.28, 0);
    leaf(add(top, [0, 0, 0.5]), 1.3);
    const n = (birch ? 3 : 4) + Math.floor(rnd() * (birch ? 3 : 4)), a0 = rnd() * 6.283;
    for (let i = 0; i < n; i++) {
      const f = 0.34 + 0.42 * (i + 0.5 * rnd()) / n, base = along(f), az = a0 + i * 2.4 + (rnd() - 0.5) * 0.4, el = 0.55 + 0.8 * rnd() * (1 - 0.4 * f);
      const tg = shell(az, el, 0.9), rL = rBase * 0.6 * (1 - 0.45 * i / n);
      const out = sub(tg, base), mid = add(add(base, mul(out, 0.5)), [out[0] * 0.15, out[1] * 0.15, -0.12 * len(out)]); // reaches out, then turns up
      const lp = bow(base, mid, tg, 3);
      wood(base, lp, rL, rL * 0.3, 1);
      const nb = 2 + Math.floor(rnd() * 2);
      for (let j = 0; j < nb; j++) {
        const from = lp[Math.floor(rnd() * 2)], baz = az + (rnd() - 0.5) * 1.3, bel = clamp(el + (rnd() - 0.5) * 0.7, 0.15, 1.7), btg = shell(baz, bel, 0.98);
        const bmid = add(mul(add(from, btg), 0.5), [0, 0, 0.12 * len(sub(btg, from))]);
        wood(from, bow(from, bmid, btg, 2), rL * 0.42, rL * 0.12, 2);
        for (let k = 0; k < 2; k++) { // a spray of twigs, each ending in leaves
          const ttg = shell(baz + (rnd() - 0.5) * 0.7, clamp(bel + (rnd() - 0.5) * 0.5, 0.12, 1.75), 1.03);
          segs.push({ a: btg, b: ttg, r: rL * 0.1, r2: rL * 0.05, depth: 3 });
          leaf(ttg, 0.75 + 0.45 * rnd());
        }
        leaf(btg, 0.95 + 0.4 * rnd());
      }
      leaf(tg, 1.05 + 0.4 * rnd());
    }
    for (let i = 0; i < 6; i++) leaf(shell(rnd() * 6.283, 0.2 + 1.2 * rnd(), 0.95), 0.9 + 0.5 * rnd()); // fill so the crown reads as one mass
    return { x: x, y: y, H: H, r: rBase * 1.3, segs: segs, blobs: blobs, kind: birch ? 'birch' : 'broadleaf', crown: { c: [x, y, cz], rx: rx, rz: rz } };
  }
  // value noise and a few octaves of it, for the valley's walls and the forest's groves
  const vhash = (i, j) => { let h = (i * 374761393 + j * 668265263 + 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  function vnoise2(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const a = vhash(i, j), b = vhash(i + 1, j), c = vhash(i, j + 1), d = vhash(i + 1, j + 1);
    return (a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy) * 2 - 1;
  }
  const fbm = (x, y) => vnoise2(x, y) * 0.55 + vnoise2(x * 2.1 + 13.7, y * 2.1 + 7.3) * 0.3 + vnoise2(x * 4.3 + 3.1, y * 4.3 + 21.9) * 0.15;
  /*
    A spruce: a straight trunk to a spire, whorls of branches that shorten toward the top, and a layer of needles over
    each whorl. Branches are wood (depth 2); the needle layers are drawn and shade the sun but do not stop a plane.
  */
  function growConifer(rnd, x, y, z, H, rBase) {
    const segs = [], blobs = [], cones = [], foot = [x, y, z - 0.3], top = [x + (rnd() - 0.5) * 0.03 * H, y + (rnd() - 0.5) * 0.03 * H, z + H];
    let v = 0;
    for (let i = 0; i < 4; i++) { const a = add(foot, mul(sub(top, foot), i / 4)), b = add(foot, mul(sub(top, foot), (i + 1) / 4)), L = len(sub(b, a)); segs.push({ a: a, b: b, r: rBase * 1.2 * (1 - i / 4) + 0.02, r2: rBase * 1.2 * (1 - (i + 1) / 4) + 0.015, depth: 0, v0: v, v1: v + L, trunk: true }); v += L; }
    const n = 6 + Math.floor(rnd() * 3);
    for (let k = 0; k < n; k++) {
      const f = 0.16 + 0.76 * k / (n - 1), at = add(foot, mul(sub(top, foot), f)), R0 = (0.3 * H * Math.pow(1 - f, 0.9) + 0.04 * H) * (0.85 + 0.3 * rnd());
      const nb = 5 + Math.floor(rnd() * 2), a0 = rnd() * 6.283;
      for (let j = 0; j < nb; j++) { const az = a0 + j / nb * 6.283, tip = add(at, [Math.cos(az) * R0, Math.sin(az) * R0, -0.25 * R0]); segs.push({ a: at, b: tip, r: 0.035 + 0.02 * (1 - f), r2: 0.012, depth: 2 }); }
      cones.push({ c: add(at, [0, 0, -0.18 * R0]), r: R0, h: 0.22 * H + 0.5 });
      blobs.push({ c: add(at, [0, 0, 0.05 * H]), s: R0 * 0.75, ph: rnd() * 6.283 });
    }
    return { x: x, y: y, H: H, r: rBase * 1.2, segs: segs, blobs: blobs, cones: cones, kind: 'conifer', crown: null };
  }
  /*
    THE FRAME AS A STRUCTURE. Each joint is a node. Each matchstick is a bar between two nodes: stiff along its length
    (E A / L). Glue joints are soft: where two sticks meet, their glued ends resist bending against each other with
    E_glue I / t_glue each, so two in a row give half that. Paper on a loop is stiff in its own plane, like two crossing ties
    of G t, and has no bending stiffness. So only triangles hold their shape: a flat grid or a single line of sticks flops.
    In flight the frame bends in its softest shapes (its lowest modes): the lift on the panels drives them, the panels turn
    and move with them, and a glue joint gives way when its bending moment passes what the glue holds.
  */
  function* frameOfGen(B, M, surfs, model, cover) {
    const tol = PHYS.build.joint, pts = [], grid = new Map(), cell = (v) => Math.floor(v / (4 * tol)) + 512, gk = (x, y, z) => (x & 1023) | ((y & 1023) << 10) | ((z & 1023) << 20); // a key that fits a small integer; cells that share a key only add candidates
    const find = (p) => { // the first joint within the tolerance on every axis, as a search of the joints in order would find it; the grid looks only at the cells around the point (build 86: the search cost 5 ms a rebuild)
      const cx = cell(p[0]), cy = cell(p[1]), cz = cell(p[2]); let best = -1;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) { const L = grid.get(gk(cx + a, cy + b, cz + c)); if (L) for (const i of L) { if (best >= 0 && i >= best) continue; const q = pts[i]; if (Math.abs(q[0] - p[0]) < tol && Math.abs(q[1] - p[1]) < tol && Math.abs(q[2] - p[2]) < tol) best = i; } }
      return best;
    };
    const at = (p) => { const i = find(p); if (i >= 0) return i; pts.push(p.slice()); const k = gk(cell(p[0]), cell(p[1]), cell(p[2])); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(pts.length - 1); return pts.length - 1; };
    const ends = []; for (const s of B.sticks) { if ((ends.length & 255) === 255) yield 'joints'; ends.push([at(s.a), at(s.b)]); }
    const joints = pts.map((p) => sub(p, M.o)), cells = []; // about the airframe's origin
    for (const s of surfs) for (const c of s.cells) { c.nodes = c.qa.map((p) => find(p)); cells.push(c); }
    for (const c of cover || []) { c.nodes = c.qa.map((p) => find(p)); cells.push(c); }
    yield 'joints';
    const near4 = (v, c) => { // weights of a loop's four joints at a point: inverse distance
      const d = c.nodes.map((i) => (i >= 0 ? len(sub(v, joints[i])) : Infinity)), z = d.findIndex((x) => x < 1e-7);
      if (z >= 0) return d.map((x, i) => (i === z ? 1 : 0));
      const w = d.map((x) => (isFinite(x) ? 1 / x : 0)), t = w.reduce((a, b) => a + b, 0) || 1;
      return w.map((x) => x / t);
    };
    const inPoly = (p, Q) => { let sg = 0; for (let i = 0; i < Q.length; i++) { const a = Q[i], b = Q[(i + 1) % Q.length], cz = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]); if (Math.abs(cz) < 1e-12) continue; if (!sg) sg = Math.sign(cz); else if (Math.sign(cz) !== sg) return false; } return true; };
    const panels = [];
    for (const p of model.panels) { // each lattice panel lies in one loop and moves with its corners
      if ((panels.length & 7) === 7) yield 'panel loops';
      const s = surfs[p.surf], uv = [dot(sub(p.Pc, s.c0), s.e1), dot(sub(p.Pc, s.c0), s.e2)];
      let best = null, bd = Infinity;
      for (const c of s.cells) { if (inPoly(uv, c.uv)) { best = c; break; } const d = len(sub(p.Pc, c.cen)); if (d < bd) { bd = d; best = c; } }
      panels.push({ c: best, w: near4(p.Pc, best) });
    }
    return { joints: joints, ends: ends, find: (p) => find(p), near4: near4, panels: panels, cells: cells, hulls: [] };
  }
  /* A symmetric positive definite band matrix (row r holds columns r-b..r) becomes its lower factor, in place. env[r] is row r's
     first column that is not zero: the factor keeps zeros where the matrix has them before that column, so only each row's
     own reach is worked (build 86: the frame's rows reach back 2.7 times less than the band on average, so the factor costs
     a third). The sums skip only products with an exact zero, so the factor is the same to the last bit. */
  function* bandCholGen(A, N, b, env) {
    const W = b + 1; let work = 0;
    for (let r = 0; r < N; r++) {
      const c0 = env[r], ro = r * W;
      for (let c = c0; c <= r; c++) {
        const co = c * W, k0 = Math.max(c0, env[c]);
        let s = A[ro + r - c];
        for (let k = k0; k < c; k++) s -= A[ro + r - k] * A[co + c - k];
        if (c === r) { if (!(s > 0)) return false; A[ro] = Math.sqrt(s); } else A[ro + r - c] = s / A[co];
      }
      if ((work += (r - c0 + 1) * (r - c0 + 1)) > 2 * JOB_WORK) { work = 0; yield 'factor'; } // a row costs about half its reach squared
    }
    return true;
  }
  function* bandSolveGen(L, N, b, x, env) { // L L^T y = x, in place: forward by rows, back by columns, each within its row's reach
    const W = b + 1; let work = 0;
    for (let r = 0; r < N; r++) { const ro = r * W, k0 = env[r]; let t = x[r]; for (let k = k0; k < r; k++) t -= L[ro + r - k] * x[k]; x[r] = t / L[ro]; if ((work += r - k0 + 1) > JOB_WORK) { work = 0; yield 'solve'; } }
    for (let r = N - 1; r >= 0; r--) { const ro = r * W, k0 = env[r], xr = (x[r] /= L[ro]); for (let k = k0; k < r; k++) x[k] -= L[ro + r - k] * xr; if ((work += r - k0 + 1) > JOB_WORK) { work = 0; yield 'solve'; } }
  }
  function* jacobiEigGen(A, n) { // a small symmetric matrix: eigenvalues and eigenvectors (columns); yields each sweep
    const V = new Float64Array(n * n);
    for (let i = 0; i < n; i++) V[i * n + i] = 1;
    for (let sweep = 0; sweep < 80; sweep++) {
      if (sweep) yield 'eigen sweep';
      let off = 0, on = 0;
      for (let i = 0; i < n; i++) { on += A[i * n + i] * A[i * n + i]; for (let j = i + 1; j < n; j++) off += A[i * n + j] * A[i * n + j]; }
      if (off <= 1e-24 * (on + 1e-300)) break;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
        const apq = A[p * n + q];
        if (Math.abs(apq) < 1e-300) continue;
        const th = (A[q * n + q] - A[p * n + p]) / (2 * apq), t = (th >= 0 ? 1 : -1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
        for (let k = 0; k < n; k++) { const kp = A[k * n + p], kq = A[k * n + q]; A[k * n + p] = c * kp - s * kq; A[k * n + q] = s * kp + c * kq; }
        for (let k = 0; k < n; k++) { const pk = A[p * n + k], qk = A[q * n + k]; A[p * n + k] = c * pk - s * qk; A[q * n + k] = s * pk + c * qk; }
        for (let k = 0; k < n; k++) { const kp = V[k * n + p], kq = V[k * n + q]; V[k * n + p] = c * kp - s * kq; V[k * n + q] = s * kp + c * kq; }
      }
    }
    const val = []; for (let i = 0; i < n; i++) val.push(A[i * n + i]);
    return { val: val, vec: V };
  }
  /* The frame's softest shapes: its lowest bending modes, each with its frequency, and what each does to every panel,
     every prop and every glued pair. Kept on the plane once worked out. They are the shapes of the frame as it stands: a dead
     stick, a dead paper loop and a dead prop are not in them (build 94). */
  function frameModes(P, opt) { return drain(frameModesGen(P, opt)); }
  function frameLive(P, F, out) { // what of the frame is there as a job starts: its live sticks, paper loops and props (build 94); out: the ids of the sticks of parts that hang loose, which swing on their own hinges
    const B = P.build, D = P.dead ? P.dead.slice() : null, DS = P.deadSkin ? P.deadSkin.slice() : null, on = new Map((P.props || []).map((p) => [p.ix, !p.dead]));
    const stick = (i) => (!D || !D[i]) && !(out && out.has(B.sticks[i].id));
    let held = null; if (out && out.size) { held = new Uint8Array(F.joints.length); B.sticks.forEach((x, i) => { if (stick(i)) { held[F.ends[i][0]] = 1; held[F.ends[i][1]] = 1; } }); } // the joints the frame still holds
    return {
      stick: stick,
      cell: (c) => { const j = P.skinIndex ? P.skinIndex.get(c.id) : undefined; if (DS && j !== undefined && DS[j]) return false; return !(out && j !== undefined && B.skins[j].sticks.every((id) => out.has(id))); },
      hull: (k) => (!P.props || !P.props.length || on.get(k) === true) && (!held || F.hulls[k].front.every((i) => held[i]))
    };
  }
  function foldsOut(sim) { const o = new Set(); for (const f of sim.folds) for (const id of f.ids) o.add(id); return o.size ? o : null; } // the sticks of every part that hangs loose
  function frameMass(P, F, live) { // each joint's mass: half of each live stick on it, a quarter of each live paper loop, the prop and wheel at each live hull's front
    const C = PHYS.build, ms = new Float64Array(F.joints.length);
    P.build.sticks.forEach((s, i) => { if (!live.stick(i)) return; const m = C.stick.mass * stickLen(s) / C.stick.length, e = F.ends[i]; ms[e[0]] += m / 2; ms[e[1]] += m / 2; });
    for (const c of F.cells) if (live.cell(c)) for (const i of c.nodes) if (i >= 0) ms[i] += C.paper * c.area / 4;
    F.hulls.forEach((h, k) => { if (live.hull(k)) for (const i of h.front) ms[i] += (C.prop + C.wheel) / Math.max(1, h.front.length); });
    return ms;
  }
  function* frameModesGen(P, opt) { // yields through the factor, each solve, and each shape's own work (build 86: a job works it out over many frames); opt.out: the sticks of loose parts, left out (the shapes are then not kept on the frame)
    const F = P.frame, o = opt || {};
    if (!F) return null;
    if (!o.out && F.modal !== undefined && (!o.modes || F.modal === null || F.modal.pm >= Math.min(o.modes, F.modal.N - 6))) return F.modal;
    const C = PHYS.build, B = P.build, n = F.joints.length, N = 3 * n, NF = 6 * n;
    if (n < 4) return o.out ? null : (F.modal = null);
    const live = frameLive(P, F, o.out), ms = frameMass(P, F, live);
    yield 'modes: mass';
    // each joint's neighbors: along its sticks, and across its paper (the ties)
    const nb = []; for (let i = 0; i < n; i++) nb.push(new Set());
    B.sticks.forEach((s, si) => { if (!live.stick(si)) return; const i = F.ends[si][0], j = F.ends[si][1]; if (i !== j) { nb[i].add(j); nb[j].add(i); } });
    for (const c of F.cells) if (live.cell(c) && c.nodes.every((i) => i >= 0)) { nb[c.nodes[0]].add(c.nodes[2]); nb[c.nodes[2]].add(c.nodes[0]); nb[c.nodes[1]].add(c.nodes[3]); nb[c.nodes[3]].add(c.nodes[1]); }
    yield 'modes: neighbors';
    // reverse Cuthill-McKee: number the joints so that neighbors sit close, which keeps the matrix a narrow band
    const ord = [], seen = new Uint8Array(n), deg = (i) => nb[i].size;
    while (ord.length < n) {
      let s0 = -1;
      for (let i = 0; i < n; i++) if (!seen[i] && (s0 < 0 || deg(i) < deg(s0))) s0 = i;
      seen[s0] = 1; const qu = [s0];
      for (let h = 0; h < qu.length; h++) for (const j of Array.from(nb[qu[h]]).filter((j2) => !seen[j2]).sort((x, y) => deg(x) - deg(y))) { seen[j] = 1; qu.push(j); }
      for (const i of qu) ord.push(i);
    }
    ord.reverse();
    const pos = new Int32Array(n); ord.forEach((i, p) => { pos[i] = p; });
    let bw = 0; for (let i = 0; i < n; i++) for (const j of nb[i]) bw = Math.max(bw, Math.abs(pos[i] - pos[j]));
    yield 'modes: order';
    // the joints' shifts and turns together: u then theta at each joint; the turns carry no mass
    const b = 6 * bw + 5, W = b + 1, Lb = new Float64Array(NF * W), U = (i) => 6 * pos[i], T = (i) => 6 * pos[i] + 3;
    const addD = (R0, B9, sc) => { for (let r = 0; r < 3; r++) for (let c = 0; c <= r; c++) Lb[(R0 + r) * W + r - c] += sc * B9[3 * r + c]; };
    const addO = (R0, C0, B9, sc) => { for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const gr = R0 + r, gc = C0 + c; Lb[gr >= gc ? gr * W + gr - gc : gc * W + gc - gr] += sc * B9[3 * r + c]; } };
    const a = C.stick.width, EA = C.wood * a * a, kg = C.glue.E * Math.pow(a, 4) / 12 / C.glue.t; // kg: one glued end
    const X = (e, L) => [0, -e[2] / L, e[1] / L, e[2] / L, 0, -e[0] / L, -e[1] / L, e[0] / L, 0]; // v -> e x v / L: a stick's turn from its ends' shift
    const outer = (e) => [e[0] * e[0], e[0] * e[1], e[0] * e[2], e[1] * e[0], e[1] * e[1], e[1] * e[2], e[2] * e[0], e[2] * e[1], e[2] * e[2]];
    const bar = (i, j, k) => { const d = sub(F.joints[j], F.joints[i]), L = len(d); if (L < 1e-6) return; const E9 = outer(mul(d, 1 / L)); addD(U(i), E9, k); addD(U(j), E9, k); addO(U(i), U(j), E9, -k); };
    yield 'modes: matrix';
    for (let si = 0; si < B.sticks.length; si++) {
      if ((si & 31) === 31) yield 'modes: sticks';
      const i = F.ends[si][0], j = F.ends[si][1];
      if (i === j || !live.stick(si)) continue;
      const d = sub(F.joints[j], F.joints[i]), L = len(d);
      if (L < 1e-6) continue;
      const e = mul(d, 1 / L), A3 = X(e, L), At = [A3[0], A3[3], A3[6], A3[1], A3[4], A3[7], A3[2], A3[5], A3[8]], AtA = new Array(9).fill(0), EE = outer(e);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) for (let t = 0; t < 3; t++) AtA[3 * r + c] += A3[3 * t + r] * A3[3 * t + c];
      const P3 = [1 - EE[0], -EE[1], -EE[2], -EE[3], 1 - EE[4], -EE[5], -EE[6], -EE[7], 1 - EE[8]];
      bar(i, j, 1 / (L / EA + C.glue.t / (C.glue.E * a * a))); // a stick pulls through the glue at its two ends as well as its wood: half a blob at each end (build 72: the frames had grown stiffer than 20 g of glue and matchsticks)
      for (const E of [i, j]) { // each glued end: k/2 |A (uj - ui) - P theta_E|^2, its bend against its joint
        addD(U(i), AtA, kg); addD(U(j), AtA, kg); addO(U(i), U(j), AtA, -kg);
        addO(U(i), T(E), At, kg); addO(U(j), T(E), At, -kg); addD(T(E), P3, kg);
      }
      addD(T(i), EE, kg / 2); addD(T(j), EE, kg / 2); addO(T(i), T(j), EE, -kg / 2); // its twist, both ends in a row
    }
    yield 'modes: sticks';
    for (const c of F.cells) if (live.cell(c) && c.nodes.every((i) => i >= 0)) { bar(c.nodes[0], c.nodes[2], C.paperShear); bar(c.nodes[1], c.nodes[3], C.paperShear); } // paper: two crossing ties
    // shift by 1 /s^2 times the mass, so the whole plane's free motions do not stop the factor; a whisker on the turns, since a
    // lone straight line of sticks may spin on itself
    const sig = 1, msP = Float64Array.from(ord, (i) => ms[i]);
    let tmax = 0;
    for (let p = 0; p < n; p++) for (let r = 3; r < 6; r++) tmax = Math.max(tmax, Lb[(6 * p + r) * W]);
    for (let p = 0; p < n; p++) { for (let r = 0; r < 3; r++) Lb[(6 * p + r) * W] += sig * msP[p]; for (let r = 3; r < 6; r++) Lb[(6 * p + r) * W] += 1e-6 * tmax + 1e-12; }
    for (let p = 0; p < n; p++) if (!(msP[p] > 0)) for (let r = 0; r < 6; r++) Lb[(6 * p + r) * W] = 1; // a joint with nothing left on it holds still, out of every shape
    const env = new Int32Array(NF); // each row's first column: a joint's six rows reach back to its own earliest neighbor
    for (let i = 0; i < n; i++) { let m = pos[i]; for (const j of nb[i]) if (pos[j] < m) m = pos[j]; for (let r = 0; r < 6; r++) env[6 * pos[i] + r] = 6 * m; }
    if (!(yield* bandCholGen(Lb, NF, b, env))) return o.out ? null : (F.modal = null);
    const dotM = (x, y) => { let t = 0; for (let p = 0; p < n; p++) { const q = 6 * p; t += msP[p] * (x[q] * y[q] + x[q + 1] * y[q + 1] + x[q + 2] * y[q + 2]); } return t; };
    const op = function* (x) { const y = new Float64Array(NF); for (let p = 0; p < n; p++) { const q = 6 * p, m = msP[p]; y[q] = m * x[q]; y[q + 1] = m * x[q + 1]; y[q + 2] = m * x[q + 2]; } yield* bandSolveGen(Lb, NF, b, y, env); return y; };
    const rig = [];
    for (let k = 0; k < 6; k++) { // the whole plane's three slides and three turns
      const v = new Float64Array(NF);
      for (let i = 0; i < n; i++) { if (!(ms[i] > 0)) continue; const q = 6 * pos[i]; if (k < 3) v[q + k] = 1; else { const w3 = [k === 3 ? 1 : 0, k === 4 ? 1 : 0, k === 5 ? 1 : 0], d = cross(w3, F.joints[i]); v[q] = d[0]; v[q + 1] = d[1]; v[q + 2] = d[2]; v[q + 3] = w3[0]; v[q + 4] = w3[1]; v[q + 5] = w3[2]; } }
      for (const u of rig) { const d = dotM(u, v); for (let t = 0; t < NF; t++) v[t] -= d * u[t]; }
      const l = Math.sqrt(dotM(v, v));
      if (l > 1e-12) { for (let t = 0; t < NF; t++) v[t] /= l; rig.push(v); }
    }
    const deflate = (v) => { for (const u of rig) { const d = dotM(u, v); if (d) for (let t = 0; t < NF; t++) v[t] -= d * u[t]; } };
    let seed = 12345;
    const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648 - 0.5; };
    // Lanczos on the shifted inverse, in the mass's measure, with full reorthogonalization: the lowest shapes in a few dozen solves
    let v0 = new Float64Array(NF); for (let t = 0; t < NF; t++) v0[t] = rnd();
    v0 = yield* op(v0); deflate(v0);
    const l0 = Math.sqrt(dotM(v0, v0)) || 1; for (let t = 0; t < NF; t++) v0[t] /= l0;
    const want = Math.min(o.modes || 8, N - 6), steps = Math.min(N - 6, 2 * want + 16), Vs = [v0], al = [], be = [];
    for (let j = 0; j < steps; j++) {
      const w = yield* op(Vs[j]); deflate(w);
      const aj = dotM(Vs[j], w); al.push(aj);
      for (let pass = 0; pass < 2; pass++) { for (const q of Vs) { const d = dotM(q, w); if (d) for (let t = 0; t < NF; t++) w[t] -= d * q[t]; } yield 'reorthogonalize'; }
      deflate(w);
      const bj = Math.sqrt(Math.max(0, dotM(w, w)));
      if (j === steps - 1 || bj <= 1e-10 * Math.abs(aj)) break;
      be.push(bj); for (let t = 0; t < NF; t++) w[t] /= bj; Vs.push(w);
    }
    const kk = al.length, Tm = new Float64Array(kk * kk);
    for (let i = 0; i < kk; i++) { Tm[i * kk + i] = al[i]; if (i + 1 < kk) { Tm[i * kk + i + 1] = be[i]; Tm[(i + 1) * kk + i] = be[i]; } }
    const E = yield* jacobiEigGen(Tm, kk), order = E.val.map((x, i) => i).filter((i) => E.val[i] > 0).sort((x, y) => E.val[y] - E.val[x]).slice(0, want);
    const pm = order.length, w = new Float64Array(pm), phi = [], tho = [];
    for (let jj = 0; jj < pm; jj++) { // each shape's frequency, and its shifts and turns back in the joints' own order
      const oi = order[jj];
      if (jj) yield 'mode shape';
      w[jj] = Math.sqrt(Math.max(1 / E.val[oi] - sig, 1e-6));
      const full = new Float64Array(NF);
      for (let i = 0; i < kk; i++) { const c = E.vec[i * kk + oi]; if (c) for (let t = 0; t < NF; t++) full[t] += c * Vs[i][t]; }
      const nn = Math.sqrt(dotM(full, full)) || 1, f = new Float64Array(N), th = new Float64Array(N);
      for (let i = 0; i < n; i++) { const q = 6 * pos[i]; for (let r = 0; r < 3; r++) { f[3 * i + r] = full[q + r] / nn; th[3 * i + r] = full[q + 3 + r] / nn; } }
      phi.push(f); tho.push(th);
    }
    yield 'mode shape';
    const S = yield* modalShapesGen(P, F, pm, w, phi, tho, live);
    S.band = b; S.ms = ms; S.out = o.out || null;
    return o.out ? S : (F.modal = S);
  }
  function* modalShapesGen(P, F, pm, w, phi, tho, live) { // what each shape does to every panel, prop and glued end of the frame as it stands (build 94: also for shapes carried to a rebuilt plane)
    const C = PHYS.build, B = P.build, a = C.stick.width, kg = C.glue.E * Math.pow(a, 4) / 12 / C.glue.t, N = 3 * F.joints.length;
    const X = (e, L) => [0, -e[2] / L, e[1] / L, e[2] / L, 0, -e[0] / L, -e[1] / L, e[0] / L, 0], sl = [];
    for (let si = 0; si < B.sticks.length; si++) { // each live stick's glued ends, as the stiffness has them
      const i = F.ends[si][0], j = F.ends[si][1];
      if (i === j || !live.stick(si)) continue;
      const d = sub(F.joints[j], F.joints[i]), L = len(d);
      if (L < 1e-6) continue;
      const e = mul(d, 1 / L), A3 = X(e, L), EE = [e[0] * e[0], e[0] * e[1], e[0] * e[2], e[1] * e[0], e[1] * e[1], e[1] * e[2], e[2] * e[0], e[2] * e[1], e[2] * e[2]];
      sl.push({ s: si, i: i, j: j, e: e, A3: A3, P3: [1 - EE[0], -EE[1], -EE[2], -EE[3], 1 - EE[4], -EE[5], -EE[6], -EE[7], 1 - EE[8]] });
    }
    const ps = P.model.panels, Np = ps.length, disp = new Float64Array(pm * Np * 3), dn = new Float64Array(pm * Np * 3);
    for (let j = 0; j < pm; j++) for (let k = 0; k < Np; k++) {
      if (j && !k) yield 'panel shapes'; // a shape at a time, so no slice runs long
      const pk = F.panels[k], c = pk.c, o3 = (j * Np + k) * 3, f = phi[j];
      if (!c || c.nodes.some((i) => i < 0)) continue;
      for (let t = 0; t < 4; t++) { const ni = c.nodes[t], wt = pk.w[t]; disp[o3] += wt * f[3 * ni]; disp[o3 + 1] += wt * f[3 * ni + 1]; disp[o3 + 2] += wt * f[3 * ni + 2]; }
      const Q = c.nodes.map((ni) => F.joints[ni]), Ud = c.nodes.map((ni) => [f[3 * ni], f[3 * ni + 1], f[3 * ni + 2]]), d1 = sub(Q[2], Q[0]), d2 = sub(Q[3], Q[1]), nr = cross(d1, d2), ln = len(nr);
      if (ln < 1e-12) continue;
      const nh = mul(nr, 1 / ln), dd = add(cross(sub(Ud[2], Ud[0]), d2), cross(d1, sub(Ud[3], Ud[1]))), g = mul(sub(dd, mul(nh, dot(nh, dd))), (dot(nh, ps[k].n) < 0 ? -1 : 1) / ln);
      dn[o3] = g[0]; dn[o3 + 1] = g[1]; dn[o3 + 2] = g[2];
    }
    const airS = new Float64Array(pm); // per mode: sum of pi A (n . shift)^2 over the panels; the air's damping is rho V times this
    for (let j = 0; j < pm; j++) for (let k = 0; k < Np; k++) { const o3 = (j * Np + k) * 3, n0 = ps[k].n, v = n0[0] * disp[o3] + n0[1] * disp[o3 + 1] + n0[2] * disp[o3 + 2]; airS[j] += Math.PI * ps[k].area * v * v; }
    const np = F.hulls.length, propY = new Float64Array(pm * Math.max(1, np));
    for (let j = 0; j < pm; j++) F.hulls.forEach((h, i) => { let t = 0; for (const ni of h.front) t += phi[j][3 * ni + 1]; propY[j * np + i] = h.front.length ? t / h.front.length : 0; });
    yield 'panel shapes';
    const nE = 2 * sl.length, PD = new Float64Array(nE * pm * 4), est = [];
    for (let j = 0; j < pm; j++) { // each glued end's load per mode: its bend against its joint, and the stick's twist against it
      if (j) yield 'glue shapes';
      const f = phi[j], th = tho[j];
      sl.forEach((q, k) => {
        const du = [f[3 * q.j] - f[3 * q.i], f[3 * q.j + 1] - f[3 * q.i + 1], f[3 * q.j + 2] - f[3 * q.i + 2]], rs = [0, 1, 2].map((r) => q.A3[3 * r] * du[0] + q.A3[3 * r + 1] * du[1] + q.A3[3 * r + 2] * du[2]);
        const ta = q.e[0] * th[3 * q.i] + q.e[1] * th[3 * q.i + 1] + q.e[2] * th[3 * q.i + 2], tb = q.e[0] * th[3 * q.j] + q.e[1] * th[3 * q.j + 1] + q.e[2] * th[3 * q.j + 2];
        [[q.i, tb - ta], [q.j, ta - tb]].forEach((en, h) => { const o4 = ((2 * k + h) * pm + j) * 4, Ej = en[0]; for (let r = 0; r < 3; r++) PD[o4 + r] = rs[r] - (q.P3[3 * r] * th[3 * Ej] + q.P3[3 * r + 1] * th[3 * Ej + 1] + q.P3[3 * r + 2] * th[3 * Ej + 2]); PD[o4 + 3] = en[1] / 2; });
      });
    }
    sl.forEach((q) => { est.push(q.s, q.s); });
    return { pm: pm, N: N, w: w, phi: phi, tho: tho, disp: disp, dn: dn, airS: airS, propY: propY, np: np, kg: kg, Mglue: C.glue.strength * a * a * a / 6, ends: { n: nE, D: PD, sticks: est } };
  }
  function flexU(Fm, eta, n) { // the joints' shift for given mode amounts
    const u = new Float64Array(3 * n);
    for (let j = 0; j < Fm.pm; j++) { const e = eta[j]; if (!e) continue; const f = Fm.phi[j]; for (let i = 0; i < 3 * n; i++) u[i] += e * f[i]; }
    return u;
  }
  /* The readout's check: the frame under the lift of level flight (the plane's weight, spread over its flat panels). */
  function frameSag(P) {
    const Fm = frameModes(P, { modes: 6, iters: 30 });
    if (!Fm) return null;
    const ps = P.model.panels, Np = ps.length, F = P.frame, n = F.joints.length, W = P.m * PHYS.g, eta = new Float64Array(Fm.pm);
    let A = 0;
    for (const p of ps) if (Math.abs(p.n[2]) >= 0.7) A += p.area;
    if (A <= 0) return null;
    for (let j = 0; j < Fm.pm; j++) { let q = 0; for (let k = 0; k < Np; k++) { const p = ps[k]; if (Math.abs(p.n[2]) < 0.7) continue; const L = W * p.area / A, o3 = (j * Np + k) * 3; q += L * (p.n[0] * Fm.disp[o3] + p.n[1] * Fm.disp[o3 + 1] + p.n[2] * Fm.disp[o3 + 2]); } eta[j] = q / (Fm.w[j] * Fm.w[j]); }
    const u = flexU(Fm, eta, n);
    let sag = 0, glue = 0;
    for (let i = 0; i < n; i++) sag = Math.max(sag, Math.hypot(u[3 * i], u[3 * i + 1], u[3 * i + 2]));
    for (let i = 0; i < Fm.ends.n; i++) { let x = 0, y = 0, z = 0, tw = 0; for (let j = 0; j < Fm.pm; j++) { const o4 = (i * Fm.pm + j) * 4; x += eta[j] * Fm.ends.D[o4]; y += eta[j] * Fm.ends.D[o4 + 1]; z += eta[j] * Fm.ends.D[o4 + 2]; tw += eta[j] * Fm.ends.D[o4 + 3]; } glue = Math.max(glue, Fm.kg * Math.hypot(x, y, z, tw) / Fm.Mglue); }
    const at = (i) => add(add(F.joints[i], P.o), [u[3 * i], u[3 * i + 1], u[3 * i + 2]]);
    return { sag: sag, glue: glue, ghost: P.build.sticks.map((s, i) => [at(F.ends[i][0]), at(F.ends[i][1])]) };
  }
  function flexState(P) {
    const Fm = P.frame ? frameModes(P) : null;
    if (!Fm) return null;
    const Np = P.model.panels.length;
    return { m: Fm, eta: new Float64Array(Fm.pm), etad: new Float64Array(Fm.pm), steps: 0, glue: 0, settle: false, io: { P: P, N: P.model.panels.map((p) => p.n.slice()), V: new Float64Array(3 * Np), pf: new Float64Array(3 * Np) } }; // V: the panels' own speeds, zero (the same shape as a loose part's air, build 86)
  }
  function flexStep(sim, dt) {
    const fx = sim.flex, Fm = fx.m, pm = Fm.pm, P = sim.P, ps = P.model.panels, Np = ps.length, pf = fx.io.pf, z = PHYS.build.damping, Vair = len(sim.state.v);
    for (let j = 0; j < pm; j++) {
      let q = 0;
      const o = j * Np * 3;
      for (let k = 0; k < Np; k++) q += pf[3 * k] * Fm.disp[o + 3 * k] + pf[3 * k + 1] * Fm.disp[o + 3 * k + 1] + pf[3 * k + 2] * Fm.disp[o + 3 * k + 2];
      if (sim.motors) for (let i = 0; i < sim.motors.length && i < Fm.np; i++) q += sim.motors[i].thrust * Fm.propY[j * Fm.np + i];
      const w = Fm.w[j];
      if (w * dt < 1.2 && !fx.settle) { fx.etad[j] = (fx.etad[j] + dt * (q - w * w * fx.eta[j])) / (1 + dt * (2 * z * w + PHYS.air.rho * Vair * Fm.airS[j])); fx.eta[j] += dt * fx.etad[j]; } // the soft shapes swing; wood, glue and air damp them
      else { fx.eta[j] = q / (w * w); fx.etad[j] = 0; } // stiff shapes simply give
    }
    fx.settle = false; // a frame that bends again after a rebuild starts in its shape under the load it carries, at rest: it carried that load all along, so it does not ring as if the load had just come on (build 86)
    bendNormals(fx, ps);
    if ((++fx.steps & 3) !== 0) return;
    const en = Fm.ends;
    let worst = 0, wi = -1;
    for (let i = 0; i < en.n; i++) { if (P.dead && P.dead[en.sticks[i]]) continue; let x = 0, y = 0, zz = 0, tw = 0; for (let j = 0; j < pm; j++) { const o4 = (i * pm + j) * 4, e = fx.eta[j]; x += e * en.D[o4]; y += e * en.D[o4 + 1]; zz += e * en.D[o4 + 2]; tw += e * en.D[o4 + 3]; } const mo = Fm.kg * Math.hypot(x, y, zz, tw); if (mo > worst) { worst = mo; wi = i; } }
    fx.glue = worst / Fm.Mglue;
    if (worst <= Fm.Mglue) return;
    removeSticks(sim, [P.build.sticks[en.sticks[wi]]], 'a glue joint gave way (' + (worst * 1000).toFixed(1) + ' mN·m against ' + (Fm.Mglue * 1000).toFixed(1) + ')'); // that stick comes free
  }
  function bendNormals(fx, ps) { // each panel's normal as the frame now bends
    const Fm = fx.m, pm = Fm.pm, Np = ps.length;
    for (let k = 0; k < Np; k++) {
      const b = ps[k].n, Nk = fx.io.N[k];
      let nx = b[0], ny = b[1], nz = b[2];
      for (let j = 0; j < pm; j++) { const o3 = (j * Np + k) * 3, e = fx.eta[j]; nx += e * Fm.dn[o3]; ny += e * Fm.dn[o3 + 1]; nz += e * Fm.dn[o3 + 2]; }
      const l = Math.hypot(nx, ny, nz) || 1;
      Nk[0] = nx / l; Nk[1] = ny / l; Nk[2] = nz / l;
    }
  }
  /* The frame bends on through a rebuild (build 94). The rebuilt plane's joints are the airframe's joints that are left, at the same
     places, so the shapes the frame bends in now carry over to them: a job works out what they do to the new plane's panels, props
     and glued ends before it swaps in. A shape that keeps less than half its moving mass on the joints that are left goes with the
     parts that are gone. The rest are scaled to the mass that is left, and their amounts with them, so every joint keeps its shift.
     Then a job works out the rebuilt frame's own shapes, and they take the frame's shift and speed as they are. */
  function* carryGen(Fm, P, P2, out) { // out: the sticks of loose parts, left out of the new shapes
    const F = P.frame, F2 = P2.frame, key = (q) => Math.round(q[0] * 1e5) + ',' + Math.round(q[1] * 1e5) + ',' + Math.round(q[2] * 1e5), at = new Map();
    F.joints.forEach((q, i) => at.set(key(q), i));
    const n2 = F2.joints.length, from = F2.joints.map((q) => { const i = at.get(key(q)); return i === undefined ? -1 : i; }), live = frameLive(P2, F2, out), ms = frameMass(P2, F2, live), keep = [], sc = [], phi = [], tho = [], w = [];
    yield 'carry: joints';
    for (let j = 0; j < Fm.pm; j++) {
      if (j) yield 'carry: shape';
      const f = new Float64Array(3 * n2), t = new Float64Array(3 * n2); let m = 0;
      for (let i = 0; i < n2; i++) { const o = from[i]; if (o < 0 || !(ms[i] > 0)) continue; for (let r = 0; r < 3; r++) { f[3 * i + r] = Fm.phi[j][3 * o + r]; t[3 * i + r] = Fm.tho[j][3 * o + r]; } m += ms[i] * (f[3 * i] * f[3 * i] + f[3 * i + 1] * f[3 * i + 1] + f[3 * i + 2] * f[3 * i + 2]); } // a joint the frame no longer holds keeps no share
      if (!(m > 0.5)) continue; // most of it moved the parts that are gone
      const k = 1 / Math.sqrt(m); for (let i = 0; i < 3 * n2; i++) { f[i] *= k; t[i] *= k; }
      keep.push(j); sc.push(k); phi.push(f); tho.push(t); w.push(Fm.w[j]);
    }
    const S = yield* modalShapesGen(P2, F2, phi.length, Float64Array.from(w), phi, tho, live); S.ms = ms; S.out = out || null;
    return { from: Fm, out: out || null, keep: keep, sc: sc, m: S };
  }
  const sameOut = (a, b) => (!a && !b) || (!!a && !!b && a.size === b.size && Array.from(a).every((id) => b.has(id))); // the same loose parts left out
  function carryTo(sim, P, P2, c) { // the frame bends on in carried shapes: each kept shape's amount scaled with it, so every joint keeps its shift
    const fx = sim.flex, Np = P2.model.panels.length;
    sim.flex = c && c.keep.length ? { m: c.m, eta: Float64Array.from(c.keep, (j, k) => fx.eta[j] / c.sc[k]), etad: Float64Array.from(c.keep, (j, k) => fx.etad[j] / c.sc[k]), steps: 0, glue: 0, settle: false, io: P2.model === P.model ? fx.io : { P: P2, N: P2.model.panels.map((p) => p.n.slice()), V: new Float64Array(3 * Np), pf: new Float64Array(3 * Np) } } : null;
    if (sim.flex) { sim.flex.io.P = P2; bendNormals(sim.flex, P2.model.panels); } else sim.flexWant = true;
  }
  function ownShapes(sim) { // a job works out the shapes of the frame as it now stands, without its loose parts, and they take its shift and speed as they are
    const P = sim.P, out = foldsOut(sim); if (!sim.flex || !P.frame) return;
    dropJobs(sim, ['modes']);
    addJob(sim, 'modes', frameModesGen(P, { out: out }), (Fm) => { if (sim.P.frame !== P.frame || sim.P.model !== P.model) return; if (!sameOut(foldsOut(sim), out)) { ownShapes(sim); return; } adoptShapes(sim, sim.P, Fm); }); // shapes for loose parts that hang no longer, or for parts that hang now, are worked out again
  }
  function adoptShapes(sim, P, Fm) { // the frame's own shapes, worked out by a job, take its shift and speed as they are
    const fx = sim.flex; if (!Fm || !fx || sim.P !== P || fx.m === Fm || !Fm.ms) return;
    fx.io.P = P;
    const n = P.frame.joints.length, u = flexU(fx.m, fx.eta, n), v = flexU(fx.m, fx.etad, n), ms = Fm.ms, eta = new Float64Array(Fm.pm), etad = new Float64Array(Fm.pm);
    for (let j = 0; j < Fm.pm; j++) { const f = Fm.phi[j]; let a = 0, b = 0; for (let i = 0; i < n; i++) { const m = ms[i]; if (!m) continue; a += m * (f[3 * i] * u[3 * i] + f[3 * i + 1] * u[3 * i + 1] + f[3 * i + 2] * u[3 * i + 2]); b += m * (f[3 * i] * v[3 * i] + f[3 * i + 1] * v[3 * i + 1] + f[3 * i + 2] * v[3 * i + 2]); } eta[j] = a; etad[j] = b; } // each shape's share, in the mass's measure
    fx.m = Fm; fx.eta = eta; fx.etad = etad; bendNormals(fx, P.model.panels);
  }
  /* ======================= CELLS (build 84: perf spec step P1, with Tony's call on grouping) ======================= */
  /*
    The frame as a tree of cells, kept in typed arrays. A leaf cell is a few neighboring sticks of one part, at most CELL.leaf of
    them. Each joint belongs to one leaf: the one most of its sticks are in. Cells bound groups of cells: each parent cell holds
    two neighbors, up to a segment (one connected piece of a part, such as a wing, a boom or a fin), and the segments make the
    plane. A bond joins two leaves where sticks of one end on joints of the other, and its size is the count of those stick
    ends. The parents give the plane its overall cohesion, and the leaves allow local events: in the damage steps to come, an
    overload breaks the bonds of one leaf at a time, and only a parent whose bonds all fail lets a piece go.
    The leaves also carry the drawing: each frame every leaf takes the rigid place that best fits its joints as the frame bends
    (or turns with a loose part's swing), and the sticks and paper follow those places on the GPU.
  */
  const CELL = { leaf: 12 }; // the most sticks in a leaf cell (the spec: about 320 cells for 3,072 sticks)
  function cellTree(P) { return drain(cellTreeGen(P)); }
  function* cellTreeGen(P) { // yields after each segment's tree and each pass over the leaves (build 86)
    const S = P.sticks, nS = S.length, J = P.frame ? P.frame.joints : [], nJ = J.length, Bs = (P.build && P.build.sticks) || [], PB = PHYS.build;
    const ends = (k) => S[k].n || [-1, -1];
    const byPart = new Map(); // segments: the connected pieces of each part
    for (let k = 0; k < nS; k++) { const pt = (Bs[k] && Bs[k].part) || 'frame'; if (!byPart.has(pt)) byPart.set(pt, []); byPart.get(pt).push(k); }
    const up = new Int32Array(nJ), top = (a) => { while (up[a] !== a) { up[a] = up[up[a]]; a = up[a]; } return a; }, segs = [];
    for (const [pt, list] of byPart) {
      for (const k of list) for (const j of ends(k)) if (j >= 0) up[j] = j;
      for (const k of list) { const e = ends(k); if (e[0] >= 0 && e[1] >= 0) { const ra = top(e[0]), rb = top(e[1]); if (ra !== rb) up[ra] = rb; } }
      const comp = new Map();
      for (const k of list) { const a = ends(k)[0], key = a >= 0 ? top(a) : -1 - k; if (!comp.has(key)) comp.set(key, []); comp.get(key).push(k); }
      for (const c of comp.values()) segs.push({ part: pt, sticks: c });
    }
    yield 'segments';
    const mid = new Float64Array(3 * nS); for (let k = 0; k < nS; k++) for (let i = 0; i < 3; i++) mid[3 * k + i] = (S[k].a[i] + S[k].b[i]) / 2;
    const box = (list) => { const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]; for (const k of list) for (const q of [S[k].a, S[k].b]) for (let i = 0; i < 3; i++) { if (q[i] < lo[i]) lo[i] = q[i]; if (q[i] > hi[i]) hi[i] = q[i]; } return lo.concat(hi); };
    const all = []; for (let k = 0; k < nS; k++) all.push(k);
    const nd = { parent: [-1], c0: [-1], c1: [-1], leaf: [-1], seg: [-1], s0: [0], sn: [nS], bb: [box(all)] }, order = [], leafNode = [];
    const make = (list, par, sg) => { // a node over these sticks; split at the median along its longest spread until a leaf holds CELL.leaf or fewer
      const id = nd.parent.length;
      nd.parent.push(par); nd.c0.push(-1); nd.c1.push(-1); nd.seg.push(sg); nd.leaf.push(-1); nd.s0.push(order.length); nd.sn.push(0); nd.bb.push(box(list));
      if (list.length <= CELL.leaf) { nd.leaf[id] = leafNode.length; leafNode.push(id); for (const k of list) order.push(k); }
      else {
        let ax = 0, w = -1;
        for (let i = 0; i < 3; i++) { let a = Infinity, b = -Infinity; for (const k of list) { const v = mid[3 * k + i]; if (v < a) a = v; if (v > b) b = v; } if (b - a > w) { w = b - a; ax = i; } }
        const s = list.slice().sort((p, q) => mid[3 * p + ax] - mid[3 * q + ax]), h = s.length >> 1;
        nd.c0[id] = make(s.slice(0, h), id, sg); nd.c1[id] = make(s.slice(h), id, sg);
      }
      nd.sn[id] = order.length - nd.s0[id];
      return id;
    };
    const segRoot = []; for (let i = 0; i < segs.length; i++) { segRoot.push(make(segs[i].sticks, 0, i)); yield 'cell tree'; }
    const nL = leafNode.length, nN = nd.parent.length;
    const stickLeaf = new Uint16Array(nS), jointLeaf = new Uint16Array(nJ), jn = new Int32Array(nJ), mass = new Float32Array(nL), fitS = [0], fitJ = [];
    for (let l = 0; l < nL; l++) { const id = leafNode[l]; for (let i = nd.s0[id]; i < nd.s0[id] + nd.sn[id]; i++) { const k = order[i], L = Math.hypot(S[k].b[0] - S[k].a[0], S[k].b[1] - S[k].a[1], S[k].b[2] - S[k].a[2]); stickLeaf[k] = l; mass[l] += PB.stick.mass * L / PB.stick.length; } }
    yield 'leaves';
    for (let l = 0; l < nL; l++) { // each joint goes to the leaf that holds most of its sticks; a leaf's fit uses every joint its sticks touch
      const id = leafNode[l], cnt = new Map();
      for (let i = nd.s0[id]; i < nd.s0[id] + nd.sn[id]; i++) for (const j of ends(order[i])) if (j >= 0) cnt.set(j, (cnt.get(j) || 0) + 1);
      for (const [j, c] of cnt) { if (c > jn[j]) { jn[j] = c; jointLeaf[j] = l; } fitJ.push(j); }
      fitS.push(fitJ.length);
    }
    yield 'joints to leaves';
    const cen = new Float32Array(3 * nL), Jinv = new Float32Array(9 * nL);
    for (let l = 0; l < nL; l++) { // the centroid of its joints, and the inverse of their spread about it (for the turn that best fits their shift)
      const f0 = fitS[l], f1 = fitS[l + 1], n = Math.max(1, f1 - f0); let cx = 0, cy = 0, cz = 0;
      for (let i = f0; i < f1; i++) { const q = J[fitJ[i]]; cx += q[0]; cy += q[1]; cz += q[2]; }
      cx /= n; cy /= n; cz /= n; cen[3 * l] = cx; cen[3 * l + 1] = cy; cen[3 * l + 2] = cz;
      const M = [0, 0, 0, 0, 0, 0, 0, 0, 0];
      for (let i = f0; i < f1; i++) { const q = J[fitJ[i]], r = [q[0] - cx, q[1] - cy, q[2] - cz], r2 = r[0] * r[0] + r[1] * r[1] + r[2] * r[2]; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) M[3 * a + b] += (a === b ? r2 : 0) - r[a] * r[b]; }
      const e = 1e-3 * (M[0] + M[4] + M[8]) / 3 + 1e-12; M[0] += e; M[4] += e; M[8] += e; // a line of joints cannot say how it turns about itself: that turn stays small
      const d = M[0] * (M[4] * M[8] - M[5] * M[7]) - M[1] * (M[3] * M[8] - M[5] * M[6]) + M[2] * (M[3] * M[7] - M[4] * M[6]);
      const iv = [M[4] * M[8] - M[5] * M[7], M[2] * M[7] - M[1] * M[8], M[1] * M[5] - M[2] * M[4], M[5] * M[6] - M[3] * M[8], M[0] * M[8] - M[2] * M[6], M[2] * M[3] - M[0] * M[5], M[3] * M[7] - M[4] * M[6], M[1] * M[6] - M[0] * M[7], M[0] * M[4] - M[1] * M[3]];
      for (let i = 0; i < 9; i++) Jinv[9 * l + i] = iv[i] / d;
    }
    yield 'leaf fits';
    const pairs = new Map(); // bonds: stick ends of one leaf on joints of another
    for (let k = 0; k < nS; k++) { const l = stickLeaf[k]; for (const j of ends(k)) if (j >= 0 && jointLeaf[j] !== l) { const m = jointLeaf[j], key = Math.min(l, m) * 65536 + Math.max(l, m); pairs.set(key, (pairs.get(key) || 0) + 1); } }
    const deg = new Uint32Array(nL + 1); for (const key of pairs.keys()) { deg[Math.floor(key / 65536) + 1]++; deg[(key % 65536) + 1]++; }
    for (let l = 0; l < nL; l++) deg[l + 1] += deg[l];
    const adj = new Uint16Array(deg[nL]), adjN = new Uint16Array(deg[nL]), fill = deg.slice(0, nL);
    for (const [key, c] of pairs) { const a = Math.floor(key / 65536), b = key % 65536; adj[fill[a]] = b; adjN[fill[a]++] = c; adj[fill[b]] = a; adjN[fill[b]++] = c; }
    return {
      P: P, nS: nS, nJ: nJ, nL: nL, nN: nN, J: J, order: Uint32Array.from(order), stickLeaf: stickLeaf, jointLeaf: jointLeaf, mass: mass,
      leafNode: Int32Array.from(leafNode), fitStart: Uint32Array.from(fitS), fitJ: Uint32Array.from(fitJ), cen: cen, Jinv: Jinv, adjStart: deg, adj: adj, adjN: adjN,
      node: { parent: Int32Array.from(nd.parent), c0: Int32Array.from(nd.c0), c1: Int32Array.from(nd.c1), leaf: Int32Array.from(nd.leaf), seg: Int32Array.from(nd.seg), s0: Uint32Array.from(nd.s0), sn: Uint32Array.from(nd.sn), bb: Float32Array.from([].concat(...nd.bb)) },
      seg: { n: segs.length, root: Int32Array.from(segRoot), part: segs.map((g) => g.part) },
      mfit: null, mfitFor: null, mark: new Uint32Array(nJ), stamp: 0, uj: new Float64Array(3 * nJ)
    };
  }
  function cellModes(T, Fm) { // each leaf's rigid share of each bending shape: its shift and its turn per unit of the shape
    const pm = Fm.pm, nL = T.nL, mf = new Float32Array(nL * pm * 6), J = T.J;
    for (let l = 0; l < nL; l++) {
      const f0 = T.fitStart[l], f1 = T.fitStart[l + 1], n = Math.max(1, f1 - f0), cx = T.cen[3 * l], cy = T.cen[3 * l + 1], cz = T.cen[3 * l + 2], I = T.Jinv, g = 9 * l;
      for (let m = 0; m < pm; m++) {
        const ph = Fm.phi[m]; let tx = 0, ty = 0, tz = 0, bx = 0, by = 0, bz = 0;
        for (let i = f0; i < f1; i++) { const j = T.fitJ[i], ux = ph[3 * j], uy = ph[3 * j + 1], uz = ph[3 * j + 2], rx = J[j][0] - cx, ry = J[j][1] - cy, rz = J[j][2] - cz; tx += ux; ty += uy; tz += uz; bx += ry * uz - rz * uy; by += rz * ux - rx * uz; bz += rx * uy - ry * ux; }
        const o = (l * pm + m) * 6; mf[o] = tx / n; mf[o + 1] = ty / n; mf[o + 2] = tz / n; // (the joints sit about their centroid, so the mean shift adds no turn)
        mf[o + 3] = I[g] * bx + I[g + 1] * by + I[g + 2] * bz; mf[o + 4] = I[g + 3] * bx + I[g + 4] * by + I[g + 5] * bz; mf[o + 5] = I[g + 6] * bx + I[g + 7] * by + I[g + 8] * bz;
      }
    }
    T.mfit = mf; T.mfitFor = Fm;
  }
  function cellWrite(out, o, T, l, tx, ty, tz, wx, wy, wz) { // a leaf's place: turned by w about its centroid, then shifted by t; three rows of a 3x4 matrix
    const th = Math.hypot(wx, wy, wz), cx = T.cen[3 * l], cy = T.cen[3 * l + 1], cz = T.cen[3 * l + 2];
    let r0 = 1, r1 = -wz, r2 = wy, r3 = wz, r4 = 1, r5 = -wx, r6 = -wy, r7 = wx, r8 = 1;
    if (th > 1e-9) { const x = wx / th, y = wy / th, z = wz / th, c = Math.cos(th), s = Math.sin(th), C = 1 - c; r0 = c + x * x * C; r1 = x * y * C - z * s; r2 = x * z * C + y * s; r3 = y * x * C + z * s; r4 = c + y * y * C; r5 = y * z * C - x * s; r6 = z * x * C - y * s; r7 = z * y * C + x * s; r8 = c + z * z * C; }
    out[o] = r0; out[o + 1] = r1; out[o + 2] = r2; out[o + 3] = cx + tx - (r0 * cx + r1 * cy + r2 * cz);
    out[o + 4] = r3; out[o + 5] = r4; out[o + 6] = r5; out[o + 7] = cy + ty - (r3 * cx + r4 * cy + r5 * cz);
    out[o + 8] = r6; out[o + 9] = r7; out[o + 10] = r8; out[o + 11] = cz + tz - (r6 * cx + r7 * cy + r8 * cz);
  }
  /* Every leaf's place as the frame now stands, 12 numbers a leaf into out: the bending shapes by their amounts (no joint is
     touched: each leaf keeps its share of each shape), then a loose part's swing about its hinge. A leaf wholly in the part turns
     with it; a leaf across its hinge is fitted again to its joints' own shift. */
  function cellPose(sim, T, out) {
    const fx = sim.flex, Fm = fx && fx.m && fx.m.phi && fx.m.phi.length && fx.m.phi[0].length === 3 * T.nJ ? fx.m : null, nL = T.nL;
    if (Fm && T.mfitFor !== Fm) cellModes(T, Fm);
    const pm = Fm ? Fm.pm : 0, eta = Fm ? fx.eta : null, mf = T.mfit;
    for (let l = 0; l < nL; l++) {
      let tx = 0, ty = 0, tz = 0, wx = 0, wy = 0, wz = 0;
      for (let m = 0; m < pm; m++) { const e = eta[m]; if (!e) continue; const o = (l * pm + m) * 6; tx += e * mf[o]; ty += e * mf[o + 1]; tz += e * mf[o + 2]; wx += e * mf[o + 3]; wy += e * mf[o + 4]; wz += e * mf[o + 5]; }
      cellWrite(out, 12 * l, T, l, tx, ty, tz, wx, wy, wz);
    }
    if (!sim.folds || sim.P.cells !== T) return out; // loose parts turn the plane's own cells (a shear's copy of the plane shares them; a rebuilt plane has its own)
    for (const f of sim.folds) {
      if (f.state === 'held' || f.th === f.base) continue;
      const Rr = rotm(f.axis, f.th - f.base), piv = sub(f.pivot, T.P.o), st = ++T.stamp, J = T.J, uj = T.uj;
      for (const j of foldMap(sim, f).nodes) T.mark[j] = st;
      for (let l = 0; l < nL; l++) {
        const f0 = T.fitStart[l], f1 = T.fitStart[l + 1]; let k = 0;
        for (let i = f0; i < f1; i++) if (T.mark[T.fitJ[i]] === st) k++;
        if (!k) continue;
        if (k === f1 - f0) { // wholly in the loose part: it turns with it
          const o = 12 * l, R = [out[o], out[o + 1], out[o + 2], out[o + 4], out[o + 5], out[o + 6], out[o + 8], out[o + 9], out[o + 10]], t = [out[o + 3] - piv[0], out[o + 7] - piv[1], out[o + 11] - piv[2]];
          for (let a = 0; a < 3; a++) { for (let b = 0; b < 3; b++) out[o + 4 * a + b] = Rr[3 * a] * R[b] + Rr[3 * a + 1] * R[3 + b] + Rr[3 * a + 2] * R[6 + b]; out[o + 4 * a + 3] = piv[a] + Rr[3 * a] * t[0] + Rr[3 * a + 1] * t[1] + Rr[3 * a + 2] * t[2]; }
          continue;
        }
        let tx = 0, ty = 0, tz = 0, bx = 0, by = 0, bz = 0; const cx = T.cen[3 * l], cy = T.cen[3 * l + 1], cz = T.cen[3 * l + 2], n = f1 - f0, I = T.Jinv, g = 9 * l; // across the hinge: fit the joints' own shift
        for (let i = f0; i < f1; i++) {
          const j = T.fitJ[i], x = J[j]; let ux = 0, uy = 0, uz = 0;
          for (let m = 0; m < pm; m++) { const e = eta[m]; if (e) { ux += e * Fm.phi[m][3 * j]; uy += e * Fm.phi[m][3 * j + 1]; uz += e * Fm.phi[m][3 * j + 2]; } }
          if (T.mark[j] === st) { const y = add(piv, mv(Rr, sub(x, piv))); ux += y[0] - x[0]; uy += y[1] - x[1]; uz += y[2] - x[2]; }
          const rx = x[0] - cx, ry = x[1] - cy, rz = x[2] - cz; tx += ux; ty += uy; tz += uz; bx += ry * uz - rz * uy; by += rz * ux - rx * uz; bz += rx * uy - ry * ux;
        }
        cellWrite(out, 12 * l, T, l, tx / n, ty / n, tz / n, I[g] * bx + I[g + 1] * by + I[g + 2] * bz, I[g + 3] * bx + I[g + 4] * by + I[g + 5] * bz, I[g + 6] * bx + I[g + 7] * by + I[g + 8] * bz);
      }
    }
    return out;
  }
  /* ======================= SMALL BREAKS (build 85: perf spec step P2) ======================= */
  /*
    A small break (at most PHYS.damage.micro sticks) that cuts nothing loose needs no new plane. Its sticks, and the paper on
    them, go dead in the plane as it stands. The aero drops their drag. Each lattice panel under lost paper keeps only the share
    of its paper that is left (its fill), so the lift under a lost square goes with it. The cuts, the glue checks and the
    birds skip dead sticks, and the spider sees them as missing. Her repair brings them back the same way. The mass of the
    lost parts stays in the sums until the next rebuild (under 1% for a small break).
  */
  function* damageInitGen(P) { // what each stick and paper square touches, worked out once a plane
    const B = P.build, nS = B.sticks.length, nK = B.skins.length, ix = new Map(), kx = new Map();
    B.sticks.forEach((s, i) => ix.set(s.id, i)); B.skins.forEach((k, j) => kx.set(k.id, j));
    P.dead = new Uint8Array(nS); P.deadSkin = new Uint8Array(nK); P.deadGen = 0; P.stickIndex = ix; P.skinIndex = kx; P.live = null; P.liveGen = -1;
    const hs = new Set(hullSticks(B)); P.hullStick = Uint8Array.from(B.sticks, (x) => (hs.has(x) ? 1 : 0)); // the hulls' sticks: the piece a break leaves flying is the biggest that keeps one (build 86)
    P.cells = yield* cellTreeGen(P);
    const sk = []; for (let i = 0; i < nS; i++) sk.push([]);
    B.skins.forEach((k, j) => { for (const id of k.sticks) { const i = ix.get(id); if (i !== undefined) sk[i].push(j); } });
    P.stickSkins = sk;
    const nJ = P.frame ? P.frame.joints.length : 0, js = new Uint32Array(nJ + 1); // each joint's sticks, for the search that proves a break cuts nothing loose
    for (const s of P.sticks) if (s.n) for (const j of s.n) if (j >= 0) js[j + 1]++;
    for (let j = 0; j < nJ; j++) js[j + 1] += js[j];
    const jk = new Int32Array(js[nJ]), at = js.slice(0, nJ);
    P.sticks.forEach((s, i) => { if (s.n) for (const j of s.n) if (j >= 0) jk[at[j]++] = i; });
    P.jStart = js; P.jStick = jk; P.seen = new Uint32Array(nJ); P.stamp = 0; P.queue = new Int32Array(Math.max(1, nJ));
    const m = P.model, ps = m.panels, N = ps.length, map = new Int32Array(16 * N).fill(-1), cov = new Uint8Array(N), f0 = new Float64Array(N), G = 0.05, grid = new Map(), quads = [], sp = [];
    for (let j = 0; j < nK; j++) sp.push([]);
    const gk = (gx, gy, gz) => (gx + 512) + 1024 * ((gy + 512) + 1024 * (gz + 512)), key = (x, y, z) => gk(Math.floor(x / G), Math.floor(y / G), Math.floor(z / G)); // cells 5 cm wide, keyed by number (build 86: a string per look cost 8 ms a plane)
    B.skins.forEach((k, j) => { // each paper square as a flat quad about the center of gravity, filed by where its middle is
      const q = skinCorners(B, k); if (!q || q.length < 3) return;
      const Q = q.map((v) => sub(v, P.o)); let n = [0, 0, 0];
      for (let t = 1; t + 1 < Q.length; t++) n = add(n, cross(sub(Q[t], Q[0]), sub(Q[t + 1], Q[0])));
      const nl = len(n); if (nl < 1e-12) return;
      const c = mul(Q.reduce((a, v) => add(a, v), [0, 0, 0]), 1 / Q.length), kk = key(c[0], c[1], c[2]);
      if (!grid.has(kk)) grid.set(kk, []); grid.get(kk).push(quads.length); quads.push({ j: j, Q: Q, n: mul(n, 1 / nl), c: c });
    });
    yield 'paper quads';
    const inside = (qd, X) => { if (Math.abs(dot(sub(X, qd.c), qd.n)) > 0.004) return false; let sg = 0; for (let t = 0; t < qd.Q.length; t++) { const a = qd.Q[t], b = qd.Q[(t + 1) % qd.Q.length], cr = dot(cross(sub(b, a), sub(X, a)), qd.n); if (Math.abs(cr) < 1e-12) continue; if (!sg) sg = Math.sign(cr); else if (Math.sign(cr) !== sg) return false; } return true; };
    for (let k = 0; k < N; k++) { // the paper square under each of the 16 points fillOf samples on each lattice panel
      if ((k & 3) === 3) yield 'paper map';
      const C = ps[k].corners; f0[k] = ps[k].fill;
      for (let i = 0; i < 4; i++) for (let u = 0; u < 4; u++) {
        const fw = (i + 0.5) / 4, X = lerp(lerp(C[0], C[1], fw), lerp(C[3], C[2], fw), (u + 0.5) / 4), gx = Math.floor(X[0] / G), gy = Math.floor(X[1] / G), gz = Math.floor(X[2] / G);
        let hit = -1;
        for (let a = -1; a <= 1 && hit < 0; a++) for (let b = -1; b <= 1 && hit < 0; b++) for (let c = -1; c <= 1 && hit < 0; c++) { const L = grid.get(gk(gx + a, gy + b, gz + c)); if (L) for (const qi of L) if (inside(quads[qi], X)) { hit = quads[qi].j; break; } }
        map[16 * k + 4 * i + u] = hit;
        if (hit >= 0) { cov[k]++; if (sp[hit].indexOf(k) < 0) sp[hit].push(k); }
      }
    }
    P.fillMap = map; P.fillCov = cov; P.fill0 = f0; P.skinPanels = sp;
    m.dead = P.dead; m.deadSkin = P.deadSkin;
    for (const c of m.cover || []) c.k = kx.has(c.id) ? kx.get(c.id) : -1;
  }
  function refill(P, skins) { // the lattice panels under these paper squares keep the share of their paper that is still there
    const ps = P.model.panels, map = P.fillMap, seen = new Set(); let cross = false;
    for (const j of skins) for (const k of P.skinPanels[j]) {
      if (seen.has(k)) continue; seen.add(k);
      let live = 0; for (let t = 0; t < 16; t++) { const s = map[16 * k + t]; if (s >= 0 && !P.deadSkin[s]) live++; }
      const was = ps[k].fill; ps[k].fill = !P.fillCov[k] || live === P.fillCov[k] ? P.fill0[k] : P.fill0[k] * live / P.fillCov[k];
      if ((was === 0) !== (ps[k].fill === 0)) cross = true;
    }
    if (cross) deadPanels(P); // a panel lost its last paper, or got some back: the dead set changes (build 92)
  }
  function stillJoined(P, i) { // with stick i dead, are its two ends still joined through live sticks? (around a paper square the way is 3 sticks)
    const s = P.sticks[i]; if (!s.n || s.n[0] < 0 || s.n[1] < 0) return false;
    const a = s.n[0], b = s.n[1], js = P.jStart, jk = P.jStick, D = P.dead;
    const held = (j) => { for (let t = js[j]; t < js[j + 1]; t++) if (!D[jk[t]]) return true; return false; };
    if (!held(a) || !held(b)) return true; // an end that nothing else holds goes with the stick: no piece is cut loose
    const st = ++P.stamp, Q = P.queue; let h = 0, n = 0; Q[n++] = a; P.seen[a] = st;
    while (h < n && n < 300) { // a short search: if the way round is longer, the full path decides
      const j = Q[h++];
      for (let t = js[j]; t < js[j + 1]; t++) { const k = jk[t]; if (D[k]) continue; const e = P.sticks[k].n, o = e[0] === j ? e[1] : e[0]; if (o < 0 || P.seen[o] === st) continue; if (o === b) return true; P.seen[o] = st; Q[n++] = o; }
    }
    return false;
  }
  function microBreak(sim, idxs, why, quiet) { // a small break that cuts nothing loose: its sticks and their paper go dead in the plane as it stands
    const P = sim.P, B = P.build, D = P.dead;
    if (!D || !idxs.length || idxs.length > PHYS.damage.micro) return false;
    for (const i of idxs) { const id = B.sticks[i].id; if (B.sticks[i].hull || sim.folds.some((f) => f.ids.indexOf(id) >= 0 || f.hinges.indexOf(id) >= 0)) return false; } // a band spar, or a member of a loose part: the full path
    for (const i of idxs) D[i] = 1;
    for (const i of idxs) if (!stillJoined(P, i)) { for (const j of idxs) D[j] = 0; return false; } // it would cut a piece loose: the full path
    const ks = []; for (const i of idxs) for (const j of P.stickSkins[i]) if (!P.deadSkin[j]) { P.deadSkin[j] = 1; ks.push(j); }
    if (ks.length) refill(P, ks);
    for (const i of idxs) massTake(P, 'stick', i, -1); for (const j of ks) massTake(P, 'skin', j, -1); massApply(P); // their mass leaves the sums at once (build 91)
    P.deadGen++;
    const Sp = sim.spider && sim.spider.pend; // a repair batch on its way leaves them out too
    if (Sp) { const gs = new Set(idxs.map((i) => B.sticks[i].id)), gk = new Set(ks.map((j) => B.skins[j].id)); Sp.sticks = Sp.sticks.filter((x) => !gs.has(x.id)); Sp.skins = Sp.skins.filter((k) => !gk.has(k.id)); }
    const s = sim.state, R0 = qToM(s.q);
    sim.breaks.push({ t: s.t, w: sim.clock, what: 'sticks', micro: true, quiet: !!quiet, P: P, ids: idxs.slice(), skins: ks, sticks: quiet ? [] : idxs.map((i) => ({ a: add(s.p, mv(R0, sub(B.sticks[i].a, P.o))), b: add(s.p, mv(R0, sub(B.sticks[i].b, P.o))) })), v: s.v.slice(), paper: ks.length });
    if (!quiet) sim.events.push({ t: s.t, what: why + ': ' + idxs.length + (idxs.length > 1 ? ' sticks' : ' stick') + ' and ' + ks.length + ' paper panels lost, and the plane flies on as it stands' });
    return true;
  }
  function microMendOf(sim, T) { // a finished repair of a dead stick or paper square of the plane as it stands, if it is one
    const P = sim.P; if (!P.dead) return null;
    if (T.kind === 'stick') { const i = P.stickIndex.get(T.s.id); return i !== undefined && P.dead[i] ? { kind: 'stick', i: i } : null; }
    if (T.kind !== 'blade' && T.kind !== 'reel' && T.k) { const j = P.skinIndex.get(T.k.id); return j !== undefined && P.deadSkin[j] && T.k.sticks.every((id) => { const i = P.stickIndex.get(id); return i !== undefined && !P.dead[i]; }) ? { kind: 'skin', i: j } : null; }
    return null;
  }
  function microMend(sim, kind, i) { // the spider puts it back: no rebuild
    const P = sim.P;
    if (kind === 'stick') P.dead[i] = 0; else { P.deadSkin[i] = 0; refill(P, [i]); }
    massTake(P, kind === 'stick' ? 'stick' : 'skin', i, 1); massApply(P); // its mass is back in the sums at once (build 91)
    P.deadGen++;
    (sim.mends || (sim.mends = [])).push({ t: sim.state.t, P: P, ids: kind === 'stick' ? [i] : [], skins: kind === 'stick' ? [] : [i] });
  }
  function liveBuild(P) { // the build as it now stands: without its dead sticks and paper
    if (!P.dead) return P.build;
    if (P.live && P.liveGen === P.deadGen) return P.live;
    const B = P.build; P.live = Object.assign({}, B, { sticks: B.sticks.filter((x, i) => !P.dead[i]), skins: B.skins.filter((k, j) => !P.deadSkin[j]) }); P.liveGen = P.deadGen;
    return P.live;
  }
  function flexDisp(sim) {
    const P = sim.P, n = P.frame ? P.frame.joints.length : 0, loose = (sim.folds || []).filter((f) => f.state !== 'held' && f.th !== f.base);
    if (!n || (!sim.flex && !loose.length)) return null;
    const u = sim.flex ? flexU(sim.flex.m, sim.flex.eta, n) : new Float64Array(3 * n);
    for (const f of loose) {
      const Rr = rotm(f.axis, f.th - f.base), piv = sub(f.pivot, P.o);
      for (const j of foldMap(sim, f).nodes) { const x = P.frame.joints[j], y = add(piv, mv(Rr, sub(x, piv))); u[3 * j] += y[0] - x[0]; u[3 * j + 1] += y[1] - x[1]; u[3 * j + 2] += y[2] - x[2]; }
    }
    return u;
  }
  /*
    A triangle truss along a line: three chords and a triangle at every bay, with paper on its three sides. The triangles hold
    its section, and the paper holds each side square, as tissue does on a stick model. A bay and a side are a match divided by
    sqrt 2, so a brace across a bay is one match. The line is the top chord; the other two hang below it (behind it, for an
    upright line). The paper on a truss is covering: it adds skin friction, not lift.
  */
  function trussOf(p0, p1, bays) { // bays: a set number of bays (each no longer than a match), so its joints can land on a wing's joints
    const L = len(sub(p1, p0)), s = PHYS.build.stick.length / Math.SQRT2, n = bays || Math.max(1, Math.ceil(L / s - 1e-6)), b = L / n, h = s * Math.sqrt(3) / 2;
    if (L < 1e-6) return { segs: [], faces: [], frames: [] };
    const ax = mul(sub(p1, p0), 1 / L);
    let down = sub([0, 0, -1], mul(ax, -ax[2]));
    if (len(down) < 0.3) down = sub([0, -1, 0], mul(ax, -ax[1]));
    down = norm(down);
    const side = norm(cross(ax, down)), top = (i) => add(p0, mul(ax, b * i)), lf = (i) => add(add(top(i), mul(down, h)), mul(side, -s / 2)), rt = (i) => add(add(top(i), mul(down, h)), mul(side, s / 2)), segs = [], faces = [];
    const frames = [];
    for (let i = 0; i <= n; i++) { segs.push([top(i), lf(i)], [top(i), rt(i)], [lf(i), rt(i)]); frames.push([top(i), lf(i), rt(i)]); } // a triangle at every bay
    for (let i = 0; i < n; i++) {
      segs.push([top(i), top(i + 1)], [lf(i), lf(i + 1)], [rt(i), rt(i + 1)]);
      faces.push([top(i), top(i + 1), lf(i + 1), lf(i)], [top(i), rt(i), rt(i + 1), top(i + 1)], [lf(i), lf(i + 1), rt(i + 1), rt(i)]); // paper on each side holds it square
    }
    return { segs: segs, faces: faces, frames: frames };
  }
  /* A truss sample: a triangle-truss body with its prop at the front, a wing two bays deep over a triangle spar whose lower
     chord runs through the body's lower chords, a tailplane on the last bay, and a fin. */
  /* The bigger truss planes: two bodies under a 675 mm wing, and three bodies under a 935 mm wing with more dihedral (a wider
     flat middle needs more tip-up outboard to hold the plane level with no hands). */
  /* The fleet (Tony, build 69): one design tiled wide, Flying Fortress style. A bare truss fuselage with a long tail; an
     engine on its nose when the count is odd; engine pairs out on the wing, each pair adding span; the tail grows with the
     wing. Skeletal: paper only on lifting surfaces and the fin, never on a truss's faces. */
  /*
    A truss plane from a few numbers, in bays (a bay is a match divided by sqrt 2): triangle-truss bodies (each a hull with a
    prop at its front), a wing two bays deep whose middle stays flat over the bodies and whose outer parts tip up by the
    dihedral, each part over its own truss spar, a tailplane across the bodies' last bay with its back edge on short struts
    (a small negative angle), and a fin on each body. The wing's loops sit on the spars' and bodies' joints.
  */
  function trussPlane(o) {
    const sp = PHYS.build.stick.length / Math.SQRT2 * 1000, hw = o.half, fb = Math.max(o.flat, ...o.bodies.map(Math.abs)), tu = o.tailUp;
    const sticks = [], skins = [], byEnds = new Map(), P = (x, y, z) => [x / 1000, y / 1000, z / 1000], key = (p) => p.map((v) => Math.round(v * 1e5)).join(',');
    const stick = (a, b, mark) => { let s = byEnds.get(key(a) + '|' + key(b)) || byEnds.get(key(b) + '|' + key(a)); if (!s) { s = { id: 't' + sticks.length, a: a, b: b, mirror: null }; sticks.push(s); byEnds.set(key(a) + '|' + key(b), s); } if (mark) Object.assign(s, mark); return s.id; };
    const cell = (p, q, r, t, mark) => skins.push({ id: 'p' + skins.length, sticks: [stick(p, q, mark), stick(q, r, mark), stick(r, t, mark), stick(t, p, mark)] });
    const truss = (a, b, mark) => { const T = trussOf(a, b); for (const sg of T.segs) stick(sg[0], sg[1], mark); for (const f of T.faces) cell(f[0], f[1], f[2], f[3], mark); return T; };
    for (const xb of o.bodies) truss(P(xb * sp, o.nose * sp, 0), P(xb * sp, -o.back * sp, 0), { hull: true, truss: true }); // the bodies, each with its prop at the front
    const cd = Math.cos(o.dihedral * D2R), sd = Math.sin(o.dihedral * D2R), wy = [(1 + o.wing) * sp, o.wing * sp, (o.wing - 1) * sp];
    const W = (k, y) => { const a = Math.abs(k), out = Math.max(0, a - fb); return P(Math.sign(k) * (Math.min(a, fb) + out * cd) * sp, y, out * sd * sp); };
    for (let i = -hw; i < hw; i++) for (let r = 0; r < 2; r++) cell(W(i, wy[r]), W(i + 1, wy[r]), W(i + 1, wy[r + 1]), W(i, wy[r + 1]));
    const mid = fb > 0 ? truss(W(-fb, wy[1]), W(fb, wy[1]), { truss: true }) : null; // the flat middle's spar
    const outR = truss(W(fb, wy[1]), W(hw, wy[1]), { truss: true }), outL = truss(W(-fb, wy[1]), W(-hw, wy[1]), { truss: true }); // the outer spars
    // where spars meet at an angle, short ties join their lower chords, so the bend passes through the chords, not one glued joint
    const near = (F1, F2) => { for (const a of F1.slice(1)) { let best = null, bd = 0.02; for (const b of F2.slice(1)) { const d = len(sub(a, b)); if (d < bd) { bd = d; best = b; } } if (best && bd > PHYS.build.joint) stick(a, best, { truss: true }); } };
    if (mid) { near(mid.frames[mid.frames.length - 1], outR.frames[0]); near(mid.frames[0], outL.frames[0]); } else near(outR.frames[0], outL.frames[0]);
    const k0 = Math.min(...o.bodies) - o.tailOut, k1 = Math.max(...o.bodies) + o.tailOut, ty0 = -(o.back - 1) * sp, ty1 = -o.back * sp;
    for (let i = k0; i < k1; i++) cell(P(i * sp, ty0, 0), P((i + 1) * sp, ty0, 0), P((i + 1) * sp, ty1, tu), P(i * sp, ty1, tu));
    for (const xb of o.bodies) {
      stick(P(xb * sp, ty1, 0), P(xb * sp, ty1, tu)); // the strut under the tail's back edge
      for (let f = o.finBays; f >= 1; f--) for (let rr = 0; rr < (o.finRows || 1); rr++) { const ya = -(o.back - f) * sp, yb = -(o.back - f + 1) * sp; cell(P(xb * sp, ya, rr * sp), P(xb * sp, ya, (rr + 1) * sp), P(xb * sp, yb, (rr + 1) * sp), P(xb * sp, yb, rr === 0 && f === 1 ? tu : rr * sp)); } // the fin
    }
    for (const s of sticks) { const m = sticks.find((t) => t !== s && ((key(t.a) === key([-s.a[0], s.a[1], s.a[2]]) && key(t.b) === key([-s.b[0], s.b[1], s.b[2]])) || (key(t.b) === key([-s.a[0], s.a[1], s.a[2]]) && key(t.a) === key([-s.b[0], s.b[1], s.b[2]])))); if (m) s.mirror = m.id; }
    return { sticks: sticks, skins: skins, bands: o.bands || 1, blades: 2 };
  }  /*
    A modern layout: a central fuselage (a drive engine when o.fuse is set), engines in short nacelles on the wing (o.engines, in
    bays out from the middle), a straight wing with dihedral outboard, a tailplane on a spar with one fin at the fuselage's end, and
    legs under every hull so the props clear the ground. Each hull's prop sits just ahead of its nose, with the hamster wheel behind.
  */

  /*
    The twin (Tony, build 71): the first tutorial plane. Two booms and no middle nose. Each boom is a band hull with its prop at
    the front, a shallow Warren truss under it (diagonals close to the flow cost little drag), and a fin at the back, two cells
    tall, sized so one prop at the pull of level flight asks well under the rudder linkage's reach while its mirror idles. The
    wing is straight, flat between the booms and tipped up outboard; the tailplane sits between the booms on a long arm, one
    degree below the wing's angle (a stable V). One strut a side braces the wing, from the foot of the boom to the middle of the
    outer wing, and a tie joins the two feet, so the struts' pull closes across the middle instead of twisting the booms.
    Sizes in mm and bays of 48 mm.
  */

  /*
    The quint (Tony, builds 72 and 74): the twin grown into a five-prop plane, its props in a line seen from above and in a W seen
    from the front. The twin's booms and tail stay; the wing between the booms slopes down from a middle pod (the middle prop at
    its nose, the high point) to the booms (their props at the low points), and the outer wing climbs from the booms to a prop on
    each side (high again). The pattern tiles outward: more props add more of the W. Braced like the twin: a strut a side and a
    tie between the booms' feet. Wire-and-wheel gear on the middle engine.
  */


  /*
    The box family (Tony, builds 74 to 78): twin-boom planes with a forward critter box. A box pod, pointed at both ends, its sides
    papered with windows (one cell tall, three bays long) and a platform inside at each pair's sill, carries a high wing on its
    roof, braced by struts from its floor. Behind the wing the pod ends; two booms carry the tail, one on either side of it:
    each boom is a wing prop's band spar, slung under the wing from ahead of it and run back to the tail, trussed below. A
    tailplane spans the booms' ends, with a fin on each boom. With five props a third pylon runs from the pod back to the
    tailplane's middle, with a fin of its own. The family: the little box (two windows, two props, its nose a point with no
    prop), the middle box (four windows, three props) and the big daddy (six windows, five props).
  */

  /* ======================= THE GROWN PLANES (build 81) ======================= */
  /*
    The planes grow from rules instead of a builder (Tony, build 80: the build tools give way to a customizable procedural plane whose
    default flies well). Every prop count is a stage (Tony, build 81: 1, 2, 3, 4, 5 and on): the wing, the booms and the tail grow
    smoothly, and the crew box moves and is built again as props come (the spider takes the box to make the new engine, and the crew
    move to its new place as it builds). A cell is one match, 48 mm; inside, lengths are in mm, x right, y forward, z up. The rules,
    each from the hands-off checks at build 81:
    - the wing: four cells deep at the tips, and one row deeper for each pair of engines outside a column (Tony, build 89: more wing
      between the engines, tapered going out), its leading edge straight at y = 0, set GROW.inc above a level tail (the stable V, built in, so the bare frame
      glides where the trim flies and each motor gets the strands it needs); flat to the booms and a cell past them, then tipped up
      dih[0] to the struts and dih[1] beyond, so the plane keeps spiral stability to spare in its steepest climb (in a climbing turn
      the outer wing flies a shallower path, meets the air at a higher angle and lifts more);
    - the engines: a nose prop on odd planes (on the one-prop plane its band spar is the keel), and pairs: on the booms, then outboard
      every GROW.pairStep cells; all on one line at about the balance point's height, so power hardly pitches the plane;
    - the tail: level, tailArm cells behind the wing's deepest back edge and GROW.drop cells below the props' line, clear of the wing's
      wake, on twin booms with a fin on each; a long arm adds yaw damping faster than it adds directional stability; Warren spars under
      the tailplane's edges where it reaches past the booms (Tony, build 89: it broke off under strong control); five props and more
      add a pylon from the box's tail to the tailplane's middle, with a small fin;
    - the crew box: two cells wide, rows tall (three from five props on, room for turrets at the windows), window sections of three
      bays one cell tall with a platform at each sill for the seats; the one-prop plane has the seats only, on its keel;
    - the balance: the box slides along under the wing (its window sections ahead of the wing or behind it), or the keel reaches
      forward, for the static margin nearest GROW.margin, from the plane's own lattice and weights.
  */
  const GROW = { inc: 1.5, margin: 0.12, chord: 4, boomX: 5, pairStep: 5, drop: 1, warren: 40, finBays: 2,
    stages: [
      { name: 'one prop', props: 1, half: 11, windows: 0, rows: 2, flat: 6, strutAt: 8, dih: [15, 35], tailArm: 5, tailHalf: 7, tailChord: 2, finRows: 1, bands: 26 },
      { name: 'little box', props: 2, half: 13, windows: 1, rows: 2, flat: 6, strutAt: 9, dih: [25, 45], tailArm: 11, tailHalf: 7, tailChord: 1, finRows: 3, bands: 26 },
      { name: 'middle box', props: 3, half: 16, windows: 2, rows: 2, flat: 6, strutAt: 11, dih: [21, 41], tailArm: 10, tailHalf: 8, tailChord: 1, finRows: 3, bands: 100 }, // dih from [18, 38] at build 90: the deeper middle carries more of the lift on the flat, and the nose prop's twist banked it 1.8 deg at 80% levers
      { name: 'four props', props: 4, half: 19, windows: 2, rows: 2, flat: 6, strutAt: 13, dih: [15, 35], tailArm: 10, tailHalf: 10, tailChord: 1, finRows: 3, bands: 300 },
      { name: 'big daddy', props: 5, half: 22, windows: 3, rows: 3, flat: 6, strutAt: 15, dih: [15, 35], tailArm: 10, tailHalf: 12, tailChord: 1, finRows: 3, pylonFin: 1, bands: 1000 }
    ] };
  /* The build from a stage and its placement (o.zp: the props' line; o.ahead, o.gapBays, o.noseBays, o.tailBays: the box's place;
     o.keelAhead: the one-prop keel's reach). Sticks are named by where they lie, so a stick keeps its name from one size to the next. */
  function growBuild(o) {
    const sticks = [], skins = [], byKey = new Map(), skinKeys = new Set(), p = 48; let part = '';
    const R = (v) => Math.round(v * 100), key = (q) => R(q[0]) + ',' + R(q[1]) + ',' + R(q[2]), m = (q) => [q[0] / 1000, q[1] / 1000, q[2] / 1000];
    const W8 = { m: 0, y: 0, z: 0 }, G8 = { box: { m: 0, y: 0 }, rest: { m: 0, y: 0 } }, PB = PHYS.build; let grp = 'rest'; // the weights as the plane is built, for the balance: all, and by group (the box's group moves with its place)
    const wt = (mass, q) => { W8.m += mass; W8.y += mass * q[1]; W8.z += mass * q[2]; G8[grp].m += mass; G8[grp].y += mass * q[1]; };
    const stick = (a, b, mark) => {
      const ka = key(a), kb = key(b), k = ka < kb ? ka + '|' + kb : kb + '|' + ka;
      let s = byKey.get(k);
      if (!s) { s = { id: 'g' + k, a: m(a), b: m(b), mirror: null, part: part, _a: a, _b: b }; sticks.push(s); byKey.set(k, s); wt(PB.stick.mass * Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 48, [0, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]); }
      if (mark) for (const f in mark) if (mark[f]) s[f] = true;
      return s.id;
    };
    const line = (a, b, mark) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(1, Math.ceil(L / 47.9)), q = []; for (let i = 0; i <= n; i++) q.push([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n]); for (let i = 0; i < n; i++) stick(q[i], q[i + 1], mark); return q; };
    const cell = (a, b, c, d, mark) => { const ids = [stick(a, b, mark), stick(b, c, mark), stick(c, d, mark), stick(d, a, mark)], k = ids.slice().sort().join('&'); if (!skinKeys.has(k)) { skinKeys.add(k); skins.push({ id: 'k' + skins.length, sticks: ids, part: part }); const u = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], v = [d[0] - b[0], d[1] - b[1], d[2] - b[2]]; wt(PB.paper * 0.5e-6 * len(cross(u, v)), [0, (a[1] + b[1] + c[1] + d[1]) / 4, (a[2] + b[2] + c[2] + d[2]) / 4]); } };
    const prop = (q) => wt(PB.prop + PB.wheel, [0, q[1] + 5, q[2]]); // a prop and the hamster's wheel at a band spar's front
    const T = { truss: true }, H = { hull: true }, TH = { truss: true, hull: true }, BR = { brace: true };
    const ch = GROW.chord, hs = o.half, ib = GROW.boomX, ti = Math.tan(GROW.inc * D2R), zp = o.zp, zt = zp - GROW.drop * p, dw = GROW.warren, tc = o.tailChord || 2, rows = o.rows || 2;
    const nose = o.props % 2 === 1, pairs = Math.floor(o.props / 2), outer = []; for (let k = 1; k < pairs; k++) outer.push(ib + k * GROW.pairStep); // a nose prop on odd planes; pairs on the booms, then outboard
    const ribs = pairs ? [ib].concat(outer) : [], chAt = (i) => ch + ribs.filter((e) => Math.abs(i + 0.5) < e).length, chRib = (i) => Math.max(chAt(i - 1), chAt(i)), chIn = chAt(0); // the wing tapers (Tony, build 89): the column of cells from i to i + 1 is one row deeper for each pair of engines outside it, its leading edge straight, so the middle, between the booms, is the deepest
    // the wing: flat to o.flat, tipped up dih[0] to the struts, dih[1] beyond
    const brk = [[o.flat, 0], [o.strutAt, o.dih[0] * D2R], [Infinity, o.dih[1] * D2R]];
    const out = (a) => { let x = 0, z = 0, a0 = 0; for (const [end, g] of brk) { const d = Math.min(a, end) - a0; if (d > 0) { x += d * Math.cos(g); z += d * Math.sin(g); } a0 = end; if (a <= end) break; } return [x * p, z * p]; };
    const W = (i, j) => { const q = out(Math.abs(i)); return [Math.sign(i) * q[0], -j * p, -j * p * ti + q[1]]; }, xAt = (i) => Math.sign(i) * out(Math.abs(i))[0];
    part = 'wing';
    if (!o.boxOnly) for (let i = -hs; i < hs; i++) for (let j = 0; j < chAt(i); j++) cell(W(i, j), W(i + 1, j), W(i + 1, j + 1), W(i, j + 1));
    // the tail's stations, and the line of a boom: level to the wing's back edge where the booms leave it (the middle's), then down GROW.drop cells to the tailplane
    const yTE = -chIn * p, yT0 = -(chIn + o.tailArm) * p, yT1 = yT0 - tc * p, js = 1, ys = -js * p;
    const bz = (y) => (y >= yTE ? zp : (y <= yT0 ? zt : zp + (zt - zp) * (yTE - y) / (yTE - yT0)));
    // a spar on the props' line at x, from y0 back to y1: a triangle truss (its top chord on the props' line, its two lower chords BW to
    // each side and BH under it (sides of 47.5 mm: build 82, shallower booms bent and swung the tail, so the elevator lost its grip), papered on all three faces, so it is stiff every way and in twist; build 82: a flat Warren let the
    // booms twist under the tail's load, the tail's angle changed, and the plane dived), hung from the wing's rib i on posts with
    // covering paper between them; hull marks its top chord as a prop's band spar
    const BW = 24, BH = 41, lo = (q, sd) => [q[0] + sd * BW, q[1], q[2] - BH]; // sides of 47.5 mm
    const truss = (top, topMark) => { // the triangle at each station, the chords, and the paper
      for (const q of top) { stick(q, lo(q, -1), T); stick(q, lo(q, 1), T); stick(lo(q, -1), lo(q, 1), T); }
      for (let k = 0; k + 1 < top.length; k++) { const a = top[k], b = top[k + 1]; stick(a, b, topMark); cell(a, b, lo(b, -1), lo(a, -1), T); cell(b, a, lo(a, 1), lo(b, 1), T); cell(lo(a, -1), lo(b, -1), lo(b, 1), lo(a, 1), T); }
    };
    const spar = (x, i, y0, y1, hull, label) => {
      part = label;
      const pts = []; for (let y = y0; y >= y1 - 1e-6; y -= p) pts.push([x, y, bz(y)]);
      truss(pts, hull ? H : T);
      if (hull) prop(pts[0]);
      const tops = []; for (let j = 0; j <= chRib(i); j++) tops.push(W(i, j)); // a post at every joint of the wing's rib, as deep as the deeper side
      const nPost = Math.max(1, ...tops.map((t) => Math.ceil(Math.abs(t[2] - zp) / 47.9))), post = (t, y) => { const q = []; for (let r = 0; r <= nPost; r++) q.push([x, y, t[2] + (zp - t[2]) * r / nPost]); for (let r = 0; r < nPost; r++) stick(q[r], q[r + 1], T); return q; };
      const P2 = tops.map((t, j) => post(t, -j * p));
      for (let j = 0; j + 1 < tops.length; j++) { stick(tops[j], tops[j + 1], T); for (let r = 0; r < nPost; r++) cell(P2[j][r], P2[j + 1][r], P2[j + 1][r + 1], P2[j][r + 1], T); }
      return pts;
    };
    let tailTip = null, strutRoot = null;
    grp = 'box';
    if (o.windows) {
      // the crew box: two cells wide and rows tall, its roof the wing's middle where they meet; window sections (three bays, one cell
      // tall, in the second row from the bottom) with a pillar bay at each side, ahead of the wing or behind it; a platform at each
      // window's sill for the crew's seats; a point at each end
      const wr = Math.max(0, rows - 2), nW = o.windows, nA = Math.min(nW, o.ahead || 0), nB = nW - nA, gA = nA ? (o.gapBays || 0) : 0, win = [];
      for (let w = 0; w < nA; w++) for (let b = 0; b < 3; b++) win.push(1 + gA + 4 * w + b);
      for (let w = 0; w < nB; w++) for (let b = 0; b < 3; b++) win.push(-chIn - 4 - 4 * w + b);
      const kf = 1 + gA + 4 * nA + (o.noseBays || 0), kb = -chIn - 1 - 4 * nB - (o.tailBays || 0), winSet = new Set(win), X = [-p, 0, p], Z = []; for (let r = 0; r <= rows; r++) Z.push(-r * p);
      const inWing = (k) => k <= 0 && k >= -chIn, top = (x, k) => (inWing(k) ? W(Math.round(x / p), -k)[2] : (k > 0 ? 0 : -chIn * p * ti)), bp = (x, k, r) => [x, k * p, r === 0 ? top(x, k) : Z[r]];
      part = 'box';
      for (let k = kb; k <= kf; k++) {
        for (let xi = 0; xi < 2; xi++) { if (!inWing(k)) stick(bp(X[xi], k, 0), bp(X[xi + 1], k, 0), T); stick(bp(X[xi], k, rows), bp(X[xi + 1], k, rows), T); }
        for (const x of [-p, p]) for (let r = 0; r < rows; r++) stick(bp(x, k, r), bp(x, k, r + 1), T);
      }
      for (let k = kb; k < kf; k++) {
        for (const x of [-p, p]) for (let r = 0; r <= rows; r++) stick(bp(x, k, r), bp(x, k + 1, r), T);
        if (!(inWing(k) && inWing(k + 1))) stick(bp(0, k, 0), bp(0, k + 1, 0), T);
        stick(bp(0, k, rows), bp(0, k + 1, rows), nose ? TH : T); // the floor's middle: the nose prop's band spar on odd planes
        for (const x of [-p, p]) for (let r = 0; r < rows; r++) if (!(winSet.has(k) && r === wr)) cell(bp(x, k, r), bp(x, k + 1, r), bp(x, k + 1, r + 1), bp(x, k, r + 1), T);
        for (let xi = 0; xi < 2; xi++) cell(bp(X[xi], k, rows), bp(X[xi + 1], k, rows), bp(X[xi + 1], k + 1, rows), bp(X[xi], k + 1, rows), T);
        if (!(inWing(k) && inWing(k + 1))) for (let xi = 0; xi < 2; xi++) cell(bp(X[xi], k, 0), bp(X[xi + 1], k, 0), bp(X[xi + 1], k + 1, 0), bp(X[xi], k + 1, 0), T);
      }
      part = 'seats';
      const zs = Z[wr + 1];
      for (const k of win) { for (const kk of [k, k + 1]) for (let xi = 0; xi < 2; xi++) stick([X[xi], kk * p, zs], [X[xi + 1], kk * p, zs], T); stick([0, k * p, zs], [0, (k + 1) * p, zs], T); for (let xi = 0; xi < 2; xi++) cell([X[xi], k * p, zs], [X[xi + 1], k * p, zs], [X[xi + 1], (k + 1) * p, zs], [X[xi], (k + 1) * p, zs], T); }
      part = 'cone';
      const cone = (k0, dir, len, ztip, hullNose) => {
        const per = []; per.push([-p, 0], [0, 0], [p, 0]); for (let r = 1; r <= rows; r++) per.push([p, r]); per.push([0, rows], [-p, rows]); for (let r = rows - 1; r >= 1; r--) per.push([-p, r]);
        const y0 = k0 * p, tip = [0, y0 + dir * len * p, ztip], n = per.length, P0 = per.map((q) => bp(q[0], k0, q[1]));
        let far = 0; for (const q of P0) far = Math.max(far, Math.hypot(q[0], tip[1] - y0, q[2] - ztip));
        const steps = Math.ceil(far / 47.5), rings = [];
        for (let s = 0; s < steps; s++) rings.push(P0.map((q) => { const t = s / steps; return [q[0] * (1 - t), y0 + (tip[1] - y0) * t, q[2] + (ztip - q[2]) * t]; }));
        for (let s = 0; s + 1 < steps; s++) for (let i = 0; i < n; i++) cell(rings[s][i], rings[s][(i + 1) % n], rings[s + 1][(i + 1) % n], rings[s + 1][i], T);
        for (let i = 0; i < n; i++) { stick(rings[steps - 1][i], tip, T); stick(rings[steps - 1][i], rings[steps - 1][(i + 1) % n], T); }
        if (hullNose) { const i = per.findIndex((q) => q[0] === 0 && q[1] === rows); for (let s = 0; s + 1 < steps; s++) stick(rings[s][i], rings[s + 1][i], H); stick(rings[steps - 1][i], tip, H); prop(tip); }
        return tip;
      };
      cone(kf, 1, 3, zp, nose);
      tailTip = cone(kb, -1, 3, zp, false);
      strutRoot = (sx) => [sx * p, ys, Z[rows]];
    } else {
      // one prop: its band spar is the keel, from the prop ahead of the wing back past the wing, with the crew's seats on it where the
      // box's first windows will be
      spar(0, 0, (o.keelAhead || 5) * p, -(chIn + 2) * p, true, 'keel');
      part = 'seats';
      for (let k = 1; k <= 4; k++) for (const sx of [-1, 1]) stick([0, k * p, zp], [sx * p, k * p, zp], T);
      for (let k = 1; k < 4; k++) for (const sx of [-1, 1]) { stick([sx * p, k * p, zp], [sx * p, (k + 1) * p, zp], T); cell([0, k * p, zp], [sx * p, k * p, zp], [sx * p, (k + 1) * p, zp], [0, (k + 1) * p, zp], T); }
      strutRoot = null;
    }
    grp = 'rest';
    if (o.boxOnly) { if (o.props >= 5 && tailTip) { grp = 'box'; part = 'pylon'; const a = tailTip, b = [0, yT0, zt], L = Math.hypot(b[1] - a[1], b[2] - a[2]), n = Math.ceil(L / 47.9), pts = []; for (let k = 0; k <= n; k++) pts.push([0, a[1] + (b[1] - a[1]) * k / n, a[2] + (b[2] - a[2]) * k / n]); truss(pts, T); } return { _box: G8.box }; } // a box-only build: just the weights that move with the box's place
    for (const sx of [-1, 1]) spar(xAt(sx * ib), sx * ib, (pairs ? 3 : 0) * p, yT1, pairs > 0, 'boom'); // the booms carry the tail, and the first pair's props
    for (const i of outer) for (const sx of [-1, 1]) spar(xAt(sx * i), sx * i, 2 * p, -(ch + 2) * p, true, 'nacelle'); // outer pairs, a cell further back so their blades turn in other planes
    // the wing's spar (build 82): a Warren 40 mm deep under the quarter-chord line, from the box out to the tips (across the middle on the
    // one-prop plane), tied through the box at its middle row, so the wing bends as a beam and no long chain of sticks wobbles; and a
    // strut from the box floor's edge to each boom's inner lower chord, braced; all faired
    part = 'spar';
    const SD = 40, sparsAt = (c) => { const s = (o.spars || [1, 3]).slice(), r = chAt(c) - 1; if (r > s[s.length - 1]) s.push(r); return s; }; // rows 1 and 3, and in a deeper column one more, a row in from its back edge
    const under = (c, jj) => { const a = W(c, jj), b = W(c + 1, jj), sg = Math.sign(a[0] + b[0]) || 1, [qi, qo] = Math.abs(a[0]) < Math.abs(b[0]) ? [a, b] : [b, a], g = Math.atan2(qo[2] - qi[2], Math.abs(qo[0] - qi[0])); return [(a[0] + b[0]) / 2 + sg * SD * Math.sin(g), a[1], (a[2] + b[2]) / 2 - SD * Math.cos(g)]; }; // under the middle of cell c, square to its panel (g: the panel's rise going outward, on either side)
    const cells = []; for (let c = -hs; c < hs; c++) if (!o.windows || c >= 1 || c <= -2) cells.push(c);
    const rowsJ = [...new Set([].concat(...cells.map(sparsAt)))].sort((a, b) => a - b), has = (c, jj) => cells.indexOf(c) >= 0 && sparsAt(c).indexOf(jj) >= 0;
    for (const jj of rowsJ) for (const c of cells) { if (!has(c, jj)) continue; const mid = under(c, jj); stick(W(c, jj), mid, BR); stick(mid, W(c + 1, jj), BR); if (has(c + 1, jj)) stick(mid, under(c + 1, jj), BR); }
    if (o.windows) {
      const zm = -p; for (const jj of sparsAt(0)) for (const sx of [-1, 1]) { const yy = -jj * p; stick([sx * p, yy, zm], under(sx > 0 ? 1 : -2, jj), BR); stick([0, yy, zm], [sx * p, yy, zm], T); } // the tie through the box at each spar
      part = 'strut';
      for (const sx of [-1, 1]) line(strutRoot(sx), lo([xAt(sx * ib), ys, zp], -sx), BR);
    }
    // the tail: a level tailplane across the booms' ends and beyond, a fin on each boom; five props and more add a pylon from the box's
    // tail to the tailplane's middle, with a small fin of its own
    part = 'tail';
    const th = Math.max(o.tailHalf, ib), TP = (i, j) => [i * p, yT0 - j * p, zt];
    for (let i = -th; i < th; i++) for (let j = 0; j < tc; j++) cell(TP(i, j), TP(i + 1, j), TP(i + 1, j + 1), TP(i, j + 1));
    if (th > ib) { // the tailplane's spars (Tony, build 89: the tail broke off under strong control, where it reaches past a boom): a Warren TSD deep under each of its edges, from each tip in to a cell inside the boom, so the part past the boom bends as a beam held on both sides of it
      part = 'tail'; const TSD = 24, tu = (i, j) => [i * p + p / 2, yT0 - j * p, zt - TSD], spanned = (i) => Math.abs(i + 0.5) > ib - 1;
      for (const j of [0, tc]) for (let i = -th; i < th; i++) { if (!spanned(i)) continue; const m2 = tu(i, j); stick(TP(i, j), m2, BR); stick(m2, TP(i + 1, j), BR); if (i + 1 < th && spanned(i + 1)) stick(m2, tu(i + 1, j), BR); }
    }
    part = 'fin';
    const fin = (x, nr) => { for (let r = 0; r < nr; r++) for (let b = 0; b < GROW.finBays; b++) { const ya = yT1 + (b + 1) * p, yb = yT1 + b * p; cell([x, ya, bz(ya) + r * p], [x, yb, bz(yb) + r * p], [x, yb, bz(yb) + (r + 1) * p], [x, ya, bz(ya) + (r + 1) * p]); } }; // the fins stand on the booms' last two bays, whatever the tailplane's depth
    for (const sx of [-1, 1]) fin(xAt(sx * ib), o.finRows);
    if (o.props >= 5 && tailTip) { grp = 'box'; part = 'pylon'; const a = tailTip, b = TP(0, 0), L = Math.hypot(b[1] - a[1], b[2] - a[2]), n = Math.ceil(L / 47.9), pts = []; for (let k = 0; k <= n; k++) pts.push([0, a[1] + (b[1] - a[1]) * k / n, a[2] + (b[2] - a[2]) * k / n]); truss(pts, T); grp = 'rest'; part = 'fin'; fin(0, o.pylonFin || 1); }
    for (const s of sticks) { const ma = [-s._a[0], s._a[1], s._a[2]], mb = [-s._b[0], s._b[1], s._b[2]], ka = key(ma), kb2 = key(mb), t = byKey.get(ka < kb2 ? ka + '|' + kb2 : kb2 + '|' + ka); if (t && t !== s) s.mirror = t.id; }
    return { sticks: sticks.map((s) => { const c = Object.assign({}, s); delete c._a; delete c._b; return c; }), skins: skins, bands: o.bands || 1, blades: 2, grown: o.name || null, _cg: [0, W8.y / W8.m / 1000, W8.z / W8.m / 1000], _rest: G8.rest };
  }
  /* A grown plane: its props on the balance point's line, then the box's place (or the keel's reach) for the least margin at or above
     GROW.margin. The neutral point comes from the plane's own lattice once (the box carries no lifting paper); each place is then
     only a matter of weights. */
  function growPlane(stage) {
    const o = Object.assign({}, typeof stage === 'string' ? GROW.stages.find((s) => s.name === stage) : stage), first = { ahead: 0, noseBays: 0, keelAhead: 5 };
    o.zp = -24; o.zp = clamp(Math.round(growBuild(Object.assign({}, first, o))._cg[2] * 1000), -96, -24); // the props' line at the balance point's height, at least half a cell under the wing
    const base = growBuild(Object.assign({}, first, o)), parts = buildParts(base), mac = parts.wingArea / Math.max(parts.span, 1e-3);
    const g = frameGlide(buildModel(parts.surfs, {}, buildSticks(base, parts.M.cg)), parts.M.m, parts.wingArea, parts.span), npY = parts.M.cg[1] + (g.np || 0);
    const cands = []; if (o.windows) { for (let a = 0; a <= o.windows; a++) for (let ga = 0; ga <= (a ? 2 : 0); ga++) for (let nb = 0; nb <= 3; nb++) for (let tb = 0; tb <= 2; tb++) cands.push({ ahead: a, gapBays: ga, noseBays: nb, tailBays: tb }); } else for (let k = 5; k <= 12; k++) cands.push({ keelAhead: k });
    let best = null; // the least margin at the target or above it; if none reaches it, the most there is
    const rest = base._rest; // the weights that stay put; each place then only builds the box's group
    for (const c of cands) { const bx = growBuild(Object.assign({}, o, c, { boxOnly: true }))._box, sm = ((rest.y + bx.y) / (rest.m + bx.m) / 1000 - npY) / mac, up = sm >= GROW.margin; if (!best || (up && (!best.up || sm < best.sm)) || (!up && !best.up && sm > best.sm)) best = { up: up, c: c, sm: sm }; }
    const B = growBuild(Object.assign({}, o, best.c)); B.frameMargin = best.sm; delete B._cg; delete B._rest;
    return B;
  }

  /* A tree that leans or has fallen: every part turns about its foot, so the top tips toward dir by tilt (rad). Its ground
     shade and fallen leaves follow the crown. */
  function tipTree(t, foot, dir, tilt) {
    const k = norm(cross([0, 0, 1], dir)), c = Math.cos(tilt), s = Math.sin(tilt);
    const rot = (p) => { const v = sub(p, foot); return add(foot, add(add(mul(v, c), mul(cross(k, v), s)), mul(k, dot(k, v) * (1 - c)))); };
    for (const g of t.segs) { g.a = rot(g.a); g.b = rot(g.b); }
    for (const b of t.blobs) b.c = rot(b.c);
    if (t.cones) for (const b of t.cones) b.c = rot(b.c);
    const cc = rot(t.crown ? t.crown.c : [foot[0], foot[1], foot[2] + 0.6 * t.H]);
    t.crown = null; t.tipped = true; t.x = cc[0]; t.y = cc[1]; t.H = Math.max(2, cc[2] - foot[2]) / 0.55;
    return t;
  }
  function closestOnSeg(p, a, b) {
    const ab = sub(b, a), t = clamp(dot(sub(p, a), ab) / Math.max(dot(ab, ab), 1e-12), 0, 1);
    return add(a, mul(ab, t));
  }

  /* ---------- flick to fold: trim tabs ---------- */
  /* A bend toward the correct trim stays, up to the trim. Any other bend is steering and springs back. */
  function makeTabs(P, trim) {
    const tabs = {};
    for (const id in P.controls) {
      const geom = P.controls[id].fold;
      tabs[id] = { id: id, max: id === 'rudder' && P.build ? -PHYS.tab.min : null, geom: geom, persist: geom, cmd: null, target: trim && trim.ok && trim.tabTarget[id] !== undefined ? trim.tabTarget[id] : geom, walk: null }; // walk: the trim a rebuild gave it, which its bend walks to (build 93)
    }
    return tabs;
  }
  function tabAngle(t) { return t.cmd === null ? t.persist + (t.nudge || 0) : t.cmd; } // the trim, or the pilot's finger; the spider's nudge rides on the trim and springs back
  function holdTab(t, deg) { const m = t.max || PHYS.rudder.max; t.cmd = t.id === 'rudder' ? clamp(deg, -m, m) : clamp(deg, PHYS.tab.min, PHYS.tab.max); } // a matchstick plane's rudder bends as far as a tab either way
  function releaseTab(t) {
    if (t.cmd === null) return;
    const p0 = t.persist, c = t.cmd, tg = t.target;
    if ((tg - p0) * (c - p0) > 0) t.persist = Math.abs(c - p0) < Math.abs(tg - p0) ? c : tg;
    t.cmd = null;
  }
  function deflOf(tabs) { const d = {}; for (const id in tabs) d[id] = (tabAngle(tabs[id]) - tabs[id].geom) * D2R; return d; }
  function trimStep(d, dt) { return clamp(d, -20 * dt, 20 * dt); } // the trim moves a tab's bend at most 20 deg/s: the loose-part trim (build 46), and the walk to a new trim (build 93)
  function trimWalk(sim, dt) { // a released tab's bend walks to the trim the plane took after a rebuild (build 93, Tony's call B: before, it jumped there)
    for (const id in sim.tabs) {
      const t = sim.tabs[id]; if (t.walk === null || t.walk === undefined || t.cmd !== null) continue; // a tab in the pilot's hands waits
      const d = t.walk - t.persist, m = trimStep(d, dt);
      if (m === d) { t.persist = t.walk; t.walk = null; } else t.persist += m;
    }
  }

  /* ---------- flight simulation ---------- */
  /* The state (build 91, additive step 1): p and v are the airframe's origin's place and speed, q and w the airframe's turn and spin.
     A matchstick plane keeps one airframe for the whole flight: its origin (P.o, in the build's coordinates) is the balance point
     it took off with, and every point of the plane is kept from it. A break or a mend moves the balance point (P.c, from the origin)
     on the airframe, and only the mass sums change: the origin stays where it is. */
  function createSim(P, trim, course, opts) {
    const sim = { P: P, trim: trim, course: course, wind: course ? course.wind : null, tabs: makeTabs(P, trim), state: null, done: null, log: [], events: [], opts: opts || {}, nextLog: 0, maxH: 0,
      found: { sticks: 0, bands: 0, blades: 0, winds: 0 }, picked: new Set(), bounces: 0, air: 0, still: 0, lastHit: null, hit: null, breaks: [], folds: [],
      B0: P.build && opts && opts.spider !== false ? Object.assign({}, P.build, { sticks: P.build.sticks.map((x) => Object.assign({}, x, { a: x.a.slice(), b: x.b.slice() })), skins: P.build.skins.slice() }) : null, flyable: !!(trim && trim.ok && trim.stable), trimOK: !!(trim && trim.ok && trim.stable), birds: [], blasts: [], rocks: [], birdsOn: !!(opts && opts.birds), dart: !!(opts && opts.birds === 'dart'), maxTrim: !!(opts && opts.maxTrim), manager: !!(opts && opts.manager), assist: !(opts && opts.assist === false), spareBlades: (opts && opts.spareBlades) || 0, birdHigh: 0, birdN: 0, birdSeed: 7,
      ref: { o: P.o, wingTE: P.wingTE, controls: Object.keys(P.controls || {}) },
      motors: opts && opts.turns && P.props ? P.props.map(() => newMotor(opts.turns)) : null, flex: opts && opts.flex && P.frame ? flexState(P) : null, ham: opts && opts.hamster && opts.turns && P.decks && P.decks.length >= 1 ? newHamster(P) : null, counter: 0, live: null,
      jobs: [], jobLog: [], wallJobs: false, flexWant: false, swaps: 0, mends: [], spider: null, clock: 0, timeScale: 1 }; return sim; // the job fields are there from the start: a field added mid-flight changes the sim's shape, and the step's compiled code falls back to slow code for a few steps (build 86)
  }
  function takePickup(sim, q) {
    sim.picked.add(q.id); sim.events.push({ t: sim.state.t, what: 'picked up ' + PICKUP[q.kind].name });
    const props = sim.P && sim.P.props ? sim.P.props : [], few = props.reduce((b, p) => (!b || p.blades < b.blades ? p : b), null);
    sim.found[PICKUP[q.kind].key]++; // into the stock: a blade waits for the spider to fit it (build 70)
    if (q.kind === 'band' && sim.motors) { // it also gives every prop a tenth of a full band's energy
      const P = sim.P, full = PHYS.motor.snapFrom * motorMaxTurns(P), Ef = motorEnergy(P, full);
      for (const m of sim.motors) { const E = Math.min(Ef, motorEnergy(P, m.turns) + 0.1 * Ef); let lo = m.turns, hi = full; for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (motorEnergy(P, mid) < E) lo = mid; else hi = mid; } m.turns = Math.max(m.turns, hi); m.wound = Math.max(m.wound || 0, m.turns); }
    }
  }
  /* A tap on a pickup: it comes aboard if it lies within the tap's reach of the plane. */
  function collectPickup(sim, id) {
    const C = sim.course, s = sim.state;
    if (!C || !s || sim.picked.has(id)) return false;
    const q = C.picksNear(s.p, PHYS.course.tapRange).find((x) => x.id === id);
    if (!q) return false;
    takePickup(sim, q);
    return true;
  }
  /*
    Captain Chris P. Hamster rides a plane with two hulls or more. He winds held props with the hamster wheel at the front of
    each hull, one at a time, nearest first, until each is full (at the snap mark, so a band never snaps). While every prop runs,
    he stays where he is. When all props are full he camps at the middle hull, if there is one. He runs along the wing between
    the hulls and up each hull's nose to its wheel; his weight moves with him, and the trim leans against it.
  */
  function newHamster(P) {
    const D = P.decks, a = D[0].deck, b = D[D.length - 1].deck;
    return { at: mul(add(a, b), 0.5), dir: [1, 0, 0], path: [], goal: null, on: -1, task: 'wait', winding: -1 };
  }
  function hamsterStep(sim, dt) {
    const H = sim.ham, P = sim.P, ms = sim.motors, D = P.decks, HP = PHYS.hamster;
    if (!H || !ms || !D || !D.length || ms.length !== D.length) return;
    const full = PHYS.motor.snapFrom * motorMaxTurns(P), Ef = motorEnergy(P, full), charge = (i) => motorEnergy(P, ms[i].turns) / Ef; // charge: the share of a full band's energy
    const idle = (i) => ms[i].brake >= 1 - 1e-9, need = ms.map((m, i) => i).filter((i) => !ms[i].off && idle(i) && (charge(i) < 0.9 || (ms[i].managed && charge(i) < 0.99))); // running props he must wind: one at idle once it is 10% down, one the manager holds for him
    const spare = !need.length && !ms.some((m) => !m.off && m.managed), cap = (i) => (ms[i].off && spare ? HP.over : 1), done = (i) => charge(i) >= 0.99 * cap(i); // with every running prop in good order, he winds an off prop past full, to HP.over, at HP.overRate of his pace (Tony, build 83)
    if (sim.overP !== P) { sim.overP = P; let lo = full, hi = 3 * full; for (let k = 0; k < 50; k++) { const m2 = (lo + hi) / 2; if (motorEnergy(P, m2) < HP.over * Ef) lo = m2; else hi = m2; } sim.overTurns = hi; } // the turns that hold HP.over of a full band
    const routeTo = (i, toWheel) => { // off the nose he is on, along the wing to hull i, and up its nose
      const pts = [];
      if (H.on === i) return toWheel ? [D[i].wheel] : [D[i].deck];
      if (H.on >= 0) pts.push(D[H.on].deck);
      pts.push(D[i].deck);
      if (toWheel) pts.push(D[i].wheel);
      return pts;
    };
    const held = need.concat(ms.map((m, i) => i).filter((i) => ms[i].off && charge(i) < 0.98 * cap(i))); // and a prop that is off, once it falls below its mark
    if (!H.goal || (H.goal.kind === 'wind' && ((!ms[H.goal.i].off && !idle(H.goal.i)) || done(H.goal.i))) || (H.goal.kind === 'camp' && !H.path.length)) { // he fills a prop to full before he moves on
      if (!(H.goal && H.goal.kind === 'camp' && !H.path.length && ms.every((m, i) => charge(i) >= 0.98))) H.goal = null;
      if (held.length) {
        held.sort((x, y) => (charge(x) - charge(y)) || (len(sub(D[x].wheel, H.at)) - len(sub(D[y].wheel, H.at)))); // the emptiest first
        H.goal = { kind: 'wind', i: held[0] }; H.path = routeTo(held[0], true);
      } else if (!H.goal && ms.every((m, i) => charge(i) >= 0.98) && D.length % 2 === 1) {
        const i = (D.length - 1) / 2;
        H.goal = { kind: 'camp', i: i }; H.path = len(sub(H.at, D[i].deck)) > 1e-4 ? routeTo(i, false) : []; // already there: he camps where he stands
      }
    }
    let go = HP.speed * dt; // run along the path
    while (go > 0 && H.path.length) {
      const to = H.path[0], d = sub(to, H.at), L = len(d);
      if (L <= go) {
        H.at = to.slice(); go -= L; H.path.shift();
        const kw = D.findIndex((x) => len(sub(x.wheel, to)) < 1e-6), kd = D.findIndex((x) => len(sub(x.deck, to)) < 1e-6);
        if (kw >= 0) H.on = kw; else if (kd >= 0) H.on = -1;
      } else { H.at = add(H.at, mul(d, go / L)); H.dir = mul(d, 1 / L); go = 0; }
    }
    H.winding = -1;
    if (H.goal && H.goal.kind === 'wind' && !H.path.length) { // at the wheel: wind the band, as fast as his legs and the band's pull allow
      const i = H.goal.i, mo = ms[i], Q = Math.max(motorTorque(P, mo.turns), 1e-9), low = sim.course && sim.state.p[2] - sim.course.h(sim.state.p[0], sim.state.p[1]) <= HP.groundH, rate = (low ? HP.ground : HP.rate) * Ef / (2 * Math.PI * Q); // on the ground he winds faster; turns a second that add his share of a full band each second, however big the band
      const over = cap(i) > 1; mo.turns = Math.min(over ? sim.overTurns : full, mo.turns + rate * (over ? HP.overRate : 1) * dt); mo.wound = Math.max(mo.wound, mo.turns); H.winding = i;
    }
    H.task = H.winding >= 0 ? 'wind' : (H.path.length ? 'run' : (H.goal && H.goal.kind === 'camp' ? 'camp' : 'wait'));
  }
  function newMotor(turns) { return { turns: turns, wound: turns, rps: 0, thrust: 0, torque: 0, angle: 0, spent: 0, work: 0, brake: 1, off: false }; } // each prop starts held: its brake is set
  function launch(sim, draw, azimuth, swayAz, swayEl) {
    const tr = sim.trim, V = slingSpeed(draw, sim.P.m), gam = tr.gamma + (swayEl || 0), psi = (azimuth || 0) + (swayAz || 0);
    const R = bodyToWorld(tr.alpha, tr.beta, tr.phi, gam, psi);
    const dir = [-Math.sin(psi) * Math.cos(gam), Math.cos(psi) * Math.cos(gam), Math.sin(gam)];
    sim.state = { p: [0, 0, PHYS.sling.handHeight], v: mul(dir, V), q: mToQ(R), w: [0, 0, 0], t: 0 };
    sim.launch = { draw: draw, V: V, azimuth: psi, elevation: gam };
    sim.events.push({ t: 0, what: 'launch at ' + V.toFixed(2) + ' m/s, draw ' + (draw * 1000).toFixed(0) + ' mm, aim ' + (psi / D2R).toFixed(1) + ' deg left, ' + (gam / D2R).toFixed(1) + ' deg up' });
  }
  function flightData(sim) {
    const s = sim.state, R = qToM(s.q), vb = mtv(R, s.v), wind = sim.wind ? mtv(R, sim.wind(s.p, s.t)) : [0, 0, 0];
    const va = sub(vb, wind), V = len(va);
    const a = s.lastAero || aero(sim.P.model, vb, s.w, wind, deflOf(sim.tabs));
    const vh = V > 1e-6 ? mul(va, 1 / V) : [0, 1, 0], drag = -dot(a.F, vh), lift = len(sub(a.F, mul(vh, dot(a.F, vh))));
    const hg = sim.course ? s.p[2] - sim.course.h(s.p[0], s.p[1]) : s.p[2];
    return {
      t: s.t, x: s.p[0], y: s.p[1], z: s.p[2], agl: hg, V: V, alpha: Math.atan2(-va[2], va[1]), alphaWing: Math.atan2(-va[2], va[1]) + (sim.P.wingIncidence || 0), beta: V > 1e-6 ? Math.asin(clamp(va[0] / V, -1, 1)) : 0,
      bank: -Math.asin(clamp(R[6], -1, 1)), pitch: Math.asin(clamp(R[7], -1, 1)), heading: Math.atan2(-R[1], R[4]),
      sink: -s.v[2], ld: drag > 1e-9 ? lift / drag : 0, p: s.w[1], q: s.w[0], r: s.w[2],
      tabL: sim.tabs.trimL ? tabAngle(sim.tabs.trimL) : 0, tabR: sim.tabs.trimR ? tabAngle(sim.tabs.trimR) : 0,
      rudder: sim.tabs.rudder ? tabAngle(sim.tabs.rudder) : 0, wind: sim.wind ? len(sim.wind(s.p, s.t)) : 0
    };
  }
  function step(sim, dt) {
    if (sim.done) return;
    sim.clock += dt / sim.timeScale; // real seconds: the game sets the time scale (slow motion and its 60% flights); a test runs at 1
    if (sim.jobs && sim.jobs.length && !sim.wallJobs) { runJobs(sim, undefined, JOB_SLICES); if (sim.done) return; } // with no clock (a test), a fixed count of slices a step; the game runs them on its frame's budget (build 86)
    if (sim.flexWant) flexLater(sim); // a hinged part leaves no wobble to work out
    if (sim.B0) spiderStep(sim, dt);
    birdsStep(sim, dt);
    const s = sim.state, P = sim.P, R = qToM(s.q);
    const vb = mtv(R, s.v), p0 = s.p, t0 = s.t;
    // the valley's air as a field that changes evenly across the plane: sampled at the balance point and a plane's half-span out
    // along each body axis, not at every panel (build 75: the air's noise, worked out at hundreds of panels a step, cost a third
    // of the step); a bird's wing-beat is a small, sharp blast, so it is still worked out where each part is
    let windAt = null;
    if (sim.wind || sim.blasts.length) {
      let w0 = null, G = null; const hs = Math.max(0.3, (sim.P.span || 0.6) / 2);
      if (sim.wind) { w0 = mtv(R, sim.wind(p0, t0)); G = [0, 1, 2].map((k) => { const e = [0, 0, 0]; e[k] = hs; return mul(sub(mtv(R, sim.wind(add(p0, mv(R, e)), t0)), w0), 1 / hs); }); }
      windAt = (r) => { const base = w0 ? add(w0, add(mul(G[0], r[0]), add(mul(G[1], r[1]), mul(G[2], r[2])))) : [0, 0, 0]; return sim.blasts.length ? add(base, mtv(R, blastAt(sim, add(p0, mv(R, r)), t0))) : base; };
    }
    if (sim.motors && sim.manager) manage(sim);
    if (sim.auto) autopilotStep(sim, dt);
    if (sim.motors) for (const mo of sim.motors) { const want = mo.managed ? 1 : (sim.maxTrim && mo.hold !== undefined ? mo.hold : mo.cmd); if (want !== undefined) mo.brake = clamp(mo.brake + clamp(want - mo.brake, -PHYS.motor.lever.open * dt, PHYS.motor.lever.hold * dt), 0, 1); } // a lever moves its brake slowly; a prop the manager holds goes to idle; with the trim on, the brake follows the trim's hold
    trimWalk(sim, dt);
    const ms = sim.motors, defl = deflOf(sim.tabs);
    if (P.build && (!sim.live || s.t - sim.live.t >= 0.2)) sim.live = liveDerivs(P, vb, s.w, windAt ? windAt([0, 0, 0]) : [0, 0, 0], defl, s.t); // how each control turns the plane now
    if (ms) { // the rudder linkage: it leans the rudders against the yaw of uneven thrust (counter-rotating props put no twist into the frame)
      // (build 78: the reactive trim and the throttle trim's cap work from the live derivatives, so nothing here scales with speed)
      let yaw = 0; for (let i = 0; i < ms.length; i++) if (P.props[i] && ms[i].thrust) yaw += (P.props[i].at[0] - P.c[0]) * ms[i].thrust; // the yaw uneven thrust put on the plane last step, about its balance point
      const on = ms.map((mo, i) => i).filter((i) => P.props[i] && !P.props[i].dead && !ms[i].off), zBar = on.length ? on.reduce((a, i) => a + P.props[i].at[2], 0) / on.length : 0;
      let pitch = 0; for (const i of on) pitch -= (P.props[i].at[2] - zBar) * ms[i].thrust; // the pitch of uneven pull: against the same pull spread evenly over the props that are on, so power still lifts the nose as it always did
      sim.pitchThrust = pitch;
      let hroll = 0, hyaw = 0; if (sim.ham && sim.assist) { const Mh = cross(sub(sim.ham.at, P.c), mtv(R, [0, 0, -PHYS.g * PHYS.hamster.mass])); hroll = Mh[1]; hyaw = Mh[2]; } // the hamster's weight where he stands: its roll, and in a climb or a dive its yaw (Tony, call 1A at build 73)
      const L = sim.live ? sim.live.dM : {}, z3 = [0, 0, 0], dR = L.rudder || z3, dTl = L.trimL || z3, dTr = L.trimR || z3, Nr = dR[2], Lr = dR[1], Nd = dTl[2] - dTr[2], Ld = dTl[1] - dTr[1], det = Nr * Ld - Nd * Lr, yawAll = yaw + hyaw;
      let dr = 0, dd = 0; // the rudder and the wing edges apart that cancel the yaw and roll of uneven pull and of the hamster, by the controls' power as the plane flies now
      if (sim.assist && Math.abs(det) > 1e-12) { dr = (-yawAll * Ld + hroll * Nd) / det; dd = (yawAll * Lr - Nr * hroll) / det; } else if (sim.assist && Math.abs(Nr) > 1e-9) dr = -yawAll / Nr;
      sim.yawThrust = yaw; sim.hamRoll = hroll; sim.rudWant = dr; sim.rudCounter = clamp(dr, -0.35, 0.35); sim.tabCounter = clamp(dd, -0.35, 0.35);
      sim.elevCounter = sim.assist && L.elev && Math.abs(L.elev[0]) > 1e-9 ? clamp(-pitch / L.elev[0], -0.35, 0.35) : 0; // the elevator leans against uneven pull above and below the balance point
      sim.est = propEstimates(sim, vb, windAt); if (sim.maxTrim) trimCaps(sim, sim.est); else for (const mo of ms) mo.nCap = Infinity;
      if (sim.rudCounter && defl.rudder !== undefined) defl.rudder += sim.rudCounter; // the rudder linkage leans against it
      if (sim.tabCounter && defl.trimL !== undefined && defl.trimR !== undefined) { defl.trimL += sim.tabCounter; defl.trimR -= sim.tabCounter; } // and the wing tabs against the roll that comes with it
      if (sim.elevCounter && defl.elev !== undefined) defl.elev += sim.elevCounter; // and the elevator against uneven pull above and below the balance point
    }
    for (const id in defl) { // a surface's bends add up (the trim, the reactive trim, the spider, the pilot) but stop at its range, past which the paper would stall; the gauges show a surface at its range in red (Tony, build 73)
      const t = sim.tabs[id]; if (!t) continue;
      const mr = id === 'rudder' ? (t.max || PHYS.rudder.max) : 0, lo = mr ? -mr : PHYS.tab.min, hi = mr ? mr : PHYS.tab.max, ang = t.geom + defl[id] / D2R;
      if (ang > hi || ang < lo) { defl[id] = (clamp(ang, lo, hi) - t.geom) * D2R; (sim.atLimit || (sim.atLimit = {}))[id] = s.t; }
    }
    const loose = sim.folds.some((f) => f.state !== 'held'), io = sim.flex ? sim.flex.io : (loose ? foldIO(sim) : null); // a loose part's paper turns and moves with it; the frame's shapes leave it out (build 94)
    const a = aero(P.model, vb, s.w, windAt ? windAt([0, 0, 0]) : [0, 0, 0], defl, windAt, io);
    if (ms) for (let i = 0; i < ms.length; i++) { // each band turns its prop; the prop pulls along its hull; the band twists the frame back
      const mo = ms[i], pp = P.props[i];
      if (!pp || pp.dead || mo.turns <= 0) { mo.rps = 0; mo.thrust = 0; mo.qProp = 0; mo.torque = 0; continue; } // dead: its hull was cut away (build 91), and it goes with it at once
      if (mo.off) { // off: the brake holds the prop still, the band keeps its turns, and the still blades drag a little
        const Va = Math.max(0, vb[1] - (windAt ? windAt(pp.at)[1] : 0)), Fd = 0.5 * PHYS.air.rho * Va * Va * PHYS.motor.prop.stopDrag * Math.max(1, pp.blades) * P.motor.D * P.motor.D;
        a.F = add(a.F, [0, -Fd, 0]); a.M = add(a.M, cross(pp.at, [0, -Fd, 0])); mo.rps = 0; mo.thrust = -Fd; mo.qProp = 0; mo.torque = motorTorque(P, mo.turns); continue;
      }
      const Vax = Math.max(0, vb[1] - (windAt ? windAt(pp.at)[1] : 0)), Q = motorTorque(P, mo.turns), D = P.motor.D, bl = pp.blades, pr = PHYS.motor.prop; // airspeed along the hull
      const n0 = Vax / (pr.J0 * D), nTop = P.motor.nMax; // n0: the speed where the prop pulls nothing; nTop: the governor's full speed
      const nIdle = 0.5 * (n0 + Math.sqrt(n0 * n0 + 4 * PHYS.motor.idlePull * nTop * Math.max(0, nTop - n0))); // standby: 1% of full pull
      const nSet = Math.min(mo.nCap || Infinity, nIdle + (1 - mo.brake) * (nTop - nIdle)), nDir = propSpeed(Q * 2 / bl, Vax, D); // the lever sets the governor's speed, under max trim's cap; nDir: the band straight through
      let n, Qp, nb;
      if (nTop <= n0 || nDir < nIdle) { n = 0; Qp = 0; nb = 0; } // too fast to pull, or the band too weak for standby: the prop stops and drags nothing
      else if (nDir > nSet) { n = nSet; Qp = propDrag(n, Vax, D) * bl / 2; nb = n * Qp / Q; } // the governor holds the set speed and gears the band down, so the band keeps the rest
      else { n = nDir; Qp = Q; nb = n; } // the band cannot reach the set speed: straight through
      const J = Vax / Math.max(n * D, 1e-9), T = n > 0 ? Math.max(0, pr.CT0 * (1 - J / pr.J0)) * PHYS.air.rho * n * n * Math.pow(D, 4) * bl / 2 : 0;
      a.F = add(a.F, [0, T, 0]); a.M = add(a.M, cross(pp.at, [0, T, 0])); // two props on one shaft turn opposite ways: their twists cancel
      if (bl < 2) { const k = T * D / 4; a.M = add(a.M, [k * Math.cos(mo.angle), 0, k * Math.sin(mo.angle)]); } // one blade pulls off the axis as it turns
      mo.turns = Math.max(0, mo.turns - nb * dt); mo.rps = n; mo.thrust = T; mo.torque = Q; mo.qProp = Qp;
      mo.angle = (mo.angle + pp.spin * 2 * Math.PI * n * dt) % (2 * Math.PI); mo.spent += Q * 2 * Math.PI * nb * dt; mo.work += T * Vax * dt;
      if (mo.turns === 0) sim.events.push({ t: s.t, what: 'a band ran down' });
    }
    if (sim.flex) flexStep(sim, dt);
    if (loose) foldStep(sim, a, io, dt);
    if (sim.ham) hamsterStep(sim, dt);
    s.lastAero = a;
    // the state is the airframe's origin (build 91): the forces were taken about it. The plane's balance point (which a break or a
    // mend moves on the airframe) flies as the whole plane's mass, and the plane turns about it; the origin then follows the airframe
    const rd = riders(sim), mt = P.m + rd.reduce((u, c) => u + c.m, 0), Fw = mv(R, a.F), cb = P.c;
    let I = P.I, Iinv = P.Iinv, Mt = sub(a.M, cross(cb, a.F)); // the moment about the balance point (the weight has none there)
    if (rd.length) { // the critters at their spots: their weight, and their share of every push, act there; they add to the turning inertia
      I = I.slice();
      for (const c of rd) {
        const r = sub(c.r, cb), m = c.m, f = mul(a.F, -m / mt), r2 = dot(r, r);
        Mt = add(Mt, cross(r, f));
        I[0] += m * (r2 - r[0] * r[0]); I[1] -= m * r[0] * r[1]; I[2] -= m * r[0] * r[2]; I[3] -= m * r[1] * r[0]; I[4] += m * (r2 - r[1] * r[1]); I[5] -= m * r[1] * r[2]; I[6] -= m * r[2] * r[0]; I[7] -= m * r[2] * r[1]; I[8] += m * (r2 - r[2] * r[2]);
      }
      Iinv = inv3(I);
    }
    const gyro = cross(s.w, mv(I, s.w)), dw = mv(Iinv, sub(Mt, gyro));
    const vc = add(s.v, mv(R, cross(s.w, cb))), pc = add(s.p, mv(R, cb)); // the balance point's speed and place
    const vc2 = [vc[0] + Fw[0] / mt * dt, vc[1] + Fw[1] / mt * dt, vc[2] + (Fw[2] / mt - PHYS.g) * dt], pc2 = add(pc, mul(vc2, dt));
    s.w = add(s.w, mul(dw, dt));
    s.q = qStep(s.q, s.w, dt);
    const R2 = qToM(s.q); s.p = sub(pc2, mv(R2, cb)); s.v = sub(vc2, mv(R2, cross(s.w, cb))); // the origin, where the airframe now puts it
    s.t += dt;
    if (s.t >= sim.nextLog) { sim.log.push(flightData(sim)); sim.nextLog += 0.05; }
    for (const v of [s.p, s.v, s.w, s.q, sim.folds.map((f) => f.th + f.om)]) for (const c of v) if (!Number.isFinite(c) || Math.abs(c) > 1e6) { sim.done = { kind: 'error', text: 'The simulation produced a number that is not finite.', t: s.t }; return; }
    if (sim.course) {
      const C = sim.course, cp = PHYS.course;
      if (P.build && s.lastAero && !hasJob(sim, 'rebuild')) checkCuts(sim, s.lastAero.F, null, 'the air folded the frame');
      const V0 = len(s.v), onGear = gearContacts(sim, dt), hit = contacts(sim) || (onGear ? 'ground' : null);
      damage(sim);
      if (sim.done) return;
      if (hit) {
        if (sim.air > 0.25) {
          sim.bounces++; sim.lastHit = { t: s.t, kind: hit, speed: V0 };
          sim.events.push({ t: s.t, what: (hit === 'tree' ? 'hit a tree' : 'bounce') + ' at ' + V0.toFixed(2) + ' m/s, left with ' + len(s.v).toFixed(2) + ' m/s' });
        }
        sim.air = 0;
        const R = !C.river && hit === 'ground' && C.runwayNear ? C.runwayNear(s.p[0], s.p[1]) : null;
        if (R) { // the paper run ends on a garage's plateau; elsewhere the dart bounces on; the river's strip is only where the matchstick plane leaves
          const on = C.onRunway(s.p[0], s.p[1]); sim.done = { kind: 'runway', t: s.t, x: s.p[0], y: s.p[1], speed: V0, onStrip: on, runway: R, text: on ? 'Down on the runway.' : 'Down by the runway.' };
          return;
        }
      } else sim.air += dt;
      const Pn = sim.P, Rq = qToM(s.q), aboard = (pt) => { const rel = mtv(Rq, sub(pt, s.p)); for (const r of Pn.pts) if (len(sub(rel, r)) < cp.grabRadius) return true; return false; };
      for (const q of C.picksNear(s.p, cp.grabRadius + Pn.reach)) {
        if (sim.picked.has(q.id) || !aboard(q.p)) continue;
        takePickup(sim, q);
      }
      sim.still = len(s.v) < cp.stopSpeed ? sim.still + dt : 0;
      if (sim.still >= cp.stopTime) {
        const ms = sim.motors, Pn2 = sim.P;
        if (!ms || !ms.length) { sim.done = { kind: 'stopped', t: s.t, x: s.p[0], y: s.p[1], speed: len(s.v), text: 'The plane stopped.' }; return; }
        const Ef = motorEnergy(Pn2, PHYS.motor.snapFrom * motorMaxTurns(Pn2));
        if (!sim.flyable && ms.every((m) => !m.off && motorEnergy(Pn2, m.turns) < 0.05 * Ef)) { sim.done = { kind: 'gameover', t: s.t, x: s.p[0], y: s.p[1], speed: len(s.v), text: 'Game over: not enough plane to fly, and every prop on and empty. Prestige restart.' }; return; }
      }
    }
    if (sim.opts.tmax && s.t > sim.opts.tmax) sim.done = { kind: 'time', text: 'The flight reached the time limit.', t: s.t, x: s.p[0], y: s.p[1] };
  }
  /*
    Paper meets the ground or a tree. Each paper point inside a surface gets an impulse that stops its inward motion
    and bounces it back by the restitution, with Coulomb friction along the surface; then the plane moves out of the
    deepest contact. Three passes settle points that touch at once. Returns 'tree', 'ground' or null.
  */
  function contacts(sim) {
    const s = sim.state, P = sim.P, C = sim.course, cp = PHYS.course, reach = P.reach + 0.05;
    const ground = s.p[2] - C.h(s.p[0], s.p[1]) < reach, segs = C.segsNear(s.p, reach);
    if (!ground && !segs.length) return null;
    const Rn = qToM(s.q), IwInv = (x) => mv(Rn, mv(P.Iinv, mtv(Rn, x))), Rc = mv(Rn, P.c); // the plane turns about its balance point, Rc from the origin (build 91)
    let kind = null;
    for (let pass = 0; pass < 3; pass++) {
      let deepest = null;
      const all = P.pts.map((r, k) => (P.gear && P.wheels && P.wheels.has(k) ? null : { r: r, off: 0 })).filter(Boolean).concat((P.gear || []).map((g) => ({ r: g.r, off: GEAR_TRAVEL, mount: g.top || g.r }))); // the landing gear rides its springs; past its travel it bottoms out, and takes a hard contact like the frame
      for (const pt of all) {
        const r = pt.r, rw = mv(Rn, r), w = add(s.p, rw), mu = cp.friction;
        let c = null;
        if (ground) {
          const d = C.h(w[0], w[1]) - w[2] - pt.off;
          if (d > 0) { const n = C.normal(w[0], w[1]); c = { n: n, depth: d * n[2], kind: 'ground' }; }
        }
        for (const g of segs) {
          const dv = sub(w, closestOnSeg(w, g.a, g.b)), dl = len(dv);
          if (dl < g.r && (!c || g.r - dl > c.depth)) c = { n: dl > 1e-9 ? mul(dv, 1 / dl) : [0, 0, 1], depth: g.r - dl, kind: 'tree' };
        }
        if (!c) continue;
        if (!deepest || c.depth > deepest.depth) deepest = c;
        if (kind !== 'tree') kind = c.kind;
        const vp = add(s.v, cross(mv(Rn, s.w), rw)), vn = dot(vp, c.n);
        if (vn >= 0) continue;
        const rc = sub(rw, Rc), kfn = (d) => 1 / P.m + dot(d, cross(IwInv(cross(rc, d)), rc));
        const jn = -(1 + cp.restitution) * vn / kfn(c.n);
        if (!sim.hit || jn > sim.hit.j) sim.hit = { j: jn, r: (pt.mount || r).slice(), kind: c.kind, vn: -vn, n: mtv(Rn, c.n) }; // the struck point (a bottomed-out gear passes its blow to the stick it hangs from), in body axes, what it struck, how fast, and the push (body axes)
        let J = mul(c.n, jn);
        const vt = sub(vp, mul(c.n, vn)), vtl = len(vt);
        if (vtl > 1e-9) { const t = mul(vt, -1 / vtl); J = add(J, mul(t, Math.min(mu * jn, vtl / kfn(t)))); }
        const dW = IwInv(cross(rc, J)); s.w = add(s.w, mtv(Rn, dW)); s.v = add(s.v, sub(mul(J, 1 / P.m), cross(dW, Rc))); // the balance point takes J / m, the spin turns about it, and the origin swings with it
      }
      if (!deepest) break;
      s.p = add(s.p, mul(deepest.n, deepest.depth));
    }
    return kind;
  }
  const GEAR_TRAVEL = 0.015; // m: how far a gear spring can sink before it bottoms out
  function gearContacts(sim, dt) { // the landing gear rides the ground on springs (Tony, build 68): each sags 4 mm under its share of the plane's weight, near critically damped; a wheel rolls along its heading and grips across it; the tail pin drags
    const s = sim.state, P = sim.P, C = sim.course; if (!P.gear || !P.gear.length || !C) return false;
    const Rn = qToM(s.q), n = P.gear.length, mg = P.m / n, k = mg * PHYS.g / 0.004, c = 2 * 0.7 * Math.sqrt(k * mg), cp = PHYS.course;
    let touched = false, F = [0, 0, 0], M = [0, 0, 0];
    for (const g of P.gear) {
      const rw = mv(Rn, g.r), w = add(s.p, rw), d = C.h(w[0], w[1]) - w[2]; if (d <= 0) continue;
      const nr = C.normal(w[0], w[1]), vp = add(s.v, cross(mv(Rn, s.w), rw)), vn = dot(vp, nr), Fn = Math.max(0, k * Math.min(d, GEAR_TRAVEL) * nr[2] - c * vn); touched = true; // past its travel the hard contact takes over
      const vt = sub(vp, mul(nr, vn)), cap = (v) => Math.abs(v) * mg / dt; // friction never more than stops the point in one step
      let Ft;
      if (g.kind === 'wheel') { const ei = g.eng !== null && g.eng !== undefined && sim.motors ? P.props.findIndex((pp) => pp.key === g.eng) : -1, roll = ei >= 0 && sim.motors[ei] ? (sim.motors[ei].off ? 0.4 : 0.03) : cp.wheel, ax = mv(Rn, [1, 0, 0]), // its engine running, it rolls free; off, it brakes: a pilot steers on the ground with the engines
           sd = norm(sub(ax, mul(nr, dot(ax, nr)))), fw = cross(nr, sd), vf = dot(vt, fw), vs = dot(vt, sd);
        Ft = add(mul(fw, -Math.sign(vf) * Math.min(roll * Fn, cap(vf))), mul(sd, -Math.sign(vs) * Math.min(cp.friction * Fn, cap(vs)))); } // rolls along, grips across
      else { const vl = len(vt); Ft = vl > 1e-9 ? mul(vt, -Math.min(0.25 * Fn, cap(vl)) / vl) : [0, 0, 0]; } // the pin skids, at half the frame's friction (Tony: roll better)
      const Fi = add(mul(nr, Fn), Ft); F = add(F, Fi); M = add(M, cross(rw, Fi));
    }
    if (!touched) return false;
    const Rc = mv(Rn, P.c), dwB = mv(P.Iinv, mtv(Rn, mul(sub(M, cross(Rc, F)), dt))); // about the balance point (build 91)
    s.v = add(s.v, sub(mul(F, dt / P.m), cross(mv(Rn, dwB), Rc))); s.w = add(s.w, dwB); return true;
  }
  function energy(sim) {
    const s = sim.state, P = sim.P, Iw = mv(P.I, s.w), R = qToM(s.q), Rc = mv(R, P.c), vc = add(s.v, mv(R, cross(s.w, P.c))); // at the balance point (build 91)
    return 0.5 * P.m * dot(vc, vc) + 0.5 * dot(s.w, Iw) + P.m * PHYS.g * (s.p[2] + Rc[2]);
  }

  /* Trimmed and let go in still air, the plane holds its glide for 4 s: no roll past 60 degrees, no stall, no dive. */
  function handsOff(P, tr) {
    const sim = createSim(P, tr, null, {});
    for (const id in sim.tabs) sim.tabs[id].persist = sim.tabs[id].target;
    launch(sim, notchDraw(tr.V, P.m), 0, 0, 0);
    sim.state.p[2] = 1000;
    for (let i = 0; i < 4 * PHYS.rate; i++) {
      step(sim, 1 / PHYS.rate);
      const d = flightData(sim);
      if (Math.abs(d.bank) > 60 * D2R || d.V < 0.6 * tr.V || d.V > 1.6 * tr.V) return false;
    }
    return true;
  }
  /*
    A kid's plane. Each drag turns its fold line by the drag's angle error, in the order of the drags,
    and the clip sits where the kid let it go. If the plane then has no flyable trim (stable, little crab and bank), every deviation
    shrinks together until it has one. Returns { L, P, tr, s } with s the share of the drags that stayed.
  */
  /*
    The folds a kid's drags make, from a base list whose mirror folds start linked. A mirror fold follows its
    partner, so its guideline is the mirror of the partner as committed; only a drag of its own unlinks it and turns
    it from there. s scales every turn (1: as dragged, 0: on the guidelines).
  */
  const MIRROR_FOLDS = { noseR1: 1, noseR2: 1, wingR: 1 };
  function foldsFromDrags(base, devs, s) {
    let L = base;
    for (const id of devs.order || []) {
      const t = (devs.turns[id] || 0) * s;
      if (!t) continue;
      if (MIRROR_FOLDS[id]) L = FBF.setLinked(L, id, false);
      L = FBF.turnFold(L, id, t).list;
    }
    return L;
  }
  /* The keel a wing-fold drag asks for, moved back toward the reference keel by halves until the dart flies. */
  function keelChoice(want, ref) {
    let kt = want;
    for (let i = 0; i < 4; i++) {
      const P = planeFromList(FBF.buildDart({ keelTail: kt }));
      if (!P.err) { const tr = findTrim(P); if (tr.ok && tr.stable && handsOff(P, tr)) return kt; }
      kt = (kt + ref) / 2;
    }
    return ref;
  }
  function planeFromDrags(base, devs) {
    const B = base, clip0 = FBF.getParam(B, 'clip', 'a');
    const build = (s) => {
      let L = foldsFromDrags(B, devs, s);
      if (devs.clipT !== undefined && Number.isFinite(clip0)) L = FBF.clampParam(L, 'clip', 'a', clip0 + (devs.clipT - clip0) * s).list;
      return L;
    };
    const flyable = (tr) => tr.ok && tr.stable && Math.abs(tr.beta) <= PHYS.trim.maxSideslip * D2R && Math.abs(tr.phi) <= PHYS.trim.maxBank * D2R;
    const tryS = (s) => {
      const L = build(s), P = planeFromList(L);
      if (P.err) return null;
      const tr = findTrim(P);
      return flyable(tr) && handsOff(P, tr) ? { L: L, P: P, tr: tr, s: s } : null;
    };
    const full = tryS(1);
    if (full) return full;
    let lo = 0, hi = 1, good = tryS(0);
    for (let i = 0; i < 5; i++) { const m = (lo + hi) / 2, r = tryS(m); if (r) { lo = m; good = r; } else hi = m; }
    return good;
  }


  /* ======================= THE MATCHSTICK PLANE: BUILD ======================= */
  /*
    A build is matchsticks and paper skins. Each stick is a segment a-b in body coordinates (m; x right, y forward,
    z up). A skin covers a closed loop of four sticks. Mass, center of gravity and inertia come from the parts; the
    lattice gives the neutral point and the natural trim, where the pitch moment about the center of gravity is zero.
  */
  const ZERO9 = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  const stickLen = (s) => len(sub(s.b, s.a));
  const quadArea = (q) => 0.5 * len(cross(sub(q[2], q[0]), sub(q[3], q[1])));
  const centroid = (q) => mul(q.reduce((a, p) => add(a, p), [0, 0, 0]), 1 / q.length);
  const stickMaps = new WeakMap();
  function stickMap(B) { // a build's sticks by id, kept with its list of sticks (build 86: a search through every stick for each corner cost a quarter of a rebuild)
    let e = stickMaps.get(B.sticks);
    if (!e || e.n !== B.sticks.length) { const m = new Map(); for (const s of B.sticks) if (!m.has(s.id)) m.set(s.id, s); e = { n: B.sticks.length, m: m }; stickMaps.set(B.sticks, e); } // a stick added to the list builds it again
    return e.m;
  }
  function skinCorners(B, skin) { // the loop's four corners in order, or null when the sticks no longer close it
    const byId = stickMap(B), S = skin.sticks.map((id) => byId.get(id)), tol = PHYS.build.joint, same = (p, q) => len(sub(p, q)) < tol;
    if (S.length !== 4 || S.some((s) => !s)) return null;
    const pts = [S[0].a, S[0].b], used = [0];
    for (let k = 0; k < 3; k++) {
      const last = pts[pts.length - 1];
      let found = -1;
      for (let i = 1; i < 4 && found < 0; i++) {
        if (used.indexOf(i) >= 0) continue;
        if (same(S[i].a, last)) { pts.push(S[i].b); found = i; } else if (same(S[i].b, last)) { pts.push(S[i].a); found = i; }
      }
      if (found < 0) return null;
      used.push(found);
    }
    return same(pts[4], pts[0]) ? pts.slice(0, 4) : null;
  }
  /* Hull sticks: the sticks the Hull tool marked, or (in a build with none marked) the sticks along the middle, lengthwise. */
  function hullSticks(B) {
    const marked = B.sticks.filter((s) => s.hull);
    return marked.length ? marked : B.sticks.filter((s) => Math.abs(s.a[0]) <= 0.001 && Math.abs(s.b[0]) <= 0.001 && Math.abs(s.b[1] - s.a[1]) >= Math.abs(s.b[2] - s.a[2]));
  }
  /* Hulls: joined chains of hull sticks 80 mm long or more. Each carries a band and a prop at its front, left to right. */
  function hullsOf(B) {
    const H = hullSticks(B), tol = PHYS.build.joint, seen = new Set(), out = [];
    const joined = (s, t) => [s.a, s.b].some((p) => len(sub(p, t.a)) < tol || len(sub(p, t.b)) < tol);
    const idx = new Map(H.map((s, i) => [s, i])), grid = new Map(), cell = (v) => Math.floor(v / (4 * tol)) + 512, gk = (p) => (cell(p[0]) & 1023) | ((cell(p[1]) & 1023) << 10) | ((cell(p[2]) & 1023) << 20);
    for (const s of H) for (const p of [s.a, s.b]) { const k = gk(p); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(s); }
    const near = (s) => { const c = new Set(); for (const p of [s.a, s.b]) { const x = cell(p[0]), y = cell(p[1]), z = cell(p[2]); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let d = -1; d <= 1; d++) { const L = grid.get(((x + a) & 1023) | (((y + b) & 1023) << 10) | (((z + d) & 1023) << 20)); if (L) for (const t of L) c.add(t); } } return Array.from(c).sort((u, v) => idx.get(u) - idx.get(v)); }; // the hull sticks with an end near this one's, in the hull list's order (build 86: a check of every pair cost 4 ms a rebuild)
    for (const s0 of H) {
      if (seen.has(s0)) continue;
      const g = [s0]; seen.add(s0);
      for (let k = 0; k < g.length; k++) for (const t of near(g[k])) if (!seen.has(t) && joined(g[k], t)) { seen.add(t); g.push(t); }
      let ymax = -Infinity, ymin = Infinity;
      for (const s of g) for (const p of [s.a, s.b]) { ymax = Math.max(ymax, p[1]); ymin = Math.min(ymin, p[1]); }
      const fr = []; // the joints across the front: a chain has one, a truss body three
      for (const s of g) for (const p of [s.a, s.b]) if (p[1] > ymax - 0.001 && !fr.some((q) => len(sub(q, p)) < tol)) fr.push(p);
      const front = mul(fr.reduce((a, p) => add(a, p), [0, 0, 0]), 1 / fr.length);
      if (ymax - ymin >= 0.08 - 1e-6) out.push({ sticks: g, front: front, back: [front[0], ymin, front[2]], length: ymax - ymin, frontPts: fr, key: Math.round(front[0] * 1e4) + ':' + Math.round(front[2] * 1e4) });
    }
    return out.sort((a, b) => a.front[0] - b.front[0]);
  }
  function buildMass(B, org) { return drain(buildMassGen(B, org)); }
  function* buildMassGen(B, org) { // org: the airframe's origin the sums are taken about (a rebuilt plane keeps its flight's); none: the balance point itself
    const C = PHYS.build, items = [];
    for (const s of B.sticks) {
      if ((items.length & 127) === 127) yield 'mass of sticks';
      const L = stickLen(s), m = C.stick.mass * L / C.stick.length, d = L > 1e-9 ? mul(sub(s.b, s.a), 1 / L) : [0, 1, 0], k = m * L * L / 12;
      items.push({ m: m, p: mul(add(s.a, s.b), 0.5), I: [k * (1 - d[0] * d[0]), -k * d[0] * d[1], -k * d[0] * d[2], -k * d[1] * d[0], k * (1 - d[1] * d[1]), -k * d[1] * d[2], -k * d[2] * d[0], -k * d[2] * d[1], k * (1 - d[2] * d[2])], kind: 0, ix: items.length });
    }
    yield 'mass of sticks';
    for (let j = 0; j < B.skins.length; j++) { if (((j + 1) & 63) === 0) yield 'mass of paper'; const q = skinCorners(B, B.skins[j]); if (q) items.push({ m: C.paper * quadArea(q), p: centroid(q), I: ZERO9, kind: 1, ix: j }); }
    yield 'mass of paper';
    const hulls = hullsOf(B);
    yield 'hulls';
    hulls.forEach((h, k) => items.push({ m: C.prop + C.wheel, p: [h.front[0], h.front[1] + 0.005, h.front[2]], I: ZERO9, kind: 2, ix: k }));
    let m = 0, mp = [0, 0, 0];
    for (const it of items) { m += it.m; mp = add(mp, mul(it.p, it.m)); }
    const cg = m > 0 ? mul(mp, 1 / m) : [0, 0, 0], o = org || cg, I = ZERO9.slice(), sums = { stick: new Float64Array(13 * B.sticks.length), skin: new Float64Array(13 * B.skins.length), prop: new Float64Array(13 * hulls.length), tot: new Float64Array(13) };
    for (const it of items) { // each part's share about the origin: mass, moment, second moment (parallel axes)
      const r = sub(it.p, o), r2 = dot(r, r), e = (it.kind === 0 ? sums.stick : it.kind === 1 ? sums.skin : sums.prop), b = 13 * it.ix;
      e[b] = it.m; e[b + 1] = it.m * r[0]; e[b + 2] = it.m * r[1]; e[b + 3] = it.m * r[2];
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const v = it.I[i * 3 + j] + it.m * ((i === j ? r2 : 0) - r[i] * r[j]); e[b + 4 + i * 3 + j] = v; I[i * 3 + j] += v; }
      for (let k = 0; k < 4; k++) sums.tot[k] += e[b + k];
    }
    for (let k = 0; k < 9; k++) sums.tot[4 + k] = I[k];
    const c = sub(cg, o), c2 = dot(c, c); // the balance point from the origin; the inertia about it
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) I[i * 3 + j] -= m * ((i === j ? c2 : 0) - c[i] * c[j]);
    return { m: m, cg: cg, I: I, hulls: hulls, o: o, sums: sums };
  }
  /* The mass sums (build 91, additive step 1): each stick, paper square and prop (with its wheel) keeps what it adds to the plane
     about the airframe's origin: its mass, its moment (mass times place), and its second moment (its own turning inertia plus mass
     times its distance squared). The plane keeps the totals of its live parts. A part that is lost takes its share out at once, and
     a part mended puts it back, with nothing else worked out again: the balance point and the turning inertia follow from the totals. */
  function massTake(P, list, i, sign) { const e = P.ms[list], b = 13 * i, t = P.ms.tot; if (b + 13 > e.length || !e[b]) return; for (let k = 0; k < 13; k++) t[k] += sign * e[b + k]; } // list: 'stick', 'skin' or 'prop'; sign -1: out, +1: back in
  function massApply(P) { // the plane's mass, balance point (from the origin) and turning inertia about it, from the totals
    const t = P.ms.tot, m = t[0], c = [t[1] / m, t[2] / m, t[3] / m], c2 = dot(c, c), I = new Array(9);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) I[i * 3 + j] = t[4 + i * 3 + j] - m * ((i === j ? c2 : 0) - c[i] * c[j]);
    P.m = m; P.c = c; P.I = I; P.Iinv = inv3(I);
  }
  function buildSticks(B, cg) { return drain(buildSticksGen(B, cg)); }
  function* buildSticksGen(B, cg) {
    const edge = new Set(); let nk = 0;
    for (const sk of B.skins) { if ((++nk & 63) === 0) yield 'stick drag'; if (skinCorners(B, sk)) for (const id of sk.sticks) edge.add(id); }
    yield 'stick drag';
    return B.sticks.map((s) => { const L = stickLen(s); return { mid: sub(mul(add(s.a, s.b), 0.5), cg), d: L > 1e-9 ? mul(sub(s.b, s.a), 1 / L) : [0, 1, 0], L: L, w: PHYS.build.stick.width, cd: edge.has(s.id) || s.brace ? PHYS.build.stick.cdEdge : PHYS.build.stick.cd }; }); // a brace counts as faired in paper, as a paper edge (Tony, build 72: an arcade cheat so bracing pays)
  }
  function* buildCellsGen(B, cg) { // each papered loop as a flat cell about the airframe's origin (cg): flat cells face up, upright cells face right
    const cells = [], byId = new Map(B.sticks.map((s) => [s.id, s])); let nk = 0;
    for (const sk of B.skins) {
      if ((++nk & 31) === 0) yield 'cells';
      const q = skinCorners(B, sk);
      if (!q) continue;
      const Q = q.map((p) => sub(p, cg));
      let n = cross(sub(Q[2], Q[0]), sub(Q[3], Q[1]));
      if (len(n) < 1e-12) continue;
      n = norm(n);
      if (Math.abs(n[2]) >= 0.7 ? n[2] < 0 : n[0] < 0) n = mul(n, -1);
      cells.push({ id: sk.id, Q: Q, qa: q, n: n, cen: centroid(Q), area: quadArea(q), ids: sk.sticks, cover: sk.sticks.every((id) => { const s = byId.get(id); return s && (s.truss || s.hull); }) });
    }
    return cells;
  }
  /* Cells in one plane that share a stick lift as one surface, so a big wing stays a few dozen lattice panels.
     A matchstick leading edge is round, so the flow stays on it and keeps its suction: no vortex lift, unlike paper's sharp folds. */
  function* mergeCellsGen(cells) {
    const par = cells.map((c, i) => i), find = (i) => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; };
    for (let i = 0; i < cells.length; i++) for (let j = i + 1; j < cells.length; j++) {
      if (j === i + 1 && (i & 7) === 7) yield 'merge cells';
      const a = cells[i], b = cells[j];
      if (dot(a.n, b.n) < 0.9986 || Math.abs(dot(sub(b.cen, a.cen), a.n)) > 0.0015 || !(a.ids.some((id) => b.ids.indexOf(id) >= 0) || a.Q.some((p) => b.Q.some((q) => len(sub(p, q)) < PHYS.build.joint)))) continue; // they share a stick, or a corner (a checkerboard of paper, build 74)
      par[find(j)] = find(i);
    }
    const groups = new Map();
    cells.forEach((c, i) => { const r = find(i); if (!groups.has(r)) groups.set(r, []); groups.get(r).push(c); });
    const out = [];
    for (const g of groups.values()) {
      let area = 0, nn = [0, 0, 0], c0 = [0, 0, 0];
      for (const c of g) { area += c.area; nn = add(nn, mul(c.n, c.area)); c0 = add(c0, mul(c.cen, c.area)); }
      const n = norm(nn);
      c0 = mul(c0, 1 / area);
      let e1 = sub([0, 1, 0], mul(n, n[1]));
      if (len(e1) < 1e-6) continue;
      e1 = norm(e1);
      const e2 = cross(n, e1);
      let y0 = Infinity, y1 = -Infinity;
      for (const c of g) { c.uv = c.Q.map((p) => [dot(sub(p, c0), e1), dot(sub(p, c0), e2)]); for (const p of c.Q) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } }
      out.push({ name: 'skin ' + g.map((c) => c.id).join('+'), n: n, e1: e1, e2: e2, c0: c0, polys: g.map((c) => c.uv), control: null, area: area, roundLE: true, cells: g, y0: y0, y1: y1 });
    }
    return out;
  }
  /* A build's parts: mass and hulls, its lifting surfaces, the wing (the biggest flat surface and the flat surfaces beside
     it) and the tail (flat surfaces behind the wing). */

  function buildParts(B, org) { return drain(buildPartsGen(B, org)); }
  function* buildPartsGen(B, org) { // org: the airframe's origin (a rebuilt plane keeps its flight's); none: the balance point
    const M = yield* buildMassGen(B, org), cells = yield* buildCellsGen(B, M.o), cover = cells.filter((c) => c.cover), surfs = yield* mergeCellsGen(cells.filter((c) => !c.cover)), flat = surfs.filter((s) => Math.abs(s.n[2]) >= 0.7);
    let main = null, mainBand = -1; // the wing: the flat surfaces side by side with the most area in all (a big tail is not the wing)
    const band = (m) => flat.filter((s) => s.y1 >= m.y0 - 0.005 && s.y0 <= m.y1 + 0.005).reduce((a, s) => a + s.area, 0);
    for (const s of flat) { const b = band(s); if (!main || b > mainBand + 1e-12 || (Math.abs(b - mainBand) <= 1e-12 && s.area > main.area)) { main = s; mainBand = b; } }
    const wing = main ? flat.filter((s) => s.y1 >= main.y0 - 0.005 && s.y0 <= main.y1 + 0.005) : [];
    const wy0 = wing.reduce((a, s) => Math.min(a, s.y0), Infinity), tail = flat.filter((s) => wing.indexOf(s) < 0 && s.y1 <= wy0 + 0.005);
    let xmin = Infinity, xmax = -Infinity, wingArea = 0;
    for (const s of wing) { wingArea += s.area; for (const c of s.cells) for (const p of c.Q) { xmin = Math.min(xmin, p[0]); xmax = Math.max(xmax, p[0]); } }
    return { M: M, surfs: surfs, cover: cover, flat: flat, main: main, wing: wing, tail: tail, wingArea: wingArea, span: wing.length ? xmax - xmin : 0 };
  }
  /* What the build view shows: weight, balance, wing, stability and the glide of the bare frame. */
  function buildReadout(B) {
    const parts = buildParts(B), M = parts.M, hulls = M.hulls, flat = parts.flat, wing = parts.wingArea, span = parts.span, reasons = [];
    if (!hulls.length) reasons.push('a hull of 80 mm or more');
    if (wing < 0.002) reasons.push('a wing of 20 cm² or more');
    if (!parts.tail.length) reasons.push('a tail behind the wing');
    // what a bigger plane buys: a prop and a band per hull (boost), and a wider sweep for pickups (reach)
    const mp = { motor: { bands: B.bands || 1, winds: B.winds || 0 } }, boost = hulls.length * motorEnergy(mp, motorMaxTurns(mp));
    const out = { valid: !reasons.length, reasons: reasons, m: M.m, cg: M.cg, I: M.I, wing: wing, span: span, area: flat.reduce((a, s) => a + s.area, 0), sticks: B.sticks.length,
      props: hulls.length, boost: boost, reach: span + 2 * PHYS.course.grabRadius, np: null, sm: null, alpha: null, glide: null, V: null };
    out.propD = matchedPropD(mp, 5);
    if (!flat.length || wing <= 0) return out;
    const P = hulls.length ? planeFromBuild(B) : null;
    if (!P || P.err) { Object.assign(out, frameGlide(buildModel(parts.surfs, {}, buildSticks(B, M.cg)), M.m, wing, span)); out.propD = matchedPropD(mp, out.V || 5); return out; }
    Object.assign(out, P.glide); out.propD = P.motor.D;
    return out;
  }
  /* The frame check for the build view: how far the frame bends under the lift of level flight, and how hard its glue works. */
  function frameRead(B) {
    const H = hullsOf(B);
    if (!H.length) return null;
    const P = planeFromBuild(B);
    if (P.err) return null;
    const sg = frameSag(P), T = findTrim(P);
    if (sg && T.ok && T.stable) { sg.trimGlide = T.ld; sg.trimV = T.V; sg.trimTabs = T.tabTarget && T.tabTarget.trimL !== undefined ? T.tabTarget.trimL : 0; }
    return sg;
  }
  /* The bare frame's glide, tabs as built: its neutral point, and the trim where the pitch moment falls through zero. */
  function frameGlide(model, m, wing, span) { return drain(frameGlideGen(model, m, wing, span)); }
  function* frameGlideGen(model, m, wing, span) { // yields after each look at the air
    const V = 5, q = 0.5 * PHYS.air.rho * V * V, out = { np: null, sm: null, alpha: null, glide: null, V: null };
    const at = (al) => { const r = aero(model, [0, V * Math.cos(al), -V * Math.sin(al)], [0, 0, 0], [0, 0, 0], null); return { L: r.F[2] * Math.cos(al) + r.F[1] * Math.sin(al), D: -r.F[1] * Math.cos(al) + r.F[2] * Math.sin(al), M: r.M[0] }; };
    const a1 = at(2 * D2R); yield 'glide';
    const a2 = at(6 * D2R), dL = a2.L - a1.L; yield 'glide';
    if (Math.abs(dL) > 1e-9) { const mac = span > 0 ? wing / span : 0.04; out.np = (a2.M - a1.M) / dL; out.sm = -out.np / mac; }
    let lo = -4 * D2R, hi = 20 * D2R; const flo = at(lo).M; yield 'glide';
    const fhi = at(hi).M; yield 'glide';
    if (flo > 0 && fhi < 0) { // stable trim inside the range: the moment falls through zero
      for (let i = 0; i < 30; i++) { const mid = (lo + hi) / 2, fm = at(mid).M; if (fm > 0) lo = mid; else hi = mid; yield 'glide'; }
      const al = (lo + hi) / 2, r = at(al);
      if (r.L > 0) {
        out.alpha = al; out.glide = r.L / r.D;
        out.V = Math.sqrt(2 * m * PHYS.g / (PHYS.air.rho * wing * (r.L / (q * wing))));
      }
    }
    return out;
  }
  /*
    The prop is matched to its plane. This blade shape is most efficient where J / J0 = 2 - sqrt(2). A two-blade prop of
    diameter D absorbs the band's torque Q there, at the plane's glide speed V, when D^3 = Q J^2 / (CQ(J) rho V^2). Q is the
    torque at which a band wound to the snap mark has half its energy left. A slower plane, or a thicker motor, turns a bigger prop.
  */
  // the band's torque with half its energy left (counted from the snap mark): each prop is matched to this torque
  function propDesignTorque(P) {
    const nmax = motorMaxTurns(P), E0 = motorEnergy(P, PHYS.motor.snapFrom * nmax);
    let lo = 0, hi = PHYS.motor.snapFrom;
    for (let i = 0; i < 30; i++) { const mid = (lo + hi) / 2; if (motorEnergy(P, mid * nmax) < E0 / 2) lo = mid; else hi = mid; }
    return motorTorque(P, (lo + hi) / 2 * nmax);
  }
  function matchedPropD(P, V) {
    const pr = PHYS.motor.prop, x = 2 - Math.SQRT2, J = x * pr.J0, CQ = pr.CQ0 * (1 - (1 - pr.CQz) * x * x);
    return Math.cbrt(propDesignTorque(P) * J * J / (CQ * PHYS.air.rho * V * V));
  }
  /* The trailing loops in a pool of paper loops: each loop whose back stick (the one farthest aft) no other loop in the pool shares, so
     the trailing loop of every column of a wing or tail and of every row of a fin, however its paper slopes or skews (build 81: loops
     sorted into rows by centers 2 mm apart split the rows of a fin on a sloping boom, and every loop of that fin became rudder). */
  function trailingCells(B, pool) {
    const byId = new Map(B.sticks.map((s) => [s.id, s])), use = new Map();
    for (const c of pool) for (const id of c.ids) use.set(id, (use.get(id) || 0) + 1);
    return pool.filter((c) => { let back = null, by = Infinity; for (const id of c.ids) { const s = byId.get(id); if (s && s.a[1] + s.b[1] < by - 1e-9) { by = s.a[1] + s.b[1]; back = id; } } return back !== null && use.get(back) === 1; });
  }
  /*
    A build as a plane the flight code can fly. The rear 30% of the outermost wing skin on each side bends as a trim
    tab, and the rear 30% of the fin bends as a rudder: the same controls as the paper dart, made of the same paper.
  */
  function planeFromBuild(B) { return drain(planeGen(B)); }
  /* The plane as a job (build 86, perf step P3): it yields between its parts. opt.from: the plane this one is rebuilt from, after a
     break or a mend. Its props, motor and bare-frame glide carry over: a prop does not change size because a wing lost its tip. */
  function* planeGen(B, opt) { const P = yield* planeBodyGen(B, opt || {}); if (!P.err) yield* damageInitGen(P); return P; } // and its damage maps (build 85)
  function* planeBodyGen(B, o) {
    const parts = yield* buildPartsGen(B, o.from ? o.from.o : null), M = parts.M, surfs = parts.surfs;
    if (!M.hulls.length || !surfs.length) return { err: 'The build needs a hull and paper.' };
    yield 'parts';
    const controls = Object.create(null), skinFaces = []; // a plain table of controls: a loose part adds its zone in flight, and a table that gains names keeps its shape (build 86)
    const world = (s, q) => add(s.c0, add(mul(s.e1, q[0]), mul(s.e2, q[1])));
    const clipU = (P2, cut, keepRear) => { const o = []; for (let i = 0; i < P2.length; i++) { const a = P2[i], b = P2[(i + 1) % P2.length], ia = keepRear ? a[0] <= cut : a[0] >= cut, ib = keepRear ? b[0] <= cut : b[0] >= cut; if (ia) o.push(a); if (ia !== ib) { const t = (cut - a[0]) / (b[0] - a[0]); o.push([cut, a[1] + (b[1] - a[1]) * t]); } } return o; };
    const ctrlOn = (s, c, id) => { // the rear 30% of a loop bends about its hinge, on every foil
      if (!s || !c || c.faces) return;
      let umin = Infinity, umax = -Infinity;
      for (const q of c.uv) { umin = Math.min(umin, q[0]); umax = Math.max(umax, q[0]); }
      const cut = umin + 0.3 * (umax - umin), rear = clipU(c.uv, cut, true), front = clipU(c.uv, cut, false);
      if (rear.length < 3) return;
      (s.ctrls = s.ctrls || []).push({ id: id, n: s.n, polys: [rear] });
      const hinge = rear.filter((q) => Math.abs(q[0] - cut) < 1e-9).sort((a, b) => a[1] - b[1]), te = rear.filter((q) => Math.abs(q[0] - cut) > 1e-9).sort((a, b) => a[0] - b[0]).slice(0, 2);
      const A = world(s, hinge[0]);
      if (!controls[id]) controls[id] = { id: id, axisInc: s.e2.slice(), A: A, B: world(s, hinge[hinge.length - 1]), fold: 0, te: te.map((q) => world(s, q)), allTE: [] };
      for (const q of te) controls[id].allTE.push(world(s, q));
      c.faces = (front.length >= 3 ? [{ V: front.map((q) => world(s, q)), tab: null }] : []).concat([{ V: rear.map((q) => world(s, q)), tab: id, A: A }]);
    };
    // tabs: the rear 30% of the trailing loop of each column in the outer half of each half-wing, so a bigger wing gets
    // longer tabs (a small wing keeps one loop at its tip)
    const owner = new Map(); for (const s of surfs) for (const c of s.cells) owner.set(c, s);
    const wingTrail = trailingCells(B, [].concat(...parts.wing.map((s) => s.cells)));
    for (const [sign, id] of [[-1, 'trimL'], [1, 'trimR']]) {
      const all = wingTrail.filter((c) => sign * c.cen[0] > 0.005).map((c) => ({ x: sign * c.cen[0], s: owner.get(c), c: c })).sort((a, b) => b.x - a.x);
      if (!all.length) continue;
      for (const t of all.filter((t, i) => i === 0 || t.x >= 0.5 * all[0].x)) ctrlOn(t.s, t.c, id);
      const te = controls[id] ? controls[id].allTE : null;
      if (te && te.length) controls[id].te = [te.reduce((a, p) => (Math.abs(p[0]) > Math.abs(a[0]) ? p : a)), te.reduce((a, p) => (Math.abs(p[0]) < Math.abs(a[0]) ? p : a))]; // the grab runs the tabs' whole length
    }
    // elevators: the rear 30% of the trailing loop of each column of the tailplane, left and right, bent like the wing's tabs
    { // the elevator: the rear 30% of the trailing loop of every column of the tailplane, all bending together
      for (const c of trailingCells(B, [].concat(...parts.tail.map((s) => s.cells))).sort((a, b) => Math.abs(b.cen[0]) - Math.abs(a.cen[0]))) ctrlOn(owner.get(c), c, 'elev');
      const te = controls.elev ? controls.elev.allTE : null;
      if (te && te.length) controls.elev.te = [te.reduce((a, p) => (p[0] < a[0] ? p : a)), te.reduce((a, p) => (p[0] > a[0] ? p : a))]; // its left and right ends
    }
    // rudders: the rear 30% of the rearmost loop in each row of each fin (an upright surface reaching behind the center of
    // gravity), so a taller fin gets a taller rudder; one swipe moves them all
    for (const f of surfs.filter((s) => Math.abs(s.n[2]) < 0.7 && s.y0 < 0).sort((a, b) => Math.abs(a.c0[0]) - Math.abs(b.c0[0]))) for (const c of trailingCells(B, f.cells)) ctrlOn(f, c, 'rudder');
    yield 'controls';
    const bs = yield* buildSticksGen(B, M.o);
    const model = yield* buildModelGen(surfs, controls, bs);
    model.cover = parts.cover.map((c) => ({ c: c.cen, n: c.n, area: c.area, chord: Math.sqrt(c.area), id: c.id, k: -1 }));
    const glide = o.from ? o.from.glide : parts.wingArea > 0 ? yield* frameGlideGen(model, M.m, parts.wingArea, parts.span) : {};
    const mf = o.from ? null : motorFor(B.bands || 1, B.winds || 0, M.m, glide.V || 5, glide.glide || 3, M.hulls.length), D = o.from ? o.from.motor.D : matchedPropD({ motor: mf }, glide.V || 5), lost = B.lostBlades || [];
    const F = yield* frameOfGen(B, M, surfs, model, parts.cover), pts = F.joints.slice();
    yield 'frame';
    F.hulls = M.hulls.map((h) => { const nodes = new Set(); for (const s of h.sticks) { const i = B.sticks.indexOf(s); if (i >= 0) { nodes.add(F.ends[i][0]); nodes.add(F.ends[i][1]); } } return { front: h.frontPts.map((p) => F.find(p)).filter((i) => i >= 0), nodes: Array.from(nodes) }; });
    for (const c of F.cells) for (const f of (c.faces || [{ V: c.Q, tab: null }])) { f.nodes = c.nodes; f.skin = c.id; f.w = f.V.map((v) => F.near4(v, c)); skinFaces.push(f); } // each face corner leans on its loop's joints
    // a prop at the front of each hull; props on the left turn the other way, so a mirrored pair cancels its twist
    const props = M.hulls.map((h, k) => ({ key: h.key, ix: k, at: sub([h.front[0], h.front[1] + 0.005, h.front[2]], M.o), spin: h.front[0] < -0.001 ? -1 : 1, blades: lost.indexOf(h.key) >= 0 ? 1 : (B.blades || 2) })); // ix: its hull's share in the mass sums
    for (const pp of props) for (const d of [[D / 2, 0, 0], [-D / 2, 0, 0], [0, 0, D / 2], [0, 0, -D / 2]]) pts.push(add(pp.at, d)); // prop tips
    const wheels = new Set(); B.sticks.forEach((s, i) => { if (s.leg && F.ends[i]) { const e = F.ends[i]; wheels.add(F.joints[e[0]][2] < F.joints[e[1]][2] ? e[0] : e[1]); } }); // each leg's foot carries a wheel
    const gear = []; // the landing gear (Tony, build 68): a wheel under each engine, low enough that its prop clears the ground (a build's own legs carry the wheels instead), and a bent pin under the tail
    const engOf = (x) => props.reduce((b, pp) => (!b || Math.abs(pp.at[0] - x) < Math.abs(b.at[0] - x) ? pp : b), null); // the engine above a wheel: its brake (Tony, build 70)
    if (wheels.size) for (const k of wheels) gear.push({ kind: 'wheel', r: pts[k].slice(), leg: k, eng: engOf(pts[k][0]) ? engOf(pts[k][0]).key : null });
    else if (props.length > 1 && props.some((pp) => Math.abs(pp.at[0]) < 0.001)) { // wire and wheels on the middle engine, spread a little wide (Tony, build 72): lighter than a wheel under every engine, most of which never touch; low enough that every prop clears the ground by 20 mm, and each brakes with the lowest engine on its side, so a pilot still steers by stopping one
      const mid = props.find((pp) => Math.abs(pp.at[0]) < 0.001), side = props.filter((pp) => pp !== mid), low = Math.min(...props.map((pp) => pp.at[2] - D / 2)) - 0.02, track = 0.5 * Math.min(...side.map((pp) => Math.abs(pp.at[0])));
      for (const sx of [-1, 1]) { const near = side.filter((pp) => pp.at[0] * sx > 0).sort((a, b) => a.at[2] - b.at[2])[0]; gear.push({ kind: 'wheel', r: [mid.at[0] + sx * track, mid.at[1] - 0.01, low], top: [mid.at[0], mid.at[1] - 0.01, mid.at[2]], eng: (near || mid).key }); }
    } else for (const pp of props) gear.push({ kind: 'wheel', r: [pp.at[0], pp.at[1] - 0.01, pp.at[2] - D / 2 - 0.02], top: [pp.at[0], pp.at[1] - 0.01, pp.at[2]], eng: pp.key }); // the prop clears the ground by 20 mm
    if (gear.length) { // the pin goes under the rear point that would touch first as the nose rises about the wheels, so the plane sits on its wheels and its pin
      const ym = Math.min(...gear.map((g) => g.r[1])), zm = Math.max(...gear.map((g) => g.r[2]));
      let tailEnd = null, best = Infinity; const ends = []; for (const st of B.sticks) for (const e of [st.a, st.b]) { const q = sub(e, M.o); if (q[1] >= ym - 0.02) continue; const th = Math.atan2(q[2] - zm, ym - q[1]); ends.push([q, th]); if (th < best - 1e-9 || (Math.abs(th - best) <= 1e-9 && Math.abs(q[0]) > Math.abs(tailEnd[0]))) { best = th; tailEnd = q; } } // of the points that touch at once, the outermost, with its mirror: a flat floor's back corners, where its side posts carry the load up (build 90: one pin under the middle of the big daddy's floor bent the sticks there until they broke on the strip)
      const twin = tailEnd && Math.abs(tailEnd[0]) > 0.001 ? ends.find(([q, th]) => Math.abs(th - best) < 1e-6 && Math.abs(q[0] + tailEnd[0]) < 0.001 && Math.abs(q[1] - tailEnd[1]) < 0.001) : null; // a twin-boom tail rests on a pin under each boom (build 71)
      for (const te of tailEnd ? (twin ? [tailEnd, twin[0]] : [tailEnd]) : []) gear.push({ kind: 'pin', r: [te[0], te[1] - 0.004, te[2] - 0.012], top: te });
    }
    if (!wheels.size && glide.alpha > 0) { // the wheels hang low enough that the plane sits on them and its pins at the frame's own glide attitude, so the wing meets the air on the roll as it does in flight and lifts off near the trim speed (build 82: wheels set only by the props' clearance left big planes at 4 deg, too flat to lift off within the strip)
      const pins = gear.filter((g) => g.kind === 'pin'), whs = gear.filter((g) => g.kind === 'wheel');
      if (pins.length && whs.length) { const av = (L, k) => L.reduce((u, g) => u + g.r[k], 0) / L.length, zW = av(pins, 2) - (av(whs, 1) - av(pins, 1)) * Math.tan(glide.alpha); for (const g of whs) if (g.r[2] > zW) g.r[2] = zW; }
    }
    const main = parts.main || surfs[0], dref = main.e1.slice(), wingY = main.c0[1];
    const decks = M.hulls.map((h) => { const top = h.sticks.reduce((z, s) => Math.max(z, s.a[2], s.b[2]), -Infinity), f = h.front;
      return { wheel: sub([f[0], f[1] - 0.012, top + 0.012], M.o), deck: sub([f[0], wingY + M.o[1], top + 0.006], M.o), top: top - M.o[2] }; });
    return { res: null, model: model, m: M.m, I: M.I, Iinv: inv3(M.I), pts: pts, wheels: wheels, gear: gear, reach: Math.max(pts.reduce((r, p) => Math.max(r, len(p)), 0), gear.reduce((r, g) => Math.max(r, len(g.r)), 0)), controls: controls,
      wingArea: parts.wingArea, span: parts.span, dref: dref, wingIncidence: Math.atan2(dref[2], dref[1]), wingTE: parts.wing.length ? Math.min(...parts.wing.map((sf) => sf.y0)) : undefined,
      motor: o.from ? Object.assign({}, o.from.motor) : { D: D, nMax: (glide.V || 5) / ((2 - Math.SQRT2) * PHYS.motor.prop.J0 * D), bands: B.bands || 1, strands: mf.strands, blades: B.blades || 2, winds: B.winds || 0, need: bandsNeeded(M.m, glide.V || 5, glide.glide || 3, B.winds || 0, mf.wants) }, props: props, decks: decks, build: B, o: M.o, c: sub(M.cg, M.o), ms: M.sums, skinFaces: skinFaces, frame: F, glide: glide,
      sticks: B.sticks.map((s, i) => ({ a: sub(s.a, M.o), b: sub(s.b, M.o), hull: !!s.hull, n: F.ends[i] })) };
  }
  /*
    Damage. An impact's force is its impulse over the contact time. The stick nearest the struck point breaks when
    that force, at the end of the stick, bends it past the wood's strength: F = rupture * a^3/6 / length. A prop
    tip that strikes hard loses a blade. Pieces no longer joined to the keel fall away with their paper.
  */
  const stickBreakForce = (L) => PHYS.build.rupture * Math.pow(PHYS.build.stick.width, 3) / 6 / Math.max(L, 0.005);
  function damage(sim) {
    const P = sim.P, hit = sim.hit;
    sim.hit = null;
    if (!P.build || !hit) return;
    const F = hit.j / (hit.kind === 'ground' ? PHYS.build.groundTime * Math.pow(1 / Math.max(hit.vn || 1, 0.1), 0.2) : PHYS.build.contactTime), B = P.build, at = add(hit.r, P.o), D = P.motor.D; // on soil the hit lasts longer the gentler it is, as a soft spring does
    for (const pp of P.props) { // a prop strike: the struck point lies on a prop's circle
      if (Math.abs(len(sub(at, add(pp.at, P.o))) - D / 2) < 0.004 && pp.blades > 1 && F > stickBreakForce(D / 2)) {
        setBlades(sim, pp.key, true);
        sim.breaks.push({ t: sim.state.t, w: sim.clock, what: 'prop', sticks: [] });
        sim.events.push({ t: sim.state.t, what: 'a prop blade snapped (' + F.toFixed(1) + ' N)' });
        return;
      }
    }
    if (hit.n && checkCuts(sim, mul(hit.n, F), hit.r, 'a hard knock sheared the frame')) return; // the weakest cut first: a clean shear
    let best = null, bd = 0.01;
    for (const s of B.sticks) { const d = len(sub(at, closestOnSeg(at, s.a, s.b))); if (d < bd) { bd = d; best = s; } }
    if (!best || F < stickBreakForce(stickLen(best))) return;
    removeSticks(sim, [best], 'a matchstick broke (' + F.toFixed(1) + ' N against ' + stickBreakForce(stickLen(best)).toFixed(1) + ' N)');
  }
  /*
    A plane breaks the way an airframe does: at a weak cross-section between major parts. A cut is a plane across the
    structure where the members crossing it carry all the load between the part beyond and the rest: one at each joint line
    out along each wing past the outermost hull, and one at each joint line of a fuselage or boom behind the wing. A glued butt
    joint holds its stick in tension; members on the compressed side bear. When the bending at a cut beats what its tension
    members hold, the whole cut shears at once, except its most compressed member, which stays as a hinge, and the part
    beyond folds about it: back under drag, up under lift, down after a hard knock.
  */
  function cutsOf(P) { return P._cuts || drain(cutsGen(P)); }
  function* cutsGen(P) { // yields after each cut line (build 86: a rebuild's job works the cuts out before the new plane flies)
    if (P._cuts) return P._cuts;
    const B = P.build, C = PHYS.build, out = [];
    if (!B || !P.props) return (P._cuts = out);
    const S = B.sticks.map((s) => [sub(s.a, P.o), sub(s.b, P.o)]), sm = (i) => C.stick.mass * stickLen(B.sticks[i]) / C.stick.length;
    const hullX = P.props.length ? Math.max(...P.props.map((p) => Math.abs(p.at[0]))) : 0;
    const key = (p) => Math.round(p[0] * 1e4) + ',' + Math.round(p[1] * 1e4) + ',' + Math.round(p[2] * 1e4), SK = S.map((e) => [key(e[0]), key(e[1])]);
    const paper = B.skins.map((sk) => { const q = skinCorners(B, sk); if (!q) return null; const qc = q.map((p) => sub(p, P.o)); return { id: sk.id, keys: qc.map(key), a: quadArea(qc), c: centroid(qc) }; }); // each paper square's corners, as keys about the balance point
    yield 'cut keys';
    const make = function* (k, c, sg, kind) { // a plane can slice several parts at once (a wing and a tailplane): each part beyond it is its own cut
      const cr = [], outer = [];
      S.forEach((e, i) => { const da = sg * (e[0][k] - c), db = sg * (e[1][k] - c);
        if (da > 1e-6 && db > 1e-6) outer.push(i);
        else if ((da > 1e-6) !== (db > 1e-6)) { const t = (c - e[0][k]) / (e[1][k] - e[0][k]); cr.push({ i: i, p: add(e[0], mul(sub(e[1], e[0]), t)), far: da > 1e-6 ? e[0] : e[1], fk: da > 1e-6 ? SK[i][0] : SK[i][1] }); } });
      if (!cr.length || !outer.length) return;
      const up = new Map(), find = (x) => { while (up.get(x) !== x) { up.set(x, up.get(up.get(x))); x = up.get(x); } return x; }, unite = (a, b) => { const ra = find(a), rb = find(b); if (ra !== rb) up.set(ra, rb); };
      for (const i of outer) for (const kk of SK[i]) if (!up.has(kk)) up.set(kk, kk);
      for (const i of outer) unite(SK[i][0], SK[i][1]);
      const groups = new Map();
      for (const i of outer) { const g = find(SK[i][0]); if (!groups.has(g)) groups.set(g, { outer: [], cross: [] }); groups.get(g).outer.push(i); }
      for (const q of cr) { const kk = q.fk; if (up.has(kk)) { const g = groups.get(find(kk)); if (g) g.cross.push(q); } }
      yield 'cut';
      for (const g of groups.values()) {
        if (!g.cross.length) continue;
        let m = 0, rm = [0, 0, 0]; for (const i of g.outer) { const w = sm(i); m += w; rm = add(rm, mul(add(S[i][0], S[i][1]), w / 2)); }
        if (m < 0.03 * P.m) continue;
        const os = new Set(g.outer), ends = new Set(); for (const i of g.outer) { ends.add(SK[i][0]); ends.add(SK[i][1]); }
        let A = 0, ra = [0, 0, 0]; const beyond = new Set(); // the paper beyond the cut: every corner on its part
        for (const q of paper) { if (!q || !q.keys.every((kk) => ends.has(kk))) continue; A += q.a; ra = add(ra, mul(q.c, q.a)); beyond.add(q.id); }
        yield 'cut paper';
        const n = [0, 0, 0]; n[k] = sg;
        const panels = P.frame && P.frame.panels ? P.frame.panels.map((fp, pk) => (fp.c && beyond.has(fp.c.id) ? pk : -1)).filter((pk) => pk >= 0) : null; // the lattice panels on the paper beyond the cut
        out.push({ kind: kind, k: k, c: c, sg: sg, n: n, cross: g.cross, outer: os, panels: panels, cen: mul(g.cross.reduce((a, q) => add(a, q.p), [0, 0, 0]), 1 / g.cross.length), m: m, rm: mul(rm, 1 / m), A: A, ra: A > 0 ? mul(ra, 1 / A) : mul(rm, 1 / m) });
      }
    };
    const lines = (vals) => { const v = Array.from(new Set(vals.map((x) => Math.round(x * 2000) / 2000))).sort((a, b) => a - b), mids = []; for (let i = 0; i + 1 < v.length; i++) mids.push((v[i] + v[i + 1]) / 2); return mids; };
    const xs = []; for (const e of S) for (const p of e) xs.push(p[0]);
    for (const c of lines(xs.filter((x) => x > hullX + 0.001))) yield* make(0, c, 1, 'wing');
    for (const c of lines(xs.filter((x) => x < -hullX - 0.001))) yield* make(0, c, -1, 'wing');
    if (P.wingTE !== undefined) { const ys = []; for (const e of S) for (const p of e) if (p[1] < P.wingTE - 0.005) ys.push(p[1]); for (const c of lines(ys)) yield* make(1, c, -1, 'aft'); }
    return (P._cuts = out);
  }
  function cutHolds(cut, M, dead) { // N m that the cut's tension members hold against the bending M (about the cut's middle), and its most compressed member
    const C = PHYS.build, Fax = C.glue.endGrain * C.glue.strength * C.stick.width * C.stick.width, Mglue = C.glue.strength * Math.pow(C.stick.width, 3) / 6, Ml = len(M);
    if (Ml < 1e-12) return { cap: Infinity, hinge: null };
    const a = cross(cut.n, mul(M, 1 / Ml)); let cap = 0, hinge = null, ht = Infinity, nl = 0;
    for (const q of cut.cross) { if (dead && dead[q.i]) continue; nl++; const t = dot(a, sub(q.p, cut.cen)); if (t > 0) cap += Fax * t; if (t < ht) { ht = t; hinge = q; } }
    return { cap: Math.max(cap, nl * Mglue), hinge: hinge }; // a lone member still holds what its glue joint holds in bending
  }
  function airCutMoment(P, cut, F) { // N m the air bends a cut with: each panel beyond it pushes where it is, less what the part's own mass takes as the plane speeds up (build 74)
    const pf = P.model.pf;
    if (pf && cut.panels && cut.panels.length) { let M = [0, 0, 0]; for (const k of cut.panels) M = add(M, cross(sub(P.model.panels[k].Pc, cut.cen), [pf[3 * k], pf[3 * k + 1], pf[3 * k + 2]])); return sub(M, cross(sub(cut.rm, cut.cen), mul(F, cut.m / P.m))); }
    if (!cut.A || !P.wingArea) return null;
    return sub(cross(sub(cut.ra, cut.cen), mul(F, cut.A / P.wingArea)), cross(sub(cut.rm, cut.cen), mul(F, cut.m / P.m))); // no lattice panels beyond it: its share of the air by area
  }
  function worstCut(P, F) { // the most loaded cut under the air as the model last worked it out, and how hard (1: it gives): for the tools and tests
    let worst = { r: 0 }; for (const cut of cutsOf(P)) { const M = airCutMoment(P, cut, F); if (!M) continue; const h = cutHolds(cut, M, P.dead), r = len(M) / h.cap; if (r > worst.r) worst = { r: r, kind: cut.kind, c: cut.c }; } return worst;
  }
  function checkCuts(sim, F, at, why) { // F at a point beyond a cut (a knock), or the air's force spread over the wing (at null)
    const P = sim.P, cuts = cutsOf(P);
    let worst = null, wr = 1, onStick = null;
    if (at) { let bd = 0.01; P.build.sticks.forEach((s, i) => { if (P.dead && P.dead[i]) return; const d = len(sub(at, closestOnSeg(at, sub(s.a, P.o), sub(s.b, P.o)))); if (d < bd) { bd = d; onStick = i; } }); } // the stick the knock landed on
    for (const cut of cuts) {
      if (!at && sim.folds.some((f) => { const fi = new Set(f.ids); return cut.cross.some((q) => f.hinges.indexOf(P.build.sticks[q.i].id) >= 0) || Array.from(cut.outer).some((i) => fi.has(P.build.sticks[i].id)); })) continue; // a loose part's air load goes into its swing
      let M;
      if (at) { if (onStick === null || !cut.outer.has(onStick)) continue; M = sub(cross(sub(at, cut.cen), F), cross(sub(cut.rm, cut.cen), mul(F, cut.m / P.m))); }
      else { M = airCutMoment(P, cut, F); if (!M) continue; } // the air on the panels beyond it, less what its own mass takes
      const h = cutHolds(cut, M, P.dead), r = len(M) / h.cap;
      if (!h.hinge) continue; // every member of it is gone already
      if (r > wr) { wr = r; worst = { cut: cut, M: M, hinge: h.hinge }; }
    }
    if (!worst) return false;
    shearCut(sim, worst, why + ' at ' + (worst.cut.kind === 'aft' ? 'the back' : 'a wing root') + ', ' + wr.toFixed(1) + ' times what it holds', !!at);
    return true;
  }
  function shearCut(sim, w, why, knock, keep) { // every member of the cut breaks but the hinge; the part beyond hangs on the hinge (or on the members kept, when given; none kept, it falls)
    const P = sim.P, B = P.build, cut = w.cut, org = P.o;
    const near = sim.folds.some((f) => { const fi = new Set(f.ids); for (const i of cut.outer) if (fi.has(B.sticks[i].id)) return true; return false; }); // this part holds a loose part, or lies in one
    const press = cross(cut.n, norm(w.M)), tq = (q) => dot(press, sub(q.p, cut.cen)); // tq < 0: pressed together by the bend
    let kept = keep ? keep.slice() : cut.cross.length > 1 && !near ? cut.cross.filter((q) => tq(q) < -0.001) : []; // every member pressed together stays; the ones pulled apart break
    if (!keep && !near && cut.cross.length > 1 && (!kept.length || kept.length >= cut.cross.length)) kept = [w.hinge];
    const broken = cut.cross.filter((q) => kept.indexOf(q) < 0).map((q) => B.sticks[q.i]);
    if (kept.length) {
      const ends = kept.map((q) => { const hs = B.sticks[q.i]; return cut.sg * (hs.a[cut.k] - org[cut.k] - cut.c) > 0 ? hs.a : hs.b; }); // each hinge stick's far end, on the part
      let axis = null, far = 0;
      for (const e of ends) { const d = len(sub(e, ends[0])); if (d > far + 1e-6) { far = d; axis = mul(sub(e, ends[0]), 1 / d); } } // two points of contact or more: the hinge's line runs through the two farthest apart
      if (!axis) axis = knock ? norm(cross(cut.n, [0, 0, -1])) : mul(w.M, 1 / len(w.M)); // one point: a knock swings it down, a load its own way
      const ang = (cut.kind === 'aft' ? 15 : 25) * D2R; // how far its glued ends can give way before they tear
      const f = newFold(P, cut, kept.map((q) => B.sticks[q.i]), ends[0], axis, ang, broken);
      f.t0 = sim.state.t; f.catchAt = sim.B0 ? sim.state.t + spiderAbility(sim).catch : Infinity; // the spider shoots its webs at once; they reach the part this long after the break
      sim.folds.push(f); setFlyable(sim);
    }
    sim.P = Object.assign({}, P);
    if (kept.length && sim.flex) { const Ps = sim.P; dropJobs(sim, ['modes', 'carry']); addJob(sim, 'carry', carryGen(sim.flex.m, P, Ps, foldsOut(sim)), (c) => { if (c && sim.flex && sim.flex.m === c.from && sim.P.frame === Ps.frame && sim.P.model === Ps.model) { carryTo(sim, Ps, sim.P, c); ownShapes(sim); } }, '', true); } // the frame bends on without the part, which swings on its hinge (build 94: before, the frame flew stiff while a part hung loose); a job carries the shapes over, so the shear's frame takes no longer
    sim.events.push({ t: sim.state.t, what: 'the frame sheared' + (kept.length ? ', hinged on ' + (kept.length > 1 ? kept.length + ' members' : 'one member') : '') });
    removeSticks(sim, broken, why);
  }
  /*
    A loose part hangs on the members its cut pressed together: one point of contact, or a line through two or more. Their
    glued ends are leathery: they bend back like the frame's joints, and past their strength they give way and keep the bend; once
    they have given way, back and forth, as far as the cut allows (25 degrees at a wing, 15 at the back), they tear and the part
    falls away. The plane feels the part only through its joint and the webs. The air on the part's paper and its weight in the plane's pull turn
    it about the hinge's line. It closes as far as its place, where the broken ends meet, and opens as far as the hinge allows
    (25 degrees at a wing cut, 15 at the back). The spider shoots webs at once; they reach the part a moment later (the spider's
    level sets how soon) and catch it where it is, so it only falls part way. A caught part that hangs still is built in
    where it hangs, so the trim and the lattice see it there. The spider then clambers over and reels the webs in, adding
    silk while the part stays out of place, until the part sits in place; the webs hold it there until the broken sticks are
    back.
  */
  function spiderAbility(sim) { // what the spider's level gives: 0 the starting spider, 1 the fully upgraded one
    const L = clamp(sim.opts.spiderLevel || 0, 0, 1), SP = PHYS.spider;
    return { catch: SP.catch[0] + (SP.catch[1] - SP.catch[0]) * L, reel: SP.reel[0] + (SP.reel[1] - SP.reel[0]) * L };
  }
  function foldMass(f, B) { // the part's mass, its center (in place), and its turning inertia about the hinge's line
    const C = PHYS.build, idSet = new Set(f.ids), end = f.pivot, axis = f.axis, back = rotm(axis, -(f.base || 0)), place = (p) => add(end, mv(back, sub(p, end)));
    let m = 0, mc = [0, 0, 0], I = 0;
    const mass = (w, p) => { const r = sub(p, end), rp = sub(r, mul(axis, dot(r, axis))); m += w; mc = add(mc, mul(place(p), w)); I += w * dot(rp, rp); };
    for (const s of B.sticks) { if (!idSet.has(s.id)) continue; const L = stickLen(s), w = C.stick.mass * L / C.stick.length, d = L > 1e-9 ? mul(sub(s.b, s.a), 1 / L) : axis; mass(w, mul(add(s.a, s.b), 0.5)); I += w * L * L / 12 * (1 - dot(d, axis) * dot(d, axis)); }
    for (const k of B.skins) { if (!k.sticks.every((id) => idSet.has(id))) continue; const q = skinCorners(B, k); if (q) mass(C.paper * quadArea(q), centroid(q)); }
    f.m = m; f.cm = mul(mc, 1 / Math.max(m, 1e-12)); f.I = Math.max(I, 1e-12);
  }
  function newFold(P, cut, hss, end, axis, ang, broken) {
    const B = P.build, ids = Array.from(cut.outer).map((i) => B.sticks[i].id);
    const webs = broken.map((s) => { const q = cut.cross.find((x) => B.sticks[x.i] === s), far = add(q.far, P.o), near = len(sub(s.a, far)) < 1e-6 ? s.b : s.a; return { id: s.id, a: near.slice(), b: far.slice(), Lin: len(sub(near, far)), on: false, L0: 0, L: 0, T: 0, k: 0 }; });
    let open = 0; for (const w of webs) open -= dot(norm(sub(w.a, w.b)), cross(axis, sub(w.b, end))); // the way the gap opens: the broken members grow
    const f = { ids: ids, hinges: hss.map((x) => x.id), cut: broken.map((s) => s.id), pivot: end.slice(), axis: axis, dir: open < 0 ? -1 : 1, ang: ang, th: 0, om: 0, thp: 0, base: 0, webs: webs, state: 'free', settled: false, still: 0, hold: 0, reel: false, kr: 0, r2: 0, catchAt: Infinity, give: 0 };
    foldMass(f, B);
    return f;
  }
  function foldMap(sim, f) { // the part's joints and lattice panels in the plane as it now stands, and each panel's lift slope in the lattice
    const P = sim.P;
    if (f.mapP === P) return f.map;
    const ids = new Set(f.ids), nodes = new Set(), ps = P.model.panels, N = ps.length;
    P.build.sticks.forEach((s, i) => { const e = P.frame.ends[i]; if (ids.has(s.id) && e) { nodes.add(e[0]); nodes.add(e[1]); } });
    const panels = []; P.frame.panels.forEach((pp, k) => { if (pp.c && pp.c.nodes && pp.c.nodes.every((n) => nodes.has(n))) panels.push(k); });
    const io = { P: P, N: ps.map((p) => p.n), V: new Float64Array(3 * N), pf: new Float64Array(3 * N) }, V0 = 5, d = 2 * D2R, q = 0.5 * PHYS.air.rho * V0 * V0;
    const flow = (vb) => { aero(P.model, vb, [0, 0, 0], [0, 0, 0], {}, null, io); const u = mul(vb, -1); return panels.map((k) => { const n = ps[k].n, un = dot(u, n); return { F: io.pf[3 * k] * n[0] + io.pf[3 * k + 1] * n[1] + io.pf[3 * k + 2] * n[2], al: Math.atan2(un, len(sub(u, mul(n, un)))) }; }); };
    const r0 = flow([0, V0, 0]), rp = flow([0, V0 * Math.cos(d), -V0 * Math.sin(d)]), ry = flow([V0 * Math.sin(d), V0 * Math.cos(d), 0]); // straight, pitched and yawed a little
    const slope = new Map();
    panels.forEach((k, j) => { const a = Math.abs(rp[j].al - r0[j].al) >= Math.abs(ry[j].al - r0[j].al) ? rp[j] : ry[j], da = a.al - r0[j].al; slope.set(k, Math.abs(da) > 1e-6 ? Math.max(0, (a.F - r0[j].F) / (q * ps[k].area * da)) : 0); });
    f.mapP = P; f.map = { nodes: Array.from(nodes), panels: panels, slope: slope, g: 0 };
    // the part's trailing edges become their own zone: they move only when that zone is flicked, and its trim tries to fly the part in place
    let orig = f.zoneOf || null; for (const k of panels) if (!orig && ps[k].control && ps[k].control.indexOf('loose') !== 0) orig = ps[k].control;
    if (orig && P.controls[orig]) {
      if (!f.zone) { sim.zoneN = (sim.zoneN || 0) + 1; f.zone = 'loose' + sim.zoneN; f.zoneOf = orig; }
      for (const k of panels) if (ps[k].control) ps[k].control = f.zone;
      const base = P.controls[orig], J = P.frame.joints, partNodes = f.map.nodes.map((n) => J[n]), near = (q) => partNodes.some((j) => len(sub(j, q)) < 0.012), te = (base.allTE || base.te).filter(near);
      P.controls[f.zone] = { id: f.zone, axisInc: base.axisInc, A: base.A, B: base.B, fold: base.fold, te: te.length ? [te.reduce((u, q) => (Math.abs(q[0]) > Math.abs(u[0]) ? q : u)), te.reduce((u, q) => (Math.abs(q[0]) < Math.abs(u[0]) ? q : u))] : base.te, allTE: base.allTE }; // the shape every control of a build has (build 86: a copied control had a shape of its own, and the lattice code fell back to slow code at a shear)
      P.model.controls[f.zone] = P.controls[f.zone];
      if (!sim.tabs[f.zone] && sim.tabs[orig]) { const t0 = sim.tabs[orig]; sim.tabs[f.zone] = { id: f.zone, max: t0.max, geom: t0.geom, persist: t0.persist, cmd: null, target: t0.target, walk: null, nudge: 0 }; }
      const piv = sub(f.pivot, P.o), hm = (deg) => { aero(P.model, [0, V0, 0], [0, 0, 0], [0, 0, 0], { [f.zone]: deg * D2R }, null, io); let m = 0; for (const k of panels) m += dot(cross(sub(ps[k].Pc, piv), [io.pf[3 * k], io.pf[3 * k + 1], io.pf[3 * k + 2]]), f.axis); return m; };
      f.map.g = (hm(2) - hm(0)) / 2 / q; // how much one degree of the zone's bend turns the part, per unit of dynamic pressure
    }
    return f.map;
  }
  function foldIO(sim) { // the lattice keeps the plane as built; it hands back each panel's force, and foldStep turns the loose parts' share
    const P = sim.P, ps = P.model.panels, N = ps.length;
    if (!sim.fio || sim.fio.P !== P) sim.fio = { P: P, N: ps.map((p) => p.n), V: new Float64Array(3 * N), pf: new Float64Array(3 * N) };
    return sim.fio;
  }
  function catchFold(sim, f) { // the webs reach the part and catch it where it is: each runs along a broken member, just taut
    const Rt = rotm(f.axis, f.th);
    f.r2 = 0;
    for (const w of f.webs) { const bNow = add(f.pivot, mv(Rt, sub(w.b, f.pivot))), r = Math.abs(dot(cross(sub(w.b, f.pivot), norm(sub(w.a, w.b))), f.axis)); w.on = true; w.L0 = len(sub(w.a, bNow)); w.L = w.L0; w.T = 0; f.r2 += r * r; }
    f.r2 = Math.max(f.r2, 1e-12); f.kr = f.I * Math.pow(2 * Math.PI * PHYS.spider.grip, 2); f.state = 'caught';
    sim.events.push({ t: sim.state.t, what: 'the spider\'s webs caught a loose part ' + (Math.abs(f.th) / D2R).toFixed(1) + ' deg out, ' + (sim.state.t - f.t0).toFixed(2) + ' s after it broke' });
  }
  function foldStep(sim, a, io, dt) { // each loose part turns on its hinge: the air, its weight in the plane's pull, its glued end, and the webs
    const P = sim.P, s = sim.state, SP = PHYS.spider, C = PHYS.build, mt = P.m + riders(sim).reduce((u, c) => u + c.m, 0), pull = mul(a.F, -1 / mt), z = C.damping, ab = spiderAbility(sim), rebuild = [];
    const kg1 = C.glue.E * Math.pow(C.stick.width, 4) / 12 / C.glue.t, Mg1 = C.glue.strength * Math.pow(C.stick.width, 3) / 6; // one hinge member's glued end, as in the frame: its stiffness, and the bend it holds
    const R = qToM(s.q), vb = mtv(R, s.v), windB = sim.wind ? mtv(R, sim.wind(s.p, s.t)) : [0, 0, 0], V = len(sub(vb, windB)), ps = P.model.panels;
    for (const f of sim.folds) {
      if (f.state === 'held') continue;
      const ax = f.axis, piv = sub(f.pivot, P.o), map = foldMap(sim, f), Rd = rotm(ax, f.th - f.base), Rt = rotm(ax, f.th);
      let Ma = 0, D = 0, dFs = [0, 0, 0], dMs = [0, 0, 0]; // the air on the part's paper where it hangs; how the air damps its swing; and what the part's turn changes for the plane
      for (const k of map.panels) {
        const p = ps[k], r0 = sub(p.Pc, piv), r = mv(Rd, r0), n0 = p.n, n = mv(Rd, n0), slope = map.slope.get(k) || 0, sk = dot(cross(ax, r), n);
        const F0 = [io.pf[3 * k], io.pf[3 * k + 1], io.pf[3 * k + 2]], rb = add(piv, r), u = sub(windB, vb), q = 0.5 * PHYS.air.rho * dot(u, u) * p.area; // the flight's own air, not the plane's turning: the lattice damps that
        const cn = (nn) => { const un = dot(u, nn), ut = len(sub(u, mul(nn, un))), al = Math.atan2(un, ut), w = 1 / (1 + Math.exp((Math.abs(al) - p.alphaS) / p.alphaW)); return (w * slope + (1 - w) * PHYS.plate.cn90) * Math.sin(al); }; // the lattice's own lift slope, a flat plate past the stall
        const Fk = add(mv(Rd, F0), mul(n, q * (cn(n) - cn(n0)))); // the force turns with the panel, and its push changes with its angle to the air
        Ma += dot(cross(r, Fk), ax);
        dFs = add(dFs, sub(Fk, F0)); dMs = add(dMs, sub(cross(rb, Fk), cross(add(piv, r0), F0)));
        D += 0.5 * PHYS.air.rho * p.area * sk * sk * (slope * V + 2 * PHYS.plate.cn90 * Math.abs(sk * f.om));
      }
      a.F = add(a.F, dFs); a.M = add(a.M, dMs); // the plane carries the part's air where the part hangs
      const Mg = dot(cross(mv(Rt, sub(f.cm, f.pivot)), mul(pull, f.m)), ax);
      const zt = f.zone && sim.tabs[f.zone], qd = 0.5 * PHYS.air.rho * V * V;
      if (zt && zt.cmd === null && map.g && qd > 1e-3) { const g = map.g * qd, lo = zt.max ? -zt.max : PHYS.tab.min, hi = zt.max || PHYS.tab.max; zt.persist = clamp(zt.persist + trimStep(-(Ma + Mg) / g, dt), lo, hi); } // the trim tries to fly the part in place
      if (f.state === 'free' && s.t >= f.catchAt) catchFold(sim, f);
      const on = f.webs.filter((w) => w.on);
      if (f.reel && on.length) { // the spider reels the webs in, then adds silk while the part stays out of place
        for (const w of on) w.L0 = Math.max(w.Lin * (1 - SP.snug), w.L0 - ab.reel * dt);
        if (on.every((w) => w.L0 <= w.Lin * (1 - SP.snug)) && Math.abs(f.th) > SP.tight * D2R) f.kr = Math.min(f.kr * Math.pow(2, dt / SP.double), f.I * Math.pow(2 * Math.PI * 50, 2));
      }
      const kg = kg1 * f.hinges.length, Mgl = Mg1 * f.hinges.length; // the glued ends of all the hinge members
      const kw = f.kr / f.r2, cw = 2 * z * Math.sqrt(f.kr * f.I) / f.r2, ns = Math.max(8, Math.ceil(dt * Math.sqrt((kg + (on.length ? f.kr : 0)) / f.I) / 0.4)), h = dt / ns, th0 = f.th, om0 = f.om;
      for (let j = 0; j < ns; j++) {
        let Mj = -kg * (f.th - f.thp); // the glued end bends back, and past its strength it gives way and keeps the bend
        const tp = f.thp;
        if (Mj > Mgl) { f.thp = f.th + Mgl / kg; Mj = Mgl; } else if (Mj < -Mgl) { f.thp = f.th - Mgl / kg; Mj = -Mgl; }
        f.give += Math.abs(f.thp - tp); // all the giving way adds up, back and forth
        const Rj = rotm(ax, f.th);
        let Mw = 0;
        for (const w of on) {
          const rb = mv(Rj, sub(w.b, f.pivot)), d = sub(w.a, add(f.pivot, rb)), L = len(d), u = mul(d, 1 / Math.max(L, 1e-9)), Ld = -dot(u, mul(cross(ax, rb), f.om));
          const T = L > w.L0 ? Math.max(0, kw * (L - w.L0) + cw * Ld) : 0;
          w.L = L; w.T = T; w.k = kw; Mw += dot(cross(rb, mul(u, T)), ax);
        }
        f.om = (f.om + h * (Ma + Mg + Mw + Mj) / f.I) / (1 + h * D / f.I); // the air's damping, taken at the end of each small step so a light part cannot run away
        f.th += f.om * h;
        const x = f.th * f.dir; // how far open
        if (x < 0) { f.th = 0; if (f.om * f.dir < 0) f.om *= -0.2; } // shut: the broken ends meet in place
      }
      if (f.give >= f.ang && !f.torn) { // its glued ends gave way too far: they tear, and the part falls away
        f.torn = true; f.state = 'held';
        removeSticks(sim, P.build.sticks.filter((x) => f.hinges.indexOf(x.id) >= 0), 'the loose part tore away at its joint after giving way ' + (f.give / D2R).toFixed(0) + ' deg');
        continue;
      }
      a.M = sub(a.M, mul(ax, f.I * (f.om - om0) / dt)); // the swing's own turn stays with the part: the plane feels only what the joint and the webs pass on
      if (sim.course && s.p[2] - sim.course.h(s.p[0], s.p[1]) < P.reach + 0.05) { // the part rests on the ground rather than swing into it
        const Rg = rotm(ax, f.th - f.base), J = P.frame.joints;
        for (const n of map.nodes) { const w = add(s.p, mv(R, add(piv, mv(Rg, sub(J[n], piv))))); if (w[2] < sim.course.h(w[0], w[1])) { f.th = th0; f.om = -0.2 * om0; break; } }
      }
      if (f.state === 'caught' && !f.settled && !f.reel) { // caught and still: build it in where it hangs
        f.still = Math.abs(f.om) < 0.3 ? f.still + dt : 0;
        if (f.still >= SP.settle) { f.settled = true; sim.events.push({ t: s.t, what: 'a loose part hangs still on the webs, ' + (Math.abs(f.th) / D2R).toFixed(1) + ' deg out' }); rebuild.push([f, f.th]); }
      }
      if (f.reel && on.length) {
        const there = on.length === f.webs.length && on.every((w) => w.L0 <= w.Lin * (1 - SP.snug)) && Math.abs(f.th) < SP.tight * D2R;
        f.hold = there ? f.hold + dt : 0;
        if (f.hold >= SP.settle) { f.state = 'held'; f.th = 0; f.om = 0; f.thp = 0; f.reel = false; rebuild.push([f, 0]); }
      }
    }
    for (const [f, ang] of rebuild) foldRebuild(sim, f, ang);
    if (rebuild.length) setFlyable(sim);
  }
  function foldRebuild(sim, f, ang) { // build the part in at this angle, so the lattice, the trim and the ground see it there
    if (!sim.B0 || sim.folds.indexOf(f) < 0) return;
    const S = sim.spider || (sim.spider = newSpider(sim)), B = S.pend || liveBuild(sim.P), ids = new Set(f.ids), Rr = rotm(f.axis, ang - f.base), turn = (p) => add(f.pivot, mv(Rr, sub(p, f.pivot))); // the plane as it stands (build 88: the full build brought dead sticks back)
    if (Math.abs(ang - f.base) < 1e-9) return;
    S.pend = Object.assign({}, B, { sticks: B.sticks.map((x) => (ids.has(x.id) ? Object.assign({}, x, { a: turn(x.a), b: turn(x.b) }) : x)), skins: B.skins.slice() });
    f.base = ang;
    mendRebuild(sim);
  }
  function setFlyable(sim) { // enough plane to fly: it trims, it has every control it was built with, and each loose part is caught and still, or held
    const c = sim.P && sim.P.controls ? sim.P.controls : {}, all = !sim.ref || !sim.ref.controls || sim.ref.controls.every((id) => c[id]);
    sim.flyable = !!sim.trimOK && all && sim.folds.every((f) => f.state === 'held' || f.settled);
  }
  function repairRanks(sim) { // what the spider mends first: 0 the tail (all behind the wing); 1 the wing's trailing edges, where the pilot bends the paper; 2 the rest
    if (sim.ranks) return sim.ranks;
    const B = sim.B0, r = sim.ref, parts = buildParts(B), te = new Set(), stick = new Map(), skin = new Map();
    for (const c of trailingCells(B, [].concat(...parts.wing.map((sf) => sf.cells)))) te.add(c.id); // the rearmost loop of each column
    const behind = (p) => r.wingTE !== undefined && p[1] - r.o[1] < r.wingTE - 0.001;
    for (const s of B.sticks) stick.set(s.id, behind(mul(add(s.a, s.b), 0.5)) ? 0 : 2);
    for (const k of B.skins) { const q = skinCorners(B, k); skin.set(k.id, q && behind(centroid(q)) ? 0 : (te.has(k.id) ? 1 : 2)); }
    for (const k of B.skins) if (skin.get(k.id) === 1) for (const id of k.sticks) if (stick.get(id) === 2) stick.set(id, 1); // the sticks that hold a trailing edge
    sim.ranks = { stick: stick, skin: skin, fold: (f) => f.ids.reduce((m, id) => Math.min(m, stick.has(id) ? stick.get(id) : 2), 2) };
    return sim.ranks;
  }
  function bladeJob(sim, B) { // a prop that lost a blade gets a spare, if the stock has one (Tony, build 70)
    if (!B.lostBlades || !B.lostBlades.length || (sim.spareBlades || 0) + sim.found.blades <= 0) return null;
    const pp = sim.P.props.find((q) => B.lostBlades.indexOf(q.key) >= 0); if (!pp) return null;
    return { kind: 'blade', key: pp.key, a: add(pp.at, sim.P.o), dur: 3 * PHYS.spider.stick };
  }
  const endGrids = new WeakMap();
  function endsAt(B) { // has(p): a stick end of build B lies within the joint tolerance of p. A grid of cells four tolerances wide, kept with the build's list of sticks (build 86: a search of every stick for each end cost the spider 10 ms a plan on a big plane)
    let e = endGrids.get(B.sticks);
    if (!e || e.n !== B.sticks.length) {
      const tol = PHYS.build.joint, cell = (v) => Math.floor(v / (4 * tol)), key = (x, y, z) => ((x + 512) & 1023) | (((y + 512) & 1023) << 10) | (((z + 512) & 1023) << 20), grid = new Map();
      for (const s of B.sticks) for (const p of [s.a, s.b]) { const k = key(cell(p[0]), cell(p[1]), cell(p[2])); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(p); }
      const has = (p) => { const x = cell(p[0]), y = cell(p[1]), z = cell(p[2]); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) { const L = grid.get(key(x + a, y + b, z + c)); if (L) for (const q of L) if (len(sub(q, p)) < tol) return true; } return false; };
      e = { n: B.sticks.length, has: has }; endGrids.set(B.sticks, e);
    }
    return e.has;
  }
  function nextRepair(sim, B) { // each job with a: where the spider starts it
    const tol = PHYS.build.joint, SP = PHYS.spider, rk = repairRanks(sim), ids = new Set(B.sticks.map((s) => s.id)), kids = new Set(B.skins.map((k) => k.id));
    const has = endsAt(B), loose = new Set();
    const stickJob = (s) => { const first = has(s.a) || !has(s.b); return { kind: 'stick', s: s, dur: SP.stick, a: first ? s.a : s.b, b: first ? s.b : s.a }; };
    for (const f of sim.folds) if (f.state !== 'held') for (const id of f.cut) loose.add(id); // a broken member goes back only once its part is in place
    for (let c = 0; c <= 2; c++) {
      for (const f of sim.folds) {
        if (f.torn || rk.fold(f) !== c) continue; // a torn part is on its way down
        if (f.state === 'caught') return { kind: 'reel', fold: f, dur: Infinity, a: mul(f.webs.reduce((u, w) => add(u, w.a), [0, 0, 0]), 1 / Math.max(1, f.webs.length)) };
        if (f.state === 'held') for (const id of f.cut) { if (ids.has(id)) continue; const s = sim.B0.sticks.find((x) => x.id === id); if (s && has(s.a) && has(s.b)) return stickJob(s); }
      }
      for (const s of sim.B0.sticks) if (rk.stick.get(s.id) === c && !ids.has(s.id) && !loose.has(s.id) && (has(s.a) || has(s.b))) return stickJob(s);
      for (const k of sim.B0.skins) if (rk.skin.get(k.id) === c && !kids.has(k.id) && k.sticks.every((id) => ids.has(id))) { const q = skinCorners(B, k); if (q) return { kind: 'patch', k: k, dur: SP.patch, a: q[0], q: q }; }
    }
    return null;
  }
  /*
    Birds of the valley, 1.5 times life size, after Tony's SKY RATS doc: each bird has one role and puts one problem to the
    pilot. Waves come down the valley from ahead once the plane has flown a minute above the treetops. Under the treetops
    no bird can see the plane: they wait above the trees, lower and closer the longer they wait. A dip starts a countdown
    at 3 s and every metre under cover adds 0.1 s; back in the open it runs down, and at zero they lock on again. They
    retreat up the valley ahead of the plane. Between attacks a bird circles close
    and takes nibbles out of a wing tip: a paper panel at a time, which the spider patches. Every attack is told first: a red ring on the part it wants, a dashed lane for a dash, a large
    ring where a rock will fall, and an arrow at the screen's edge while it is out of view. A dash commits to where the part
    will be; a turn in time makes it miss. A strike goes through the plane's own damage: a snapped blade, a shear at a cut,
    or a broken stick. Talons hold 10 of the bird's weights, a beak 3; a rock hits with its own momentum.
    - Tail Nipper (merlin): locks on behind the tail, nips it in quick passes, breaks away, loops round, and taunts.
    - Wingtip Harrier (peregrine falcon): shadows one wing, feints, strikes the tip, and may swing to the other side.
    - Stone Dropper (raven): climbs over the plane's path, lines up, and lets one to three rocks fall.
    - Head-On Butcher (golden eagle): squares up far ahead, shows its lane, charges head-on and strikes the tail as it
      passes over, then overshoots and reels.
    - Swarm (starlings): a loose mass gathers, dives across the fin in a tight flock, pecks as it passes, and regroups.
    - The crow trades: it lands on the plane, or beside it on the ground, with something odd for shiny coins.
    A bird can be scared off (it flees) or killed (it falls limp), for the turrets to come.
  */
  function birdRand(sim) { sim.birdSeed = (sim.birdSeed * 16807) % 2147483647; return (sim.birdSeed - 1) / 2147483646; } // the birds' own repeatable dice
  function blastAt(sim, w, t) { let u = [0, 0, 0]; for (const b of sim.blasts) if (t < b.until) { const d = len(sub(w, b.p)); if (d < b.r) u = add(u, mul(b.v, 1 - d / b.r)); } return u; }
  function birdSpawn(sim, kind, dx) { // a bird comes in from 100 m ahead, low enough that the camera sees it come; dx is its place in a wave
    const K = PHYS.birds.kinds[kind], s = sim.state, ahead = 1, p = add(s.p, [dx === undefined ? (birdRand(sim) - 0.5) * 40 : dx + (birdRand(sim) - 0.5) * 4, ahead * 100, 8 + birdRand(sim) * 6]);
    const b = { id: ++sim.birdN, kind: kind, K: K, p: p, v: [0, -ahead * K.cruise, 0], mode: 'approach', t: 0, n: 0, side: birdRand(sim) < 0.5 ? -1 : 1, mark: null, lane: null };
    if (K.role === 'trader') b.offer = { ware: PHYS.birds.wares[Math.floor(birdRand(sim) * PHYS.birds.wares.length)], price: 1 + Math.floor(birdRand(sim) * 5) };
    if (K.role === 'swarm') { b.spread = 4; b.members = []; for (let i = 0; i < K.flock; i++) b.members.push({ o: [birdRand(sim) * 2 - 1, birdRand(sim) * 2 - 1, (birdRand(sim) * 2 - 1) * 0.5], ph: birdRand(sim) * 6.28 }); }
    sim.birds.push(b); sim.events.push({ t: s.t, what: 'a ' + K.name.replace(/s$/, '') + (K.role === 'swarm' ? ' flock' : '') + ' comes' + (b.offer ? ' with ' + b.offer.ware : '') });
    return b;
  }
  function waveRoll(sim, n) { // wave n's birds: a points pool that grows 1.5 a wave, spent at random (Tony: "a growing points pool and roll chance against it")
    const BD = PHYS.birds, foes = Object.keys(BD.kinds).filter((k) => BD.kinds[k].tier > 0), cost = (k) => k * (k + 1) / 2, base = 1.5 * n - 0.5; // a tier-k bird costs k(k+1)/2: 1, 3, 6, 10, 15
    const open = [...new Set(foes.map((k) => BD.kinds[k].tier))].filter((k) => k === 1 || base >= 2 * cost(k)).sort((a, b) => a - b); // a tier with birds opens once the pool reaches twice its cost: lv 2 at wave 5, the eagle (lv 5) at wave 21; empty tiers wait for new birds
    const top = open[open.length - 1], high = 0.15 + 0.2 * birdRand(sim); // each wave rolls its own share of higher-tier picks, 15% to 35% (Tony: "both")
    let left = base * (0.85 + 0.3 * birdRand(sim)); const list = [];
    const pick = (k) => { const ks = foes.filter((f) => BD.kinds[f].tier === k); list.push({ kind: ks[Math.floor(birdRand(sim) * ks.length)], lv: k }); left -= cost(k); };
    pick(top); // the wave's top bird first
    while (left >= 1) { const up = open.filter((k) => k > 1 && cost(k) <= left), k = up.length && birdRand(sim) < high ? up[Math.floor(birdRand(sim) * up.length)] : 1; pick(k); } // the rest mostly lv 1, now and then a higher open tier that fits
    return list;
  }
  const waveWords = (lv) => lv.map((c, i) => (c ? c + ' lv ' + (i + 1) : '')).filter(Boolean).join(' and ');
  function birdWave(sim, size) { // the next wave flies in side by side from ahead, so the pilot sees how many come; one time in six the crow visits alone instead
    const BD = PHYS.birds, kinds = Object.keys(BD.kinds);
    if (sim.dart) { if (sim.wave) return; sim.wave = 1; sim.waveAt = sim.state.t; const b = birdSpawn(sim, 'falcon'); b.role = 'diver'; b.passes = Infinity; return; } // the paper run: one falcon that stoops on the dart again and again (Tony, build 58)
    if (size === undefined && birdRand(sim) < 1 / kinds.length) { birdSpawn(sim, kinds.find((k) => BD.kinds[k].role === 'trader')); return; }
    const n = sim.wave = (sim.wave || 0) + 1, lv1 = Object.keys(BD.kinds).filter((k) => BD.kinds[k].tier === 1);
    const list = size ? Array.from({ length: size }, () => ({ kind: lv1[Math.floor(birdRand(sim) * lv1.length)], lv: 1 })) : waveRoll(sim, n), lv = [], names = [];
    const gap = list.length > 1 ? Math.min(10, 40 / (list.length - 1)) : 0; // side by side, 40 m wide at most
    list.forEach((x, i) => { const b = birdSpawn(sim, x.kind, (i - (list.length - 1) / 2) * gap); b.lv = x.lv; lv[x.lv - 1] = (lv[x.lv - 1] || 0) + 1; names.push(BD.kinds[x.kind].name); });
    for (let i = 0; i < lv.length; i++) lv[i] = lv[i] || 0;
    sim.waveAt = sim.state.t; sim.waveLv = lv;
    sim.events.push({ t: sim.state.t, what: 'wave ' + n + ', ' + waveWords(lv) + ': ' + names.join(', ') + ' come from ahead' });
  }
  function birdPart(sim, what, side) { // a point on the plane, in body axes: the tail's end, a wing root, a wing tip, or the fin's top
    if (what === 'root') { const c = rootCut(sim.P, side); if (c) return c.cen; }
    // a point on the plane, in body axes: the tail's end, a wing tip, or the fin's top
    const P = sim.P;
    let best = null;
    for (const st of P.build.sticks) if (!(P.dead && P.dead[P.stickIndex.get(st.id)])) for (const e of [st.a, st.b]) { const b = sub(e, P.o), sc = what === 'tail' ? -b[1] : what === 'fin' ? (b[1] < -0.02 ? b[2] - 0.2 * b[1] : -Infinity) : side * b[0]; if (!best || sc > best.sc) best = { b: b, sc: sc }; }
    return best ? best.b : [0, 0, 0];
  }
  function nibble(sim, b, sd) { // a bird takes a nibble out of a wing tip: its outermost paper panel goes dead in the plane as it stands, for the spider to patch (build 86: no rebuild)
    const P = sim.P, B = P.build;
    let best = null; B.skins.forEach((k, j) => { if (P.deadSkin[j]) return; const q = skinCorners(B, k); if (!q) return; const c = centroid(q), x = (c[0] - P.o[0]) * sd; if (!best || x > best.x) best = { j: j, x: x }; });
    if (!best || !paperBreak(sim, best.j)) return;
    sim.events.push({ t: sim.state.t, what: 'the ' + b.K.name + ' nibbled the ' + (sd < 0 ? 'left' : 'right') + ' wing tip' });
  }
  function birdScare(sim, b) { b.mode = 'flee'; b.t = 0; b.mark = b.lane = null; } // turrets to come
  function birdKill(sim, b) { b.mode = 'dead'; b.t = 0; b.mark = b.lane = null; b.spin = [birdRand(sim) * 6 - 3, birdRand(sim) * 6 - 3, birdRand(sim) * 6 - 3]; sim.events.push({ t: sim.state.t, what: 'the ' + b.K.name + ' falls' }); }
  function birdStrike(sim, b, at, F, why, how) { // a strike on the plane: its push, then the damage: the eagle rakes, the falcon shears a wing root, a swarm bird bites, the rest knock
    if (!sim.P.build) { sim.carried = b; sim.carriedAt = sim.state.t; sim.events.push({ t: sim.state.t, what: 'the falcon caught the dart in its beak' }); return; } // the paper dart: the falcon takes it (Tony's call 2B at build 58)
    const P = sim.P, s = sim.state, R = qToM(s.q), Fh = Math.min(len(F), stickBreakForce(0.02)), J = mul(F, Fh / Math.max(len(F), 1e-9) * PHYS.build.contactTime), Jb = mtv(R, J); // the plane feels the strike only as hard as a stick holds before it gives
    const dwB = mv(P.Iinv, cross(sub(at, P.c), Jb)); s.w = add(s.w, dwB); s.v = add(s.v, sub(mul(J, 1 / P.m), mv(R, cross(dwB, P.c)))); // it turns the plane about its balance point (build 91)
    sim.events.push({ t: s.t, what: why + ' (' + len(F).toFixed(0) + ' N)' });
    if (how === 'rake') rake(sim, b, at, mtv(R, F));
    else if (how === 'root') rootShear(sim, b, at[0] < 0 ? -1 : 1, mtv(R, F));
    else if (how === 'bite') removeSticks(sim, [P.build.sticks[at.i]], 'a ' + b.K.name.replace(/s$/, '') + ' bit it off'); // pulled off hard and fast: the frame's inertia keeps the pull from reaching a weaker point
    else { sim.hit = { j: len(F) * PHYS.build.contactTime, r: at, n: norm(mtv(R, F)), kind: 'bird' }; damage(sim); } // the part itself takes the whole strike
  }
  function rake(sim, b, at, Fb) { // the eagle's talons rake what they close on (Tony: the biggest hit of the game, on any airship): of the cuts that hold it, the tail's if there are any, the one halfway from the innermost to the strike breaks across the talons' reach; a member beyond the reach holds as the hinge, for the spider, or the part comes right off
    const P = sim.P, B = P.build, reach = 0.04 * b.K.span * PHYS.birds.scale; // its feet spread about 4% of its span each way
    let on = null, bd = 0.02; B.sticks.forEach((st, i) => { const d = len(sub(at, closestOnSeg(at, sub(st.a, P.o), sub(st.b, P.o)))); if (d < bd) { bd = d; on = i; } }); // the stick its talons closed on
    const held = on === null ? [] : cutsOf(P).filter((c) => c.outer.has(on)), aft = held.filter((c) => c.kind === 'aft'), use = aft.length ? aft : held;
    if (!use.length) { const near = B.sticks.filter((st) => len(sub(at, closestOnSeg(at, sub(st.a, P.o), sub(st.b, P.o)))) < reach); if (near.length) removeSticks(sim, near, 'the ' + b.K.name + ' raked the frame'); return; } // no cut holds it: the talons break what they reach
    const inner = use.reduce((a, c) => (c.m > a.m ? c : a)), k = inner.k, mid = (inner.cen[k] + at[k]) / 2, cut = use.filter((c) => c.k === k).reduce((a, c) => (Math.abs(c.cen[k] - mid) < Math.abs(a.cen[k] - mid) ? c : a)); // halfway from the innermost cut to the strike
    const keep = cut.cross.filter((q) => Math.abs(q.p[0] - at[0]) > reach && Math.abs(q.p[1] - at[1]) > reach); // a member beyond the talons' reach holds
    shearCut(sim, { cut: cut, M: cross(sub(cut.rm, cut.cen), Fb), hinge: keep[0] }, 'the ' + b.K.name + ' raked ' + (cut.kind === 'aft' ? 'the tail' : 'the ' + (cut.rm[0] < 0 ? 'left' : 'right') + ' wing'), true, keep);
  }
  function rootCut(P, side) { // the innermost cut that holds the outer wing on one side
    const roots = cutsOf(P).filter((c) => c.kind !== 'aft' && (c.rm[0] < 0 ? -1 : 1) === side);
    return roots.length ? roots.reduce((a, c) => (Math.abs(c.cen[0]) < Math.abs(a.cen[0]) ? c : a)) : null;
  }
  function rootShear(sim, b, side, Fb) { // the falcon's talons strike a wing root (Tony): the root shears, and the wing hangs on what its bend presses together, the spider's chance to save it
    const P = sim.P, cut = rootCut(P, side);
    if (!cut) return;
    const M = cross(sub(cut.rm, cut.cen), Fb), h = cutHolds(cut, M, P.dead);
    shearCut(sim, { cut: cut, M: M, hinge: h.hinge }, 'the ' + b.K.name + ' sheared the ' + (side < 0 ? 'left' : 'right') + ' wing root', true);
  }
  function biteAt(sim, sd) { // the next bite on one side: the outermost stick ahead of the tail, so the swarm eats from the outside in and leaves the tail
    const P = sim.P, B = P.build, aft = cutsOf(P).filter((c) => c.kind === 'aft'), yTail = aft.length ? Math.max(...aft.map((c) => c.cen[1])) : -Infinity;
    let best = null; B.sticks.forEach((st, i) => { if (P.dead && P.dead[i]) return; const a = sub(st.a, P.o), c = sub(st.b, P.o), x = Math.max(a[0] * sd, c[0] * sd); if (Math.min(a[1], c[1]) > yTail && x > 0 && (!best || x > best.x)) best = { i: i, x: x, p: mul(add(a, c), 0.5) }; }); // a stick already on its way off is skipped
    return best;
  }
  function birdsStep(sim, dt) {
    const s = sim.state, P = sim.P, BD = PHYS.birds, g = PHYS.g;
    for (const r of sim.rocks) { // rocks fall, and hit the paper or a joint they pass through
      const was = r.p.slice(); r.v[2] -= g * dt; r.p = add(r.p, mul(r.v, dt));
      if (!r.done && P.skinFaces) {
        const R = qToM(s.q), a = mtv(R, sub(was, s.p)), b2 = mtv(R, sub(r.p, s.p)), d = sub(b2, a);
        let at = null, tb = 2;
        for (const F of P.skinFaces) { const V = F.V; if (!V || V.length < 3) continue; const n = cross(sub(V[1], V[0]), sub(V[2], V[0])), den = dot(n, d); if (Math.abs(den) < 1e-14) continue; const t = dot(n, sub(V[0], a)) / den; if (t < 0 || t > 1 || t >= tb) continue; const x = add(a, mul(d, t)); let sg = 0, inside = true; for (let i = 0; i < V.length && inside; i++) { const c = dot(cross(sub(V[(i + 1) % V.length], V[i]), sub(x, V[i])), n); if (Math.abs(c) < 1e-16) continue; if (!sg) sg = Math.sign(c); else if (Math.sign(c) !== sg) inside = false; } if (inside) { tb = t; at = x; } }
        if (!at && P.pts) for (const q of P.pts) if (len(sub(closestOnSeg(q, a, b2), q)) < 0.02) { at = q; break; }
        if (at) { r.done = true; birdStrike(sim, r.from, at, mul(sub(r.v, s.v), BD.rock / PHYS.build.contactTime), 'a rock from the ' + r.from.K.name + ' hit the plane'); }
      }
      if (sim.course && r.p[2] < sim.course.h(r.p[0], r.p[1])) r.done = true;
    }
    sim.rocks = sim.rocks.filter((r) => !r.done); sim.blasts = sim.blasts.filter((b) => s.t < b.until);
    if (sim.birdsOn && !sim.done && (P.build || sim.dart) && sim.course) { // a minute above the treetops draws the next bird (for the paper dart, its falcon), picked at random for now
      sim.birdHigh = s.p[2] - sim.course.h(s.p[0], s.p[1]) > BD.high * PHYS.wind.canopy ? sim.birdHigh + dt : 0;
      if (sim.birdHigh >= BD.wait && !sim.birds.length) { birdWave(sim); sim.birdHigh = 0; }
    }
    if (!sim.birds.length) return;
    sim.hid = s.p[2] - (sim.course ? sim.course.h(s.p[0], s.p[1]) : -1e9) < PHYS.wind.canopy; // under the treetops no bird can see the plane (the forest's open-to-sky test comes later)
    if (!sim.hid || !sim.seen) sim.seen = { p: s.p.slice(), v: s.v.slice() }; else sim.seen.p = add(sim.seen.p, mul(sim.seen.v, 0.5 * dt)); // where the birds last saw the plane; while it hides, their guess drifts on at half its speed
    const cool = (0.5 + 0.5 * Math.exp(-Math.max(0, (sim.wave || 1) - 1) / 4)) * (0.5 + 0.5 * Math.exp(-(sim.waveAt === undefined ? 0 : s.t - sim.waveAt) / 45)); // cooldowns fall toward half over the waves met, and toward half over a long fight: a quarter at most (Tony, build 58)
    let near = Infinity; for (const b of sim.birds) if ((b.role || b.K.role) !== 'trader' && (b.mode === 'wait' || (b.mode === 'approach' && b.chase))) { const d = sub(s.p, b.p), D = len(d), away = dot(s.v, mul(d, 1 / Math.max(D, 1e-6))); near = Math.min(near, Math.max(0, D - 4.5 - b.K.span * BD.scale) / Math.max(1, b.K.dash - away)); }
    sim.lockIn = near < Infinity ? near : 0; // the countdown: how long before the nearest bird is close enough to attack, chasing at its best speed (Tony's call 2A)
    const R = qToM(s.q), fwd = norm([R[1], R[4], 0]), side = [fwd[1], -fwd[0], 0], up = [0, 0, 1], landed = sim.course && s.p[2] - sim.course.h(s.p[0], s.p[1]) < 0.3 && len(s.v) < 0.5;
    const steer = (b, goal, speed, pace) => { const d = sub(goal, b.p), D = len(d), want = add(pace || [0, 0, 0], D > 1e-6 ? mul(d, Math.min(speed, pace ? 1 + 1.5 * D : speed) / D) : [0, 0, 0]), dv = sub(want, b.v), a = b.K.turn * b.K.cruise, L = len(dv); b.v = add(b.v, L > a * dt ? mul(dv, a * dt / L) : dv); }; // pace: the plane's velocity, so it can hold station by it
    const acc = sim.birdPv ? mul(sub(s.v, sim.birdPv), 1 / dt) : [0, 0, 0]; sim.birdPv = s.v.slice(); sim.birdAcc = sim.birdAcc ? add(mul(sim.birdAcc, 0.95), mul(acc, 0.05)) : acc; // the birds watch how the plane speeds up
    const wl = len(s.w), fut = (q, T) => add(add(add(s.p, mul(s.v, T)), mul(sim.birdAcc, 0.5 * T * T)), mv(R, wl > 1e-6 ? mv(rotm(mul(s.w, 1 / wl), wl * T), q) : q)); // where a part will be in T s: the plane's speed, its speeding up, and its turning
    const world = (q) => add(s.p, mv(R, q)), lead = (b, q, speed) => { let T = 0; for (let i = 0; i < 3; i++) T = len(sub(fut(q, T), b.p)) / speed; return fut(q, T); }; // where a part will be when the bird gets there
    const go = (b, mode) => { b.mode = mode; b.t = 0; };
    const done = (b) => { b.n++; b.mark = b.lane = null; go(b, b.n >= (b.passes || b.K.passes) ? 'leave' : 'approach'); }; // an attack is done: it circles close again, or leaves
    const dash = (b, q, F, what, onHit, onMiss, bend, how) => { // a committed dash at a part: a strike if it gets close, a miss once it passes the aim
      const want = norm(sub(world(q), b.p)), ang = Math.acos(clamp(dot(want, b.dir), -1, 1)), kk = ang > 1e-6 ? Math.min(1, (bend === undefined ? 2.0 : bend) * dt / ang) : 0; b.dir = norm(add(mul(b.dir, 1 - kk), mul(want, kk))); // committed, it can still bend its line a little (2 rad/s), not enough to follow a real turn
      b.v = mul(b.dir, b.K.dash); const d = len(sub(world(q), b.p)); b.best = Math.min(b.best === undefined ? Infinity : b.best, d);
      if (d < 0.08 + 0.12 * b.K.span * BD.scale) { birdStrike(sim, b, q, mul(b.dir, F), what, how); b.best = undefined; onHit(); }
      else if (dot(sub(world(q), b.p), b.dir) < 0) { sim.events.push({ t: s.t, what: 'the ' + b.K.name + ' missed by ' + b.best.toFixed(2) + ' m' }); b.best = undefined; onMiss(); } // it is past the part
    };
    const commit = (b, q, speed) => { b.lane = lead(b, q, speed); b.dir = norm(sub(b.lane, b.p)); };
    const commitAt = (b, q, wait) => { let T = wait; for (let i = 0; i < 3; i++) T = wait + len(sub(fut(q, T), add(b.p, mul(s.v, wait)))) / b.K.dash; b.lane = fut(q, T); }; // its lane is fixed when its tell begins; it goes a moment later, so a turn in time makes it miss
    const weight = (b) => b.K.mass * BD.scale * BD.scale * BD.scale * g;
    for (const b of sim.birds) {
      const K = b.K, role = b.role || K.role; b.t += dt;
      if (b.mode === 'dead') { b.v = add(mul(b.v, 1 - 0.8 * dt), [0, 0, -g * dt]); b.p = add(b.p, mul(b.v, dt)); if (sim.course && b.p[2] < sim.course.h(b.p[0], b.p[1])) { b.p[2] = sim.course.h(b.p[0], b.p[1]); b.v = [0, 0, 0]; if (!b.down) b.down = s.t; } if (b.down && s.t - b.down > 3) b.gone = true; continue; } // limp, it falls
      if (b.mode === 'flee' || b.mode === 'leave') { b.mark = b.lane = null; steer(b, [s.p[0] + (b.p[0] - s.p[0]) * 0.5, s.p[1] + 90, s.p[2] + 20], K.cruise * (b.mode === 'flee' ? 1.4 : 1)); if (b.p[1] - s.p[1] > 80) b.gone = true; } // it retreats up the valley ahead of the plane
      else if (role === 'trader') { // the crow: it lands on the plane, or beside it on the ground, and waits with its ware
        let perch = null; const px = 0.35 * P.span; for (const st of P.build.sticks) if (!(P.dead && P.dead[P.stickIndex.get(st.id)])) for (const e of [st.a, st.b]) { const q = sub(e, P.o); if (Math.abs(q[0] - b.side * px) < 0.06 && Math.abs(q[1]) < 0.06 && (!perch || q[2] > perch[2])) perch = q; } // out on a wing, on top, so the camera still sees the plane
        const spot = landed ? add(s.p, mul(side, 2)) : world(perch || [0, 0, 0.02]);
        if (b.mode === 'perch') { b.p = spot.slice(); b.v = s.v.slice(); if (b.t > 8) go(b, 'leave'); }
        else { steer(b, spot, K.cruise, landed ? null : s.v); if (len(sub(spot, b.p)) < 0.4) { go(b, 'perch'); sim.events.push({ t: s.t, what: 'the crow lands ' + (landed ? 'beside the plane' : 'on the plane') + ' with ' + b.offer.ware + ' for ' + b.offer.price + ' shiny coins' }); } }
      } else if (!sim.done && sim.hid) { // it cannot see the plane: it circles over the trees where it last saw it, lower and tighter the longer it waits
        if (b.mode !== 'wait') { if (b.mode !== 'approach') sim.events.push({ t: s.t, what: 'the ' + K.name + ' lost sight of the plane and waits' }); b.mark = b.lane = null; b.feinted = false; b.locked = false; go(b, 'wait'); }
        const q = sim.seen.p, k = Math.min(1, b.t / 10), top = (sim.course ? sim.course.h(q[0], q[1]) : q[2]) + PHYS.wind.canopy, rw = (1.5 - k) * (1.5 + K.span * BD.scale);
        const ang = (b.orbit = (b.orbit === undefined ? Math.atan2(b.p[1] - q[1], b.p[0] - q[0]) : b.orbit) + dt * K.cruise * 0.5 / rw);
        steer(b, [q[0] + rw * Math.cos(ang), q[1] + rw * Math.sin(ang), Math.max(q[2] + 1, top + 10 - 8 * k)], K.cruise); if (b.members) b.spread += (2 - b.spread) * Math.min(1, dt);
      } else if (b.mode === 'wait') { go(b, 'approach'); b.chase = true; // it sees the plane again and chases it down
      } else if (b.mode === 'approach' || b.mode === 'circle') { // between attacks it circles close and nibbles at a wing tip
        const rc = 1.5 + K.span * BD.scale, ang = (b.orbit = (b.orbit === undefined ? Math.atan2(b.p[1] - s.p[1], b.p[0] - s.p[0]) : b.orbit) + dt * K.cruise * 0.5 / rc), spot = add(s.p, [rc * Math.cos(ang), rc * Math.sin(ang), 1]);
        b.mark = b.lane = null; if (b.members) b.spread += (2 - b.spread) * Math.min(1, dt);
        steer(b, spot, b.chase && len(sub(spot, b.p)) > 20 ? K.dash : K.cruise, b.mode === 'circle' ? s.v : null); // a bird that lost the plane chases at its best speed
        if (b.mode === 'approach' && len(sub(spot, b.p)) < 3) { go(b, 'circle'); b.chase = false; b.circleFor = (4 + 3 * birdRand(sim)) * cool; b.nibbleAt = s.t + 1.5 * cool; }
        if (b.mode === 'circle') {
          if (sim.P.build) for (const sd of [-1, 1]) { const tip = birdPart(sim, 'tip', sd); if (s.t >= b.nibbleAt && len(sub(world(tip), b.p)) < rc + 0.6 && sim.B0) { nibble(sim, b, sd); b.nibbleAt = s.t + (3.5 + 2 * birdRand(sim)) * cool; b.nibbled = s.t; } }
          if (b.t > b.circleFor) go(b, role === 'nipper' ? 'tail' : role === 'harrier' ? 'flank' : role === 'dropper' ? 'climb' : role === 'butcher' ? 'ahead' : role === 'diver' ? 'soar' : 'gather'); // each bird on its own cycle and timing
        }
      } else if (role === 'nipper') { // close behind the tail; a quick nip; then it circles again
        const tail = birdPart(sim, 'tail'), station = add(s.p, add(mul(fwd, -4), mul(up, 1.2)));
        if (b.mode === 'tail') { steer(b, station, K.cruise, s.v); if (len(sub(station, b.p)) < 2) { commitAt(b, tail, 1.5); go(b, 'lock'); } }
        else if (b.mode === 'lock') { b.mark = tail; steer(b, station, K.cruise, s.v); if (b.t > 1.5) { b.dir = norm(sub(b.lane, b.p)); go(b, 'nip'); } }
        else if (b.mode === 'nip') { const taunt = () => { b.taunt = BD.taunts[Math.floor(birdRand(sim) * BD.taunts.length)]; b.tauntAt = s.t; done(b); }; dash(b, tail, BD.peck * weight(b), 'the ' + K.name + ' nipped the tail', taunt, taunt); }
      } else if (role === 'harrier') { // beside one wing, just out of reach; a feint, then the strike at its tip
        const tip = birdPart(sim, 'root', b.side), station = add(s.p, add(mul(side, b.side * (P.span / 2 + 4)), mul(up, 0.5)));
        if (b.mode === 'flank') { steer(b, station, K.cruise, s.v); if (len(sub(station, b.p)) < 2) go(b, 'shadow'); }
        else if (b.mode === 'shadow') { b.mark = tip; steer(b, station, K.cruise, s.v); if (b.t > (b.feinted ? 1 : 2)) { if (b.feinted) { b.dir = norm(sub(b.lane, b.p)); go(b, 'strike'); } else go(b, 'feint'); } }
        else if (b.mode === 'feint') { steer(b, b.t < 0.35 ? world(tip) : station, K.dash, s.v); if (b.t > 0.7) { b.feinted = true; commitAt(b, tip, 1); go(b, 'shadow'); } } // a dart at the tip that pulls up short; then its lane shows
        else if (b.mode === 'strike') dash(b, tip, BD.grip * weight(b), 'the ' + K.name + ' struck the ' + (b.side < 0 ? 'left' : 'right') + ' wing root', () => { b.feinted = false; if (birdRand(sim) < 0.5) b.side = -b.side; done(b); }, () => { b.feinted = false; if (birdRand(sim) < 0.5) b.side = -b.side; done(b); }, undefined, 'root'); // it may swing to the other side
      } else if (role === 'dropper') { // right above the plane, it lines up and lets rocks fall where the plane will be
        const over = add(s.p, [0, 0, 6]); // a rock it lets go keeps its speed, which is the plane's, so it falls onto the plane unless the plane turns or changes speed
        const acc = b.pv ? mul(sub(s.v, b.pv), 1 / dt) : [0, 0, 0]; b.pv = s.v.slice(); b.acc = b.acc ? add(mul(b.acc, 0.9), mul(acc, 0.1)) : acc; // it watches how the plane speeds up or turns
        if (b.mode === 'climb') { steer(b, over, K.cruise, s.v); if (len(sub(over, b.p)) < 3) { go(b, 'lineup'); b.drops = 1 + Math.floor(birdRand(sim) * 3); } }
        else if (b.mode === 'lineup' || b.mode === 'drop') {
          steer(b, over, K.cruise, s.v);
          const h = b.p[2] - s.p[2], vz = b.v[2] - s.v[2], tf = h > 0 ? (vz + Math.sqrt(vz * vz + 2 * g * h)) / g : 0, rel = add(sub(b.p, s.p), mul(sub(b.v, s.v), tf)), miss = Math.hypot(rel[0] - 0.5 * b.acc[0] * tf * tf, rel[1] - 0.5 * b.acc[1] * tf * tf); // where the rock and the plane meet, the plane's speeding up and turning counted
          if (b.mode === 'lineup' && h > 3 && miss < 0.1 && b.t > 1.5) go(b, 'drop'); // it shows where its rock would fall for a moment first
          if (b.mode === 'drop' && b.t >= 0.3 * (b.dropped || 0)) { sim.rocks.push({ p: b.p.slice(), v: b.v.slice(), from: b }); sim.events.push({ t: s.t, what: 'the ' + K.name + ' drops a rock' }); b.dropped = (b.dropped || 0) + 1; if (b.dropped >= b.drops) { b.dropped = 0; done(b); } }
          if (b.mode === 'lineup' && b.t > 10) done(b);
        }
      } else if (role === 'butcher') { // far ahead it squares up and shows its lane; it charges head-on and, passing over, strikes the tail; then it overshoots and reels
        const ahead = add(s.p, add(mul(fwd, 35), mul(up, 2))), tail = birdPart(sim, 'tail'), over = (q) => add(q, [0, 0, 0.3]); // its body passes 0.3 m over the tail, its talons reaching down
        if (b.mode === 'ahead') { steer(b, ahead, K.cruise); if (len(sub(ahead, b.p)) < 4) go(b, 'square'); }
        else if (b.mode === 'square') { steer(b, ahead, K.cruise, s.v); b.mark = tail;
          if (!b.locked) { b.lane = over(lead(b, tail, K.dash)); if (b.t > 1.2 && len(sub(b.v, s.v)) < 0.5 && len(sub(ahead, b.p)) < 2) { b.locked = s.t; commitAt(b, tail, 1); b.lane = over(b.lane); } } // its lane follows the plane until it has squared up, in its place and at the plane's speed; then it locks
          else if (s.t - b.locked > 1) { b.locked = false; b.dir = norm(sub(b.lane, b.p)); go(b, 'charge'); } } // it charges 1 s after the lock: a turn after the lock makes it miss
        else if (b.mode === 'charge') dash(b, tail, BD.grip * weight(b), 'the ' + K.name + ' struck the tail as it passed over', () => { b.lane = b.mark = null; go(b, 'reel'); }, () => { b.lane = b.mark = null; go(b, 'overshoot'); }, 0, 'rake'); // the same dash as every bird's, but it holds its line: head-on, any bend at all would follow a turn
        else if (b.mode === 'overshoot') { if (b.t > cool) go(b, 'reel'); }
        else if (b.mode === 'reel') { b.v = add(mul(b.v, 1 - 1.5 * dt), [0, 0, -1.5 * dt]); if (b.t > 1.5 * cool) done(b); } // slow and open: for the turrets to come
      } else if (role === 'diver') { // the paper run's falcon: it climbs over the dart, its lane locks for a second, and it stoops on it, again and again
        const hi = add(s.p, add(add(mul(fwd, 6), mul(side, 6 * b.side)), [0, 0, 15]));
        if (b.mode === 'soar') { steer(b, hi, K.cruise, s.v); if (len(sub(hi, b.p)) < 3 && len(sub(b.v, s.v)) < 0.5) { commitAt(b, [0, 0, 0], 1); go(b, 'aim'); } } // it locks its lane once it holds its place, moving with the dart
        else if (b.mode === 'aim') { b.mark = [0, 0, 0]; steer(b, hi, K.cruise, s.v); if (b.t > 1) { b.dir = norm(sub(b.lane, b.p)); go(b, 'stoop'); } }
        else if (b.mode === 'stoop') dash(b, [0, 0, 0], BD.grip * weight(b), 'the falcon struck the dart', () => { b.mark = b.lane = null; go(b, 'leave'); }, () => { b.side = -b.side; done(b); }, 0); // committed: it holds its line; a hit takes the dart, and it flies off up the valley
      } else if (role === 'swarm') { // the flock flies up beside the plane and each bird takes one bite in turn, from the outside in, sparing the tail; then it is done (Tony, build 61)
        const station = add(s.p, add(mul(side, b.side * (P.span / 2 + 3)), mul(up, 0.6)));
        if (b.mode === 'gather') { b.spread += (1.2 - b.spread) * Math.min(1, dt * 1.5); steer(b, station, K.cruise, s.v); if (len(sub(station, b.p)) < 2.5) { b.next = 0; b.bites = 0; b.order = []; go(b, 'bite'); } }
        else if (b.mode === 'bite') {
          steer(b, station, K.cruise, s.v); const nx = sim.P.build ? biteAt(sim, b.next % 2 ? -b.side : b.side) : null; b.mark = nx ? nx.p : null;
          while (b.next < b.members.length && b.t >= 0.08 * b.next) { // one bird after another, sides in turn
            const m = b.members[b.next], sd = b.next % 2 ? -b.side : b.side, q = sim.P.build ? biteAt(sim, sd) : null; b.next++;
            if (!q || (sim.P.dead && sim.P.dead[q.i])) continue;
            m.at = world(q.p); m.atT = s.t; b.bites++; b.order.push(sd * q.x);
            birdStrike(sim, b, Object.assign(q.p.slice(), { i: q.i }), mul(norm(sub(world(q.p), m.at.map((v, k) => v - sd * side[k]))), BD.peck * weight(b)), 'a starling bit the ' + (sd < 0 ? 'left' : 'right') + ' wing', 'bite');
          }
          if (b.next >= b.members.length && b.t > 0.08 * b.next + 0.5) { sim.events.push({ t: s.t, what: 'the starlings took ' + b.bites + ' bites' }); b.mark = null; done(b); }
        }
      }
      if (b.mode !== 'perch') b.p = add(b.p, mul(b.v, dt));
    }
    if (sim.carried) { const b = sim.carried, f = norm(b.v); s.p = add(b.p, add(mul(f, 0.15 * b.K.span * BD.scale), [0, 0, -0.08])); s.v = b.v.slice(); s.w = [0, 0, 0]; if (!sim.done && s.t - sim.carriedAt > 4) sim.done = { kind: 'taken', t: s.t, x: s.p[0], y: s.p[1], speed: len(s.v), text: 'A peregrine falcon flew off with your dart.' }; } // the dart hangs from its beak; we watch it go for 4 s
    if (sim.birds.some((b) => b.gone)) sim.birds = sim.birds.filter((b) => !b.gone);
  }
  function riders(sim) { // the critters aboard: where each one sits, in body axes, and what it weighs
    const out = [];
    if (sim.ham) out.push({ m: PHYS.hamster.mass, r: sim.ham.at });
    if (sim.spider && sim.spider.at && sim.P.build) out.push({ m: PHYS.spider.mass, r: sub(sim.spider.at, sim.P.o) });
    return out;
  }
  function tailSpot(P) { // the rearmost point on the plane's middle line: the spider rests there, its weight keeping the nose up a hair
    let end = null;
    for (const st of P.build.sticks) for (const e of [st.a, st.b]) if (Math.abs(e[0] - P.o[0]) < 0.03 && (!end || e[1] < end[1] - 1e-9 || (Math.abs(e[1] - end[1]) < 1e-9 && e[2] > end[2]))) end = e;
    return (end || P.o).slice();
  }
  function letGo(sim, keep, dt) { for (const id in sim.tabs) { const t = sim.tabs[id]; if (id !== keep && t.nudge) { t.nudge *= Math.exp(-dt / 0.3); if (Math.abs(t.nudge) < 1e-3) t.nudge = 0; } } } // an edge the spider lets go springs back
  /*
    Between jobs the spider rests at the tail, where its weight keeps the nose up a hair, and it watches the plane: the bank
    and how fast it changes, and the heading against a point down the valley's middle and how fast it swings, each looked at
    a moment ahead. It never sets the trim. If the plane rolls, it damps the roll with its weight: it walks out onto the
    rising wing. If the plane flies steady but heads off the valley, it nudges it back from whichever spot is closer: a
    trailing edge, which it bends a little and lets go, or a wing tip, where its weight leans the plane. If a bank runs away
    faster than it can walk to a spot, it shoots a web to the trailing edge that stops it and pulls from where it stands. A
    pilot's held edge is left alone.
  */
  /* The spider keeps the plane true (Tony, builds 54, 78 and 79). She is not a pilot: she is a quiet hand on the reins. From her
     seat at the tail she holds webs to the wing's edges and the rudder. She aims at the far end of the valley, so the plane comes
     back to its middle gradually instead of swooping across it. She watches the rates, not where the plane is: an error that is
     small and growing (a wing starting to drop, the nose starting to swing) she catches early with the least pull that stops the
     growth; an error the plane is already taking back she leaves to the plane. Her pull is worked out from the plane's live roll
     power and its measured roll, so it needs no tuning as the plane changes. Strength: the share of each edge's travel she may
     use (4% now; 10% when she is strongest). */
  function spiderPilot(sim, S, dt) {
    const P = sim.P, s = sim.state, SP = PHYS.spider, C = sim.course, tabs = sim.tabs, Pi = S.pilot || (S.pilot = { mode: 'rest', calm: 0 });
    const seat = tailSpot(P), dd = sub(seat, S.at), L = len(dd), st = SP.speed * dt; S.at = L > st ? add(S.at, mul(dd, st / L)) : seat.slice(); // she walks back to her seat after a job
    if (!C || sim.done || !P.build || !s.lastAero || sim.folds.some((f) => f.state === 'free') || !sim.live) { Pi.mode = 'rest'; Pi.phi = undefined; letGo(sim, null, dt); return; }
    const d = flightData(sim), V = Math.max(1, d.V), g = PHYS.g;
    const look = Math.max(SP.look, SP.horizon * V), aim = Math.atan2(-(C.center(s.p[1] + look) - s.p[0]), look); // the far end of the valley
    const track = Math.atan2(-s.v[0], s.v[1]), eh = Math.atan2(Math.sin(aim - track), Math.cos(aim - track)); // how far the track over the ground misses it
    const want = -clamp(Math.atan(V * (eh / SP.drift) / g), -SP.bank * D2R, SP.bank * D2R); // the slight bank that bends the track onto it over SP.drift seconds (+ right wing down)
    if (Pi.phi === undefined) { Pi.phi = d.bank; Pi.rate = 0; Pi.acc = 0; Pi.pull = 0; }
    const rate = (d.bank - Pi.phi) / dt, rNew = Pi.rate + (rate - Pi.rate) * Math.min(1, dt / SP.sense); Pi.acc += ((rNew - Pi.rate) / dt - Pi.acc) * Math.min(1, dt / SP.sense); Pi.rate = rNew; Pi.phi = d.bank; // she feels the roll through her feet, a moment late
    const e = d.bank - want, ahead = e + Pi.rate * SP.foresee; // the bank's error now, and where it is heading in a moment
    const drift = g / V * Math.abs(ahead) * 2 * SP.foresee, act = drift > SP.wits * D2R; // the swing of the track that error makes over the next few seconds: she catches it while it is still under her wits (1.5 deg), before it grows
    const dTl = sim.live.dM.trimL, dTr = sim.live.dM.trimR, dR = sim.live.dM.rudder, Lp = dTl && dTr ? dTl[1] - dTr[1] : 0, Iy = P.I[4]; // the roll her pull makes per rad, as the plane flies now
    const cap = (id) => SP.share * (id === 'rudder' ? 2 * (tabs.rudder.max || PHYS.rudder.max) : PHYS.tab.max - PHYS.tab.min) * D2R; // her strength: a share of the edge's travel
    if (act && Math.abs(Lp) > 1e-9) { // the least pull that stops the growth: it asks for the roll rate that takes the error back over SP.ease seconds, and changes that rate over SP.firm seconds
      Pi.mode = 'fly'; const accWant = (-e / SP.ease - Pi.rate) / SP.firm, rateMax = SP.pull * D2R * dt;
      Pi.pull = clamp(Pi.pull + clamp((accWant - Pi.acc) * Iy / Lp, -rateMax, rateMax), -cap('trimL'), cap('trimL'));
    } else { Pi.mode = Math.abs(Pi.pull) < 1e-3 ? 'rest' : 'ease'; Pi.pull *= Math.exp(-dt / SP.ease); } // the plane is taking it back itself: she eases off
    const tab = Pi.pull, rud = dR && Math.abs(dR[2]) > 1e-9 && dTl && dTr ? -tab * (dTl[2] - dTr[2]) / dR[2] : 0; // the rudder that cancels her pull's yaw
    const free = (id) => tabs[id] && tabs[id].cmd === null; // an edge in the pilot's hand is his
    if (free('trimL')) tabs.trimL.nudge = tab / D2R; if (free('trimR')) tabs.trimR.nudge = -tab / D2R; if (free('rudder')) tabs.rudder.nudge = SP.coord === false ? 0 : clamp(rud, -cap('rudder'), cap('rudder')) / D2R;
    for (const id in tabs) if (id !== 'trimL' && id !== 'trimR' && id !== 'rudder') { const t = tabs[id]; if (t.nudge) { t.nudge *= Math.exp(-dt / 0.3); if (Math.abs(t.nudge) < 1e-3) t.nudge = 0; } }
    Pi.u = tab / cap('trimL'); Pi.edge = Pi.mode === 'rest' ? null : 'reins';
  }
  function newSpider(sim) { // the spider starts at its resting spot, the tail
    const at = tailSpot(sim.P.build ? sim.P : Object.assign({}, sim.P, { build: sim.B0 }));
    return { task: null, t: 0, pend: null, lastRb: sim.state ? sim.state.t : 0, at: at.slice(), from: at.slice(), walk: 0 };
  }
  function spiderStep(sim, dt) {
    if (!sim.B0 || !sim.P.build) return;
    const S = sim.spider || (sim.spider = newSpider(sim)), SP = PHYS.spider, busy = hasJob(sim, 'rebuild'); // while a job rebuilds the plane she starts no job and finishes none: the plane in the works would not have it (build 86)
    if (S.task && S.task.fold && sim.folds.indexOf(S.task.fold) < 0) { S.task = null; S.t = 0; } // the part fell away
    if (S.task && S.task.kind === 'reel' && S.task.fold.state === 'held') { if (!S.task.fold.torn) sim.events.push({ t: sim.state.t, what: 'the spider pulled a loose part into place' }); S.task = null; S.t = 0; } // a torn part needs no more reeling
    if (!S.task && !busy) { S.task = nextRepair(sim, S.pend || liveBuild(sim.P)) || bladeJob(sim, S.pend || liveBuild(sim.P)); S.t = 0; if (S.task) { S.from = S.at.slice(); S.walk = len(sub(S.task.a, S.at)) / SP.speed; } }
    if (!S.task) { if (S.pend && !busy) mendRebuild(sim); if (sim.assist) spiderPilot(sim, S, dt); return; } // with assists off she mends but does not fly
    S.pilot = null; letGo(sim, null, dt);
    S.t += dt;
    const T = S.task;
    if (S.t < S.walk) { S.at = lerp(S.from, T.a, S.t / S.walk); return; } // it clambers over to the job
    const fight = (sim.birds || []).some((b) => (b.role || b.K.role) !== 'trader' && b.mode !== 'leave' && b.mode !== 'flee' && b.mode !== 'dead'), dur = T.dur * (fight ? 4 : 1); // during a fight she works at a quarter speed (Tony, build 70)
    const wt = S.t - S.walk, pr = isFinite(dur) ? Math.min(1, wt / dur) : 0;
    if (T.kind === 'reel') { S.at = T.a.slice(); T.fold.reel = true; return; } // the part comes in as it swings: see foldStep
    if (T.kind === 'stick') S.at = lerp(T.a, T.b, pr); else if (T.kind === 'blade') S.at = T.a.slice(); else { const v = pr * 4, k = Math.min(3, Math.floor(v)); S.at = lerp(T.q[k], T.q[(k + 1) % 4], v - k); } // it walks the stick, or round the panel
    if (wt < dur || busy) return;
    S.task = null; S.t = 0;
    if (T.kind === 'blade') { setBlades(sim, T.key, false); sim.found.blades--; sim.events.push({ t: sim.state.t, what: 'the spider fitted a spare prop blade' }); return; } // a spare from the stock (this flight's finds, then the save's), fitted in place (build 86)
    const mi = microMendOf(sim, T); // a dead stick or paper square of the plane as it stands comes back without a rebuild (build 85)
    if (mi) { microMend(sim, mi.kind, mi.i); if (!S.pend) { sim.events.push({ t: sim.state.t, what: 'the spider ' + (T.kind === 'stick' ? 'put back a matchstick' : 'patched the paper') }); return; } }
    const Bp = S.pend || (S.pend = ((L) => Object.assign({}, L, { sticks: L.sticks.slice(), skins: L.skins.slice() }))(liveBuild(sim.P)));
    if (T.kind === 'stick') { if (!Bp.sticks.some((x) => x.id === T.s.id)) Bp.sticks.push(Object.assign({}, T.s, { a: T.s.a.slice(), b: T.s.b.slice() })); }
    else if (!Bp.skins.some((k) => k.id === T.k.id)) Bp.skins.push(T.k);
    sim.events.push({ t: sim.state.t, what: 'the spider ' + (T.kind === 'stick' ? 'put back a matchstick' : 'patched the paper') });
    const whole = sim.folds.some((f) => f.cut.every((id) => Bp.sticks.some((x) => x.id === id))); // a part's broken sticks are all back: build it in now
    if (whole || sim.state.t - S.lastRb > SP.batch || !nextRepair(sim, Bp)) mendRebuild(sim);
  }
  function keepProps(sim, P, P2) { // a prop is a builder's choice: it stays only on the front it was built on, so a broken band spar grows no new one
    if (!sim.propsAt) sim.propsAt = new Map(P.props.map((p) => [p.key, p.at[1] + P.o[1]]));
    const keep = (p) => { const y = sim.propsAt.get(p.key); return y !== undefined && Math.abs(p.at[1] + P2.o[1] - y) < 0.01; };
    if (P2.props.every(keep)) return;
    for (const p of P2.props) if (!keep(p)) massTake(P2, 'prop', p.ix, -1); // and no prop's weight where none is fitted (build 91: a broken band spar's back half weighed a prop at its new front)
    P2.props = P2.props.filter(keep); massApply(P2);
  }
  /* ---------- jobs and staged damage (build 86, perf step P3) ----------
     A break that cuts pieces loose costs frame 0 only what it must: its sticks, the pieces they cut loose and their paper go dead
     in the plane as it stands, so it flies on without them at once. Jobs then rebuild the plane over the frames that follow, a
     slice of about a millisecond at a time: the plane (its lattice, frame and damage maps), and once it is in place its trim and
     its bending shapes. A mend by the spider rebuilds the same way. The game runs the jobs on a budget of milliseconds a frame
     (runJobs); a test with no clock runs JOB_SLICES slices a step, so a test plays out the same on any machine. */
  const JOB_SLICES = 4;
  function addJob(sim, kind, gen, done, why, first) { const J = sim.jobs || (sim.jobs = []), j = { kind: kind, why: why || '', gen: gen, done: done, t0: sim.state ? sim.state.t : 0, ms: 0, n: 0, worst: 0, worstAt: '' }; if (first) J.unshift(j); else J.push(j); } // first: ahead of the rest (a job cut short resumes after it)
  function hasJob(sim, kind) { return !!(sim.jobs && sim.jobs.some((j) => j.kind === kind)); }
  function dropJobs(sim, kinds) { if (sim.jobs) sim.jobs = sim.jobs.filter((j) => kinds.indexOf(j.kind) < 0); }
  function runJobs(sim, budget, slices) { // the oldest job first, a slice at a time, until the budget (ms) or the count of slices is spent; returns the ms spent
    const J = sim.jobs;
    if (!J || !J.length || sim.done) return 0;
    const t0 = nowMs(); let n = 0;
    while (sim.jobs.length && !sim.done && (slices === undefined || n < slices) && (budget === undefined || nowMs() - t0 < budget)) {
      const j = sim.jobs[0], s0 = nowMs();
      let r, err = null;
      try { r = j.gen.next(); } catch (e) { r = { done: true }; err = e; }
      const dt = nowMs() - s0; j.ms += dt; j.n++; n++; if (dt > j.worst) { j.worst = dt; j.worstAt = r.done ? 'end' : r.value || '?'; }
      if (!r.done) continue;
      sim.jobs.shift();
      const log = sim.jobLog || (sim.jobLog = []); log.push({ kind: j.kind, why: j.why, t0: j.t0, t1: sim.state ? sim.state.t : 0, ms: j.ms, n: j.n, worst: j.worst, worstAt: j.worstAt, err: err ? String(err && err.stack || err) : null }); if (log.length > 40) log.shift(); // the perf spec: a slice over 1 ms is logged, for splitting
      if (j.done) j.done(err ? null : r.value);
    }
    return nowMs() - t0;
  }
  const samePlane = (a, b) => !!a && !!b && a.model === b.model; // a shear hands the sim a copy of its plane: the same plane
  /* Slow motion (Tony, build 88): the game is secretly a crash simulator. Each stick lost in the last 10 s of real time counts, less as it ages,
     and every stick of a part that hangs loose counts while it hangs, so a wing hanging by a thread keeps time slow for its rescue.
     A small break (up to damage.micro sticks) leaves time alone; past it, time slows smoothly, and the biggest crashes go slowest.
     The game scales the sim's clock by this; the sim itself runs as ever. */
  function slowmo(sim) {
    const S = PHYS.slowmo; let n = 0;
    for (let i = sim.breaks.length - 1; i >= 0; i--) { const b = sim.breaks[i], age = sim.clock - b.w; if (age > S.window) break; if (!b.quiet && b.sticks) n += b.sticks.length * Math.max(0, 1 - age / S.window); } // age in real seconds: a window of game time would stretch as time slows, and hold a big crash slow for minutes (build 88)
    for (const f of sim.folds) if (!f.torn && (f.state === 'free' || (f.state === 'caught' && !f.settled))) n += f.ids.length; // a part hanging by a thread, until the webs hold it still or the spider pulls it in
    const over = n - PHYS.damage.micro;
    return { n: n, s: over <= 0 ? 1 : Math.max(S.floor, 1 / (1 + over / S.half)) };
  }
  /* Sticks come away. A small break that cuts nothing loose goes dead in the plane as it stands (build 85). A bigger one goes
     dead in it too, with every piece it cuts loose, and a job rebuilds the plane as the biggest piece that keeps a hull.
     quiet: the sticks broke before, in a plane that a rebuild has since replaced, so no debris and no stock come off again. */
  function removeSticks(sim, gone, why, quiet) {
    const P = sim.P;
    if (!P.dead) return;
    const idxs = [];
    for (const x of gone) { const i = P.stickIndex.get(x.id); if (i !== undefined && !P.dead[i] && idxs.indexOf(i) < 0) idxs.push(i); } // a stick that is already gone, or not in this plane
    if (!idxs.length) return;
    if (microBreak(sim, idxs, why, quiet)) return;
    stagedBreak(sim, idxs, why, quiet);
  }
  function stagedBreak(sim, idxs, why, quiet) { // frame 0 of a break that cuts pieces loose
    const P = sim.P, B = P.build, D = P.dead, nS = B.sticks.length, nJ = P.frame ? P.frame.joints.length : 0, s = sim.state;
    for (const i of idxs) D[i] = 1;
    const par = new Int32Array(nJ); for (let j = 0; j < nJ; j++) par[j] = j;
    const find = (j) => { while (par[j] !== j) j = par[j] = par[par[j]]; return j; }, ends = (i) => { const e = P.sticks[i].n; return e && e[0] >= 0 && e[1] >= 0 ? e : null; };
    for (let i = 0; i < nS; i++) if (!D[i]) { const e = ends(i); if (e) { const a = find(e[0]), b = find(e[1]); if (a !== b) par[a] = b; } } // the joints still joined through live sticks
    const size = new Map(), hulled = new Set();
    for (let i = 0; i < nS; i++) if (!D[i]) { const e = ends(i); if (!e) continue; const r = find(e[0]); size.set(r, (size.get(r) || 0) + 1); if (P.hullStick[i]) hulled.add(r); }
    let keep = -1, kn = 0; for (const [r, k] of size) if (hulled.has(r) && k > kn) { keep = r; kn = k; } // the plane flies on as its biggest piece that still has a hull
    const lost = idxs.slice();
    for (let i = 0; i < nS; i++) if (!D[i]) { const e = ends(i); if (!e || find(e[0]) !== keep) { D[i] = 1; lost.push(i); } }
    const ks = []; for (const i of lost) for (const j of P.stickSkins[i]) if (!P.deadSkin[j]) { P.deadSkin[j] = 1; ks.push(j); }
    if (ks.length) refill(P, ks);
    P.deadGen++;
    const L = liveBuild(P), live = new Set(L.sticks.map((x) => x.id));
    for (const i of lost) massTake(P, 'stick', i, -1); for (const j of ks) massTake(P, 'skin', j, -1); // their mass leaves the sums at once (build 91)
    if (lost.some((i) => P.hullStick[i])) { const H = hullsOf(L); for (const pp of P.props) if (!pp.dead && !H.some((h) => h.key === pp.key && Math.abs(h.front[1] + 0.005 - pp.at[1] - P.o[1]) < 0.01)) { pp.dead = true; massTake(P, 'prop', pp.ix, -1); } } // a prop whose hull's front was cut away goes with it, as the rebuild will find (keepProps)
    massApply(P);
    for (const f of sim.folds) f.hinges = f.hinges.filter((id) => live.has(id));
    sim.folds = sim.folds.filter((f) => f.hinges.length && f.ids.some((id) => live.has(id))); setFlyable(sim); // a part that fell away is no longer loose
    for (const f of sim.folds) if (f.ids.some((id) => !live.has(id))) { f.ids = f.ids.filter((id) => live.has(id)); f.webs = f.webs.filter((w) => L.sticks.some((x) => len(sub(x.a, w.b)) < PHYS.build.joint || len(sub(x.b, w.b)) < PHYS.build.joint)); f.mapP = null; foldMass(f, L); } // a loose part that lost sticks is lighter
    const Sp = sim.spider && sim.spider.pend; // a repair batch on its way leaves them out too
    if (Sp) { const gs = new Set(lost.map((i) => B.sticks[i].id)), gk = new Set(ks.map((j) => B.skins[j].id)); Sp.sticks = Sp.sticks.filter((x) => !gs.has(x.id)); Sp.skins = Sp.skins.filter((k) => !gk.has(k.id)); }
    const R0 = qToM(s.q);
    sim.breaks.push({ t: s.t, w: sim.clock, what: 'sticks', staged: true, quiet: !!quiet, P: P, ids: lost, skins: ks, sticks: quiet ? [] : lost.map((i) => ({ a: add(s.p, mv(R0, sub(B.sticks[i].a, P.o))), b: add(s.p, mv(R0, sub(B.sticks[i].b, P.o))) })), v: s.v.slice(), paper: ks.length });
    if (!quiet) sim.events.push({ t: s.t, what: why + ': ' + lost.length + ' sticks and ' + ks.length + ' paper panels lost' });
    if (keep < 0 || !L.skins.length) { sim.done = { kind: 'broken', t: s.t, x: s.p[0], y: s.p[1], speed: len(s.v), text: 'The plane broke apart.' }; return; }
    rebuildLater(sim, 'break', L);
  }
  function paperBreak(sim, j, quiet) { // one paper square goes dead in the plane as it stands (a bird's nibble): no rebuild
    const P = sim.P;
    if (!P.deadSkin || P.deadSkin[j]) return false;
    P.deadSkin[j] = 1; refill(P, [j]); massTake(P, 'skin', j, -1); massApply(P); P.deadGen++;
    const Sp = sim.spider && sim.spider.pend, id = P.build.skins[j].id;
    if (Sp) Sp.skins = Sp.skins.filter((k) => k.id !== id);
    sim.breaks.push({ t: sim.state.t, w: sim.clock, what: 'paper', micro: true, quiet: !!quiet, P: P, ids: [], skins: [j], sticks: [], v: sim.state.v.slice(), paper: 1 });
    return true;
  }
  function setBlades(sim, key, lost) { // a prop loses a blade, or the spider fits a spare: in the plane as it stands, as a blade changes nothing in the frame (build 86)
    const P = sim.P, pp = P.props.find((p) => p.key === key);
    if (!pp) return false;
    pp.blades = lost ? 1 : (P.build.blades || 2);
    const fix = (B) => { const lb = (B.lostBlades || []).filter((k) => k !== key); if (lost) lb.push(key); return Object.assign({}, B, { lostBlades: lb }); };
    P.build = fix(P.build); P.deadGen++;
    if (sim.spider && sim.spider.pend) sim.spider.pend = fix(sim.spider.pend);
    return true;
  }
  /* The rebuild: one at a time. A break while one runs goes dead in the plane as it stands, and carries over to the new plane when
     it swaps in (see swapPlane). B2: the build to rebuild (the live build, or the spider's mended one). */
  function rebuildLater(sim, kind, B2) {
    if (hasJob(sim, 'rebuild')) return;
    const from = sim.P, B = Object.assign({}, B2, { sticks: B2.sticks.slice(), skins: B2.skins.slice() });
    dropJobs(sim, ['trim', 'modes']); // they were for the plane this one replaces
    addJob(sim, 'rebuild', (function* () { const P2 = yield* planeGen(B, { from: from }); if (!P2.err) { keepProps(sim, from, P2); yield* cutsGen(P2); if (sim.flex && sim.P === from && from.frame && P2.frame) P2.carry = yield* carryGen(sim.flex.m, from, P2, foldsOut(sim)); } return P2; })(), (P2) => {
      if (!P2) return;
      const s = sim.state;
      if (P2.err) { if (kind === 'break') sim.done = { kind: 'broken', t: s.t, x: s.p[0], y: s.p[1], speed: len(s.v), text: 'The plane broke apart.' }; return; }
      swapPlane(sim, P2, kind);
    }, kind);
  }
  function mendRebuild(sim) { // the spider's batch of repairs: the plane is rebuilt with them by a job; while a rebuild runs, the batch waits (build 88: a part built in where it hangs was dropped)
    const S = sim.spider;
    if (!S || !S.pend || hasJob(sim, 'rebuild')) return;
    const B2 = S.pend; S.pend = null; S.lastRb = sim.state.t;
    rebuildLater(sim, 'mend', B2);
  }
  function swapPlane(sim, P2, kind) { // the rebuilt plane takes over in the same place, speed and spin, tabs as they were set
    const P = sim.P; // it shares the airframe's origin (build 91), so nothing moves: its own mass sums, worked out from scratch, agree with the ones the breaks and mends kept
    const since = new Set(), paperSince = []; // what broke in the plane as it stood while the job ran
    if (P.dead) { P.build.sticks.forEach((x, i) => { if (P.dead[i] && P2.stickIndex.has(x.id)) since.add(x.id); }); P.build.skins.forEach((k, j) => { if (P.deadSkin[j] && P2.skinIndex.has(k.id)) paperSince.push(k.id); }); }
    const blades = new Map(P.props.map((p) => [p.key, p.blades])); // and the props' blades as they now are
    for (const pp of P2.props) if (blades.has(pp.key)) pp.blades = blades.get(pp.key);
    P2.build = Object.assign({}, P2.build, { lostBlades: (P.build.lostBlades || []).slice() });
    const old = sim.tabs, decks = P.decks ? P.decks.length : 0;
    keepProps(sim, P, P2); if (sim.motors) { const was = new Map(P.props.map((p, i) => [p.key, sim.motors[i]])); sim.motors = P2.props.map((p) => was.get(p.key) || newMotor(0)); }
    sim.P = P2; sim.tabs = makeTabs(P2, null);
    for (const id in sim.tabs) if (old[id]) for (const k of ['persist', 'cmd', 'target', 'walk', 'angle', 'rate']) if (old[id][k] !== undefined) sim.tabs[id][k] = old[id][k];
    if (kind === 'mend') { const have = new Set(P2.build.sticks.map((x) => x.id)); sim.folds = sim.folds.filter((f) => !f.cut.every((id) => have.has(id))); setFlyable(sim); } // a part whose broken sticks are back is whole
    if (sim.flex) { // the frame bends on in the shapes it had, carried to the new plane's joints (build 94: before, it flew stiff until a job worked out new ones)
      const out = foldsOut(sim), c = P2.carry && P2.carry.from === sim.flex.m && sameOut(P2.carry.out, out) ? P2.carry : P2.frame ? drain(carryGen(sim.flex.m, P, P2, out)) : null;
      carryTo(sim, P, P2, c);
    }
    P2.carry = null;
    if (sim.ham && (!P2.decks || P2.decks.length !== decks)) sim.ham = P2.decks && P2.decks.length >= 1 ? newHamster(P2) : null;
    sim.swaps = (sim.swaps || 0) + 1;
    if (since.size) removeSticks(sim, P2.build.sticks.filter((x) => since.has(x.id)), 'a break while the plane was rebuilt', true);
    for (const id of paperSince) { const j = sim.P.skinIndex.get(id); if (j !== undefined) paperBreak(sim, j, true); }
    if (sim.done || hasJob(sim, 'rebuild')) return; // a carried break rebuilds it again: the trim waits for that plane
    const P3 = sim.P, oldTrim = sim.trim;
    addJob(sim, 'trim', (function* () { return (yield* warmTrimGen(P3, oldTrim)) || (yield* findTrimGen(P3)); })(), (tr) => { if (tr && samePlane(sim.P, P3)) retrim(sim, tr); });
    ownShapes(sim); // then its own shapes take over
  }
  function retrim(sim, tr) { // the plane as it now stands takes a new trim: each tab keeps its bend and walks to the new trim while released, held ones stay in the pilot's hands (build 93: before, released tabs jumped there)
    const P = sim.P, old = sim.tabs, zones = new Set(sim.folds.map((f) => f.zone));
    sim.trimOK = !!(tr.ok && tr.stable); setFlyable(sim);
    sim.tabs = makeTabs(P, tr.ok ? tr : null);
    for (const id in sim.tabs) { const o = old[id], t = sim.tabs[id]; if (o) { t.persist = o.persist; if (o.walk !== undefined) t.walk = o.walk; } if (tr.ok && tr.tabTarget[id] !== undefined && !zones.has(id)) t.walk = tr.tabTarget[id]; if (o && o.cmd !== null && o.cmd !== undefined) t.cmd = o.cmd; for (const k of ['angle', 'rate']) if (o && o[k] !== undefined) t[k] = o[k]; } // a loose part's zone stays with the loose-part trim
    if (tr.ok) { sim.trim = tr; sim.live = null; }
  }
  function flexLater(sim) { // the frame bends again: when no loose part hangs from it and its shapes are worked out (a job works them out)
    if (!sim.flexWant || sim.flex || sim.folds.length || hasJob(sim, 'rebuild') || hasJob(sim, 'trim')) return; // (build 94: only a frame with no shapes to carry stops; it starts again here)
    const P = sim.P, F = P.frame;
    if (!F) { sim.flexWant = false; return; }
    if (F.modal === undefined) { if (!hasJob(sim, 'modes')) addJob(sim, 'modes', frameModesGen(P), null); return; }
    sim.flexWant = false;
    try { sim.flex = flexState(P); if (!sim.flex || !sim.flex.m || sim.flex.m.w.some((w) => !isFinite(w))) sim.flex = null; } catch (e) { sim.flex = null; }
    if (sim.flex) sim.flex.settle = true;
  }
  const PICKUP = { stick: { key: 'sticks', name: 'a matchstick' }, band: { key: 'bands', name: 'a rubber band' }, blade: { key: 'blades', name: 'a prop blade' }, wind: { key: 'winds', name: 'an extra winding' } };
  /* The torque trim's gain: the opposite tab bend (rad) per N m of band torque that balances the twist in roll,
     from the roll the tabs give at the glide trim. 0 when the plane has no pair of tabs. */
  function liveDerivs(P, vb, w, wind, defl, t) { // N m each control turns the plane by, per rad, as it flies now: its speed, rates, air and bends (Tony, build 78: every trim works from these, so none needs tuning as the plane changes)
    const h = 0.02, base = aeroAtC(P, aero(P.model, vb, w, wind, defl)), dM = {}; // about the balance point (build 91)
    for (const id of ['trimL', 'trimR', 'elev', 'rudder']) if (P.controls[id]) { const d2 = Object.assign({}, defl); d2[id] = (d2[id] || 0) + h; const m = aeroAtC(P, aero(P.model, vb, w, wind, d2)); dM[id] = [(m[0] - base[0]) / h, (m[1] - base[1]) / h, (m[2] - base[2]) / h]; }
    return { t: t, dM: dM };
  }



  // bands chain end to end in the motor: each band adds its own turns at one band's torque, so the reserve grows with the bands
  // and the twist on the frame does not
  // a motor is strands side by side, each a chain of bands: a longer strand takes more turns, a thicker motor fewer (turns ~ length / sqrt(strands))
  const motorStrands = (P) => Math.max(1, Math.min(P.motor.bands, P.motor.strands || 1));
  const motorMaxTurns = (P) => { const s = motorStrands(P); return Math.round(PHYS.motor.turns * (1 + PHYS.motor.windStep * (P.motor.winds || 0)) * (P.motor.bands / s) / Math.sqrt(s)); };
  function matchedPull(P, V) { // N: what a matched prop pulls at its full speed, at forward speed V
    const pr = PHYS.motor.prop, J = (2 - Math.SQRT2) * pr.J0, D = matchedPropD(P, V), n = V / (J * D);
    return pr.CT0 * (1 - J / pr.J0) * PHYS.air.rho * n * n * Math.pow(D, 4);
  }
  function motorFor(bands, winds, m, V, ld, props) { // the motor a plane carries: as many strands as it needs to pull liftOff times the glide's drag at full power, and to hold level flight by oneDown on every prop but one (that one is idle, being wound) at half charge, where the governor still reaches full speed (Tony, build 82); as far as its bands go
    const D = m * PHYS.g / Math.max(ld, 1), need = Math.max(PHYS.motor.liftOff * D / Math.max(1, props), props > 1 ? PHYS.motor.oneDown * D / (props - 1) : 0), one = matchedPull({ motor: { bands: 1, winds: winds, strands: 1 } }, V);
    const strands = Math.max(1, Math.ceil(need / Math.max(one, 1e-9) - 1e-9));
    return { bands: bands, winds: winds, strands: Math.min(bands, strands), wants: strands };
  }
  /* The bands a prop needs for flight that lasts (Tony, build 82: enough to fly on from half charge, the worst of the hamster's cycle):
     the strands the motor pulls with, or more, so the hamster's winding (his share of a full motor each second, the motor's whole store
     at the snap mark) outpaces the power level flight takes, by PHYS.hamster.keepUp. */
  function bandsNeeded(m, V, ld, winds, strands) {
    const pr = PHYS.motor.prop, x = 2 - Math.SQRT2, eta = pr.CT0 * (1 - x) * x * pr.J0 / (2 * Math.PI * pr.CQ0 * (1 - (1 - pr.CQz) * x * x)); // the matched prop's efficiency at its design point
    const Pw = m * PHYS.g / Math.max(ld, 1) * V / eta, one = { motor: { bands: 1, winds: winds || 0, strands: 1 } }, E1 = motorEnergy(one, PHYS.motor.snapFrom * motorMaxTurns(one));
    return Math.max(strands, Math.ceil(PHYS.hamster.keepUp * Pw / (PHYS.hamster.rate * E1)));
  }
  const motorQ1 = (P) => P.motor.bands * PHYS.motor.energy * PHYS.motor.bandMass * (1 + PHYS.motor.windStep * (P.motor.winds || 0)) / (1.5 * Math.PI * motorMaxTurns(P));
  function motorTorque(P, turns) { // N m: rises with the turns, steeply near full winds, as twisted rubber does
    const x = clamp(turns / motorMaxTurns(P), 0, 1.2);
    return motorQ1(P) * x * (1 + 1.5 * Math.pow(x, 4));
  }
  function motorEnergy(P, turns) { // J stored at these turns: 2 pi times the torque summed over the turns
    const x = clamp(turns / motorMaxTurns(P), 0, 1.2);
    return 2 * Math.PI * motorMaxTurns(P) * motorQ1(P) * (x * x / 2 + 1.5 * Math.pow(x, 6) / 6);
  }
  function propEstimates(sim, vb, windAt) { // each prop's pull as the motor step works it out: at a brake setting b, with its blades and its band's speed; what the levers ask; and what each could pull at full lever now
    const P = sim.P, ms = sim.motors, D = P.motor.D, pr = PHYS.motor.prop, nTop = P.motor.nMax;
    const est = ms.map((mo, i) => {
      const pp = P.props[i]; if (!pp || pp.dead) return null;
      const Vax = Math.max(0, vb[1] - (windAt ? windAt(pp.at)[1] : 0)), n0 = Vax / (pr.J0 * D), bl = pp.blades, c1 = pr.CT0 * PHYS.air.rho * Math.pow(D, 4) / 2; // c1: pull per blade per (rev/s)^2
      if (mo.off) return { mo: mo, x: pp.at[0] - P.c[0], T: -0.5 * PHYS.air.rho * Vax * Vax * pr.stopDrag * Math.max(1, bl) * D * D, can: false, full: 0 }; // a braked prop drags
      const nIdle = 0.5 * (n0 + Math.sqrt(n0 * n0 + 4 * PHYS.motor.idlePull * nTop * Math.max(0, nTop - n0))), nDir = mo.turns > 0 ? propSpeed(motorTorque(P, mo.turns) * 2 / bl, Vax, D) : 0;
      const pull = (b, blades, nBand) => { if (nTop <= n0 || nBand < nIdle) return 0; const n = Math.min(nIdle + (1 - b) * (nTop - nIdle), nBand); return n > n0 ? c1 * blades * (n * n - n * n0) : 0; };
      return { mo: mo, x: pp.at[0] - P.c[0], n0: n0, nIdle: nIdle, nDir: nDir, bl: bl, c: c1 * bl, pull: pull, T: pull(mo.brake, bl, nDir), can: mo.turns > 0, full: pull(0, bl, nDir) };
    });
    let ask = 0; for (const e of est) if (e && e.pull) ask += e.pull(e.mo.cmd !== undefined ? e.mo.cmd : e.mo.brake, P.motor.blades, Infinity); // the levers ask for what each prop that is on would pull at its lever, with a full band and every blade it was built with
    est.ask = ask; return est;
  }
  function trimCaps(sim, est) { // the throttle trim (Tony, builds 66 and 71): it holds the pull the levers ask for, opening the running props as a band weakens or another prop idles or runs empty, and it caps the side that pulls more so the uneven pull stays within what the rudder can hold (with assists off the rudder holds nothing)
    const Ymax = sim.assist && sim.live && sim.live.dM.rudder ? 0.35 * Math.abs(sim.live.dM.rudder[2]) : 0, ask = est.ask; // the yaw the rudder holds at its stop, as the plane flies now
    for (const e of est) if (e) { e.mo.nCap = Infinity; if (e.mo.cmd === undefined) e.mo.cmd = e.mo.brake; } // a lever sits where its brake is until a finger moves it
    // the hold: the levers ask for what each prop that is on would pull at its lever, with a full band and every blade it was built with
    const run = est.filter((e) => e && e.can && !e.mo.managed), have = (d) => est.reduce((a, e) => a + (e && e.pull ? e.pull(e.mo.managed ? 1 : (run.indexOf(e) >= 0 ? Math.max(0, e.mo.cmd - d) : e.mo.cmd), e.bl, e.nDir) : 0), 0);
    let d = 0; if (run.length && have(0) < ask) { if (have(1) <= ask) d = 1; else { let lo = 0, hi = 1; for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (have(m) < ask) lo = m; else hi = m; } d = hi; } } // the running props open together, as far as full
    for (const e of est) if (e) e.mo.hold = e.mo.off ? undefined : Math.max(0, e.mo.cmd - (run.indexOf(e) >= 0 ? d : 0)); // the brake follows this at a lever's own pace
    sim.hold = { ask: ask, open: d };
    let Y = 0; for (const e of est) if (e) Y += e.x * e.T;
    if (Math.abs(Y) <= Ymax) return;
    const sd = Y > 0 ? 1 : -1, Ys = est.reduce((a, e) => a + (e && e.can && e.x * sd > 0 ? e.x * e.T : 0), 0); if (Ys * sd <= 0) return;
    const f = clamp((sd * Ymax - (Y - Ys)) / Ys, 0, 1); // the stronger side's running props, cut until the rest is the rudder's to hold (at worst to idle, if a braked prop's drag alone is more than it can hold)
    for (const e of est) if (e && e.can && e.x * sd > 0) e.mo.nCap = Math.max(e.nIdle, 0.5 * (e.n0 + Math.sqrt(e.n0 * e.n0 + 4 * f * e.T / e.c))); // the governor speed that pulls that much
  }
  /* The autopilot (Tony, builds 71 and 73): it holds the height it was switched on at with the throttle alone. It sets the levers
     of every prop that is on to the pull that gives the climb it wants: the drag of level flight plus the plane's weight times
     that climb over the airspeed (power is drag times speed plus weight times climb). It learns the drag from the climb it
     gets, so it settles on the least throttle that holds the height. With the trim on, the trim spreads that pull over the
     props and holds it as bands weaken; the manager still picks which prop winds. */
  function setAutopilot(sim, on) {
    if (!on || !sim.motors || !sim.state) { sim.auto = null; return; }
    const mt = sim.P.m + riders(sim).reduce((u, c) => u + c.m, 0);
    sim.auto = { h: sim.state.p[2], drag: mt * PHYS.g / Math.max(1, sim.trim && sim.trim.ok ? sim.trim.ld : 4), tau: 5, tauI: 4, vmax: 0.6 };
  }
  function autopilotStep(sim, dt) {
    const A = sim.auto, est = sim.est; if (!A || !est) return;
    const s = sim.state, V = Math.max(1, len(s.v)), mt = sim.P.m + riders(sim).reduce((u, c) => u + c.m, 0), W = mt * PHYS.g;
    const want = clamp((A.h - s.p[2]) / A.tau, -A.vmax, A.vmax); // the climb it wants: back to its height in about tau seconds
    const on = est.filter((e) => e && e.pull); if (!on.length) return;
    const ask = (b) => on.reduce((a, e) => a + e.pull(b, sim.P.motor.blades, Infinity), 0), most = ask(0); // what the levers would ask at brake b (0 full, 1 idle)
    A.drag = clamp(A.drag + W / V * (want - s.v[2]) * dt / A.tauI, 0, most); // the drag it learns from the climb it gets, never more than the props can pull
    const T = A.drag + W * want / V;
    let b = 1; if (ask(0) <= T) b = 0; else if (ask(1) < T) { let lo = 0, hi = 1; for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (ask(m) > T) lo = m; else hi = m; } b = (lo + hi) / 2; }
    for (const e of on) e.mo.cmd = b; A.pull = T;
  }
  function manage(sim) { // the manager (Tony, builds 66, 76 and 82): it keeps the hamster winding, one prop at a time. A prop goes to idle to be wound when its charge falls to half; while the props' charges are even, the emptiest is topped up from three quarters, so they fall out of step (an alternating cascade) and never reach half together. When the levers ask for full power, every prop runs (a dodge or a loop wants them all)
    const P = sim.P, ms = sim.motors, Ef = motorEnergy(P, PHYS.motor.snapFrom * motorMaxTurns(P)), charge = (mo) => motorEnergy(P, mo.turns) / Ef, cur = ms.find((mo) => mo.managed), H = PHYS.hamster;
    const full = ms.every((mo) => mo.off || (mo.cmd !== undefined ? mo.cmd : mo.brake) <= 0.05);
    if (cur) { if (cur.off || full || charge(cur) >= 0.98) { cur.managed = false; sim.events.push({ t: sim.state.t, what: 'the manager gives a prop back to its lever, ' + (charge(cur) >= 0.98 ? 'wound' : full ? 'for full power, at ' + Math.round(100 * charge(cur)) + '%' : 'switched off') }); } return; }
    if (full) return;
    const run = ms.filter((mo) => !mo.off), cs = run.map(charge), even = cs.length > 0 && Math.max(...cs) - Math.min(...cs) < H.even;
    const low = run.filter((mo) => charge(mo) < (even ? H.topUp : H.windAt)).sort((a, b) => charge(a) - charge(b))[0];
    if (low) { low.managed = true; sim.events.push({ t: sim.state.t, what: 'the manager idles a prop to be wound, at ' + Math.round(100 * charge(low)) + '%' + (even ? ' (the props were even)' : '') }); }
  }


  function propDrag(n, V, D) { // N m that a two-blade prop takes to turn at n rev/s, at forward speed V
    const pr = PHYS.motor.prop, J = V / Math.max(n * D, 1e-9);
    return pr.CQ0 * Math.max(0.05, 1 - (1 - pr.CQz) * (J / pr.J0) * (J / pr.J0)) * PHYS.air.rho * n * n * Math.pow(D, 5);
  }
  function propSpeed(Q, V, D) { // rev/s where the prop's drag torque meets the motor's torque at forward speed V
    const f = (n) => propDrag(n, V, D) - Q;
    let lo = 0, hi = 2000;
    if (f(hi) < 0) return hi;
    for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (f(mid) > 0) hi = mid; else lo = mid; }
    return (lo + hi) / 2;
  }
  /* The matchstick plane starts at rest on the strip (Tony, build 82): on its wheels and pins, its props held, at the strip's start so the
     whole strip lies ahead. Its pitch is the one at which its wheels and its tail pin touch together. */
  function startOnRunway(sim) {
    const P = sim.P, C = sim.course, rw = C.runway || { y: 0, length: 25 }, y0 = rw.y - rw.length / 2 + 2, g = P.gear || [];
    const wh = g.filter((q) => q.kind === 'wheel'), pin = g.filter((q) => q.kind === 'pin'), fw = wh.length ? wh : g, bk = pin.length ? pin : g;
    const avg = (L, k) => L.reduce((u, q) => u + q.r[k], 0) / Math.max(1, L.length), th = fw.length && bk.length ? Math.atan2(avg(bk, 2) - avg(fw, 2), avg(fw, 1) - avg(bk, 1)) : 0;
    const q = [Math.cos(th / 2), Math.sin(th / 2), 0, 0], R = qToM(q), low = g.reduce((u, q2) => Math.min(u, mv(R, q2.r)[2]), 0);
    sim.state = { p: [0, y0, C.h(0, y0) - low + 0.003], v: [0, 0, 0], q: q, w: [0, 0, 0], t: 0 };
    sim.launch = { V: 0, runway: true };
    sim.events.push({ t: 0, what: 'on the strip with ' + Math.round(sim.motors ? sim.motors[0].turns : 0) + ' turns on each band, the props held' });
  }
  /* The matchstick plane leaves the runway's end over the canyon, in its glide attitude, with a push (the tests' start in the air). */
  function launchFromEdge(sim, speed) {
    const tr = sim.trim, R = bodyToWorld(tr.alpha, tr.beta, tr.phi, tr.gamma, 0), dir = [0, Math.cos(tr.gamma), Math.sin(tr.gamma)];
    sim.state = { p: [0, 0.5, sim.course.h(0, -0.5) + 1], v: mul(dir, speed), q: mToQ(R), w: [0, 0, 0], t: 0 };
    sim.launch = { V: speed, edge: true };
    sim.events.push({ t: 0, what: 'off the canyon edge at ' + speed.toFixed(2) + ' m/s with ' + Math.round(sim.motors ? sim.motors[0].turns : 0) + ' turns on each band' });
  }
  /* A sample glider: a keel of six sticks, a two-panel wing with dihedral, a tailplane and a fin. 27 matchsticks. */

  /* ======================= FLIGHT TEST SUITE ======================= */
  /* A big sample: twin hulls with a band and a prop each, a 576 mm wing two cells deep whose outer panels tip up, a
     tailplane between the hulls, and a fin on each hull. Mirror pairs are linked, as the build view makes them. */
  function flatPlate(span, chord) {
    const n = [0, 0, 1], e1 = [0, 1, 0], e2 = cross(n, e1);
    const poly = [[-chord / 2, -span / 2], [chord / 2, -span / 2], [chord / 2, span / 2], [-chord / 2, span / 2]];
    return { name: 'plate', n: n, e1: e1, e2: e2, c0: [0, 0, 0], polys: [poly], control: null, area: span * chord };
  }
  function liftSlope(span, chord) {
    const model = buildModel([flatPlate(span, chord)]), V = 5, a = 0.5 * D2R;
    const r = aero(model, [0, V * Math.cos(a), -V * Math.sin(a)], [0, 0, 0], [0, 0, 0], null);
    const lift = r.F[2] * Math.cos(a) + r.F[1] * Math.sin(a);
    return lift / (0.5 * PHYS.air.rho * V * V * span * chord) / a;
  }
  function runTests(opts) {
    opts = opts || {};
    const out = [], T0 = Date.now(), push = (name, pass, detail) => { out.push({ name: name, pass: !!pass, detail: detail }); if (typeof process !== 'undefined' && process.env && process.env.FBF_TRACE) console.log(((Date.now() - T0) / 1000).toFixed(1) + ' s ' + (pass ? 'PASS ' : 'FAIL ') + name + ' :: ' + detail); };
    // 1. lattice against lifting-surface theory (Helmbold) for flat plates
    const helm = (ar) => 2 * Math.PI * ar / (2 + Math.sqrt(ar * ar + 4));
    const s1 = liftSlope(0.15, 0.15), s6 = liftSlope(0.6, 0.1);
    push('Lattice lift slope matches lifting-surface theory', Math.abs(s1 / helm(1) - 1) < 0.1 && Math.abs(s6 / helm(6) - 1) < 0.1,
      'aspect 1: ' + s1.toFixed(3) + ' per rad (theory ' + helm(1).toFixed(3) + '), aspect 6: ' + s6.toFixed(3) + ' (theory ' + helm(6).toFixed(3) + ')');
    // 2. the dart trims
    const P = planeFromList(FBF.buildDart());
    if (P.err) { push('Dart builds', false, P.err); return { results: out }; }
    const tr = findTrim(P);
    push('Dart trims for its best stable glide', tr.ok && tr.stable && tr.residual < 1e-7, tr.ok ? 'static margin ' + (tr.sm * 100).toFixed(1) + '%' + (tr.stable ? '' : ' (NO STABLE GLIDE)') + ', glide ratio ' + tr.ld.toFixed(2) + ' at ' + (tr.alpha / D2R).toFixed(2) + ' deg attack, ' + tr.V.toFixed(2) + ' m/s, sink ' + tr.sink.toFixed(2) + ' m/s. Tab targets L ' + tr.tabTarget.trimL.toFixed(2) + ', R ' + tr.tabTarget.trimR.toFixed(2) + ' deg (folded ' + P.controls.trimL.fold + ')' : tr.err);
    if (!tr.ok) return { results: out, P: P };
    push('Dart trim is symmetric', Math.abs(tr.beta) < 1e-6 && Math.abs(tr.phi) < 1e-6 && Math.abs(tr.tabTarget.trimL - tr.tabTarget.trimR) < 1e-4, 'sideslip ' + (tr.beta / D2R).toExponential(1) + ' deg, bank ' + (tr.phi / D2R).toExponential(1) + ' deg');
    const dt = 1 / PHYS.rate;
    // 3. a notch launch at the trimmed tabs starts with almost no rotation (spec D acceptance)
    const free = (setup) => {
      const sim = createSim(P, tr, null, { tmax: 400 });
      for (const id in sim.tabs) sim.tabs[id].persist = sim.tabs[id].target;
      launch(sim, notchDraw(tr.V, P.m), 0, 0, 0);
      sim.state.p[2] = 1000;
      if (setup) setup(sim);
      return sim;
    };
    let sim = free(), wmax = 0;
    for (let i = 0; i < PHYS.rate; i++) { step(sim, dt); wmax = Math.max(wmax, len(sim.state.w)); }
    push('A notch launch at trim starts without rotation', wmax < 0.05, 'largest rate in the first second ' + wmax.toFixed(4) + ' rad/s');
    // 4. steady glide matches the trim prediction
    for (let i = 0; i < 9 * PHYS.rate; i++) step(sim, dt);
    const d1 = flightData(sim);
    push('The free glide matches the trim solution', Math.abs(d1.V / tr.V - 1) < 0.02 && Math.abs(Math.atan2(-sim.state.v[2], Math.hypot(sim.state.v[0], sim.state.v[1])) + tr.gamma) < 0.01,
      'after 10 s: ' + d1.V.toFixed(3) + ' m/s (trim ' + tr.V.toFixed(3) + '), attack ' + (d1.alpha / D2R).toFixed(2) + ' deg, glide ratio ' + (Math.hypot(sim.state.v[0], sim.state.v[1]) / -sim.state.v[2]).toFixed(2));
    // 4b. the dart as folded, tabs at their fold angle, settles into its glide (no deep stall, no dive)
    sim = createSim(P, tr, null, {}); launch(sim, notchDraw(tr.V, P.m), 0, 0, 0); sim.state.p[2] = 1000;
    for (let i = 0; i < 15 * PHYS.rate; i++) step(sim, dt);
    const dF = flightData(sim);
    push('The dart as folded settles into a steady glide', Math.abs(dF.q) < 0.05 && dF.V > 0.8 * tr.V && dF.V < 1.25 * tr.V, 'after 15 s with the tabs at ' + P.controls.trimL.fold + ' deg: ' + dF.V.toFixed(2) + ' m/s, pitch rate ' + dF.q.toFixed(3) + ' rad/s');
    // 5. pitch disturbance
    sim = free((s) => { s.state.w = [1, 0, 0]; });
    for (let i = 0; i < 6 * PHYS.rate; i++) step(sim, dt);
    let d = flightData(sim);
    push('A pitch kick of 1 rad/s settles within 6 s', Math.abs(d.q) < 0.05 && Math.abs(d.alpha - tr.alpha) < 1.5 * D2R, 'pitch rate ' + d.q.toFixed(3) + ' rad/s, attack ' + (d.alpha / D2R).toFixed(2) + ' deg');
    // 6. roll disturbance: the roll mode damps; the slow spiral is reported
    sim = free((s) => { s.state.w = [0, 2, 0]; });
    let pAt1 = 0;
    for (let i = 0; i < 8 * PHYS.rate; i++) { step(sim, dt); if (i === PHYS.rate) pAt1 = Math.abs(sim.state.w[1]); }
    d = flightData(sim);
    push('A roll kick of 2 rad/s damps within 1 s', pAt1 < 0.2, 'roll rate after 1 s ' + pAt1.toFixed(3) + ' rad/s. After 8 s: bank ' + (d.bank / D2R).toFixed(1) + ' deg, heading ' + (d.heading / D2R).toFixed(1) + ' deg');
    // 7. steering with the left tab, both ways
    const steer = (deg) => {
      const s = free(); holdTab(s.tabs.trimL, s.tabs.trimL.persist + deg);
      let h0 = flightData(s).heading, turned = 0;
      for (let i = 0; i < 4 * PHYS.rate; i++) { step(s, dt); const h1 = flightData(s).heading; let dh = h1 - h0; while (dh > Math.PI) dh -= 2 * Math.PI; while (dh < -Math.PI) dh += 2 * Math.PI; turned += dh; h0 = h1; }
      s.turned = turned; return s;
    };
    const sUp = steer(5), sDown = steer(-5), hUp = sUp.turned, hDown = sDown.turned;
    push('The left tab steers: up turns left, down turns right', hUp > 10 * D2R && hDown < -10 * D2R, 'after 4 s at 5 deg: up ' + (hUp / D2R).toFixed(0) + ' deg, down ' + (hDown / D2R).toFixed(0) + ' deg (positive is left)');
    releaseTab(sUp.tabs.trimL);
    push('A steering bend past the trim springs back', Math.abs(sUp.tabs.trimL.persist - tr.tabTarget.trimL) < 1e-9, 'left tab rests at ' + sUp.tabs.trimL.persist.toFixed(2) + ' deg, the trim target');
    // 7b. the rudder: the tail bent right turns the plane right, and springs back
    {
      const s = free(); holdTab(s.tabs.rudder, 3);
      let h0 = flightData(s).heading, turned = 0;
      for (let i = 0; i < 3 * PHYS.rate; i++) { step(s, dt); const h1 = flightData(s).heading; let dh = h1 - h0; while (dh > Math.PI) dh -= 2 * Math.PI; while (dh < -Math.PI) dh += 2 * Math.PI; turned += dh; h0 = h1; }
      releaseTab(s.tabs.rudder);
      push('The rudder steers: the tail bent right turns the plane right', turned < -10 * D2R && s.tabs.rudder.persist === 0, 'after 3 s at 3 deg: ' + (turned / D2R).toFixed(0) + ' deg (negative is right). The tail springs back to ' + s.tabs.rudder.persist + ' deg');
    }
    // 7c. the valley air: a gentle headwind in the trees; above them a stronger, fickle wind with a gust now and then
    {
      let ws = 99; const wr = () => { ws = (ws * 1103515245 + 12345) % 2147483648; return ws / 2147483648; };
      const vl0 = makeCourse(tr, 1), stat = (agl) => { let n = 0, sy = 0, vv = 0, vals = [];
        for (let i = 0; i < 400; i++) { const x = (wr() - 0.5) * 20, y = wr() * 120, t = wr() * 60, w = vl0.wind([x, y, vl0.h(x, y) + agl], t); vals.push(w); sy += w[1]; n++; }
        const my = sy / n; for (const w of vals) vv += w[0] * w[0] + (w[1] - my) * (w[1] - my) + w[2] * w[2];
        let pk = 0, busy = 0; for (const w of vals) { const d = Math.hypot(w[0], w[1] - my, w[2]); pk = Math.max(pk, d); if (d > 0.8) busy++; }
        return { mean: -my, gust: Math.sqrt(vv / n), peak: pk, busy: busy / n }; };
      const lo = stat(5), gusty = (agl) => { let busy = 0, pk = 0, sp = 0, n = 0; // a gust is the wind at a point less the wind at that moment along 56 m of valley, which a gust cannot fill
        for (let i = 0; i < 200; i++) { const x = (wr() - 0.5) * 20, y = 30 + wr() * 120, t = wr() * 60, nine = []; for (let j = -4; j <= 4; j++) nine.push(vl0.wind([x, y + 7 * j, vl0.h(x, y + 7 * j) + agl], t));
          const med = [0, 1, 2].map((c) => nine.map((w) => w[c]).sort((a, b) => a - b)[4]), w = nine[4], d = Math.hypot(w[0] - med[0], w[1] - med[1], w[2] - med[2]); pk = Math.max(pk, d); if (d > 0.8) busy++; sp += Math.hypot(med[0], med[1]); n++; }
        return { busy: busy / n, peak: pk, speed: sp / n }; }, hi = gusty(25);
      push('Inside the trees the wind is gentle and from the goal; above them it is stronger, with a gust now and then', lo.gust < 0.3 && lo.mean > 0 && hi.peak > 1.2 && hi.busy < 0.4 && hi.speed > lo.mean,
        'at 5 m: ' + lo.mean.toFixed(2) + ' m/s from the goal, gusts ' + lo.gust.toFixed(2) + ' m/s. At 25 m: ' + hi.speed.toFixed(2) + ' m/s, gusts peaking at ' + hi.peak.toFixed(2) + ' m/s, in a gust ' + (hi.busy * 100).toFixed(0) + '% of the time');
    }
    // 8. energy only drains in still air
    sim = free((s) => { s.state.w = [0.5, 1, 0.3]; });
    let e0 = energy(sim), rise = 0;
    for (let i = 0; i < 10 * PHYS.rate; i++) { step(sim, dt); const e = energy(sim); rise = Math.max(rise, e - e0); e0 = e; }
    push('Energy never rises in still air', rise < 1e-5, 'largest rise in one step ' + rise.toExponential(2) + ' J');
    // 9. the flick-to-fold rule
    const t = { persist: 12, geom: 12, cmd: null, target: 16 };
    holdTab(t, 14); releaseTab(t); const a1 = t.persist;
    holdTab(t, 20); releaseTab(t); const a2 = t.persist;
    holdTab(t, 10); releaseTab(t); const a3 = t.persist;
    push('Flick to fold keeps bends toward the trim only', a1 === 14 && a2 === 16 && a3 === 16, 'toward trim: ' + a1 + ', past trim: ' + a2 + ', away from trim: ' + a3 + ' deg');
    // 10. the course: a trimmed dart glides on, bounces keep it going, a stop ends the run, trees and pickups work
    const notch = notchDraw(tr.V, P.m), onCourse = (o, runOpts) => { const c = makeCourse(tr, 1, o), sm = createSim(P, tr, c, runOpts || {}); for (const id in sm.tabs) sm.tabs[id].persist = sm.tabs[id].target; return sm; };
    sim = onCourse({ trees: false, pickups: false, bends: false, thermals: false }, { tmax: 20 });
    launch(sim, notch, 0, 0, 0);
    let aglMin = Infinity;
    while (!sim.done) { step(sim, dt); if (sim.state.t > 2) aglMin = Math.min(aglMin, flightData(sim).agl); }
    push('A trimmed dart climbs away from the floor over a steep run', sim.done.kind === 'time' && flightData(sim).agl > 3, 'after ' + sim.done.t.toFixed(0) + ' s: ' + sim.done.text + ' Height ' + flightData(sim).agl.toFixed(1) + ' m (lowest ' + aglMin.toFixed(1) + ' m), ' + sim.bounces + ' bounces. Mean floor slope ' + (sim.course.slope * 100).toFixed(1) + '%');
    sim = onCourse({ trees: false, pickups: false, thermals: false }, { tmax: 20 });
    launch(sim, notch, 0, 0, -0.35);
    let vIn = 0, vOut = 0, tHit = 0, upAfter = false;
    while (!sim.done) { const v0 = len(sim.state.v), b0 = sim.bounces; step(sim, dt); if (sim.bounces > b0 && !tHit) { vIn = v0; vOut = len(sim.state.v); tHit = sim.state.t; } if (tHit && sim.state.t - tHit < 0.4 && sim.state.v[2] > 0) upAfter = true; }
    push('A bounce costs speed and the plane flies on', tHit > 0 && vOut < vIn && sim.done.t > tHit + 0.5,
      'first bounce at ' + tHit.toFixed(2) + ' s: ' + vIn.toFixed(2) + ' m/s in, ' + vOut.toFixed(2) + ' m/s out' + (upAfter ? ', thrown up' : '') + '. Then ' + sim.done.text + ' at ' + sim.done.t.toFixed(1) + ' s');
    sim = onCourse({ trees: false, pickups: false, thermals: false }, { tmax: 5 });
    launch(sim, notch, 0, 0, 0);
    sim.state.p = [0, 20, sim.course.h(0, 20) + 0.15]; sim.state.v = [0, 0, 0]; sim.state.w = [0, 0, 0];
    while (!sim.done) step(sim, dt);
    push('A plane at rest on the slope ends the run', sim.done.kind === 'stopped' && sim.done.t < 2, sim.done.text + ' after ' + sim.done.t.toFixed(2) + ' s');
    sim = onCourse({ trees: [{ x: 0, y: 9, H: 12, r: 0.25, segs: [{ a: [0, 9, -10], b: [0, 9, 12], r: 0.25, trunk: true }], blobs: [] }], pickups: false }, { tmax: 8 });
    launch(sim, notch, 0, 0, 0);
    while (!sim.done && !sim.lastHit) step(sim, dt);
    const vyHit = sim.state.v[1], hit1 = sim.lastHit;
    while (!sim.done) step(sim, dt);
    push('A tree trunk in the way stops the plane', !!hit1 && hit1.kind === 'tree' && vyHit < 0.3 * tr.V,
      (hit1 ? 'first contact: ' + hit1.kind + ' at ' + hit1.t.toFixed(2) + ' s, ' + hit1.speed.toFixed(2) + ' m/s; forward speed after ' + vyHit.toFixed(2) + ' m/s' : 'no hit') + '. Then ' + sim.done.text);
    const dry = onCourse({ trees: false, pickups: false, thermals: false }, { tmax: 4 }); launch(dry, notch, 0, 0, 0);
    const marks = [];
    for (let k = 1; !dry.done; k++) { step(dry, dt); if (k % PHYS.rate === 0) marks.push(dry.state.p.slice()); }
    sim = onCourse({ trees: false, pickups: marks.map((p, i) => ({ id: i, kind: i % 2 ? 'band' : 'stick', p: add(p, [0.1, 0, 0.1]) })) }, { tmax: 4 });
    launch(sim, notch, 0, 0, 0);
    while (!sim.done) step(sim, dt);
    push('Pickups on the flight path are collected', sim.found.sticks + sim.found.bands === marks.length && marks.length >= 3, sim.found.sticks + ' matchsticks and ' + sim.found.bands + ' bands of ' + marks.length);
    sim = onCourse({ trees: false, pickups: false, thermals: false }, { tmax: 40 });
    launch(sim, notch, 0, 0, 0);
    { const c = sim.course, G0 = c.runwaysIn(0, 1e5)[0], y = G0.y - 6; sim.state.p = [c.center(y), y, c.h(c.center(y), y) + 2.2]; } // a dart coming in low over the slope just short of the first garage
    while (!sim.done) step(sim, dt);
    push('A dart that comes down on a garage\'s strip ends the run there', sim.done.kind === 'runway' && sim.done.onStrip,
      sim.done.text + ' at ' + sim.done.t.toFixed(1) + ' s, ' + (sim.done.y - sim.done.runway.y).toFixed(1) + ' m along the first garage\'s strip, ' + (sim.done.x - sim.done.runway.x).toFixed(1) + ' m off its line');
    { // the paper valley's garages: a flat strip, a cliff below it, and the same slope beyond
      const c = sim.course, G = PHYS.course.garage, L = PHYS.course.runway.length, at = (y) => c.h(c.center(y), y), slopeOf = (y0, y1) => (at(y0) - at(y1)) / (y1 - y0);
      const flat = Math.abs(at(G.first) - at(G.first + L)), drop = at(G.first + L) - at(G.first + 2 * L), before = slopeOf(G.first - 400, G.first - 20), after = slopeOf(G.first + 2 * L + 20, G.first + 2 * L + 400), second = c.runwaysIn(G.first + L + 1, 1e5)[0];
      push('The paper valley has its first garage at ' + G.first + ' m: a flat strip, a cliff, the same slope below, and the next garage ' + G.every + ' m on', flat < 0.05 && drop > G.drop && Math.abs(after - before) < 0.02 && second && Math.abs(second.y - G.first - G.every) < 1e-6,
        'the strip falls ' + flat.toFixed(3) + ' m over ' + L + ' m; the cliff drops ' + drop.toFixed(1) + ' m; the floor falls ' + (before * 100).toFixed(1) + '% above and ' + (after * 100).toFixed(1) + '% below; the next strip at ' + (second ? second.y.toFixed(0) : 'none') + ' m');
    }
    { // the river valley is stairs: long flats, and a garage with a cliff every 5400 m (Tony, build 64)
      const c = makeCourse(tr, 3, { kind: 'river', span: 0.7, trees: false, pickups: false, thermals: false }), G = PHYS.course.garage, L = PHYS.course.runway.length, at = (y) => c.h(c.center(y), y);
      const flats = [60, 1500, 3000, 5000].map(at), spread = Math.max(...flats) - Math.min(...flats), cliff = at(G.every + L) - at(G.every + 2 * L), strips = c.runwaysIn(-100, 2 * G.every + 100).map((R) => R.y);
      push('The river valley is stairs: flat from its canyon wall to a garage every ' + G.every + ' m, and a cliff after each strip', spread < 1.5 && cliff > 0.9 * G.drop && strips.length === 3 && strips[1] === G.every && strips[2] === 2 * G.every,
        'the floor at 60, 1500, 3000 and 5000 m: ' + flats.map((v) => v.toFixed(1)).join(', ') + ' m; the cliff after the strip at ' + G.every + ' m drops ' + cliff.toFixed(1) + ' m; strips at ' + strips.map((v) => v.toFixed(0)).join(', ') + ' m');
    }
    // 10b. thermals lift, meadows and steep runs alternate, the clear channel stays clear
    {
      const climb = (th) => { const c = makeCourse(tr, 1, { trees: false, pickups: false, bends: false, thermals: th }), sm = createSim(P, tr, c, { tmax: 30 });
        for (const id in sm.tabs) sm.tabs[id].persist = sm.tabs[id].target;
        launch(sm, notch, 0, 0, 0); while (!sm.done && sm.state.p[1] < 40) step(sm, dt); return sm.state.p[2] - c.h(sm.state.p[0], sm.state.p[1]); };
      const with1 = climb([{ x: 0, y: 22, R: 9, W: 4 }]), without = climb(false);
      const c0 = makeCourse(tr, 1, { trees: false, pickups: false, thermals: [{ x: 0, y: 50, R: 9, W: 4 }] }), core = c0.wind([0, 50, c0.h(0, 50) + 5], 0)[2], edge = c0.wind([16.2, 50, c0.h(16.2, 50) + 5], 0)[2];
      push('A thermal lifts the plane: air rises in its core and sinks at its edge', with1 > without + 1 && core > 3.5 && edge < 0,
        'height over the floor at 40 m: ' + with1.toFixed(1) + ' m through a 4 m/s thermal, ' + without.toFixed(1) + ' m without. Air at 5 m: ' + core.toFixed(2) + ' m/s in the core, ' + edge.toFixed(2) + ' m/s at 1.8 radii');
      const cm = makeCourse(tr, 1, { trees: false, pickups: false, bends: false, thermals: false }), sl = (y) => (cm.h(0, y - 0.5) - cm.h(0, y + 0.5));
      const L = PHYS.course.meadow.length, mean = (cm.h(0, 0) - cm.h(0, L)) / L;
      push('The floor swings between steep runs and meadows around the same mean slope', Math.abs(mean / cm.slope - 1) < 0.01 && sl(L / 4) > cm.slope * 1.1 && sl(3 * L / 4) < cm.slope * 0.9,
        'steep run ' + (sl(L / 4) * 100).toFixed(1) + '%, meadow ' + (sl(3 * L / 4) * 100).toFixed(1) + '%, mean ' + (mean * 100).toFixed(1) + '% (base ' + (cm.slope * 100).toFixed(1) + '%)');
      const ct = makeCourse(tr, 5), trees = ct.treesIn(0, 3000);
      let inCh = 0, side = 0; for (const t of trees) { const d = Math.abs(t.x - ct.center(t.y)); if (d < PHYS.course.channel) inCh++; else side++; }
      const chDen = inCh / (2 * PHYS.course.channel), sideDen = side / (2 * (34 - PHYS.course.channel)), nth = ct.thermalsIn(0, 3000).length;
      push('The clear channel keeps few trees, and thermals stand in it', chDen < 0.3 * sideDen && nth > 10,
        'trees per m of width over 3 km: ' + chDen.toFixed(1) + ' in the channel, ' + sideDen.toFixed(1) + ' at the sides. ' + nth + ' thermals in 3 km');
    }
    // 11. random tab inputs among the trees never break the simulation
    sim = createSim(P, tr, makeCourse(tr, 3), { tmax: 120 });
    launch(sim, PHYS.sling.drawMax, 0.1, 0, 0);
    let seed = 7; const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
    while (!sim.done) {
      if (rnd() < 0.02) holdTab(sim.tabs.trimL, sim.tabs.trimL.persist + (rnd() * 2 - 1) * 25); else if (rnd() < 0.02) releaseTab(sim.tabs.trimL);
      if (rnd() < 0.02) holdTab(sim.tabs.trimR, sim.tabs.trimR.persist + (rnd() * 2 - 1) * 25); else if (rnd() < 0.02) releaseTab(sim.tabs.trimR);
      step(sim, dt);
    }
    push('A full-draw flight with random tab input among the trees ends cleanly', sim.done.kind !== 'error', sim.done.text + ' After ' + sim.done.t.toFixed(1) + ' s, ' + sim.bounces + ' bounces, ' + (sim.found.sticks + sim.found.bands) + ' pickups');
    // 11a. a mirror fold tapped on its guideline matches its partner's committed turn, and the keel choice stays flyable
    {
      const g = planeFromDrags(FBF.buildDart(), { order: ['noseL1', 'noseR1', 'noseL2', 'noseR2'], turns: { noseL1: 0.08, noseL2: -0.06 }, clipT: undefined });
      const keep = g ? g.s : 0, side = g ? Math.abs(g.tr.beta) / D2R + Math.abs(g.tr.phi) / D2R : 99;
      const k1 = keelChoice(0.03, 0.059), k2 = keelChoice(0.07, 0.059);
      push('Mirror folds follow the committed turn, and the keel choice stays flyable', keep === 1 && side < 1 && k2 === 0.07 && k1 >= 0.03 && k1 <= 0.059,
        'nose folds turned 4.6 and -3.4 deg, mirrors tapped: kept ' + (keep * 100).toFixed(0) + '% of the turns, sideslip plus bank ' + side.toFixed(4) + ' deg. Keel asked 30 mm: ' + (k1 * 1000).toFixed(1) + ' mm. Asked 70 mm: ' + (k2 * 1000).toFixed(1) + ' mm');
    }
    // The tests that need a matchstick plane are parked in tools/parked/parked_tests.js until the first planes are built (Tony, build 80).
    {
      const roll = (n, k) => waveRoll({ birdSeed: 1 + 7919 * k + 104729 * n }, n), firstAt = [], meanN = [], meanP = [];
      for (let n = 1; n <= 24; n++) { let c = 0, pts = 0; for (let k = 0; k < 200; k++) { const w = roll(n, k); c += w.length; for (const x of w) { pts += x.lv * (x.lv + 1) / 2; if (!firstAt[x.lv]) firstAt[x.lv] = n; } } meanN[n] = c / 200; meanP[n] = pts / 200; }
      const looks = [1, 5, 9, 14, 21, 24].map((n) => { const lv = []; for (const x of roll(n, 0)) lv[x.lv - 1] = (lv[x.lv - 1] || 0) + 1; for (let i = 0; i < lv.length; i++) lv[i] = lv[i] || 0; return n + ': ' + waveWords(lv); });
      push('Waves roll birds at random against a points pool that grows each wave; lv 2 first comes at wave 5, and the eagle (lv 5) at wave 21; lv 3 and 4 wait for new birds', firstAt[1] === 1 && firstAt[2] === 5 && firstAt[5] === 21 && !firstAt[3] && !firstAt[4] && meanP[24] > meanP[14] && meanP[14] > meanP[5] && meanP[5] > meanP[1], // the points grow; the count dips when a costly tier opens, as in Tony's list
        'one roll each, wave ' + looks.join('; ') + '. On average, birds and points a wave: ' + [1, 5, 9, 14, 21, 24].map((n) => 'wave ' + n + ' ' + meanN[n].toFixed(1) + ' (' + meanP[n].toFixed(1) + ')').join(', '));
      const dartFalcon = (dodge) => { // the paper run's falcon stoops on the dart until it catches it, then flies off with it; a turn once its lane locks makes it miss
        const Pd = planeFromList(FBF.buildDart()), Td = findTrim(Pd), cd = makeCourse(Td, 5, { trees: false, pickups: false, thermals: false }), sd = createSim(Pd, Td, cd, { birds: 'dart' });
        for (const id in sd.tabs) sd.tabs[id].persist = sd.tabs[id].target;
        launch(sd, notchDraw(Td.V, Pd.m), 0, 0, 0); sd.state.p[2] = cd.h(sd.state.p[0], sd.state.p[1]) + 2 * PHYS.wind.canopy; // high over the trees
        birdWave(sd); const b = sd.birds[0]; let held = 0, y0 = null, away = 0;
        while (!sd.done && sd.birds.length && sd.state.t < 90 && (!dodge || b.n < 1)) { if (dodge && b.mode === 'aim' && b.t < dt * 1.5) sd.state.w[2] += 4; step(sd, dt); if (sd.carried) { if (y0 === null) y0 = sd.state.p[1]; held = Math.max(held, len(sub(sd.state.p, b.p))); away = sd.state.p[1] - y0; } }
        return { n: b.n, ev: sd.events.map((e) => e.what), kind: sd.done && sd.done.kind, text: sd.done && sd.done.text, t: sd.state.t, held: held, away: away };
      };
      const dz = dartFalcon(false), dd = dartFalcon(true);
      push('The paper run\'s falcon stoops on the dart until it catches it, then flies off with it in its beak and the run ends; a turn once its lane locks makes it miss', dz.kind === 'taken' && dz.held < 0.6 && dz.away > 15 && dd.ev.some((w) => /falcon missed/.test(w)),
        'no turn: ' + dz.ev.filter((w) => /falcon (missed|caught)/.test(w)).map((w) => w.replace('the peregrine falcon ', '').replace('the falcon ', '')).join('; ') + '; "' + (dz.text || 'no end') + '" at ' + dz.t.toFixed(0) + ' s, the dart held ' + dz.held.toFixed(2) + ' m from the falcon and carried ' + dz.away.toFixed(0) + ' m up the valley; a turn as its lane locked: ' + (dd.ev.find((w) => /falcon (struck|missed)/.test(w)) || 'no stoop'));
      const windRun = (() => { // the paper run's wind above the trees: fickle, about 2 m/s
        const cq = makeCourse(tr, 3, { trees: false, pickups: false, thermals: false }), sq = cq;
        let ahead = 0, behind = 0, sum = 0, n = 0; const x = 0, y = 300, z = cq.h(x, y) + 2 * PHYS.wind.canopy;
        for (let t = 0; t <= 120; t += 0.5) { const w = sq.wind([x, y, z], t); if (w[1] < -1) ahead++; if (w[1] > 1) behind++; sum += Math.hypot(w[0], w[1]); n++; }
        return { ahead: ahead * 0.5, behind: behind * 0.5, mean: sum / n };
      })();
      push('The paper run\'s wind above the trees is fickle: in two minutes it blows from ahead and from behind, about 2 m/s', windRun.ahead > 10 && windRun.behind > 10 && windRun.mean < 2.6,
        'at 20 m over the ground: from ahead (over 1 m/s) for ' + windRun.ahead.toFixed(0) + ' s, from behind for ' + windRun.behind.toFixed(0) + ' s, mean ' + windRun.mean.toFixed(2) + ' m/s');
    }
    // 11l. now and then a tree leans over the river or lies across it
    {
      const rc = makeCourse(tr, 5, { kind: 'river', span: 0.2 }), tipped = rc.treesIn(30, 2030).filter((t) => t.tipped), trunk = (g) => g.depth === 0 || g.trunk;
      const across = tipped.filter((t) => t.segs.some((g) => trunk(g) && Math.min(g.a[0], g.b[0]) <= rc.center(g.a[1]) + 0.5 && Math.max(g.a[0], g.b[0]) >= rc.center(g.a[1]) - 0.5));
      const low = tipped.filter((t) => t.segs.some((g) => trunk(g) && Math.abs(g.b[2] - g.a[2]) < 0.4 * len(sub(g.b, g.a))));
      const g0 = across[0] && across[0].segs.find(trunk), hit = !!g0 && rc.segsNear(mul(add(g0.a, g0.b), 0.5), 0.3).length > 0; // a plane there meets wood
      push('Trees lean over the river or lie across it, and they are wood', tipped.length >= 10 && across.length >= 0.7 * tipped.length && hit,
        tipped.length + ' in 2 km: ' + across.length + ' reach across the water, ' + low.length + ' of them lie low');
    }
    // 11b. wild folding still gives a plane with a stable trim
    let wildOk = 0, wildRuns = 0, kept = 0;
    for (let i = 0; i < (opts.wild === undefined ? 4 : opts.wild); i++) {
      const order = ['noseL1', 'noseR1', 'noseL2', 'noseR2', 'center', 'wingL', 'wingR'], turns = {};
      for (const id of order) turns[id] = (rnd() * 2 - 1) * 0.26;
      const g = planeFromDrags(FBF.buildDart(), { order: order, turns: turns, clipT: 0.02 + rnd() * 0.5 });
      wildRuns++;
      if (g && g.tr.stable) { wildOk++; kept += g.s; }
    }
    push('Wild folding still gives a plane with a stable trim', wildOk === wildRuns, wildOk + ' of ' + wildRuns + ' wild planes trim stable, keeping ' + (wildRuns ? (kept / wildRuns * 100).toFixed(0) : 0) + '% of the drag error on average');
    // 12. step cost
    const t0 = (typeof performance !== 'undefined' ? performance : Date).now();
    sim = free(); for (let i = 0; i < 600; i++) step(sim, dt);
    const ms = ((typeof performance !== 'undefined' ? performance : Date).now() - t0) / 600;
    push('Physics step cost', true, ms.toFixed(3) + ' ms per step with ' + P.model.N + ' lattice panels (' + (ms * PHYS.rate / 10).toFixed(1) + '% of one core at 120 Hz)');
    // 12. the grown planes (build 81): each stage trims stable with all four controls, its frame holds at 1 g, and hands off (no spider,
    // assists off, still air) it rights itself from a 10 deg bank at 80% levers
    {
      const rows = []; let ok = true;
      for (const st of GROW.stages) {
        const P = planeFromBuild(Object.assign({}, growPlane(st), { bands: 600 })), T = findTrim(P), ctl = ['trimL', 'trimR', 'elev', 'rudder'].every((id) => P.controls[id]);
        if (!T.ok) { ok = false; rows.push(st.name + ': no trim'); continue; }
        const F0 = aero(P.model, [0, T.V * Math.cos(T.alpha), -T.V * Math.sin(T.alpha)], [0, 0, 0], [0, 0, 0], {}).F, wc = worstCut(P, F0);
        const sg = createSim(P, T, null, { turns: PHYS.motor.snapFrom * motorMaxTurns(P), spider: false, assist: false });
        for (const id in sg.tabs) sg.tabs[id].persist = sg.tabs[id].target;
        launch(sg, notchDraw(T.V, P.m), 0, 0, 0); sg.state.p[2] = 2000;
        for (const mo of sg.motors) { mo.off = false; mo.cmd = 0.2; mo.brake = 0.2; }
        for (let i = 0; i < 5 * PHYS.rate; i++) step(sg, dt);
        const R0 = qToM(sg.state.q), vb = [0, 1, 2].map((k) => R0[k] * sg.state.v[0] + R0[3 + k] * sg.state.v[1] + R0[6 + k] * sg.state.v[2]), h = 5 * D2R; // a 10 deg bank: the plane rolls about its long axis, its air unchanged
        sg.state.q = qmul(sg.state.q, [Math.cos(h), 0, Math.sin(h), 0]); sg.state.v = mv(qToM(sg.state.q), vb);
        for (let i = 0; i < 20 * PHYS.rate; i++) step(sg, dt);
        const bank = flightData(sg).bank / D2R, pass = T.stable && ctl && wc.r < 0.5 && Math.abs(bank) < 1;
        ok = ok && pass;
        rows.push(st.name + ' (' + st.props + ' prop' + (st.props > 1 ? 's' : '') + '): ' + Math.round(P.m * 1000) + ' g, glide ' + T.ld.toFixed(2) + ', margin ' + (T.sm * 100).toFixed(0) + '%, worst cut ' + (wc.r * 100).toFixed(0) + '% at 1 g, bank ' + bank.toFixed(1) + ' deg 20 s after a 10 deg bank at 80% levers' + (pass ? '' : ' (FAILS)'));
      }
      push('The grown planes trim stable with all four controls, hold at 1 g, and right themselves hands off at 80% levers', ok, rows.join('; '));
    }
    // 13. the hamster winds an off prop past full, to 200% at 75% of his pace, while every running prop is in good order (build 83)
    {
      const Ph = planeFromBuild(Object.assign({}, growPlane('little box'), { bands: 300 })), Th = findTrim(Ph), full = PHYS.motor.snapFrom * motorMaxTurns(Ph), Ef = motorEnergy(Ph, full);
      const sh = createSim(Ph, Th, null, { turns: full, hamster: true, spider: false, assist: true, maxTrim: true });
      for (const id in sh.tabs) sh.tabs[id].persist = sh.tabs[id].target;
      launch(sh, notchDraw(Th.V, Ph.m), 0, 0, 0); sh.state.p[2] = 2000;
      sh.motors[0].off = true; sh.motors[1].off = false; sh.motors[1].cmd = 0.5; sh.motors[1].brake = 0.5;
      for (let i = 0; i < 30 * PHYS.rate; i++) step(sh, dt);
      const c0 = motorEnergy(Ph, sh.motors[0].turns) / Ef, rateOver = PHYS.hamster.rate * PHYS.hamster.overRate;
      push('With every running prop in good order, the hamster winds an off prop past full, to 200%, at 75% of his pace', c0 > 1.2 && c0 <= PHYS.hamster.over + 1e-6, 'the off prop at ' + Math.round(100 * c0) + '% after 30 s (his pace there: ' + Math.round(100 * rateOver) + '% of a full band a second)');
    }
    // 14. the cells (build 84, perf step P1): every stick sits in one leaf of at most CELL.leaf sticks, each parent bounds its
    // children, and as the frame bends the leaves place each joint near its own shifted place
    {
      const Pc = planeFromBuild(Object.assign({}, growPlane('little box'), { bands: 300 })), Tc = findTrim(Pc), T = cellTree(Pc), seen = new Uint8Array(T.nS); let ok = true, big = 0;
      for (let l = 0; l < T.nL; l++) { const id = T.leafNode[l], n = T.node.sn[id]; big = Math.max(big, n); for (let i = T.node.s0[id]; i < T.node.s0[id] + n; i++) seen[T.order[i]]++; }
      for (let id = 1; id < T.nN; id++) { const c0 = T.node.c0[id], c1 = T.node.c1[id]; if (c0 < 0) continue; for (const c of [c0, c1]) for (let a = 0; a < 3; a++) if (T.node.bb[6 * c + a] < T.node.bb[6 * id + a] - 1e-9 || T.node.bb[6 * c + 3 + a] > T.node.bb[6 * id + 3 + a] + 1e-9) ok = false; }
      ok = ok && seen.every((v) => v === 1) && big <= CELL.leaf;
      const sc = createSim(Pc, Tc, null, { turns: PHYS.motor.snapFrom * motorMaxTurns(Pc), flex: true, spider: false, assist: true });
      for (const id in sc.tabs) sc.tabs[id].persist = sc.tabs[id].target;
      launch(sc, notchDraw(Tc.V, Pc.m), 0, 0, 0); sc.state.p[2] = 2000; for (const mo of sc.motors) { mo.off = false; mo.cmd = 0.3; mo.brake = 0.3; }
      const pose = new Float32Array(12 * T.nL); let worst = 0, most = 0;
      for (let i = 0; i < 3 * PHYS.rate; i++) {
        sc.tabs.elev.cmd = i > 60 && i < 120 ? sc.tabs.elev.persist + 12 : null; step(sc, dt); // a pull on the elevator shakes the frame
        if (i % 40 !== 0 || sc.P !== Pc) continue;
        cellPose(sc, T, pose); const u = flexDisp(sc); if (!u) continue;
        for (let j = 0; j < T.nJ; j++) { const o = 12 * T.jointLeaf[j], x = T.J[j]; let e = 0; for (let a = 0; a < 3; a++) { const y = pose[o + 4 * a] * x[0] + pose[o + 4 * a + 1] * x[1] + pose[o + 4 * a + 2] * x[2] + pose[o + 4 * a + 3] - x[a] - u[3 * j + a]; e += y * y; } worst = Math.max(worst, Math.sqrt(e)); most = Math.max(most, Math.hypot(u[3 * j], u[3 * j + 1], u[3 * j + 2])); }
      }
      push('The cells hold every stick once in a tree of bounded parents, and carry each joint near its place as the frame bends', ok && most > 1e-4 && worst <= 0.2 * most + 2e-4,
        T.nS + ' sticks in ' + T.nL + ' leaf cells (at most ' + big + ' each), ' + T.nN + ' nodes, ' + T.seg.n + ' segments, ' + T.adj.length / 2 + ' bonds; the joints moved up to ' + (most * 1000).toFixed(2) + ' mm, and the leaves placed them within ' + (worst * 1000).toFixed(2) + ' mm');
    }
    // 15. a small break (build 85, perf step P2): four sticks at a wing tip go dead in the plane as it stands, with their paper and
    // the lift under it, with no rebuild; and the spider puts them back the same way
    {
      const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now()), tot = (a) => a.reduce((u, v) => u + v, 0);
      const Pm = planeFromBuild(Object.assign({}, growPlane('little box'), { bands: 300 })), Tm = findTrim(Pm);
      const sm = createSim(Pm, Tm, null, { turns: PHYS.motor.snapFrom * motorMaxTurns(Pm), flex: true, assist: true });
      for (const id in sm.tabs) sm.tabs[id].persist = sm.tabs[id].target;
      launch(sm, notchDraw(Tm.V, Pm.m), 0, 0, 0); sm.state.p[2] = 2000; for (const mo of sm.motors) { mo.off = false; mo.cmd = 0.3; mo.brake = 0.3; }
      for (let i = 0; i < PHYS.rate; i++) step(sm, dt);
      const tip = Pm.build.sticks.filter((q) => q.part === 'wing').sort((q1, q2) => (q1.a[0] + q1.b[0]) - (q2.a[0] + q2.b[0])).slice(0, 4), fill0 = tot(Pm.model.panels.map((q) => q.fill));
      const t0 = now(); removeSticks(sm, tip, 'a test nibble'); const tb = now() - t0;
      const dead = tot(Pm.dead), paper = tot(Pm.deadSkin), fill1 = tot(Pm.model.panels.map((q) => q.fill)), inPlace = sm.P === Pm && !hasJob(sm, 'rebuild');
      let back = null; for (let i = 0; i < 60 * PHYS.rate && !sm.done; i++) { step(sm, dt); if (tot(Pm.dead) + tot(Pm.deadSkin) === 0) { back = sm.state.t; break; } }
      const fill2 = tot(Pm.model.panels.map((q) => q.fill));
      push('A small break goes dead in the plane as it stands, with no rebuild, and the spider puts it back the same way', inPlace && dead === 4 && paper > 0 && fill1 < fill0 && back !== null && sm.P === Pm && fill2 === fill0,
        dead + ' sticks and ' + paper + ' paper squares went dead in ' + tb.toFixed(2) + ' ms, the panels under them lost ' + (100 * (fill0 - fill1) / fill0).toFixed(1) + '% of the fill, and ' + (back !== null ? 'all came back by ' + back.toFixed(1) + ' s' : 'they did not all come back') + (sm.P === Pm ? ', in the same plane' : ', in a rebuilt plane'));
    }
    // 16. a big break (build 86, perf step P3): frame 0 marks the broken sticks, and every piece they cut loose, dead in the plane
    // as it stands; jobs then rebuild the plane a slice at a time over the steps that follow. The new plane takes over without the
    // lost sticks and with props of the same size, is trimmed again, and its own bending shapes take over once they are worked out
    {
      const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now()), tot = (a) => a.reduce((u, v) => u + v, 0);
      const Pj = planeFromBuild(Object.assign({}, growPlane('little box'), { bands: 300 })), Tj = findTrim(Pj);
      const sj = createSim(Pj, Tj, null, { turns: PHYS.motor.snapFrom * motorMaxTurns(Pj), flex: true, assist: true });
      for (const id in sj.tabs) sj.tabs[id].persist = sj.tabs[id].target;
      launch(sj, notchDraw(Tj.V, Pj.m), 0, 0, 0); sj.state.p[2] = 2000; for (const mo of sj.motors) { mo.off = false; mo.cmd = 0.3; mo.brake = 0.3; }
      for (let i = 0; i < PHYS.rate; i++) step(sj, dt);
      const Lp = Pj.props.reduce((u, v) => (v.at[0] < u.at[0] ? v : u)), d2 = (q) => len(sub(sub(mul(add(q.a, q.b), 0.5), Pj.o), Lp.at)), hitS = Pj.build.sticks.slice().sort((u, v) => d2(u) - d2(v)).slice(0, 60);
      const t0 = now(); removeSticks(sj, hitS, 'a test strike'); const f0 = now() - t0, brk = sj.breaks[sj.breaks.length - 1];
      const inPlace = sj.P === Pj && !!brk && brk.staged && tot(Pj.dead) === brk.ids.length && brk.ids.length >= 60;
      let swapAt = null, trimAt = null, bendAt = null;
      for (let i = 0; i < 30 * PHYS.rate && !sj.done && bendAt === null; i++) {
        step(sj, dt);
        if (swapAt === null && sj.P !== Pj) swapAt = sj.state.t;
        if (swapAt !== null && trimAt === null && !hasJob(sj, 'trim') && !hasJob(sj, 'rebuild')) trimAt = sj.state.t;
        if (swapAt !== null && sj.flex && sj.P.frame && sj.flex.m === sj.P.frame.modal) bendAt = sj.state.t; // its own shapes (build 94: it bends on in carried ones until then)
      }
      const P2 = sj.P, ids2 = new Set(P2.build.sticks.map((x) => x.id)), gone = brk ? brk.ids.every((i) => !ids2.has(Pj.build.sticks[i].id)) : false, log = sj.jobLog || [];
      const worst = log.reduce((u, j) => (j.worst > u.worst ? j : u), { worst: 0 });
      push('A big break goes dead in the plane as it stands at once, and jobs rebuild the plane, trim it and work out its bending, a slice at a time', inPlace && swapAt !== null && gone && P2.motor.D === Pj.motor.D && trimAt !== null && bendAt !== null && !sj.done && log.every((j) => !j.err),
        (brk ? brk.ids.length + ' sticks and ' + brk.skins.length + ' paper squares went dead in ' + f0.toFixed(1) + ' ms; ' : 'no break; ') + 'the rebuilt plane took over ' + (swapAt === null ? '-' : (swapAt - brk.t).toFixed(2)) + ' s later with ' + P2.build.sticks.length + ' sticks' + (P2.motor.D === Pj.motor.D ? ' and props the same size' : ', its props a new size') +
        ', was trimmed by ' + (trimAt === null ? '-' : '+' + (trimAt - brk.t).toFixed(2) + ' s' + (sj.trim.warm ? ' (near its old trim)' : ' (a full search)')) + ', and its own bending shapes take over at ' + (bendAt === null ? '-' : '+' + (bendAt - brk.t).toFixed(2) + ' s') + '; ' + log.map((j) => j.kind + (j.why ? ' (' + j.why + ')' : '') + ' ' + j.ms.toFixed(0) + ' ms in ' + j.n + ' slices').join(', ') + '; the longest slice ' + worst.worst.toFixed(1) + ' ms (' + worst.worstAt + ')');
    }
    // 17. slow motion (Tony, build 88): a small break leaves time alone; a big one slows it, the more sticks the slower, and the
    // slowing fades out over 10 s; a part hanging loose counts all its sticks while it hangs, until the webs hold it still
    {
      const Pw = planeFromBuild(Object.assign({}, growPlane('little box'), { bands: 300 })), Tw = findTrim(Pw);
      const sw = createSim(Pw, Tw, null, { turns: PHYS.motor.snapFrom * motorMaxTurns(Pw), assist: true });
      for (const id in sw.tabs) sw.tabs[id].persist = sw.tabs[id].target;
      launch(sw, notchDraw(Tw.V, Pw.m), 0, 0, 0); sw.state.p[2] = 2000; for (const mo of sw.motors) { mo.off = false; mo.cmd = 0.3; mo.brake = 0.3; }
      for (let i = 0; i < 10; i++) step(sw, dt);
      const tip = Pw.build.sticks.filter((q) => q.part === 'wing').sort((q1, q2) => (q1.a[0] + q1.b[0]) - (q2.a[0] + q2.b[0])).slice(0, 4);
      removeSticks(sw, tip, 'a test nibble'); const small = slowmo(sw);
      const Lp = Pw.props.reduce((u, v) => (v.at[0] < u.at[0] ? v : u)), d2 = (q) => len(sub(sub(mul(add(q.a, q.b), 0.5), Pw.o), Lp.at));
      removeSticks(sw, Pw.build.sticks.filter((q) => !Pw.dead[Pw.stickIndex.get(q.id)]).sort((u, v) => d2(u) - d2(v)).slice(0, 60), 'a test strike');
      const big = slowmo(sw), want = 1 / (1 + (big.n - PHYS.damage.micro) / PHYS.slowmo.half);
      sw.clock += PHYS.slowmo.window / 2; const half = slowmo(sw);
      sw.clock += PHYS.slowmo.window / 2 + 0.01; const gone = slowmo(sw);
      const Ph = planeFromBuild(Object.assign({}, growPlane('little box'), { bands: 300 })), sh = createSim(Ph, Tw, null, { turns: PHYS.motor.snapFrom * motorMaxTurns(Ph), assist: true });
      launch(sh, notchDraw(Tw.V, Ph.m), 0, 0, 0); sh.state.p[2] = 2000; step(sh, dt);
      const cut = cutsOf(sh.P).filter((c) => c.kind === 'wing').sort((u, v) => v.m - u.m)[0], hold = cut ? cutHolds(cut, [0, 0, 1e-3], sh.P.dead) : null;
      if (cut) shearCut(sh, { cut: cut, M: [0, 0, 1e-3], hinge: hold.hinge }, 'a test shear', true);
      const f = sh.folds[0], hang = slowmo(sh);
      if (f) { f.state = 'caught'; f.settled = true; }
      const still = slowmo(sh);
      push('Slow motion: a small break leaves time alone, a big one slows it more the more sticks it costs, the slowing fades out, and a part hanging loose keeps time slow', small.s === 1 && Math.abs(big.s - want) < 1e-12 && big.s < 0.5 && Math.abs(half.n - big.n / 2) < 1e-9 && half.s > big.s && gone.s === 1 && !!f && hang.n >= f.ids.length && hang.s < 1 && Math.abs(still.n - (hang.n - f.ids.length)) < 1e-9,
        'a 4-stick nibble: time x' + small.s.toFixed(2) + '; with the ' + big.n.toFixed(0) + '-stick strike: x' + big.s.toFixed(2) + ', x' + half.s.toFixed(2) + ' 5 s later, x' + gone.s.toFixed(2) + ' after 10 s' +
        (f ? '; a wing hanging on its hinge (' + f.ids.length + ' sticks): x' + hang.s.toFixed(2) + ', and x' + still.s.toFixed(2) + ' once the webs hold it still' : '; no part hung loose'));
    }
    // 18. the wing and the tail (Tony, build 89): each column of the wing is one row deeper for each pair of engines outside it; and
    // with the frame flexing, at 80% levers, each stage holds a full stroke for 3 s: rudder and elevator together (as the rudder finger
    // can now), then the elevator pushed alone (the big daddy's tailplane broke off past a boom at both in build 89)
    {
      const rows = []; let ok = true;
      for (const st of GROW.stages) {
        const B = growPlane(st), ribs = []; for (let k = 0; k < Math.floor(st.props / 2); k++) ribs.push(GROW.boomX + k * GROW.pairStep);
        const byId = new Map(B.sticks.map((s) => [s.id, s])), cols = new Map();
        for (const k of B.skins) if (k.part === 'wing') { let x = 0; for (const id of k.sticks) { const s = byId.get(id); x += s.a[0] + s.b[0]; } const key = Math.round(x / k.sticks.length / 2 * 1e4); cols.set(key, (cols.get(key) || 0) + 1); }
        const deep = [...cols.entries()].sort((a, b) => a[0] - b[0]).map((e) => e[1]), want = deep.map((d, k) => GROW.chord + ribs.filter((e) => Math.abs(k - st.half + 0.5) < e).length);
        const taper = deep.length === 2 * st.half && deep.every((d, k) => d === want[k]);
        const P = planeFromBuild(Object.assign({}, B, { bands: st.bands })), T = findTrim(P), got = [];
        for (const [name, hold] of [['rudder and elevator', { rudder: 30, elev: 20 }], ['elevator pushed', { elev: -20 }]]) {
          if (got.some((g) => g.lost)) break; // a break changes the plane it happens in
          const s = createSim(P, T, null, { turns: PHYS.motor.snapFrom * motorMaxTurns(P), flex: true, spider: false, assist: false });
          for (const id in s.tabs) s.tabs[id].persist = s.tabs[id].target;
          launch(s, notchDraw(T.V, P.m), 0, 0, 0); s.state.p[2] = 2000;
          for (const mo of s.motors) { mo.off = false; mo.cmd = 0.2; mo.brake = 0.2; }
          for (let i = 0; i < 4 * PHYS.rate; i++) step(s, dt);
          for (const id in hold) holdTab(s.tabs[id], tabAngle(s.tabs[id]) + hold[id]);
          let vMax = 0; for (let i = 0; i < 6 * PHYS.rate; i++) { if (i === 3 * PHYS.rate) for (const id in hold) releaseTab(s.tabs[id]); step(s, dt); vMax = Math.max(vMax, len(s.state.v)); }
          got.push({ name: name, lost: s.breaks.reduce((n, b) => n + (b.ids ? b.ids.length : 0), 0), vMax: vMax });
        }
        const pass = taper && T.ok && got.length === 2 && got.every((g) => g.lost === 0);
        ok = ok && pass;
        const runs = (a) => { const r = []; for (const d of a) { if (r.length && r[r.length - 1][0] === d) r[r.length - 1][1]++; else r.push([d, 1]); } return r.map((q) => q[0] + ' rows for ' + q[1]).join(', '); }; // from the middle out
        rows.push(st.name + ': wing ' + runs(deep.slice(st.half)) + (taper ? '' : ' (WANT ' + runs(want.slice(st.half)) + ')') + ', ' + got.map((g) => g.name + ' ' + (g.lost ? g.lost + ' sticks lost' : 'held') + ' (to ' + g.vMax.toFixed(1) + ' m/s)').join(', ') + (pass ? '' : ' (FAILS)'));
      }
      push('Each wing is one row deeper inside each pair of engines, and the grown planes hold a full stroke of rudder and elevator together, and the elevator pushed', ok, rows.join('; '));
    }
    // 19. one airframe and the mass sums (build 91, additive step 1): a break takes its lost parts' mass out at once, with the prop
    // whose hull it cut away; the plane rebuilt from what is left takes over with nothing moved, and its own sums, worked out from
    // scratch, agree; a mend puts a part's mass back at once
    {
      const Pa = planeFromBuild(Object.assign({}, growPlane('little box'), { bands: 300 })), Ta = findTrim(Pa);
      const sa = createSim(Pa, Ta, null, { turns: PHYS.motor.snapFrom * motorMaxTurns(Pa), assist: true, spider: false });
      for (const id in sa.tabs) sa.tabs[id].persist = sa.tabs[id].target;
      launch(sa, notchDraw(Ta.V, Pa.m), 0, 0, 0); sa.state.p[2] = 2000; for (const mo of sa.motors) { mo.off = false; mo.cmd = 0.3; mo.brake = 0.3; }
      for (let i = 0; i < PHYS.rate; i++) step(sa, dt);
      const m0 = Pa.m, c0 = Pa.c.slice(), I0 = Pa.I.slice(), o0 = Pa.o.slice(), li = Pa.props.reduce((u, v, k) => (v.at[0] < Pa.props[u].at[0] ? k : u), 0), Lp = Pa.props[li];
      const d2 = (q) => len(sub(sub(mul(add(q.a, q.b), 0.5), Pa.o), Lp.at)), hitS = Pa.build.sticks.slice().sort((u, v) => d2(u) - d2(v)).slice(0, 60);
      removeSticks(sa, hitS, 'a test strike');
      const m1 = Pa.m, c1 = Pa.c.slice(), I1 = Pa.I.slice(), dead = !!Lp.dead;
      step(sa, dt);
      const stopped = sa.motors[li].thrust === 0;
      let swapOK = null, P2 = null;
      const pcOf = () => add(sa.state.p, mv(qToM(sa.state.q), sa.P.c)), vcOf = () => add(sa.state.v, mv(qToM(sa.state.q), cross(sa.state.w, sa.P.c))); // the balance point, in the world
      for (let i = 0; i < 10 * PHYS.rate && !sa.done && !P2; i++) { const p0 = pcOf(), was = sa.P; step(sa, dt); if (sa.P !== was) { P2 = sa.P; swapOK = len(sub(pcOf(), add(p0, mul(vcOf(), dt)))) < 1e-12; } } // the step that swaps the plane in moves its balance point only as far as its speed takes it
      const rel = (a, b) => Math.abs(a - b) / Math.max(Math.abs(b), 1e-12), Imax = Math.max(...I1.map(Math.abs));
      const agree = !!P2 && rel(P2.m, m1) < 1e-9 && len(sub(P2.c, c1)) < 1e-9 && P2.I.every((v, k) => Math.abs(v - I1[k]) < 1e-9 * Imax) && P2.o.every((v, k) => v === o0[k]);
      let mendOK = false, mendTxt = 'no mend';
      if (P2) { // two sticks at the right wing's tip go dead and come back
        const tip = P2.build.sticks.map((x, i) => [x, i]).filter(([x]) => x.part === 'wing').sort((u, v) => (v[0].a[0] + v[0].b[0]) - (u[0].a[0] + u[0].b[0])).slice(0, 2), mB = P2.m;
        removeSticks(sa, tip.map((t) => t[0]), 'a test nibble'); const mN = P2.m;
        for (const [, i] of tip) microMend(sa, 'stick', i); for (let j = 0; j < P2.deadSkin.length; j++) if (P2.deadSkin[j]) microMend(sa, 'skin', j);
        mendOK = sa.P === P2 && mN < mB && rel(P2.m, mB) < 1e-12; mendTxt = 'a 2-stick nibble took ' + ((mB - mN) * 1e6).toFixed(0) + ' mg out at once, and the mend put it back (' + (P2.m === mB ? 'exactly' : 'within ' + rel(P2.m, mB).toExponential(0)) + ')';
      }
      push('One airframe for the whole flight: a break takes its lost parts\' mass out at once, the rebuilt plane takes over with nothing moved and its sums agree, and a mend puts the mass back at once', m1 < m0 && dead && stopped && swapOK === true && agree && mendOK,
        'the 60-stick strike took ' + ((m0 - m1) * 1000).toFixed(1) + ' g of ' + (m0 * 1000).toFixed(0) + ' g out at once; the balance point moved ' + (len(sub(c1, c0)) * 1000).toFixed(1) + ' mm (' + (c1[0] * 1000).toFixed(1) + ' mm right); the roll inertia went from ' + (I0[4] * 1e4).toFixed(1) + ' to ' + (I1[4] * 1e4).toFixed(1) + ' kg cm²' +
        '; the left prop ' + (dead ? 'went with its hull' : 'STAYED') + (stopped ? ' and stopped pulling at once' : ' and KEPT PULLING') + '; the rebuilt plane took over ' + (P2 ? (swapOK ? 'with nothing moved' : 'with a JUMP') + ', and its sums ' + (agree ? 'agree' : 'DIFFER') : 'NEVER') + '; ' + mendTxt);
    }
    // 20. the lattice's exact corrections (build 92, additive step 2): a lattice panel with no paper left leaves the solve exactly,
    // with nothing solved again: the live panels meet their flow condition and the dead ones hold no flow; a mend puts the solve back
    // bit for bit; and at test 19's strike the plane as it stands rolls as the plane rebuilt from it does
    {
      const fly = (P, T) => { const s = createSim(P, T, null, { turns: PHYS.motor.snapFrom * motorMaxTurns(P), assist: true, spider: false }); for (const id in s.tabs) s.tabs[id].persist = s.tabs[id].target; launch(s, notchDraw(T.V, P.m), 0, 0, 0); s.state.p[2] = 2000; for (const mo of s.motors) { mo.off = false; mo.cmd = 0.3; mo.brake = 0.3; } for (let i = 0; i < PHYS.rate; i++) step(s, dt); return s; };
      const airOf = (st) => { const R = qToM(st.q); return [[0, 1, 2].map((k) => R[k] * st.v[0] + R[3 + k] * st.v[1] + R[6 + k] * st.v[2]), st.w.slice()]; }; // the air on the body, from a flight state
      const Pe = planeFromBuild(Object.assign({}, growPlane('little box'), { bands: 300 })), Te = findTrim(Pe), me = Pe.model, N = me.N, se = fly(Pe, Te), [vb, wb] = airOf(se.state), de = deflOf(se.tabs);
      aero(me, vb, wb, [0, 0, 0], de); const G0 = Float64Array.from(me.G);
      const tip = Pe.build.sticks.map((x, i) => [x, i]).filter(([x]) => x.part === 'wing').sort((u, v) => (u[0].a[0] + u[0].b[0]) - (v[0].a[0] + v[0].b[0])).slice(0, 4); // a nibble at the left tip
      removeSticks(se, tip.map((t) => t[0]), 'a test nibble');
      const dk = me.dk ? Array.from(me.dk) : [], gone = new Set(dk), inPlace = se.P === Pe && !hasJob(se, 'rebuild');
      aero(me, vb, wb, [0, 0, 0], de);
      const a = me.lu.a, piv = me.lu.piv, G = me.G, y = new Float64Array(N), AG = new Float64Array(N); // A G, from the factors the lattice keeps: U, then L, then the rows back in their own order
      for (let i = 0; i < N; i++) { let t = 0; for (let j = i; j < N; j++) t += a[i * N + j] * G[j]; y[i] = t; }
      for (let i = 0; i < N; i++) { let t = y[i]; for (let j = 0; j < i; j++) t += a[i * N + j] * y[j]; AG[piv[i]] = t; }
      let res = 0, bmax = 0, gD = 0;
      for (let i = 0; i < N; i++) { if (gone.has(i)) { gD = Math.max(gD, Math.abs(G[i])); continue; } res = Math.max(res, Math.abs(AG[i] - me.b[i])); bmax = Math.max(bmax, Math.abs(me.b[i])); }
      for (const [, i] of tip) microMend(se, 'stick', i); for (let j = 0; j < Pe.deadSkin.length; j++) if (Pe.deadSkin[j]) microMend(se, 'skin', j);
      aero(me, vb, wb, [0, 0, 0], de); const back = me.dk === null && me.G.every((g, i) => g === G0[i]);
      const Pk = planeFromBuild(Object.assign({}, growPlane('little box'), { bands: 300 })), sk = fly(Pk, findTrim(Pk)), Lp = Pk.props.reduce((u, v) => (v.at[0] < u.at[0] ? v : u));
      const dS = (q) => len(sub(sub(mul(add(q.a, q.b), 0.5), Pk.o), Lp.at)); // test 19's strike: the 60 sticks nearest the left prop
      removeSticks(sk, Pk.build.sticks.slice().sort((u, v) => dS(u) - dS(v)).slice(0, 60), 'a test strike'); const nk = Pk.model.dk ? Pk.model.dk.length : 0;
      let snap = null; for (let i = 0; i < 10 * PHYS.rate && !sk.done && !snap; i++) { const st = { q: sk.state.q.slice(), v: sk.state.v.slice(), w: sk.state.w.slice() }, was = sk.P; step(sk, dt); if (sk.P !== was) snap = { st: st, P2: sk.P }; }
      let roll = null;
      if (snap) { // one flight state, the step before the swap: the air's roll moment about the balance point on each lattice
        const [v2, w2] = airOf(snap.st), d2 = deflOf(sk.tabs), mk = Pk.model, keep = mk.dk, rollOf = (P) => aeroAtC(P, aero(P.model, v2, w2, [0, 0, 0], d2))[1];
        roll = { now: rollOf(Pk), re: rollOf(snap.P2) }; mk.dk = null; roll.old = rollOf(Pk); mk.dk = keep; // old: the dead panels kept in the solve, as before build 92
      }
      const exact = dk.length > 0 && inPlace && gD === 0 && res < 1e-9 * bmax, rolls = !!roll && nk > 0 && Math.abs(roll.now - roll.re) < 0.25 * Math.abs(roll.old - roll.re), mN = (x) => (x * 1000).toFixed(1);
      push('A lattice panel with no paper left leaves the solve exactly, with nothing solved again, a mend puts the solve back bit for bit, and after a big strike the plane as it stands rolls as the plane rebuilt from it does', exact && back && rolls,
        'a 4-stick nibble at the left tip took the last paper from ' + dk.length + ' of ' + N + ' lattice panels' + (inPlace ? ', with no rebuild' : ' (it REBUILT)') + ': the live panels meet their flow condition to ' + (res / Math.max(bmax, 1e-300)).toExponential(0) + ' of the largest flow asked, and the dead panels hold ' + (gD === 0 ? 'no flow' : 'FLOW (' + gD.toExponential(1) + ')') +
        '; the mend put the solve back ' + (back ? 'bit for bit' : 'NOT EXACTLY') + '; test 19\'s strike took the last paper from ' + nk + ' panels, and ' + (roll ? 'at the swap the air\'s roll moment about the balance point is ' + mN(roll.now) + ' mN m on the plane as it stood and ' + mN(roll.re) + ' mN m on the rebuilt plane (' + mN(roll.old) + ' mN m with the dead panels kept in the solve, as before build 92)' : 'the plane NEVER swapped'));
    }
    // 21. the walk to a new trim (build 93, Tony's call B): after a rebuild, the trim the plane takes reaches each released tab at
    // the loose-part trim's rate, not at once; a tab in the pilot's hands waits, and walks on once let go
    {
      const Pw = planeFromBuild(Object.assign({}, growPlane('little box'), { bands: 300 })), Tw = findTrim(Pw);
      const sw = createSim(Pw, Tw, null, { turns: PHYS.motor.snapFrom * motorMaxTurns(Pw), assist: true, spider: false });
      for (const id in sw.tabs) sw.tabs[id].persist = sw.tabs[id].target;
      launch(sw, notchDraw(Tw.V, Pw.m), 0, 0, 0); sw.state.p[2] = 2000; for (const mo of sw.motors) { mo.off = false; mo.cmd = 0.3; mo.brake = 0.3; }
      for (let i = 0; i < PHYS.rate; i++) step(sw, dt);
      const Lw = Pw.props.reduce((u, v) => (v.at[0] < u.at[0] ? v : u)), dW = (q) => len(sub(sub(mul(add(q.a, q.b), 0.5), Pw.o), Lw.at)); // test 19's strike
      removeSticks(sw, Pw.build.sticks.slice().sort((u, v) => dW(u) - dW(v)).slice(0, 60), 'a test strike');
      holdTab(sw.tabs.trimL, tabAngle(sw.tabs.trimL)); // the pilot holds the left tab where it is
      const t0 = sw.state.t, bends = () => { const o = {}; for (const id in sw.tabs) o[id] = sw.tabs[id].persist; return o; };
      let tR = null, far = 0, fast = 0, still = true, tOut = null, atTrim = false, tBack = null;
      for (let i = 0; i < 10 * PHYS.rate && !sw.done && tBack === null; i++) {
        const T0 = sw.trim, was = bends();
        step(sw, dt);
        for (const id in sw.tabs) if (was[id] !== undefined) fast = Math.max(fast, Math.abs(sw.tabs[id].persist - was[id]));
        if (tR === null) { if (sw.trim !== T0) { tR = sw.state.t - t0; for (const id in sw.tabs) if (was[id] !== undefined) far = Math.max(far, Math.abs(sw.tabs[id].target - was[id])); } continue; } // the new trim lands: how far it is from the bends
        const tL = sw.tabs.trimL, free = Object.keys(sw.tabs).filter((id) => id !== 'trimL');
        if (tL.cmd !== null) { if (tL.persist !== was.trimL) still = false; if (free.every((id) => sw.tabs[id].walk === null)) { tOut = sw.state.t - t0; atTrim = free.every((id) => sw.tabs[id].persist === sw.tabs[id].target); releaseTab(tL); } } // the others are there: let go
        else if (tL.walk === null) tBack = sw.state.t - t0;
      }
      const tL = sw.tabs.trimL, pass = tR !== null && far > 20 * dt && fast <= 20 * dt * (1 + 1e-9) && tOut !== null && tOut - tR <= far / 20 + 2 * dt && atTrim && still && tBack !== null && tL.persist === tL.target;
      push('After a rebuild the new trim reaches each released tab at the loose-part trim\'s 20 deg/s, not at once, and a tab in the pilot\'s hands waits, then walks on once let go', pass,
        tR === null ? 'the trim NEVER landed' : 'after test 19\'s strike the new trim landed at +' + tR.toFixed(2) + ' s, up to ' + far.toFixed(2) + ' deg from the bends; no bend moved faster than ' + (fast / dt).toFixed(1) + ' deg/s' +
        (tOut === null ? '; the released tabs NEVER got there' : '; the released tabs reached it ' + (atTrim ? 'exactly' : 'NOT EXACTLY') + ' at +' + tOut.toFixed(2) + ' s') + '; the held left tab ' + (still ? 'waited' : 'MOVED') + (tBack === null ? ' and NEVER got there' : ', then reached its trim ' + (tL.persist === tL.target ? 'exactly' : 'NOT EXACTLY') + ' at +' + tBack.toFixed(2) + ' s'));
    }
    // 22. the frame bends on through a rebuild and while a part hangs loose (build 94): after test 19's strike with the frame bending,
    // it bends at every step; the rebuilt plane takes the shapes it bends in, carried to its joints, so the swap moves the joints no
    // more than an ordinary step; then the rebuilt frame's own shapes take the frame's shift as it is. A wing cut then shears: the
    // frame still bends at every step, its shapes leave the hanging part out, and the part moves on its own hinge
    {
      const Pf = planeFromBuild(Object.assign({}, growPlane('little box'), { bands: 300 })), Tf = findTrim(Pf);
      const sf = createSim(Pf, Tf, null, { turns: PHYS.motor.snapFrom * motorMaxTurns(Pf), assist: true, spider: false, flex: true });
      for (const id in sf.tabs) sf.tabs[id].persist = sf.tabs[id].target;
      launch(sf, notchDraw(Tf.V, Pf.m), 0, 0, 0); sf.state.p[2] = 2000; for (const mo of sf.motors) { mo.off = false; mo.cmd = 0.3; mo.brake = 0.3; }
      for (let i = 0; i < 2 * PHYS.rate; i++) step(sf, dt);
      const Lf = Pf.props.reduce((u, v) => (v.at[0] < u.at[0] ? v : u)), dF = (q) => len(sub(sub(mul(add(q.a, q.b), 0.5), Pf.o), Lf.at)); // test 19's strike
      removeSticks(sf, Pf.build.sticks.slice().sort((u, v) => dF(u) - dF(v)).slice(0, 60), 'a test strike');
      const key = (q) => Math.round(q[0] * 1e5) + ',' + Math.round(q[1] * 1e5) + ',' + Math.round(q[2] * 1e5);
      const shiftOf = (Pp, m, eta) => { const J = Pp.frame.joints, u = new Map(); for (let i = 0; i < J.length; i++) { let x = 0, y = 0, z = 0; for (let j = 0; j < m.pm; j++) { const f = m.phi[j]; x += eta[j] * f[3 * i]; y += eta[j] * f[3 * i + 1]; z += eta[j] * f[3 * i + 2]; } u.set(key(J[i]), [x, y, z]); } return u; };
      const moved = (a, b) => { let d = 0; for (const [k, v] of b) { const w = a.get(k); if (w) d = Math.max(d, Math.hypot(v[0] - w[0], v[1] - w[1], v[2] - w[2])); } return d; };
      let stiff = 0, swap = null, own = null, ordinary = 0, pmOld = 0, pmCar = 0, kept = null, wOwn = null, bend = 0;
      for (let i = 0; i < 12 * PHYS.rate && !sf.done && own === null; i++) {
        const P0 = sf.P, fx0 = sf.flex, m0 = fx0 ? fx0.m : null, e0 = fx0 ? Float64Array.from(fx0.eta) : null, u0 = fx0 ? shiftOf(P0, m0, e0) : null;
        step(sf, dt);
        if (!sf.flex) { stiff++; continue; }
        if (!u0) continue;
        const u1 = shiftOf(sf.P, sf.flex.m, sf.flex.eta), d = moved(u0, u1);
        for (const v of u1.values()) bend = Math.max(bend, Math.hypot(v[0], v[1], v[2]));
        if (sf.P !== P0) { swap = { t: sf.state.t, d: d }; pmOld = m0.pm; pmCar = sf.flex.m.pm; continue; }
        if (sf.flex.m !== m0) { // the own shapes: what share of the shift before they came in they hold, in the mass's measure
          const Fm = sf.flex.m, J = sf.P.frame.joints, n = J.length, u = new Float64Array(3 * n); for (let j = 0; j < m0.pm; j++) for (let k = 0; k < 3 * n; k++) u[k] += e0[j] * m0.phi[j][k];
          const w = new Float64Array(3 * n); for (let k2 = 0; k2 < Fm.pm; k2++) { let c = 0; for (let q = 0; q < n; q++) c += Fm.ms[q] * (Fm.phi[k2][3 * q] * u[3 * q] + Fm.phi[k2][3 * q + 1] * u[3 * q + 1] + Fm.phi[k2][3 * q + 2] * u[3 * q + 2]); for (let k = 0; k < 3 * n; k++) w[k] += c * Fm.phi[k2][k]; }
          let eu = 0, ew = 0; for (let q = 0; q < n; q++) for (let r = 0; r < 3; r++) { eu += Fm.ms[q] * u[3 * q + r] * u[3 * q + r]; ew += Fm.ms[q] * w[3 * q + r] * w[3 * q + r]; }
          own = sf.state.t; kept = eu > 0 ? ew / eu : 1; wOwn = Array.from(Fm.w).map((x) => (x / 2 / Math.PI).toFixed(1)).join(' '); continue;
        }
        if (swap === null) ordinary = Math.max(ordinary, d);
      }
      let hung = null; // the shear
      const cutW = own !== null ? cutsOf(sf.P).filter((c) => c.kind === 'wing').sort((u, v) => v.m - u.m)[0] : null, holdW = cutW ? cutHolds(cutW, [0, 0, 1e-3], sf.P.dead) : null;
      if (cutW && holdW.hinge) {
        shearCut(sf, { cut: cutW, M: [0, 0, 1e-3], hinge: holdW.hinge }, 'a test shear', true);
        const f = sf.folds[sf.folds.length - 1]; let stiff2 = 0, outAt = null, swing = 0, om = 0;
        for (let i = 0; i < 1.5 * PHYS.rate && !sf.done && f; i++) {
          step(sf, dt); if (!sf.flex) { stiff2++; continue; }
          swing = Math.max(swing, Math.abs(f.th - f.base)); om = Math.max(om, Math.abs(f.om));
          const m = sf.flex.m; if (outAt === null && m.out && f.ids.every((id) => m.out.has(id))) outAt = sf.state.t;
        }
        let share = 0; const m = sf.flex ? sf.flex.m : null; if (m) for (let i = 0; i < m.ms.length; i++) if (!(m.ms[i] > 0)) for (let j = 0; j < m.pm; j++) share = Math.max(share, Math.abs(m.phi[j][3 * i]), Math.abs(m.phi[j][3 * i + 1]), Math.abs(m.phi[j][3 * i + 2]));
        hung = { n: f ? f.ids.length : 0, stiff: stiff2, outAt: outAt, share: share, swing: swing, om: om, t0: f ? f.t0 : 0 };
      }
      const pass = stiff === 0 && swap !== null && swap.d <= ordinary && pmCar === pmOld && own !== null && kept > 0.95 && !!hung && hung.stiff === 0 && hung.outAt !== null && hung.share === 0 && hung.om > 0;
      push('The frame bends on through a rebuild and while a part hangs loose: the rebuilt plane takes the shapes it bends in, carried to its joints, its own shapes then take the frame\'s shift as it is, and a hanging part moves outside them', pass,
        (stiff ? stiff + ' steps flew STIFF; ' : 'it bent at every step; ') + (swap === null ? 'the plane NEVER swapped' : 'the swap carried ' + pmCar + ' of ' + pmOld + ' shapes and moved a joint ' + (swap.d * 1000).toFixed(2) + ' mm (an ordinary step before it, up to ' + (ordinary * 1000).toFixed(2) + ' mm; the bend reaches ' + (bend * 1000).toFixed(1) + ' mm)') +
        (own === null ? '; its own shapes NEVER came' : '; its own shapes came ' + (own - swap.t).toFixed(2) + ' s after the swap (' + wOwn + ' Hz) and held ' + (100 * kept).toFixed(1) + '% of the shift in the mass\'s measure') +
        (!hung ? '; NO wing cut sheared' : '; then a wing cut sheared (' + hung.n + ' sticks hang on the hinge): the frame ' + (hung.stiff ? 'flew STIFF for ' + hung.stiff + ' steps' : 'bent at every step') + ', its shapes ' + (hung.outAt === null ? 'NEVER left the part out' : 'left the part out ' + (hung.outAt - hung.t0).toFixed(3) + ' s after the shear' + (hung.share === 0 ? ', with no share on its joints' : ', but a share of ' + hung.share.toExponential(1) + ' STAYED on its joints')) + ', and the part moved on its own hinge (turn rate up to ' + (hung.om / D2R).toFixed(2) + ' deg/s, ' + (hung.swing / D2R).toFixed(1) + ' deg from its place: the air presses it shut)'));
    }
    return { results: out, trim: tr, P: P };
  }

  return {
    PHYS: PHYS, D2R: D2R, DEBUG: DEBUG, makePlane: makePlane, planeFromList: planeFromList, aero: aero, findTrim: findTrim, bodyToWorld: bodyToWorld,
    slingSpeed: slingSpeed, notchDraw: notchDraw, swayAmp: swayAmp, makeCourse: makeCourse, planeFromBuild: planeFromBuild, motorTorque: motorTorque, motorEnergy: motorEnergy, motorMaxTurns: motorMaxTurns, launchFromEdge: launchFromEdge, closestOnSeg: closestOnSeg, foldsFromDrags: foldsFromDrags, keelChoice: keelChoice,
    buildReadout: buildReadout, stickBreakForce: stickBreakForce, PICKUP: PICKUP, buildMass: buildMass, skinCorners: skinCorners, worstCut: worstCut, trussPlane: trussPlane, trussOf: trussOf, flexDisp: flexDisp, frameSag: frameSag, frameRead: frameRead, collectPickup: collectPickup, frameModes: frameModes, hullsOf: hullsOf, stickLen: stickLen,
    makeTabs: makeTabs, tabAngle: tabAngle, holdTab: holdTab, releaseTab: releaseTab, deflOf: deflOf,
    createSim: createSim, motorStrands: motorStrands, propSpeed: propSpeed, setAutopilot: setAutopilot, launch: launch, step: step, flightData: flightData, energy: energy, qToM: qToM, mToQ: mToQ, qStep: qStep, qmul: qmul, rotm: rotm, mv: mv, runTests: runTests,
    planeFromDrags: planeFromDrags, liveBuild: liveBuild, CELL: CELL, cellTree: cellTree, cellPose: cellPose, flexDisp: flexDisp, breakSticks: (sim, ids, why) => removeSticks(sim, sim.P.build.sticks.filter((q) => ids.has(q.id)), why), runJobs: runJobs, hasJob: hasJob, slowmo: slowmo, GROW: GROW, growPlane: growPlane, growBuild: growBuild, startOnRunway: startOnRunway, bandsNeeded: bandsNeeded, manage: manage,
    _internal: { gearContacts: gearContacts, birdSpawn: birdSpawn, birdWave: birdWave, waveRoll: waveRoll, birdStrike: birdStrike, birdPart: birdPart, biteAt: biteAt, birdScare: birdScare, birdKill: birdKill,  cutsOf: cutsOf, checkCuts: checkCuts, liftSlope: liftSlope, surfacesOf: surfacesOf, buildModel: buildModel, newtonTrim: newtonTrim, trimResidual: trimResidual }
  };
})();
if (typeof module !== 'undefined') module.exports = FLY;
/* ==== FBF:FLIGHT END ==== */
