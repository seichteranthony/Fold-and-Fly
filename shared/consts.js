// The numbers of the skeleton and of M1's step. PHYS (shared/phys.js) holds build 94's numbers; CTRL comes in with the modules that use it.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.TIME = {
  rate: 120,     // physics steps a second of game time (build 94)
  scale: 0.6,    // game time runs at 60% of real time (build 94). Build 181: the options' top pip, at this until Tony moves it (proc/clock.js's top)
  kmax: 4,       // at most this many steps in one frame; past it, game time slows and no step is skipped
  inFlight: 4    // at most this many frames on the GPU; past it, the pacer skips a draw and game time waits
};
FBF.PACE = {
  late: 1.5,     // a drawn frame is late when it comes this many frame times after the last one, or more
  window: 120,   // the ladder looks at this many drawn frames
  up: 6,         // more late frames than this in the window raise N by one
  calm: 5,       // s at a raised N with no late frame before N comes down by one
  headroom: 0.8, // and only while the faster rate's own GPU load (its steps a frame at the GPU's usual time a step) is less than this share of its frame time (Tony's call 2A at build 122. Before: 0.4, with the slower rate's whole frame held against it, which no frame at 30 fps met)
  floor: [30, 24] // the slowest frame rate: 30 fps on a 60 Hz screen, 24 fps on a 120 Hz screen (spec 14.2)
};
FBF.TIME.lag = Math.ceil(2 * FBF.TIME.rate * FBF.TIME.scale / Math.min(FBF.PACE.floor[0], FBF.PACE.floor[1]) - 1e-9); // the logic at step s reads the summary of step s - lag (Tony's call A at build 123): two frames
// of steps at the slowest rate on the pacer's ladder (24 fps, 3 steps a frame at the game's 72 steps a second), so 6. A frame's summaries come back before the frame after next, so a frame at any rate on
// the ladder can run all its steps. Before build 125: 4, from a probe at 60 fps, which held a frame at 30 fps to 2 of its 2.4 steps (83% of the game's pace) and one at 24 fps to 2 of 3 (67%)
FBF.FN = { ts: 0, now: 1, dt: 2, alpha: 3, aspect: 4, gpuStep: 5, iv: 6, cpu: 7, ansMs: 8, ansGpu: 9, told: 10, ansStep: 11, follow: 12, flap: 13, ansDraw: 17, eye: 18, floor: 22, show: 25, age: 26, seen: 27, ansVis: 28, pace: 29, scale: 30, pull: 31, crash: 32, crashN: 33, ansPip: 34, n: 35 }; // the frame's numbers in one Float64Array (main.js's G.fn): on the frame path a number crosses a call in it, never as an argument or a return, so V8 boxes none, whatever it inlines (the perf spec: no allocation in the frame loop) flap: the four surfaces' angles as the newest step takes them (4 numbers); ansDraw: the draw's pass in an answer (ms); ansVis (build 150): the pass after it that says what shows (ms); ansPip (build 198): the bird camera's window's pass (ms); eye: the eye's place and the field of view (4 numbers); floor: in a cruise, the plane's place in whole meters (x, y) and its smoothed height (3 numbers), for the floor's picture; show: the game time that the frame shows (s); age: how old the newest summary is then (s of game time), for the view (build 139)
FBF.TAP = { // the double tap's cut (build 141; spec 9.3). Play-feel numbers, Claude's to choose until Tony uses them: the report of build 141 lists them
  hold: 0.3,     // s: a tap is a touch that lifts within this time
  travel: 0.03,  // of the screen's short side: and that moves less than this
  gap: 0.4,      // s: a double tap's second touch lands within this time of the first tap's lift
  near: 0.06,    // of the screen's short side: and within this of the first tap's place
  reach: 0.05    // of the screen's short side: the tap is on the plane when one of the plane's joints shows this near it
};
FBF.FLAP = { // the flaps' control (build 132; spec 9.3). Play-feel numbers, Claude's to choose until Tony flies them: the report of build 132 lists them
  groups: 5,     // a spar's group: 0 the wing left of the balance point, 1 the wing right of it, 2 the tail, 3 the fins, 4 the wing's spar on the balance point's line (it takes the mean of 0 and 1)
  limit: 20,     // degrees: a surface's largest angle either way (the rudder's lean of spec 9.4)
  rate: 60,      // degrees a second of game time: how fast a surface's angle moves toward its pull, and back to the trim. At this rate the glue at a spar's root bends 5 mrad, of 29 at its break
  drag: 0.25,    // of the screen's short side: the finger's travel for the full angle. The angle grows with the square of the travel (proc/touch.js's move)
  reach: 0.12,   // of the screen's short side: how near a strip a touch must land to take its control
  words: function (a, ao, P, o) { // a step's flap inputs (LAYOUT.step's words 28-37) from the four surfaces' angles at a[ao..] (rad): for each of the five groups cos a - 1 and sin a, into P at o. The wing's middle line takes the mean of the wing's two
    for (let g = 0; g < 5; g++) { const x = g < 4 ? a[ao + g] : 0.5 * (a[ao] + a[ao + 1]), sh = Math.sin(0.5 * x); P[o + 2 * g] = -2 * sh * sh; P[o + 2 * g + 1] = Math.sin(x); }
  }
};
FBF.LEVEL = { // the auto trim's hold on the bank (build 162; spec 9.4; Tony's call A at build 161). Play-feel numbers, Claude's to choose until Tony flies them: the report of build 162 lists them
  lean: 0.5,     // degrees of the wing's strips for a degree of bank: the strips lean against the bank at once
  walk: 0.5,     // degrees of strip for a degree of bank, a second of game time: the lean that stays walks at this rate, until the wings are level
  band: 6        // degrees of bank: the walk reads no more bank than this, so a large bank (a turn, a roll) moves it no faster, and the wings come level without a swing past it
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
  lean: 0.05,    // a cell's best-fit turn leans this much on its parent's (times the cell's spread)
  leaf: 12,      // a leaf of the cell tree holds this many sticks at most (build 94)
  whisker: 1e-6, // build 94's whisker on the turns: this share of the largest turn stiffness
  touch: {       // contacts in a world (spec 5.5): a point within margin of a surface on the slot's move is a contact (m); a joint keeps its 3 nearest planes; friction rounds off
    margin: 0.002, planes: 3, slide: 0.01, cap: 16, // below slide (m/s) of sideways speed; the coarse correction joins the first cap contacts (the joints' order, then the sticks'), 16 at most on the GPU
    fine: 7        // an impact's slot is h / 2^j, j at most fine (build 122): within the margin each approaching contact moves at most one margin a slot, so a 30 m/s approach takes h / 128
  }
};
