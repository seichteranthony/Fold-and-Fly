// A lab's study (build 156): which parts of the big plane hold a straight line? node tools/stab_study.js [span,nose[,tail] ...]
// The rigid plane's lateral modes for a set of built joints: the spiral root, the roll root and the Dutch roll, from the lattice's forces by finite differences.
const F = require('./lab_load.js')(undefined, ['proc/grown.js']), PHYS = F.PHYS, V3 = F.vec;
const B = F.grow.plane(process.env.STAGE || 'big daddy'), St = F.frame.make(B), Air = F.air.make(B, St), n = St.n, P = St.pos;
const allp = F.grown.props(St, null), pull = F.air.level(Air.L, St.mass * PHYS.g, { cg: [0, 0, 0], zs: allp.map((j) => P[j * 4 + 2]) }).pull;
function connected(b) { const par = new Int32Array(n), ms = new Float64Array(n), find = (i) => { while (par[i] !== i) { par[i] = par[par[i]]; i = par[i]; } return i; }; for (let i = 0; i < n; i++) par[i] = i;
  for (let k = 0; k < St.nS; k++) { const i = St.lnk[k * 4], j = St.lnk[k * 4 + 1]; if (b[i] && b[j]) { const ri = find(i), rj = find(j); if (ri !== rj) par[ri] = rj; } }
  let best = -1; for (let i = 0; i < n; i++) if (b[i]) ms[find(i)] += St.jointMass[i]; for (let i = 0; i < n; i++) if (b[i] && par[i] === i && (best < 0 || ms[i] > ms[best])) best = i; for (let i = 0; i < n; i++) if (b[i] && find(i) !== best) b[i] = 0; return b; }
function roots4(c) { // the roots of x^4 + c3 x^3 + c2 x^2 + c1 x + c0 by Durand-Kerner
  let z = [[1, 0], [0.4, 0.9], [-0.65, 0.72], [-0.9, -0.3]]; const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], div = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
  const sc = Math.max(1, Math.abs(c[3]), Math.sqrt(Math.abs(c[2])), Math.cbrt(Math.abs(c[1])), Math.pow(Math.abs(c[0]), 0.25)); z = z.map((q) => [q[0] * sc, q[1] * sc]);
  const f = (x) => { let r = [1, 0]; for (let k = 3; k >= 0; k--) { r = mul(r, x); r[0] += c[k]; } return r; };
  for (let it = 0; it < 400; it++) for (let i = 0; i < 4; i++) { let d = [1, 0]; for (let j = 0; j < 4; j++) if (j !== i) d = mul(d, sub(z[i], z[j])); z[i] = sub(z[i], div(f(z[i]), d)); }
  return z; }
