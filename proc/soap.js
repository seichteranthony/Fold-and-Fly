// The soap dropper (spec 13.6): one squeeze of dish soap into a bird's wings. Tony, 2026-12-30, 18:42: "Draw it", and 18:52, on its drawing: "Build it"
// - The player drags it onto a fighter while a bird is about. He puts his gun down, hugs the rubber bulb of a real eyedropper and turns to the nearest bird that has no soap on it yet. The drops go some 3 m, so he waits until it comes that close. If it leaves before, the card goes back to the hand, and else to the discard pile.
// - It is a throw like the bottle cap (proc/bottlecap.js's THROWS): six drops, one after the other, that fly as shots do.
// - The first drop that meets a bird spreads through its feathers. They stick together and the air slips through, so half of its wings carry nothing (proc/birds.js's lather and body): it flies 30% slower, and with half the lift it is too weak to go on after far less damage. Then it leaves by the rule that every bird has (tires). The soap stays until it leaves. Of a swarm each drop takes one starling.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.soap = (function () {
  'use strict';
  const R = 0.0035, SPEED = 9, FAR = 0.36, DROPS = 6, EACH = 0.04; // a drop: 7 mm wide, 0.18 g, so six are 1 ml, all that an eyedropper holds; m/s at which they leave it; s that one may fly to the bird, so he waits for one within some 3 m, as near as a swarm comes (2.1 to 2.8 m); s from one to the next [Claude's numbers]
  const TIP = [0, 60, 24]; // where they leave it (mm, proc/gunlook.js's M)
  FBF.bottlecap.THROWS.soap = { kind: Object.assign(FBF.shots.kindOf({ mass: 1000 * 4 / 3 * Math.PI * R * R * R, r: R, cd: 0.47, size: 1 }), { cap: 'soap' }), speed: SPEED, leaves: TIP, far: FAR, sure: () => FAR, shots: DROPS, each: EACH, up: true };
  const squeeze = (N) => FBF.bottlecap.fling(N, 'soap'); // the player's card
  // ---- the picture
  const RUBBER = [0.80, 0.20, 0.10], GLASS = [0.80, 0.89, 0.93], SOAP = [0.28, 0.62, 0.66], FOAM = [0.95, 0.98, 0.98], PALE = [0.83, 0.93, 0.94], INK = [0.13, 0.12, 0.11];
  function held(N, S, M, G, dab, pip) { // the dropper in his paws, along the way that he aims. The bulb gives and the soap goes as he squeezes. Returns the places for two paws
    const q = N.paws, u = q ? (q.thrown ? 1 : q.n / DROPS) : 0, on = FBF.ownguns.frame(G), o = on(pip || M(...FBF.ownguns.mouth(N)), -1, -11), p = (b, c) => on(o, b, c || 0), fat = 7.2 - 3 * u;
    S(p(-6), 5.2, p(4), fat, [RUBBER, 1.2], undefined, 0.002); S(p(4), fat, p(15), 5.4, [RUBBER, 1.2], undefined, 0.002); S(p(15), 5.6, p(19), 5.6, [RUBBER, 1.2], undefined, 0.003);
    S(p(19), 4, p(50), 4, [GLASS, 1], undefined, 0.001); S(p(50), 4, p(57), 1.6, [GLASS, 1], undefined, 0.001); S(p(57), 1.6, p(66), 1.2, [GLASS, 1], undefined, 0.001);
    if (u < 1) dab(p(21, -0.6), 2.5, p(47 - 26 * u, -0.6), 2.5, SOAP, 0.004); dab(p(24, 2.3), 0.55, p(46, 2.3), 0.55, [1, 1, 1], 0.006); dab(p(-2, 3), 0.9, p(5, 4.4 - 2 * u), 0.9, [1, 0.72, 0.64], 0.006); return [p(2, 1), p(10, 0)]; }
  function ball(W, p, r, c, al, far) { FBF.crew.put(W, p, r + 0.0016, p, r + 0.0016, INK, al, -1, 0.6, 1, far + 0.004); FBF.crew.put(W, p, r, p, r, c, al, -1, 0.6, 1, far); }
  function strokes(U, W, S) { // after the bottle cap's, into the same strokes (W: proc/crew.js; U: its state). The drops, the splash, and the foam in a bird's wings
    for (const s of S.list) { if (s.k.cap !== 'soap') continue; const al = s.lies ? Math.max(0, 1 - 2 * s.lies) : 1; if (!(al > 0.02)) continue; const e = s.lies || s.hit ? 0 : Math.min(0.012, s.age), b = s.x.map((x, i) => x - e * (s.v[i] - U.V[i])); FBF.crew.put(W, s.x, R + 0.0015, b, 0.7 * R + 0.0015, INK, 0.8 * al, -1, 0.6, 1, 0.004); FBF.crew.put(W, s.x, R, b, 0.7 * R, PALE, al, -1, 0.6, 1, 0); }
    for (const s of U.stars) { if (s.by !== 'soap') continue; const u = s.t / 0.35, al = Math.min(1, 3 * (1 - u)); for (let i = 0; i < 5; i++) { const a = 2.4 * i + 9 * s.at[0], m = 0.09 * Math.sqrt(u) * (0.6 + 0.1 * i); ball(W, [s.at[0] + s.t * s.v[0] + m * Math.cos(a), s.at[1] + s.t * s.v[1] + m * Math.sin(a), s.at[2] + s.t * s.v[2] + m * 0.8], 0.007 + 0.0015 * (i % 3), FOAM, al, -0.02); } }
    for (const b of FBF.birds.suds()) for (const [i, x, y, z] of b.spots) for (let k = 0; k < 2; k++) { const h = (n) => { const v = Math.sin(91.7 * (b.id + 7 * i + 31 * k) + 47.3 * n) * 4375.5; return v - Math.floor(v) - 0.5; }, e = 0.055 * b.span, p = [x, y, z].map((v, c) => v + e * (h(1) * b.R[c] + h(2) * b.R[3 + c] + 0.35 * b.R[6 + c])); ball(W, p, b.span * (0.013 + 0.011 * (h(3) + 0.5)), k ? FOAM : PALE, 1, -0.02); } // two bubbles to each part of a wing: they stay where they are in it
    return W.n; }
  return { squeeze: squeeze, held: held, strokes: strokes, R: R, SPEED: SPEED, FAR: FAR, DROPS: DROPS };
})();
