// The forms of the matchstick plane (build 205), each as a rigid plane of its own: its weight, its margin, its level flight with all its engines, the flight with each engine down in turn (the hamster winds
// it), and its lateral modes. node tools/forms_study.js [forms, '0,1,2'] [changes of the design as JSON]
const F = require('./lab_load.js')(undefined, ['proc/grown.js', 'proc/trim.js']), g = F.PHYS.g, D = Math.PI / 180, V3 = F.vec;
const name = process.env.STAGE || 'matchstick plane', base = F.grow.GROW.stages.find((s) => s.name === name), o = Object.assign({}, base, process.argv[3] ? JSON.parse(process.argv[3]) : {});
const B = F.grow.plane(o), list = (process.argv[2] || '0,1,2,3,4,5,6,7,8').split(',').map(Number), deg = (v) => (v / D).toFixed(1);
function roots4(c) { let z = [[1, 0], [0.4, 0.9], [-0.65, 0.72], [-0.9, -0.3]]; const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], div = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
  const sc = Math.max(1, Math.abs(c[3]), Math.sqrt(Math.abs(c[2])), Math.cbrt(Math.abs(c[1])), Math.pow(Math.abs(c[0]), 0.25)); z = z.map((q) => [q[0] * sc, q[1] * sc]);
  const f = (x) => { let r = [1, 0]; for (let k = 3; k >= 0; k--) { r = mul(r, x); r[0] += c[k]; } return r; };
  for (let it = 0; it < 400; it++) for (let i = 0; i < 4; i++) { let d = [1, 0]; for (let j = 0; j < 4; j++) if (j !== i) d = mul(d, sub(z[i], z[j])); z[i] = sub(z[i], div(f(z[i]), d)); } return z; }
function modes(St, vw, img, a, V, th) { // the rigid plane's lateral modes about the flight a, V, th (tools/stab_study.js's)
  const n = St.n, P = St.pos, cg = img.c, m = img.M; let Ixx = 0, Izz = 0, Ixz = 0;
  for (let i = 0; i < n; i++) if (img.built[i]) { const w = img.m[i], X = P[i * 4 + 1] - cg[1], Y = P[i * 4] - cg[0], Z = -(P[i * 4 + 2] - cg[2]); Ixx += w * (Y * Y + Z * Z); Izz += w * (X * X + Y * Y); Ixz += w * X * Z; }
  const at = (dv, dp, dr) => { const r = F.lattice.aero(vw, [dv, V * Math.cos(a), -V * Math.sin(a)], [0, dp, -dr], [0, 0, 0], null), Fb = r.F, Mb = [0, r.M[1] - (cg[2] * Fb[0] - cg[0] * Fb[2]), r.M[2] - (cg[0] * Fb[1] - cg[1] * Fb[0])]; return [Fb[0], Mb[1], -Mb[2]]; };
  const d = (i, e) => { const u = [0, 0, 0], w = [0, 0, 0]; u[i] = e; w[i] = -e; const p = at(...u), q = at(...w); return p.map((x, k) => (x - q[k]) / (2 * e)); };
  const dv = d(0, 0.02), dp = d(1, 0.05), dr = d(2, 0.05), U0 = V * Math.cos(a), W0 = V * Math.sin(a), E = Ixx * Izz - Ixz * Ixz, Lr = (x) => (Izz * x[1] + Ixz * x[2]) / E, Nr = (x) => (Ixz * x[1] + Ixx * x[2]) / E;
  const A = [[dv[0] / m, dp[0] / m + W0, dr[0] / m - U0, g * Math.cos(th)], [Lr(dv), Lr(dp), Lr(dr), 0], [Nr(dv), Nr(dp), Nr(dr), 0], [0, 1, Math.tan(th), 0]];
  const mm = (X, Y) => X.map((r) => r.map((_, j) => { let s = 0; for (let k = 0; k < 4; k++) s += r[k] * Y[k][j]; return s; })), tr = (X) => X[0][0] + X[1][1] + X[2][2] + X[3][3], I4 = [0, 1, 2, 3].map((i) => [0, 1, 2, 3].map((j) => (i === j ? 1 : 0)));
  let Mk = I4, c = []; for (let k = 1; k <= 4; k++) { const AM = mm(A, Mk), ck = -tr(AM) / k; c.push(ck); Mk = AM.map((r, i) => r.map((x, j) => x + (i === j ? ck : 0))); }
  const z = roots4([c[3], c[2], c[1], c[0]]), real = z.filter((q) => Math.abs(q[1]) < 1e-6).map((q) => q[0]).sort((p, q) => Math.abs(p) - Math.abs(q)), cx = z.filter((q) => q[1] > 1e-6);
  return 'spiral ' + (real.length ? real[0].toFixed(3) : '-') + ', roll ' + (real.length > 1 ? real[real.length - 1].toFixed(1) : '-') + ', Dutch roll ' + cx.map((q) => q[0].toFixed(2) + ' +- ' + q[1].toFixed(2) + 'i').join(' and '); }
