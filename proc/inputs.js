// The input log. A live input acts on the next step that the CPU records, and the log keeps it with that step's number.
// The log is the record of a flight: with the same log, a flight from a snapshot replays exactly.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.inputs = (function () {
  'use strict';
  const PEND = 64, NONE = -1e9; // NONE: the step of a leave that never was
  function make(cap) { const I = { cap: cap, step: new Int32Array(cap), v: new Float32Array(cap * 4), n: 0, read: 0, pend: new Float32Array(PEND * 4), pendT: new Float64Array(PEND), pendN: 0, live: true, lastLat: 0, dropped: 0, c: new Float64Array(80) }; I.c[14] = NONE; return I; } // v: kind, x, y, z; kind 2 is a touch for the logic, kind 1 is a pulse (m/s),
  // kind 3 is a control (build 132): x the surface (0 the wing's left, 1 the wing's right, 2 the tail, 3 the fins), y the finger's pull (rad), z 1 while the finger holds it and 0 at its release.
  // kind 4 is a home (build 135): the Home button, which brings the plane home from any flight. kind 5 is a cut (build 141): x the place of the cut's plane along the design's span (m).
  // kind 6 is a leave (build 150): x the number of what leaves the step (a paper square s: joints + s). The page sends it for a thing that left the screen (proc/leave.js).
  // kind 7 is a join (builds 154 and 155): x the number of the part that the step builds (a stick k as k, a paper square s as sticks + s; build 221: a stick across the bare square s along its tie w as sticks + squares + 2 s + w). kind 8 is a take (build 158): x the number of the
  // part that comes off the plane in the step, by the same count. kind 9 is a trim (build 161): x the surface (as a control's), y its trim angle (rad): the auto trim's angle for the plane as
  // it stands (proc/trim.js), which the keeper takes as that surface's angle with no finger on it. x 4 (build 166): y the trim's bank (rad). x 5 (build 167): y the trim's differential of the props' pull (-1 to 1). x 6 (build 205): y the split between the wing's two halves (bays: FBF.FLAP.split).
  // c: the step's controls for the logic (forStep): 0-3 each surface's pull, 4-7 1 while held, 8 the surfaces with an input in this step (bits), 9 the homes in this step, 10 the cuts in this step, 11 the last cut's place,
  // 12 the leaves in this step, 13 the last leave's number, 14 (build 151) the step of the newest leave that acted (NONE: none). It stays from step to step, and the sender keeps the leaves' gap by it (proc/leave.js),
  // 15 the step's join (the part's number plus 1, or 0), 16 (build 158) the step's take (the part's number plus 1, or 0), 17 (build 161) the surfaces with a trim input in this step (bits),
  // 20-23 each surface's newest trim angle, 26 (build 166) the trim's bank (kind 9 with x 4; bit 16 of 17), 27 (build 167) the trim's differential of the props' pull (kind 9 with x 5; bit 32 of 17), 37 (build 205) the wing's split (kind 9 with x 6; bit 64 of 17), 77 (build 216) the thrust in all that holds the plane level (N; kind 9 with x 7; bit 128 of 17).
  // kind 12 (build 200): a press of the super wind's button (c[28]: the presses in this step; proc/keeper.js's engine takes one while it is ready).
  // kind 13 (build 203): a take of a band pickup, x its cell (proc/pickups.js). c[29]: the takes in this step (at most 4), c[30..33] their cells (proc/keeper.js's pool takes them).
  // Build 204: kind 7's y is what the part takes out of the inventory (c[35]: 1 a stick, 2 a paper square, 0 nothing; build 221: 3 a square in the place of a stick across, which comes back; build 222: 4 a stick across in the place of paper, which comes back), and kind 8's y what goes back into it (c[36]) (proc/pickups.js's spend).
  // kind 14 (build 203): the engines on the plane that pull, as the page reads the structure: x their places as bits (proc/grown.js's mask; their count up to build 214) (c[34]: that number plus 1, the step's last; 0: none in this step). Build 206: its y, the bands that the pool holds at the least from then on (c[39]; 0: as it is), with the part limits off.
  // kind 15 (build 205): the form that the spider works toward from this step on, x its number (c[38]: that number plus 1, the step's last; 0: none in this step). proc/pickups.js's Wn.pk.form keeps it.
  // kind 16 (build 213): the float (proc/float.js). x 0: y and z the goal's place along x and y (m, in the world: the design's own origin); x 1: y its height (m), z the heading (rad); x 2: y the pitch, z the roll (rad); x 3: y 1 the float begins, 0 it sets the plane down. c[40]: which came in this step (bits),
  // c[41..46] the goal's numbers, c[47] the last begin or end
  // kind 17 (build 214): the crane's string (proc/crane.js), x which numbers y and z are: 0 the place that its tip goes to (m, in the world, along x and y); 1 y the tip's height (m), z 1 when the tip stands there at once; 2 y its pull at a length that stays (N), z how that grows with the speed at which it gets longer (N s/m); 3 y its most pull
  // (N; 0: the string lets go), z 1 over the sum of its strands' shares; 4, 5 and 6 the middle of its place on the plane and the middle of its strands (m, in the design: 6 numbers); 7 y the sticks that go into the inventory (the crane that she packs). c[48]: which came in this step (bits), c[49..64] their numbers, two each
  // kind 18 (build 219): the player's rank, x the engines that the plane shall have from this step on (c[78]; 0: none in this step). proc/pickups.js's Wn.pk.rank keeps it, and the spider goes by it (proc/spider.js's gates)
  // kind 11 (build 199): the ground mesh moves: x and y its corner in cells of FBF.world.PATCH m, z its mode (0 home's flat ground, 1 the valley's). proc/main.js moves it between two submits, before its step
  function push(I, kind, x, y, z, t) { // a live input from the page, stamped with its real time
    if (!I.live || I.pendN >= PEND) return;
    const o = I.pendN * 4; I.pend[o] = kind; I.pend[o + 1] = x; I.pend[o + 2] = y; I.pend[o + 3] = z; I.pendT[I.pendN] = t; I.pendN++;
  }
  function place(I, s) { // room for an entry at step s, in step order: its index, or -1. A full log drops the older half of the entries that the steps have read (build 132: a control's inputs come
    // many a second): a replay then starts from a snapshot newer than the oldest entry kept, and the newest snapshot is 2 s old at most. A full log with nothing read has no room
    if (I.n >= I.cap) { const d = Math.min(I.read, I.cap >> 1); if (d === 0) return -1; I.step.copyWithin(0, d, I.n); I.v.copyWithin(0, d * 4, I.n * 4); I.n -= d; I.read -= d; I.dropped += d; }
    let i = I.n;
    while (i > 0 && I.step[i - 1] > s) { I.step[i] = I.step[i - 1]; I.v.copyWithin(i * 4, (i - 1) * 4, i * 4); i--; }
    I.step[i] = s; I.n++;
    return i;
  }
  function insert(I, s, kind, x, y, z) { const i = place(I, s); if (i < 0) return false; I.v[i * 4] = kind; I.v[i * 4 + 1] = x; I.v[i * 4 + 2] = y; I.v[i * 4 + 3] = z; return true; } // into the log (a test's inputs, a touch)
  function pushFrom(I, kind, x, src, si, z, fn) { // a live input on the frame path, stamped with the frame's time at fn[FN.now]: its number comes from src[si], so no number crosses the call (the perf spec: none is boxed)
    if (!I.live || I.pendN >= PEND) return;
    const o = I.pendN * 4; I.pend[o] = kind; I.pend[o + 1] = x; I.pend[o + 2] = src[si]; I.pend[o + 3] = z; I.pendT[I.pendN] = fn[FBF.FN.now]; I.pendN++;
  }
  function seek(I, s) { let i = 0; while (i < I.n && I.step[i] < s) i++; I.read = i; I.pendN = 0; let j = i - 1; while (j >= 0 && I.v[j * 4] !== 6) j--; I.c[14] = j >= 0 ? I.step[j] : NONE; } // after a load: the next step to record is s. The newest leave before s is the log's own (build 151)
  function forStep(I, s, P, fn) { // when the CPU records step s (at fn[FBF.FN.now] ms): the live inputs join the log at s, then every entry at s acts on the step's inputs P
    for (let i = 0; i < I.pendN; i++) { const o = i * 4, t = place(I, s) * 4; if (t >= 0) { I.v[t] = I.pend[o]; I.v[t + 1] = I.pend[o + 1]; I.v[t + 2] = I.pend[o + 2]; I.v[t + 3] = I.pend[o + 3]; } I.lastLat = fn[FBF.FN.now] - I.pendT[i]; }
    I.pendN = 0;
    P[8] = 0; P[9] = 0; P[10] = 0; P[11] = 0; let touches = 0; const c = I.c; c[8] = 0; c[9] = 0; c[10] = 0; c[12] = 0; c[15] = 0; c[16] = 0; c[17] = 0; c[18] = 0; c[28] = 0; c[29] = 0; c[34] = 0; c[35] = 0; c[36] = 0; c[38] = 0; c[39] = 0; c[40] = 0; c[48] = 0; c[66] = 0; c[78] = 0;
    while (I.read < I.n && I.step[I.read] < s) I.read++;
    while (I.read < I.n && I.step[I.read] === s) { const o = I.read * 4; if (I.v[o] === 1) { P[8] += I.v[o + 1]; P[9] += I.v[o + 2]; P[10] += I.v[o + 3]; P[11] = 1; } else if (I.v[o] === 2) touches++; else if (I.v[o] === 3) { const i = I.v[o + 1] & 3; c[i] = I.v[o + 2]; c[4 + i] = I.v[o + 3]; c[8] = c[8] | (1 << i); } else if (I.v[o] === 4) c[9]++; else if (I.v[o] === 5) { c[10]++; c[11] = I.v[o + 1]; } else if (I.v[o] === 6) { c[12]++; c[13] = I.v[o + 1]; c[14] = s; } else if (I.v[o] === 7) { c[15] = I.v[o + 1] + 1; c[35] = I.v[o + 2]; } else if (I.v[o] === 8) { c[16] = I.v[o + 1] + 1; c[36] = I.v[o + 2]; } else if (I.v[o] === 9) { if (I.v[o + 1] === 7) { c[77] = I.v[o + 2]; c[17] = c[17] | 128; } else if (I.v[o + 1] === 6) { c[37] = I.v[o + 2]; c[17] = c[17] | 64; } else if (I.v[o + 1] === 5) { c[27] = I.v[o + 2]; c[17] = c[17] | 32; } else if (I.v[o + 1] === 4) { c[26] = I.v[o + 2]; c[17] = c[17] | 16; } else { const i = I.v[o + 1] & 3; c[20 + i] = I.v[o + 2]; c[17] = c[17] | (1 << i); } } else if (I.v[o] === 10) { const i = I.v[o + 1] & 1, e = I.v[o + 3]; if (e > 0) { c[66] = c[66] | (1 << (e - 1 + 5 * i)); c[66 + e + 5 * i] = I.v[o + 2]; } else { c[24 + i] = I.v[o + 2]; c[18] = c[18] | (1 << i); } } else if (I.v[o] === 12) c[28]++; else if (I.v[o] === 13 && c[29] < 4) { c[30 + c[29]] = I.v[o + 1]; c[29]++; } else if (I.v[o] === 14) { c[34] = I.v[o + 1] + 1; c[39] = I.v[o + 2]; } else if (I.v[o] === 15) c[38] = I.v[o + 1] + 1; else if (I.v[o] === 18) c[78] = I.v[o + 1]; else if (I.v[o] === 16) { const i = I.v[o + 1] & 3; c[40] = c[40] | (1 << i); if (i < 3) { c[41 + 2 * i] = I.v[o + 2]; c[42 + 2 * i] = I.v[o + 3]; } else c[47] = I.v[o + 2]; } else if (I.v[o] === 17) { const i = I.v[o + 1] & 7; c[48] = c[48] | (1 << i); c[49 + 2 * i] = I.v[o + 2]; c[50 + 2 * i] = I.v[o + 3]; } I.read++; } // kind 10 (build 164): the engine's throttle. x 0: its lever (y: 0 standby to 1 full); x 1: its off switch (y: 1 off, 0 on). c[18]: which of the two came in this step; c[24], c[25]: their values. Build 215: z 0 for every engine at once (the big throttle), or an engine's place plus 1 for that one (c[66]: which came in this step, the levers in bits 0 to 4 and the switches in bits 5 to 9; c[67..71] the levers, c[72..76] the switches). Build 216: the big throttle's y is its target's place (0 none, 0.5 level flight, 1 all), an engine's own y its thrust (0 to 1), and -1 lets that engine follow the big one again // 7 (builds 154 and 155): a join, the number of the part to build (c[15]: that number plus 1; one a step, the last of the step's). Build 156: the spider sends each at its own step (proc/spider.js), and it does not count for the leaves' gap
    return touches; // kind 2: a touch for the logic (M1's throws)
  }
  function clear(I) { I.n = 0; I.read = 0; I.pendN = 0; I.dropped = 0; I.c[14] = NONE; }
  function find(I, s, kind) { for (let i = I.read; i < I.n && I.step[i] <= s; i++) if (I.step[i] === s && I.v[i * 4] === kind) return i; return -1; } // build 199: an entry of this kind at step s that the steps have not read (its index, or -1)
  function dropAhead(I, s, kind) { // build 158: the entries of one kind at steps after s leave the log. The spider sends her parts some steps ahead, and Home at step s makes them void: they were parts of the plane before
    let w = 0; for (let i = 0; i < I.n; i++) { if (I.step[i] > s && I.v[i * 4] === kind) continue; if (w !== i) { I.step[w] = I.step[i]; I.v.copyWithin(w * 4, i * 4, i * 4 + 4); } w++; }
    const d = I.n - w; I.n = w; return d; // (each of them lies past the entries that the steps have read, so the read place stays)
  }
  return { make: make, push: push, pushFrom: pushFrom, insert: insert, seek: seek, forStep: forStep, clear: clear, dropAhead: dropAhead, find: find };
})();
