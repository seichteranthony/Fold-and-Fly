// The sparkler (spec 13.4): the first card that runs on a timer. Tony, 2026-12-30, 08:18: "Draw it", and 09:07, on its drawing: "Build it"
// - The player drags it onto a fighter. He puts his gun down, lights it and holds it up. It takes no slot. While he holds it he does not shoot, and the player cannot send him to another gun.
// - Birds up to a merlin keep KEEPS m off him with their whole body, so a starling goes for no part of the plane within 65 cm of him and a merlin for none within 95 cm. One that is on its way to such a part breaks off. With no other part left they circle until it is out (proc/birds.js's hot). So it matters who holds it. Larger birds do not care, nor does the crow, who trades.
// - At night it lights the plane as the lantern does (proc/lamp.js), and it burns none of the stock's matchsticks.
// - The wire burns down from its tip, and that is the timer. At the end he drops it and takes up his gun, and the card goes to the discard pile (proc/cards.js's lit), so the player can draw it again.
// - It is far hotter than a match (some 1000 °C and more). When his place on the plane breaks under him while it burns, it falls onto the paper and sets it on fire (proc/fire.js).
// A real one burns for 30 to 90 s
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.sparkler = (function () {
  'use strict';
  const BURNS = 30, KEEPS = 0.5, LIT = 0.4, REACH = 1.5, CLOSE = 0.5; // s that it burns; m that small birds keep off him; s until its light is all there; m that its light reaches, and how far the night closes in round it (render/draw.wgsl's close) [Claude's numbers]
  const LOW = [29.5, 12.4, 33], TOP = [56, 28, 105], GRIP = [17, 5, -1], PAW = [21, 7, 9]; // the wire in his raised paw (mm, proc/gunlook.js's M): where its coat begins and ends, its bare end and the place of his paw on it
  const make = () => ({ t: NaN, list: [], u: 0, at: [0, 0, 0] }); // list: those that burn: { N, p (his place in the design, m), r (KEEPS), left (the share of the wire that is left), at (its tip in the world) }; u: how much of its light is there (0 to 1); at: the place of the light (world, m)
  const tip = (left) => LOW.map((v, i) => v + left * (TOP[i] - v)), leftOf = (N) => Math.max(0, 1 - N.paws.t / BURNS), mine = (N) => !!N.paws && N.paws.act === 'spark';
  function light(N) { if (!N || N.paws) return false; N.paws = { act: 'spark', t: 0, seat: null }; return true; } // the player's card: the fighter N lights it
  function tick(U, t, list, V, X) { // a drawn frame, after the gunners'. t: the game time that it shows (s); V: the plane's velocity; X: what it asks of the page: { stands(q): the place q is whole; spill(p): it falls onto the plane at the place p }.
    const d = t - U.t, back = !(d >= 0), dt = back || d >= 0.25 ? 0 : d; U.t = t; U.V = V; U.list.length = 0;
    for (const N of list) { if (!mine(N)) continue; const q = N.paws; if (back || N.away) { N.paws = null; continue; } if (q.seat && !X.stands(q.seat)) { N.paws = null; if (q.at) X.spill(q.at, N); continue; } // (his place broke under him)
      if (!N.seat || N.run) continue; q.seat = N.seat; q.t += dt; if (q.t >= BURNS) { N.paws = null; continue; } const left = leftOf(N), m = FBF.gunner.mine(N, tip(left)); q.at = [0, 1, 2].map((i) => N.at[i] + m[i]); U.list.push({ N: N, p: N.here, r: KEEPS, left: left, at: q.at }); }
    const n = U.list.length, to = n ? 1 : 0; U.u = back ? to : U.u + Math.max(-dt / LIT, Math.min(dt / LIT, to - U.u)); if (n) for (let i = 0; i < 3; i++) U.at[i] = U.list.reduce((a, q) => a + q.at[i], 0) / n; }
  const reach = (U) => REACH * U.u * Math.sqrt(Math.max(1, U.list.length)); // m of its light now
  // ---- the picture: the wire is in his paw, and the sparks fly in the world
  const INK = [0.13, 0.12, 0.11], GOLD = [0.98, 0.74, 0.16], ORANGE = [0.92, 0.42, 0.10], HOT = [1, 0.97, 0.84], GLOW = 16, N9 = 64, OUT = 3.2, STOPS = 0.05, LIVES = [0.035, 0.05]; // N9: how many sparks at once; OUT: m/s at which the fastest leave, STOPS: s in which the air stops one, so the wind of the flight blows them back; LIVES: s that one shows, at least, and what chance adds [Claude's numbers]. GLOW: a spark is a light itself (render/draw.wgsl's fsU)
  function wire(N, S, M) { // proc/gunlook.js's pose: S a stroke of the figure, M a place of it (mm)
    const left = leftOf(N), a = M(...LOW), c = M(...tip(left)), STEEL = [[0.62, 0.64, 0.68], 1.3]; S(M(...GRIP), 0.9, a, 0.9, STEEL, 0.8, 0.002); if (left > 0.01) S(a, 2.1, c, 2.1, [[0.42, 0.43, 0.46], 1.3], 0.9); S(c, 0.7, M(...TOP), 0.7, [[0.78, 0.33, 0.12], 6.4], 0.6, 0.001); return PAW; }
  const h = (i, k) => FBF.valley.hash2(i, k, 9);
  function strokes(U, W, night) { // after the crew's, into the same strokes (W: proc/crew.js). night: 0 by day to 1
    const dark = night > 0.3, g = dark ? GLOW + 1 : 1, V = U.V, put = (a, ra, b, rb, c, far, al, m) => FBF.crew.put(W, a, ra, b, rb, c, al || 1, -1, 0.6, m || 1, far || 0), t = U.t % 1000;
    U.list.forEach((q, e) => { const O = q.at, way = (w, v, s) => { const k = STOPS * (1 - Math.exp(-s / STOPS)); return O.map((o, i) => o + k * v * w[i] + (k - s) * V[i]); }; // where a spark is s after it left, as the plane sees it
      for (let i = 0; i < N9; i++) { const T = LIVES[0] + LIVES[1] * h(i, 1 + e), x = t / T + h(i, 2 + e), n = Math.floor(x), u = x - n, k = i + 131 * (n % 997) + 17 * e, z = 1 - 2 * h(k, 3), r = Math.sqrt(1 - z * z), a = 6.2832 * h(k, 4), w = [r * Math.cos(a), r * Math.sin(a), z], v = OUT * (0.35 + 0.65 * h(k, 5)), s = T * u, p = way(w, v, 0.35 * s), m = way(w, v, 0.7 * s), c = way(w, v, s), col = i % 3 ? GOLD : ORANGE;
        if (!dark) { put(p, 0.0016, m, 0.0015, INK, 0.004, 0.85); put(m, 0.0015, c, 0.0011, INK, 0.004, 0.85); } put(p, 0.0009, m, 0.0008, col, -0.003, 1, g); put(m, 0.0008, c, 0.0005, col, -0.003, 1, g);
        if (u > 0.6 && i % 2) for (let j = 0; j < 4; j++) { const b = 1.5708 * j + 6.28 * h(k, 6), l = 0.006 + 0.005 * h(k, 7), f = [c[0] + l * Math.cos(b), c[1] + 0.7 * l * Math.sin(b), c[2] + l * Math.sin(b)]; if (!dark) put(c, 0.0014, f, 0.0010, INK, 0.004, 0.8); put(c, 0.0009, f, 0.0004, j % 2 ? HOT : GOLD, -0.004, 1, g); } } // at its end a spark bursts into a star
      const s = 1 + 0.12 * Math.sin(61 * t); if (!dark) put(O, 0.0125, O, 0.0125, INK, 0.006, 0.9); put(O, 0.011 * s, O, 0.011 * s, GOLD, -0.004, 1, g); put(O, 0.007 * s, O, 0.007 * s, HOT, -0.010, 1, g); }); return W.n; }
  return { make: make, light: light, tick: tick, reach: reach, wire: wire, strokes: strokes, BURNS: BURNS, KEEPS: KEEPS, CLOSE: CLOSE };
})();
