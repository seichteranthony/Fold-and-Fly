// The nosedive test (build 178; Tony, 2026-12-16, 08:48: "For now do ground contact physics including a nosedive test on a flat floor"). A plane flies nose first into a flat floor on the
// CPU step with its contacts, with gravity, no catch and no tree, and with the air when AIR=1. Its keel lies along its path, DIVE degrees under the horizon, at V m/s, and its lowest built joint
// starts GAP over the floor. Each size prints the hit (the first slot that touches, the impact's substeps, how deep a joint went under the floor, the largest push along a stick), the breaks by
// part, the pieces at the end, the energy (strain, motion, height and the floor's springs: its largest rise in one step's slot), and how it lies at the end: the parts on the floor, the fastest joint.
// Usage: [STAGE='matchstick plane'] [RINGS='0,31', or all] [V=5 m/s] [DIVE=45 degrees] [GAP=0.005 m] [AIR=1] [TRACE=0.1 the energy every 0.1 s] [JS=2 the slow motion's least kind, h / 2^JS, build 182] node tools/dive_test.js [seconds of game time, 3]
const F = require('./lab_load.js')(undefined, ['proc/grown.js']), g = F.PHYS.g, h = 1 / F.TIME.rate, D = F.D2R;
const SECS = +(process.argv[2] || 3), STAGE = process.env.STAGE || 'matchstick plane', V = +(process.env.V || 5), DIVE = +(process.env.DIVE || 45) * D, GAP = +(process.env.GAP || 0.005), AIR = !!process.env.AIR, JS = +(process.env.JS || 0);
const B = F.grow.plane(STAGE), St = F.frame.make(B), Air = F.air.make(B, St), n = St.n, nS = St.nS, P = St.pos, Lv0 = F.levels.make(St), b0 = F.grown.start(St), rk = F.grown.ranks(St, b0), last = F.grown.rings(St);
const rings = !process.env.RINGS ? [0] : process.env.RINGS === 'all' ? Array.from({ length: last + 1 }, (v, r) => r) : process.env.RINGS.split(',').map(Number);
const run = (gn) => { let r; do r = gn.next(); while (!r.done); return r.value; }, t0 = Date.now();
console.log(STAGE + ': ' + n + ' joints, ' + nS + ' sticks, ' + (St.mass * 1000).toFixed(1) + ' g whole; nose first at ' + V + ' m/s, ' + (DIVE / D).toFixed(0) + ' degrees down, the lowest joint ' + (GAP * 1000).toFixed(1) + ' mm over the floor; ' + SECS + ' s of game time, ' + (AIR ? 'with the air' : 'no air'));
for (const ring of rings) {
  const built = new Uint8Array(n); for (let i = 0; i < n; i++) built[i] = b0[i] || rk.joint[i] <= ring ? 1 : 0;
  const img = F.grown.image(St, built), Wn = F.world.numbers(St); Wn.caps = []; Wn.ground = 0; // the floor alone
  const LvI = F.levels.make(St, { brk: img.mrk, lab: img.lab, gone: img.gone, whisk: Lv0.whisk }), O = F.cpuStep.make(St, Lv0, Wn); O.home = { img: img, Lv: LvI };
  const on = (i) => !img.gone[i] && img.lab[i] === img.main, th = -DIVE, q = [Math.sin(th / 2), 0, 0, Math.cos(th / 2)], zr = (i) => P[i * 4 + 1] * Math.sin(th) + P[i * 4 + 2] * Math.cos(th); // the keel along the path, nose down
  const low = F.world.sit(St, on, th).low; // build 198: a wheel's rim counts
  F.cpuStep.home(O, { v: [0, V * Math.cos(DIVE), -V * Math.sin(DIVE)], q: q, c: [0, 0, GAP - low] });
  for (let i = 0; i < n; i++) if (!on(i)) { O.x[i * 3 + 2] += 10; O.xm[i * 3 + 2] += 10; } // a joint that is not built stands 10 m higher, clear of the floor and of the parts that fly up (the step holds it still)
  const A = AIR ? F.cpuAir.make(St, Air.L) : null; if (A) F.cpuAir.home(A, run(F.air.blocks(Air, St, img)));
  const mrk0 = Uint32Array.from(O.brk); let M = 0; for (let i = 0; i < n; i++) if (on(i)) M += O.m[i];
  const Et = () => { const e = F.cpuStep.energy(O); let U = 0; for (let i = 0; i < n; i++) if (on(i)) { U += O.m[i] * g * O.x[i * 3 + 2]; if (O.x[i * 3 + 2] < 0) U += 0.5 * Wn.kgd * O.x[i * 3 + 2] * O.x[i * 3 + 2]; } return { all: e.E + e.K + U, K: e.K, E: e.E }; }; // strain, motion, height and the floor's springs (J)
  const mid = () => { let m = 0, p = [0, 0, 0]; for (let i = 0; i < n; i++) if (on(i)) { m += O.m[i]; for (let c = 0; c < 3; c++) p[c] += O.m[i] * O.v[i * 3 + c]; } return (Math.hypot(p[0], p[1], p[2]) / m).toFixed(3); }; // build 182: the built plane's balance point's speed (the keeper's stop reads the main piece's)
  const push = { f: 0, k: -1, t: 0 }; // the largest push along a stick in the run (N): E a^2 / L times its squeeze (proc/frame.js's k64)
  const E0 = Et(); let t = 0, calls = 0, first = -1, sub = 0, deep = 0, deepAt = -1, rise = 0, riseAt = -1, finite = true, maxC = 0, prev = E0.all, nextTrace = +(process.env.TRACE || 0);
  while (t < SECS - 1e-9) {
    if (A) F.cpuAir.forces(A, O, [0, 0, 0], 0, 0);
    const tr = F.cpuStep.step(O, { acc: [0, 0, -g], air: A, catch: false, js: JS }); calls++; t += tr.dt; if (tr.sub) sub++; // a slot of h, or an impact's substep of h / 2^j
    if (first < 0 && tr.contacts > 0) first = t; maxC = Math.max(maxC, tr.contacts);
    for (let i = 0; i < n; i++) if (on(i)) { const z = O.x[i * 3 + 2]; if (!Number.isFinite(z)) finite = false; else if (-z > deep) { deep = -z; deepAt = i; } }
    for (let k = 0; k < nS; k++) { if (O.brk[k] & 36) continue; const i = St.lnk[k * 4], j = St.lnk[k * 4 + 1]; if (!on(i) || !on(j)) continue; const l = Math.hypot(O.x[j * 3] - O.x[i * 3], O.x[j * 3 + 1] - O.x[i * 3 + 1], O.x[j * 3 + 2] - O.x[i * 3 + 2]), f = St.k64[k] * (St.L64[k] - l); if (f > push.f) { push.f = f; push.k = k; push.t = t; } }
    const e = Et(); if (e.all - prev > rise) { rise = e.all - prev; riseAt = t; } prev = e.all; // the largest rise of the energy in one call of the step
    if (nextTrace > 0 && t >= nextTrace - 1e-9) { nextTrace += +process.env.TRACE; console.log('  ' + t.toFixed(3) + ' s: energy ' + (e.all * 1000).toFixed(2) + ' mJ (motion ' + (e.K * 1000).toFixed(2) + ', strain ' + (e.E * 1000).toFixed(2) + '), ' + tr.contacts + ' contacts' + (tr.sub ? ', a substep of h/' + Math.round(h / tr.dt) : '') + ', the balance point at ' + mid() + ' m/s'); }
  }
  const newB = {}, snap = {}; let nEnds = 0, nSnap = 0, nSev = 0, peels = 0;
  for (let k = 0; k < nS; k++) { const nb = O.brk[k] & ~mrk0[k]; if (!nb || !on(St.lnk[k * 4])) continue; const pt = St.part[k]; if (nb & 3) { const c = ((nb & 1) ? 1 : 0) + ((nb & 2) ? 1 : 0); nEnds += c; newB[pt] = (newB[pt] || 0) + c; } if (nb & 4) { nSnap++; snap[pt] = (snap[pt] || 0) + 1; } if (nb & 32) nSev++; }
  for (let s = 0; s < St.nQ; s++) { const m = O.brk[nS + s]; if (m !== 255 && (m & ~mrk0[nS + s] & 15)) peels++; }
  let vEnd = 0, vAt = -1; for (let i = 0; i < n; i++) if (on(i)) { const v = Math.hypot(O.v[i * 3], O.v[i * 3 + 1], O.v[i * 3 + 2]); if (v > vEnd) { vEnd = v; vAt = i; } }
  const pc = O.pc, pm = new Map(); for (let i = 0; i < n; i++) if (on(i)) pm.set(pc.lab[i], (pm.get(pc.lab[i]) || 0) + O.m[i]);
  const pieces = [...pm.values()].sort((a, b) => b - a), E1 = Et(), lies = new Map(); // what touches the floor at the end, by part, and the share of the weight on it
  if (O.ct) for (let r = 0; r < O.ct.nj; r++) { const J = O.ct.jj[r], sg = O.ct.jn[r * 3] * O.x[J * 3] + O.ct.jn[r * 3 + 1] * O.x[J * 3 + 1] + O.ct.jn[r * 3 + 2] * O.x[J * 3 + 2] - O.ct.jc[r]; if (sg < 0 && on(J)) { const k = partOfJoint(J); lies.set(k, (lies.get(k) || 0) + O.ct.jk[r] * -sg); } }
  const bl = (o) => Object.keys(o).sort((a, b) => o[b] - o[a]).map((pt) => pt + ' ' + o[pt]).join(', ') || 'none';
  console.log('ring ' + ring + ': ' + (M * 1000).toFixed(1) + ' g, ' + (E0.K * 1000).toFixed(1) + ' mJ of motion | the first touch at ' + (first * 1000).toFixed(1) + ' ms, ' + calls + ' calls of the step (' + sub + ' an impact\'s substeps), at most ' + maxC + ' contacts, the deepest joint ' + (deep * 1000).toFixed(2) + ' mm under the floor (' + partOfJoint(deepAt) + '), the largest push along a stick ' + push.f.toFixed(1) + ' N (' + (push.k >= 0 ? St.part[push.k] + ', at ' + (push.t * 1000).toFixed(1) + ' ms' : '-') + ')' +
    ' | glued ends broken ' + nEnds + ' (' + bl(newB) + '), sticks snapped ' + nSnap + ' (' + bl(snap) + '), severed ' + nSev + ', paper squares peeled ' + peels +
    ' | ' + pieces.length + ' pieces: ' + pieces.slice(0, 6).map((m) => (m * 1000).toFixed(1)).join(', ') + (pieces.length > 6 ? ', ...' : '') + ' g' +
    ' | energy ' + (E0.all * 1000).toFixed(1) + ' to ' + (E1.all * 1000).toFixed(1) + ' mJ, its largest rise in a call ' + (rise * 1000).toFixed(3) + ' mJ (at ' + (riseAt * 1000).toFixed(1) + ' ms)' +
    ' | at the end it lies on ' + ([...lies.entries()].sort((a, b) => b[1] - a[1]).map(([k, f]) => k + ' ' + (100 * f / (M * g)).toFixed(0) + '%').join(', ') || 'nothing') + ', the fastest joint ' + (vEnd * 1000).toFixed(2) + ' mm/s (' + partOfJoint(vAt) + '), finite ' + (finite ? 'yes' : 'NO'));
}
console.log('in ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s');
function partOfJoint(i) { if (i < 0) return '-'; const ps = new Set(); for (let k = 0; k < nS; k++) if (St.lnk[k * 4] === i || St.lnk[k * 4 + 1] === i) ps.add(St.part[k]); return [...ps].join('/'); } // the parts of the sticks that meet at joint i
