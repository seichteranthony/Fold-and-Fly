// The valley (build 199; Tony, 2026-12-18: "it's meant to be like the grand canyon, a great valley carved down with travel able desert flats around the forest valley", "It's an infinite
// valley, we just keep going", "there will be locations that change how the generator generates the wall", and "I just want an equation with bits that express geologically believable
// river valley"). Claude's prototype of that day (tools/valley/valley.js, which Tony saw as cross sections and a plan view) made endless: the valley is slices across its axis, one every
// DS m, made a chunk of CH slices at a time as a flight needs them. Each slice holds its cross-section's numbers: the floor's half-widths, the depth, the stream's place, and each wall's
// run by height. A point's height comes from the two slices around it. The bits and their sources (spec 4.2):
//  - the walls' steps from the rock's layers (NPS, Grand Canyon): a hard layer stands as a cliff, a soft layer lies as a slope or a bench
//  - the floor's width from the balance of the sides' erosion and the bed's (Limaye and Lamb 2014), and it widens downstream as the drainage area to the power 0.3 (a 2022 study in Earth Surface Dynamics)
//  - a steep wall outside each of the valley's bends and a gentle one inside it, with terraces on the gentle side only (unpaired: Dury; the Kentucky River's slip-off slopes)
//  - the stream as a sine-generated curve, about 11 of its widths a bend (Langbein and Leopold 1966; a bend's radius 2 to 3 widths, Leopold and Wolman 1960)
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
  // under a tree that hangs over the road, near a house). Claude's numbers: the gravel 5.25 m wide (build 389; Tony, 2026-12-31: "slightly wider. Like another half lane so it's wide enough for two cars to pass, just." It was one lane of 3.5 m), its shoulders blend into the ground over 1.2 m, its edge 1.5 m or more from the
  // stream's bank and 2 m inside the floor's edge where the floor has room; where it has none, the road leaves the floor (proc/road.js: its climbs, its ledges and its tunnels).
  // The road is laid a chunk behind the stream, so its plan sees the stream's bends ahead. Its line on each side of the stream keeps outside the stream's bends: the channel's bank with the gap
  // and the road's half-width, the farthest such point within 40 m either way (about half a bend), softened over 12 m (a Gaussian), plus up to 4 m of its own wander and kept 2 m inside the
  // floor's edge where the floor has room, but never nearer the channel than the gap (each limit a soft corner over about 2 m). So it runs near the river, past each bend's outside, but does
  // not follow each bend. Its side of the stream follows a slow wave (2.5 km), and it keeps
  // a side for 600 m or more (so the start's run is clear), and it changes side only where the floor's width changes by less than 0.2 m a m. A change of side is a crossing: an S of two 15 m turns and a straight at up to 56 degrees off the valley's way, from one line to
  // the other, over a bridge where it meets the channel
  const ROAD = { w: 5.25, gap: 1.5, margin: 2, belt: 40, soft: 12, knee: 2, wig: 4, side: 1100, run: 350, first: 600, steady: 0.2, R: 15, cross: 56 * D2R, bed: 0.15, grade: 0.09, pocket: 100 };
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
    const V = { seed: seed | 0, S: S || 1, ox: at ? at[0] : 0, oy: at ? at[1] : 0, base: 0, places: [], chunks: [], planned: 0, lined: 0, laid: 0, hint: 0, kmax: AX.turn * 2 * Math.PI / AX.L, out: { z: 0, kind: 0, slope: 0 } };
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
  function open(V, a, b) { // is the valley wide from station a to station b (its farms and its wide places, with all of the way over into the next place)?
    for (let k = 0; place(V, k).a < b + BL / 2; k++) { const r = place(V, k); if (r.b > a - BL / 2 && (r.name === 'canyon' || r.name === 'crevasse')) return false; } return true;
  }
  function between(V, k, s) { // the crevasse k at station s: how much of the canyon's ledge the road through it stands at (0 to 1). A tunnel goes from the height at its one end straight to the height at its other end
    let i = k, j = k; while (i > 0 && place(V, i).name === 'crevasse') i--; while (place(V, j).name === 'crevasse') j++; const p = place(V, i).name === 'canyon' ? 1 : 0, q = place(V, j).name === 'canyon' ? 1 : 0, a = place(V, i).b, b = place(V, j).a; return p + (q - p) * clamp((s - a) / Math.max(1, b - a), 0, 1);
  }
  function weights(V, s) { // the places that shape station s and their shares (WT for the places PK; -1: none), blended over BL m at each change
    let k = 0; while (place(V, k).b <= s) k++;
    let t = 0;
    for (let q = 0; q < 3; q++) { const j = k - 1 + q; PK[q] = -1; WT[q] = 0; if (j < 0) continue; const r = place(V, j); const w = (j === 0 ? 1 : smooth(r.a - BL / 2, r.a + BL / 2, s)) * (1 - smooth(r.b - BL / 2, r.b + BL / 2, s)); if (w > 0) { PK[q] = j; WT[q] = w; t += w; } }
    for (let q = 0; q < 3; q++) WT[q] /= t || 1;
  }
  function rawD(V, s) { weights(V, s); let D = 0; for (let q = 0; q < 3; q++) if (PK[q] >= 0) D += WT[q] * V.places[PK[q]].T.D; return D * (1 + 0.08 * fbm(s / 300, 1.3, V.seed, 2)); } // the depth before its long smoothing
  const HEAD = -FBF.mount.LONG / DS; // the first slice of all: the valley's head, the mountain (proc/mount.js)
  const first = (V) => chunk(V, 0); // the chunk whose slice 0 the head goes on from
  function chunk(V, c) { if (c < 0) { first(V); return V.chunks[c]; } // (the head's chunks stand under 0) chunk c's slices, made in order from the start: the axis and the stream run on from the chunk before. The road is laid a chunk behind the stream (build 202), so its plan
    // sees the next chunk's stream
    if (V.laid > c) return V.chunks[c]; const R = FBF.road;
    while (V.chunks.length <= c + 4) V.chunks.push(build(V, V.chunks.length)); // the road's plan looks ahead: a climb starts before the canyon does (proc/road.js)
    while (V.planned <= c + 3) R.plan(V, V.planned++); while (V.lined <= c + 1) R.lay(V, V.lined++); while (V.laid <= c) R.roof(V, V.laid++); if (!V.headed) { V.headed = true; for (let q = -1; q * CH >= HEAD; q--) V.chunks[q] = FBF.mount.chunk(V, q); }
    return V.chunks[c];
  }
  function build(V, c) {
    const P = c > 0 ? V.chunks[c - 1].end : { x: 0, y: 0, t: 0, pu: 0, side: 0, run: 0 }, i0 = c * CH, F = (n) => new Float64Array(n);
    const C = { i0: i0, ax: F(CH), ay: F(CH), th: F(CH), sn: F(CH), cs: F(CH), k: F(CH), D: F(CH), Wl: F(CH), Wr: F(CH), w: F(CH), cc: F(CH), ph: F(CH), farm: F(CH), trees: F(CH), z0: F(CH),
      ru: F(CH), rz: F(CH), rk: new Uint8Array(CH), rs: new Int8Array(CH), rt: F(CH), rc: F(CH), rw: F(CH), bl: F(CH), br: F(CH), rh: F(CH), hs: F(CH), cv: F(CH), // the road (proc/road.js): its middle, its height, its kind, its side, how far it moves across the valley a meter of it, the cosine of that turn, half the stream's width across the valley, how steep the banks beside it are, how much of the canyon's ledge it wants to climb to, and the crevasse's share
      Xl: new Float32Array(CH * NZ1), Xr: new Float32Array(CH * NZ1), Xnl: new Float32Array(CH * NZ1), Xnr: new Float32Array(CH * NZ1), end: null };
    let x = P.x, y = P.y, t = P.t, pu = P.pu, side = P.side, run = P.run; const X = new Float64Array(NZ1), terr = [], m = new Float64Array(NZ1), mn = new Float64Array(NZ1);
    // the depth over a long window (a Gaussian of 250 m, sampled every 10 m): the river's floor keeps its steady fall, so a deeper stretch means a higher desert
    const SG = 250, RS = 750, DQ = 10, q0 = Math.floor((i0 * DS - RS) / DQ), q1 = Math.ceil(((i0 + CH) * DS + RS) / DQ), Dq = F(q1 - q0 + 1);
    for (let q = q0; q <= q1; q++) Dq[q - q0] = rawD(V, Math.max(0, q * DQ));
    for (let j = 0; j < CH; j++) {
      const i = i0 + j, s = i * DS; weights(V, s);
      const arg = 2 * Math.PI * s / AX.L + AX.ph, th = AX.turn * Math.sin(arg), sn = Math.sin(th), cs = Math.cos(th); C.th[j] = th; C.sn[j] = sn; C.cs[j] = cs; C.k[j] = V.kmax * Math.cos(arg);
      if (i > 0) { x += sn * DS; y += cs * DS; } C.ax[j] = x; C.ay[j] = y;
      let W = 0, w = 0, om = 0, asym = 0, farm = 0, tr = 0; X.fill(0); terr.length = 0;
      for (let q = 0; q < 3; q++) { if (PK[q] < 0) continue; const T = V.places[PK[q]].T, f = WT[q]; W += f * T.W; w += f * T.w; om += f * T.omega; asym += f * T.asym; farm += f * T.farm; tr += f * T.trees;
        for (let z = 0; z < NZ1; z++) X[z] += f * T.X[z]; for (const [h, b] of T.terraces) terr.push(h, b * f); }
      let a = 0, b = 0; const qa = Math.floor((s - RS) / DQ), qb = Math.ceil((s + RS) / DQ); // the smoothed depth
      for (let q = qa; q <= qb; q++) { const d = (q * DQ - s) / SG, g = Math.exp(-0.5 * d * d); a += g * Dq[q - q0]; b += g; }
      const D = a / b, kh = clamp(C.k[j] / V.kmax, -1, 1), spread = 1 + 0.22 * fbm(s / 160, 7.7, V.seed, 3), grow = Math.pow(1 + s / 4000, 0.3); // the floor broadens downstream (Tony; A^0.3)
      C.D[j] = D; C.w[j] = w; C.farm[j] = farm; C.trees[j] = tr; for (let q = 0; q < 3; q++) if (PK[q] >= 0) { const nm = V.places[PK[q]].name; C.hs[j] += WT[q] * (nm === 'canyon' ? 1 : nm === 'crevasse' ? between(V, PK[q], s) : 0); if (nm === 'crevasse') C.cv[j] += WT[q]; }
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
        if (side === 0) side = want; else if (want !== side && s >= ROAD.first && run >= ROAD.run && steady && open(V, s - 60, s + 140)) { side = want; run = 0; } // a bridge stands on open ground, away from the canyons' climbs
        C.rs[j] = side; run += DS;
      }
    }
    C.end = { x: x, y: y, t: t, pu: pu, side: side, run: run, dW: Math.abs(C.Wl[CH - 1] - C.Wl[CH - 2]) + Math.abs(C.Wr[CH - 1] - C.Wr[CH - 2]) >= ROAD.steady * DS };
    return C;
  }
  function alcove(s, side, seed) { // amphitheaters where side canyons meet the valley, a few hundred m apart on each side
    const cell = 260, i = Math.floor(s / cell); let a = 0;
    for (let k = i - 1; k <= i + 1; k++) { if (hash2(k, side > 0 ? 11 : 17, seed) < 0.35) continue; const c = (k + hash2(k, 5, seed)) * cell, sg = 40 + 50 * hash2(k, 9, seed), A = 0.3 + 0.7 * hash2(k, 13, seed), q = (s - c) / sg; a += A * Math.exp(-q * q); }
    return a;
  }
  function slice(V, i) { const c = Math.floor(i / CH); return chunk(V, c); } // the chunk that holds slice i (made on the way)
  function deserts(V, i, xu, yu) { const C = V.chunks[i >> 7], j = i & 127; return C.z0[j] + 1.5 + C.D[j] + 0.9 * fbm(xu / 70, yu / 70, V.seed + 21, 3) + 4 * fbm(xu / 450, yu / 450, V.seed + 23, 2); } // dunes, and the plateau's broad swells
  function baseZ(V, i, u, zd, out) { // the formula of slice i's cross-section at u (m, + to the left of the axis): the floor with its stream, a wall on each side, then the desert at the height zd. Into out. The ground is made from it (proc/ground.js), and the road's plan reads it before there is any (proc/road.js's bare)
    const C = V.chunks[i >> 7], j = i & 127, side = u >= 0 ? 1 : -1, W = side > 0 ? C.Wl[j] : C.Wr[j], X = side > 0 ? C.Xl : C.Xr, o = j * NZ1, a = Math.abs(u), zf = C.z0[j];
    const D = zd - zf - 1.5, dd = Math.abs(u - C.cc[j]) * Math.cos(C.ph[j]), w = C.w[j];
    if (a <= W) { // the floor: an apron rises 1.5 m in its last 12 m to the wall, and the floodplain leans to the stream
      if (dd < w / 2) { out.z = zf; out.kind = KIND.water; out.slope = 0; return out; }
      out.z = zf + 1.5 * smooth(W - 12, W, a) + Math.min(1.2, 0.004 * dd); out.kind = KIND.floor; out.slope = 0; return out;
    }
    const r = a - W;
    if (r >= X[o + NZ]) { out.z = zd; out.kind = KIND.rim; out.slope = 0; return out; } // the desert: no trees up there (Tony)
    let lo = 0, hi = NZ; while (hi - lo > 1) { const mm = (lo + hi) >> 1; if (X[o + mm] <= r) lo = mm; else hi = mm; }
    const q = (r - X[o + lo]) / Math.max(1e-9, X[o + hi] - X[o + lo]), zz = (lo + q) / NZ, z = zf + 1.5 + zz * D; // the wall's share of the height, times the depth here
    const slope = Math.atan(D / NZ / Math.max(1e-6, X[o + hi] - X[o + lo])) / D2R; out.z = z; out.kind = slope > 55 ? KIND.cliff : (slope < 4 ? KIND.bench : KIND.wall); out.slope = slope; return out;
  }
  const H0 = { z: 0, kind: 0, slope: 0 }, H1 = { z: 0, kind: 0, slope: 0 };
  function nearest(V, xu, yu) { const up = before(V, xu, yu); return up < 0 ? Math.max(HEAD, Math.min(0, Math.round(up / DS))) : near(V, xu, yu); }
  const DX = 300; function near(V, xu, yu) { // the slice nearest to the valley's point (xu, yu) (unscaled): the axis's y rises at every slice (its turn stays under 90 degrees), so a search by y, then near it
    let lo = V.hint, step = 32, C = slice(V, lo); while (lo > 0 && C.ay[lo & 127] > yu) { lo = Math.max(0, lo - step); step *= 2; C = slice(V, lo); } let hi = lo + step; C = slice(V, hi); while (C.ay[hi & 127] <= yu && hi < 4e6) { lo = hi; step *= 2; hi = lo + step; C = slice(V, hi); } // from the last answer on, back or ahead: most places that are asked for lie near the one before. Up to build 405 each search began at the valley's start, so it took longer the farther a flight had come
    while (hi - lo > 1) { const mm = (lo + hi) >> 1; if (V.chunks[mm >> 7].ay[mm & 127] <= yu) lo = mm; else hi = mm; } V.hint = lo; C = V.chunks[lo >> 7]; const dx = xu - C.ax[lo & 127];
    const gap = (i) => { const C = slice(V, i), ex = xu - C.ax[i & 127], ey = yu - C.ay[i & 127]; return ex * ex + ey * ey; };
    if (dx < DX && dx > -DX) { let i = lo; for (let n = 0; n < 8; n++) { C = slice(V, i); const j = i & 127, ex = xu - C.ax[j], ey = yu - C.ay[j], sn = C.sn[j], cs = C.cs[j], d = Math.round((ex * sn + ey * cs) / (DS * Math.max(0.3, 1 + C.k[j] * (ey * sn - ex * cs)))); if (d === 0) { const g = ex * ex + ey * ey, a = i > 0 ? gap(i - 1) : Infinity; return a <= g ? i - 1 : gap(i + 1) < g ? i + 1 : i; } i = Math.max(0, i + d); if (i === 0 && d < 0) break; } } // by the way that the point lies past a slice's plane: most places take two steps. Up to build 405 each took some 30 slices
    const R = Math.min(400, Math.ceil(0.6 * Math.abs(dx) / DS) + 3); let best = lo, bd = Infinity; for (let i = Math.max(0, lo - R); i <= lo + R; i++) { const d = gap(i); if (d < bd) { bd = d; best = i; } } return best; // a point far off the axis lies nearest to a slice up to about 0.6 of its offset away
  }
  function before(V, xu, yu) { const th = first(V).th[0]; return xu * Math.sin(th) + yu * Math.cos(th); } // the station of a point before the valley's start (under 0). The head's axis is straight, so it takes no search
  function crag(V, xu, yu, s, out) { // the land's own shape in the valley's head, at the station s under 0: its slices as everywhere, with the crests and the outer sides of the mountain where the desert would lie, the rock's own shape, and the road (proc/ground.js's head has its rows from it)
    const M = FBF.mount, A = first(V), th = A.th[0], f = Math.max(HEAD, s / DS), i0 = Math.min(-1, Math.floor(f)), g = f - i0, t = -f * DS, u1 = yu * Math.sin(th) - xu * Math.cos(th), u = u1 + M.bend(V, t) * Math.exp(-u1 * u1 / 8100), zp = deserts(V, 0, xu, yu), zd = M.top(V, t, u, zp), C = slice(V, i0), j = i0 - C.i0, W = u >= 0 ? C.Wl[j] : C.Wr[j];
    baseZ(V, i0, u, zd, H0); baseZ(V, i0 + 1, u, zd, H1); HERE.s = s; HERE.u = u; out.z = H0.z + (H1.z - H0.z) * g; out.kind = g < 0.5 ? H0.kind : H1.kind; out.slope = g < 0.5 ? H0.slope : H1.slope; if (Math.abs(u) > W || t >= M.SPRING) {
    out.z += M.rough(V, t, u, W, out.z - (Math.abs(u) < 400 ? C.z0[j] * (1 - Math.min(1, Math.max(0, (t - 440) / 100))) : 0)); if (out.kind !== KIND.water && out.kind !== KIND.road && out.z - A.z0[0] > M.TREES) out.kind = out.slope > 38 ? KIND.cliff : KIND.rim; }
    return t > M.ROAD ? out : FBF.road.into(V, s, u, out);
  }
  function find(V, xu, yu) { // the station of the valley's point (xu, yu) and its way across the valley (m, + to the left of the axis), into HERE
    const up = before(V, xu, yu); if (up < 0) { const th = first(V).th[0]; HERE.s = up; HERE.u = yu * Math.sin(th) - xu * Math.cos(th); return HERE; }
    const i = near(V, xu, yu), C = slice(V, i), j = i & 127, x = xu - C.ax[j], y = yu - C.ay[j]; HERE.s = Math.max(0, i * DS + x * C.sn[j] + y * C.cs[j]); HERE.u = y * C.sn[j] - x * C.cs[j]; return HERE; // the left normal of the heading (sin th, cos th)
  }
  function heightU(V, xu, yu, out, low) { // the ground's height (unscaled) at the valley's point (xu, yu), with its kind and slope, into out: the triangles that the picture draws (proc/ground.js). low: as a plane under a tunnel's roof or a bridge's deck meets it. HERE holds the station and the place across the valley
    if (!(xu - xu === 0 && yu - yu === 0)) { out.z = NaN; out.kind = 0; out.slope = 0; return out; } // build 362: no number in, none out. The search below went on without an end for such a place, and the page took all of the phone's memory
    const { s, u } = find(V, xu, yu); if (s < 0) { crag(V, xu, yu, s, out); out.z = FBF.ground.at(V, xu, yu, s, u, H0).z; return s < -FBF.mount.ROAD ? out : FBF.road.into(V, s, HERE.u, out, low, true); }
    FBF.ground.at(V, xu, yu, s, u, out); if (out.kind === KIND.wall && out.slope > 7 && out.slope < 25) { const i = Math.round(s / DS), C = slice(V, i), j = i - C.i0; if (C.farm[j] * smooth(0.15, 0.6, (u >= 0 ? 1 : -1) * clamp(C.k[j] / V.kmax, -1, 1)) > 0.5) out.kind = KIND.farm; } // the gentle slopes inside a farm's bend are its fields
    return FBF.road.into(V, s, u, out, low, true);
  }
  const HERE = { s: 0, u: 0 };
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
  function land(V, x, y, out, low) { // the land's own height (m) at the world's point (x, y), its kind and its slope (degrees), without the buildings: the valley's own at the world's scale. out: { z, kind, slope } (V.out when none). low: heightU's
    const o = out || V.out, S = V.S; heightU(V, (x - V.ox) / S, (y - V.oy) / S, o, low); o.z = V.base + S * o.z; return o;
  }
  function height(V, x, y, out) { // what a plane meets there: the land, or a roof of the farmyard over it (proc/farm.js)
    const o = land(V, x, y, out), S = V.S, xu = (x - V.ox) / S, yu = (y - V.oy) / S, z = V.base + S * Math.max(FBF.farm.roof(V, xu, yu), FBF.stops ? FBF.stops.roof(V, HERE.s, xu, yu) : -Infinity); if (z > o.z) { o.z = z; o.kind = KIND.house; o.slope = 0; } return o;
  }
  function axis(V, s) { // the axis at station s (m of the valley's own): the world's point of the floor's middle there, and the heading (rad from +y, + to the right... the valley's x grows with sin)
    const i = Math.floor(s / DS), C = slice(V, i), j = i - C.i0, S = V.S;
    return { x: V.ox + S * C.ax[j], y: V.oy + S * C.ay[j], th: C.th[j], z: V.base + S * C.z0[j], cc: S * C.cc[j], w: S * C.w[j], Wl: S * C.Wl[j], Wr: S * C.Wr[j], D: S * C.D[j], name: placeAt(V, s).name };
  }
  function water(V, x, y, z) { // build 226: how far the world's point (x, y, z) stands from the stream's water (m): across to its near bank, and up from the floor (proc/hear.js)
    const xu = (x - V.ox) / V.S, yu = (y - V.oy) / V.S, i = nearest(V, xu, yu), C = slice(V, i), j = i - C.i0, th = C.th[j], u = (yu - C.ay[j]) * Math.sin(th) - (xu - C.ax[j]) * Math.cos(th); return V.S * Math.hypot(Math.max(0, Math.abs(u - C.cc[j]) - 0.5 * C.w[j]), Math.max(0, (z - V.base) / V.S - C.z0[j])); }
  function placeAt(V, s) { let k = 0; if (s < 0) s = 0; /* the head is the first place's */ while (place(V, k).b <= s) k++; return place(V, k); }
  return { HEAD: HEAD, first: first, crag: crag, find: find, landU: heightU,  vnoise: vnoise, make: make, height: height, land: land, HERE: HERE, slice: slice, baseZ: baseZ, deserts: deserts, smax: smax, smin: smin, NZ1: NZ1, axis: axis, placeAt: placeAt, road: road, site: site, point: point, water: water, station: station, TYPES: TYPES, KIND: KIND, ROAD: ROAD, SITE: SITE, DS: DS, CH: CH, fbm: fbm, hash2: hash2 };
})();
