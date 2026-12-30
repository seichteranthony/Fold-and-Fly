// The glue board (spec 13.5): a passive card. Its row in the rules: "sticky trap on a wing tip". Tony, 2026-12-30, 05:02: "Yes, draw it", and 06:00, on its drawing: "Yes, build it / Yes bit it's flapping pulls us up instead of down."
// - A cardboard tray of sticky glue on a wing tip, a place of its own on each side (t0 the left one, t1 the right one). It works by itself: no tap, no fuel.
// - The first starling of a swarm whose turn is on that wing lands on the board and sticks (proc/birds.js's sticks). It gets no bite. Its cry sends the others of that side away for the rest of the visit, as real starlings flee from one that cries. The board holds one bird at a time.
// - It beats its wings to get off, and that lifts the wing: PHYS.guns.glue.lifts of the plane's weight, straight up at the tip. After some PHYS.guns.glue.holds s the spider has cut it loose, and it leaves for good. A shot frees the board sooner.
// - The other birds are too strong for the glue.
// - The place moves with the wing (follow): the outermost stick along the chord that stands, so a wing that grows carries its board out to its new tip. When the tip breaks off, the board goes with it. So the board has no weight in the step yet: a step's places are joints that never change (proc/weigh.js).
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.glueboard = (function () {
  'use strict';
  const IDS = ['t0', 't1'], IN = 0.058, HALF = [46, 74], NEXT = 0.001; // IN: how far inside the tip its middle lies (m); HALF: half of its width and of its length (mm); NEXT: a tip that stands this much farther out is a new one (m) [Claude's numbers]
  const spots = () => IDS.map((at) => ({ p: 99, k: -1, a: 0, b: 0, at: at, tip: true, side: at === 't0' ? -1 : 1, g: null })); // the two places, as proc/gunner.js's spots have them. p: past the places that a step can weigh
  const make = (St) => ({ St: St, list: [], sticks: null, key: '' }); // list: the boards that stand: { at, s (the spot), side, g (its numbers in PHYS.guns), b (the bird on it, or null), stands, part (the stick under it), p (its middle on the wing, in the design, m), bite (where a beak goes) }.
  function along(St) { // the wing's sticks along the chord, the outermost first
    const P = St.pos, L = []; for (let k = 0; k < St.nS; k++) { const a = St.lnk[4 * k], b = St.lnk[4 * k + 1]; if (St.part[k] === 'wing' && St.wingJ[a] && St.wingJ[b] && Math.abs(P[4 * a] - P[4 * b]) < 0.004 && Math.abs(P[4 * a + 1] - P[4 * b + 1]) > 0.02 && Math.abs(P[4 * a]) > 0.1) L.push({ k: k, a: a, b: b, x: 0.5 * (P[4 * a] + P[4 * b]), y: 0.5 * (P[4 * a + 1] + P[4 * b + 1]), z: 0.5 * (P[4 * a + 2] + P[4 * b + 2]) }); }
    return L.sort((p, q) => Math.abs(q.x) - Math.abs(p.x)); }
  function follow(U, places, ok) { // each place goes to the wing's tip as it stands. ok(k): the stick k stands whole and belongs to the plane that the player wants. A place's moves: its stick is one that the spider takes down for another size of the plane, so the board goes to the next one
    if (!U.sticks) U.sticks = along(U.St); for (const q of places) { if (!q.tip) continue; const out = U.sticks.find((e) => e.x * q.side > 0 && ok(e.k)), mine = q.k >= 0 && ok(q.k), here = q.k >= 0 ? U.sticks.find((e) => e.k === q.k) : null; if (!out) { if (!q.g) q.k = -1; continue; }
      if (q.g && q.k >= 0 && !mine && !q.moves) continue; /* a board whose stick broke does not jump: it goes with the tip (proc/cardgame.js) */ if (mine && here && Math.abs(out.x) - Math.abs(here.x) < NEXT) continue;
      const row = U.sticks.filter((e) => Math.abs(e.x - out.x) < NEXT && ok(e.k)), top = Math.max(...row.map((e) => e.z)), ys = row.map((e) => e.y), mid = 0.5 * (Math.min(...ys) + Math.max(...ys)), best = row.filter((e) => e.z > top - 0.012).sort((a, b) => Math.abs(a.y - mid) - Math.abs(b.y - mid))[0]; q.k = best.k; q.a = best.a; q.b = best.b; q.x = best.x; q.y = mid; q.z = top; } }
  function tick(U, places, stands) { // a drawn frame. places: proc/gunner.js's spots; stands(q): the spot q is whole
    const now = []; for (const s of places) { if (!s.tip || !s.g || !s.g.SL.lifts || s.k < 0 || !stands(s)) continue; let q = U.list.find((o) => o.s === s && o.g === s.g.SL); if (!q) q = { at: s.at, s: s, side: s.side, g: s.g.SL, b: null, stands: true, part: -1, p: [0, 0, 0], bite: [0, 0, 0] }; q.part = s.k; q.p[0] = s.x - s.side * IN; q.p[1] = s.y; q.p[2] = s.z + 0.001; for (let c = 0; c < 3; c++) q.bite[c] = q.p[c] + (c === 2 ? 0.012 : 0); if (q.b && (q.b.gone || !q.b.glued)) q.b = null; now.push(q); }
    for (const q of U.list) if (!now.includes(q)) { q.stands = false; q.b = null; } U.list = now; }
  const free = (U, side) => U.list.find((q) => q.side === side && !q.b) || null; // the board that waits on that side, or null
  // ---- the picture, in mm about its middle (x to the right, y ahead, z up)
  const { S, dab } = FBF.crewlook.pen, C = FBF.crewlook.C, SHINE = [1, 0.97, 0.84], FEET = [[-14, 6], [14, -4]];
  C.tray = [[0.80, 0.64, 0.44], 0.85, [0.56, 0.40, 0.24], 0.35, [0.84, 0.69, 0.49], 0.2]; C.glue = [[0.95, 0.72, 0.20], 1.4, [0.78, 0.50, 0.08], 0.10, [0.98, 0.84, 0.38], 0.35];
  FBF.crewlook.WHO.glueboard = function (q) { // q.pull: 0, or how high the glue's strings go with the feet of a bird (mm)
    const [X, Y] = HALF; for (let x = -X; x <= X + 0.1; x += 7.6) S(x, -Y, 1.2, 4.2, x, Y, 1.2, 4.2, C.tray, 0); for (const s of [-1, 1]) { S(s * X, -Y, 4, 3.4, s * X, Y, 4, 3.4, C.tray, 1.2); S(-X, s * Y, 4, 3.4, X, s * Y, 4, 3.4, C.tray, 1.2); }
    for (let i = 0; i < 9; i++) { const y = -Y + 14 + 14.6 * i, a = i % 2 ? 1 : -1; S(-a * (X - 12), y, 6.4, 5.6, a * (X - 12), y + 5, 6.4, 5.6, C.glue, 0.8); if (i < 8) S(a * (X - 12), y + 5, 6.4, 5.6, a * (X - 12), y + 14.6, 6.4, 5.6, C.glue, 0.8); dab(-a * 16, y + 1, 12.2, 1.4, -a * 2, y + 3, 12.2, 0.9, SHINE, 0.02); }
    if (q.pull) for (const [x, y] of FEET) for (let k = 0; k < 5; k++) { const a = 1.26 * k + x; S(x + 15 * Math.cos(a), y + 15 * Math.sin(a), 8, 1.7, x + 3 * Math.cos(a), y + 3 * Math.sin(a), q.pull, 0.9, C.glue, 0.5); } };
  const O = [0, 0, 0], E9 = [0, 0, 0], AHEAD = [0, 1, 0], UP = [0, 0, 1], Q = { pull: 0 };
  function strokes(U, W, look) { // after the crew's, into the same strokes (W: proc/crew.js)
    const P = U.St.pos, eye = W.eye; for (const q of U.list) { const j = q.s.a, J = 4 * j; for (let c = 0; c < 3; c++) { O[c] = q.p[c] - P[J + c]; E9[c] = eye[c] - P[J + c]; } Q.pull = q.b ? 28 + 6 * Math.sin(q.b.ph) : 0; FBF.crewlook.draw('glueboard', look, W, FBF.crew.put, j, O, AHEAD, UP, 1, E9, Q); } return W.n; }
  return { spots: spots, make: make, along: along, follow: follow, tick: tick, free: free, strokes: strokes };
})();