function study(tag, built) {
  connected(built); const img = F.grown.image(St, built), vw = F.air.view(Air, St, built), pj = F.grown.props(St, built), o = { model: vw.model, cg: img.c, zs: pj.map((j) => P[j * 4 + 2]), pull: pull, M: img.M }, m = img.M, W = m * PHYS.g;
  const T = F.air.trim(Air.L, W, o), a = T.a, V = T.V, th = T.a + T.gam, cg = img.c;
  let Ixx = 0, Izz = 0, Ixz = 0; for (let i = 0; i < n; i++) if (built[i]) { const w = img.m[i], X = P[i * 4 + 1] - cg[1], Y = P[i * 4] - cg[0], Z = -(P[i * 4 + 2] - cg[2]); Ixx += w * (Y * Y + Z * Z); Izz += w * (X * X + Y * Y); Ixz += w * X * Z; } // aircraft axes: X forward (body y), Y right (body x), Z down (-body z)
  const at = (dv, dp, dr) => { const r = F.lattice.aero(vw.model, [dv, V * Math.cos(a), -V * Math.sin(a)], [0, dp, -dr], [0, 0, 0], null), Fb = r.F, Mb = [r.M[0] - (cg[1] * Fb[2] - cg[2] * Fb[1]), r.M[1] - (cg[2] * Fb[0] - cg[0] * Fb[2]), r.M[2] - (cg[0] * Fb[1] - cg[1] * Fb[0])]; return [Fb[0], Mb[1], -Mb[2]]; }; // Y, L (roll about forward), N (yaw about down)
  const d = (i, e) => { const u = [0, 0, 0], w = [0, 0, 0]; u[i] = e; w[i] = -e; const p = at(...u), q = at(...w); return p.map((x, k) => (x - q[k]) / (2 * e)); };
  const dv = d(0, 0.02), dp = d(1, 0.05), dr = d(2, 0.05), U0 = V * Math.cos(a), W0 = V * Math.sin(a), g = PHYS.g;
  // x = [v, p, r, phi]: m (v' + U0 r - W0 p) = Yv v + Yp p + Yr r + m g cos(th) phi; Ixx p' - Ixz r' = L; Izz r' - Ixz p' = N; phi' = p + r tan(th)
  const D = Ixx * Izz - Ixz * Ixz, Lr = (x) => (Izz * x[1] + Ixz * x[2]) / D, Nr = (x) => (Ixz * x[1] + Ixx * x[2]) / D;
  const A = [[dv[0] / m, dp[0] / m + W0, dr[0] / m - U0, g * Math.cos(th)], [Lr(dv), Lr(dp), Lr(dr), 0], [Nr(dv), Nr(dp), Nr(dr), 0], [0, 1, Math.tan(th), 0]];
  // the characteristic polynomial of a 4 by 4 by Faddeev-LeVerrier
  const mm = (X, Y) => X.map((r, i) => r.map((_, j) => { let s = 0; for (let k = 0; k < 4; k++) s += X[i][k] * Y[k][j]; return s; })), tr = (X) => X[0][0] + X[1][1] + X[2][2] + X[3][3], I4 = [0, 1, 2, 3].map((i) => [0, 1, 2, 3].map((j) => (i === j ? 1 : 0)));
  let Mk = I4, c = []; for (let k = 1; k <= 4; k++) { const AM = mm(A, Mk), ck = -tr(AM) / k; c.push(ck); Mk = AM.map((r, i) => r.map((x, j) => x + (i === j ? ck : 0))); } // x^4 + c[0] x^3 + c[1] x^2 + c[2] x + c[3]
  const z = roots4([c[3], c[2], c[1], c[0]]).sort((p, q) => Math.abs(p[1]) - Math.abs(q[1]) || Math.abs(p[0]) - Math.abs(q[0]));
  const real = z.filter((q) => Math.abs(q[1]) < 1e-6).map((q) => q[0]).sort((p, q) => Math.abs(p) - Math.abs(q)), cx = z.filter((q) => q[1] > 1e-6);
  const spiral = real.length ? real[0] : NaN;
  console.log(tag.padEnd(34), 'joints', String(img.joints).padStart(4), 'g', (m * 1000).toFixed(0).padStart(3), '| trim a', (a / F.D2R).toFixed(1), 'V', V.toFixed(2), 'gam', (T.gam / F.D2R).toFixed(1), '| Lv', (dv[1] * 1e3).toFixed(2), 'Nv', (dv[2] * 1e3).toFixed(2), 'Lp', (dp[1] * 1e3).toFixed(2), 'Lr', (dr[1] * 1e3).toFixed(2), 'Nr', (dr[2] * 1e3).toFixed(2), 'Np', (dp[2] * 1e3).toFixed(2), '| spiral', spiral.toFixed(3), spiral > 0 ? '(doubles in ' + (Math.log(2) / spiral).toFixed(1) + ' s)' : '(halves in ' + (-Math.log(2) / spiral).toFixed(1) + ' s)', '| roll', real.length > 1 ? real[real.length - 1].toFixed(1) : '-', '| dutch', cx.length ? cx[0][0].toFixed(2) + ' +- ' + cx[0][1].toFixed(2) + 'i' : real.join(' '));
}
const sel = (f) => { const b = new Uint8Array(n); for (let i = 0; i < n; i++) b[i] = f(P[i * 4], P[i * 4 + 1], P[i * 4 + 2], i) ? 1 : 0; return b; };
const partOf = new Array(n).fill(''); for (let k = 0; k < St.nS; k++) for (const j of [St.lnk[k * 4], St.lnk[k * 4 + 1]]) if (!partOf[j] || St.part[k] === 'fin') partOf[j] = St.part[k];
study('whole', sel(() => true));
study('start 0.30, nose 0.75', sel((x, y) => Math.abs(x) <= 0.30 + 1e-6 && y <= 0.75 + 1e-6));
study('start, no fins', sel((x, y, z, i) => Math.abs(x) <= 0.30 + 1e-6 && y <= 0.75 + 1e-6 && partOf[i] !== 'fin'));
for (const X0 of [0.4, 0.5, 0.6, 0.7, 0.85]) study('span ' + X0 + ', nose ' + (X0 < 0.6 ? 0.75 : 0.85), sel((x, y) => Math.abs(x) <= X0 + 1e-6 && y <= (X0 < 0.6 ? 0.75 : 0.85) + 1e-6));
if (process.argv[2]) for (const s of process.argv.slice(2)) { const [X0, Y0, Y1] = s.split(',').map(Number); study('span ' + X0 + ' y ' + Y1 + '..' + Y0, sel((x, y) => Math.abs(x) <= X0 + 1e-6 && y <= Y0 + 1e-6 && y >= (Y1 === undefined ? -9 : Y1))); }
