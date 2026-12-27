// The birds' bodies (build 237; spec 12). A bird has two forms (Tony, 2026-12-25): outside our drawing it is a cartoon on cut paper, and "Inside our drawing, the birds are made of strokes."
// Its cut paper is a small mesh that the page makes again for each frame from its pose (draw); its strokes are curves along the same wings, tail, body and legs (strokes). render.js's birds draws both.
// Each stroke stands for one part of the bird: a few feathers of a wing or of the tail, the head, the body or a leg. A part is in one of the two forms or gone (P.ink and P.lost, a bit a part: PART), so a bird can be half paper and half strokes ("Piecemeal is best, so just the individual feather, etc.").
// How many strokes each part has is the bird's own mix (P.mix, roll): "whatever they have the most of makes them strong", and "what they have the least of makes them weak".
// The bird's own frame: x to its right, y ahead, z up, in shares of its span (1 is wing tip to wing tip at full spread). Its middle is the origin.
// A vertex is 24 bytes: its place (3 floats, m), its way out for the ink line round the bird (4 signed bytes), its normal (4 signed bytes) and its color (4 bytes).
// The colors and the shapes are Claude's drafts, after the real merlin and the real crow, for Tony to keep or change.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.bird = (function () {
  'use strict';
  const STRIDE = 24, SIDES = 24, TURNS = 64;
  const c = (h) => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
  // a look: rings of the body (y, its middle's z, half its width, half its height) from the tail's root to the brow; the wing's bones and feathers, spread and folded; the tail; the beak; the colors
  const LOOKS = {
    merlin: { // a small falcon: pointed wings, a barred tail, a hooked beak, a slate back over a streaked, buff breast
      rings: [[-0.125, 0.002, 0.010, 0.008], [-0.092, -0.001, 0.028, 0.023], [-0.045, -0.006, 0.045, 0.040], [0.010, -0.009, 0.056, 0.051], [0.060, -0.005, 0.056, 0.052], [0.093, 0.006, 0.046, 0.045], [0.117, 0.018, 0.042, 0.041], [0.143, 0.022, 0.040, 0.038], [0.164, 0.019, 0.030, 0.029], [0.176, 0.014, 0.017, 0.017]],
      streaks: [[4.3, 105], [4.0, 130], [4.4, 155], [3.4, 100], [3.2, 122], [3.5, 146], [3.1, 168], [2.6, 108], [2.4, 134], [2.6, 158], [1.7, 118], [1.6, 146]], wrist: [0.150, 0.062], hand: [0.105, -0.022], sec: { n: 5, len: 0.128, from: -92, to: -84, w: 0.0235 }, pri: { n: 7, len: [0.130, 0.146, 0.166, 0.186, 0.204, 0.217, 0.212], from: -84, to: -21, w: 0.0185 }, tip: 1,
      tail: { n: 5, len: 0.172, w: 0.0230, y: -0.112, round: 0.05, bars: 1 }, beak: { len: 0.026, w: 0.0105, hook: 0.018, z: 0.013 }, eye: { y: 0.150, r: 0.0092 }, neck: [0.085, 0.004], leg: { r: 0.0050, toe: 0.026 }, beads: 1,
      col: { back: c(0x5b6a80), rump: c(0x6f7f94), belly: c(0xe6c9a0), streak: c(0x7a5a3c), throat: c(0xf2e8d5), cap: c(0x465263), cheek: c(0xcdb596), stripe: c(0x4a4d55), wing: c(0x55637a), wing2: c(0x3f4a5c), wingTip: c(0x2a313d), under: c(0xb9a78c), bar: c(0xd9c4a0), tail: c(0x6c7b8f), band: c(0x23282f), tailTip: c(0xf0e9da), beak: c(0x39424f), cere: c(0xe8b83a), leg: c(0xe5b437), claw: c(0x23221f), iris: c(0x2b1a10), ring: c(0xecc24a), brow: c(0xefe2c8) },
    },
    crow: { // a crow: broad wings with open fingers, a rounded tail, a long stout beak, black with a blue sheen
      rings: [[-0.122, 0.004, 0.012, 0.010], [-0.088, 0.001, 0.029, 0.025], [-0.040, -0.004, 0.044, 0.040], [0.012, -0.007, 0.052, 0.049], [0.060, -0.002, 0.050, 0.049], [0.094, 0.010, 0.040, 0.041], [0.120, 0.022, 0.036, 0.037], [0.147, 0.026, 0.035, 0.034], [0.170, 0.022, 0.026, 0.025], [0.183, 0.017, 0.016, 0.016]],
      wrist: [0.165, 0.055], hand: [0.110, 0.000], sec: { n: 5, len: 0.165, from: -92, to: -86, w: 0.0290 }, pri: { n: 7, len: [0.167, 0.174, 0.184, 0.193, 0.194, 0.178, 0.142], from: -86, to: 6, w: 0.0195 }, tip: 0.45,
      tail: { n: 5, len: 0.172, w: 0.0300, y: -0.108, round: 0.16 }, beak: { len: 0.060, w: 0.0125, hook: 0.007, z: 0.016 }, eye: { y: 0.153, r: 0.0078 }, neck: [0.086, 0.006], leg: { r: 0.0052, toe: 0.030 },
      col: { back: c(0x343949), rump: c(0x323747), belly: c(0x23242c), streak: c(0x1c1d24), throat: c(0x272933), cap: c(0x353a4c), cheek: c(0x262833), stripe: c(0x262833), wing: c(0x434a66), wing2: c(0x2b3042), wingTip: c(0x1a1c25), under: c(0x3a3d49), bar: c(0x30343f), tail: c(0x2c3040), band: c(0x20222c), tailTip: c(0x2c3040), beak: c(0x1b1b1e), cere: c(0x26262b), leg: c(0x55565f), claw: c(0x2a2a30), iris: c(0x15100c), ring: c(0x4a3a2a) },
    },
    falcon: { // build 248: a peregrine, the fighter: a deep breast, long pointed wings, a short barred tail, a black hood with a wide moustache on a white cheek, fine dark bars on a white breast, and yellow feet
      rings: [[-0.122, 0.003, 0.012, 0.010], [-0.090, -0.002, 0.031, 0.026], [-0.044, -0.009, 0.050, 0.045], [0.012, -0.013, 0.064, 0.060], [0.064, -0.007, 0.065, 0.062], [0.097, 0.006, 0.050, 0.050], [0.120, 0.019, 0.044, 0.043], [0.145, 0.023, 0.042, 0.040], [0.167, 0.020, 0.032, 0.031], [0.180, 0.014, 0.018, 0.018]],
      streaks: [[4.5, 118, 1], [4.5, 150, 1], [3.9, 104, 1], [3.9, 134, 1], [3.9, 164, 1], [3.45, 118, 1], [3.45, 149, 1], [3.0, 104, 1], [3.0, 134, 1], [3.0, 164, 1], [2.45, 118, 1], [2.45, 149, 1], [1.95, 106, 1], [1.95, 136, 1], [1.95, 166, 1], [1.4, 122, 1], [1.4, 152, 1]],
      wrist: [0.146, 0.074], hand: [0.098, -0.026], sec: { n: 6, len: 0.132, from: -92, to: -84, w: 0.0215 }, pri: { n: 8, len: [0.132, 0.146, 0.164, 0.184, 0.206, 0.226, 0.240, 0.236], from: -84, to: -24, w: 0.0170 }, tip: 1,
      tail: { n: 6, len: 0.150, w: 0.0215, y: -0.110, round: 0.10, bars: 1 }, beak: { len: 0.029, w: 0.0125, hook: 0.021, z: 0.013 }, eye: { y: 0.153, r: 0.0112 }, neck: [0.088, 0.004], leg: { r: 0.0064, toe: 0.034 }, hood: 1, lid: 1, aces: 1,
      col: { back: c(0x3d4a5e), rump: c(0x56657b), belly: c(0xf1e8d6), streak: c(0x3a3f49), throat: c(0xf8f3e6), cap: c(0x23272f), cheek: c(0xf8f3e6), stripe: c(0x23272f), wing: c(0x46546a), wing2: c(0x333e4f), wingTip: c(0x1f252f), under: c(0xb9b4a8), bar: c(0xd9d2c2), tail: c(0x5a697e), band: c(0x20252d), tailTip: c(0xf3ecdc), beak: c(0x2f3744), cere: c(0xf0bd2e), leg: c(0xf0b92a), claw: c(0x1c1c1f), iris: c(0x1d120c), ring: c(0xf2c33a), lid: c(0x353b47) },
    },
    raven: { // a raven: long wings with four free fingers, a wedge of a tail, a heavy curved beak with bristles over it, a shaggy throat, and a heavy lid over its eye. Black with a cold violet sheen, so it is no crow
      rings: [[-0.128, 0.004, 0.013, 0.011], [-0.094, 0.000, 0.031, 0.027], [-0.044, -0.006, 0.047, 0.043], [0.010, -0.009, 0.055, 0.052], [0.060, -0.004, 0.053, 0.052], [0.096, 0.008, 0.044, 0.046], [0.124, 0.020, 0.040, 0.042], [0.152, 0.025, 0.037, 0.036], [0.176, 0.021, 0.028, 0.027], [0.189, 0.016, 0.018, 0.018]],
      wrist: [0.168, 0.066], hand: [0.112, -0.012], sec: { n: 6, len: 0.150, from: -93, to: -85, w: 0.0255 }, pri: { n: 8, len: [0.152, 0.160, 0.174, 0.192, 0.208, 0.214, 0.200, 0.158], from: -85, to: -2, w: 0.0165 }, tip: 0.8,
      tail: { n: 7, len: 0.196, w: 0.0235, y: -0.114, round: 0.34, wedge: 1 }, beak: { len: 0.072, w: 0.0155, hook: 0.017, z: 0.016 }, eye: { y: 0.156, r: 0.0084 }, neck: [0.088, 0.004], leg: { r: 0.0058, toe: 0.034 }, bristle: 1, hackle: [[0.132, -0.012, 0.052], [0.108, -0.024, 0.060], [0.082, -0.037, 0.054]], lid: 1,
      col: { back: c(0x34334a), rump: c(0x2e2c40), belly: c(0x22212b), streak: c(0x17161d), throat: c(0x3c3a55), cap: c(0x403d5e), cheek: c(0x292837), stripe: c(0x292837), wing: c(0x474468), wing2: c(0x2c2a42), wingTip: c(0x181720), under: c(0x33323f), bar: c(0x2c2b38), tail: c(0x272538), band: c(0x1a1922), tailTip: c(0x2f2d44), beak: c(0x26262b), cere: c(0x17171b), leg: c(0x3a3a42), claw: c(0x1c1c20), iris: c(0x120d0a), ring: c(0x6b5a48), hackle: c(0x55517a), lid: c(0x59557c) },
    },
    // (leg.size, build 279: Tony, 2026-12-26, on its claw: "That's a big claw dang. Maybe 75% size." Its toes, their ink and the blow of its feet, in proc/birds.js, are all of that size)
    eagle: { // build 251: a golden eagle, the boss of the waves: long broad wings with six free fingers, a mane of gold over its neck, a great hooked beak, an angry lid, feathered legs and black talons. An amber eye with a small pupil. From level 2 on it wears a crown of gold paper
      rings: [[-0.128, 0.004, 0.014, 0.012], [-0.094, 0.000, 0.034, 0.030], [-0.044, -0.008, 0.053, 0.049], [0.012, -0.012, 0.063, 0.060], [0.064, -0.006, 0.062, 0.061], [0.098, 0.008, 0.052, 0.053], [0.124, 0.020, 0.044, 0.045], [0.150, 0.024, 0.039, 0.037], [0.172, 0.021, 0.030, 0.029], [0.185, 0.016, 0.020, 0.020]],
      wrist: [0.178, 0.064], hand: [0.118, -0.016], sec: { n: 7, len: 0.156, from: -93, to: -86, w: 0.0235 }, pri: { n: 8, len: [0.158, 0.166, 0.178, 0.196, 0.214, 0.222, 0.212, 0.176], from: -86, to: 2, w: 0.0158 }, tip: 0.7,
      tail: { n: 7, len: 0.168, w: 0.0255, y: -0.116, round: 0.12 }, beak: { len: 0.050, w: 0.0185, hook: 0.032, z: 0.015 }, eye: { y: 0.154, r: 0.0118 }, pupil: 1, neck: [0.090, 0.004], leg: { r: 0.0066, toe: 0.0345, boot: 1.55, size: 0.75 }, mane: 1, lid: 2, crown: 1,
      col: { back: c(0x6a4a33), rump: c(0x75543c), belly: c(0x573d2c), streak: c(0x3b291e), throat: c(0x8a5c2c), cap: c(0xe0a240), cheek: c(0xb57a32), stripe: c(0x3b291e), wing: c(0x73533b), wing2: c(0x4d3728), wingTip: c(0x2a1e18), under: c(0x6b5142), bar: c(0x73533b), tail: c(0x5a4231), band: c(0x2f221b), tailTip: c(0xa58a68), beak: c(0x30333d), cere: c(0xf4c02f), leg: c(0xf2b72d), claw: c(0x17161a), iris: c(0xffa81e), ring: c(0x1c1009), lid: c(0x6a4524), mane: c(0xf0b552), mane2: c(0xc98a37) },
    },
    bald: { // build 258: a bald eagle, the charger of the waves before the boss: a big snow-white head with a heavy yellow beak, a short white tail, and broad dark wings that it holds flat as a board. Pale eyes, bare yellow feet. From level 2 on it wears gold paper stars on its dark breast
      rings: [[-0.124, 0.004, 0.015, 0.013], [-0.090, 0.000, 0.036, 0.032], [-0.042, -0.008, 0.056, 0.052], [0.012, -0.012, 0.066, 0.063], [0.062, -0.006, 0.065, 0.064], [0.096, 0.009, 0.057, 0.058], [0.124, 0.022, 0.053, 0.053], [0.152, 0.026, 0.047, 0.044], [0.175, 0.023, 0.036, 0.034], [0.189, 0.017, 0.025, 0.024]],
      wrist: [0.180, 0.050], hand: [0.122, 0.002], sec: { n: 7, len: 0.172, from: -92, to: -88, w: 0.0240 }, pri: { n: 8, len: [0.174, 0.180, 0.188, 0.196, 0.202, 0.200, 0.188, 0.160], from: -88, to: 6, w: 0.0168 }, tip: 0.55,
      tail: { n: 7, len: 0.150, w: 0.0265, y: -0.112, round: 0.20 }, beak: { len: 0.066, w: 0.0235, hook: 0.038, z: 0.014 }, eye: { y: 0.164, r: 0.0132, on: [0.80, 0.60, 0.011] }, pupil: 1, neck: [0.090, 0.004], leg: { r: 0.0098, toe: 0.050, boot: 1.35 }, mane: 1.24, lid: 2, stars: 1,
      col: { back: c(0x40332f), rump: c(0xf3eee0), belly: c(0x362b29), streak: c(0x241c1b), throat: c(0xe9e3d4), cap: c(0xfdfbf3), cheek: c(0xf5f0e4), stripe: c(0x241c1b), wing: c(0x4b3d39), wing2: c(0x372c2a), wingTip: c(0x1f1919), under: c(0x4a3d39), bar: c(0x4b3d39), tail: c(0xf5f0e3), band: c(0xe2dac8), tailTip: c(0xfffdf6), beak: c(0xf4ae2c), cere: c(0xf9d04c), leg: c(0xf4b52a), claw: c(0x1b191c), iris: c(0xf7e58a), ring: c(0x2a1c12), lid: c(0xa79c8b), mane: c(0xfcf9ef), mane2: c(0xdcd4c3) },
    },
    starlings: { // build 248: one starling of the flock: a plump body, short wings like two triangles, a square stub of a tail, a long straight yellow beak, a purple head, a teal gloss on its back, and pale spots all over. low: it has few flat faces, because up to 24 of them fly at once
      rings: [[-0.122, 0.003, 0.014, 0.012], [-0.075, -0.001, 0.042, 0.037], [-0.015, -0.008, 0.063, 0.059], [0.045, -0.006, 0.063, 0.060], [0.088, 0.006, 0.050, 0.050], [0.118, 0.017, 0.044, 0.044], [0.150, 0.020, 0.037, 0.036], [0.174, 0.016, 0.017, 0.017]], low: 1, sides: 10, head: 4,
      streaks: [[3.45, 106], [3.30, 140], [3.5, 170], [2.65, 98], [2.5, 124], [2.65, 152], [1.75, 110], [1.7, 140], [1.8, 166], [2.75, 42], [2.1, 58], [1.7, 30], [3.35, 60]],
      wrist: [0.150, 0.062], hand: [0.104, -0.022], sec: { n: 4, len: 0.140, from: -92, to: -85, w: 0.0310 }, pri: { n: 5, len: [0.142, 0.162, 0.186, 0.206, 0.212], from: -85, to: -24, w: 0.0255 }, tip: 1,
      tail: { n: 4, len: 0.118, w: 0.0270, y: -0.108, round: 0.04 }, beak: { len: 0.066, w: 0.0110, hook: 0.003, z: 0.014 }, eye: { y: 0.148, r: 0.0100 }, neck: [0.086, 0.004], leg: { r: 0.0056, toe: 0.028 },
      col: { back: c(0x2f5a5c), rump: c(0x33525c), belly: c(0x2b3f4a), streak: c(0xf0e2bd), throat: c(0x4b3a6b), cap: c(0x5b437f), cheek: c(0x4b3a6b), stripe: c(0x2b2238), wing: c(0x6d5a4b), wing2: c(0x473c3a), wingTip: c(0x2a2426), under: c(0x6a5a4c), bar: c(0x6d5a4b), tail: c(0x54473f), band: c(0x352d2b), tailTip: c(0x9c8460), beak: c(0xf3c433), cere: c(0x8b7a4a), leg: c(0xd0755c), claw: c(0x4a2a24), iris: c(0x140f16), ring: c(0xcbb8dc) },
    },
  };

  function make(tris) { // a buffer for the birds of a frame: room for so many triangles
    const b = new ArrayBuffer(Math.max(1, tris) * 3 * STRIDE);
    const turn = new Float32Array(12 * TURNS); turn[0] = turn[5] = turn[10] = 1; return { b: b, f: new Float32Array(b), s: new Int8Array(b), u: new Uint8Array(b), i: new Int32Array(b), cap: Math.max(1, tris) * 3, n: 0, turn: turn, turns: 1 };
  }
  // Build 251: a mesh stays in its bird's own frame, and the GPU puts it into the world by the bird's turn in this table (draw.wgsl's vsB). So a small bird keeps its mesh for a few frames while it flies on. Place 0 changes nothing: it is for what already lies in the world
  function turn(buf, k, P) { const T = buf.turn, o = 12 * k; for (let i = 0; i < 3; i++) { for (let q = 0; q < 3; q++) T[o + 4 * i + q] = P.span * P.R[3 * q + i]; T[o + 4 * i + 3] = P.at[i]; } if (k >= buf.turns) buf.turns = k + 1; }

  // the parts, a bit each: up to 8 strokes a wing (0 the leading edge, then inward) and in the tail, the head, the body and the two legs
  const PART = { right: 0, left: 8, tail: 16, head: 24, body: 25, legR: 26, legL: 27 }, ALL = 0x0fffffff;
  const MIX = { bald: { sum: 12, wing: [4, 7], tail: [2, 4], body: [2, 3], legs: [2, 2], own: [6, 2, 2, 2], top: [8, 7, 5, 2], best: [8, 6, 5, 2] }, eagle: { sum: 13, wing: [5, 7], tail: [2, 5], body: [2, 3], legs: [1, 2], own: [6, 3, 2, 2], top: [8, 8, 5, 2], best: [8, 7, 5, 2] }, starlings: { sum: 7, wing: [2, 4], tail: [1, 3], body: [1, 2], legs: [1, 2], own: [3, 2, 1, 1] }, merlin: { sum: 9, wing: [3, 6], tail: [1, 4], body: [1, 3], legs: [1, 2], own: [4, 3, 1, 1], top: [8, 7, 4, 2], best: [7, 6, 3, 2] }, crow: { sum: 10, wing: [4, 6], tail: [2, 4], body: [1, 3], legs: [1, 1], own: [5, 3, 1, 1] }, falcon: { sum: 11, wing: [4, 7], tail: [1, 4], body: [1, 3], legs: [1, 2], own: [5, 2, 2, 2], top: [8, 7, 5, 2], best: [8, 5, 5, 2] }, raven: { sum: 12, wing: [4, 7], tail: [2, 5], body: [1, 3], legs: [1, 2], own: [6, 3, 2, 1], top: [8, 8, 5, 2], best: [8, 7, 4, 2] } }; // top and best (build 245): the most strokes of each part, and the kind's own mix, at level 10. A bird has one stroke more with each level // the strokes of one wing, the tail, the body and one leg: how few and how many, and their sum, the same for each bird of a kind, so more of one is less of another. own: the mix of Tony's red sketch over the merlin (2026-12-25)
  const lvl = (level) => (Math.max(1, level || 1) - 1) / 9; // build 245 (Tony, 2026-12-25, 19:49: "That's a lv 1 ... show me a lv 10."): 0 for a bird of level 1, 1 for one of level 10
  function roll(kind, k, level) { // the mix of the bird with the seed k: any of the mixes that its kind can have at that level
    const M = MIX[kind], f = M.top ? lvl(level) : 0, sum = M.sum + (M.top ? Math.max(1, level || 1) - 1 : 0), most = (r, i) => (M.top ? Math.ceil(r[1] + f * (M.top[i] - r[1]) - 1e-9) : r[1]), W9 = most(M.wing, 0), T9 = most(M.tail, 1), B9 = most(M.body, 2), all = []; for (let w = M.wing[0]; w <= W9; w++) for (let t = M.tail[0]; t <= T9; t++) for (let b = M.body[0]; b <= B9; b++) { const l = sum - w - t - b; if (l >= M.legs[0] && l <= M.legs[1]) all.push([w, t, b, l]); }
    const q = all[(Math.imul(k + 1, 2654435761) >>> 0) % all.length]; return { wing: q[0], tail: q[1], body: q[2], legs: q[3] };
  }
  const own = (kind, level) => { const M = MIX[kind], f = M.best ? lvl(level) : 0, q = M.own.map((x, i) => (f ? x + f * (M.best[i] - x) : x)); return { wing: q[0], tail: q[1], body: q[2], legs: q[3] }; };
  const group = (i, n, g) => Math.min(g - 1, Math.floor((n - 1 - i) * g / n)); // which of a wing's g strokes stands for its feather i of n (0 the innermost): stroke 0 the outermost
  let paper = ALL, LV = 0; // the parts of this bird that are cut paper now; how far it is on the way from level 1 to 10 (0 to 1)
  const torn = (i) => { if (!LV) return 1; const x = Math.sin((i + 1) * 12.9898) * 43758.5453, h = x - Math.floor(x); return 1 - 0.30 * LV * h * h; }; // build 245: an old bird's feathers are ragged, each worn to a length of its own
  const cut = (b) => (paper >> b) & 1;

  // the frame that the vertices go through: the bird's three ways in the world (x, y, z), its span and its place
  const M = new Float64Array(12); let B = null, S = 1, slot = 0; // slot: the vertices' place in the table of turns (0: they go into the world here)
  function put(x, y, z, out, n, c) { // a vertex, from the bird's own frame into the buffer: its place, two ways (way's) and its color (ink's)
    if (B.n >= B.cap) return; const f = 6 * B.n++, A = B.f, I = B.i;
    if (slot) { A[f] = x; A[f + 1] = y; A[f + 2] = z; } else { A[f] = M[9] + S * (M[0] * x + M[3] * y + M[6] * z); A[f + 1] = M[10] + S * (M[1] * x + M[4] * y + M[7] * z); A[f + 2] = M[11] + S * (M[2] * x + M[5] * y + M[8] * z); }
    I[f + 3] = out; I[f + 4] = n; I[f + 5] = c;
  }
  function way(x, y, z) { // a way as three signed bytes in a word, one unit long
    if (!slot) { const X = M[0] * x + M[3] * y + M[6] * z, Y = M[1] * x + M[4] * y + M[7] * z; z = M[2] * x + M[5] * y + M[8] * z; x = X; y = Y; } const l = x * x + y * y + z * z, k = l > 0 ? 127 / Math.sqrt(l) : 0;
    return ((k * x) & 255) | (((k * y) & 255) << 8) | (((k * z) & 255) << 16);
  }
  const tone = (c) => c[0] | (c[1] << 8) | (c[2] << 16) | (slot << 24); // a color and the vertices' place in the table, in a word

  // the head turns about the neck: its pitch (nose up) and its yaw (to its left), more toward the beak
  const H = { cp: 1, sp: 0, cy: 1, sy: 0, y: 0, z: 0, p: 0, w: 0 };
  function headAt(o, x, y, z, k) { // a point (or, with k below 0, a way) of the head, turned. k: how much of the head's turn it takes (0 to 1)
    if (k === 0) { o[0] = x; o[1] = y; o[2] = z; return o; }
    const a = Math.abs(k), cp = Math.cos(H.p * a), sp = Math.sin(H.p * a), cw = Math.cos(H.w * a), sw = Math.sin(H.w * a), py = k < 0 ? 0 : H.y, pz = k < 0 ? 0 : H.z;
    const Y = y - py, Z = z - pz, y1 = Y * cp - Z * sp, z1 = Y * sp + Z * cp;
    o[0] = x * cw - y1 * sw; o[1] = py + x * sw + y1 * cw; o[2] = pz + z1; return o;
  }

  const V = (n) => { const a = []; for (let i = 0; i < n; i++) a.push(new Float64Array(3)); return a; };
  const RP = V(16 * SIDES), RN = V(16 * SIDES);
  const mix = (o, a, b, k) => { o[0] = a[0] + (b[0] - a[0]) * k; o[1] = a[1] + (b[1] - a[1]) * k; o[2] = a[2] + (b[2] - a[2]) * k; return o; };

  const NECK = 5, neckOf = (L) => L.head || NECK; // the ring where the head starts
  function body(L) { // the body and the head: the rings, joined, with smooth normals
    const Q = L.rings, K = L.col, nr = Q.length, SD = L.sides || SIDES, NK = neckOf(L);
    for (let i = 0; i < nr; i++) {
      const r = Q[i], a = Q[Math.max(0, i - 1)], b = Q[Math.min(nr - 1, i + 1)], dy = b[0] - a[0], kh = Math.min(1, Math.max(0, (r[0] - (H.y - 0.02)) / 0.045));
      for (let s = 0; s < SD; s++) {
        const t = 2 * Math.PI * s / SD, sn = Math.sin(t), cs = Math.cos(t), e = i * SD + s; // t 0: the top; it goes round over the bird's right side
        headAt(RP[e], r[2] * sn, r[0], r[1] + r[3] * cs, kh);
        const nx = sn / Math.max(r[2], 1e-4), nz = cs / Math.max(r[3], 1e-4), nl = Math.hypot(nx, nz), sl = -((b[2] - a[2]) * Math.abs(sn) + (b[3] - a[3]) * Math.abs(cs) + (b[1] - a[1]) * cs) / dy;
        headAt(RN[e], nx / nl, sl, nz / nl, kh > 0 ? -kh : 0); RW[e] = way(RN[e][0], RN[e][1], RN[e][2]);
      }
    }
    const tint = (i, s) => { // a face's flat color, so the colors meet at a clean edge as on a cartoon: cap, cheek and throat on the head; back, belly and its dark streaks on the body
      const cs = Math.cos(2 * Math.PI * (s + 0.5) / SD); if (i >= NK && L.hood) return cs > [0.55, 0.30, -0.80, -0.10][i - NK] ? K.cap : K.throat; /* a hood, and the wide moustache that hangs from it under the eye */ if (i >= NK) return cs > 0.42 ? K.cap : cs > -0.42 ? K.cheek : K.throat; if (cs > (i > 2 ? 0.12 : -0.12)) return i < 1 ? K.rump : K.back;
      return K.belly; };
    for (let i = 0; i + 1 < nr; i++) if (cut(i >= NK ? PART.head : PART.body)) for (let s = 0; s < SD; s++) { const a = i * SD + s, b = i * SD + (s + 1) % SD, d = a + SD, e = b + SD, c = tone(tint(i, s)); ring(a, d, e, c); ring(a, e, b, c); }
    if (L.streaks && cut(PART.body)) for (const [u, t, bar] of L.streaks) for (const s of [1, -1]) { const i = Math.floor(u), p = Q[i], q = Q[i + 1], k = u - i, a = t * RAD, y = lerp(p[0], q[0], k), out = (w, dy, o) => { const kk = (y + dy - p[0]) / (q[0] - p[0]); o[0] = (bar ? 1.035 : 1.015) * lerp(p[2], q[2], kk) * s * Math.sin(a + w); o[1] = y + dy; o[2] = lerp(p[1], q[1], kk) + (bar ? 1.035 : 1.015) * lerp(p[3], q[3], kk) * Math.cos(a + w); return o; }; // the dark drops on a falcon's breast
      if (bar) { out(0, 0.0058, T0); out(0.215, -0.002, T1); out(-0.215, -0.002, T2); out(0, -0.0022, T3); } else { out(0, 0.016, T0); out(0.10, -0.004, T1); out(-0.10, -0.004, T2); out(0, -0.011, T3); } // or its cross bars
       headAt(E0, s * Math.sin(a), 0, Math.cos(a), 0); tri(T0, T1, T2, OZ, OZ, OZ, E0, K.streak); tri(T1, T3, T2, OZ, OZ, OZ, E0, K.streak); }
  }
  const RW = new Int32Array(16 * SIDES), TW = new Int32Array(8); // the ways of the body's points and of a tube's, each made once
  function ring(a, b, d, c) { const p = RP[a], q = RP[b], r = RP[d]; put(p[0], p[1], p[2], RW[a], RW[a], c); put(q[0], q[1], q[2], RW[b], RW[b], c); put(r[0], r[1], r[2], RW[d], RW[d], c); }

  const T0 = new Float64Array(3), T1 = new Float64Array(3), T2 = new Float64Array(3), T3 = new Float64Array(3);
  function tri(a, b, d, oa, ob, od, n, col) { const w = way(n[0], n[1], n[2]), c = tone(col); put(a[0], a[1], a[2], oa === OZ ? 0 : way(oa[0], oa[1], oa[2]), w, c); put(b[0], b[1], b[2], ob === OZ ? 0 : way(ob[0], ob[1], ob[2]), w, c); put(d[0], d[1], d[2], od === OZ ? 0 : way(od[0], od[1], od[2]), w, c); }

  function tube(a, b, ra, rb, n, col, k) { // a tapered tube from a to b, for a leg, a toe or a beak. k: how much of the head's turn it takes
    let ax = b[0] - a[0], ay = b[1] - a[1], az = b[2] - a[2]; const L = Math.hypot(ax, ay, az) || 1; ax /= L; ay /= L; az /= L;
    let ux = Math.abs(az) < 0.9 ? -ay : 1, uy = Math.abs(az) < 0.9 ? ax : 0, uz = 0; { const d = ux * ax + uy * ay; ux -= d * ax; uy -= d * ay; uz -= d * az; const l = Math.hypot(ux, uy, uz); ux /= l; uy /= l; uz /= l; }
    const vx = ay * uz - az * uy, vy = az * ux - ax * uz, vz = ax * uy - ay * ux;
    for (let q = 0; q < n; q++) { const t = 2 * Math.PI * q / n, cs = Math.cos(t), sn = Math.sin(t), nx = ux * cs + vx * sn, ny = uy * cs + vy * sn, nz = uz * cs + vz * sn;
      headAt(TA[q], a[0] + ra * nx, a[1] + ra * ny, a[2] + ra * nz, k || 0); headAt(TB[q], b[0] + rb * nx, b[1] + rb * ny, b[2] + rb * nz, k || 0); headAt(TN, nx, ny, nz, k ? -k : 0); TW[q] = way(TN[0], TN[1], TN[2]); }
    const c = tone(col); for (let q = 0; q < n; q++) { const e = (q + 1) % n, a0 = TA[q], b0 = TB[q], a1 = TA[e], b1 = TB[e], w0 = TW[q], w1 = TW[e]; put(a0[0], a0[1], a0[2], w0, w0, c); put(b0[0], b0[1], b0[2], w0, w0, c); if (rb > 1e-6) { put(b1[0], b1[1], b1[2], w1, w1, c); put(a0[0], a0[1], a0[2], w0, w0, c); put(b1[0], b1[1], b1[2], w1, w1, c); } put(a1[0], a1[1], a1[2], w1, w1, c); }
  }
  const TA = V(8), TB = V(8), TN = new Float64Array(3);

  // the wing: a point of its flat plan (x out from the shoulder, y ahead, z above the plan) bends about the shoulder by its beat, and past the wrist by the hand's own beat too. side: 1 the right wing, -1 the left
  const W = { side: 1, f: 0, h: 0, xw: 0, x: 0, y: 0, z: 0, tw: 0, cf: 1, sf: 0, cg: 1, sg: 0 };
  function beat() { W.cf = Math.cos(W.f); W.sf = Math.sin(W.f); W.cg = Math.cos(W.f + W.h); W.sg = Math.sin(W.f + W.h); } // once W.f and W.h stand
  function wing(o, x, y, z) {
    let X, Z; z += W.tw * y; // the wing's twist: its trailing edge lower or higher
    if (x <= W.xw) { X = x * W.cf - z * W.sf; Z = x * W.sf + z * W.cf; } else { const d = x - W.xw; X = W.xw * W.cf + d * W.cg - z * W.sg; Z = W.xw * W.sf + d * W.sg + z * W.cg; }
    o[0] = W.side * (W.x + X); o[1] = W.y + y; o[2] = W.z + Z; return o;
  }
  const NF = new Float64Array(3), OA = V(8), PA = V(8);
  function leaf(place, x, y, z, ang, len, w, tip, drop, cols, stops) { // a feather in a flat plan: from its root (x, y, z) along ang (rad from the plan's x), len long, 2 w wide. tip: 1 a point, 0 a round end. drop: how far its tip hangs. cols: its colors from root to tip, one a segment. place: the plan's way into the bird's frame
    const cx = Math.cos(ang), cy = Math.sin(ang), n = cols.length;
    for (let i = 0; i <= n; i++) { const t = stops[i], hw = w * (t < 0.12 ? 0.45 + 4.5 * t : t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3 * (0.35 + 0.6 * tip)), d = t * len, zz = z - drop * t * t; place(PA[0], x + cx * d - cy * hw, y + cy * d + cx * hw, zz); place(PA[1], x + cx * d + cy * hw, y + cy * d - cx * hw, zz);
      place(PA[2], x + cx * d, y + cy * d, zz + 0.15 * w); // its shaft stands a little over its edges
      if (i > 0) {
        for (let q = 0; q < 3; q++) { NF[q] = 0; }
        const e1x = PA[2][0] - PA[5][0], e1y = PA[2][1] - PA[5][1], e1z = PA[2][2] - PA[5][2];
        for (let h = 0; h < 2; h++) { // its two vanes
          const p = PA[h], q = PA[3 + h], sx = p[0] - PA[2][0], sy = p[1] - PA[2][1], sz = p[2] - PA[2][2]; let nx = e1y * sz - e1z * sy, ny = e1z * sx - e1x * sz, nz = e1x * sy - e1y * sx; const l = Math.hypot(nx, ny, nz) || 1, g = (h === 0 ? 1 : -1) * W.side; NF[0] = g * nx / l; NF[1] = g * ny / l; NF[2] = g * nz / l;
          for (let r = 0; r < 3; r++) { OA[0][r] = p[r] - PA[2][r]; OA[1][r] = q[r] - PA[5][r]; OA[2][r] = i === n ? PA[2][r] - PA[5][r] : 0; OA[3][r] = 0; if (i === n) OA[0][r] += 0.6 * w * (PA[2][r] - PA[5][r]) / (len * (stops[n] - stops[n - 1])); }
          tri(PA[5], q, p, OA[3], OA[1], OA[0], NF, cols[i - 1]); tri(PA[5], p, PA[2], OA[3], OA[0], OA[2], NF, cols[i - 1]);
        }
      }
      for (let q = 0; q < 3; q++) { PA[3][q] = PA[0][q]; PA[4][q] = PA[1][q]; PA[5][q] = PA[2][q]; }
    }
  }
  const RAD = Math.PI / 180, lerp = (a, b, k) => a + (b - a) * k;
  function wings(L, P) { // two wings: a row of secondaries on the arm, a row of primaries on the hand, two rows of coverts over their roots, and the leading edge. P.spread: 1 open, 0 folded along the body
    const K = L.col, sp = Math.min(1, Math.max(0, P.spread)), fold = 1 - sp, pr = L.pri, se = L.sec, tip = L.tip;
    for (const side of [1, -1]) {
      const at = side > 0 ? PART.right : PART.left, g = P.mix.wing, nf = se.n + pr.n; W.side = side; W.f = side > 0 || P.flapL === undefined ? P.flap : P.flapL; W.h = P.hand; W.tw = (P.twist || 0) * sp; W.x = lerp(0.036, 0.030, sp); W.y = lerp(0.052, 0.060, sp); W.z = lerp(0.020, 0.022, sp);
      const wx = lerp(0.016, L.wrist[0], sp), wy = lerp(0.034, L.wrist[1], sp), hx = wx + lerp(0.006, L.hand[0], sp), hy = wy + lerp(-0.055, L.hand[1], sp); W.xw = wx; beat();
      const cS = L.low ? [K.wing2, K.wingTip] : [K.wing2, K.wing2, K.wingTip], cP = L.low ? cS : [K.wing2, K.wingTip, K.wingTip], st = L.low ? [0, 0.72, 1] : [0, 0.45, 0.8, 1];
      for (let i = 0; i < se.n; i++) { if (!cut(at + group(i, nf, g))) continue; const t = (i + 0.5) / se.n, a = lerp(-93 + 2 * t, lerp(se.from, se.to, t), sp), len = se.len * lerp(0.9, 1, t) * lerp(0.92, 1, sp) * torn(i + (side > 0 ? 20 : 40)); leaf(wing, wx * t, wy * t - 0.004, -0.0006 * i, a * RAD, len, se.w, 0.1, 0.012, cS, st); }
      for (let i = 0; i < pr.n; i++) { if (!cut(at + group(se.n + i, nf, g))) continue; const t = i / (pr.n - 1), a = lerp(-92 + 3 * t, lerp(pr.from, pr.to, Math.pow(t, 1.25)), sp); leaf(wing, lerp(wx, hx, t), lerp(wy, hy, t) - 0.003, -0.0006 * (se.n + i), a * RAD, pr.len[i] * torn(i + (side > 0 ? 60 : 80)), pr.w * lerp(1.1, 0.95, t), tip, 0.010 + 0.012 * t, cP, st); }
      const cc = L.low ? [K.wing] : [K.wing, K.wing], c2 = [K.back, K.wing], s2 = L.low ? [0, 1] : [0, 0.6, 1];
      if (L.low === 2) { if (cut(at)) { leaf(wing, wx * 0.45, wy * 0.6 + 0.004, 0.004, lerp(-93, se.from, sp) * RAD, 0.062, 0.62 * wx + 0.012, 0.05, 0.004, cc, s2); wing(T0, -0.004, -0.006, 0.0); wing(T1, wx, wy, 0.002); wing(T2, hx, hy, 0.001); tube(T0, T1, 0.0145, 0.0095, 3, K.back, 0); tube(T1, T2, 0.0095, 0.0040, 3, K.wing, 0); } continue; } // a tiny bird: one covert and a thin leading edge
      for (let row = 0; row < (L.low ? 1 : 2); row++) { const n = nf - 1; for (let i = 0; i < n; i++) { if (!cut(at + group(i, n, g))) continue; const t = i / (n - 1), arm = t < 0.55, u = arm ? t / 0.55 : (t - 0.55) / 0.45, X = arm ? wx * u : lerp(wx, hx, u), Y = arm ? wy * u : lerp(wy, hy, u), a = arm ? lerp(-93, lerp(se.from, se.to, u), sp) : lerp(-92, lerp(pr.from, pr.to, u), sp), len = (row ? 0.034 : 0.066) * (arm ? 1 : lerp(1, 0.75, u)); leaf(wing, X, Y + 0.004, 0.004 + 0.003 * row - 0.0002 * i, a * RAD, len, 0.0190, 0.05, 0.004, row ? c2 : cc, s2); } }
      if (L.aces && P.level > 1) for (let i = side > 0 ? 0 : 1; i < P.level - 1; i += 2) { const q = i >> 1, X = wx * 0.42 + 0.036 * q, Y = lerp(wy * 0.6, hy, Math.min(1, X / hx)) - 0.040; for (const z of sp > 0.9 ? [0.0110, -0.0085] : [-0.0085]) { wing(T0, X, Y + 0.022, z); wing(T1, X + 0.0125, Y - 0.012, z); wing(T2, X - 0.0125, Y - 0.012, z); wing(T3, X, Y - 0.004, z); wing(E0, 0, 0, 1); wing(E1, 0, 0, 0); for (let r = 0; r < 3; r++) E0[r] = (E0[r] - E1[r]) * (z > 0 ? 1 : -1); tri(T0, T1, T3, OZ, OZ, OZ, E0, ACE); tri(T0, T3, T2, OZ, OZ, OZ, E0, ACE); } } // a fighter's marks: a paper dart for each level over the first, over and under its wings in turn
      // the leading edge: a tapered roll from the shoulder over the wrist to the hand's end
      if (cut(at)) { wing(T0, -0.004, -0.006, 0.0); wing(T1, wx, wy, 0.002); wing(T2, hx, hy, 0.001); const e6 = L.low ? 4 : 6; tube(T0, T1, 0.0145, 0.0095, e6, K.back, 0); tube(T1, T2, 0.0095, 0.0040, e6, K.wing, 0); if (!L.low) { wing(T3, wx + 0.004, wy + 0.004, 0.002); tube(T1, T3, 0.0095, 0, 6, K.back, 0); } }
    }
    W.side = 1;
  }
  const TL = { y: 0, z: 0, c: 1, s: 0 };
  function tailPlan(o, x, y, z) { const Y = y - TL.y; o[0] = x; o[1] = TL.y + Y * TL.c - z * TL.s; o[2] = TL.z + Y * TL.s + z * TL.c; return o; }
  function tail(L, P) { // the tail's fan. P.fan: how far it opens each way (rad); P.tailUp: how far it lifts (rad)
    const A = L.tail, K = L.col, n = A.n, mid = (n - 1) / 2; TL.y = A.y; TL.z = 0.002; TL.c = Math.cos(-(P.tailUp || 0)); TL.s = Math.sin(-(P.tailUp || 0));
    const bars = L.tail.bars, cols = L.low ? [K.tail, K.tailTip] : bars ? [K.tail, K.band, K.tail, K.band, K.tail, K.band, K.tailTip] : [K.tail, K.band, K.tail], st = L.low ? [0, 0.88, 1] : bars ? [0, 0.34, 0.42, 0.56, 0.64, 0.76, 0.94, 1] : [0, 0.5, 0.85, 1];
    for (let i = 0; i < n; i++) { if (!cut(PART.tail + group(i, n, P.mix.tail))) continue; const q = (i - mid) / mid; leaf(tailPlan, 0.010 * q, A.y, 0.0016 * (mid - Math.abs(i - mid)), -Math.PI / 2 + q * P.fan, A.len * torn(i + 100) * (1 - A.round * (A.wedge ? Math.abs(q) : q * q)), A.w, 0.0, 0.004 + 0.006 * Math.abs(q), cols, st); }
  }
  const E0 = new Float64Array(3), E1 = new Float64Array(3);
  function face(L, P) { // the beak and the eyes
    if (!cut(PART.head)) return; const K = L.col, b = L.beak, r = L.rings[L.rings.length - 1], y0 = r[0] - 0.006, open = P.open || 0, zc = b.z;
    if (L.low === 2) { // a tiny bird: a beak, two dark eyes, and what its level put on its head
      U0[0] = 0; U0[1] = y0 - 0.004; U0[2] = zc; U1[0] = 0; U1[1] = y0 + 0.92 * b.len; U1[2] = zc - 0.8 * b.hook; tube(U0, U1, b.w * 1.05, 0, 4, K.beak, 1); const ey = L.eye.y, er = 1.3 * L.eye.r; let hw = 0, hz = 0; for (let i = 1; i < L.rings.length; i++) { const p = L.rings[i - 1], q = L.rings[i]; if (ey >= p[0] && ey <= q[0]) { const t = (ey - p[0]) / (q[0] - p[0]); hw = lerp(p[2], q[2], t); hz = lerp(p[1], q[1], t); } }
      for (const s of [1, -1]) { headAt(E0, s * 0.95, 0.31, 0.1, -1); headAt(T0, s * hw * 1.06, ey - er, hz + 0.007 - er, 1); headAt(T1, s * hw * 1.06, ey + er, hz + 0.007 - er, 1); headAt(T2, s * hw * 1.02, ey, hz + 0.007 + er, 1); tri(T0, T1, T2, OZ, OZ, OZ, E0, L.pupil ? K.iris : K.ring); }
      if (P.level > 1 && L.hackle) trophies(P.level - 1, (a, b) => tube(a, b, 0.0036, 0.0036, 3, WOOD, 0.8)); if (P.level > 1 && L.crown) crown(P.level - 1, (a, b, d, e, t, n) => { headAt(E0, n[0], n[1], n[2], -1); headAt(T0, a[0], a[1], a[2], 1); headAt(T1, b[0], b[1], b[2], 1); headAt(T2, t[0], t[1], t[2], 1); tri(T0, T1, T2, OZ, OZ, OZ, E0, GOLD); }); return; }
    const n = L.low ? 2 : 5, m8 = L.low ? 5 : 8, up = (t, o) => { o[0] = 0; o[1] = y0 + 0.004 + (b.len + 0.002) * (t - 0.10 * (b.hook / b.len) * t * t * t); o[2] = zc + 0.0025 - b.hook * Math.pow(t, 2.6) + 0.30 * open * b.len * t; return o; }, wide = (t) => b.w * (1 - 0.30 * t - 0.70 * t * t * t);
    if (!L.low) tube([0, y0 - 0.006, zc + 0.0025], up(0.14, U1), b.w * 1.10, wide(0.14) * 1.05, 8, K.cere, 1); // the cere, or the crow's bristles
    for (let i = 0; i < n; i++) { const t0 = i ? i / n : 0.05, t1 = (i + 1) / n; tube(up(t0, U0), up(t1, U1), wide(t0), i === n - 1 ? 0 : wide(t1), m8, K.beak, 1); } // the upper beak, down to its hook
    tube([0, y0 + 0.002, zc - 0.0045], [0, y0 + 0.74 * b.len, zc - 0.0060 - 0.75 * open * b.len], b.w * 0.74, 0, L.low ? 4 : 6, K.beak, 1);
    const ey = L.eye.y, er = L.eye.r; let hw = 0, hz = 0; for (let i = 1; i < L.rings.length; i++) { const p = L.rings[i - 1], q = L.rings[i]; if (ey >= p[0] && ey <= q[0]) { const t = (ey - p[0]) / (q[0] - p[0]); hw = lerp(p[2], q[2], t); hz = lerp(p[1], q[1], t); } }
    for (const s of [1, -1]) for (let k = 0; k < 3; k++) { // a ring, the dark eye, and its glint, each a small dome that looks out and a little ahead
      const [nx9, ny, up9] = L.eye.on || EYES, nx = s * nx9, cz = hz + up9, rr = [er * 1.32, er, er * (L.pupil ? 0.46 : 0.32)][k], out = hw * 0.985 + [0.0002, 0.0022, L.pupil ? 0.0022 + 0.30 * er : 0.0040][k], col = [K.ring, K.iris, L.pupil ? K.ring : [255, 255, 255]][k], gy = k === 2 ? (L.pupil ? 0.05 : 0.3) * er : 0, gz = k === 2 ? (L.pupil ? -0.18 : 0.35) * er : 0, n = L.low ? (k === 2 ? 3 : 6) : 8;
      const at = (o, u, v, d) => { const X = s * out - (s * ny) * u + nx * d, Y = ey + nx9 * u + ny * d; return headAt(o, X, Y, cz + v, 1); };
      headAt(E0, nx, ny, 0.1, -1);
      for (let i = 0; i < n; i++) { const a = 2 * Math.PI * i / n, d = 2 * Math.PI * (i + 1) / n; at(T0, gy, gz, 0.45 * rr); at(T1, gy + rr * Math.cos(a), gz + rr * Math.sin(a), 0); at(T2, gy + rr * Math.cos(d), gz + rr * Math.sin(d), 0); tri(T0, T1, T2, OZ, OZ, OZ, E0, col); }
    }
    if (K.brow) for (const s of [1, -1]) { // a falcon's pale brow over the eye, down toward the beak, and its dark moustache under it
      headAt(T0, s * (hw * 0.90), ey - 0.022, hz + 0.0215, 1); headAt(T1, s * (hw * 0.97), ey + 0.004, hz + 0.0200, 1); headAt(T2, s * (hw * 0.62), ey + 0.024, hz + 0.0090, 1); tube(T0, T1, 0.0012, 0.0046, 5, K.brow, 0); tube(T1, T2, 0.0046, 0.0016, 5, K.brow, 0);
      headAt(T0, s * (hw * 0.95), ey + 0.004, hz - 0.0060, 1); headAt(T1, s * (hw * 0.86), ey - 0.003, hz - 0.0240, 1); tube(T0, T1, 0.0040, 0.0010, 5, K.stripe, 0); }
    if (L.lid) for (const s of [1, -1]) { // a raven's heavy lid over the upper half of its eye, lower toward the beak: it looks down on everybody
      const [nx9, ny, up9] = L.eye.on || EYES, nx = s * nx9, cz = hz + up9, rr = er * 1.42, at = (o, u, v, d) => { const X = s * (hw * 0.985 + 0.0046) - (s * ny) * u + nx * d, Y = ey + nx9 * u + ny * d; return headAt(o, X, Y, cz + v, 1); }; headAt(E0, nx, ny, 0.4, -1); const g0 = L.lid === 2 ? -0.17 : -0.10, g1 = L.lid === 2 ? 0.96 : 1.16; /* 2: an eagle's, low over the front of its eye: it is angry */ at(T0, L.lid === 2 ? 0.16 * rr : 0, (L.lid === 2 ? 0.40 : 0.10) * rr, 0.5 * er);
      for (let i = 0; i < 6; i++) { const a = Math.PI * (g0 + g1 * i / 6), d = Math.PI * (g0 + g1 * (i + 1) / 6); at(T1, rr * Math.cos(a), rr * Math.sin(a), 0); at(T2, rr * Math.cos(d), rr * Math.sin(d), 0); tri(T0, T1, T2, OZ, OZ, OZ, E0, K.lid); } }
    if (P.level > 1 && L.beads) for (let i = 0; i < P.level - 1; i++) { // build 248: a merlin's necklace, a paper square of a plane that it bit for each level over the first
      const n = P.level - 1, a = n > 1 ? 2.1 * (2 * i / (n - 1) - 1) : 0, sn = Math.sin(a), cs = Math.cos(a), x = 0.054 * sn, z = 0.004 - 0.055 * cs, w = 0.0125; for (const [q, u, v] of [[T0, -w, 0], [T1, w, 0], [T2, w, 1], [T3, -w, 1]]) headAt(q, x + u * cs + 0.4 * v * w * sn, 0.098 + 0.9 * v * w, z + u * sn - 2 * w * v * (0.3 + 0.7 * Math.abs(cs)) * (cs > -0.3 ? 1 : 0.2), 0.3); headAt(E0, 0.5 * sn, 0.8, -0.5 * cs, 0); tri(T0, T1, T2, OZ, OZ, OZ, E0, ACE); tri(T0, T2, T3, OZ, OZ, OZ, E0, ACE); }
    if (P.level > 1 && L.stars) for (let i = 0; i < P.level - 1; i++) { // build 258: a bald eagle's medals, a star of gold paper on its breast for each level over the first
      const n = P.level - 1, a = n > 1 ? (0.10 + 0.20 * n) * (2 * i / (n - 1) - 1) : 0, sn = Math.sin(a), cs = Math.cos(a), o = [0.0690 * sn, 0.074, -0.004 - 0.0690 * cs], e = [cs, 0, sn], f = [0.45 * sn, 0.893, -0.45 * cs], at = (q, r, w) => headAt(q, o[0] + r * (e[0] * Math.sin(w) + f[0] * Math.cos(w)), o[1] + r * f[1] * Math.cos(w), o[2] + r * (e[2] * Math.sin(w) + f[2] * Math.cos(w)), 0.2); headAt(E0, 0.893 * sn, 0.45, -0.893 * cs, 0);
      for (let k = 0; k < 5; k++) { const w = 2 * Math.PI * k / 5; at(T0, 0, 0); at(T1, 0.0215, w); at(T2, 0.0092, w + Math.PI / 5); at(T3, 0.0092, w - Math.PI / 5); tri(T0, T3, T1, OZ, OZ, OZ, E0, GOLD); tri(T0, T1, T2, OZ, OZ, OZ, E0, GOLD); } }
    if (P.level > 1 && L.hackle) { trophies(P.level - 1, (a, b, m) => { tube(a, b, 0.0030, 0.0030, 4, WOOD, 0.8); tube(m, [0, 1, 2].map((q) => b[q] + 0.10 * (b[q] - m[q])), 0.0034, 0.0034, 4, CHAR, 0.8); tube([0, 1, 2].map((q) => b[q] - 0.02 * (b[q] - a[q])), [0, 1, 2].map((q) => b[q] + 0.13 * (b[q] - a[q])), 0.0062, 0.0050, 6, CHAR, 0.8); });
      if (P.level > 5) for (const q of [[0.040, 0.046, 0.022, 0.016], [-0.004, -0.014, -0.030, -0.036]]) { headAt(T0, hw * 0.98, ey + q[1] * 0.45, hz + q[0], 1); headAt(T1, hw * 1.09, ey + q[3] * 0.45, hz + q[2], 1); tube(T0, T1, q[0] > 0 ? 0.0012 : 0.0040, q[0] > 0 ? 0.0040 : 0.0012, 5, SCAR, 0); } } // a scar over its right eye
    if (L.mane) for (let row = 0; row < 3; row++) for (let i = 0; i < 7 - (row & 1); i++) { // an eagle's mane: three rows of pointed feathers over the back and the sides of its neck
      const a = 1.75 * (2 * i / (6 - (row & 1)) - 1), sn = Math.sin(a), cs = Math.cos(a), y = 0.142 - 0.026 * row, w = 0.0175, l = 0.056 + 0.006 * ((i * 5 + row * 3) % 4), ra = (0.0445 + 0.006 * row) * L.mane, zz = 0.016 - 0.005 * row, lift = 0.013 + 0.004 * row, k = 0.75 - 0.2 * row; headAt(E0, sn, -0.15, cs, -k); headAt(T0, ra * sn - w * cs, y, zz + ra * cs + w * sn, k); headAt(T1, ra * sn + w * cs, y, zz + ra * cs - w * sn, k); headAt(T2, (ra + lift) * sn, y - l, zz + (ra + lift) * cs - 0.006, k); tri(T0, T1, T2, OZ, OZ, OZ, E0, (i + row) & 1 ? K.mane : K.mane2); }
    if (P.level > 1 && L.crown) crown(P.level - 1, (a, b, d, e, t, n) => { headAt(E0, n[0], n[1], n[2], -1); headAt(T0, a[0], a[1], a[2], 1); headAt(T1, b[0], b[1], b[2], 1); headAt(T2, d[0], d[1], d[2], 1); headAt(T3, e[0], e[1], e[2], 1); tri(T0, T1, T2, OZ, OZ, OZ, E0, GOLD); tri(T0, T2, T3, OZ, OZ, OZ, E0, GOLD); headAt(T0, t[0], t[1], t[2], 1); tri(T3, T2, T0, OZ, OZ, OZ, E0, GOLD); tube(t, [t[0], t[1], t[2] + 0.0085], 0.0044, 0.0030, 4, RED9, 1); });
    if (L.bristle) tube([0, y0 - 0.010, zc + 0.0080], up(0.42, U1), b.w * 0.80, 0, 6, K.cap, 1); // the bristles over its beak
    if (L.hackle) L.hackle.forEach((h, i) => { for (const q of i === 1 ? [0, 1, -1] : [0.55, -0.55]) { const w = 0.017, x = q * 0.020; headAt(E0, 0.6 * q, -0.2, -0.8, 0); headAt(T0, x - w * 0.5, h[0] + 0.012, h[1] + 0.006 * Math.abs(q), 0.6); headAt(T1, x + w * 0.5, h[0] + 0.012, h[1] + 0.006 * Math.abs(q), 0.6); headAt(T2, x * 1.35, h[0] - 0.7 * h[2], h[1] - 0.52 * h[2], 0.4); tri(T0, T1, T2, OZ, OZ, OZ, E0, i === 1 ? K.hackle : K.throat); } }); // its shaggy throat
  }
  const EYES = [0.95, 0.31, 0.007]; // how an eye looks: how much to its side and how much ahead, and how high over the head's middle it is. A bald eagle's look more ahead (on), so the pilot sees them as it charges
  const RED9 = c(0xd23c2c), GOLD = c(0xf6cf4a), ACE = c(0xfaf5e8), WOOD = c(0xd9b47c), CHAR = c(0x2a2523), SCAR = c(0xd8c9bd);
  function trophies(n, put9) { // build 245: burnt matches in the feathers of its head and its neck, one for each level over the first: what is left of the planes that it broke. put9(foot, tip, where its burnt end starts)
    for (let i = 0; i < n; i++) { const q = n > 1 ? 2 * i / (n - 1) - 1 : 0, back = i & 1 ? 1 : 0, l = 0.062 + 0.018 * (i * 7 % 5) / 4 - 0.012 * Math.abs(q), a = 1.05 * q, y = 0.128 - 0.030 * back, z = 0.052 - 0.010 * Math.abs(q), f = [0.026 * Math.sin(a), y, z], t = [f[0] + l * Math.sin(a), y - l * (0.42 + 0.30 * back), z + l * Math.cos(a) * 0.92]; put9(f, t, [0, 1, 2].map((k) => f[k] + 0.62 * (t[k] - f[k]))); } }
  function crown(n, point) { // build 251: an eagle's crown of gold paper, with a point and a match head for each level over the first. point(two corners of its foot, the two over them, its tip, its way out)
    const lean = 0.20, at = (a, z, l) => { const x = l * Math.sin(a), y = l * Math.cos(a), h = z - lean * y; return [x, 0.134 + y - lean * z, 0.0555 + h]; }; for (let i = 0; i < n; i++) { const a = 2 * Math.PI * (i - 0.5) / n, b = 2 * Math.PI * (i + 0.5) / n, m = 0.5 * (a + b); point(at(a, 0, 0.0290), at(b, 0, 0.0290), at(b, 0.014, 0.0315), at(a, 0.014, 0.0315), at(m, 0.040, 0.0365), [Math.sin(m), Math.cos(m), 0.1]); } }
  const OZ = new Float64Array(3), U0 = new Float64Array(3), U1 = new Float64Array(3);
  const F0 = new Float64Array(3), G0 = new Float64Array(3), G1 = new Float64Array(3), G2 = new Float64Array(3);
  // Build 279 (Tony, 2026-12-26: "it Flys up and just crushes rhe shit out of your wing in a random spot with its claw. Like it grabs the chord."): the eagle stands over the wing with its body high, clear of the picture's middle (its cut paper lies over all of our drawing), and one foot (P.foot: 1 the right one) closes round the chord from above (P.grip: 0 open, 1 shut), three toes round the back of the wing and the hind one round its front. These work in the level frame: ahead and up, whatever the bird's own pitch is (P.tilt, rad)
  const A1 = new Float64Array(3), A2 = new Float64Array(3), A3 = new Float64Array(3), lean = (P, y, z, o) => { const c = Math.cos(P.tilt || 0), s = Math.sin(P.tilt || 0); o[1] = y * c + z * s; o[2] = z * c - y * s; };
  function reach(P, s, k, o) { // the leg of that side: its knee (k 0.55) and the root of its toes (k 1), in the bird's own frame. The other foot hangs open and nearer
    const on = s === P.foot, y = on ? 0.040 : 0.062, z = on ? -0.112 : -0.062; lean(P, y * k + (k < 1 ? 0.012 : 0), z * k - (k < 1 ? 0.014 : 0), o); o[0] = s * (0.021 + 0.006 * k); o[1] -= 0.030; o[2] -= 0.038; return o; }
  const curl = (P, s) => 1 - 0.5 * (s === P.foot ? P.grip || 0 : 0.15); // how long a toe looks from its root to the root of its claw: a shut one bends in its joints
  function toes(P, s, hind, sa, u, q) { // the way of a toe (u) and the bend of its claw (q)
    const g = s === P.foot ? P.grip || 0 : 0.15, m = (a, b) => a + (b - a) * g; u[0] = hind ? 0 : m(1.05, 0.62) * sa; q[0] = hind ? 0 : -0.5 * g * sa; if (hind) { lean(P, m(-0.80, -0.62), m(0.10, -0.75), u); lean(P, m(-0.3, 0.9), m(-1.0, -0.6), q); } else { lean(P, m(0.90, 0.72), m(0.20, -0.66), u); lean(P, m(0.4, -0.9), m(-1.0, -0.7), q); } }
  function foot5(P, s, toe, hind, sa) { // the same leg for the brush: its knee, the root of its toes, and one toe with its claw
    const k = Array.from(reach(P, s, 0.55, A3)), r = Array.from(reach(P, s, 1, A3)); toes(P, s, hind, sa, A1, A2); const l = toe * (hind ? 0.8 : 1.05) * curl(P, s), t = r.map((x, i) => x + l * A1[i]); return [k, r, t, t.map((x, i) => x + 0.42 * l * (0.55 * A1[i] + 0.7 * A2[i]))]; }
  function palmAt(P, o) { const R = P.R, s = P.span; reach(P, P.foot, 1, A3); for (let i = 0; i < 3; i++) o[i] = P.at[i] + s * (R[i] * A3[0] + R[3 + i] * A3[1] + R[6 + i] * A3[2]); return o; } // where the root of the gripping foot's toes is in the world
  function legs(L, P) { // two legs. P.legs: 0 tucked under the tail, 1 reached out ahead to grab, 2 down to stand, 3 round a stone, 4 clenched to hit, 5 one foot round a wing's chord (reach). P.down: the way down in the bird's own frame, for a bird that stands
    if (L.low && !P.legs) return; /* tucked in its feathers */ const K = L.col, l = P.legs || 0, r = L.leg.r, toe = L.leg.toe, w2 = l === 3 ? wide(P) : 0, dn = P.down || DN, dz = dn[2], dy = dn[1];
    for (const s of [1, -1]) { if (!cut(s > 0 ? PART.legR : PART.legL)) continue;
      const hx = s * 0.021, hy = -0.030, hz = -0.038; G0[0] = hx; G0[1] = hy; G0[2] = hz;
      if (l === 1) { G1[0] = s * 0.024; G1[1] = hy + 0.040; G1[2] = hz - 0.040; F0[0] = s * 0.026; F0[1] = hy + 0.098; F0[2] = hz - 0.052; } // out ahead
      else if (l === 2) { G1[0] = s * 0.026; G1[1] = hy + 0.030 * dy + 0.012; G1[2] = hz + 0.030 * dz; F0[0] = s * 0.028; F0[1] = hy + 0.085 * dy; F0[2] = hz + 0.085 * dz; } // down
      else if (l === 4) { G1[0] = s * 0.024; G1[1] = hy + 0.036; G1[2] = hz - 0.030; F0[0] = s * 0.021; F0[1] = hy + 0.082; F0[2] = hz - 0.052; } // out ahead and low, clenched: a falcon hits with its fists
      else if (l === 3) { G1[0] = s * 0.030; G1[1] = hy + 0.014; G1[2] = hz - 0.016; F0[0] = s * (w2 ? 0.92 * w2 + r : 0.036); F0[1] = hy - 0.002; F0[2] = hz - 0.040; } // down under its belly, round a stone
      else if (l === 5) { reach(P, s, 0.55, G1); reach(P, s, 1, F0); }
      else { G1[0] = s * 0.022; G1[1] = hy - 0.020; G1[2] = hz + 0.002; F0[0] = s * 0.018; F0[1] = hy - 0.060; F0[2] = hz + 0.012; } // tucked back
      { const bt = L.leg.boot || 1; if (L.low === 2) { tube(G0, F0, 0.0120 * bt, r, 3, K.leg, 0); continue; } tube(G0, G1, 0.0165 * bt, 0.0075 * bt, 6, K.belly, 0); } tube(G1, F0, r * 1.05, r * 0.85, 5, K.leg, 0);
      for (let t = 0; t < 4; t++) { // three toes ahead and one behind, each with its claw
        const a = [-0.45, 0, 0.45, Math.PI][t], ca = Math.cos(a), sa = Math.sin(a), ln = toe * (t === 3 ? 0.7 : t === 1 ? 1.1 : 1) * (l === 5 ? curl(P, s) : 1); let ux, uy, uz, qx, qy, qz;
        if (l === 5) { toes(P, s, t === 3, sa, A1, A2); ux = A1[0]; uy = A1[1]; uz = A1[2]; qx = A2[0]; qy = A2[1]; qz = A2[2]; } else if (l === 2) { ux = sa; uy = ca * -dz; uz = ca * dy; qx = 0; qy = dy; qz = dz; } else if (w2) { ux = -s * 0.30; uy = 0.80 * (t === 3 ? -1 : sa); uz = t === 3 ? -0.55 : -0.95 + 0.35 * Math.abs(sa); qx = -s * 0.9; qy = -0.3 * uy; qz = -0.35; } else if (l === 3) { ux = 0.62 * sa; uy = 0.62 * ca; uz = -0.55; qx = -0.75 * sa; qy = -0.75 * ca; qz = -0.65; } else if (l === 4) { ux = 0.50 * sa; uy = t === 3 ? -0.10 : 0.62 * ca; uz = t === 3 ? -0.62 : -0.20; qx = -0.8 * sa; qy = t === 3 ? 0.9 : -0.9; qz = t === 3 ? -0.2 : -0.9; } else if (l === 1) { ux = sa; uy = 0.55 * ca; uz = 0.83 * ca; if (t === 3) { uy = -0.2; uz = -0.95; } qx = 0; qy = 0.8; qz = -0.5; if (t === 3) { qy = 0.9; qz = 0.3; } } else { ux = 0.5 * sa; uy = -0.85; uz = -0.3 * ca; qx = 0; qy = 0.4; qz = -0.7; }
        G2[0] = F0[0] + ln * ux; G2[1] = F0[1] + ln * uy; G2[2] = F0[2] + ln * uz; tube(F0, G2, r * 0.8, r * 0.6, 5, K.leg, 0);
        T3[0] = G2[0] + 0.40 * ln * (0.55 * ux + 0.7 * qx); T3[1] = G2[1] + 0.40 * ln * (0.55 * uy + 0.7 * qy); T3[2] = G2[2] + 0.40 * ln * (0.55 * uz + 0.7 * qz); tube(G2, T3, r * 0.62, 0, 5, K.claw, 0);
      }
    }
  }
  const DN = [0, 0, -1];

  function beakTip(kind, P, o) { // the beak's tip in the bird's own frame (shares of its span), with its head as the pose turns it: where it bites, and where it carries
    const L = LOOKS[kind], b = L.beak, r = L.rings[L.rings.length - 1]; head(L, P); return headAt(o, 0, r[0] - 0.006 + 0.86 * b.len, b.z - 0.003, 1);
  }
  function head(L, P) { H.y = L.neck[0]; H.z = L.neck[1]; H.p = P.nod || 0; H.w = P.look || 0; }
  function frame(kind, P) { const L = LOOKS[kind]; S = P.span; for (let i = 0; i < 9; i++) M[i] = P.R[i]; for (let i = 0; i < 3; i++) M[9 + i] = P.at[i]; head(L, P); if (!P.mix) P.mix = own(kind); LV = MIX[kind].top ? lvl(P.level) : 0; return L; }
  const LOW = [{}, {}]; // build 251: each look with few flat faces, for a bird that is small on the screen (P.low 1), and with as few as its outline needs, for one that is tiny (2): a wave has many of them
  function few(kind, L, low) { // the look of a kind with fewer faces, made once
    const O = LOW[low - 1]; if (O[kind]) return O[kind]; if (low === 1) return (O[kind] = L.low ? L : Object.assign({}, L, { low: 1, sides: 10 }));
    const nr = L.rings.length, NK = neckOf(L), at = []; for (let i = 0; i < nr; i++) if (i === 0 || i === nr - 1 || i === NK || (i < NK ? i % 2 === 0 : (i - NK) % 2 === 0)) at.push(i);
    const thin = (A, n) => { const a = A.len, big = 0.92 * A.n / n; return Object.assign({}, A, { n: n, w: A.w * big, len: Array.isArray(a) ? Array.from({ length: n }, (_, i) => a[Math.round(i * (A.n - 1) / (n - 1))]) : a }); }; // fewer and wider feathers, to the same outline
    return (O[kind] = Object.assign({}, L, { low: 2, sides: 6, rings: at.map((i) => L.rings[i]), head: at.indexOf(NK), hood: 0, streaks: null, sec: thin(L.sec, 2), pri: thin(L.pri, 4), tail: Object.assign(thin(L.tail, 3), { bars: 0 }), aces: 0, beads: 0, stars: 0, lid: 0, bristle: 0 }));
  }
  function draw(buf, kind, P) { // a bird's cut paper into the buffer. P: its pose: at (its place, m), R (9 numbers: its ways right, ahead and up in the world), span (m), mix, ink and lost (above), and the numbers that the parts read. Its first vertex and its count
    const L0 = frame(kind, P), L = P.low ? few(kind, L0, P.low) : L0, first = buf.n; B = buf; slot = P.slot || 0; if (slot) turn(buf, slot, P); paper = ALL & ~((P.ink || 0) | (P.lost || 0));
    body(L); face(L, P); tail(L, P); wings(L, P); legs(L, P);
    B = null; slot = 0; return [first, buf.n - first];
  }

  // ---- The strokes. A piece is 28 floats (draw.wgsl's KIn): 6 vec4s of the stroke, and the joints that the bird holds
  const PIECE = 28, WIDE = { wing: 0.040, tail: 0.034, body: 0.032, more: 0.028, leg: 0.021, eye: 0.024 }; // the brush's width at its widest, in shares of the span (Claude's numbers, near the fat strokes of Tony's sketch)
  function inks(n) { return { f: new Float32Array(n * PIECE), cap: n, n: 0 }; }
  const G = []; for (let i = 0; i < 64; i++) G.push(new Float64Array(3)); let ng = 0; const Q = []; for (let i = 0; i < 96; i++) Q.push(new Float64Array(4)); // the points that a stroke goes through, and then its fine points with the way along
  let part = 0; // the part that the stroke belongs to
  const at3 = (x, y, z) => { const o = G[ng++]; o[0] = x; o[1] = y; o[2] = z; return o; };
  const world = (o) => { const x = o[0], y = o[1], z = o[2]; for (let k = 0; k < 3; k++) o[k] = M[9 + k] + S * (M[k] * x + M[3 + k] * y + M[6 + k] * z); return o; };
  const FAT = Float64Array.from({ length: 65 }, (_, i) => 0.62 + 0.38 * Math.sin(Math.PI * Math.min(1, Math.pow(i / 64, 0.8)))); // how wide the brush stands along a stroke, thin at both ends
  function sweep(K, w, seed, dry, fine, from, to) { // the stroke through G's points: smooth between them, fine pieces to each stretch, w wide (m) at its middle. from, to: only the stretches between these two points
    const n = ng; ng = 0; if (n < 2) return; let m = 0, L = 0; const a = from === undefined ? 0 : from, b = to === undefined ? n - 1 : to;
    for (let i = a; i < b; i++) { const p0 = G[Math.max(a, i - 1)], p1 = G[i], p2 = G[i + 1], p3 = G[Math.min(b, i + 2)]; for (let k = i === a ? 0 : 1; k <= fine; k++) { const t = k / fine, t2 = t * t, t3 = t2 * t, o = Q[m++]; for (let q = 0; q < 3; q++) o[q] = 0.5 * (2 * p1[q] + (p2[q] - p0[q]) * t + (2 * p0[q] - 5 * p1[q] + 4 * p2[q] - p3[q]) * t2 + (3 * p1[q] - p0[q] - 3 * p2[q] + p3[q]) * t3); } }
    for (let i = 0; i < m; i++) { if (i) L += Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1], Q[i][2] - Q[i - 1][2]); Q[i][3] = L; }
    const wide = (u) => { const x = 64 * Math.min(1, u), i = Math.min(63, x | 0); return w * (FAT[i] + (FAT[i + 1] - FAT[i]) * (x - i)); }, f = K.f; let wa = m > 1 ? wide(0) : 0, wb = 0;
    for (let i = 0; i + 1 < m && K.n < K.cap; i++, wa = wb) { wb = wide(Q[i + 1][3] / L); const o = K.n++ * PIECE, A = Q[i], B2 = Q[i + 1], C = Q[i - 1], D = Q[i + 2]; for (let q = 0; q < 3; q++) { f[o + q] = A[q]; f[o + 4 + q] = B2[q]; f[o + 8 + q] = C ? C[q] : 0; f[o + 12 + q] = i + 2 < m ? D[q] : 0; } f[o + 3] = wa; f[o + 7] = wb; f[o + 11] = i ? 1 : 0; f[o + 15] = i + 2 < m ? 1 : 0; f[o + 16] = A[3]; f[o + 17] = B2[3]; f[o + 18] = L; f[o + 19] = seed; f[o + 23] = dry; f[o + 27] = part; }
  }
  const X0 = new Float64Array(3), X1 = new Float64Array(3), X2 = new Float64Array(3);
  function rim(L, i, side, eye, share, o) { // the point of the body at ring i that the eye sees on its edge, on one side: where a draftsman's line round the body runs. share: 1 the edge, less: nearer the middle
    const Q0 = L.rings, r = Q0[i], a = Q0[Math.max(0, i - 1)], b = Q0[Math.min(Q0.length - 1, i + 1)], turn = Math.min(1, Math.max(0, (r[0] - (H.y - 0.02)) / 0.045));
    headAt(X0, 0, r[0], r[1], turn); headAt(X1, 0, b[0] - a[0], b[1] - a[1], turn > 0 ? -turn : 0); // its middle, and the body's way there
    let vx = eye[0] - X0[0], vy = eye[1] - X0[1], vz = eye[2] - X0[2]; const sx = X1[1] * vz - X1[2] * vy, sy = X1[2] * vx - X1[0] * vz, sz = X1[0] * vy - X1[1] * vx, l = Math.hypot(sx, sy, sz) || 1, X = sx / l, Z = Math.hypot(sy, sz) / l, w = side * share * Math.hypot(r[2] * X, r[3] * Z);
    o[0] = X0[0] + w * sx / l; o[1] = X0[1] + w * sy / l; o[2] = X0[2] + w * sz / l; return o;
  }
  function strokes(K, kind, P, eye) { // a bird's strokes into K (inks): the parts that are in the drawing now. eye: the eye's place (m), for the line round its body
    const ink = (P.ink || 0) & ~(P.lost || 0), first = K.n; if (!ink) return [first, 0]; const L = frame(kind, P), has = (b) => ((ink >> b) & 1 ? ((part = b), 1) : 0), m = P.mix, E = X2, sd = (P.seed || 0) * 0.37; let d = 0; ng = 0;
    for (let k = 0; k < 3; k++) E[k] = 0; for (let q = 0; q < 3; q++) for (let k = 0; k < 3; k++) E[q] += (eye[k] - M[9 + k]) * M[3 * q + k] / S; const e = [E[0], E[1], E[2]];
    const NK = neckOf(L), brush = L.low ? (k, w, q, dry, fine, a, b) => sweep(k, w, q, dry, 2, a, b) : sweep, sp = Math.min(1, Math.max(0, P.spread)), pr = L.pri, se = L.sec, nf = se.n + pr.n;
    for (const side of [1, -1]) { // a wing: its leading edge out to the tip in one stroke, and then its feathers inward, each from near the shoulder out along the feathers that it stands for
      const base = side > 0 ? PART.right : PART.left; W.side = side; W.f = side > 0 || P.flapL === undefined ? P.flap : P.flapL; W.h = P.hand; W.tw = (P.twist || 0) * sp; W.x = lerp(0.036, 0.030, sp); W.y = lerp(0.052, 0.060, sp); W.z = lerp(0.020, 0.022, sp);
      const wx = lerp(0.016, L.wrist[0], sp), wy = lerp(0.034, L.wrist[1], sp), hx = wx + lerp(0.006, L.hand[0], sp), hy = wy + lerp(-0.055, L.hand[1], sp), g = m.wing; W.xw = wx; beat();
      for (let k = 0; k < g; k++) { if (!has(base + k)) continue; let a = 0, len = 0, rx = 0, ry = 0, n = 0; // its feathers: their root, their way and their length, more by the outer ones
        for (let i = 0; i < nf; i++) if (group(i, nf, g) === k) { const p = i >= se.n, w = ++n, t = p ? (i - se.n) / (pr.n - 1) : (i + 0.5) / se.n; a += w * (p ? lerp(-92 + 3 * t, lerp(pr.from, pr.to, Math.pow(t, 1.25)), sp) : lerp(-93 + 2 * t, lerp(se.from, se.to, t), sp)); len += w * (p ? pr.len[i - se.n] : se.len * lerp(0.92, 1, sp)); rx += w * (p ? lerp(wx, hx, t) : wx * t); ry += w * (p ? lerp(wy, hy, t) : wy * t); }
        n = n * (n + 1) / 2; a *= RAD / n; len /= n; rx /= n; ry /= n;
        if (k === 0) { const t = lerp(-89, pr.to + 5, sp) * RAD, l = pr.len[pr.n - 1]; world(wing(at3(0, 0, 0), 0.004, -0.004, 0.002)); world(wing(at3(0, 0, 0), wx * 0.55, wy * 0.72, 0.004)); world(wing(at3(0, 0, 0), wx, wy, 0.004)); world(wing(at3(0, 0, 0), hx, hy, 0.002)); world(wing(at3(0, 0, 0), hx + 0.55 * l * Math.cos(t), hy + 0.55 * l * Math.sin(t), 0)); world(wing(at3(0, 0, 0), hx + l * Math.cos(t), hy + l * Math.sin(t), -0.010)); brush(K, S * WIDE.wing, sd + side * (1 + k), 0.55, 4); }
        else { const c = Math.cos(a), s = Math.sin(a), q = 0.50 + 0.30 * k / g; for (const [u, v, d, h] of [[q, 0.05, -0.016, 0.003], [0.86, 0.22, -0.010, 0.005], [1.00, 0.55, 0, 0.001], [1.05, 1.12, 0, -0.014]]) world(wing(at3(0, 0, 0), rx * u + v * len * c, ry * u + d + v * len * s, h)); brush(K, S * WIDE.wing * (1 - 0.10 * k / g), sd + side * (1 + k), 0.62, 5); } } }
    W.side = 1;
    { const A = L.tail, g = m.tail; TL.y = A.y; TL.z = 0.002; TL.c = Math.cos(-(P.tailUp || 0)); TL.s = Math.sin(-(P.tailUp || 0)); // the tail: a fan of strokes from its root
      for (let k = 0; k < g; k++) { if (!has(PART.tail + k)) continue; const q = g > 1 ? 1 - 2 * k / (g - 1) : 0, a = -Math.PI / 2 + 1.25 * q * Math.max(P.fan, 0.16), l = A.len * (1.04 - A.round * (A.wedge ? Math.abs(q) : q * q)), c = Math.cos(a), s = Math.sin(a), b = 0.012 * q; world(tailPlan(at3(0, 0, 0), 0.012 * q, A.y + 0.018, 0)); world(tailPlan(at3(0, 0, 0), 0.013 * q + 0.5 * l * c + b, A.y + 0.5 * l * s, 0.002)); world(tailPlan(at3(0, 0, 0), 0.013 * q + l * c, A.y + l * s, -0.006)); brush(K, S * WIDE.tail * (g > 3 ? 0.88 : 1), sd + 20 + k, 0.62, 6); } }
    { const nr = L.rings.length, hd = has(PART.head), bd = has(PART.body), b = L.beak, y0 = L.rings[nr - 1][0], put3 = (i, s, sh) => world(rim(L, i, s, e, sh, at3(0, 0, 0)));
      if (hd || bd) { // one long stroke round the body: from the tail along one side, over the head, round the beak and back along the other side. A part of it that is still paper leaves its stretch out
        for (let i = 1; i < nr - 1; i++) put3(i, 1, i > NK ? 1.14 : 1); world(headAt(at3(0, 0, 0), 0, y0 + 0.30 * b.len, b.z + 0.006, 1)); world(headAt(at3(0, 0, 0), 0, y0 + 0.98 * b.len, b.z - 0.55 * b.hook, 1)); world(headAt(at3(0, 0, 0), 0, y0 + 0.62 * b.len, b.z - 0.012 - 0.45 * b.hook - 0.5 * (P.open || 0) * b.len, 1)); for (let i = nr - 2; i >= 1; i--) put3(i, -1, i > NK ? 1.14 : 1);
        const n = ng, k = NK - 1; if (hd && bd) brush(K, S * WIDE.body, sd + 40, 0.42, 3); else if (hd) brush(K, S * WIDE.body, sd + 40, 0.42, 3, k, n - 1 - k); else { const keep = []; for (let i = 0; i < n; i++) keep.push([G[i][0], G[i][1], G[i][2]]); brush(K, S * WIDE.body, sd + 41, 0.26, 3, 0, k); for (let i = 0; i < n; i++) at3(keep[i][0], keep[i][1], keep[i][2]); brush(K, S * WIDE.body, sd + 42, 0.26, 3, n - 1 - k, n - 1); } }
      if (bd) for (let q = 1; q < m.body; q++) { const s = q & 1 ? -1 : 1, sh = [0, 0.38, 0.30, 0.72, 0.66][q]; for (let i = NK; i >= 1; i--) put3(i, s, sh); brush(K, S * WIDE.more, sd + 50 + q, 0.70, 3); } // more weight: strokes along its breast and its back
      if (hd && P.level > 1 && L.hackle) trophies(P.level - 1, (a, b) => { world(headAt(at3(0, 0, 0), a[0], a[1], a[2], 0.8)); world(headAt(at3(0, 0, 0), b[0], b[1], b[2], 0.8)); brush(K, S * 0.011, sd + 90 + 7 * a[0], 0.05, 2); });
      if (hd && P.level > 1 && L.crown) { crown(P.level - 1, (a, b, d, e, t) => { for (const q of [e, t]) world(headAt(at3(0, 0, 0), q[0], q[1], q[2], 1)); }); brush(K, S * 0.0105, sd + 91, 0.08, 2); }
      if (hd) for (const s of [1, -1]) { const y = L.eye.y; let hw = 0, hz = 0; for (let i = 1; i < nr; i++) { const p = L.rings[i - 1], q = L.rings[i]; if (y >= p[0] && y <= q[0]) { const t = (y - p[0]) / (q[0] - p[0]); hw = lerp(p[2], q[2], t); hz = lerp(p[1], q[1], t); } } // the eye that looks this way: one dab
        headAt(X0, s * hw * 0.9, y, hz + 0.006, 1); headAt(X1, s * 0.95, 0.31, 0.1, -1); if ((e[0] - X0[0]) * X1[0] + (e[1] - X0[1]) * X1[1] + (e[2] - X0[2]) * X1[2] < 0.05) continue; world(headAt(at3(0, 0, 0), s * hw * 0.95, y - 0.010, hz + 0.003, 1)); world(headAt(at3(0, 0, 0), s * hw * 0.93, y + 0.003, hz + 0.001, 1)); brush(K, S * WIDE.eye, sd + 60, 0.05, 2); } }
    { const l = P.legs || 0, dn = P.down || DN, dz = dn[2], dy = dn[1]; for (const s of [1, -1]) { if (!has(s > 0 ? PART.legR : PART.legL)) continue; const hx = s * 0.021, hy = -0.030, hz = -0.030; // a leg: one stroke from the belly to the toes; more grip: a second one for the toes on the other side
      const J = l === 1 ? [[hx, hy, hz], [s * 0.024, hy + 0.040, hz - 0.044], [s * 0.026, hy + 0.098, hz - 0.056], [s * 0.030, hy + 0.116, hz - 0.082]] : l === 2 ? [[hx, hy, hz], [s * 0.026, hy + 0.030 * dy + 0.012, hz + 0.038 * dz], [s * 0.028, hy + 0.092 * dy, hz + 0.092 * dz], [s * 0.030, hy + 0.092 * dy - 0.034 * dz, hz + 0.092 * dz + 0.034 * dy]] : l === 4 ? [[hx, hy, hz], [s * 0.024, hy + 0.036, hz - 0.030], [s * 0.022, hy + 0.092, hz - 0.046], [s * 0.021, hy + 0.082, hz - 0.074]] : l === 5 ? [[hx, hy, hz], ...foot5(P, s, L.leg.toe, false, 0)] : l === 3 ? [[hx, hy, hz], [s * 0.031, hy + 0.016, hz - 0.018], [s * 0.037, hy + 0.004, hz - 0.044], [s * 0.030, hy - 0.012, hz - 0.066]] : [[hx, hy, hz - 0.006], [s * 0.022, hy - 0.026, hz - 0.012], [s * 0.020, hy - 0.066, hz - 0.004], [s * 0.022, hy - 0.092, hz - 0.012]];
      for (const p of J) world(at3(p[0], p[1], p[2])); brush(K, S * WIDE.leg * (l === 5 ? 0.52 : 1) * (L.leg.size || 1), sd + 70 + s, 0.22, 4);
      if (l === 5) { for (const w of m.legs > 1 ? [[true, 0], [false, 0.43], [false, -0.43]] : [[true, 0]]) { const q = foot5(P, s, L.leg.toe, w[0], w[1]); for (let i = 1; i < q.length; i++) world(at3(q[i][0], q[i][1], q[i][2])); brush(K, S * WIDE.leg * 0.42 * (L.leg.size || 1), sd + 80 + s + 3 * w[1], 0.22, 4); } } else if (m.legs > 1) { const f = J[2], u = J[3]; for (const p of [[f[0] - s * 0.004, f[1], f[2]], [f[0] + s * 0.020, 0.5 * (f[1] + u[1]) + (l === 2 ? 0.010 : 0), 0.5 * (f[2] + u[2])], [f[0] + s * 0.034, u[1] - (l === 2 ? 0.014 : 0), u[2]]]) world(at3(p[0], p[1], p[2])); brush(K, S * WIDE.leg, sd + 80 + s, 0.22, 4); } } }
    return [first, K.n - first];
  }
  // ---- The raven's stones (build 243), and the marks that the brush makes for them. A stone in a raven's claws and in the air is cut paper, as the raven is. When it meets the plane it is in our drawing: a stroke round it and two for its shade
  const STONE = c(0x9a958c), STONE2 = c(0x7c776f), STONE3 = c(0xb7b2a6), FOOT = [0.036, -0.032, -0.078]; // FOOT: where a foot's own middle is under the belly in the pose of legs 3 (shares of the span): the stone hangs under it
  const RED = 200, INK = 400; // a mark's paint, for the word of a stroke that names its part: the number and how strong it is (0 to 0.99; draw.wgsl's fsV)
  const GRIP = 0.012, wide = (P) => (P.rock > GRIP * P.span ? P.rock / P.span : 0); // build 245: how wide a stone one foot can hold (its radius, a share of the span). A wider one takes both feet: its radius as a share of the span, or 0. P.rock: the radius of the stone that the bird has (m)
  function footAt(P, side, r, o) { for (let i = 0; i < 9; i++) M[i] = P.R[i]; for (let i = 0; i < 3; i++) M[9 + i] = P.at[i]; S = P.span; o[0] = wide(P) ? 0 : side * FOOT[0]; o[1] = FOOT[1]; o[2] = FOOT[2] - 0.5 * r / P.span; return world(o); } // the middle of the stone that the right (1) or the left (-1) foot of a bird in this pose holds. r: the stone's radius (m)
  const FIST = [0, 0.056, -0.104]; // where the middle of a falcon's two clenched feet is in the pose of legs 4 (shares of the span)
  function fistAt(P, o) { const R = P.R, s = P.span; for (let i = 0; i < 3; i++) o[i] = P.at[i] + s * (R[i] * FIST[0] + R[3 + i] * FIST[1] + R[6 + i] * FIST[2]); return o; }
  function stone(buf, at, R, r, seed) { // a stone's cut paper into the buffer: a lump with flat faces, r its radius (m), R its turn. Its first vertex and its count
    const first = buf.n, n = 7, m = 5, V2 = [], hs = (i) => { const x = Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453; return x - Math.floor(x); }; B = buf; S = 1; for (let i = 0; i < 9; i++) M[i] = R[i]; for (let i = 0; i < 3; i++) M[9 + i] = at[i];
    for (let i = 0; i <= m; i++) for (let k = 0; k < n; k++) { const a = Math.PI * i / m, b = 2 * Math.PI * (k + 0.5 * (i & 1)) / n, q = i === 0 || i === m ? hs(i * 31) : hs(i * 31 + k), l = r * (0.86 + 0.24 * q); V2.push([1.10 * l * Math.sin(a) * Math.cos(b), 0.98 * l * Math.sin(a) * Math.sin(b), 0.90 * l * Math.cos(a)]); }
    const face3 = (a, b, d, col) => { const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], w = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; if (w[0] * a[0] + w[1] * a[1] + w[2] * a[2] < 0) for (let i = 0; i < 3; i++) w[i] = -w[i]; tri(a, b, d, a, b, d, w, col); };
    for (let i = 0; i < m; i++) for (let k = 0; k < n; k++) { const a = V2[i * n + k], b = V2[i * n + (k + 1) % n], o = i & 1 ? 1 : 0, d = V2[(i + 1) * n + (k + o) % n], e = V2[(i + 1) * n + (k + o + 1) % n], q = hs(200 + i * n + k), col = q > 0.72 ? STONE3 : q > 0.34 ? STONE : STONE2; if (i > 0) face3(a, b, d, col); if (i + 1 < m) { if (o) face3(b, e, d, col); else face3(b, d, e, col); } else face3(a, b, d, col); }
    B = null; return [first, buf.n - first]; }
  const pt = (p, u, a, v, b) => at3(p[0] + a * u[0] + b * v[0], p[1] + a * u[1] + b * v[1], p[2] + a * u[2] + b * v[2]), nrm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  function stoneInk(K, at, r, spin, seed, eye) { // the same stone in strokes: one round it, and two across its dark side
    const first = K.n, w = nrm([eye[0] - at[0], eye[1] - at[1], eye[2] - at[2]]), u = nrm(crs([0, 0, 1], w)), v = crs(w, u), h = (i) => { const x = Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453; return x - Math.floor(x); }; ng = 0; part = 0;
    for (let i = 0; i <= 13; i++) { const a = spin + 2 * Math.PI * (i / 12.4), l = r * (0.86 + 0.20 * h(i % 7)); pt(at, u, l * Math.cos(a), v, l * Math.sin(a)); } sweep(K, 0.50 * r, seed + 1, 0.34, 3);
    for (let q = 0; q < 2; q++) { for (let i = 0; i < 4; i++) { const a = -0.25 * Math.PI, x = (0.30 + 0.30 * q) * r, y = (-0.52 + 0.35 * i) * r * (1 - 0.25 * q); pt(at, u, x * Math.cos(a) - y * Math.sin(a), v, x * Math.sin(a) + y * Math.cos(a)); } sweep(K, 0.26 * r, seed + 3 + q, 0.62, 3); }
    return [first, K.n - first]; }
  function splash(K, at, n, t, size, seed, red) { // the moment of a hit: strokes of ink fly out from it, a few fat and more thin, and the ring's own red with them. t: 0 to 1 over its life; n: the way that the struck face looks; size: how far they fly (m)
    const first = K.n, w = nrm(n), u = nrm(crs(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w)), v = crs(w, u), h = (i) => { const x = Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453; return x - Math.floor(x); }, e = 1 - Math.pow(1 - t, 2.4), fade = Math.min(0.99, 1.5 * (1 - t)), N2 = red ? 20 : 13;
    for (let i = 0; i < N2; i++) { const own = i >= 13, fat = i < 4, a = own ? 2 * Math.PI * (i - 13 + 0.8 * h(i)) / 7 : fat ? 2 * Math.PI * (i + 0.75 * h(i)) / 4 : 2 * Math.PI * (i - 4 + 0.9 * h(i)) / 9, up = own ? 0.12 : 0.15 + 0.55 * h(i + 40), far = size * (own ? 0.8 + 0.5 * h(i + 20) : fat ? 0.45 + 0.35 * h(i + 20) : 0.6 + 0.8 * h(i + 20)), r1 = far * (0.24 + 0.76 * e), r0 = far * (0.10 + 0.86 * Math.max(0, (t - 0.18) / 0.82)); if (r1 - r0 < 0.02 * size) continue;
      const d = [0, 1, 2].map((q) => u[q] * Math.cos(a) + v[q] * Math.sin(a)), bend = 0.10 * (h(i + 80) - 0.5) * far; ng = 0; part = (own ? RED : INK) + fade; for (let k = 0; k <= 3; k++) { const l = r0 + (r1 - r0) * k / 3, b = bend * Math.sin(Math.PI * k / 3); at3(at[0] + d[0] * l + w[0] * up * l * (1 - 0.35 * l / far) + b * v[0], at[1] + d[1] * l + w[1] * up * l * (1 - 0.35 * l / far) + b * v[1], at[2] + d[2] * l + w[2] * up * l * (1 - 0.35 * l / far) + b * v[2]); }
      sweep(K, size * (own ? 0.045 : fat ? 0.085 + 0.04 * h(i + 60) : 0.022 + 0.022 * h(i + 60)) * (1 - 0.5 * t), seed + 20 + i, fat ? 0.36 : 0.6, 3); }
    return [first, K.n - first]; }
  const SP = inks(400), EYE = [0, 0, 0];
  function spots(kind, P) { // where each part of a bird is in the world, from its strokes: [the part, x, y, z] each. For what aims at it and what hits it
    const o = [], all = [1 << PART.head, ALL & ~(1 << PART.head)], ink = P.ink, lost = P.lost; P.lost = 0; for (let k = 0; k < 3; k++) EYE[k] = P.at[k] + 3 * P.span * P.R[6 + k];
    for (const a of all) { P.ink = a; SP.n = 0; strokes(SP, kind, P, EYE); let was = -1, n = 0, q = null; const end = () => { if (q) { q[1] /= n; q[2] /= n; q[3] /= n; o.push(q); } }; for (let i = 0; i < SP.n; i++) { const f = i * PIECE, b = SP.f[f + 27]; if (b !== was) { end(); was = b; n = 0; q = [b, 0, 0, 0]; } for (let k = 0; k < 3; k++) q[1 + k] += SP.f[f + k]; n++; } end(); }
    P.ink = ink; P.lost = lost; const seen = new Map(); for (const q of o) if (!seen.has(q[0])) seen.set(q[0], q); return [...seen.values()]; }
  function lay(k) { slot = k; } // the boxes and sheets from now on lie in the frame of place k of the table of turns (0: in the world)
  function box(buf, a, b, h, col) { // a stick (or a string) of the world into the buffer: a bar from a to b with half its width h (m)
    B = buf; S = 1; M.fill(0); M[0] = M[4] = M[8] = 1; tube(a, b, h, h, 4, col, 0); B = null;
  }
  // The mark of a coming hit (build 258; its feathers build 262: Tony, 2026-12-26: "The dial is a little large and a little rough. Needs to look like feathers a little."): a wreath of 12 cut feathers lies round the place, turned as the plane is, and each one folds and pales as its share of the time is over, from the nose round to the right. The feathers of the time in which the aim is locked, the last third, are red from the start. An arrow with a feather tail comes down in the middle, and it touches the plane as the hit does. The wreath does not hold still (Tony: "it should have an instability to it, like a pulse of the ring diameter and the pieces move apart and together"): each feather goes out and back along its own way and turns a little as it goes, faster and further as the hit comes. Build 263 (Tony, 2026-12-26: "As if goes down tge feathers turn to point quil in from how they are now."): each feather turns round its middle as the time goes down, from the lean of the wreath until its quill points at the place of the hit
  const DIAL = { n: 12, r: 0.785, lean: 0.79, long: 0.66, wide: 0.30, tent: 0.10, fold: 0.62, out: [0.10, 0.24], beat: [1.4, 4.5], own: 0.22, ruff: 1.1 }, ARROW = { tip: 0.05, way: 1.6, head: [0.13, 0.30], shaft: 0.035, tall: 1.10, vane: [0.62, 0.17] }; // in shares of the dial's own radius: where a feather's middle stands, how far it leans from the way out to the way round as the warning starts (rad; build 263: none of it is left at the hit), its length, its width and how high its shaft stands over its edges; fold: the width of a folded one, of an open one's. out: how far a feather goes out, before the lock and after it; beat: how often in a second, at the warning's start and at the hit; own: how much of that way each one goes in a time of its own; ruff: how far it turns with that (rad to each share, less and less as the lean goes). The arrow: its tip over the plane at the hit, how far it comes down, its head's radius and height, half of its shaft's width, its length, and where its tail begins and how wide that is
  const VANE = [[0, 0.04, 0.04], [0.20, 0.05, 0.05], [0.27, 0.36, 0.24], [0.46, 0.50, 0.38], [0.62, 0.52, 0.40], [0.64, 0.36, 0.40], [0.80, 0.46, 0.34], [0.92, 0.27, 0.20], [1, 0.02, 0.02]], QUILL = [86, 48, 24], PALE = [176, 164, 142]; // a feather's outline: how far along its shaft, and how far it reaches to its one side and to its other, in shares of its width (a flight feather's one side is the narrower one, and its other side has a split). QUILL and PALE: the colors of its shaft, open and folded
  function stir(q, i) { // how far feather i is out now, in shares of the dial's radius: from the flight's own time, so slow motion slows it too
    const D = DIAL, g = q.all - q.left, u = 2 * Math.PI * (D.beat[0] + (D.beat[1] - D.beat[0]) * 0.5 * g / q.all) * g, e = Math.min(1, Math.max(0, (g - q.free) / 0.15)), A = D.out[0] + (D.out[1] - D.out[0]) * e; return A * (0.5 - 0.5 * Math.cos(u) + D.own * Math.sin(1.7 * u + 2.4 * i)); }
  function coming(buf, at, R, s, q) { // R: the plane's turn (its right, ahead and up), s: the dial's radius (m). q: left and all, the seconds until the hit and from the first warning; free, those before the lock; red, the lock; by, how far the plane is out from under it (1: a miss); small: no dial. pale: it misses, and the arrow stands outside of the dial. col: its colors: before the lock, after it, a folded feather, an arrow that misses, and the dark orange of the bands
    const first = buf.n, D = DIAL, A = ARROW, gone = q.all - q.left, C = q.col, hot = q.pale ? C[3] : q.red ? C[1] : C[0], side = q.pale ? C[3] : C[4], off = Math.min(1, 1.5 / Math.max(1e-6, Math.hypot(q.by[0], q.by[1]))); B = buf; S = s; for (let i = 0; i < 9; i++) M[i] = R[i]; for (let i = 0; i < 3; i++) M[9 + i] = at[i];
    const face = (P4, m, col) => { const e = P4[1].map((x, i) => x - P4[0][i]), f = P4[2].map((x, i) => x - P4[0][i]), n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], g = P4.map((p) => p.map((x, i) => x - m[i])); if (n[0] * g[0][0] + n[1] * g[0][1] + n[2] * g[0][2] < 0) for (let i = 0; i < 3; i++) n[i] = -n[i]; tri(P4[0], P4[1], P4[2], g[0], g[1], g[2], n, col); if (P4.length > 3) tri(P4[0], P4[2], P4[3], g[0], g[2], g[3], n, col); }; // m: the middle of its body
    const plume = (p, d, w, u, long, wide, tent, col, band, from, quill) => { // a feather from p along d, w to its side and u up: two halves that slope down from its shaft, in bands of two colors. from: the first piece of its outline
      const m = p.map((x, k) => x + 0.55 * long * d[k] - 0.5 * wide * u[k]), on = (e, x, z) => p.map((y, k) => y + long * e * d[k] + x * w[k] + z * u[k]); for (let e = from; e < VANE.length - 1; e++) { const a = VANE[e], b = VANE[e + 1], k = e === 2 || e === 4 || e === 5 ? band : col, z0 = tent * Math.min(1, 4 * (1 - a[0])), z1 = tent * Math.min(1, 4 * (1 - b[0])); face([on(a[0], 0, z0), on(b[0], 0, z1), on(b[0], b[1] * wide, 0), on(a[0], a[1] * wide, 0)], m, k); face([on(a[0], 0, z0), on(b[0], 0, z1), on(b[0], -b[2] * wide, 0), on(a[0], -a[2] * wide, 0)], m, k); } const z = tent + 0.04, h = 0.022; face([on(0, -h, 0.02), on(0, h, 0.02), on(0.2, h, z), on(0.2, -h, z)], m, quill); face([on(0.2, -h, z), on(0.2, h, z), on(0.93, 0.004, 0.05), on(0.93, -0.004, 0.05)], m, quill); };
    if (!q.small) for (let i = 0; i < D.n; i++) { const a = (i + 0.5) * 2 * Math.PI / D.n, f = Math.min(1, Math.max(0, i + 1 - gone * D.n / q.all)), old = q.pale || f === 0, col = old ? C[2] : (i + 0.5) * q.all / D.n > q.free ? C[1] : C[0], go = stir(q, i), r = D.r + go, t = a + (D.lean - D.ruff * go) * q.left / q.all, d = [Math.sin(t), Math.cos(t), 0], h = 0.5 * D.long; plume([r * Math.sin(a) - h * d[0], r * Math.cos(a) - h * d[1], 0.01], d, [d[1], -d[0], 0], [0, 0, 1], D.long, D.wide * (D.fold + (1 - D.fold) * f), D.tent * f, col, old ? col : C[4], 0, old ? PALE : QUILL); }
    const k9 = q.small ? 0.8 : 1, x = off * q.by[0], y = off * q.by[1], z = A.tip + (q.small ? 0.7 : 1) * A.way * q.left / q.all, ring4 = (r, h) => [0, 1, 2, 3].map((k) => [x + (k === 0 ? r : k === 2 ? -r : 0), y + (k === 1 ? r : k === 3 ? -r : 0), h]), h1 = z + k9 * A.head[1], h2 = z + k9 * A.tall, a = ring4(k9 * A.head[0], h1), b = ring4(k9 * A.shaft, h1), d = ring4(k9 * A.shaft, h2), t = [x, y, z], m1 = [x, y, h1 - 0.06], m2 = [x, y, 0.5 * (h1 + h2)];
    for (let k = 0; k < 4; k++) { const e = (k + 1) & 3; face([a[k], a[e], t], m1, k & 1 ? side : hot); face([b[k], b[e], d[e], d[k]], m2, side); } face(a, m1, hot); const h0 = z + k9 * A.vane[0], l9 = 1.25 * (h2 - h0) + 0.1; for (const w of [[0.94, 0.34, 0], [0.34, -0.94, 0]]) plume([x, y, h0], [0, 0, 1], w, [w[1], -w[0], 0], l9, 2 * k9 * A.vane[1], 0.02, hot, side, 1, QUILL); B = null; return [first, buf.n - first]; }
  function sheet(buf, q, col) { // a paper square of the world into the buffer: its four corners in turn
    B = buf; S = 1; M.fill(0); M[0] = M[4] = M[8] = 1; const m = [0, 1, 2].map((i) => (q[0][i] + q[1][i] + q[2][i] + q[3][i]) / 4), o = q.map((p) => [p[0] - m[0], p[1] - m[1], p[2] - m[2]]);
    const e = [q[1][0] - q[0][0], q[1][1] - q[0][1], q[1][2] - q[0][2]], f = [q[3][0] - q[0][0], q[3][1] - q[0][1], q[3][2] - q[0][2]], n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
    tri(q[0], q[1], q[2], o[0], o[1], o[2], n, col); tri(q[0], q[2], q[3], o[0], o[2], o[3], n, col); B = null;
  }
  return { STRIDE: STRIDE, PIECE: PIECE, LOOKS: LOOKS, PART: PART, ALL: ALL, MIX: MIX, roll: roll, own: own, make: make, turn: turn, TURNS: TURNS, inks: inks, draw: draw, strokes: strokes, spots: spots, beakTip: beakTip, GRIP: GRIP, footAt: footAt, fistAt: fistAt, palmAt: palmAt, stone: stone, stoneInk: stoneInk, splash: splash, RED: RED, INK: INK, box: box, sheet: sheet, lay: lay, coming: coming, stir: stir, DIAL: DIAL };
})();
