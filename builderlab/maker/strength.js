// How hard can the plane pull before its first glue cracks? The plane in its level flight carries its own weight once (1 g). This solves how each stick's glued ends bend under that load, with the
// game's own numbers: a stick pulls and pushes along its length, its ends bend in their glue, it twists, and paper pulls along a square's diagonals and never pushes (proc/energy.js). All of it grows
// with the load while the bends are small. So the end that bends most says how many times that load the plane takes: g = the break bend over that bend.
// The solve: small moves and small turns, six numbers a joint, the joints taken out one by one, the one with the fewest neighbors first.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.strength = (function () {
  'use strict';
  const B6 = 36;
  function order(n, nb) { // the joint with the fewest neighbors first; its neighbors then hang together. at: each one's neighbors when it goes
    const seq = [], at = [], left = new Uint8Array(n).fill(1), deg = nb.map((s) => s.size), byDeg = [];
    const put = (i) => { (byDeg[deg[i]] || (byDeg[deg[i]] = [])).push(i); }; for (let i = 0; i < n; i++) put(i);
    for (let t = 0; t < n; t++) { let v = -1; for (let d = 0; v < 0; d++) { const l = byDeg[d]; while (l && l.length) { const i = l.pop(); if (left[i] && deg[i] === d) { v = i; break; } } }
      left[v] = 0; const N = [...nb[v]]; seq.push(v); at.push(N); for (const a of N) { nb[a].delete(v); for (const b of N) if (a !== b) nb[a].add(b); } for (const a of N) { deg[a] = nb[a].size; put(a); } }
    return { seq: seq, at: at }; }
  function chol6(a) { for (let j = 0; j < 6; j++) { let d = a[j * 7]; for (let k = 0; k < j; k++) d -= a[j * 6 + k] * a[j * 6 + k]; d = Math.sqrt(Math.max(d, 1e-12)); a[j * 7] = d; for (let i = j + 1; i < 6; i++) { let s = a[i * 6 + j]; for (let k = 0; k < j; k++) s -= a[i * 6 + k] * a[j * 6 + k]; a[i * 6 + j] = s / d; } for (let i = 0; i < j; i++) a[i * 6 + j] = 0; } }
  function solve(n, O, K, D, f) { // K: blocks (a, b) with a taken out before b, as rows of a and columns of b; D: each joint's own block. In place
    const x = Float64Array.from(f), S = O.seq, pos = new Int32Array(n); S.forEach((v, t) => { pos[v] = t; }); const key = (a, b) => a * n + b, get = (a, b) => { const k = key(a, b); let m = K.get(k); if (!m) K.set(k, m = new Float64Array(B6)); return m; };
    for (let t = 0; t < n; t++) { const v = S[t], N = O.at[t], d = D[v]; chol6(d); const Ls = N.map((u) => { const m = get(v, u); for (let c = 0; c < 6; c++) for (let i = 0; i < 6; i++) { let s = m[i * 6 + c]; for (let k = 0; k < i; k++) s -= d[i * 6 + k] * m[k * 6 + c]; m[i * 6 + c] = s / d[i * 7]; } return m; });
      for (let i = 0; i < 6; i++) { let s = x[v * 6 + i]; for (let k = 0; k < i; k++) s -= d[i * 6 + k] * x[v * 6 + k]; x[v * 6 + i] = s / d[i * 7]; }
      for (let p = 0; p < N.length; p++) { const a = N[p], A = Ls[p]; for (let i = 0; i < 6; i++) { let s = 0; for (let k = 0; k < 6; k++) s += A[k * 6 + i] * x[v * 6 + k]; x[a * 6 + i] -= s; }
        for (let q = p; q < N.length; q++) { const b = N[q], C = Ls[q], own = p === q, ab = own || pos[a] < pos[b], m = own ? D[a] : ab ? get(a, b) : get(b, a), P = ab ? A : C, Q = ab ? C : A;
          for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) m[i * 6 + j] -= P[i] * Q[j] + P[6 + i] * Q[6 + j] + P[12 + i] * Q[12 + j] + P[18 + i] * Q[18 + j] + P[24 + i] * Q[24 + j] + P[30 + i] * Q[30 + j]; } } }
    for (let t = n - 1; t >= 0; t--) { const v = S[t], N = O.at[t], d = D[v]; for (let i = 0; i < 6; i++) for (const u of N) { const m = K.get(key(v, u)); let s = 0; for (let c = 0; c < 6; c++) s += m[i * 6 + c] * x[u * 6 + c]; x[v * 6 + i] -= s; } for (let i = 5; i >= 0; i--) { let s = x[v * 6 + i]; for (let k = i + 1; k < 6; k++) s -= d[k * 6 + i] * x[v * 6 + k]; x[v * 6 + i] = s / d[i * 7]; } }
    return x; }
  function relief(St, mass, c, f) { // the plane is free in the air: what the forces f (3 a joint) leave over moves it as one, so each joint's own weight carries its part
    let M = 0; const F = [0, 0, 0], T = [0, 0, 0], I = [0, 0, 0, 0, 0, 0, 0, 0, 0], P = St.pos; for (let j = 0; j < St.n; j++) { const m = mass[j], x = P[j * 4] - c[0], y = P[j * 4 + 1] - c[1], z = P[j * 4 + 2] - c[2], a = f[j * 3], b = f[j * 3 + 1], d = f[j * 3 + 2]; M += m; F[0] += a; F[1] += b; F[2] += d; T[0] += y * d - z * b; T[1] += z * a - x * d; T[2] += x * b - y * a; I[0] += m * (y * y + z * z); I[4] += m * (x * x + z * z); I[8] += m * (x * x + y * y); I[1] -= m * x * y; I[2] -= m * x * z; I[5] -= m * y * z; }
    I[3] = I[1]; I[6] = I[2]; I[7] = I[5]; const det = I[0] * (I[4] * I[8] - I[5] * I[7]) - I[1] * (I[3] * I[8] - I[5] * I[6]) + I[2] * (I[3] * I[7] - I[4] * I[6]), rep = (k) => { const q = I.slice(); for (let r = 0; r < 3; r++) q[r * 3 + k] = T[r]; return (q[0] * (q[4] * q[8] - q[5] * q[7]) - q[1] * (q[3] * q[8] - q[5] * q[6]) + q[2] * (q[3] * q[7] - q[4] * q[6])) / det; }, w = [rep(0), rep(1), rep(2)];
    for (let j = 0; j < St.n; j++) { const m = mass[j], x = P[j * 4] - c[0], y = P[j * 4 + 1] - c[1], z = P[j * 4 + 2] - c[2]; f[j * 3] -= m * (F[0] / M + w[1] * z - w[2] * y); f[j * 3 + 1] -= m * (F[1] / M + w[2] * x - w[0] * z); f[j * 3 + 2] -= m * (F[2] / M + w[0] * y - w[1] * x); } }
  function make(St) { // what stays the same for each load: the links and the order
    const n = St.n, nb = Array.from({ length: n }, () => new Set()); for (let k = 0; k < St.nS + St.nT; k++) { const a = St.lnk[k * 4], b = St.lnk[k * 4 + 1]; nb[a].add(b); nb[b].add(a); } return { St: St, nb: nb }; }
  function bends(Q, f, rounds) { // the bend of each stick's two glued ends (rad) under the forces f, 2 a stick
    const St = Q.St, n = St.n, nS = St.nS, P = St.pos, off = new Uint8Array(St.nT); let x = null; const O = order(n, Q.nb.map((s) => new Set(s))), pos = new Int32Array(n); O.seq.forEach((v, t) => { pos[v] = t; });
    const dir = (k) => { const a = St.lnk[k * 4] * 4, b = St.lnk[k * 4 + 1] * 4, d = [P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], L = Math.hypot(d[0], d[1], d[2]); return [d[0] / L, d[1] / L, d[2] / L, L]; }, rhs = new Float64Array(n * 6); for (let j = 0; j < n; j++) for (let c = 0; c < 3; c++) rhs[j * 6 + c] = f[j * 3 + c];
    for (let round = 0; round < rounds; round++) {
      const D = Array.from({ length: n }, () => new Float64Array(B6)), K = new Map(), hold = O.seq[n - 1];
      const add = (k, B, r) => { // r rows of B (12 numbers each: the move and the turn of the first joint, then of the second), each with the stiffness in its 13th
        const a = St.lnk[k * 4], b = St.lnk[k * 4 + 1], ab = pos[a] < pos[b], key = ab ? a * n + b : b * n + a; let m = K.get(key); if (!m) K.set(key, m = new Float64Array(B6)); const da = D[a], db = D[b];
        for (let q = 0; q < r; q++) { const o = q * 13, s = B[o + 12]; for (let i = 0; i < 6; i++) { const u = s * B[o + i], v = s * B[o + 6 + i]; for (let j = 0; j < 6; j++) { da[i * 6 + j] += u * B[o + j]; db[i * 6 + j] += v * B[o + 6 + j]; if (ab) m[i * 6 + j] += u * B[o + 6 + j]; else m[i * 6 + j] += v * B[o + j]; } } } };
      const R = new Float64Array(13 * 8);
      for (let k = 0; k < nS; k++) { const e = dir(k), L = e[3]; R.fill(0); for (let c = 0; c < 3; c++) { R[c] = -e[c]; R[6 + c] = e[c]; } R[12] = St.k64[k];
        for (let c = 0; c < 3; c++) for (let end = 0; end < 2; end++) { const o = 13 * (1 + end * 3 + c), S = [[0, e[2], -e[1]], [-e[2], 0, e[0]], [e[1], -e[0], 0]][c]; for (let d = 0; d < 3; d++) { const A = ((c === d ? 1 : 0) - e[c] * e[d]) / L; R[o + d] = -A; R[o + 6 + d] = A; R[o + end * 6 + 3 + d] = -S[d]; } R[o + 12] = St.kg; }
        for (let c = 0; c < 3; c++) { R[13 * 7 + 3 + c] = -e[c]; R[13 * 7 + 9 + c] = e[c]; } R[13 * 7 + 12] = St.kt; add(k, R, 8); }
      for (let t = 0; t < St.nT; t++) if (!off[t]) { const k = nS + t, e = dir(k); R.fill(0, 0, 13); for (let c = 0; c < 3; c++) { R[c] = -e[c]; R[6 + c] = e[c]; } R[12] = St.k64[k] * 1; add(k, R, 1); }
      for (let j = 0; j < n; j++) for (let c = 0; c < 6; c++) D[j][c * 7] += 1e-9; for (let c = 0; c < 6; c++) D[hold][c * 7] += 1e3;
      x = solve(n, O, K, D, rhs); let flips = 0; for (let t = 0; t < St.nT; t++) { const k = nS + t, e = dir(k), a = St.lnk[k * 4] * 6, b = St.lnk[k * 4 + 1] * 6, s = (x[b] - x[a]) * e[0] + (x[b + 1] - x[a + 1]) * e[1] + (x[b + 2] - x[a + 2]) * e[2], o = s < 0 ? 1 : 0; if (o !== off[t]) { off[t] = o; flips++; } } if (!flips) break; }
    const out = new Float64Array(nS * 2); for (let k = 0; k < nS; k++) { const e = dir(k), L = e[3], a = St.lnk[k * 4] * 6, b = St.lnk[k * 4 + 1] * 6, d = [0, 1, 2].map((c) => (x[b + c] - x[a + c]) / L), s = d[0] * e[0] + d[1] * e[1] + d[2] * e[2]; for (let c = 0; c < 3; c++) d[c] -= s * e[c]; [a, b].forEach((q, end) => { const r = [x[q + 3], x[q + 4], x[q + 5]]; out[k * 2 + end] = Math.hypot(d[0] - (r[1] * e[2] - r[2] * e[1]), d[1] - (r[2] * e[0] - r[0] * e[2]), d[2] - (r[0] * e[1] - r[1] * e[0])); }); }
    return { b: out, x: x }; }
  const BREAK = () => { const C = FBF.PHYS.build; return 2 * C.glue.strength * C.glue.t / (C.glue.E * C.stick.width); }; // the bend (rad) at which the glue breaks
  return { make: make, bends: bends, relief: relief, BREAK: BREAK };
})();
