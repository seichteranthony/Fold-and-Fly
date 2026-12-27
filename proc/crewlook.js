// How the crew looks: Captain Chris P. Hamster, Charlotte the spider, Gerald, Lenny, Harold, Hundred Ants, Sister and Remy, as strokes with round ends (render/draw.wgsl's vsU), like Professor Pip (proc/gunlook.js). Their looks and moods come from their cards (docs/crew_cards/), and the lines that Claude added are named in docs/FBF_spec.md 11.
// One figure serves all three looks of the options (Tony, 2026-12-26, on Pip: "Make it a setting."): ink on paper, brush strokes, cut paper.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.crewlook = (function () {
  'use strict';
  const INK = [0.10, 0.09, 0.085], WHITE = [0.972, 0.955, 0.915], NEAR = 0.012;
  const W3 = [{ line: 1.5, mode: 4 }, { line: 0, mode: 6 }, { line: 0.8, mode: 8 }]; // each look: how wide its line is (mm), and how the brush fills it (draw.wgsl's fsU)
  const C = { // a color in each look: ink on paper (its wash, how much of it), brush strokes (the ink, how dry), cut paper (flat, its shade)
    gold: [[0.80, 0.53, 0.27], 1.05, [0.50, 0.31, 0.15], 0.5, [0.88, 0.63, 0.36], 0.15], cream: [[0.93, 0.85, 0.70], 0.35, [0.80, 0.70, 0.55], 0.4, [0.96, 0.89, 0.76], 0.2], singe: [[0.20, 0.155, 0.13], 1.9, [0.12, 0.10, 0.09], 0.2, [0.30, 0.22, 0.17], 0.2],
    rose: [[0.84, 0.60, 0.54], 1.05, [0.70, 0.46, 0.41], 0.25, [0.90, 0.64, 0.57], 0.2], paper: [WHITE, 0, [0.95, 0.93, 0.88], 0.1, [0.985, 0.975, 0.94], 0.2], red: [[0.76, 0.15, 0.08], 1.75, [0.74, 0.14, 0.08], 0.25, [0.84, 0.20, 0.13], 0.2], ochre: [[0.90, 0.66, 0.16], 1.4, [0.86, 0.60, 0.14], 0.3, [0.95, 0.72, 0.18], 0.2],
    drab: [[0.42, 0.36, 0.30], 1.25, [0.26, 0.21, 0.17], 0.35, [0.52, 0.44, 0.36], 0.15], ash: [[0.70, 0.64, 0.56], 0.8, [0.52, 0.46, 0.39], 0.4, [0.74, 0.67, 0.57], 0.2], leg: [[0.22, 0.18, 0.155], 1.9, [0.17, 0.14, 0.12], 0.1, [0.33, 0.27, 0.22], 0.2],
    fawn: [[0.70, 0.56, 0.41], 0.9, [0.45, 0.34, 0.24], 0.5, [0.80, 0.67, 0.52], 0.15], tan: [[0.72, 0.53, 0.35], 1.0, [0.44, 0.30, 0.19], 0.5, [0.80, 0.62, 0.43], 0.15], umber: [[0.45, 0.32, 0.22], 1.3, [0.28, 0.19, 0.13], 0.4, [0.55, 0.40, 0.28], 0.15], green: [[0.45, 0.60, 0.30], 1.15, [0.25, 0.36, 0.17], 0.45, [0.52, 0.68, 0.36], 0.15], lime: [[0.80, 0.84, 0.58], 0.7, [0.62, 0.68, 0.40], 0.4, [0.84, 0.88, 0.62], 0.2], moss: [[0.27, 0.40, 0.18], 1.5, [0.16, 0.25, 0.11], 0.3, [0.36, 0.51, 0.25], 0.15],
    flame: [[0.93, 0.45, 0.10], 1.7, [0.88, 0.36, 0.08], 0.2, [0.96, 0.50, 0.14], 0.1], spark: [[0.98, 0.82, 0.30], 1.7, [0.95, 0.74, 0.20], 0.1, [0.99, 0.85, 0.34], 0.1], ant: [[0.12, 0.10, 0.10], 1.95, [0.09, 0.08, 0.08], 0.05, [0.20, 0.16, 0.16], 0.3], steel: [[0.42, 0.45, 0.50], 1.3, [0.25, 0.26, 0.29], 0.2, [0.58, 0.63, 0.69], 0.3], wood: [[0.74, 0.55, 0.34], 1.0, [0.42, 0.27, 0.15], 0.7, [0.85, 0.68, 0.45], 0.25], stripe: [[0.36, 0.48, 0.60], 1.2, [0.26, 0.36, 0.47], 0.3, [0.42, 0.56, 0.70], 0.2],
  };
  // ---- the pen: the parts of one figure, in mm about its feet (x to its right, y ahead, z up), then sorted from far to near and sent as strokes
  const MOST = 220, A = new Float64Array(8 * MOST), col = new Array(MOST), wid = new Float64Array(MOST), far = new Float64Array(MOST), idx = new Int32Array(MOST), top = new Float64Array(9 * MOST), topc = new Array(MOST), pa = [0, 0, 0], pb = [0, 0, 0];
  let KX = 0, KY = 0, KZ = 0, KL = -1e9, n = 0, tn = 0, L = W3[0], li = 0, O = null, R = null, Y = null, Z = null, Q = 1, EY = null, B = null; // B: the limb's own turn: a place [x, y, z] that turns about it, and the turn's cosine and sine about x (pitch) and z (yaw)
  function bend(p, pitch, yaw) { B = p ? { p: p, c: Math.cos(pitch || 0), s: Math.sin(pitch || 0), k: Math.cos(yaw || 0), t: Math.sin(yaw || 0) } : null; }
  function at(x, y, z, o, i) { if (B) { const p = B.p; let u = x - p[0], v = y - p[1], w = z - p[2]; const v1 = v * B.c - w * B.s, w1 = v * B.s + w * B.c, u1 = u * B.k - v1 * B.t; v = u * B.t + v1 * B.k; x = p[0] + u1; y = p[1] + v; z = p[2] + w1; } x *= Q; y *= Q; z *= Q; for (let c = 0; c < 3; c++) o[i + c] = O[c] + x * R[c] + y * Y[c] + z * Z[c]; }
  function S(x0, y0, z0, r0, x1, y1, z1, r1, c, w, up) { if (n >= MOST) return; const i = 8 * n; at(x0, y0, z0, A, i); at(x1, y1, z1, A, i + 4); A[i + 3] = r0 * Q; A[i + 7] = r1 * Q; col[n] = c; wid[n] = w === undefined ? L.line : Math.min(w, L.line || w); let d = 0; for (let k = 0; k < 3; k++) { const m = 0.5 * (A[i + k] + A[i + 4 + k]) - EY[k]; d += m * m; } far[n] = Math.sqrt(d) - (up || 0) / 1000; idx[n] = n; n++; }
  const ball = (x, y, z, r, c, w, up) => S(x, y, z, r, x, y, z, r, c, w, up);
  const KP = [0, 0, 0]; function core(x, y, z, lim) { if (x === undefined) { KL = -1e9; return; } at(x, y, z, KP, 0); KX = KP[0]; KY = KP[1]; KZ = KP[2]; KL = (lim === undefined ? -1 : lim) * 0.001; } // the middle of the part that carries the next marks: a mark that lies more than lim mm behind it (seen from the eye) does not show through it
  function dab(x0, y0, z0, r0, x1, y1, z1, r1, c, up) { if (tn >= MOST) return; const i = 9 * tn; at(x0, y0, z0, top, i); at(x1, y1, z1, top, i + 4); if (KL > -1e8) { const ex = EY[0] - KX, ey = EY[1] - KY, ez = EY[2] - KZ, l = Math.hypot(ex, ey, ez) || 1; if (((0.5 * (top[i] + top[i + 4]) - KX) * ex + (0.5 * (top[i + 1] + top[i + 5]) - KY) * ey + (0.5 * (top[i + 2] + top[i + 6]) - KZ) * ez) / l < KL) return; } top[i + 3] = r0 * Q; top[i + 7] = r1 * Q; top[i + 8] = up === undefined ? 0.004 : up; topc[tn++] = c; } // on top of the parts: an eye, a whisker
  const dot = (x, y, z, r, c, up) => dab(x, y, z, r, x, y, z, r, c, up);
  function line(P, r0, r1, c, w) { const m = P.length - 1, K = 3; let p = P[0], rp = r0; for (let i = 0; i < m; i++) { const a = P[Math.max(0, i - 1)], b = P[i], d = P[i + 1], e = P[Math.min(m, i + 2)]; for (let k = 1; k <= K; k++) { const t = k / K, g = [0, 0, 0]; for (let v = 0; v < 3; v++) g[v] = 0.5 * (2 * b[v] + (d[v] - a[v]) * t + (2 * a[v] - 5 * b[v] + 4 * d[v] - e[v]) * t * t + (3 * b[v] - a[v] - 3 * d[v] + e[v]) * t * t * t); const r = r0 + (r1 - r0) * (i + t) / m; S(p[0], p[1], p[2], rp, g[0], g[1], g[2], r, c, w); p = g; rp = r; } } } // a smooth, tapered line through the points
  function send(put, N, j) { // the farthest first, and all of the ink before all of the color, so no part's edge shows through the next one
    for (let a = 1; a < n; a++) { const v = idx[a], f = far[v]; let b = a - 1; while (b >= 0 && far[idx[b]] < f) { idx[b + 1] = idx[b]; b--; } idx[b + 1] = v; }
    const ends = (i, w) => { for (let c = 0; c < 3; c++) { pa[c] = A[i + c]; pb[c] = A[i + 4 + c]; } return w; };
    if (li === 2) for (let a = 0; a < n; a++) { const i = 8 * idx[a]; ends(i); put(N, pa, A[i + 3] + 0.0026 * Q * 1000, pb, A[i + 7] + 0.0026 * Q * 1000, WHITE, 1, j, 0, 1, NEAR); }
    for (let a = 0; a < n; a++) { const v = idx[a], i = 8 * v, u = wid[v]; if (!(u > 0) || L.line === 0) continue; ends(i); put(N, pa, A[i + 3] + u * Q, pb, A[i + 7] + u * Q, INK, 1, j, 0.6, L.line > 1 ? 2 + Math.min(1.9, u) : 1, 0); }
    for (let a = 0; a < n; a++) { const v = idx[a], i = 8 * v, c = col[v]; ends(i); put(N, pa, A[i + 3], pb, A[i + 7], c[2 * li], 1, j, 0.6, L.mode + Math.min(1.95, c[2 * li + 1]), -NEAR); }
    for (let a = 0; a < tn; a++) { const i = 9 * a; for (let c = 0; c < 3; c++) { pa[c] = top[i + c]; pb[c] = top[i + 4 + c]; } put(N, pa, top[i + 3], pb, top[i + 7], topc[a], 1, j, 0.7, 1, -NEAR - top[i + 8]); }
  }

  // ---- the figures. q: how it stands (q.act), its gait's phase (q.ph, rad), a clock (q.t, s)
  const sin = Math.sin, cos = Math.cos, max = Math.max, min = Math.min;
  function eyes(x, y, z, r, lx, lz) { for (const s of [-1, 1]) { dot(s * x, y, z, r, INK); dot(s * x + (lx || 0.35), y + 0.35, z + (lz || 0.5), 0.32 * r, WHITE, 0.0045); } }

  function chris(q) { // round, loud, and singed at the tips of his fur (his card)
    const act = q.act, ph = q.ph || 0, t = q.t || 0, run = act === 'run', up = act === 'shout', sit = act === 'rest', br = 1 + 0.02 * sin(2.6 * t);
    let hy, hz, tilt;
    if (run) { const bob = 1.4 * Math.abs(sin(ph)); hy = 13; hz = 21 + bob; tilt = 0.06 + 0.05 * sin(2 * ph);
      S(0, -9, 14 + bob, 11.6, 0, 5, 15.5 + bob, 10.4, C.gold); S(0, -8, 8.5 + bob, 8.2, 0, 7, 10 + bob, 7.6, C.cream, 0);
      for (const s of [-1, 1]) { const g = ph + (s > 0 ? 0 : 0.7), a = sin(g), u = max(0, cos(g)), b = sin(g + 2.8), v = max(0, cos(g + 2.8)); S(5.6 * s, 7, 8.5, 3, 6 * s, 10 + 6.5 * a, 2.4 + 3.5 * u, 2.1, C.gold); S(6 * s, 10 + 6.5 * a, 1.9 + 3.5 * u, 1.9, 6 * s, 13.5 + 6.5 * a, 1.7 + 3.5 * u, 1.6, C.rose, 1);
        S(6.6 * s, -11, 9, 5, 7.4 * s, -11 + 6 * b, 3.4 + 3 * v, 2.7, C.gold); S(7.4 * s, -12 + 6 * b, 2 + 3 * v, 2, 7.6 * s, -6 + 6 * b, 1.8 + 3 * v, 1.7, C.rose, 1); }
      S(0, -19.5, 14 + bob, 1.7, 0, -23, 16.5 + bob, 1.2, C.rose, 1); }
    else { const lie = sit ? 1 : 0; hy = sit ? 1.5 : 4; hz = (sit ? 28 : 34) + 0.4 * sin(2.6 * t); tilt = up ? 0.28 : sit ? -0.02 : 0.05;
      S(0, -4, 11.5, 12.6 * br, 0, -1, sit ? 19 : 24, 9.6, C.gold); S(0, 2.2, 10.5, 9.2 * br, 0, 3.2, sit ? 16 : 20.5, 6.6, C.cream, 0);
      for (const s of [-1, 1]) { S(8 * s, 1, 5.4, 4.8, 9 * s, 7.5, 3.8, 3.2, C.gold); S(9 * s, 7.5, 2.4, 2.1, 9.8 * s, 14, 3.4, 1.8, C.rose, 1); }
      const a1 = up ? [[8.5, 0, 25, 3.2], [13.5, 6.5, 32, 2.6], [15.5, 14 + 0.8 * sin(9 * t), 40, 2.2]] : [[8, 1, sit ? 18 : 23, 3.2], [11.5, 7, sit ? 13.5 : 17, 2.6], [6, 11.5, sit ? 12.5 : 16.5, 2.1]], a2 = up ? [[-8.5, 0, 24, 3.2], [-14.5, 2.5, 19, 2.6], [-9.5, 6.5, 14.5, 2.1]] : [[-8, 1, sit ? 18 : 23, 3.2], [-11.5, 7, sit ? 13.5 : 17, 2.6], [-6, 11.5, sit ? 12.5 : 16.5, 2.1]];
      for (const a of [a1, a2]) { S(a[0][0], a[0][1], a[0][2], a[0][3], a[1][0], a[1][1], a[1][2], a[1][3], C.gold); S(a[1][0], a[1][1], a[1][2], a[1][3], a[2][0], a[2][1], a[2][2], a[2][3], C.gold); ball(a[2][0], a[2][1], a[2][2], a[2][3], C.rose, 1); }
      if (up) S(15.5, 14 + 0.8 * sin(9 * t), 40, 1.4, 16.6, 18.6 + 0.8 * sin(9 * t), 43, 1, C.rose, 1); void lie; } // he points ahead
    bend([0, hy, hz], tilt, q.yaw || 0); core(0, hy, hz, 0); const h = (x, y, z) => [x, hy + y, hz + z];
    S(...h(0, -2, 0.5), 9.4, ...h(0, 4.2, -1.2), 7.4, C.gold); S(...h(0, 6, -3.4), 4.2, ...h(0, 9, -3), 2.7, C.cream, 0); // the head and the pale muzzle
    for (const s of [-1, 1]) { ball(...h(5.4 * s, 4.4, -3.6), 4.6, C.cream, 0); // his full cheeks
      S(...h(5.4 * s, -2.6, 7), 2.6, ...h(7 * s, -3.6, 10.2), 3.1, C.gold); S(...h(5.8 * s, -1.2, 7.4), 1.3, ...h(7 * s, -1.6, 10), 1.9, C.rose, 0); // the small ears, their tips singed
      core(); for (const [a, b] of [[-1.9, 0.6], [-0.5, 1.7], [0.9, 2], [2.2, 0.8]]) dab(...h(7 * s + 0.95 * a, -3.4, 11.6 - 0.35 * a * a), 0.62, ...h(7 * s + 1.5 * a, -4, 13.6 + b), 0.12, C.singe[2 * li], 0.001); core(0, hy, hz, 0);
      dab(...h(3.2 * s, 7.6, -1.2), 0.16, ...h(11.5 * s, 7.4, 0.6), 0.05, INK, 0.001); dab(...h(3.2 * s, 7.6, -2.2), 0.16, ...h(11.8 * s, 6.8, -2.6), 0.05, INK, 0.001);
      if (up || run) dab(...h(2.4 * s, 8.6, 5), 0.42, ...h(6.6 * s, 6.4, 6.2 - (up ? 1.4 : 0.4)), 0.55, INK); } // brows
    eyes(4.4, hy + 7, hz + 2.4, sit && q.nap ? 0 : 1.55, 0.45, 0.6); if (sit && q.nap) for (const s of [-1, 1]) dab(3 * s, hy + 7.6, hz + 1.8, 0.4, 5.8 * s, hy + 6.6, hz + 2.1, 0.4, INK);
    ball(...h(0, 11.2, -2), 1.35, C.rose, 0.8); const open = up ? 1.9 + 0.5 * sin(9 * t) : run ? 1.1 : 0; if (open) { dab(...h(0, 9.8, -5), open, ...h(0, 9.4, -5.6 - 0.5 * open), 0.8 * open, INK, 0.0035); if (open > 1.5) dot(...h(0, 10.4, -6.2), 0.9, C.red[0], 0.005); } else dab(...h(-1.3, 10, -4.8), 0.32, ...h(1.3, 10, -4.8), 0.32, INK, 0.0035);
    core(); if (!q.hat) for (const [x, y, z] of [[-2.6, -3, 9.4], [-0.6, -3.6, 9.9], [1.2, -3, 9.8], [2.9, -3.4, 9.2]]) dab(...h(x, y, z - 0.6), 0.6, ...h(1.5 * x, y - 1.4, z + 2.8), 0.12, C.singe[2 * li], 0.001); // singed tufts between his ears
    if (q.hat) { S(...h(0, 0.6, 9.4), 5.4, ...h(0, -0.2, 22.4), 0.7, C.paper, 1, 3); for (const s of [-1, 1]) { S(...h(11.2 * s, 0.4, 8.4), 1.1, ...h(3.4 * s, 1, 9), 3.1, C.paper, 1, 3.4); S(...h(0, 8.8 * s + 0.4, 8.2), 1.1, ...h(0, 3 * s, 9), 3.1, C.paper, 1, 3.4); } // a captain's hat, folded from the plane's paper: its point, and its brim turned up on four sides
      for (const s of [-1, 1]) { core(0, hy, hz + 11, 2.2); for (const e of [-1, 1]) { dab(...h(10.6 * s, 0.4 + 0.8 * e, 9.6), 0.26, ...h(3.8 * s, 0.4 + 5 * e, 11.6), 0.26, INK, 0.008); dab(...h(0.8 * e, 8.6 * s, 9.4), 0.26, ...h(4 * e, 4.6 * s, 11.6), 0.26, INK, 0.008); } dab(...h(3.6 * s, 3.4, 12), 0.22, ...h(0.5 * s, 0.4, 21.6), 0.12, INK, 0.008); dab(...h(3.6 * s, -2.6, 12), 0.22, ...h(0.5 * s, -0.6, 21.6), 0.12, INK, 0.008); } core(); }
    core(); bend(null); for (const [x, y, z] of run ? [[-4, -16, 24], [3, -18, 22.5], [0, -12, 25.6], [5, -11, 24]] : [[-5, -14, 17], [4, -14.5, 14], [-1, -13, 21]]) { core(0, run ? -6 : -3, run ? 14 : 15, 2); dab(x, y, z, 0.5, 1.12 * x, y - 2.6, z + 1.8, 0.1, C.singe[2 * li], 0.002); } core(); // and on his back
  }

  function charlotte(q) { // small, gray-brown and easy to miss (her card): an orb weaver, some 25 mm long as drawn, with legs as long as a matchstick across
    const act = q.act, ph = q.ph || 0, t = q.t || 0, z0 = act === 'hang' ? 0 : 7.5 + (act === 'work' ? 0.5 * sin(5 * t) : 0), walk = act === 'walk';
    const FT = [[13, 19, 0.9], [20, 8.5, 0.6], [20.5, -6, 0.6], [12, -21, 0.9]]; // each leg's foot to one side, from the front to the back
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const g = ph + (((i + (s > 0 ? 1 : 0)) & 1) ? Math.PI : 0), d = walk ? 5 * sin(g) : 0, u = walk ? 3.5 * max(0, cos(g)) : 0, f = FT[i]; let fx = f[0] * s, fy = f[1] + d, fz = u, kx = 0.62 * f[0] * s, ky = 0.62 * f[1] + 0.5 * d, kz = z0 + 8.5;
      if (act === 'work' && i === 0) { fx = 3.2 * s; fy = 15 + 1.6 * sin(7 * t + s); fz = 2.4 + 1.8 * max(0, sin(7 * t + 2 * s)); kx = 8.5 * s; ky = 12; } if (act === 'hang') { fz = 9 - 5 * i + (i === 0 ? 3 : 0); fx *= 0.72; fy = i === 3 ? -20 : 0.55 * fy; kz = z0 + (i < 2 ? 10 : -9); if (i === 3) { fx = 1.2 * s; kx = 6 * s; ky = -15; kz = 6; } }
      S(2.6 * s, 3.4 - 2.2 * i, z0 + 0.6, 1, kx, ky, kz, 0.75, C.leg, 0.45); S(kx, ky, kz, 0.75, fx, fy, fz + 0.6, 0.35, C.leg, 0.45); dot(kx, ky, kz, 0.55, C.ash[0], 0.0005); }
    S(0, -7.5, z0 + 2.2, 6.4, 0, -12.5, z0 + 1.6, 5, C.drab); S(0, 3.6, z0 + 0.4, 3.9, 0, 0, z0 + 0.6, 3.5, C.drab); ball(0, 6.4, z0 + 0.8, 3.1, C.drab); // the abdomen, the front body and the head
    for (const [y, r] of [[-3.4, 1.5], [-6.8, 2.3], [-10.4, 1.9], [-13.6, 1.2]]) dab(-0.55 * r, y, z0 + 7.9 - 0.02 * y * y, 0.42 * r, 0.55 * r, y, z0 + 7.9 - 0.02 * y * y, 0.42 * r, C.ash[0], 0.006); // the pale marks down her back
    for (const s of [-1, 1]) { dot(1.45 * s, 8.6, z0 + 2.2, 1.25, INK); dot(1.45 * s + 0.35, 8.9, z0 + 2.75, 0.45, WHITE, 0.0045); dot(3 * s, 7.2, z0 + 3, 0.55, INK); dab(0.7 * s, 8.6, z0 + 4 - (q.cross ? 0.7 : 0), 0.26, 2.7 * s, 7.9, z0 + 4.2, 0.3, INK); S(1.6 * s, 8.4, z0 - 0.8, 0.75, 2.2 * s, 11, z0 - 1.6, 0.55, C.leg, 0.4); } // the eyes, the brows and the two feelers
    if (act === 'hang') S(0, -17, z0 + 1.5, 0.25, 0, -17 - (q.thread || 60), z0 + 1.5, 0.25, C.paper, 0.5); if (act === 'work') { ball(0, 16, 1, 1.5, C.ochre, 0.6); } // her thread, and a drop of glue
  }

  function lemming(q) { // Gerald: a tan lemming with bright eyes and a long scarf that always finds the wind. Lenny: a lemming, a little different from last time (q.v: which Lenny)
    const G = q.who === 'gerald', t = q.t || 0, v = q.v || 0, br = 1 + 0.018 * sin(2.2 * t), act = q.act, k = G ? 1 : [1, 0.93, 1.06][v % 3], hy = 1.5, hz = 33, fur = C.tan, back = C.umber, q0 = Q; Q *= k;
    S(0, -3, 11.5, 11.4 * br, 0, -1, 23.5, 8.6, fur); S(0, 2.6, 10.5, 8, 0, 3, 21, 5.8, C.cream, 0); S(0, -9, 11, 5.4, 0, -6.5, 26, 4.2, back, 0); S(0, -13.5, 5.5, 2, 0, -17, 5.5, 1.4, back, 1);
    const legs = act === 'leap' ? [6.5, -4, 6, 7, -12, 4, 7.5, -18, 2.5] : act === 'shield' ? [7.5, 1, 6, 14, 2, 0.5, 17.5, 7, -2] : act === 'fall' ? [6, 1, 4, 6.6, 3 + 1.5 * sin(5 * t), -4, 7.4, 9 + 2 * sin(5 * t), -6] : [6.5, 1, 4.6, 7.5, 6, 3.2, 8.4, 12.5, 2.4], k9 = act === 'leap' || act === 'shield' || act === 'fall' ? 1 : 0;
    for (const s of [-1, 1]) { S(legs[0] * s, legs[1], legs[2], 4.2, legs[3] * s, legs[4], legs[5], 2.8, fur); S(legs[3] * s, legs[4], legs[5] - (k9 ? 0 : 1), 1.9, legs[6] * s, legs[7], legs[8], 1.6, C.rose, 1); }
    const arm = (s, e, h9, c) => { S(7.6 * s, 0, 23, 3, e[0], e[1], e[2], 2.5, fur); S(e[0], e[1], e[2], 2.5, h9[0], h9[1], h9[2], 2, fur); ball(h9[0], h9[1], h9[2], 2, C.rose, 1); void c; };
    if (act === 'leap') { arm(1, [10, 9, 28], [6, 17, 33]); arm(-1, [-10, 9, 28], [-6, 17, 33]); } else if (act === 'shield') { arm(1, [16, 2, 26], [25, 4, 31]); arm(-1, [-16, 2, 26], [-25, 4, 31]); } // on his jump (proc/jump.js): he reaches out, and then makes himself as wide as he can
    else if (act === 'fall' || act === 'wave') { arm(1, [13, 2, 29], [18 + 3 * sin(9 * t), 4, 39]); arm(-1, [-13, 2, 29], [-18 + 3 * sin(9 * t + 1), 4, 39]); } // away from the plane he waves
    else if (G) { arm(1, [10, 6, 17.5], [3.2, 9.6, 21.5]); if (act === 'pose') arm(-1, [-14.5, 3, 27], [-19, 9, 35]); else arm(-1, [-11.5, 4, 15.5], [-7, 9, 12.5]); } // a paw on his heart, and in his pose the other flung out
    else if (act === 'pose') { arm(1, [13.5, 4, 27], [12.5, 9, 35]); arm(-1, [-13, 2, 17], [-8, 6, 13]); } else { arm(1, [11, 5, 16], [6, 9.5, 13]); arm(-1, [-11, 5, 16], [-6, 9.5, 13]); }
    bend([0, hy, hz], G ? 0.2 : 0.04, G ? 0.18 : -0.1); core(0, hy, hz, 0); const h = (x, y, z) => [x, hy + y, hz + z];
    S(...h(0, -2, 0), 8.4, ...h(0, 4.4, -1.4), 6.4, fur); S(...h(0, -4.5, 4.4), 5.4, ...h(0, 0.4, 5.2), 4, back, 0); S(...h(0, 5.6, -3.2), 3.9, ...h(0, 8.4, -2.8), 2.6, C.cream, 0);
    for (const s of [-1, 1]) { const bit = !G && s > 0 && v % 3 !== 1; ball(...h(6.8 * s, -3, 4.8), bit ? 1.8 : 2.4, back); if (!bit) ball(...h(7 * s, -2, 4.9), 1.2, C.rose, 0); ball(...h(4.5 * s, 4, -3.4), 3.5, C.cream, 0);
      dab(...h(3 * s, 7.4, -1.8), 0.15, ...h(10.4 * s, 7, -0.4), 0.05, INK, 0.001); dab(...h(3 * s, 7.4, -2.8), 0.15, ...h(10.6 * s, 6.4, -3.4), 0.05, INK, 0.001); dab(...h(2.4 * s, 7.4, G ? 6 : 5), 0.36, ...h(5.6 * s, 5.6, G ? 4.6 : 5.6 + (s > 0 ? 1.2 : 0)), 0.42, INK); }
    if (!G) { ball(...h(v % 3 === 2 ? -4 : 4, 4.4, 2), 3.1, back, 0, 1); } // the patch of fur that he says was always there
    eyes(3.9, hy + 6.4, hz + 2, G ? 1.6 : 1.4, 0.4, 0.6); ball(...h(0, 10.4, -1.6), 1.2, C.rose, 0.8); dab(...h(-1, 9, -5.2), 0.34, ...h(G ? 1 : 3, G ? 9 : 8, G ? -5.2 : -4.2), 0.34, INK, 0.0035); if (!G) dab(...h(0.2, 9.6, -5.8), 0.75, ...h(0.2, 9.6, -6.6), 0.65, WHITE, 0.005); // Lenny's grin has one tooth
    core(); bend(null);
    if (G) { const f = (i) => 2.4 * sin(5.5 * t - 1.1 * i) * i * 0.55; S(-6.4, -1, 26.5, 2.7, 6.4, -1, 26.5, 2.7, C.red); S(-5.5, 3.4, 25.4, 2.6, 5.5, 3.4, 25.4, 2.6, C.red); line([[-4, -6, 26], [-6 + f(1), -14, 27.5], [-7 + f(2), -24, 27 + 0.4 * f(3)], [-9 + f(3), -35, 29 + 0.5 * f(2)], [-10 + f(4), -46, 27.5 + 0.6 * f(4)]], 2.6, 2, C.red); for (const x of [-1.2, 0, 1.2]) dab(-10 + f(4) + x, -47, 27.5 + 0.6 * f(4) + x, 0.5, -10.6 + f(4) + 1.5 * x, -51, 27.3 + 0.6 * f(4) + 1.4 * x, 0.25, C.red[0], 0.001); } // the scarf
    Q = q0;
  }

  function harold(q) { // a wide, comfortable frog who sits as if the seat grew around him. Some part of him is usually on fire (his card)
    const t = q.t || 0, br = 1 + 0.03 * sin(1.7 * t), bl = (t % 5.3) < 0.14;
    S(-6, -4, 11, 11.5, 6, -4, 11, 11.5, C.green); S(-5, 3, 9.4, 9.2 * br, 5, 3, 9.4, 9.2 * br, C.lime, 0); S(-7.5, 2.5, 20.5, 7, 7.5, 2.5, 20.5, 7, C.green); S(-6.6, 6.4, 17.6, 4.6 * br, 6.6, 6.4, 17.6, 4.6 * br, C.lime, 0); // the body, the belly, the head and the throat
    core(0, 0, 18, 0);
    for (const s of [-1, 1]) { S(13, 0, 0, 0, 13, 0, 0, 0, C.green, 0); n--; S(13.5 * s, -9, 8, 6.4, 18.5 * s, 2, 6.4, 4.8, C.green); S(18.5 * s, 2, 6, 3.6, 13 * s, -4, 2.6, 2.6, C.moss); for (const a of [-3, 0, 3]) S(15 * s, 2, 1.6, 1.5, (18 + 0.5 * a) * s + a, 10 - 0.35 * Math.abs(a), 1.2, 1.7, C.moss, 0.9); // the folded hind legs and their toes
      S(10.5 * s, 4, 12.5, 3.3, 9.4 * s, 9, 5.8, 2.5, C.green); for (const a of [-2.4, 0, 2.4]) S(8.8 * s, 10, 2.4, 1.3, 8.4 * s + a, 14.5 - 0.3 * Math.abs(a), 1.3, 1.5, C.green, 0.9); // the front legs
      ball(7.6 * s, 2.6, 27.4, 4.7, C.green); dot(7.6 * s, 6.8, 27.6, 2.7, WHITE, 0.003); dab(7.6 * s - 0.9, 7.6, 27.2, 0.95, 7.6 * s + 0.9, 7.6, 27.2, 0.95, INK, 0.0045); if (bl) dot(7.6 * s, 7.4, 27.8, 3, C.green[2 * li], 0.006); else dab(7.6 * s - 2.8, 7, 29.4, 1.15, 7.6 * s + 2.8, 7, 29.4, 1.15, C.green[2 * li], 0.006); dab(7.6 * s - 3, 7.4, 28.2, 0.3, 7.6 * s + 3, 7.4, 28.2, 0.3, INK, 0.0065); dot(1.6 * s, 10, 22.6, 0.45, INK); } // the eyes, half closed, and the nostrils
    dab(-11.6, 6, 18.4, 0.5, -5, 9.9, 17, 0.5, INK, 0.005); dab(-5, 9.9, 17, 0.5, 5, 9.9, 17, 0.5, INK, 0.005); dab(5, 9.9, 17, 0.5, 11.6, 6, 18.4, 0.5, INK, 0.005); for (const [x, z, r] of [[-9, 16, 1.7], [-3, 18, 1.2], [7, 17, 1.5], [12, 12, 1.2]]) dot(x, -13, z, r, C.moss[2 * li], 0.001); core();
    if (q.fire !== false) { const f = (i) => sin(11 * t + 2 * i); S(-13, -6, 19.5, 2.8, -13.5 + 0.8 * f(0), -6, 27 + 1.4 * f(1), 0.5, C.flame, 0.7); S(-15.4, -6, 19, 1.8, -17 + 0.7 * f(2), -6, 23.5 + f(3), 0.4, C.flame, 0.7); dab(-13, -4.6, 19.5, 1.3, -13.3 + 0.6 * f(0), -4.6, 23 + f(1), 0.3, C.spark[2 * li], 0.006); for (const i of [0, 1, 2]) { const u = (0.9 * t + i / 3) % 1; dot(-14 + 2 * sin(3 * u + 2 * i) - 2 * u, -7 - 6 * u, 29 + 14 * u, 0.9 * (1 - u), C.ash[2 * li], 0.001); } } // the small fire on his shoulder, and its smoke
  }

  const HIVE = (function () { const o = []; let s = 11; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, m = 25; for (let i = 0; i < m; i++) { const u = (i + 0.5) / m, z = 3 + 31 * u, w = z < 21 ? 9.6 - 0.014 * (z - 8) * (z - 8) : 6.8 * Math.sqrt(max(0, 1 - Math.pow((z - 28) / 7.5, 2))), a = 2.39996 * i; o.push([w * cos(a), 0.85 * w * sin(a), z, (r() < 0.5 ? 0 : Math.PI) + 1.1 * (r() - 0.5), r(), 0]); } for (const [x, y, g] of [[17, 7, 0.4], [24, -2, 2.4], [-19, 4, 2.9], [-13, 13, 1.2], [-26, -5, 0.3]]) o.push([x, y, 0, g, r(), 1]); return o; })();
  function ants(q) { // a dark shape on the rail that is a crew member until it moves. Then it is a hundred (their card). Thirty of them are drawn: a heap with a head, and five who are elsewhere
    const t = q.t || 0, wave = q.act === 'pose'; S(0, 0, 8, 6.4, 0, 0, 20, 4.4, C.ant, 0.3); ball(0, 0, 28, 4.2, C.ant, 0.3);
    for (let i = 0; i < HIVE.length; i++) { const a = HIVE[i], flat = a[5] === 1, l0 = Math.hypot(a[0], a[1]) || 1, nx = flat ? 0 : a[0] / l0, ny = flat ? 0 : a[1] / l0, nz = flat ? 1 : 0, w = wave && !flat ? 3 * max(0, sin(3.4 * t - 0.22 * a[0])) : 0, g = a[3] + 0.3 * sin(0.9 * t + 6 * a[4]), go = flat && wave ? 6 * sin(0.7 * t + 5 * a[4]) : 0; // n: the way out from the heap
      const ex = flat ? cos(g) : -ny * cos(g), ey = flat ? sin(g) : nx * cos(g), ez = flat ? 0 : sin(g), sx = ny * ez - nz * ey, sy = nz * ex - nx * ez, sz = nx * ey - ny * ex, x = a[0] + 1.4 * nx + go * ex, y = a[1] + 1.4 * ny + go * ey, z = a[2] + (flat ? 1.7 : w); // e: the way that it looks, s: its side
      const p = (d, k, o) => [x + ex * d + sx * (k || 0) + nx * (o || 0), y + ey * d + sy * (k || 0) + ny * (o || 0), z + ez * d + sz * (k || 0) + nz * (o || 0)];
      S(...p(-3.4), 1.75, ...p(-1.9), 1.25, C.ant, 0.25, 3); S(...p(-0.2), 0.95, ...p(1), 0.95, C.ant, 0.25, 3); ball(...p(2.9), 1.4, C.ant, 0.25, 3); core(x, y, z, 0.2); dot(...p(-3.1, 0.3, 1.5), 0.5, C.ash[2 * li], 0.003); dab(...p(2.6, 0.4, 1.2), 0.25, ...p(3.1, 0.4, 1.2), 0.25, C.ash[2 * li], 0.003); core();
      for (const s9 of [-1, 1]) dab(...p(3.6, 0.5 * s9, 0.4), 0.2, ...p(5.6, 1.7 * s9, 0.9 + 0.5 * sin(5 * t + 9 * a[4] + s9)), 0.14, INK, 0.001); for (const d of [-1.3, 0.4, 1.9]) dab(...p(0.3 * d, -2.9, -1), 0.2, ...p(0.3 * d, 2.9, -1), 0.2, INK, 0.0004); }
  }

  function sister(q) { // tall, green and very still, with her arms folded (her card). Away from her seat (proc/sister.js) q.act says what she does and q.u how far she is with it: leap, reach, strike, pick, fold, and with the Chopper raise and chop
    const t = q.t || 0, act = q.act, u = q.u || 0, fly = act === 'leap' || act === 'reach' || act === 'raise', hit = act === 'strike' || act === 'chop', sw = fly || hit ? 0 : 0.25 * sin(0.8 * t), lean = act === 'strike' ? 5 * sin(Math.PI * min(1, 1.6 * u)) : act === 'pick' ? 7 * sin(Math.PI * min(1, u)) : 0;
    S(0, -9, 24, 3.2, 0, -23, 17, 4.6, C.green); S(0, -23, 17, 4.6, 0, -33, 12.5, 2.2, C.green); // the abdomen
    if (fly || hit) { const f = 9 * sin(47 * t); for (const s of [-1, 1]) { S(1.5 * s, -8, 27, 1.2, 25 * s, -15, 33 + f, 4.6, C.lime, 1, -4); S(25 * s, -15, 33 + f, 4.6, 39 * s, -22, 32 + 1.4 * f, 2.6, C.lime, 1, -4); S(1.5 * s, -12, 25, 1.2, 21 * s, -30, 26 + 0.7 * f, 4.4, C.moss, 0.9, -6); } } // her wings, spread
    else S(0, -8, 27, 2.4, 0, -33, 16.5, 1.9, C.moss, 0.8); // and folded
    S(0, -8, 25, 3.2, sw, 1 + 0.7 * lean, 45 - 0.4 * lean, 2.3, C.green); S(sw, 1 + 0.7 * lean, 45 - 0.4 * lean, 2.3, sw, 1.5 + lean, 50 - 0.5 * lean, 1.6, C.green); // the long front body
    const Y0 = 0.7 * lean, Z0 = -0.4 * lean, raise = act === 'raise' ? 1 : act === 'chop' ? max(0, 1 - 4 * u) : 0; // raise: the Chopper is over her head (1) or down (0)
    for (const s of [-1, 1]) { for (const [y, ky, fy, kz, by, bk] of [[-6, 3, 12, 27, -30, 16], [-10, -20, -26, 25, -44, 13]]) { const e = fly ? 1 : hit ? 0.6 : 0, kx = 11 - 4 * e, Ky = ky + e * (-16 - ky), Kz = kz + e * (bk + 5 - kz), Fy = fy + e * (by - fy), Fz = 1 + e * (bk - 1); S(1.6 * s, y, 25, 1.1, kx * s, Ky, Kz, 0.95, C.green, 0.8); S(kx * s, Ky, Kz, 0.95, (17 - 8 * e) * s, Fy, Fz, 0.6, C.green, 0.8); } // four thin legs, which trail behind her in the air
      const sp = (a, b) => { for (const v of [0.3, 0.5, 0.7]) dab(a[0] + v * (b[0] - a[0]), a[1] + v * (b[1] - a[1]) + 1, a[2] + v * (b[2] - a[2]) + 0.4, 0.3, a[0] + v * (b[0] - a[0]) - 0.6 * s, a[1] + v * (b[1] - a[1]) + 2.4, a[2] + v * (b[2] - a[2]) - 1.6, 0.12, INK, 0.002); }, arm = (e, w, f) => { S(2 * s + sw, 1 + Y0, 43 + Z0, 1.5, e[0], e[1], e[2], 1.7, C.green, 1); S(e[0], e[1], e[2], 2, w[0], w[1], w[2], 1.5, C.green, 1); S(w[0], w[1], w[2], 1.2, f[0], f[1], f[2], 0.7, C.moss, 0.9); sp(e, w); };
      if (act === 'strike') { const r = sin(Math.PI * min(1, 1.6 * u)), g = s > 0 ? r : 0.55 * r; arm([6 * s, 9 + 6 * g, 39 + 3 * g], [4 * s, 14 + 14 * g, 47 - 3 * g], [2.4 * s, 17 + 21 * g, 44 - 6 * g]); }
      else if (act === 'reach') arm([6.5 * s, 7, 44], [7 * s, 13, 56], [5 * s, 20, 57]); // both arms drawn back over her head, to strike
      else if (act === 'raise' || act === 'chop') arm([5 * s, 7 + 2 * (1 - raise), 41 + 7 * raise], [3 * s, 7 + 11 * (1 - raise), 41 + 20 * raise], [0.8 * s, 9 + 15 * (1 - raise), 37 + 28 * raise]);
      else if (q.sheet || act === 'pick') { const k = act === 'pick' ? sin(Math.PI * min(1, u)) : 0; arm([6.5 * s, 7 + 2 * k, 36 - 9 * k], [9 * s, 13 + 3 * k, 41 - 22 * k], [9 * s, 17 + 4 * k, 36 - 28 * k]); }
      else if (act === 'fold') arm([6 * s, 5, 42], [7 * s, 6, 55], [4 * s, 0, 61]); // her arms at her head
      else arm([4.6 * s, 6, 33.5], [2 * s, 12, 43.5], [2.6 * s, 13.4, 34.5]); } // folded, as in prayer
    if (q.sheet && act !== 'fold') { const y = 17, k = act === 'pick' ? 1 - u : 0, w = 0.8 * sin(9 * t); for (let i = 0; i < 9; i++) S(-15, y + 0.3 * w * (i - 4) + 6 * k, 45 - 3.7 * i - 22 * k + 2.4 * k * i, 2.6, 15, y - 0.3 * w * (i - 4) + 6 * k, 45 - 3.7 * i - 22 * k + 2.4 * k * i, 2.6, C.paper, 1); } // the sheet of paper that she carries
    const tool = (h, d, up2) => { const y = h[1], z = h[2], ny = up2, nz = -d, on = (a, b) => [y + a * d + b * ny, z + a * up2 + b * nz], C2 = (a, b, r, e, g, r2, c, w, u2) => { const p = on(a, b), o = on(e, g); S(0, p[0], p[1], r, 0, o[0], o[1], r2, c, w, u2); }, D2 = (a, b, e, g, r) => { const p = on(a, b), o = on(e, g); dab(0, p[0], p[1], r, 0, o[0], o[1], r, INK, 0.003); }; // on: a place a mm along the match and b mm to the side that cuts
      C2(0, 0, 1.3, 20, 0, 1.3, C.wood, 0.8); ball(0, ...on(-1.5, 0), 2.1, C.red, 0.8); // the match, with its red head as the knob
      if (q.tool === 2) { for (let i = -5; i <= 5; i++) { const e = Math.sqrt(121 - 4.41 * i * i); C2(24 + 2.1 * i, 5 - e, 1.6, 24 + 2.1 * i, 5 + e, 1.6, C.steel, 1, -1); } for (const r of [8.5, 5]) for (let i = 0; i < 14; i++) { const a = Math.PI * i / 7, b = a + Math.PI / 7; D2(24 + r * cos(a), 5 + r * sin(a), 24 + r * cos(b), 5 + r * sin(b), 0.3); } } // a tin lid, with its rings
      else { for (const b of [2.6, 5.6, 8.8]) C2(14, b, 2.6, 33, b, 2.6, C.steel, 1, -1); C2(13.4, 12, 0.9, 33.6, 12, 0.9, C.paper, 0.9); D2(19, 5.6, 28, 5.6, 0.9); } }; // a razor blade, with its bright edge and its slot
    if (act === 'raise' || act === 'chop') { const a = 1.9 - 2.2 * (1 - raise); tool([0, 9 + 15 * (1 - raise), 37 + 28 * raise], cos(a), sin(a)); } else if (q.tool && !fly && !hit && act !== 'pick' && act !== 'fold' && !q.sheet) tool([0, 14.5, 33], 0.12, 0.99); // held upright in her folded arms
    if (act === 'strike' && u < 0.55) for (let i = 0; i < 7; i++) { const a = 0.45 + 2 * Math.PI * i / 7, r0 = 9 + 20 * u, r1 = r0 + 8 * (1 - u); dab(r0 * cos(a), 40, 40 + r0 * sin(a), 0.9, r1 * cos(a), 40, 40 + r1 * sin(a), 0.25, i & 1 ? C.red[2] : INK, 0.03); } // the blow
    const hy = 2 + lean, hz = 53 - 0.5 * lean; bend([sw, hy, hz], fly ? -0.5 : -0.06, q.yaw || 0.1); core(sw, hy, hz, -1.5); const h = (x, y, z) => [sw + x, hy + y, hz + z];
    S(...h(-4.4, 0, 1.6), 2.6, ...h(4.4, 0, 1.6), 2.6, C.green); S(...h(0, 0.6, 0.6), 3, ...h(0, 2, -4.4), 1.3, C.green); for (const s of [-1, 1]) { S(...h(5.8 * s, 1.4, 3), 3, ...h(5 * s, 1.6, 0.8), 2.5, C.lime, L.line, 3); dot(...h(5.4 * s, 4.2, 2.2), 0.85, INK, 0.006); const b = fly || hit ? -9 : 7; dab(...h(1.4 * s, 1.4, 4), 0.3, ...h(6 * s, b, 15), 0.12, INK, 0.001); } dab(...h(-1, 3.4, -4), 0.24, ...h(1, 3.4, -4), 0.24, INK, 0.0045); // the three-cornered head, the great eyes, the feelers
    core(); const k = q.veil ? 1 : act === 'fold' ? min(1, 1.15 * u) : 0; if (k > 0) { const y = -10 * (1 - k), z = 9 * (1 - k); S(...h(-5 - 9 * (1 - k), -2.4, 5.4 + z), 1.7 + 2 * (1 - k), ...h(5 + 9 * (1 - k), -2.4, 5.4 + z), 1.7 + 2 * (1 - k), C.paper, 1); for (const s of [-1, 1]) S(...h(4.4 * s, -4.6 + y, 3 + z), 2.8, ...h(6 * s, -7 + y, 3 + z - 16 * k + 0.7 * sin(1.3 * t + s)), 1.7, C.paper, 1); S(...h(0, -5 + y, 3.4 + z), 3.8, ...h(0, -8 + y, 3.4 + z - 17.4 * k), 2.8, C.paper, 1); } // a scarf of white paper, which she lays over her head while she folds it
    bend(null);
  }

  function foot(q) { // a bird's foot that the Chopper took off, for a bird 1.6 m wide: the shin's end, three toes ahead and one behind, with dark claws
    S(0, 0, 34, 6, 0, 0, 10, 5, C.ochre, 1.2); for (const [x, y] of [[-20, 26], [0, 33], [20, 26], [0, -22]]) { S(0, 0, 9, 4.6, 0.7 * x, 0.7 * y, 8, 3.8, C.ochre, 1.2); S(0.7 * x, 0.7 * y, 8, 3, x, y, 0, 0.8, C.leg, 1); } ball(0, 0, 35, 4.6, C.red, 0.8, 3);
  }

  function remy(q) { // a neat mouse with clean paws and a very straight apron (his card)
    const t = q.t || 0, hy = 1, hz = 33.5, stir = q.act === 'cook' ? 1 : 0, fur = C.fawn;
    S(0, -2.5, 10.5, 9, 0, -0.5, 24, 6.2, fur); S(0, 3, 9, 7.4, 0, 3.4, 20.5, 4.6, C.paper, 0.8); core(0, 1, 14, 2); for (const x of [-3.4, 0, 3.4]) dab(x, 10.4, 5, 0.42, 0.72 * x, 8.2, 19.5, 0.42, C.stripe[2 * li], 0.004); core(); S(-5.4, 5.6, 16.8, 0.8, 5.4, 5.6, 16.8, 0.8, C.stripe, 0.4, 3); // the body and the apron with its strings
    for (const s of [-1, 1]) { S(5.4 * s, 0, 4, 3.8, 6 * s, 4.5, 2.6, 2.4, fur); S(6 * s, 4.5, 1.7, 1.6, 6.8 * s, 12, 1.6, 1.4, C.rose, 1); }
    line([[0, -9, 6], [-5, -17, 3], [-3, -26, 6], [3, -30, 13], [2, -29, 20]], 1.4, 0.5, C.rose, 0.8);
    const g = stir ? [6 + 3.2 * cos(3.4 * t), 15 + 3.2 * sin(3.4 * t), 21] : [7.5, 12, 19]; S(6, 0.5, 23, 2.4, 11, 7, 18.5, 2, fur); S(11, 7, 18.5, 2, g[0], g[1] - 1, g[2], 1.7, fur); ball(g[0], g[1] - 1, g[2], 1.9, C.rose, 1); S(-6, 0.5, 23, 2.4, -11, 6, 17, 2, fur); S(-11, 6, 17, 2, -7.6, 11, 16.5, 1.7, fur); ball(-7.6, 11, 16.5, 1.9, C.rose, 1);
    S(g[0], g[1], g[2] + 7, 0.9, g[0], g[1] + 0.6, g[2] - 9, 0.9, C.wood, 0.7); if (!stir) S(g[0] - 1.4, g[1] + 0.6, g[2] + 9.4, 2.6, g[0] + 1.4, g[1] + 0.6, g[2] + 9.4, 2.6, C.wood, 0.8); // the wooden spoon
    bend([0, hy, hz], -0.02, q.yaw || 0); core(0, hy, hz, 0); const h = (x, y, z) => [x, hy + y, hz + z];
    S(...h(0, -2, 0), 7.2, ...h(0, 3.4, -1.4), 5.2, fur); S(...h(0, 3.4, -1.4), 4.9, ...h(0, 8.6, -2.8), 2.1, fur); S(...h(0, 5, -4), 2.8, ...h(0, 8.4, -3.8), 1.5, C.cream, 0); ball(...h(0, 10.4, -2.4), 1.3, C.rose, 0.8);
    for (const s of [-1, 1]) { S(...h(4.6 * s, -3, 5), 3, ...h(8.6 * s, -4.4, 9), 5.4, fur); S(...h(5.6 * s, -1.6, 6), 1.8, ...h(8.8 * s, -2, 9), 3.8, C.rose, 0); for (const w of [-1, 0, 1]) dab(...h(1.6 * s, 7.6, -3.2), 0.15, ...h(9 * s, 5.6 - w, -3 + 2.2 * w), 0.05, INK, 0.001); dab(...h(2 * s, 4.8, 4.6), 0.3, ...h(4.8 * s, 3.2, 4.4), 0.36, INK); }
    eyes(3.7, hy + 4.4, hz + 1.6, 1.3, 0.35, 0.5); dab(...h(-1.6, 7.2, -5.2), 0.3, ...h(1.6, 7.2, -5.2), 0.3, INK, 0.0035);
    if (q.cap !== false) { S(...h(-5, -2.4, 7.6), 1.7, ...h(5, -2.4, 7.6), 1.7, C.stripe, 1, 6); S(...h(-4.2, 2, 7.4), 1.7, ...h(4.2, 2, 7.4), 1.7, C.stripe, 1, 7); S(...h(-3.6, -0.6, 11), 3, ...h(3.6, -0.6, 11), 3, C.paper, 1, 7); S(...h(-2, -0.4, 14.4), 1.6, ...h(2, -0.4, 14.4), 1.6, C.paper, 1, 8); core(0, hy, hz + 9, 1); dot(...h(0, 3.4, 11.2), 1.15, C.ochre[2 * li], 0.009); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; dab(...h(1.7 * cos(a), 3.4, 11.2 + 1.7 * sin(a)), 0.2, ...h(2.5 * cos(a), 3.4, 11.2 + 2.5 * sin(a)), 0.2, C.ochre[2 * li], 0.009); } } // the paper cap of a counter hand, with the mark of a gold sun
    core(); bend(null);
    if (stir) { S(6, 17.5, 5.6, 5.6, 6, 17.5, 9, 7, C.steel); S(0.4, 17.5, 14, 1.9, 11.6, 17.5, 14, 1.9, C.steel, 1); S(6, 12, 14, 1.9, 6, 23, 14, 1.9, C.steel, 1); core(6, 17.5, 8, 2); for (let k = 0; k < 2; k++) for (let i = 0; i < 12; i++) { const a = Math.PI * (i + 0.5 * k) / 6; dot(6 + (6.6 + 0.5 * k) * cos(a), 17.5 + (6.6 + 0.5 * k) * sin(a), 6.4 + 3.4 * k, 0.5, INK, 0.001); } core(); S(2.4, 17.5, 15.2, 1.4, 9.6, 17.5, 15.2, 1.4, C.ochre, 0, 8); S(6, 14, 15.2, 1.4, 6, 21, 15.2, 1.4, C.ochre, 0, 8); for (const i of [0, 1]) { const u = (0.35 * t + 0.5 * i) % 1; line([[4 + 4 * i, 18, 19 + 12 * u], [5.6 + 4 * i, 18, 23 + 12 * u], [3.6 + 4 * i, 18, 27 + 12 * u]], 0.8 * (1 - u) + 0.1, 0.1, C.ash, 0); } } // a thimble for a pot, and its steam
  }

  function wheel(q) { // Chris's wheel, about its axle (x to the right, y ahead, z up): q.r its inner radius, q.w its width (mm), q.a how far it is turned (rad). Its front is closed by spokes, and its back is open: there he climbs in. The hull's nose stands in it. q.gray: of gray wire, as in his cage. If not, of matchsticks and paper
    const r = q.r, y0 = 0, y1 = -q.w, a0 = q.a || 0, ring = (y, m, w, c, l) => { for (let i = 0; i < m; i++) { const a = a0 + 2 * Math.PI * i / m, b = a0 + 2 * Math.PI * (i + 1) / m; S((r + w) * cos(a), y, (r + w) * sin(a), w, (r + w) * cos(b), y, (r + w) * sin(b), w, c, l); } };
    if (!q.gray) {
      for (let i = 0; i < 18; i++) { const a = a0 + Math.PI * i / 9, x = (r + 1) * cos(a), z = (r + 1) * sin(a); S(x, y0 + 3, z, 1.1, x, y1 - 3, z, 1.1, C.wood, 0.7); ball(x, y0 + 4, z, 2, C.red, 0.7); }
      ring(y0, 27, 2.4, C.paper, 0.9); ring(y1, 27, 2.4, C.paper, 0.9);
      for (let i = 0; i < 6; i++) { const a = a0 + Math.PI * (i + 0.5) / 3; S(3 * cos(a), y0, 3 * sin(a), 1.1, r * cos(a), y0, r * sin(a), 1.1, C.wood, 0.7); } ball(0, y0, 0, 4.4, C.paper, 0.9); return; }
    for (let i = 0; i < 30; i++) { const a = a0 + Math.PI * i / 15, x = (r + 0.8) * cos(a), z = (r + 0.8) * sin(a); S(x, y0, z, 0.75, x, y1, z, 0.75, C.steel, 0.5); } // the bars that he runs on
    ring(y0, 30, 1.5, C.steel, 0.8); ring(y1, 30, 1.5, C.steel, 0.8);
    for (let i = 0; i < 6; i++) { const a = a0 + Math.PI * (i + 0.5) / 3; S(3 * cos(a), y0, 3 * sin(a), 1.1, r * cos(a), y0, r * sin(a), 1.1, C.steel, 0.7); } ball(0, y0, 0, 4.4, C.steel, 0.8);
  }

  function veil(q) { // Sister's paper veil in the wind, a folded sheet that turns over and over (q.a, rad)
    const a = q.a || 0, c = cos(a), s = sin(a), e = 4 * sin(1.7 * a), at2 = (y, z) => [y * c - z * s, y * s + z * c]; for (const [y, z] of [[-3.2, -3.2], [0, 0.5], [3.2, 3.2]]) { const p = at2(y, z), r = at2(y + 2.4, z + 1.2 + 0.3 * e); S(-8 + 0.2 * e, p[0], p[1], 2.7, 8, r[0], r[1], 2.7, C.paper, 1); }
  }

  function rays(q) { // the light that falls on Gerald at a critical moment: gold rays round him, long and short in turn, that go slowly round
    const t = q.t || 0, m = 14; for (let i = 0; i < m; i++) { const a = (q.a || 0) + 2 * Math.PI * i / m, c = cos(a), s = sin(a), l = (i & 1 ? 9 : 17) * (1 + 0.18 * sin(6 * t + 2.1 * i)); S(30 * c, 0, 30 * s, 1.9, (30 + l) * c, 0, (30 + l) * s, 0.7, C.spark, 0.2); }
  }
  const WHO = { rays: rays, wheel: wheel, veil: veil, chris: chris, charlotte: charlotte, gerald: (q) => { q.who = 'gerald'; lemming(q); }, lenny: (q) => { q.who = 'lenny'; lemming(q); }, harold: harold, ants: ants, sister: sister, foot: foot, remy: remy };
  function draw(name, look, N, put, j, o, fwd, up, scale, eye, q) { // a figure whose feet stand at o (m), which looks along fwd with its head toward up: places and ways about the joint j in the design's frame, or in the world with j -1. eye: the eye's place there. scale: 1 as drawn
    li = look || 0; L = W3[li]; n = 0; tn = 0; B = null; KL = -1e9; O = o; Q = 1; EY = eye; const s = 0.001 * (scale || 1), rx = fwd[1] * up[2] - fwd[2] * up[1], ry = fwd[2] * up[0] - fwd[0] * up[2], rz = fwd[0] * up[1] - fwd[1] * up[0]; R = [s * rx, s * ry, s * rz]; Y = [s * fwd[0], s * fwd[1], s * fwd[2]]; Z = [s * up[0], s * up[1], s * up[2]];
    WHO[name](q); for (let i = 0; i < n; i++) { A[8 * i + 3] *= s; A[8 * i + 7] *= s; wid[i] *= 1; } for (let i = 0; i < tn; i++) { top[9 * i + 3] *= s; top[9 * i + 7] *= s; } Q = s; send(put, N, j); Q = 1; return n + tn;
  }
  return { draw: draw, WHO: WHO, C: C };
})();
