// Build 203 (B, Tony's pick after build 202, 2026-12-18, 19:42): band pickups over the valley (spec 5.6 and 9.2). A pickup in each cell of 10 m along the valley's way, from 40 m past the
// start's station: up to 6 m to either side of the road's middle, 1 to 4 m over the ground there (Claude's numbers, of the valley's own m: the world's scale makes them larger; build 94's river
// had one a 10 m cell). The page takes one with a tap on its marker while it lies within 60 m of the plane (build 94's tap reach), or by the magnet (Tony, 20:10: "let's have a little magnet
// power on by default, coming near they will chase you accelerating"): a pickup within 3 m of the plane's middle chases it from rest at 8 m/s2, and the plane takes it when it arrives (Claude's
// numbers). The page logs a take as an input of kind 13 (x: its cell), so a replay takes the same; the chase itself is the page's picture. Tony, 19:56: "Band pickups arrive with full energy and
// 10% of total capacity per pickup. Pickup sizes may vary up to 10." So a pickup holds 1 to 10 bands (Claude's: as likely each). They join the plane's pool fully wound, and the pickup winds
// the pool by 10% of its capacity, up to full (proc/keeper.js's pool). A flight keeps the cells it took in a window of 256 cells (Wn.pk, which a snapshot's header holds): the cells before the
// window are gone, and a take past the window moves it on, so that the take stands 64 cells into it. Wn.pk also holds the pool: its bands and the engines that it is split between.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.pickups = (function () {
  'use strict';
  const PICK = { cell: 10, from: 40, side: 6, lo: 1, hi: 4, reach: 60, mag: 3, magAcc: 8, band: 0.1, most: 10, win: 256, back: 64, words: 12 }; // m, m, m, m, m (the valley's own); m, m, m/s2 (the plane's); the pool's share; bands; cells; the header's words
  const HZ = { z: 0, kind: 0, slope: 0 }, MEMO = new WeakMap();
  function at(V, c, out) { // the pickup in cell c (0 the first): its world point (m) into out, and true; false for no cell. Each valley keeps the points it made (up to 4096 cells)
    if (!(c >= 0)) return false;
    let m = MEMO.get(V); if (!m) { m = new Map(); MEMO.set(V, m); } const p = m.get(c); if (p) { out[0] = p[0]; out[1] = p[1]; out[2] = p[2]; return true; } if (m.size >= 4096) m.clear();
    const Vy = FBF.valley, S = V.S, r1 = Vy.hash2(c, 11, V.seed), r2 = Vy.hash2(c, 23, V.seed), r3 = Vy.hash2(c, 37, V.seed);
    const R = Vy.road(V, Vy.SITE.s + PICK.from + (c + r1) * PICK.cell), u = S * PICK.side * (2 * r2 - 1), x = R.x - u * Math.cos(R.th), y = R.y + u * Math.sin(R.th); // across the road, as the road's own u
    out[0] = x; out[1] = y; out[2] = Vy.height(V, x, y, HZ).z + S * (PICK.lo + (PICK.hi - PICK.lo) * r3); m.set(c, Float64Array.of(out[0], out[1], out[2])); return true;
  }
  function size(V, c) { return 1 + Math.min(PICK.most - 1, Math.floor(PICK.most * FBF.valley.hash2(c, 41, V.seed))); } // the bands that the pickup in cell c holds: 1 to 10
  function cellOf(s) { return Math.floor((s - FBF.valley.SITE.s - PICK.from) / PICK.cell); } // the cell at station s (m of the valley's own)
  function make() { return { base: 0, bits: new Uint32Array(PICK.win / 32), n: 0, bands: 0, eng: 1 }; } // a flight's takes (the window's first cell, its bits, the count), and its pool: the bands and the engines
  function clear(P) { P.base = 0; P.bits.fill(0); P.n = 0; } // a new cruise: every pickup in its place. The pool's bands stay (Tony, 2026-12-15: "Rubber bands are generally not lost")
  function reset(P) { clear(P); P.bands = 0; P.eng = 1; } // a fresh state: no bands yet (a cruise's start gives the start plane's)
  function taken(P, c) { if (c < P.base) return true; const k = c - P.base; return k < PICK.win && (P.bits[k >> 5] & (1 << (k & 31))) !== 0; }
  function take(P, c) { // the flight takes the pickup in cell c: true when it was there to take
    if (!(c >= P.base) || c !== Math.floor(c)) return false;
    if (c - P.base >= PICK.win) { const d = c - PICK.back - P.base, B = P.bits; // the window moves on: its cells before the new first are gone
      for (let k = 0; k < PICK.win; k++) { const j = k + d, on = j < PICK.win && (B[j >> 5] & (1 << (j & 31))) !== 0; if (on) B[k >> 5] |= 1 << (k & 31); else B[k >> 5] &= ~(1 << (k & 31)); }
      P.base = c - PICK.back; }
    const k = c - P.base; if (P.bits[k >> 5] & (1 << (k & 31))) return false;
    P.bits[k >> 5] |= 1 << (k & 31); P.n++; return true;
  }
  function save(P, u, o) { const m = P.bits.length; u[o] = P.base; for (let i = 0; i < m; i++) u[o + 1 + i] = P.bits[i]; u[o + 1 + m] = P.n; u[o + 2 + m] = P.bands; u[o + 3 + m] = P.eng; } // into a snapshot's header, PICK.words from word o
  function load(P, u, o) { const m = P.bits.length; P.base = u[o]; for (let i = 0; i < m; i++) P.bits[i] = u[o + 1 + i]; P.n = u[o + 1 + m]; P.bands = u[o + 2 + m]; P.eng = u[o + 3 + m]; }
  function gain(share, bands, k) { const s = (share * bands + k) / (bands + k); return s < 1 ? Math.min(1, s + PICK.band) : s; } // the pool's charge after a pickup of k bands: they join wound, and 10% of the capacity more, up to full
  function cells(V, x, y, R, out) { // the cells whose pickups may lie within R (m, the world's) of the world's point (x, y): out[0] the first, out[1] the last
    const s = FBF.valley.station(V, x, y), r = R / V.S; out[0] = Math.max(0, cellOf(s - r) - 1); out[1] = cellOf(s + r) + 1; return out;
  }
  function chase(o, tx, ty, tz, dt) { // the magnet: a chasing pickup o ({ x, y, z, sp }: its place and speed) in dt s of game time, toward (tx, ty, tz): it speeds up at magAcc, and true when it arrives
    o.sp += PICK.magAcc * dt; const dx = tx - o.x, dy = ty - o.y, dz = tz - o.z, d = Math.sqrt(dx * dx + dy * dy + dz * dz), m = o.sp * dt;
    if (m >= d) { o.x = tx; o.y = ty; o.z = tz; return true; }
    o.x += dx * m / d; o.y += dy * m / d; o.z += dz * m / d; return false;
  }
  return { PICK: PICK, at: at, size: size, cellOf: cellOf, make: make, clear: clear, reset: reset, taken: taken, take: take, save: save, load: load, gain: gain, cells: cells, chase: chase };
})();
