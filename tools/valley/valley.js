// valley.js: a prototype of the valley's equation, for Tony's judgment (2026-12-18). Not game code yet.
// The world is slices across the valley at stations along its axis (Tony: "canyon slice lines"). Each slice holds the
// cross-section's numbers: the floor's half-widths, the depth, the stream's place, and each wall's run by height. A point's
// height comes from the two slices around it. The parts and their sources:
//  - the floor's width from the balance of lateral and vertical erosion (Limaye and Lamb 2014): weak rock and slow incision
//    give wide, shallow valleys, and hard rock with fast incision gives narrow, deep ones; the floor widens downstream as
//    drainage area to the power 0.3 (Clubb and others 2022)
//  - the walls' steps from the rock layers (NPS, Grand Canyon): hard layers stand as cliffs, soft layers lie as slopes and benches
//  - steep walls outside the valley's bends and gentle slopes inside them (Dury 1964, underfit streams)
//  - river terraces (benches at old floor levels) on the inside of bends only, so they are unpaired
//  - the stream as a sine-generated curve: its direction is a sine of the distance along it, about 11 channel widths
//    a wavelength (Leopold and Langbein 1966; bend radius 2 to 3 widths, Leopold and Wolman 1960)
//  - farm bench terraces on slopes of 7 to 25 degrees: level treads of 4 m and risers of up to 2 m, cut and fill equal (FAO)
'use strict';
const D2R = Math.PI / 180;

