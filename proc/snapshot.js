// A snapshot of the flight: the GPU's state and the CPU's state at one step, as one ArrayBuffer.
// Layout: a u32 header, the CPU state as f64, the plane as the newest read of the structure holds it with the reads' schedule (proc/stands.js's save), the summaries that the next steps' logic needs, then the GPU state (particle/engine.js's STATE: places, velocities, the step before and
// the last slot, turns, the marks, each panel's place in the lattice's solved form and that form (build 240), the pieces, the panels' circulations, the paper's flaps). Builds 136 to 239 kept no solved form: a restore made it again, from the order in which the panels had left it, and from build 145 on from the reads that the CPU's lattices came from.
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.snapshot = (function () {
  'use strict';
  const L = FBF.LAYOUT, T = FBF.TIME, H = L.head * 4, C = L.cpu * 8;
  const sumBytes = () => T.lag * L.sum * 4;
  const PB = (n, m) => 4 * FBF.stands.words(n, m); // the part after the CPU state
  function stageSize(E) { return sumBytes() + FBF.engine.stateSize(E); }
  function size(E) { return H + C + PB(E.n, E.m) + stageSize(E); }
  function make(E) { // made once at load, two of them. wait: the read of the structure that it waits for (-1: none)
    const buf = new ArrayBuffer(size(E));
    return { buf: buf, head: new Uint32Array(buf, 0, L.head), cpu: new Float64Array(buf, H, L.cpu), st: new Uint32Array(buf, H + C, FBF.stands.words(E.n, E.m)), body: new Uint8Array(buf, H + C + PB(E.n, E.m)), k: -1, gpuIn: false, wait: -1 };
  }
  function record(E, enc, k, stage) { // the GPU part of a snapshot after step k: the summaries of steps max(0, k - lag + 1) .. k, then the state
    const first = Math.max(0, k - T.lag + 1);
    FBF.engine.copySummaries(E, enc, first, k - first + 1, stage, 0);
    FBF.engine.copyState(E, enc, stage, sumBytes());
    return first;
  }
  function capture(S, E, k, first, keeper, rng, M, pk, wave) { // the CPU part, taken when step k is the newest step recorded. M (build 199): the ground mesh as it stands then. pk (build 203): the flight's band pickups
    const u = S.head, i32 = new Int32Array(u.buffer, u.byteOffset, L.head), f32 = new Float32Array(u.buffer, u.byteOffset, L.head);
    u[0] = L.magic; u[1] = 50; u[2] = k; u[3] = E.n; u[4] = E.m; u[5] = E.nS; u[6] = T.lag; u[7] = rng[0]; u[8] = FBF.engine.stateSize(E); u[9] = first; u[10] = k - first + 1;
    i32[11] = M ? M.ix : -2; i32[12] = M ? M.iy : -2; u[13] = (M ? M.mode : 0) + 256 * (wave || 0); /* build 251: and how many waves of birds came (0 in an older save) */ f32[14] = FBF.world.VAL.scale; // build 199 (version 33): the ground mesh's corner and mode, and the world's scale
    if (pk) FBF.pickups.save(pk, u, 15); else u.fill(0, 15, 15 + FBF.pickups.PICK.words); // build 203 (version 34): the flight's band pickups and its pool of bands, words 15 to 26 (proc/pickups.js's save). Build 204 (version 35): and its inventory, words 27 and 28. Build 205 (version 36): and the form that the spider works toward, word 29
    { const at = FBF.world.VAL.at, p = FBF.world.PATCH; u[31] = (at[0] / p & 0xffff) | (at[1] / p << 16); } // the header's last word, 0 up to build 248: where the valley's start lies in the world (proc/world.js's VAL.at), in steps of PATCH m, 16 bits each way. It is 0 but for a flight that went on from a saved place (proc/place.js)
    for (let i = 0; i < keeper.length; i++) S.cpu[i] = keeper[i];
    S.k = -1; S.gpuIn = false; // complete only when the GPU part arrives, and the part after the CPU state (main.js writes it: proc/stands.js's save)
  }
  function fill(S, mapped, k) { S.body.set(new Uint8Array(mapped)); S.k = k; S.gpuIn = true; } // the GPU part, from the mapped stage
  function check(buf, E) { // is this a snapshot that fits this engine?
    if (!buf || buf.byteLength < H + C) return 'too short';
    const u = new Uint32Array(buf, 0, L.head);
    if (u[0] !== L.magic) return 'not a snapshot';
    if (u[1] !== 50) return 'version ' + u[1]; // 50 from build 254: a flight that build 253 saved on a phone may hold wrong numbers (particle/engine.js's table); 49 from build 253: the frame's joints and parts stand in the order of the plane's sizes, and the reads' schedule holds the size; 48 with the first gun: the CPU state has 168 words (a shot's kick); 47 from build 247: the CPU state has 164 words (the step that last read a touch); 46 from build 244: the CPU state has 163 words (how the plane answers its strips, its hold's walks, and whether it flies free); 45 from build 243: the raven's stones (the CPU state has 150 words, a summary 60, and the step before 48 more); 44 from build 240: the GPU's state holds the lattice's solved form with each panel's place in it, and the reads' part the plane as the newest read holds it; 43 from build 237: the CPU state has 142 words (the birds' holds); 42 from build 231: the CPU state has 126 words (the chunk that the spider webs); 41 from build 227: no part for the levels (the GPU adds up the coarse correction in each step); 40 from build 216: the CPU state has 119 words (the big throttle's target, the manager, the blades), and the header the player's blades (word 30); 39 from build 215: the CPU state has 98 words (each engine's lever, switch, charge and pull); 38 from build 214: the CPU state has 67 words (the crane's string); 37 from build 213: the CPU state has 51 words (the float); 36 from build 205: the CPU state has 42 words (the wing's split) and the header holds the form that the spider works toward (word 29); 35 from build 204: the header holds the inventory too (words 27 and 28); 34 from build 203: the header holds the flight's band pickups and its pool of bands (words 15 to 26); 33 from build 199: the header holds the ground mesh's corner and mode, and the world's scale (words 11 to 14); 32 from build 192: the marks hold each square's paper flag after the counts, and the stands' part holds the flags' count that the newest read holds; 31 from build 190: the marks hold each part's count of builds after them, and the pieces' header holds overspeed's charge (word 8); 30 from build 181: a summary has 36 words (the slot's fastest contact, the plane's reach and the debris' reach); 29 from build 170: each joint's mass in its place's w is the mass of its built parts (particle/frame.wgsl's masJ), so an older flight's design masses do not fit; 28 from build 166: the keeper's 40 numbers fill the CPU state's 40 words (36: the bank that the trim holds); 27 from build 164: the CPU state has 40 words (the keeper's 36: the engine's lever, its off switch and its band's turns); 26 from build 163: the words are as before, but a cruise starts at the trim's own flight and the trim seeks another attack, so a flight that an older build saved would go on with that build's strips and a replay of its start would not be its own; 25 from build 162: the CPU state has 32 words (the keeper's 28: the trim's angles and the wing's lean); 24 from build 156: an instance's part holds the read that waits behind its ask, and home makes the growth's image; 23 from build 153: each record of a read in the levels' part and the lattice's part holds the gone joints; 22 from build 152: the pieces' table holds a word a joint more (1 for a joint of a part that left the step); 21 from build 149: a loose square's rows in the flaps' table; 20 from build 148: the state keeps each paper square's flap; 19 from build 146: the state keeps each panel's circulation for the flow between the bodies; 18 from build 145: the reads' schedule in a part of its own, and the lattice's part; 17 from build 144: the levels' part; 16 from build 142: a summary has 28 words (the pieces' generation); 15 from build 137: the state keeps each joint's piece, and a search for the pieces that runs; 14 from build 136: the state keeps the order in which panels left the lattice's solved form; 13 from build 132: the keeper's 20 numbers (the flaps' control) and 24 words a summary (the body frame's turn); 12 from build 124: the step before holds each stick's glue flow in each of the glue's four relaxations; 11 from build 122: the last slot keeps its j (h / 2^j); 10 from build 121: the step before holds each stick's glue flow and its flow a slot before; 9 from build 120: the last slot keeps the catch's hold, and the keeper 11 numbers; 8 from build 119: the step before holds BDF2's history and each stick's glue bends at the last slot's start; 3 from build 104: the state keeps the last slot and the marks; 4 from build 110: the marks of every link, and 20 words a summary; 5 from build 111: the marks of every link and paper square, and the keeper's 10 numbers; 6 from build 112: the marks of every stick and paper square (a tie has none), and the keeper's 9 numbers; 7 from build 113: the keeper's 10 numbers
    if (u[3] !== E.n || u[4] !== E.m || u[5] !== E.nS || u[6] !== T.lag) return 'a different structure';
    if (buf.byteLength !== size(E)) return 'a different size';
    return '';
  }
  function apply(buf, E, ring, keeper, rng) { // write a snapshot back: the GPU state, the summaries, the keeper and the random state; returns the step
    const u = new Uint32Array(buf, 0, L.head), cpu = new Float64Array(buf, H, L.cpu), V = PB(u[3], u[4]), sums = new Float32Array(buf, H + C + V, T.lag * L.sum);
    FBF.engine.restoreState(E, buf, H + C + V + sumBytes());
    FBF.ring.clear(ring);
    for (let i = 0; i < u[10]; i++) FBF.ring.putF(ring, u[9] + i, sums, i * L.sum);
    if (u[10] > 0) FBF.engine.restoreSummary(E, u[9] + u[10] - 1, sums, (u[10] - 1) * L.sum); // build 182: the newest summary back into the GPU's ring too: the next step's reach reads its balance point (build 181's replays differed in 1 or 2 words, the reaches of the first step)
    for (let i = 0; i < keeper.length; i++) keeper[i] = cpu[i];
    rng[0] = u[7];
    return u[2];
  }
  function joints(buf, E) { return new Float32Array(buf, H + C + PB(E.n, E.m) + sumBytes() + FBF.engine.stateAt(E, 'pos'), 8 * E.n); } // the joints' places in a snapshot: x, y, z high, 1 / mass, x, y, z low, 0
  function where(buf) { const u = new Uint32Array(buf, 0, L.head), G = H + C + PB(u[3], u[4]); return { k: u[2], K: new Float64Array(buf, H, L.cpu), m: new Float32Array(buf, G + Math.max(0, u[10] - 1) * L.sum * 4, L.sum) }; } // a snapshot's step, its keeper's numbers and its newest summary (the plane's middle in words 1 to 3)
  function lift(buf, E, dz) { // all of a snapshot's flight dz m up, in one piece (proc/place.js): the joints now and a step before, so their speeds stay, the plane's middle in the summaries, and the float's and the crane's places in the world where they act (proc/keeper.js's K)
    const G = H + C + PB(E.n, E.m), P = joints(buf, E), O = new Float32Array(buf, G + sumBytes() + FBF.engine.stateAt(E, 'old'), L.old.joint * E.n), s = new Float32Array(buf, G, T.lag * L.sum), K = new Float64Array(buf, H, L.cpu), n = new Uint32Array(buf, 0, L.head)[10];
    const go = (a, i) => { const z = a[i] + a[i + 4] + dz; a[i] = z; a[i + 4] = z - a[i]; }; for (let i = 0; i < E.n; i++) { go(P, 8 * i + 2); go(O, L.old.joint * i + 2); } for (let i = 0; i < n; i++) s[i * L.sum + 3] += dz; if (K[42] !== 0) K[46] += dz; if (K[51] !== 0) K[54] += dz;
  }
  function picks(buf, pk) { FBF.pickups.load(pk, new Uint32Array(buf, 0, L.head), 15); } // build 203: the flight's band pickups at the snapshot's step, into pk
  function patch(buf) { const i32 = new Int32Array(buf, 0, L.head), f32 = new Float32Array(buf, 0, L.head), p = FBF.world.PATCH; return { ix: i32[11], iy: i32[12], mode: i32[13] & 255, scale: f32[14], at: [(i32[31] << 16 >> 16) * p, (i32[31] >> 16) * p] }; } // build 199: the ground mesh, the world's scale and the valley's place in the world at the snapshot's step
  const waves = (buf) => new Uint32Array(buf, 0, L.head)[13] >>> 8; // build 251
  function gpuPart(buf) { const u = new Uint32Array(buf, 0, L.head); return new Uint8Array(buf, H + C + PB(u[3], u[4]) + sumBytes()); }
  function stands(buf) { const u = new Uint32Array(buf, 0, L.head); return new Uint32Array(buf, H + C, FBF.stands.words(u[3], u[4])); } // the part after the CPU state: the reads' schedule and the newest read (proc/stands.js's load)
  return { make: make, record: record, capture: capture, fill: fill, check: check, apply: apply, stageSize: stageSize, size: size, gpuPart: gpuPart, stands: stands, patch: patch, picks: picks, waves: waves, joints: joints, where: where, lift: lift };
})();
