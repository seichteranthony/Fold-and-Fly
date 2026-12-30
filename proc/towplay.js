// What the player does while a bird tows the plane on a grapple that has no reel (proc/tow.js; the second eight, Tony, 2026-12-30, 09:11: "Build all eight"). His control stands in the reel's place (proc/towhand.js), and what he does with it arrives here once a drawn frame.
// - The badge reel: he holds the brake, and the bird pulls. While he lets go, the line runs out and nothing pulls, and the time of the tow stands still. Once all of the line is out, the bird is gone.
// - The zip tie: each tap is one click, and the bird pulls harder for the rest of the tow. No click goes back. From click 8 on each one may tear the tail out.
// - The phone cord: the bird bounces on it. A tap on the beat, as the cord snaps back, makes the next bounces stronger. A tap off the beat makes it slack until the next beat, and it starts again from the smallest bounce. A beat with no tap takes one step back.
// - The shoelace reins: he drags to a side, and the bird goes there.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.towplay = (function () {
  'use strict';
  const N = { runs: 1.2, grip: 0.12, tight: 0.10, beat: 0.24, long: 0.45, turn: 0.18 }; // Claude's numbers. runs: how fast the free line runs out (m/s). grip, tight, turn: s in which the brake, a click and the reins take hold. beat: how near the beat a tap must come (s). long: how far the cord stretches in its strongest bounce (m)
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), to = (v, w, dt, s) => v + (w - v) * (1 - Math.exp(-dt / s));
  const hand = () => ({ down: false, taps: 0, x: 0 }); // what the player's finger does on the control: it is down, how often it came down since the last frame, and how far it drags to the right (-1 to 1)
  // Each one is a frame of the tow T with the gun's numbers g and the hand h, and it writes into R. k: the share of the gun's pull that is there now. more: what the player adds (in the plane's weight). out: how much longer the line is (m). end: why the tow ends now, or null. torn: the tail came out
  const R = { k: 1, more: 0, out: 0, end: null, torn: false }, KIND = {
    brake: (T, g, h, dt) => { T.grip = to(T.grip || 0, h.down ? 1 : 0, dt, N.grip); if (!h.down) { T.t -= dt; T.ran = Math.min(g.line, (T.ran || 0) + N.runs * dt); } R.k = T.grip; R.out = T.ran || 0; if (R.out >= g.line) R.end = 'All of the line is out. '; },
    clicks: (T, g, h, dt, dice) => { T.clicks = T.clicks || 0; for (let i = 0; i < h.taps && T.clicks < g.clicks && !R.end; i++) if (++T.clicks > g.safe && dice() < g.tears) { R.end = 'Click ' + T.clicks + ' is too tight, and the tail comes out. '; R.torn = true; } T.tight = to(T.tight || 0, T.clicks, dt, N.tight); R.more = g.click * T.tight; },
    beat: (T, g, h) => { const top = g.grow.length - 1, u = T.t / g.beat, near = Math.round(u), off = Math.abs(u - near) * g.beat; T.step = T.step || 0; T.done = T.done || 0; // done: the last beat that he met or let go by
      if (h.taps && near > T.done && off <= N.beat) { T.done = near; T.step = Math.min(top, T.step + 1); T.hit = T.t; } else if (h.taps && near > 0 && near === T.done && off <= N.beat) { /* a second tap on the same beat changes nothing */ } else if (h.taps) { T.step = 0; T.slack = Math.floor(u) + 1; T.done = Math.max(T.done, Math.floor(u)); } const last = Math.floor(u - N.beat / g.beat); if (last > T.done) { T.done = last; T.step = Math.max(0, T.step - 1); }
      const s = Math.sin(Math.PI * u), wave = u < (T.slack || 0) ? 0 : s * s, f = g.grow[T.step] * wave; R.k = wave; R.more = (g.grow[T.step] - g.grow[0]) * wave; R.out = N.long * f / g.grow[top]; T.wave = wave; },
    reins: (T, g, h, dt) => { T.aim = to(T.aim || 0, g.side * clamp(h.x, -1, 1), dt, N.turn); } };
  function step(T, g, h, dt, dice) { R.k = 1; R.more = 0; R.out = 0; R.end = null; R.torn = false; if (KIND[g.play]) KIND[g.play](T, g, h, dt, dice); h.taps = 0; return R; }
  // what the control shows of it: how full its rim is (0 to 1), and whether that is a warning
  const rim = (T, g) => (g.play === 'brake' ? 1 - (T.ran || 0) / g.line : g.play === 'clicks' ? (T.clicks || 0) / g.clicks : g.play === 'beat' ? ((T.step || 0) + 1) / g.grow.length : 0);
  return { N: N, hand: hand, step: step, rim: rim };
})();
