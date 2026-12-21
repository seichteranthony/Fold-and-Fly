// a plane of hulls along its growth: at each ring the plane as it stands (rigid), its balance point, its props, and the auto trim's flight
// node hulls_trim.js DESIGN_JSON [pull as a share of the whole design's level pull, 1] [rings: 'all' or a list '0,2,5']
const F = require('./lab_load.js')(undefined, ['proc/grown.js', 'proc/trim.js']);
const D = JSON.parse(process.argv[2]), share = +(process.argv[3] || 1), B = F.grow.plane(D), St = F.frame.make(B), P = St.pos, g = F.PHYS.g, deg = (v) => (v * 180 / Math.PI).toFixed(1);
if (process.env.PACE_NOSE) F.grown.PACE.nose = +process.env.PACE_NOSE; if (process.env.PACE_TAIL) F.grown.PACE.tail = +process.env.PACE_TAIL;
const t0 = Date.now(), Air = F.air.make(B, St), Tr = F.trim.make(St, Air), start = F.grown.start(St), rk = F.grown.ranks(St, start), R = F.grown.rings(St), Z = F.grown.zones(St);
const zs = []; for (const fr of St.props) for (const j of fr) zs.push(P[j * 4 + 2]);
const lv = F.air.level(Air.L, St.mass * g, { cg: [0, 0, 0], zs: zs }), pull = lv.pull * share;
console.log('whole: ' + St.n + ' joints, ' + (St.mass * 1000).toFixed(1) + ' g, margin ' + B.frameMargin.toFixed(3) + ', level at ' + lv.V.toFixed(2) + ' m/s, keel ' + deg(lv.a) + ' deg, ' + (lv.pull * 1000).toFixed(1) + ' mN a prop on ' + zs.length + ' props | rings ' + R + (Z ? ', zones: base ' + Array.from(Z.base) + ' rings ' + Array.from(Z.nR) : '') + ' | lattice ' + Air.L.model.N + ' panels (' + (Date.now() - t0) + ' ms)');
const want = process.argv[4] && process.argv[4] !== 'all' ? process.argv[4].split(',').map(Number) : null;
for (let r = 0; r <= R; r++) { if (want && want.indexOf(r) < 0) continue;
  const b = new Uint8Array(St.n); let nb = 0; for (let i = 0; i < St.n; i++) { b[i] = start[i] || rk.joint[i] <= r ? 1 : 0; nb += b[i]; }
  const img = F.grown.image(St, b), pj = F.grown.props(St, b), t1 = Date.now(), tr = F.trim.solve(Tr, { on: b, c: img.c, M: img.M, mrk: img.mrk }, pull);
  let parts = 0; for (let q = 0; q < St.nS + St.nQ; q++) if (rk.ring[q] === r) parts++;
  console.log('ring ' + String(r).padStart(2) + ': ' + String(parts).padStart(3) + ' parts, ' + nb + ' joints, ' + (img.M * 1000).toFixed(1) + ' g, cg x ' + (img.c[0] * 1000).toFixed(0) + ' y ' + (img.c[1] * 1000).toFixed(0) + ' mm, props ' + pj.length + ' | ' +
    (tr.ok ? tr.end + ': keel ' + deg(tr.a) + ', ' + tr.V.toFixed(2) + ' m/s, path ' + deg(tr.gam) + ', ' + (tr.beta !== undefined ? 'slip ' + deg(tr.beta) : '') + (tr.bank !== undefined ? ' bank ' + deg(tr.bank) : '') + ' | wing ' + deg(tr.raw[0]) + ' tail ' + deg(tr.raw[2]) + ' fins ' + deg(tr.raw[3]) + ' | use ' + tr.use.toFixed(2) : 'NO BALANCE (' + tr.end + ', left ' + tr.rn.toExponential(1) + ')') + ' | ' + tr.calls + ' calls, ' + (Date.now() - t1) + ' ms');
}
