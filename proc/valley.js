// The valley (build 199; Tony, 2026-12-18: "it's meant to be like the grand canyon, a great valley carved down with travel able desert flats around the forest valley", "It's an infinite
// valley, we just keep going", "there will be locations that change how the generator generates the wall", and "I just want an equation with bits that express geologically believable
// river valley"). Claude's prototype of that day (tools/valley/valley.js, which Tony saw as cross sections and a plan view) made endless: the valley is slices across its axis, one every
// DS m, made a chunk of CH slices at a time as a flight needs them. Each slice holds its cross-section's numbers: the floor's half-widths, the depth, the stream's place, and each wall's
// run by height. A point's height comes from the two slices around it. The bits and their sources (spec 4.2):
//  - the walls' steps from the rock's layers (NPS, Grand Canyon): a hard layer stands as a cliff, a soft layer lies as a slope or a bench
//  - the floor's width from the balance of the sides' erosion and the bed's (Limaye and Lamb 2014), and it widens downstream as the drainage area to the power 0.3 (a 2022 study in Earth Surface Dynamics)
//  - a steep wall outside each of the valley's bends and a gentle one inside it, with terraces on the gentle side only (unpaired: Dury; the Kentucky River's slip-off slopes)
//  - the stream as a sine-generated curve, about 11 of its widths a bend (Langbein and Leopold 1966; a bend's radius 2 to 3 widths, Leopold and Wolman 1960)
//  - a farm's bench terraces on slopes of 7 to 25 degrees: one riser height of 1.5 m, so a bench's width follows the slope (FAO's bench terraces)
//  - the bed falls 1.5 m a km (the Colorado through the Grand Canyon: about 2,200 feet in 280 miles)
// The world's scale (Tony's call 1A: "put a scaler in the setting, we might 2x everything later") multiplies every size: the valley's own numbers stand at scale 1, and a point (x, y) of the
// world reads the valley at ((x - ox) / S, (y - oy) / S), its height times S. The plane keeps its own size.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.valley = (function () {
  'use strict';
  const D2R = Math.PI / 180, DS = 2, CH = 128, BL = 160, NZ = 96, NZ1 = NZ + 1; // m between slices, slices a chunk, the blend between two places (m), the wall's heights
  const AX = { L: 1600, turn: 30 * D2R, ph: 0.7 }; // the valley's own bends: their wavelength (m), the largest turn of its axis, the phase at its start (Claude's numbers, as the prototype's)
  // The places (Tony: "locations that change how the generator generates the wall"). Claude's numbers, for play feel. D: the depth (m), W: the floor's half-width (m), w: the stream's width (m),
  // omega: the stream's largest turn (degrees), asym: how much a bend's outside steepens, farm: bench terraces on the gentle walls, trees: the forest's share, terraces: [height over the floor,
  // tread] on the inside of bends, wall: segments from the floor up, each [share of the depth, run a metre of rise]. p: the share of the places of this kind, L: the range of their lengths (m)
  const TYPES = {
    crevasse: { D: 28, W: 2.6, w: 4, omega: 0, asym: 0.1, farm: 0, trees: 0.05, terraces: [], wall: [[1.0, 0.07]], p: 0.15, L: [150, 350] }, // hard rock and fast cutting: the floor is the stream, the walls stand at 86 degrees
    farm: { D: 32, W: 110, w: 7, omega: 55, asym: 0.3, farm: 1, trees: 0.35, terraces: [[3.5, 30]], wall: [[0.78, 2.6], [0.14, 1.6], [0.08, 0.3]], p: 0.3, L: [400, 1000] }, // weak rock: a wide floor, slopes of 17 and 27 degrees, a ledge at the rim
    canyon: { D: 96, W: 7, w: 9, omega: 20, asym: 0.35, farm: 0, trees: 0.35, terraces: [], wall: [[0.19, 0.45], [0.015, 28], [0.15, 0.10], [0.21, 1.6], [0.012, 18], [0.125, 0.08], [0.11, 1.4], [0.09, 0.10]], p: 0.3, L: [400, 1200] }, // the Grand Canyon's steps
    wide: { D: 48, W: 230, w: 5, omega: 72, asym: 0.5, farm: 0, trees: 0.7, terraces: [[6, 60], [15, 30]], wall: [[0.55, 1.7], [0.45, 0.16]], p: 0.25, L: [400, 1000] } // a floor that a larger river carved, now an underfit stream; talus under a cliff
  };
  const KINDS = ['crevasse', 'farm', 'canyon', 'wide'], FIRST = 'farm'; // the valley starts in a farm's wide floor (Claude's pick: room for the road and the house that come next)
  const KIND = { water: 0, floor: 1, wall: 2, cliff: 3, bench: 4, farm: 5, rim: 6, road: 7, bridge: 8, house: 9 }; // what a point is, for its color (build 202: the road, its bridges, the house)
  // Build 202 (Tony, 2026-12-18: "a gravel road next to near but not locked to the river bottom. It will tunnel through where the canyon goes too narrow"; his call A at 11:49: a flight starts
  // under a tree that hangs over the road, near a house). Claude's numbers: the gravel 3.5 m wide (one lane), its shoulders blend into the ground over 1.2 m, its edge 1.5 m or more from the
  // stream's bank and 2 m inside the floor's edge where the floor has room; where it has none, the road keeps the floor's height and cuts into the wall (a shelf, till the step has tunnels).
  // The road is laid a chunk behind the stream, so its plan sees the stream's bends ahead. Its line on each side of the stream keeps outside the stream's bends: the channel's bank with the gap
  // and the road's half-width, the farthest such point within 40 m either way (about half a bend), softened over 12 m (a Gaussian), plus up to 4 m of its own wander and kept 2 m inside the
  // floor's edge where the floor has room, but never nearer the channel than the gap (each limit a soft corner over about 2 m). So it runs near the river, past each bend's outside, but does
  // not follow each bend, and in a narrows it keeps to the channel's side rather than cut into a wall. Its side of the stream follows a slow wave (2.5 km), and it keeps
  // a side for 600 m or more (so the start's run is clear), and it changes side only where the floor's width changes by less than 0.2 m a m. A change of side is a crossing: an S of two 15 m turns and a straight at up to 56 degrees off the valley's way, from one line to
  // the other, over a bridge where it meets the channel
  const ROAD = { w: 3.5, sh: 1.2, gap: 1.5, margin: 2, belt: 40, soft: 12, knee: 2, wig: 4, side: 2500, run: 600, steady: 0.2, R: 15, cross: 56 * D2R, bed: 0.15, rise: 20 };
  const SITE = { s: 120 }; // build 202 (Claude's number): the flight's start at station 120 (proc/world.js's VAL.s0). The farmyard stands along the road from there on, on the side away from the stream (proc/farm.js; up to build 300 one gable stood beside the start)
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
  const smax = (a, b, k) => Math.max(a, b) + k * Math.log1p(Math.exp(-Math.abs(a - b) / k)), smin = (a, b, k) => Math.min(a, b) - k * Math.log1p(Math.exp(-Math.abs(a - b) / k)); // a max and a min with a soft corner (never under the max, never over the min)
  function hash2(i, j, seed) { let h = (Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(seed, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
  function vnoise(x, y, seed) { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const a = hash2(i, j, seed), b = hash2(i + 1, j, seed), c = hash2(i, j + 1, seed), d = hash2(i + 1, j + 1, seed); return (a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy) * 2 - 1; }
  function fbm(x, y, seed, oct) { let s = 0, a = 0.5, f = 1, n = 0; for (let k = 0; k < oct; k++) { s += a * vnoise(x * f, y * f, seed + k * 101); n += a; a *= 0.5; f *= 2.03; } return s / n; }
  const J0 = (x) => { const q = x * x / 4; return 1 - q + q * q / 4 - q * q * q / 36 + q * q * q * q / 576; }; // Bessel's J0, near enough below 2
  function wallTable(T) { // the run (m) at each share of the depth, for the place's own depth, its corners rounded over about 2% of the depth
    const N = NZ * 4, cot = new Float64Array(N + 1), X = new Float64Array(NZ1);
    let z0 = 0; for (const [f, c] of T.wall) { const n = Math.round(f * N); for (let k = 0; k < n && z0 + k <= N; k++) cot[z0 + k] = c; z0 += n; }
    for (let k = z0; k <= N; k++) cot[k] = T.wall[T.wall.length - 1][1];
    const sm = new Float64Array(N + 1), R = 4; for (let k = 0; k <= N; k++) { let s = 0, n = 0; for (let q = -R; q <= R; q++) { const j = k + q; if (j >= 0 && j <= N) { s += cot[j]; n++; } } sm[k] = s / n; }
    const dz = T.D / N; let x = 0; for (let k = 1; k <= N; k++) { x += 0.5 * (sm[k - 1] + sm[k]) * dz; if (k % 4 === 0) X[k / 4] = x; }
    return X;
  }
  for (const k in TYPES) TYPES[k].X = wallTable(TYPES[k]);

  function make(seed, S, at) { // the valley of this seed at the world's scale S (1: the valley's own sizes), its start (station 0, its axis) at the world's point at = [x, y] and its floor there at at[2]
    const V = { seed: seed | 0, S: S || 1, ox: at ? at[0] : 0, oy: at ? at[1] : 0, base: 0, places: [], chunks: [], laid: 0, hint: 0, kmax: AX.turn * 2 * Math.PI / AX.L, out: { z: 0, kind: 0, slope: 0 } };
    V.base = (at ? at[2] : 0) - V.S * floorZ(V, 0); // so the floor on the axis at station 0 stands at at[2]
    return V;
  }
  function place(V, k) { // the k-th place along the valley: its kind and its stretch [a, b) of stations (m), drawn from the seed
    while (V.places.length <= k) {
      const n = V.places.length, a = n ? V.places[n - 1].b : 0; let name = FIRST;
      if (n > 0) { const r = hash2(n, 1, V.seed); let acc = 0; name = KINDS[KINDS.length - 1]; for (const q of KINDS) { acc += TYPES[q].p; if (r < acc) { name = q; break; } } }
      const T = TYPES[name], len = T.L[0] + (T.L[1] - T.L[0]) * hash2(n, 2, V.seed);
      V.places.push({ name: name, T: T, a: a, b: a + len });
    }
    return V.places[k];
  }
  const WT = new Float64Array(3), PK = new Int32Array(3);
  function weights(V, s) { // the places that shape station s and their shares (WT for the places PK; -1: none), blended over BL m at each change
    let k = 0; while (place(V, k).b <= s) k++;
    let t = 0;
    for (let q = 0; q < 3; q++) { const j = k - 1 + q; PK[q] = -1; WT[q] = 0; if (j < 0) continue; const r = place(V, j); const w = (j === 0 ? 1 : smooth(r.a - BL / 2, r.a + BL / 2, s)) * (1 - smooth(r.b - BL / 2, r.b + BL / 2, s)); if (w > 0) { PK[q] = j; WT[q] = w; t += w; } }
    for (let q = 0; q < 3; q++) WT[q] /= t || 1;
  }
  function rawD(V, s) { weights(V, s); let D = 0; for (let q = 0; q < 3; q++) if (PK[q] >= 0) D += WT[q] * V.places[PK[q]].T.D; return D * (1 + 0.08 * fbm(s / 300, 1.3, V.seed, 2)); } // the depth before its long smoothing
  function chunk(V, c) { // chunk c's slices, made in order from the start: the axis and the stream run on from the chunk before. The road is laid a chunk behind the stream (build 202), so its plan
    // sees the next chunk's stream
    while (V.chunks.length <= c + 1) V.chunks.push(build(V, V.chunks.length));
    while (V.laid <= c) lay(V, V.laid++);
    return V.chunks[c];
  }
  function build(V, c) {
    const P = c > 0 ? V.chunks[c - 1].end : { x: 0, y: 0, t: 0, pu: 0, side: 0, run: 0 }, i0 = c * CH, F = (n) => new Float64Array(n);
    const C = { i0: i0, ax: F(CH), ay: F(CH), th: F(CH), k: F(CH), D: F(CH), Wl: F(CH), Wr: F(CH), w: F(CH), cc: F(CH), ph: F(CH), farm: F(CH), trees: F(CH), z0: F(CH),
      ru: F(CH), rz: F(CH), rk: new Uint8Array(CH), rs: new Int8Array(CH), xing: null, // the road (build 202): its middle, its height, its kind, its side, and a crossing still under way at the chunk's end
      Xl: new Float32Array(CH * NZ1), Xr: new Float32Array(CH * NZ1), Xnl: new Float32Array(CH * NZ1), Xnr: new Float32Array(CH * NZ1), end: null };
    let x = P.x, y = P.y, t = P.t, pu = P.pu, side = P.side, run = P.run; const X = new Float64Array(NZ1), terr = [], m = new Float64Array(NZ1), mn = new Float64Array(NZ1);
    // the depth over a long window (a Gaussian of 250 m, sampled every 10 m): the river's floor keeps its steady fall, so a deeper stretch means a higher desert
    const SG = 250, RS = 750, DQ = 10, q0 = Math.floor((i0 * DS - RS) / DQ), q1 = Math.ceil(((i0 + CH) * DS + RS) / DQ), Dq = F(q1 - q0 + 1);
    for (let q = q0; q <= q1; q++) Dq[q - q0] = rawD(V, Math.max(0, q * DQ));
    for (let j = 0; j < CH; j++) {
      const i = i0 + j, s = i * DS; weights(V, s);
      const arg = 2 * Math.PI * s / AX.L + AX.ph, th = AX.turn * Math.sin(arg); C.th[j] = th; C.k[j] = V.kmax * Math.cos(arg);
      if (i > 0) { x += Math.sin(th) * DS; y += Math.cos(th) * DS; } C.ax[j] = x; C.ay[j] = y;
      let W = 0, w = 0, om = 0, asym = 0, farm = 0, tr = 0; X.fill(0); terr.length = 0;
      for (let q = 0; q < 3; q++) { if (PK[q] < 0) continue; const T = V.places[PK[q]].T, f = WT[q]; W += f * T.W; w += f * T.w; om += f * T.omega; asym += f * T.asym; farm += f * T.farm; tr += f * T.trees;
        for (let z = 0; z < NZ1; z++) X[z] += f * T.X[z]; for (const [h, b] of T.terraces) terr.push(h, b * f); }
      let a = 0, b = 0; const qa = Math.floor((s - RS) / DQ), qb = Math.ceil((s + RS) / DQ); // the smoothed depth
      for (let q = qa; q <= qb; q++) { const d = (q * DQ - s) / SG, g = Math.exp(-0.5 * d * d); a += g * Dq[q - q0]; b += g; }
      const D = a / b, kh = clamp(C.k[j] / V.kmax, -1, 1), spread = 1 + 0.22 * fbm(s / 160, 7.7, V.seed, 3), grow = Math.pow(1 + s / 4000, 0.3); // the floor broadens downstream (Tony; A^0.3)
      C.D[j] = D; C.w[j] = w; C.farm[j] = farm; C.trees[j] = tr;
      C.Wl[j] = Math.max(w * 0.6, W * grow * spread * (1 + 0.35 * asym * kh)); C.Wr[j] = Math.max(w * 0.6, W * grow * spread * (1 - 0.35 * asym * kh)); // a wider floor inside a bend
      for (const side of [1, -1]) { // each wall's run by height: steeper outside a bend, gentler inside it, alcoves where side canyons meet it, and terraces inside a bend
        const inner = side * kh, innerT = smooth(0.1, 0.6, inner), al = alcove(s, side, V.seed);
        for (let z = 0; z < NZ1; z++) { const zz = z / NZ, zm = zz * D, wob = 1 + 0.22 * fbm(s / 38, zz * 9 + side * 5, V.seed + 3, 3);
          let bb = X[z] * (1 + asym * inner) * wob * (1 + al * (0.3 + zz)); mn[z] = bb;
          for (let r = 0; r < terr.length; r += 2) bb += terr[r + 1] * innerT * smooth(terr[r] - 0.7, terr[r] + 0.7, zm);
          m[z] = z ? Math.max(bb, m[z - 1] + 0.01) : 0; mn[z] = z ? Math.max(mn[z], mn[z - 1] + 0.01) : 0; } // no overhangs: a height field
        (side > 0 ? C.Xl : C.Xr).set(m, j * NZ1); (side > 0 ? C.Xnl : C.Xnr).set(mn, j * NZ1);
      }
      // the stream: a sine-generated curve, 11 widths a bend down the valley. Its belt keeps to the floor, its middle toward the outer wall; where the belt is narrower than its bends would
      // swing, its bends are smaller (build 202: a confined stream turns less; a bend's reach is a sine-generated curve's: its path's wavelength / 4 times Struve's H0 of its largest turn)
      const belt = Math.max(0, Math.min(C.Wl[j], C.Wr[j]) - 0.8 * w), mid = -0.45 * asym * kh * Math.min(C.Wl[j], C.Wr[j]), reach = (o, L) => L * o * (1 - o * o / 9 + o ** 4 / 225 - o ** 6 / 11025) / (2 * Math.PI);
      let omr = om * D2R, lamc = 11 * w / Math.max(0.3, J0(omr)); const r0 = reach(omr, lamc); if (r0 > 0.9 * belt) { omr *= 0.9 * belt / r0; lamc = 11 * w / Math.max(0.3, J0(omr)); }
      const phi = omr * Math.cos(t); // t: the bend's phase (build 202: its own sum, so a change of the wavelength changes its pace, not where it stands)
      if (i > 0) { const dt = DS / Math.max(0.3, Math.cos(phi)); t += 2 * Math.PI * dt / lamc; pu += Math.sin(phi) * dt; }
      pu = clamp(pu, -belt * 1.1, belt * 1.1); const kc = clamp(0.25 * (C.Wl[j] + C.Wr[j] - 1.2 * w), 0.05, 1); // where a wall closes in, the stream keeps 0.6 of its width from it (a soft corner, build 202)
      C.cc[j] = smin(smax(mid + pu, -C.Wr[j] + 0.6 * w, kc), C.Wl[j] - 0.6 * w, kc); C.ph[j] = phi;
      C.z0[j] = -0.0015 * s; // the floor falls 1.5 m a km
      { // build 202: the road's side of the stream (lay() plans the road itself, and its crossings)
        const wv = fbm(s / ROAD.side, 5.5, V.seed + 31, 2), want = wv > 0.08 ? 1 : wv < -0.08 ? -1 : (side || 1);
        const steady = j > 0 ? Math.abs(C.Wl[j] - C.Wl[j - 1]) + Math.abs(C.Wr[j] - C.Wr[j - 1]) < ROAD.steady * DS : !P.dW; // a crossing waits for a steady floor, not a narrows
        if (side === 0) side = want; else if (want !== side && run >= ROAD.run && steady) { side = want; run = 0; }
        C.rs[j] = side; run += DS;
      }
    }
    C.end = { x: x, y: y, t: t, pu: pu, side: side, run: run, dW: Math.abs(C.Wl[CH - 1] - C.Wl[CH - 2]) + Math.abs(C.Wr[CH - 1] - C.Wr[CH - 2]) >= ROAD.steady * DS };
    return C;
  }
  function lay(V, c) { // build 202: the road over chunk c. Each side's line, the crossings (an S from one line to the other where the side changes), then its height and its kind
    const A = V.chunks[c], B = V.chunks[c + 1], P = c > 0 ? V.chunks[c - 1] : null, rh = ROAD.w / 2, KR = Math.round(ROAD.belt / DS), KG = Math.round(3 * ROAD.soft / DS), KE = KR + KG, F = (n) => new Float64Array(n);
    const at = (f, k) => (k < 0 ? (P ? P[f][CH + k] : A[f][0]) : k < CH ? A[f][k] : B[f][k - CH]); // a slice's number (k < 0: the chunk before; before the valley's start, its first slice's)
    const mx = F(CH + 2 * KG), mn = F(CH + 2 * KG), Lp = F(CH), Lm = F(CH);
    for (let k = -KG; k < CH + KG; k++) { let a = -Infinity, b = Infinity; // the bank with the gap and the road's half-width, its farthest within ±40 m on each side
      for (let q = k - KR; q <= k + KR; q++) { const cc = at('cc', q), near = at('w', q) / 2 + ROAD.gap + rh; if (cc + near > a) a = cc + near; if (cc - near < b) b = cc - near; }
      mx[k + KG] = a; mn[k + KG] = b; }
    for (let k = 0; k < CH; k++) { // softened, then the wander, inside the floor where it has room: the line on the stream's left (+) and on its right (-)
      let a = 0, b = 0, g0 = 0; for (let q = -KG; q <= KG; q++) { const g = Math.exp(-0.5 * (q * DS / ROAD.soft) * (q * DS / ROAD.soft)); a += g * mx[k + q + KG]; b += g * mn[k + q + KG]; g0 += g; }
      const up = a / g0, dn = b / g0, wig = ROAD.wig * (0.5 + 0.5 * fbm((A.i0 + k) * DS / 300, 8.1, V.seed + 33, 2));
      const cc = A.cc[k], near = A.w[k] / 2 + ROAD.gap + rh, sk = ROAD.knee; // its preferred line where the floor has room; never nearer the channel than the gap (soft corners: 2 m)
      Lp[k] = smax(smin(up + wig, A.Wl[k] - rh - ROAD.margin, sk), cc + near, sk); Lm[k] = smin(smax(dn - wig, -A.Wr[k] + rh + ROAD.margin, sk), cc - near, sk);
    }
    let X = P ? P.xing : null;
    for (let k = 0; k < CH; k++) {
      const s = (A.i0 + k) * DS, side = A.rs[k], was = k > 0 ? A.rs[k - 1] : P ? P.rs[CH - 1] : side, Ln = side > 0 ? Lp[k] : Lm[k], Lo = side > 0 ? Lm[k] : Lp[k];
      if (side !== was) X = crossing(s, Math.abs(Ln - Lo));
      let b = 1; if (X && s - X.s0 < X.L) b = sCurve(X, s - X.s0) / X.D; else X = null;
      A.ru[k] = Lo + (Ln - Lo) * b;
    }
    A.xing = X;
    let z = P ? P.rz[CH - 1] : NaN;
    for (let k = 0; k < CH; k++) { // the height: the floor's (the apron's where it nears a wall, the wall's foot where it cuts into one) and 0.15 m of gravel, followed over 20 m
      const ru = A.ru[k], cc = A.cc[k], sw = ru >= 0 ? A.Wl[k] : A.Wr[k], a = Math.min(Math.abs(ru), sw), dd = Math.abs(ru - cc) * Math.cos(A.ph[k]);
      const zt = A.z0[k] + ROAD.bed + 1.5 * smooth(sw - 12, sw, a) + Math.min(1.2, 0.004 * dd); z = isNaN(z) ? zt : z + (zt - z) * Math.min(1, DS / ROAD.rise);
      A.rz[k] = z; A.rk[k] = Math.abs(ru - cc) < A.w[k] / 2 + rh ? 2 : 1; // 2: over the stream (a bridge)
    }
  }
  function crossing(s0, D) { // build 202: a crossing's S over the lateral distance D (m): a 15 m turn to th, a straight at th (56 degrees, or less where D is short), a 15 m turn back
    const R = ROAD.R, th = D >= 2 * R * (1 - Math.cos(ROAD.cross)) ? ROAD.cross : Math.acos(1 - D / (2 * R)), a = R * Math.sin(th), st = (D - 2 * R * (1 - Math.cos(th))) / Math.tan(th);
    return { s0: s0, D: D, th: th, a: a, st: st, L: 2 * a + st };
  }
  function sCurve(X, x) { // build 202: the S's sideways gain (m) at x m along the valley from its start
    const R = X.R || ROAD.R;
    if (x <= X.a) return R - Math.sqrt(Math.max(0, R * R - x * x));
    if (x <= X.a + X.st) return R * (1 - Math.cos(X.th)) + (x - X.a) * Math.tan(X.th);
    const e = Math.max(0, X.L - x); return X.D - (R - Math.sqrt(Math.max(0, R * R - e * e)));
  }
  function alcove(s, side, seed) { // amphitheaters where side canyons meet the valley, a few hundred m apart on each side
    const cell = 260, i = Math.floor(s / cell); let a = 0;
    for (let k = i - 1; k <= i + 1; k++) { if (hash2(k, side > 0 ? 11 : 17, seed) < 0.35) continue; const c = (k + hash2(k, 5, seed)) * cell, sg = 40 + 50 * hash2(k, 9, seed), A = 0.3 + 0.7 * hash2(k, 13, seed), q = (s - c) / sg; a += A * Math.exp(-q * q); }
    return a;
  }
  function slice(V, i) { const c = Math.floor(i / CH); return chunk(V, c); } // the chunk that holds slice i (made on the way)
  function deserts(V, i, xu, yu) { const C = slice(V, i), j = i - C.i0; return C.z0[j] + 1.5 + C.D[j] + 0.9 * fbm(xu / 70, yu / 70, V.seed + 21, 3) + 4 * fbm(xu / 450, yu / 450, V.seed + 23, 2); } // dunes, and the plateau's broad swells
  function sliceZ(V, i, u, zd, out) { // slice i's cross-section at u, with the road (build 202): the gravel at its own height across its width, its shoulders blended into the ground, a bridge over the
    // stream's channel. Into out
    baseZ(V, i, u, zd, out); const C = slice(V, i), j = i - C.i0, d = Math.abs(u - C.ru[j]), rh = ROAD.w / 2;
    if (d < rh) { out.kind = C.rk[j] === 2 && Math.abs(u - C.cc[j]) < C.w[j] / 2 + 0.5 ? KIND.bridge : KIND.road; out.z = C.rz[j]; out.slope = 0; }
    else if (d < rh + ROAD.sh) { const g = smooth(rh, rh + ROAD.sh, d); out.z = C.rz[j] + (out.z - C.rz[j]) * g; }
    return out;
  }
  function baseZ(V, i, u, zd, out) { // slice i's cross-section at u (m, + to the left of the axis): the floor with its stream, a wall on each side, then the desert at the height zd. Into out
    const C = slice(V, i), j = i - C.i0, side = u >= 0 ? 1 : -1, W = side > 0 ? C.Wl[j] : C.Wr[j], X = side > 0 ? C.Xl : C.Xr, Xn = side > 0 ? C.Xnl : C.Xnr, o = j * NZ1, a = Math.abs(u), s = i * DS, zf = C.z0[j];
    const D = zd - zf - 1.5, dd = Math.abs(u - C.cc[j]) * Math.cos(C.ph[j]), w = C.w[j];
    if (a <= W) { // the floor: an apron rises 1.5 m in its last 12 m to the wall, the floodplain leans to the stream, and the channel is a parabola
      if (dd < w / 2) { out.z = zf - (w / 9) * (1 - (2 * dd / w) * (2 * dd / w)); out.kind = KIND.water; out.slope = 0; return out; }
      out.z = zf + 1.5 * smooth(W - 12, W, a) + Math.min(1.2, 0.004 * dd) + 0.18 * fbm(u / 5, s / 5, V.seed + 9, 2) * (s > SITE.s + 80 && s < SITE.s + 255 ? 1 - FBF.farm.graded(s - SITE.s, site(V).h * (u - C.ru[j])) : 1); out.kind = KIND.floor; out.slope = 0; return out;
    }
    const r = a - W;
    if (r >= X[o + NZ]) { out.z = zd; out.kind = KIND.rim; out.slope = 0; return out; } // the desert: no trees up there (Tony)
    let lo = 0, hi = NZ; while (hi - lo > 1) { const mm = (lo + hi) >> 1; if (X[o + mm] <= r) lo = mm; else hi = mm; }
    const q = (r - X[o + lo]) / Math.max(1e-9, X[o + hi] - X[o + lo]), zz = (lo + q) / NZ, z = zf + 1.5 + zz * D; // the wall's share of the height, times the depth here
    const run = (X[o + hi] - X[o + lo]) / (D / NZ), slope = Math.atan(1 / Math.max(1e-6, run)) / D2R;
    const natural = Math.atan(1 / Math.max(1e-6, (Xn[o + hi] - Xn[o + lo]) / (D / NZ))) / D2R; // the slope without the terraces
    const kh = clamp(C.k[j] / V.kmax, -1, 1), inner = smooth(0.15, 0.6, side * kh);
    if (C.farm[j] > 0.01 && inner > 0 && slope > 7 && slope < 25 && natural > 7) { // a farm's bench terraces on the gentle inner wall: one riser height, so the bench's width follows the slope
      const Hr = 1.5, U = 0.75, tn = Math.tan(slope * D2R), b = Math.max(1, Hr * (1 / tn - U)), rr = U * Hr / (b + U * Hr);
      const zh = (z - zf - 1.5) / Hr, nfl = Math.floor(zh), fr = zh - nfl, zt = zf + 1.5 + Hr * (nfl + (1 - rr) / 2 + smooth(1 - rr, 1, fr)); // cut and fill equal
      const wgt = C.farm[j] * inner * smooth(7, 10, slope) * (1 - smooth(22, 25, slope));
      out.z = z + (zt - z) * wgt; out.kind = wgt > 0.5 ? KIND.farm : KIND.wall; out.slope = slope; return out;
    }
    out.z = z; out.kind = slope > 55 ? KIND.cliff : (slope < 4 ? KIND.bench : KIND.wall); out.slope = slope; return out;
  }
  const H0 = { z: 0, kind: 0, slope: 0 }, H1 = { z: 0, kind: 0, slope: 0 };
  function nearest(V, xu, yu) { // the slice nearest to the valley's point (xu, yu) (unscaled): the axis's y rises at every slice (its turn stays under 90 degrees), so a search by y, then near it
    let lo = 0, step = 64; // find a slice whose y passes yu, by chunks first
    while (true) { const C = slice(V, lo + step); if (C.ay[lo + step - C.i0] > yu) break; lo += step; if (lo > 4e6) break; }
    let hi = lo + step; while (hi - lo > 1) { const mm = (lo + hi) >> 1, C = slice(V, mm); if (C.ay[mm - C.i0] <= yu) lo = mm; else hi = mm; }
    const C0 = slice(V, lo), dx = xu - C0.ax[lo - C0.i0], R = Math.min(400, Math.ceil(0.6 * Math.abs(dx) / DS) + 3); // a point off the axis lies nearest to a slice up to about 0.6 of its offset away
    let best = lo, bd = Infinity;
    for (let i = Math.max(0, lo - R); i <= lo + R; i++) { const C = slice(V, i), j = i - C.i0, ex = xu - C.ax[j], ey = yu - C.ay[j], d = ex * ex + ey * ey; if (d < bd) { bd = d; best = i; } }
    return best;
  }
  function heightU(V, xu, yu, out) { // the valley's own height (unscaled) at (xu, yu), with its kind and slope, into out
    if (!(xu - xu === 0 && yu - yu === 0)) { out.z = NaN; out.kind = 0; out.slope = 0; return out; } // build 362: no number in, none out. The search below went on without an end for such a place, and the page took all of the phone's memory
    if (yu < 0) yu = 0; // the valley has no stretch before its start: before it, its start's slices hold
    const i = nearest(V, xu, yu), C = slice(V, i), j = i - C.i0, th = C.th[j], nx = -Math.cos(th), ny = Math.sin(th); // the left normal of the heading (sin th, cos th)
    const u = (xu - C.ax[j]) * nx + (yu - C.ay[j]) * ny, along = (xu - C.ax[j]) * Math.sin(th) + (yu - C.ay[j]) * Math.cos(th), s = Math.max(0, i * DS + along);
    const f = s / DS, i0 = Math.floor(f), g = f - i0, zd = deserts(V, i0, xu, yu);
    sliceZ(V, i0, u, zd, H0); sliceZ(V, i0 + 1, u, zd, H1);
    out.z = H0.z + (H1.z - H0.z) * g; out.kind = g < 0.5 ? H0.kind : H1.kind; out.slope = g < 0.5 ? H0.slope : H1.slope;
    return out;
  }
  function site(V) { // build 202: the flight's start (station SITE.s): the road's middle there and its heading, and the road's side away from the stream (h: 1 left of the axis, -1 right of it), all unscaled
    if (V.site) return V.site; const i = Math.round(SITE.s / DS), C = slice(V, i), j = i - C.i0, Cb = slice(V, i + 2), jb = i + 2 - Cb.i0, Ca = slice(V, i - 2), ja = i - 2 - Ca.i0;
    const dth = Math.atan2(Cb.ru[jb] - Ca.ru[ja], 4 * DS); // the road's turn off the axis there (its middle's change across the slices)
    V.site = { i: i, s: i * DS, h: C.ru[j] >= C.cc[j] ? 1 : -1, ru: C.ru[j], rz: C.rz[j], th: C.th[j] - dth }; return V.site;
  }
  function point(V, s, u) { const i = Math.round(s / DS), C = slice(V, i), j = i - C.i0, th = C.th[j]; return { x: V.ox + V.S * (C.ax[j] - u * Math.cos(th)), y: V.oy + V.S * (C.ay[j] + u * Math.sin(th)), th: th }; } // build 202: the world's point at station s and u (unscaled, + to the left of the axis)
  function road(V, s) { // build 202: the road's middle at station s in the world (m, the world's scale): its point and height, its heading (rad, as the axis's), its width, and 2 over the stream
    const i = Math.round(s / DS), C = slice(V, i), j = i - C.i0, th = C.th[j], nx = -Math.cos(th), ny = Math.sin(th), S = V.S, Cb = slice(V, i + 2), jb = i + 2 - Cb.i0, Ca = slice(V, Math.max(0, i - 2)), ja = Math.max(0, i - 2) - Ca.i0;
    const dth = Math.atan2(Cb.ru[jb] - Ca.ru[ja], (i + 2 - Math.max(0, i - 2)) * DS);
    return { x: V.ox + S * (C.ax[j] + C.ru[j] * nx), y: V.oy + S * (C.ay[j] + C.ru[j] * ny), z: V.base + S * C.rz[j], th: th - dth, w: S * ROAD.w, kind: C.rk[j], u: S * C.ru[j], side: C.rs[j], cc: S * C.cc[j] };
  }
  function station(V, x, y) { return nearest(V, (x - V.ox) / V.S, (y - V.oy) / V.S) * DS; } // build 203: the station (m of the valley's own) of the slice nearest the world's point (x, y)
  function floorZ(V, s) { const i = Math.floor(s / DS), C = slice(V, i), j = i - C.i0; return C.z0[j]; } // the floor's own height (unscaled) at station s
  function land(V, x, y, out) { // the land's own height (m) at the world's point (x, y), its kind and its slope (degrees), without the buildings: the valley's own at the world's scale. out: { z, kind, slope } (V.out when none)
    const o = out || V.out, S = V.S; heightU(V, (x - V.ox) / S, (y - V.oy) / S, o); o.z = V.base + S * o.z; return o;
  }
  function height(V, x, y, out) { // what a plane meets there: the land, or a roof of the farmyard over it (proc/farm.js)
    const o = land(V, x, y, out), S = V.S, z = V.base + S * FBF.farm.roof(V, (x - V.ox) / S, (y - V.oy) / S); if (z > o.z) { o.z = z; o.kind = KIND.house; o.slope = 0; } return o;
  }
  function axis(V, s) { // the axis at station s (m of the valley's own): the world's point of the floor's middle there, and the heading (rad from +y, + to the right... the valley's x grows with sin)
    const i = Math.floor(s / DS), C = slice(V, i), j = i - C.i0, S = V.S;
    return { x: V.ox + S * C.ax[j], y: V.oy + S * C.ay[j], th: C.th[j], z: V.base + S * C.z0[j], cc: S * C.cc[j], w: S * C.w[j], Wl: S * C.Wl[j], Wr: S * C.Wr[j], D: S * C.D[j], name: placeAt(V, s).name };
  }
  function water(V, x, y, z) { // build 226: how far the world's point (x, y, z) stands from the stream's water (m): across to its near bank, and up from the floor (proc/hear.js)
    const xu = (x - V.ox) / V.S, yu = (y - V.oy) / V.S, i = nearest(V, xu, yu), C = slice(V, i), j = i - C.i0, th = C.th[j], u = (yu - C.ay[j]) * Math.sin(th) - (xu - C.ax[j]) * Math.cos(th); return V.S * Math.hypot(Math.max(0, Math.abs(u - C.cc[j]) - 0.5 * C.w[j]), Math.max(0, (z - V.base) / V.S - C.z0[j])); }
  function placeAt(V, s) { let k = 0; while (place(V, k).b <= s) k++; return place(V, k); }
  return { make: make, height: height, land: land, axis: axis, placeAt: placeAt, road: road, site: site, point: point, water: water, station: station, TYPES: TYPES, KIND: KIND, ROAD: ROAD, SITE: SITE, DS: DS, CH: CH, fbm: fbm, hash2: hash2 };
})();
