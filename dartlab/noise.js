// What the dart's phase sounds like in the game. Tony, 2026-12-31, 16:07 UTC: "The dart phase has no sound. Use the existing stuff." So it is the game's own sound: its generator, its sliders and its music (proc/hear.js, proc/sound.js, proc/music.js).
// The game's loop rests while this page runs in its frame, so this page tells the game's sound what happens here, once a picture (tick). By itself, with no game round it, the page has its owl, its wind and its matches alone (hoot.js).
// - The dart: the wind and the paper's rustle go by its speed as the screen shows it, a hit thumps at the pitch of its 5 g, each new crease is a click of paper, and it rustles as it slides over the ground.
// - The scene at the tree: the grass brushes past, the gear and the props crack as they let go and knock as they land, and the plane's fall and its breaks come from the game's own step, as in a crash of the game.
// - The stream is as near as the eye is to its water.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.noise = (function () {
  'use strict';
  const N = { rest: 0.35, soft: 0.6, hard: 6, slide: 26, grass: 9, far: 4 }; // Claude's numbers. rest: m/s, slower than this the dart makes no wind. soft, hard: m/s that a hit takes from the dart, for its faintest thump and its loudest. slide, grass: rustles for each meter on the ground, and brushes of the grass a second on her way. far: m from which on a knock gets fainter
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), D = Math.random;
  function make(to) { return { to: to, u: [0, 0, 0], fresh: true, crease: 0, touch: 0, gen: -1, k: -1, idle: 0, look: 0, water: 99, bits: new WeakMap(), slip: false }; } // to: the game's sound
  function tick(T, Z, real) { // a picture of the page, real s after the last one (0: the play stands still)
    const F = FBF, G = Z.G, S = G.S, Q = Z.Q, C = G.clock, A = Z.act, to = T.to, live = Q.live, e = Z.cam ? Z.cam.eye : null; if (!e) return; if (T.look-- <= 0) { T.look = 12; T.water = F.valley.water(Z.V, e[0], e[1], e[2]); }
    if (live && Q.gen !== T.gen) { T.gen = Q.gen; T.k = 0; to.reset(0); } // the plane slips off the tree: a new flight for the sound
    const flies = G.mode === 'lift' || G.mode === 'fly', dt = real * C.s, u = S.u; let V = 0, load = 0;
    if (flies && real > 0) {
      const v = Math.hypot(u[0], u[1], u[2]), take = T.fresh ? 0 : Math.hypot(u[0] - T.u[0], u[1] - T.u[1], u[2] - T.u[2] + 9.81 * dt), hit = !T.fresh && S.touch > T.touch, more = T.fresh ? 0 : S.creased - T.crease; V = v < N.rest ? 0 : v * F.dart.P.pace; load = dt > 0 ? Math.min(3, take / dt / 30) : 0;
      if (hit) { if (take > N.soft) to.hit('thump', 0.75 * Math.sqrt(cl(take / N.hard, 0, 1)), 0); if (v > N.rest && D() < N.slide * v * dt) to.hit('flap', 0.25 + 0.3 * D(), 0.6 * D() - 0.3); }
      for (let i = 0, n = Math.min(10, more); i < n; i++) { const d = D(); to.hit(d > 0.6 ? 'land' : 'flap', 0.45 + 0.55 * d * d, 0.8 * D() - 0.4); }
    }
    T.fresh = !flies; for (let i = 0; i < 3; i++) T.u[i] = u[i]; T.touch = S.touch; T.crease = S.creased;
    if (A && real > 0) {
      if (A.stage === 'walk' && D() < N.grass * real) to.hit('turn', 0.10 + 0.14 * D(), 1.4 * D() - 0.7);
      for (const b of Q.bits) { const w = T.bits.get(b), v = b.v ? Math.hypot(b.v[0], b.v[1], b.v[2]) : 0, d = b.x ? Math.max(1, Math.hypot(b.x[0] - e[0], b.x[1] - e[1], b.x[2] - e[2]) / N.far) : 1, at = b.x || Q.pos, now = { free: !!b.free, down: b.down || 0, home: !!b.home, v: v }; T.bits.set(b, now); if (!w) continue; if (now.free && !w.free) to.hit('glue', 0.7 / d, at); if (now.down > 0 && w.down === 0) to.hit('tap', 0.8 * cl(w.v / 3, 0.25, 1) / d, at); if (now.home && !w.home) to.hit('tap', 0.3 / d, at); } // it lets go, it lands, and it is in its place again
      if (A.slipped && !T.slip) to.hit('snap', 0.8, Q.pos); T.slip = A.slipped;
    }
    let s = C.s, low = F.dart.P.slow, top = F.dart.P.pace, mass = S.mass; let told = live; if (live) { T.idle = T.k < Q.ring.newest ? 0 : T.idle + real; if (T.idle > 0.2) told = false; /* the steps rest while the plane lies there, and the stream runs on */ for (; T.k < Q.ring.newest; T.k++) to.look(Q.ring, T.k + 1, Q.Sx); s = F.clock.scale(Q.C); top = Q.C.top; low = Math.min(Q.C.bottom, top); V = Q.still ? 0 : (Q.speed || 0) * top; mass = 0; }
    to.dart({ dt: told ? 0 : real * s, s: s, low: low, top: top, V: V, load: load, mass: mass, water: T.water, eye: e });
  }
  return { N: N, make: make, tick: tick };
})();