const R = {}; let pull0 = 0;
for (const f of list) {
  const b = F.grow.form(B, f), St = F.frame.make(b), Air = F.air.make(b, St), Tr = F.trim.make(St, Air), on = new Uint8Array(St.n).fill(1), img = F.grown.image(St, on), np = F.grow.neutral(b, St.cg), sx = { on: on, c: img.c, M: img.M, mrk: img.mrk };
  let x0 = 9, x1 = -9; for (let i = 0; i < St.n; i++) { x0 = Math.min(x0, St.pos[i * 4]); x1 = Math.max(x1, St.pos[i * 4]); }
  const lv0 = F.trim.level(Tr, sx, F.air.design(Air, St).pull), tr = lv0.r, vw = F.air.view(Air, St, on).model;
  console.log('form ' + f + ' (' + [1, 2, 2, 3, 3, 4, 4, 5, 5][f] + ' engine' + (f ? 's' : '') + (f && f % 2 === 0 ? ', cabin up' : '') + '): ' + St.nS + ' sticks, ' + St.nQ + ' squares, ' + (St.mass * 1000).toFixed(1) + ' g, span ' + (x1 - x0).toFixed(2) + ' m, ' + Air.N + ' panels, ' + Air.L.model.surfaces.length + ' surfaces, margin ' + (-np.np / np.mac).toFixed(3) + ' (chord ' + np.mac.toFixed(3) + ')');
  const say = (t, l) => { const r = l.r; console.log('   ' + t.padEnd(16) + (r.ok ? r.end + ', ' + r.V.toFixed(2) + ' m/s, pull a prop ' + (1000 * l.pull).toFixed(0) + ' mN, keel ' + deg(r.a) + ', bank ' + deg(r.bank) + ' | wing ' + deg(r.raw[0]) + ' tail ' + deg(r.raw[2]) + ' fins ' + deg(r.raw[3]) + ' dif ' + (r.dif || 0).toFixed(2) + ' | use ' + r.use.toFixed(2) : 'NO BALANCE (' + r.end + ')')); };
  say('all engines', lv0); if (tr.ok) console.log('   modes: ' + modes(St, vw, img, tr.a, tr.V, tr.th));
  if (St.props.length > 1 && !process.env.QUICK) for (let t = 0; t < St.props.length; t++) { const mrk = Uint32Array.from(img.mrk); mrk[St.keels[t][0]] |= 64; say('engine at ' + (St.propX[t] < -0.01 ? 'left' : St.propX[t] > 0.01 ? 'right' : 'middle') + ' ' + (1000 * St.propX[t]).toFixed(0) + ' down', F.trim.level(Tr, { on: on, c: img.c, M: img.M, mrk: mrk }, lv0.pull)); }
}
