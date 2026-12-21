// Reference only, from the build 94 session (see FBF_handoff_restart.md, M1). It ran against a probe copy of build 94's flight.js that exported more internals, so it does not run from this folder.
// A live frame, as a feasibility check: every joint a point mass, every stick and paper tie a stiff link that gives way past what
// its glue holds (XPBD with small steps). The plane flies into a tree trunk at its left engine. Cost per step, and the wreck.
process.chdir('/home/claude/fbf/src'); global.FBF = require('/home/claude/fbf/src/engine.js');
const F = require(__dirname + '/../p5/flight_p94.js'), I = F._internal, C = F.PHYS.build;
const name = process.argv[2] || 'big daddy', N = +(process.argv[3] || 16), V0 = +(process.argv[4] || 5), bendOn = process.argv[5] !== 'nobend';
const P = F.planeFromBuild(Object.assign({}, F.growPlane(name), { bands: 1 })), Fr = P.frame, J = Fr.joints, n = J.length;
const ms = I.frameMass(P, Fr, I.frameLive(P, Fr)), w = Float64Array.from(ms, (m) => (m > 0 ? 1 / m : 0));
const x = new Float64Array(3 * n), v = new Float64Array(3 * n), xp = new Float64Array(3 * n);
for (let i = 0; i < n; i++) for (let r = 0; r < 3; r++) { x[3 * i + r] = J[i][r]; v[3 * i + r] = r === 1 ? V0 : 0; }
const a = C.stick.width, EA = C.wood * a * a, Fglue = C.glue.strength * a * a; // a glued butt joint lets go at its glue's strength over the stick's end
const cons = []; // [i, j, rest, compliance, breakForce, kind]
P.build.sticks.forEach((s, si) => { const e = Fr.ends[si], i = e[0], j = e[1]; if (i === j) return; const L = Math.hypot(J[j][0] - J[i][0], J[j][1] - J[i][1], J[j][2] - J[i][2]); if (L < 1e-6) return; cons.push([i, j, L, L / EA + C.glue.t / (C.glue.E * a * a), Fglue, 0]); });
const nS = cons.length;
for (const c of Fr.cells) if (c.nodes.every((q) => q >= 0)) for (const [p, q] of [[0, 2], [1, 3]]) { const i = c.nodes[p], j = c.nodes[q], L = Math.hypot(J[j][0] - J[i][0], J[j][1] - J[i][1], J[j][2] - J[i][2]); if (L > 1e-6) cons.push([i, j, L, 1 / C.paperShear, 2 * C.paper * 1e3 * L, 1]); } // paper tears: a rough strength
// glued-end bending, as a soft link across each joint between the far ends of two sticks that meet there (it keeps their angle)
const kg = C.glue.E * Math.pow(a, 4) / 12 / C.glue.t; let nb = 0;
if (bendOn) { const at = []; for (let i = 0; i < n; i++) at.push([]); for (let k = 0; k < nS; k++) { at[cons[k][0]].push([k, cons[k][1]]); at[cons[k][1]].push([k, cons[k][0]]); }
  for (let jn = 0; jn < n; jn++) { const L = at[jn]; for (let p = 0; p < L.length; p++) for (let q = p + 1; q < L.length; q++) { const i = L[p][1], j = L[q][1]; if (i === j) continue; const d = Math.hypot(J[j][0] - J[i][0], J[j][1] - J[i][1], J[j][2] - J[i][2]), la = cons[L[p][0]][2], lb = cons[L[q][0]][2]; const k = kg / (la * lb); cons.push([i, j, d, 1 / k, Infinity, 2, L[p][0], L[q][0]]); nb++; } } }
