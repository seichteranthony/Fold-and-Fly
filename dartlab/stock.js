// What the dart collects: the game's own pickups (proc/pickups.js), which hang in the woods. The magnet draws one in when the dart comes within 12 m of it, where the game's plane has 3 m. The parts stay for the next dart, and the plane in the tree is made of them.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.stock = (function () {
  'use strict';
  FBF.pickups.PICK.mag = 12; // m, the magnet's reach on this page: four times the game's. Tony, 2026-12-30: "Magenet mode on. Pickups are way hard for a tutorial how to fly by pulling wings part of the game." The number is Claude's
  function make(V, had) { const pk = FBF.pickups.make(); FBF.pickups.hand(pk); if (had) for (const k of ['sticks', 'paper', 'bands', 'blades']) pk[k] = Math.max(pk[k], had[k] || 0); /* had: the parts of the flight before, in the game (proc/paper.js) */ return { V: V, pk: pk, mag: new Map(), cells: [0, 0], p: [0, 0, 0], ver: 1 }; } // a first handful, as in the game: 20 sticks and 20 squares
  function add(S, c) { const V = S.V, k = FBF.pickups.kind(V, c), n = FBF.pickups.size(V, c), P = S.pk; if (!FBF.pickups.take(P, c)) return; if (k === 0) P.bands += n; else if (k === 1) P.sticks += n; else if (k === 2) P.paper += n; else P.blades += n; S.ver++; }
  function step(S, c, dt) { // dt s of the game with the dart at c
    const F = FBF.pickups, V = S.V, R = F.PICK.mag; F.cells(V, c[0], c[1], R, S.cells); for (let i = S.cells[0]; i <= S.cells[1]; i++) { if (S.mag.has(i) || F.taken(S.pk, i) || !F.at(V, i, S.p)) continue; if (Math.hypot(S.p[0] - c[0], S.p[1] - c[1], S.p[2] - c[2]) <= R) S.mag.set(i, { x: S.p[0], y: S.p[1], z: S.p[2], sp: 0 }); }
    for (const [i, m] of S.mag) if (dt > 0 && F.chase(m, c[0], c[1], c[2], dt)) { S.mag.delete(i); add(S, i); }
  }
  function seen(S, c, tell) { // each pickup within the game's reach of the dart: tell(its place, its kind, its count, how far)
    const F = FBF.pickups, V = S.V, R = F.PICK.reach; F.cells(V, c[0], c[1], R, S.cells); for (let i = S.cells[0]; i <= S.cells[1]; i++) { if (F.taken(S.pk, i) || !F.at(V, i, S.p)) continue; const m = S.mag.get(i), p = m ? [m.x, m.y, m.z] : S.p, d = Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]); if (d <= R) tell(p, F.kind(V, i), F.size(V, i), d); }
  }
  return { make: make, step: step, seen: seen };
})();