// ---- seeded value noise
function hash2(i, j, seed) { let h = (Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(seed, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
function vnoise(x, y, seed) { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const a = hash2(i, j, seed), b = hash2(i + 1, j, seed), c = hash2(i, j + 1, seed), d = hash2(i + 1, j + 1, seed); return (a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy) * 2 - 1; }
function fbm(x, y, seed, oct) { let s = 0, a = 0.5, f = 1, n = 0; for (let k = 0; k < oct; k++) { s += a * vnoise(x * f, y * f, seed + k * 101); n += a; a *= 0.5; f *= 2.03; } return s / n; }
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
const J0 = (x) => { const q = x * x / 4; return 1 - q + q * q / 4 - q * q * q / 36 + q * q * q * q / 576; }; // Bessel J0, enough for x < 2

// ---- the locations (Tony: "locations that change how the generator generates the wall"). Claude's numbers, for play feel.
// wall: segments from the floor up, each [share of the depth, run per meter of rise (the cot of its angle)].
// terraces: [height over the floor (m), tread width (m)], on the inside of bends only.
const TYPES = {
  crevasse: { D: 28, W: 2.6, w: 4, omega: 0, asym: 0.1, farm: 0, trees: 0.05, terraces: [],
    wall: [[1.0, 0.07]] },                                                       // hard rock, fast incision: the floor is the stream, the walls stand at 86 degrees
  farm: { D: 32, W: 110, w: 7, omega: 55, asym: 0.3, farm: 1, trees: 0.35, terraces: [[3.5, 30]],
    wall: [[0.78, 2.6], [0.14, 1.6], [0.08, 0.3]] },                             // weak rock: a wide floor, slopes of 17 and 27 degrees, a caprock ledge at the rim
  canyon: { D: 96, W: 7, w: 9, omega: 20, asym: 0.35, farm: 0, trees: 0.35, terraces: [],
    wall: [[0.19, 0.45], [0.015, 28], [0.15, 0.10], [0.21, 1.6], [0.012, 18], [0.125, 0.08], [0.11, 1.4], [0.09, 0.10]] },
    // the inner gorge in hard rock, a wide platform (Tonto-like), a cliff (Redwall-like), a slope (Supai-like), a bench (Esplanade-like),
    // a cliff (Coconino-like), a slope (Toroweap-like) and the rim's caprock cliff (Kaibab-like)
  wide: { D: 48, W: 230, w: 5, omega: 72, asym: 0.5, farm: 0, trees: 0.7, terraces: [[6, 60], [15, 30]],
    wall: [[0.55, 1.7], [0.45, 0.16]] }                                         // a wide floor that a larger river carved, now an underfit stream with tight meanders; talus under a cliff
};
const NZ = 96; // the wall's table: run at NZ + 1 heights, as shares of the depth

function wallTable(T) { // run (m) at each share of the depth, for the type's own depth, with corners rounded over about 2% of the depth
  const N = NZ * 4, cot = new Float64Array(N + 1), X = new Float64Array(NZ + 1);
  let z0 = 0; for (const [f, c] of T.wall) { const n = Math.round(f * N); for (let k = 0; k < n && z0 + k <= N; k++) cot[z0 + k] = c; z0 += n; }
  for (let k = z0; k <= N; k++) cot[k] = T.wall[T.wall.length - 1][1];
  const sm = new Float64Array(N + 1), R = 4; // round the corners: a short box filter
  for (let k = 0; k <= N; k++) { let s = 0, n = 0; for (let q = -R; q <= R; q++) { const j = k + q; if (j >= 0 && j <= N) { s += cot[j]; n++; } } sm[k] = s / n; }
  const dz = T.D / N; let x = 0;
  for (let k = 1; k <= N; k++) { x += 0.5 * (sm[k - 1] + sm[k]) * dz; if (k % 4 === 0) X[k / 4] = x; }
  return X;
}
for (const k in TYPES) TYPES[k].X = wallTable(TYPES[k]);

// ---- the valley: stretches of types along the axis, blended over BL m
function make(seed, plan, opts) {
  const o = opts || {}, BL = o.blend || 160, DS = 2; // m between slices
  let s0 = 0; const st = plan.map(([type, len]) => { const r = { T: TYPES[type], name: type, a: s0, b: s0 + len }; s0 += len; return r; });
  const L = s0, n = Math.floor(L / DS) + 1;
  const Lv = o.Lv || 1600, wv = (o.wv === undefined ? 30 : o.wv) * D2R, ph0 = o.ph0 === undefined ? 0.7 : o.ph0; // the valley's own bends: wavelength, largest turn, phase
  const weights = (s) => { const w = st.map((r, j) => (j === 0 ? 1 : smooth(r.a - BL / 2, r.a + BL / 2, s)) * (j === st.length - 1 ? 1 : 1 - smooth(r.b - BL / 2, r.b + BL / 2, s)));
    const t = w.reduce((a, b) => a + b, 0) || 1; return w.map((v) => v / t); };
  const V = { L: L, DS: DS, n: n, seed: seed, st: st, kmax: wv * 2 * Math.PI / Lv,
    ax: new Float64Array(n), ay: new Float64Array(n), th: new Float64Array(n), k: new Float64Array(n), // the axis: place, heading from +y, curvature (+ turns left)
    D: new Float64Array(n), Wl: new Float64Array(n), Wr: new Float64Array(n), w: new Float64Array(n), c: new Float64Array(n), ph: new Float64Array(n), // depth, floor half-widths left and right, the stream's width, place across and angle
    Xl: [], Xr: [], Xnl: [], Xnr: [], farm: new Float64Array(n), trees: new Float64Array(n), z0: new Float64Array(n), mix: [] };
  let x = 0, y = 0, t = 0, pu = 0; // the stream: its length along itself (t) and its place across (pu)
  for (let i = 0; i < n; i++) {
    const s = i * DS, wt = weights(s); V.mix.push(wt);
    const arg = 2 * Math.PI * s / Lv + ph0, th = wv * Math.sin(arg); V.th[i] = th; V.k[i] = V.kmax * Math.cos(arg);
    if (i > 0) { x += Math.sin(th) * DS; y += Math.cos(th) * DS; } V.ax[i] = x; V.ay[i] = y;
    let D = 0, W = 0, w = 0, om = 0, asym = 0, farm = 0, tr = 0; const X = new Float64Array(NZ + 1), terr = [];
    st.forEach((r, j) => { const q = wt[j]; if (!q) return; const T = r.T; D += q * T.D; W += q * T.W; w += q * T.w; om += q * T.omega; asym += q * T.asym; farm += q * T.farm; tr += q * T.trees;
      for (let z = 0; z <= NZ; z++) X[z] += q * T.X[z]; for (const [h, b] of T.terraces) terr.push([h, b * q]); });
    const kh = clamp(V.k[i] / V.kmax, -1, 1), spread = 1 + 0.22 * fbm(s / 160, 7.7, seed, 3), grow = Math.pow(1 + s / 4000, 0.3); // the floor broadens downstream (Tony; A^0.3)
    D *= 1 + 0.08 * fbm(s / 300, 1.3, seed, 2); V.D[i] = D; V.w[i] = w; V.farm[i] = farm; V.trees[i] = tr;
    V.Wl[i] = Math.max(w * 0.6, W * grow * spread * (1 + 0.35 * asym * kh)); V.Wr[i] = Math.max(w * 0.6, W * grow * spread * (1 - 0.35 * asym * kh)); // a wider floor inside a bend
    for (const side of [1, -1]) { // each wall's run by height: steeper outside a bend, gentler inside it, alcoves where side canyons enter, and terraces inside a bend
      const inner = side * kh, innerT = smooth(0.1, 0.6, inner), m = new Float64Array(NZ + 1), mn = new Float64Array(NZ + 1), al = alcove(s, side, seed);
      for (let z = 0; z <= NZ; z++) { const zz = z / NZ, zm = zz * D, wob = 1 + 0.22 * fbm(s / 38, zz * 9 + side * 5, seed + 3, 3);
        let b = X[z] * (1 + asym * inner) * wob * (1 + al * (0.3 + zz)); mn[z] = b;
        for (const [h, B] of terr) b += B * innerT * smooth(h - 0.7, h + 0.7, zm);
        m[z] = z ? Math.max(b, m[z - 1] + 0.01) : 0; mn[z] = z ? Math.max(mn[z], mn[z - 1] + 0.01) : 0; } // no overhangs: a height field
      if (side > 0) { V.Xl.push(m); V.Xnl.push(mn); } else { V.Xr.push(m); V.Xnr.push(mn); }
    }
    // the stream: a sine-generated curve (Leopold and Langbein), its direction from the valley's line a cosine of its own length, 11 widths a wavelength down the valley
    const omr = om * D2R, lamc = 11 * w / Math.max(0.3, J0(omr)), phi = omr * Math.cos(2 * Math.PI * t / lamc);
    if (i > 0) { const dt = DS / Math.max(0.3, Math.cos(phi)); t += dt; pu += Math.sin(phi) * dt; }
    const belt = Math.max(0, Math.min(V.Wl[i], V.Wr[i]) - 0.8 * w), mid = -0.45 * asym * kh * Math.min(V.Wl[i], V.Wr[i]); // the belt keeps to the floor, and its middle lies toward the outer wall
    pu = clamp(pu, -belt * 1.1, belt * 1.1); V.c[i] = clamp(mid + pu, -V.Wr[i] + 0.6 * w, V.Wl[i] - 0.6 * w); V.ph[i] = phi;
    V.z0[i] = -0.0015 * s; // the floor falls 1.5 m a km (the Colorado in Grand Canyon: about 2,200 ft in 280 miles)
  }
  // the depth over a long window (a Gaussian of 250 m): the river's floor keeps its steady fall, so a deeper stretch means
  // a higher desert, which rises gently over several hundred meters (the Grand Canyon is deepest where it cuts the Kaibab upwarp)
  const Ds = new Float64Array(n), sg = 250 / DS, R = Math.ceil(3 * sg);
  for (let i = 0; i < n; i++) { let a = 0, b = 0; for (let q = -R; q <= R; q++) { const j = Math.min(n - 1, Math.max(0, i + q)), g = Math.exp(-0.5 * (q / sg) * (q / sg)); a += g * V.D[j]; b += g; } Ds[i] = a / b; }
  V.D = Ds;
  return V;
}
// the desert's height at a world point: from the station level with it along the valley's run (y), so it has no seams
function desert(V, x, y) {
  let lo = 0, hi = V.n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (V.ay[m] <= y) lo = m; else hi = m; }
  const i = clamp(lo, 0, V.n - 1), s = i * V.DS;
  return V.z0[i] + 1.5 + V.D[i] + 0.9 * fbm(x / 70, y / 70, V.seed + 21, 3) + 4 * fbm(x / 450, y / 450, V.seed + 23, 2); // dunes, and broad swells of the plateau
}
function alcove(s, side, seed) { // amphitheaters where side canyons meet the valley, a few hundred m apart on each side
  const cell = 260, i = Math.floor(s / cell); let a = 0;
  for (let k = i - 1; k <= i + 1; k++) { if (hash2(k, side > 0 ? 11 : 17, seed) < 0.35) continue; const c = (k + hash2(k, 5, seed)) * cell, sg = 40 + 50 * hash2(k, 9, seed), A = 0.3 + 0.7 * hash2(k, 13, seed), q = (s - c) / sg; a += A * Math.exp(-q * q); }
  return a;
}

// ---- one slice's cross-section: the floor with its stream, a wall on each side, then the rim's desert. u: + to the left of the axis
function sliceZ(V, i, u, zd) { // zd: the desert's height at the world point (by default the slice's own rim)
  const side = u >= 0 ? 1 : -1, W = side > 0 ? V.Wl[i] : V.Wr[i], X = side > 0 ? V.Xl[i] : V.Xr[i], Xn = side > 0 ? V.Xnl[i] : V.Xnr[i], a = Math.abs(u), s = i * V.DS, zf = V.z0[i];
  const rim = zd === undefined ? zf + 1.5 + V.D[i] + 0.9 * fbm(u / 70, s / 70, V.seed + 21, 3) : zd, D = rim - zf - 1.5;
  const dd = Math.abs(u - V.c[i]) * Math.cos(V.ph[i]), w = V.w[i]; // across the stream, from its line
  if (a <= W) { // the floor: an apron rises 1.5 m in its last 12 m toward the wall, the floodplain leans to the stream, and the channel is a parabola
    if (dd < w / 2) return { z: zf - (w / 9) * (1 - (2 * dd / w) * (2 * dd / w)), kind: 'water', slope: 0 };
    return { z: zf + 1.5 * smooth(W - 12, W, a) + Math.min(1.2, 0.004 * dd) + 0.18 * fbm(u / 5, s / 5, V.seed + 9, 2), kind: 'floor', slope: 0 };
  }
  const r = a - W;
  if (r >= X[NZ]) return { z: rim, kind: 'rim', slope: 0 }; // the desert: no trees up there (Tony)
  let lo = 0, hi = NZ; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (X[m] <= r) lo = m; else hi = m; }
  const q = (r - X[lo]) / Math.max(1e-9, X[hi] - X[lo]), zz = (lo + q) / NZ, z = zf + 1.5 + zz * D; // the wall's share of the height, times the local depth
  const run = (X[hi] - X[lo]) / (D / NZ), slope = Math.atan(1 / Math.max(1e-6, run)) / D2R;
  const natural = Math.atan(1 / Math.max(1e-6, (Xn[hi] - Xn[lo]) / (D / NZ))) / D2R; // the slope without the terraces
  const kh = clamp(V.k[i] / V.kmax, -1, 1), inner = smooth(0.15, 0.6, side * kh);
  if (V.farm[i] > 0.01 && inner > 0 && slope > 7 && slope < 25 && natural > 7) { // farm bench terraces on the gentle inner wall (FAO: riser height from the bench's width and the slope)
    const Hr = 1.5, U = 0.75, tn = Math.tan(slope * D2R), b = Math.max(1, Hr * (1 / tn - U)), rr = U * Hr / (b + U * Hr); // one riser height, so the bench's width follows the slope (2.6 m at 22 degrees, 7.4 m at 10)
    const zh = (z - zf - 1.5) / Hr, nfl = Math.floor(zh), fr = zh - nfl, zt = zf + 1.5 + Hr * (nfl + (1 - rr) / 2 + smooth(1 - rr, 1, fr)); // cut and fill equal
    const wgt = V.farm[i] * inner * smooth(7, 10, slope) * (1 - smooth(22, 25, slope));
    return { z: z + (zt - z) * wgt, kind: wgt > 0.5 ? 'farm' : 'wall', slope: slope };
  }
  return { z: z, kind: slope > 55 ? 'cliff' : (slope < 4 ? 'bench' : 'wall'), slope: slope };
}
function height(V, s, u, zd) {
  const f = clamp(s / V.DS, 0, V.n - 1.0001), i = Math.floor(f), g = f - i, h0 = sliceZ(V, i, u, zd), h1 = sliceZ(V, i + 1, u, zd);
  return { z: h0.z + (h1.z - h0.z) * g, kind: g < 0.5 ? h0.kind : h1.kind, slope: g < 0.5 ? h0.slope : h1.slope };
}

// ---- the world's (x, y): the nearest slice on the axis, then the offset across it
function toSU(V, x, y, hint) {
  let best = hint === undefined ? 0 : hint, bd = Infinity; const lo = Math.max(0, best - 300), hi = Math.min(V.n - 1, best + 300);
  for (let i = lo; i <= hi; i += 3) { const dx = x - V.ax[i], dy = y - V.ay[i], d = dx * dx + dy * dy; if (d < bd) { bd = d; best = i; } }
  for (let i = Math.max(0, best - 3); i <= Math.min(V.n - 1, best + 3); i++) { const dx = x - V.ax[i], dy = y - V.ay[i], d = dx * dx + dy * dy; if (d < bd) { bd = d; best = i; } }
  const th = V.th[best], nx = -Math.cos(th), ny = Math.sin(th); // the left normal of the heading (sin th, cos th)
  const u = (x - V.ax[best]) * nx + (y - V.ay[best]) * ny, along = (x - V.ax[best]) * Math.sin(th) + (y - V.ay[best]) * Math.cos(th);
  return { s: best * V.DS + along, u: u, i: best };
}
module.exports = { TYPES, make, height, sliceZ, toSU, desert, fbm, hash2, smooth, clamp, NZ };
