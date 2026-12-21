// A lab's study (build 159): a stage of the growth as a rigid plane at each span of its growth, and a scan of one-hull designs.
// make(stage) builds a stage (a name, or an object of proc/grow.js's stage numbers). study(X, w, t) takes the joints within w bays of the middle line (a tail's joints within t bays) and
// gives the plane's margin (sm), its level flight (V m/s, a degrees to the keel, pull mN), the spiral root and the Dutch roll, and its glide.
// The scan: node tools/stage_scan.js '{"half":6,"inc":[3,4],"T1":[3],"tc":2,"arm":[3],"K":[11,12],"dih":[12],"fin":[1],"path":[[4,1],[5,1],[6,1]]}'
// (inc the wing's angle, T1 the tail's half span, tc its chord, arm its place behind the wing, K the keel's reach, path the spans to study and the share of the tail that is built at each)
const F = require('./lab_load.js')(undefined, ['proc/grown.js']), PHYS = F.PHYS, p = 0.048, g = PHYS.g;
function roots4(c) { let z = [[1, 0], [0.4, 0.9], [-0.65, 0.72], [-0.9, -0.3]]; const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], div = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
  const sc = Math.max(1, Math.abs(c[3]), Math.sqrt(Math.abs(c[2])), Math.cbrt(Math.abs(c[1])), Math.pow(Math.abs(c[0]), 0.25)); z = z.map((q) => [q[0] * sc, q[1] * sc]);
  const f = (x) => { let r = [1, 0]; for (let k = 3; k >= 0; k--) { r = mul(r, x); r[0] += c[k]; } return r; };
  for (let it = 0; it < 400; it++) for (let i = 0; i < 4; i++) { let d = [1, 0]; for (let j = 0; j < 4; j++) if (j !== i) d = mul(d, sub(z[i], z[j])); z[i] = sub(z[i], div(f(z[i]), d)); }
  return z; }
function make(o) { const B = F.grow.plane(o), St = F.frame.make(B), Air = F.air.make(B, St), n = St.n, P = St.pos;
  const tailJ = new Uint8Array(n), wingJ = new Uint8Array(n); for (let k = 0; k < St.nS; k++) for (const j of [St.lnk[k * 4], St.lnk[k * 4 + 1]]) { const q = St.part[k]; if (q === 'tail' || q === 'fin') tailJ[j] = 1; if (q === 'wing' || q === 'spar') wingJ[j] = 1; }
  const allp = F.grown.props(St, null), lv = F.air.level(Air.L, St.mass * g, { cg: [0, 0, 0], zs: allp.map((j) => P[j * 4 + 2]) });
  return { B: B, St: St, Air: Air, n: n, P: P, tailJ: tailJ, wingJ: wingJ, pull: lv.pull, lv: lv }; }
function connected(X, b) { const St = X.St, n = X.n, par = new Int32Array(n), ms = new Float64Array(n), find = (i) => { while (par[i] !== i) { par[i] = par[par[i]]; i = par[i]; } return i; }; for (let i = 0; i < n; i++) par[i] = i;
  for (let k = 0; k < St.nS; k++) { const i = St.lnk[k * 4], j = St.lnk[k * 4 + 1]; if (b[i] && b[j]) { const ri = find(i), rj = find(j); if (ri !== rj) par[ri] = rj; } }
  let best = -1; for (let i = 0; i < n; i++) if (b[i]) ms[find(i)] += St.jointMass[i]; for (let i = 0; i < n; i++) if (b[i] && par[i] === i && (best < 0 || ms[i] > ms[best])) best = i; for (let i = 0; i < n; i++) if (b[i] && find(i) !== best) b[i] = 0; return b; }