const nC = cons.length, alive = new Uint8Array(nC).fill(1);
// the tree: a vertical trunk ahead of the left engine
const Lp = P.props.reduce((u, q) => (q.at[0] < u.at[0] ? q : u)), ymax = Math.max(...J.map((q) => q[1])), tree = { x: Lp.at[0], y: ymax + 0.05, r: 0.08 };
const H = 1 / 120, h = H / N, steps = Math.round(0.25 / H);
let broke = 0, brokeAt = [];
const t0 = Date.now();
for (let st = 0; st < steps; st++) for (let sub = 0; sub < N; sub++) {
  for (let i = 0; i < n; i++) { if (!w[i]) continue; v[3 * i + 2] -= 9.81 * h * 0; xp[3 * i] = x[3 * i]; xp[3 * i + 1] = x[3 * i + 1]; xp[3 * i + 2] = x[3 * i + 2]; x[3 * i] += v[3 * i] * h; x[3 * i + 1] += v[3 * i + 1] * h; x[3 * i + 2] += v[3 * i + 2] * h; }
  for (let k = 0; k < nC; k++) {
    if (!alive[k]) continue; const c = cons[k]; if (c[5] === 2 && (!alive[c[6]] || !alive[c[7]])) { alive[k] = 0; continue; }
    const i = c[0], j = c[1], dx = x[3 * i] - x[3 * j], dy = x[3 * i + 1] - x[3 * j + 1], dz = x[3 * i + 2] - x[3 * j + 2], d = Math.hypot(dx, dy, dz); if (d < 1e-12) continue;
    const Cc = d - c[2], at = c[3] / (h * h), ws = w[i] + w[j] + at; if (!ws) continue;
    const dl = -Cc / ws, f = Math.abs(dl) / (h * h); // the link's pull this step
    if (f > c[4]) { alive[k] = 0; broke++; if (c[5] === 0) brokeAt.push([(x[3 * i] + x[3 * j]) / 2, (x[3 * i + 1] + x[3 * j + 1]) / 2]); continue; }
    const nx = dx / d, ny = dy / d, nz = dz / d; x[3 * i] += w[i] * dl * nx; x[3 * i + 1] += w[i] * dl * ny; x[3 * i + 2] += w[i] * dl * nz; x[3 * j] -= w[j] * dl * nx; x[3 * j + 1] -= w[j] * dl * ny; x[3 * j + 2] -= w[j] * dl * nz;
  }
  for (let i = 0; i < n; i++) { const dx = x[3 * i] - tree.x, dy = x[3 * i + 1] - tree.y, d = Math.hypot(dx, dy); if (d < tree.r && d > 1e-9) { x[3 * i] = tree.x + dx / d * tree.r; x[3 * i + 1] = tree.y + dy / d * tree.r; x[3 * i + 2] = xp[3 * i + 2] + 0.5 * (x[3 * i + 2] - xp[3 * i + 2]); } } // the trunk pushes the joint out; rough friction
  for (let i = 0; i < 3 * n; i++) v[i] = (x[i] - xp[i]) / h;
}
const ms_step = (Date.now() - t0) / steps;
// the wreck: how far each joint moved from where the plane as a whole went
let cx = 0, cy = 0, cz = 0, M = 0; for (let i = 0; i < n; i++) { cx += ms[i] * x[3 * i]; cy += ms[i] * x[3 * i + 1]; cz += ms[i] * x[3 * i + 2]; M += ms[i]; } cx /= M; cy /= M; cz /= M;
let near = 0, far = 0, nn = 0, nf = 0; const c0 = [0, 0, 0]; for (let i = 0; i < n; i++) for (let r = 0; r < 3; r++) c0[r] += ms[i] * J[i][r] / M;
for (let i = 0; i < n; i++) { const d = Math.hypot(x[3 * i] - cx - (J[i][0] - c0[0]), x[3 * i + 1] - cy - (J[i][1] - c0[1]), x[3 * i + 2] - cz - (J[i][2] - c0[2])), r = Math.hypot(J[i][0] - tree.x, J[i][1] - (tree.y - 0.05)); if (r < 0.25) { near = Math.max(near, d); nn++; } else if (r > 0.8) { far = Math.max(far, d); nf++; } }
console.log(name + ': ' + n + ' joints, ' + nS + ' sticks, ' + (nC - nS - nb) + ' paper ties, ' + nb + ' bend links; ' + N + ' substeps: ' + ms_step.toFixed(2) + ' ms a step (' + (ms_step * 120 / 10).toFixed(0) + '% of one core at full speed)');
console.log('  into the trunk at ' + V0 + ' m/s, after 0.25 s: ' + broke + ' links gave way (' + brokeAt.length + ' sticks); joints within 25 cm of the hit moved up to ' + (near * 100).toFixed(1) + ' cm out of the plane\'s shape, joints 80 cm away up to ' + (far * 100).toFixed(1) + ' cm; the plane slowed to ' + ((cy - c0[1]) / 0.25).toFixed(2) + ' m/s on average');
