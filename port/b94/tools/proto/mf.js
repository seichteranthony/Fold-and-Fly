// Reference only, from the build 94 session (see FBF_handoff_restart.md, M1). It ran against a probe copy of build 94's flight.js that exported more internals, so it does not run from this folder.
// Prototype: the frame's stiffness (K + sigma M) factored over the cell tree, one front per cell (a multifrontal Cholesky).
// Each cell keeps its factor and its update matrix (its stiffness as seen from the cells above it); a parent adds its children's.
'use strict';
function build(P, F, C) {
  const T = P.cells, J = F.joints, n = J.length, B = P.build, nd = T.node, nN = T.nN;
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], len = (a) => Math.hypot(a[0], a[1], a[2]);
  // the tree: children lists, depth, postorder
  const kids = []; for (let v = 0; v < nN; v++) kids.push([]);
  for (let v = 1; v < nN; v++) kids[nd.parent[v]].push(v);
  const depth = new Int32Array(nN); for (let v = 1; v < nN; v++) depth[v] = depth[nd.parent[v]] + 1; // parents come before children in the node list
  const post = []; (function walk(v) { const st = [[v, 0]]; while (st.length) { const top = st[st.length - 1]; if (top[1] < kids[top[0]].length) { st.push([kids[top[0]][top[1]++], 0]); } else { post.push(top[0]); st.pop(); } } })(0);
  const lca = (a, b) => { while (depth[a] > depth[b]) a = nd.parent[a]; while (depth[b] > depth[a]) b = nd.parent[b]; while (a !== b) { a = nd.parent[a]; b = nd.parent[b]; } return a; };
  // elements: sticks in their leaves, paper ties in the leaf of their first corner
  const a = C.stick.width, EA = C.wood * a * a, kg = C.glue.E * Math.pow(a, 4) / 12 / C.glue.t;
  const elems = []; // { leaf node, joints [i, j], kind, data }
  B.sticks.forEach((s, si) => { const e2 = F.ends[si], i = e2[0], j = e2[1]; if (i === j) return; const d = sub(J[j], J[i]), L = len(d); if (L < 1e-6) return; elems.push({ v: T.leafNode[T.stickLeaf[si]], i: i, j: j, kind: 's', L: L, e: [d[0] / L, d[1] / L, d[2] / L], si: si }); });
  for (const c of F.cells) if (c.nodes.every((x) => x >= 0)) for (const [p, q] of [[0, 2], [1, 3]]) { const i = c.nodes[p], j = c.nodes[q], d = sub(J[j], J[i]), L = len(d); if (L < 1e-6) continue; elems.push({ v: T.leafNode[T.jointLeaf[c.nodes[0]]], i: i, j: j, kind: 'p', L: L, e: [d[0] / L, d[1] / L, d[2] / L] }); }
  // masses, as the band code has them
  const ms = new Float64Array(n);
  B.sticks.forEach((s, i) => { const m = C.stick.mass * Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1], s.b[2] - s.a[2]) / C.stick.length, e = F.ends[i]; ms[e[0]] += m / 2; ms[e[1]] += m / 2; });
  for (const c of F.cells) for (const i of c.nodes) if (i >= 0) ms[i] += C.paper * c.area / 4;
  for (const h of F.hulls) for (const i of h.front) ms[i] += (C.prop + C.wheel) / Math.max(1, h.front.length);
  // owners: the lowest cell that holds every element on a joint
  const owner = new Int32Array(n).fill(-1);
  for (const el of elems) for (const j of [el.i, el.j]) owner[j] = owner[j] < 0 ? el.v : lca(owner[j], el.v);
  const own = []; for (let v = 0; v < nN; v++) own.push([]);
  for (let j = 0; j < n; j++) if (owner[j] >= 0) own[owner[j]].push(j);
  const ord = []; for (const v of post) for (const j of own[v]) ord.push(j);
  const pos = new Int32Array(n).fill(-1); ord.forEach((j, p) => { pos[j] = p; });
  const byNode = []; for (let v = 0; v < nN; v++) byNode.push([]);
  for (const el of elems) byNode[el.v].push(el);
  // the update sets: the joints above a cell that its elements and its children reach
  const U = new Array(nN);
  for (const v of post) {
    const s = new Set(); for (const el of byNode[v]) { s.add(el.i); s.add(el.j); } for (const c of kids[v]) for (const j of U[c]) s.add(j);
    for (const j of own[v]) s.delete(j);
    U[v] = Array.from(s).sort((x, y) => pos[x] - pos[y]);
  }
  return { n: n, nN: nN, kids: kids, post: post, own: own, U: U, byNode: byNode, ms: ms, kg: kg, EA: EA, a: a, pos: pos, ord: ord, elems: elems, C: C };
}
function stickElem(el, S) { // its 12 x 12 matrix on [u_i, th_i, u_j, th_j], as the band code adds it
  const C = S.C, kg = S.kg, e = el.e, L = el.L, K = new Float64Array(144), put = (r0, c0, B9, sc) => { for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { K[(r0 + r) * 12 + c0 + c] += sc * B9[3 * r + c]; if (r0 !== c0) K[(c0 + c) * 12 + r0 + r] += sc * B9[3 * r + c]; } };
  const EE = [e[0] * e[0], e[0] * e[1], e[0] * e[2], e[1] * e[0], e[1] * e[1], e[1] * e[2], e[2] * e[0], e[2] * e[1], e[2] * e[2]];
  if (el.kind === 'p') { put(0, 0, EE, C.paperShear); put(6, 6, EE, C.paperShear); put(0, 6, EE, -C.paperShear); return K; }
  const A3 = [0, -e[2] / L, e[1] / L, e[2] / L, 0, -e[0] / L, -e[1] / L, e[0] / L, 0], At = [A3[0], A3[3], A3[6], A3[1], A3[4], A3[7], A3[2], A3[5], A3[8]], AtA = new Array(9).fill(0);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) for (let t = 0; t < 3; t++) AtA[3 * r + c] += A3[3 * t + r] * A3[3 * t + c];
  const P3 = [1 - EE[0], -EE[1], -EE[2], -EE[3], 1 - EE[4], -EE[5], -EE[6], -EE[7], 1 - EE[8]];
  const kbar = 1 / (L / S.EA + C.glue.t / (C.glue.E * S.a * S.a));
  put(0, 0, EE, kbar); put(6, 6, EE, kbar); put(0, 6, EE, -kbar);
  for (const E of [0, 6]) { put(0, 0, AtA, kg); put(6, 6, AtA, kg); put(0, 6, AtA, -kg); put(0, E + 3, At, kg); put(6, E + 3, At, -kg); put(E + 3, E + 3, P3, kg); }
  put(3, 3, EE, kg / 2); put(9, 9, EE, kg / 2); put(3, 9, EE, -kg / 2);
  return K;
}
function factor(S, sig, whisker) { // the numbers: each cell's front, its factor and its update matrix; flops counted
  const fr = new Array(S.nN); let flops = 0, maxF = 0;
  for (const v of S.post) {
    const O = S.own[v], Uv = S.U[v], nO = O.length, nU = Uv.length, o = 6 * nO, u = 6 * nU, f = o + u;
    maxF = Math.max(maxF, f);
    const loc = new Map(); O.forEach((j, k) => loc.set(j, 6 * k)); Uv.forEach((j, k) => loc.set(j, o + 6 * k));
    const A = new Float64Array(f * f);
    for (const el of S.byNode[v]) { const K = el.K || (el.K = stickElem(el, S)), gi = loc.get(el.i), gj = loc.get(el.j), g = [gi, gi + 3, gj, gj + 3]; for (let br = 0; br < 4; br++) for (let bc = 0; bc < 4; bc++) for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) A[(g[br] + r) * f + g[bc] + c] += K[(3 * br + r) * 12 + 3 * bc + c]; }
    O.forEach((j, k) => { for (let r = 0; r < 3; r++) A[(6 * k + r) * f + 6 * k + r] += sig * S.ms[j]; for (let r = 3; r < 6; r++) A[(6 * k + r) * f + 6 * k + r] += whisker; });
    for (const c of S.kids[v]) { const Sc = fr[c].S, Uc = S.U[c], uc = 6 * Uc.length, map = new Int32Array(uc); Uc.forEach((j, k) => { const g = loc.get(j); for (let r = 0; r < 6; r++) map[6 * k + r] = g + r; }); for (let r = 0; r < uc; r++) { const gr = map[r] * f; for (let c2 = 0; c2 < uc; c2++) A[gr + map[c2]] += Sc[r * uc + c2]; } fr[c].S = null; }
    // partial Cholesky: the first o columns
    for (let k = 0; k < o; k++) {
      let d = A[k * f + k]; if (!(d > 0)) return null; d = Math.sqrt(d); A[k * f + k] = d;
      for (let i = k + 1; i < f; i++) A[i * f + k] /= d;
      for (let j = k + 1; j < f; j++) { const ajk = A[j * f + k]; if (ajk === 0) continue; for (let i = j; i < f; i++) A[i * f + j] -= A[i * f + k] * ajk; }
      flops += (f - k) * (f - k) / 2;
    }
    const Sm = new Float64Array(u * u); for (let r = 0; r < u; r++) for (let c = 0; c <= r; c++) { const x = A[(o + r) * f + o + c]; Sm[r * u + c] = x; Sm[c * u + r] = x; }
    fr[v] = { A: A, f: f, o: o, u: u, S: Sm, idx: Int32Array.from([].concat(...O.map((j) => [0, 1, 2, 3, 4, 5].map((r) => 6 * S.pos[j] + r)), ...Uv.map((j) => [0, 1, 2, 3, 4, 5].map((r) => 6 * S.pos[j] + r)))) };
  }
  return { fr: fr, flops: flops, maxF: maxF };
}
function solve(S, FT, x) { // in place, x in the elimination order (6 per joint by pos)
  const fr = FT.fr;
  for (const v of S.post) { const F = fr[v], A = F.A, f = F.f, o = F.o, id = F.idx, y = new Float64Array(f); for (let i = 0; i < f; i++) y[i] = x[id[i]];
    for (let k = 0; k < o; k++) { const yk = (y[k] /= A[k * f + k]); if (yk) for (let i = k + 1; i < f; i++) y[i] -= A[i * f + k] * yk; }
    for (let i = 0; i < f; i++) x[id[i]] = y[i]; }
  for (let t = S.post.length - 1; t >= 0; t--) { const v = S.post[t], F = fr[v], A = F.A, f = F.f, o = F.o, id = F.idx, y = new Float64Array(f); for (let i = 0; i < f; i++) y[i] = x[id[i]];
    for (let k = o - 1; k >= 0; k--) { let s = y[k]; for (let i = k + 1; i < f; i++) s -= A[i * f + k] * y[i]; y[k] = s / A[k * f + k]; }
    for (let i = 0; i < o; i++) x[id[i]] = y[i]; }
  return x;
}
function apply(S, sig, whisker, x) { // A x from the elements, in the elimination order
  const y = new Float64Array(x.length), P = (j) => 6 * S.pos[j];
  for (const el of S.elems) { const K = el.K || (el.K = stickElem(el, S)), g = [P(el.i), P(el.i) + 3, P(el.j), P(el.j) + 3]; for (let br = 0; br < 4; br++) for (let bc = 0; bc < 4; bc++) for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) y[g[br] + r] += K[(3 * br + r) * 12 + 3 * bc + c] * x[g[bc] + c]; }
  S.ord.forEach((j) => { const q = P(j); for (let r = 0; r < 3; r++) y[q + r] += sig * S.ms[j] * x[q + r]; for (let r = 3; r < 6; r++) y[q + r] += whisker * x[q + r]; });
  return y;
}
module.exports = { build: build, factor: factor, solve: solve, apply: apply, stickElem: stickElem };
