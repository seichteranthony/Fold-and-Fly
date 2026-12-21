// the live air on the plane posed rigidly with bent strips (each spar's tip turned about its root, as the step's rest direction), against the rigid lattice with the trim's bend
const F = require('./lab_load.js')(undefined, ['proc/grown.js', 'proc/spider.js', 'proc/trim.js']), PHYS = F.PHYS, D = F.D2R;
const B = F.grow.plane('one hull'), St = F.frame.make(B), Air = F.air.make(B, St), Lv0 = F.levels.make(St), n = St.n, P = St.pos, Tr = F.trim.make(St, Air), fl = St.flap;
const built = F.grown.whole(St), img = F.grown.image(St, built), allp = F.grown.props(St, null), lv = F.air.level(Air.L, St.mass * PHYS.g, { cg: [0, 0, 0], zs: allp.map((j) => P[j * 4 + 2]) }), pull = lv.pull;
const run = (g) => { let r; do r = g.next(); while (!r.done); return r.value; };
const vw = F.air.view(Air, St, built), st = F.air.start(Air, St, F.world.numbers(St).Wd, { model: vw.model, cg: img.c, zs: allp.map((j) => P[j * 4 + 2]), pull: pull, M: img.M });
const O = F.cpuStep.make(St, Lv0), A = F.cpuAir.make(St, Air.L); O.home = { img: img, Lv: Lv0 }; F.cpuStep.home(O, st); F.cpuAir.home(A, run(F.air.blocks(Air, St, img)));
const x0 = Float64Array.from(O.x);
const live = (a4) => { O.x.set(x0); F.cpuAir.forces(A, O, [0, 0, 0], 0); const Rm = Float64Array.from(A.R);
  for (let f = 0; f < fl.n; f++) { const g = fl.g[f], an = g < 4 ? a4[g] : 0.5 * (a4[0] + a4[1]), t = fl.tip[f], r = fl.root[f], ax = fl.axis[f], d = [P[t * 4] - P[r * 4], P[t * 4 + 1] - P[r * 4 + 1], P[t * 4 + 2] - P[r * 4 + 2]], c = Math.cos(an), s = Math.sin(an), al = ax[0] * d[0] + ax[1] * d[1] + ax[2] * d[2], cr = [ax[1] * d[2] - ax[2] * d[1], ax[2] * d[0] - ax[0] * d[2], ax[0] * d[1] - ax[1] * d[0]];
    const db = [0, 1, 2].map((i) => d[i] * c + cr[i] * s + ax[i] * al * (1 - c) - d[i]); for (let i = 0; i < 3; i++) O.x[t * 3 + i] += Rm[i * 3] * db[0] + Rm[i * 3 + 1] * db[1] + Rm[i * 3 + 2] * db[2]; }
  F.cpuAir.forces(A, O, [0, 0, 0], 0); const fa = A.f; let M = 0; const c = [0, 0, 0]; for (let i = 0; i < n; i++) { const w = O.m[i]; M += w; for (let d = 0; d < 3; d++) c[d] += w * x0[i * 3 + d]; } for (let d = 0; d < 3; d++) c[d] /= M;
  const mw = [0, 0, 0], fw = [0, 0, 0]; for (let i = 0; i < n; i++) { const fx = fa[i * 3], fy = fa[i * 3 + 1], fz = fa[i * 3 + 2], rx = O.x[i * 3] - c[0], ry = O.x[i * 3 + 1] - c[1], rz = O.x[i * 3 + 2] - c[2]; fw[0] += fx; fw[1] += fy; fw[2] += fz; mw[0] += ry * fz - rz * fy; mw[1] += rz * fx - rx * fz; mw[2] += rx * fy - ry * fx; }
  const tb = (v) => [Rm[0] * v[0] + Rm[3] * v[1] + Rm[6] * v[2], Rm[1] * v[0] + Rm[4] * v[1] + Rm[7] * v[2], Rm[2] * v[0] + Rm[5] * v[1] + Rm[8] * v[2]]; return { M: tb(mw), F: tb(fw) }; };
const rig = (a4) => { F.trim.bend(Tr, a4); return F.lattice.aero(Air.L.model, [0, lv.V * Math.cos(lv.a), -lv.V * Math.sin(lv.a)], [0, 0, 0], [0, 0, 0], null, null, Tr.fio); };
const L0 = live([0, 0, 0, 0]), R0 = rig([0, 0, 0, 0]);
console.log('flat: live force', L0.F.map((v) => (v * 1e3).toFixed(2)).join(' '), 'mN, moment', L0.M.map((v) => (v * 1e3).toFixed(3)).join(' '), '| rigid force', R0.F.map((v) => (v * 1e3).toFixed(2)).join(' '), 'moment', R0.M.map((v) => (v * 1e3).toFixed(3)).join(' '));
for (const [nm, a4] of [['wing +-3', [3, -3, 0, 0]], ['wing +-9', [9, -9, 0, 0]], ['wing +-15', [15, -15, 0, 0]], ['wing both +9', [9, 9, 0, 0]], ['tail +5', [0, 0, 5, 0]], ['tail -10', [0, 0, -10, 0]], ['fins +5', [0, 0, 0, 5]], ['fins +15', [0, 0, 0, 15]]]) {
  const a = a4.map((v) => v * D), L = live(a), R = rig(a), d = (X, X0, k) => ((X.M[k] - X0.M[k]) * 1e3).toFixed(3);
  console.log(nm.padEnd(13), '| change of the moments (pitch, roll, yaw), mN m: live', d(L, L0, 0), d(L, L0, 1), d(L, L0, 2), '| rigid', d(R, R0, 0), d(R, R0, 1), d(R, R0, 2), '| lift: live', ((L.F[2] - L0.F[2]) * 1e3).toFixed(2), 'rigid', ((R.F[2] - R0.F[2]) * 1e3).toFixed(2), 'mN');
}
