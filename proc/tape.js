// The scare tape (spec 13.5): a passive card. Its row in the rules: "a strip of shiny foil. A diving bird is dazzled, and its locked dive line wobbles." Tony, 2026-12-29, 20:38, on its drawing: "Yes, build it"
// - It stands on a spot behind the wing or on a mount, and works by itself: no tap, no fuel.
// - By day the foil flashes at a merlin or a falcon in the moment in which its aim locks. The share PHYS.guns.tape.dazzles of their dives goes wrong so: the bird loses the plane, and its aim lies outside the wing's tip (proc/birds.js's dazed). The pilot need not turn. A second tape flashes on its own, so it takes the same share of what is left.
// - It works with the sun alone: as the night comes its share goes, and at night it does nothing.
// - The other birds do not care.
// What it is: a strip of foil, red on one side and silver on the other, that flies from a pole of two matches tied end to end
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.tape = (function () {
  'use strict';
  const LAST = 0.5, BIG = 42, SMALL = 9; // s that a flash at a bird stands; its longest ray, and that of the small glints by day (mm) [Claude's numbers]
  const make = (St) => ({ St: St, t: 0, day: 1, list: [], at: '', f: -9 }); // list: the tapes that stand: { at (the id of their spot), s (the spot), d (the share of the dives that miss), p (the place of the pole's foot in the design, m) }; at, f: the tape that flashed at a bird last, and when (s of the game); day: how much sun there is (0 to 1)
  function tick(U, t, spots, stands, night) { // a drawn frame. t: the game time that it shows (s); spots: proc/gunner.js's; stands(q): the spot q is whole; night: 0 by day to 1
    const P = U.St.pos; U.t = t; U.day = 1 - night; if (U.f > t) U.f = -9; U.list = spots.filter((s) => !!s.g && !!s.g.SL.dazzles && !!stands(s)).map((s) => ({ at: s.at, s: s, d: s.g.SL.dazzles, p: [0, 1, 2].map((e) => 0.5 * (P[s.a * 4 + e] + P[s.b * 4 + e])) })); }
  function dazzles(U, r) { // a bird locks its aim: does a flash meet its eyes. r: its luck (0 to 1)
    let left = 1; for (const q of U.list) { left *= 1 - q.d * U.day; if (r < 1 - left) { U.at = q.at; U.f = U.t; return true; } } return false; }
  // ---- the picture, in mm about the middle of its spot (x to the right, y ahead, z up)
  const { S, ball, dab } = FBF.crewlook.pen, C = FBF.crewlook.C, SIZE = 1.2, INK = [0.10, 0.08, 0.07], WHITE = [0.99, 0.97, 0.92];
  C.foil = [[0.80, 0.84, 0.88], 0.9, [0.55, 0.60, 0.66], 0.15, [0.84, 0.88, 0.92], 0.12]; const TOP = 88, LONG = 185, N9 = 56, GOLD = [0.99, 0.78, 0.16];
  FBF.crewlook.WHO.tape = function (q) { // mm about its spot; y ahead, z up. A strip of foil, red on one side and silver on the other, that flies from a pole of two matches tied end to end. It turns round itself in the wind. q.t: the time (s), q.e: the eye in these mm, q.f: the flash (0 to 1)
    S(0, 0, 0, 2.0, 0, -2, 46, 1.8, C.wood); S(0, 1.4, 40, 1.8, 0, -1.4, TOP - 5, 1.6, C.wood); S(0, -1.6, TOP - 6, 3.2, 0, -2, TOP - 1, 2.6, C.red, 0.9); for (const z of [41, 43.4, 45.8]) S(-2.6, -0.4, z, 0.9, 2.6, -0.4, z, 0.9, C.cream, 0.5); for (const [x, y] of [[-9, 5], [9, 5], [0, -14]]) S(x, y, 0, 1.4, 0, -0.5, 11, 1.3, C.wood, 0.8); ball(0, 0, 1.6, 3.4, C.cream, 0.5);
    const at = (s) => { const a = Math.min(1, 3 * s); return [13 * a * s * Math.sin(8.5 * s - 7 * q.t), -3 - LONG * s, TOP - 9 - 10 * s + 9 * a * s * Math.sin(7 * s - 5.3 * q.t + 1)]; }; let best = -1, F9 = null;
    for (let i = 0; i < N9; i++) { const s = i / (N9 - 1), c = at(s), p = 11.5 * s - 6 * q.t, w = 7.4, d = [w * Math.cos(p), 0, w * Math.sin(p)], n = [-Math.sin(p), 0, Math.cos(p)], v = [0, 1, 2].map((k) => q.e[k] - c[k]), l = Math.hypot(...v), f = (n[0] * v[0] + n[2] * v[2]) / l, away = v.map((x) => -4.5 * x / l);
      S(c[0] - d[0] + away[0], c[1] + away[1], c[2] - d[2] + away[2], 3.4, c[0] + d[0] + away[0], c[1] + away[1], c[2] + d[2] + away[2], 3.4, C.ant, 0, -9); S(c[0] - d[0], c[1], c[2] - d[2], 2.5, c[0] + d[0], c[1], c[2] + d[2], 2.5, f > 0 ? C.foil : C.red, 0); if (f > 0.2 && i % 3 === 1) dab(c[0] - 0.7 * d[0], c[1], c[2] - 0.7 * d[2], 0.6, c[0] + 0.5 * d[0], c[1], c[2] + 0.5 * d[2], 0.9, [1, 1, 1], 0.003); if (f > best && s > 0.2 && s < 0.62) { best = f; F9 = c; } }
    if (q.f > 0 && F9) { const v = [0, 1, 2].map((k) => q.e[k] - F9[k]), l = Math.hypot(...v), e = v.map((x) => x / l), r = [e[1], -e[0], 0], rl = Math.hypot(r[0], r[1]) || 1; r[0] /= rl; r[1] /= rl; const u = [r[1] * e[2], -r[0] * e[2], r[0] * e[1] - r[1] * e[0]].map((x) => -x), z = q.z * q.f, ray = (a, m, w0, col, up) => { const g = [0, 1, 2].map((k) => Math.cos(a) * r[k] + Math.sin(a) * u[k]); dab(...F9, w0, ...F9.map((x, k) => x + m * g[k]), 0.25, col, up); };
      for (let i = 0; i < 8; i++) { const a = Math.PI * i / 4 + 0.22, m = z * (i & 1 ? 0.5 : 1); ray(a, m + 0.10 * z, 0.115 * z, INK, 0.020); ray(a, m, 0.085 * z, GOLD, 0.022); ray(a, 0.6 * m, 0.045 * z, WHITE, 0.024); } dab(...F9, 0.17 * z, ...F9, 0.17 * z, GOLD, 0.025); dab(...F9, 0.12 * z, ...F9, 0.12 * z, WHITE, 0.027); } };
  const O = [0, 0, 0], E9 = [0, 0, 0], AHEAD = [0, 1, 0], UP = [0, 0, 1], Q = { t: 0, e: [0, 0, 0], f: 0, z: 0 };
  function strokes(U, W, look) { // after the crew's, into the same strokes (W: proc/crew.js)
    const P = U.St.pos, eye = W.eye; for (const q of U.list) { const j = q.s.a, g = U.at === q.at ? (U.t - U.f) / LAST : 9, c9 = (U.t + 3.1 * q.p[0]) % 1.7 / 0.22; for (let c = 0; c < 3; c++) { O[c] = q.p[c] - P[j * 4 + c]; E9[c] = eye[c] - P[j * 4 + c]; Q.e[c] = (eye[c] - q.p[c]) / (0.001 * SIZE); } O[2] += 0.002;
      Q.t = U.t + 9 * q.p[0]; Q.z = g < 1 ? BIG : SMALL; Q.f = g < 1 ? Math.sqrt(Math.sin(Math.PI * Math.min(1, 0.12 + 0.88 * g))) : c9 < 1 && U.day > 0.5 ? Math.sin(Math.PI * c9) : 0; FBF.crewlook.draw('tape', look, W, FBF.crew.put, j, O, AHEAD, UP, SIZE, E9, Q); } return W.n; }
  return { make: make, tick: tick, dazzles: dazzles, strokes: strokes };
})();
