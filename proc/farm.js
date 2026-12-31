// The farmyard beside the road, a little way down the valley from where a flight starts. Tony, 2026-12-29: "Draw the house. Sure, give me a proper modern farm yard. Do some research about a typical family farm scale homestead layout appropriate for the geography."
// The valley is irrigated bottom land in canyon country, as the family farms of western Colorado and southern Utah have it: hay, an orchard, a few head of stock. The plan follows what the extension services print about farmsteads (spec 5.3 has the pages):
// - the house stands some 50 feet off the road and nearest to it, up the valley from the yard: at night the air drains down the valley, and it carries the smell of the stock away from the house
// - a gravel drive goes off the road into a court where a truck with a trailer can turn (a loop of 44 feet from its middle to its edge), and one sees the court from the kitchen
// - the shop with the machines stands across the court, some 120 feet from the house, its big doors to the court. The bins stand beside it, the hay by itself, for fire
// - the barn and its corral stand farthest down the valley, 250 feet from the house. The orchard has the ground along the road
// One list holds it all. The ground's heights (proc/valley.js), the wood that the step knows (forestlab/limbs.js: rails, posts, bales, the tank), the woods (forestlab/woods.js) and the brush (render/yard.js) read it, so the plane meets what the page shows.
// Its places are in meters of the valley's own: x down the valley from a place on the road (FROM), y away from the road, z up from the ground under each building.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.farm = (function () {
  'use strict';
  const FROM = 24, END = 130; // m: the yard's own place on the road lies so far down the valley from the start, so that the house stands in an upright phone's picture there, and the yard lies along the road's way from it to END farther
  // The buildings. x, y: the middle. L: along the ridge, D: across it, t: 1 where the ridge runs away from the road and not along it. eave, ridge: heights (m). roof: how far it stands out over the walls
  // look: the paint of its walls and its roof (render/yard.js). A lean-to has its high side toward -y or -x (hi: -1) or the other way (1), a gambrel roof its knee at the share kx of the half width and the height kz
  const HOUSE = [
    { n: 'house', k: 'gable', x: 92, y: 24.5, L: 13.4, D: 8.4, t: 0, eave: 4.3, ridge: 8.3, roof: 0.45, look: ['white', 'dark'] }, // a story and a half: some 1,800 square feet
    { n: 'porch', k: 'lean', x: 92, y: 19.1, L: 11.4, D: 2.4, t: 0, hi: 1, eave: 2.55, ridge: 3.2, roof: 0.25, look: ['screen', 'dark'], posts: 5 }, // along the front, toward the road, with screens between its posts: a plane cannot fly in
    { n: 'wing', k: 'gable', x: 93.6, y: 21.2, L: 3.2, D: 4.2, t: 1, eave: 4.9, ridge: 7.0, roof: 0.3, look: ['white', 'dark'], z: 1 }, // a cross gable over the door
    { n: 'garage', k: 'gable', x: 102.6, y: 26.6, L: 8.0, D: 7.4, t: 1, eave: 3.0, ridge: 5.6, roof: 0.4, look: ['white', 'dark'] },
    { n: 'shop', k: 'gable', x: 113, y: 55.4, L: 21.6, D: 13.4, t: 0, eave: 4.9, ridge: 7.3, roof: 0.35, look: ['steel', 'zinc'] }, // 70 by 44 feet, with doors that a tractor passes
    { n: 'bay', k: 'lean', x: 127.2, y: 57, L: 11.4, D: 6.8, t: 1, hi: -1, eave: 3.3, ridge: 4.5, roof: 0.3, look: ['open', 'zinc'], posts: 3 }, // the machines' bay: its front is an opening, in the dark
    { n: 'pump house', k: 'gable', x: 97.4, y: 42.6, L: 3.0, D: 2.4, t: 0, eave: 2.1, ridge: 3.0, roof: 0.2, look: ['white', 'dark'] },
    { n: 'barn', k: 'gambrel', x: 166, y: 43, L: 16.4, D: 10.8, t: 0, eave: 4.0, ridge: 9.2, kx: 0.62, kz: 7.2, roof: 0.45, look: ['red', 'zinc'] }, // 54 by 35 feet, with a loft for hay
    { n: 'hay shed', k: 'gable', x: 214, y: 42, L: 17, D: 9.6, t: 0, eave: 4.7, ridge: 6.7, roof: 0.35, look: ['hay', 'zinc'], posts: 5 }, // a roof on posts, full of bales, and by itself, for fire
    { n: 'bin', k: 'bin', x: 138.4, y: 52.4, r: 3.2, eave: 5.6, ridge: 7.7, roof: 0.12, look: ['zinc', 'zinc'] }, { n: 'bin', k: 'bin', x: 146.2, y: 53.2, r: 2.7, eave: 4.7, ridge: 6.5, roof: 0.12, look: ['zinc', 'zinc'] },
    { n: 'flue', k: 'box', x: 96.4, y: 25.9, L: 0.9, D: 0.7, t: 0, eave: 9.0, look: ['stone', 'dark'], z: 1 }, // of the house's stove
    { n: 'tractor', k: 'box', x: 122.4, y: 45.4, L: 4.0, D: 1.7, t: 0, eave: 1.5 }, { n: 'cab', k: 'box', x: 121.5, y: 45.4, L: 1.5, D: 1.5, t: 0, eave: 2.75 }, { n: 'pickup', k: 'box', x: 109.7, y: 28.5, L: 5.4, D: 1.9, t: 0, eave: 1.05 }, { n: 'cab', k: 'box', x: 109.3, y: 28.5, L: 2.3, D: 1.7, t: 0, eave: 1.8 }, // before the shop and before the garage
    { n: 'bed', k: 'box', x: 80.4, y: 33.2, L: 3.4, D: 1.2, t: 1, eave: 0.45, look: ['wood', 'green'] }, { n: 'bed', k: 'box', x: 82.8, y: 33.2, L: 3.4, D: 1.2, t: 1, eave: 0.45, look: ['wood', 'green'] }, { n: 'bed', k: 'box', x: 85.2, y: 33.2, L: 3.4, D: 1.2, t: 1, eave: 0.45, look: ['wood', 'green'] } // the garden behind the house
  ];
  // The gravel: strips with round ends, from a to b, w m to each side, and a ring of the radius r round a. Its ground is bare paper as the road's is (land.wgsl), and render/yard.js draws its edges
  const COURT = { x: 118.5, y: 34, r: 9.6, w: 3.7 };
  const GRAVEL = [{ a: [114.6, 0.4], b: [116.2, 24], w: 2.3, r: 0 }, { a: [COURT.x, COURT.y], b: [COURT.x, COURT.y], w: COURT.w, r: COURT.r }, { a: [108.6, 27], b: [114.5, 27], w: 2.6, r: 0 }, { a: [106.5, 46.6], b: [124.5, 46.6], w: 2.4, r: 0 }, { a: [128.5, 36], b: [180, 34.2], w: 1.8, r: 0 }]; // the drive, the court, before the garage, before the shop, and the lane to the barn and the corral
  const FENCES = [ // [the corners, the rails, its height, m between two posts, 1 with a gate at its end]
    [[[-15, 9.4], [72, 9.4], [72, 61], [-15, 61]], 3, 1.25, 4.35], [[[78, 9.4], [111, 9.4]], 3, 1.25, 3.3], [[[119.4, 9.4], [205, 9.4]], 3, 1.25, 4], // the hay field, and along the road before the house and the orchard
    [[[176, 37.6], [176, 58], [202, 58], [202, 31], [184, 31]], 5, 1.6, 2.6], [[[189, 31], [189, 58]], 5, 1.6, 2.6] // the corral's two pens beside the barn, with rails close enough for stock, open at the lane's end
  ];
  const TREES = []; // [x, y, kind (forestlab/woods.js: 0 cherry, 1 elm, 3 oak), height (m), the share of it with no limbs]
  for (let r = 0; r < 3; r++) for (let i = 0; i < 8; i++) TREES.push([131 + 5.6 * i + 0.5 * Math.sin(7 * i + 3 * r), 13 + 5.6 * r + 0.4 * Math.sin(5 * i + r), 0, 4.3 + 0.7 * Math.sin(3 * i + 5 * r), 0.27]); // the cherry orchard: rows 18 feet apart
  for (let i = 0; i < 4; i++) TREES.push([75.6 + 0.5 * Math.sin(9 * i), 36 + 7.2 * i, 1, 13 + Math.sin(4 * i), 0.16]); // the windbreak: elms up the valley from the house
  TREES.push([83.4, 41.5, 3, 11.5, 0.24]); // the oak behind the house
  function apart(G, x, y) { // how far (m) the place (x, y) lies from the edge of the strip G of gravel: under 0 on it
    const dx = G.b[0] - G.a[0], dy = G.b[1] - G.a[1], l = dx * dx + dy * dy, t = l > 0 ? Math.max(0, Math.min(1, ((x - G.a[0]) * dx + (y - G.a[1]) * dy) / l)) : 0; return Math.abs(Math.hypot(x - G.a[0] - t * dx, y - G.a[1] - t * dy) - G.r) - G.w;
  }
  function along(G, d, step) { // the ways that run along the strip G, d m beside its middle, as points step m apart
    if (G.r) { const r = G.r + d, n = Math.ceil(6.2831853 * r / step), P = []; for (let i = 0; i <= n; i++) P.push([G.a[0] + r * Math.cos(6.2831853 * i / n), G.a[1] + r * Math.sin(6.2831853 * i / n)]); return [P]; }
    const dx = G.b[0] - G.a[0], dy = G.b[1] - G.a[1], l = Math.hypot(dx, dy), n = Math.ceil(l / step), P = []; for (let i = 0; i <= n; i++) P.push([G.a[0] + dx * i / n - d * dy / l, G.a[1] + dy * i / n + d * dx / l]); return [P];
  }
  function rounds(G, step) { // and its edges: a ring has two
    if (G.r) return along(G, G.w, step).concat(along(G, -G.w, step)); const dx = G.b[0] - G.a[0], dy = G.b[1] - G.a[1], l = Math.hypot(dx, dy), a = Math.atan2(dy, dx), P = along(G, G.w, step)[0], m = Math.ceil(Math.PI * G.w / step), cap = (c, from) => { for (let i = 1; i < m; i++) P.push([c[0] + G.w * Math.cos(from - Math.PI * i / m), c[1] + G.w * Math.sin(from - Math.PI * i / m)]); }; if (l > 0) { cap(G.b, a + Math.PI / 2); P.push(...along(G, -G.w, step)[0].reverse()); cap(G.a, a - Math.PI / 2); P.push(P[0]); } return [P];
  }
  const LAMP = { x: COURT.x, y: COURT.y, h: 8.6, arm: 1.5 }; // the yard's light on its pole, in the middle of the court
  const BALES = [[20, 20], [31, 33], [43.5, 18.6], [54, 40], [27, 49], [63, 27.4], [46, 54], [-6, 29], [5, 44]]; // round bales on the hay field: 1.5 m thick and 1.3 m wide
  const ROWS = { x0: -12, x1: 69, y0: 12, y1: 59, d: 3.9 }; // the field's cut rows, along the road
  const TANK = { x: 91.4, y: 45.6, l: 3.0, r: 0.5, z: 0.95 }; // the propane tank on its two feet
  const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  const O = { z: 0, kind: 0, slope: 0 };
  function of(V) { // the farm of the valley V: its frame in the valley's own meters, each building with the ground under it, and the wood that a plane may hit
    if (V.farm) return V.farm; const Vy = FBF.valley, S = V.S, T = Vy.site(V), at = (s) => { const R = Vy.road(V, s); return [(R.x - V.ox) / S, (R.y - V.oy) / S]; }, a = at(T.s + FROM), b = at(T.s + FROM + END), l = Math.hypot(b[0] - a[0], b[1] - a[1]), ex = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], ey = [-T.h * ex[1], T.h * ex[0]];
    const F = V.farm = { o: a, ex: ex, ey: ey, h: T.h, solids: [], lines: null, trees: [], mid: null, r: 0, lo: [Infinity, Infinity], hi: [-Infinity, -Infinity] }; F.ground = (x, y) => { const p = to(F, x, y); Vy.land(V, V.ox + S * p[0], V.oy + S * p[1], O); return (O.z - V.base) / S; };
    for (const H of HOUSE) { const B = Object.assign({}, H, { p: to(F, H.x, H.y) }); if (H.k === 'bin') { B.L = B.D = 2 * H.r; } const c = H.t ? [0.5 * B.D, 0.5 * B.L] : [0.5 * B.L, 0.5 * B.D]; let z = Infinity; for (const [i, j] of [[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]]) z = Math.min(z, F.ground(H.x + i * c[0], H.y + j * c[1])); B.z0 = (H.z ? F.solids[0].z0 : z); B.half = [0.5 * B.L, 0.5 * B.D]; F.solids.push(B); // the floor lies level with the lowest corner of its ground, so the shop's back stands a little in the slope
      const p = B.p, r = Math.hypot(0.5 * B.L, 0.5 * B.D); for (let d = 0; d < 2; d++) { F.lo[d] = Math.min(F.lo[d], p[d] - r); F.hi[d] = Math.max(F.hi[d], p[d] + r); } }
    F.trees = TREES.map(([x, y, kind, H, bare]) => { const p = to(F, x, y); return { x: V.ox + S * p[0], y: V.oy + S * p[1], kind: kind, H: H * S, bare: bare }; }); const m = to(F, 110, 32); F.mid = [m[0], m[1]]; F.r = 125; F.lines = wood(F); return F;
  }
  const to = (F, x, y) => [F.o[0] + x * F.ex[0] + y * F.ey[0], F.o[1] + x * F.ex[1] + y * F.ey[1]], from = (F, xu, yu) => { const a = xu - F.o[0], b = yu - F.o[1]; return [a * F.ex[0] + b * F.ex[1], a * F.ey[0] + b * F.ey[1]]; }; // from the yard's own place to the valley's, and back
  function rise(B, a, b) { // how high the building B stands over its floor, a m along its ridge from its middle and b m across. -1: beside it
    if (B.k === 'bin') { const d = Math.hypot(a, b); return d < B.r ? B.eave + (B.ridge - B.eave) * (1 - d / B.r) : -1; } if (!(Math.abs(a) < B.half[0] && Math.abs(b) < B.half[1])) return -1; const q = Math.abs(b) / B.half[1];
    if (B.k === 'box') return B.eave; if (B.k === 'lean') return B.eave + (B.ridge - B.eave) * (0.5 + 0.5 * B.hi * b / B.half[1]); if (B.k === 'gambrel') return q > B.kx ? B.eave + (B.kz - B.eave) * (1 - q) / (1 - B.kx) : B.kz + (B.ridge - B.kz) * (1 - q / B.kx); return B.eave + (B.ridge - B.eave) * (1 - q);
  }
  function roof(V, xu, yu) { // the height of the highest roof over the valley's point (xu, yu), in the valley's own meters, or -Infinity where no building stands
    const F = of(V); if (xu < F.lo[0] || xu > F.hi[0] || yu < F.lo[1] || yu > F.hi[1]) return -Infinity; const q = from(F, xu, yu); let z = -Infinity; for (const B of F.solids) { const dx = q[0] - B.x, dy = q[1] - B.y, h = B.t ? rise(B, dy, dx) : rise(B, dx, dy); if (h >= 0) z = Math.max(z, B.z0 + h); } return z;
  }
  function raise(V, M, g) { // the buildings into the ground mesh M (proc/world.js's patch), over the ground's height g: each corner of the mesh under a roof takes its height by itself, so a wall is as steep as the mesh allows and stands within a cell of the one that shows
    const F = of(V), S = V.S, N = M.N, d = M.dg, N1 = N + 1, per = Math.round(1 / d); for (const B of F.solids) { const x = V.ox + S * B.p[0], y = V.oy + S * B.p[1], r = S * Math.hypot(B.half[0], B.half[1]), i0 = Math.max(0, Math.ceil((x - r - M.x0) / d)), i1 = Math.min(N, Math.floor((x + r - M.x0) / d)), j0 = Math.max(0, Math.ceil((y - r - M.y0) / d)), j1 = Math.min(N, Math.floor((y + r - M.y0) / d));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const xu = (M.x0 + i * d - V.ox) / S - B.p[0], yu = (M.y0 + j * d - V.oy) / S - B.p[1], u = xu * F.ex[0] + yu * F.ex[1], v = xu * F.ey[0] + yu * F.ey[1], h = B.t ? rise(B, v, u) : rise(B, u, v); if (h < 0) continue; const z = V.base + S * (B.z0 + h) - g, k = j * N1 + i; if (z > M.h[k]) M.h[k] = Math.fround(z); if (i % per === 0 && j % per === 0) M.kind[(j / per) * M.kn + i / per] = FBF.valley.KIND.house; } }
  }
  const graded = (d, y) => { const x = d - FROM; return smooth(62, 72, x) * (1 - smooth(208, 226, x)) * smooth(6, 12, y) * (1 - smooth(60, 68, y)); }; // d: m down the valley from the start, y: m from the road's middle: how flat the yard's ground is made (0 to 1): a yard is graded, and a field and the wild floor are not
  const FENCE = { post: 0.065, rail: 0.042 }; // m: the radii of a fence's posts and rails
  function wood(F) { // what stands in the yard as lines, 8 numbers each: from x, y, z with the radius, to x, y, z, and what it is (0 a post, 1 a rail, 2 a bale, 3 the tank, 4 the pole, 5 its arm, 6 a mailbox)
    const L = [], put = (x, y, z, r, X, Y, Z, k) => { const p = to(F, x, y), q = to(F, X, Y); L.push(p[0], p[1], F.ground(x, y) + z, r, q[0], q[1], F.ground(X, Y) + Z, k); };
    for (const [C, rails, H, gap] of FENCES) for (let c = 0; c + 1 < C.length; c++) { const [x0, y0] = C[c], [x1, y1] = C[c + 1], n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / gap)), at = (i) => [x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]; for (let i = 0; i <= n; i++) { const [x, y] = at(i); if (i < n || c + 2 === C.length) put(x, y, -0.3, FENCE.post, x, y, H + 0.12, 0); if (i < n) { const [X, Y] = at(i + 1); for (let k = 0; k < rails; k++) { const z = H * (rails > 3 ? (k + 0.8) / (rails - 0.2) : (k + 1) / rails) - 0.04; put(x, y, z, FENCE.rail, X, Y, z, 1); } } } }
    BALES.forEach(([x, y], i) => { const a = 0.5 + 1.7 * i, c = 0.62 * Math.cos(a), s = 0.62 * Math.sin(a); put(x - c, y - s, 0.75, 0.75, x + c, y + s, 0.75, 2); }); put(TANK.x - 0.5 * TANK.l + TANK.r, TANK.y, TANK.z, TANK.r, TANK.x + 0.5 * TANK.l - TANK.r, TANK.y, TANK.z, 3);
    put(LAMP.x, LAMP.y, -0.5, 0.13, LAMP.x, LAMP.y, LAMP.h, 4); put(LAMP.x, LAMP.y, LAMP.h - 0.35, 0.045, LAMP.x, LAMP.y + LAMP.arm, LAMP.h - 0.1, 5); put(111.4, 3.9, -0.3, 0.06, 111.4, 3.9, 1.05, 6); return new Float64Array(L);
  }
  function near(V, x0, y0, x1, y1, add) { // the lines of the yard (in the world) that may lie in the square from (x0, y0) to (x1, y1): add(ax, ay, az, r, bx, by, bz)
    const F = of(V), S = V.S, c = V.ox + S * F.mid[0], d = V.oy + S * F.mid[1], R = S * F.r; if (x1 < c - R || x0 > c + R || y1 < d - R || y0 > d + R) return; const L = F.lines; for (let i = 0; i < L.length; i += 8) { const r = S * L[i + 3], ax = V.ox + S * L[i], ay = V.oy + S * L[i + 1], bx = V.ox + S * L[i + 4], by = V.oy + S * L[i + 5]; if ((ax < x0 - r && bx < x0 - r) || (ax > x1 + r && bx > x1 + r) || (ay < y0 - r && by < y0 - r) || (ay > y1 + r && by > y1 + r)) continue; add(ax, ay, V.base + S * L[i + 2], r, bx, by, V.base + S * L[i + 6]); }
  }
  function keeps(V, x, y) { // may no wild tree stand at the world's point (x, y)? The yard, its field and a strip round them stay open
    const F = of(V), q = from(F, (x - V.ox) / V.S, (y - V.oy) / V.S); return q[0] > -21 && q[0] < 228 && q[1] > 3 && q[1] < (q[0] < 70 ? 66 : 64);
  }
  return { of: of, to: to, from: from, rise: rise, roof: roof, raise: raise, graded: graded, near: near, keeps: keeps, apart: apart, along: along, rounds: rounds, HOUSE: HOUSE, GRAVEL: GRAVEL, COURT: COURT, FENCES: FENCES, FROM: FROM, TREES: TREES, LAMP: LAMP, BALES: BALES, ROWS: ROWS, TANK: TANK, END: END };
})();
