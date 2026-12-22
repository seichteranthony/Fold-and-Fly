// The accept test's numbers for the CPU step (build 179): the first bend's ring (test/accept.js's ringSet: the wing's tips one up, the other down) and the spin, as the accept test's physics runs
// them on the GPU (free flight from rest, no air, no gravity): the ring's frequency and its share of critical damping over 200 steps, and the share of the angular momentum about the balance point
// that a 4 rad/s spin keeps after 120 steps. Usage: [STAGE='whole matchstick plane'] node tools/expect_study.js
'use strict';
const F = require('./lab_load.js')(undefined, ['proc/grown.js', 'test/accept.js']), A = F.accept;
const STAGE = process.env.STAGE || F.grow.WHOLE, B = F.grow.plane(STAGE), St = F.frame.make(B), n = St.n, Lv = F.levels.make(St), t0 = Date.now();
const set = (O, v0) => { for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { O.x[i * 3 + c] = St.pos[i * 4 + c]; O.v[i * 3 + c] = v0[i * 4 + c]; } A.setHistory(O); };
{ // the ring
  const T = A.ringSet(St), O = F.cpuStep.make(St, Lv), X = new Float64Array(3 * n), Fv = new Float64Array(19), z = [], RS = 200;
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) X[i * 3 + c] = St.pos[i * 4 + c];
  set(O, T.v0);
  for (let s = 1; s <= RS; s++) { F.cpuStep.step(O, { acc: [0, 0, 0] }); z.push(A.tailZ(O, X, O.x, Fv, T)); }
  const rg = A.ringOf(z);
  let rb = 0; for (let k = 0; k < O.brk.length; k++) if (O.brk[k]) rb++;
  console.log(STAGE + ' (' + n + ' joints, ' + (St.mass * 1000).toFixed(1) + ' g): ' + rb + ' breaks, the ring ' + rg.hz.toFixed(4) + ' Hz, ' + rg.zeta.toFixed(4) + ' of critical damping (' + T.Lt.length + ' and ' + T.Rt.length + ' tip joints) | the swing at steps 1, 50, 100, 200: ' + [0, 49, 99, 199].map((s) => (z[s] * 1e3).toFixed(4)).join(' ') + ' mm');
}
{ // the spin
  const SP = A.spinStart(St, 4), O = F.cpuStep.make(St, Lv), SS = 120, L = (O) => { let M = 0; const c = [0, 0, 0], V = [0, 0, 0], L0 = [0, 0, 0]; for (let i = 0; i < n; i++) { M += O.m[i]; for (let k = 0; k < 3; k++) { c[k] += O.m[i] * O.x[i * 3 + k]; V[k] += O.m[i] * O.v[i * 3 + k]; } } for (let k = 0; k < 3; k++) { c[k] /= M; V[k] /= M; }
    for (let i = 0; i < n; i++) { const r = [0, 1, 2].map((k) => O.x[i * 3 + k] - c[k]), v = [0, 1, 2].map((k) => O.v[i * 3 + k] - V[k]); L0[0] += O.m[i] * (r[1] * v[2] - r[2] * v[1]); L0[1] += O.m[i] * (r[2] * v[0] - r[0] * v[2]); L0[2] += O.m[i] * (r[0] * v[1] - r[1] * v[0]); } return L0; };
  set(O, SP.v0); const La = L(O);
  for (let s = 1; s <= SS; s++) F.cpuStep.step(O, { acc: [0, 0, 0] });
  const Lb = L(O); let br = 0; for (let k = 0; k < O.brk.length; k++) if (O.brk[k]) br++;
  console.log('the spin: 4 rad/s for ' + SS + ' steps keeps ' + (Math.hypot(...Lb) / Math.hypot(...SP.L0)).toFixed(5) + ' of its angular momentum (' + (Math.hypot(...Lb) / Math.hypot(...La)).toFixed(5) + ' of the set\'s own), ' + br + ' breaks');
}
console.log('in ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s');
