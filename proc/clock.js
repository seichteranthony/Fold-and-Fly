// The game clock. Game time is a count of slots, each h / 2^j: a step of h, a slot of the slow motion (h / 2^js) or an impact's substep, whose time the GPU tells in its summary. Build 181 (Tony,
// 2026-12-17: "The game runs at 60% real time. Make that able to smoothly scale to an arbitrary number"): game time aims at real time x the scale, which moves smoothly between the options'
// two pips (top: normal play; bottom: the deepest slow motion, 3% to 120% of real time). A hit's slow motion (proc/slowmo.js sets its depth) eases the scale from the top pip toward the bottom
// pip, and the sim takes shorter slots as the scale falls (Tony: "this time we are doing the slowmo by changing the timestep"), so a frame keeps its few slots: the slot's least kind js puts
// h / 2^js near h x scale / top. Up to build 180 a substep took a slot as a step does and game time lost what it did not step (call 1A at build 104): a hit slowed in jumps of the substep's
// ratio, up to 128 times, and frames ran long. That stretch is gone, in the game and in the accept test's flights. When a slot cannot run (the cap of slots in a frame, or a late GPU answer),
// game time slows instead (spec 8.1).
// A slot that has not answered yet counts at most its own kind's time (h / 2^js) and at most twice the slot before (the GPU's floor's reach, build 180, lets a slot grow back at most twofold).
// Up to build 180 each such slot counted as h, so in a hit with 16 substeps in the GPU's queue the view thought the plane 133 ms further on (0.7 m at 5 m/s), and it lunged past the stopped
// plane and back in steps as the answers landed (Tony at build 180: "Fix the terrible judder")
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.clock = (function () {
  'use strict';
  const T = FBF.TIME, FN = FBF.FN, h = 1 / T.rate, X = 64; // X: the slots that the clock remembers its own kind for (more than kmax x inFlight)
  const W_IN = 12, W_OUT = 3; // build 181, Claude's play-feel numbers: rad/s of real time, the slow motion's depth on a critically damped spring, into a hit (about 0.3 s to most of it) and out of it (about 1.3 s)
  function make() { return { k: 0, target: 0, hold: 0, paused: false, ideal: 0, slips: 0, kKnown: 0, tKnown: 0, dKnown: h, real: 0, top: T.top, bottom: T.slow, d: 0, dv: 0, goal: 0, exp: new Float64Array(X).fill(h), tSub: 0, js: 0, flat: 0, two: -1, drop: 0, easy: 0 }; } // flat (build 182): 1 while the newest told slot rested on a contact with no impact, where the GPU keeps a slot of h
  // k: slots done; target: the game time to show (s); hold: real ms until a hit-stop ends; kKnown, tKnown, dKnown: the newest slot whose time the GPU has told, the game time then, and that slot's time.
  // real (build 179): 1 while the accept test flies, where the top is real time itself. top, bottom: the options' two pips (build 181). d, dv: the slow motion's depth (0 none, 1 the bottom pip) and its
  // rate on its spring; goal: the depth that proc/slowmo.js asks for. exp: each slot's own kind's time (h / 2^js), by its number; tSub: the time of slot k as the clock counts it (at most its true
  // time); js: the kind that the next slots take
  function reset(C, k) { C.k = k; C.target = k * h; C.hold = 0; C.ideal = 0; C.slips = 0; C.kKnown = k; C.tKnown = k * h; C.dKnown = h; C.d = 0; C.dv = 0; C.goal = 0; C.exp.fill(h); C.tSub = k * h; C.js = 0; C.flat = 0; C.two = -1; C.drop = 0; C.easy = 0; }
  function top(C) { return C.real ? 1 : C.top; } // the scale of normal play
  function scaleAt(C, d) { const t = top(C), b = Math.min(C.bottom, t); return t * Math.pow(b / t, d); } // the scale at the slow motion's depth d: from the top pip at depth 0 to the bottom pip at depth 1, evenly in its logarithm
  function scale(C) { return scaleAt(C, C.d); } // the scale now
  function kind(C) { const j = Math.round(Math.log2(top(C) / scale(C))); return j < 0 ? 0 : j > FBF.SOLVE.touch.fine ? FBF.SOLVE.touch.fine : j; } // the slots' least kind: h / 2^js near h x scale / top
  // Build 348: in the slow motion the slots are short, h / 8 at the bottom pip, so the GPU gets some 125 slots a second there, as in normal play. In a crash each of them takes all of the solve, 12 to 20 ms on Tony's phone, so his crashes ran at a quarter of the slow motion that he set (his log of build 337: 30 of 120), and 20 s of it took more than a minute.
  // Now the slots are only as short as the GPU keeps up with: half as many of twice the time each, or a quarter as many. An impact still takes the short slots that it needs by itself (particle/frame.wgsl's tdecide), and the picture goes smoothly from slot to slot
  const SMOOTH = 30, EASE = 1; // Claude's: the least slots a second of real time, and after so long (s) with room for shorter ones they get shorter again, one kind at a time
  function fit(C, a, j, fits, dt) { // the kind for the slots now: j, the slow motion's own, or a longer one. a: the scale, fits: the slots a second for which the GPU has room (proc/pacer.js's load), dt: the real time (s)
    if (j < 1 || !(fits > 0)) { C.drop = 0; C.easy = 0; return j; }
    const at = T.rate * a, low = Math.max(0, Math.ceil(Math.log2(SMOOTH / at) - 1e-9)), need = Math.max(0, Math.min(j - low, j - Math.floor(Math.log2(fits / at) + 1e-9))); // low: the kind that gives SMOOTH slots a second; need: how many kinds longer the slots must be
    if (need >= C.drop) { C.drop = need; C.easy = 0; } else { C.easy += dt; if (C.easy > EASE) { C.drop--; C.easy = 0; } }
    return Math.max(0, Math.min(j, Math.max(low, j - C.drop)));
  }
  function est(C, s) { const e = C.exp[s % X], r = C.dKnown * Math.pow(2, s - C.kKnown); return e < r ? e : r; } // slot s's time as the clock counts it, s past kKnown: its own kind's, and at most twice the slot before's
  function recount(C) { let t = C.tKnown; for (let s = C.kKnown + 1; s <= C.k; s++) t += est(C, s); C.tSub = t; }
  function next(C, s) { C.exp[s % X] = C.flat ? h : h / Math.pow(2, C.js); C.tSub += est(C, s); return C.js; } // slot s goes to the GPU (main.js's fill, before C.k counts it): its kind, for the step's word 41
  function pair(C, s) { C.two = s + 1; if (C.exp[s % X] === h && C.exp[(s + 1) % X] === h) return; C.tSub -= est(C, s) + est(C, s + 1); C.exp[s % X] = h; C.exp[(s + 1) % X] = h; C.tSub += est(C, s) + est(C, s + 1); } // builds 287 and 288: the steps s and s + 1 go as one slot of twice h, also in the slow motion, while the plane rests (proc/keeper.js's far). After next counted both, and before C.k does
  function learn(C, s, fn) { if (s === C.kKnown + 1) { const dt = fn[FN.told]; C.tKnown += dt; C.kKnown = s; C.dKnown = dt; recount(C); } } // step s's time, from its summary, in order
  function tOf(C, k) { let t = C.tKnown; for (let s = C.kKnown + 1; s <= k; s++) t += est(C, s); return t; } // the game time at slot k (k at kKnown or past it)
  function advance(C, fn) { // a frame's real time (fn[FN.dt] s, at fn[FN.now] ms) eases the slow motion's depth and moves the target by the scale; a hit-stop holds it, and a pause stops it.
    // fn[FN.pace]: the slots a second of real time that the clock aims at, for the pacer's way back (build 179)
    if (C.paused) return;
    const dt = fn[FN.dt], w = C.goal > C.d ? W_IN : W_OUT, ex = Math.exp(-w * dt), y = C.d - C.goal, t = (C.dv + w * y) * dt; // the exact step of a critically damped spring toward the goal
    C.d = C.goal + (y + t) * ex; C.dv = (C.dv - w * t) * ex; if (C.d < 0) { C.d = 0; C.dv = 0; } else if (C.d > 1) { C.d = 1; C.dv = 0; }
    // l (build 247): the share of the speed that the GPU keeps up with (proc/pacer.js's load), so an overload slows the game evenly
    const a = scale(C), g = dt * a, l = fn[FN.load] > 0 && fn[FN.load] < 1 ? fn[FN.load] : 1; C.js = fit(C, a, kind(C), fn[FN.fits], dt); fn[FN.pace] = T.rate * a * Math.pow(2, C.js); fn[FN.scale] = a;
    C.ideal += g;
    if (fn[FN.now] >= C.hold) C.target += l * g;
  }
  function due(C) { return C.tSub < C.target - 1e-9; } // the newest slot is older than the time to show: one more slot is due
  function settle(C) { if (C.tSub < C.target - 1e-9) { C.target = C.tSub; C.slips++; } } // the slots that could run set game time
  function alpha(C, fn) { const e = (C.k > C.kKnown ? est(C, C.k) : C.dKnown) * (C.two === C.k ? 2 : 1), a = 1 - (C.tSub - C.target) / e; fn[FN.alpha] = a < 0 ? 0 : a > 1 ? 1 : a; } // where the time to show sits between the two newest slots. two (build 287): the newest pair's second step. When the newest slot is that pair, it is two steps long
  function shown(C, fn, s) { fn[FN.show] = C.target; fn[FN.age] = s >= C.kKnown ? C.target - tOf(C, s) : C.target - C.tKnown; fn[FN.seen] = s; } // for the view (build 139): the game time that the frame shows, and how old step s's summary is then (s of game time). And s itself (build 141), so a touch sees the plane where the frame showed it.
  // The draw blends the two newest slots to the time to show, and the newest summary on the CPU is some slots older, so the plane shows ahead of that summary's place
  return { make: make, reset: reset, learn: learn, tOf: tOf, advance: advance, due: due, settle: settle, alpha: alpha, shown: shown, next: next, pair: pair, scale: scale, scaleAt: scaleAt, top: top, kind: kind, h: h };
})();
