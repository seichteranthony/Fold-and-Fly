// The solver's data from the frame, made on the CPU when the design changes (spec 5.7): the joints' colors for the sweeps, the
// cell tree (build 94's cellTreeGen), each cell's joints for its best-fit turn, and the rest levels of the cell tree (smoothed
// aggregation). tools/solver_lab.py and tools/frame_lab.py hold the same math in Python; test/unit.js checks the two agree.
// Build 140: make(St, now) makes them for the structure as it stands (now: the breaks' marks and each joint's piece). A stick that snapped or severed is in no cell and joins no
// two joints, a paper tie with no share joins none, and each piece has its own cells, its own root turn and its own top. So the levels hold no block between two pieces: each
// body takes its own coarse correction from one cycle (the finding of build 137, spec 5.7: with the whole plane's levels a cut body's slow bends freeze).
// Build 144: job(St, now) is the same make in slices (a generator that pauses after about CH's work), so the game makes the levels of the structure as it stands a slice a frame
// (proc/lvjob.js). make runs the job to its end at once: one path, the same numbers. The products and the power steps hold their sums in typed arrays, in build 143's order, bit for bit.
// Build 156: a part that is not built is in no cell (now.gone: 1 for a joint that is not in the step; a stick with the mark 64 holds nothing for the levels). So a joint that is not built has no
// leaf, the coarse correction leaves it where it is, and a joint that the spider builds later stays out of the coarse correction until levels made after it act (the finding of build 155).
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.levels = (function () {
  'use strict';
  const SV = FBF.SOLVE;
  const OUT = 100; // a stick's marks that put it in no cell: snapped (4), severed (32), or not built (64: it left with its part, or its joint is not built yet; build 156)
  const CH = { mul: 1500, pat: 30000, lmax: 6000, link: 128 }; // build 144: the work between two pauses of the job (block products, the pattern's pairs, a power step's blocks, links), so a slice stays near half a ms. Claude's numbers
  function run(g) { for (;;) { const r = g.next(); if (r.done) return r.value; } } // a job to its end at once
  // ---- block-sparse matrices of 6 by 6 blocks, row by row (each block row-major), in f64 ----
  function bnew(nr, nc, ptr, col, val) { return { nr: nr, nc: nc, ptr: ptr, col: col, val: val }; }
  function bmulAcc(A, ao, B, bo, C, co) { // C += A B (6 by 6 blocks). Build 144: B's block held in locals, with the same sums in the same order (a0 B0c + a1 B1c + ... + a5 B5c, then into C)
    const b00 = B[bo], b01 = B[bo + 1], b02 = B[bo + 2], b03 = B[bo + 3], b04 = B[bo + 4], b05 = B[bo + 5], b10 = B[bo + 6], b11 = B[bo + 7], b12 = B[bo + 8], b13 = B[bo + 9], b14 = B[bo + 10], b15 = B[bo + 11];
    const b20 = B[bo + 12], b21 = B[bo + 13], b22 = B[bo + 14], b23 = B[bo + 15], b24 = B[bo + 16], b25 = B[bo + 17], b30 = B[bo + 18], b31 = B[bo + 19], b32 = B[bo + 20], b33 = B[bo + 21], b34 = B[bo + 22], b35 = B[bo + 23];
    const b40 = B[bo + 24], b41 = B[bo + 25], b42 = B[bo + 26], b43 = B[bo + 27], b44 = B[bo + 28], b45 = B[bo + 29], b50 = B[bo + 30], b51 = B[bo + 31], b52 = B[bo + 32], b53 = B[bo + 33], b54 = B[bo + 34], b55 = B[bo + 35];
    for (let r = 0; r < 6; r++) {
      const ar = ao + r * 6, cr = co + r * 6, a0 = A[ar], a1 = A[ar + 1], a2 = A[ar + 2], a3 = A[ar + 3], a4 = A[ar + 4], a5 = A[ar + 5];
      C[cr] += a0 * b00 + a1 * b10 + a2 * b20 + a3 * b30 + a4 * b40 + a5 * b50;
      C[cr + 1] += a0 * b01 + a1 * b11 + a2 * b21 + a3 * b31 + a4 * b41 + a5 * b51;
      C[cr + 2] += a0 * b02 + a1 * b12 + a2 * b22 + a3 * b32 + a4 * b42 + a5 * b52;
      C[cr + 3] += a0 * b03 + a1 * b13 + a2 * b23 + a3 * b33 + a4 * b43 + a5 * b53;
      C[cr + 4] += a0 * b04 + a1 * b14 + a2 * b24 + a3 * b34 + a4 * b44 + a5 * b54;
      C[cr + 5] += a0 * b05 + a1 * b15 + a2 * b25 + a3 * b35 + a4 * b45 + a5 * b55;
    }
  }
  function mul(A, B) { return mulK([A], [B])[0]; } // A B
  function mulK(As, Bs) { return run(mulKg(As, Bs)); }
  function* mulKg(As, Bs) { // the products A B for each channel: As and Bs hold one matrix or K of one pattern (the same ptr and col); the K products share one pattern. Build 144: typed arrays in place of maps and a block
    // apiece, the pattern first (so the arrays are made once, at their size) and then the sums, in build 143's order: each block adds its terms as A's row and B's rows run, so the values are build 143's, bit for bit.
    // The rows run in plain functions (patRows, sumRows), a slice at a time: V8 makes a generator's own loops fast late or never
    const A = As[0], B = Bs[0], K = Math.max(As.length, Bs.length), nr = A.nr, nc = B.nc;
    const S = { K: K, Ap: A.ptr, Ac: A.col, Bp: B.ptr, Bc: B.col, Av: [], Bv: [], mark: new Int32Array(nc).fill(-1), touched: new Int32Array(nc), order: new Int32Array(nc), ptr: new Int32Array(nr + 1), cap: 1, col: null, acc: null, vals: [] };
    for (let c = 0; c < K; c++) { S.Av.push(As[As.length > 1 ? c : 0].val); S.Bv.push(Bs[Bs.length > 1 ? c : 0].val); }
    for (let i = 0; i < nr;) { i = patRows(S, i, nr); if (i < nr) yield 'pattern'; }
    const nnz = S.ptr[nr]; S.col = new Int32Array(nnz); S.acc = new Float64Array(K * S.cap * 36);
    for (let c = 0; c < K; c++) { S.vals.push(new Float64Array(nnz * 36)); yield 'room'; }
    for (let i = 0; i < nr;) { i = sumRows(S, i, nr); if (i < nr) yield 'mul'; }
    return S.vals.map((v) => bnew(nr, nc, S.ptr, S.col, v));
  }
  function patRows(S, i, nr) { // the pattern from row i on, until about CH.pat pairs of blocks: each row's count of blocks. Returns the next row
    const Ap = S.Ap, Ac = S.Ac, Bp = S.Bp, Bc = S.Bc, mark = S.mark, touched = S.touched, ptr = S.ptr; let w = 0;
    for (; i < nr && w < CH.pat; i++) {
      let nt = 0;
      for (let p = Ap[i]; p < Ap[i + 1]; p++) { const k = Ac[p]; w += Bp[k + 1] - Bp[k]; for (let s = Bp[k]; s < Bp[k + 1]; s++) { const j = Bc[s]; if (mark[j] < 0) { mark[j] = nt; touched[nt++] = j; } } }
      for (let t = 0; t < nt; t++) mark[touched[t]] = -1;
      ptr[i + 1] = ptr[i] + nt; if (nt > S.cap) S.cap = nt;
    }
    return i;
  }
  function sumRows(S, i, nr) { // the sums from row i on, until about CH.mul block products. Returns the next row
    const K = S.K, Ap = S.Ap, Ac = S.Ac, Bp = S.Bp, Bc = S.Bc, Av = S.Av, Bv = S.Bv, mark = S.mark, touched = S.touched, order = S.order, ptr = S.ptr, col = S.col, acc = S.acc, vals = S.vals, cap = S.cap, byCol = (a, b) => touched[a] - touched[b]; let w = 0;
    for (; i < nr && w < CH.mul; i++) {
      let nt = 0;
      for (let p = Ap[i]; p < Ap[i + 1]; p++) { const k = Ac[p]; for (let s = Bp[k]; s < Bp[k + 1]; s++) { const j = Bc[s]; if (mark[j] < 0) { mark[j] = nt; touched[nt++] = j; } } }
      for (let c = 0; c < K; c++) acc.fill(0, c * cap * 36, (c * cap + nt) * 36);
      for (let p = Ap[i]; p < Ap[i + 1]; p++) { const k = Ac[p]; w += K * (Bp[k + 1] - Bp[k]); for (let s = Bp[k]; s < Bp[k + 1]; s++) { const t = mark[Bc[s]]; for (let c = 0; c < K; c++) bmulAcc(Av[c], p * 36, Bv[c], s * 36, acc, (c * cap + t) * 36); } }
      for (let t = 0; t < nt; t++) order[t] = t;
      order.subarray(0, nt).sort(byCol); // the row's blocks by column, as build 143's sorted keys
      const o = ptr[i];
      for (let u = 0; u < nt; u++) { const t = order[u]; col[o + u] = touched[t]; for (let c = 0; c < K; c++) vals[c].set(acc.subarray((c * cap + t) * 36, (c * cap + t) * 36 + 36), (o + u) * 36); }
      for (let t = 0; t < nt; t++) mark[touched[t]] = -1;
    }
    return i;
  }
  function transpose(A) { // build 144: typed. Row i's blocks go to the rows of their columns, in the order of i, so each new row's columns rise as build 143's sorted keys did
    const nr = A.nc, cnt = new Int32Array(nr + 1);
    for (let p = 0; p < A.ptr[A.nr]; p++) cnt[A.col[p] + 1]++;
    for (let j = 0; j < nr; j++) cnt[j + 1] += cnt[j];
    const ptr = cnt.slice(), at = cnt.slice(0, nr), col = new Int32Array(ptr[nr]), val = new Float64Array(ptr[nr] * 36);
    for (let i = 0; i < A.nr; i++) for (let p = A.ptr[i]; p < A.ptr[i + 1]; p++) { const j = A.col[p], q = at[j]++; col[q] = i; for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) val[q * 36 + c * 6 + r] = A.val[p * 36 + r * 6 + c]; }
    return bnew(nr, A.nr, ptr, col, val);
  }
  function axpy(A, B, w) { // A + w B, on the union of their blocks. Build 144: typed, a merge of each row's columns (both rise): a block in both is A's plus w B's, one in B alone is 0 plus w B's, as before
    const nr = A.nr, ptr = new Int32Array(nr + 1); let nnz = 0;
    for (let i = 0; i < nr; i++) { let p = A.ptr[i], q = B.ptr[i]; const pe = A.ptr[i + 1], qe = B.ptr[i + 1]; while (p < pe || q < qe) { if (q >= qe || (p < pe && A.col[p] < B.col[q])) p++; else if (p >= pe || B.col[q] < A.col[p]) q++; else { p++; q++; } nnz++; } ptr[i + 1] = nnz; }
    const col = new Int32Array(nnz), val = new Float64Array(nnz * 36);
    for (let i = 0; i < nr; i++) {
      let p = A.ptr[i], q = B.ptr[i], o = ptr[i]; const pe = A.ptr[i + 1], qe = B.ptr[i + 1];
      while (p < pe || q < qe) {
        if (q >= qe || (p < pe && A.col[p] < B.col[q])) { col[o] = A.col[p]; val.set(A.val.subarray(p * 36, p * 36 + 36), o * 36); p++; }
        else if (p >= pe || B.col[q] < A.col[p]) { col[o] = B.col[q]; for (let e = 0; e < 36; e++) val[o * 36 + e] = 0 + w * B.val[q * 36 + e]; q++; }
        else { col[o] = A.col[p]; for (let e = 0; e < 36; e++) val[o * 36 + e] = A.val[p * 36 + e] + w * B.val[q * 36 + e]; p++; q++; }
        o++;
      }
    }
    return bnew(nr, A.nc, ptr, col, val);
  }
  function matvec(A, x, y) { // y = A x. Build 144: each block's row unrolled, with the same sums in the same order
    const P = A.ptr, C = A.col, V = A.val;
    for (let i = 0; i < A.nr; i++) {
      const yo = i * 6; y[yo] = 0; y[yo + 1] = 0; y[yo + 2] = 0; y[yo + 3] = 0; y[yo + 4] = 0; y[yo + 5] = 0;
      for (let p = P[i]; p < P[i + 1]; p++) {
        const o = p * 36, j = C[p] * 6, x0 = x[j], x1 = x[j + 1], x2 = x[j + 2], x3 = x[j + 3], x4 = x[j + 4], x5 = x[j + 5];
        for (let r = 0; r < 6; r++) { const b = o + r * 6; y[yo + r] += V[b] * x0 + V[b + 1] * x1 + V[b + 2] * x2 + V[b + 3] * x3 + V[b + 4] * x4 + V[b + 5] * x5; }
      }
    }
  }
  function inv6(M, mo, out, oo) { // the inverse of a 6 by 6 block (Gauss-Jordan with partial pivots)
    const a = new Float64Array(72);
    for (let r = 0; r < 6; r++) { for (let c = 0; c < 6; c++) a[r * 12 + c] = M[mo + r * 6 + c]; a[r * 12 + 6 + r] = 1; }
    for (let c = 0; c < 6; c++) {
      let p = c; for (let r = c + 1; r < 6; r++) if (Math.abs(a[r * 12 + c]) > Math.abs(a[p * 12 + c])) p = r;
      if (p !== c) for (let k = 0; k < 12; k++) { const t = a[c * 12 + k]; a[c * 12 + k] = a[p * 12 + k]; a[p * 12 + k] = t; }
      const d = 1 / a[c * 12 + c]; for (let k = 0; k < 12; k++) a[c * 12 + k] *= d;
      for (let r = 0; r < 6; r++) if (r !== c) { const f = a[r * 12 + c]; if (f !== 0) for (let k = 0; k < 12; k++) a[r * 12 + k] -= f * a[c * 12 + k]; }
    }
    for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) out[oo + r * 6 + c] = a[r * 12 + 6 + c];
  }
  function dinv(A) { // the inverses of the diagonal blocks
    const D = new Float64Array(A.nr * 36);
    for (let i = 0; i < A.nr; i++) for (let p = A.ptr[i]; p < A.ptr[i + 1]; p++) if (A.col[p] === i) inv6(A.val, p * 36, D, i * 36);
    return D;
  }
  function* lmaxg(A, D) { // the largest eigenvalue of D^-1 A, by 40 power steps from a fixed start (the lab's lmax). Build 144: each step in a plain function (power), with the same sums in the same order
    const N = A.nr * 6, P = { x: new Float64Array(N), y: new Float64Array(N), t: new Float64Array(N) }; let lam = 0, w = 0;
    for (let k = 0; k < N; k++) P.x[k] = Math.sin(k * 0.7071 + 0.3);
    for (let it = 0; it < 40; it++) { lam = power(A, D, P); w += A.ptr[A.nr]; if (w >= CH.lmax && it < 39) { w = 0; yield 'lmax'; } }
    return lam;
  }
  function power(A, D, P) { // one power step: x to D^-1 A x over its length, and that length's growth
    const N = A.nr * 6, x = P.x, y = P.y, t = P.t;
    matvec(A, x, t);
    for (let i = 0; i < A.nr; i++) { const to = i * 6, t0 = t[to], t1 = t[to + 1], t2 = t[to + 2], t3 = t[to + 3], t4 = t[to + 4], t5 = t[to + 5]; for (let r = 0; r < 6; r++) { const b = i * 36 + r * 6; y[to + r] = D[b] * t0 + D[b + 1] * t1 + D[b + 2] * t2 + D[b + 3] * t3 + D[b + 4] * t4 + D[b + 5] * t5; } }
    let ny = 0, nx = 0; for (let k = 0; k < N; k++) { ny += y[k] * y[k]; nx += x[k] * x[k]; }
    ny = Math.sqrt(ny); const lam = ny / Math.sqrt(nx);
    for (let k = 0; k < N; k++) x[k] = y[k] / ny;
    return lam;
  }
  function scaleRows(D, A) { // blockdiag(D) A
    const val = new Float64Array(A.val.length);
    for (let i = 0; i < A.nr; i++) for (let p = A.ptr[i]; p < A.ptr[i + 1]; p++) bmulAcc(D, i * 36, A.val, p * 36, val, p * 36);
    return bnew(A.nr, A.nc, A.ptr, A.col, val);
  }
  function rigid(cc, pc, owner, nPar) { // the map from the parents' rigid motions to the children's: a parent's turn w moves a child at d from it by w x d. A child with no parent (-1: a joint that no live stick holds) has no entry
    const nr = owner.length, ptr = new Int32Array(nr + 1); for (let ch = 0; ch < nr; ch++) ptr[ch + 1] = ptr[ch] + (owner[ch] < 0 ? 0 : 1); // build 144: straight into the arrays (one block a row, or none)
    const col = new Int32Array(ptr[nr]), val = new Float64Array(ptr[nr] * 36);
    for (let ch = 0; ch < nr; ch++) {
      if (owner[ch] < 0) continue;
      const Q = owner[ch], o = ptr[ch] * 36, dx = cc[ch * 3] - pc[Q * 3], dy = cc[ch * 3 + 1] - pc[Q * 3 + 1], dz = cc[ch * 3 + 2] - pc[Q * 3 + 2];
      col[ptr[ch]] = Q; for (let r = 0; r < 6; r++) val[o + r * 6 + r] = 1;
      val[o + 0 * 6 + 4] = dz; val[o + 0 * 6 + 5] = -dy; val[o + 1 * 6 + 3] = -dz; val[o + 1 * 6 + 5] = dx; val[o + 2 * 6 + 3] = dy; val[o + 2 * 6 + 4] = -dx; // -skew(d)
    }
    return bnew(nr, nPar, ptr, col, val);
  }

  function colors(St) { // joints colored so that no two joints of one color share a link: a color's joints move at once (greedy, the busiest joints first)
    const n = St.n, nb = []; for (let i = 0; i < n; i++) nb.push(new Set());
    for (let k = 0; k < St.nL; k++) { const i = St.lnk[k * 4], j = St.lnk[k * 4 + 1]; nb[i].add(j); nb[j].add(i); }
    const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => nb[b].size - nb[a].size || a - b), col = new Int32Array(n).fill(-1);
    for (const i of order) { const used = new Set(); for (const j of nb[i]) if (col[j] >= 0) used.add(col[j]); let c = 0; while (used.has(c)) c++; col[i] = c; }
    let nc = 0; for (let i = 0; i < n; i++) nc = Math.max(nc, col[i] + 1);
    const start = new Uint32Array(nc + 1), list = new Uint32Array(n); let o = 0;
    for (let c = 0; c < nc; c++) { start[c] = o; for (let i = 0; i < n; i++) if (col[i] === c) list[o++] = i; } start[nc] = o;
    return { col: col, n: nc, start: start, list: list };
  }

  function tree(St, X, now) { // build 94's cellTreeGen: each part's connected pieces, split at the median of their longest spread until a leaf holds SV.leaf sticks or fewer; each joint goes to the leaf that holds most of its sticks.
    // now (build 140): a stick that snapped or severed is in no cell, so a part's connected pieces are those of its live sticks, and each of them lies in one piece of the plane (segPiece). A joint that no live stick holds has no leaf (agg -1)
    const nS = St.nS, n = St.n, byPart = new Map(), segs = [], brk = now ? now.brk : null, lab = now ? now.lab : null;
    for (let k = 0; k < nS; k++) { if (brk && (brk[k] & OUT) !== 0) continue; const p = St.part[k]; if (!byPart.has(p)) byPart.set(p, []); byPart.get(p).push(k); }
    for (const lst of byPart.values()) {
      const up = new Map(), top = (x) => { while (up.get(x) !== x) { up.set(x, up.get(up.get(x))); x = up.get(x); } return x; };
      for (const k of lst) { up.set(St.lnk[k * 4], St.lnk[k * 4]); up.set(St.lnk[k * 4 + 1], St.lnk[k * 4 + 1]); }
      for (const k of lst) { const ra = top(St.lnk[k * 4]), rb = top(St.lnk[k * 4 + 1]); if (ra !== rb) up.set(ra, rb); }
      const comp = new Map(); for (const k of lst) { const t = top(St.lnk[k * 4]); if (!comp.has(t)) comp.set(t, []); comp.get(t).push(k); }
      for (const c of comp.values()) segs.push(c);
    }
    const mid = new Float64Array(nS * 3);
    for (let k = 0; k < nS; k++) { const i = St.lnk[k * 4], j = St.lnk[k * 4 + 1]; for (let c = 0; c < 3; c++) mid[k * 3 + c] = (X[i * 3 + c] + X[j * 3 + c]) / 2; }
    const parent = [], nodeSticks = [], leaf = [], leafSticks = [];
    const make = (lst, par) => {
      const me = parent.length; parent.push(par); nodeSticks.push(lst);
      if (lst.length <= SV.leaf) { leaf.push(me); leafSticks.push(lst); return me; }
      let ax = 0, best = -Infinity;
      for (let c = 0; c < 3; c++) { let lo = Infinity, hi = -Infinity; for (const k of lst) { lo = Math.min(lo, mid[k * 3 + c]); hi = Math.max(hi, mid[k * 3 + c]); } if (hi - lo > best) { best = hi - lo; ax = c; } }
      const srt = lst.slice().sort((a, b) => mid[a * 3 + ax] - mid[b * 3 + ax]), h = srt.length >> 1;
      make(srt.slice(0, h), me); make(srt.slice(h), me); return me;
    };
    const segPiece = new Map(); // each segment's root node: its piece (the whole plane: 0)
    for (const sg of segs) segPiece.set(make(sg, -1), lab ? lab[St.lnk[sg[0] * 4]] : 0);
    const cnt = []; for (let j = 0; j < n; j++) cnt.push(new Map());
    leafSticks.forEach((lst, L) => { for (const k of lst) for (const j of [St.lnk[k * 4], St.lnk[k * 4 + 1]]) cnt[j].set(L, (cnt[j].get(L) || 0) + 1); });
    const aggL = new Int32Array(n);
    for (let j = 0; j < n; j++) { let bL = -1, bc = -1; for (const [L, c] of cnt[j]) if (c > bc || (c === bc && L < bL)) { bL = L; bc = c; } aggL[j] = bL; }
    const used = Array.from(new Set(aggL)).filter((L) => L >= 0).sort((a, b) => a - b), remap = new Int32Array(leaf.length).fill(-1);
    used.forEach((L, t) => { remap[L] = t; });
    const agg = new Int32Array(n); for (let j = 0; j < n; j++) agg[j] = aggL[j] < 0 ? -1 : remap[aggL[j]];
    const pieceOf = (nd) => { while (parent[nd] >= 0) nd = parent[nd]; return segPiece.get(nd); }; // a node's piece: its segment's
    // build 156: a joint that is not in the step at the read (now.gone) has no leaf, and it may be built before the next levels act. att gives it the leaf from which the growth reaches
    // it: the leaf of the nearest joint with a leaf, through sticks of any mark, breadth first from the lowest joints. The coarse correction then moves a joint that came since the read
    // rigidly with that leaf (job's rows for it), and the step skips one that is still gone (particle/frame.wgsl's prolong0)
    const att = new Int32Array(n).fill(-1), gone = now && now.gone ? now.gone : null; let grew = 0;
    if (gone) {
      let front = []; for (let j = 0; j < n; j++) if (agg[j] >= 0 && !gone[j]) front.push(j);
      while (front.length) {
        const next = [];
        for (const j of front) { const L = agg[j] >= 0 ? agg[j] : att[j]; for (let e = St.inc[j]; e < St.inc[j + 1]; e++) { const k = St.inc[e] >> 1; if (k >= nS) continue; const o = St.lnk[k * 4 + ((St.inc[e] & 1) ? 0 : 1)]; if (gone[o] && agg[o] < 0 && att[o] < 0) { att[o] = L; next.push(o); grew++; } } }
        front = next;
      }
    }
    return { parent: parent, nodeSticks: nodeSticks, leaf: leaf, used: used, agg: agg, att: att, grew: grew, nA: used.length, nSeg: segs.length, pieceOf: pieceOf };
  }

  function turnNodes(St, X, T, now) { // each cell's joints for its best-fit turn, top down: the whole plane first (no lean), then each node of the cell tree, leaning on its parent's turn.
    // now (build 140): a root for each piece in place of the whole plane's (the piece's own joints, no lean), and each segment leans on its piece's root
    const n = St.n, lab = now ? now.lab : null, pcs = lab ? Array.from(new Set(lab)).sort((a, b) => a - b) : [0], nR = pcs.length, rootOf = new Map(), nn = T.parent.length + nR, depth = new Int32Array(nn), par = new Int32Array(nn), js = [];
    pcs.forEach((p, t) => { rootOf.set(p, t); par[t] = -1; depth[t] = 0; const all = []; for (let i = 0; i < n; i++) if (!lab || lab[i] === p) all.push(i); js.push(all); });
    for (let nd = 0; nd < T.parent.length; nd++) { // node nd of the cell tree is turn node nd + nR
      par[nd + nR] = T.parent[nd] < 0 ? rootOf.get(T.pieceOf(nd)) : T.parent[nd] + nR; depth[nd + nR] = depth[par[nd + nR]] + 1;
      const s = new Set(); for (const k of T.nodeSticks[nd]) { s.add(St.lnk[k * 4]); s.add(St.lnk[k * 4 + 1]); }
      js.push(Array.from(s).sort((a, b) => a - b));
    }
    const ord = Array.from({ length: nn }, (_, i) => i).sort((a, b) => depth[a] - depth[b] || a - b), at = new Int32Array(nn); // the nodes by depth, so each depth is one dispatch
    ord.forEach((nd, t) => { at[nd] = t; });
    let ne = 0; for (const l of js) ne += l.length;
    const info = new Uint32Array(nn * 4), c0 = new Float32Array(nn * 4), ent = new Float32Array(ne * 4), eu = new Uint32Array(ent.buffer), levelStart = [];
    let o = 0, d = -1;
    for (let t = 0; t < nn; t++) {
      const nd = ord[t], l = js[nd];
      if (depth[nd] !== d) { d = depth[nd]; levelStart.push(t); }
      let cx = 0, cy = 0, cz = 0; for (const j of l) { cx += X[j * 3]; cy += X[j * 3 + 1]; cz += X[j * 3 + 2]; } cx /= l.length; cy /= l.length; cz /= l.length;
      let sc = 0;
      for (const j of l) { const a = X[j * 3] - cx, b = X[j * 3 + 1] - cy, c = X[j * 3 + 2] - cz; sc += a * a + b * b + c * c; ent[o * 4] = a; ent[o * 4 + 1] = b; ent[o * 4 + 2] = c; eu[o * 4 + 3] = j; o++; }
      info[t * 4] = o - l.length; info[t * 4 + 1] = l.length; info[t * 4 + 2] = par[nd] < 0 ? 0xffffffff : at[par[nd]]; info[t * 4 + 3] = nd < nR ? 0 : 1; // the entries, the parent, and whether it leans
      c0[t * 4] = cx; c0[t * 4 + 1] = cy; c0[t * 4 + 2] = cz; c0[t * 4 + 3] = sc;
    }
    levelStart.push(nn);
    const jleaf = new Uint32Array(n); for (let i = 0; i < n; i++) { const A = T.agg[i] >= 0 ? T.agg[i] : T.att[i]; jleaf[i] = A < 0 ? at[rootOf.get(lab ? lab[i] : 0)] : at[T.leaf[T.used[A]] + nR]; } // each joint turns with its leaf (a joint with no leaf: with its piece's root; build 156: a joint that is not built yet with the leaf that it will hold to)
    const own = new Uint32Array(n); if (lab) for (let i = 0; i < n; i++) { const A = T.agg[i] >= 0 ? T.agg[i] : T.att[i]; own[i] = A < 0 ? lab[i] : T.pieceOf(T.leaf[T.used[A]]); } // build 208: the piece, at the read, of the leaf that each joint turns with (0 for the whole design)
    const jlw = new Uint32Array(n); for (let i = 0; i < n; i++) jlw[i] = (jleaf[i] | (own[i] << 16)) >>> 0; // the two in a word, for the GPU (particle/frame.wgsl's leafOf and apart)
    return { nn: nn, info: info, c0: c0, ent: ent, levelStart: levelStart, jleaf: jleaf, own: own, jlw: jlw, ord: ord };
  }

  function massNow(St, now) { return now && now.brk ? FBF.frame.masses(St, now.brk, St.jointMass.slice()) : St.jointMass; } // build 170: each joint's mass from the parts of the structure as it stands (proc/frame.js's masses), or the design's
  function* restMatrixg(St, X, hh, now) { // the frame's Gauss-Newton matrix at rest, with the inertia of a step hh, the glue's loss as the step joins it (kg and kt times 1 + loss / hh), and build 94's whisker on the turns.
    // and on its pattern, its two parts that hang on the step: the glue alone (kg and kt, the loss left out) and the mass alone (each joint's mass on its place), so A(hh') = A(hh) + (f' - f) G + (1 / hh'^2 - 1 / hh^2) M.
    // now (build 140): the breaks as they stand (a broken glued end's glue is out, a tie holds its share), no block for a link that holds nothing, and the design's whisker (the sweep's own, which no break changes)
    // build 144: the pattern first (each row: the joint itself and the joints that its live links reach, ascending, as build 143's sorted keys), then the sums in three flat arrays, link by link in
    // build 143's order, so the values are the same bit for bit, with no map and no block apiece
    const n = St.n, lk = St.lnk, nL = St.nL, x = new Float64Array(3 * n), q = new Float64Array(4 * n), O = FBF.energy.make(), O0 = FBF.energy.make(), O1 = FBF.energy.make();
    for (let i = 0; i < n; i++) { x[i * 3] = X[i * 3]; x[i * 3 + 1] = X[i * 3 + 1]; x[i * 3 + 2] = X[i * 3 + 2]; q[i * 4 + 3] = 1; }
    const rest0 = now ? now.brk : new Uint8Array(St.nS + St.nQ); // the marks: the frame's as it stands, or those of a frame with no break
    const ok = new Uint8Array(nL), deg = new Int32Array(n), st = new Int32Array(n + 1), ptr = new Int32Array(n + 1);
    const gone = now && now.gone ? now.gone : null; // build 156: a link to a joint that is not in the step joins no two joints either
    for (let k = 0; k < nL; k++) if (!(now && (k < St.nS ? (rest0[k] & OUT) !== 0 : FBF.energy.share(St, rest0, k) === 0)) && !(gone && (gone[lk[k * 4]] || gone[lk[k * 4 + 1]]))) { ok[k] = 1; deg[lk[k * 4]]++; deg[lk[k * 4 + 1]]++; } // a snapped or severed stick, or a tie with no share, joins no two joints
    for (let i = 0; i < n; i++) st[i + 1] = st[i] + deg[i] + 1;
    const nbr = new Int32Array(st[n]), put = st.slice(0, n);
    for (let i = 0; i < n; i++) nbr[put[i]++] = i;
    for (let k = 0; k < nL; k++) if (ok[k]) { const i = lk[k * 4], j = lk[k * 4 + 1]; nbr[put[i]++] = j; nbr[put[j]++] = i; }
    for (let i = 0; i < n; i++) { const a = nbr.subarray(st[i], st[i + 1]); a.sort(); let u = 0; for (let t = 0; t < a.length; t++) if (t === 0 || a[t] !== a[t - 1]) a[u++] = a[t]; deg[i] = u; ptr[i + 1] = ptr[i] + u; }
    const nnz = ptr[n], col = new Int32Array(nnz); for (let i = 0; i < n; i++) col.set(nbr.subarray(st[i], st[i] + deg[i]), ptr[i]);
    const at = (i, j) => { let lo = ptr[i], hi = ptr[i + 1] - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (col[m] < j) lo = m + 1; else hi = m; } return lo * 36; }; // block (i, j)'s place
    const vA = new Float64Array(nnz * 36), vG = new Float64Array(nnz * 36), vM = new Float64Array(nnz * 36), f = FBF.frame.glueF(hh);
    yield 'rest';
    const links = (k0, k1) => { // links k0 to k1 into the three, a slice at a time
      for (let k = k0; k < k1; k++) {
        if (!ok[k]) continue;
        FBF.energy.link(St, k, x, q, O, St.kg * f, St.kt * f, null, rest0); FBF.energy.link(St, k, x, q, O1, St.kg, St.kt, null, rest0); FBF.energy.link(St, k, x, q, O0, 0, 0, null, rest0); // the link, its glue at 1, and its glue at 0; rest0: no break, so a tie holds its share at rest (1, or a half on a flap's strip, whose free edge holds nothing)
        const ij = [lk[k * 4], lk[k * 4 + 1]];
        for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { const o = at(ij[a], ij[b]); for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) { const e = (a * 6 + r) * 12 + b * 6 + c; vA[o + r * 6 + c] += O.H[e]; vG[o + r * 6 + c] += O1.H[e] - O0.H[e]; } }
      }
    };
    for (let k = 0; k < nL; k += CH.link) { links(k, Math.min(nL, k + CH.link)); yield 'rest'; }
    let td = 0; for (let i = 0; i < n; i++) { const o = at(i, i); for (let r = 3; r < 6; r++) td = Math.max(td, vA[o + r * 6 + r]); }
    const whisk = now ? now.whisk : SV.whisker * td / f + 1e-12; // at rest the turns hold only glue, so td / f is the glue's own stiffness: the whisker stays build 94's
    const jm = massNow(St, now);
    for (let i = 0; i < n; i++) { const o = at(i, i), m = jm[i] / (hh * hh); for (let r = 0; r < 3; r++) { vA[o + r * 6 + r] += m; vM[o + r * 6 + r] = jm[i]; } for (let r = 3; r < 6; r++) vA[o + r * 6 + r] += whisk; }
    return { A: bnew(n, n, ptr, col, vA), G: bnew(n, n, ptr, col, vG), M: bnew(n, n, ptr, col, vM), whisk: whisk };
  }

  function make(St, now) { return run(job(St, now)); }
  function* job(St, now) { // everything the step needs from the design. now (build 140): the structure as it stands, { brk: each stick's breaks and each square's peeled edges (the step's marks), lab: each joint's piece
    // (its least joint), whisk: the design's whisker }, for levels made again after breaks. Without it: the whole design
    const n = St.n, X = new Float64Array(3 * n), t0 = Date.now();
    for (let i = 0; i < n; i++) { X[i * 3] = St.pos[i * 4]; X[i * 3 + 1] = St.pos[i * 4 + 1]; X[i * 3 + 2] = St.pos[i * 4 + 2]; }
    const C = colors(St); yield 'colors';
    const T = tree(St, X, now); yield 'tree';
    const R = turnNodes(St, X, T, now); yield 'turns';
    const h = 1 / FBF.TIME.rate, RM = yield* restMatrixg(St, X, 2 / 3 * h, now); // the rest levels use BDF2's step, 2/3 h
    const nA = T.nA, cm = new Float64Array(nA), cen = new Float64Array(nA * 3);
    const jm = massNow(St, now);
    for (let i = 0; i < n; i++) { const I = T.agg[i], m = jm[i]; if (I < 0) continue; cm[I] += m; for (let c = 0; c < 3; c++) cen[I * 3 + c] += m * X[i * 3 + c]; }
    for (let I = 0; I < nA; I++) for (let c = 0; c < 3; c++) cen[I * 3 + c] /= cm[I];
    const Ps = [rigid(X, cen, T.agg, nA)];
    let nodeOf = T.used.map((L) => T.leaf[L]), cellM = cm, cellC = cen;
    const kids = new Map(); T.parent.forEach((pa, s) => { if (pa >= 0) { if (!kids.has(pa)) kids.set(pa, []); kids.get(pa).push(s); } }); // each node's children, in order (build 144: once, not a search a cell)
    yield 'cells';
    for (;;) { // each level: a pair of sibling cells becomes their parent, while both are present
      const present = new Set(nodeOf), newNode = [], idx = new Map(), owner = new Int32Array(nodeOf.length);
      nodeOf.forEach((nd, t) => {
        const pa = T.parent[nd]; let key = nd;
        if (pa >= 0) { const sib = kids.get(pa); if (sib.length === 2 && sib.every((s) => present.has(s))) key = pa; }
        if (!idx.has(key)) { idx.set(key, newNode.length); newNode.push(key); }
        owner[t] = idx.get(key);
      });
      if (newNode.length === nodeOf.length) break;
      const pm = new Float64Array(newNode.length), pc = new Float64Array(newNode.length * 3);
      for (let t = 0; t < nodeOf.length; t++) { pm[owner[t]] += cellM[t]; for (let c = 0; c < 3; c++) pc[owner[t] * 3 + c] += cellM[t] * cellC[t * 3 + c]; }
      for (let u = 0; u < newNode.length; u++) for (let c = 0; c < 3; c++) pc[u * 3 + c] /= pm[u];
      Ps.push(rigid(cellC, pc, owner, newNode.length)); nodeOf = newNode; cellM = pm; cellC = pc;
      yield 'maps';
    }
    const tops = Array.from(new Set(nodeOf.map((nd) => T.pieceOf(nd)))).sort((a, b) => a - b), tOwner = new Int32Array(nodeOf.length), tM = new Float64Array(tops.length), tC = new Float64Array(tops.length * 3); // the top: a cell for each piece (the whole plane: one)
    for (let t = 0; t < nodeOf.length; t++) { const u = tops.indexOf(T.pieceOf(nodeOf[t])); tOwner[t] = u; tM[u] += cellM[t]; for (let c = 0; c < 3; c++) tC[u * 3 + c] += cellM[t] * cellC[t * 3 + c]; }
    for (let u = 0; u < tops.length; u++) for (let c = 0; c < 3; c++) tC[u * 3 + c] /= tM[u];
    Ps.push(rigid(cellC, tC, tOwner, tops.length));
    const Ls = []; let Al = RM.A, Gl = RM.G, Ml = RM.M;
    for (const Pt of Ps) { // the smoothed map: (I - w D^-1 A) P, w = 4 / (3 lambda_max); the next level's matrix: P^T A P, and so its glue and its mass
      const D = dinv(Al); yield 'dinv';
      const lam = yield* lmaxg(Al, D), S = scaleRows(D, Al); yield 'scale';
      const Pl = axpy(Pt, (yield* mulKg([S], [Pt]))[0], -4 / (3 * lam)); yield 'smooth';
      const PT = transpose(Pl); yield 'turn';
      Ls.push({ A: Al, P: Pl, PT: PT, D: D, lam: lam });
      const AP = yield* mulKg([Al, Gl, Ml], [Pl]);
      [Al, Gl, Ml] = yield* mulKg([PT], AP);
      Ls[Ls.length - 1].next = { G: Gl, M: Ml };
    }
    if (T.grew) { // build 156: the rows of the joints that are not built yet, each the rigid map from its leaf (att), added after the levels' matrices are made: the matrices hold the structure
      // as the read found it, and the maps to and from the joints (P and PT of level 0) also carry the joints that the growth brings until the next levels act
      Ls[0].P = axpy(Ls[0].P, rigid(X, cen, T.att, nA), 1); Ls[0].PT = transpose(Ls[0].P); yield 'grown';
    }
    const top = dinv(Al); // each piece's own inverse. The pieces share no block, so these are the top's exact solve (the whole plane: its one block's inverse, as before)
    Ls.push({ A: Al, P: null, inv: top });
    // each slot's own step hh (kinds: BDF2's 2/3 h first, then its substeps', then implicit Euler's h, build 175). The coarse levels of each kind: A + (f' - f) G + (1 / hh'^2 - 1 / hh^2) M
    const hk = kinds(h, FBF.SOLVE.touch.fine), fk = hk.map((t) => FBF.frame.glueF(t)), mk = hk.map((t) => 1 / (t * t));
    for (let l = 1; l < Ls.length; l++) {
      const L = Ls[l], G = Ls[l - 1].next.G, M = Ls[l - 1].next.M; L.Ak = [L.A];
      for (let k = 1; k < hk.length; k++) { L.Ak.push(kindOf(L.A, G, M, fk[k] - fk[0], mk[k] - mk[0])); yield 'kinds'; }
      const Dk = [L.P ? L.D : L.inv]; for (let k = 1; k < hk.length; k++) { Dk.push(dinv(L.Ak[k])); yield 'dinvk'; }
      if (L.P) L.Dk = Dk; else L.invk = Dk;
      if (L.P) { L.wk = []; for (let k = 0; k < L.Ak.length; k++) L.wk.push(4 / (3 * (yield* lmaxg(L.Ak[k], L.Dk[k])))); } // each kind's smoothing weight on this level (build 119): block Jacobi with the weight w keeps the cycle positive definite only while
      // w times the largest eigenvalue of D^-1 A stays below 2, and a substep's levels reach 7.6 deep in the tree, where build 115's 0.6 made the coarse correction point uphill. So each level and kind
      // takes 4 / (3 lambda), the rule of the levels' own smoothed maps
    }
    for (const L of Ls) delete L.next;
    return { colors: C, tree: T, turns: R, Ls: Ls, whisk: RM.whisk, X: X, hk: hk, ms: Date.now() - t0, sizes: Ls.map((L) => L.A.nr) };
  }
  function kindOf(A, G, M, da, dm) { const v = A.val.slice(); for (let e = 0; e < v.length; e++) v[e] += da * G.val[e] + dm * M.val[e]; return bnew(A.nr, A.nc, A.ptr, A.col, v); } // a kind's matrix: A + da G + dm M
  function kinds(h, fine) { // the slots' own steps (spec 5.7): a BDF2 slot has hh = dt (1 + w) / (1 + 2 w) with w = dt / dt-. A slot is h, or an impact's slot h / 2^j (build 122), and BDF2
    // restarts at every change of the slot's step, so w is 1 and hh is 2/3 of the slot: the kinds are 2/3 h / 2^j for j from 0 (a slot of h, first, so a free slot's levels stay as they were) to fine.
    // Build 175: then h, for a slot of h that touches, which is implicit Euler (test/cpu_step.js's step: hh = dt), kind fine + 1
    const out = []; for (let j = 0; j <= fine; j++) out.push(2 / 3 * h / Math.pow(2, j)); out.push(h); return out;
  }
  return { make: make, job: job, matvec: matvec, mul: mul, transpose: transpose, inv6: inv6, dinv: dinv, kinds: kinds };
})();
