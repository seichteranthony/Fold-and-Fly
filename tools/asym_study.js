// The start plane with one side's first rings built as bare sticks (no paper), as a rigid plane: the yaw and roll moments at the start plane's trim, and the sideslip and the rudder they ask for.
const F = require('./lab_load.js')(undefined, ['proc/grown.js']), PHYS = F.PHYS;
const B = F.grow.plane('big daddy'), St = F.frame.make(B), Air = F.air.make(B, St), n = St.n, P = St.pos, L = Air.L, m = L.model, N = L.N;
const built = F.grown.start(St), img = F.grown.image(St, built), rk = F.grown.ranks(St, built), allp = F.grown.props(St, null), pull = F.air.level(Air.L, St.mass * PHYS.g, { cg: [0, 0, 0], zs: allp.map((j) => P[j * 4 + 2]) }).pull;
const vw0 = F.air.view(Air, St, built), pj = F.grown.props(St, built), o0 = { model: vw0.model, cg: img.c, zs: pj.map((j) => P[j * 4 + 2]), pull: pull, M: img.M }, T = F.air.trim(Air.L, img.M * PHYS.g, o0);
function viewOf(b, paper) { // joints b built; paper(k): panel k has its paper
  const panels = m.panels.map((p) => Object.assign({}, p)), cov = new Uint8Array(N); for (let k = 0; k < N; k++) { let on = true; for (let e = 0; e < 4; e++) if (!b[L.host[k * 4 + e]]) on = false; if (!on || !paper(k)) { panels[k].fill = 0; cov[k] = 1; } }
  const v = Object.assign({}, m, { panels: panels, b: new Float64Array(N), G: new Float64Array(N), ws: new Float64Array(N), T: new Float64Array(m.nStrips), Ns: new Float64Array(m.nStrips), KJ: new Float64Array(3 * N), pn: new Float64Array(N), pf: new Float64Array(3 * N), nrm: panels.map((p) => p.n), Rmap: new Map(), dk: null });
  F.lattice.deadPanels({ model: v, fillCov: cov }); const dead = new Array(m.sticks.length).fill(true); for (let k = 0; k < St.nS; k++) if (b[St.lnk[k * 4]] && b[St.lnk[k * 4 + 1]]) dead[St.from[k]] = false; v.dead = dead;
  v.cover = m.cover.filter((c, t) => { const q = L.coverSq[t]; if (q < 0) return true; for (let e = 0; e < 4; e++) if (!b[St.sq[q * 8 + e]]) return false; return paper(-1 - q); }); return v; }
const mom = (v, dv, cg) => { const r = F.lattice.aero(v, [dv, T.V * Math.cos(T.a), -T.V * Math.sin(T.a)], [0, 0, 0], [0, 0, 0], null), Fb = r.F; return { Y: Fb[0], Lr: r.M[1] - (cg[2] * Fb[0] - cg[0] * Fb[2]), Nz: -(r.M[2] - (cg[0] * Fb[1] - cg[1] * Fb[0])), D: -Fb[1] }; };
const base = mom(vw0.model, 0, img.c), dB = mom(vw0.model, 0.05, img.c), Nv = (dB.Nz - base.Nz) / 0.05, Lv = (dB.Lr - base.Lr) / 0.05;
console.log('start plane at its trim', (T.a / F.D2R).toFixed(2), 'deg', T.V.toFixed(3), 'm/s | drag', (base.D * 1000).toFixed(0), 'mN | Nv', (Nv * 1000).toFixed(1), 'Lv', (Lv * 1000).toFixed(1), 'mN m per m/s');
for (const rings of [1, 2, 3]) for (const what of ['sticks', 'paper']) {
  const b = built.slice(), isNew = new Uint8Array(n); let ns = 0, mass = 0, mx = 0;
  for (let i = 0; i < n; i++) if (!built[i] && rk.joint[i] <= rings && P[i * 4] < -0.005) { b[i] = 1; isNew[i] = 1; }
  { const ib = F.grown.image(St, b); mass = ib.M - img.M; mx = ib.M * ib.c[0] - img.M * img.c[0]; } // build 170: the new parts' mass, as the images of the two planes hold it (proc/frame.js's masses)
  for (let k = 0; k < St.nS; k++) if (b[St.lnk[k * 4]] && b[St.lnk[k * 4 + 1]] && (isNew[St.lnk[k * 4]] || isNew[St.lnk[k * 4 + 1]])) ns++;
  const v = viewOf(b, (k) => what === 'paper' || (k >= 0 ? ![0, 1, 2, 3].some((e) => isNew[L.host[k * 4 + e]]) : ![0, 1, 2, 3].some((e) => isNew[St.sq[(-1 - k) * 8 + e]]))), r = mom(v, 0, img.c);
  const dN = r.Nz - base.Nz, dL = r.Lr - base.Lr + mx * PHYS.g * Math.cos(T.a + T.gam) * -1; // the weight's roll about the start plane's balance point: a mass at -x pulls the left side down (a roll about +y: negative)
  console.log(rings, 'rings on the left as', what, '|', ns, 'sticks,', (mass * 1000).toFixed(1), 'g | yaw', (dN * 1000).toFixed(2), 'mN m (sideslip', (dN / Nv / T.V / F.D2R).toFixed(2), 'deg holds it) | roll from the air', ((r.Lr - base.Lr) * 1000).toFixed(2), 'and from the weight', (-mx * PHYS.g * 1000).toFixed(2), 'mN m | drag +', ((r.D - base.D) * 1000).toFixed(1), 'mN');
}
