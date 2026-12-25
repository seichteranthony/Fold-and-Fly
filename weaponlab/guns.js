// The weapons lab's gun prototype and its stand-in (Tony, 2026-12-25, 05:16: "they go sit on the wing for a better field of fire. Two distinct gun prototypes, small and medium. One visual
// situation. The characters is missing, so initially it's just a 2 axis joint like a man ready to fire holding it."). Each model is a list of strokes in the gun's own frame, in metres: x right, y along
// the shot, z up, with its origin at the joint's pivot. Every size and number here is Claude's draft (spec 13.6), for Tony to change.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.guns = (function () {
  'use strict';
  const C = { wood: [0.80, 0.62, 0.38], woodDark: [0.52, 0.36, 0.20], band: [0.93, 0.66, 0.12], head: [0.85, 0.22, 0.14], paper: [0.98, 0.96, 0.90], seed: [0.30, 0.62, 0.32], seedTop: [0.96, 0.80, 0.20], steel: [0.45, 0.47, 0.50], joint: [0.24, 0.42, 0.78], jointSoft: [0.55, 0.68, 0.90] };
  const S = (a, b, c, w, al) => ({ a: a, b: b, c: c, w: w || 0.0018, al: al === undefined ? 1 : al });
  const mm = (x, y, z) => [x / 1000, y / 1000, z / 1000];
  function ring(o, r, axis, c, w, n) { const out = []; n = n || 18; for (let i = 0; i < n; i++) { const t0 = (i / n) * 2 * Math.PI, t1 = ((i + 1) / n) * 2 * Math.PI, p = (t) => (axis === 'z' ? [o[0] + r * Math.cos(t), o[1] + r * Math.sin(t), o[2]] : [o[0], o[1] + r * Math.cos(t), o[2] + r * Math.sin(t)]); out.push(S(p(t0), p(t1), c, w)); } return out; }
  // The one gun of the prototype: the clothespin crossbow, its stock at the shoulder, held in both paws. The same gun serves at a crew pod and at a wing slot (Tony, 2026-12-25, 05:20: "No its the same
  // crossbow for this one [weapon] for prototyping the system")
  function crossbow() { const s = [];
    s.push(S(mm(0, -6, -1.6), mm(0, 30, -1.6), C.wood, 0.0034), S(mm(0, -6, 1.8), mm(0, 30, 1.8), C.wood, 0.0028)); // the clothespin: its two halves
    for (let i = 0; i < 4; i++) s.push(...ring(mm(0, 8 + i * 1.6, 0), 0.0026, 'x', C.steel, 0.0007, 10)); // its spring
    s.push(S(mm(0, 30, 0), mm(-15, 25, 0), C.wood, 0.0019), S(mm(0, 30, 0), mm(15, 25, 0), C.wood, 0.0019)); // the bow: two matchstick arms
    s.push(S(mm(-15, 25, 0), mm(-16.5, 24.4, 0), C.head, 0.0032), S(mm(15, 25, 0), mm(16.5, 24.4, 0), C.head, 0.0032)); // their heads at the tips
    s.push(S(mm(-15, 25, 0), mm(0, 10, 3.2), C.band, 0.0010), S(mm(15, 25, 0), mm(0, 10, 3.2), C.band, 0.0010)); // the string: a band, spanned
    s.push(S(mm(0, 10, 3.6), mm(0, 40, 3.6), C.wood, 0.0015), S(mm(0, 40, 3.6), mm(0, 42.5, 3.6), C.head, 0.0030)); // the bolt: a matchstick, head forward
    s.push(S(mm(0, 11, 3.6), mm(-3, 7, 4.6), C.paper, 0.0016), S(mm(0, 11, 3.6), mm(3, 7, 4.6), C.paper, 0.0016)); // its paper fletching
    return { name: 'Clothespin crossbow', strokes: s, muzzle: mm(0, 42, 3.6), speed: 14, mass: 0.00012, area: Math.PI * 0.0008 * 0.0008, cd: 0.9, shot: 'bolt', reload: 1.6 }; }
  // The stand-in for the critter: one joint with two axes (turn and tilt) at a crouched figure's shoulder, on a post from the wing. Its rings show the two axes
  const SHOULDER = 0.034; // m over the wing: a crew mouse's shoulder as it crouches, from the cabin's 80 mm height (Claude's draft)
  function standIn() { const s = []; const p = [0, 0, -SHOULDER];
    s.push(S(p, [0, 0, -0.003], C.joint, 0.0026)); // the post
    s.push(S([-0.006, 0, -SHOULDER], [0.006, 0, -SHOULDER], C.joint, 0.0022), S([0, -0.006, -SHOULDER], [0, 0.006, -SHOULDER], C.joint, 0.0022)); // its foot on the wing
    s.push(...ring([0, 0, 0], 0.0055, 'z', C.joint, 0.0012)); // the turn axis's ring
    return s; }
  const tiltRing = () => ring([0, 0, 0], 0.0045, 'x', C.jointSoft, 0.0012); // the tilt axis's ring: it turns with the gun's turn
  return { C: C, crossbow: crossbow, standIn: standIn, tiltRing: tiltRing, SHOULDER: SHOULDER };
})();
