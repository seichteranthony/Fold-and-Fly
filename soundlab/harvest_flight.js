// The sound lab's harvest of steady flight: a plane that glides with its props still, on the CPU step with the air and its auto trim (as tools/fly_trim.js), through build 94's gusts
// (shared/phys.js's wind: a turbulence of canopyGust, and gusts of its lengths and peaks). It keeps the plane's flex in its own frame, and the curves that the sounds follow: the airspeed,
// the strain that moves in the sticks (the creak) and in the paper (the ripple).
// Usage, from the repository's folder: node soundlab/harvest_flight.js FORM NAME [seconds, 18]      FORM 0 the start plane, 8 the whole plane
const fs = require('fs'), path = require('path'), v8 = require('v8');
const F = require('../tools/lab_load.js')(undefined, ['proc/grown.js', 'proc/spider.js', 'proc/trim.js']), PHYS = F.PHYS, h = 1 / F.TIME.rate, D = F.D2R, EN = F.energy;
const FORM = +(process.argv[2] || 0), NAME = process.argv[3] || 'small', SECS = +(process.argv[4] || 18), OUT = process.env.OUT || path.join(__dirname, 'data'), PEAK = +(process.env.PEAK || 1);
const t0 = Date.now(), B = F.grow.plane('matchstick plane'), St = F.frame.make(B), Air = F.air.make(B, St), Lv0 = F.levels.make(St), n = St.n, nS = St.nS, Pd = St.pos;
const built = FORM === 0 ? F.grown.start(St) : F.grown.whole(St, FORM), img = F.grown.image(St, built, FORM), Tr = F.trim.make(St, Air), r0 = F.trim.solve(Tr, { on: built, c: img.c, M: img.M, mrk: img.mrk }, 0);
console.log(NAME + ': ' + (img.M * 1000).toFixed(1) + ' g, the glide ' + (r0.ok ? r0.V.toFixed(2) + ' m/s, path ' + (r0.gam / D).toFixed(1) + ' degrees' : 'NO BALANCE'));
const run = (g) => { let r; do r = g.next(); while (!r.done); return r.value; }, LvI = F.levels.make(St, { brk: img.mrk, lab: img.lab, gone: img.gone, whisk: Lv0.whisk });
const O = F.cpuStep.make(St, Lv0), A = F.cpuAir.make(St, Air.L); O.home = { img: img, Lv: LvI }; F.cpuStep.home(O, F.trim.start(r0, F.world.numbers(St).Wd)); F.cpuAir.home(A, run(F.air.blocks(Air, St, img)));
const K = F.keeper.make(); for (let i = 0; i < 4; i++) { K[20 + i] = r0.d[i]; K[11 + i] = r0.d[i]; } K[36] = r0.bank || 0; K[40] = r0.split || 0; K[41] = K[40]; K[27] = 1; K[34] = r0.V;
const on = (i) => !O.gone[i] && O.pc.lab[i] === O.pc.main;
// the wind: port/b94/flight.js's eddies (2 to 30 m) and its gusts, along the way that the plane flies
const W = PHYS.wind; let ws = 1234; const wr = () => { ws = (ws * 1103515245 + 12345) % 2147483648; return ws / 2147483648; }, modes = [];
for (let i = 0; i < 9; i++) { const lam = W.gustMin * Math.pow(W.gustMax / W.gustMin, i / 8); modes.push({ k: 2 * Math.PI / lam, a: [wr() - 0.5, wr() - 0.5, wr() - 0.5], ph: wr() * 2 * Math.PI, w: Math.pow(lam / W.gustMax, 1 / 3) }); }
const wn = Math.sqrt(modes.reduce((s, m) => s + m.w * m.w * (m.a[0] ** 2 + m.a[1] ** 2 + m.a[2] ** 2) / 2, 0) / 3), GUSTS = [{ s: 14, L: 18, A: [0.5, 0.1, 0.4] }, { s: 46, L: 24, A: [-0.7, -0.1, 0.5] }];
const windAt = (s) => { const o = [0, 0, 0]; for (const m of modes) { const q = Math.sin(m.k * s + m.ph) * m.w; for (let c = 0; c < 3; c++) o[c] += m.a[c] * q * W.canopyGust / wn; } for (const g of GUSTS) { const u = s - g.s; if (u > 0 && u < g.L) { const b = 0.5 * (1 - Math.cos(2 * Math.PI * u / g.L)); for (let c = 0; c < 3; c++) o[c] += PEAK * g.A[c] * b; } } return o; };
const LK = EN.make(), El = new Float64Array(St.nL), bankQ = [], pose = [], cv = [], idx = []; for (let i = 0; i < n; i++) if (on(i)) idx.push(i);
const wob = new Float32Array(St.nL); let s = 0, E0 = -1;
for (let k = 1; k <= Math.round(SECS / h); k++) {
  { const R = A.R; bankQ.push(Math.atan2(-R[6], R[8]) * Math.min(1, Math.hypot(R[6], R[8]))); K[26] = bankQ.length > F.TIME.lag ? bankQ.shift() : 0; } F.keeper.flaps(K, null, true);
  let M = 0; const v = [0, 0, 0], c = [0, 0, 0]; for (const i of idx) { const w = O.m[i]; M += w; for (let d = 0; d < 3; d++) { v[d] += w * O.v[i * 3 + d]; c[d] += w * O.x[i * 3 + d]; } } for (let d = 0; d < 3; d++) { v[d] /= M; c[d] /= M; }
  const V = Math.hypot(...v); K[34] = V; s += V * h; const wd = windAt(s), Va = Math.hypot(v[0] - wd[0], v[1] - wd[1], v[2] - wd[2]);
  F.cpuAir.forces(A, O, wd, 0, 0); F.cpuStep.step(O, { acc: [0, 0, -PHYS.g], air: A, flap: [K[11], K[12], K[13], K[14], K[41]] });
  let dS = 0, dP = 0, E = 0; for (let l = 0; l < St.nL; l++) { const a = St.lnk[l * 4], b = St.lnk[l * 4 + 1]; if (!on(a) || !on(b) || (l < nS && (O.brk[l] & 64))) continue; const e = EN.link(St, l, O.x, O.q, LK, St.kg, St.kt, null, O.brk).E; const d = Math.abs(e - El[l]); if (l < nS) dS += d; else dP += d; El[l] = e; E += e; }
  const R = A.R; cv.push([k * h, V, Va, E, E0 < 0 ? 0 : dS / h, E0 < 0 ? 0 : dP / h, Math.atan2(-R[6], R[8]), Math.asin(Math.max(-1, Math.min(1, R[7]))), wd[0], wd[1], wd[2]]); E0 = E;
  if (k % 2 === 0) { const p = new Float32Array(idx.length * 3); idx.forEach((i, q) => { const d = [O.x[i * 3] - c[0], O.x[i * 3 + 1] - c[1], O.x[i * 3 + 2] - c[2]]; for (let u = 0; u < 3; u++) p[q * 3 + u] = R[u] * d[0] + R[3 + u] * d[1] + R[6 + u] * d[2]; }); pose.push({ t: k * h, p: p, R: Float64Array.from(R), c: c }); }
  if (k % 120 === 0) { let br = 0; for (let q = 0; q < nS; q++) if (O.brk[q] & 39 && !(O.brk[q] & 64)) br++; console.log(NAME + ' ' + (k * h).toFixed(1) + ' s: V ' + V.toFixed(2) + ' air ' + Va.toFixed(2) + ' sink ' + (-v[2]).toFixed(2) + ' roll ' + (Math.atan2(-R[6], R[8]) / D).toFixed(1) + ' pitch ' + (Math.asin(R[7]) / D).toFixed(1) + ' strain ' + (E * 1000).toFixed(2) + ' mJ, moves ' + (cv[cv.length - 1][4] * 1000).toFixed(1) + ' and paper ' + (cv[cv.length - 1][5] * 1000).toFixed(1) + ' mW, broken ' + br + ', ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s'); }
}
fs.writeFileSync(path.join(OUT, 'raw_fly_' + NAME + '.bin'), v8.serialize({ name: NAME, form: FORM, M: img.M, V: r0.V, idx: idx, pose: pose, cv: cv, pos: Float32Array.from(Pd), secs: (Date.now() - t0) / 1000 }));
console.log(NAME + ': ' + cv.length + ' slots in ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s on the CPU');
