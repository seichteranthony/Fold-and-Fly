// The road down the valley (build 202 laid it on the floor; its climbs, its tunnels and its high bridges come with this file). Tony, 2026-12-30: "The road is sideways messed up on cliffs and steppes, instead of building smooth
// ramps up and down for the various elevation changes where there is no room for the river and no tunnel.", "The bridge and world gen need love overall, and I don't think we did tunnels."
// One plan holds it all. The ground's heights (proc/valley.js's land), the step's ground mesh (proc/world.js's patch), the wood that the step knows (forestlab/limbs.js), the painted land (render/land.js) and the brush (render/works.js) read it, so the plane meets what the page shows:
// - Where the floor has room beside the stream, the road runs on the floor, as build 202 laid it.
// - Where a canyon leaves it no room, it climbs at ROAD.grade along the wall's foot to the canyon's lower ledge, runs along the ledge's edge, and comes down again before the floor widens.
// - Where the valley is a crevasse, it goes through the rock beside it, in a tunnel.
// - Where it changes its side of the stream, it goes up a bank to a deck over the water, and down again.
// - Uphill of it the rock is cut away, downhill a bank holds it, or a stone wall where the ground falls off too fast for a bank.
// All sizes are meters of the valley's own (the world's scale multiplies them), and all numbers are Claude's, for play feel
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.road = (function () {
  'use strict';
  const Vy = FBF.valley, ROAD = Vy.ROAD, DS = Vy.DS, CH = Vy.CH, NZ1 = Vy.NZ1, rh = ROAD.w / 2, CELL = 4, SC = CELL / DS; // CELL: a tunnel begins and ends at a multiple of it, where the painted land has a row (render/land.js's ROW). SC: slices a cell
  const TUBE = { half: 3.6, foot: 2.2, lid: 1.2, wall: 0.2, front: 0.5 }, CROWN = TUBE.foot + TUBE.half; // a tunnel inside: half its width, how high its walls stand up before the arch begins, the least rock (or stone) over its crown, how much wider the step's mesh is than the walls that show, and how far the stone front at its ends reaches past the rock over it. The plane with 5 props is 3.44 m wide here, and the tunnel 7.2 m wide and 5.8 m high
  const CUT = [3, 1, 25], BANK = [1 / 1.5, 4, 7], WALL = 7; // the cut: so steep for its first meters, and then nearly upright. A bank of earth: so steep for so many meters, and then a stone wall. WALL: a stone wall from the road's edge on
  const SHELF = 0.55, MOUTH = [6, 26]; // how much wider than the gravel its level shelf is on each side, and the way (m) before a tunnel in which the shelf gets as wide as the tunnel's stone front
  const LOGS = 7, DECK = { up: 3.6, level: 3.0, off: 1.0, rail: 1.0, gap: 2.4, wood: 0.32, low: 0.12 }; // a bridge: the logs that lie side by side under its planks, its deck over the floor before the soft corners, how far past the banks the deck stays level, how far from the water its ground ends, its rails' height, the way between two posts, the radius of the logs that carry it, and how far those lie under the deck's top
  const WIN = 112, LEDGE = 20, SOFT_U = 6, SOFT_Z = 5, OUT = 3 * SOFT_Z, PAST = OUT + 3 * SOFT_U; // slices: how far a climb looks to each side (WIN slices at the grade reach LEDGE m). LEDGE (m): the most that it climbs. The soft corners of its line and of its height, as Gaussians (slices)
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); }, smax = Vy.smax, smin = Vy.smin;
  const gauss = (n) => { const g = []; let t = 0; for (let q = -3 * n; q <= 3 * n; q++) { const v = Math.exp(-0.5 * (q / n) * (q / n)); g.push(v); t += v; } return g.map((v) => v / t); }, GU = gauss(SOFT_U), GZ = gauss(SOFT_Z);
  const stretch = (C, j, u) => (C.i0 < 0 ? 1 : 1 + C.k[j] * u); // build 389: where the valley bends, a meter of stations is so many meters of ground at the place u across it. Up to build 385 the road's slant did not know it, so the ground's idea of the deck and of the road's edge was up to 23 cm off, and a wheel at a deck's edge fell through
  const get = (V, f, i) => (i < 0 ? V.chunks[0][f][0] : V.chunks[i >> 7][f][i & 127]); // slice i's number f. Before the valley's start its first slice holds
  // ---- The plan, a chunk at a time, in three steps. Each step reads the one before it on both sides of the chunk, so no chunk's end shows
  function plan(V, c) { // 1: the line on each side of the stream as the floor alone would have it (build 202), and where the floor has no room for it. It reads the slices (proc/valley.js's build) of the chunks c - 1 to c + 1
    const A = V.chunks[c], i0 = A.i0, KR = Math.round(ROAD.belt / DS), KG = Math.round(3 * ROAD.soft / DS), F = (n) => new Float64Array(n), mx = F(CH + 2 * KG), mn = F(CH + 2 * KG), at = (f, k) => get(V, f, Math.min(i0 + k, i0 + 2 * CH - 1));
    A.Lp = F(CH); A.Lm = F(CH); A.np = new Uint8Array(CH); A.nm = new Uint8Array(CH);
    for (let k = -KG; k < CH + KG; k++) { let a = -Infinity, b = Infinity; // the bank with the gap and the road's half-width, its farthest within ±40 m on each side
      for (let q = k - KR; q <= k + KR; q++) { const cc = at('cc', q), near = at('w', q) / 2 + ROAD.gap + rh; if (cc + near > a) a = cc + near; if (cc - near < b) b = cc - near; } mx[k + KG] = a; mn[k + KG] = b; }
    for (let k = 0; k < CH; k++) { // softened, then the wander, inside the floor where it has room: the line on the stream's left (+) and on its right (-)
      let a = 0, b = 0, g0 = 0; for (let q = -KG; q <= KG; q++) { const g = Math.exp(-0.5 * (q * DS / ROAD.soft) * (q * DS / ROAD.soft)); a += g * mx[k + q + KG]; b += g * mn[k + q + KG]; g0 += g; }
      const up = a / g0, dn = b / g0, wig = ROAD.wig * (0.5 + 0.5 * Vy.fbm((i0 + k) * DS / 300, 8.1, V.seed + 33, 2)), cc = A.cc[k], near = A.w[k] / 2 + ROAD.gap + rh, sk = ROAD.knee; // its preferred line where the floor has room; never nearer the channel than the gap (soft corners: 2 m)
      A.Lp[k] = smax(smin(up + wig, A.Wl[k] - rh - ROAD.margin, sk), cc + near, sk); A.Lm[k] = smin(smax(dn - wig, -A.Wr[k] + rh + ROAD.margin, sk), cc - near, sk); }
    const KS = Math.round(ROAD.pocket / DS / 2), tight = (sd, k) => { const cc = at('cc', k), near = at('w', k) / 2 + ROAD.gap + rh; return (sd > 0 ? at('Wl', k) : at('Wr', k)) - rh - ROAD.margin < sd * cc + near && at('hs', k) + at('cv', k) > 0.02; };
    for (const [sd, N] of [[1, A.np], [-1, A.nm]]) { // no room: also in a pocket of the floor shorter than ROAD.pocket between two tight places, so the road stays up
      const n = CH + 4 * KS, T = new Uint8Array(n), W = new Uint8Array(n); for (let k = 0; k < n; k++) T[k] = tight(sd, k - 2 * KS) ? 1 : 0; let last = -1e9; for (let k = 0; k < n; k++) { if (T[k]) last = k; W[k] = k - last <= KS ? 1 : 0; } last = 1e9; for (let k = n - 1; k >= 0; k--) { if (T[k]) last = k; if (last - k <= KS) W[k] = 1; }
      for (let k = 0; k < CH; k++) { let on = 1; for (let q = k + KS; q <= k + 3 * KS && on; q++) if (!W[q]) on = 0; N[k] = on; } }
  }
  function climb(V, sd, i0, a, b, H) { // how high over the floor's edge the road on the side sd stands at the slices i0 + a to i0 + b, into H from 0 on: the lowest way that keeps to the grade, is 0 where the floor has room, and else reaches the ledge
    const n = b - a + 1 + 2 * WIN, g = ROAD.grade * DS, f = sd > 0 ? 'np' : 'nm', T = new Float64Array(n), want = (i) => (i < 0 || !get(V, f, i) ? 0 : get(V, 'hs', i) * Math.min(LEDGE, LOW.ledge * get(V, 'D', i)));
    for (let k = 0; k < n; k++) T[k] = Math.min(want(i0 + a - WIN + k), k ? T[k - 1] + g : Infinity); for (let k = n - 2; k >= 0; k--) T[k] = Math.min(T[k], T[k + 1] + g); for (let k = a; k <= b; k++) H[k - a] = T[k - a + WIN];
  }
  const LOW = { ledge: 0.1965, edge: 0.186 }; // the canyon's lower ledge and the edge of the cliff under it, as shares of the wall's height (proc/valley.js's canyon: the cliff ends at 0.19, and the ledge at 0.205)
  function runAt(V, sd, i, z) { // the wall's run (m from the floor's edge) at the share z of its height, on the side sd of slice i
    const C = V.chunks[Math.max(0, i) >> 7], o = (Math.max(0, i) & 127) * NZ1, X = sd > 0 ? C.Xl : C.Xr, q = clamp(z, 0, 1) * (NZ1 - 1), m = Math.min(NZ1 - 2, Math.floor(q)); return X[o + m] + (q - m) * (X[o + m + 1] - X[o + m]);
  }
  function side(V, sd, i0, a, b, H) { // the road's line on the side sd at the slices i0 + a to i0 + b: the floor's own line, and where that has no room the one along the wall at the height H (from a - 3 SOFT_U on), softened
    const E = 3 * SOFT_U, n = b - a + 1 + 2 * E, D = new Float64Array(n), U = new Float64Array(b - a + 1), f = sd > 0 ? 'Lp' : 'Lm', t = sd > 0 ? 'np' : 'nm', w = sd > 0 ? 'Wl' : 'Wr';
    for (let k = 0; k < n; k++) { const i = i0 + a - E + k; if (i < 0 || !get(V, t, i)) continue; const h = H[k], Dp = get(V, 'D', i), cv = smooth(0.25, 0.8, get(V, 'cv', i)), W = get(V, w, i); let least = W; if (cv > 0) for (let q = -14; q <= 14; q += 2) least = Math.min(least, get(V, w, i + q));
      const up = smooth(0.8, 1, h / Math.max(1e-6, Math.min(LEDGE, LOW.ledge * Dp))), wall = W + runAt(V, sd, i, Math.min(h / Dp, LOW.edge)) + 0.6 + 3.6 * up, deep = least + runAt(V, sd, i, h / Dp) * 0.5 + 3 + TUBE.half; D[k] = Math.max(0, wall + (deep - wall) * cv - sd * get(V, f, i)); } // on the wall half of the road is cut and half is filled; on the ledge it keeps to the edge; beside a crevasse it leaves 3 m of rock
    for (let k = 0; k <= b - a; k++) { let s = 0; for (let q = -E; q <= E; q++) s += GU[q + E] * D[k + E + q]; U[k] = get(V, f, Math.max(0, i0 + a + k)) + sd * s; } return U;
  }
  function crossing(s0, D) { // build 202: a crossing's S over the lateral distance D (m): a 15 m turn to th, a straight at th (56 degrees, or less where D is short), a 15 m turn back
    const R = ROAD.R, th = D >= 2 * R * (1 - Math.cos(ROAD.cross)) ? ROAD.cross : Math.acos(1 - D / (2 * R)), a = R * Math.sin(th), st = (D - 2 * R * (1 - Math.cos(th))) / Math.tan(th); return { s0: s0, D: D, th: th, a: a, st: st, L: 2 * a + st };
  }
  function sCurve(X, x) { // build 202: the S's sideways gain (m) at x m along the valley from its start
    const R = ROAD.R; if (x <= X.a) return R - Math.sqrt(Math.max(0, R * R - x * x)); if (x <= X.a + X.st) return R * (1 - Math.cos(X.th)) + (x - X.a) * Math.tan(X.th); const e = Math.max(0, X.L - x); return X.D - (R - Math.sqrt(Math.max(0, R * R - e * e)));
  }
  function crossAt(V, i) { // the crossing that starts at slice i, or null: its S from the one line to the other, the station m where it is over the stream's middle, and how far its level deck reaches before that and past it (hl, along the road)
    if (i < 1 || get(V, 'rs', i) === get(V, 'rs', i - 1)) return null; const to = get(V, 'rs', i), p = get(V, 'Lp', i), q = get(V, 'Lm', i), X = crossing(i * DS, Math.abs(p - q)); X.to = to; let m = X.s0 + 0.5 * X.L, best = Infinity;
    const u9 = (j) => { const P = get(V, 'Lp', j), Q = get(V, 'Lm', j), b = sCurve(X, clamp((j - i) * DS, 0, X.L)) / X.D; return to > 0 ? Q + (P - Q) * b : P + (Q - P) * b; }; for (let k = 0; k * DS <= X.L; k++) { const d = Math.abs(u9(i + k) - get(V, 'cc', i + k)); if (d < best) { best = d; m = (i + k) * DS; } } X.m = m; X.i = i;
    const over = (j) => { const u = u9(j), g = stretch(V.chunks[j >> 7], j & 127, u), a = Math.atan2(u9(j + 1) - u9(j - 1), 2 * DS * g); for (const d of [0, rh, -rh]) { const q = Math.round(j - d * Math.sin(a) / DS / g); if (Math.abs(u + d * Math.cos(a) - get(V, 'cc', q)) < 0.5 * get(V, 'w', q) / Math.max(0.35, Math.cos(get(V, 'ph', q))) + DECK.off) return true; } return false; }, j0 = m / DS, end = Math.ceil(X.L / DS); let lo = j0, hi = j0; while (lo > i && over(lo - 1)) lo--; while (hi < i + end && over(hi + 1)) hi++; // the deck lies over the water with its middle and with both of its edges (build 389: a wide road meets a bent stream long before its middle does)
    X.hl = [m - lo * DS, hi * DS - m].map((d) => d * Math.min(1.8, 1 / Math.cos(X.th)) + DECK.level); return X;
  }
  function crossings(V, i0, i1) { const L = []; for (let i = Math.max(1, i0); i <= i1; i++) { const X = crossAt(V, i); if (X) L.push(X); } return L; } // those that start at the slices i0 to i1. ROAD.run keeps them apart
  function lay(V, c) { // 2: the road's middle and its height. It reads the plans of the chunks c - 2 to c + 2
    const A = V.chunks[c], i0 = A.i0, a = -OUT, b = CH - 1 + OUT, n = b - a + 1, E = 3 * SOFT_U, need = {}, Hs = {}; for (let k = a - 40; k <= b; k++) need[get(V, 'rs', i0 + k)] = true; const Xs = crossings(V, i0 + a - 60, i0 + b + 40), U = {};
    for (const X of Xs) need[-1] = need[1] = true; for (const sd of [1, -1]) { if (!need[sd]) continue; const H = Hs[sd] = new Float64Array(n + 2 * E); climb(V, sd, i0, a - E, b + E, H); U[sd] = side(V, sd, i0, a, b, H); }
    const R = new Float64Array(n), Z = new Float64Array(n); for (let k = 0; k < n; k++) { const i = i0 + a + k, s = i * DS, sd = get(V, 'rs', i); let u = U[sd][k], h = Hs[sd][k + E]; for (const X of Xs) { if (s >= X.s0 && s < X.s0 + X.L) u = U[-X.to][k] + (U[X.to][k] - U[-X.to][k]) * sCurve(X, s - X.s0) / X.D;
        const in0 = clamp(s, X.s0, X.s0 + X.L), t = Math.abs(s - in0) + Math.abs(in0 - X.m) * Math.min(1.8, 1 / Math.cos(X.th)); h = Math.max(h, DECK.up - ROAD.grade * Math.max(0, t - X.hl[s < X.m ? 0 : 1])); } // the way along the road from the stream's middle: the deck, and its two ramps
      R[k] = u; const cc = get(V, 'cc', i), sw = u >= 0 ? get(V, 'Wl', i) : get(V, 'Wr', i); Z[k] = -0.0015 * Math.max(0, s) + ROAD.bed + 1.5 * smooth(sw - 12, sw, Math.min(Math.abs(u), sw)) + Math.min(1.2, 0.004 * Math.abs(u - cc) * Math.cos(get(V, 'ph', i))) + h; } // the floor's own height there (its apron where it nears a wall), the gravel, and the climb
    for (let k = 0; k < CH; k++) { let z = 0; for (let q = -OUT; q <= OUT; q++) z += GZ[q + OUT] * Z[k + OUT + q]; A.ru[k] = R[k + OUT]; A.rz[k] = z; }
  }
  const N0 = { z: 0, kind: 0, slope: 0 };
  function bare(V, i, u) { // the land's own height at the place u of slice i, with no road
    const C = V.chunks[Math.max(0, i) >> 7], j = Math.max(0, i) & 127, th = C.th[j]; Vy.baseZ(V, Math.max(0, i), u, Vy.deserts(V, Math.max(0, i), C.ax[j] - u * Math.cos(th), C.ay[j] + u * Math.sin(th)), N0); return N0.z;
  }
  function roof(V, c) { // 3: where it is a tunnel (the rock over its middle covers the crown), where a bridge, how fast it turns, and how the ground beside it falls. It reads the roads of the chunks c - 1 to c + 1
    const A = V.chunks[c], i0 = A.i0, m = CH / SC, G = 12, n = m + 2 * G, O = new Uint8Array(n), covered = new Uint8Array(SC * n + 1); for (let k = 0; k <= SC * n; k++) { const i = i0 - SC * G + k; covered[k] = i > 0 && bare(V, i, get(V, 'ru', i)) >= get(V, 'rz', i) + CROWN + TUBE.lid ? 1 : 0; }
    for (let q = 0; q < n; q++) { let on = 1; for (let k = 0; k <= SC; k++) if (!covered[SC * q + k]) on = 0; O[q] = on; }
    const grow = (P, r, v) => P.map((x, q) => { for (let e = -r; e <= r; e++) if (P[clamp(q + e, 0, n - 1)] === v) return v; return x; }); const S = grow(grow(grow(grow(O, 3, 1), 3, 0), 2, 0), 2, 1); A.tn = new Uint8Array(m); for (let q = 0; q < m; q++) A.tn[q] = S[q + G]; // no gap shorter than 24 m, and no tunnel shorter than 20 m
    for (let k = 0; k < CH; k++) { const i = i0 + k, u = A.ru[k], z = A.rz[k], t = (get(V, 'ru', i + 1) - get(V, 'ru', i - 1)) / (2 * DS * stretch(A, k, A.ru[k])), cs = 1 / Math.sqrt(1 + t * t), fall = (sd) => { const e = z - bare(V, i, u + sd * (rh + SHELF + 3) / cs); const q = smooth(3, 5, e); return BANK[0] + (WALL - BANK[0]) * q; };
      { let t = 1e9; const q = Math.floor(k / SC) + G; for (let e = -G + 1; e < G; e++) if (S[q + e]) t = Math.min(t, e > 0 ? SC * (q + e - G) - k : e < 0 ? k - SC * (q + e + 1 - G) : 0); A.rh[k] = rh + SHELF + (TUBE.half + TUBE.lid + TUBE.front - rh - SHELF) * (1 - smooth(MOUTH[0], MOUTH[1], t * DS)); }
      A.rt[k] = t; A.rc[k] = cs; A.rw[k] = 0.5 * A.w[k] / Math.max(0.35, Math.cos(A.ph[k])); A.bl[k] = fall(1); A.br[k] = fall(-1); A.rk[k] = Math.abs(u - A.cc[k]) * Math.cos(A.ph[k]) < A.w[k] / 2 + DECK.off ? 2 : A.tn[k >> 1] ? 3 : 1; }
  }
  // ---- The road at a place
  const R0 = { u: 0, z: 0, t: 0, c: 1, l: 0, r: 0, h: 0, cc: 0, w: 0, tn: 0 };
  function at(V, s, o) { // the road at the station s, between its slices: its middle (u), its height, how far it moves across the valley a meter of it and the cosine of that turn, how steep the banks are on its left and on its right, half its shelf's width, the stream's middle and half its width across the valley, and 1 in a tunnel
    const f = s > Vy.HEAD * DS ? s / DS : Vy.HEAD, i = Math.floor(f), g = f - i, C = Vy.slice(V, i), j = i & (CH - 1), B = j < CH - 1 ? C : Vy.slice(V, i + 1), k = j < CH - 1 ? j + 1 : 0, a = 1 - g, t = a * C.rt[j] + g * B.rt[k];
    o.u = a * C.ru[j] + g * B.ru[k]; o.z = a * C.rz[j] + g * B.rz[k]; o.g = a * stretch(C, j, o.u) + g * stretch(B, k, o.u); o.t = t; o.c = 1 / Math.sqrt(1 + t * t); o.l = a * C.bl[j] + g * B.bl[k]; o.r = a * C.br[j] + g * B.br[k]; o.h = a * C.rh[j] + g * B.rh[k]; o.cc = a * C.cc[j] + g * B.cc[k]; o.w = a * C.rw[j] + g * B.rw[k]; o.tn = C.tn[j >> 1]; return o;
  }
  function foot(V, s, u, o) { // the place of the road nearest to the place (s, u) of the valley, into o (at's numbers there), with its station (s) and how far the place lies off it (d: m, + to the left). The road is level square to its own way, not to the valley's
    at(V, s, o); let q = s; for (let k = 0; k < 2; k++) { const e = (s - q) * o.g * o.c + (u - o.u) * o.t * o.c; if (Math.abs(e) < 0.03) break; q = Math.max(Vy.HEAD * DS, q + e * o.c / o.g); at(V, q, o); } o.s = q; o.d = (u - o.u) * o.c - (s - q) * o.g * o.t * o.c; return o;
  }
  const top = (V, s, u) => foot(V, s, u, R2).z, R2 = Object.assign({}, R0), R3 = Object.assign({}, R0); // the road's height at the place (s, u) of its shelf
  const cutUp = (e) => (e < CUT[1] ? CUT[0] * e : CUT[0] * CUT[1] + CUT[2] * (e - CUT[1])), bankDown = (e, b) => (e < BANK[1] ? b * e : b * BANK[1] + BANK[2] * (e - BANK[1])); // how high the ground may stand e m past the road's edge, and how deep it must lie at the least
  function into(V, s, u, N, low, made) { // the land N (z, kind, slope) at the station s and the place u with the road in it. low: as the plane meets it under a roof or a deck: a tunnel's floor, and the water under a bridge. made: N is the ground that is there, with the road in it already (proc/ground.js), so it keeps its height but on a deck and in a tunnel, and takes what it is
    const o = foot(V, s, u, R0), v = o.d, d = Math.abs(v), e = d - o.h, K = Vy.KIND, z9 = made ? 0.12 : 0, lies = (z, kind, slope) => { if (!made) N.z = z; N.kind = kind; N.slope = slope; return N; }; if (d > 16) return N;
    if (o.tn) { const top = o.z + CROWN + TUBE.lid, x = d - TUBE.half - TUBE.lid; if (low && d < TUBE.half + TUBE.wall) { N.z = o.z; N.kind = d < rh ? K.road : K.cliff; N.slope = 0; return N; } const z = x <= 0 ? top : top - WALL * x; return N.z < z + z9 ? lies(z, x <= 0 ? K.bench : K.cliff, x <= 0 ? 0 : 80) : N; } // where the rock is too thin, a shed of stone stands over the road
    const w = at(V, s, R3); if (Math.abs(u - w.cc) < w.w + DECK.off) { if (d < rh && !low) { N.z = o.z; N.kind = K.bridge; N.slope = 0; } return N; } // over the stream
    if (made && d < rh && !low && N.z < o.z - 0.03 && decked(V, o.s, 2.5)) { N.z = o.z; N.kind = K.bridge; N.slope = 0; return N; } // the planks reach over the banks
    if (e < 0) return lies(o.z, d < rh ? K.road : K.floor, 0); const hi = o.z + cutUp(e), lo = o.z - bankDown(e, v > 0 ? o.l : o.r); return N.z > hi - z9 ? lies(hi, K.cliff, 80) : N.z < lo + z9 ? lies(lo, (v > 0 ? o.l : o.r) > 2 ? K.cliff : K.wall, 33) : N;
  }
  const inside = (V, s) => { const q = Math.floor(s / CELL) * SC; return q >= 0 && Vy.slice(V, q).tn[(q & 127) >> 1] === 1; }; // does a tunnel hold the cell of the station s?
  function tunnels(V, s0, s1) { // the tunnels that reach into the stations s0 to s1: [their first station, their last]
    const L = [], q0 = Math.max(0, Math.floor(s0 / CELL)), q1 = Math.floor(s1 / CELL), on = (q) => q >= 0 && Vy.slice(V, q * SC).tn[(q * SC & 127) >> 1] === 1; for (let q = q0; q <= q1; q++) { if (!on(q)) continue; let a = q, b = q; while (on(a - 1)) a--; while (on(b + 1)) b++; L.push([a * CELL, (b + 1) * CELL]); q = b; } return L;
  }
  function bridges(V, s0, s1) { // the bridges whose place over the stream lies between the stations s0 and s1 (crossAt has their numbers)
    Vy.slice(V, Math.max(0, Math.ceil(s1 / DS))); return crossings(V, Math.floor(s0 / DS) - 60, Math.ceil(s1 / DS)).filter((X) => X.m >= s0 && X.m <= s1);
  }
  const FAR = 14, near = (V, s, u) => { const i = Math.round(Math.max(Vy.HEAD, s / DS)), C = Vy.slice(V, i), j = i & 127; return Math.abs(u - C.ru[j]) * C.rc[j] < FAR; }; // may the road change the land at this place? (m across: its cut, its bank and a tunnel's shed)
  const LEAD = 16, GIVE = 0.4; // m: so far before a roof the step's mesh is the one under it, and how far a plane that is under it rises past the edge before the mesh is the one over it again
  function under(V, x, y, z, was) { // is the world's point (x, y, z) lower than the crown of a tunnel that it is in or near, or over the water under a bridge's deck? was: it was a moment ago
    const S = V.S, s = Vy.station(V, x, y), h = (z - V.base) / S - (was ? GIVE : 0); for (const [a, b] of tunnels(V, s - LEAD, s + LEAD)) if (h < at(V, clamp(s, a, b), R0).z + CROWN) return true;
    for (const X of bridges(V, s - LEAD, s + LEAD)) { const o = at(V, X.m, R0), top = o.z - DECK.low - 2 * DECK.wood; if (h > top) continue; const C = Vy.slice(V, Math.round(s / DS)), j = Math.round(s / DS) & 127, th = C.th[j], u = ((y - V.oy) / S - C.ay[j]) * Math.sin(th) - ((x - V.ox) / S - C.ax[j]) * Math.cos(th); if (Math.abs(u - C.cc[j]) * Math.cos(C.ph[j]) < 0.5 * C.w[j] + 2) return true; } return false;
  }
  // ---- What the road looks like along its way (build 389). Tony, 2026-12-31: "Make the road less consistent, it's got areas less clearly defined and a shifting surface coloration in those areas like it's washed out gravel. Some segments are two irregular brown mud lines wheel tracks."
  const WEAR = { long: 210, from: 0.10, full: 0.30, ends: [10, 34] }; // one slow noise along the valley (its length, m) runs from mud over plain gravel to washed-out gravel, so the three go over into each other. from, full: where the one begins and where it is all there. ends: the way (m) before a tunnel in which the gravel is whole again
  function wear(V, s) { // what the road is at the station s: 0 plain gravel with clear edges, up to 1 washed out, down to -1 two wheel tracks in mud. Only its look: the wheels meet the same level shelf
    const n = Vy.fbm(s / WEAR.long, 3.7, V.seed + 57, 2), w = Math.sign(n) * smooth(WEAR.from, WEAR.full, Math.abs(n)); if (w === 0) return 0; let d = Infinity; for (const [a, b] of tunnels(V, s - WEAR.ends[1], s + WEAR.ends[1])) d = Math.min(d, Math.max(a - s, s - b, 0)); return w * smooth(WEAR.ends[0], WEAR.ends[1], d);
  }
  // ---- What the eye behind the plane has to know (proc/nav.js)
  const SEEN = 60, AWAY = 30, WIDE = 12, KEEP = 0.45, EASE = 1.2, WAY = { s: 0, d: 0, z: 0 }; // m: how far off a tunnel counts for the eye, how far to the side of its road, how far the eye keeps from its rock, and how fast it gets its free place back past the end (m a meter)
  function way(V, x, y, z, w) { // the world's point (x, y, z) as the road has it: its station, m to the left of the road's middle, m over it
    const H = Vy.find(V, (x - V.ox) / V.S, (y - V.oy) / V.S), o = foot(V, H.s, H.u, R0); w.s = o.s; w.d = o.d; w.z = (z - V.base) / V.S - o.z; return w;
  }
  function hole(V, x, y, z, was) { // the tunnel that the point (x, y, z) is in, or whose end is near and not lower than it: [its first station, its last], or null. was: the one of a moment ago. It counts until a plane that came out of it, and may climb at once, is AWAY from it
    const s = Vy.station(V, x, y); if (was && ((s <= was[0] && s > was[0] - AWAY) || (s >= was[1] && s < was[1] + AWAY))) return was; let T = null, best = SEEN; for (const [a, b] of tunnels(V, s - SEEN, s + SEEN)) { const d = Math.max(a - s, s - b, 0); if (d < best && (z - V.base) / V.S < at(V, clamp(s, a, b), R0).z + CROWN) { best = d; T = [a, b]; } } return T;
  }
  const DOWN = { s: 0, d: 0, z: 0 };
  function roofed(V, x, y, z) { // is the point (x, y, z) in a tunnel, with rock between it and the sky?
    const s = Vy.station(V, x, y); if (!inside(V, s)) return false; const w = way(V, x, y, z, DOWN); return inside(V, w.s) && Math.abs(w.d) < TUBE.half + TUBE.lid && w.z < CROWN;
  }
  function peak(V, x, y) { const s = Vy.station(V, x, y); return tunnels(V, s - SEEN, s + SEEN).length ? Vy.land(V, x, y, N0).z : -Infinity; } // how high the rock over a tunnel stands at (x, y), for what flies over it while the plane is inside (-Infinity: no tunnel is near)
  function floorIn(V, T, x, y) { const w = way(V, x, y, 0, WAY); return w.s >= T[0] && w.s <= T[1] && Math.abs(w.d) < WIDE ? V.base + V.S * at(V, w.s, R0).z : NaN; } // the height of the tunnel's floor under or beside (x, y), or NaN
  const EYE = { s: 0, d: 0, z: 0 }, PLANE = { s: 0, d: 0, z: 0 };
  const G9 = [0, 0], fit = (d, z, H) => { const h = z - TUBE.foot, r = h > 0 ? Math.hypot(d, h) : Math.abs(d), k = r > H ? H / r : 1; G9[0] = d * k; G9[1] = h > 0 ? TUBE.foot + h * k : z; return G9; }; // the place nearest to (d, z) in a bore of the half width H, its floor left out
  function hold(V, T, P, e) { // the eye e of a plane at P stays in the tunnel T with it: no rock stands between the two. While one of them is outside, the line from the plane to the eye goes through the tunnel's end
    const E = way(V, e[0], e[1], e[2], EYE), Q = way(V, P[0], P[1], P[2], PLANE), [a, b] = T, i = E.s > a && E.s < b, j = Q.s > a && Q.s < b, H = TUBE.half - KEEP; let d = E.d, z = E.z;
    if (!i && !j && (E.s <= a) === (Q.s <= a)) { const x = Math.abs(E.s - (E.s <= a ? a : b)); if (x > Math.abs(Q.s - (E.s <= a ? a : b))) return false; [d, z] = fit(d, z, H + EASE * x); } // both are out on one side: an eye that has just come out gets its free place back as it goes on
    else { const m = i ? Q.s : E.s, end = Math.abs(m - a) < Math.abs(m - b) ? a : b, y = Math.abs(Q.s - end), k = i === j ? 1 : (Math.abs(E.s - end) + y) / Math.max(y, 0.3); fit(Q.d + (d - Q.d) / k, Q.z + (z - Q.z) / k, H); d = Q.d + (G9[0] - Q.d) * k; z = Q.z + (G9[1] - Q.z) * k; if (i) { fit(d, z, H); d = G9[0]; z = Math.max(KEEP, G9[1]); } }
    if (Math.abs(d - E.d) + Math.abs(z - E.z) < 1e-6) return false; spot(V, E.s, d, z, at(V, E.s, R0), e); return true;
  }
  // ---- What stands at the road as wood in the step: a tunnel's roof and a bridge's logs and rails, as lines (forestlab/limbs.js asks for those near the plane's way). 8 numbers a line, in the world: from x, y, z with the radius, to x, y, z, and 0
  const ARCH = { r: 0.8, n: 11, step: 2 * CELL }, POST = 0.07, RAIL = 0.06; // the roof's lines: their radius, how many round the arch, and how long
  function spot(V, s, side, up, o, p) { // the world's point side m to the left of the road's middle at the station s, square to the road, and up m over it. o: at's numbers there
    const f = Math.max(Vy.HEAD, s / DS), i = Math.floor(f), g = f - i, C = Vy.slice(V, i), j = i & 127, B = j < CH - 1 ? C : Vy.slice(V, i + 1), k = j < CH - 1 ? j + 1 : 0, th = C.th[j] + g * (B.th[k] - C.th[j]), a = slew(V, s), sn = Math.sin(th - a), cs = Math.cos(th - a), x = C.ax[j] + g * (B.ax[k] - C.ax[j]) - o.u * Math.cos(th) - side * cs, y = C.ay[j] + g * (B.ay[k] - C.ay[j]) + o.u * Math.sin(th) + side * sn; p[0] = V.ox + V.S * x; p[1] = V.oy + V.S * y; p[2] = V.base + V.S * (o.z + up); return p;
  }
  const slew = (V, s) => { const a = at(V, s - DS, R1).u, b = at(V, s + DS, R1).u; return Math.atan2(b - a, 2 * DS * at(V, s, R1).g); }, R1 = Object.assign({}, R0), PA = [0, 0, 0], PB = [0, 0, 0]; // how far the road turns off the valley's way at the station s (rad, + to the left)
  function deck(V, X) { // (each once: decked) the stations between which the deck of the bridge X lies: where the road's middle or one of its edges is over the water, and a little more. The road goes over at a slant, so one edge reaches the water before the other
    const over = (s) => { const a = slew(V, s), { u, g } = at(V, s, R1); for (const d of [0, rh, -rh]) { const o = at(V, s - d * Math.sin(a) / g, R1); if (Math.abs(u + d * Math.cos(a) - o.cc) < o.w + DECK.off) return true; } return false; }; let a = X.m, b = X.m; while (a > 0 && over(a - 0.25)) a -= 0.25; while (b < X.m + 60 && over(b + 0.25)) b += 0.25; return [CELL * Math.floor(a / CELL), CELL * Math.ceil(b / CELL)]; // it ends where the ground has a row (proc/ground.js), and that row has the road's whole shelf. Up to build 405 it could end between two, and then the ground beside its corner fell away under the wheels
  }
  function decked(V, s, more) { // does the road at the station s run on a bridge's deck, or less than more m from one?
    const D = V.decks || (V.decks = new Map()); for (const X of bridges(V, s - 60, s + 60)) { let d = D.get(X.i); if (!d) { if (D.size > 64) D.clear(); D.set(X.i, d = deck(V, X)); } if (s > d[0] - more && s < d[1] + more) return true; } return false;
  }
  const over = (V, s, u) => { const C = Vy.slice(V, Math.round(s / DS)), j = Math.round(s / DS) & 127; return FBF.ground.at(V, C.ax[j] - u * C.cs[j], C.ay[j] + u * C.sn[j], s, u, N0).z; }; // the ground at the station s and the place u
  function lines(V, what) { // the lines of a tunnel ([a, b]) or of a bridge
    const L = [], o = Object.assign({}, R0), S = V.S, put = (s0, d0, z0, r, s1, d1, z1) => { spot(V, s0, d0, z0, at(V, s0, o), PA); spot(V, s1, d1, z1, at(V, s1, o), PB); L.push(PA[0], PA[1], PA[2], S * r, PB[0], PB[1], PB[2], 0); };
    if (Array.isArray(what)) { const [a, b] = what, n = Math.max(1, Math.round((b - a) / ARCH.step)), R = TUBE.half + ARCH.r; for (let k = 0; k < n; k++) for (let i = 0; i < ARCH.n; i++) { const t = Math.PI * (0.06 + 0.88 * i / (ARCH.n - 1)), s0 = a + ARCH.r + (b - a - 2 * ARCH.r) * k / n, s1 = a + ARCH.r + (b - a - 2 * ARCH.r) * (k + 1) / n; put(s0, R * Math.cos(t), TUBE.foot + R * Math.sin(t), ARCH.r, s1, R * Math.cos(t), TUBE.foot + R * Math.sin(t)); }
      for (const s of [a, b]) { at(V, s, o); if (over(V, s === a ? a + 1 : b - 1, o.u) > o.z + CROWN + 3.2) { const e = s === a ? 0.7 : -0.7; put(s + e, -TUBE.half - 1, CROWN + 2.3, 0.7, s + e, TUBE.half + 1, CROWN + 2.3); } } return new Float64Array(L); } // over the arch the rock's face goes on
    const [a, b] = deck(V, what), len = (b - a) / Math.max(0.3, Math.cos(what.th)), n = Math.max(1, Math.round(len / 4)), z = -DECK.low - DECK.wood; for (let k = 0; k < n; k++) for (let i = 0; i < LOGS; i++) { const d = (rh - 0.35) * (2 * i / (LOGS - 1) - 1); put(a - 0.5 + (b - a + 1) * k / n, d, z, DECK.wood, a - 0.5 + (b - a + 1) * (k + 1) / n, d, z); }
    const m = Math.max(2, Math.round((len + 3) / DECK.gap)), at9 = (k) => a - 0.8 + (b - a + 1.6) * k / m; for (const sd of [1, -1]) for (let k = 0; k <= m; k++) { const d = sd * (rh - 0.1); put(at9(k), d, -0.3, POST, at9(k), d, DECK.rail + 0.08); if (k < m) for (const h of [0.5, 1]) put(at9(k), d, h * DECK.rail, RAIL, at9(k + 1), d, h * DECK.rail); } return new Float64Array(L);
  }
  function works(V, s0, s1) { // the tunnels and the bridges near the stations s0 to s1, each with its lines, made once
    const M = V.works || (V.works = new Map()), L = [], get9 = (key, what) => { let w = M.get(key); if (!w) { if (M.size > 64) M.clear(); M.set(key, w = { key: key, tunnel: Array.isArray(what), what: what, L: lines(V, what) }); } L.push(w); }; for (const T of tunnels(V, s0, s1)) get9('t' + T[0], T); for (const X of bridges(V, s0 - 20, s1 + 20)) get9('b' + X.i, X); return L;
  }
  function wood(V, x0, y0, x1, y1, add) { // the lines that may lie in the world's square from (x0, y0) to (x1, y1): add(ax, ay, az, r, bx, by, bz)
    const s = Vy.station(V, 0.5 * (x0 + x1), 0.5 * (y0 + y1)), h = 0.5 * Math.hypot(x1 - x0, y1 - y0) / V.S + CELL; for (const w of works(V, s - h, s + h)) { const L = w.L; for (let i = 0; i < L.length; i += 8) { const r = L[i + 3], ax = L[i], ay = L[i + 1], bx = L[i + 4], by = L[i + 5]; if ((ax < x0 - r && bx < x0 - r) || (ax > x1 + r && bx > x1 + r) || (ay < y0 - r && by < y0 - r) || (ay > y1 + r && by > y1 + r)) continue; add(ax, ay, L[i + 2], r, bx, by, L[i + 6]); } }
  }
  return { R0: R0, plan: plan, lay: lay, roof: roof, at: at, inside: inside, into: into, tunnels: tunnels, bridges: bridges, near: near, under: under, hole: hole, roofed: roofed, peak: peak, floorIn: floorIn, hold: hold, way: way, top: top, spot: spot, slew: slew, wear: wear, decked: decked, deck: deck, works: works, wood: wood, SHELF: SHELF, ARCH: ARCH, cutUp: cutUp, bankDown: bankDown, TUBE: TUBE, CROWN: CROWN, DECK: DECK, CELL: CELL, LOW: LOW, LEDGE: LEDGE, CUT: CUT, BANK: BANK, WALL: WALL };
})();
