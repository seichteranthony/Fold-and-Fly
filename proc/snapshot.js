// A snapshot of the flight: the GPU's state and the CPU's state at one step, as one ArrayBuffer.
// Layout: a u32 header, the CPU state as f64, the summaries the next steps' logic needs, then the GPU state (places, velocities, the step before and the last slot, turns, the marks, and the
// order in which panels left the lattice's solved form: build 136. The engine makes the solved form again from that order, particle/engine.js's solvedFrom).
// Build 144 (version 17): the levels' part after the CPU state, u32 words (proc/lvjob.js's save): the sources of the levels that act and of the ask that waits, and the reads' schedule.
// Build 145 (version 18): after the CPU state, the reads' schedule (proc/stands.js's save, 4 words), then a part for each instance of proc/lvjob.js: the levels', then the lattice's. A
// restore makes the lattice that acted first, because the solved form comes back from its block form (particle/engine.js's solvedFrom). Build 146 (version 19): the GPU's state keeps each
// panel's circulation of the last step with the air (agv), since the next step's flow between the bodies starts from it. Build 148 (version 20): it keeps each paper square's flap (pap). Build 149 (version 21): a loose square's rows in it. Build 152 (version 22): the pieces' table has a word a joint more, for a part that left the step. Build 153 (version 23): a read's record in the levels' part and the lattice's part holds the gone joints, so a restore makes the same lattice. Build 156 (version 24): each of those parts holds a third record, the read that waits behind its ask (proc/lvjob.js).
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.snapshot = (function () {
  'use strict';
  const L = FBF.LAYOUT, T = FBF.TIME, H = L.head * 4, C = L.cpu * 8;
  const sumBytes = () => T.lag * L.sum * 4;
  const lvBytes = (n, m) => 4 * (8 + 3 * (4 + m + 2 * n)); // an instance's part (proc/lvjob.js's words), from the frame's joints n and marks m. Build 153: each record holds the gone joints too. Build 156: three records, the third for the read that waits behind the ask
  const PB = (n, m) => 16 + lvBytes(n, m); // the parts after the CPU state: the reads' schedule, the lattice's
  function stageSize(E) { return sumBytes() + FBF.engine.stateSize(E); }
  function size(E) { return H + C + PB(E.n, E.m) + stageSize(E); }
  function make(E) { // made once at load, two of them. laWait: the read that the lattice's part waits for (-1: none)
    const buf = new ArrayBuffer(size(E)), V = lvBytes(E.n, E.m);
    return { buf: buf, head: new Uint32Array(buf, 0, L.head), cpu: new Float64Array(buf, H, L.cpu), st: new Uint32Array(buf, H + C, 4), la: new Uint32Array(buf, H + C + 16, V / 4), body: new Uint8Array(buf, H + C + PB(E.n, E.m)), k: -1, gpuIn: false, laWait: -1 };
  }
  function record(E, enc, k, stage) { // the GPU part of a snapshot after step k: the summaries of steps max(0, k - lag + 1) .. k, then the state
    const first = Math.max(0, k - T.lag + 1);
    FBF.engine.copySummaries(E, enc, first, k - first + 1, stage, 0);
    FBF.engine.copyState(E, enc, stage, sumBytes());
    return first;
  }
  function capture(S, E, k, first, keeper, rng, M, pk) { // the CPU part, taken when step k is the newest step recorded. M (build 199): the ground mesh as it stands then. pk (build 203): the flight's band pickups
    const u = S.head, i32 = new Int32Array(u.buffer, u.byteOffset, L.head), f32 = new Float32Array(u.buffer, u.byteOffset, L.head);
    u[0] = L.magic; u[1] = 43; u[2] = k; u[3] = E.n; u[4] = E.m; u[5] = E.nS; u[6] = T.lag; u[7] = rng[0]; u[8] = FBF.engine.stateSize(E); u[9] = first; u[10] = k - first + 1;
    i32[11] = M ? M.ix : -2; i32[12] = M ? M.iy : -2; u[13] = M ? M.mode : 0; f32[14] = FBF.world.VAL.scale; // build 199 (version 33): the ground mesh's corner and mode, and the world's scale
    if (pk) FBF.pickups.save(pk, u, 15); else u.fill(0, 15, 15 + FBF.pickups.PICK.words); // build 203 (version 34): the flight's band pickups and its pool of bands, words 15 to 26 (proc/pickups.js's save). Build 204 (version 35): and its inventory, words 27 and 28. Build 205 (version 36): and the form that the spider works toward, word 29
    for (let i = 0; i < keeper.length; i++) S.cpu[i] = keeper[i];
    S.k = -1; S.gpuIn = false; // complete only when the GPU part arrives, and the parts after the CPU state (main.js writes them: proc/stands.js's and proc/lvjob.js's save)
  }
  function fill(S, mapped, k) { S.body.set(new Uint8Array(mapped)); S.k = k; S.gpuIn = true; } // the GPU part, from the mapped stage
  function check(buf, E) { // is this a snapshot that fits this engine?
    if (!buf || buf.byteLength < H + C) return 'too short';
    const u = new Uint32Array(buf, 0, L.head);
    if (u[0] !== L.magic) return 'not a snapshot';
    if (u[1] !== 43) return 'version ' + u[1]; // 43 from build 237: the CPU state has 142 words (the birds' holds); 42 from build 231: the CPU state has 126 words (the chunk that the spider webs); 41 from build 227: no part for the levels (the GPU adds up the coarse correction in each step); 40 from build 216: the CPU state has 119 words (the big throttle's target, the manager, the blades), and the header the player's blades (word 30); 39 from build 215: the CPU state has 98 words (each engine's lever, switch, charge and pull); 38 from build 214: the CPU state has 67 words (the crane's string); 37 from build 213: the CPU state has 51 words (the float); 36 from build 205: the CPU state has 42 words (the wing's split) and the header holds the form that the spider works toward (word 29); 35 from build 204: the header holds the inventory too (words 27 and 28); 34 from build 203: the header holds the flight's band pickups and its pool of bands (words 15 to 26); 33 from build 199: the header holds the ground mesh's corner and mode, and the world's scale (words 11 to 14); 32 from build 192: the marks hold each square's paper flag after the counts, and the stands' part holds the flags' count that the newest read holds; 31 from build 190: the marks hold each part's count of builds after them, and the pieces' header holds overspeed's charge (word 8); 30 from build 181: a summary has 36 words (the slot's fastest contact, the plane's reach and the debris' reach); 29 from build 170: each joint's mass in its place's w is the mass of its built parts (particle/frame.wgsl's masJ), so an older flight's design masses do not fit; 28 from build 166: the keeper's 40 numbers fill the CPU state's 40 words (36: the bank that the trim holds); 27 from build 164: the CPU state has 40 words (the keeper's 36: the engine's lever, its off switch and its band's turns); 26 from build 163: the words are as before, but a cruise starts at the trim's own flight and the trim seeks another attack, so a flight that an older build saved would go on with that build's strips and a replay of its start would not be its own; 25 from build 162: the CPU state has 32 words (the keeper's 28: the trim's angles and the wing's lean); 24 from build 156: an instance's part holds the read that waits behind its ask, and home makes the growth's image; 23 from build 153: each record of a read in the levels' part and the lattice's part holds the gone joints; 22 from build 152: the pieces' table holds a word a joint more (1 for a joint of a part that left the step); 21 from build 149: a loose square's rows in the flaps' table; 20 from build 148: the state keeps each paper square's flap; 19 from build 146: the state keeps each panel's circulation for the flow between the bodies; 18 from build 145: the reads' schedule in a part of its own, and the lattice's part; 17 from build 144: the levels' part; 16 from build 142: a summary has 28 words (the pieces' generation); 15 from build 137: the state keeps each joint's piece, and a search for the pieces that runs; 14 from build 136: the state keeps the order in which panels left the lattice's solved form; 13 from build 132: the keeper's 20 numbers (the flaps' control) and 24 words a summary (the body frame's turn); 12 from build 124: the step before holds each stick's glue flow in each of the glue's four relaxations; 11 from build 122: the last slot keeps its j (h / 2^j); 10 from build 121: the step before holds each stick's glue flow and its flow a slot before; 9 from build 120: the last slot keeps the catch's hold, and the keeper 11 numbers; 8 from build 119: the step before holds BDF2's history and each stick's glue bends at the last slot's start; 3 from build 104: the state keeps the last slot and the marks; 4 from build 110: the marks of every link, and 20 words a summary; 5 from build 111: the marks of every link and paper square, and the keeper's 10 numbers; 6 from build 112: the marks of every stick and paper square (a tie has none), and the keeper's 9 numbers; 7 from build 113: the keeper's 10 numbers
    if (u[3] !== E.n || u[4] !== E.m || u[5] !== E.nS || u[6] !== T.lag) return 'a different structure';
    if (buf.byteLength !== size(E)) return 'a different size';
    return '';
  }
  function apply(buf, E, ring, keeper, rng, La) { // write a snapshot back: the GPU state (its solved form from La, the lattice that acted: proc/lvjob.js's load of the lattice's part), the
    // summaries, the keeper and the random state; returns the step
    const u = new Uint32Array(buf, 0, L.head), cpu = new Float64Array(buf, H, L.cpu), V = PB(u[3], u[4]), sums = new Float32Array(buf, H + C + V, T.lag * L.sum);
    FBF.engine.restoreState(E, buf, H + C + V + sumBytes(), La);
    FBF.ring.clear(ring);
    for (let i = 0; i < u[10]; i++) FBF.ring.putF(ring, u[9] + i, sums, i * L.sum);
    if (u[10] > 0) FBF.engine.restoreSummary(E, u[9] + u[10] - 1, sums, (u[10] - 1) * L.sum); // build 182: the newest summary back into the GPU's ring too: the next step's reach reads its balance point (build 181's replays differed in 1 or 2 words, the reaches of the first step)
    for (let i = 0; i < keeper.length; i++) keeper[i] = cpu[i];
    rng[0] = u[7];
    return u[2];
  }
  function picks(buf, pk) { FBF.pickups.load(pk, new Uint32Array(buf, 0, L.head), 15); } // build 203: the flight's band pickups at the snapshot's step, into pk
  function patch(buf) { const i32 = new Int32Array(buf, 0, L.head), f32 = new Float32Array(buf, 0, L.head); return { ix: i32[11], iy: i32[12], mode: i32[13], scale: f32[14] }; } // build 199: the ground mesh and the world's scale at the snapshot's step
  function gpuPart(buf) { const u = new Uint32Array(buf, 0, L.head); return new Uint8Array(buf, H + C + PB(u[3], u[4]) + sumBytes()); }
  function part(buf, name) { // a part after the CPU state: 'stands' (the reads' schedule) or 'lattice'
    const u = new Uint32Array(buf, 0, L.head), V = lvBytes(u[3], u[4]);
    return name === 'stands' ? new Uint32Array(buf, H + C, 4) : new Uint32Array(buf, H + C + 16, V / 4);
  }
  return { make: make, record: record, capture: capture, fill: fill, check: check, apply: apply, stageSize: stageSize, size: size, gpuPart: gpuPart, part: part, patch: patch, picks: picks };
})();
