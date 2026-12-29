// The chests that the birds leave, and their feathers (build 262; spec 5.8). Tony, 2026-12-26: "I need a loot chest with stuff to appear after each bird. A chest and counter. I open them individually or as a pile." and "I'll put you in charge of loot feather color and performance
// on the plane.  Not the instance items the natural paper." So a chest holds feathers and the plane's own parts (bands, sticks, paper), and no weapon and no card.
// - A chest is one number (word): the bird's kind, its level, whether it was beaten, the strokes that it lost, and its dice. What is in it follows from that number alone (inside), so the log keeps a chest as one input (kind 26 of proc/inputs.js), a replay opens the same one, and the page can show the contents at the tap
// - A bird leaves one when its visit ends: when it is beaten, or when it flies off after it attacked (proc/birds.js's pays). The flight keeps them in a pile (Wn.pk's box: proc/pickups.js), up to MOST. One more opens the oldest by itself, so none is lost
// - The feathers: three make one square ("Feathers from birds replace paper at 125% (three feathers to a square)", spec 9.1). Each kind has its own grip and weight (VANE), so a plane that wears the feathers of its fights flies by them. The spider builds and mends with them before she takes paper, and with nothing else to do she
//   dresses the wing and the tail in them, from the tips in (proc/spider.js's dress), a feather square in the place of a paper one, and the paper goes back on board
// - In the step a square's material lies in the upper bits of its count of builds (particle/frame.wgsl's cntAt): bits 0 to 11 the count, 12 to 15 the kind (0 paper), 16 to 23 its seams' share over paper's (/128), 24 to 31 its weight over paper's, less 1 (/128, signed). So plain paper has 0 there, and the step needs no table of kinds
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.loot = (function () {
  'use strict';
  const KINDS = ['paper', 'starlings', 'merlin', 'raven', 'falcon', 'bald', 'eagle', 'pelican'], N = KINDS.length; // the number of a kind is its place here. The snapshot and the log hold these numbers, so a new kind goes to the end
  // each kind's feather against paper: how much energy tears its seams (paper's: 1), and its weight (paper's: 1). Claude's numbers, on Tony's word. The spec's 125% is the merlin's grip. Each has its own best side, as each bird has: a starling's is the lightest, a raven's holds on but weighs more than paper, a falcon's is made for speed, a bald eagle's is strong, the golden eagle's, a boss's, is the best of all, and a pelican's is a little of both: more grip, and lighter than paper
  const VANE = { starlings: { grip: 1.10, weight: 0.40 }, merlin: { grip: 1.25, weight: 0.75 }, raven: { grip: 1.80, weight: 1.20 }, falcon: { grip: 1.55, weight: 0.60 }, bald: { grip: 2.10, weight: 0.90 }, eagle: { grip: 2.60, weight: 0.50 }, pelican: { grip: 1.40, weight: 0.80 } };
  const SQUARE = 3, MOST = 24, WORDS = 32; // the feathers of a square, the chests of a pile, and the words that a snapshot's header has for both
  // what a chest holds, by the bird's points (proc/waves.js: its tier times its level): (1 + points) squares of its feathers, twice that when it was beaten, and one feather more for each stroke that it lost; and one find for each PER points, at least one and at most FINDS: up to BANDS bands, or up to PARTS times 5 sticks or squares. Claude's numbers
  const PER = 4, FINDS = 8, BANDS = 3, PARTS = 3;
  const MAT = KINDS.map((k, i) => { if (!i) return 0; const v = VANE[k], g = Math.round(128 * (Math.sqrt(v.grip) - 1)), w = Math.round(128 * (v.weight - 1)); return i | (g << 4) | ((w & 255) << 12); }); // each kind's material as the step gets it (word 95 of a step's inputs): the upper 20 bits of a square's count
  const kindOf = (c) => (c >>> 12) & 15, gripOf = (c) => 1 + ((c >>> 16) & 255) / 128, weightOf = (c) => 1 + (c >> 24) / 128, built = (c, mat) => ((((c + 1) & 0xfff) | (mat << 12)) >>> 0); // of a square's count: its kind, its seams' share over paper's, its weight over paper's; and the count after one more build, of the material mat (particle/frame.wgsl's seamShare, masJ and grwS)
  function word(kind, level, beat, lost, dice) { return KINDS.indexOf(kind) | (level << 3) | ((beat ? 1 : 0) << 7) | (Math.min(31, lost) << 8) | ((dice & 2047) << 13); } // 24 bits, so an input's f32 holds it
  function open(w) { return { kind: KINDS[w & 7], level: (w >> 3) & 15, beat: ((w >> 7) & 1) === 1, lost: (w >> 8) & 31, dice: (w >> 13) & 2047 }; }
  const none = () => ({ feathers: new Uint32Array(N), bands: 0, sticks: 0, paper: 0, n: 0 }); // the contents of n chests
  function inside(w, sum) { // the contents of the chest w, added to sum (or alone)
    const q = open(w), out = sum || none(), p = FBF.waves.TIER[q.kind] * q.level, h = (i, k) => FBF.valley.hash2(w, i, k); out.feathers[w & 7] += SQUARE * (1 + p) * (q.beat ? 2 : 1) + q.lost; out.n++;
    for (let i = 0; i < Math.min(FINDS, 1 + Math.floor(p / PER)); i++) { const what = Math.min(2, Math.floor(3 * h(i, 91))), u = h(i, 93); if (what === 0) out.bands += 1 + Math.min(BANDS - 1, Math.floor(BANDS * u)); else out[what === 1 ? 'sticks' : 'paper'] += 5 * (1 + Math.min(PARTS - 1, Math.floor(PARTS * u))); } return out;
  }
  function make(P) { P.fe = new Uint32Array(N); P.box = new Uint32Array(MOST); P.nb = 0; P.opened = 0; return P; } // in the flight's inventory (proc/pickups.js's make): fe the feathers of each kind, box the pile, the oldest first, nb their count, opened how many it opened up to now
  function reset(P) { P.fe.fill(0); P.box.fill(0); P.nb = 0; P.opened = 0; }
  function first(P, sum) { const w = P.box[0]; P.box.copyWithin(0, 1, P.nb); P.box[--P.nb] = 0; P.opened++; return inside(w, sum); } // the oldest chest of the pile opens
  function step(P, c) { // the chests that come and that open in a step (kind 26: proc/inputs.js's c[142..151]). The feathers go into the inventory here, and the rest comes back for the keeper's pool (null: nothing opened)
    let sum = null; for (let i = 0; i < c[142]; i++) { if (P.nb === MOST) sum = first(P, sum); P.box[P.nb++] = c[143 + i]; }
    for (let i = 0; i < c[147]; i++) for (let n = c[148 + i] > 0 ? Math.min(1, P.nb) : P.nb; n > 0; n--) sum = first(P, sum);
    if (sum) for (let k = 1; k < N; k++) P.fe[k] += sum.feathers[k]; return sum;
  }
  const squares = (fe) => { let n = 0; for (let k = 1; k < N; k++) n += Math.floor(fe[k] / SQUARE); return n; }; // how many squares the feathers make
  function best(fe, twin, least, last) { // the feather for a square: its twin's kind on the other side of the plane, so both sides match, or the kind of the one before (last), so a kind makes a band of its own color, or the kind with the most of it. 0: none has enough (least squares of it)
    if (twin > 0 && fe[twin] >= SQUARE) return twin; if (last > 0 && fe[last] >= SQUARE * least) return last; let k = 0; for (let i = 1; i < N; i++) if (fe[i] >= SQUARE * least && (k === 0 || fe[i] > fe[k])) k = i; return k; }
  function save(P, u, o) { u.fill(0, o, o + WORDS); for (let k = 1; k < 8; k++) u[o + k - 1] = k < N ? P.fe[k] : 0; u[o + 7] = P.nb + 256 * P.opened; u.set(P.box, o + 8); } // into a snapshot's header, WORDS from word o: seven kinds, the counts, the pile
  function load(P, u, o) { reset(P); for (let k = 1; k < N; k++) P.fe[k] = u[o + k - 1]; P.nb = Math.min(MOST, u[o + 7] & 255); P.opened = u[o + 7] >>> 8; P.box.set(u.subarray(o + 8, o + 8 + MOST)); }
  return { KINDS: KINDS, VANE: VANE, SQUARE: SQUARE, MOST: MOST, WORDS: WORDS, MAT: MAT, kindOf: kindOf, gripOf: gripOf, weightOf: weightOf, built: built, word: word, open: open, inside: inside, none: none, make: make, reset: reset, step: step, squares: squares, best: best, save: save, load: load };
})();
