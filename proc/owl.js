// The paper owl (spec 13.5): the first passive card. Its row in the rules: "an owl cut from paper, on the tail. Starlings stay away. Ravens mob it, as real crows mob owls, so they attack the decoy." Tony, 2026-12-29, 19:46, on its drawing: "Yes, build it"
// - It stands on a spot behind the wing or on a mount, and works by itself: no tap, no fuel (Tony, 2026-12-21: "On It's own.").
// - A starling bites no part of the plane within PHYS.guns.owl.scares m of an owl, and with an owl aboard it goes for the wings alone. A flock that finds nothing to bite flies on (proc/birds.js's shy). That covers a plane of up to three engines, and a wider one at its middle.
// - A raven aims its stones at the owl and at nothing else (proc/birds.js's roof). The body is narrow there, so a small turn makes a stone miss. On a mount the stones come at that wing. A stone that lands on the owl tears it (tear), and a heavy one breaks what is under it too, by the step's own rule.
// - The other birds do not care.
// What it is: two sheets of brown paper back to back, with a face on both sides, shirt buttons for eyes, and a pin on which its head turns a little in the wind. It stands on a match and leans ahead
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.owl = (function () {
  'use strict';
  const make = (St) => ({ St: St, t: 0, list: [], torn: '' }); // list: the owls that stand: { at (the id of their spot), p (the place of their feet in the design, m), s (the spot), r (how far starlings keep off, m) }; torn: the spot of one that a stone tore, until proc/cardgame.js has heard of it
  function tick(U, t, spots, stands) { // a drawn frame. t: the game time that it shows (s); spots: proc/gunner.js's; stands(q): the spot q is whole
    const P = U.St.pos; U.t = t; U.list = spots.filter((s) => !!s.g && !!s.g.SL.scares && !!stands(s) && s.at !== U.torn).map((s) => ({ at: s.at, s: s, r: s.g.SL.scares, p: [0, 1, 2].map((e) => 0.5 * (P[s.a * 4 + e] + P[s.b * 4 + e])) })); }
  const shoos = (L, x, y, z) => L.some((q) => Math.hypot(x - q.p[0], y - q.p[1], z - q.p[2]) < q.r); // does an owl of the list L keep the starlings off this place of the design
  function tear(U, x, y, r) { const q = U.list.find((e) => Math.hypot(x - e.p[0], y - e.p[1]) < r + BODY); if (!q) return false; U.torn = q.at; return true; } // a stone as wide as r came down at this place of the design
  function whole(U, at) { if (U.torn !== at) return true; U.torn = ''; return false; } // asked once a frame: is the owl on that spot in one piece
  // ---- the picture, in mm about the middle of its spot (x to the right, y ahead, z up)
  const { S, ball, dab } = FBF.crewlook.pen, C = FBF.crewlook.C, SIZE = 1.2, BODY = 0.018, INK = [0.10, 0.08, 0.07], BROWN = [0.50, 0.34, 0.20], WHITE = [0.99, 0.97, 0.92]; // SIZE: how large it is drawn; BODY: half of its width (m) [Claude's numbers]
  C.kraft = [[0.80, 0.64, 0.44], 0.85, [0.56, 0.40, 0.24], 0.35, [0.84, 0.69, 0.49], 0.2]; C.button = [[0.96, 0.74, 0.14], 1.5, [0.90, 0.64, 0.10], 0.15, [0.97, 0.78, 0.20], 0.15];
  FBF.crewlook.WHO.owl = function (q) { // q.a: the wind's swing of its head (rad), q.side: the side from which the eye looks (1 from ahead, -1 from behind)
    S(0, -3, 0, 1.9, 0, 0, 13, 1.7, C.wood); for (const [x, y] of [[-9, 4], [9, 4], [0, -14]]) S(x, y, 0, 1.4, 0, -1, 9, 1.3, C.wood, 0.8); ball(0, -3, 1.6, 3.4, C.cream, 0.5); // the match, its struts and a blob of glue
    const L = 0.36, lc = Math.cos(L), ls = Math.sin(L), a = 0.30 * Math.sin(q.a), c = Math.cos(a), d = Math.sin(a), at = (x, y, z, h) => { const X = h ? x * c - y * d : x, Y = h ? x * d + y * c : y, z9 = z - 11; return [X, Y * lc + z9 * ls, 11 + z9 * lc - Y * ls]; };
    const s9 = (h, x0, y0, z0, r0, x1, y1, z1, r1, col, ln, up) => S(...at(x0, y0, z0, h), r0, ...at(x1, y1, z1, h), r1, col, ln, up), d9 = (h, x0, y0, z0, r0, x1, y1, z1, r1, col, up) => dab(...at(x0, y0, z0, h), r0, ...at(x1, y1, z1, h), r1, col, up);
    const sheet = (h, x0, z0, r0, x1, z1, r1, col) => { s9(h, x0, -2.5 * q.side, z0, r0 + 1.3, x1, -2.5 * q.side, z1, r1 + 1.3, C.ant, 0, -8); s9(h, x0, 0, z0, r0, x1, 0, z1, r1, col, 0); }; // a strip of cut paper with an ink line round the whole sheet
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) sheet(0, s * 13, 43 - 5 * i, 3, s * (21 - 1.5 * i), 33 - 6 * i, 2, C.umber); for (const [z, w] of [[14, 6], [18, 10], [22, 13], [26, 14.5], [30, 15], [34, 14.5], [38, 13.5], [42, 12]]) sheet(0, -w, z, 3, w, z, 3, C.kraft); for (const s of [-1, 1]) for (const x of [3, 6.4]) s9(0, s * x, 0, 11, 1.3, s * (x + 1), 0, 6, 1.0, C.ochre, 0.7); // two wings, the body and its toes
    for (const f of [1, -1]) for (const [z, n] of [[18, 3], [24.5, 4], [31, 5], [37.5, 4]]) for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 6.4; for (const e of [-2, 2]) d9(0, x + e, 3.3 * f, z + 1.8, 0.75, x, 3.3 * f, z - 1.2, 0.9, BROWN); } // the feathers on its breast, small checks from a pen
    for (const s of [-1, 1]) sheet(1, 11 * s, 66, 3.4, 18.5 * s, 79, 0.8, C.kraft); for (const [z, w] of [[48, 13], [52, 17], [56, 19], [60, 19], [64, 17.5], [67, 15]]) sheet(1, -w, z, 3, w, z, 3, C.kraft); // its head and its two ears
    for (const f of [1, -1]) { for (const s of [-1, 1]) { const X = 9.4 * s; s9(1, X, 3.0 * f, 57, 8.2, X, 3.0 * f, 57, 8.2, C.button, 1.2); d9(1, X, 9 * f, 57, 4.6, X, 9 * f, 56.9, 4.6, INK, 0.006); d9(1, X + 1.5, 9.6 * f, 59, 1.3, X + 1.5, 9.6 * f, 59, 1.3, WHITE, 0.009); d9(1, 2.2 * s, 9 * f, 62.5, 1.9, 19 * s, 6 * f, 69, 1.1, INK, 0.007); }
      s9(1, 0, 6 * f, 53, 2.8, 0, 8 * f, 45.5, 0.8, C.red, 0.8, 5); } // on each side two yellow shirt buttons with a black middle, brows that frown, and a red beak
    s9(1, 0, 0, 66, 1.1, 0, 0, 74, 1.0, C.steel, 0.4); ball(...at(0, 0, 75, 1), 2.4, C.red, 0.7); }; // the pin through its head
  const O = [0, 0, 0], E9 = [0, 0, 0], AHEAD = [0, 1, 0], UP = [0, 0, 1], Q = { a: 0, side: 1 };
  function strokes(U, W, look) { // after the crew's, into the same strokes (W: proc/crew.js)
    const P = U.St.pos, eye = W.eye; for (const q of U.list) { const j = q.s.a; for (let c = 0; c < 3; c++) { O[c] = q.p[c] - P[j * 4 + c]; E9[c] = eye[c] - P[j * 4 + c]; } O[2] += 0.002; Q.a = 2 * U.t + 9 * q.p[0]; Q.side = eye[1] > q.p[1] ? 1 : -1; FBF.crewlook.draw('owl', look, W, FBF.crew.put, j, O, AHEAD, UP, SIZE, E9, Q); } return W.n; }
  return { make: make, tick: tick, shoos: shoos, tear: tear, whole: whole, strokes: strokes };
})();
