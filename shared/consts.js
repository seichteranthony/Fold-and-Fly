// The numbers of the skeleton and of M1's step. PHYS (shared/phys.js) holds build 94's numbers; CTRL comes in with the modules that use it.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.TIME = {
  rate: 120,     // physics steps a second of game time (build 94)
  scale: 0.6,    // game time at 60% of real time (build 94). Only the lag below takes it now
  top: 1,        // build 226 (Tony, 2026-12-24, 17:45, his final numbers from the sound lab: "Slowest 13%, Normal 100%"). Builds 217 to 225: 1.02 and 0.03. Build 217 (Tony, 2026-12-24, 02:31, with a picture of his options: "These are optimal values btw. These should be defaults but not free parts."): the options' two pips of the game's speed at the start, as shares of real time: normal play
  slow: 0.13,    // and the deepest slow motion
  kmax: 4,       // at most this many steps in one frame; past it, game time slows and no step is skipped
  inFlight: 4    // at most this many frames on the GPU; past it, the pacer skips a draw and game time waits
};
FBF.PACE = {
  late: 1.5,     // a drawn frame is late when it comes this many frame times after the last one, or more
  window: 120,   // the ladder looks at this many drawn frames
  up: 6,         // more late frames than this in the window raise N by one
  calm: 5,       // s at a raised N with no late frame before N comes down by one
  headroom: 1,   // and only while the faster rate's own GPU load (its steps a refresh at the GPU's own time a step, and its draws) is less than this share of its frame time (Tony's call 2A at build 122; build 247: 1, up to build 246 0.8. Before: 0.4, with the slower rate's whole frame held against it, which no frame at 30 fps met)
  floor: [30, 24] // the slowest frame rate: 30 fps on a 60 Hz screen, 24 fps on a 120 Hz screen (spec 14.2)
};
FBF.TIME.lag = Math.ceil(2 * FBF.TIME.rate * FBF.TIME.scale / Math.min(FBF.PACE.floor[0], FBF.PACE.floor[1]) - 1e-9); // the logic at step s reads the summary of step s - lag (Tony's call A at build 123): two frames
// of steps at the slowest rate on the pacer's ladder (24 fps, 3 steps a frame at the game's 72 steps a second), so 6. A frame's summaries come back before the frame after next, so a frame at any rate on
// the ladder can run all its steps. Before build 125: 4, from a probe at 60 fps, which held a frame at 30 fps to 2 of its 2.4 steps (83% of the game's pace) and one at 24 fps to 2 of 3 (67%)
FBF.FN = { ts: 0, now: 1, dt: 2, alpha: 3, aspect: 4, gpuStep: 5, iv: 6, cpu: 7, ansMs: 8, ansGpu: 9, told: 10, ansStep: 11, follow: 12, flap: 13, ansDraw: 17, eye: 18, floor: 22, show: 25, age: 26, seen: 27, ansVis: 28, pace: 29, scale: 30, pull: 31, crash: 32, crashN: 33, ansPip: 34, split: 35, step: 36, load: 37, fits: 38, n: 39 }; // the frame's numbers in one Float64Array (main.js's G.fn): on the frame path a number crosses a call in it, never as an argument or a return, so V8 boxes none, whatever it inlines (the perf spec: no allocation in the frame loop) flap: the four surfaces' angles as the newest step takes them (4 numbers); ansDraw: the draw's pass in an answer (ms); split (build 205): the place between the wing's two halves that the newest step takes (bays); ansVis (build 150): the pass after it that says what shows (ms); ansPip (build 198): the bird camera's window's pass (ms); eye: the eye's place and the field of view (4 numbers); floor: in a cruise, the plane's place in whole meters (x, y) and its smoothed height (3 numbers), for the floor's picture; show: the game time that the frame shows (s); age: how old the newest summary is then (s of game time), for the view (build 139); step (build 208): the newest step that the frame draws, for the GPU's aim
FBF.TAP = { // the double tap's cut (build 141; spec 9.3). Play-feel numbers, Claude's to choose until Tony uses them: the report of build 141 lists them
  hold: 0.3,     // s: a tap is a touch that lifts within this time
  travel: 0.03,  // of the screen's short side: and that moves less than this
  gap: 0.4,      // s: a double tap's second touch lands within this time of the first tap's lift
  near: 0.06,    // of the screen's short side: and within this of the first tap's place
  reach: 0.05    // of the screen's short side: the tap is on the plane when one of the plane's joints shows this near it
};
FBF.FLAP = { // the flaps' control (build 132; spec 9.3). Play-feel numbers, Claude's to choose until Tony flies them: the report of build 132 lists them
  groups: 5,     // the angles that a step gives its spars: 0 the wing's left half, 1 its right half, 2 the tail, 3 the fins, 4 the wing's spar at the place between its halves (it takes an angle between 0 and 1)
  // Build 205 (Tony, 2026-12-22, 11:40: "two props is an equal balanced plane"): the wing's two halves are the halves of the wing that stands. Builds 132 to 204 parted them on the design's middle line, so on
  // a plane with two engines, the middle hull and the right one, the right half was twice the left one. The split is that place, in bays from the design's middle line: half a wing span as it stands on each
  // side (proc/grown.js's split). A spar left of it takes the left angle, and one right of it the right angle. The one spar within half a bay of it takes an angle between the two, by its way across the split
  split: 3,      // bays a second of game time: how fast the split that acts moves to the split of the plane as it stands, so a spar that changes sides turns as smoothly as a pull does
  limit: 20,     // degrees: a surface's largest angle either way (the rudder's lean of spec 9.4)
  rate: 60,      // degrees a second of game time: how fast a surface's angle moves toward its pull, and back to the trim. At this rate the glue at a spar's root bends 5 mrad, of 29 at its break
  drag: 0.25,    // of the screen's short side: the finger's travel for the full angle. The angle grows with the square of the travel (proc/touch.js's move)
  ring: 0.8,     // of that travel: the tail's stick, from its center to its border (build 320; Tony, 2026-12-29: "The circle should be a little smaller. Like 80% size.")
  snap: 0.12,    // of the stick's two ways (build 318): a pull within 7 degrees of straight up, down or to a side goes that way alone
  reach: 0.2,    // of the screen's short side: how near a strip a touch must come to take its control (0.12 up to build 243: 49 px on Tony's phone, and a touch that landed 60 px away did nothing and showed nothing)
  words: function (a, ao, P, o, sp) { // a step's flap inputs (LAYOUT.step's words 28-37) from the four surfaces' angles at a[ao..] (rad) and the split sp (bays; none: 0): for each of the five groups cos a - 1 and sin a,
    // into P at o. Returns the rib at the split (word 42), whose spar takes the fifth
    const r = Math.round(sp || 0), t = 0.5 + r - (sp || 0);
    for (let g = 0; g < 5; g++) { const x = g < 4 ? a[ao + g] : a[ao] + t * (a[ao + 1] - a[ao]), sh = Math.sin(0.5 * x); P[o + 2 * g] = -2 * sh * sh; P[o + 2 * g + 1] = Math.sin(x); }
    return r;
  },
  pair: function (g, rib, r) { return g > 1 ? g : rib < r ? 0 : rib > r ? 1 : 4; }, // the group of a spar: g its surface (0 the wing, 2 the tail, 3 the fins), rib its place along the wing (proc/frame.js's flaps), r the rib at the split
  angle: function (a, g, rib, sp) { const r = Math.round(sp || 0), k = g > 1 ? g : rib < r ? 0 : rib > r ? 1 : 4; return k < 4 ? a[k] : a[0] + (0.5 + r - (sp || 0)) * (a[1] - a[0]); } // and that spar's angle (rad), for the CPU's trim
};
FBF.LEVEL = { // the plane's own hold on its flight: the wing's strips hold the bank (build 162; Tony's call A at build 161), and the tail's hold the attack (build 240). Made anew at build 244 (spec 9.4), after Tony's words on build 241 (2026-12-25, 18:46: "The flight controls feel really unresponsive.", "I'm always spinning
  // out trying to climb now, the trim solver?"). The auto trim measures how the plane as it stands answers its strips (proc/trim.js: ease, hang, stiff), so these numbers are the same for each plane. Claude's numbers, from the flights of tools/fly_rigid.js on all 27 planes, until Tony flies them
  // the wing
  roll: 3,       // 1/s: how fast a bank goes back once no finger holds it: the strips roll the plane by this many degrees a second for each degree of bank, as far as they reach, and on top of that they hold what a turn asks of them (up to build 242 half a degree of strip a degree of bank on every plane: too little for a wide one, which turned on)
  still: 2,      // s: in about this time a bank that stays, what the trim missed, is gone too (the walk)
  comes: 3,      // degrees a second: while the bank goes back faster than this the walk waits, so it does not wind up and swing the plane past level
  band: 6,       // degrees: the walks read no more bank, and no more attack, than this
  most: 20,      // degrees: the largest strip angle against a bank
  quick: 8,      // 1/s: a finger on the wing rolls a wide plane as fast as the start plane, as far as its strips reach: its pull counts for more strip on a plane that a strip rolls slower than this (the start plane: 8.5, five engines: 2.3)
  bank: 55,      // degrees: the farthest that a finger banks the plane,
  share: 0.9,    // or this share of the bank that its strips can still bring back, when that is less
  soft: 12,      // degrees: a finger's pull fades over this much bank before that end
  // the tail's stick (build 318)
  turn: 15,      // degrees: the bank into the turn that the wings hold at the full rudder. With the rudder's own roll the plane banks about 20 to 25 degrees, and it turns two to three times as fast as by the rudder alone (tools/fly_rigid.js)
  from: 0.36,    // of the rudder's full pull (0.6 of the finger's travel): where the wings begin to join it
  own: 0.05,     // of the elevator's full pull: under this the plane holds its path itself, more and more, down to all of it at no pull
  // the tail
  nose: 0.5,     // degrees of strip for a degree of attack off its place, at the least. With the plane's own stiffness it makes 1 at the least, so a tail-heavy plane stands as firm as another
  lead: 0.15,    // s: the strips read ahead by how fast the attack moves
  walk: 0.5,     // 1/s: and what stays off its place walks away at this rate
  way: 0.3,      // degrees of attack for a degree of path off the climb that the thrust gives: it stops the swing between speed and height
  up: 1,         // degrees: as far over the trim's attack as the path lifts it (the wing gains lift for 4 to 6 degrees past the trim, and then it stalls)
  down: 12,      // degrees: and as far under it
  climb: 20,     // degrees: the steepest climb that the plane takes by itself. What the engines give past that makes it faster, so its strips have more force. (Up to build 242 it stood its nose up for all of the thrust: the light plane with two engines went past the vertical at full throttle and fell over)
  ceil: 0.3,     // 1/s: how fast the attack goes down while the path is steeper than that
  unload: 0.1,   // degrees of attack down for each degree of strip that a bank asks for past the strips' reach: the nose goes down, the turn opens and the speed gives the strips their force back
  pull: 5,       // degrees: the most attack that a finger on the tail adds,
  push: 12,      // degrees: and the most that it takes away
  steep: 40,     // degrees: the steepest path to which that finger takes the plane,
  loop: 0.7,     // while its pull is under this share of the full one. A longer pull goes on through a loop (build 246, Tony's "B."). Without this line between them a pull of a tenth already took the plane with two engines over its back at full throttle, and it fell off the top (tools/fly_rigid.js)
  // the speeds along the nose (m/s)
  air: 3.4,      // the walks have their full rate from this speed on (build 205: about the level flight of the small planes), and under it the rate goes with the speed's square. Under half of it they go back to 0 in about a second: a plane that stands on its wheels cannot roll, and what walked there would bank it at its take-off
  firm: 2.6,     // the tail's hold has its full strength from this speed on
  slow: 2,       // and the wing's from this one
  ease: 1.2,     // 1/m: the roll of a plane for which no trim is known yet (proc/trim.js's ease)
  hang: 1.5      // degrees of strip for a degree of bank: no turn asks for more than this
};
FBF.LEAVE = { // the leave off the screen (build 150; spec 5.4). Claude's numbers, and the report of build 150 lists them
  grace: 120,    // steps (1 s of game time): what did not show in any frame drawn in this time leaves the step
  gap: 60        // steps (half a second of game time, as spec 5.7 reads Tony's rule of 2026-12-12: "changes a half second apart") at least between two leaves: one change at a time
};
FBF.SNAP = { every: 2, save: 10 }; // s of real time between snapshots of the flight, and between writes of the newest snapshot to storage
FBF.KEEP = {     // M1's stand-in for the game logic and the input, until the flight (M2): the keeper holds the frame near a home that wanders, and a touch kicks the left wing tip
  pull: 4, damp: 2.8, // the keeper: 1/s^2 toward home, and 1/s on the center's velocity
  wander: 240, reach: 0.8, // steps between new homes, and m from the start a home may lie
  pulse: 0.6,    // m/s: a touch's kick on the left wing tip
  seed: 20261208 // the random source's seed
};
FBF.SOLVE = {    // M1's step (spec 5.7; tools/frame_lab.py's step_ngs): BDF2, solved joint by joint with the cell tree's rest levels
  rounds: 2,     // a sweep and a coarse correction, this many times a step, then a last sweep
  start: 5,      // the start's points, evenly spaced on the line from the shape carried rigidly toward the predicted places (0) to those places (1); 8 at most
  halve: 4,      // a joint's Newton step tries this many lengths: 1, 1/2, 1/4, 1/8, else no move
  lineHalve: 5,  // a coarse correction tries this many lengths: 1 to 1/16, else no move; 7 at most
  wide: 9,       // build 227: the levels of the blocks' solve that run a workgroup a block, each in a dispatch of its own on the way down and one on the way back (build 373); the levels after them run in one workgroup (particle/engine.js). The self test measures it on each device (proc/device.js). Build 231: 9, by the phone's own times on the game's frame (a solve in flight, ms: 3 levels 1.64, 6 levels 1.39, 9 levels 1.25, all 27 1.33; on the ground 6 levels 1.51 and 9 levels 1.40)
  leaf: 12,      // a cell of the wing, a tail or a fin, a block of the coarse correction, comes from this many sticks at most (build 94's cell tree)
  whisker: 1e-5, // build 94's whisker on the turns: this share of the largest turn stiffness (Claude's number; 1e-6 up to build 254: below the rounding of a loose wheel's block, 3e-6 N m, so its turn came out with no number and the whole plane's coarse correction with it)
  touch: {       // contacts in a world (spec 5.5): a point within margin of a surface on the slot's move is a contact (m); a joint keeps its 3 nearest planes; friction rounds off
    margin: 0.002, planes: 3, slide: 0.01, // below slide (m/s) of sideways speed
    under: 1e-4,   // build 208: m; a joint that the spider built deeper under the ground than this does not touch it until the plane has carried it out (a contact at rest is 5 to 50 um deep)
    fine: 7        // an impact's slot is h / 2^j, j at most fine (build 122): within the margin each approaching contact moves at most one margin a slot, so a 30 m/s approach takes h / 128
  }
};