function study(X, w, t, pull) { const St = X.St, Air = X.Air, n = X.n, P = X.P, built = new Uint8Array(n); for (let i = 0; i < n; i++) built[i] = Math.abs(P[i * 4]) <= (X.tailJ[i] && !X.wingJ[i] ? t : w) * p + 1e-6 ? 1 : 0;
  connected(X, built); const img = F.grown.image(St, built), vw = F.air.view(Air, St, built), pj = F.grown.props(St, built), oo = { model: vw.model, cg: img.c, zs: pj.map((j) => P[j * 4 + 2]), pull: pull === undefined ? X.pull : pull, M: img.M }, m = img.M, W = m * g, cg = img.c;
  const L1 = F.air.level(Air.L, W, oo), a = L1.a, V = L1.V, th = a;
  let Ixx = 0, Izz = 0, Ixz = 0; for (let i = 0; i < n; i++) if (built[i]) { const ww = img.m[i], Xx = P[i * 4 + 1] - cg[1], Y = P[i * 4] - cg[0], Z = -(P[i * 4 + 2] - cg[2]); Ixx += ww * (Y * Y + Z * Z); Izz += ww * (Xx * Xx + Y * Y); Ixz += ww * Xx * Z; }
  const at = (dv, dp, dr) => { const r = F.lattice.aero(vw.model, [dv, V * Math.cos(a), -V * Math.sin(a)], [0, dp, -dr], [0, 0, 0], null), Fb = r.F, Mb = [r.M[0] - (cg[1] * Fb[2] - cg[2] * Fb[1]), r.M[1] - (cg[2] * Fb[0] - cg[0] * Fb[2]), r.M[2] - (cg[0] * Fb[1] - cg[1] * Fb[0])]; return [Fb[0], Mb[1], -Mb[2]]; };
  const d = (i, e) => { const u = [0, 0, 0], q = [0, 0, 0]; u[i] = e; q[i] = -e; const pp = at(...u), qq = at(...q); return pp.map((x, k) => (x - qq[k]) / (2 * e)); };
  const dv = d(0, 0.02), dp = d(1, 0.05), dr = d(2, 0.05), U0 = V * Math.cos(a), W0 = V * Math.sin(a), D = Ixx * Izz - Ixz * Ixz, Lr = (x) => (Izz * x[1] + Ixz * x[2]) / D, Nr = (x) => (Ixz * x[1] + Ixx * x[2]) / D;
  const A = [[dv[0] / m, dp[0] / m + W0, dr[0] / m - U0, g * Math.cos(th)], [Lr(dv), Lr(dp), Lr(dr), 0], [Nr(dv), Nr(dp), Nr(dr), 0], [0, 1, Math.tan(th), 0]];
  const mm = (Xm, Y) => Xm.map((r, i) => r.map((_, j) => { let s = 0; for (let k = 0; k < 4; k++) s += Xm[i][k] * Y[k][j]; return s; })), tr = (Xm) => Xm[0][0] + Xm[1][1] + Xm[2][2] + Xm[3][3], I4 = [0, 1, 2, 3].map((i) => [0, 1, 2, 3].map((j) => (i === j ? 1 : 0)));
  let Mk = I4, c = []; for (let k = 1; k <= 4; k++) { const AM = mm(A, Mk), ck = -tr(AM) / k; c.push(ck); Mk = AM.map((r, i) => r.map((x, j) => x + (i === j ? ck : 0))); }
  const z = roots4([c[3], c[2], c[1], c[0]]), real = z.filter((q) => Math.abs(q[1]) < 1e-6).map((q) => q[0]).sort((x, y) => Math.abs(x) - Math.abs(y)), cx = z.filter((q) => q[1] > 1e-6), worst = Math.max(...z.map((q) => q[0]));
  const nat = (al) => { const r = F.lattice.aero(vw.model, [0, 5 * Math.cos(al), -5 * Math.sin(al)], [0, 0, 0], [0, 0, 0], null), Fb = r.F; return { L: Fb[2] * Math.cos(al) + Fb[1] * Math.sin(al), M: r.M[0] - (cg[1] * Fb[2] - cg[2] * Fb[1]) }; }, n1 = nat(2 * F.D2R), n2 = nat(6 * F.D2R), sm = -((n2.M - n1.M) / (n2.L - n1.L)) / 0.216;
  const G0 = F.air.trim(Air.L, W, Object.assign({}, oo, { pull: 0 }));
  return { joints: img.joints, g: m * 1000, sm: sm, V: V, a: a / F.D2R, pull: L1.pull * 1000, spiral: real.length ? real[0] : NaN, worst: worst, dutch: cx.length ? cx[0] : null, glide: 1 / Math.tan(-G0.gam), Vg: G0.V, Ixx: Ixx, rn: L1.rn }; }
const fmt = (r) => 'sm ' + r.sm.toFixed(2) + ' V ' + r.V.toFixed(2) + ' a ' + r.a.toFixed(1) + ' T ' + r.pull.toFixed(0) + ' sp ' + (r.spiral > 0 ? '+' : '') + r.spiral.toFixed(2) + (r.worst > 0.05 ? ' !' + r.worst.toFixed(2) : '') + (r.dutch ? ' dr ' + r.dutch[0].toFixed(1) + '/' + r.dutch[1].toFixed(1) : ' dr -') + ' ' + r.g.toFixed(0) + 'g';
module.exports = { make: make, study: study, fmt: fmt, F: F };
if (require.main === module) {
  const base = { props: 1, single: true, windows: 0, rows: 2, bands: 26 }, args = JSON.parse(process.argv[2] || '{}');
  const half = args.half || 8, w0 = args.w0 || 4, path = args.path || [[4, 0.5], [6, 0.75], [8, 1]];
  for (const inc of args.inc || [1.5, 3]) for (const T1 of args.T1 || [4, 6]) for (const arm of args.arm || [3, 5]) for (const dih of args.dih || [8]) for (const fin of args.fin || [2]) for (const K of args.K || [6, 8, 10, 12, 14]) {
    const o = Object.assign({}, base, { name: 'x', inc: inc, half: half, flat: args.flat === undefined ? 1 : args.flat, strutAt: args.strutAt || half, dih: [dih, args.dih2 === undefined ? dih : args.dih2], tailArm: arm, tailHalf: T1, tailChord: args.tc || 2, finRows: fin, keel: K, keelMin: K }, args.spars ? { spars: args.spars } : {}, args.extra || {});
    let X; try { X = make(o); } catch (e) { console.log('fail', JSON.stringify(o), String(e).slice(0, 100)); continue; }
    const rows = path.map(([w, f]) => { try { return study(X, w, Math.max(1, Math.round(T1 * f))); } catch (e) { return null; } });
    console.log(('inc ' + inc + ' T ' + T1 + ' arm ' + arm + ' dih ' + dih + ' fin ' + fin + ' K ' + K).padEnd(40) + (X.St.mass * 1000).toFixed(0) + 'g len ' + ((14 + 0) && (Math.max(...Array.from({ length: X.n }, (_, i) => X.P[i * 4 + 1])) - Math.min(...Array.from({ length: X.n }, (_, i) => X.P[i * 4 + 1]))).toFixed(2)) + ' | ' + rows.map((r, i) => 'w' + path[i][0] + ': ' + (r ? fmt(r) : 'x')).join(' | '));
  }
}
