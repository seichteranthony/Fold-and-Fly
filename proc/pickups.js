// Build 203 (B, Tony's pick after build 202, 2026-12-18, 19:42): band pickups over the valley (spec 5.6 and 9.2). A pickup in each cell of 10 m along the valley's way, from 40 m past the
// start's station: up to 6 m to either side of the road's middle, 1 to 4 m over the ground there (Claude's numbers, of the valley's own m: the world's scale makes them larger; build 94's river
// had one a 10 m cell). The page takes one with a tap on its marker while it lies within 60 m of the plane (build 94's tap reach), or by the magnet (Tony, 20:10: "let's have a little magnet
// power on by default, coming near they will chase you accelerating"): a pickup within 3 m of the plane's middle chases it from rest at 8 m/s2, and the plane takes it when it arrives (Claude's
// numbers). The page logs a take as an input of kind 13 (x: its cell), so a replay takes the same; the chase itself is the page's picture. Tony, 19:56: "Band pickups arrive with full energy and
// 10% of total capacity per pickup. Pickup sizes may vary up to 10." So a pickup holds 1 to 10 bands (Claude's: as likely each). They join the plane's pool fully wound, and the pickup winds
// the pool by 10% of its capacity, up to full (proc/keeper.js's pool). A flight keeps the cells it took in a window of 256 cells (Wn.pk, which a snapshot's header holds): the cells before the
// window are gone, and a take past the window moves it on, so that the take stands 64 cells into it. Wn.pk also holds the pool: its bands and the engines that it is split between.
// Build 204 (Tony, 2026-12-22, 08:22: "she waits till the parts are in inventory to put it up smoothly"): the pickups are of three kinds, bands, matchsticks and paper squares, with his icons and sizes
// (2026-12-18, 19:56: "Pickup sizes may vary up to 10. Stick pickups go up to 50. Paper pickups go up to 75.", and 20:10: "2,2 rubber bands 3,1 matchsticks 4,3 paper squares"). Each group of five
// cells (50 m) holds one band pickup, one of paper and three of sticks, their places in the group from the seed (Claude's shares: a band is worth 6.5 of build 203's, so one band pickup in five
// cells brings the same flight, and an engine takes about three sticks for each square). Sticks and paper come in fives (Claude's). They go into the inventory (Wn.pk's sticks and paper: the parts
// that the player owns and that are not on the plane, with the spider's load among them), and each part that she builds takes one out (spend: proc/keeper.js). A flight starts with a handful of
// each at least (Tony, 2026-12-15: "They start with a handful of sticks and paper"): one load of hers
// Build 216 (Tony, 2026-12-24, 00:37: "Each engine gets a blade count with its charge.", and 2026-12-18, 19:56: "Prop pickups go up to 16, one full prop."): prop blades, 2 to 16 in pairs, one pickup in each 50 m. The cells are 8.3 m long now, six in 50 m, so the other kinds stand as
// close as before. The blades go into the player's own count (Wn.pk's blades), and the keeper puts them onto the engines (proc/keeper.js's fit). Home, Restart and a lost engine keep them, as they keep the bands
// Build 225 (Tony, 2026-12-24, 17:55, on the bands that the second engine needs since build 224: "A. But be generous at first with the drips."): while the player's count is one engine, the pickups that come into view are the big ones, in the mix of what is still missing for the second engine (gift). The page
// decides each one when it first shows, so no number changes on the screen, and it counts on half of those that hang ahead. Once the second engine's bands and parts are on board or hang ahead, the pickups are the valley's own again. The take's input holds what the pickup held, so a replay takes the same
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.pickups = (function () {
  'use strict';
  const PICK = { cell: 25 / 3, from: 40, side: 6, lo: 1, hi: 4, step: 2, reach: 60, mag: 3, magAcc: 8, band: 0.1, win: 256, back: 64, words: 16, group: 6, most: [10, 50, 75, 16], by: [1, 5, 5, 2], hand: [20, 20] }; // m, m, m, m, m, m (the valley's own; step: so far the ground may lie over or under the road's height); m, m, m/s2 (the plane's); the pool's share; cells; the header's words; build 204: the cells of a group, the most that a pickup of each kind holds and the step of its counts (bands, sticks, paper), and the handful of sticks and paper that a flight starts with
  const HZ = { z: 0, kind: 0, slope: 0 }, MEMO = new WeakMap();
  function at(V, c, out) { // the pickup in cell c (0 the first): its world point (m) into out, and true; false for no cell. Each valley keeps the points it made (up to 4096 cells)
    if (!(c >= 0)) return false;
    let m = MEMO.get(V); if (!m) { m = new Map(); MEMO.set(V, m); } const p = m.get(c); if (p) { out[0] = p[0]; out[1] = p[1]; out[2] = p[2]; return true; } if (m.size >= 4096) m.clear();
    const Vy = FBF.valley, S = V.S, r1 = Vy.hash2(c, 11, V.seed), r2 = Vy.hash2(c, 23, V.seed), r3 = Vy.hash2(c, 37, V.seed);
    const s = Vy.SITE.s + PICK.from + (c + r1) * PICK.cell, R = Vy.road(V, s), tn = FBF.road.inside(V, s); let u = S * PICK.side * (2 * r2 - 1), x, y, g; // across the road, as the road's own u
    const put = (q) => { u *= q; x = R.x - u * Math.cos(R.th); y = R.y + u * Math.sin(R.th); g = tn ? R.z : Vy.height(V, x, y, HZ).z; }; put(tn ? 0.35 : 1); if (!tn && Math.abs(g - R.z) > PICK.step * S) put(0.3); // build 381: in a tunnel it hangs in the bore, and where the road runs along a cliff it hangs over the road
    out[0] = x; out[1] = y; out[2] = g + S * (PICK.lo + (PICK.hi - PICK.lo) * r3); const w = !tn && V.hang ? V.hang(c, S * (Vy.SITE.s + PICK.from + c * PICK.cell), S * PICK.cell, out) : 1; if (w === 1) m.set(c, Float64Array.of(out[0], out[1], out[2])); return w > 0; // V.hang: the woods of a valley that has them (forestlab/woods.js) put most of the pickups in their trees (spec 5.6). 0: those trees do not stand yet, so nothing shows. 2: no woods are laid there now, so it hangs over the road until they are
  }
  function kind(V, c) { // build 204: what the pickup in cell c holds: 0 bands, 1 sticks, 2 paper, 3 prop blades (build 216). In each group of six cells (50 m) one holds bands, another paper, another blades, and the other three sticks
    const n = PICK.group, g = Math.floor(c / n), Vy = FBF.valley, draw = (k, m) => Math.min(m - 1, Math.floor(m * Vy.hash2(g, k, V.seed))), i = c - g * n, a = draw(53, n); if (i === a) return 0; let b = draw(59, n - 1); if (b >= a) b++; if (i === b) return 2;
    let d = draw(61, n - 2); for (const x of a < b ? [a, b] : [b, a]) if (d >= x) d++; return i === d ? 3 : 1;
  }
  function size(V, c) { const k = kind(V, c), by = PICK.by[k], n = Math.round(PICK.most[k] / by); return by * (1 + Math.min(n - 1, Math.floor(n * FBF.valley.hash2(c, 41, V.seed)))); } // how many it holds: 1 to 10 bands, 5 to 50 sticks, 5 to 75 squares, each count as likely
  const GN = new Float64Array(3), GIFT = { ask: [2, 0, 1], share: 0.5 }; // build 225: the place of each kind (bands, sticks, paper) in the spider's S.ask, and the share of the pickups ahead that the page counts on (Claude's number)
  function gift(V, c, ask, hang) { // build 225: what the pickup in cell c holds while ask (the sticks, the squares and the bands: proc/spider.js's S.ask) is missing and hang (of the same three) hangs ahead already: 100 times its kind and its count, or 0: as the valley has it. The kinds come in the mix of the pickups that are missing of each, by the cell's own draw, and the count is from the upper half of its kind's sizes
    let all = 0; for (let k = 0; k < 3; k++) all += GN[k] = Math.max(0, ask[GIFT.ask[k]] - GIFT.share * hang[GIFT.ask[k]]) / (0.75 * PICK.most[k]); if (!(all > 0)) return 0;
    let d = all * FBF.valley.hash2(c, 67, V.seed), best = 0; while (best < 2 && (d >= GN[best] || GN[best] === 0)) { d -= GN[best]; best++; } while (GN[best] === 0) best--;
    const by = PICK.by[best], n = Math.round(PICK.most[best] / by); return 100 * best + by * (n - Math.floor(0.5 * n * FBF.valley.hash2(c, 41, V.seed)));
  }
  const kindOf = (V, c, g) => (g > 0 ? Math.floor(g / 100) : kind(V, c)), sizeOf = (V, c, g) => (g > 0 ? g % 100 : size(V, c)); // the pickup in cell c with its gift g (0: none)
  function cellOf(s) { return Math.floor((s - FBF.valley.SITE.s - PICK.from) / PICK.cell); } // the cell at station s (m of the valley's own)
  function make() { return FBF.loot.make({ base: 0, bits: new Uint32Array(PICK.win / 32), n: 0, bands: 0, eng: 1, sticks: 0, paper: 0, form: 0, blades: 0, rank: 1, grew: false, guns: new Uint8Array(FBF.weigh.ALL) }); } // a flight's takes (the window's first cell, its bits, the count), its pool (the bands and the engines), and (build 204) its inventory: the sticks and the squares that are not on the plane, and (build 205) the form that the spider works toward (proc/spider.js). rank (build 219): the engines that the player wants. grew (build 367): was that ever more than one
  function clear(P) { P.base = 0; P.bits.fill(0); P.n = 0; } // a new cruise: every pickup in its place. The pool's bands stay (Tony, 2026-12-15: "Rubber bands are generally not lost"), and so does the inventory (build 204)
  function reset(P) { clear(P); P.bands = 0; P.eng = 1; P.sticks = 0; P.paper = 0; P.form = 0; P.blades = 0; P.rank = 1; P.grew = false; P.guns.fill(0); FBF.loot.reset(P); } // a fresh state: no bands yet (a cruise's start gives the start plane's), and no parts
  function hand(P) { P.sticks = Math.max(P.sticks, PICK.hand[0]); P.paper = Math.max(P.paper, PICK.hand[1]); } // build 204: a cruise's start: a handful of sticks and paper at least
  function taken(P, c) { if (c < P.base) return true; const k = c - P.base; return k < PICK.win && (P.bits[k >> 5] & (1 << (k & 31))) !== 0; }
  function take(P, c) { // the flight takes the pickup in cell c: true when it was there to take
    if (!(c >= P.base) || c !== Math.floor(c)) return false;
    if (c - P.base >= PICK.win) { const d = c - PICK.back - P.base, B = P.bits; // the window moves on: its cells before the new first are gone
      for (let k = 0; k < PICK.win; k++) { const j = k + d, on = j < PICK.win && (B[j >> 5] & (1 << (j & 31))) !== 0; if (on) B[k >> 5] |= 1 << (k & 31); else B[k >> 5] &= ~(1 << (k & 31)); }
      P.base = c - PICK.back; }
    const k = c - P.base; if (P.bits[k >> 5] & (1 << (k & 31))) return false;
    P.bits[k >> 5] |= 1 << (k & 31); P.n++; return true;
  }
  function save(P, u, o) { const m = P.bits.length; u[o] = P.base; for (let i = 0; i < m; i++) u[o + 1 + i] = P.bits[i]; u[o + 1 + m] = P.n; u[o + 2 + m] = P.bands; u[o + 3 + m] = P.eng; u[o + 4 + m] = P.sticks; u[o + 5 + m] = P.paper; u[o + 6 + m] = P.form + 256 * P.rank + (P.grew ? 65536 : 0); u[o + 7 + m] = P.blades; } // into a snapshot's header, PICK.words from word o
  function load(P, u, o) { const m = P.bits.length; P.base = u[o]; for (let i = 0; i < m; i++) P.bits[i] = u[o + 1 + i]; P.n = u[o + 1 + m]; P.bands = u[o + 2 + m]; P.eng = u[o + 3 + m]; P.sticks = u[o + 4 + m]; P.paper = u[o + 5 + m]; const f = u[o + 6 + m] & 255, own = FBF.grow.FORMS; P.form = f < own ? f : Math.min(own - 1, 2 * Math.floor((f - own) / 6)); P.rank = ((u[o + 6 + m] >> 8) & 255) || FBF.grow.engines(P.form); P.grew = P.rank > 1 || ((u[o + 6 + m] >> 16) & 1) === 1; P.blades = u[o + 7 + m]; } // (build 219: the rank shares the form's word. A flight that build 218 saved has none there: the engines of its form. Build 295: a flight that builds 223 to 294 saved with a long wing, six forms for each count of engines past the plane's own, comes back in its rank's own form)
  function spend(P, c) { // build 204: a step's part, from the step's controls (proc/inputs.js): the part that the spider builds takes a stick or a square out of the inventory (c[35]: 1 a stick, 2 a square, 3 a square in the place of a stick across, which comes back (build 221), 4 a stick across in the place of paper, which comes back (build 222), 0 free), and a whole part that she takes off the plane goes back in (c[36])
    if (c[15] > 0) { if (c[35] === 1) P.sticks = Math.max(0, P.sticks - 1); else if (c[35] === 2 || c[35] === 3 || c[35] === 5) { const v = c[141]; if (v > 0) P.fe[v] = Math.max(0, P.fe[v] - FBF.loot.SQUARE); else P.paper = Math.max(0, P.paper - 1); if (c[35] === 3) P.sticks++; else if (c[35] === 5) P.paper++; } else if (c[35] === 4) { P.sticks = Math.max(0, P.sticks - 1); if (c[141] > 0) P.fe[c[141]] += FBF.loot.SQUARE; else P.paper++; } }
    if (c[16] > 0) { if (c[36] === 1) P.sticks++; else if (c[36] === 2) { if (c[152] > 0) P.fe[c[152]] += FBF.loot.SQUARE; else P.paper++; } } // (build 262: a square of feathers takes three of its kind (c[141]) in place of a paper, and gives them back (c[152]); c[35] 5: it takes the place of a paper square, which comes back)
  }
  function gain(share, bands, k) { const s = (share * bands + k) / (bands + k); return s < 1 ? Math.min(1, s + PICK.band) : s; } // the pool's charge after a pickup of k bands: they join wound, and 10% of the capacity more, up to full
  function cells(V, x, y, R, out) { // the cells whose pickups may lie within R (m, the world's) of the world's point (x, y): out[0] the first, out[1] the last
    const s = FBF.valley.station(V, x, y), r = R / V.S, e = V.hang ? 3 : 1; out[0] = Math.max(0, cellOf(s - r) - e); out[1] = cellOf(s + r) + e; return out; // (a pickup in a tree may hang in the piece of the way before or after its own)
  }
  function chase(o, tx, ty, tz, dt) { // the magnet: a chasing pickup o ({ x, y, z, sp }: its place and speed) in dt s of game time, toward (tx, ty, tz): it speeds up at magAcc, and true when it arrives
    o.sp += PICK.magAcc * dt; const dx = tx - o.x, dy = ty - o.y, dz = tz - o.z, d = Math.sqrt(dx * dx + dy * dy + dz * dz), m = o.sp * dt;
    if (m >= d) { o.x = tx; o.y = ty; o.z = tz; return true; }
    o.x += dx * m / d; o.y += dy * m / d; o.z += dz * m / d; return false;
  }
  return { PICK: PICK, at: at, kind: kind, size: size, gift: gift, kindOf: kindOf, sizeOf: sizeOf, GIFT: GIFT, hand: hand, spend: spend, cellOf: cellOf, make: make, clear: clear, reset: reset, taken: taken, take: take, save: save, load: load, gain: gain, cells: cells, chase: chase };
})();
