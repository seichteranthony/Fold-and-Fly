// The ink burst of a hard hit (spec 5.1; docs/Airship_Perf_Spec_v1_0.md names "the ink starburst"). Tony, 2026-12-29: "Draw the picture", and on the picture "Build it".
// A hit that breaks something on the plane leaves some fifteen pulls of the brush round its place, on the flat of what it hit. So the plane stays before them. They land, stand and dry off from their inner ends, by the game's clock, so a hit's slow motion holds them longer.
// It is a picture alone: it reads the steps' summaries (the slot's fastest contact, and the breaks of the plane's own), and nothing of the game reads it. Hits, breaks and torn parts keep their real shape (Tony, 14:28Z).
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.burst = (function () {
  'use strict';
  const NUM = { size: 0.28, least: 0.05, most: 1.1, gap: 0.03, land: 0.045, stand: 0.16, dry: 0.55, axle: 0.055, go: 0.5 }; // Claude's numbers. size: its radius (m) for each root of the hit's energy (J), so its area goes with the energy (0.42 in build 324; Tony, 2026-12-29, 20:13 UTC: "Make it smaller"); least and most: no burst under the one, and none past the other (m); gap: contacts nearer in time than this are one hit (s of the game); land, stand, dry: when it is at its full size, when it begins to dry, and when it is gone (s of the game); axle: a hit this near to a prop's axle (m, in the design) is a nose's, and its burst stands round the axle; go: how far it goes after the part that hit, at the most (shares of its radius)
  const MOST = 4, PULLS = 15, WORDS = 16, NONE = 0xFFFFFFFF; // the bursts at one time, the pulls of each (render/burst.wgsl's PULL), its numbers
  function make() { return { s: -2, br: -1, t: 0, hit: null, list: [], made: 0, f: new Float32Array(MOST * WORDS), n: 0, on: false }; }
  function clear(U) { U.s = -2; U.br = -1; U.hit = null; U.list.length = 0; U.n = 0; }
  function mass(Sm, ring, o, Sx, Wn) { const M = Object.create(Sm); M.last = null; FBF.slowmo.guess(M, ring, o, Sx, Wn); return M.last ? M.last.mass : 0; } // the plane's mass at the contact, as the slow motion's guess has it (proc/slowmo.js): a wing's tip weighs less there than the nose
  function middle(St, Sx, f, o, j, H) { // build 327 (Tony, 2026-12-29, 20:23 UTC: "Looks like it's maybe crooked center."): a nose touches with one of its corners, up to 5 cm from its middle. So a hit on a nose has its burst round the prop's axle, moved there along the flat of what it hit
    const P = St.pos; let a = -1, d = NUM.axle; for (const q of St.props) { const i = q[0]; if (Sx && !Sx.on[i]) continue; const l = Math.hypot(P[4 * i] - P[4 * j], P[4 * i + 1] - P[4 * j + 1], P[4 * i + 2] - P[4 * j + 2]); if (l < d) { d = l; a = i; } } H.p = a < 0 ? j : a; if (a < 0 || a === j) return;
    const x = f[o + 20], y = f[o + 21], z = f[o + 22], w = f[o + 23]; if (!(x * x + y * y + z * z + w * w > 0.5)) return; const v = [0, 1, 2].map((c) => P[4 * a + c] - P[4 * j + c]), t = [2 * (y * v[2] - z * v[1]), 2 * (z * v[0] - x * v[2]), 2 * (x * v[1] - y * v[0])], r = [v[0] + w * t[0] + y * t[2] - z * t[1], v[1] + w * t[1] + z * t[0] - x * t[2], v[2] + w * t[2] + x * t[1] - y * t[0]], n = H.n, k = (r[0] * n[0] + r[1] * n[1] + r[2] * n[2]) / (n[0] * n[0] + n[1] * n[1] + n[2] * n[2] || 1);
    for (let c = 0; c < 3; c++) H.at[c] += r[c] - k * n[c]; }
  function look(U, ring, Sm, Sx, Wn, t) { // the steps since the picture before, in order. t: the picture's clock (s of the game)
    if (ring.newest < U.s) clear(U); if (U.s === -2) { U.s = ring.newest; return 0; } const L = FBF.LAYOUT, F = L.flag; // the first look after a start: what was before it leaves none
    for (let s = Math.max(U.s + 1, ring.newest - L.ring + 2, 0); s <= ring.newest; s++) { if (!FBF.ring.has(ring, s)) continue; const o = FBF.ring.at(ring, s), f = ring.f, u = ring.u, br = u[o + 13] >>> 8, broke = U.br >= 0 && br > U.br, j = u[o + 25], va = f[o + 26]; U.br = br; U.t += f[o + 12];
      let H = U.hit; if (H && (U.t - H.t > NUM.gap || (H.b && U.t - H.s > NUM.stand))) H = U.hit = null; // a long scrape is one hit after the other
      if (j !== NONE && va > FBF.PHYS.course.stopSpeed && !(u[o + 14] & F.hold)) { if (!H) H = U.hit = { t: 0, s: 0, E: 0, j: -1, p: 0, m: 0, at: [0, 0, 0], n: [0, 0, 1], b: null }; H.t = U.t; if (H.j !== j) { H.j = j; H.m = mass(Sm, ring, o, Sx, Wn); } const E = 0.5 * H.m * va * va;
        if (E > H.E) { H.E = E; if (!H.b) { let q = 0; for (let i = 0; i < 3; i++) { H.at[i] = f[o + 28 + i]; H.n[i] = f[o + 32 + i]; q += H.n[i] * (f[o + 1 + i] - H.at[i]); } if (q < 0) for (let i = 0; i < 3; i++) H.n[i] = -H.n[i]; middle(Sm.St, Sx, f, o, j, H); } } } // its strongest contact so far: its place, and the way out of what it hit, toward the plane
      if (broke && H) { const r = Math.min(NUM.most, NUM.size * Math.sqrt(H.E)); if (H.b) H.b.r = Math.max(H.b.r, r); else if (r >= NUM.least) { H.b = { p: H.p, at: H.at.slice(), n: H.n.slice(), r: r, t: t, seed: ++U.made }; H.s = U.t; U.list.push(H.b); if (U.list.length > MOST) U.list.shift(); } } }
    U.s = ring.newest; while (U.list.length && t - U.list[0].t > NUM.dry) U.list.shift(); return U.list.length;
  }
  function fill(U, t) { // the numbers of the bursts that show (burst.wgsl's Burst): place and radius, the way out and how far it is grown, one way along its flat and how far it is dry
    const f = U.f; U.n = U.list.length; U.list.forEach((b, i) => { const a = Math.max(0, t - b.t), n = b.n, l = Math.hypot(n[0], n[1], n[2]) || 1, z = [n[0] / l, n[1] / l, n[2] / l], up = Math.abs(z[2]) < 0.8 ? [0, 0, 1] : [0, 1, 0], x = [up[1] * z[2] - up[2] * z[1], up[2] * z[0] - up[0] * z[2], up[0] * z[1] - up[1] * z[0]], q = Math.hypot(x[0], x[1], x[2]), g = Math.min(1, (a + 0.4 * NUM.land) / (1.4 * NUM.land)), o = i * WORDS;
      for (let c = 0; c < 3; c++) { f[o + c] = b.at[c]; f[o + 4 + c] = z[c]; f[o + 8 + c] = x[c] / q; } f[o + 3] = b.r; f[o + 7] = 2 * (b.seed % 97) + 1 - (1 - g) * (1 - g); f[o + 11] = Math.min(1, Math.max(0, (a - NUM.stand) / (NUM.dry - NUM.stand))); f[o + 12] = b.p; f[o + 13] = NUM.go * b.r; }); return U.n; // the second w: twice its seed, and how far it is grown (0 to 1)
  }
  async function create(dev, mod, fmt) { // its pipeline and its numbers, for one brush
    const U = make(); U.u = dev.createBuffer({ size: 4 * MOST * WORDS, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
    U.pipe = await dev.createRenderPipelineAsync({ layout: 'auto', vertex: { module: mod, entryPoint: 'vsBu' }, fragment: { module: mod, entryPoint: 'fsBu', targets: [{ format: fmt, blend: { color: { srcFactor: 'src-alpha', dstFactor: 'one-minus-src-alpha' }, alpha: { srcFactor: 'zero', dstFactor: 'one' } } }] }, primitive: { topology: 'triangle-strip' }, depthStencil: { format: 'depth24plus', depthWriteEnabled: false, depthCompare: 'less' } }); return U; }
  const binds = (U) => [[78, U.u]];
  function draw(U, X, p, t) { // on the land and the woods, in the brush's own pass, before the plane's strokes (render/brush.js's mark). Back: whether one shows
    if (!U.list.length) return false; fill(U, t); X.R.dev.queue.writeBuffer(U.u, 0, U.f); p.setPipeline(U.pipe); p.setBindGroup(0, X.g.burst); p.draw(4, U.n * PULLS); return true; }
  const drop = (U) => U.u.destroy();
  return { NUM: NUM, MOST: MOST, PULLS: PULLS, make: make, clear: clear, look: look, fill: fill, create: create, binds: binds, draw: draw, drop: drop };
})();
