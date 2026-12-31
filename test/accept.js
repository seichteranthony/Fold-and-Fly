// The accept test, in the page, so it runs on the phone as the game runs. A button starts it, and so does ?accept in the page's address (?accept=valley,start: those rows alone).
// Build 269: about a minute on the phone, in three parts (runTest below): the GPU step against the CPU step (test/cpu_step.js) while its code is new to the phone, the whole plane's cruise and dive, and the start plane's dive and repair.
// Every other check of builds 107 to 265 is a row of ROWS, which Claude runs in the lab (test/browser.js).
var FBF = globalThis.FBF || (globalThis.FBF = {});
FBF.accept = (function () {
  'use strict';
  function vis(t0) { const G = FBF.main.internals.G, L = G.hidLog || [], now = performance.now(); let h = 0; for (let i = 0; i < L.length; i++) { const e = L[i][1] < 0 ? now : L[i][1]; if (e > t0) h += e - Math.max(L[i][0], t0); } return now - t0 - h; } // build 203: the ms since t0 that the page showed: a check's limit counts no time that the phone hid the page (build 202's phone run hid it 40 minutes, and a 60 s limit stopped the levels' check before its step)
  const F = FBF, L = FBF.LAYOUT;
  const EXPECT = { ringHz: 23.21, ringZeta: 0.386, spinKept: 0.9990, flown: { pull: 6, from: 120, to: 360, at: [360, 720] } }; // build 179: the matchstick plane's, whole, on the CPU step (tools/expect_study.js): its wing's first bend (ringSet) rings at 23.21 Hz with 0.386 of critical (build 247: measured again, after the blocks' solve of build 227 and the glue of builds 230 to 234; 25.56 Hz and 0.305 at build 212, on its longer legs; 25.60 Hz at build 211, with its props of 5 g and its hubs' clay; 11.97 Hz and 0.232 with build 209's of 2 g; 17.71 Hz and 0.274 with build 205's hulls; 27.78 Hz and 0.362 before), too damped to time well (some three peaks), so the report shows it beside the GPU's and the test holds it to nothing; its spin keeps 99.897%. The flown glide's pull, as before (its roll and heading were the big daddy's CPU flight's, builds 132 to 178)
  // the CPU step's numbers for these runs. Builds 130 to 178 held the big daddy's (its tail plane's swing at 2.487 Hz with 0.070 of critical, its spin 99.90%, and its flown glide's roll and heading)
  const BUMP = { amp: 0.015, seed: 198, fall: 8 * Math.PI / 180, speed: 1, secs: 3, sink: 0.04, read: 6, up: 0.05 }; // build 198 (Tony, 2026-12-18: "The contact and draw rules have to match the physics (test a plane rolling slowly on
  // an uneven bumpy surface.)"), Claude's numbers: the mesh's bumps (up to 1.5 cm) on a fall of 8 degrees along the plane's course, so the slope's pull meets the wheels' and the pin's drag (g sin 8 = 1.37 m/s^2)
  // and the plane rolls slowly at about its start speed of 1 m/s; the live roll's real seconds, the most that a leg may bend (build 212), a read of the GPU's places every 6 slots, and the height that the live roll's plane comes down from (build 212: a landing at about 1 m/s, so the legs' bend and spring show)
  const NUDGE = 3e-8, SPREAD = 3; // build 373 (Claude's numbers), for the growth's slots that end past NEAR: how far the CPU step's start moves (m; the GPU's places are off by that much inside a solve), and how many times its own spread the GPU may be off
  const NEAR = 5e-6, FEW = 0.01; // NEAR (m): how near the GPU's places must end to the CPU step's, after 3 steps of free flight and in each slot of a hit. FEW: the share of the joints that may end farther in a hit's slot (build 123). A hit's solve magnifies f32's rounding: the CPU step against itself, its start nudged by 0.2 um, ends up to 2.6 um apart in 7 of the check's 8 slots, and in the 8th two joints jump by 36 um where a part sits at the edge between slack and tight. A real fault moves many joints: a contact 10% soft takes 16 to 96 joints past NEAR in 4 of the 8 slots, and a coarse correction with no contacts takes 12 to 944 joints past it in 7 of them
  let busy = false, runs = 0; // runs: accept tests since the page opened
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const yn = (v) => (v ? 'yes' : 'no');
  function cmp(a, b) { // bit for bit: how many 32-bit words differ, and the first
    const x = new Uint32Array(a), y = new Uint32Array(b);
    if (x.length !== y.length) return { n: -1, first: -1 };
    let n = 0, first = -1;
    for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) { if (first < 0) first = i; n++; }
    return { n: n, first: first };
  }
  function q(a, p) { const v = Array.from(a).sort((x, y) => x - y); return v.length ? v[Math.min(v.length - 1, Math.floor(p * (v.length - 1)))] : 0; }
  // Build 179 (Tony, 2026-12-16: "the tests with no rendering are my freeze complaint", "I just gotta see the crashes"): each check's engine shows on the screen while the check runs. A view is the newest
  // engine a check made (made, freed), or the page's own engine while a check steps it with the game's loop stopped (watch, unwatch); the page draws the newest view with a still camera (main.js's look)
  // that frames the plane where aim put it: at its rest places, or where the CPU step's state that the check put on the GPU has it (upload)
  function aim(v, x, stride, n, gone) { // the view's middle and reach: the plane's joints at places x (stride numbers a joint), but those that gone marks (a joint that home's image holds as not built)
    let c0 = 0, c1 = 0, c2 = 0, k = 0; for (let i = 0; i < n; i++) { if (gone && gone[i]) continue; c0 += x[i * stride]; c1 += x[i * stride + 1]; c2 += x[i * stride + 2]; k++; } if (!k) return; c0 /= k; c1 /= k; c2 /= k;
    let r = 0; for (let i = 0; i < n; i++) { if (gone && gone[i]) continue; r = Math.max(r, Math.hypot(x[i * stride] - c0, x[i * stride + 1] - c1, x[i * stride + 2] - c2)); }
    v.at[0] = c0; v.at[1] = c1; v.at[2] = c2; v.r = Math.max(r, 0.05);
  }
  async function watch(G, E, R) { // a view of engine E (its renderer R: the page's own for its own engine), at the plane's rest places
    const v = { E: E, R: R, own: false, at: new Float64Array(3), r: 1, q: new Float64Array(8), on: 0, fn: new Float64Array(F.FN.n), e: new Float64Array(8), V: new Float32Array(16), P: new Float32Array(16), vp: new Float32Array(16), t: 0, busy: false }; // q, on: the camera's eased anchor (main.js's look)
    aim(v, E.St.pos, 4, E.n); G.views.push(v); E.view = v; return v;
  }
  function unwatch(G, E) { for (let i = G.views.length - 1; i >= 0; i--) if (G.views[i].E === E) { const v = G.views[i]; G.views.splice(i, 1); E.view = null; if (v.own) F.render.destroy(v.R); return; } }
  async function made(G, St, W, Air) { // a check's own engine on the page's device, and its view
    const E = await F.engine.create(G.gpu, St, W, Air), R = await F.render.ready(F.render.create(G.gpu, E, G.R)), v = await watch(G, E, R); v.own = true; return E;
  }
  function freed(G, E) { unwatch(G, E); F.engine.destroy(E); } // a check's engine, and its view, gone
  function clearViews(G) { while (G.views.length) unwatch(G, G.views[G.views.length - 1].E); } // a run's start and end: no view of an engine that a check left behind

  // a run on a test engine of its own: from rest with the velocities vel0 (or none), steps steps (kick: [step, x, y, z] or null), each step's state and summary kept
  async function solveParts(G, E, det) { // build 255: the coarse correction kernel by kernel on this GPU against the CPU step (f64): one round from a bent plane that swings, at the GPU's own places after its first sweep. The first part that is wrong names the kernel. No check: a fact for the log
    const St = G.St, n = St.n, B = E.B, T = B.tab, at_ = B.at, mt = B.mat, dev = G.gpu.dev, U = GPUBufferUsage, O = F.cpuStep.make(St), h = 1 / F.TIME.rate, s = 1, last = (k) => { let r = -1; for (let i = E.preAt; i < E.moreAt; i++) if (E.list[i].k === k) r = i; return r; };
    for (let i = 0; i < n; i++) { O.v[i * 3 + 2] = 0.4 * Math.cos(7 * St.pos[i * 4]) - 0.2; O.v[i * 3] = 0.1 * Math.sin(9 * St.pos[i * 4 + 1]); } setHistory(O); F.engine.load(E, St);
    const got = async (upto, want) => { upload(E, O); const P = E.slotF[s], Q = E.slotU[s]; P.fill(0); P[0] = h; Q[12] = n; Q[13] = E.m; Q[14] = s; Q[15] = s; F.engine.writeInputs(E, s, 1); const enc = dev.createCommandEncoder(), out = {}, bufs = []; F.engine.recordList(E, enc, s, E.list.slice(1, upto + 1), 1, false);
      for (const k of want) { const b = dev.createBuffer({ size: E.buf[k].size, usage: U.MAP_READ | U.COPY_DST }); enc.copyBufferToBuffer(E.buf[k], 0, b, 0, b.size); bufs.push([k, b]); } dev.queue.submit([enc.finish()]); for (const [k, b] of bufs) { await b.mapAsync(GPUMapMode.READ); out[k] = new Float32Array(b.getMappedRange().slice(0)); b.destroy(); } return out; };
    const A = await got(last('blkD'), ['blm', 'xc', 'qc']), Z = await got(last('blkZ'), ['blm', 'dz']), xg = new Float64Array(3 * n), qg = Float64Array.from(A.qc.subarray(0, 4 * n)); for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) xg[i * 3 + c] = A.xc[i * 8 + c] + A.xc[i * 8 + 4 + c];
    const tr = F.cpuStep.step(O, { acc: [0, 0, 0], keep: true, stop: 'sweep' }), solve = F.blocks.solve; let M0 = null, YA = null; F.blocks.solve = function (b, M, c) { if (!M0) M0 = { D: M.D.slice(), S: M.S.slice(), Y: M.Y.slice() }; solve(b, M, c); if (!YA) YA = M.Y.slice(); }; let dc; try { dc = F.cpuStep.coarseAt(O, xg, qg, tr.hh); } finally { F.blocks.solve = solve; }
    const m = A.blm, col = (o, c, r) => m[4 * (o + c) + r], own = (o, r, c) => { if (r > c) { const t = r; r = c; c = t; } if (c < 3) return col(o, c, r); if (r < 3) return col(o, c, r); const C = [[0, 3], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3], [6, 0], [6, 1], [6, 2]][(c - 3) * 3 + r - 3]; return m[4 * (o + C[0]) + C[1]]; }, two = (o, r, c) => (r < 3 ? (c < 3 ? col(o, c, r) : col(o, c, r)) : c < 3 ? col(o, 6 + c, r - 3) : m[4 * (o + (c - 3) * 3 + r - 3) + 3]);
    const part = (count, block, gpu, cpu) => { let worst = 0, at1 = -1, bad = 0; for (let b = 0; b < count; b++) { let big = 1e-30, d = 0, nan = false; for (let r = 0; r < block[0]; r++) for (let c = 0; c < block[1]; c++) { const g = gpu(b, r, c), v = cpu(b, r, c); big = Math.max(big, Math.abs(v)); if (g !== g || !isFinite(g)) nan = true; else d = Math.max(d, Math.abs(g - v)); } if (nan) bad++; else if (d / big > worst) { worst = d / big; at1 = b; } } return (bad ? bad + ' of ' + count + ' no numbers, ' : '') + 'within ' + worst.toExponential(1) + ' of their own size (the worst: ' + at1 + ')' + (bad || worst > 0.05 ? ' WRONG' : ''); };
    let jn = 0, ce = 0; for (let j = 0; j < n; j++) if (!(m[4 * (mt.join + j)] > 0.5) !== !!O.out[j]) jn++; for (let b = 0; b < B.nb; b++) if (O.own[b] >= 0 && m[4 * b] !== O.ctr[b]) ce++;
    let big = 0, dy = 0, dm = 0, nan = 0, rej = 0; for (let b = 0; b < B.nb; b++) for (let c = 0; c < 3; c++) { const g = Z.blm[4 * (mt.y + 2 * b) + c], v = YA[6 * b + c]; if (g !== g || !isFinite(g)) nan++; else dy = Math.max(dy, Math.abs(g - v)); } for (let i = 0; i < n; i++) { if (Z.dz[8 * i + 3] > 0.5) rej++; for (let c = 0; c < 3; c++) { big = Math.max(big, Math.abs(dc[6 * i + c])); dm = Math.max(dm, Math.abs(Z.dz[8 * i + c] - dc[6 * i + c])); } }
    return 'the solve kernel by kernel on this GPU against the CPU step (build 255): blkR: ' + jn + ' joints and ' + ce + ' centers wrong | blkK, between two blocks: ' + part(B.ne, [6, 6], (e, r, c) => two(mt.slot + 9 * T[at_.edge + 5 * e + 2], r, c), (e, r, c) => M0.S[36 * T[at_.edge + 5 * e + 2] + 6 * r + c]) + ' | blkD, the blocks\' own: ' + part(B.nb, [6, 6], (b, r, c) => own(mt.diag + 7 * b, r, c), (b, r, c) => M0.D[36 * b + 6 * r + c]) + ', their right sides: ' + part(1, [B.nb, 6], (q, b, c) => m[4 * (mt.y + 2 * b + (c > 2 ? 1 : 0)) + c % 3], (q, b, c) => M0.Y[6 * b + c])
      + ' | blkL to blkB, the answers: ' + (nan ? nan + ' no numbers, ' : '') + 'within ' + (dy * 1e6).toFixed(3) + ' um | blkZ, the moves: ' + (rej ? rej + ' joints thrown away, ' : '') + 'within ' + (dm * 1e6).toFixed(3) + ' um of the CPU step\'s, the largest ' + (big * 1e6).toFixed(1) + ' um' + (nan || rej || dm > 0.01 * big ? ' WRONG' : ' right');
  }
  async function run(G, E, vel0, steps, kick, keep, opt) { // opt: acc, the pull on every joint, and setup(E), a change to the state after the load
    const dev = G.gpu.dev, n = E.n, U = GPUBufferUsage, sz = F.engine.stateSize(E), sb = L.sum * 4, acc = (opt && opt.acc) || [0, 0, 0];
    F.engine.load(E, G.St);
    if (vel0) { // a set: every joint as if it had always moved at its velocity (test/cpu_step.js's set, and setHistory): the place a slot of h before, as high and low parts, and the velocity then
      dev.queue.writeBuffer(E.buf.vel, 0, vel0); const old = new Float32Array(n * 12), h = 1 / F.TIME.rate;
      for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { const xm = G.St.pos[i * 4 + c] - h * vel0[i * 4 + c]; old[i * 12 + c] = Math.fround(xm); old[i * 12 + 4 + c] = Math.fround(xm - old[i * 12 + c]); old[i * 12 + 8 + c] = vel0[i * 4 + c]; }
      dev.queue.writeBuffer(E.buf.old, 0, old);
    }
    if (opt && opt.setup) opt.setup(E);
    const st = dev.createBuffer({ size: Math.max(16, (keep ? steps : 1) * sz), usage: U.MAP_READ | U.COPY_DST }), sm = dev.createBuffer({ size: steps * sb, usage: U.MAP_READ | U.COPY_DST });
    for (let s0 = 1; s0 <= steps; s0 += 48) { // the inputs' ring holds 64 steps: a chunk of 48 a submit
      const k = Math.min(48, steps - s0 + 1), enc = dev.createCommandEncoder();
      for (let s = s0; s < s0 + k; s++) {
        const P = E.slotF[s % L.slots], Uu = E.slotU[s % L.slots], kk = kick && kick[0] === s;
        P.fill(0); P[0] = 1 / F.TIME.rate; P[4] = acc[0]; P[5] = acc[1]; P[6] = acc[2];
        if (kk) { P[8] = kick[1]; P[9] = kick[2]; P[10] = kick[3]; P[11] = 1; }
        Uu[12] = n; Uu[13] = E.m; Uu[14] = s; Uu[15] = s % L.sumSlots;
      }
      F.engine.writeInputs(E, s0, k);
      for (let s = s0; s < s0 + k; s++) { F.engine.recordSteps(E, enc, s, 1, null); if (keep || s === steps) F.engine.copyState(E, enc, st, keep ? (s - 1) * sz : 0); }
      F.engine.copySummaries(E, enc, s0, k, sm, (s0 - 1) * sb);
      dev.queue.submit([enc.finish()]);
    }
    await st.mapAsync(GPUMapMode.READ); await sm.mapAsync(GPUMapMode.READ);
    const out = { state: st.getMappedRange().slice(0), sums: new Float32Array(sm.getMappedRange().slice(0)), sz: sz };
    st.destroy(); sm.destroy();
    return out;
  }
  const at = (R, s) => new Float32Array(R.state, (s - 1) * R.sz, R.sz / 4); // step s's state: places (8 a joint: high, low), velocities (4), the step before (12) and the last slot (4), turns (8), the marks
  const place = (g, i, c) => g[i * 8 + c] + g[i * 8 + 4 + c]; // a place from its high and low parts

  async function cpuCheck(G, E, det, when) { // the GPU step against the CPU step (f64), 3 steps of a 1 m/s kick from rest; and the GPU against its own second run
    const St = G.St, n = St.n, O = F.cpuStep.make(St), steps = 3, kick = [1, 0, 0, -1];
    const A = await run(G, E, null, steps, kick, true), B = await run(G, E, null, steps, kick, true), rows = [];
    let worst = 0;
    for (let s = 1; s <= steps; s++) {
      const tr = F.cpuStep.step(O, { acc: [0, 0, 0], kick: s === 1 ? [0, 0, -1] : null }), g = at(A, s);
      let dx = 0, mv = 0;
      for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { dx = Math.max(dx, Math.abs(place(g, i, c) - O.x[i * 3 + c])); mv = Math.max(mv, Math.abs(O.x[i * 3 + c] - St.pos[i * 4 + c])); }
      worst = Math.max(worst, dx);
      rows.push('step ' + s + ' ' + (dx * 1e6).toFixed(3) + ' um of ' + (mv * 1e3).toFixed(3) + ' mm (CPU start ' + tr.b + ', coarse ' + tr.al.join(' ') + ')');
    }
    const same = cmp(A.state, B.state).n === 0 && cmp(A.sums.buffer, B.sums.buffer).n === 0, ok = worst < NEAR && same;
    det.push(when + ': the GPU step against the CPU step, a 1 m/s kick: ' + rows.join(' | ') + ' | the GPU twice: ' + (same ? 'identical' : 'DIFFERENT'));
    return { ok: ok, line: when + ': GPU against CPU ' + (worst * 1e6).toFixed(3) + ' um after 3 steps ' + (worst < NEAR ? 'right' : 'WRONG') + ' | GPU twice ' + (same ? 'identical' : 'DIFFERENT') };
  }

  function upload(E, O) { // the CPU step's state onto the GPU: places and the step before as high and low parts, velocities, turns and their last steps, the last slot, the breaks
    const n = E.n, St = E.St, pos = new Float32Array(n * 8), vel = new Float32Array(n * 4), OL = L.old, old = new Float32Array(n * OL.joint + OL.last + St.nS * OL.stick + OL.rock), trn = new Float32Array(n * 8), q = E.dev.queue;
    for (let i = 0; i < n; i++) {
      for (let c = 0; c < 3; c++) { const x = O.x[i * 3 + c], xm = O.xm[i * 3 + c]; pos[i * 8 + c] = Math.fround(x); pos[i * 8 + 4 + c] = Math.fround(x - pos[i * 8 + c]); old[i * 12 + c] = Math.fround(xm); old[i * 12 + 4 + c] = Math.fround(xm - old[i * 12 + c]); vel[i * 4 + c] = O.v[i * 3 + c]; old[i * 12 + 8 + c] = O.vm[i * 3 + c]; trn[i * 8 + 4 + c] = O.w[i * 3 + c]; }
      pos[i * 8 + 3] = 1 / O.m[i]; vel[i * 4 + 3] = St.vel[i * 4 + 3]; for (let c = 0; c < 4; c++) trn[i * 8 + c] = O.q[i * 4 + c]; trn[i * 8 + 7] = O.gone[i] ? 2 : O.und[i]; // build 208: the joint's way with the ground
    }
    old[n * 12] = O.dtp; old[n * 12 + 1] = O.kindp; old[n * 12 + 2] = O.ghNow ? 1 : 0; old[n * 12 + 3] = O.caught ? 1 : -O.quiet; // the last slot's time and its kind (build 175: j for BDF2 at h / 2^j, fine + 1 for implicit Euler at h; before, its j), 1 when the glue's flow is the bends now, and 1 when the catch holds the plane, or below 0 how many slots in a row touched nothing (build 385)
    const NA = F.frame.loss.arms.length; // the glue's flow and its flow a slot before in each relaxation (build 124): each end's (and the twist's after end i's), as frame.wgsl's bendsOf
    for (let k = 0; k < St.nS; k++) for (let r = 0; r < NA; r++) for (const [o, f] of [[n * OL.joint + OL.last + k * OL.stick + 16 * r, O.gs], [n * OL.joint + OL.last + k * OL.stick + 16 * r + 8, O.gsm]]) { const g = (k * NA + r) * 7; for (let c = 0; c < 3; c++) { old[o + c] = f[g + c]; old[o + 4 + c] = f[g + 3 + c]; } old[o + 3] = f[g + 6]; }
    for (let i = 0; i < 3; i++) { const o = n * OL.joint + OL.last + St.nS * OL.stick + 16 * i, W9 = F.cpuStep.RKW, R = O.rk.subarray(W9 * i, W9 * i + W9); for (let c = 0; c < 3; c++) { old[o + c] = Math.fround(R[c]); old[o + 4 + c] = R[c] - old[o + c]; old[o + 8 + c] = R[4 + c]; } old[o + 3] = R[3]; old[o + 7] = R[7]; old[o + 11] = R[12]; for (let c = 0; c < 4; c++) old[o + 12 + c] = R[8 + c]; } // build 243: the raven's stones
    q.writeBuffer(E.buf.pos, 0, pos); q.writeBuffer(E.buf.vel, 0, vel); q.writeBuffer(E.buf.old, 0, old); q.writeBuffer(E.buf.trn, 0, trn); const mk2 = new Uint32Array(E.mrkWords); mk2.set(O.brk); mk2.set(O.cnt, E.m); mk2.set(O.poff, 2 * E.m); q.writeBuffer(E.buf.mrk, 0, mk2); // build 190: and each part's count of builds. Build 192: and each square's paper flag
    const pc = O.pc, pw = new Uint32Array(E.pcsBytes / 4), pf = new Float32Array(pw.buffer), H = 3 * n; // the pieces as the CPU step reads them (build 138): each joint's piece, the search's newest labels, and the header (the plane, a search that runs, the breaks' counts at its start as f32 bits, the count of pieces)
    pw.set(pc.lab, 0); pw.set(pc.sa, n); pw[H] = pc.main; pw[H + 1] = pc.run ? 1 : 0; pf[H + 3] = pc.cnt[0]; pf[H + 4] = pc.cnt[1]; pf[H + 5] = pc.cnt[2]; pw[H + 6] = pc.count; pw[H + 7] = pc.gen; pw[H + 8] = O.over; pw.set(O.gone, H + 16 + Math.ceil(n / 64) + n); q.writeBuffer(E.buf.pcs, 0, pw); // build 152: and the joints of a part that left, in the table's last region. Build 190: and overspeed's charge (us) in the header's word 8
    if (E.view) aim(E.view, O.x, 3, n, O.gone); // build 179: the check's view frames the plane where the CPU step's state puts it
  }
  async function catchCheck(G, det) { // the catch (Tony's call A at build 119) on the GPU against the CPU step: with the catch on and gravity, the plane falls toward the ground at 1 m/s from 30 mm over it.
    // The first slot whose move reaches the ground holds it where it is, and so does every slot after it. Each GPU slot from the CPU step's state: the same slot holds, the places agree, a held slot
    // leaves no velocity, and no joint goes under the ground
    const St = G.St, n = St.n, Wn = F.world.numbers(St), g = F.PHYS.g, O = F.cpuStep.make(St, Wn), dev = G.gpu.dev, U = GPUBufferUsage, slots = 6, rows = [], E = await made(G, St, Wn);
    let low = Infinity, ok = true, first = -1, worst = 0, under = Infinity, vHeld = 0, mHeld = 0;
    for (let i = 0; i < n; i++) low = Math.min(low, St.pos[i * 4 + 2]);
    for (let i = 0; i < n; i++) { O.x[i * 3 + 1] = Math.fround(St.pos[i * 4 + 1] - 1.6); O.x[i * 3 + 2] = Math.fround(St.pos[i * 4 + 2] + Wn.ground + 0.03 - low); O.v[i * 3 + 2] = -1; } // 1.6 m behind home, clear of the tree
    setHistory(O); F.engine.load(E, St);
    const read = async (b) => { await b.mapAsync(GPUMapMode.READ); const r = b.getMappedRange().slice(0); b.destroy(); return r; };
    try {
      for (let s = 1; s <= slots; s++) {
        upload(E, O); const P = E.slotF[s % L.slots], Uu = E.slotU[s % L.slots]; P.fill(0); P[0] = 1 / F.TIME.rate; P[3] = 1; P[6] = -g; Uu[12] = n; Uu[13] = E.m; Uu[14] = s; Uu[15] = s % L.sumSlots; F.engine.writeInputs(E, s, 1);
        const enc = dev.createCommandEncoder(), bp = dev.createBuffer({ size: n * 32, usage: U.MAP_READ | U.COPY_DST }), bv = dev.createBuffer({ size: n * 16, usage: U.MAP_READ | U.COPY_DST }), bs = dev.createBuffer({ size: L.sum * 4, usage: U.MAP_READ | U.COPY_DST });
        F.engine.recordSteps(E, enc, s, 1, null); enc.copyBufferToBuffer(E.buf.pos, 0, bp, 0, n * 32); enc.copyBufferToBuffer(E.buf.vel, 0, bv, 0, n * 16); F.engine.copySummaries(E, enc, s, 1, bs, 0); dev.queue.submit([enc.finish()]);
        const gp = new Float32Array(await read(bp)), gv = new Float32Array(await read(bv)), gs = new Uint32Array(await read(bs)), x0 = O.x.slice();
        const tr = F.cpuStep.step(O, { acc: [0, 0, -g], kick: null, catch: true }), gh = (gs[14] & L.flag.hold) !== 0;
        let dx = 0, vm = 0, mv = 0, lo = Infinity;
        for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) { dx = Math.max(dx, Math.abs(place(gp, i, c) - O.x[i * 3 + c])); vm = Math.max(vm, Math.abs(gv[i * 4 + c])); mv = Math.max(mv, Math.abs(O.x[i * 3 + c] - x0[i * 3 + c])); } lo = Math.min(lo, place(gp, i, 2) - Wn.ground); }
        if (gh !== tr.hold) ok = false; if (gh && first < 0) first = s; if (gh) { vHeld = Math.max(vHeld, vm); mHeld = Math.max(mHeld, mv); }
        worst = Math.max(worst, dx); under = Math.min(under, lo);
        rows.push('slot ' + s + ' GPU ' + (gh ? 'held' : 'free') + ', CPU ' + (tr.hold ? 'held' : 'free') + ': the places ' + (dx * 1e6).toFixed(3) + ' um apart, the lowest joint ' + (lo * 1e3).toFixed(2) + ' mm over the ground, the GPU\'s fastest joint ' + vm.toExponential(1) + ' m/s, the CPU step\'s move ' + (mv * 1e6).toFixed(3) + ' um');
      }
    } finally { freed(G, E); }
    ok = ok && first > 0 && worst < NEAR && vHeld === 0 && under > 0;
    det.push('the catch: the plane falls at 1 m/s from 30 mm over the ground with the catch on, each GPU slot from the CPU step\'s state: ' + rows.join(' | '));
    return { ok: ok, line: 'the catch: a plane that falls at 1 m/s toward the ground is held from slot ' + first + ' on, the GPU as the CPU step' + (first > 0 ? '' : ' (WRONG: no slot held)') + ', the places within ' + (worst * 1e6).toFixed(3) + ' um, ' + (under * 1e3).toFixed(2) + ' mm over the ground at the lowest, held slots with no velocity (' + vHeld.toExponential(1) + ' m/s) and a move of ' + (mHeld * 1e6).toFixed(3) + ' um at most' + (ok ? ' (right)' : ' (WRONG)') };
  }
  async function airCheck(G, det, study) { // the air on the GPU (build 131) against the CPU's (test/cpu_air.js, and test/cpu_step.js with it). study, a lab's question and not the test's: { spin: [x, y, z] } gives the start another spin
    // First the glide's set (pre's mode 4): every joint at the trim's pose and velocity, as the CPU places it. Then the plane flies from that start with a spin of its own, so that the rigid motion and
    // every panel's own speed count, and each GPU slot starts from the CPU step's state. In each slot the air's chain runs alone, and its body frame, its rigid motion, each joint's force and each
    // joint's damping block stand against the CPU's. Then the whole slot, gravity and air, stands against the CPU step with the GPU's own forces, so the slots' check holds the step's own work.
    // Its rule is the contact check's (build 123): all but 1% of the joints within the free flight's tolerance. The air pushes the strips' light joints millimeters in a slot across their sticks, and a
    // joint's own Newton step in f32 rounds such a move by micrometers (its block holds the sticks' stiffness beside the joint's inertia, 1e5 times less). Measured at build 131: with the push alone
    // the GPU ends up to 2.2 um from the CPU step, with the damping alone 0.3 um, with neither 0.08 um, on the same path each time. And the slot's objective with the air in it: the GPU's G at the
    // start's points and along its first coarse correction against the CPU step's exact G at the same places. If the GPU takes another path, the CPU step takes it too for the places.
    // Build 132: the flaps bend in these slots, each surface at its own rate (the control's rate at most), so the glue's rest directions at the spars' roots stand against the CPU step's in the
    // objective and in the places. Then one slot more jumps every surface to its limit, and only its objective at the start's points counts: the rest directions at a large angle
    const St = G.St, n = St.n, g = F.PHYS.g, h = 1 / F.TIME.rate, dev = G.gpu.dev, U = GPUBufferUsage, Air = G.Air, gl = G.Wn.glide, A = F.cpuAir.make(St, Air.L), O = F.cpuStep.make(St), slots = 4, rows = [], spin = (study && study.spin) || [0.2, 0.15, -0.25], D2R = Math.PI / 180, FR = [0.5, -0.3, 0.4, -0.5], flapAt = (s) => s > slots ? [20, -20, 20, 20].map((d) => d * D2R) : FR.map((r) => r * s * D2R); // each surface's angle in slot s: a ramp, then the jump to the limit
    const E = await made(G, St, null, Air), q = gl.q, Rm = new Float64Array(9), X0 = new Float64Array(3 * n); F.cpuStep.qToM(q, 0, Rm, 0);
    for (let i = 0; i < n; i++) {
      const b = [St.pos[i * 4], St.pos[i * 4 + 1], St.pos[i * 4 + 2]], r = [Rm[0] * b[0] + Rm[1] * b[1] + Rm[2] * b[2], Rm[3] * b[0] + Rm[4] * b[1] + Rm[5] * b[2], Rm[6] * b[0] + Rm[7] * b[1] + Rm[8] * b[2]];
      const w = [spin[1] * r[2] - spin[2] * r[1], spin[2] * r[0] - spin[0] * r[2], spin[0] * r[1] - spin[1] * r[0]];
      for (let c = 0; c < 3; c++) { X0[i * 3 + c] = gl.c[c] + r[c]; O.x[i * 3 + c] = X0[i * 3 + c]; O.v[i * 3 + c] = gl.v[c] + w[c]; } for (let c = 0; c < 4; c++) O.q[i * 4 + c] = q[c];
    }
    setHistory(O); F.engine.load(E, St);
    const read = async (b) => { await b.mapAsync(GPUMapMode.READ); const r = b.getMappedRange().slice(0); b.destroy(); return r; }, inputs = (s, P) => { const Uu = E.slotU[s % L.slots]; P.fill(0); P[0] = h; Uu[12] = n; Uu[13] = E.m; Uu[14] = s; Uu[15] = s % L.sumSlots; };
    const nth = (k, m) => { let c = 0; for (let i = 0; i < E.list.length; i++) if (E.list[i].k === k && c++ === m) return i; return -1; }, cutS = nth('pick', 0), cutL = nth('pickP', 0), // build 188: the first round's line is pickP's (each piece's own; the plane's sums still in ctl[6] and ctl[7])
      LEN = [0, 1, 0.5, 0.25, 0.125, 0.0625];
    const piece = async (s, upto, want) => { // from the CPU step's state: pre, the air's chain and the step's dispatches to upto, then the buffers wanted
      upload(E, O); const enc = dev.createCommandEncoder(), got = {}, bufs = [];
      F.engine.recordList(E, enc, s, [E.list[0]].concat(E.airList, E.list.slice(1, upto + 1)), 1, false);
      for (const name of want) { const size = { xc: n * 32, qc: n * 16, dz: n * 32, ctl: 128 }[name], b = dev.createBuffer({ size: size, usage: U.MAP_READ | U.COPY_DST }); enc.copyBufferToBuffer(E.buf[name], 0, b, 0, size); bufs.push([name, b]); }
      dev.queue.submit([enc.finish()]);
      for (const [name, b] of bufs) got[name] = new Float32Array(await read(b));
      return got;
    };
    let ok = true, twice = false, worst = 0, farMax = 0, paths = 0, dGs = 0, dGl = 0, dGj = 0, fm = 0, df = 0, cm = 0, dc = 0, dR = 0, dv = 0, dw = 0, setLine = ''; const ft = [0, 0, 0], gf = new Float64Array(3 * n), gk = new Float64Array(6 * n);
    const lp = { done: false, fm: 0, df: 0, cm: 0, dc: 0, sm: 0, ds: 0, half: -1, bare: 0, head: true, order: false, home: false, back: false, gone: [], runs: [], bad: [] }, sz0 = F.engine.stateSize(E), en = { d: 0, pulls: [], want: -1 }, fea = { d: 0, by: 0, bent: 0, n: 0 }; // lost paper (build 136); en (build 215): the engines' own pulls
    try {
      { // the set: pre alone, with the glide's own input
        const P = E.slotF[0]; inputs(0, P); P[8] = gl.v[0]; P[9] = gl.v[1]; P[10] = gl.v[2]; P[11] = 4; for (let c = 0; c < 4; c++) P[20 + c] = q[c]; for (let c = 0; c < 3; c++) P[24 + c] = gl.c[c]; F.engine.writeInputs(E, 0, 1);
        const enc = dev.createCommandEncoder(), bp = dev.createBuffer({ size: n * 32, usage: U.MAP_READ | U.COPY_DST }), bv = dev.createBuffer({ size: n * 16, usage: U.MAP_READ | U.COPY_DST }), bt = dev.createBuffer({ size: n * 32, usage: U.MAP_READ | U.COPY_DST });
        F.engine.recordList(E, enc, 0, [E.list[0]], 1, false); enc.copyBufferToBuffer(E.buf.pos, 0, bp, 0, n * 32); enc.copyBufferToBuffer(E.buf.vel, 0, bv, 0, n * 16); enc.copyBufferToBuffer(E.buf.trn, 0, bt, 0, n * 32); dev.queue.submit([enc.finish()]);
        const gp = new Float32Array(await read(bp)), gv = new Float32Array(await read(bv)), gt = new Float32Array(await read(bt)); let dx = 0, dvs = 0, dq = 0;
        for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) { dx = Math.max(dx, Math.abs(place(gp, i, c) - X0[i * 3 + c])); dvs = Math.max(dvs, Math.abs(gv[i * 4 + c] - Math.fround(gl.v[c]))); } for (let c = 0; c < 4; c++) dq = Math.max(dq, Math.abs(gt[i * 8 + c] - Math.fround(q[c]))); }
        const good = dx < 1e-6 && dvs === 0 && dq === 0; if (!good) ok = false;
        setLine = 'the glide\'s set on the GPU: every joint within ' + (dx * 1e6).toFixed(3) + ' um of the trim\'s pose ' + gl.c[2].toFixed(2) + ' m up, at its velocity and its turn' + (good ? '' : ' (WRONG: velocities ' + dvs.toExponential(1) + ', turns ' + dq.toExponential(1) + ')');
      }
      for (let s = 1; s <= slots + 1; s++) {
        upload(E, O); const P = E.slotF[s % L.slots], fa = flapAt(s); inputs(s, P); P[1] = 1; P[6] = -g; F.FLAP.words(fa, 0, P, 28); F.engine.writeInputs(E, s, 1);
        F.cpuAir.forces(A, O, [0, 0, 0]);
        { // the air's chain alone: what it leaves in adn (the frame) and in yb (each joint's force and block)
          const enc = dev.createCommandEncoder(), ya = F.engine.airAt(St), by = dev.createBuffer({ size: n * 48, usage: U.MAP_READ | U.COPY_DST }), ba = dev.createBuffer({ size: 160, usage: U.MAP_READ | U.COPY_DST });
          F.engine.recordList(E, enc, s, E.airList, 1, false); enc.copyBufferToBuffer(E.buf.yb, ya, by, 0, n * 48); enc.copyBufferToBuffer(E.buf.adn, 0, ba, 0, 160); dev.queue.submit([enc.finish()]);
          const gy = new Float32Array(await read(by)), ga = new Float32Array(await read(ba)); // a joint in yb: its force at 0 to 2, then its block: xx, xy, xz, yy, yz, zz at 3 to 8
          for (let i = 0; i < n; i++) {
            for (let c = 0; c < 3; c++) { gf[i * 3 + c] = gy[i * 12 + c]; fm = Math.max(fm, Math.abs(A.f[i * 3 + c])); df = Math.max(df, Math.abs(gy[i * 12 + c] - A.f[i * 3 + c])); if (s === 1) ft[c] += gy[i * 12 + c]; }
            for (let c = 0; c < 6; c++) { gk[i * 6 + c] = gy[i * 12 + 3 + c]; cm = Math.max(cm, Math.abs(A.c[i * 6 + c])); dc = Math.max(dc, Math.abs(gy[i * 12 + 3 + c] - A.c[i * 6 + c])); }
          }
          for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) dR = Math.max(dR, Math.abs(ga[c * 4 + r] - A.R[r * 3 + c])); // adn holds R by columns, the CPU's by rows
          for (let c = 0; c < 3; c++) { dv = Math.max(dv, Math.abs(ga[16 + c] - A.vcm[c])); dw = Math.max(dw, Math.abs(ga[20 + c] - A.om[c])); }
        }
        if (s > slots) { // the jump to the limit: the objective at the start's points alone
          const gJ = await piece(s, cutS, ['ctl']), snapJ = saveO(O), trJ = F.cpuStep.step(O, { acc: [0, 0, -g], kick: null, air: { f: gf, c: gk }, flap: fa, stop: 'start' }), gmax = Math.max(...trJ.G.map(Math.abs));
          for (let pI = 0; pI < trJ.G.length; pI++) dGj = Math.max(dGj, Math.abs(gJ.ctl[16 + pI] - trJ.G[pI]) / gmax);
          loadO(O, snapJ); break;
        }
        const g0 = await piece(s, cutS, ['ctl']), g1 = await piece(s, cutL, ['ctl', 'xc', 'qc', 'dz']); // the GPU's slot to the start's choice, and to its first coarse step's
        upload(E, O); const enc = dev.createCommandEncoder(), bp = dev.createBuffer({ size: n * 32, usage: U.MAP_READ | U.COPY_DST }), bc = dev.createBuffer({ size: F.engine.CTL, usage: U.MAP_READ | U.COPY_DST });
        F.engine.recordSteps(E, enc, s, 1, null); enc.copyBufferToBuffer(E.buf.pos, 0, bp, 0, n * 32); enc.copyBufferToBuffer(E.buf.ctl, 0, bc, 0, F.engine.CTL); const bg = pfGbuf(E, enc); dev.queue.submit([enc.finish()]); // bg (build 188): each piece's lengths
        const gp = new Float32Array(await read(bp)), gc = new Float32Array(await read(bc)), gG = new Float32Array(await read(bg)), x0 = O.x.slice(), snap = saveO(O), inp = { acc: [0, 0, -g], kick: null, air: { f: gf, c: gk }, flap: fa }; // the CPU step with the GPU's own forces and blocks, and the slot's flaps
        if (s === 1) { // the same slot again: the air's kernels repeat bit for bit
          upload(E, O); const e2 = dev.createCommandEncoder(), b2 = dev.createBuffer({ size: n * 32, usage: U.MAP_READ | U.COPY_DST }); F.engine.recordSteps(E, e2, s, 1, null); e2.copyBufferToBuffer(E.buf.pos, 0, b2, 0, n * 32); dev.queue.submit([e2.finish()]);
          twice = cmp(gp.buffer, await read(b2)).n === 0;
        }
        let tr = F.cpuStep.step(O, inp); const pg = pathOf(gc, gG), same = samePath(pg, tr), cpuPath = 'CPU start ' + tr.b + ', coarse ' + tr.al.join(' '); // the GPU's choices in the slot (ctl: the start's point, the second coarse step, the first)
        if (!same) { paths++; loadO(O, snap); tr = F.cpuStep.step(O, Object.assign({}, inp, { path: pg })); }
        { // the objective with the air in it: at the start's points, and along the GPU's own first correction from the GPU's own places
          const gmax = Math.max(...tr.G.map(Math.abs)); let d = 0; for (let pI = 0; pI < tr.G.length; pI++) d = Math.max(d, Math.abs(g0.ctl[16 + pI] - tr.G[pI])); dGs = Math.max(dGs, d / gmax);
          const xg = new Float64Array(n * 3), dg = new Float64Array(n * 6); for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { xg[i * 3 + c] = g1.xc[i * 8 + c] + g1.xc[i * 8 + 4 + c]; dg[i * 6 + c] = g1.dz[i * 8 + c]; dg[i * 6 + 3 + c] = g1.dz[i * 8 + 4 + c]; }
          const Lx = F.cpuStep.lineAt(O, xg, Float64Array.from(g1.qc), dg, tr.hh, LEN); let dl = 0; for (let pI = 0; pI < LEN.length; pI++) dl = Math.max(dl, Math.abs(g1.ctl[24 + pI] - Lx.G[pI])); dGl = Math.max(dGl, dl / Math.max(gmax, Math.abs(Lx.G[0]))); // against the slot's largest objective value: near the solve's end G itself is small
        }
        let dx = 0, mv = 0, far = 0; for (let i = 0; i < n; i++) { let d = 0; for (let c = 0; c < 3; c++) { d = Math.max(d, Math.abs(place(gp, i, c) - O.x[i * 3 + c])); mv = Math.max(mv, Math.abs(O.x[i * 3 + c] - x0[i * 3 + c])); } dx = Math.max(dx, d); if (d >= NEAR) far++; }
        worst = Math.max(worst, dx); farMax = Math.max(farMax, far);
        rows.push('slot ' + s + ' ' + (dx * 1e6).toFixed(3) + ' um at the farthest joint, ' + far + ' joints past ' + (NEAR * 1e6).toFixed(2) + ', of ' + (mv * 1e3).toFixed(3) + ' mm (' + cpuPath + (same ? ', the GPU the same' : ' | GPU start ' + gc[12] + ', coarse ' + gc[14] + ' ' + gc[13] + ', and the CPU step on that path for the places') + ')');
      }
      { // build 215: the engines, each with a pull of its own (the step's words 19 and 72 to 79) and the trim's differential beside it, on the whole plane's props: one run of the air's chain, each joint's force against the CPU's
        const P = E.slotF[0], own = [0.03, -0.02, 0.05, -0.04, 0.02, -0.05, 0.07, -0.07].map(Math.fround), all = Math.fround(0.09), dif = Math.fround(0.3), ya = F.engine.airAt(St);
        upload(E, O); inputs(0, P); P[1] = 1; P[6] = -g; P[19] = all; P.set(own, 72); P[40] = dif; F.engine.writeInputs(E, 0, 1); F.cpuAir.forces(A, O, [0, 0, 0]); const f0 = Float64Array.from(A.f); F.cpuAir.forces(A, O, [0, 0, 0], [all].concat(own), dif);
        const enc = dev.createCommandEncoder(), by = dev.createBuffer({ size: n * 48, usage: U.MAP_READ | U.COPY_DST }); F.engine.recordList(E, enc, 0, E.airList, 1, false); enc.copyBufferToBuffer(E.buf.yb, ya, by, 0, n * 48); dev.queue.submit([enc.finish()]); const gy = new Float32Array(await read(by));
        for (let i = 0; i < n; i++) { let d = 0, p = 0; for (let c = 0; c < 3; c++) { d = Math.max(d, Math.abs(gy[i * 12 + c] - A.f[i * 3 + c])); p += (A.f[i * 3 + c] - f0[i * 3 + c]) * (A.f[i * 3 + c] - f0[i * 3 + c]); } en.d = Math.max(en.d, d); p = Math.sqrt(p); if (p > 1e-6) en.pulls.push(p); }
        en.want = F.grown.props(St, null).length;
      }
      { // build 341: feathers. Two squares in five wear them, then all: one run of the air's chain each, each joint's force against the CPU's. The wing's panels are arched there, and the sticks have their squares' share of the drag (proc/air.js's bowsOf and exposed)
        const P = E.slotF[0], ya = F.engine.airAt(St), was = O.vane.slice(); upload(E, O); inputs(0, P); P[1] = 1; P[6] = -g; F.engine.writeInputs(E, 0, 1); F.cpuAir.forces(A, O, [0, 0, 0]); const f0 = Float64Array.from(A.f); fea.bent = A.bows.reduce((t, v) => t + (v !== 0 ? 1 : 0), 0);
        for (const few of [true, false]) {
          for (let q = 0; q < St.nQ; q++) O.vane[q] = !few || q % 5 < 2 ? F.loot.built(q % 3, F.loot.MAT[1 + (q % 7)]) : 0; upload(E, O); F.cpuAir.forces(A, O, [0, 0, 0]);
          const enc = dev.createCommandEncoder(), by = dev.createBuffer({ size: n * 48, usage: U.MAP_READ | U.COPY_DST }); F.engine.recordList(E, enc, 0, E.airList, 1, false); enc.copyBufferToBuffer(E.buf.yb, ya, by, 0, n * 48); dev.queue.submit([enc.finish()]); const gy = new Float32Array(await read(by));
          for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { fea.d = Math.max(fea.d, Math.abs(gy[i * 12 + c] - A.f[i * 3 + c])); fea.by = Math.max(fea.by, Math.abs(A.f[i * 3 + c] - f0[i * 3 + c])); } fea.n++;
        }
        O.vane.set(was);
      }
      { // Build 136, lost paper leaves the lattice, and build 240: new paper joins it (spec 6). From the last slot's state six panels lose their paper (two loose edges that face each other, twice, a strip's root's edge, and every edge, three times), a seventh
        // loses one edge, and the covering squares lose all of theirs but one. The air's chain runs once a call of the CPU's forces. Four panels leave the solved form in the first run, lowest first, and two in the second. The third is steady. Then five of the six have their paper again, as the spider builds it: four join in the fourth
        // run, one in the fifth, and the sixth is steady. Each run's forces, blocks, places and list of changes stand against the CPU's exact solve. Then the solved form itself against a new exact one of the panels that are in it, home (the design's form, bit for bit), and a snapshot's way back (the same form and places as before home, bit for bit)
        const nS = St.nS, N = Air.N, Lq = Air.L.sq, full = [], strips = [], P = E.slotF[0], cvs = Air.L.coverSq.find((q) => q >= 0);
        for (let k = 0; k < N; k++) (St.sq[Lq[k] * 8 + 7] === 0xFFFFFFFF ? strips : full).push(k);
        const at = (f) => full[Math.floor(full.length * f)], pc = at(0.4), gone = [at(0.6), at(0.2), strips[3], at(0.3), at(0.5), at(0.8)]; [5, 10, 2, 255, 255, 255].forEach((v, t) => { O.brk[nS + Lq[gone[t]]] = v; }); O.brk[nS + Lq[pc]] = 1;
        for (const q of Air.L.coverSq) if (q >= 0) O.brk[nS + q] = 255; if (cvs !== undefined) O.brk[nS + cvs] = 1; { const w = F.air.pack(St, Air.L.model); for (let k = 0; k < nS; k++) if (F.air.exposed(St, w[k], O.brk) > 1) lp.bare++; } // build 222: the coverings but one lose all of their paper, so the sticks along them stand bare, with four times the drag (proc/air.js's exposed)
        const ya = F.engine.airAt(St), grab = async (name, off, size) => { const enc = dev.createCommandEncoder(), b = dev.createBuffer({ size: size, usage: U.MAP_READ | U.COPY_DST }); enc.copyBufferToBuffer(E.buf[name], off, b, 0, size); dev.queue.submit([enc.finish()]); return read(b); };
        lp.order = true;
        for (let t = 1; t <= 6; t++) {
          if (t === 4) for (const k of gone) if (k !== strips[3]) O.brk[nS + Lq[k]] = 0;
          upload(E, O); inputs(0, P); P[1] = 1; P[6] = -g; F.engine.writeInputs(E, 0, 1);
          F.cpuAir.forces(A, O, [0, 0, 0]);
          const enc = dev.createCommandEncoder(); F.engine.recordList(E, enc, 0, E.airList, 1, false); dev.queue.submit([enc.finish()]);
          const gy = new Float32Array(await grab('yb', ya, n * 48)), pl = new Uint32Array(await grab('agr', 0, E.agrBytes)), hq = new Float32Array(await grab('adn', 160, 48));
          let d1 = 0; for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) { lp.fm = Math.max(lp.fm, Math.abs(A.f[i * 3 + c])); d1 = Math.max(d1, Math.abs(gy[i * 12 + c] - A.f[i * 3 + c])); } for (let c = 0; c < 6; c++) { lp.cm = Math.max(lp.cm, Math.abs(A.c[i * 6 + c])); lp.dc = Math.max(lp.dc, Math.abs(gy[i * 12 + 3 + c] - A.c[i * 6 + c])); } }
          lp.df = Math.max(lp.df, d1); for (let k = 0; k < N; k++) if (pl[k] !== A.agr[k]) lp.order = false;
          if (!headSame(hq, A)) lp.head = false; if (d1 >= 1e-3 * lp.fm) lp.bad.push('run ' + t + ': ' + (d1 * 1e6).toFixed(1) + ' uN'); lp.runs.push(A.change.kind === 0 ? 'steady' : A.change.at.length + (A.change.kind === 1 ? ' leave' : ' join'));
          if (t === 1) lp.half = A.fillNow[pc]; // the fill of the panel with one loose edge
        }
        lp.gone = gone.slice().sort((x, y) => x - y);
        const gm = new Float32Array(await grab('asv', 0, E.asvBytes)), gp = new Uint32Array(await grab('agr', 0, E.agrBytes)), X = F.air.solve(Air.L, A.agr, new Float64Array(N * N)); for (let i = 0; i < N * N; i++) { lp.sm = Math.max(lp.sm, Math.abs(X[i])); lp.ds = Math.max(lp.ds, Math.abs(gm[i] - X[i])); } // the solved form against a new exact one of the panels that are in it
        const stB = dev.createBuffer({ size: sz0, usage: U.MAP_READ | U.COPY_DST }), e1 = dev.createCommandEncoder(); F.engine.copyState(E, e1, stB, 0); F.engine.recordList(E, e1, 0, [E.airHome], 1, false); dev.queue.submit([e1.finish()]); // the state, and then home's kernel
        const stBytes = await read(stB), gh = new Float32Array(await grab('asv', 0, E.asvBytes)), qh = new Uint32Array(await grab('agr', 0, E.agrBytes)); let homeSame = true;
        for (let i = 0; i < N * N; i++) if (gh[i] !== Air.inv[i]) homeSame = false; for (let k = 0; k < N; k++) if (qh[k] !== 0) homeSame = false;
        lp.home = homeSame;
        F.engine.restoreState(E, stBytes, 0); // a snapshot's way back: the solved form and the places are a part of the state
        lp.back = cmp(await grab('asv', 0, E.asvBytes), gm.buffer).n === 0 && cmp(await grab('agr', 0, E.agrBytes), gp.buffer).n === 0;
        lp.done = true;
      }
    } finally { freed(G, E); }
    const chain = df < 1e-3 * fm && dc < 1e-3 * cm && dR < 1e-5 && dv < 1e-5 && dw < 1e-4;
    const obj = dGs < 1e-4 && dGl < 1e-4 && dGj < 1e-4; // f32 sums a few thousand energies to about 1e-6 of their sum; a wrong share of the air in the objective changes it by a tenth or more
    const lost = lp.done && lp.bare > 0 && lp.df < 1e-3 * lp.fm && lp.dc < 1e-3 * lp.cm && lp.ds < 1e-4 * lp.sm && lp.half === 0.5 && lp.head && lp.order && lp.runs.join() === '4 leave,2 leave,steady,4 join,1 join,steady' && lp.home && lp.back;
    const lostLine = 'paper that goes and comes (builds 136 and 240): panels ' + lp.gone.join(', ') + ' lose their paper, and five of them have it again: ' + lp.runs.join(', ') + ', in the CPU\'s order' + (lp.order && lp.head ? '' : ' (WRONG)') + ', each joint\'s force within ' + (lp.df * 1e6).toFixed(3) + ' uN of the CPU\'s exact solve (' + (lp.df / Math.max(lp.fm, 1e-30)).toExponential(1) + ' of the largest' + (lp.bad.length ? '; ' + lp.bad.join(', ') : '') + '), each damping block within ' + (lp.dc / Math.max(lp.cm, 1e-30)).toExponential(1) + ', the solved form within ' + (lp.ds / Math.max(lp.sm, 1e-30)).toExponential(1) + ' of a new exact one of the panels that are in it, a panel with one loose edge at a fill of ' + lp.half + ', ' + lp.bare + ' sticks with no paper left on them at ' + F.air.BARE + ' times the drag | home: the design\'s solved form again ' + (lp.home ? 'bit for bit' : 'WRONG') + ' | a snapshot\'s way back: the same solved form ' + (lp.back ? 'bit for bit' : 'WRONG') + (lost ? ' (right)' : ' (WRONG)');
    const okEn = en.want > 0 && en.pulls.length === en.want && en.d < 1e-3 * fm, enLine = 'the engines\' own pulls (build 215): ' + en.pulls.map((v) => (v * 1000).toFixed(1)).join(', ') + ' mN on ' + en.want + ' props, each joint\'s force within ' + (en.d * 1e6).toFixed(3) + ' uN of the CPU\'s' + (okEn ? '' : ' (WRONG)');
    const okFe = fea.n === 2 && fea.bent > 0 && fea.by > 0.01 * fm && fea.d < 1e-3 * fm, feLine = 'feathers on two squares in five, and on all (build 341): each joint\'s force within ' + (fea.d * 1e6).toFixed(3) + ' uN of the CPU\'s, where they change one by up to ' + (1e6 * fea.by).toFixed(0) + ' uN, ' + fea.bent + ' panels of the wing arched' + (okFe ? '' : ' (WRONG)');
    ok = ok && chain && obj && twice && okFe && farMax <= Math.max(1, Math.floor(FEW * n)) && lost && okEn;
    const forces = 'each joint\'s force within ' + (df * 1e6).toFixed(3) + ' uN (the largest ' + (fm * 1e3).toFixed(3) + ' mN, so ' + (df / fm).toExponential(1) + ' of it), each damping block within ' + (dc / cm).toExponential(1) + ' of the largest';
    det.push('the air: ' + setLine + ' | the air\'s chain on the GPU against the CPU\'s, in ' + slots + ' slots: the body frame within ' + dR.toExponential(1) + ', its velocity within ' + dv.toExponential(1) + ' m/s, its spin within ' + dw.toExponential(1) + ' rad/s, ' + forces + ' (' + cm.toExponential(2) + ' N s/m)' + (chain ? '' : ' (WRONG)') + ' | in slot 1 the joints\' forces add up to ' + ft.map((v) => v.toFixed(4)).join(', ') + ' N, and the weight is ' + (St.mass * g).toFixed(4) + ' N | the slot\'s objective on the GPU against the CPU step\'s: within ' + dGs.toExponential(1) + ' of the slot\'s largest value at the start\'s points, within ' + dGl.toExponential(1) + ' of it along the first coarse correction, and within ' + dGj.toExponential(1) + ' with every flap jumped to 20 degrees' + (obj ? '' : ' (WRONG)') + ' | the flaps bend ' + FR.join(', ') + ' degrees a slot (the wing\'s left, its right, the tail, the fins) | ' + enLine + ' | ' + feLine + ' | each GPU slot with gravity and the air against the CPU step with the same forces, from the CPU step\'s state at the glide\'s start with a spin: ' + rows.join(' | ') + ' | ' + lostLine);
    return { ok: ok, line: 'the air: ' + setLine + ' | ' + forces + ' | ' + slots + ' slots of a glide, the GPU against the CPU step: the farthest joint ' + (worst * 1e6).toFixed(3) + ' um, at most ' + farMax + ' joints past ' + (NEAR * 1e6).toFixed(2) + ' um (' + Math.max(1, Math.floor(FEW * n)) + ' may), its objective within ' + Math.max(dGs, dGl).toExponential(1) + ' of the CPU step\'s, the flaps bent in every slot (at 20 degrees the objective within ' + dGj.toExponential(1) + '), ' + paths + ' paths another way | ' + enLine + ' | ' + feLine + ' | GPU twice ' + (twice ? 'identical' : 'DIFFERENT') + ' | paper that goes and comes: ' + lp.runs.join(', ') + ', each joint\'s force within ' + (lp.df * 1e6).toFixed(3) + ' uN of the exact solve, the solved form within ' + (lp.ds / Math.max(lp.sm, 1e-30)).toExponential(1) + ', home ' + (lp.home ? 'whole' : 'WRONG') + ', a snapshot\'s way back ' + (lp.back ? 'the same' : 'WRONG') + (ok ? ' (right)' : ' (WRONG)') };
  }
  function headSame(hq, A) { // build 240: the GPU's list of what changes the lattice's solved form in a run (frame.wgsl's airQ: adn[AQ] to adn[AQ + 2]) against the CPU's (test/cpu_air.js's change): a leave or a join, the panels that wait, whether a body other than the plane has a panel that lifts, the panels, and their blocks
    const ch = A.change; if (hq[0] !== ch.kind || hq[1] !== ch.wait || hq[2] !== (ch.cross ? 1 : 0)) return false; for (let t = 0; t < 4; t++) if (hq[4 + t] !== (t < ch.at.length ? ch.at[t] : -1) || hq[8 + t] !== (t < ch.at.length ? ch.to[t] : -1)) return false; return true;
  }
  async function growCheck(G, det) { // build 156: the plane that starts small, on the GPU against the CPU step (spec 5.4 and 9.1). An engine of its own with home's image of the start plane, for the page's plane as it is planted (build 205: the game's plane, whose frame holds the parts of all its forms)
    // (proc/grown.js: particle/frame.wgsl's hom). Slot 1 is a cruise's set, as the keeper sends it: pre, pieH, airH and papS make the image, the air acts on the
    // start plane's lattice, and each prop pulls (airJ). Its marks, pieces, gone joints and paper stand against the image, word for word, and its places against the CPU step's home and
    // slot. Then slots from the CPU step's state: two of flight, one that builds a stick with its joint, one of flight with that joint, and one that
    // builds a paper square if one is ready
    const St = G.St, n = St.n, nS = St.nS, g = F.PHYS.g, h = 1 / F.TIME.rate, dev = G.gpu.dev, U = GPUBufferUsage, Air = G.Air, Gr = G.Gr, img = Gr.img, gl = Gr.fly.glideSky || Gr.fly.glide, pull = Gr.fly.pull0, /* (build 205: its level flight in the sky; build 202's cruise starts at rest on the road) */ PPc = F.cpuStep.PP, H2 = 3 * n, Gq = H2 + 16 + Math.ceil(n / 64) + n;
    const E = await made(G, St, null, Air); F.engine.setHome(E, img); F.engine.load(E, St);
    const O = F.cpuStep.make(St), A = F.cpuAir.make(St, Air.L); O.home = { img: img };
    const read = async (b) => { await b.mapAsync(GPUMapMode.READ); const r = b.getMappedRange().slice(0); b.destroy(); return r; }, mk = (size) => dev.createBuffer({ size: size, usage: U.MAP_READ | U.COPY_DST }), zero = new Float64Array(20);
    const DIF = Math.fround(0.35), pon = St.props.filter((fr, t) => fr.some((j) => Gr.built[j]) && F.grown.pulls(St, t, Gr.built)).length; // build 167: the props' differential in every slot of this line (proc/grown.js's share: the rightmost prop that pulls takes 65% of the lever's pull), and the props that pull at the start
    const PE = [0.3, -0.2, 0.4, -0.35, 0.25, -0.1, 0.05, -0.45].map((v) => Math.fround(v * pull)), PL = [pull].concat(PE); // build 215: in every slot of this line each entry of the props' table has a pull of its own past the common one (the step's words 72 to 79), as an engine with its own throttle has
    const inputs = (s, P) => { const Uu = E.slotU[s % L.slots]; P.fill(0); P[0] = h; P[1] = 1; P[6] = -g; P[19] = pull; P.set(PE, 72); P[40] = DIF; F.FLAP.words(zero, 11, P, 28); Uu[12] = n; Uu[13] = E.m; Uu[14] = s; Uu[15] = s % L.sumSlots; };
    const slot = async (s, more, first) => { // one GPU slot, and its places, marks, pieces, the solve's choices and the paper. first (build 288): what the input of the step before it says, which goes with it as a pair
      const P = E.slotF[s % L.slots], f = first ? s - 1 : s; inputs(s, P); if (more) more(P); if (first) { const P0 = E.slotF[f % L.slots]; inputs(f, P0); first(P0); P0[71] = -1; } F.engine.writeInputs(E, f, s - f + 1);
      const enc = dev.createCommandEncoder(), bp = mk(n * 32), bm = mk(E.m * 4), bq = mk(E.pcsBytes), bc = mk(F.engine.CTL), ba = mk(E.papBytes);
      F.engine.recordSteps(E, enc, f, s - f + 1, null); enc.copyBufferToBuffer(E.buf.pos, 0, bp, 0, n * 32); enc.copyBufferToBuffer(E.buf.mrk, 0, bm, 0, E.m * 4); enc.copyBufferToBuffer(E.buf.pcs, 0, bq, 0, E.pcsBytes); enc.copyBufferToBuffer(E.buf.ctl, 0, bc, 0, F.engine.CTL); enc.copyBufferToBuffer(E.buf.pap, 0, ba, 0, E.papBytes); const bg = pfGbuf(E, enc); dev.queue.submit([enc.finish()]); // bg (build 188): each piece's lengths
      return { p: new Float32Array(await read(bp)), m: new Uint32Array(await read(bm)), q: new Uint32Array(await read(bq)), c: new Float32Array(await read(bc)), a: new Float32Array(await read(ba)), g: new Float32Array(await read(bg)) };
    };
    const R = { worst: 0, far: 0, bad: 0, mdiff: 0, ldiff: 0, gdiff: 0, kdiff: 0, paths: 0, al: [], rows: [], who: [], mrel: 0, mwho: -1, pulls: [] }; // mrel (build 170): each joint's mass on the GPU (1 / its place's w, masJ) against the CPU step's, the largest part of it // who (build 166): the first joints that ended past NEAR, for the line
    const against = (X, tag) => { // a GPU slot against the CPU step's state after the same slot
      let far = 0, w = 0, md = 0, ld = 0, gd = 0, kd = 0; const odd = []; // odd (build 234): the first parts whose marks differ, for the line
      for (let i = 0; i < n; i++) { let d = 0; for (let c = 0; c < 3; c++) { const v = place(X.p, i, c); if (!Number.isFinite(v)) R.bad++; d = Math.max(d, Math.abs(v - O.x[i * 3 + c])); } w = Math.max(w, d); if (d >= (O.loose ? Math.max(NEAR, SPREAD * O.loose[i]) : NEAR)) { far++; if (R.who.indexOf(i) < 0 && R.who.length < 8) R.who.push(i); } if (X.q[i] !== O.pc.lab[i]) ld++; if ((X.q[Gq + i] !== 0) !== (O.gone[i] === 1)) gd++; }
      for (let k = 0; k < E.m; k++) if (!sameMark(St.nS, k, X.m[k], O.brk[k])) { md++; if (odd.length < 4) odd.push((k < St.nS ? 'stick ' + k : 'square ' + (k - St.nS)) + ' ' + X.m[k] + ' for ' + O.brk[k]); }
      for (let i = 0; i < n; i++) if (!O.gone[i]) { const r = Math.abs(1 / X.p[i * 8 + 3] - O.m[i]) / O.m[i]; if (r > R.mrel) { R.mrel = r; R.mwho = i; } } // build 170: the masses of the joints in the step
      for (let q = 0; q < St.nQ; q++) if (X.a[q * PPc + 3] !== O.pap[q * PPc + 3]) kd++;
      if (w > R.worst) { R.wtag = tag; R.wd = []; for (let i = 0; i < n; i++) { let d = 0; for (let c = 0; c < 3; c++) d = Math.max(d, Math.abs(place(X.p, i, c) - O.x[i * 3 + c])); if (d >= 1e-6) R.wd.push([i, d, place(X.p, i, 0) - O.x[i * 3], place(X.p, i, 1) - O.x[i * 3 + 1], place(X.p, i, 2) - O.x[i * 3 + 2]]); } } // (build 166: the joints of the worst slot that differ by a micrometer or more, for a study)
      R.worst = Math.max(R.worst, w); R.far = Math.max(R.far, far); R.mdiff += md; R.ldiff += ld; R.gdiff += gd; R.kdiff += kd; R.rows.push(tag + ' ' + (w * 1e6).toFixed(3) + ' um' + (far ? ' (' + far + ' past)' : '') + (O.loose ? ' (a slot on an edge: the CPU step\'s own answer moves by up to ' + (1e6 * O.loose.reduce((a, v) => Math.max(a, v), 0)).toFixed(1) + ' um when its start moves by ' + (1e6 * NUDGE).toFixed(2) + ' um)' : '') + (md ? ' (marks that differ: ' + odd.join(', ') + (md > odd.length ? ' ...' : '') + ')' : ''));
    };
    const cpu = (X, inp) => { // the CPU step's slot with the air and the pull, on the GPU's own choices where it took another way. Build 158: a part's change (a join or a take) comes
      // first, as on the GPU, where the grw kernels run before the air's chain: the air then acts on the plane as the change left it (a square that came off holds no flow in its own slot)
      let took, joined, one; if (inp && inp.first) one = F.cpuStep.takePart(O, inp.first.take); /* (build 288: the event of a pair's first step comes before the second's) */ if (inp && inp.take !== undefined) took = F.cpuStep.takePart(O, inp.take); else if (inp && inp.build !== undefined) joined = F.cpuStep.buildPart(O, inp.build, inp.flap, inp.mat); // (build 168: with the slot's flaps, for a flap spar's join)
      F.cpuAir.forces(A, O, [0, 0, 0], inp && inp.reel ? 0 : PL, DIF, inp && inp.lift, inp && inp.web, inp && inp.reel, inp && inp.holds); const base = { calm: inp && inp.calm ? inp.calm : 0, far: !!(inp && inp.far), kick: inp && inp.kick ? inp.kick : null, kickOn: inp && inp.kick ? inp.kickOn : null, acc: [0, 0, -g], air: A, holds: inp && inp.holds ? inp.holds : null, rock: inp && inp.rock ? inp.rock : null, flap: inp && inp.flap ? inp.flap : null, reel: inp && inp.reel ? inp.lift[3] : 0, box: inp && inp.reel ? inp.reel.subarray(4) : inp && inp.box ? inp.box : null }, snap = saveO(O), sp = { gone: O.gone.slice(), lab: O.pc.lab.slice(), main: O.pc.main, count: O.pc.count, cnt: O.pc.cnt.slice(), run: O.pc.run, gen: O.pc.gen, sa: O.pc.sa.slice(), sb: O.pc.sb.slice(), pap: O.pap.slice() };
      let tr = F.cpuStep.step(O, base); const pg = pathOf(X.c, X.g), light = base.calm === 3 ? tr.idle : base.calm > 0; // (light, build 385: also a step that was ready for a hit, and nothing came)
      if (!light && !samePath(pg, tr)) { R.paths++; // (build 247: a step that flies free makes no choice, so the GPU keeps none)
        loadO(O, snap); O.gone.set(sp.gone); O.pc.lab.set(sp.lab); O.pc.main = sp.main; O.pc.count = sp.count; O.pc.cnt = sp.cnt; O.pc.run = sp.run; O.pc.gen = sp.gen; O.pc.sa.set(sp.sa); O.pc.sb.set(sp.sb); O.pap.set(sp.pap); tr = F.cpuStep.step(O, Object.assign({}, base, { path: pg })); }
      let away = 0; for (let i = 0; i < 3 * n; i++) away = Math.max(away, Math.abs(place(X.p, (i / 3) | 0, i % 3) - O.x[i])); O.loose = null;
      if (away >= NEAR && !light) { // build 373: a slot whose answer stands on an edge (a cracked stick that is just past the length where it pushes, with a loose part behind it): there a rounding of the start moves the end by many times as much, on the CPU step too. So the CPU step runs again from starts that differ by an f32 solve's rounding, and each joint may end as far as a few times its own spread
        const x1 = O.x.slice(), spread = new Float64Array(n), again = (by) => { loadO(O, snap); O.gone.set(sp.gone); O.pc.lab.set(sp.lab); O.pc.main = sp.main; O.pc.count = sp.count; O.pc.cnt = sp.cnt.slice(); O.pc.run = sp.run; O.pc.gen = sp.gen; O.pc.sa.set(sp.sa); O.pc.sb.set(sp.sb); O.pap.set(sp.pap); if (by) for (let i = 0; i < 3 * n; i++) { sd = (Math.imul(sd, 1664525) + 1013904223) | 0; O.x[i] += by * ((sd >>> 8) / 8388608 - 1); } return F.cpuStep.step(O, Object.assign({}, base, { path: pg })); }; let sd = 7;
        for (let t = 0; t < 4; t++) { again(NUDGE); for (let i = 0; i < 3 * n; i++) spread[(i / 3) | 0] = Math.max(spread[(i / 3) | 0], Math.abs(O.x[i] - x1[i])); } tr = again(0); O.loose = spread; }
      R.al.push(tr.al.join('/')); tr.took = took; tr.joined = joined; tr.one = one; return tr;
    };
    // slot 1: the set, on the GPU by its own home kernels
    const X1 = await slot(1, (P) => { P[8] = gl.v[0]; P[9] = gl.v[1]; P[10] = gl.v[2]; P[11] = 4; P[20] = gl.q[0]; P[21] = gl.q[1]; P[22] = gl.q[2]; P[23] = gl.q[3]; P[24] = gl.c[0]; P[25] = gl.c[1]; P[26] = gl.c[2]; });
    let im = 0, il = 0, ig = 0, ik = 0; for (let k = 0; k < E.m; k++) if (!sameMark(St.nS, k, X1.m[k], img.mrk[k])) im++; for (let i = 0; i < n; i++) { if (X1.q[i] !== img.lab[i]) il++; if (X1.q[Gq + i] !== img.gone[i]) ig++; } for (let q = 0; q < St.nQ; q++) if ((X1.a[q * PPc + 3] === 11) !== (img.mrk[nS + q] === 255)) ik++;
    const head = X1.q[H2] === img.main && X1.q[H2 + 6] === img.count && X1.q[H2 + 7] === 0 && X1.q[H2 + 1] === 0, okImg = im === 0 && il === 0 && ig === 0 && ik === 0 && head;
    F.cpuStep.home(O, gl); F.cpuAir.home(A, img.La); cpu(X1); against(X1, 'the set');
    const here = (j) => !O.gone[j] && O.pc.lab[j] === O.pc.main;
    for (let s = 2; s <= 3; s++) { upload(E, O); dev.queue.writeBuffer(E.buf.pap, 0, Float32Array.from(O.pap)); const X = await slot(s); cpu(X); against(X, 'flight'); }
    { upload(E, O); dev.queue.writeBuffer(E.buf.pap, 0, Float32Array.from(O.pap)); const X = await slot(3, (P) => { P[71] = 1; }); cpu(X, { calm: 1 }); against(X, 'flight on the short list of kernels'); } // build 247 (proc/keeper.js's calm at 1)
    const spare = { ok: true, said: [] }; for (const [quiet, tag] of [[8, 'a slot that is ready for a hit, with nothing that touches'], [3, 'the same, 3 slots after a contact']]) { O.quiet = quiet; upload(E, O); dev.queue.writeBuffer(E.buf.pap, 0, Float32Array.from(O.pap)); const X = await slot(10, (P) => { P[71] = 3; }), tr = cpu(X, { calm: 3 }); against(X, tag); // build 385 (frame.wgsl's F_CALM): the first takes one round of the solve, the second all of it
      const b = mk(L.sum * 4), enc = dev.createCommandEncoder(); F.engine.copySummaries(E, enc, 10, 1, b, 0); dev.queue.submit([enc.finish()]); const took = (new Uint32Array(await read(b))[14] & L.flag.calm) !== 0; if (took !== (quiet === 8) || tr.idle !== took) spare.ok = false; spare.said.push((took ? 'one round' : 'all of the solve') + (tr.idle === took ? '' : ', and not on the CPU step')); }
    { const q = (St.pods || []).find((q) => here(q.a) && here(q.b)); if (q) { const kk = [0.3, -0.5, 0.2].map(Math.fround); upload(E, O); dev.queue.writeBuffer(E.buf.pap, 0, Float32Array.from(O.pap)); const X = await slot(5, (P) => { P.set(kk, 8); P[11] = 1; P[70] = q.a * 2048 + q.b + 1; P[71] = 1; P[0] = 2 * h; P[41] = -1; }); cpu(X, { calm: 1, far: true, kick: kk, kickOn: [q.a, q.b] }); against(X, 'a shot\'s kick in free flight, two steps as one slot'); } } // build 362 (proc/keeper.js's calm and join)
    // build 287: two steps as one slot (proc/keeper.js's join): after a slot of one step, after another pair, and a slot of one step after a pair, so BDF2 takes all of its weights. Then the summary that the GPU gives the pair's first step, against the one that its two ends give
    let half = 0; for (const [s, two, tag] of [[5, 1, 'two steps as one slot'], [7, 1, 'two more'], [8, 0, 'a slot of one step after them'], [9, 0, 'one more']]) { upload(E, O); dev.queue.writeBuffer(E.buf.pap, 0, Float32Array.from(O.pap)); const X = await slot(s, (P) => { P[71] = 1; if (two) { P[0] = 2 * h; P[41] = -1; } }); cpu(X, { calm: 1, far: !!two }); against(X, tag);
      if (s === 7) { const b = mk(3 * L.sum * 4), enc = dev.createCommandEncoder(); enc.copyBufferToBuffer(E.buf.sum, 5 * L.sum * 4, b, 0, 3 * L.sum * 4); dev.queue.submit([enc.finish()]); const f = new Float32Array(await read(b)), u = new Uint32Array(f.buffer), a = 0, m = L.sum, e = 2 * L.sum; for (let c = 0; c < 3; c++) { half = Math.max(half, Math.abs(f[m + 1 + c] - (0.5 * (f[a + 1 + c] + f[e + 1 + c]) - 0.25 * h * (f[e + 4 + c] - f[a + 4 + c]))) / 1e-3, Math.abs(f[m + 4 + c] - 0.5 * (f[a + 4 + c] + f[e + 4 + c])) / 1e-5); } if (u[m + 8] !== 6 || u[e + 8] !== 7 || Math.abs(f[m + 12] - h) > 1e-7 || Math.abs(f[e + 12] - h) > 1e-7 || f[m] !== f[e]) half = 9; } } // (3 km up a place in f32 holds a quarter of a millimeter)
    let pj = -1; for (let k = 0; k < nS && pj < 0; k++) if ((O.brk[k] & 64) && ((here(St.lnk[k * 4]) && O.gone[St.lnk[k * 4 + 1]]) || (here(St.lnk[k * 4 + 1]) && O.gone[St.lnk[k * 4]]))) pj = k; // the first stick that brings a joint
    let joined = -2, came = -1, gone0 = O.gone.reduce((c, v) => c + v, 0);
    if (pj >= 0) { came = O.gone[St.lnk[pj * 4]] ? St.lnk[pj * 4] : St.lnk[pj * 4 + 1]; upload(E, O); dev.queue.writeBuffer(E.buf.pap, 0, Float32Array.from(O.pap)); const X = await slot(4, (P) => { P[7] = pj + 1; }); const tr = cpu(X, { build: pj }); joined = tr.joined; against(X, 'a stick with its joint'); }
    { upload(E, O); dev.queue.writeBuffer(E.buf.pap, 0, Float32Array.from(O.pap)); const X = await slot(5); cpu(X); against(X, 'flight with the new joint'); }
    const glue = { j: -1, one: true, run: true, far: 0 }; { // build 382 (Tony, 2026-12-30, 11:37: "There isn't a way to keep the optimization but boot the states before the cheap math?"): a joint that broke off and that she glues again, a stick in every slot. From the first one's slot on it is one piece with the plane, and the search for the pieces that began there runs on through the others
      // (particle/frame.wgsl's grwS and grwB). Then the same joint whole, with a label of its own that is old: the coarse correction holds the links to it inside its block (blkA), so one round moves the plane no further than on the CPU step
      const keep = saveO(O), pap = O.pap.slice(), Bk = F.blocks.of(St), of = (j) => { const l = []; for (let e = St.inc[j]; e < St.inc[j + 1]; e++) { const k = St.inc[e] >> 1; if (k < nS && !(O.brk[k] & 100) && here(St.lnk[k * 4]) && here(St.lnk[k * 4 + 1])) l.push(k); } return l; }, back = () => { loadO(O, keep); O.pap.set(pap); F.frame.masses(St, O.brk, O.m); }, tip = new Set(St.flap ? St.flap.tip : []);
      let J = -1; for (let i = 0; i < n && J < 0; i++) if (here(i) && !St.gearKind[i] && i !== O.pc.main && !tip.has(i) && of(i).length >= 3 && Bk.joints[Bk.of[i]].filter(here).length >= 4 && ![...O.brk.subarray(nS)].some((m, q) => m !== 255 && [0, 1, 2, 3].some((e) => St.sq[q * 8 + e] === i))) J = i; // (one with no paper: the lattice lets a square go only in the slots after it)
      if (J >= 0) { const l = of(J), send = () => { upload(E, O); dev.queue.writeBuffer(E.buf.pap, 0, Float32Array.from(O.pap)); }; glue.j = J; for (const k of l) O.brk[k] |= 4; F.cpuStep.settle(O); glue.off = O.pc.lab[J] !== O.pc.main;
        for (let t = 0; t < 3; t++) { send(); const X = await slot(6 + t, (P) => { P[7] = l[t] + 1; P[71] = 1; }); cpu(X, { build: l[t], calm: 1 }); against(X, ['a joint that broke off, glued with one stick', 'with a second', 'with a third'][t]); if (X.q[J] !== X.q[H2] || O.pc.lab[J] !== O.pc.main) glue.one = false; if ((X.q[H2 + 1] !== 0) !== O.pc.run || X.q[H2 + 3] !== new Uint32Array(Float32Array.of(O.pc.cnt[0]).buffer)[0]) glue.run = false; }
        back(); O.pc.lab[J] = J; send(); { const X = await slot(9, (P) => { P[71] = 2; }), w0 = R.worst; R.worst = 0; cpu(X, { calm: 2 }); against(X, 'a joint with an old label, one round'); glue.far = R.worst; R.worst = Math.max(R.worst, w0); } back(); } }
    const hung = { p: (St.pods || []).findIndex((q) => q.at && here(q.a) && here(q.b)), g: 0, kg: 0 }; if (hung.p >= 0) { // the guns' weight (proc/weigh.js): the heaviest gun stands on a mount in a slot of flight, so its mass is on its two joints and the paper under it gives no lift, on the GPU as in the CPU step
      const was = St.hung.slice(), L9 = F.weigh.list(); for (let i = 1; i < L9.length; i++) if (L9[i].foot && L9[i].kg > hung.kg) { hung.g = i; hung.kg = L9[i].kg; } St.hung.fill(0); St.hung[hung.p] = hung.g; F.frame.masses(St, O.brk, O.m); upload(E, O); dev.queue.writeBuffer(E.buf.pap, 0, Float32Array.from(O.pap));
      const X = await slot(5, (P) => { F.weigh.words(St.hung, P); }); cpu(X); against(X, 'a gun of ' + (1000 * hung.kg).toFixed(1) + ' g on the wing'); St.hung.set(was); F.frame.masses(St, O.brk, O.m); }
    const alNew = R.al[R.al.length - 1]; let twice = ''; if (joined === 1) { upload(E, O); dev.queue.writeBuffer(E.buf.pap, 0, Float32Array.from(O.pap)); const X = await slot(7, (P) => { P[71] = 1; P[0] = 2 * h; P[41] = -1; P[7] = pj + 1; }, (P) => { P[27] = pj + 1; }), tr = cpu(X, { calm: 1, far: true, first: { take: pj }, build: pj }); against(X, 'two steps as one slot, the first takes that stick and the second builds it'); twice = tr.one + '/' + tr.joined + '/' + O.gone[came]; } // build 288: both steps of a pair have their own part
    const tw = { n: 0, bad: [], z: [], hang: -1 }; { // build 253: the lists of the plane's own size (particle/engine.js's by) against the whole frame's (from build 387 on its whole: with that size's packs), bit for bit, on this GPU: the same slot twice from the same state, each after a slot of the whole frame that leaves its numbers behind, as in the game. The plane as it stands: in flight with all of the solve, on the short list, with one round of it, with a gun's kick, and a stick that comes with its joint. Then a stick of
      // a larger size, as when the plane starts to grow into its next form
      const key = () => { let c = 0; for (let i = 0; i < n; i++) if (!O.gone[i]) c = Math.max(c, St.keyJ[i]); for (let k = 0; k < nS; k++) if (!(O.brk[k] & 64)) c = Math.max(c, St.keyP[k]); for (let q = 0; q < St.nQ; q++) if (O.brk[nS + q] !== 255) c = Math.max(c, St.keyP[nS + q]); return c; };
      const both = async (s, tag, more, part) => { const z = Math.max(key(), part === undefined ? 0 : St.keyP[part]); upload(E, O); dev.queue.writeBuffer(E.buf.pap, 0, Float32Array.from(O.pap)); const b = mk(F.engine.stateSize(E)), enc = dev.createCommandEncoder(); F.engine.copyState(E, enc, b, 0); dev.queue.submit([enc.finish()]); const st = await read(b);
        const w = 16 * St.sizes[z].squares + z + 1, sized = (P) => { if (more) more(P); P[127] = w; }; const start = () => F.engine.restoreState(E, st, 0); E.sized = -1; await slot(s); start(); E.sized = z + 1; const Y = await slot(s, sized); start(); E.sized = -1; const W = await slot(s, sized), u = new Uint32Array(W.p.buffer), v = new Uint32Array(Y.p.buffer), sz = St.sizes[z]; let bad = 0;
        for (let i = 0; i < n; i++) { if ((W.q[Gq + i] !== 0) !== (Y.q[Gq + i] !== 0)) bad++; if (W.q[Gq + i]) continue; if (W.q[i] !== Y.q[i] || i >= sz.joints) bad++; for (let c = 0; c < 8; c++) if (u[i * 8 + c] !== v[i * 8 + c]) bad++; } for (let k = 0; k < E.m; k++) if ((k < nS ? k < sz.sticks : k - nS < sz.squares) && W.m[k] !== Y.m[k]) bad++;
        tw.n++; tw.z.push(z + 1); if (bad) tw.bad.push(tag + ': ' + bad + ' words'); };
      const now = key(), stick = (from, to) => { for (let k = 0; k < nS; k++) if (St.keyP[k] >= from && St.keyP[k] <= to && (O.brk[k] & 64) && ((here(St.lnk[k * 4]) && O.gone[St.lnk[k * 4 + 1]]) || (here(St.lnk[k * 4 + 1]) && O.gone[St.lnk[k * 4]]))) return k; return -1; }, k0 = stick(0, now), k1 = stick(now + 1, St.sizes.length);
      await both(40, 'flight'); await both(41, 'the short list', (P) => { P[71] = 1; }); await both(42, 'one round', (P) => { P[71] = 2; }); { const q = (St.pods || []).find((q) => here(q.a) && here(q.b)); if (q) await both(45, 'a gun\'s kick', (P) => { P[8] = 0.3; P[9] = -0.5; P[10] = 0.2; P[11] = 1; P[70] = q.a * 2048 + q.b + 1; }); } if (k0 >= 0) await both(43, 'a stick with its joint', (P) => { P[7] = k0 + 1; }, k0); if (k1 >= 0) await both(44, 'a stick of a larger size', (P) => { P[7] = k1 + 1; }, k1);
      { // a joint that has sticks which only a larger size has comes with its first stick. They are not built, and the lists of the plane's own size never make their numbers, so they must hold nothing (frame.wgsl's past). The joint that has the most of them goes off the plane first, with its parts, as it was before she built it
        const hang = new Int32Array(n), keep = saveO(O), pap = O.pap.slice(); for (let k = St.sizes[now].sticks; k < nS; k++) for (let e = 0; e < 2; e++) hang[St.lnk[k * 4 + e]]++; let J = -1; for (let i = 0; i < n; i++) if (here(i) && !St.gearKind[i] && i !== O.pc.main && (J < 0 || hang[i] > hang[J])) J = i;
        for (let q = 0; q < St.nQ; q++) if (O.brk[nS + q] !== 255 && [0, 1, 2, 3].some((e) => St.sq[q * 8 + e] === J)) F.cpuStep.takePart(O, nS + q); const own = []; for (let k = 0; k < nS; k++) if (St.lnk[k * 4] === J || St.lnk[k * 4 + 1] === J) { if (!(O.brk[k] & 64)) own.push(k); } for (const k of own) F.cpuStep.takePart(O, k);
        for (let k = 0; k < nS; k++) if ((O.brk[k] & 64) && O.gone[St.lnk[k * 4]] && O.gone[St.lnk[k * 4 + 1]]) O.brk[k] = 64; // (home's own mark for a stick between two joints that are not built)
        if (O.gone[J] && own.length) { await both(46, 'a joint with sticks of a larger size', (P) => { P[7] = own[0] + 1; }, own[0]); tw.hang = hang[J]; } loadO(O, keep); O.pap.set(pap); F.frame.masses(St, O.brk, O.m); } }
    let pq = -1; for (let q = 0; q < St.nQ && pq < 0; q++) { if (O.brk[nS + q] === 0) continue; let ok = true; for (let e = 0; e < 4 && ok; e++) { const k = St.sq[q * 8 + 4 + e]; ok = here(St.sq[q * 8 + e]) && (k === 0xFFFFFFFF || (O.brk[k] & 100) === 0); } if (ok) pq = q; }
    if (pq >= 0) { upload(E, O); dev.queue.writeBuffer(E.buf.pap, 0, Float32Array.from(O.pap)); const X = await slot(6, (P) => { P[7] = nS + pq + 1; }); cpu(X, { build: nS + pq }); against(X, 'a paper square'); }
    const back = gone0 - O.gone.reduce((c, v) => c + v, 0), okJoin = pj >= 0 && joined === 1 && back === 1 && twice === '0/1/0' && !O.gone[came] && O.brk[pj] === 0; // the join's outcome, before the takes below change it
    // build 158: a part comes off (grwS and grwB against test/cpu_step.js's takePart, and pieG against its searchStep). A stick under paper stays. A paper square of the plane comes off. The
    // stick that came with its joint comes off again. Its joint has no stick then: it goes with the stick, in the take's own slot (build 205). Builds 158 to 204 left it to the end of the pieces' search
    const NONE = 0xFFFFFFFF, tk = { sq: -1, held: -2, off: -2, went: -2, lay: false };
    for (let q = 0; q < St.nQ && tk.sq < 0; q++) { if (O.brk[nS + q] !== 0) continue; let ok = true; for (let e = 0; e < 4 && ok; e++) ok = here(St.sq[q * 8 + e]) && St.sq[q * 8 + 4 + e] !== NONE && St.sq[q * 8 + 4 + e] !== pj; if (ok) tk.sq = q; } // a whole square of the plane on four sticks
    const up = () => { upload(E, O); dev.queue.writeBuffer(E.buf.pap, 0, Float32Array.from(O.pap)); };
    if (tk.sq >= 0) {
      const ks = St.sq[tk.sq * 8 + 4]; up(); let X = await slot(7, (P) => { P[27] = ks + 1; }), tr = cpu(X, { take: ks }); tk.held = tr.took; tk.heldMark = O.brk[ks]; against(X, 'a stick under paper');
      up(); X = await slot(8, (P) => { P[27] = nS + tk.sq + 1; }); tr = cpu(X, { take: nS + tk.sq }); tk.off = tr.took; against(X, 'a square that comes off');
    }
    if (pj >= 0) {
      if (pq >= 0) for (let e = 0; e < 4; e++) if (St.sq[pq * 8 + 4 + e] === pj) tk.lay = true; // the square of slot 6 lies on that stick, so it stays
      up(); const X = await slot(9, (P) => { P[27] = pj + 1; }), tr = cpu(X, { take: pj }); tk.went = tr.took; against(X, 'a stick that comes off');
    }
    let sn = 10; tk.now = pj < 0 || tk.lay || O.gone[came] === 1; // build 205: its joint went in the take's own slot
    for (let i = 1; i <= 3; i++) { up(); const X = await slot(sn++); cpu(X); against(X, 'flight after it'); }
    // build 168: a fin's spar comes back with its tip while the fins stand at 1 degree (particle/frame.wgsl's flapJoin in grwA against test/cpu_step.js's). Its strip's paper comes off, then
    // the spar, and its tip goes with it. The join brings the spar back along its root's rest as the slot's fins turn it, and its tip turns with it. A step from flat to
    // 1 degree bends no glued end of the other spars past its break, so the slot's marks stand as they were
    const fj = { k: -1, came: -1, joined: -2, mark: -1, sq: -1, now: false };
    for (let k = 0; k < nS && fj.k < 0; k++) { const f = St.flapOf[k]; if (f >= 0 && St.flap.g[f] === 3 && O.brk[k] === 0 && here(St.lnk[k * 4]) && here(St.lnk[k * 4 + 1])) fj.k = k; }
    if (fj.k >= 0) {
      fj.came = St.lnk[fj.k * 4 + 1 - St.flap.end[St.flapOf[fj.k]]]; for (let q = 0; q < St.nQ && fj.sq < 0; q++) for (let e = 0; e < 4; e++) if (St.sq[q * 8 + 4 + e] === fj.k) fj.sq = q;
      if (fj.sq >= 0 && O.brk[nS + fj.sq] === 0) { up(); const X = await slot(sn++, (P) => { P[27] = nS + fj.sq + 1; }); cpu(X, { take: nS + fj.sq }); against(X, 'a fin strip\'s paper that comes off'); }
      up(); let X = await slot(sn++, (P) => { P[27] = fj.k + 1; }); cpu(X, { take: fj.k }); against(X, 'its spar that comes off'); fj.now = O.gone[fj.came] === 1;
      up(); X = await slot(sn++); cpu(X); against(X, 'flight after it');
      const fa = [0, 0, 0, F.D2R];
      if (O.gone[fj.came] === 1) { up(); X = await slot(sn++, (P) => { F.FLAP.words(fa, 0, P, 28); P[7] = fj.k + 1; }); const tr = cpu(X, { build: fj.k, flap: fa }); fj.joined = tr.joined; fj.mark = O.brk[fj.k]; against(X, 'the spar with its tip, the fins at 1 degree'); }
    }
    const sp = { at: 1.6, rib: 0 }; { up(); const fb = [F.D2R, -F.D2R, 0.5 * F.D2R, 0]; const X = await slot(sn++, (P) => { sp.rib = F.FLAP.words(fb, 0, P, 28, sp.at); P[42] = sp.rib; }); cpu(X, { flap: fb.concat([sp.at]) }); against(X, 'the wing\'s halves at 1 and -1 degrees, split ' + sp.at + ' bays right of the middle line'); } // build 205: the split of the wing's halves (particle/frame.wgsl's flapCS against test/cpu_step.js's setFlap): the ribs on each side take their half's angle, and the rib at the split an angle between
    { const FT = F.PHYS.float, hf = [0.05, 0.12, -0.03], z = Math.sin(hf[0]), y = Math.sin(hf[1]), x = Math.sin(hf[2]), lw = Float32Array.from([A.cm[0] + 0.03, A.cm[1] - 0.02, A.cm[2] + 0.01, 1, x, y, z, Math.sqrt(1 - x * x - y * y - z * z), FT.speed, FT.turn, FT.near, FT.grip]); // build 213: the float (particle/frame.wgsl's airL against test/cpu_air.js's lift): its push and its turn on the
      // flying plane toward a goal some centimeters and degrees away, with its whole share of the weight. Then half its share with the plane free along the ground, as the throttle lets it go
      for (const v of [1, -0.5]) { lw[3] = v; up(); const X = await slot(sn++, (P) => { P.set(lw, 44); }); cpu(X, { lift: lw }); against(X, v > 0 ? 'the float carries the plane' : 'the float lets it go'); }
      { lw[3] = 1; const hw = lw.slice(); hw[11] *= 0.5; up(); const X = await slot(sn++, (P) => { P.set(lw, 44); P[71] = 2; P[0] = 2 * h; P[41] = -1; F.keeper.soft(P); }); cpu(X, { lift: hw, calm: 2, far: true }); against(X, 'the float in a slot of two steps'); } } // build 288 (proc/keeper.js's rests and soft)
    { const CR = F.PHYS.crane, on = Uint8Array.from({ length: n }, (_, i) => (!O.gone[i] && O.pc.lab[i] === O.pc.main ? 1 : 0)), Cr = F.crane.make(St); F.crane.body(Cr, on, Float64Array.from(O.m)); const pd = Cr.pads[0], w = Cr.M * F.PHYS.g; // build 214: the crane's string (particle/frame.wgsl's webJ against test/cpu_air.js's web) on the
      // flying plane's nose: from a tip over it, it pulls with half the weight and more as it gets longer. Then the nose comes toward a tip far ahead faster than the winch turns, so the string hangs slack
      for (const v of [0, 1]) { const ww = Float32Array.from([A.cm[0] + 0.2, A.cm[1] + 0.05 + 1.2 * v, A.cm[2] + 1.1, 0.5 * w, pd.at[0], pd.at[1], pd.at[2], v ? w / 0.4 : w / 8, pd.mid[0], pd.mid[1], pd.mid[2], 1 / pd.W, CR.cap * w, 1 / (CR.r * CR.r), 0, 0]); up(); const X = await slot(sn++, (P) => { P.set(ww, 56); }); cpu(X, { web: ww }); against(X, v ? 'the string from a tip ahead, slack' : 'the crane\'s string on its nose'); R.pulls.push(A.webT / w); } }
    const bi = { paper: -1, stick: -1, edges: [], ends: 0, tug: 0, rock: [] }; { const was = saveO(O); // build 237 (spec 12.5): a bird's bite (particle/frame.wgsl's gripJ, biteOf and biteEdges against test/cpu_air.js's holds and test/cpu_step.js's biteOf and biteEdges). A beak tugs at the outermost paper of the right wing, then it pulls as hard as it can: the paper peels from the beak's edge to
      // the far one, a slot each. Then the paper comes off, and the beak does the same to the stick that it bared: both of its glued ends let go in one slot. The second hold is a perched bird's weight on another stick
      const P0 = St.pos, top = -1e9; let best = top, at = 0, sit = -1; for (let q = 0; q < St.nQ; q++) if (O.brk[nS + q] === 0 && here(St.sq[q * 8])) for (let e = 0; e < 4; e++) { const k = St.sq[q * 8 + 4 + e]; if (k === NONE) continue; const x = Math.min(P0[St.lnk[k * 4] * 4], P0[St.lnk[k * 4 + 1] * 4]); if (x > best) { best = x; bi.paper = q; at = e; bi.stick = k; } }
      for (let k = 0; k < nS && sit < 0; k++) if (O.brk[k] === 0 && !St.wire[k] && here(St.lnk[k * 4]) && Math.abs(P0[St.lnk[k * 4] * 4]) < 0.03) sit = k;
      const hd = new Float32Array(16), w = O.m.reduce((q, m, i) => q + (O.gone[i] ? 0 : m), 0) * F.PHYS.g, bite = async (tag, way) => { up(); const X = await slot(sn++, (P) => { P.set(hd, 92); if (way) P[71] = 1; if (way > 1) { P[0] = 2 * h; P[41] = -1; } }); cpu(X, { holds: hd, calm: way ? 1 : 0, far: way > 1 }); against(X, tag); }; // way (build 362): 1 the short list of free flight, 2 that and two steps as one slot, as the game has a bird's hold from then on
      if (bi.paper >= 0) {
        hd.set([nS + bi.paper + 1, at, 0, 0, 0.02 * w, -0.03 * w, 0.01 * w, 0, sit + 1, 0.3, 0, 0, 0, 0, -0.1 * w, 0]); await bite('a beak tugs at the wing tip\'s paper'); await bite('the tug in free flight, two steps as one slot', 2); bi.tug = O.brk[nS + bi.paper]; hd[2] = 20;
        for (let t = 0; t < 4; t++) { await bite('it pulls the paper off', t & 1); bi.edges.push(O.brk[nS + bi.paper] & 15); }
        for (let q = 0; q < St.nQ; q++) if (O.brk[nS + q] !== 255 && [0, 1, 2, 3].some((e) => St.sq[q * 8 + 4 + e] === bi.stick)) { up(); const X = await slot(sn++, (P) => { P[27] = nS + q + 1; }); cpu(X, { take: nS + q }); against(X, 'that paper comes off'); }
        hd[0] = bi.stick + 1; hd[1] = 0.5; await bite('it pulls the bared stick off'); bi.ends = O.brk[bi.stick]; await bite('the stick hangs loose in its beak'); }
      loadO(O, was); // the plane as it was before the bird, for the checks after this one
      if (bi.paper >= 0) { // build 243 (spec 12.10): a raven's stone (particle/frame.wgsl's rockS against test/cpu_step.js's rocks), 30 g at 9 m/s, from 6 mm over the same paper. It meets the paper in its first slot and breaks what it is stronger than, and the plane takes its push in the slots after
        const c = [0, 0, 0], v = [0, 0, 0], m = 0.03, r = Math.cbrt(m / (F.birds.N.stone * 4.18879)); for (let e = 0; e < 4; e++) { const j = St.sq[bi.paper * 8 + e]; for (let d = 0; d < 3; d++) { c[d] += O.x[j * 3 + d] / 4; v[d] += O.v[j * 3 + d] / 4; } }
        const rk = Float32Array.from([1, 1, m, r, c[0], c[1], c[2] + r + 0.006, 0, v[0], v[1], v[2] - 9, 0]); for (let t = 0; t < 3; t++) { up(); const X = await slot(sn++, (P) => { P.set(rk, 116); }); const tr = cpu(X, { rock: rk }); against(X, t ? 'the plane after the stone' : 'a raven\'s stone hits the wing tip'); if (t === 0) bi.rock = tr.rock; rk[0] = 0; }
        loadO(O, was); }
    }
    const wb = { air: [], gnd: [], off: 0, tips: 0, dt: 0, back: 1, k: -1, glued: -2, took: -2, one: false, fold: 0, drag: 0 }; { // build 218: the spider's webs (particle/frame.wgsl's airL, webT and offs against test/cpu_air.js's reel and test/cpu_step.js's offs). The tail behind a line breaks off, stands 3 mm and 2 degrees off its place, and hangs on the webs. Two of its joints lose every glued end and spin.
      // Then the tail stands at its place, and she glues a stick between it and the plane, and takes one of its sticks off
      const P0 = St.pos, RL = F.PHYS.reel, FT = F.PHYS.float, on = (i) => !O.gone[i] && O.pc.lab[i] === O.pc.main; let lo = 1e9; for (let i = 0; i < n; i++) if (on(i)) lo = Math.min(lo, P0[i * 4 + 1]); const yc = lo + 0.12, back = (i) => P0[i * 4 + 1] < yc, cross = [], qs = O.q.slice(); // qs: every joint's turn before the test turns any
      for (let k = 0; k < nS; k++) { const a = St.lnk[k * 4], b = St.lnk[k * 4 + 1]; if (!(O.brk[k] & 64) && on(a) && on(b) && back(a) !== back(b)) { O.brk[k] |= 4; cross.push(k); } }
      const inTail = Uint8Array.from({ length: n }, (_, i) => (on(i) && back(i) ? 1 : 0)), loose = []; F.cpuStep.settle(O); for (let i = 0; i < n && loose.length < 2; i++) if (inTail[i] && P0[i * 4 + 1] < yc - 0.05) { let c = 0; for (let e = St.inc[i]; e < St.inc[i + 1]; e++) if ((St.inc[e] >> 1) < nS) c++; if (c > 2) loose.push(i); }
      for (const i of loose) { for (let e = St.inc[i]; e < St.inc[i + 1]; e++) { const q = St.inc[e]; if ((q >> 1) < nS && !(O.brk[q >> 1] & 64)) O.brk[q >> 1] |= 1 << (q & 1); } O.w[i * 3] = 0.02; O.w[i * 3 + 1] = -0.03; O.w[i * 3 + 2] = 0.01; }
      for (let k = 0; k < nS && loose.length === 2; k++) { const a = St.lnk[k * 4], b = St.lnk[k * 4 + 1]; if ((O.brk[k] & 100) || !inTail[a] || !inTail[b] || loose.includes(a) || loose.includes(b) || Math.max(P0[a * 4 + 1], P0[b * 4 + 1]) > yc - 0.05) continue; const t = 0.35, e = k * 3; // a rod: a stick whose two joints no other glued end holds, turned 20 degrees about itself
        for (const i of [a, b]) { for (let q0 = St.inc[i]; q0 < St.inc[i + 1]; q0++) { const q = St.inc[q0]; if ((q >> 1) < nS && (q >> 1) !== k && !(O.brk[q >> 1] & 64)) O.brk[q >> 1] |= 1 << (q & 1); } const Q = [O.q[i * 4], O.q[i * 4 + 1], O.q[i * 4 + 2], O.q[i * 4 + 3]], v = [Math.sin(t / 2) * St.e64[e], Math.sin(t / 2) * St.e64[e + 1], Math.sin(t / 2) * St.e64[e + 2], Math.cos(t / 2)]; O.q.set([Q[3] * v[0] + v[3] * Q[0] + Q[1] * v[2] - Q[2] * v[1], Q[3] * v[1] + v[3] * Q[1] + Q[2] * v[0] - Q[0] * v[2], Q[3] * v[2] + v[3] * Q[2] + Q[0] * v[1] - Q[1] * v[0], Q[3] * v[3] - Q[0] * v[0] - Q[1] * v[1] - Q[2] * v[2]], i * 4); } loose.push(a, b); }
      for (let i = 0; i < n * 3; i++) { O.v[i] = 0; O.vm[i] = 0; O.xm[i] = O.x[i]; if (!loose.includes((i / 3) | 0)) O.w[i] = 0; } // at rest, as the float holds a plane
      const R0 = A.R, tq = 2 * F.D2R, x0 = O.x.slice(), xm0 = O.xm.slice(), move = (d, a) => { let cx = [0, 0, 0], c = 0; for (let i = 0; i < n; i++) if (inTail[i]) { for (let t = 0; t < 3; t++) cx[t] += x0[i * 3 + t]; c++; } for (let t = 0; t < 3; t++) cx[t] /= c;
        for (let i = 0; i < n; i++) if (inTail[i]) { const y = x0[i * 3 + 1] - cx[1], z = x0[i * 3 + 2] - cx[2], m = [d, 0.5 * d + y * (Math.cos(a) - 1) - z * Math.sin(a), y * Math.sin(a) + z * (Math.cos(a) - 1)]; for (let t = 0; t < 3; t++) { O.x[i * 3 + t] = x0[i * 3 + t] + m[t]; O.xm[i * 3 + t] = xm0[i * 3 + t] + m[t]; } } };
      const mid = [0, 1, 2].map((c) => { let m = 0, v = 0; for (let i = 0; i < n; i++) if (inTail[i] || on(i)) { m += O.m[i]; v += O.m[i] * x0[i * 3 + c]; } return v / m; }); // build 227: the float's goal is where the plane stands, and the props pull nothing, as in the game. Up to build 226 the goal was where the air saw the plane a slot before, 31 mm of flight behind, and the props pulled too, while one stick held the tail: a solve that comes to its end breaks that stick (build 226's stopped short in these slots: its coarse correction was refused)
      const w4 = new Float32Array(36),  q0 = F.cpuAir.quatOf(R0), gp = [0, 1, 2].map((c) => mid[c] - R0[c * 3] * A.pcn[0] - R0[c * 3 + 1] * A.pcn[1] - R0[c * 3 + 2] * A.pcn[2]), lw = Float32Array.from([gp[0], gp[1], gp[2], 1, q0[0], q0[1], q0[2], q0[3], FT.speed, FT.turn, FT.near, FT.grip]), inW = (P) => { P.set(lw, 44); P.set(w4, 80); P[19] = 0; P.fill(0, 72, 80); }, // w4 (build 239): the webs' numbers, the chunk's box with the mode of her segment (2: every damaged stick is free) and 1, and the list of the sticks that are free
         turnsNow = async (X, tag) => { const enc = dev.createCommandEncoder(), b = mk(n * 32); enc.copyBufferToBuffer(E.buf.trn, 0, b, 0, n * 32); dev.queue.submit([enc.finish()]); const t = new Float32Array(await read(b)); for (const i of loose) { let d = 0, s = 0; for (let c = 0; c < 4; c++) s += t[i * 8 + c] * O.q[i * 4 + c]; for (let c = 0; c < 4; c++) d = Math.max(d, Math.abs(t[i * 8 + c] - (s < 0 ? -1 : 1) * O.q[i * 4 + c])); wb.dt = Math.max(wb.dt, d); wb.tips++; } };
      w4.set([RL.near, RL.turn, RL.part, RL.grip, -10, -10, -10, 0, 10, yc, 10, 1]); if (cross.length > 0) {
        move(0.003, tq); up(); let X = await slot(sn++, inW); cpu(X, { lift: lw, reel: w4 }); against(X, 'the haul on a tail that broke off'); await turnsNow(X); for (const k of cross) if (O.brk[k] & 128) wb.off++;
        w4[7] = 2; up(); X = await slot(sn++, inW); cpu(X, { lift: lw, reel: w4 }); against(X, 'the haul again'); await turnsNow(X); { const qb = F.cpuAir.quatOf(A.R); wb.back = 0; for (const i of loose) { let d = 0; for (let c = 0; c < 4; c++) d += qb[c] * O.q[i * 4 + c]; wb.back = Math.max(wb.back, 2 * Math.acos(Math.min(1, Math.abs(d)))); } }
        { const hw = lw.slice(), h4 = w4.slice(); hw[11] *= 0.5; h4[3] *= 0.5; up(); X = await slot(sn++, (P) => { inW(P); P[0] = 2 * h; P[41] = -1; F.keeper.soft(P); }); cpu(X, { lift: hw, reel: h4, far: true }); against(X, 'the haul in a slot of two steps'); } // build 288
        for (let i = 0; i < n * 3; i++) { O.x[i] = x0[i]; O.xm[i] = xm0[i]; O.v[i] = 0; O.vm[i] = 0; O.w[i] = 0; } O.q.set(qs); for (const k of cross) O.brk[k] = (O.brk[k] & ~128) | 4; for (const k of cross) if (wb.k < 0 && !loose.includes(St.lnk[k * 4]) && !loose.includes(St.lnk[k * 4 + 1])) wb.k = k; const labs = (k) => O.pc.lab[St.lnk[k * 4]] === O.pc.lab[St.lnk[k * 4 + 1]];
        if (wb.k >= 0) { const two = !labs(wb.k); up(); X = await slot(sn++, (P) => { inW(P); P[7] = wb.k + 1; }); let tr = cpu(X, { lift: lw, reel: w4, build: wb.k }); wb.glued = tr.joined; against(X, 'a stick glued between the plane and the tail'); for (let t = 0; t < 4 && O.pc.run; t++) { up(); X = await slot(sn++, inW); cpu(X, { lift: lw, reel: w4 }); against(X, 'the pieces again'); } wb.one = two && labs(wb.k) && O.brk[wb.k] === 0; wb.now = [two, labs(wb.k), O.brk[wb.k]].join('/'); }
        // Build 231: her webs in the air (particle/frame.wgsl's webS, glue0 and the web's law in the solve, against test/cpu_step.js's putWebs and webRest, and proc/energy.js's web). The same tail in flight, each of its sticks to the plane cracked at both ends: it stands 3 mm and 2 degrees off its place, and then 20 mm and 40 degrees. A web goes along each of
        // those sticks, and along the diagonals of the bare squares there. Her webs pull it toward its place, and the plane flies on
        w4[7] = 0; const bx = w4.slice(4), inB = (P) => { P.set(bx, 84); }, fly = (d, a) => { for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) { O.x[i * 3 + c] = x0[i * 3 + c]; O.v[i * 3 + c] = gl.v[c]; O.vm[i * 3 + c] = gl.v[c]; O.w[i * 3 + c] = 0; } } O.q.set(qs); move(d, a); const s = Math.sin(a / 2), w = Math.cos(a / 2);
          for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) O.xm[i * 3 + c] = O.x[i * 3 + c] - gl.v[c] / F.TIME.rate; if (!inTail[i]) continue; const x = O.q[i * 4], y = O.q[i * 4 + 1], z = O.q[i * 4 + 2], u = O.q[i * 4 + 3]; O.q[i * 4] = w * x + s * u; O.q[i * 4 + 1] = w * y - s * z; O.q[i * 4 + 2] = w * z + s * y; O.q[i * 4 + 3] = w * u - s * x; }
          for (const k of cross) O.brk[k] = 3; for (let q = 0; q < St.nQ; q++) if ([0, 1, 2, 3].some((e) => cross.includes(St.sq[q * 8 + 4 + e]))) O.brk[nS + q] |= 15; F.cpuStep.settle(O); };
        for (const [d, a, tag, near] of [[0.003, tq, 'her webs on a tail that hangs loose in flight'], [0.02, 20 * tq, 'her webs on a tail that folded far'], [0.003, tq, 'her webs on a stick that folded up to nothing', 1e-6]]) { fly(d, a); if (near) { const i = St.lnk[cross[0] * 4], j = St.lnk[cross[0] * 4 + 1], v = [0, 1, 2].map((c) => (O.x[j * 3 + c] - O.x[i * 3 + c])), l = Math.hypot(...v), f = (inTail[j] ? -1 : 1) * (1 - near / l); for (let q = 0; q < n; q++) if (inTail[q]) for (let c = 0; c < 3; c++) { O.x[q * 3 + c] += f * v[c]; O.xm[q * 3 + c] += f * v[c]; } F.cpuStep.settle(O); } // near (build 259): the tail stands where the two joints of its first stick to the plane are 1 um from each other, so the web's lever is the wood's width
          const gap = () => Math.max(...cross.map((k) => Math.abs(Math.hypot(...[0, 1, 2].map((c) => O.x[St.lnk[k * 4 + 1] * 3 + c] - O.x[St.lnk[k * 4] * 3 + c])) - St.L64[k]))), g0 = gap(); for (let t = 0; t < 3; t++) { const sh = d < 0.01 ? t : 0; up(); X = await slot(sn++, (P) => { inB(P); if (sh) P[71] = 1; if (sh > 1) { P[0] = 2 * h; P[41] = -1; } }); const tr = cpu(X, { box: bx, calm: sh ? 1 : 0, far: sh > 1 }); /* (build 362: the second slot on the short list of free flight, the third with two steps in one. Not on the tail that folded far: with one round what is left of the solve hangs on the last digits of an f32, some 5 um) */ against(X, tag + (t ? ' again' : '')); if (t === 0) { let c = 0; for (const k of cross) if (O.brk[k] & 256) c++; if (!near) wb.air.push(c, O.gl.on.reduce((s, v, i) => s + (i >= nS ? v : 0), 0)); } } if (!near) wb.air.push(g0, gap()); }
        // Build 239: her webs while the float carries the plane at rest (particle/frame.wgsl's webS, glue0, haulW, haulF and airL, against test/cpu_step.js's putWebs and webRest and test/cpu_air.js's homes). The tail hangs bent on its cracked ends, 10 mm and 30 degrees off. First, while the float has half of the weight, the webs let go of half of their pull, and then they hold the tail as it stands. Then a list frees those sticks, 8 a slot, until the tail is a piece of its own, and
        // it goes home as one, its inner edge first. Then the list names one of them with a minus, and the webs hold that one, and in the end all of them
        { const w5 = w4.slice(), inA = (P) => { inW(P); P.set(w5, 80); }, gapN = () => Math.max(...cross.map((k) => Math.abs(Math.hypot(...[0, 1, 2].map((c) => O.x[St.lnk[k * 4 + 1] * 3 + c] - O.x[St.lnk[k * 4] * 3 + c])) - St.L64[k]))), frees = () => cross.reduce((c, k) => c + (O.brk[k] & 512 ? 1 : 0), 0), one = () => cross.every((k) => O.pc.lab[St.lnk[k * 4]] === O.pc.lab[St.lnk[k * 4 + 1]]), go = async (tag) => { up(); X = await slot(sn++, inA); cpu(X, { lift: lw, reel: w5 }); against(X, tag); };
          w5[7] = 0; fly(0.01, 15 * tq); for (let i = 0; i < n * 3; i++) { O.v[i] = 0; O.vm[i] = 0; O.xm[i] = O.x[i]; } lw[3] = 0.5; await go('her webs let go of a folded tail on the ground'); lw[3] = 1; const g0 = gapN(); for (let t = 0; t < 2; t++) await go(t ? 'they hold it, again' : 'they hold it'); wb.gnd.push(cross.reduce((c, k) => c + (O.brk[k] & 256 ? 1 : 0), 0), frees(), one() ? 1 : 0, g0, gapN());
          w5[7] = 1; for (let c = 0; c < cross.length; c += 8) { for (let t = 0; t < 8; t++) w5[28 + t] = c + t < cross.length ? cross[c + t] + 1 : 0; await go('a list frees its sticks'); } w5.fill(0, 28); for (let t = 0; t < 6 && O.pc.run; t++) await go('the pieces apart'); wb.gnd.push(frees(), one() ? 1 : 0); const g1 = gapN(); for (let t = 0; t < 3; t++) await go(t ? 'it goes home, again' : 'the tail goes home as one'); wb.gnd.push(g1, gapN());
          w5[28] = -(cross[0] + 1); await go('a web holds one of them'); w5.fill(0, 28); const f1 = frees(); w5[7] = 0; for (let t = 0; t < 2; t++) await go(t ? 'the webs hold again, once more' : 'the webs hold again'); wb.gnd.push(f1, frees()); wb.need = cross.length; }
        // Build 234: what broke still takes work (particle/frame.wgsl's glue0, endK and marks, proc/energy.js's fold and test/cpu_step.js's flow). The whole plane flies on, some of its sticks snapped and some with an end torn, and it is squeezed along its length: the halves push while they fold, and the torn ends drag
        // Build 246: the first step after the marks runs on both and counts for nothing, and the squeeze is a quarter of what it was. The marks come at once, so some 15 more sticks break in that first step, and with the hard squeeze some 20 more in the next: there a change of 0.05 um in the places moved the CPU step's own answer by 38 to 80 um, and Tony's
        // phone parted from it by 21 um on 60 joints (build 244's log; the raven's stone of build 243 had changed the plane before). After it and with this squeeze as many halves push and as much glue drags, and that change moves the answer by 0.7 um at the most
        const SQUEEZE = 0.5, was = O.brk.slice(); fly(0, 0); for (const k of cross) O.brk[k] = 0; for (let q = 0; q < St.nQ; q++) if ([0, 1, 2, 3].some((e) => cross.includes(St.sq[q * 8 + 4 + e]))) O.brk[nS + q] = 0; let c3 = 0; for (let k = 0; k < nS; k++) if (O.brk[k] === 0 && !St.wire[k] && here(St.lnk[k * 4]) && here(St.lnk[k * 4 + 1]) && c3++ % 5 === 0) O.brk[k] = [4, 1, 2, 3][((c3 - 1) / 5 | 0) % 4];
        for (let i = 0; i < n; i++) if (!O.gone[i]) { O.v[i * 3 + 1] -= SQUEEZE * St.pos[i * 4 + 1]; O.v[i * 3 + 2] += SQUEEZE * St.pos[i * 4]; for (let c = 0; c < 3; c++) { O.vm[i * 3 + c] = O.v[i * 3 + c]; O.xm[i * 3 + c] = O.x[i * 3 + c] - O.v[i * 3 + c] / F.TIME.rate; } } F.cpuStep.settle(O);
        up(); X = await slot(sn++); cpu(X);
        for (let t = 0; t < 3; t++) { up(); X = await slot(sn++); cpu(X); against(X, 'a squeezed plane whose snapped sticks fold and whose torn ends drag' + (t ? ' again' : '')); if (t === 1) { wb.fold = O.gl.on.reduce((q, v) => q + (v === 3 ? 1 : 0), 0); wb.drag = 0; for (let k = 0; k < nS; k++) if (!(O.brk[k] & 100) && (O.brk[k] & 3) && here(St.lnk[k * 4])) wb.drag++; } } O.brk.set(was); fly(0.02, 20 * tq);
      } }
    if (pq < 0 && tk.sq >= 0 && tk.off === 0) { up(); const X = await slot(sn++, (P) => { P[7] = nS + tk.sq + 1; }), tr = cpu(X, { build: nS + tk.sq }); tk.back = tr.joined; against(X, 'the square that came off, back again'); } // build 205: the join of a paper square, when the start plane has none ready
    const okFlap = fj.k < 0 || (fj.now && fj.joined === 1 && fj.mark === 0 && O.gone[fj.came] === 0);
    const okTake = (tk.sq < 0 || (tk.held === -1 && tk.heldMark === 0 && tk.off === 0 && (tk.back === undefined ? O.brk[nS + tk.sq] === 255 && O.pap[tk.sq * PPc + 3] === 11 : tk.back === 0 && O.brk[nS + tk.sq] === 0))) && tk.now && (pj < 0 || (tk.lay ? tk.went === -1 : tk.went === 0 && O.gone[came] === 1 && (O.brk[pj] & 64) !== 0 && O.pc.main !== came));
    const big = { hits: 0, broke: 0, push: 0, off: 0, dv: 0, kg: 0 }; { // build 248 (Tony, 2026-12-25, 19:49: "show me a lv 10."): the rock of a level 10 raven (spec 12.10), 24 kg at 9.4 m/s, on the wing's middle, on its side and on the tail, each from the same plane. It meets some tens of parts in the one slot, so each is one slot: the places, the marks, and where the rock is and how fast it falls after it.
      // The slots after it are none of this check: with so much glue broken at once a change of 0.01 um moves the CPU step's own answer by more than the check's line (build 246's record)
      const S = saveO(O), B = F.birds, kg = B.N.stone * 4 / 3 * Math.PI * Math.pow(B.N.size[1] * (1 + 9 * B.N.rock), 3), r = Math.cbrt(kg / (B.N.stone * 4.18879)), M = [0, 0, 0], tops = []; big.kg = kg; let w = 0; for (let i = 0; i < n; i++) if (here(i)) { w += O.m[i]; for (let c = 0; c < 3; c++) M[c] += O.m[i] * O.x[i * 3 + c]; } for (let c = 0; c < 3; c++) M[c] /= w;
      for (let q = 0; q < St.nQ; q++) if (O.brk[nS + q] === 0 && here(St.sq[q * 8])) { const c = [0, 1, 2].map((d) => [0, 1, 2, 3].reduce((a, e) => a + O.x[St.sq[q * 8 + e] * 3 + d] / 4, 0)), v = [0, 1, 2].map((d) => [0, 1, 2, 3].reduce((a, e) => a + O.v[St.sq[q * 8 + e] * 3 + d] / 4, 0)); tops.push([c, v]); }
      const wing = [...tops].sort((a, b) => b[0][2] - a[0][2]).slice(0, Math.max(1, tops.length >> 2)), near = (L, f) => L.reduce((a, b) => (f(b[0]) < f(a[0]) ? b : a)), at = tops.length ? [near(wing, (c) => Math.hypot(c[0] - M[0], c[1] - M[1])), near(wing, (c) => -Math.abs(c[0] - M[0])), near(tops, (c) => c[1])] : [];
      if (at.length) { const K = B.sized('falcon', 10), q = B.N.fist * K.span, w = B.N.hit * K.dash, [c, v] = at[0]; at.push([c, v, [4, 1, K.kg, q, c[0], c[1] + 0.12, c[2] + 0.02, 2, v[0], v[1] - w, v[2] - 0.11 * w, 0]]); } // and the fists of a level 10 falcon (spec 12.11), from ahead through the wing, for two slots
      for (const [n9, [c, v, fist]] of at.entries()) { const i = n9 % 3, rk = Float32Array.from(fist ? [1 + i, ...fist.slice(1)] : [1 + i, 1, kg, r, c[0], c[1], c[2] + r + 0.02, 0, v[0], v[1], v[2] - 9.4, 0]), k = sn; up(); const X = await slot(sn++, (P) => { P.set(rk, 116); }), tr = cpu(X, { rock: rk }); against(X, fist ? 'the fists of a level 10 falcon in the wing' : 'a rock of level 10 on the ' + ['wing\'s middle', 'wing\'s side', 'tail'][i]); if (fist) big.fist = tr.rock.length;
        big.hits += tr.rock.length; big.broke += tr.rock.filter((e) => e[4]).length; big.push += tr.rock.reduce((q, e) => q + e[3], 0); const bs = mk(L.sum * 4), enc = dev.createCommandEncoder(); enc.copyBufferToBuffer(E.buf.sum, (k % L.sumSlots) * L.sum * 4, bs, 0, L.sum * 4); dev.queue.submit([enc.finish()]); const f = new Float32Array(await read(bs)), o = 36 + 8 * i; for (let d = 0; d < 3; d++) { const c9 = O.rk[F.cpuStep.RKW * i + d]; big.off = Math.max(big.off, Math.abs(f[o + d] - c9) - Math.pow(2, -24) * Math.abs(c9)); /* build 253: the summary holds the place's high part alone, an f32, which rounds by up to 0.12 mm in the sky at 3000 m */ big.dv = Math.max(big.dv, Math.abs(f[o + 4 + d] - O.rk[F.cpuStep.RKW * i + 4 + d])); }
        loadO(O, S); } }
    freed(G, E);
    const okBig = big.fist > 5 && big.hits > 20 && big.broke > 10 && big.off < NEAR && big.dv < 1e-3;
    const okAir = wb.air.length === 8 && wb.air[0] > 0 && wb.air[4] > 0 && wb.air[3] < 0.8 * wb.air[2] && wb.air[7] < 0.95 * wb.air[6]; // build 231: webs went on, and in three slots the one part came a fifth of its way and more, and the one that folded far began to swing back
    const okGnd = wb.gnd.length === 11 && wb.gnd[0] === wb.need && wb.gnd[1] === 0 && wb.gnd[2] === 1 && Math.abs(wb.gnd[4] - wb.gnd[3]) < 2e-4 && wb.gnd[5] === wb.need && wb.gnd[6] === 0 && wb.gnd[8] < wb.gnd[7] - 2e-4 && wb.gnd[9] === wb.need - 1 && wb.gnd[10] === 0, // build 239: every stick to the tail got a web, and in two slots the webs let it move by less than 0.2 mm. The list freed each of them and the tail was a piece of its own. In three slots it came nearer, then the list held one of the sticks, and in the end no stick was free
       okWeb = okAir && okGnd && wb.off > 0 && wb.tips === 8 && wb.back < 0.05 && wb.dt < 1e-5 && wb.glued === 0 && wb.one, okWork = wb.fold > 0 && wb.drag > 0, okPull = R.pulls.length === 2 && R.pulls[0] > 0.5 && R.pulls[0] < 1.3 && R.pulls[1] === 0, okMass = R.mrel < 1e-5, okHalf = half <= 1, okNear = R.far <= Math.max(1, Math.floor(FEW * n)) && R.bad === 0, okSame = R.mdiff === 0 && R.ldiff === 0 && R.gdiff === 0 && R.kdiff === 0, okCoarse = alNew !== undefined && alNew.split('/').some((v) => +v > 0), W = (ok) => (ok ? '' : ' (WRONG)');
    const line = 'the growth (build 156), the ' + G.plane + ': the start plane, ' + img.joints + ' of ' + n + ' joints and ' + (img.M * 1000).toFixed(1) + ' of ' + (St.mass * 1000).toFixed(1) + ' g, set at its trim (' + Math.hypot(gl.v[0], gl.v[1], gl.v[2]).toFixed(2) + ' m/s) with ' + (pull * 1000).toFixed(1) + ' mN of the lever\'s pull, on ' + pon + (pon === 1 ? ' prop' : ' props') + ', each past it by a pull of its own (build 215), with the props\' differential at ' + DIF.toFixed(2) + ' (build 167: each prop\'s share) | after the set the GPU holds home\'s image: ' + im + ' marks, ' + il + ' pieces, ' + ig + ' gone joints and ' + ik + ' squares\' paper differ, its header ' + (head ? 'fits' : 'differs') + W(okImg)
      + ' | two steps as one slot (build 287): the first step\'s summary halfway between its ends' + W(okHalf) + ' | each slot against the CPU step: ' + R.rows.join(', ') + (R.pulls.length ? ' (the crane\'s string pulled with ' + R.pulls.map((v) => v.toFixed(2)).join(' and ') + ' of its weight: build 214)' : '') + '; each joint\'s mass within ' + R.mrel.toExponential(1) + ' of the CPU step\'s (build 170: the mass of its built parts' + (okMass ? '' : ', the farthest joint ' + R.mwho) + ')' + W(okMass) + '; at most ' + R.far + ' joints past ' + (NEAR * 1e6).toFixed(2) + ' um' + W(okNear) + (okNear ? '' : ' (among them ' + R.who.map((j) => 'joint ' + j + ' at ' + [0, 1, 2].map((c) => (St.pos[j * 4 + c] * 1000).toFixed(0)).join(',') + ' mm' + (O.gone[j] ? ' gone' : '')).join(', ') + ')') + ', and ' + R.mdiff + ' marks, ' + R.ldiff + ' pieces, ' + R.gdiff + ' gone joints and ' + R.kdiff + ' squares\' kinds differ' + W(okSame) + ' (' + R.paths + ' paths another way)'
      + ' | the join: ' + (pj >= 0 ? 'stick ' + pj + ' brought joint ' + came + (okJoin ? '' : ' (joined ' + joined + ', ' + back + ' back, taken and built in one pair ' + twice + ')') : 'no stick to build') + W(okJoin) + ', and in the slot after it the coarse correction took the lengths ' + alNew + W(okCoarse) + (pq >= 0 ? ' | a paper square: ' + pq : ' | no paper square was ready') + ' | the coarse lengths in every slot: ' + R.al.join(', ');
    const line2 = line + ' | a part comes off (build 158): ' + (tk.sq >= 0 ? 'a stick under square ' + tk.sq + '\'s paper ' + (tk.held === -1 && tk.heldMark === 0 ? 'stays' : 'does not stay as the rule says') + ', and the square ' + (tk.off === 0 ? 'comes off' + (tk.back === undefined ? '' : tk.back === 0 && O.brk[nS + tk.sq] === 0 ? ' and goes back on' : ' and does not go back on (' + tk.back + ')') : 'does not come off') : 'no whole square on the plane') + (pj >= 0 ? '; stick ' + pj + (tk.lay ? ' stays under the new square' : tk.went === 0 && O.gone[came] === 1 ? ' comes off, and joint ' + came + (tk.now ? ' goes with it (build 205: in the same slot)' : ' does not go with it') + ' (the plane is joint ' + O.pc.main + '\'s piece then)' : ' and joint ' + came + ' do not go as the rule says (' + tk.went + ', ' + O.gone[came] + ')') : '') + W(okTake);
    const line3 = line2 + ' | a flap spar\'s join (build 168): ' + (fj.k < 0 ? 'no fin spar on the plane' : 'the fin\'s spar ' + fj.k + ' came off with joint ' + fj.came + (fj.now ? ' in the same slot' : ' (WRONG: its joint did not go with it)') + ', and came back with it while the fins stood at 1 degree: ' + (okFlap ? 'joined, no mark' : 'joined ' + fj.joined + ', mark ' + fj.mark)) + W(okFlap);
    const line4 = line3 + ' | the spider\'s webs (build 218): a tail that broke off hangs on them 3 mm and 2 degrees off its place, ' + wb.off + ' of its broken sticks do not fit, the turns of the joints with no glued end and of a rod\'s two within ' + wb.dt.toExponential(1) + ' of the CPU step\'s and ' + (wb.back / F.D2R).toFixed(1) + ' degrees of the plane\'s, and stick ' + wb.k + ' glued at its place makes it the plane\'s again; in flight (build 231) ' + wb.air[0] + ' webs along its sticks and ' + wb.air[1] + ' along bare squares bring it from ' + (1000 * wb.air[2]).toFixed(2) + ' to ' + (1000 * wb.air[3]).toFixed(2) + ' mm off in 3 steps, and folded far from ' + (1000 * wb.air[6]).toFixed(1) + ' to ' + (1000 * wb.air[7]).toFixed(1) + ' mm; while the float carries the plane (build 239) ' + wb.gnd[0] + ' webs hold it as it stands, ' + (1000 * (wb.gnd[3] || 0)).toFixed(2) + ' mm off and then ' + (1000 * (wb.gnd[4] || 0)).toFixed(2) + '. Then ' + wb.gnd[5] + ' of its ' + wb.need + ' sticks to the plane are free and it goes home as one, from ' + (1000 * (wb.gnd[7] || 0)).toFixed(2) + ' to ' + (1000 * (wb.gnd[8] || 0)).toFixed(2) + ' mm ' + W(okWeb) + (okWeb ? '' : ' (' + [wb.off, wb.gnd.map((v) => +v.toFixed(5)).join('/'), wb.tips, wb.back.toFixed(3), wb.dt.toExponential(1), wb.glued, wb.now, wb.air.map((v) => +v.toFixed(5)).join('/')].join(', ') + ')') + ' | what broke still takes work (build 234): in a squeezed plane the halves of ' + wb.fold + ' snapped sticks push while they fold, and ' + wb.drag + ' sticks drag on torn glue, as on the CPU step' + W(okWork);
    const okTwin = tw.n >= 5 && tw.hang > 0 && tw.bad.length === 0, twinLine = ' | the lists of the plane\'s own size (build 253): ' + tw.n + ' slots at the sizes ' + tw.z.join(', ') + ' of ' + St.sizes.length + ' end as the whole frame\'s lists, bit for bit, also where a new joint has ' + tw.hang + ' sticks that only a larger plane has' + (okTwin ? '' : ' (WRONG: ' + tw.bad.join(', ') + ')');
    const okBite = bi.paper >= 0 && bi.tug === 0 && bi.edges[0] > 0 && bi.edges[0] < 15 && bi.edges[3] === 15 && (bi.ends & 3) === 3 && bi.rock.some((e) => e[1] >= St.nS && e[4]), line5 = line4 + ' | a bird\'s bite (build 237): a tug leaves the wing tip\'s paper whole, and a pull peels it ' + bi.edges.map((v) => [0, 1, 2, 3].filter((e) => (v >> e) & 1).length).join(', ') + ' edges loose from slot to slot; then the bared stick lets go at ' + ((bi.ends & 1) + ((bi.ends >> 1) & 1)) + ' ends in one slot; a raven\'s stone (build 243) of 30 g at 9 m/s hits ' + bi.rock.length + ' of the parts there and breaks ' + bi.rock.filter((e) => e[4]).length + ', with a push of ' + (1000 * bi.rock.reduce((q, e) => q + e[3], 0)).toFixed(1) + ' mN s, as on the CPU step' + W(okBite) + '; a rock of level 10 (build 248) of ' + big.kg.toFixed(1) + ' kg meets ' + big.hits + ' parts in three slots, one on the wing\'s middle, one on its side and one on the tail (with the ' + big.fist + ' that a level 10 falcon\'s fists meet in a fourth), and breaks ' + big.broke + ', with a push of ' + (1000 * big.push).toFixed(0) + ' mN s, and ends each slot within ' + (big.off * 1e6).toFixed(2) + ' um and ' + big.dv.toExponential(1) + ' m/s of the CPU step\'s' + W(okBig);
    const okGlue = glue.j >= 0 && glue.off && glue.one && glue.run && glue.far < 2 * NEAR, glueLine = ' | a joint that broke off, glued again a stick in every slot (build 382): joint ' + glue.j + ' is one piece with the plane ' + (glue.one ? 'from its first stick\'s slot on' : 'too late') + ', and the search that began there ' + (glue.run ? 'runs on through the next ones as on the CPU step' : 'does not run on as on the CPU step') + '. With an old label of its own the same joint, whole, ends one round of the solve within ' + (1e6 * glue.far).toFixed(2) + ' um of the CPU step' + W(okGlue) + ' | a slot that is ready for a hit (build 385): with nothing that touches it takes ' + spare.said[0] + ', and 3 slots after a contact ' + spare.said[1] + W(spare.ok);
    det.push(line5 + twinLine + glueLine);
    return { ok: spare.ok && okGlue && okTwin && okImg && okMass && okHalf && okNear && okSame && okJoin && okCoarse && okTake && okFlap && okPull && okWeb && okWork && okBite && okBig, line: line5 + twinLine + glueLine, worst: { tag: R.wtag, joints: R.wd || [] } };
  }
  async function pieceCheck(G, det) { // the pieces on the GPU (build 137; spec 5.4) against the CPU's (test/cpu_step.js's pieces, test/cpu_air.js's forces). From the air check's start (the glide's pose
    // with a spin), every stick that crosses one of two chordwise planes snaps: the left wing at 60% of its half span and the right wing at 85%, so the parts that leave do not weigh the same.
    // The summary and the pieces' kernels then run as in every step until the search ends: the labels, the plane, the count and each piece's mass stand against the CPU's, and the search
    // takes the steps that the CPU's search by rounds says. Then the air's chain runs once a call of the CPU's forces. A panel that is not the plane's leaves the solved form in each run, lowest
    // first (a panel with any joint off the plane: the parts' own, and the cut ranks'). The first run and the steady run stand against the CPU's: the body frame from the plane's own
    // joints, its motion, and each joint's force and block (the parts' squares fly as flat plates). The summary holds the plane's mass, balance point and velocity. Home makes one piece again, and a snapshot's way back keeps the pieces and gives the same forces
    const St = G.St, n = St.n, nS = St.nS, g = F.PHYS.g, h = 1 / F.TIME.rate, dev = G.gpu.dev, U = GPUBufferUsage, Air = G.Air, N = Air.N, gl = G.Wn.glide, A = F.cpuAir.make(St, Air.L), O = F.cpuStep.make(St), spin = [0.2, 0.15, -0.25], q = gl.q, Rm = new Float64Array(9);
    const E = await made(G, St, null, Air); F.cpuStep.qToM(q, 0, Rm, 0);
    for (let i = 0; i < n; i++) {
      const b = [St.pos[i * 4], St.pos[i * 4 + 1], St.pos[i * 4 + 2]], r = [Rm[0] * b[0] + Rm[1] * b[1] + Rm[2] * b[2], Rm[3] * b[0] + Rm[4] * b[1] + Rm[5] * b[2], Rm[6] * b[0] + Rm[7] * b[1] + Rm[8] * b[2]];
      const w = [spin[1] * r[2] - spin[2] * r[1], spin[2] * r[0] - spin[0] * r[2], spin[0] * r[1] - spin[1] * r[0]];
      for (let c = 0; c < 3; c++) { O.x[i * 3 + c] = gl.c[c] + r[c]; O.v[i * 3 + c] = gl.v[c] + w[c]; } for (let c = 0; c < 4; c++) O.q[i * 4 + c] = q[c];
    }
    setHistory(O); F.engine.load(E, St);
    const read = async (b) => { await b.mapAsync(GPUMapMode.READ); const r = b.getMappedRange().slice(0); b.destroy(); return r; }, inputs = (s, P) => { const Uu = E.slotU[s % L.slots]; P.fill(0); P[0] = h; Uu[12] = n; Uu[13] = E.m; Uu[14] = s; Uu[15] = s % L.sumSlots; };
    const grab = async (name, off, size) => { const enc = dev.createCommandEncoder(), b = dev.createBuffer({ size: size, usage: U.MAP_READ | U.COPY_DST }); enc.copyBufferToBuffer(E.buf[name], off, b, 0, size); dev.queue.submit([enc.finish()]); return read(b); };
    const xs = Array.from(new Set(Array.from({ length: n }, (_, i) => Math.round(St.pos[i * 4] * 1e6)))).sort((a, b) => a - b).map((v) => v * 1e-6), between = (t) => { let i = 0; while (i + 2 < xs.length && xs[i + 1] <= t) i++; return 0.5 * (xs[i] + xs[i + 1]); }; // a plane between two of the joints' stations along the span, so it passes through no joint
    const xL = between(0.6 * xs[0]), xR = between(0.85 * xs[xs.length - 1]); let cut = 0;
    for (let k = 0; k < nS; k++) { const a = St.pos[St.lnk[k * 4] * 4], b = St.pos[St.lnk[k * 4 + 1] * 4]; if ((a - xL) * (b - xL) < 0 || (a - xR) * (b - xR) < 0) { O.brk[k] |= 4; cut++; } }
    const pc = F.cpuStep.pieces(St, O.brk, O.m), ya = F.engine.airAt(St), H = 3 * n, MW = H + 16 + Math.ceil(n / 64); let want = 0; // pc: the pieces by joined sets. The CPU step's own search (searchStep) runs below, after the GPU's
    const r = { steps: 0, lab: false, main: -1, count: -1, dm: 0, K: 0, off: 0, order: false, head: false, sumM: 0, sumC: 0, sumV: 0, moved: 0, home: false, back: false, same: false, done: false, cpu: false }, runs = [];
    const own = { done: false, worst: 0, far: 0, paths: 0, steps: 12, dv: 0, dl: 0, rows: [] }; // build 138: each piece as its own body
    const lev = { done: false, worst: 0, far: 0, paths: 0, fresh: [], pieces: 0, steps: 12, zg: 0, zf: 0, z1: 0 }; // build 140 (build 227: on the fixed blocks): each body's own correction (z1, build 209: the swing after its first step)
    const lvp = { done: false, r: -1, joints: 0, worst: 0, far: 0, paths: 0, gdiff: 0, mdiff: 0, kdiff: 0, gone: 0, marked: 0, want: 0, k11: 0, sq: 0, gen: [], vPart: 0, pic: null, moveG: 0, moveC: 0, vG: 0, dz: 0, dzC: 0, bad: 0 }; // build 152: a part's leave
    const grow = { done: false, pieces: 0, worst: 0, far: 0, paths: 0, bad: 0 }; // build 144 (build 227: on the fixed blocks): a frame in hundreds of pieces
    const latt = { done: false, groups: 0, m: 0, tot: 0, run: null, run6: null, dR: 0, dv: 0, dw: 0, back: false, lift: 0, lift6: 0, plates: 0, sm: 0, ds: 0 }; // build 145: each body on its own lattice (build 146: with the flow between them)
    const flp = { done: false, bands: -1, md: 0, peeled: 0, flaps: 0, folds: 0, kd: 0, dd: 0, dv: 0, da: 0, bad: 0, moved: 0, top: 0, path: 0, pdiff: -1, cd: 0, ctol: 0, nd: 0, ntol: 0, shown: 0, pflaps: 0, pfolds: 0, back: -1, went: 0, added: 0, count: -1, ccount: -1, loose: 0, ld: 0, lv: 0, lw: 0, far: 0, spin: 0, ploose: 0, fromFlap: 0, swing: 0 }; // build 148: the paper's flaps; build 149: the loose squares
    const cutp = { done: false, x0: 0, x1: 0, cut: 0, want: 0, mdiff: 0, worst: 0, far: 0, paths: 0, run: false, gEnd: -1, cEnd: -1, same: false, count: 0, main: -1, M: 0, more: -1, gen: -1, cgen: -1, sgen: -1,
      x2: 0, end2: -1, cend2: -1, same2: false, count2: 0, M2: 0, top2: 0, left2: false, gen2: -1 }; // build 141: the double tap's cut (build 142: the pieces' generation, build 143: the plane after a second cut)
    try {
      upload(E, O);
      let pg = null;
      for (let t = 1; t <= 12; t++) { // the steps of the search: the summary of the state as it stands, then the pieces' kernels, as recordSteps runs them
        inputs(t, E.slotF[t % L.slots]); F.engine.writeInputs(E, t, 1);
        const enc = dev.createCommandEncoder(); F.engine.recordList(E, enc, t, E.sumList.concat(E.pieList), 1, false); dev.queue.submit([enc.finish()]);
        pg = new Uint32Array(await grab('pcs', 0, E.pcsBytes)); r.steps = t;
        if (pg[H + 1] === 0) break;
      }
      want = F.cpuStep.settle(O); r.cpu = O.pc.main === pc.main && O.pc.count === pc.count && pc.lab.every((v, i) => v === O.pc.lab[i]); // the CPU step's search by steps: its steps, and the same pieces as the joined sets
      { let same = pg[H + 1] === 0; const mg = new Float32Array(pg.buffer); for (let i = 0; i < n; i++) { if (pg[i] !== pc.lab[i]) same = false; if (pc.lab[i] === i) r.dm = Math.max(r.dm, Math.abs(mg[MW + i] - pc.mass[i]) / pc.mass[i]); } r.lab = same; r.main = pg[H]; r.count = pg[H + 6]; }
      { // the summary after the search: the plane's own mass, balance point and velocity
        const t = r.steps + 1; inputs(t, E.slotF[t % L.slots]); F.engine.writeInputs(E, t, 1);
        const enc = dev.createCommandEncoder(); F.engine.recordList(E, enc, t, E.sumList, 1, false); dev.queue.submit([enc.finish()]);
        const gs = new Float32Array(await grab('sum', (t % L.sumSlots) * L.sum * 4, L.sum * 4)); let M = 0, Mw = 0; const cm = [0, 0, 0], vm = [0, 0, 0], cw = [0, 0, 0];
        for (let i = 0; i < n; i++) { const on = pc.lab[i] === pc.main, m = O.m[i]; Mw += m; if (on) M += m; for (let c = 0; c < 3; c++) { cw[c] += m * O.x[i * 3 + c]; if (on) { cm[c] += m * O.x[i * 3 + c]; vm[c] += m * O.v[i * 3 + c]; } } }
        r.sumM = Math.abs(gs[0] - M) / M; for (let c = 0; c < 3; c++) { r.sumC = Math.max(r.sumC, Math.abs(gs[1 + c] - cm[c] / M)); r.sumV = Math.max(r.sumV, Math.abs(gs[4 + c] - vm[c] / M)); }
        r.moved = Math.hypot(cm[0] / M - cw[0] / Mw, cm[1] / M - cw[1] / Mw, cm[2] / M - cw[2] / Mw); r.M = M; r.Mw = Mw;
      }
      const P = E.slotF[0]; inputs(0, P); P[1] = 1; P[6] = -g; F.engine.writeInputs(E, 0, 1);
      const chain = (reps) => { const enc = dev.createCommandEncoder(); F.engine.recordList(E, enc, 0, E.airList, reps, false); dev.queue.submit([enc.finish()]); };
      const refOf = () => ({ f: A.f.slice(), c: A.c.slice(), R: A.R.slice(), vcm: A.vcm.slice(), om: A.om.slice(), vb: A.vb.slice() }), up = (f) => { let t = 0; for (let i = 0; i < n; i++) if (pc.lab[i] !== pc.main) t += f[i * 3 + 2]; return t; }; // up: the parts' joints' upward force
      const look = async (ref) => { // a run's body frame, its motion, each joint's force and block, and its list of changes, against the CPU's call
        const gy = new Float32Array(await grab('yb', ya, n * 48)), ga = new Float32Array(await grab('adn', 0, 208)), o = { fm: 0, df: 0, cm: 0, dc: 0, dR: 0, dv: 0, dw: 0, db: 0, head: headSame(ga.subarray(40, 52), A), gy: gy };
        for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) { o.fm = Math.max(o.fm, Math.abs(ref.f[i * 3 + c])); o.df = Math.max(o.df, Math.abs(gy[i * 12 + c] - ref.f[i * 3 + c])); } for (let c = 0; c < 6; c++) { o.cm = Math.max(o.cm, Math.abs(ref.c[i * 6 + c])); o.dc = Math.max(o.dc, Math.abs(gy[i * 12 + 3 + c] - ref.c[i * 6 + c])); } }
        for (let a = 0; a < 3; a++) for (let c = 0; c < 3; c++) o.dR = Math.max(o.dR, Math.abs(ga[c * 4 + a] - ref.R[a * 3 + c]));
        for (let c = 0; c < 3; c++) { o.dv = Math.max(o.dv, Math.abs(ga[16 + c] - ref.vcm[c])); o.dw = Math.max(o.dw, Math.abs(ga[20 + c] - ref.om[c])); o.db = Math.max(o.db, Math.abs(ga[24 + c] - ref.vb[c])); }
        return o;
      };
      const stateNow = async (more) => { const b = dev.createBuffer({ size: F.engine.stateSize(E), usage: U.MAP_READ | U.COPY_DST }), enc = dev.createCommandEncoder(); F.engine.copyState(E, enc, b, 0); if (more) F.engine.recordList(E, enc, 0, more, 1, false); dev.queue.submit([enc.finish()]); return read(b); }; // the state as a snapshot keeps it, and then the kernels of more
      { // Build 137: the panels that are not the plane's leave its block of the solved form. Build 145 (Tony's call C at build 144): each body flies on its own lattice, and build 240: the GPU gives it that lattice by itself. A run of the air's chain beside each call of the CPU's forces: first the panels of the parts and
        // of the cut ranks leave, lowest first, four a run at the most, then those whose square stands whole on a part join, on that part's own block, until nothing waits. Looked at closely: the first run, the last leave, the first join (the parts still fly as flat plates), and the first with nothing to change. Then five runs more for the flow between
        // the bodies (build 146: one round a run). The plane's frame, each other body's own frame (airM), each joint's force and block, each panel's place and the solved form itself stand against the CPU's
        let kind = -1, mid = null, midF = null, tot = 0; for (let k = 0; k < N; k++) { const j0 = Air.L.host[k * 4], one = [1, 2, 3].every((e) => pc.lab[Air.L.host[k * 4 + e]] === pc.lab[j0]); if (!one || pc.lab[j0] !== pc.main) r.off++; }
        do {
          if (tot === 2) mid = await stateNow(null); // (in the middle of the leaves, for the snapshot's way back)
          F.cpuAir.forces(A, O, [0, 0, 0]); chain(1); tot++; const ch = A.change; if (ch.kind === 1) r.K += ch.at.length; else if (ch.kind === 2) latt.m += ch.at.length;
          if (tot === 1 || ch.kind !== kind || tot === 3) { const u = await look(refOf()); runs.push(u); if (ch.kind === 2 && kind !== 2) latt.plates = up(A.f); if (tot === 3) midF = u.gy; } kind = ch.kind;
        } while (kind !== 0 && tot < N);
        latt.lift = up(A.f); latt.run = runs[runs.length - 1]; latt.tot = tot;
        for (let t = 0; t < 5; t++) { F.cpuAir.forces(A, O, [0, 0, 0]); chain(1); }
        const ref6 = refOf(); latt.lift6 = up(ref6.f); latt.run6 = await look(ref6); r.head = runs.every((u) => u.head) && latt.run6.head;
        const pl = new Uint32Array(await grab('agr', 0, E.agrBytes)), Sg = new Float32Array(await grab('asv', 0, E.asvBytes)), X = F.air.solve(Air.L, A.agr, new Float64Array(N * N)); r.order = true; for (let k = 0; k < N; k++) if (pl[k] !== A.agr[k]) r.order = false; for (let i = 0; i < N * N; i++) { latt.sm = Math.max(latt.sm, Math.abs(X[i])); latt.ds = Math.max(latt.ds, Math.abs(Sg[i] - X[i])); }
        const labs = Array.from(new Set(A.agr)).filter((v) => v > 0 && v !== F.air.NONE).map((v) => v - 1), base = 13 + 12 * N; latt.groups = labs.length + 1;
        for (const rl of labs) { // each other body's own frame at its least joint, against the CPU's frame of the same body
          const gf = new Float32Array(await grab('adn', (base + 10 * rl) * 16, 160)), fr = F.cpuAir.frameOf(A, O, rl, [0, 0, 0]);
          for (let a = 0; a < 3; a++) for (let c = 0; c < 3; c++) latt.dR = Math.max(latt.dR, Math.abs(gf[c * 4 + a] - fr.R[a * 3 + c]));
          for (let c = 0; c < 3; c++) { latt.dv = Math.max(latt.dv, Math.abs(gf[16 + c] - fr.vcm[c])); latt.dw = Math.max(latt.dw, Math.abs(gf[20 + c] - fr.om[c])); }
        }
        const stBytes = await stateNow([E.airHome, E.pieHome]), ph = new Uint32Array(await grab('pcs', 0, E.pcsBytes)), qh = new Uint32Array(await grab('agr', 0, E.agrBytes)), Sh = new Float32Array(await grab('asv', 0, E.asvBytes)); let whole = true; // the state, and then home's kernels: one piece, and the design's own form
        for (let i = 0; i < n; i++) if (ph[i] !== 0) whole = false; for (let i = 0; i < 16; i++) if (ph[H + i] !== 0) whole = false; for (let k = 0; k < N; k++) if (qh[k] !== 0) whole = false; for (let i = 0; i < N * N; i++) if (Sh[i] !== Air.inv[i]) whole = false;
        r.home = whole;
        if (mid) { F.engine.restoreState(E, mid, 0); chain(1); latt.back = cmp(await grab('yb', ya, n * 48), midF.buffer).n === 0; } // a snapshot's way back into the middle of the leaves: the next run gives the same forces
        F.engine.restoreState(E, stBytes, 0); // and to the end: the pieces as they were, and each body's lattice
        r.back = cmp(await grab('pcs', 0, E.pcsBytes), pg.buffer).n === 0 && cmp(await grab('agr', 0, E.agrBytes), pl.buffer).n === 0 && cmp(await grab('asv', 0, E.asvBytes), Sg.buffer).n === 0;
        F.cpuAir.forces(A, O, [0, 0, 0]); chain(1); const seven = await look(refOf()); r.same = seven.head && seven.df < 1e-3 * seven.fm && seven.dc < 1e-3 * seven.cm;
        r.done = true;
        { // build 146: the air's chain's GPU time with these bodies, and each of its kernels' (each run 8 times in one pass, as the profile times a family)
          const qs = G.gpu.ts ? dev.createQuerySet({ type: 'timestamp', count: 2 }) : null, rb = dev.createBuffer({ size: 16, usage: U.QUERY_RESOLVE | U.COPY_SRC }), mb = dev.createBuffer({ size: 16, usage: U.MAP_READ | U.COPY_DST });
          const T = qs ? { both: { timestampWrites: { querySet: qs, beginningOfPassWriteIndex: 0, endOfPassWriteIndex: 1 } } } : null;
          const time = async (lst) => { const enc = dev.createCommandEncoder(); F.engine.recordList(E, enc, 0, lst, 8, false, T); if (qs) { enc.resolveQuerySet(qs, 0, 2, rb, 0); enc.copyBufferToBuffer(rb, 0, mb, 0, 16); }
            const t0 = performance.now(); dev.queue.submit([enc.finish()]); if (!qs) { await dev.queue.onSubmittedWorkDone(); return (performance.now() - t0) / 8; }
            await mb.mapAsync(GPUMapMode.READ); const v = new BigUint64Array(mb.getMappedRange().slice(0)); mb.unmap(); return Number(v[1] - v[0]) / 1e6 / 8; };
          latt.t = { chain: await time(E.airList), ts: !!qs };
          latt.t.each = []; for (const k of Array.from(new Set(E.airList.map((d) => d.k)))) latt.t.each.push(k + ' ' + (await time(E.airList.filter((d) => d.k === k))).toFixed(2)); // build 147: each of its kernels alone, and the chain once more after them:
          latt.t.again = await time(E.airList); // on the phone at build 146 the chain took 3.5 to 3.8 ms with three bodies, and its three new kernels 0.56 ms of that
          rb.destroy(); mb.destroy(); if (qs) qs.destroy();
        }
        latt.done = true;
        // Build 138, each piece as its own body (spec 5.7). First, 3 slots under gravity with no air, each from the CPU step's state with its pieces: the GPU's places against the CPU step's,
        // by the contact check's rule. The step's start and end carry each piece by its own fit
        for (let t = 1; t <= 3; t++) {
          upload(E, O); const P2 = E.slotF[t % L.slots]; inputs(t, P2); P2[6] = -g; F.engine.writeInputs(E, t, 1);
          const enc = dev.createCommandEncoder(), bp = dev.createBuffer({ size: n * 32, usage: U.MAP_READ | U.COPY_DST }), bc = dev.createBuffer({ size: F.engine.CTL, usage: U.MAP_READ | U.COPY_DST });
          F.engine.recordSteps(E, enc, t, 1, null); enc.copyBufferToBuffer(E.buf.pos, 0, bp, 0, n * 32); enc.copyBufferToBuffer(E.buf.ctl, 0, bc, 0, F.engine.CTL); const bg = pfGbuf(E, enc); dev.queue.submit([enc.finish()]); // bg (build 188): each piece's lengths
          const gp = new Float32Array(await read(bp)), gc = new Float32Array(await read(bc)), gG = new Float32Array(await read(bg)), snap = saveO(O), inp = { acc: [0, 0, -g], kick: null };
          let tr = F.cpuStep.step(O, inp); const pgp = pathOf(gc, gG);
          if (!samePath(pgp, tr)) { own.paths++; loadO(O, snap); tr = F.cpuStep.step(O, Object.assign({}, inp, { path: pgp })); } // the GPU's own choices, as the other checks take them
          let far = 0; for (let i = 0; i < n; i++) { let d = 0; for (let c = 0; c < 3; c++) d = Math.max(d, Math.abs(place(gp, i, c) - O.x[i * 3 + c])); own.worst = Math.max(own.worst, d); if (d >= NEAR) far++; }
          own.far = Math.max(own.far, far);
        }
        { // Then the law itself, on the GPU alone: no air and no gravity, the frame spins at 2 rad/s about its middle, and the GPU runs own.steps steps in one pass. No force acts on a piece, so its
          // middle keeps its velocity and the piece keeps its angular momentum about its middle. Up to build 137 the step moved the whole frame as one rigid body, and a cut part changed its
          // velocity by 0.2 m/s in this time (tools/free_part.js)
          const O2 = F.cpuStep.make(St), lab = O.pc.lab, roots = []; O2.brk.set(O.brk); F.cpuStep.settle(O2);
          for (let i = 0; i < n; i++) { const x = St.pos[i * 4], y = St.pos[i * 4 + 1]; O2.v[i * 3] = -2 * y; O2.v[i * 3 + 1] = 2 * x; O2.v[i * 3 + 2] = 0; if (lab[i] === i) roots.push(i); }
          setHistory(O2); upload(E, O2);
          for (let t = 1; t <= own.steps; t++) inputs(t, E.slotF[t % L.slots]);
          F.engine.writeInputs(E, 1, own.steps);
          const enc = dev.createCommandEncoder(), bp = dev.createBuffer({ size: n * 32, usage: U.MAP_READ | U.COPY_DST }), bv = dev.createBuffer({ size: n * 16, usage: U.MAP_READ | U.COPY_DST });
          F.engine.recordSteps(E, enc, 1, own.steps, null); enc.copyBufferToBuffer(E.buf.pos, 0, bp, 0, n * 32); enc.copyBufferToBuffer(E.buf.vel, 0, bv, 0, n * 16); dev.queue.submit([enc.finish()]);
          const gp = new Float32Array(await read(bp)), gv = new Float32Array(await read(bv));
          const mid = (rt, X, V) => { let M = 0; const c = [0, 0, 0], v = [0, 0, 0], Lm = [0, 0, 0]; // a piece's mass, its middle's velocity and its angular momentum about its middle, from each joint's place X(i, c) and velocity V(i, c)
            for (let i = 0; i < n; i++) if (lab[i] === rt) { M += O2.m[i]; for (let k = 0; k < 3; k++) { c[k] += O2.m[i] * X(i, k); v[k] += O2.m[i] * V(i, k); } }
            for (let k = 0; k < 3; k++) { c[k] /= M; v[k] /= M; }
            for (let i = 0; i < n; i++) if (lab[i] === rt) { const d = [X(i, 0) - c[0], X(i, 1) - c[1], X(i, 2) - c[2]], u = [V(i, 0) - v[0], V(i, 1) - v[1], V(i, 2) - v[2]]; Lm[0] += O2.m[i] * (d[1] * u[2] - d[2] * u[1]); Lm[1] += O2.m[i] * (d[2] * u[0] - d[0] * u[2]); Lm[2] += O2.m[i] * (d[0] * u[1] - d[1] * u[0]); }
            return { M: M, v: v, L: Lm }; };
          for (const rt of roots) { const a = mid(rt, (i, k) => O2.x[i * 3 + k], (i, k) => O2.v[i * 3 + k]), b = mid(rt, (i, k) => place(gp, i, k), (i, k) => gv[i * 4 + k]);
            const dv = Math.hypot(b.v[0] - a.v[0], b.v[1] - a.v[1], b.v[2] - a.v[2]), dl = Math.hypot(b.L[0] - a.L[0], b.L[1] - a.L[1], b.L[2] - a.L[2]) / Math.hypot(a.L[0], a.L[1], a.L[2]);
            own.dv = Math.max(own.dv, dv); own.dl = Math.max(own.dl, dl); own.rows.push((a.M * 1e3).toFixed(1) + ' g at ' + Math.hypot(a.v[0], a.v[1], a.v[2]).toFixed(3) + ' m/s: ' + dv.toExponential(1) + ' m/s and ' + (dl * 100).toFixed(3) + '%'); }
          own.done = true;
        }
        { // Build 140 (build 227: on the fixed blocks), each body's own correction (spec 5.7). The parts lie 2 m below the plane and fall at 1.5 m/s: 3 slots, each from the CPU step's state, the GPU's places against the CPU step's. No link crosses between two pieces, so the blocks' matrix falls
          // apart into the pieces' own by itself, and each block goes with the piece that holds most of its joints
          const lab = O.pc.lab, main = O.pc.main, O3 = F.cpuStep.make(St), inp = { acc: [0, 0, -g], kick: null }; O3.brk.set(O.brk); F.cpuStep.settle(O3);
          const away = (Q) => { for (let i = 0; i < n; i++) if (lab[i] !== main) { Q.x[i * 3 + 2] -= 2; Q.v[i * 3 + 2] -= 1.5; } setHistory(Q); };
          for (let i = 0; i < n; i++) { // the glide's pose with the spin, as at this check's start
            const b = [St.pos[i * 4], St.pos[i * 4 + 1], St.pos[i * 4 + 2]], rr = [Rm[0] * b[0] + Rm[1] * b[1] + Rm[2] * b[2], Rm[3] * b[0] + Rm[4] * b[1] + Rm[5] * b[2], Rm[6] * b[0] + Rm[7] * b[1] + Rm[8] * b[2]];
            const w = [spin[1] * rr[2] - spin[2] * rr[1], spin[2] * rr[0] - spin[0] * rr[2], spin[0] * rr[1] - spin[1] * rr[0]];
            for (let c = 0; c < 3; c++) { O3.x[i * 3 + c] = gl.c[c] + rr[c]; O3.v[i * 3 + c] = gl.v[c] + w[c]; } for (let c = 0; c < 4; c++) O3.q[i * 4 + c] = q[c];
          }
          away(O3);
          lev.pieces = new Set(lab).size;
          for (let t = 1; t <= 3; t++) {
            upload(E, O3); const P2 = E.slotF[t % L.slots]; inputs(t, P2); P2[6] = -g; F.engine.writeInputs(E, t, 1);
            const enc = dev.createCommandEncoder(), bp = dev.createBuffer({ size: n * 32, usage: U.MAP_READ | U.COPY_DST }), bc = dev.createBuffer({ size: F.engine.CTL, usage: U.MAP_READ | U.COPY_DST });
            F.engine.recordSteps(E, enc, t, 1, null); enc.copyBufferToBuffer(E.buf.pos, 0, bp, 0, n * 32); enc.copyBufferToBuffer(E.buf.ctl, 0, bc, 0, F.engine.CTL); const bg = pfGbuf(E, enc); dev.queue.submit([enc.finish()]); // bg (build 188): each piece's lengths
            const gp = new Float32Array(await read(bp)), gc = new Float32Array(await read(bc)), gG = new Float32Array(await read(bg)), snap = saveO(O3);
            let tr = F.cpuStep.step(O3, inp); const pgp = pathOf(gc, gG); for (const a of tr.al) lev.fresh.push(a);
            if (!samePath(pgp, tr)) { lev.paths++; loadO(O3, snap); tr = F.cpuStep.step(O3, Object.assign({}, inp, { path: pgp })); } // the GPU's own choices, as the other checks take them
            let far = 0; for (let i = 0; i < n; i++) { let d = 0; for (let c = 0; c < 3; c++) d = Math.max(d, Math.abs(place(gp, i, c) - O3.x[i * 3 + c])); lev.worst = Math.max(lev.worst, d); if (d >= NEAR) far++; }
            lev.far = Math.max(lev.far, far);
          }
          { // Build 152, a part's leave (spec 5.4; particle/frame.wgsl's pieL, predict, fitP, fitC and papS against test/cpu_step.js's leavePart and its hold). The same state: the parts 2 m
            // below the plane, after the 3 slots above. A leave names the part with the least label. Four slots, each from the CPU step's state: the leave's slot and three more. Then the picture's
            // rule, and 12 steps on the GPU alone: the part stands where it is while the plane falls on
            const r = Array.from(new Set(lab)).filter((l) => l !== main).sort((a, b) => a - b)[0], part = [], planeJ = [], H2 = 3 * n, Gq = H2 + 16 + Math.ceil(n / 64) + n, PPc = F.cpuStep.PP;
            for (let i = 0; i < n; i++) (lab[i] === r ? part : planeJ).push(i); lvp.r = r; lvp.joints = part.length;
            for (let k = 0; k < nS; k++) if (lab[St.lnk[k * 4]] === r || lab[St.lnk[k * 4 + 1]] === r) lvp.want++;
            let gpL = null, gmL = null, gaL = null;
            for (let t = 4; t <= 7; t++) {
              upload(E, O3); dev.queue.writeBuffer(E.buf.pap, 0, Float32Array.from(O3.pap)); // the flaps as the CPU step holds them (upload leaves them as they are)
              const P2 = E.slotF[t % L.slots]; inputs(t, P2); P2[6] = -g; if (t === 4) P2[2] = r + 1; F.engine.writeInputs(E, t, 1);
              const enc = dev.createCommandEncoder(), mk = (size) => dev.createBuffer({ size: size, usage: U.MAP_READ | U.COPY_DST }), bp = mk(n * 32), bv = mk(n * 16), bm = mk(E.m * 4), bq = mk(E.pcsBytes), bc = mk(F.engine.CTL), ba = mk(E.papBytes);
              F.engine.recordSteps(E, enc, t, 1, null); enc.copyBufferToBuffer(E.buf.pos, 0, bp, 0, n * 32); enc.copyBufferToBuffer(E.buf.vel, 0, bv, 0, n * 16); enc.copyBufferToBuffer(E.buf.mrk, 0, bm, 0, E.m * 4); enc.copyBufferToBuffer(E.buf.pcs, 0, bq, 0, E.pcsBytes); enc.copyBufferToBuffer(E.buf.ctl, 0, bc, 0, F.engine.CTL); enc.copyBufferToBuffer(E.buf.pap, 0, ba, 0, E.papBytes); const bg = pfGbuf(E, enc); dev.queue.submit([enc.finish()]); P2[2] = 0; // bg (build 188): each piece's lengths
              const gp = new Float32Array(await read(bp)), gv = new Float32Array(await read(bv)), gm = new Uint32Array(await read(bm)), gq = new Uint32Array(await read(bq)), gc = new Float32Array(await read(bc)), gG = new Float32Array(await read(bg)), ga = new Float32Array(await read(ba)), snap = saveO(O3), lv = t === 4 ? { leave: r } : {};
              let tr = F.cpuStep.step(O3, Object.assign({}, inp, lv)); const pgp = pathOf(gc, gG);
              if (!samePath(pgp, tr)) { lvp.paths++; loadO(O3, snap); tr = F.cpuStep.step(O3, Object.assign({}, inp, lv, { path: pgp })); } // the GPU's own choices, as the other checks take them
              let far = 0; for (let i = 0; i < n; i++) { let d = 0; for (let c = 0; c < 3; c++) { const v = place(gp, i, c); if (!Number.isFinite(v)) lvp.bad++; d = Math.max(d, Math.abs(v - O3.x[i * 3 + c])); } lvp.worst = Math.max(lvp.worst, d); if (d >= NEAR) far++; } lvp.far = Math.max(lvp.far, far);
              for (let i = 0; i < n; i++) if ((gq[Gq + i] !== 0) !== (O3.gone[i] === 1)) lvp.gdiff++;
              for (let k = 0; k < E.m; k++) if (!sameMark(nS, k, gm[k], O3.brk[k])) lvp.mdiff++;
              for (let s = 0; s < St.nQ; s++) if (ga[s * PPc + 3] !== O3.pap[s * PPc + 3]) lvp.kdiff++;
              lvp.gen.push(gq[H2 + 7] + ':' + O3.pc.gen);
              if (t === 4) { for (let i = 0; i < n; i++) if (gq[Gq + i] !== 0) lvp.gone++; for (let k = 0; k < nS; k++) if (gm[k] & 64) lvp.marked++; for (let s = 0; s < St.nQ; s++) { if (ga[s * PPc + 3] === 11) lvp.k11++; if (F.cpuStep.paperLeft(St, O3.brk, s)) lvp.sq++; } // sq: the squares that the part holds by each of their glued edges, by the CPU step's marks
                for (const i of part) lvp.vPart = Math.max(lvp.vPart, Math.hypot(gv[i * 4], gv[i * 4 + 1], gv[i * 4 + 2]));
                const pw = paperRule(St, await paperTwin(G, E), gm, gp, ga); lvp.pic = { shown: pw.shown, left: pw.left, diff: pw.diff }; } // the picture after the leave's step: the part's squares show no more
              gpL = gp; gmL = gm; gaL = ga;
            }
            { // the GPU alone, from its own state after the fourth slot: 12 steps under gravity
              const z = (X, list, f) => { let s = 0; for (const i of list) s += f(X, i); return s / list.length; }, zG0 = z(gpL, planeJ, (X, i) => place(X, i, 2)), zC0 = z(O3.x, planeJ, (X, i) => X[i * 3 + 2]), x0 = O3.x.slice();
              const enc = dev.createCommandEncoder(), mk = (size) => dev.createBuffer({ size: size, usage: U.MAP_READ | U.COPY_DST }), bp = mk(n * 32), bv = mk(n * 16);
              for (let t = 8; t < 20; t++) { const P2 = E.slotF[t % L.slots]; inputs(t, P2); P2[6] = -g; F.engine.writeInputs(E, t, 1); F.engine.recordSteps(E, enc, t, 1, null); }
              enc.copyBufferToBuffer(E.buf.pos, 0, bp, 0, n * 32); enc.copyBufferToBuffer(E.buf.vel, 0, bv, 0, n * 16); dev.queue.submit([enc.finish()]);
              const gp = new Float32Array(await read(bp)), gv = new Float32Array(await read(bv)); for (let t = 8; t < 20; t++) F.cpuStep.step(O3, inp);
              for (const i of part) { lvp.moveG = Math.max(lvp.moveG, Math.hypot(place(gp, i, 0) - place(gpL, i, 0), place(gp, i, 1) - place(gpL, i, 1), place(gp, i, 2) - place(gpL, i, 2))); lvp.moveC = Math.max(lvp.moveC, Math.hypot(O3.x[i * 3] - x0[i * 3], O3.x[i * 3 + 1] - x0[i * 3 + 1], O3.x[i * 3 + 2] - x0[i * 3 + 2])); lvp.vG = Math.max(lvp.vG, Math.hypot(gv[i * 4], gv[i * 4 + 1], gv[i * 4 + 2])); }
              lvp.dz = z(gp, planeJ, (X, i) => place(X, i, 2)) - zG0; lvp.dzC = z(O3.x, planeJ, (X, i) => X[i * 3 + 2]) - zC0; for (let i = 0; i < n * 8; i++) if (!Number.isFinite(gp[i])) lvp.bad++;
            }
            { // builds 154 and 155, the join (spec 5.4; particle/frame.wgsl's grwA, grwS and grwB against test/cpu_step.js's buildPart): slots more, each from the CPU
              // step's state and each with one part to build, one of each kind in turn (find): a stick that brings a joint, a stick that closes between two joints of the plane, a damaged
              // stick of the plane (build 156: the mend), and a paper square (if none is ready, a whole square of the plane with its paper peeled for this slot). The GPU's places, gone joints,
              // marks, pieces, paper's kinds and generation against the CPU step's
              const jn = lvp.jn = { parts: [], kinds: '', joined: [], cj: [], worst: 0, far: 0, gdiff: 0, mdiff: 0, kdiff: 0, ldiff: 0, paths: 0, gen: [], left: 0, bad: 0, none: 0, peeled: -1 };
              const on = new Uint8Array(n), hereJ = (j) => on[j] === 1 && O3.gone[j] === 0, toPlane = (j) => { let c = 0; for (let e = St.inc[j]; e < St.inc[j + 1]; e++) { const k = St.inc[e] >> 1; if (k < nS && hereJ(St.lnk[k * 4 + ((St.inc[e] & 1) ? 0 : 1)])) c++; } return c; };
              const find = (w) => { // the first part of a kind in the CPU step's state. J: a stick that is not built and brings a joint (one that another stick of the plane then reaches, if there is one); s: a stick that is
                // not built between two joints of the plane; m (build 156): a damaged stick of the plane; P: a paper square that is not whole and is ready
                if (w === 'P') { for (let q = 0; q < St.nQ; q++) { if (O3.brk[nS + q] === 0) continue; let ok = true; for (let e = 0; e < 4 && ok; e++) { const k = St.sq[q * 8 + 4 + e]; ok = hereJ(St.sq[q * 8 + e]) && (k === 0xFFFFFFFF || (O3.brk[k] & 100) === 0); } if (ok) return nS + q; } return -1; }
                let alt = -1;
                for (let k = 0; k < nS; k++) { const m = O3.brk[k], a = St.lnk[k * 4], b = St.lnk[k * 4 + 1], ha = hereJ(a), hb = hereJ(b); if (m === 0) continue;
                  if (w === 'J' && (m & 64) && ((ha && O3.gone[b]) || (hb && O3.gone[a]))) { if (toPlane(ha ? b : a) >= 2) return k; if (alt < 0) alt = k; }
                  if (w === 's' && (m & 64) && ha && hb) return k;
                  if (w === 'm' && !(m & 64) && ha && hb) return k; }
                return alt; };
              let t = 20;
              for (const w of ['J', 's', 'm', 'J', 's', 'P']) {
                for (let i = 0; i < n; i++) on[i] = O3.pc.lab[i] === O3.pc.main ? 1 : 0;
                let pj = find(w);
                if (pj < 0 && w === 'P') { // no paper square is ready: one whole square of the plane with its paper off, for this slot
                  for (let q = 0; q < St.nQ && jn.peeled < 0; q++) { let ok = O3.brk[nS + q] === 0 && O3.pap[q * PPc + 3] === 0; for (let e = 0; e < 4 && ok; e++) { const k = St.sq[q * 8 + 4 + e]; ok = hereJ(St.sq[q * 8 + e]) && (k === 0xFFFFFFFF || (O3.brk[k] & 100) === 0); } if (ok) jn.peeled = q; }
                  if (jn.peeled >= 0) { O3.brk[nS + jn.peeled] = 15; pj = nS + jn.peeled; }
                }
                if (pj < 0) { if (w !== 'm') jn.none++; continue; } // no damaged stick stands on the plane: that kind is left out
                const mended = w === 'm';
                upload(E, O3); dev.queue.writeBuffer(E.buf.pap, 0, Float32Array.from(O3.pap));
                const P2 = E.slotF[t % L.slots]; inputs(t, P2); P2[6] = -g; P2[7] = pj + 1; F.engine.writeInputs(E, t, 1);
                const enc = dev.createCommandEncoder(), mk = (size) => dev.createBuffer({ size: size, usage: U.MAP_READ | U.COPY_DST }), bp = mk(n * 32), bm = mk(E.m * 4), bq = mk(E.pcsBytes), bc = mk(F.engine.CTL), ba = mk(E.papBytes);
                F.engine.recordSteps(E, enc, t, 1, null); enc.copyBufferToBuffer(E.buf.pos, 0, bp, 0, n * 32); enc.copyBufferToBuffer(E.buf.mrk, 0, bm, 0, E.m * 4); enc.copyBufferToBuffer(E.buf.pcs, 0, bq, 0, E.pcsBytes); enc.copyBufferToBuffer(E.buf.ctl, 0, bc, 0, F.engine.CTL); enc.copyBufferToBuffer(E.buf.pap, 0, ba, 0, E.papBytes); const bg = pfGbuf(E, enc); dev.queue.submit([enc.finish()]); P2[7] = 0; // bg (build 188): each piece's lengths
                const gp = new Float32Array(await read(bp)), gm = new Uint32Array(await read(bm)), gq = new Uint32Array(await read(bq)), gc = new Float32Array(await read(bc)), gPf = new Float32Array(await read(bg)), ga = new Float32Array(await read(ba)), snap = saveO(O3), g0 = O3.gone.reduce((c, v) => c + v, 0), bld = { build: pj };
                let tr = F.cpuStep.step(O3, Object.assign({}, inp, bld)); const pgp = pathOf(gc, gPf);
                if (!samePath(pgp, tr)) { jn.paths++; loadO(O3, snap); tr = F.cpuStep.step(O3, Object.assign({}, inp, bld, { path: pgp })); } // the GPU's own choices, as the other checks take them
                let far = 0, gG = 0; for (let i = 0; i < n; i++) { let d = 0; for (let c = 0; c < 3; c++) { const v = place(gp, i, c); if (!Number.isFinite(v)) jn.bad++; d = Math.max(d, Math.abs(v - O3.x[i * 3 + c])); } jn.worst = Math.max(jn.worst, d); if (d >= NEAR) far++; } jn.far = Math.max(jn.far, far);
                for (let i = 0; i < n; i++) { if ((gq[Gq + i] !== 0) !== (O3.gone[i] === 1)) jn.gdiff++; if (gq[Gq + i] !== 0) gG++; if (gq[i] !== O3.pc.lab[i]) jn.ldiff++; }
                for (let k = 0; k < E.m; k++) if (!sameMark(nS, k, gm[k], O3.brk[k])) jn.mdiff++;
                for (let s = 0; s < St.nQ; s++) if (ga[s * PPc + 3] !== O3.pap[s * PPc + 3]) jn.kdiff++;
                jn.parts.push(pj); jn.kinds += tr.joined < 0 ? 'x' : pj >= nS ? 'P' : tr.joined === 1 ? 'J' : mended ? 'm' : 's'; jn.joined.push(g0 - gG); jn.cj.push(tr.joined); jn.gen.push(gq[H2 + 7] + ':' + O3.pc.gen); jn.left = gG; t++;
              }
            }
            lvp.done = true;
          }
          { // Build 144 (build 227: on the fixed blocks): four of each five sticks snapped, the frame in hundreds of pieces, so many blocks hold joints of several. The same 3 slots under gravity, each from the CPU step's state, the GPU's places
            // against the CPU step's
            const O5 = F.cpuStep.make(St); for (let k = 0; k < nS; k++) if (k % 5 !== 0) O5.brk[k] = 4; F.cpuStep.settle(O5);
            for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) { O5.x[i * 3 + c] = St.pos[i * 4 + c]; O5.v[i * 3 + c] = 0; } O5.q[i * 4 + 3] = 1; } setHistory(O5);
            grow.pieces = new Set(O5.pc.lab).size;
            for (let t = 1; t <= 3; t++) {
              upload(E, O5); const P2 = E.slotF[t % L.slots]; inputs(t, P2); P2[6] = -g; F.engine.writeInputs(E, t, 1);
              const enc = dev.createCommandEncoder(), bp = dev.createBuffer({ size: n * 32, usage: U.MAP_READ | U.COPY_DST }), bc = dev.createBuffer({ size: F.engine.CTL, usage: U.MAP_READ | U.COPY_DST });
              F.engine.recordSteps(E, enc, t, 1, null); enc.copyBufferToBuffer(E.buf.pos, 0, bp, 0, n * 32); enc.copyBufferToBuffer(E.buf.ctl, 0, bc, 0, F.engine.CTL); const bg = pfGbuf(E, enc); dev.queue.submit([enc.finish()]); // bg (build 188): each piece's lengths
              const gp = new Float32Array(await read(bp)), gc = new Float32Array(await read(bc)), gG = new Float32Array(await read(bg)), snap = saveO(O5);
              let tr = F.cpuStep.step(O5, inp); const pgp = pathOf(gc, gG);
              if (!samePath(pgp, tr)) { grow.paths++; loadO(O5, snap); tr = F.cpuStep.step(O5, Object.assign({}, inp, { path: pgp })); } // the GPU's own choices, as the other checks take them
              let far = 0; for (let i = 0; i < n; i++) { let d = 0; for (let c = 0; c < 3; c++) { const v = place(gp, i, c); if (!Number.isFinite(v)) grow.bad++; d = Math.max(d, Math.abs(v - O5.x[i * 3 + c])); } grow.worst = Math.max(grow.worst, d); if (d >= NEAR) far++; }
              grow.far = Math.max(grow.far, far);
            }
            grow.done = true;
          }
          // Then a law, on the GPU alone: the plane's first bend. The frame rests, the parts lie 2 m below and fall, and the wing's outer halves start their roll about the middle line (the ring's start,
          // ringSet) with no air and no gravity. After lev.steps steps the tips' swing in the plane's own frame stands where the CPU step's stands
          const T = ringSet(St, (i) => lab[i] === main), X = new Float64Array(3 * n), Fv = new Float64Array(19), Om = { n: n, m: Float64Array.from(O.m, (m, i) => (lab[i] === main ? m : 0)) }, x3 = new Float64Array(3 * n), free = { acc: [0, 0, 0], kick: null };
          for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) X[i * 3 + c] = St.pos[i * 4 + c];
          const start = () => { const Q = F.cpuStep.make(St); Q.brk.set(O.brk); F.cpuStep.settle(Q); for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) Q.v[i * 3 + c] = T.v0[i * 4 + c]; away(Q); return Q; };
          const Qf = start(), Qg = start();
          upload(E, Qg); for (let t = 1; t <= lev.steps; t++) inputs(t, E.slotF[t % L.slots]);
          F.engine.writeInputs(E, 1, lev.steps);
          const enc = dev.createCommandEncoder(), bp = dev.createBuffer({ size: n * 32, usage: U.MAP_READ | U.COPY_DST });
          F.engine.recordSteps(E, enc, 1, lev.steps, null); enc.copyBufferToBuffer(E.buf.pos, 0, bp, 0, n * 32); dev.queue.submit([enc.finish()]);
          const gp = new Float32Array(await read(bp));
          for (let t = 1; t <= lev.steps; t++) { F.cpuStep.step(Qf, free); if (t === 1) lev.z1 = Math.abs(tailZ(Om, X, Qf.x, Fv, T)); }
          for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) x3[i * 3 + c] = place(gp, i, c);
          lev.zg = tailZ(Om, X, x3, Fv, T); lev.zf = tailZ(Om, X, Qf.x, Fv, T);
          lev.done = true;
        }
        { // Build 141, the double tap's cut (spec 9.3). The whole plane in the glide's pose with the spin, and one step under gravity whose input holds a cut
          // through the middle (Tony's call 1A at build 138: the cut's plane cuts all that it crosses). After it the GPU's marks stand against the CPU step's bit for bit, and its places by the contact
          // check's rule. Then steps with no cut until the GPU's search ends: the same pieces as the CPU step's, in the same steps. Then a cut across a part that left: the GPU snaps nothing more
          const O4 = F.cpuStep.make(St), inp = { acc: [0, 0, -g], kick: null }, k0 = xs.findIndex((v) => Math.abs(v) < 5e-7); cutp.x0 = 0.5 * (xs[k0] + xs[k0 + 1]); cutp.x1 = 0.5 * (xs[xs.length - 3] + xs[xs.length - 2]);
          for (let i = 0; i < n; i++) { // the glide's pose with the spin, as at this check's start
            const b = [St.pos[i * 4], St.pos[i * 4 + 1], St.pos[i * 4 + 2]], rr = [Rm[0] * b[0] + Rm[1] * b[1] + Rm[2] * b[2], Rm[3] * b[0] + Rm[4] * b[1] + Rm[5] * b[2], Rm[6] * b[0] + Rm[7] * b[1] + Rm[8] * b[2]];
            const w = [spin[1] * rr[2] - spin[2] * rr[1], spin[2] * rr[0] - spin[0] * rr[2], spin[0] * rr[1] - spin[1] * rr[0]];
            for (let c = 0; c < 3; c++) { O4.x[i * 3 + c] = gl.c[c] + rr[c]; O4.v[i * 3 + c] = gl.v[c] + w[c]; } for (let c = 0; c < 4; c++) O4.q[i * 4 + c] = q[c];
          }
          setHistory(O4); upload(E, O4);
          { // build 147: the paper's picture (spec 4.1; render/draw.wgsl's paperOf, by its compute twin) on the whole plane, before the cut: every square shows its paper
            cutp.pw = -1; cutp.holes = -1; cutp.bands = -1; cutp.pdiff = -1; cutp.nd = 0; cutp.cd = 0; cutp.ctol = 0;
            dev.queue.writeBuffer(E.buf.pap, 0, new Float32Array(E.papBytes / 4)); // no flap, as the CPU step's state (upload leaves the flaps as they are)
            const pw = paperRule(St, await paperTwin(G, E), new Uint32Array(E.m), new Float32Array(await grab('pos', 0, n * 32)), new Float32Array(E.papBytes / 4)); cutp.pw = pw.diff === 0 ? pw.shown : -1; cutp.nd = pw.nd; cutp.cd = pw.cd; cutp.ctol = pw.tol;
          }
          for (let k = 0; k < nS; k++) { const a = St.pos[St.lnk[k * 4] * 4] - Math.fround(cutp.x0), b = St.pos[St.lnk[k * 4 + 1] * 4] - Math.fround(cutp.x0); if (a * b < 0) cutp.want++; } // the sticks that cross the plane
          const stepGPU = async (t, xc, lv) => { // one step on the GPU, with a cut at xc or none, and (build 150) with the leave of lv or none: its places, its marks, its pieces and its path
            const P2 = E.slotF[t % L.slots]; inputs(t, P2); P2[6] = -g; if (xc !== null) { P2[38] = 1; P2[39] = xc; } if (lv !== undefined) P2[2] = lv + 1; F.engine.writeInputs(E, t, 1);
            const enc = dev.createCommandEncoder(), bp = dev.createBuffer({ size: n * 32, usage: U.MAP_READ | U.COPY_DST }), bm = dev.createBuffer({ size: E.m * 4, usage: U.MAP_READ | U.COPY_DST }), bq = dev.createBuffer({ size: E.pcsBytes, usage: U.MAP_READ | U.COPY_DST }), bc = dev.createBuffer({ size: F.engine.CTL, usage: U.MAP_READ | U.COPY_DST }), bs = dev.createBuffer({ size: L.sum * 4, usage: U.MAP_READ | U.COPY_DST });
            F.engine.recordSteps(E, enc, t, 1, null); enc.copyBufferToBuffer(E.buf.pos, 0, bp, 0, n * 32); enc.copyBufferToBuffer(E.buf.mrk, 0, bm, 0, E.m * 4); enc.copyBufferToBuffer(E.buf.pcs, 0, bq, 0, E.pcsBytes); enc.copyBufferToBuffer(E.buf.ctl, 0, bc, 0, F.engine.CTL); enc.copyBufferToBuffer(E.buf.sum, (t % L.sumSlots) * L.sum * 4, bs, 0, L.sum * 4); const bg = pfGbuf(E, enc); dev.queue.submit([enc.finish()]); // bg (build 188): each piece's lengths
            const o = { p: new Float32Array(await read(bp)), m: new Uint32Array(await read(bm)), q: new Uint32Array(await read(bq)), c: new Float32Array(await read(bc)), g: new Float32Array(await read(bg)), s: new Uint32Array(await read(bs)) }; P2[38] = 0; P2[39] = 0; P2[2] = 0; return o;
          };
          const g1 = await stepGPU(1, cutp.x0), s4 = saveO(O4); let tr = F.cpuStep.step(O4, Object.assign({ cut: cutp.x0 }, inp)); const pgp = pathOf(g1.c, g1.g);
          if (!samePath(pgp, tr)) { cutp.paths++; loadO(O4, s4); tr = F.cpuStep.step(O4, Object.assign({ cut: cutp.x0, path: pgp }, inp)); } // the GPU's own choices, as the other checks take them
          for (let k = 0; k < E.m; k++) { if (!sameMark(nS, k, g1.m[k], O4.brk[k])) cutp.mdiff++; if (k < nS && (g1.m[k] & 4)) cutp.cut++; }
          for (let i = 0; i < n; i++) { let d = 0; for (let c = 0; c < 3; c++) d = Math.max(d, Math.abs(place(g1.p, i, c) - O4.x[i * 3 + c])); cutp.worst = Math.max(cutp.worst, d); if (d >= NEAR) cutp.far++; }
          cutp.run = g1.q[H + 1] === 1 && O4.pc.run; let gq = g1.q, gm = g1.m, gp = g1.p;
          if (gq[H + 1] === 0) cutp.gEnd = 1; if (!O4.pc.run) cutp.cEnd = 1;
          for (let t = 2; t <= 24 && (cutp.gEnd < 0 || cutp.cEnd < 0); t++) { const gs = await stepGPU(t, null); F.cpuStep.step(O4, inp); gq = gs.q; gm = gs.m; gp = gs.p; if (cutp.gEnd < 0 && gq[H + 1] === 0) cutp.gEnd = t; if (cutp.cEnd < 0 && !O4.pc.run) cutp.cEnd = t; }
          { let same = true; for (let i = 0; i < n; i++) if (gq[i] !== O4.pc.lab[i]) same = false; cutp.same = same && gq[H] === O4.pc.main && gq[H + 6] === O4.pc.count; cutp.count = gq[H + 6]; cutp.main = gq[H]; for (let i = 0; i < n; i++) if (O4.pc.lab[i] === O4.pc.main) cutp.M += O4.m[i]; }
          { const pr = paperRule(St, await paperTwin(G, E), gm, gp, new Float32Array(await grab('pap', 0, E.papBytes))); cutp.holes = pr.holes; cutp.bands = pr.bands; let bent = 0; for (let s = 0; s < St.nQ; s++) { const K = F.cpuStep.paperKind(St, O4.brk, s); if (K >= 1 && K <= 8) bent++; } cutp.pdiff = pr.diff + Math.abs(pr.flaps + pr.folds - bent); /* build 230: a joint where the cut took most of the sticks holds no paper, so a square there hangs by what is left, as on the CPU step */ cutp.nd = Math.max(cutp.nd, pr.nd); cutp.cd = Math.max(cutp.cd, pr.cd); cutp.ctol = Math.max(cutp.ctol, pr.tol); cutp.ntol = pr.ntol; } // the paper's picture after the search, from the engine's buffers, against the rule on the CPU with the GPU's own marks, places and flaps. Build 148: each square that the cut crossed is a band, and it still shows: its two halves have not moved apart
          const gx = await stepGPU(25, cutp.x1); cutp.more = 0; for (let k = 0; k < nS; k++) if ((gx.m[k] & 4) && !(gm[k] & 4)) cutp.more++; // a cut across the part that left
          cutp.gen = gq[H + 7]; cutp.cgen = O4.pc.gen; cutp.sgen = gx.s[24]; // build 142: the pieces' generation after the search, on the GPU and the CPU step, and in the next step's summary
          { // build 143 (Tony's call A at build 142): a second cut, across the left wing of the half that flies on, from the CPU step's state after the first cut's search, which the GPU takes again.
            // The plane must stay on that half, as the heaviest of the pieces that this cut made from the plane, though the half that left at the first cut weighs more than each of them
            const half = new Uint8Array(n); for (let i = 0; i < n; i++) half[i] = O4.pc.lab[i] === O4.pc.main ? 1 : 0;
            upload(E, O4); cutp.x2 = between(-0.3); await stepGPU(30, cutp.x2); F.cpuStep.step(O4, Object.assign({ cut: cutp.x2 }, inp)); let g2 = null;
            for (let t = 31; t <= 54; t++) { g2 = await stepGPU(t, null); F.cpuStep.step(O4, inp); if (cutp.end2 < 0 && g2.q[H + 1] === 0) cutp.end2 = t; if (cutp.cend2 < 0 && !O4.pc.run) cutp.cend2 = t; if (cutp.end2 > 0 && cutp.cend2 > 0) break; }
            let same = true; for (let i = 0; i < n; i++) if (g2.q[i] !== O4.pc.lab[i]) same = false; cutp.same2 = same && g2.q[H] === O4.pc.main && g2.q[H + 6] === O4.pc.count; cutp.count2 = g2.q[H + 6]; cutp.gen2 = g2.q[H + 7];
            const ms = new Float64Array(n); for (let i = 0; i < n; i++) ms[O4.pc.lab[i]] += O4.m[i]; let left = true; for (let i = 0; i < n; i++) if (O4.pc.lab[i] === O4.pc.main && !half[i]) left = false;
            cutp.M2 = ms[O4.pc.main]; cutp.top2 = Math.max(...ms); cutp.left2 = left;
          }
          { // build 148, the paper's flaps (spec 5.4; particle/frame.wgsl's papS, and the band's peel in its marks). From the CPU step's state after the second cut's search, each piece that left moves 6 mm
            // away from the plane along the span, at 0.3 m/s. So each square that a cut crossed is a band stretched past its peel. In the next step the weaker glue line of each lets go, on the GPU as
            // on the CPU step, and each is a flap. Seven squares of the plane take the other kinds by hand (below). After 11 more steps under gravity (the flaps have the air of their own motion), one step of the GPU's flaps stands against the CPU's
            // paper() from the GPU's own state: the flaps a step before, and the step's places, turns, marks and pieces. And the picture stands against the CPU's corners
            const lab = O4.pc.lab, mainP = O4.pc.main, adds = [];
            for (let s = 0; s < St.nQ && adds.length < 9; s++) { // nine whole squares of the plane's upper skin, for the kinds that no cut makes: a fold at each corner, two flaps peeled off whole sticks (they lie on them), one flap on a stick with no glue left at either end (no frame, so no stop), and (build 149) two squares with every edge peeled, which fly
              if (St.sq[s * 8 + 7] === F.frame.NONE || O4.brk[nS + s] !== 0 || !(St.side[s * 3 + 2] > 0.9)) continue;
              if ([0, 1, 2, 3].some((e) => lab[St.sq[s * 8 + e]] !== mainP || (O4.brk[St.sq[s * 8 + 4 + e]] & 39) !== 0)) continue;
              adds.push(s);
            }
            if (adds.length === 9) { adds.slice(0, 4).forEach((s, q) => { O4.brk[nS + s] |= (1 << ((q + 3) & 3)) | (1 << q); }); O4.brk[nS + adds[4]] |= 14; O4.brk[nS + adds[5]] |= 11; O4.brk[nS + adds[6]] |= 14; O4.brk[St.sq[adds[6] * 8 + 4]] |= 3; O4.brk[nS + adds[7]] |= 15; O4.brk[nS + adds[8]] |= 15; flp.added = 9; }
            const m0 = O4.brk.slice(); flp.bands = 0; for (let s = 0; s < St.nQ; s++) if (F.cpuStep.paperKind(St, O4.brk, s) === 0) { const a = [0, 1, 2, 3].map((e) => { const k = St.sq[s * 8 + 4 + e]; return k !== F.frame.NONE && ((O4.brk[nS + s] >> e) & 1) === 0 && (O4.brk[k] & 36) === 0; }); if ((a[0] && a[2] && !a[1] && !a[3]) || (a[1] && a[3] && !a[0] && !a[2])) flp.bands++; }
            for (let i = 0; i < n; i++) if (lab[i] !== mainP) { const sg = St.pos[i * 4] > cutp.x0 ? 1 : -1; O4.x[i * 3] += sg * 0.006; O4.v[i * 3] += sg * 0.3; }
            setHistory(O4); O4.pap.fill(0); upload(E, O4); dev.queue.writeBuffer(E.buf.pap, 0, new Float32Array(E.papBytes / 4));
            let g3 = await stepGPU(60, null); F.cpuStep.step(O4, inp);
            for (let k = 0; k < E.m; k++) { if (!sameMark(nS, k, g3.m[k], O4.brk[k])) flp.md++; if (k >= nS && g3.m[k] !== m0[k]) flp.peeled++; }
            flp.count = new Float32Array(g3.s.buffer)[16]; flp.ccount = F.cpuStep.pieceCountsOf(O4)[1]; // the summary's count of peeled edges after that step: the 17 edges peeled by hand, and no band's edge (so a band's edge starts no search)
            for (let t = 61; t <= 70; t++) { g3 = await stepGPU(t, null); F.cpuStep.step(O4, inp); }
            const a0 = new Float32Array(await grab('pap', 0, E.papBytes)), q0 = new Uint32Array(await grab('pcs', 0, n * 4));
            if (flp.added === 9) { const k = nS + adds[6]; O4.brk[k] |= 1; dev.queue.writeBuffer(E.buf.mrk, k * 4, new Uint32Array([g3.m[k] | 1])); } // build 149: the flap on the stick with no glue loses its last glue line, on the GPU and on the CPU step. In the next step it starts as a loose square from its sheet
            g3 = await stepGPU(71, null); F.cpuStep.step(O4, inp);
            const a1 = new Float32Array(await grab('pap', 0, E.papBytes)), go = new Float32Array(await grab('old', 0, n * 48 + 16)), gt = new Float32Array(await grab('trn', 0, n * 32));
            const Ox = { St: St, x: new Float64Array(n * 3), xm: new Float64Array(n * 3), q: new Float64Array(n * 4), brk: g3.m, pc: { lab: q0 }, pap: Float64Array.from(a0), cnt: O.cnt };
            for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) { Ox.x[i * 3 + c] = g3.p[i * 8 + c] + g3.p[i * 8 + 4 + c]; Ox.xm[i * 3 + c] = go[i * 12 + c] + go[i * 12 + 4 + c]; } for (let c = 0; c < 4; c++) Ox.q[i * 4 + c] = gt[i * 8 + c]; }
            F.cpuStep.paper(Ox, go[n * 12], inp.acc, null);
            for (let s = 0; s < St.nQ; s++) {
              const o = s * F.cpuStep.PP, K = Ox.pap[o + 3]; if (a1[o + 3] !== K) { flp.kd++; continue; }
              if (K === 9 || K === 10) { // build 149, a loose square: its middle from its first corner's joint (now and a slot before) and its frame, then its velocity, and its spin
                flp.loose++; if (a0[o + 3] >= 1 && a0[o + 3] <= 4) { flp.fromFlap++; flp.swing = Math.hypot(a1[o + 16], a1[o + 17], a1[o + 18]); } for (const r of [0, 8, 12, 20]) for (let t = 0; t < 3; t++) flp.ld = Math.max(flp.ld, Math.abs(a1[o + r + t] - Ox.pap[o + r + t]));
                for (let t = 0; t < 3; t++) { flp.lv = Math.max(flp.lv, Math.abs(a1[o + 4 + t] - Ox.pap[o + 4 + t])); flp.lw = Math.max(flp.lw, Math.abs(a1[o + 16 + t] - Ox.pap[o + 16 + t])); flp.far = Math.max(flp.far, Math.abs(a1[o + t])); }
                for (let t = 0; t < 24; t++) if (!isFinite(a1[o + t])) flp.bad++; flp.spin = Math.max(flp.spin, Math.hypot(a1[o + 16], a1[o + 17], a1[o + 18])); continue;
              }
              if (K < 1 || K > 8) continue; if (K < 5) flp.flaps++; else flp.folds++;
              for (let t = 0; t < 3; t++) { flp.dd = Math.max(flp.dd, Math.abs(a1[o + t] - Ox.pap[o + t])); flp.dv = Math.max(flp.dv, Math.abs(a1[o + 4 + t] - Ox.pap[o + 4 + t])); if (!isFinite(a1[o + t]) || !isFinite(a1[o + 4 + t])) flp.bad++; }
              flp.da = Math.max(flp.da, Math.abs(a1[o + 7] - Ox.pap[o + 7]), Math.abs(a1[o + 11] - Ox.pap[o + 11]));
              const th = Math.abs(Math.atan2(a1[o + 11], a1[o + 7])); flp.top = Math.max(flp.top, th); if (th > 0.02) flp.moved++;
              if (Math.max(Math.abs(a1[o] - O4.pap[o]), Math.abs(a1[o + 1] - O4.pap[o + 1]), Math.abs(a1[o + 2] - O4.pap[o + 2])) > 0.05) flp.path++; // against the CPU step's own path, 12 steps on: reported
            }
            { // a snapshot's way back keeps the flaps: the state as it stands, 3 steps on, then the same 3 steps again from the state's copy
              const sz = F.engine.stateSize(E), sb = dev.createBuffer({ size: sz, usage: U.MAP_READ | U.COPY_DST }), e5 = dev.createCommandEncoder(); F.engine.copyState(E, e5, sb, 0); dev.queue.submit([e5.finish()]); const bytes = await read(sb);
              for (let t = 72; t <= 74; t++) await stepGPU(t, null); const f1 = new Uint32Array(await grab('pap', 0, E.papBytes));
              F.engine.restoreState(E, bytes, 0); for (let t = 72; t <= 74; t++) await stepGPU(t, null); const f2 = new Uint32Array(await grab('pap', 0, E.papBytes));
              flp.back = 0; for (let i = 0; i < f1.length; i++) if (f1[i] !== f2[i]) flp.back++; let ch = 0; const u1 = new Uint32Array(a1.buffer); for (let i = 0; i < f1.length; i++) if (f1[i] !== u1[i]) ch++; flp.went = ch;
              F.engine.restoreState(E, bytes, 0); // the state of step 71 again, for the picture below
            }
            const pf = paperRule(St, await paperTwin(G, E), g3.m, g3.p, a1); flp.pdiff = pf.diff; flp.cd = pf.cd; flp.ctol = pf.tol; flp.nd = pf.nd; flp.ntol = pf.ntol; flp.shown = pf.shown; flp.pflaps = pf.flaps; flp.pfolds = pf.folds; flp.ploose = pf.loose;
            { // build 150, the leave off the screen (spec 5.4; render/draw.wgsl's visS and visR; particle/frame.wgsl's papS). The renderer's own kernels on this engine, with three views of the
              // 3 loose squares. The first frame starts each square's time (stamp 100). A narrow view at one of them (stamp 101): that one shows, the others do not, as the CPU's rule
              // says from the same corners. The same view a grace later: the two others did not show for the grace, and the draw's answer names the first. A frame at an older step
              // starts the times again. Then the step takes the leave: the square's kind is 11 on the GPU as on the CPU step, the others fly on, and the picture shows it no more
              const CS = F.cpuStep, PP = CS.PP, GR = F.LEAVE.grace, R2 = await F.render.ready(F.render.create(G.gpu, E)), cd = new Float32Array(F.render.CAMF), V = new Float32Array(16), Pm = new Float32Array(16), vp = new Float32Array(16), cc = new Float64Array(12);
              const X = new Float64Array(n * 3), loose = []; for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) X[i * 3 + c] = g3.p[i * 8 + c] + g3.p[i * 8 + 4 + c];
              for (let s = 0; s < St.nQ; s++) if (a1[s * PP + 3] === 9 || a1[s * PP + 3] === 10) loose.push(s);
              const mid = (s) => { CS.paperCorners(St, Float64Array.from(a1), s, X, X, 1, cc); return [0, 1, 2].map((t) => 0.25 * (cc[t] + cc[3 + t] + cc[6 + t] + cc[9 + t])); };
              const view = (e) => { F.nav.lookAt(V, e); F.nav.perspective(Pm, e, 0.05, 200); F.nav.mul(vp, Pm, V); cd.fill(0); cd.set(vp, 0); cd[16] = 1; cd[31] = St.nS; dev.queue.writeBuffer(R2.cam, 0, cd); };
              const inV = (s) => { // the CPU's rule, with the view's numbers as the GPU holds them (f32): a corner or the middle in the view's volume. margin: how near one of them lies to the volume's side (0: on it)
                CS.paperCorners(St, Float64Array.from(a1), s, X, X, 1, cc); let any = false, margin = Infinity; const pts = [0, 1, 2, 3].map((e) => [cc[e * 3], cc[e * 3 + 1], cc[e * 3 + 2]]); pts.push([0, 1, 2].map((t) => 0.25 * (cc[t] + cc[3 + t] + cc[6 + t] + cc[9 + t])));
                for (const q of pts) { const c = [0, 1, 2, 3].map((r) => vp[r] * q[0] + vp[4 + r] * q[1] + vp[8 + r] * q[2] + vp[12 + r]), w = c[3], ins = w > 0 && Math.abs(c[0]) <= w && Math.abs(c[1]) <= w && c[2] >= 0 && c[2] <= w; if (ins) any = true; if (w > 0) margin = Math.min(margin, Math.abs(Math.abs(c[0]) / w - 1), Math.abs(Math.abs(c[1]) / w - 1)); }
                return { any: any, margin: margin };
              };
              const pass = async (stamp) => { const enc = dev.createCommandEncoder(), bv = dev.createBuffer({ size: St.nQ * 8, usage: U.MAP_READ | U.COPY_DST }), bo = dev.createBuffer({ size: 16, usage: U.MAP_READ | U.COPY_DST }); F.render.shows(R2, enc, stamp); enc.copyBufferToBuffer(R2.vis, 0, bv, 0, St.nQ * 8); enc.copyBufferToBuffer(R2.vout, 0, bo, 0, 16); dev.queue.submit([enc.finish()]); return { v: new Uint32Array(await read(bv)), o: new Uint32Array(await read(bo)) }; };
              const sh = flp.sh = { loose: loose.length, first: false, seen: 0, want: 0, diff: 0, margin: Infinity, others: 0, off: -1, cand: -1, wantCand: -1, back: false, K: -1, cK: -1, rows: 0, kd: 0, ld: 0, stay: -1, hole: false, pl: -1, after: '', ok: false };
              if (loose.length === 3) {
                const A = loose[0], mA = mid(A), wide = [mA[0] - 0.4, mA[1] - 3, mA[2] + 1, mA[0], mA[1], mA[2], 0.9, 0.45], narrow = [mA[0] - 0.05, mA[1] - 0.6, mA[2] + 0.2, mA[0], mA[1], mA[2], 0.12, 0.45];
                view(wide); const p1 = await pass(100); sh.first = loose.every((s) => p1.v[2 * s] === 100 && p1.v[2 * s + 1] === 100) && p1.o[0] === 0 && p1.o[1] === 3 && p1.o[2] === 0 && p1.o[3] === 100;
                view(narrow); const p2 = await pass(101), want = loose.map((s) => inV(s)); // which of the three show in the narrow view
                for (let k = 0; k < 3; k++) { const s = loose[k], seen = p2.v[2 * s + 1] === 101; sh.margin = Math.min(sh.margin, want[k].margin); if (seen) sh.seen++; if (want[k].any) sh.want++; if (seen !== want[k].any || p2.v[2 * s] !== 101) sh.diff++; }
                for (let s = 0; s < St.nQ; s++) if (loose.indexOf(s) < 0 && (p2.v[2 * s] !== 0 || p2.v[2 * s + 1] !== 0)) sh.others++; // a square that is not loose has no time
                const pb = await pass(100 + GR - 1), p3 = await pass(100 + GR), hid = loose.filter((s, k) => !want[k].any); sh.off = p3.o[2]; sh.cand = p3.o[0] - 1; sh.wantCand = hid.length ? Math.min(...hid) : -1; // a step short of the grace: none yet
                const okOff = pb.o[0] === 0 && pb.o[2] === 0 && p3.o[1] === 3 && p3.o[2] === hid.length && sh.cand === sh.wantCand && p3.o[3] === 100 + GR;
                const p4 = await pass(50); sh.back = loose.every((s) => p4.v[2 * s] === 50 && p4.v[2 * s + 1] === 50) && p4.o[0] === 0 && p4.o[2] === 0; // the flight at an older step: each time starts again
                if (sh.cand >= 0) { // the leave, as the step's input: the GPU's step against the CPU step's paper() from the GPU's own state
                  const sL = sh.cand, q1 = new Uint32Array(await grab('pcs', 0, n * 4)), gL = await stepGPU(72, null, n + sL), aL = new Float32Array(await grab('pap', 0, E.papBytes)), goL = new Float32Array(await grab('old', 0, n * 48 + 16)), gtL = new Float32Array(await grab('trn', 0, n * 32));
                  const OL = { St: St, x: new Float64Array(n * 3), xm: new Float64Array(n * 3), q: new Float64Array(n * 4), brk: gL.m, pc: { lab: q1 }, pap: Float64Array.from(a1), cnt: O.cnt };
                  for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) { OL.x[i * 3 + c] = gL.p[i * 8 + c] + gL.p[i * 8 + 4 + c]; OL.xm[i * 3 + c] = goL[i * 12 + c] + goL[i * 12 + 4 + c]; } for (let c = 0; c < 4; c++) OL.q[i * 4 + c] = gtL[i * 8 + c]; }
                  CS.paper(OL, goL[n * 12], inp.acc, null, n + sL);
                  sh.K = aL[sL * PP + 3]; sh.cK = OL.pap[sL * PP + 3]; for (let t = 0; t < PP; t++) if (t !== 3 && aL[sL * PP + t] !== 0) sh.rows++; // only its kind stays
                  for (let s = 0; s < St.nQ; s++) { const o = s * PP; if (aL[o + 3] !== OL.pap[o + 3]) { sh.kd++; continue; } if (aL[o + 3] === 9) for (const r of [0, 8, 12, 20]) for (let t = 0; t < 3; t++) sh.ld = Math.max(sh.ld, Math.abs(aL[o + r + t] - OL.pap[o + r + t])); }
                  const gM = await stepGPU(73, null), aM = new Float32Array(await grab('pap', 0, E.papBytes)); sh.stay = aM[sL * PP + 3]; // a step more, with no input: it stays out
                  const pl = paperRule(St, await paperTwin(G, E), gM.m, gM.p, aM); sh.hole = pl.diff === 0 && pl.holes === 1; sh.pl = pl.loose;
                  view(wide); const p5 = await pass(300); sh.after = p5.o[1] + ' loose, the square that left has the times ' + p5.v[2 * sL] + ' and ' + p5.v[2 * sL + 1];
                  sh.ok = sh.first && sh.diff === 0 && sh.others === 0 && sh.margin > 1e-3 && sh.seen >= 1 && sh.seen < 3 && okOff && sh.back && sh.K === 11 && sh.cK === 11 && sh.rows === 0 && sh.kd === 0 && sh.ld < 1e-4 && sh.stay === 11 && sh.hole && sh.pl === 2 && p5.o[1] === 2 && p5.v[2 * sL] === 0 && p5.v[2 * sL + 1] === 0;
                }
              }
              F.render.destroy(R2);
            }
            flp.done = true;
          }
          cutp.done = true;
        }
      }
    } finally { freed(G, E); }
    const fine = (o) => o.df < 1e-3 * o.fm && o.dc < 1e-3 * o.cm && o.dR < 1e-5 && o.dv < 1e-5 && o.dw < 1e-4 && o.db < 1e-4; // the air check's own tolerances, and the design's origin's velocity
    const found = r.lab && r.cpu && r.main === pc.main && r.count === pc.count && pc.count >= 3 && r.steps === want && r.dm < 1e-5, ownOk = own.done && own.far <= Math.max(1, Math.floor(FEW * n)) && own.dv < 1e-3 && own.dl < 1e-2, // a piece's velocity within 1 mm/s and its angular momentum within 1% (the old step: 0.2 m/s)
      sumOk = r.sumM < 1e-5 && r.sumC < 1e-3 && r.sumV < 1e-4 && r.moved > 5e-3; // the summary reads only the high part of a place: 0.24 mm at 3000 m
    const cutOk = cutp.done && cutp.cut > 0 && cutp.cut === cutp.want && cutp.mdiff === 0 && cutp.far <= Math.max(1, Math.floor(FEW * n)) && cutp.run && cutp.gEnd > 0 && cutp.gEnd === cutp.cEnd && cutp.same && cutp.count >= 2 && cutp.more === 0 && cutp.gen === 1 && cutp.cgen === 1 && cutp.sgen === 1 && cutp.end2 > 0 && cutp.end2 === cutp.cend2 && cutp.same2 && cutp.left2 && cutp.top2 > cutp.M2 && cutp.gen2 === 2 && cutp.pw === St.nQ && cutp.holes === 0 && cutp.bands > 0 && cutp.pdiff === 0 && cutp.nd <= cutp.ntol && cutp.cd <= cutp.ctol; // (build 230: the squares at a joint that the cut broke through hang as flaps and folds, so the picture's bound is theirs) the cut snaps the sticks that cross its plane, as the CPU step, and the search finds the same pieces in the same steps
    const flpOk = flp.done && flp.md === 0 && flp.added === 9 && flp.peeled > 0 && flp.peeled === flp.bands && flp.count >= 25 && flp.count === flp.ccount && flp.loose === 3 && flp.ploose === 3 && flp.fromFlap === 1 && flp.swing > 0.05 && flp.ld < 1e-4 && flp.lv < 1e-2 && flp.lw < 1e-1 && flp.far > 0.01 && flp.flaps >= flp.peeled + 2 && flp.folds >= 4 && flp.kd === 0 && flp.bad === 0 && flp.dd < 1e-4 && flp.da < 1e-4 && flp.dv < 1e-2 && flp.moved > 0 && flp.pdiff === 0 && flp.pflaps === flp.flaps && flp.pfolds === flp.folds && flp.cd <= flp.ctol && flp.nd <= flp.ntol && flp.back === 0 && flp.went > 0 && !!flp.sh && flp.sh.ok; // build 150: and the draw says what shows as the CPU's rule does, and the step takes the leave as the CPU step does. Build 148: each stretched band lets one edge go as on the CPU step and is a flap, one step of the GPU's flaps stands on the CPU's, and so does the picture
    const levOk = lev.done && lev.far <= Math.max(1, Math.floor(FEW * n)) && lev.fresh.length === 6 && lev.fresh.every((a) => a === 1) && Math.abs(lev.zg - lev.zf) <= 0.002 * lev.z1; // the correction takes its whole length, and the GPU's bend stands within 0.2% of the swing (its size after the first step: z1) of the CPU step's. Build 209: against the swing, not against the bend at that step: the new plane's bend passes through 0 there
    const lvpOk = lvp.done && lvp.far <= Math.max(1, Math.floor(FEW * n)) && lvp.gdiff === 0 && lvp.mdiff === 0 && lvp.kdiff === 0 && lvp.gone === lvp.joints && lvp.joints > 0 && lvp.marked === lvp.want && lvp.k11 === lvp.sq && lvp.gen.every((v) => v.split(':')[0] === v.split(':')[1]) && lvp.vPart < 0.05 && !!lvp.pic && lvp.pic.diff === 0 && lvp.pic.left === lvp.sq && lvp.moveG < 1e-3 && lvp.vG < 0.01 && Math.abs(lvp.dz - lvp.dzC) < 1e-4 && lvp.dz < -0.01 && lvp.bad === 0;
    const jn = lvp.jn || null, jnOk = !!jn && jn.joined.length >= 3 && jn.none === 0 && jn.kinds.indexOf('x') < 0 && jn.kinds.indexOf('J') >= 0 && jn.kinds.indexOf('s') >= 0 && jn.kinds.indexOf('P') >= 0 && jn.joined.every((v, i) => v === (jn.cj[i] === 1 ? 1 : 0)) && jn.far <= Math.max(1, Math.floor(FEW * n)) && jn.gdiff === 0 && jn.mdiff === 0 && jn.kdiff === 0 && jn.ldiff === 0 && jn.bad === 0 && jn.gen.every((v) => v.split(':')[0] === v.split(':')[1]); // builds 154 and 155: the join, one part a slot
    const growOk = grow.done && grow.bad === 0 && grow.far <= Math.max(1, Math.floor(FEW * n));
    const lattOk = latt.done && latt.groups >= 3 && latt.m > 0 && !!latt.run && !!latt.run6 && fine(latt.run6) && latt.ds < 1e-4 * latt.sm && latt.dR < 1e-5 && latt.dv < 1e-5 && latt.dw < 1e-4 && latt.back && latt.lift > latt.plates; // build 145 (build 146: and the flow between the bodies; build 240: made by the GPU itself)
    const ok = found && sumOk && r.done && runs.length >= 4 && runs.every(fine) && r.order && r.head && r.K === r.off && r.off > 0 && r.home && r.back && r.same && ownOk && levOk && lvpOk && jnOk && cutOk && growOk && lattOk && flpOk;
    const lvpLine = 'a part\'s leave (build 152), with the parts 2 m below the plane: a leave names the part with the label ' + lvp.r + ' (' + lvp.joints + ' joints). 4 slots, each from the CPU step\'s state, the leave in the first: the GPU against the CPU step ends with the farthest joint ' + (lvp.worst * 1e6).toFixed(3) + ' um apart, at most ' + lvp.far + ' joints past ' + (NEAR * 1e6).toFixed(2) + ' um, ' + lvp.paths + ' paths another way; the gone joints differ in ' + lvp.gdiff + ' places, the marks in ' + lvp.mdiff + ', the paper\'s kinds in ' + lvp.kdiff + '; the generation on the GPU and the CPU step ' + lvp.gen.join(', ') + '. After the leave\'s slot ' + lvp.gone + ' joints are gone, ' + lvp.marked + ' sticks have the mark (those with a joint of the part: ' + lvp.want + '), ' + lvp.k11 + ' squares have kind 11 (those that the part holds by each glued edge: ' + lvp.sq + '), the part\'s fastest joint moves at ' + lvp.vPart.toExponential(1) + ' m/s, and the picture shows ' + (lvp.pic ? lvp.pic.shown + ' squares, with ' + lvp.pic.left + ' that left with the part and ' + lvp.pic.diff + ' that differ from the rule on the CPU' : 'nothing') + '. 12 steps on, on the GPU alone: the part\'s joints moved ' + (lvp.moveG * 1e6).toFixed(1) + ' um at the most (the CPU step: ' + (lvp.moveC * 1e6).toFixed(1) + ') and stand at ' + lvp.vG.toExponential(1) + ' m/s, the plane fell ' + (-lvp.dz * 1e3).toFixed(2) + ' mm (the CPU step: ' + (-lvp.dzC * 1e3).toFixed(2) + '), ' + lvp.bad + ' places not finite' + (lvpOk ? '' : ' (WRONG)')
      + ' | the join (builds 154 and 155): ' + (jn ? jn.joined.length + ' slots more, each from the CPU step\'s state and each with one part: ' + jn.parts.map((v, i) => jn.kinds[i] + ' ' + (v < St.nS ? 'stick ' + v : 'square ' + (v - St.nS))).join(', ') + ' (J a stick that brings a joint, s a stick between two joints of the plane, m a damaged stick of the plane that is mended (build 156), P a paper square' + (jn.peeled >= 0 ? ': square ' + jn.peeled + ' of the plane, its paper peeled for this slot' : '') + ', x not built); the gone joints that came in each slot: ' + jn.joined.join(', ') + ' (the CPU step: ' + jn.cj.map((v) => (v === 1 ? 1 : 0)).join(', ') + '), ' + jn.left + ' are still gone. The GPU against the CPU step: the farthest joint ' + (jn.worst * 1e6).toFixed(3) + ' um apart, at most ' + jn.far + ' joints past ' + (NEAR * 1e6).toFixed(2) + ' um, ' + jn.paths + ' paths another way; the gone joints differ in ' + jn.gdiff + ' places, the marks in ' + jn.mdiff + ', the pieces in ' + jn.ldiff + ', the paper\'s kinds in ' + jn.kdiff + '; the generation ' + jn.gen.join(', ') + ', ' + jn.bad + ' places not finite' : 'not run') + (jnOk ? '' : ' (WRONG)');
    const levLine = 'each body\'s own correction on the fixed blocks (build 227), with the parts 2 m below the plane and falling, ' + lev.pieces + ' pieces: it takes ' + lev.fresh.join(', ') + ' of its length in 3 slots under gravity, and the GPU against the CPU step ends with the farthest joint ' + (lev.worst * 1e6).toFixed(3) + ' um apart, at most ' + lev.far + ' joints past ' + (NEAR * 1e6).toFixed(2) + ' um, ' + lev.paths + ' paths another way | the wing\'s roll ' + lev.steps + ' steps on, with no force: ' + (lev.zg * 1e3).toFixed(4) + ' mm on the GPU alone, ' + (lev.zf * 1e3).toFixed(4) + ' mm on the CPU step (the swing ' + (lev.z1 * 1e3).toFixed(4) + ' mm after its first step)' + (levOk ? '' : ' (WRONG)');
    const growLine = 'a frame in hundreds of pieces: four of each five sticks snapped, ' + grow.pieces + ' pieces | 3 slots under gravity, the GPU against the CPU step: the farthest joint ' + (grow.worst * 1e6).toFixed(3) + ' um, at most ' + grow.far + ' joints past ' + (NEAR * 1e6).toFixed(2) + ' um, ' + grow.paths + ' paths another way, ' + grow.bad + ' places not finite' + (growOk ? '' : ' (WRONG)');
    const cutLine = 'the double tap\'s cut through the middle at x = ' + cutp.x0.toFixed(4) + ' m, in a step under gravity from the glide\'s pose with a spin: the GPU snapped ' + cutp.cut + ' sticks (those that cross the plane: ' + cutp.want + '), its marks as the CPU step\'s: ' + (cutp.mdiff === 0 ? 'bit for bit' : cutp.mdiff + ' words WRONG') + ', the places within ' + (cutp.worst * 1e6).toFixed(3) + ' um (at most ' + cutp.far + ' joints past ' + (NEAR * 1e6).toFixed(2) + ' um, ' + cutp.paths + ' paths another way) | the search ends in step ' + cutp.gEnd + ' (the CPU step: ' + cutp.cEnd + '): ' + cutp.count + ' pieces, each joint\'s piece the same: ' + (cutp.same ? 'yes' : 'NO') + ', the plane ' + (cutp.M * 1e3).toFixed(1) + ' g | a cut across the part that left (x = ' + cutp.x1.toFixed(4) + ' m): ' + cutp.more + ' sticks more | the pieces\' generation after the search: ' + cutp.gen + ' on the GPU, ' + cutp.cgen + ' on the CPU step, and ' + cutp.sgen + ' in the next summary | then a cut across the left wing of the half that flies on (x = ' + cutp.x2.toFixed(4) + ' m): the search ends in step ' + cutp.end2 + ' (the CPU step: ' + cutp.cend2 + '), ' + cutp.count2 + ' pieces, each joint\'s piece and the plane the same: ' + (cutp.same2 ? 'yes' : 'NO') + ', the plane ' + (cutp.M2 * 1e3).toFixed(1) + ' g on that half: ' + (cutp.left2 ? 'yes' : 'NO') + ' (the heaviest piece ' + (cutp.top2 * 1e3).toFixed(1) + ' g is the half that left), generation ' + cutp.gen2 + ' | the paper\'s picture: on the whole plane ' + cutp.pw + ' of ' + St.nQ + ' squares show their paper, and after the cut through the middle ' + cutp.holes + ' show none: the ' + cutp.bands + ' squares that the cut crossed hold by two edges that face each other, and they show until their halves move apart (' + cutp.pdiff + ' squares differ from the rule on the CPU, each corner within ' + (cutp.cd * 1e6).toFixed(1) + ' um of the CPU\'s, each outside within ' + cutp.nd.toExponential(1) + ')' + (cutOk ? '' : ' (WRONG)');
    const flpLine = 'the paper\'s flaps (build 148): with each piece that left 6 mm away along the span, ' + flp.peeled + ' of the ' + flp.bands + ' bands let their weaker edge go in one step, the marks as the CPU step\'s: ' + (flp.md === 0 ? 'bit for bit' : flp.md + ' words WRONG') + ', and the summary counts ' + flp.count + ' peeled edges (the CPU step: ' + flp.ccount + '; the 25 peeled by hand, those at a joint that broke through (build 230), and no band\'s) | 12 steps on, ' + flp.flaps + ' flaps and ' + flp.folds + ' folds (3 flaps and 4 folds set by hand on ' + flp.added + ' squares of the plane: a fold at each corner, two flaps peeled off whole sticks, one on a stick with no glue left, and two loose squares; the flap on the stick with no glue loses its last glue line before the last step): one step of the GPU\'s against the CPU\'s from the same state, each sheet\'s way within ' + flp.dd.toExponential(1) + ', its angle\'s cosine and sine within ' + flp.da.toExponential(1) + ', its point\'s velocity within ' + flp.dv.toExponential(1) + ' m/s, ' + flp.kd + ' kinds differ, ' + flp.bad + ' not finite | ' + flp.moved + ' of these sheets stand more than 0.02 rad from their glued place (the farthest ' + (flp.top * 180 / Math.PI).toFixed(1) + ' degrees), ' + flp.path + ' differ from the CPU step\'s own path | the ' + flp.loose + ' loose squares (build 149: 2 from their joints 11 steps before, ' + flp.fromFlap + ' from a flap\'s sheet in this step, with its swing of ' + flp.swing.toFixed(2) + ' rad/s as its spin), ' + (flp.far * 1e3).toFixed(0) + ' mm from their first corners\' joints at the most and turning at up to ' + flp.spin.toFixed(1) + ' rad/s: the same step, each middle and frame within ' + flp.ld.toExponential(1) + ', each velocity within ' + flp.lv.toExponential(1) + ' m/s, each spin within ' + flp.lw.toExponential(1) + ' rad/s | a snapshot\'s way back, 3 steps on: the same flaps ' + (flp.back === 0 ? 'bit for bit' : 'WRONG in ' + flp.back + ' words') + ' (' + flp.went + ' words moved in those steps) | the picture: ' + flp.shown + ' squares show, ' + flp.pflaps + ' flaps and ' + flp.pfolds + ' folds with loose corners, ' + flp.ploose + ' loose squares, ' + flp.pdiff + ' differ from the rule on the CPU, each corner within ' + (flp.cd * 1e6).toFixed(1) + ' um of the CPU\'s (' + (flp.ctol * 1e6).toFixed(1) + ' um may: the picture reads each place\'s high part, and adds a loose corner\'s way to it), each outside within ' + flp.nd.toExponential(1) + ' (' + flp.ntol.toExponential(1) + ' may)' + (flp.sh ? ' | the leave off the screen (build 150): the draw says what shows for the ' + flp.sh.loose + ' loose squares. A first frame starts each one\'s time: ' + yn(flp.sh.first) + '. In a narrow view ' + flp.sh.seen + ' of them show, as the CPU\'s rule says from the same corners (' + flp.sh.want + ', ' + flp.sh.diff + ' differ, the nearest corner ' + flp.sh.margin.toExponential(1) + ' from the view\'s side), and ' + flp.sh.others + ' other squares have a time. A step short of the grace of ' + F.LEAVE.grace + ' steps none may leave, and at the grace ' + flp.sh.off + ' may: the answer names square ' + flp.sh.cand + ' (the CPU\'s rule: ' + flp.sh.wantCand + '). A frame at an older step starts the times again: ' + yn(flp.sh.back) + '. The step takes the leave: the square\'s kind is ' + flp.sh.K + ' (the CPU step: ' + flp.sh.cK + '; 11: it left), ' + flp.sh.rows + ' of its other numbers stay, ' + flp.sh.kd + ' kinds differ, the squares that fly on stand within ' + flp.sh.ld.toExponential(1) + ' of the CPU step\'s, a step more its kind is ' + flp.sh.stay + ', the picture has one hole more: ' + yn(flp.sh.hole) + ', and the draw then counts ' + flp.sh.after + (flp.sh.ok ? '' : ' (WRONG)') : '') + (flpOk ? '' : ' (WRONG)');
    const ownLine = 'each piece as its own body: 3 slots under gravity from the CPU step\'s state, the GPU against the CPU step: the farthest joint ' + (own.worst * 1e6).toFixed(3) + ' um, at most ' + own.far + ' joints past ' + (NEAR * 1e6).toFixed(2) + ' um (' + Math.max(1, Math.floor(FEW * n)) + ' may), ' + own.paths + ' paths another way | with no force on it, after ' + own.steps + ' steps at 2 rad/s on the GPU alone, each piece keeps its middle\'s velocity within ' + own.dv.toExponential(1) + ' m/s and its angular momentum within ' + (own.dl * 100).toFixed(3) + '%' + (ownOk ? '' : ' (WRONG)');
    const runLine = (o, name) => name + ': the body frame within ' + o.dR.toExponential(1) + ', its velocity within ' + o.dv.toExponential(1) + ' m/s, its spin within ' + o.dw.toExponential(1) + ' rad/s, the design\'s origin\'s velocity within ' + o.db.toExponential(1) + ' m/s, each joint\'s force within ' + (o.df * 1e6).toFixed(3) + ' uN (the largest ' + (o.fm * 1e3).toFixed(3) + ' mN, so ' + (o.df / Math.max(o.fm, 1e-30)).toExponential(1) + ' of it), each damping block within ' + (o.dc / Math.max(o.cm, 1e-30)).toExponential(1) + ' of the largest' + (fine(o) ? '' : ' (WRONG)');
    const lattLine = 'each body on its own lattice (builds 145 and 240): the GPU gives these pieces their own by itself: ' + latt.m + ' panels join on their parts, ' + latt.groups + ' bodies in all, and after ' + latt.tot + ' runs nothing waits | the solved form within ' + (latt.ds / Math.max(latt.sm, 1e-30)).toExponential(1) + ' of a new exact one | ' + (latt.run6 ? runLine(latt.run6, 'five runs more (build 146: the flow between the bodies, one round a run)') : 'no run after it') + ' | each of the ' + (latt.groups - 1) + ' other bodies\' own frames (airM): the turn within ' + latt.dR.toExponential(1) + ', the velocity within ' + latt.dv.toExponential(1) + ' m/s, the spin within ' + latt.dw.toExponential(1) + ' rad/s | the parts\' joints\' upward force ' + (latt.plates * 1e3).toFixed(3) + ' mN as flat plates, ' + (latt.lift * 1e3).toFixed(3) + ' mN on their own lattices, ' + (latt.lift6 * 1e3).toFixed(3) + ' mN with the flow between the bodies | the air\'s chain with these bodies ' + (latt.t ? latt.t.chain.toFixed(2) + ' ms a run, and ' + latt.t.again.toFixed(2) + ' ms when timed again after its kernels (each alone: ' + latt.t.each.join(', ') + (latt.t.ts ? ', GPU timestamps)' : ', the wall clock: no timestamps)') : 'not timed') + ' | a snapshot\'s way back into the middle of the leaves: the same forces ' + (latt.back ? 'bit for bit' : 'WRONG') + (lattOk ? '' : ' (WRONG)');
    det.push('the pieces: ' + cut + ' sticks snapped across two chordwise planes (x = ' + xL.toFixed(4) + ' and ' + xR.toFixed(4) + ' m) at the glide\'s start with a spin | the GPU\'s search ends in ' + r.steps + ' steps (the CPU step\'s own search: ' + want + ' steps, and the same pieces as a search by joined sets: ' + (r.cpu ? 'yes' : 'NO') + '): ' + r.count + ' pieces (the CPU: ' + pc.count + '), the plane joint ' + r.main + '\'s piece (the CPU: ' + pc.main + '), each joint\'s piece the same: ' + (r.lab ? 'yes' : 'NO') + ', each piece\'s mass within ' + r.dm.toExponential(1) + (found ? '' : ' (WRONG)') +
      ' | the summary after the search: the plane\'s mass within ' + r.sumM.toExponential(1) + ' (' + ((r.M || 0) * 1e3).toFixed(2) + ' g of ' + ((r.Mw || 0) * 1e3).toFixed(2) + ' g), its balance point within ' + (r.sumC * 1e3).toFixed(3) + ' mm (' + (r.moved * 1e3).toFixed(1) + ' mm from the whole frame\'s), its velocity within ' + r.sumV.toExponential(1) + ' m/s' + (sumOk ? '' : ' (WRONG)') +
      ' | the air\'s chain against the CPU\'s: ' + r.off + ' panels have a joint that is not the plane\'s (the parts\' panels and the cut ranks\'), and ' + r.K + ' panels leave the plane\'s block of the solved form, four a run, in the CPU\'s order and with its lists: ' + (r.order && r.head ? 'yes' : 'NO') + ' | ' + runs.map((u, i) => runLine(u, 'run ' + (i + 1) + ' of those looked at')).join(' | ') +
      ' | home: one piece again, and the design\'s own solved form: ' + (r.home ? 'yes' : 'NO') + ' | a snapshot\'s way back: the same pieces and lattices ' + (r.back ? 'bit for bit' : 'WRONG') + ', and the next run\'s forces ' + (r.same ? 'as the CPU\'s' : 'WRONG') + ' | ' + lattLine + ' | ' + ownLine + ' (' + own.rows.join(' | ') + ') | ' + levLine + ' | ' + lvpLine + ' | ' + growLine + ' | ' + cutLine + ' | ' + flpLine);
    const worst = runs.reduce((a, u) => (u.df / u.fm > a.df / a.fm ? u : a), { df: 0, fm: 1, dR: 0 });
    return { ok: ok, line: 'the pieces: ' + cut + ' sticks snapped across two chordwise planes | the GPU\'s search: ' + r.count + ' pieces in ' + r.steps + ' steps, the plane ' + ((r.M || 0) * 1e3).toFixed(1) + ' g of ' + ((r.Mw || 0) * 1e3).toFixed(1) + ' g, as the CPU\'s' + (found ? '' : ' (WRONG)') + ' | the summary holds the plane\'s own mass and balance point (' + (r.moved * 1e3).toFixed(1) + ' mm from the whole frame\'s)' + (sumOk ? '' : ' (WRONG)') + ' | ' + r.K + ' panels leave the plane\'s lattice and ' + latt.m + ' of them join their own parts\', in ' + latt.tot + ' runs: each joint\'s force within ' + (worst.df * 1e6).toFixed(3) + ' uN of the CPU\'s (' + (worst.df / Math.max(worst.fm, 1e-30)).toExponential(1) + ' of the largest), the plane\'s body frame within ' + worst.dR.toExponential(1) + ' | home: ' + (r.home ? 'one piece' : 'WRONG') + ' | a snapshot\'s way back: ' + (r.back && r.same ? 'the same pieces and forces' : 'WRONG') + ' | ' + ownLine + ' | ' + levLine + ' | ' + lvpLine + ' | ' + cutLine + ' | ' + flpLine + (ok ? ' (right)' : ' (WRONG)') };
  }
  async function peelCheck(G, det) { // the paper on the GPU (glue0's shares, marks' peel) against the CPU step's (energy.share, cpuStep.peelOf): square 0 stretched 1% in its plane, so each edge takes a pull of
    // 2 k 1% per width, and its edge 0's stick turned about its length so that the paper leaves its face outward, by 0.99 and then 1.01 of the angle a with P (1 - cos a) = the peel energy, then the
    // other way by 1.01 of it, where the paper wraps around the stick's edge (Tony at build 111: the paper covers the face's outside). And the ties' shares with square 1's edge 0 peeled and square 2's edge 1 snapped
    const St = G.St, n = St.n, dev = G.gpu.dev, U = GPUBufferUsage, C = F.PHYS.build, E = await made(G, St, null), O = F.cpuStep.make(St), ep = 0.01, P = 2 * C.paperShear * ep, sh0 = F.frame.seam(St.die[St.nS], 0), A = Math.acos(1 - F.frame.peel * sh0 * sh0 / P); // build 182: square 0's edge 0 peels at its own seam's dice
    const k = St.sq[4], i = St.lnk[k * 4], j = St.lnk[k * 4 + 1], sd = St.su[3], cn = [0, 1, 2].map((c) => [0, 1, 2, 3].reduce((a, t) => a + St.pos[St.sq[t] * 4 + c] / 4, 0)), list = ['glue0', 'glueJ', 'marks'].map((nm) => E.list.find((d) => d.k === nm)), pt = new Float64Array(18), rows = []; let ok = true, stripLine = '';
    for (let t = 0; t < 4; t++) { const J = St.sq[t]; for (let c = 0; c < 3; c++) { O.x[J * 3 + c] = cn[c] + (1 + ep) * (St.pos[J * 4 + c] - cn[c]); O.xm[J * 3 + c] = O.x[J * 3 + c]; } }
    O.brk[St.nS + 1] = 1; O.brk[St.sq[2 * 8 + 5]] = 4;
    for (const [f, way] of [[0.99, -1], [1.01, -1], [1.01, 1]]) { // way -1: the turn that lifts the paper off the face's outside (its side's sign against the turn), 1: the turn that wraps it
      const h = way * sd * f * A / 2; for (const J of [i, j]) { for (let c = 0; c < 3; c++) O.q[J * 4 + c] = Math.sin(h) * St.e64[k * 3 + c]; O.q[J * 4 + 3] = Math.cos(h); }
      upload(E, O); const Pm = E.slotF[1], Uu = E.slotU[1]; Pm.fill(0); Pm[0] = 1 / F.TIME.rate; Uu[12] = n; Uu[13] = E.m; Uu[14] = 1; Uu[15] = 1; F.engine.writeInputs(E, 1, 1);
      const enc = dev.createCommandEncoder(), bm = dev.createBuffer({ size: E.m * 4, usage: U.MAP_READ | U.COPY_DST }), bl = dev.createBuffer({ size: St.nL * 48, usage: U.MAP_READ | U.COPY_DST });
      F.engine.recordList(E, enc, 1, list, 1, false); enc.copyBufferToBuffer(E.buf.mrk, 0, bm, 0, E.m * 4); enc.copyBufferToBuffer(E.buf.lne, 0, bl, 0, St.nL * 48); dev.queue.submit([enc.finish()]);
      await bm.mapAsync(GPUMapMode.READ); await bl.mapAsync(GPUMapMode.READ); const gm = new Uint32Array(bm.getMappedRange().slice(0)), gl = new Float32Array(bl.getMappedRange().slice(0)); bm.destroy(); bl.destroy();
      let marks = 0, shares = 0, half = 0, none = 0, strips = 0, stripHalf = 0;
      for (let q = 0; q < St.nQ; q++) if (gm[St.nS + q] !== F.cpuStep.squareOf(O, q)) marks++;
      for (let t = St.nS; t < St.nL; t++) { const sh = F.energy.share(St, O.brk, t); if (gl[t * 12 + 4] !== sh) shares++; if (sh === 0.5) half++; if (sh === 0) none++; }
      for (let q = 0; q < St.nQ; q++) if (St.sq[q * 8 + 7] === F.frame.NONE) { strips++; for (let w = 0; w < 2; w++) if (gl[(St.nS + 2 * q + w) * 12 + 4] === 0.5) stripHalf++; } // a flap's strip: its free edge holds nothing, so each of its two ties holds a half on the GPU (build 130)
      stripLine = stripHalf + ' ties of the ' + strips + ' flaps\' strips at 1/2'; if (stripHalf !== 2 * strips) ok = false;
      const s0 = gm[St.nS] & 1, want = f > 1 && way < 0 ? 1 : 0; F.cpuStep.peelOf(O, 0, pt);
      if (marks || shares || s0 !== want) ok = false;
      rows.push((way < 0 ? 'off the face' : 'around the edge') + ' at ' + f + ' of the peel angle (' + (f * A * 180 / Math.PI).toFixed(2) + ' degrees), the CPU step ' + pt[0].toFixed(3) + ' J/m2 from the peel energy: the GPU ' + (s0 ? 'peels' : 'holds') + (s0 === want ? '' : ' (WRONG)') + ', the squares\' marks that differ ' + marks + ', the ties\' shares that differ ' + shares + ' (' + half + ' at 1/2, ' + none + ' at 0)');
    }
    freed(G, E);
    det.push('the paper on the GPU: square 0 at ' + P.toFixed(0) + ' N/m across its edges, its edge 0\'s stick turned: ' + rows.join(' | '));
    return { ok: ok, line: 'the paper: a square at ' + P.toFixed(0) + ' N/m across its edges peels on the GPU when its stick turns 1.01 of its peel angle (' + (A * 180 / Math.PI).toFixed(2) + ' degrees) off the paper, and holds at 0.99 and when the turn wraps the paper around the stick, with the squares\' marks and the ties\' shares as the CPU step\'s: ' + yn(ok) + (ok ? ' (right)' : ' (WRONG)') + ' | a strip\'s free edge holds no paper: ' + stripLine };
  }
  async function overCheck(G, det) { // build 190 (Tony, 2026-12-16, 21:25 to 21:41): overspeed (frame.wgsl's over) and the new dice (cntAt) on the GPU against the CPU step (over, brkOf).
    // The game's plane flies at 8 m/s with a spin of 3 rad/s about its upright, so its squares' airspeeds differ (about 5.6 to 10.4 m/s). One slot of over: with the charge full a seam lets go,
    // the one most past its limit; with the charge empty none, and the charge takes the slot's time; with each square's count of builds at 1 to 3 its seams roll other dice. Then glue0 and marks
    // with each stick's count at 0 to 4 and each joint turned by 0.5 to 1.5 of the glue's break bend: the glued ends that break, end by end
    const St = G.St, n = St.n, nS = St.nS, dev = G.gpu.dev, U = GPUBufferUsage, E = await made(G, St, null), h = 1 / F.TIME.rate, C = F.PHYS.build, full = Math.round(1e6 / C.overspeed.cap), rows = []; let ok = true;
    const kern = (names) => names.map((nm) => E.list.find((d) => d.k === nm));
    const slot = async (O, names) => { // one slot of these kernels from O's state, with the air on: the marks, each part's count and the pieces' header back
      upload(E, O); const Pm = E.slotF[1], Uu = E.slotU[1]; Pm.fill(0); Pm[0] = h; Pm[1] = 1; Uu[12] = n; Uu[13] = E.m; Uu[14] = 1; Uu[15] = 1; F.engine.writeInputs(E, 1, 1);
      dev.queue.writeBuffer(E.buf.yb, 2 * n * 16, new Float32Array([h, h * 2 / 3, 0, 0])); // the slot's header, as tdecide writes it: its time and the solve's step
      const enc = dev.createCommandEncoder(), bm = dev.createBuffer({ size: E.mrkWords * 4, usage: U.MAP_READ | U.COPY_DST }), bp = dev.createBuffer({ size: E.pcsBytes, usage: U.MAP_READ | U.COPY_DST });
      F.engine.recordList(E, enc, 1, kern(names), 1, false); enc.copyBufferToBuffer(E.buf.mrk, 0, bm, 0, E.mrkWords * 4); enc.copyBufferToBuffer(E.buf.pcs, 0, bp, 0, E.pcsBytes); dev.queue.submit([enc.finish()]);
      await bm.mapAsync(GPUMapMode.READ); await bp.mapAsync(GPUMapMode.READ); const gm = new Uint32Array(bm.getMappedRange().slice(0)), gp = new Uint32Array(bp.getMappedRange().slice(0)); bm.destroy(); bp.destroy();
      return { m: gm, over: gp[3 * n + 8] };
    };
    const flagged = (O, g) => { let d = 0, edge = 0, on = 0; for (let q = 0; q < St.nQ; q++) { if (O.poff[q]) on++; if (g.m[2 * E.m + q] === O.poff[q]) continue; let tie = false; const u = [0, 1, 2].map((dd) => 0.25 * [0, 1, 2, 3].reduce((a, t) => a + Math.fround(O.v[St.sq[q * 8 + t] * 3 + dd]), 0)), sp = Math.hypot(...u); for (let e = 0; e < 4; e++) if (St.sq[q * 8 + 4 + e] !== F.frame.NONE && Math.abs(sp / (C.overspeed.speed * F.frame.seam(St.die[nS + 2 * q + (e >> 1)], e & 1, O.cnt[nS + q] + 1)) - 1) <= 1e-6) tie = true; if (tie) edge++; else d++; } return { d: d, edge: edge, on: on }; }; // build 192: the paper's flags that differ, and those at their edge
    const fly = (O) => { const c = [0, 1, 2].map((d) => { let a = 0; for (let i = 0; i < n; i++) a += St.pos[i * 4 + d]; return a / n; }); for (let i = 0; i < n; i++) { const rx = St.pos[i * 4] - c[0], ry = St.pos[i * 4 + 1] - c[1]; O.v[i * 3] = 8 - 3 * ry; O.v[i * 3 + 1] = 3 * rx; O.v[i * 3 + 2] = 0; } };
    const zipOf = (O, q, m) => { let gw = 0, g = 0; for (let e = 0; e < 4; e++) { const k = St.sq[q * 8 + 4 + e]; if (k === F.frame.NONE) continue; gw++; if (!((m >> e) & 1) && !(O.brk[k] & 36)) g++; } return Math.sqrt(g / gw); }; // build 191: the zip
    const ratio = (O, b, m) => { const q = b >> 2, e = b & 3, u = [0, 1, 2].map((d) => 0.25 * [0, 1, 2, 3].reduce((a, t) => a + Math.fround(O.v[St.sq[q * 8 + t] * 3 + d]), 0)); return Math.hypot(...u) / (C.overspeed.speed * F.loot.windOf(O.cnt[nS + q]) * zipOf(O, q, m === undefined ? O.brk[nS + q] & ~(1 << e) : m) * F.frame.seam(St.die[nS + 2 * q + (e >> 1)], e & 1, O.cnt[nS + q])); }; // m: the square's peeled edges before the slot (by default, the CPU step's without this seam)
    for (const [name, charge, counts, loose] of [['the charge full', full, false, false], ['the charge empty', 0, false, false], ['the charge full, each square built 1 to 3 times', full, true, false], ['the charge full, every fifth square with one to three edges peeled (build 191: the zip)', full, false, true]]) {
      const O = F.cpuStep.make(St); fly(O); O.over = charge; if (counts) for (let q = 0; q < St.nQ; q++) O.cnt[nS + q] = 1 + (q % 3); if (loose) for (let q = 0; q < St.nQ; q += 5) O.brk[nS + q] = [1, 3, 7][(q / 5) % 3];
      const g = await slot(O, ['over', 'over1']), b = F.cpuStep.over(O, h, true, [0, 0, 0]), fl = flagged(O, g); let gb = -1, differ = 0, cdiff = 0;
      for (let q = 0; q < St.nQ; q++) { const x = g.m[nS + q] ^ O.brk[nS + q]; if (x) { differ++; if (g.m[nS + q] & ~O.brk[nS + q] & 15) gb = 4 * q + Math.log2(g.m[nS + q] & ~O.brk[nS + q] & 15); } }
      for (let p = 0; p < E.m; p++) if (g.m[E.m + p] !== O.cnt[p]) cdiff++;
      const tie = differ === 2 && b >= 0 && gb >= 0 && Math.abs(ratio(O, gb, O.brk[nS + (gb >> 2)]) - ratio(O, b)) <= 1e-6 * ratio(O, b), right = (differ === 0 || tie) && g.over === O.over && cdiff === 0 && (charge === full ? b >= 0 : b < 0) && fl.d === 0;
      if (!right) ok = false;
      rows.push(name + ': the CPU step lets go ' + (b < 0 ? 'no seam' : 'square ' + (b >> 2) + ' edge ' + (b & 3) + ' (its airspeed ' + (ratio(O, b) * C.overspeed.speed * F.loot.windOf(O.cnt[nS + (b >> 2)]) * zipOf(O, b >> 2, O.brk[nS + (b >> 2)] & ~(1 << (b & 3))) * F.frame.seam(St.die[nS + 2 * (b >> 2) + ((b & 3) >> 1)], b & 1, O.cnt[nS + (b >> 2)])).toFixed(2) + ' m/s, ' + ratio(O, b).toFixed(3) + ' of its limit, its square held by ' + Math.round(4 * zipOf(O, b >> 2, O.brk[nS + (b >> 2)] & ~(1 << (b & 3))) ** 2) + ' quarters)') + ', the GPU ' + (differ === 0 ? 'the same' : tie ? 'square ' + (gb >> 2) + ' edge ' + (gb & 3) + ', a tie' : differ + ' squares differ') + ', the charge ' + g.over + ' us (the CPU step: ' + O.over + '), the counts that differ ' + cdiff + ', the paper\'s flags ' + fl.on + ' (build 192: ' + fl.d + ' differ on the GPU, ' + fl.edge + ' at their edge)' + (right ? '' : ' (WRONG)'));
    }
    { // the stick ends' dice with counts: each joint turned about a seeded way by 0.5 to 1.5 of the break bend (build 230: of a whole joint's, PHYS.build.glue.whole times the glue's own)
      const O = F.cpuStep.make(St), bb = C.glue.whole * 2 * C.glue.strength * C.glue.t / (C.glue.E * C.stick.width); let r = 12345;
      const rnd = () => { r = (Math.imul(r, 1103515245) + 12345) >>> 0; return r / 4294967296; };
      for (let k = 0; k < nS; k++) O.cnt[k] = k % 5;
      for (let i = 0; i < n; i++) { const a = (0.5 + rnd()) * bb, ax = [rnd() - 0.5, rnd() - 0.5, rnd() - 0.5], L = Math.hypot(...ax); for (let c = 0; c < 3; c++) O.q[i * 4 + c] = Math.sin(a / 2) * ax[c] / L; O.q[i * 4 + 3] = Math.cos(a / 2); }
      const g = await slot(O, ['glue0', 'glueJ', 'marks']); F.cpuStep.breaks(O); const bt = new Float64Array(8); let broke = 0, differ = 0, edge = 0;
      for (let k = 0; k < nS; k++) { if (O.brk[k] & 3) broke++; const x = (g.m[k] ^ O.brk[k]) & 3; if (!x) continue; F.cpuStep.brkOf(O, k, bt); for (let e = 0; e < 2; e++) if ((x >> e) & 1) { if (Math.abs(bt[e]) <= 2e-6) edge++; else differ++; } }
      if (differ) ok = false;
      rows.push('the stick ends with counts of builds 0 to 4, each joint turned by 0.5 to 1.5 of the break bend: ' + broke + ' sticks with a broken end on the CPU step, ' + differ + ' ends differ on the GPU (' + edge + ' within 2e-6 rad of their edge)' + (differ ? ' (WRONG)' : ''));
    }
    freed(G, E);
    det.push('overspeed and the new dice on the GPU: ' + rows.join(' | '));
    return { ok: ok, line: 'overspeed (build 190): a seam of the plane lets go past ' + C.overspeed.speed + ' m/s times its dice, one at a time at ' + C.overspeed.cap + ' a second, the one most past its limit (build 191: its limit times the square root of its square\'s held seams over its seams when whole), with the paper\'s flags of the squares that would peel again (build 192), on the GPU as on the CPU step, and the new dice of each build the same on both: ' + yn(ok) + (ok ? ' (right)' : ' (WRONG)') };
  }
  async function acrossCheck(G, det) { // build 221 (Tony, 2026-12-24, 09:57: "when a square deforms, at least two sides of the paper must have come loose", and "Put sticks across the diagonal as needed"): the squares of a frame that is out of shape, one slot of masJ, glue0, marks and over on the GPU against the CPU step
    // (frame.masses, energy.share, cpuStep.squareOf, over). Each joint stands up to 1 mm off its place on each axis, and of every five squares two are whole, one is bare, and two hold a stick across, along the one diagonal and the other (some of them let go before)
    const St = G.St, n = St.n, nS = St.nS, dev = G.gpu.dev, U = GPUBufferUsage, E = await made(G, St, null), h = 1 / F.TIME.rate, O = F.cpuStep.make(St), EN = F.energy; let r = 777; const rnd = () => { r = (Math.imul(r, 1103515245) + 12345) >>> 0; return r / 4294967296; };
    for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { O.x[i * 3 + c] = St.pos[i * 4 + c] + 0.001 * (2 * rnd() - 1); O.xm[i * 3 + c] = O.x[i * 3 + c]; }
    for (let q = 0; q < St.nQ; q++) { O.cnt[nS + q] = q % 3 + (q % 5 < 2 ? F.loot.MAT[q % 7] * 4096 : 0); /* (build 262: the whole ones of paper and of each kind of feather in turn: their masses and their seams) */ O.brk[nS + q] = [0, 0, 255, 255 | EN.ACROSS, 255 | EN.ACROSS | EN.OTHER][q % 5] | (q % 5 > 2 && q % 4 === 0 ? EN.SPLIT : 0); } O.over = 0; O.poff.fill(0); F.frame.masses(St, O.brk, O.m, O.vane);
    upload(E, O); const Pm = E.slotF[1], Uu = E.slotU[1]; Pm.fill(0); Pm[0] = h; Pm[1] = 1; Uu[12] = n; Uu[13] = E.m; Uu[14] = 1; Uu[15] = 1; F.engine.writeInputs(E, 1, 1); dev.queue.writeBuffer(E.buf.yb, 2 * n * 16, new Float32Array([h, h * 2 / 3, 0, 0]));
    { const w = new Float32Array(n * 8); for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) { w[i * 8 + c] = Math.fround(O.x[i * 3 + c]); w[i * 8 + 4 + c] = Math.fround(O.x[i * 3 + c] - w[i * 8 + c]); } w[i * 8 + 3] = 1; } dev.queue.writeBuffer(E.buf.pos, 0, w); } // every joint at 1 kg, so that the masses come from masJ alone
    const enc = dev.createCommandEncoder(), out = [['mrk', E.mrkWords * 4], ['lne', St.nL * 48], ['pos', n * 32]].map(([k, z]) => [E.buf[k], dev.createBuffer({ size: z, usage: U.MAP_READ | U.COPY_DST }), z]);
    F.engine.recordList(E, enc, 1, [E.masJ].concat(['glue0', 'glueJ', 'marks', 'over', 'over1'].map((nm) => E.list.find((d) => d.k === nm))), 1, false); for (const [a, b, z] of out) enc.copyBufferToBuffer(a, 0, b, 0, z); dev.queue.submit([enc.finish()]);
    const got = []; for (const [, b] of out) { await b.mapAsync(GPUMapMode.READ); got.push(b.getMappedRange().slice(0)); b.destroy(); } const gm = new Uint32Array(got[0]), gl = new Float32Array(got[1]), gp = new Float32Array(got[2]);
    let mass = 0, shares = 0, marks = 0, ties = 0, flags = 0, fTies = 0, loose = 0, one = 0, let2 = 0, shape = 0, need = 0; for (let i = 0; i < n; i++) if (Math.abs(1 / gp[i * 8 + 3] / O.m[i] - 1) > 1e-5) mass++;
    for (let t = nS; t < St.nL; t++) if (gl[t * 12 + 4] !== Math.fround(EN.share(St, O.brk, t))) shares++;
    const near = (q, ahead) => { const ed = []; F.cpuStep.shapeOf(O, q, ahead, ed); return ed.some((v) => Math.abs(v[0]) < 2e-9); }, now = Array.from({ length: St.nQ }, (_, q) => F.cpuStep.squareOf(O, q));
    const odd = []; now.forEach((m, q) => { const was = O.brk[nS + q]; if (gm[nS + q] !== m) { if (was < 255 && near(q, 0)) ties++; else { marks++; if (odd.length < 3) odd.push('square ' + q + ': ' + was + ' to ' + gm[nS + q] + ' on the GPU, ' + m + ' on the CPU'); } } if (was === 0 && m) { loose++; let c = 0; for (let e = 0; e < 4; e++) if (((m >> e) & 1) || St.sq[q * 8 + 4 + e] === F.frame.NONE) c++; if (c < 2) one++; } if ((m & EN.SPLIT) && !(was & EN.SPLIT)) let2++; });
    now.forEach((m, q) => { O.brk[nS + q] = m; }); F.cpuStep.over(O, h, true, [0, 0, 0]); for (let q = 0; q < St.nQ; q++) { const f = O.poff[q]; if (f & 2) shape++; if (f & 4) need++; if (gm[2 * E.m + q] !== f) { if (near(q, 1)) fTies++; else flags++; } }
    // and the parts: on the whole frame at rest a bare square takes a stick across, then paper in its place, then a stick again; a stick at its edge stays on, and the stick across comes off
    const O2 = F.cpuStep.make(St), q0 = Array.from({ length: St.nQ }, (_, q) => q).find((q) => St.sq[q * 8 + 7] !== F.frame.NONE), did = []; let parts = 0; O2.brk[nS + q0] = 255;
    for (const [kd, p, want, mat, was] of [[7, E.m + 2 * q0 + 1, 255 | EN.ACROSS | EN.OTHER], [7, nS + q0, 0], [7, nS + q0, 0, F.loot.MAT[3]], [7, nS + q0, 0, F.loot.MAT[6]], [7, E.m + 2 * q0, 255 | EN.ACROSS], [8, St.sq[q0 * 8 + 4], 255 | EN.ACROSS], [8, nS + q0, 255], [7, 0, 255, 1, 4], [7, 0, 255, 0, 1], [7, 0, 255, 0, 4]]) { if (was) O2.brk[p] = was; /* (five of the Hundred Ants take a snapped stick's place, new glue keeps them, and a new stick takes theirs) */ const P2 = E.slotF[1]; upload(E, O2); P2.fill(0); P2[0] = h; P2[kd === 7 ? 7 : 27] = p + 1; P2[95] = mat || 0; // (build 262: a raven's feathers take the paper's place, and an eagle's the raven's)
       F.engine.writeInputs(E, 1, 1); // (the step's words for a part that it builds and for one that it takes off: proc/keeper.js)
      const e2 = dev.createCommandEncoder(), b2 = dev.createBuffer({ size: E.mrkWords * 4, usage: U.MAP_READ | U.COPY_DST }); F.engine.recordList(E, e2, 1, E.grw, 1, false); e2.copyBufferToBuffer(E.buf.mrk, 0, b2, 0, E.mrkWords * 4); dev.queue.submit([e2.finish()]); await b2.mapAsync(GPUMapMode.READ); const g2 = new Uint32Array(b2.getMappedRange().slice(0)); b2.destroy();
      if (kd === 7) F.cpuStep.buildPart(O2, p, null, mat); else F.cpuStep.takePart(O2, p); let d = O2.brk[nS + q0] === want ? 0 : 1; for (let k = 0; k < E.m; k++) if (g2[k] !== O2.brk[k] || g2[E.m + k] !== O2.cnt[k]) d++; parts += d; did.push(g2[nS + q0]); }
    freed(G, E); const ok = mass === 0 && shares === 0 && marks === 0 && flags === 0 && one === 0 && loose > 0 && let2 > 0 && shape > 0 && need > 0 && parts === 0;
    det.push('a frame out of shape on the GPU: ' + mass + ' joints\' masses, ' + shares + ' ties\' stiffness, ' + marks + ' squares\' marks and ' + flags + ' flags differ from the CPU step\'s (' + ties + ' and ' + fTies + ' at their limit)' + (odd.length ? ' (' + odd.join('; ') + ')' : '') + ' | ' + loose + ' whole squares let their paper go, ' + one + ' of them by one side alone; ' + let2 + ' sticks across let go; ' + shape + ' squares flagged as out of shape, ' + need + ' bare ones as in need of a stick | the parts on square ' + q0 + ': its marks ' + did.join(', ') + ', ' + parts + ' marks and counts differ from the CPU step\'s');
    return { ok: ok, line: 'a square that bends (build 221): each joint up to 1 mm off its place. ' + loose + ' whole squares lost their shape, and each let two sides of its paper or more go: ' + yn(one === 0 && loose > 0) + '. The sticks across the bare squares hold as sticks on the GPU as on the CPU step, ' + let2 + ' of them let go, and the masses, the marks and the flags are the same on both: ' + yn(ok) + (ok ? ' (right)' : ' (WRONG)') };
  }
  const LEAN = { n: 96, k: 826880, near: 0.02, A: [462808.38, 504710.59, -542996.62, 148774.7, 51648.82, 174598.3, 504710.59, 552611.81, -594080.5, 162634.5, 56787.922, 190921, -542996.62, -594080.5, 640698.5, -175066.09, -61403.262, -205562.59, 148774.7, 162634.5, -175066.09, 47985.004, 16730.74, 56268.051, 51648.82, 56787.922, -61403.262, 16730.74, 6076.8628, 19650.881, 174598.3, 190921, -205562.59, 56268.051, 19650.881, 66108.234], g: [242.63139, 262.69891, -280.65302, 77.571854, 25.308319, 90.753632] }; // build 362 (Claude's numbers): the planes of the check below, the stiffness of a contact (N/m), how near they have to come (a share of the move), and the matrix and the force of the plane that lay on the rock
  async function leanCheck(G, det) { // build 362: the rigid move of a plane that lies on a few contacts on a leaning face (frame.wgsl's solveR), alone on this GPU against f64: LEAN.n made-up planes of 20 g to 2 kg on 2 to 4 contacts, and the one that lost all of its
    // numbers in Claude's lab as it lay on a rock (the first). Up to build 361 the solve took A's inverse, and f32 lost the plane's own weight beside the contacts' stiffness
    const dev = G.gpu.dev, U = GPUBufferUsage, W = F.proof ? F.proof.text() : F.wgsl.frame, part = (t) => { const a = W.indexOf(t); return W.slice(a, W.indexOf('\n}\n', a) + 3); }, J = W.slice(W.indexOf('struct J6 {'), W.indexOf('\n', W.indexOf('struct J6 {')));
    const src = J.split('//')[0] + '\n' + part('fn chol3(') + part('fn solveR(') + '@group(0) @binding(0) var<storage, read_write> q: array<vec4<f32>>;\n@compute @workgroup_size(1) fn main(@builtin(global_invocation_id) i: vec3<u32>) { let o = 12u * i.x; let r = solveR(J6(q[o].xyz, q[o + 1u].xyz, mat3x3<f32>(q[o + 2u].xyz, q[o + 3u].xyz, q[o + 4u].xyz), mat3x3<f32>(q[o + 5u].xyz, q[o + 6u].xyz, q[o + 7u].xyz), mat3x3<f32>(q[o + 8u].xyz, q[o + 9u].xyz, q[o + 10u].xyz))); q[o] = vec4<f32>(r[0], 1.0); q[o + 1u] = vec4<f32>(r[1], 1.0); }';
    let seed = 4711; const rnd = () => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return seed / 4294967296; }, un = (v) => { const l = Math.hypot(v[0], v[1], v[2]); return v.map((x) => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], f = new Float32Array(48 * LEAN.n);
    for (let c = 0; c < LEAN.n; c++) { const H = new Float64Array(36), g = new Float64Array(6), m = 0.02 * Math.pow(100, rnd()), hh = (c % 3 ? 2 / 3 : 1) / F.TIME.rate, up = un([rnd() - 0.5, rnd() - 0.5, 0.35]), nc = 2 + c % 3, k = LEAN.k;
      for (let i = 0; i < 3; i++) { H[7 * i] = m / (hh * hh); H[7 * (i + 3)] = m * [0.02, 0.05, 0.07][i] / (hh * hh); }
      for (let e = 0; e < nc; e++) { const N = un(up.map((x) => x + 0.6 * (rnd() - 0.5))), L = [0.8 * (rnd() - 0.5), 0.8 * (rnd() - 0.5), 0.1 * (rnd() - 0.5)], v = N.concat(cross(L, N)), d = -1e-3 * rnd(); for (let i = 0; i < 6; i++) { g[i] += k * d * v[i]; for (let j = 0; j < 6; j++) H[6 * i + j] += k * v[i] * v[j]; } }
      if (c === 0) { LEAN.A.forEach((v, i) => { H[i] = v; }); LEAN.g.forEach((v, i) => { g[i] = v; }); }
      const o = 48 * c; for (let i = 0; i < 3; i++) { f[o + i] = g[i]; f[o + 4 + i] = g[3 + i]; for (let j = 0; j < 3; j++) { f[o + 8 + 4 * j + i] = H[6 * i + j]; f[o + 20 + 4 * j + i] = H[6 * i + 3 + j]; f[o + 32 + 4 * j + i] = H[6 * (3 + i) + 3 + j]; } } }
    const b = dev.createBuffer({ size: f.byteLength, usage: U.STORAGE | U.COPY_DST | U.COPY_SRC }), r = dev.createBuffer({ size: f.byteLength, usage: U.MAP_READ | U.COPY_DST }), pipe = await dev.createComputePipelineAsync({ layout: 'auto', compute: { module: dev.createShaderModule({ code: src }), entryPoint: 'main' } }); dev.queue.writeBuffer(b, 0, f);
    const enc = dev.createCommandEncoder(), ps = enc.beginComputePass(); ps.setPipeline(pipe); ps.setBindGroup(0, dev.createBindGroup({ layout: pipe.getBindGroupLayout(0), entries: [{ binding: 0, resource: { buffer: b } }] })); ps.dispatchWorkgroups(LEAN.n); ps.end(); enc.copyBufferToBuffer(b, 0, r, 0, f.byteLength); dev.queue.submit([enc.finish()]);
    await r.mapAsync(GPUMapMode.READ); const y = new Float32Array(r.getMappedRange().slice(0)); b.destroy(); r.destroy(); let far = 0, none = 0, at = 0; const w = new Float64Array(6), H = new Float64Array(36), g = new Float64Array(6);
    for (let c = 0; c < LEAN.n; c++) { const o = 48 * c; for (let i = 0; i < 3; i++) { g[i] = f[o + i]; g[3 + i] = f[o + 4 + i]; for (let j = 0; j < 3; j++) { H[6 * i + j] = f[o + 8 + 4 * j + i]; H[6 * i + 3 + j] = H[6 * (3 + j) + i] = f[o + 20 + 4 * j + i]; H[6 * (3 + i) + 3 + j] = f[o + 32 + 4 * j + i]; } }
      F.cpuStep.solve6(H, g, w); let e = 0, z = 0; for (let i = 0; i < 6; i++) { const v = y[o + (i < 3 ? i : i + 1)], l = i < 3 ? 1 : 0.3; e = Math.max(e, l * Math.abs(v - w[i])); z = Math.max(z, l * Math.abs(w[i])); } if (!isFinite(e)) none++; else if (e / z > far) { far = e / z; at = c; } }
    const ok = none === 0 && far < LEAN.near; det.push('the rigid move on leaning contacts: ' + LEAN.n + ' planes, ' + none + ' with no number, the farthest from f64 by ' + (100 * far).toFixed(2) + '% (case ' + at + ')');
    return { ok: ok, line: 'a plane on a leaning face (build 362): the rigid move on 2 to 4 contacts, in ' + LEAN.n + ' cases: ' + (none ? none + ' have no number' : 'each has its numbers, within ' + (100 * far).toFixed(1) + '% of the CPU\'s') + (ok ? ' (right)' : ' (WRONG)') };
  }
  async function slideCheck(G, det) { // build 224 (Tony, 2026-12-24, 17:12: "I'm noticing paper hanging that pops into place instead of smoothly sliding."): the paper that slides to its place, one slot of papS on the GPU against the CPU step's paper() from the same state, at six moments of the slide
    // On the whole frame at rest every fourth square hangs by one edge or by two, for 50 slots in gravity and a wind of 3.4 m/s. Then its glue holds again: most of them whole, some of them by two edges in place of one. Each turns on its hinge to its place, and no corner moves more than JUMP in a slot
    const St = G.St, n = St.n, nS = St.nS, dev = G.gpu.dev, U = GPUBufferUsage, E = await made(G, St, null), h = 1 / F.TIME.rate, O = F.cpuStep.make(St), PP = F.cpuStep.PP, g = [0, 0, -F.PHYS.g], wd = [0, -3.4, 0], JUMP = 0.008, pat = [14, 13, 11, 7, 12, 9, 3, 6], sq = [];
    O.dtp = h; for (let s = 0; s < St.nQ; s++) if (s % 4 === 0 && [0, 1, 2, 3].every((e) => St.sq[s * 8 + 4 + e] !== F.frame.NONE)) { O.brk[nS + s] = pat[sq.length % 8]; sq.push(s); }
    O.xm.set(O.x); for (let i = 0; i < 50; i++) F.cpuStep.paper(O, h, g, wd); const hang = sq.map((s) => O.pap[s * PP + 3]); sq.forEach((s, i) => { O.brk[nS + s] = i % 8 === 0 && i % 3 === 0 ? 12 : i % 8 === 1 && i % 3 === 0 ? 9 : 0; });
    const c0 = new Float64Array(12), was = sq.map((s) => { F.cpuStep.paperCorners(St, O.pap, s, O.x, O.xm, 1, c0); return c0.slice(); }), at = [1, 2, 9, 30, 59, 61], kern = [E.list.find((d) => d.k === 'papS')]; let far = 0, kinds = 0, jump = 0, slid = 0, end = 0, k = 0;
    const step = () => { const on = sq.map((s) => O.pap[s * PP + 14] === 1 || k === 0); F.cpuStep.paper(O, h, g, wd); k++; sq.forEach((s, i) => { F.cpuStep.paperCorners(St, O.pap, s, O.x, O.xm, 1, c0); for (let e = 0; e < 4; e++) if (on[i]) jump = Math.max(jump, Math.hypot(c0[e * 3] - was[i][e * 3], c0[e * 3 + 1] - was[i][e * 3 + 1], c0[e * 3 + 2] - was[i][e * 3 + 2])); was[i].set(c0); }); };
    for (const m of at) { while (k < m - 1) step(); for (let i = 0; i < O.pap.length; i++) O.pap[i] = Math.fround(O.pap[i]); upload(E, O); dev.queue.writeBuffer(E.buf.pap, 0, Float32Array.from(O.pap)); const Pm = E.slotF[1], Uu = E.slotU[1]; Pm.fill(0); Pm[0] = h; Pm[6] = g[2]; Pm[17] = wd[1]; Uu[12] = n; Uu[13] = E.m; Uu[14] = 1; Uu[15] = 1; F.engine.writeInputs(E, 1, 1);
      const enc = dev.createCommandEncoder(), b = dev.createBuffer({ size: E.papBytes, usage: U.MAP_READ | U.COPY_DST }); F.engine.recordList(E, enc, 1, kern, 1, false); enc.copyBufferToBuffer(E.buf.pap, 0, b, 0, E.papBytes); dev.queue.submit([enc.finish()]); await b.mapAsync(GPUMapMode.READ); const a = new Float32Array(b.getMappedRange().slice(0)); b.destroy(); step();
      for (const s of sq) { const o = s * PP; if (a[o + 3] !== O.pap[o + 3]) { kinds++; continue; } for (const t of [0, 1, 2, 7, 8, 9, 10, 11, 12, 13, 14]) far = Math.max(far, Math.abs(a[o + t] - O.pap[o + t])); } if (m === 30) for (const s of sq) if (O.pap[s * PP + 14] === 1) slid++; }
    sq.forEach((s, i) => { if (O.brk[nS + s] === 0 && O.pap[s * PP + 3] !== 0) end++; if (O.brk[nS + s] !== 0 && !(O.pap[s * PP + 3] > 4 && O.pap[s * PP + 3] < 9)) end++; }); freed(G, E); const ok = kinds === 0 && far < 2e-3 && jump < JUMP && slid > 10 && end === 0;
    det.push('the paper that slides on the GPU: ' + sq.length + ' squares, their kinds as they hang ' + hang.slice(0, 8).join(', ') + '; ' + slid + ' still on their way after 30 slots; at slots ' + at.join(', ') + ' the GPU differs from the CPU step by ' + far.toExponential(1) + ' at the most, ' + kinds + ' kinds differ; ' + end + ' not at their place at the end');
    return { ok: ok, line: 'paper that hangs and holds again (build 224): ' + sq.length + ' squares turn on their hinges to their places in 0.5 s of game time, the GPU as the CPU step: ' + yn(kinds === 0 && far < 2e-3) + ', no corner moves more than ' + (1000 * jump).toFixed(1) + ' mm in a step, and each lies at its place at the end: ' + yn(end === 0) + (ok ? ' (right)' : ' (WRONG)') };
  }
  async function severCheck(G, det) { // the tack's end on the GPU (marks, build 128) against the CPU step's breaks: every stick cracked (end i, end j or both, in turn), every paper square peeled, and the
    // frame stretched about its middle so each stick stretches by (s - 1) L. A cracked stick's tack fades out at the fade on each cracked end, and its link severs: the GPU's marks as the CPU step's, at two stretches
    const St = G.St, n = St.n, nS = St.nS, dev = G.gpu.dev, U = GPUBufferUsage, E = await made(G, St, null), FD = F.PHYS.build.glue.fade, list = ['glue0', 'glueJ', 'marks'].map((nm) => E.list.find((d) => d.k === nm)), rows = []; let ok = true;
    const cn = [0, 1, 2].map((c) => { let a = 0; for (let i = 0; i < n; i++) a += St.pos[i * 4 + c]; return a / n; });
    let sevAll = 0, heldAll = 0;
    for (const s of [2.0, 2.4]) {
      const O = F.cpuStep.make(St);
      for (let k = 0; k < nS; k++) O.brk[k] = 1 + (k % 3); for (let q = 0; q < St.nQ; q++) O.brk[nS + q] = 15;
      for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { O.x[i * 3 + c] = cn[c] + s * (St.pos[i * 4 + c] - cn[c]); O.xm[i * 3 + c] = O.x[i * 3 + c]; }
      upload(E, O); const Pm = E.slotF[1], Uu = E.slotU[1]; Pm.fill(0); Pm[0] = 1 / F.TIME.rate; Uu[12] = n; Uu[13] = E.m; Uu[14] = 1; Uu[15] = 1; F.engine.writeInputs(E, 1, 1);
      const enc = dev.createCommandEncoder(), bm = dev.createBuffer({ size: E.m * 4, usage: U.MAP_READ | U.COPY_DST });
      F.engine.recordList(E, enc, 1, list, 1, false); enc.copyBufferToBuffer(E.buf.mrk, 0, bm, 0, E.m * 4); dev.queue.submit([enc.finish()]);
      await bm.mapAsync(GPUMapMode.READ); const gm = new Uint32Array(bm.getMappedRange().slice(0)); bm.destroy();
      F.cpuStep.breaks(O);
      let sev = 0, held = 0, differ = 0, near = 0;
      for (let k = 0; k < nS; k++) { const nc = 1 + (k % 3 === 2 ? 1 : 0), d = (s - 1) * St.L64[k] - nc * FD; if (O.brk[k] & 32) sev++; else held++; if (gm[k] !== O.brk[k]) { if (Math.abs(d) < 1e-6) near++; else differ++; } }
      if (differ) ok = false; sevAll += sev; heldAll += held;
      rows.push('stretched ' + s + ' times: ' + sev + ' severed, ' + held + ' held, ' + differ + ' marks that differ' + (near ? ' (and ' + near + ' within 1 um of the fade)' : ''));
    }
    if (!sevAll || !heldAll) ok = false; // both sides of the fade met
    const PS = F.PHYS.build.pushSnap, prow = []; let snapAll = 0, holdAll = 0, pok = true; // build 186: the frame squeezed about its middle, every other stick cracked at end i, so each stick's push is k (1 - s) L, with no bend and no pull
    for (const s of [0.9940, 0.9946]) {
      const O = F.cpuStep.make(St);
      for (let k = 0; k < nS; k++) O.brk[k] = k % 2; for (let q = 0; q < St.nQ; q++) O.brk[nS + q] = 15;
      for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { O.x[i * 3 + c] = cn[c] + s * (St.pos[i * 4 + c] - cn[c]); O.xm[i * 3 + c] = O.x[i * 3 + c]; }
      upload(E, O); const Pm = E.slotF[1], Uu = E.slotU[1]; Pm.fill(0); Pm[0] = 1 / F.TIME.rate; Uu[12] = n; Uu[13] = E.m; Uu[14] = 1; Uu[15] = 1; F.engine.writeInputs(E, 1, 1);
      const enc = dev.createCommandEncoder(), bm = dev.createBuffer({ size: E.m * 4, usage: U.MAP_READ | U.COPY_DST });
      F.engine.recordList(E, enc, 1, list, 1, false); enc.copyBufferToBuffer(E.buf.mrk, 0, bm, 0, E.m * 4); dev.queue.submit([enc.finish()]);
      await bm.mapAsync(GPUMapMode.READ); const gm = new Uint32Array(bm.getMappedRange().slice(0)); bm.destroy();
      F.cpuStep.breaks(O);
      let snap = 0, hold = 0, differ = 0, near = 0;
      for (let k = 0; k < nS; k++) { const i = St.lnk[k * 4], j = St.lnk[k * 4 + 1], d = St.k64[k] * (St.L64[k] - Math.hypot(O.x[j * 3] - O.x[i * 3], O.x[j * 3 + 1] - O.x[i * 3 + 1], O.x[j * 3 + 2] - O.x[i * 3 + 2])) - PS; if (O.brk[k] & 4) snap++; else hold++; if (gm[k] !== O.brk[k]) { if (Math.abs(d) < St.k64[k] * 1e-7) near++; else differ++; } }
      if (differ) pok = false; snapAll += snap; holdAll += hold;
      prow.push('squeezed to ' + s + ': ' + snap + ' snapped, ' + hold + ' held, ' + differ + ' marks that differ' + (near ? ' (and ' + near + ' within 0.1 um of the snap)' : ''));
    }
    if (!snapAll || !holdAll) pok = false; // both sides of the snap met
    freed(G, E);
    det.push('the tack on the GPU: every stick cracked, the frame stretched about its middle: ' + rows.join(' | ') + ' | build 186, the snap by a push along a stick\'s length (every other stick cracked at end i): ' + prow.join(' | '));
    return { ok: ok && pok, line: 'the tack: a cracked stick severs on the GPU where its stretch passes ' + (100 * FD).toFixed(0) + ' cm on each cracked end, as the CPU step\'s marks: ' + yn(ok) + (ok ? ' (right)' : ' (WRONG)') + ' (' + rows.join(', ') + ')' +
      ' | the snap (build 186): a stick snaps on the GPU where its push along its length passes ' + PS + ' N, as the CPU step\'s marks: ' + yn(pok) + (pok ? ' (right)' : ' (WRONG)') + ' (' + prow.join(', ') + ')' };
  }
  async function paperTwin(G, E) { // each paper square's picture on the GPU (render/draw.wgsl's paperC, which calls the vertex shader's own paperOf), from an engine's buffers at its newest step: 20 floats
    // a square, its four corners (the first's w: 1 while its paper shows; the second's: its kind), then its first triangle's outside. sd: each square's side (render.js's sides). Build 148: with the flaps and the rest places
    const St = G.St, dev = G.gpu.dev, U = GPUBufferUsage, nQ = St.nQ, mod = dev.createShaderModule({ code: F.wgsl.draw }), B = (b, type) => ({ binding: b, visibility: GPUShaderStage.COMPUTE, buffer: { type: type } });
    const bgl = dev.createBindGroupLayout({ entries: [B(0, 'uniform'), B(1, 'read-only-storage'), B(2, 'read-only-storage'), B(6, 'read-only-storage'), B(8, 'read-only-storage'), B(9, 'read-only-storage'), B(10, 'read-only-storage'), B(11, 'storage'), B(12, 'read-only-storage')] });
    const pipe = await dev.createComputePipelineAsync({ layout: dev.createPipelineLayout({ bindGroupLayouts: [bgl] }), compute: { module: mod, entryPoint: 'paperC' } });
    const cam = dev.createBuffer({ size: F.render.CAMF * 4, usage: U.UNIFORM | U.COPY_DST }), cd = new Float32Array(F.render.CAMF); cd[16] = 1; cd[31] = St.nS; dev.queue.writeBuffer(cam, 0, cd); // the newest step only
    const sd = F.render.sides(St), psd = dev.createBuffer({ size: nQ * 4, usage: U.STORAGE | U.COPY_DST }); dev.queue.writeBuffer(psd, 0, sd);
    const out = dev.createBuffer({ size: nQ * 80, usage: U.STORAGE | U.COPY_SRC }), rb = dev.createBuffer({ size: nQ * 80, usage: U.MAP_READ | U.COPY_DST });
    const bg = dev.createBindGroup({ layout: bgl, entries: [[0, cam], [1, E.buf.pos], [2, E.buf.old], [6, E.buf.mrk], [8, E.buf.sqr], [9, E.buf.pap], [10, psd], [11, out], [12, E.buf.rst]].map((e) => ({ binding: e[0], resource: { buffer: e[1] } })) });
    const enc = dev.createCommandEncoder(), cp = enc.beginComputePass(); cp.setPipeline(pipe); cp.setBindGroup(0, bg); cp.dispatchWorkgroups(Math.ceil(nQ / 64)); cp.end(); enc.copyBufferToBuffer(out, 0, rb, 0, nQ * 80); dev.queue.submit([enc.finish()]);
    await rb.mapAsync(GPUMapMode.READ); const g = new Float32Array(rb.getMappedRange().slice(0)); rb.unmap(); rb.destroy(); out.destroy(); cam.destroy(); psd.destroy();
    return { g: g, sd: sd };
  }
  function paperRule(St, pt, gm, gp, ga) { // the picture's rule on the CPU (build 148), from the GPU's own marks (gm), places (gp, 8 floats a joint: the picture reads their high parts) and flaps (ga, 12 floats a
    // square): a square shows while one of its edges is glued, and its corners are test/cpu_step.js's paperCorners. It counts the squares shown, the squares with no glued edge (holes), the bands (two glued edges
    // that face each other, and no other), the flaps and the folds, the squares where the GPU's picture says another thing (shown or not, or another kind), and the largest gaps: a shown square's corner (cd, against
    // tol: 1.5 of the rounding of the places' high parts, since the picture adds a loose corner's way to a place in f32) and its first triangle's outside (nd, against ntol)
    const nS = St.nS, n = St.n, NONE = F.frame.NONE, CS = F.cpuStep, o = { shown: 0, holes: 0, bands: 0, flaps: 0, folds: 0, loose: 0, left: 0, diff: 0, nd: 0, cd: 0, tol: 0, ntol: 0 }, X = new Float64Array(n * 3), cc = new Float64Array(12), P = Float64Array.from(ga); let big = 0;
    for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { X[i * 3 + c] = gp[i * 8 + c]; big = Math.max(big, Math.abs(X[i * 3 + c])); }
    o.tol = 1e-6 + 1.5 * big * Math.pow(2, -23); o.ntol = 1e-3 + 2 * o.tol / 0.024; // a corner's bound, and its triangle's outside's: twice the corner's over the shortest side of a sheet (24 mm, a strip's)
    for (let s = 0; s < St.nQ; s++) {
      const m = gm[nS + s], a = [0, 0, 0, 0]; for (let e = 0; e < 4; e++) { const k = St.sq[s * 8 + 4 + e]; a[e] = k !== NONE && ((m >>> e) & 1) === 0 && (gm[k] & 36) === 0 ? 1 : 0; }
      const Km = CS.paperKind(St, gm, s), K = CS.paperCorners(St, P, s, X, X, 1, cc), free = K === 9 || K === 10, on = K !== 11 && (a[0] + a[1] + a[2] + a[3] > 0 || free); if (K === 11 && Km !== 9) o.left++; // build 152: kind 11 shows nothing, by itself or with its part (left: the squares that left with their part) // build 149: a square with no glued edge shows where it flies (9) or rests (10)
      if (on) o.shown++; else o.holes++;
      if ((a[0] && a[2] && !a[1] && !a[3]) || (a[1] && a[3] && !a[0] && !a[2])) o.bands++;
      if (Km >= 1 && Km <= 4) o.flaps++; else if (Km >= 5 && Km <= 8) o.folds++; else if (free) o.loose++;
      if ((pt.g[s * 20 + 3] > 0.5) !== on || pt.g[s * 20 + 7] !== K || (Km === 9 ? !(free || K === 0 || K === 11) : K !== Km && K !== 11)) { o.diff++; continue; } // build 150: a loose square that left the step (kind 11) shows no more
      if (!on) continue;
      for (let e = 0; e < 4; e++) for (let t = 0; t < 3; t++) o.cd = Math.max(o.cd, Math.abs(pt.g[s * 20 + e * 4 + t] - cc[e * 3 + t]));
      const r = K >= 5 && K <= 8 && ((K - 5) & 1) === 0 ? 1 : 0, A = r * 3, Bq = ((r + 1) & 3) * 3, Cq = ((r + 2) & 3) * 3, d1 = [0, 1, 2].map((x) => cc[Bq + x] - cc[A + x]), d2 = [0, 1, 2].map((x) => cc[Cq + x] - cc[A + x]);
      const nv = [d1[1] * d2[2] - d1[2] * d2[1], d1[2] * d2[0] - d1[0] * d2[2], d1[0] * d2[1] - d1[1] * d2[0]], l = Math.hypot(nv[0], nv[1], nv[2]);
      if (l > 1e-9) for (let x = 0; x < 3; x++) o.nd = Math.max(o.nd, Math.abs(pt.g[s * 20 + 16 + x] - pt.sd[s] * nv[x] / l));
    }
    return o;
  }
  async function slackCheck(G, det) { // the page's drawing of each stick (render/draw.wgsl's stickEnds, by its compute twin endsC) against Tony's call 1A at build 114: a stick with a cracked end at its own length,
    // at most, from its glued end, aimed at the joint it left, with nothing across the gap; with both ends cracked, at its own length, at most, in the middle between its joints; a snapped stick's halves on
    // their joints, along their turns; any other stick between its joints. Each joint moved up to 3 mm (the same moves each run), so cracked sticks go slack or push; marks on every 47th stick, in turn
    const St = G.St, n = St.n, nS = St.nS, dev = G.gpu.dev, U = GPUBufferUsage, E = await made(G, St, null), O = F.cpuStep.make(St), MK = [1, 2, 3, 4, 5, 9, 18]; // i cracked, j, both, snapped, snapped and i, i in pull, j in pull
    let r = 12345; const rnd = () => { r = (r * 9301 + 49297) % 233280; return 2 * r / 233280 - 1; };
    for (let i = 0; i < n * 3; i++) { O.x[i] += 0.003 * rnd(); O.xm[i] = O.x[i]; }
    for (let t = 0, k = 0; k < nS; t++, k += 47) O.brk[k] = MK[t % MK.length];
    upload(E, O);
    const mod = dev.createShaderModule({ code: F.wgsl.draw }), B = (b, type) => ({ binding: b, visibility: GPUShaderStage.COMPUTE, buffer: { type: type } });
    const bgl = dev.createBindGroupLayout({ entries: [B(0, 'uniform'), B(1, 'read-only-storage'), B(2, 'read-only-storage'), B(3, 'read-only-storage'), B(4, 'read-only-storage'), B(5, 'read-only-storage'), B(6, 'read-only-storage'), B(7, 'storage'), B(8, 'read-only-storage')] });
    const pipe = await dev.createComputePipelineAsync({ layout: dev.createPipelineLayout({ bindGroupLayouts: [bgl] }), compute: { module: mod, entryPoint: 'endsC' } });
    const cam = dev.createBuffer({ size: F.render.CAMF * 4, usage: U.UNIFORM | U.COPY_DST }), cd = new Float32Array(F.render.CAMF); cd[16] = 1; const At = F.engine.sqrAt(St); cd[18] = At.flaps; cd[19] = At.rows - At.flaps; dev.queue.writeBuffer(cam, 0, cd); // the newest step only, with flat strips
    const out = dev.createBuffer({ size: nS * 64, usage: U.STORAGE | U.COPY_SRC }), rb = dev.createBuffer({ size: nS * 64, usage: U.MAP_READ | U.COPY_DST });
    const bg = dev.createBindGroup({ layout: bgl, entries: [{ binding: 0, resource: { buffer: cam } }].concat(['pos', 'old', 'lnk', 'lne', 'trn', 'mrk'].map((k, i) => ({ binding: i + 1, resource: { buffer: E.buf[k] } }))).concat([{ binding: 7, resource: { buffer: out } }, { binding: 8, resource: { buffer: E.buf.sqr } }]) });
    const enc = dev.createCommandEncoder(), cp = enc.beginComputePass(); cp.setPipeline(pipe); cp.setBindGroup(0, bg); cp.dispatchWorkgroups(Math.ceil(nS / 64)); cp.end(); enc.copyBufferToBuffer(out, 0, rb, 0, nS * 64); dev.queue.submit([enc.finish()]);
    await rb.mapAsync(GPUMapMode.READ); const g = new Float32Array(rb.getMappedRange().slice(0)); rb.destroy(); out.destroy(); cam.destroy(); freed(G, E);
    const Lf = new Float32Array(St.lnk.buffer, St.lnk.byteOffset, St.lnk.length), P = (J) => [0, 1, 2].map((c) => Math.fround(O.x[J * 3 + c])), cnt = { slack: 0, push: 0, both: 0, snapped: 0, whole: 0 };
    let worst = 0, bad = 0;
    for (let k = 0; k < nS; k++) {
      const m = O.brk[k], L = Lf[k * 4 + 2], pa = P(St.lnk[k * 4]), pb = P(St.lnk[k * 4 + 1]); let want; // the rule, from the same f32 places (the turns are all still at rest)
      if (m & 4) { const e0 = [0, 1, 2].map((c) => St.lne[k * 4 + c]); want = [pa, pa.map((v, c) => v + 0.5 * L * e0[c]), pb.map((v, c) => v - 0.5 * L * e0[c]), pb]; cnt.snapped++; }
      else {
        let qa = pa, qb = pb;
        if (m & 3) {
          const dv = pb.map((v, c) => v - pa[c]), l = Math.hypot(...dv), u = dv.map((v) => v / Math.max(l, 1e-12)), d = Math.min(l, L);
          if ((m & 3) === 1) qa = pb.map((v, c) => v - d * u[c]); else if ((m & 3) === 2) qb = pa.map((v, c) => v + d * u[c]); else { const cm = pa.map((v, c) => 0.5 * (v + pb[c])); qa = cm.map((v, c) => v - 0.5 * d * u[c]); qb = cm.map((v, c) => v + 0.5 * d * u[c]); }
          if ((m & 3) === 3) cnt.both++; else if (l > L) cnt.slack++; else cnt.push++;
        } else cnt.whole++;
        const mid = qa.map((v, c) => 0.5 * (v + qb[c])); want = [qa, mid, mid, qb];
      }
      let dk = 0; for (let t = 0; t < 4; t++) for (let c = 0; c < 3; c++) dk = Math.max(dk, Math.abs(g[(k * 4 + t) * 4 + c] - want[t][c]));
      worst = Math.max(worst, dk); if (!(dk < 1e-5)) bad++;
    }
    const ok = bad === 0 && cnt.slack > 0 && cnt.push > 0 && cnt.both > 0 && cnt.snapped > 0;
    det.push('the slack sticks on the GPU: each joint moved up to 3 mm, marks on every 47th stick: ' + cnt.slack + ' with one cracked end went slack and lie at their own length from their glued end, ' + cnt.push + ' push between their joints, ' + cnt.both + ' with both ends cracked lie in the middle, ' + cnt.snapped + ' snapped, ' + cnt.whole + ' whole | the GPU against the rule: ' + bad + ' sticks apart by 10 um or more, at most ' + (worst * 1e6).toFixed(3) + ' um');
    return { ok: ok, line: 'the slack sticks: the page draws a stick with one cracked end at its own length from its glued end (' + cnt.slack + ' slack, ' + cnt.push + ' that push), and one with both ends cracked in the middle (' + cnt.both + '), as the rule says: ' + yn(ok) + ', at most ' + (worst * 1e6).toFixed(3) + ' um apart' + (ok ? ' (right)' : ' (WRONG)') };
  }
  async function aimCheck(G, det) { // build 208: the camera's aim on the GPU (render/draw.wgsl's aimC) against the same spring in f64 (proc/nav.js's ease). A made-up flight at 5 m/s, 200 m from the world's middle: whole steps, a hit whose steps are
    // h / 32 and that stops the plane, then whole steps at rest. Each draw takes 0 to 4 new steps and its own blend, and its page guess is up to 0.2 m off. The GPU's anchor and the middle of its view stand where the spring has them. Build 241: in four of the steps the pieces change and the balance point jumps by up to 0.33 m, and the page knows the steps up to 6 before the newest. The anchor follows the place less those jumps. Build 289: some of the newest slots are pairs of steps (proc/clock.js's two), and two of the jumps lie in one
    const dev = G.gpu.dev, U = GPUBufferUsage, SN = L.sumSlots, h = 1 / F.TIME.rate, W = F.nav.aim.w, CF = F.render.CAMF, ND = 48, RS = 64 + 48, f = Math.fround, mod = dev.createShaderModule({ code: F.wgsl.draw }), A = (b, type) => ({ binding: b, visibility: GPUShaderStage.COMPUTE, buffer: { type: type } });
    const bgl = dev.createBindGroupLayout({ entries: [A(18, 'uniform'), A(19, 'read-only-storage'), A(20, 'storage'), A(21, 'storage')] }), pipe = await dev.createComputePipelineAsync({ layout: dev.createPipelineLayout({ bindGroupLayouts: [bgl] }), compute: { module: mod, entryPoint: 'aimC' } });
    const au = dev.createBuffer({ size: 64, usage: U.UNIFORM | U.COPY_DST }), sb = dev.createBuffer({ size: SN * L.sum * 4, usage: U.STORAGE | U.COPY_DST }), an = dev.createBuffer({ size: 48, usage: U.STORAGE | U.COPY_SRC }), cam = dev.createBuffer({ size: CF * 4, usage: U.STORAGE | U.COPY_SRC | U.COPY_DST }), rb = dev.createBuffer({ size: ND * RS, usage: U.MAP_READ | U.COPY_DST });
    const bg = dev.createBindGroup({ layout: bgl, entries: [[18, au], [19, sb], [20, an], [21, cam]].map((e) => ({ binding: e[0], resource: { buffer: e[1] } })) }), S = [{ p: [100, 200, 30], v: [1, 5, -0.5], dt: h, g: 0, J: [0, 0, 0] }], HOP = { 23: [0.3, -0.1, 0.05], 55: [-0.12, 0.2, 0], 56: [0.02, 0.01, -0.03], 93: [-0.2, 0, 0.1] }, put = (k) => { const w = new Float32Array(L.sum); w[0] = 0.05; w.set(S[k].p, 1); w.set(S[k].v, 4); w[12] = S[k].dt; new Uint32Array(w.buffer)[24] = S[k].g; dev.queue.writeBuffer(sb, (k % SN) * L.sum * 4, w); };
    const step = () => { const a = S[S.length - 1], k = S.length, hit = k > 40 && k <= 90, v = hit ? a.v.map((u) => u * 0.9) : k > 90 ? [0, 0, 0] : a.v, dt = hit ? h / 32 : h; const q = HOP[k] || null, p = a.p.map((u, c) => u + dt * v[c] + (q ? q[c] : 0)); S.push({ p: p, v: v, dt: dt, g: a.g + (q ? 1 : 0), J: a.J.map((u, c) => u + (q ? f(p[c]) - f(a.p[c]) - 0.5 * f(dt) * (f(v[c]) + f(a.v[c])) : 0)) }); put(k); };
    put(0); let k = 0, kp = 0, two = 0, pairs = 0, ref = null, rem = 0; const want = [], V = new Float32Array(16), Pm = new Float32Array(16), vp = new Float32Array(16), e = [0, 0, 0, 0, 0, 0, 1, 0.55], u32 = new Uint32Array(16), f32 = new Float32Array(u32.buffer), lerp = (a, b, t) => a.map((u, c) => u + t * (b[c] - u));
    for (let d = 0; d < ND; d++) {
      const n = d ? [1, 2, 4, 0, 3][d % 5] : 1; for (let i = 0; i < n; i++) { step(); k++; } if (n) { two = n % 2 === 0 && (k <= 40 || k > 91) ? 1 : 0; pairs += two; } const D1 = f(S[k].dt) + (two ? f(S[k - 1].dt) : 0), B0 = S[k - 1 - two]; // where the newest slot starts, and its time
      const al = f([1, 0.3, 0.75, 0.9][d % 4]), g = lerp(B0.p.map((u, c) => f(u) - B0.J[c]), S[k].p.map((u, c) => f(u) - S[k].J[c]), al), at = g.map((u, c) => f(u + [0.05, 0.2, -0.03][c] * Math.sin(d + c))); let dt = rem - (1 - al) * D1; for (let i = 0; i < k - kp; i++) dt += f(S[k - i].dt); rem = (1 - al) * D1;
      if (!ref) ref = { x: g.map((u, c) => u - 2 / W * f(S[k].v[c])), v: S[k].v.map(f), g: g };
      else { if (dt > 0) for (let c = 0; c < 3; c++) { const sl = (g[c] - ref.g[c]) / dt, ex = Math.exp(-W * dt), y = ref.x[c] - ref.g[c] + 2 * sl / W, z = ref.v[c] - sl, t = (z + W * y) * dt; ref.x[c] = g[c] - 2 * sl / W + (y + t) * ex; ref.v[c] = sl + (z - W * t) * ex; } ref.g = g; }
      const a = ref.x.map((u, c) => u + 2 / W * ref.v[c]); e[0] = at[0] - 0.4; e[1] = at[1] - 2; e[2] = at[2] + 0.8; e[3] = at[0]; e[4] = at[1]; e[5] = at[2]; F.nav.lookAt(V, e); F.nav.perspective(Pm, e, 0.05, 4000); F.nav.mul(vp, Pm, V); want.push({ a: a, eye: [e[0], e[1], e[2]].map((u, c) => u + a[c] - at[c]) });
      const cd = new Float32Array(CF); cd.set(vp); cd[16] = al; cd[32] = e[0]; cd[33] = e[1]; cd[34] = e[2]; dev.queue.writeBuffer(cam, 0, cd); u32[0] = k; u32[1] = k - kp; u32[2] = d ? 0 : 1; u32[3] = SN; f32.set(at, 4); f32[7] = W; { const kc = Math.max(0, k - 6); f32.set(S[kc].J, 8); u32[11] = kc; u32[12] = 0xFFFFFFFF; u32[13] = two; } dev.queue.writeBuffer(au, 0, u32); kp = k;
      const enc = dev.createCommandEncoder(), cp = enc.beginComputePass(); cp.setPipeline(pipe); cp.setBindGroup(0, bg); cp.dispatchWorkgroups(1); cp.end(); enc.copyBufferToBuffer(an, 0, rb, d * RS, 48); enc.copyBufferToBuffer(cam, 0, rb, d * RS + 48, 64); dev.queue.submit([enc.finish()]);
    }
    await rb.mapAsync(GPUMapMode.READ); const r = new Float32Array(rb.getMappedRange().slice(0)); for (const b of [rb, au, sb, an, cam]) b.destroy(); let wa = 0, wv = 0;
    for (let d = 0; d < ND; d++) { const o = d * RS / 4, w = want[d], m = r.subarray(o + 12, o + 28), a = w.a, q = (i) => m[i] * a[0] + m[i + 4] * a[1] + m[i + 8] * a[2] + m[i + 12]; for (let c = 0; c < 3; c++) wa = Math.max(wa, Math.abs(r[o + c] + 2 / W * r[o + 4 + c] - a[c])); wv = Math.max(wv, Math.abs(q(0) / q(3)), Math.abs(q(1) / q(3))); }
    const ok = wa < 2e-4 && wv < 5e-4, px = wv * 0.5 * G.canvas.height;
    det.push('the camera\'s aim on the GPU: ' + ND + ' draws over ' + k + ' steps, ' + pairs + ' with a pair of steps as the newest slot, 50 steps of h / 32 in a hit and 4 in which the balance point jumps (by 0.32 m at the most), 200 m from the world\'s middle | the anchor at most ' + (wa * 1e6).toFixed(1) + ' um from the spring in f64, the view\'s middle at most ' + px.toFixed(3) + ' px from it');
    return { ok: ok, line: 'the camera\'s aim: the GPU holds the view on the plane that the frame draws, within ' + (wa * 1000).toFixed(3) + ' mm of the spring in f64 through a hit, through pairs of steps, and through four jumps of the balance point: ' + yn(ok) + (ok ? ' (right)' : ' (WRONG)') };
  }
  function sameMark(nS, k, a, b) { return k < nS ? (a & ~128) === (b & ~128) : a === b; } // build 189: two marks the same, a stick's B_OFF aside (the touch check holds it to its own tests at their edges)
  function pfGbuf(E, enc) { // build 188: a copy of pcf's pieces' part after a step (frame.wgsl's pfG: 3 vec4s a label, the lengths in the third), recorded into enc
    const n = E.n, b = E.dev.createBuffer({ size: 48 * n, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST }); enc.copyBufferToBuffer(E.buf.pcf, (9 * n + 2 * E.St.nL) * 16, b, 0, 48 * n); return b;
  }
  function pathOf(c, gG) { // build 188: the GPU's choices in a slot from its ctl (c) and pfGbuf's copy (gG): the start's point, each round's length of the plane, and of each piece by its label (z round 1's, y round 2's)
    const n = gG.length / 12, r1 = new Float64Array(n), r2 = new Float64Array(n); for (let j = 0; j < n; j++) { r1[j] = gG[j * 12 + 10]; r2[j] = gG[j * 12 + 9]; }
    return { b: c[12], bo: c[69], al: [c[14], c[13]], als: [r1, r2] }; // bo (build 208): the start's point of what broke off
  }
  function samePath(pg, tr) { // build 188: the GPU's choices (pathOf) against the CPU step's: the start's point, and each round's length of the plane and of each piece that the step took (its labels: not NaN)
    if (pg.b !== tr.b || (tr.Go.length > 0 && pg.bo !== tr.bo) || pg.al[0] !== tr.al[0] || pg.al[1] !== tr.al[1]) return false;
    for (let r = 0; r < 2; r++) { const A = pg.als[r], B = tr.als ? tr.als[r] : null; if (!B) continue; for (let i = 0; i < B.length; i++) if (!Number.isNaN(B[i]) && A[i] !== B[i]) return false; }
    return true;
  }
  function saveO(O) { return { x: O.x.slice(), v: O.v.slice(), xm: O.xm.slice(), vm: O.vm.slice(), q: O.q.slice(), w: O.w.slice(), brk: O.brk.slice(), cnt: O.cnt.slice(), over: O.over, poff: O.poff.slice(), poffN: O.poffN, gs: O.gs.slice(), gsm: O.gsm.slice(), dtp: O.dtp, kindp: O.kindp, ghNow: O.ghNow, caught: O.caught, quiet: O.quiet, pc: { lab: O.pc.lab.slice(), sa: O.pc.sa.slice(), main: O.pc.main, count: O.pc.count, cnt: O.pc.cnt.slice(), run: O.pc.run, gen: O.pc.gen }, gone: O.gone.slice(), und: O.und.slice(), sink: O.sink.slice(), rk: O.rk.slice(), pap: O.pap ? O.pap.slice() : null }; } // the CPU step's state, the pieces as it reads them (build 138), the glue's flow in it (build 121: a slot run again from its start takes the flow as it was)
  function loadO(O, S) { O.x.set(S.x); O.v.set(S.v); O.xm.set(S.xm); O.vm.set(S.vm); O.q.set(S.q); O.w.set(S.w); O.brk.set(S.brk); O.cnt.set(S.cnt); O.over = S.over; O.poff.set(S.poff); O.poffN = S.poffN; O.gs.set(S.gs); O.gsm.set(S.gsm); O.dtp = S.dtp; O.kindp = S.kindp; O.ghNow = S.ghNow; O.caught = S.caught; O.quiet = S.quiet; O.pc.lab.set(S.pc.lab); O.pc.sa.set(S.pc.sa); O.pc.main = S.pc.main; O.pc.count = S.pc.count; O.pc.cnt = S.pc.cnt.slice(); O.pc.run = S.pc.run; O.pc.gen = S.pc.gen; O.gone.set(S.gone); O.und.set(S.und); O.sink.set(S.sink); O.rk.set(S.rk); if (S.pap) O.pap.set(S.pap); } // build 152: the joints of a part that left, and the paper's flaps (a slot run again starts from them too)
  function bumpWorld(Wn) { Wn.mesh = F.world.bumps(Wn.mesh, BUMP.amp, BUMP.seed, Math.tan(BUMP.fall)); return Wn; } // build 198: the roll's world: the floor alone, its mesh bumpy on its fall
  function bumpHome(O, St, Wn, up) { // build 198: the plane on its gear on the bumps, its keel at its stance on the fall (its nose down the fall's angle from its stance on a level floor), each point 0.5 mm or more over
    // the mesh (a wheel's rim, its radius under its joint), or up m higher (build 212), at BUMP.speed m/s down the fall. Returns its pitch
    const S = F.world.sit(St), th = S.th - BUMP.fall, sn = Math.sin(th), cs = Math.cos(th), P = St.pos, r = F.PHYS.build.gear.radius; let cz = -Infinity;
    for (let i = 0; i < St.n; i++) { const yr = P[i * 4 + 1] * cs - P[i * 4 + 2] * sn, zr = P[i * 4 + 1] * sn + P[i * 4 + 2] * cs; cz = Math.max(cz, F.world.heightAt(Wn, P[i * 4], yr) + (St.gearKind[i] === 1 ? r : 0) + 0.0005 - zr); }
    F.cpuStep.home(O, { v: [0, BUMP.speed * Math.cos(BUMP.fall), -BUMP.speed * Math.sin(BUMP.fall)], q: [Math.sin(th / 2), 0, 0, Math.cos(th / 2)], c: [0, 0, cz + (up || 0)] });
    for (let i = 0; i < 4 * St.n; i++) O.q[i] = Math.fround(O.q[i]); // the turns as the GPU holds them
    return th;
  }
  function rims(St, Wn, x, out) { // build 198: the gear's points over the mesh (from places x, 3 a joint): out[0] the deepest sink of a rim or a pin tip into the mesh (m, 0 for none), out[1] the highest of them over it
    const r = F.PHYS.build.gear.radius, mp = new Float64Array(4); out[0] = 0; out[1] = -Infinity;
    for (let i = 0; i < St.n; i++) { const k = St.gearKind[i]; if (!k) continue; const m = F.world.meshPlane(Wn.mesh, x[i * 3], x[i * 3 + 1], x[i * 3 + 2] - Wn.ground, k === 1 ? r : 0, mp), h = m ? m[3] : x[i * 3 + 2] - Wn.ground - (k === 1 ? r : 0); out[0] = Math.max(out[0], -h); out[1] = Math.max(out[1], h); }
    return out;
  }
  const VALLEY = { h: 3, limit: 90, slots: 1200, rest: 1, go: 6 }; // builds 199 and 201 (Claude's numbers): the valley's check starts 3 m over the floor at the valley's start (a few seconds of glide,
  // then the crash). It comes to rest within 1200 slots (20 s of game time). Then 1 s of game time at rest (the hamster's wind on the ground), and 6 s at full lever (a take-off). 90 s of real
  // time at the most (or three times its slots at the step time it measures, on a slower GPU)
  async function valleyFlight(G, M, det, stepMs, h, lab) { // h: the start's height over the floor (VALLEY.h when none; a lab's run may start lower). lab: other rest and go times // build 199 (Tony's call
    // 2B at build 163: "the endless flight has a ground, and the plane crashes on it"; his world, spec 4.2): the game's start plane down the valley from its start, in the game's own loop at real
    // time, live on the screen, its engine off and no catch, until it rests on the valley's ground. The ground mesh follows it by the log's inputs (kind 11). Build 201 (Tony's A, 2026-12-18,
    // 15:56: "A(with reset)"): the rest is a part of the flight. The flight goes on (the engine acts), the hamster winds the band on the ground (10% a second, three quarters of it past full on a
    // prop that is off), then the engine on at full lever: the roll and the take-off from where it rested. Then the restart (Home's input) takes it home. At the end, before the restart: each
    // joint against the step's own ground under it (the mesh), and the places finite
    const VL = Object.assign({}, VALLEY, lab || {}), R = F.TIME.rate, HP = F.PHYS.hamster, wasGrow = G.grow; await M.regrow(true); // the game's start plane (the spider builds on it as it flies)
    const Wn = G.Wn, gg = Wn.grow && Wn.grow.glide, ga = Wn.grow && Wn.grow.glideAir, mo = Wn.grow && Wn.grow.motor; if (!gg || !ga || !ga.valley || !mo) { await M.regrow(wasGrow); return { ok: false, line: 'the valley: no start in the valley' }; }
    const V = F.world.valleyOf(Wn.Wd), z0 = F.valley.height(V, ga.c[0], ga.c[1], { z: 0, kind: 0, slope: 0 }).z, H = h || VL.h, g = Object.assign({}, ga, { c: [ga.c[0], ga.c[1], Math.fround(z0 + H * V.S)] }); // build 202: from the game's start in the air (glideAir), as the game's own start is on the road
    G.run = false; await M.idle(); M.fresh(); await M.summary0(); G.C.paused = false; F.inputs.clear(G.I); G.I.live = true; G.snapEvery = false; G.K[1] = 3; Wn.grow.glide = g;
    const U32 = new Uint32Array(G.ring.f.buffer), f = G.ring.f, sums = new Map(), rec = new Map(); let firstTouch = -1, slots = 0, subs = 0, from = Infinity;
    G.onAnswer = (s) => { if (s <= from) return; const o = F.ring.at(G.ring, s); slots++; if (U32[o + 14] & 2) subs++; if (firstTouch < 0 && (U32[o + 13] & 255) > 0) firstTouch = s;
      sums.set(s, [f[o + 1], f[o + 2], f[o + 3], f[o + 4], f[o + 5], f[o + 6], (U32[o + 14] & L.flag.touch) !== 0, f[o + 15], f[o + 16], f[o + 17], f[o + 18]]); };
    G.onStep = (s) => { rec.set(s, [G.K[0], G.K[30], G.K[35], G.K[29]]); };
    const near = (s) => { for (let k = s; k > s - 200; k--) if (sums.has(k)) return sums.get(k); return null; }; // the newest answered slot at or before step s
    let scan = []; // build 247: what a step costs in this flight, by its kind, and for the plane as it stands at the end, in the air and at home on its wheels
    try {
      F.perf.waysClear(G.P); G.run = true; await sleep(300); from = G.C.k; const w0 = performance.now(), need = VL.slots + (VL.rest + VL.go) * R; let limit = Math.max(VL.limit * 1000, 3 * need * stepMs);
      const wait = async (done) => { while (!done() && vis(w0) < limit) { await sleep(50); if (slots >= 30) limit = Math.max(limit, 3 * need * (performance.now() - w0) / slots); } }; // the limit follows the step time it measures
      F.inputs.push(G.I, 2, 0, 0, 0, performance.now()); // the cruise's touch
      while (G.K[0] !== 1 && vis(w0) < 20000) await sleep(5);
      if (G.K[0] === 1) F.inputs.insert(G.I, Math.max(G.K[3], G.C.k) + 1, 10, 1, 1, 0); // the engine's off switch (kind 10, x 1), at the next step that no submit holds yet: a glide down. (Up to build 213 at the cruise's next step. On Tony's phone the page had sent that step already once, so the engine stayed on and the plane flew on level)
      await wait(() => F.keeper.resting(G.K, Wn) || (G.K[0] === 1 && G.C.k - G.K[3] > VL.slots));
      const rested = F.keeper.resting(G.K, Wn), sr = G.C.k, goes = rested && G.K[0] === 1 && G.K[35] === 1, restT = (sr - G.K[3]) / R; // sr: the newest step that the logic recorded at the rest
      let windRate = NaN, windDue = NaN, sThr = -1, sEnd = -1, rolled = 0, vTop = 0, liftS = -1, vLift = 0, clear = NaN, homeIn = -1;
      if (rested) {
        sThr = sr + Math.round(VL.rest * R); sEnd = sThr + Math.round(VL.go * R);
        F.inputs.insert(G.I, sThr, 10, 1, 0, 0); F.inputs.insert(G.I, sThr, 10, 0, 1, 0); // the engine on, and its lever full, VL.rest s after the rest
        await wait(() => G.C.k >= sEnd);
        const a = sr + 10, b = sThr - 1; // the hamster's wind on the ground, from the logic's own steps at rest (the prop off)
        if (rec.has(a) && rec.has(b)) { const ca = F.motor.charge(mo, rec.get(a)[1]), cb = F.motor.charge(mo, rec.get(b)[1]); windRate = (cb - ca) / ((b - a) / R); windDue = HP.ground * (ca >= 1 ? HP.overRate : 1); }
        const p0 = near(sThr); let air = 0;
        if (p0) for (let s = sThr + 1; s <= sEnd; s++) { const q = sums.get(s); if (!q) continue; rolled = Math.max(rolled, Math.hypot(q[0] - p0[0], q[1] - p0[1])); const v = Math.hypot(q[3], q[4], q[5]); vTop = Math.max(vTop, v); air = q[6] ? 0 : air + 1; if (air === 30 && liftS < 0) { liftS = s - 29; const ql = sums.get(liftS); vLift = ql ? Math.hypot(ql[3], ql[4], ql[5]) : v; } }
        const pe = near(sEnd); if (pe) clear = pe[2] - F.world.heightAt(Wn, pe[0], pe[1]);
      }
      const wall = (performance.now() - w0) / 1000, pr = near(sr) || [0, 0, 0, 0, 0, 0, false, 0, 0, 0, 0], br = [pr[7], pr[8], pr[9], pr[10]];
      G.run = false; await M.idle(); scan.push('the start plane down the valley, ' + (slots / wall).toFixed(0) + ' steps a second in all: ' + F.perf.waysLine(G.P));
      const st = new Float32Array((await M.readState()).slice(0)), n = G.E.n, St0 = G.St; let deep = 0, off = 0, bad = 0;
      for (let i = 0; i < n; i++) { if (G.Sx && G.Sx.gone && G.Sx.gone[i]) continue; const x = place(st, i, 0), y = place(st, i, 1), z = place(st, i, 2); if (!(isFinite(x) && isFinite(y) && isFinite(z))) { bad++; continue; } const gz = F.world.stepZ(Wn, x, y); if (gz === -Infinity) { off++; continue; } if (!St0.gearKind[i]) deep = Math.max(deep, gz - z); } // build 212: not the wheels and pins, whose legs bend
      let moves = 0; for (let i = 0; i < G.I.n; i++) if (G.I.v[i * 4] === 11) moves++;
      const mode1 = Wn.mesh.mode === 1; // build 202: the mesh before the restart (build 201's run read it after the restart had moved it home, and the line failed)
      if (!lab) scan.push(await standing(G, M, det, false, 'the start plane in the air'));
      if (rested) { const sh = G.C.k + 1; F.inputs.insert(G.I, sh, 4, 0, 0, 0); G.run = true; const t1 = performance.now(); while (G.K[0] !== 0 && vis(t1) < 20000) await sleep(20); if (G.K[0] === 0) homeIn = 0; G.run = false; await M.idle(); } // the restart: Home's input (kind 4), as the button sends it
      if (!lab && homeIn === 0) scan.push(await standing(G, M, det, true, 'the start plane on its wheels'));
      const windOk = Math.abs(windRate - windDue) < 0.003, ok = rested && goes && firstTouch > 0 && moves > 0 && bad === 0 && mode1 && deep < 0.02 && windOk && rolled >= 1 && homeIn === 0;
      const pc = (v) => (100 * v).toFixed(1) + '%';
      const line = 'the valley (builds 199 and 201): the game\'s start plane from ' + H + ' m over the valley\'s floor at its start, down the valley with its engine off and no catch, in the game\'s own loop on the screen, the ground mesh following it: ' + (rested ? 'it came to rest ' + restT.toFixed(1) + ' s after its start' : 'it did NOT come to rest') + ' (' + slots + ' slots in ' + wall.toFixed(1) + ' s of real time, ' + subs + ' of them substeps; its first contact ' + (firstTouch > 0 ? (firstTouch - from) + ' slots after the start' : 'none') + '), and its flight ' + (goes ? 'went on' : 'did NOT go on') + ' (the engine acts at rest), breaks ' + br.join(', ') + ' (glued ends, of them in pull, sticks snapped, paper edges)' +
        ' | at rest the hamster wound the band on the ground at ' + pc(windRate) + ' a second (' + pc(windDue) + ' due: 10% on the ground' + (windDue < HP.ground ? ', three quarters of it past full on a prop that is off' : '') + ')' +
        ' | then the engine on at full lever: it rolled ' + rolled.toFixed(2) + ' m, at up to ' + vTop.toFixed(2) + ' m/s, and ' + (liftS > 0 ? 'left the ground ' + ((liftS - sThr) / R).toFixed(2) + ' s after the throttle at ' + vLift.toFixed(2) + ' m/s' : 'did not leave the ground') + ' in ' + VL.go + ' s; its middle ' + (isFinite(clear) ? clear.toFixed(2) + ' m' : '?') + ' over the ground at the end' +
        ' | the restart (Home\'s input) ' + (homeIn === 0 ? 'took it home' : 'did NOT take it home') + ' | the mesh moved ' + moves + ' times; before the restart the frame\'s deepest joint ' + (deep * 1000).toFixed(2) + ' mm under the ground (at most 20), ' + off + ' joints off the mesh, ' + bad + ' places not finite' + (ok ? ' (right)' : ' (WRONG)');
      det.push(line); return { ok: ok, line: line, scan: scan };
    } finally { Wn.grow.glide = gg; G.onAnswer = null; G.onStep = null; G.run = false; await M.idle(); await M.regrow(wasGrow); }
  }
  const WIND = { press: 240, again: 360, end: 1800 }; // build 200 (Claude's numbers): steps after the cruise's start: the super wind's press (2 s), a second press while it winds (3 s), and the line's end
  // (15 s: from about 82% to 200% at the cruise's lever takes about 11 s)
  async function windFlight(G, M, det, stepMs, lab) { // build 200 (Tony, 2026-12-18, 15:17: "D. A super wind button that gives 20% charge a second every 60 seconds", and 15:22: "No it goes to 200%"):
    // the game's start plane in a cruise of the game, down the valley at the cruise's lever, in the game's own loop on the screen. A press of the super wind at WIND.press and another while it
    // winds at WIND.again, as inputs of kind 12. From the logic's own steps (G.onStep): the band before the press and its spend, its rise while the wind runs, the step at which it stood at 200%,
    // and the wait: the second press does nothing, and at the end the wait is the 60 s less the game time since the first press. lab: other steps for a lab's run on a slow GPU (fill false: the
    // line does not wait for 200%)
    const W = Object.assign({ fill: true }, WIND, lab || {}), SW = F.PHYS.motor.superWind, TOP = F.PHYS.hamster.over, R = F.TIME.rate, wasGrow = G.grow; await M.regrow(true);
    const Wn = G.Wn, mo = Wn.grow && Wn.grow.motor, gg = Wn.grow && Wn.grow.glide; if (!mo || !Wn.grow.glideAir) { await M.regrow(wasGrow); return { ok: false, line: 'the super wind: the plane has no engine' }; }
    G.run = false; await M.idle(); M.fresh(); await M.summary0(); G.C.paused = false; F.inputs.clear(G.I); G.I.live = true; G.snapEvery = false; G.K[1] = 3; Wn.grow.glide = Wn.grow.glideAir; // build 202: the cruise in the air over the valley (the game's own starts on the road)
    const rec = new Map(); G.onStep = (s) => { rec.set(s, [G.K[30], G.K[38], G.K[39], G.K[35]]); };
    try {
      G.run = true; await sleep(300); const w0 = performance.now(), limit = Math.max(90000, 3 * W.end * stepMs);
      F.inputs.push(G.I, 2, 0, 0, 0, performance.now()); // the cruise's touch
      while (G.K[0] !== 1 && vis(w0) < 20000) await sleep(5);
      if (G.K[0] !== 1) return { ok: false, line: 'the super wind: the cruise did not start' };
      const s0 = G.K[3], sp = s0 + W.press, sa = s0 + W.again, se = s0 + W.end; F.inputs.insert(G.I, sp, 12, 0, 0, 0); F.inputs.insert(G.I, sa, 12, 0, 0, 0);
      while (G.C.k < se && vis(w0) < limit) await sleep(50);
      G.run = false; await M.idle();
      const at = (s) => rec.get(s), ch = (s) => at(s) ? F.motor.charge(mo, at(s)[0]) : NaN;
      if (!at(se) || !at(sp) || !at(sp - 1) || !at(sa)) return { ok: false, line: 'the super wind: the flight did not reach step ' + (se - s0) + ' after the cruise\'s start in ' + ((performance.now() - w0) / 1000).toFixed(0) + ' s' };
      const back = Math.min(60, W.press - 1), c0 = ch(sp - 1), spend = (ch(sp - 1 - back) - c0) / (back / R); let sf = -1; for (let s = sp + 1; s <= se; s++) if (at(s) && at(s)[2] === 0) { sf = s; break; }
      const sEnd = sf > 0 ? sf : se, net = (ch(sEnd) - c0) / ((sEnd - sp + 1) / R), tw = sf > 0 ? (sf - sp + 1) / R : NaN, lo = (TOP - c0) / SW.rate, hi = (TOP - c0) / Math.max(1e-9, SW.rate - 2 * Math.max(0, spend));
      const started = at(sp)[2] === 1 && at(sp)[1] === SW.every, waitA = at(sa)[1], expA = SW.every - (sa - sp) / R, waitE = at(se)[1], expE = SW.every - (se - sp) / R, top = sf > 0 ? ch(sf) : NaN;
      const second = Math.abs(waitA - expA) < 1.5 / R, filled = sf > 0 && top >= TOP - 1e-9 && tw >= lo - 2 / R && tw <= hi + 2 / R;
      const ok = started && second && (filled || (!W.fill && sf < 0 && net > SW.rate - 2 * Math.max(0, spend) - 0.01 && net < SW.rate + 0.01)) && Math.abs(waitE - expE) < 1.5 / R;
      const pc = (v) => (100 * v).toFixed(1) + '%';
      const line = 'the super wind (build 200): the game\'s start plane in a cruise down the valley at the cruise\'s lever, in the game\'s own loop on the screen: ' + (W.press / R).toFixed(1) + ' s after its start the band stood at ' + pc(c0) + ' (spending ' + pc(spend) + ' a second), and a press ' + (started ? 'started the wind' : 'did NOT start the wind') + ': ' + (sf > 0 ? 'the band stood at ' + pc(top) + ' ' + tw.toFixed(2) + ' s later' : 'the band stood at ' + pc(ch(se)) + ' at the end, still winding') + ' (' + pc(net) + ' a second net, so about ' + pc(net + spend) + ' with the spend added back; Tony\'s ' + pc(SW.rate) + ' to ' + pc(TOP) + ') | a second press ' + ((sa - sp) / R).toFixed(1) + ' s after the first: ' + (second ? 'nothing' : 'it ACTED') + ' (the wait ' + waitA.toFixed(2) + ' s, ' + expA.toFixed(2) + ' due) | at the end the wait ' + waitE.toFixed(2) + ' s (' + expE.toFixed(2) + ' due; ' + SW.every + ' s after the press)' + (ok ? ' (right)' : ' (WRONG)');
      det.push(line); return { ok: ok, line: line };
    } finally { Wn.grow.glide = gg; G.onStep = null; G.run = false; await M.idle(); await M.regrow(wasGrow); }
  }
  const START = { rest: 1, go: 6, R: 4 }; // build 202 (Claude's numbers): the start on the road: 1 s at rest, then 6 s at full lever; and the plane's middle within 4 m of the trunk's foot (the trunk stands 2.95 m from the road's middle)
  async function startFlight(G, M, det, stepMs) { // build 202 (Tony's call A, 2026-12-18, 11:49: "the plane is under a tree overhanging the road"): the game's own cruise from its start, at rest on the road
    // under the start's tree, in the game's own loop at real time on the screen. 1 s at rest (the throttle at standby), then the lever full: the roll down the road, the take-off, and the climb.
    // From the summaries: the roll's length, its top speed, the step it left the ground (30 slots with no contact), and the height at the end; the breaks (a hit on the tree's limb or trunk breaks
    // the plane); and before the roll, the plane on the road: its middle's height over the road, and the start's tree in the step (its 3 capsules after the fork's)
    const R = F.TIME.rate, wasGrow = G.grow; await M.regrow(true);
    const Wn = G.Wn, gs = Wn.grow && Wn.grow.glide; if (!gs || !gs.road) { await M.regrow(wasGrow); return { ok: false, line: 'the start: no start on the road' }; }
    G.run = false; await M.idle(); M.fresh(); await M.summary0(); G.C.paused = false; F.inputs.clear(G.I); G.I.live = true; G.snapEvery = false; G.K[1] = 3;
    const U32 = new Uint32Array(G.ring.f.buffer), f = G.ring.f, sums = new Map(); let from = Infinity;
    G.onAnswer = (s) => { if (s <= from) return; const o = F.ring.at(G.ring, s); sums.set(s, [f[o + 1], f[o + 2], f[o + 3], f[o + 4], f[o + 5], f[o + 6], (U32[o + 14] & L.flag.touch) !== 0, f[o + 15], f[o + 16], f[o + 17], f[o + 18]]); };
    try {
      G.run = true; const w0 = performance.now(), need = (START.rest + START.go) * R + 60; let limit = Math.max(60000, 3 * need * stepMs);
      for (let t = 0; t < 40 && G.Wn.mesh.mode !== 1; t++) await sleep(50); // the mesh waits under the start at home (proc/main.js's patchFollow)
      const book = { parts: 0, s: 0, q: 0 }, tk = new Map(); let cells = [-1, -1, -1, -1], watch = false; // build 204: the spider's parts in the flight, and what they took out of the inventory
      G.onStep = (s) => { const c = G.I.c, pk = G.Wn.pk; if (c[15] > 0) { book.parts++; if (c[35] === 1) book.s++; else if (c[35] === 2) book.q++; } if (watch) tk.set(s, [F.motor.charge(G.Wn.grow.motor, G.K[30]), pk.bands, cells.every((q) => q < 0 || F.pickups.taken(pk, q)), pk.eng, pk.sticks, pk.paper, book.s, book.q, pk.blades]); };
      from = G.C.k; F.inputs.push(G.I, 2, 0, 0, 0, performance.now()); // the start's touch
      while (G.K[0] !== 1 && vis(w0) < 20000) await sleep(5);
      if (G.K[0] !== 1) return { ok: false, line: 'the start: the cruise did not start' };
      const s0 = G.K[3], sThr = s0 + Math.round(START.rest * R), sEnd = sThr + Math.round(START.go * R); F.inputs.insert(G.I, sThr, 10, 0, 1, 0); // the lever full, 1 s after the start
      while (G.C.k < sEnd && vis(w0) < limit) { await sleep(50); const k = G.C.k - s0; if (k > 30) limit = Math.max(limit, 3 * need * (performance.now() - w0) / k); }
      const near = (s) => { for (let k = s; k > s - 200; k--) if (sums.has(k)) return sums.get(k); return null; }, p0 = near(sThr), pe = near(sEnd), road = gs.at;
      // build 203: then a band pickup, as a tap takes one: the nearest that the flight has not taken, within 60 m of the plane as the newest summary has it, sent as the page sends a tap's take. Build 204:
      // and in the same step the nearest pickup of sticks and the nearest of paper, which go into the inventory. Build 216: and the nearest of prop blades
      const V = Wn.Wd.valley, pk = Wn.pk, PI = F.pickups.PICK, pt = new Float64Array(3), pn = near(G.C.k), cr = pn ? F.pickups.cells(V, pn[0], pn[1], PI.reach, new Int32Array(2)) : [0, -1], got = [-1, -1, -1, -1], far = [PI.reach, PI.reach, PI.reach, PI.reach];
      for (let c = cr[0]; c <= cr[1]; c++) { if (F.pickups.taken(pk, c) || !F.pickups.at(V, c, pt)) continue; const k = F.pickups.kind(V, c), d = Math.hypot(pt[0] - pn[0], pt[1] - pn[1], pt[2] - pn[2]); if (d < far[k]) { far[k] = d; got[k] = c; } }
      cells = got; watch = true; const some = got[0] >= 0 && got[1] >= 0; // (the first paper pickup may lie past the tap's reach)
      let sTake = -1; if (some) { const w2 = performance.now(); while (tk.size < 3 && vis(w2) < 20000) await sleep(20); for (const q of got) if (q >= 0) F.inputs.push(G.I, 13, q, 0, 0, performance.now()); const w1 = performance.now(); while (vis(w1) < 20000) { await sleep(20); for (const [s, r] of tk) if (r[2] && (sTake < 0 || s < sTake)) sTake = s; if (sTake >= 0 && G.C.k >= sTake + 3) break; } } // (the steps before the take first: its check reads the step before it)
      G.run = false; await M.idle(); G.onStep = null;
      const kz = got.map((q) => (q >= 0 ? F.pickups.size(V, q) : 0)), ra = tk.get(sTake - 2), rb = tk.get(sTake - 1), rt = tk.get(sTake), due = rb ? F.pickups.gain(rb[0], rb[1], kz[0]) + (ra ? rb[0] - ra[0] : 0) : NaN; // due: the pickup's gain on the step before, less that step's spend
      const stock = !!rb && !!rt && rb[4] === PI.hand[0] - rb[6] && rb[5] === PI.hand[1] - rb[7] && rt[4] === rb[4] + kz[1] - (rt[6] - rb[6]) && rt[5] === rb[5] + kz[2] - (rt[7] - rb[7]) && rt[8] === rb[8] + kz[3]; // build 204: the handful less the parts that she built, then what the pickups held
      const took = sTake > 0 && !!rb && !!rt && rt[1] === rb[1] + kz[0] && Math.abs(rt[0] - due) < 0.003 && stock;
      const takeLine = ' | then a pickup of each kind, as a tap takes one (the nearest within ' + PI.reach + ' m: ' + (some ? kz[0] + ' bands ' + far[0].toFixed(1) + ' m away, ' + kz[1] + ' sticks ' + far[1].toFixed(1) + ' m away, ' + (got[2] >= 0 ? kz[2] + ' squares ' + far[2].toFixed(1) + ' m away' : 'no paper') + ', ' + (got[3] >= 0 ? kz[3] + ' blades ' + far[3].toFixed(1) + ' m away' : 'no blades') : 'NO bands or NO sticks') + '): ' + (sTake > 0 && rb && rt ? 'the pool went from ' + rb[1] + ' to ' + rt[1] + ' bands on ' + rt[3] + (rt[3] === 1 ? ' engine' : ' engines') + ', its charge from ' + (100 * rb[0]).toFixed(2) + '% to ' + (100 * rt[0]).toFixed(2) + '% (' + (100 * due).toFixed(2) + '% due: the bands wound, and 10% of the capacity more, up to full, less the step\'s spend); the spider had built ' + (rb[6] + rb[7]) + ' parts from the handful of ' + PI.hand[0] + ' sticks and ' + PI.hand[1] + ' squares, and the inventory went from ' + rb[4] + ' and ' + rb[5] + ' to ' + rt[4] + ' and ' + rt[5] + ', and the blades from ' + rb[8] + ' to ' + rt[8] + (stock ? '' : ' (WRONG)') : 'NOT taken');
      if (!p0 || !pe) return { ok: false, line: 'the start: the flight did not reach step ' + (sEnd - s0) + ' after the start in ' + ((performance.now() - w0) / 1000).toFixed(0) + ' s' };
      let rolled = 0, vTop = 0, air = 0, liftS = -1, vLift = 0; for (let s = sThr + 1; s <= sEnd; s++) { const q = sums.get(s); if (!q) continue; rolled = Math.max(rolled, Math.hypot(q[0] - p0[0], q[1] - p0[1])); const v = Math.hypot(q[3], q[4], q[5]); vTop = Math.max(vTop, v); air = q[6] ? 0 : air + 1; if (air === 30 && liftS < 0) { liftS = s - 29; const ql = sums.get(liftS); vLift = ql ? Math.hypot(ql[3], ql[4], ql[5]) : v; } }
      const rest0 = p0[2] - road.z, clear = pe[2] - F.world.heightAt(Wn, pe[0], pe[1]), br = [pe[7], pe[8], pe[9], pe[10]], caps = Wn.Wd.caps.length - Wn.Wd.nFork, still = Math.hypot(p0[3], p0[4], p0[5]);
      const tr = Wn.Wd.caps[Wn.Wd.nFork], dTree = tr ? Math.hypot(p0[0] - tr.a[0], p0[1] - tr.a[1]) : NaN;
      const ok = caps === 3 && still < 0.05 && rest0 > 0 && rest0 < 0.4 && rolled >= 1 && liftS > 0 && br[0] + br[2] === 0 && dTree < START.R && took;
      const line = 'the start (builds 202 to 204): the game\'s start plane at rest on the road under the start\'s tree (its trunk and limb, ' + caps + ' capsules in the step after the fork\'s ' + Wn.Wd.nFork + '; the plane ' + dTree.toFixed(2) + ' m from the trunk\'s foot), in the game\'s own loop on the screen: after 1 s at standby its middle ' + rest0.toFixed(3) + ' m over the road, at ' + still.toFixed(3) + ' m/s | then the lever full: it rolled ' + rolled.toFixed(2) + ' m down the road, at up to ' + vTop.toFixed(2) + ' m/s, and ' + (liftS > 0 ? 'left the ground ' + ((liftS - sThr) / R).toFixed(2) + ' s after the throttle at ' + vLift.toFixed(2) + ' m/s' : 'did NOT leave the ground') + ' in ' + START.go + ' s; its middle ' + clear.toFixed(2) + ' m over the ground at the end | breaks ' + br.join(', ') + ' (glued ends, of them in pull, sticks snapped, paper edges)' + takeLine + (ok ? ' (right)' : ' (WRONG)');
      det.push(line); return { ok: ok, line: line };
    } finally { G.onAnswer = null; G.run = false; await M.idle(); await M.regrow(wasGrow); }
  }
  const CRANE = { off: 0.25, limit: 60, turn: 150, near: 0.006, deg: 1, speed: 1.2 }; // build 214 (Claude's numbers): the crane's check: the legs come off 0.25 s after the start, the whole check ends 60 s of game time after it at the latest, the plane lies with its nose this many degrees off the way down the valley; it floats within 6 mm and 1 degree of the float's own goal, and on the
  // string its middle never goes faster than 1.2 m/s (0.76 on the software GPU, and 0.53 to 0.68 as a rigid plane at 10 to 60 looks a second that come 0.03 to 0.3 s late: the trolley's own pace. More would be a jerk)
  async function craneFlight(G, M, det, stepMs) { // build 214 (Tony, 2026-12-22, 21:04: "The spider builds a crane nearby, lifts and winches it over, then it floats after settling and repairs begin", and 2026-12-23, 19:13: "packing it up before flying off gives some extra sticks. It's generally built such that it pulls the plane per to face generally down the valley.
    // No spooky rotates."): the game's start plane lies on its back on the road, with its nose up the valley and its legs off, in the game's own loop at real time on the screen. The spider builds her crane, winches the plane over, and walks its nose round. Then the float lifts it on the pale ghosts of its legs, she builds the legs again from the sticks
    // that came off, the float sets the plane down, and she packs the crane. It takes the place of build 213's check of the float alone. From the summaries: the plane's turn, its speed on the string, the float's share while the crane works (none), where it floats and stands, the breaks left, and the inventory
    const R = F.TIME.rate, D = F.D2R, wasGrow = G.grow; await M.regrow(true);
    const Wn = G.Wn, gs = Wn.grow && Wn.grow.glide, St = G.St, P = St.pos; if (!gs || !gs.road) { await M.regrow(wasGrow); return { ok: false, line: 'the crane: no start on the road' }; }
    G.run = false; await M.idle(); M.fresh(); await M.summary0(); G.C.paused = false; F.inputs.clear(G.I); G.I.live = true; G.snapEvery = false; G.K[1] = 3;
    const f = G.ring.f, sums = new Map(), acts = new Map(), o6 = new Float64Array(6); let from = Infinity, way = 0;
    G.onAnswer = (s) => { if (s <= from) return; const o = F.ring.at(G.ring, s), up = F.float.pose(f, o, G.Sx.c, o6); let off = (-o6[3] - way) / D; off -= 360 * Math.round(off / 360); sums.set(s, { h: f[o + 3] - F.world.heightAt(Wn, f[o + 1], f[o + 2]), up: up, off: off, pitch: o6[4] / D, roll: o6[5] / D, v: Math.hypot(f[o + 4], f[o + 5], f[o + 6]), ends: f[o + 15], paper: f[o + 16], far: G.K[42] > 0 ? Math.max(Math.abs(o6[2] - G.K[46]) / CRANE.near, Math.abs(o6[4] - goalOf(G.K)[4]) / (CRANE.deg * D), Math.abs(o6[5] - goalOf(G.K)[5]) / (CRANE.deg * D)) : NaN }); };
    const g6 = new Float64Array(6), q4 = new Float32Array(F.LAYOUT.sum), goalOf = (K) => { for (let i = 0; i < 4; i++) q4[20 + i] = K[47 + i]; F.float.pose(q4, 0, [0, 0, 0], g6); return g6; };
    try {
      G.run = true; const w0 = performance.now(), need = 25 * R; let limit = Math.max(120000, 3 * need * stepMs);
      for (let t = 0; t < 40 && Wn.mesh.mode !== 1; t++) await sleep(50);
      { const V = Wn.Wd.valley, mul = (p, q) => [p[3] * q[0] + p[0] * q[3] + p[1] * q[2] - p[2] * q[1], p[3] * q[1] - p[0] * q[2] + p[1] * q[3] + p[2] * q[0], p[3] * q[2] + p[0] * q[1] - p[1] * q[0] + p[2] * q[3], p[3] * q[3] - p[0] * q[0] - p[1] * q[1] - p[2] * q[2]]; way = V ? F.valley.axis(V, F.valley.station(V, gs.c[0], gs.c[1])).th : 0; // on its back: a half turn about its nose, and the heading; then as low as it lies over the road's own heights
        const h = -(way + CRANE.turn * D) / 2, q = mul([0, 0, Math.sin(h), Math.cos(h)], [0, 1, 0, 0]), t3 = [0, 0, 0]; let up = -Infinity; for (let i = 0; i < St.n; i++) { if (!G.Sx.on[i]) continue; const x = P[i * 4], y = P[i * 4 + 1], z = P[i * 4 + 2], a = 2 * (q[1] * z - q[2] * y), b = 2 * (q[2] * x - q[0] * z), c = 2 * (q[0] * y - q[1] * x); t3[0] = x + q[3] * a + q[1] * c - q[2] * b; t3[1] = y + q[3] * b + q[2] * a - q[0] * c; t3[2] = z + q[3] * c + q[0] * b - q[1] * a; up = Math.max(up, F.world.heightAt(Wn, gs.c[0] + t3[0], gs.c[1] + t3[1]) - t3[2]); }
        Wn.grow.glide = Object.assign({}, gs, { q: q.map(Math.fround), c: [gs.c[0], gs.c[1], Math.fround(up + 0.003)] }); }
      G.onStep = (s) => acts.set(s, [G.Cr.st, G.K[42], G.K[43], G.K[51], G.Wn.pk.sticks]); from = G.C.k; F.inputs.push(G.I, 2, 0, 0, 0, performance.now()); while (G.K[0] !== 1 && vis(w0) < 20000) await sleep(5);
      Wn.grow.glide = gs; if (G.K[0] !== 1) return { ok: false, line: 'the crane: the cruise did not start' };
      const s0 = G.K[3], pk = Wn.pk, S = G.Sp, legs = Array.from(G.Fl.legs).filter((k) => !(S.mrk[k] & 64)), sOff = Math.max(s0 + Math.round(CRANE.off * R), G.C.k + 2), sEnd = s0 + Math.round(CRANE.limit * R); pk.sticks = 0; pk.paper = 0; S.sticks = 0; S.paper = 0; // nothing on board
      legs.forEach((k, i) => F.inputs.insert(G.I, sOff + i, 8, k, 1, 0)); const at = { build: -1, work: -1, stand: -1, float: -1, down: -1, legs: -1, pack: -1, none: -1 }, first = (a, t) => { for (let s = a; s <= G.C.k; s++) if (acts.has(s) && t(acts.get(s))) return s; return -1; }; let wait = -1;
      while (G.C.k < sEnd && vis(w0) < limit) { await sleep(50); const k = G.C.k - s0; if (k > 30) limit = Math.max(limit, 3 * need * (performance.now() - w0) / k);
        if (at.build < 0) at.build = first(sOff, (q) => q[0] === 1); if (at.build > 0 && at.work < 0) at.work = first(at.build, (q) => q[0] === 2); if (at.work > 0 && at.stand < 0) at.stand = first(at.work, (q) => q[0] === 3); if (at.stand > 0 && at.float < 0) at.float = first(at.stand, (q) => q[1] === 1); if (at.float > 0 && at.down < 0) at.down = first(at.float, (q) => q[1] === 3); if (at.down > 0 && at.legs < 0) at.legs = first(at.down, (q) => q[1] === 0);
        if (at.stand > 0 && at.pack < 0) at.pack = first(at.stand, (q) => q[0] === 4); if (at.pack > 0 && at.none < 0) at.none = first(at.pack, (q) => q[0] === 0); if (at.none > 0 && at.legs > 0) { if (wait < 0) wait = G.C.k + 45; if (G.C.k >= wait) break; } }
      G.run = false; await M.idle(); G.onStep = null;
      const near = (s) => { for (let k = s; k > s - 200; k--) if (sums.has(k)) return sums.get(k); return null; }, sec = (a, b) => ((b - a) / R).toFixed(1), lay = at.build > 0 ? near(at.build) : null, over = at.stand > 0 ? near(at.stand) : null, fl = at.down > 0 ? near(at.down) : null, end = at.legs > 0 ? near(G.C.k) : null, miss = F.float.missing(G.Fl, S, null);
      let fast = 0, share = 0, hung = 0; if (at.work > 0) for (let s = at.build; s <= (at.stand > 0 ? at.stand - 1 : G.C.k); s++) { const q = sums.get(s), a = acts.get(s); if (q && s >= at.work) fast = Math.max(fast, q.v); if (a) { share = Math.max(share, a[2]); if (a[3] === 1) hung++; } }
      const k0 = at.none > 0 ? acts.get(at.none - 1)[4] : 0, k1 = at.none > 0 ? acts.get(Math.min(G.C.k, at.none + 2))[4] : 0, gain = F.PHYS.crane.sticks;
      const okLay = !!lay && lay.up < -0.9, okOver = !!over && over.up > F.PHYS.crane.up && Math.abs(over.off) < F.PHYS.crane.turn, okPull = hung > 0 && share === 0 && fast < CRANE.speed, okFloat = !!fl && fl.far <= 1, okEnd = !!end && miss === 0 && end.ends + end.paper === 0 && end.up > 0.97, okPack = at.none > 0 && k1 - k0 === gain, ok = okLay && okOver && okPull && okFloat && okEnd && okPack && legs.length > 0, W = (v) => (v ? '' : ' (WRONG)');
      const line = 'the crane (build 214), and the float after it (build 213): the game\'s start plane on its back on the road, in the game\'s own loop on the screen, its ' + legs.length + ' leg wires off: ' + (lay ? 'it lay with its own up at ' + lay.up.toFixed(2) + ' and its nose ' + Math.abs(lay.off).toFixed(0) + ' degrees off the way down the valley' + W(okLay) + '. The spider built her crane in ' + sec(at.build, at.work > 0 ? at.work : G.C.k) + ' s' : 'the spider built NO crane (WRONG)')
        + (over ? '. In ' + sec(at.work, at.stand) + ' s (moves ' + G.Cr.hist + ') the string turned the plane: its own up at ' + over.up.toFixed(3) + ', its nose ' + Math.abs(over.off).toFixed(0) + ' degrees off' + W(okOver) + ', ' + over.ends + ' glued ends broken then, its middle at ' + fast.toFixed(2) + ' m/s at the most, and the float had ' + (share === 0 ? 'no part in it' : 'a share of ' + share.toFixed(2)) + W(okPull) : lay ? '. The crane did NOT turn it (moves ' + G.Cr.hist + ')' : '')
        + (at.float > 0 ? '. ' + sec(at.stand, at.float) + ' s later the float took it' + (fl ? ', and held it at ' + fl.far.toFixed(2) + ' of the ' + (CRANE.near * 1000).toFixed(0) + ' mm and the ' + CRANE.deg + ' degree that it may stand off, until the legs were on again after ' + sec(at.float, at.down) + ' s' + W(okFloat) : ' and did NOT set it down') : over ? '. The float did NOT take it' : '')
        + (end ? '. On its own legs: ' + miss + ' leg wires missing, ' + end.ends + ' glued ends and ' + end.paper + ' paper edges broken' + W(okEnd) : '') + (at.none > 0 ? '. She packed the crane ' + sec(at.legs > 0 ? at.legs : at.pack, at.none) + ' s after that: ' + (k1 - k0) + ' sticks more' + W(okPack) : over ? '. The crane was NOT packed' : '') + '; ' + sec(s0, G.C.k) + ' s in all' + (ok ? ' (right)' : ' (WRONG)');
      det.push(line); return { ok: ok, line: line };
    } finally { Wn.grow.glide = gs; G.onAnswer = null; G.onStep = null; G.run = false; await M.idle(); await M.regrow(wasGrow); }
  }
  const SUPER = { press: 1, hold: 3, limit: 40, fall: 4 }; // build 295 (Claude's numbers), s of game time: the super build's check: its press after the cruise's start, how long the plane flies on afterwards, the whole check's end at the latest, and the height (m) that it may lose
  async function superFlight(G, M, det, stepMs, lab) { // build 295 (Tony, 2026-12-28, 15:40Z: "It should no longer overbuild and should end and refund percent charge so that one full charge builds us from 1 prop to 5."): the game's start plane in a cruise down the valley, in the game's own loop at real time on the screen, with the auto trim and nothing in the
    // inventory. The player asks for five engines and presses the super build. It counts the glued ends that break on the way, the bank and the height. lab: other numbers for a lab's run
    const LG = Object.assign({}, SUPER, lab || {}), R = F.TIME.rate, wasGrow = G.grow; await M.regrow(true);
    const Wn = G.Wn, gg = Wn.grow && Wn.grow.glide, St = G.St, L = St.forms - 1, m = St.nS + St.nQ; if (!gg || !Wn.grow.glideAir || !(St.forms > 1)) { await M.regrow(wasGrow); return { ok: false, line: 'the super build: no cruise in the air' }; }
    G.run = false; await M.idle(); M.fresh(); await M.summary0(); G.C.paused = false; F.inputs.clear(G.I); G.I.live = true; G.snapEvery = false; G.K[1] = 3; Wn.grow.glide = Wn.grow.glideAir; G.trims = true;
    const f = G.ring.f, sums = new Map(); let from = Infinity; G.onAnswer = (s) => { if (s > from) { const o = F.ring.at(G.ring, s), x = f[o + 20], y = f[o + 21], z = f[o + 22], w = f[o + 23]; sums.set(s, [f[o + 15], f[o + 16], f[o + 3], Math.asin(Math.max(-1, Math.min(1, 2 * (x * z - w * y)))) * 180 / Math.PI, f[o]]); } };
    try {
      G.run = true; await sleep(300); const w0 = performance.now(), need = LG.limit * R; let limit = Math.max(90000, 3 * need * stepMs);
      F.inputs.push(G.I, 2, 0, 0, 0, performance.now()); while (G.K[0] !== 1 && vis(w0) < 20000) await sleep(5); if (G.K[0] !== 1) return { ok: false, line: 'the super build: the cruise did not start' };
      const S = G.Sp, Sx = G.Sx, pk = Wn.pk, s0 = G.K[3], sEnd = s0 + need; from = G.C.k; pk.sticks = 0; pk.paper = 0; pk.bands = 1000; pk.rank = F.spider.ranks(St); while (G.C.k < s0 + LG.press * R && vis(w0) < limit) await sleep(10);
      S.charge = 1; const sp = G.C.k, on = F.spider.superBuild(S, sp), has = (p) => (St.fmP[p] >>> L) & 1, full = () => { for (let p = 0; p < m; p++) if (has(p) ? Sx.mrk[p] !== 0 : p < St.nS ? !(Sx.mrk[p] & 64) : Sx.mrk[p] !== 255) return false; return true; }; let whole = -1, over = -1, left = 1, last = -1, forms = ''; const Tr = G.Tr, tn = Tr.n, ts = Tr.sum; Tr.lag = 0;
      while (G.C.k < sEnd && vis(w0) < limit && !(whole > 0 && over > 0 && G.C.k >= whole + LG.hold * R)) { await sleep(30); const k = G.C.k - s0; if (k > 30) limit = Math.max(limit, 3 * need * (performance.now() - w0) / k); if (S.form !== last) { last = S.form; forms += (forms ? ', ' : '') + last; } if (over < 0 && !(G.C.k < S.until)) { over = G.C.k; left = S.charge; } if (whole < 0 && S.form === L && full()) whole = G.C.k; }
      G.run = false; await M.idle(); const a = [...sums.entries()].sort((p, q) => p[0] - q[0]), e = a.length ? a[a.length - 1][1] : [NaN, NaN, NaN, NaN, NaN], b = a.length ? a[0][1] : e; let bank = 0; for (const [, v] of a) bank = Math.max(bank, Math.abs(v[3])); const W = (v) => (v ? '' : ' (WRONG)');
      const okL = whole > 0, okC = over > 0 && left > 0 && left < 1, okE = e[0] - b[0] <= 6, okB = bank < 60, okH = b[2] - e[2] < LG.fall, ok = on && okL && okC && okE && okB && okH, solves = Tr.n - tn;
      const line = 'the super build (build 295): the game\'s start plane in a cruise down the valley, in the game\'s own loop on the screen, with nothing in the inventory. A press ' + (LG.press).toFixed(1) + ' s after the start, for five engines: ' + (okL ? 'the whole plane stood ' + ((whole - sp) / R).toFixed(1) + ' s later' : 'the whole plane did NOT stand (form ' + S.form + ', ' + S.left + ' parts in reach)') + W(okL) + ', by the forms ' + forms + ', from ' + (1000 * b[4]).toFixed(0) + ' g to ' + (1000 * e[4]).toFixed(0) + ' g. The run ' + (over > 0 ? 'ended with ' + Math.round(100 * left) + '% of its charge left' : 'did NOT end') + W(okC) + '. ' +
        (e[0] - b[0]) + ' glued ends and ' + (e[1] - b[1]) + ' paper edges broke on the way' + W(okE) + ', the bank went to ' + bank.toFixed(0) + ' degrees at the most' + W(okB) + ', and the plane came ' + (e[2] - b[2] < 0 ? 'down' : 'up') + ' by ' + Math.abs(e[2] - b[2]).toFixed(1) + ' m' + W(okH) + '. The auto trim solved ' + solves + ' times, ' + (solves > 0 ? ((Tr.sum - ts) / solves).toFixed(1) : '0') + ' ms of the CPU each, and it acted ' + Tr.lag + ' steps after its read at the latest' + (ok ? ' (right)' : ' (WRONG)');
      det.push(line); return { ok: ok, line: line };
    } finally { G.trims = false; Wn.grow.glide = gg; G.onAnswer = null; G.run = false; await M.idle(); await M.regrow(wasGrow); }
  }
  const WEB = { off: 0.5, at: 0.108, limit: 30, sticks: 60, paper: 20 }; // build 218 (Claude's numbers): the webs' check: the cut comes 0.5 s after the start, 108 mm out on the right wing, the whole check ends 30 s of game time after it at the latest, and what is on board
  async function webFlight(G, M, det, stepMs, lab) { // lab: a study's own numbers for WEB. build 218 (Tony, 2026-12-23, 19:54: "instead of pulling the near pieces to position, the entire nose vanished right there in front of my face. It should have put some webs on and pulled the nearby hull back to its spot with constrictor thread stuff.", and 21:37: "If we can see it
    // we try to retrieve it."): the game's start plane at rest on the road, in the game's own loop at real time on the screen. A cut takes the end of its right wing and of its tailplane off, and they fall on the road. The float lifts the plane, the spider's webs pull both ends back to their places, and she glues them on. No joint of them leaves the step on the way
    const WB = Object.assign({}, WEB, lab || {}), R = F.TIME.rate, wasGrow = G.grow; await M.regrow(true);
    const Wn = G.Wn, gs = Wn.grow && Wn.grow.glide, St = G.St, P = St.pos; if (!gs || !gs.road) { await M.regrow(wasGrow); return { ok: false, line: 'the webs: no start on the road' }; }
    G.run = false; await M.idle(); M.fresh(); await M.summary0(); G.C.paused = false; F.inputs.clear(G.I); G.I.live = true; G.snapEvery = false; G.K[1] = 3;
    const f = G.ring.f, sums = new Map(); let from = Infinity; G.onAnswer = (s) => { if (s > from) { const o = F.ring.at(G.ring, s); sums.set(s, [f[o + 15], f[o + 16]]); } };
    try {
      G.run = true; const w0 = performance.now(), need = WB.limit * R; let limit = Math.max(90000, 3 * need * stepMs);
      for (let t = 0; t < 40 && Wn.mesh.mode !== 1; t++) await sleep(50);
      from = G.C.k; F.inputs.push(G.I, 2, 0, 0, 0, performance.now()); while (G.K[0] !== 1 && vis(w0) < 20000) await sleep(5); if (G.K[0] !== 1) return { ok: false, line: 'the webs: the cruise did not start' };
      const S = G.Sp, Sx = G.Sx, pk = Wn.pk, s0 = G.K[3], sC = Math.max(s0 + Math.round(WB.off * R), G.C.k + 2), sEnd = s0 + need; pk.sticks = WB.sticks; pk.paper = WB.paper; F.inputs.insert(G.I, sC, 5, WB.at, 0, 0);
      const cross = [], out = []; for (let k = 0; k < St.nS; k++) if (!(Sx.mrk[k] & 64) && (P[St.lnk[k * 4] * 4] - WB.at) * (P[St.lnk[k * 4 + 1] * 4] - WB.at) < 0) cross.push(k); for (let i = 0; i < St.n; i++) if (Sx.on[i] && P[i * 4] > WB.at) out.push(i);
      const at = { off: -1, float: -1, back: -1, whole: -1, down: -1, gone: -1 }, lost = new Set(), left0 = G.V.parts; let hang = 0;
      while (G.C.k < sEnd && vis(w0) < limit) { await sleep(30); const k = G.C.k - s0; if (k > 30) limit = Math.max(limit, 3 * need * (performance.now() - w0) / k);
        let h = 0; for (const i of out) { if (Sx.gone[i]) { lost.add(i); if (at.gone < 0) at.gone = G.C.k; } else if (!Sx.on[i]) h++; } hang = Math.max(hang, h); if (at.off < 0 && h > 0) at.off = G.C.k; if (at.off > 0 && at.float < 0 && G.K[42] === 1) at.float = G.C.k;
        if (at.off > 0 && at.back < 0 && h === 0) at.back = G.C.k; if (at.back > 0 && at.whole < 0 && cross.every((c) => Sx.mrk[c] === 0)) at.whole = G.C.k; if (at.whole > 0 && (G.K[42] === 0 || G.C.k > at.whole + R)) { if (G.K[42] === 0) at.down = G.C.k; break; } } // (with sticks left she builds on, and the float stays)
      G.run = false; await M.idle(); const sec = (a, b) => ((b - a) / R).toFixed(1), last = sums.get(G.C.k) || [NaN, NaN], left = cross.filter((c) => Sx.mrk[c] !== 0).length, gone = lost.size, leaves = G.V.parts - left0;
      const okOff = hang === out.length && hang > 0, okBack = at.back > 0 && gone === 0, okWhole = at.whole > 0, ok = okOff && okBack && okWhole, W = (v) => (v ? '' : ' (WRONG)');
      const line = 'the spider\'s webs (build 218): the game\'s start plane at rest on the road, in the game\'s own loop on the screen, a cut ' + (WB.at * 1000).toFixed(0) + ' mm out on its right side: ' + hang + ' of the ' + out.length + ' joints of the wing\'s end and the tailplane\'s broke off' + W(okOff) + (at.float > 0 ? ', the float began ' + sec(at.off, at.float) + ' s later' : ', and the float did NOT begin') +
        (at.back > 0 ? '. The webs pulled both back, and she glued them to the plane ' + sec(at.off, at.back) + ' s after the cut, with ' + (gone === 0 ? 'every joint of them still there' : gone + ' joints of them GONE on the way (the first ' + sec(at.off > 0 ? at.off : sC, at.gone) + ' s after the cut; ' + leaves + ' parts left off the screen)') : '. They did NOT come back') + W(okBack) + (at.whole > 0 ? '. All ' + cross.length + ' sticks of the cut were whole ' + sec(at.off, at.whole) + ' s after it' : '. ' + left + ' of the cut\'s ' + cross.length + ' sticks are not whole') + W(okWhole) + (at.down > 0 ? ', and the plane stood on its own legs again after ' + sec(at.off, at.down) + ' s' : '') +
        '; at the end ' + last[0] + ' glued ends and ' + last[1] + ' paper edges broken' + (ok ? ' (right)' : ' (WRONG)') + ' | ' + webPlay();
      det.push(line); return { ok: ok, line: line };
    } finally { G.onAnswer = null; G.run = false; await M.idle(); await M.regrow(wasGrow); }
  }
  let PLAY = null; // build 231: her webs' count when the test began, so from the player's own flights on this page
  function webPlay() { const p = PLAY || F.webs.SEEN; return 'her webs in the flights on this page before the test (build 231): on ' + p.chunks + (p.chunks === 1 ? ' chunk' : ' chunks') + (p.chunks ? ', ' + p.stood + ' still in place, ' + p.home + ' came home' + (p.home ? ' (after ' + (p.time / p.home).toFixed(2) + ' s, and ' + p.most.toFixed(2) + ' s at the most)' : '') + ', ' + p.left + ' did not' : '') + '; her repairs while the float carried the plane (build 235): ' + p.rests + (p.rests === 1 ? ' time' : ' times') + (p.rests ? ', ' + p.need + ' parts not whole at its start, ' + p.built + ' built, ' + p.again + ' that broke again meanwhile, ' + p.segs + (p.segs === 1 ? ' segment' : ' segments') + ' from the fuselage out (build 239)' + (p.segs ? ', ' + (p.secs / p.segs).toFixed(2) + ' s each' : '') : ''); }
  async function bumpRoll(G, det) { // build 198: the live roll (Tony: every check draws on the screen, and its flights run live at real time): the game's plane comes down on its springy legs from BUMP.up (build 212) and rolls down the bumpy fall, BUMP.secs
    // real seconds on the GPU, drawn as it runs. Every BUMP.read slots a read of the GPU's places measures its rims and its pin tips against the mesh (the same triangles that the step and the renderer take)
    // and aims the view. It fails on a leg bent past BUMP.sink (build 212), or on a place that is not a number
    const St = G.St, n = St.n, dev = G.gpu.dev, U = GPUBufferUsage, g = F.PHYS.g, rate = F.TIME.rate, Wn = bumpWorld(Object.assign(F.world.numbers(St), { caps: [] })), O = F.cpuStep.make(St, Wn);
    const th = bumpHome(O, St, Wn, BUMP.up); setHistory(O);
    const E = await made(G, St, Wn); F.engine.load(E, St); upload(E, O);
    const S = Math.round(BUMP.secs * rate), x = new Float64Array(n * 3), rm = new Float64Array(2), bp = dev.createBuffer({ size: n * 32, usage: U.MAP_READ | U.COPY_DST });
    const mid = () => { let y = 0, z = 0; for (let i = 0; i < n; i++) { y += x[i * 3 + 1]; z += x[i * 3 + 2]; } return [y / n, z / n]; };
    let s = 1, sink = 0, hop = -Infinity, reads = 0, bad = 0, vmin = Infinity, vend = NaN, m0 = null, mLast = null, sLast = 0;
    for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) x[i * 3 + c] = O.x[i * 3 + c]; m0 = mid(); mLast = m0;
    const t0 = performance.now();
    try {
      while (s <= S) {
        const due = Math.min(S, Math.floor((performance.now() - t0) / 1000 * rate) + 1); // the last slot due by real time
        if (due < s) { await new Promise((r) => requestAnimationFrame(r)); continue; }
        const k = Math.min(due - s + 1, BUMP.read), enc = dev.createCommandEncoder();
        for (let t = s; t < s + k; t++) { const P = E.slotF[t % L.slots], Uu = E.slotU[t % L.slots]; P.fill(0); P[0] = 1 / rate; P[6] = -g; P[71] = t > 60 ? 2 : 0; Uu[12] = n; Uu[13] = E.m; Uu[14] = t; Uu[15] = t % L.sumSlots; F.engine.writeInputs(E, t, 1); F.engine.recordSteps(E, enc, t, 1, null); } // (build 247: word 71, one round of the solve once it rolls, as in the game)
        s += k; enc.copyBufferToBuffer(E.buf.pos, 0, bp, 0, n * 32); dev.queue.submit([enc.finish()]);
        await bp.mapAsync(GPUMapMode.READ); const f = new Float32Array(bp.getMappedRange()); for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) x[i * 3 + c] = f[i * 8 + c] + f[i * 8 + 4 + c]; bp.unmap(); reads++;
        for (let i = 0; i < 3 * n; i++) if (!(x[i] === x[i])) { bad++; break; }
        if (bad) break;
        rims(St, Wn, x, rm); sink = Math.max(sink, rm[0]); if (sink > 0) hop = Math.max(hop, rm[1]); // (build 212: hop from the first touch on)
        const m = mid(), dtg = (s - 1 - sLast) / rate, v = Math.hypot(m[0] - mLast[0], m[1] - mLast[1]) / Math.max(dtg, 1e-9); if (sLast > 0) vmin = Math.min(vmin, v); vend = v; mLast = m; sLast = s - 1;
        if (E.view) aim(E.view, x, 3, n); // the view follows the plane down the fall
      }
    } finally { bp.destroy(); freed(G, E); }
    const wall = (performance.now() - t0) / 1000, rolled = mLast[0] - m0[0], drop = m0[1] - mLast[1], ok = !bad && sink <= BUMP.sink && reads > 0;
    const line = 'the live landing and roll (builds 198 and 212): the game\'s plane comes down from ' + BUMP.up + ' m on its springy legs and rolls down the bumpy fall at ' + BUMP.speed + ' m/s, ' + S + ' slots on the GPU in ' + wall.toFixed(1) + ' s of real time (' + (BUMP.secs / wall * 100).toFixed(0) + '% of real time), on the screen: it rolled ' + rolled.toFixed(2) + ' m down the fall and ' + drop.toFixed(2) + ' m down, ' +
      (sLast > 0 ? 'its speed ' + vend.toFixed(2) + ' m/s at the end (the least ' + vmin.toFixed(2) + ')' : 'no speed read') + '; the ground bent its legs by ' + (sink * 1000).toFixed(2) + ' mm at the most (at most ' + (BUMP.sink * 1000).toFixed(0) + '), and from its first touch on its rims and pin tips rose ' + (hop * 1000).toFixed(1) + ' mm over it at the most, in ' + reads + ' reads' + (bad ? ' (WRONG: a place that is not a number)' : '') + (ok ? '' : ' (WRONG)') + (rolled < 0.5 ? ' (a point to discuss: the slope\'s pull should meet the drag, so it should roll on)' : '');
    det.push(line + ' | its pitch at the start ' + (th * 180 / Math.PI).toFixed(2) + ' degrees');
    return { ok: ok, line: 'roll: ' + line };
  }
  async function touchCheck(G, det, alt, how) { // alt: another frame for the same slots (a lab's question, build 134); how 'wheels' (build 176): the game's plane on its wheels on the floor, rolling ahead and sliding sideways; how 'dive' (build 178): the game's plane nose first into the floor, straight down at 10 m/s (tools/dive_test.js). In the world: each GPU slot from the CPU step's state against the CPU step's slot, a 5 m/s throw from 1 mm short of the arms (within the margin, build 122), 8 slots (an impact's substeps, the
    // contacts, the rigid stop, the coarse correction with the contacts joined, the sticks that snap and the glued ends that break). From the same state each slot, because a hit's solve spreads a
    // micrometre into a millimetre within a few slots (the CPU against itself). The places (build 123): all but FEW of the joints must end within NEAR of the CPU step's. Builds 109 to 122 held the
    // farthest joint within the gap of the GPU's own corrections (Tony's call 2A at build 108): on the phone at build 122 a slot with 41 new breaks ended 2.48 um apart, three times that bound,
    // with every choice and every break the same, because the solve magnifies a rounding gap more than that bound allowed. Each of the GPU's choices (the start's point, each
    // round's step) must follow its own rule from its own G, and its G along each correction must match the CPU step's exact G along the same correction within its tie band. Then a path that
    // differs from the CPU step's comes from the corrections, and the CPU step takes the GPU's path for the compare. A break that differs must sit within the places' and the turns' gaps of its
    // test's edge. The slots and the contacts must be the same
    const debris = how === 'debris', bumps = how === 'bumps', wheels = how === 'wheels' || bumps, dive = how === 'dive' || debris, floor = wheels || dive, St = alt || G.St, n = St.n, Wn = Object.assign(F.world.numbers(St), floor ? { caps: [] } : {}), slots = 8, g = F.PHYS.g, v0 = F.world.throwVelocity(Wn.Wd, 5), dy = setShort(St, Wn, Wn.Wd.W.gap - 0.001), O = F.cpuStep.make(St, Wn), dev = G.gpu.dev, U = GPUBufferUsage, few = Math.floor(FEW * n);
    if (bumps) bumpWorld(Wn); // build 198: 'bumps', the plane on its wheels down a bumpy fall
    const E = await made(G, St, Wn), rows = [], dts = []; let worstX = 0, worstF = 0, worstD = 0, worstV = 0, worstM = 0, inBound = 0, other = 0, brkTies = 0, same = true, nbr = 0, rigidN = 0, rigidTaken = 0, rigidGap = 0, rigidBig = 0, rigidOther = 0, rigidOtherTaken = 0, legGap = 0, legMax = 0, newGap = 0; const RIGID_GAP = 0.01; // RIGID_GAP (build 183, Claude's): the GPU's rigid move may stand this share of the move from the CPU step's on the same places // rigidN, rigidTaken (build 183): the slots with the end's rigid correction, and those that took a length
    const nth = (k, m) => { let c = 0; for (let i = 0; i < E.list.length; i++) if (E.list[i].k === k && c++ === m) return i; return -1; }, cutAt = () => ({ start: nth('startW', 0), dz1: nth('blkZ', 0), line1: nth('lineW', 0), dz2: nth('blkZ', 1), line2: nth('lineW', 1), rdz: nth('rdz', 0), press: nth('press', 0) }); let cut = cutAt(); // build 187: again after other levels // rdz (build 183): the end's rigid correction
    let way = 0, two = false, lightX = 0, twoX = 0, readyN = 0, readyX = 0; const setIn = (s) => { const P = E.slotF[s % L.slots], Uu = E.slotU[s % L.slots]; P.fill(0); P[0] = (two ? 2 : 1) / F.TIME.rate; P[41] = two ? -1 : 0; /* (build 288: two, a slot of two steps) */ P[6] = -g; P[71] = way; // (build 247: way, how much of the solve the step takes)
      Uu[12] = n; Uu[13] = E.m; Uu[14] = s; Uu[15] = s % L.sumSlots; F.engine.writeInputs(E, s, 1); };
    const gpu = async (s, upto, want) => { // the GPU from the CPU step's state: its dispatches to upto (or the whole slot), then the buffers wanted
      upload(E, O); setIn(s); const enc = dev.createCommandEncoder(), out = {}, bufs = [];
      if (upto < 0) F.engine.recordSteps(E, enc, s, 1, null); else F.engine.recordList(E, enc, s, E.list.slice(0, upto + 1), 1, false);
      for (const name of want) { const size = { pos: n * 32, vel: n * 16, old: n * 48 + 16, xc: n * 32, qc: n * 16, dz: n * 32, trn: n * 32, ctl: F.engine.CTL, mrk: E.m * 4, sum: L.sum * 4, pap: E.papBytes, pcs: n * 4, pcf: (12 * n + 2 * St.nL) * 16, yb: (9 * n + 4 + 3 * St.nS) * 16 }[name], b = dev.createBuffer({ size: size, usage: U.MAP_READ | U.COPY_DST }); if (name === 'sum') F.engine.copySummaries(E, enc, s, 1, b, 0); else enc.copyBufferToBuffer(E.buf[name], 0, b, 0, size); bufs.push([name, b]); }
      dev.queue.submit([enc.finish()]);
      for (const [name, b] of bufs) { await b.mapAsync(GPUMapMode.READ); out[name] = name === 'mrk' || name === 'sum' ? b.getMappedRange().slice(0) : new Float32Array(b.getMappedRange().slice(0)); b.destroy(); }
      return out;
    };
    const pressGap = (a, b) => { // the GPU's press against the CPU step's (restart) on the GPU's own end of the slot, with the CPU step's contacts of the slot (the same as the GPU's): the rule alone, so f32 only
      const ct = O.ct ? Object.assign({}, O.ct, { jn: O.ct.jn.slice(), jc: O.ct.jc.slice(), et: O.ct.et.slice(), en: O.ct.en.slice(), ec: O.ct.ec.slice() }) : null, Y = a.yb; let dn = 0;
      const P = { ct: ct, St: St, n: n, m: O.m, x: places(a.pos), v: new Float64Array(3 * n), vm: new Float64Array(3 * n), xm: new Float64Array(3 * n), dm: new Float64Array(3 * n), sink: new Float64Array(n) }; let dv = 0, dh = 0, dx = 0;
      for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { P.v[i * 3 + c] = a.vel[i * 4 + c]; P.vm[i * 3 + c] = a.old[i * 12 + 8 + c]; P.xm[i * 3 + c] = a.old[i * 12 + c] + a.old[i * 12 + 4 + c]; }
      // Build 329 (the phone's log of build 326: the tree hit's last slot failed by 1.5 of the limit): the GPU's own planes (particle/frame.wgsl's yp and ys), and how far their normals stand from the CPU step's (dn, rad). A stick's point on a branch is where the two lines come nearest, by the solve's places, so a gap of 0.7 um in a place turns the
      // normal by some 1e-5, and a stop from 6 m/s then differs by more than its own rounding
      const own = (q, nv, o) => { let d = 0; for (let c = 0; c < 3; c++) { d += (Y[4 * q + c] - nv[o + c]) ** 2; nv[o + c] = Y[4 * q + c]; } dn = Math.max(dn, Math.sqrt(d)); return Y[4 * q + 3]; }, at = (nv, o, i) => nv[o] * P.xm[i * 3] + nv[o + 1] * P.xm[i * 3 + 1] + nv[o + 2] * P.xm[i * 3 + 2];
      if (ct) { for (let r = 0; r < ct.nj; r++) { const J = ct.jj[r], w = own(2 * n + 5 + 7 * J + 2 * (r - ct.first[J]), ct.jn, 3 * r); ct.jc[r] = at(ct.jn, 3 * r, J) - w; } for (let e = 0; e < ct.ne; e++) { const k = ct.es[e], q = 9 * n + 4 + 3 * k, w = own(q, ct.en, 3 * e), t = ct.et[e] = Y[4 * q + 8]; ct.ec[e] = (1 - t) * at(ct.en, 3 * e, St.lnk[k * 4]) + t * at(ct.en, 3 * e, St.lnk[k * 4 + 1]) - w; } }
      const v0 = P.v.slice(), h0 = P.vm.slice(), N = O.ct ? F.cpuStep.parts.restart(P) : 0; let vmax = 0; // build 179: vmax, the largest speed (now or in the history) of a joint that the stop moved, before or after it
      for (let i = 0; i < n; i++) { let moved = false; for (let c = 0; c < 3; c++) if (P.v[i * 3 + c] !== v0[i * 3 + c] || P.vm[i * 3 + c] !== h0[i * 3 + c]) moved = true; if (moved) vmax = Math.max(vmax, Math.hypot(v0[i * 3], v0[i * 3 + 1], v0[i * 3 + 2]), Math.hypot(P.v[i * 3], P.v[i * 3 + 1], P.v[i * 3 + 2]), Math.hypot(h0[i * 3], h0[i * 3 + 1], h0[i * 3 + 2]), Math.hypot(P.vm[i * 3], P.vm[i * 3 + 1], P.vm[i * 3 + 2])); }
      for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { dv = Math.max(dv, Math.abs(b.vel[i * 4 + c] - P.v[i * 3 + c])); dh = Math.max(dh, Math.abs(b.old[i * 12 + 8 + c] - P.vm[i * 3 + c])); dx = Math.max(dx, Math.abs(b.old[i * 12 + c] + b.old[i * 12 + 4 + c] - P.xm[i * 3 + c])); }
      return { N: N, dn: dn, dv: dv, dh: dh, dx: dx, vb: Math.pow(2, -17) * Math.max(1, vmax) + (bumps ? Math.pow(2, -20) / St.wheelR * vmax : 0) }; // vb: the f32 rounding that the stop's sums may hold, 64 ulps of the largest speed that it handles. Build 209: and on the mesh the rounding of a wheel's plane over an edge between two triangles, whose normal is the way from the edge to the axle, 12 mm long: the GPU holds both places from the mesh's corner, a few m away, to 0.24 um (build 209's middle wheel rolls along such an edge)
    };
    const places = (f) => { const x = new Float64Array(n * 3); for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) x[i * 3 + c] = f[i * 8 + c] + f[i * 8 + 4 + c]; return x; }; // high and low parts, 2 vec4 a joint
    const corr = (f) => { const d = new Float64Array(n * 6); for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { d[i * 6 + c] = f[i * 8 + c]; d[i * 6 + 3 + c] = f[i * 8 + 4 + c]; } return d; }; // a correction: place, turn
    const gap = (a, wa, b, wb) => { let d = 0; for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) d = Math.max(d, Math.abs(a[i * wa + c] - b[i * wb + c])); return d; }; // the largest gap in the places (or a correction's place parts)
    const um = (v) => (v * 1e6).toFixed(2), path = (b, al, rl) => 'start ' + b + ', steps ' + al.join(' ') + (rl !== undefined ? ', rigid ' + rl : ''), LEN = [0, 1, 0.5, 0.25, 0.125, 0.0625], STARTS = [0, 0.25, 0.5, 0.75, 1];
    const bo = new Float64Array(8), ot5 = new Float64Array(5), po = new Float64Array(18), ang = (a, ao, b, bo2) => 2 * Math.acos(Math.min(1, Math.abs(a[ao] * b[bo2] + a[ao + 1] * b[bo2 + 1] + a[ao + 2] * b[bo2 + 2] + a[ao + 3] * b[bo2 + 3]))); // the angle between two turns
    const roll = { V0: [0.3, 2, 0], V: [0, 0, 0], th: 0, on: 0, sag: 0 }; // build 176: the plane on its wheels, as the sit test sets it down (tools/sit_test.js): the keel at its stance on the gear, on the floor (no arms; build 212: bent legs that carry its weight, sag),
    // rolling ahead along its hulls at 2 m/s and sliding sideways at 0.3 m/s. Its wheels roll with the rolling friction and grip across with the frame's, its pins drag at half the frame's (test/cpu_step.js's frOf)
    const cutD = { y: NaN, cut: 0, pieces: 0, nose: 0, noseJ: 0 }; // build 187, how 'debris': the nosedive with the nose's last 0.12 m cut off, so the nose meets the floor as a piece of its own
    if (bumps) { roll.th = bumpHome(O, St, Wn); roll.V0 = [0, BUMP.speed, 0]; } // build 198
    else if (wheels) {
      const S = F.world.sit(St), th = S.th, low = S.low; let M = 0; for (let i = 0; i < n; i++) M += O.m[i]; roll.th = th; roll.sag = M * g / (Wn.leg * (St.wheels.length + St.pins.length)); // build 198: the pitch and the lowest point with the wheels' rims (proc/world.js's sit)
      F.cpuStep.home(O, { v: roll.V0, q: S.q, c: [0, 0, Wn.ground - roll.sag - low] });
      St.pins.forEach((j, i) => { O.und[j] = [1, 0.7, 0.4, 0.93, 0.05][i % 5]; }); // build 212: the pins as the spider's new ones, which stand under the ground by the legs' bend and take the weight slowly, each at another share of its time
      for (let i = 0; i < 4 * n; i++) O.q[i] = Math.fround(O.q[i]); // the turns as the GPU holds them
    } else if (dive) { // build 178: the nosedive (tools/dive_test.js; Tony, 2026-12-16, 08:48): the keel straight down, the plane at 10 m/s, its lowest joint 1 mm over the floor. The hit's first slots are an impact's substeps
      const P = St.pos, th = -Math.PI / 2, low = F.world.sit(St, null, th).low; // build 198: a wheel's rim counts
      F.cpuStep.home(O, { v: [0, 0, -10], q: [Math.sin(th / 2), 0, 0, Math.cos(th / 2)], c: [0, 0, Wn.ground + 0.001 - low] });
      for (let i = 0; i < 4 * n; i++) O.q[i] = Math.fround(O.q[i]);
      if (debris) { // a plane between two of the joints' stations along the hulls, past the nose's last 0.12 m: every stick across it snaps, and the search runs to its end
        const ys = Array.from(new Set(Array.from({ length: n }, (_, i) => Math.round(P[i * 4 + 1] * 1e6)))).sort((a, b) => a - b).map((v) => v * 1e-6), yq = ys[ys.length - 1] - 0.12;
        let k0 = 0; while (k0 + 1 < ys.length && ys[k0 + 1] <= yq) k0++; cutD.y = 0.5 * (ys[k0 + 1] + ys[Math.min(ys.length - 1, k0 + 2)]);
        for (let k = 0; k < St.nS; k++) { const a = P[St.lnk[k * 4] * 4 + 1], b = P[St.lnk[k * 4 + 1] * 4 + 1]; if ((a - cutD.y) * (b - cutD.y) < 0) { O.brk[k] |= 4; cutD.cut++; } }
        F.cpuStep.settle(O); const Ls = F.cpuStep.rigidPieces(O); cutD.pieces = Ls.length; let top = -1; for (let i = 0; i < n; i++) if (top < 0 || P[i * 4 + 1] > P[top * 4 + 1]) top = i; cutD.nose = O.pc.lab[top]; for (let i = 0; i < n; i++) if (O.pc.lab[i] === cutD.nose) cutD.noseJ++;
      }
    } else for (let i = 0; i < n; i++) { O.x[i * 3 + 1] = Math.fround(St.pos[i * 4 + 1] + dy); for (let c = 0; c < 3; c++) O.v[i * 3 + c] = v0[c]; }
    setHistory(O); // a throw: a set, every joint as if it had always moved at v0 (or the plane on its wheels)
    F.engine.load(E, St);
    const TURN = NEAR / Math.min(St.wheelR, ...(Wn.caps || []).map((c) => c.r)); // build 329: how far (rad) a contact's normal may stand from the CPU step's: what a gap of NEAR in its place turns it by on the thinnest wood
    for (let s = 1; s <= slots; s++) {
      const inp = { acc: [0, 0, -g], kick: null, keep: true }, snap = saveO(O);
      const g0 = await gpu(s, cut.start, ['xc', 'ctl']), g1 = await gpu(s, cut.dz1, ['xc', 'qc', 'dz']), g2 = await gpu(s, cut.line1, ['xc', 'ctl', 'pcf']), g3 = await gpu(s, cut.dz2, ['xc', 'qc', 'dz']), g2b = await gpu(s, cut.line2, ['ctl', 'pcf']); // g2b (build 188): each piece's length of round 2
      const gF = await gpu(s, -1, ['pos', 'vel', 'old', 'trn', 'ctl', 'mrk', 'sum', 'pcf']), gB = await gpu(s, cut.press - 1, ['pos', 'vel', 'old', 'yb']), g4 = await gpu(s, cut.rdz, ['xc', 'qc', 'dz']); way = 3; const gR = await gpu(s, -1, ['pos', 'vel', 'mrk', 'sum']); way = 0; { let d = 0; for (const k of ['pos', 'vel']) for (let i = 0; i < gF[k].length; i++) if (gF[k][i] !== gR[k][i]) d++; const a = new Uint32Array(gF.mrk), b = new Uint32Array(gR.mrk); for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++; if ((new Uint32Array(gR.sum)[14] & F.LAYOUT.flag.calm) === 0) readyN++; readyX = Math.max(readyX, d); } // gR (build 385): the same slot as a step that is ready for a hit: it has a contact, or one came just before, so it takes all of the solve, to the same bits
      // gB: the slot's end before the pressed points stop; g4 (build 183): the end's rigid correction
      const Ls = F.cpuStep.rigidPieces(O), Lc = F.cpuStep.piecesOf(O, 1), pfG = (L) => (9 * n + 2 * St.nL + 3 * L) * 4, lens = (pf, Lz) => { const r = new Float64Array(n).fill(NaN); for (const L of Lz) r[L] = pf[pfG(L) + 8]; return r; }, rls = lens(gF.pcf, Ls); // build 187: each piece's length (pickP's), by its label
      const als = [lens(g2.pcf, Lc), lens(g2b.pcf, Lc)]; // build 188: each piece's own length of each round's coarse correction (every piece, a lone joint too)
      const ref = F.cpuStep.step(O, inp), after = saveO(O), pg = { b: gF.ctl[12], bo: gF.ctl[69], al: [gF.ctl[14], gF.ctl[13]], als: als, rl: gF.ctl[15], rls: rls }, gdt = new Float32Array(gF.sum)[12], grows = new Uint32Array(gF.sum)[13] & 255, gm = new Uint32Array(gF.mrk);
      let cmp = ref, cx = after; const sameP = pg.b === ref.b && (ref.Go.length === 0 || pg.bo === ref.bo) && pg.al.every((a, r) => a === ref.al[r]) && pg.rl === ref.rl && (!ref.rls || Ls.every((L) => pg.rls[L] === ref.rls[L])) && pg.als.every((A, r) => Lc.every((L) => A[L] === (ref.als[r] || [])[L]));
      if (!sameP) { loadO(O, snap); cmp = F.cpuStep.step(O, Object.assign({}, inp, { path: pg })); cx = saveO(O); }
      const pr = pressGap(gB, gF); worstV = Math.max(worstV, pr.dv, pr.dh); worstM = Math.max(worstM, pr.dx); const okR = pr.dn <= TURN && pr.dv <= pr.vb && pr.dh <= pr.vb && pr.dx <= 1e-8 + (bumps ? pr.vb / F.TIME.rate : 0); // f32's rounding of the speeds that the stop handles (build 179: builds 119 to 178 held 1e-5 m/s, a few m/s's, and the matchstick plane's tree hit stops a joint from 5 m/s within 1.2e-5), and of a move of a few mm
      O.brk.set(snap.brk); O.pc.lab.set(snap.pc.lab); O.pc.main = snap.pc.main; O.gone.set(snap.gone); // build 187: and the pieces as the slot's step had them (the search runs after the slot's breaks)
      // O holds the last CPU run's end (cx) and its contacts, with the breaks as the slot's step had them (its glue from the slot's start): for the GPU's line and the breaks' tests
      const why = []; let dmax = 0; // the GPU's choices, each from its own G by its own rule, and its G along each correction against the CPU step's exact G there (in its tie bands)
      { // the start: its own rule on its own G, and a point other than the CPU step's by the CPU step's exact G on its own start line, within the GPU's band and f32's
        const Gs = [g0.ctl[16], g0.ctl[17], g0.ctl[18], g0.ctl[19], g0.ctl[20]], Tg = 2 * Math.sqrt(g0.ctl[23]), low = Math.min(...Gs); let b = 0; STARTS.forEach((bb, p) => { if (Gs[p] <= low + Tg) b = bb; });
        if (b !== pg.b) why.push('its start ' + pg.b + ' is not its own rule\'s ' + b);
        if (pg.b !== ref.b) { const N = Math.max(ref.t1 * 536870912, Tg), pi = STARTS.indexOf(pg.b); if (!(ref.G[pi] - ref.low <= Tg + N)) why.push('its start is ' + (ref.G[pi] - ref.low).toExponential(2) + ' over the least, past the bands (' + (Tg + N).toExponential(2) + ')'); }
        // build 213: a point within the bands of the least is as good as any other one there, so the check no longer asks why the GPU left a point nearer the free motion. In the debris' free fall the five points' G agree to 1e-15 J, and the GPU's rounding (up to 3e-10 J on the software GPU, where its band is 2.5e-10)
        // picks among them: on the phone at build 212 it left the point 1 in one slot, and the check called that wrong. N: the rounding of a difference of two sums, by the GPU's own band where the CPU step's is less (a frame with no strain)
      }
      [[g1, g2, g2.ctl], [g3, g2b, gF.ctl]].forEach(([gr, gl, c], r) => { // each round: its own rule on its own G, and its step by the CPU step's exact G along the GPU's own correction, within the GPU's band and f32's.
        // Build 188: each piece's own (pickP's G and length at pfG, after the round's lineW), against the CPU step's exact G of the piece along the GPU's own correction
        const ctEnd = O.ct; if (cmp.st && cmp.st.cts) O.ct = cmp.st.cts[r]; // build 180: the round's own contacts (a round's search may add some)
        const xg = places(gr.xc), qg = Float64Array.from(gr.qc), dg = corr(gr.dz);
        for (const L of Lc) {
          const o = pfG(L), Gg = [gl.pcf[o], gl.pcf[o + 1], gl.pcf[o + 2], gl.pcf[o + 3], gl.pcf[o + 4], gl.pcf[o + 5]], Tg = 2 * Math.sqrt(gl.pcf[o + 7]), Lx = F.cpuStep.pieceLineAt(O, xg, qg, dg, ref.hh, LEN, L), Ge = Lx.G, T = Lx.tie32, al = pg.als[r][L], nm = 'round ' + (r + 1) + (L === O.pc.main ? '' : ', piece ' + L);
          let a = 0; for (let p = 1; p < LEN.length; p++) if (Gg[p] <= Gg[0] + Tg) { a = LEN[p]; break; }
          if (a !== al) why.push(nm + '\'s step ' + al + ' is not its own rule\'s ' + a);
          for (let p = 1; p < LEN.length; p++) { const de = Ge[p] - Ge[0]; if (LEN[p] === al && !(de <= Tg + T)) why.push(nm + '\'s step ' + LEN[p] + ' raises G by ' + de.toExponential(2) + ' along its own correction, past the bands (' + (Tg + T).toExponential(2) + ')'); if (LEN[p] > al && !(de > Tg - T)) why.push(nm + ' passed over the step ' + LEN[p] + ', which changes G by ' + de.toExponential(2) + ' along its own correction'); }
          let d = 0; for (let p = 1; p < LEN.length; p++) d = Math.max(d, Math.abs((Gg[p] - Gg[0]) - (Ge[p] - Ge[0])) / T); dmax = Math.max(dmax, d); // reported: the GPU's G against the exact G along the same correction, in f32 tie bands
        }
        if (Lc.includes(O.pc.main) && pg.als[r][O.pc.main] !== pg.al[r]) why.push('round ' + (r + 1) + ': the plane\'s step in ctl ' + pg.al[r] + ' is not its own in pcf ' + pg.als[r][O.pc.main]);
        O.ct = ctEnd;
      });
      if (ref.contacts > 0 && !ref.hold) { // build 183: the end's rigid correction, its own rule on its own G, and its length by the CPU step's exact G along the GPU's own correction, as each round's. Build 187: each piece's
        const xg = places(g4.xc), qg = Float64Array.from(g4.qc), dg = corr(g4.dz); let d = 0;
        for (const L of Ls) { // each piece's G (pickP's, at pfG(L)) and its length, against the CPU step's exact G of the piece along the GPU's own correction
          const o = pfG(L), Gg = [gF.pcf[o], gF.pcf[o + 1], gF.pcf[o + 2], gF.pcf[o + 3], gF.pcf[o + 4], gF.pcf[o + 5]], Tg = 2 * Math.sqrt(gF.pcf[o + 7]), Lx = F.cpuStep.pieceLineAt(O, xg, qg, dg, ref.hh, LEN, L), Ge = Lx.G, T = Lx.tie32, nm = L === O.pc.main ? 'the plane' : 'piece ' + L;
          let a = 0; for (let p = 1; p < LEN.length; p++) if (Gg[p] <= Gg[0] + Tg) { a = LEN[p]; break; }
          if (a !== pg.rls[L]) why.push(nm + '\'s rigid correction\'s length ' + pg.rls[L] + ' is not its own rule\'s ' + a);
          for (let p = 1; p < LEN.length; p++) { const de = Ge[p] - Ge[0]; if (LEN[p] === pg.rls[L] && !(de <= Tg + T)) why.push(nm + '\'s rigid correction\'s length ' + LEN[p] + ' raises its G by ' + de.toExponential(2) + ' along its own correction, past the bands (' + (Tg + T).toExponential(2) + ')'); }
          for (let p = 1; p < LEN.length; p++) d = Math.max(d, Math.abs((Gg[p] - Gg[0]) - (Ge[p] - Ge[0])) / T);
          rigidN++; if (pg.rls[L] > 0) rigidTaken++; if (L !== O.pc.main) { rigidOther++; if (pg.rls[L] > 0) rigidOtherTaken++; }
        }
        if (Ls.includes(O.pc.main) && pg.rls[O.pc.main] !== pg.rl) why.push('the plane\'s length in ctl ' + pg.rl + ' is not its own in pcf ' + pg.rls[O.pc.main]);
        dmax = Math.max(dmax, d);
        const own = F.cpuStep.rigidMove(O, places(g4.xc), Float64Array.from(g4.qc), ref.hh), gd = corr(g4.dz); let big = 0, rg = 0; // the CPU's rigid move from the GPU's own places and turns, against the GPU's (rsolve's)
        for (let i = 0; i < n; i++) { big = Math.max(big, Math.hypot(own[i * 6], own[i * 6 + 1], own[i * 6 + 2])); rg = Math.max(rg, Math.hypot(own[i * 6] - gd[i * 6], own[i * 6 + 1] - gd[i * 6 + 1], own[i * 6 + 2] - gd[i * 6 + 2])); }
        const cgap = Math.max(gap(g1.dz, 8, cmp.st.dz[0], 6), gap(g3.dz, 8, cmp.st.dz[1], 6)); // build 198: the slot's own coarse corrections' gaps from the CPU step's (their f32 rounding). The rigid move is one more correction of the same f32 solve, so it may stand that far apart
        // too: build 198's short run had a wheels slot whose rigid move of 0.689 um stood 0.010 um apart (1.45%), where its coarse corrections stood 0.09 and 0.10 um apart. Up to build 197 the floor was 1 nm. Build 209: on the mesh 1 um, a few of the 0.24 um to which the GPU holds a contact's height there (vb above)
        rigidGap = Math.max(rigidGap, rg); rigidBig = Math.max(rigidBig, big); if (rg > Math.max(RIGID_GAP * big, cgap, bumps ? 1e-6 : 0) + 1e-9) why.push('the rigid move from its own places ' + (rg * 1e6).toFixed(3) + ' um from the CPU step\'s of ' + (big * 1e6).toFixed(3) + ' um (the coarse corrections ' + (cgap * 1e6).toFixed(3) + ' um apart)');
      }
      worstD = Math.max(worstD, dmax); if (!sameP && why.length === 0) other++;
      const gp = gF.pos, gt = gF.trn, jg = (i) => Math.max(Math.abs(gp[i * 8] + gp[i * 8 + 4] - cx.x[i * 3]), Math.abs(gp[i * 8 + 1] + gp[i * 8 + 5] - cx.x[i * 3 + 1]), Math.abs(gp[i * 8 + 2] + gp[i * 8 + 6] - cx.x[i * 3 + 2]));
      const a1 = pg.al[0], a2 = pg.al[1], dS = gap(places(g0.xc), 3, cmp.st.start, 3), dW = gap(places(g1.xc), 3, cmp.st.sweep[0], 3), d1 = gap(g1.dz, 8, cmp.st.dz[0], 6), dL = gap(places(g2.xc), 3, cmp.st.line[0], 3), d2 = gap(g3.dz, 8, cmp.st.dz[1], 6);
      let dX = 0, far = 0; for (let i = 0; i < n; i++) { const d = jg(i); dX = Math.max(dX, d); if (d > NEAR) far++; }
      const okX = far <= few; if (okX) inBound++; worstX = Math.max(worstX, dX); worstF = Math.max(worstF, far);
      let dLg = 0; for (let i = 0; i < n; i++) { dLg = Math.max(dLg, Math.abs(gp[i * 8 + 7] - cx.sink[i])); legMax = Math.max(legMax, cx.sink[i]); } legGap = Math.max(legGap, dLg); for (let i = 0; i < n; i++) if (St.gearKind[i]) newGap = Math.max(newGap, Math.abs(gF.trn[i * 8 + 7] - cx.und[i])); if (newGap > 1e-5) why.push('a new leg\'s time is ' + newGap.toExponential(1) + ' off the CPU step\'s'); if (dLg > NEAR) why.push('a leg bent ' + um(dLg) + ' um from the CPU step\'s bend'); // build 212: how far the ground bends each leg, for the draw (press)
      const diff = [], bad = []; // the sticks and squares whose breaks differ, each tested at its own edge: the CPU step's end of the slot on the GPU's path, its breaks before this slot's
      for (let k = 0; k < E.m; k++) if (gm[k] !== cx.brk[k]) diff.push(k);
      const peelGap = (s, e) => { // a peel's gaps: its pull's from its ties' corners (2 k (the gaps at its corners) / d, half from each tie), and cos a's from the paper's way (its corners' gaps) and the glued face's (its ends' turns), both square to the stick
        const c = (t) => St.sq[s * 8 + (t & 3)], k = St.sq[s * 8 + 4 + e], i = St.lnk[k * 4], j = St.lnk[k * 4 + 1], b = cx.brk[k], X = cx.x, P = po[4 + e], cs = po[8 + e];
        if (po[17] === e) { const kT = St.k64[St.nS + 2 * s], dPb = 2 * kT * (jg(c(0)) + jg(c(1)) + jg(c(2)) + jg(c(3))) / (Math.min(St.L64[St.nS + 2 * s], St.L64[St.nS + 2 * s + 1]) / 3); return (2 * po[16] * dPb + dPb * dPb) / (4 * kT); } // build 148, a band's weaker edge: its peel is P^2 / (4 k) less its glue's, and its pull's gap comes from its corners' gaps over the shortest of its lines (a third of a diagonal is shorter than each)
        const dP = 0.5 * [0, 1].reduce((a, w) => { const t = St.nS + 2 * s + w; return a + 2 * St.k64[t] * (jg(St.lnk[t * 4]) + jg(St.lnk[t * 4 + 1])) / St.L64[t]; }, 0);
        const r = [0, 1, 2].map((t) => X[j * 3 + t] - X[i * 3 + t]), rl = Math.hypot(...r), dr = 2 * (jg(i) + jg(j)) / rl, v = [0, 1, 2].map((t) => 0.5 * (X[c(e + 3) * 3 + t] - X[c(e) * 3 + t] + X[c(e + 2) * 3 + t] - X[c(e + 1) * 3 + t]));
        const vr = (v[0] * r[0] + v[1] * r[1] + v[2] * r[2]) / rl, vp = Math.sqrt(Math.max(1e-30, v[0] * v[0] + v[1] * v[1] + v[2] * v[2] - vr * vr)), dv = 0.5 * (jg(c(0)) + jg(c(1)) + jg(c(2)) + jg(c(3)));
        const u = [0, 0, 0], ru = new Float64Array(3); let du = 0;
        for (let end = 0; end < 2; end++) if (!(b & (1 << end))) { const J = end === 0 ? i : j; F.energy.rot(cx.q, J * 4, St.su[s * 12 + e * 3], St.su[s * 12 + e * 3 + 1], St.su[s * 12 + e * 3 + 2], ru, 0); for (let t = 0; t < 3; t++) u[t] += ru[t]; du += ang(gt, J * 8, cx.q, J * 4); } // the glued face's way, and its gap from the turns' gaps
        const ur = (u[0] * r[0] + u[1] * r[1] + u[2] * r[2]) / rl, up = Math.sqrt(Math.max(1e-30, u[0] * u[0] + u[1] * u[1] + u[2] * u[2] - ur * ur));
        const dc = 2 * (dv + 2 * Math.hypot(...v) * dr) / vp + 2 * (du + 2 * Math.hypot(...u) * dr) / up; // each way square to the stick (|d(a - (a . r) r)| <= |da| + 2 |a| |dr|), then normalized (|a/|a| - b/|b|| <= 2 |a - b| / |a|)
        return dP * (1 - cs) + P * dc + dP * dc;
      };
      for (const k of diff) {
        if (k >= St.nS) { const s = k - St.nS, x = gm[k] ^ cx.brk[k], ed = []; F.cpuStep.peelOf(O, s, po); F.cpuStep.shapeOf(O, s, 0, ed); const lost = ed.some((q) => Math.abs(q[0]) <= jg(q[1]) + jg(q[2])); for (let e = 0; e < 4; e++) if (x & (1 << e)) { const band = peelGap(s, e); if (!(Math.abs(po[e]) <= band) && !lost) bad.push('square ' + s + ' edge ' + e + ': its peel ' + (isNaN(po[e]) ? 'none (no test)' : po[e].toExponential(2) + ' J/m2 from the paper\'s peel energy') + ', the gaps ' + band.toExponential(2)); else brkTies++; } continue; } // a paper square: each edge whose peel differs. Build 221: lost: one of its lengths lies as near to the limit of its shape as its joints' gaps
        const i = St.lnk[k * 4], j = St.lnk[k * 4 + 1], Lk = St.L64[k], x = gm[k] ^ cx.brk[k]; F.cpuStep.brkOf(O, k, bo);
        const pb = St.k64[k] * (jg(i) + jg(j)), pullNear = !isNaN(bo[5]) && Math.abs(bo[5]) <= pb, pullSay = ', its pull ' + (isNaN(bo[5]) ? 'none (an end already broken)' : bo[5].toExponential(2) + ' N from the weaker end\'s grip') + ', the gaps ' + pb.toExponential(2); // the pull's gap: the stick's stiffness times its ends' gaps
        for (let e = 0; e < 2; e++) if (x & (1 << e)) { const J = e === 0 ? i : j, band = (jg(i) + jg(j)) / Lk + ang(gt, J * 8, cx.q, J * 4); if (!(Math.abs(bo[e]) <= band) && !(pullNear && bo[6] === e)) bad.push('stick ' + k + ' end ' + 'ij'[e] + ': its bend ' + bo[e].toExponential(2) + ' rad from its edge, the gaps ' + band.toExponential(2) + pullSay); else brkTies++; }
        if ((x & 24) && !(x & 3)) { if (pullNear || Math.abs(bo[0]) <= (jg(i) + jg(j)) / Lk + ang(gt, i * 8, cx.q, i * 4) || Math.abs(bo[1]) <= (jg(i) + jg(j)) / Lk + ang(gt, j * 8, cx.q, j * 4)) brkTies++; else bad.push('stick ' + k + ' cracked by pull on one side and by bend on the other' + pullSay); } // the same end broken, one way by its pull and the other by its bend
        if (x & 128) { F.cpuStep.offTest(O, k, ot5); const bd = [(jg(i) + jg(j)) / Lk + ang(gt, i * 8, cx.q, i * 4), (jg(i) + jg(j)) / Lk + ang(gt, j * 8, cx.q, j * 4), ang(gt, i * 8, cx.q, i * 4) + ang(gt, j * 8, cx.q, j * 4), pb, pb]; if (ot5.some((v, t) => Math.abs(v) <= bd[t])) brkTies++; else bad.push('stick ' + k + ' too far off its design to glue: its tests ' + Array.from(ot5).map((v) => v.toExponential(2)).join(', ') + ' from their limits, the gaps ' + bd.map((v) => v.toExponential(2)).join(', ')); } // build 189: B_OFF (offs), each test at its own edge
        if (x & 4) { const t = bo[4], kc = O.ct && O.ct.srow[k] >= 0 ? O.ct.ek[O.ct.srow[k]] : 0, bm = kc * ((1 - t) * jg(i) + t * jg(j)) * t * (1 - t) * Lk; if (!(Math.abs(bo[2]) <= bm) && !(Math.abs(bo[7]) <= pb)) bad.push('stick ' + k + ' snap: its moment ' + (isNaN(bo[2]) ? 'none (no contact)' : bo[2].toExponential(2) + ' N m from the wood\'s') + ', the gaps ' + bm.toExponential(2) + ', its push along its length ' + bo[7].toExponential(2) + ' N from 60 N, the gaps ' + pb.toExponential(2)); else brkTies++; } // the push's gap: the contact's stiffness times the point's place gap; build 186, the push along its length: the stick's stiffness times its ends' gaps, as the pull's
      }
      loadO(O, after); // the next slot starts from the CPU step's own
      nbr += ref.breaks; dts.push(ref.dt);
      const okS = Math.abs(gdt - ref.dt) <= 1e-7 && grows === Math.min(ref.contacts, 255), okP = why.length === 0, okB = bad.length === 0;
      if (!(okS && okP && okB && okR)) same = false;
      rows.push('slot ' + s + ' GPU ' + (gdt * 120).toFixed(2) + ' h, ' + grows + ' contacts, ' + path(pg.b, pg.al, pg.rl) + (okP ? '' : ' (WRONG: ' + why.join(', ') + ')') + ', its G along its corrections within ' + dmax.toFixed(1) + ' f32 tie bands of the exact | CPU ' + (ref.dt * 120).toFixed(2) + ' h, ' + ref.contacts + ' contacts, ' + (sameP ? 'the same path' : path(ref.b, ref.al) + ' (the GPU\'s corrections lead it another way)') + ', ' + ref.breaks + ' new breaks' +
        ' | gaps um: the start ' + um(dS) + ', the first sweep ' + um(dW) + ', correction 1 ' + um(d1) + ' at ' + a1 + ' (after it ' + um(dL) + '), correction 2 ' + um(d2) + ' at ' + a2 + ', the places ' + um(dX) + ' at the farthest joint, ' + far + ' joints past ' + um(NEAR) + ' (at most ' + few + ')' + (okX ? '' : ' (WRONG)') +
        ' | breaks that differ ' + diff.length + (bad.length ? ' (WRONG: ' + bad.join(', ') + ')' : diff.length ? ' (at their edges)' : '') +
        ' | each contact\'s normal within ' + pr.dn.toExponential(1) + ' rad of the CPU step\'s (at most ' + TURN.toExponential(1) + ') | pressed points ' + pr.N + ', the GPU\'s stop against the CPU step\'s on its end: velocities ' + pr.dv.toExponential(1) + ' m/s, the history\'s ' + pr.dh.toExponential(1) + ' m/s (within ' + pr.vb.toExponential(1) + '), its places ' + pr.dx.toExponential(1) + ' m' + (okR ? '' : ' (WRONG)'));
    }
    const lg = { done: false, K1: -1, K2: -1, d1: 0, d2: 0, dz: 0, flat: 0, sq: -1, dt: 0 }; // build 149: a loose square meets the ground (spec 5.4; particle/frame.wgsl's ploose)
    if (wheels) { let M = 0; for (let i = 0; i < n; i++) { M += O.m[i]; for (let c = 0; c < 3; c++) roll.V[c] += O.m[i] * O.v[i * 3 + c]; } for (let c = 0; c < 3; c++) roll.V[c] /= M; for (let j = 0; j < n; j++) if (St.gearKind[j] && O.x[j * 3 + 2] - (St.gearKind[j] === 1 ? F.PHYS.build.gear.radius : 0) < Wn.ground + Wn.margin) roll.on++;
      way = 2; for (const s of [slots + 1, slots + 2]) { const q = (await gpu(s, -1, ['pos'])).pos; F.cpuStep.step(O, { acc: [0, 0, -g], kick: null, calm: 2 }); for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) lightX = Math.max(lightX, Math.abs(q[i * 8 + c] + q[i * 8 + 4 + c] - O.x[i * 3 + c])); }
      two = true; for (const s of [slots + 3, slots + 4]) { const q = (await gpu(s, -1, ['pos'])).pos; F.cpuStep.step(O, { acc: [0, 0, -g], kick: null, calm: 2, far: true }); for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) twoX = Math.max(twoX, Math.abs(q[i * 8 + c] + q[i * 8 + 4 + c] - O.x[i * 3 + c])); } two = false; way = 0; } // build 288: and on its wheels in two slots of two steps. build 198: a wheel's rim, its radius under its joint
    else if (!dive) { // One whole square of the plane's upper skin with every edge peeled by hand. Its state is set by hand: 10 um over the ground, tilted 20 degrees, on its way down at 0.5 m/s. One slot of the
      // GPU's (the plane's next slot) stands against the CPU step's paper() from the GPU's own state: it lies flat on the ground and rests. One slot more: it stays
      const CS = F.cpuStep, PP = CS.PP, nS = St.nS, cc = new Float64Array(12); let sq = -1;
      for (let s = 0; s < St.nQ && sq < 0; s++) if (St.sq[s * 8 + 7] !== F.frame.NONE && O.brk[nS + s] === 0 && St.side[s * 3 + 2] > 0.9 && [0, 1, 2, 3].every((e) => (O.brk[St.sq[s * 8 + 4 + e]] & 39) === 0)) sq = s;
      if (sq >= 0) {
        const j0 = St.sq[sq * 8], Lb = St.L64[St.sq[sq * 8 + 5]], a = 20 * Math.PI / 180, row = new Float32Array(PP), h = 1 / F.TIME.rate, m0 = O.brk[nS + sq], o = sq * PP, want = ['pos', 'old', 'trn', 'mrk', 'pap', 'pcs'];
        const off = [0.01, 0.02, Wn.ground + 0.5 * Lb * Math.sin(a) + 0.00001 - O.x[j0 * 3 + 2]], v = [0.1, 0, -0.5]; // 10 um over the ground: a slot of 1/32 of a step takes it 130 um down
        for (let t = 0; t < 3; t++) { row[t] = off[t]; row[4 + t] = v[t]; row[8 + t] = off[t] - h * v[t]; } row[3] = 9; row[12] = 1; row[19] = h; row[21] = Math.cos(a); row[22] = Math.sin(a); row[16] = 2; // E1 along x, E2 tilted up, a spin of 2 rad/s about x
        const rd = async () => { const enc = dev.createCommandEncoder(), b = dev.createBuffer({ size: E.papBytes, usage: U.MAP_READ | U.COPY_DST }); enc.copyBufferToBuffer(E.buf.pap, 0, b, 0, E.papBytes); dev.queue.submit([enc.finish()]); await b.mapAsync(GPUMapMode.READ); const f = new Float32Array(b.getMappedRange().slice(0)); b.destroy(); return f; };
        const twin = (r, before) => { // the CPU step's paper() from the GPU's own end of the slot, and the flaps before it
          const Ox = { St: St, x: places(r.pos), xm: new Float64Array(n * 3), q: new Float64Array(n * 4), brk: new Uint32Array(r.mrk), pc: { lab: new Uint32Array(r.pcs.buffer) }, pap: Float64Array.from(before), cnt: O.cnt, W: { ground: Wn.ground } };
          for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) Ox.xm[i * 3 + c] = r.old[i * 12 + c] + r.old[i * 12 + 4 + c]; for (let c = 0; c < 4; c++) Ox.q[i * 4 + c] = r.trn[i * 8 + c]; }
          CS.paper(Ox, r.old[n * 12], [0, 0, -g], null); let d = 0; for (let t = 0; t < PP; t++) d = Math.max(d, Math.abs(r.pap[o + t] - Ox.pap[o + t])); return { d: d, K: Ox.pap[o + 3], Ox: Ox };
        };
        O.brk[nS + sq] = 15; dev.queue.writeBuffer(E.buf.pap, o * 4, row);
        const p0 = await rd(), r1 = await gpu(slots + 1, -1, want), t1 = twin(r1, p0); lg.K1 = r1.pap[o + 3] === t1.K ? t1.K : -1; lg.d1 = t1.d; lg.dt = r1.old[n * 12];
        CS.paperCorners(St, Float64Array.from(r1.pap), sq, t1.Ox.x, t1.Ox.xm, 1, cc); for (let e = 0; e < 4; e++) lg.dz = Math.max(lg.dz, Math.abs(cc[e * 3 + 2] - Wn.ground)); lg.flat = Math.max(Math.abs(r1.pap[o + 14]), Math.abs(r1.pap[o + 22]), Math.hypot(r1.pap[o + 4], r1.pap[o + 5], r1.pap[o + 6]), Math.hypot(r1.pap[o + 16], r1.pap[o + 17], r1.pap[o + 18]));
        const r2 = await gpu(slots + 1, -1, want), t2 = twin(r2, r1.pap); lg.K2 = r2.pap[o + 3] === t2.K ? t2.K : -1; lg.d2 = t2.d; // the same slot again, from the square at rest: its place in the world stays as its first corner's joint moves
        O.brk[nS + sq] = m0; lg.sq = sq; lg.done = true;
      }
    }
    const lgOk = floor || (lg.done && lg.K1 === 10 && lg.K2 === 10 && lg.d1 < 1e-6 && lg.d2 < 1e-6 && lg.dz < 1e-6 && lg.flat === 0);
    freed(G, E);
    const along = roll.V[1] * Math.cos(roll.th) + roll.V[2] * Math.sin(roll.th), tS = slots / F.TIME.rate, gA = (roll.V0[1] - along) / tS / g, gX = (roll.V0[0] - roll.V[0]) / tS / g; // build 176: each speed's fall in g over the 8 slots
    const rollOk = !wheels || bumps || (gA > 0 && gA < 0.2 && gX > 0.2 && roll.on >= 6); // ahead the wheels roll (0.08) and the pins drag (0.25), so it slows at under 0.2 g; across the wheels grip (0.5), so its slide slows at over 0.2 g
    const okReady = readyX === 0 && readyN === slots, readyLine = '. Sent as steps that are ready for a hit (build 385) they are the same ' + slots + ' slots' + (okReady ? ' to the last bit' : ': ' + readyN + ' took all of the solve, and up to ' + readyX + ' numbers differ: WRONG'), ok = same && inBound === slots && lgOk && rollOk && okReady && !(lightX > NEAR) && !(twoX > NEAR);
    if (bumps) { // build 198: the CPU step's own plane after the slots: its rims and its pin tips on the mesh, no leg bent past BUMP.sink (build 212)
      const rm = rims(St, Wn, O.x, new Float64Array(2)), mp = new Float64Array(4), rw = F.PHYS.build.gear.radius; let on = 0;
      for (let i = 0; i < n; i++) { const k = St.gearKind[i]; if (!k) continue; const m = F.world.meshPlane(Wn.mesh, O.x[i * 3], O.x[i * 3 + 1], O.x[i * 3 + 2] - Wn.ground, k === 1 ? rw : 0, mp); if (m && m[3] < Wn.margin) on++; }
      const okB = ok && rm[0] <= BUMP.sink && on >= 2;
      const rl = 'the plane on its wheels down the bumpy fall (build 198): ' + n + ' joints at ' + (roll.th * 180 / Math.PI).toFixed(2) + ' degrees (its stance on a fall of ' + (BUMP.fall * 180 / Math.PI).toFixed(0) + ' degrees), each wheel\'s rim and pin tip 0.5 mm or more over the mesh, at ' + BUMP.speed + ' m/s down the fall. After 8 slots the ground bends the CPU step\'s legs by ' + (rm[0] * 1000).toFixed(3) + ' mm at the most (at most ' + (BUMP.sink * 1000).toFixed(1) + '), and ' + on + ' of its ' + (St.wheels.length + St.pins.length) + ' wheels and pins touch it' + (rm[0] <= BUMP.sink && on >= 2 ? '' : ' (WRONG)');
      det.push('the bumps: each GPU slot from the CPU step\'s state against the CPU step, ' + rl + ': ' + rows.join(' | '));
      return { ok: okB, line: 'bumps: 8 GPU slots of the game\'s plane on its wheels down a bumpy fall against the CPU step\'s on the same path: all but ' + few + ' of the ' + n + ' joints within ' + um(NEAR) + ' um in ' + inBound + ' of ' + slots + ' (the farthest joint ' + um(worstX) + ' um, at most ' + worstF + ' joints past it)' + (same ? '' : ', a slot WRONG (see the details)') + readyLine + ' | ' + rl };
    }
    if (wheels) {
      const rl = 'the plane on its wheels (build 176): ' + n + ' joints, set at ' + (roll.th * 180 / Math.PI).toFixed(2) + ' degrees on its gear, its legs bent ' + (roll.sag * 1000).toFixed(1) + ' mm by its weight, at ' + roll.V0[1] + ' m/s ahead and ' + roll.V0[0] + ' m/s sideways. After 8 slots the CPU step\'s plane rolls ahead at ' + along.toFixed(3) + ' m/s (it slows at ' + gA.toFixed(3) + ' g) and slides sideways at ' + roll.V[0].toFixed(3) + ' m/s (' + gX.toFixed(3) + ' g), on ' + roll.on + ' of its ' + (St.wheels.length + St.pins.length) + ' wheels and pins' + (rollOk ? '' : ' (WRONG: ahead it should slow at under 0.2 g, and its slide at over 0.2 g)');
      det.push('the wheels: each GPU slot from the CPU step\'s state against the CPU step, ' + rl + ': ' + rows.join(' | '));
      return { ok: ok, line: 'wheels: 8 GPU slots of the game\'s plane on its wheels against the CPU step\'s on the same path: all but ' + few + ' of the ' + n + ' joints within ' + um(NEAR) + ' um in ' + inBound + ' of ' + slots + ' (the farthest joint ' + um(worstX) + ' um, at most ' + worstF + ' joints past it), and within ' + um(lightX) + ' um in two slots of a plane that rolls (build 247: one round of the solve), and ' + um(twoX) + ' um in two more slots of two steps each (build 288), each leg\'s bend within ' + um(legGap) + ' um (the most ' + (legMax * 1000).toFixed(2) + ' mm), and ' + (bumps ? '' : 'the ' + St.pins.length + ' pins as new legs, which take the weight slowly, ') + 'each leg\'s time within ' + newGap.toExponential(1) + ' of its share' + (same ? '' : ', a slot WRONG (see the details)') + readyLine + ' | ' + rl };
    }
    if (debris) { // build 187: each piece's rigid correction on the floor, the tail a piece of its own
      const okD = ok && cutD.pieces >= 2 && rigidOtherTaken > 0; // the tail takes its own correction, and its length in some slot
      const dl = 'the nosedive with its nose cut off (build 187): ' + n + ' joints straight down at 10 m/s as the nosedive\'s check sets it, ' + cutD.cut + ' sticks snapped across y = ' + cutD.y.toFixed(4) + ' m, ' + cutD.pieces + ' pieces of two joints or more, the nose piece ' + cutD.nose + ' with ' + cutD.noseJ + ' joints';
      det.push('the debris: each GPU slot from the CPU step\'s state against the CPU step, ' + dl + ': ' + rows.join(' | '));
      return { ok: okD, line: 'debris: 8 GPU slots of the nosedive with its nose cut off, the nose a piece of its own on the floor, against the CPU step\'s on the same path: all but ' + few + ' of the ' + n + ' joints within ' + um(NEAR) + ' um in ' + inBound + ' of ' + slots + ' (the farthest joint ' + um(worstX) + ' um, at most ' + worstF + ' joints past it), its G along its corrections within ' + worstD.toFixed(1) + ' f32 tie bands of the exact, the end\'s rigid correction in ' + rigidN + ' slots of pieces (' + rigidTaken + ' took a length; ' + rigidOther + ' of pieces other than the plane, ' + rigidOtherTaken + ' took a length; its move from the GPU\'s own places within ' + (rigidGap * 1e6).toFixed(3) + ' um of the CPU step\'s, the largest move ' + (rigidBig * 1e6).toFixed(2) + ' um), ' + other + ' paths another way' + (same ? '' : ', a slot WRONG (see the details)') + readyLine + (okD ? ' (right)' : ' (WRONG)') + ' | ' + dl };
    }
    if (dive) { // build 178: the hit on the floor, slot by slot as the throw's
      let deep = 0, dt = 0; for (let i = 0; i < n; i++) deep = Math.max(deep, Wn.ground - O.x[i * 3 + 2]); for (const r of dts) dt += r;
      const dl = 'the nosedive (build 178): the game\'s plane (' + n + ' joints) straight down at 10 m/s, its lowest joint 1 mm over the floor, 8 slots in ' + (dt * 1000).toFixed(2) + ' ms (an impact\'s substeps), ' + nbr + ' breaks, the deepest joint ' + (deep * 1000).toFixed(2) + ' mm under the floor at the end';
      det.push('the nosedive: each GPU slot from the CPU step\'s state against the CPU step, ' + dl + ': ' + rows.join(' | '));
      return { ok: ok, line: 'nosedive: 8 GPU slots of a hit on the floor against the CPU step\'s on the same path: all but ' + few + ' of the ' + n + ' joints within ' + um(NEAR) + ' um in ' + inBound + ' of ' + slots + ' (the farthest joint ' + um(worstX) + ' um, at most ' + worstF + ' joints past it), its G along its corrections within ' + worstD.toFixed(1) + ' f32 tie bands of the exact, the end\'s rigid correction in ' + rigidN + ' slots of pieces (' + rigidTaken + ' took a length; ' + rigidOther + ' of pieces other than the plane, ' + rigidOtherTaken + ' took a length; its move from the GPU\'s own places within ' + (rigidGap * 1e6).toFixed(3) + ' um of the CPU step\'s, the largest move ' + (rigidBig * 1e6).toFixed(2) + ' um), ' + other + ' paths another way, ' + nbr + ' breaks (' + brkTies + ' differ at their edges), the pressed points\' stop within ' + worstV.toExponential(1) + ' m/s and ' + worstM.toExponential(1) + ' m of the CPU step\'s, the same slots, contacts and choices ' + yn(same) + readyLine + ' | ' + dl + (ok ? ' (right)' : ' (WRONG)') };
    }
    rows.push('a loose square at the ground (build 149): set by hand 10 um over it, tilted 20 degrees, at 0.5 m/s down. A slot of ' + (lg.dt * 120).toFixed(2) + ' h on, the GPU and the CPU step: kinds ' + lg.K1 + ' (10: it rests), the same state within ' + lg.d1.toExponential(1) + ', its four corners within ' + lg.dz.toExponential(1) + ' m of the ground, its tilt, velocity and spin ' + lg.flat + ' | a slot more: kinds ' + lg.K2 + ', the same state within ' + lg.d2.toExponential(1) + (lgOk ? ' (right)' : ' (WRONG)'));
    det.push('the world: each GPU slot from the CPU step\'s state against the CPU step, a 5 m/s throw from 1 mm short of the arms: ' + rows.join(' | '));
    return { ok: ok, line: 'contacts: 8 GPU slots of a hit against the CPU step\'s on the same path: all but ' + few + ' of the ' + n + ' joints within ' + um(NEAR) + ' um in ' + inBound + ' of ' + slots + ' (the farthest joint ' + um(worstX) + ' um, at most ' + worstF + ' joints past it), its G along its corrections within ' + worstD.toFixed(1) + ' f32 tie bands of the exact, the end\'s rigid correction in ' + rigidN + ' slots of pieces (' + rigidTaken + ' took a length; ' + rigidOther + ' of pieces other than the plane, ' + rigidOtherTaken + ' took a length; its move from the GPU\'s own places within ' + (rigidGap * 1e6).toFixed(3) + ' um of the CPU step\'s, the largest move ' + (rigidBig * 1e6).toFixed(2) + ' um), ' + other + ' paths another way, ' + nbr + ' breaks (' + brkTies + ' differ at their edges), the pressed points\' stop within ' + worstV.toExponential(1) + ' m/s and ' + worstM.toExponential(1) + ' m of the CPU step\'s, the same slots, contacts and choices ' + yn(same) + readyLine + ', a loose square rests on the ground as on the CPU step ' + yn(lgOk) + (ok ? ' (right)' : ' (WRONG)') };
  }
  function inner(St, g) { // the motion within the frame in one step's state g: its kinetic energy less its rigid motion's (the middle's speed, and the turn that its angular momentum makes), J
    const n = St.n, m = St.jointMass, c = [0, 0, 0], V = [0, 0, 0], Lr = [0, 0, 0], I = [0, 0, 0, 0, 0, 0, 0, 0, 0]; let M = 0, K = 0;
    for (let i = 0; i < n; i++) { M += m[i]; for (let k = 0; k < 3; k++) { c[k] += m[i] * place(g, i, k); V[k] += m[i] * g[n * 8 + i * 4 + k]; } }
    for (let k = 0; k < 3; k++) { c[k] /= M; V[k] /= M; }
    for (let i = 0; i < n; i++) {
      const r = [0, 1, 2].map((k) => place(g, i, k) - c[k]), u = [0, 1, 2].map((k) => g[n * 8 + i * 4 + k] - V[k]), rr = r[0] * r[0] + r[1] * r[1] + r[2] * r[2];
      K += 0.5 * m[i] * (u[0] * u[0] + u[1] * u[1] + u[2] * u[2]); Lr[0] += m[i] * (r[1] * u[2] - r[2] * u[1]); Lr[1] += m[i] * (r[2] * u[0] - r[0] * u[2]); Lr[2] += m[i] * (r[0] * u[1] - r[1] * u[0]);
      for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) I[a * 3 + b] += m[i] * ((a === b ? rr : 0) - r[a] * r[b]);
    }
    const d = I[0] * (I[4] * I[8] - I[5] * I[7]) - I[1] * (I[3] * I[8] - I[5] * I[6]) + I[2] * (I[3] * I[7] - I[4] * I[6]);
    const iv = [I[4] * I[8] - I[5] * I[7], I[2] * I[7] - I[1] * I[8], I[1] * I[5] - I[2] * I[4], I[5] * I[6] - I[3] * I[8], I[0] * I[8] - I[2] * I[6], I[2] * I[3] - I[0] * I[5], I[3] * I[7] - I[4] * I[6], I[1] * I[6] - I[0] * I[7], I[0] * I[4] - I[1] * I[3]];
    let rot = 0; for (let a = 0; a < 3; a++) rot += Lr[a] * (iv[a * 3] * Lr[0] + iv[a * 3 + 1] * Lr[1] + iv[a * 3 + 2] * Lr[2]) / d; // L . I^-1 L
    return K - 0.5 * rot;
  }
  const gv = new Float64Array(3);
  function bend(St, g) { // the largest glue bend (rad, |R(q) e0 - e| at each glued end) in one step's state g (places, velocities, the step before, turns)
    const n = St.n, to = n * (8 + 4 + L.old.joint) + L.old.last + St.nS * L.old.stick + L.old.rock; let b = 0; // the turns' place in the state (particle/engine.js's STATE: places, velocities, the step before, turns)
    for (let k = 0; k < St.nS; k++) {
      const i = St.lnk[k * 4], j = St.lnk[k * 4 + 1], dx = place(g, j, 0) - place(g, i, 0), dy = place(g, j, 1) - place(g, i, 1), dz = place(g, j, 2) - place(g, i, 2), l = Math.sqrt(dx * dx + dy * dy + dz * dz);
      for (const e of [i, j]) { F.energy.rot(g, to + e * 8, St.e64[k * 3], St.e64[k * 3 + 1], St.e64[k * 3 + 2], gv, 0); b = Math.max(b, Math.hypot(gv[0] - dx / l, gv[1] - dy / l, gv[2] - dz / l)); }
    }
    return b;
  }
  function ringSet(St, keep) { // the first bend (build 179, for any plane; builds 130 to 178: the big daddy's tail plane): the wing's tips swing one up, the other down. The outer half of the span on each side starts
    // rolling about the plane's middle line at 0.5 m/s at the tips (the matchstick plane's wing is stiff: at 0.05 m/s its swing stays within some 50 um, near the GPU's own drift); Lt, Rt: the tips, the outer 15%
    // of the span on each side. keep (a joint's number to true): the joints of the plane as it stands (the pieces check's plane after its cuts), whose own span on each side sets the band and the tips
    const n = St.n, v0 = St.vel.slice(), Lt = [], Rt = []; let xl = 0, xr = 0;
    for (let i = 0; i < n; i++) if (!keep || keep(i)) { xl = Math.min(xl, St.pos[i * 4]); xr = Math.max(xr, St.pos[i * 4]); }
    for (let i = 0; i < n; i++) { if (keep && !keep(i)) continue; const x = St.pos[i * 4], e = x < 0 ? xl : xr; if (x / e > 0.5) { v0[i * 4 + 2] = 0.5 * (x < 0 ? -1 : 1) * x / e; if (x / e > 0.85) (x < 0 ? Lt : Rt).push(i); } }
    return { v0: v0, Lt: Lt, Rt: Rt };
  }


  function tailZ(O, X, x3, Fv, T) { // the tips' height difference in the body frame (the rest shape carried onto the places x3, mass-weighted)
    F.cpuStep.fit(O, X, x3, Fv);
    const zb = (i) => { const a = x3[i * 3] - Fv[3], b = x3[i * 3 + 1] - Fv[4], c = x3[i * 3 + 2] - Fv[5]; return (Fv[8] * a + Fv[11] * b + Fv[14] * c) - (X[i * 3 + 2] - Fv[2]); };
    let zl = 0, zr = 0; for (const i of T.Lt) zl += zb(i); for (const i of T.Rt) zr += zb(i);
    return zl / T.Lt.length - zr / T.Rt.length;
  }
  function ringOf(z) { // the swing's frequency and its share of critical damping: its peaks between zero crossings while they stay above 3% of the first, the crossings that end them, and the peaks' decay (tools/frame_lab.py's damping_of). Build 205: 3% (some 14 um), from 10%: the straight wing's swing dies faster, within some 15 steps, and the GPU's f32 drift is a few um a hundred steps
    const cr = [], pk = [], h = 1 / F.TIME.rate; for (let i = 0; i + 1 < z.length; i++) if ((z[i] < 0) !== (z[i + 1] < 0)) cr.push(i + z[i] / (z[i] - z[i + 1]));
    for (let s = 0; s < cr.length; s++) { // the largest swing between each pair of crossings (the first from the start)
      const a = s === 0 ? 0 : cr[s - 1], ia = Math.ceil(a), ib = Math.floor(cr[s]); let bi = -1, bv = -1;
      for (let i = ia; i <= ib; i++) if (Math.abs(z[i]) > bv) { bv = Math.abs(z[i]); bi = i; }
      if (bi < 0 || (pk.length && bv <= 0.03 * pk[0][1])) break;
      pk.push([bi, bv]);
    }
    const K = pk.length - 1;
    if (K < 2) return { hz: 0, zeta: -1 };
    const hz = K / 2 / ((cr[K] - cr[0]) * h); let st = 0, sl = 0, stt = 0, stl = 0; // the peaks' log decay, by least squares
    for (const [i, v] of pk) { const t = i * h, l = Math.log(v); st += t; sl += l; stt += t * t; stl += t * l; }
    const np_ = pk.length, sig = -(np_ * stl - st * sl) / (np_ * stt - st * st), wd = 2 * Math.PI * hz;
    return { hz: hz, zeta: sig / Math.sqrt(sig * sig + wd * wd) };
  }
  function setShort(St, Wn, dy0) { // build 184: the throw's shift ahead (along y) that leaves every stick 1 mm or more from every capsule of the tree. Build 109's shift (the leading edge's joints 1 mm short of the arms' face)
    // put stick 283 of the matchstick plane 2.65 mm inside the thin arm (a joint ahead of the leading edge beside the arm), so the hit's first slot started with a push of 2190 N
    const P = St.pos, gapAt = (d) => { let m = Infinity; for (let k = 0; k < St.nS; k++) { const i = St.lnk[k * 4], j = St.lnk[k * 4 + 1]; for (const c of Wn.caps) m = Math.min(m, F.cpuStep.segSeg(P[i * 4], Math.fround(P[i * 4 + 1] + d), P[i * 4 + 2], P[j * 4], Math.fround(P[j * 4 + 1] + d), P[j * 4 + 2], c.a[0], c.a[1], c.a[2], c.b[0], c.b[1], c.b[2])[2] - c.r); } return m; };
    if (!Wn.caps.length || gapAt(dy0) >= 0.001) return dy0;
    let lo = dy0 - 0.05, hi = dy0; for (let it = 0; it < 40; it++) { const mid = 0.5 * (lo + hi); if (gapAt(mid) >= 0.001) lo = mid; else hi = mid; } return lo;
  }
  function setHistory(O) { // the CPU step's velocities set as a set sets them (build 119): the history moves with them, as if the joints had always moved so (the slot before: v, x - dt- v)
    for (let i = 0; i < O.n * 3; i++) { O.vm[i] = O.v[i]; O.xm[i] = O.x[i] - O.dtp * O.v[i]; }
  }
  function spinStart(St, rate) { // a spin about a skew axis at rate rad/s: the velocities, and the angular momentum about the balance point
    const n = St.n, M = St.jointMass, v0 = St.vel.slice(), cg = [0, 0, 0], w = [0.7, -1.3, 1.6].map((v) => v * rate / 2.18), L0 = [0, 0, 0]; let mt = 0;
    for (let i = 0; i < n; i++) { mt += M[i]; for (let c = 0; c < 3; c++) cg[c] += M[i] * St.pos[i * 4 + c]; }
    for (let c = 0; c < 3; c++) cg[c] /= mt;
    for (let i = 0; i < n; i++) {
      const r = [St.pos[i * 4] - cg[0], St.pos[i * 4 + 1] - cg[1], St.pos[i * 4 + 2] - cg[2]], v = [w[1] * r[2] - w[2] * r[1], w[2] * r[0] - w[0] * r[2], w[0] * r[1] - w[1] * r[0]];
      for (let c = 0; c < 3; c++) v0[i * 4 + c] = v[c];
      L0[0] += M[i] * (r[1] * v[2] - r[2] * v[1]); L0[1] += M[i] * (r[2] * v[0] - r[0] * v[2]); L0[2] += M[i] * (r[0] * v[1] - r[1] * v[0]);
    }
    return { v0: v0, L0: L0 };
  }
  function sumsFinite(sums) { // the summaries' float words are finite, and word 7 (the joints that are not finite) is 0. Build 182: word 25 is a u32 (the fastest contact's joint, 0xFFFFFFFF for none), which reads as NaN as a float,
    // so build 181's check said "finite no" in the spin and the kick (Tony's build 181 report): it skips the u32 words (8 the step, 13 the contacts, 14 the flags, 24 the pieces' generation, 25 the joint)
    for (let i = 0; i < sums.length; i++) { const w = i % L.sum; if (w === 8 || w === 13 || w === 14 || w === 24 || w === 25) continue; if (!Number.isFinite(sums[i]) || (w === 7 && sums[i] !== 0)) return false; } return true;
  }
  async function physics(G, E, det) { // the first bend's ring, a spin and a kick, on the GPU
    const St = G.St, n = St.n, X = new Float64Array(3 * n), O = F.cpuStep.make(St), Fv = new Float64Array(19), res = {}, x3 = new Float64Array(3 * n);
    for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) X[i * 3 + c] = St.pos[i * 4 + c];
    const T = ringSet(St), RS = 200, R = await run(G, E, T.v0, RS, null, true), z = [];
    for (let s = 1; s <= RS; s++) { const g = at(R, s); for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) x3[i * 3 + c] = place(g, i, c); z.push(tailZ(O, X, x3, Fv, T)); }
    const rg = ringOf(z);
    res.ring = rg.hz > 0; // build 179: a ring that the test can time, held to no number (EXPECT)
    det.push('ring: the wing\'s swing (the first bend: its tips one up, the other down) rings at ' + rg.hz.toFixed(3) + ' Hz (the CPU step ' + EXPECT.ringHz + ') with ' + rg.zeta.toFixed(3) + ' of critical damping, the glue\'s loss (the CPU step ' + EXPECT.ringZeta + ')');
    const SP = spinStart(St, 4), SS = 120, S = await run(G, E, SP.v0, SS, null, false), so = (SS - 1) * L.sum, Ln = [S.sums[so + 9], S.sums[so + 10], S.sums[so + 11]];
    const sk = Math.hypot(...Ln) / Math.hypot(...SP.L0), sf = sumsFinite(S.sums), sb = bend(St, new Float32Array(S.state));
    res.spin = sf && Math.abs(sk - EXPECT.spinKept) < 0.003;
    det.push('spin: 4 rad/s for 1 s keeps ' + (100 * sk).toFixed(3) + '% of its angular momentum (the CPU step ' + (100 * EXPECT.spinKept).toFixed(2) + '%) | finite ' + yn(sf) + ' | the largest glue bend at the end ' + sb.toFixed(4) + ' rad');
    const KS = 120, Kr = await run(G, E, null, KS, [1, 0, 0, -3], true);
    let kb = 0; const kf = sumsFinite(Kr.sums);
    for (let s = 1; s <= 12; s++) kb = Math.max(kb, bend(St, at(Kr, s)));
    const kEnd = bend(St, at(Kr, KS)), e1 = inner(St, at(Kr, 1)), eN = inner(St, at(Kr, KS)), mk = new Uint32Array(Kr.state, (KS - 1) * Kr.sz + F.engine.stateAt(E, 'mrk'), E.m); let kbr = 0;
    for (let k = 0; k < E.m; k++) if (mk[k]) kbr++;
    res.kick = kf && kb < 0.04 && eN < 0.01 * e1 && kbr === 0; // Tony at build 117: the structure comes to rest unless the air adds energy, and stays together unless overloaded
    det.push('kick: 3 m/s on the left wing tip, ' + KS + ' steps with no air: finite ' + yn(kf) + ' | the largest glue bend in the first 12 steps ' + kb.toFixed(4) + ' rad, at the end ' + kEnd.toFixed(4) + ' rad | the motion within the frame ' + (e1 * 1e3).toFixed(4) + ' mJ after the first step, ' + (eN * 1e6).toFixed(4) + ' uJ after 1 s (' + (100 * eN / e1).toFixed(4) + '%) | sticks and squares with breaks ' + kbr);
    return { ok: res.ring && res.spin && res.kick, res: res, line: 'physics: ring ' + rg.hz.toFixed(3) + ' Hz, ' + rg.zeta.toFixed(3) + ' of critical (the CPU step ' + EXPECT.ringHz + ' Hz, ' + EXPECT.ringZeta + ')' + (res.ring ? '' : ' (WRONG: no ring to time)') + ' | spin ' + (100 * sk).toFixed(3) + '% kept ' + (res.spin ? 'right' : 'WRONG') + ' | kick: bend ' + kb.toFixed(4) + ' rad, ' + (100 * eN / e1).toFixed(3) + '% of its motion left after 1 s, ' + kbr + ' breaks ' + (res.kick ? 'right' : 'WRONG') };
  }

  async function profile(G, E, det, ground, start, name) { // (build 247) name: the plane as it stands on the page's own engine, by this name: the whole step and its families alone // where a step's GPU time goes: each family of its dispatches run 8 times in one pass, and the whole step in one pass against a pass for each dispatch.
    // ground: a slot with contacts (implicit Euler and gravity), from a state the caller put on E
    const dev = G.gpu.dev, U = GPUBufferUsage, Z = name ? E.by[G.Sx.size] : E, list = Z.list.slice(0, Z.perStep), fams = new Map(); let cur = null; // Z (build 253): the lists of the size that the plane has as it stands (particle/engine.js's by)
    for (const d of list) { if (!cur || cur.fam !== d.fam) { cur = { fam: d.fam }; if (!fams.has(d.fam)) fams.set(d.fam, { fam: d.fam, list: [], n: 0 }); fams.get(d.fam).n++; } fams.get(d.fam).list.push(d); } // a family: all its runs in the step (the sweeps' three, a round's two)
    const P = E.slotF[1], Uu = E.slotU[1]; P.fill(0); P[0] = 1 / F.TIME.rate; if (ground) P[6] = -F.PHYS.g; Uu[12] = E.n; Uu[13] = E.m; Uu[14] = 1; Uu[15] = 1; F.engine.writeInputs(E, 1, 1);
    const qs = G.gpu.ts ? dev.createQuerySet({ type: 'timestamp', count: 2 }) : null, rb = dev.createBuffer({ size: 16, usage: U.QUERY_RESOLVE | U.COPY_SRC }), mb = dev.createBuffer({ size: 16, usage: U.MAP_READ | U.COPY_DST });
    const T = qs ? { both: { timestampWrites: { querySet: qs, beginningOfPassWriteIndex: 0, endOfPassWriteIndex: 1 } }, first: { timestampWrites: { querySet: qs, beginningOfPassWriteIndex: 0 } }, last: { timestampWrites: { querySet: qs, endOfPassWriteIndex: 1 } } } : null;
    const time = async (lst, reps, own) => { // ms of GPU time a run (the GPU's timestamps, or the wall clock when it has none), each from the start state when the caller gives one
      if (start) start(); const enc = dev.createCommandEncoder(); F.engine.recordList(E, enc, 1, lst, reps, own, T);
      if (qs) { enc.resolveQuerySet(qs, 0, 2, rb, 0); enc.copyBufferToBuffer(rb, 0, mb, 0, 16); }
      const t0 = performance.now(); dev.queue.submit([enc.finish()]);
      if (!qs) { await dev.queue.onSubmittedWorkDone(); return (performance.now() - t0) / reps; }
      await mb.mapAsync(GPUMapMode.READ); const v = new BigUint64Array(mb.getMappedRange().slice(0)); mb.unmap();
      return Number(v[1] - v[0]) / 1e6 / reps;
    };
    const studies = ground || name ? null : [await F.engine.study(E, 'sweepF', { TOUCH: 0, STUDY: 1 }), await F.engine.study(E, 'sweepF', { TOUCH: 0, STUDY: 2 })]; // build 196: the sweep's study pipelines first. At build 195 the
    // driver built them between the timings, the GPU sat idle, its clock fell, and the study, the cycle's parts and the air's parts all read about 1.8 times slow
    const cuts = []; if (name) for (const [k, c] of [['sweep', {}], ['sweepF', { TOUCH: 0 }]]) if (Z.list.concat(Z.calm).some((d) => d.k === k)) cuts.push([k, await F.engine.study(E, k, Object.assign({ STUDY: 1 }, c)), await F.engine.study(E, k, Object.assign({ STUDY: 2 }, c))]); // build 410: the sweep in parts for the plane as it stands, with contacts and as in free flight
    await time(list, 24, false); // a first run, so every pipeline is warm. Build 197: 24 steps, so the GPU's clock is up again after the study's build (at build 196 the first timings read some 1.3 times slow)
    const one = await time(list, 8, false), own = await time(list, 2, true), parts = [];
    let less = null; { P[71] = 2; F.engine.writeInputs(E, 1, 1); less = await time(list.filter((d, i) => (i < Z.preAt || i >= Z.preTo) && (i < Z.moreAt || i >= Z.moreTo) && (i < Z.rigidAt || i >= Z.rigidTo)), 8, false); P[71] = 0; F.engine.writeInputs(E, 1, 1); } // build 253: the step of a plane that rolls, rests or flies low, as the game runs it: one round of the solve, with no first sweep and no rigid correction (build 227: with one round less)
    let whole = null; if (Z !== E) whole = await time(E.list.slice(0, E.perStep), 8, false); // build 253: the step for the whole frame, as each step was up to build 247
    let free = null; if (!ground) { P[71] = 1; F.engine.writeInputs(E, 1, 1); free = await time(Z.calm, 8, false); P[71] = 0; F.engine.writeInputs(E, 1, 1); } // build 247: the short list of a step that flies free
    for (const f of fams.values()) parts.push(f.fam + ' ' + ((await time(f.list, 8, false)) / f.n).toFixed(2) + (f.n > 1 ? ' x' + f.n : '')); // ms a run: all its runs, over their count
    if (name) { // build 373: and kernel by kernel, all of a kernel's runs in the step together, so that the log says which one to make cheaper next
      const by = new Map(), out = []; for (const d of list) { if (!by.has(d.k)) by.set(d.k, []); by.get(d.k).push(d); } for (const [k, l] of by) out.push(k + ' ' + (await time(l, 8, false)).toFixed(3) + (l.length > 1 ? ' (' + l.length + ')' : '')); parts.push('kernel by kernel, ms a step (and its runs): ' + out.join(', '));
      for (const [k, p1, p2] of cuts) { const l = (k === 'sweep' ? list : Z.calm).filter((d) => d.k === k), as = (p) => l.map((d) => Object.assign({}, d, { p: p })), t = []; if (!l.length) continue; for (const q of [as(p1), as(p2), l]) t.push((await time(q, 8, false)).toFixed(3)); parts.push('the sweep ' + (k === 'sweep' ? 'with contacts' : 'of free flight') + ' (' + l.length + ' runs, ' + l.reduce((a, d) => a + d.g, 0) + ' workgroups): after its links ' + t[0] + ', after the joints\' steps ' + t[1] + ', whole ' + t[2]); }
    }
    if (!name) { // build 193: each color of the first sweep alone, with its workgroups
      const sw = list.filter((d) => d.fam === 'sweep'), per = sw.length / Math.max(1, fams.has('sweep') ? fams.get('sweep').n : 1), cols = []; // build 373: one dispatch a color (up to build 372 two, of which one returned at once)
      for (let i = 0; i < per; i++) cols.push((await time([sw[i]], 8, false)).toFixed(3) + '/' + sw[i].g);
      if (sw.length > 1) parts.push('the sweep\'s colors (ms/workgroups) ' + cols.join(' '));
      if (!ground && sw.length > 1) { // build 195: the sweep's study: its first color (the most workgroups) and its last (the fewest), each with the kernel cut after the lanes' links, cut after the joints' steps, and whole
        const p1 = studies[0], p2 = studies[1], st = [];
        for (const i of [0, per - 1]) { const d = sw[i], as = (p) => Object.assign({}, d, { p: p }); st.push(d.g + ' workgroups: the links ' + (await time([as(p1)], 8, false)).toFixed(3) + ', to the steps ' + (await time([as(p2)], 8, false)).toFixed(3) + ', whole ' + (await time([d], 8, false)).toFixed(3)); }
        parts.push('the sweep\'s study (ms) ' + st.join(' | '));
      }
    }
    if (!name) { // build 227: the blocks' kernels in their first run, each alone, and the blocks' solve (build 387: whole, and each of its dispatches, a level of packs)
      const bl = list.filter((d) => d.fam === 'blocks' && d.k !== 'blkR').slice(0, 5), so = list.filter((d) => d.fam === 'solve'), run = so.slice(0, Math.max(1, so.length / F.SOLVE.rounds)), out = [], st = [];
      for (const d of bl) out.push(d.k + ' ' + (await time([d], 8, false)).toFixed(3)); if (run.length > 1) out.push('blkZ ' + (await time([run[run.length - 1]], 8, false)).toFixed(3));
      const pk = run.filter((d) => d.k !== 'blkZ'); for (const d of pk) st.push((d.k === 'blkP' ? 'down ' : 'back ') + d.g + ': ' + (await time([d], 8, false)).toFixed(3));
      if (bl.length) parts.push('the blocks\' parts (ms) ' + out.join(', ') + ', their solve ' + (pk.length ? (await time(pk, 8, false)).toFixed(3) + ' (each level of packs alone, with its count: ' + st.join(', ') + ')' : 'none'));
    }
    if (Z.airList.length) { // the air's dispatches together, which only a step with the air runs (build 131: 7, and 10 from build 136), then each alone (build 132)
      const all = (await time(Z.airList, 8, false)).toFixed(2), each = []; for (const d of Z.airList) each.push(d.k + ' ' + (await time([d], 8, false)).toFixed(2));
      parts.push('the air\'s chain ' + all + ' (' + each.join(', ') + ')');
    }
    parts.push('the pieces ' + (await time(Z.pieList, 8, false)).toFixed(2)); // every step runs them after its summary (build 137): with no search they return at once
    if (qs) qs.destroy(); rb.destroy(); mb.destroy();
    let rows = 0;
    if (ground) { // the slot's contacts, from its summary, from the start state (the families' runs above leave the state where their parts put it)
      if (start) start(); const sm = dev.createBuffer({ size: L.sum * 4, usage: U.MAP_READ | U.COPY_DST }), enc = dev.createCommandEncoder();
      F.engine.recordSteps(E, enc, 1, 1, null); F.engine.copySummaries(E, enc, 1, 1, sm, 0); dev.queue.submit([enc.finish()]);
      await sm.mapAsync(GPUMapMode.READ); rows = new Uint32Array(sm.getMappedRange().slice(0))[13] & 255; sm.destroy(); // (build 211: the word's low 8 bits alone, as the summary packs it since build 208)
    }
    const line = (name ? name + ' (build 253), of size ' + (G.Sx.size + 1) + ' of ' + E.by.length + ' (' + G.St.sizes[G.Sx.size].joints + ' joints of ' + E.n + '): a step ' + (ground ? 'with ' + rows + ' contacts ' : '') : ground ? 'profile on the ground: a slot with ' + rows + ' contacts, ' : 'profile: a step ') + one.toFixed(2) + ' ms in one pass, ' + own.toFixed(2) + ' ms with a pass for each dispatch (' + Z.perStep + ', and ' + Z.pieList.length + ' for the pieces after them)' + (less === null ? '' : ', ' + less.toFixed(2) + ' ms with one round of the solve, as it rolls or flies low') + (free === null ? '' : ', ' + free.toFixed(2) + ' ms on the short list of free flight (' + Z.calm.length + ' dispatches)') + (whole === null ? '' : ', ' + whole.toFixed(2) + ' ms for the whole frame') + ' | ms a run: ' + parts.join(', ');
    det.push(line + ' | ' + (qs ? 'GPU timestamps' : 'the wall clock, with each submit\'s own cost'));
    return { line: line, step: one };
  }
  async function standing(G, M, det, ground, name) { // build 247 (Tony, 2026-12-25, 21:55: "Do a perf scan."): the time of a step for the game's plane as it stands now on the page's own engine, with the game's world under it. The profiles before it time a frame that holds the parts of all forms at once, or the last form alone
    try { const E = G.E, b = (await M.snapNow()).buf.slice(0), off = F.snapshot.gpuPart(b).byteOffset, back = () => F.engine.restoreState(E, b, off); let from = back;
      try {
        if (ground) { for (let t = 1; t <= 48; t++) { const P = E.slotF[t % L.slots], Uu = E.slotU[t % L.slots], enc = G.gpu.dev.createCommandEncoder(); P.fill(0); P[0] = 1 / F.TIME.rate; P[6] = -F.PHYS.g; Uu[12] = E.n; Uu[13] = E.m; Uu[14] = t; Uu[15] = t % L.sumSlots; F.engine.writeInputs(E, t, 1); F.engine.recordSteps(E, enc, t, 1, null); G.gpu.dev.queue.submit([enc.finish()]); } // home holds it just over the ground, so it comes down on its wheels first
          const down = (await M.readState()).slice(0); from = () => F.engine.restoreState(E, down, 0); }
        return (await profile(G, E, det, ground, from, name)).line; } finally { back(); await M.idle(); } } catch (e) { return name + ': ' + e.message; }
  }
  async function groundProfile(G, det) { // the step's GPU time in a slot with contacts, as in most slots of a throw: the plane at rest on the ground, its lowest joints 0.5 mm above it
    const St = G.St, n = St.n, Wn = F.world.numbers(St), O = F.cpuStep.make(St, Wn), E = await made(G, St, Wn);
    let low = Infinity; for (let i = 0; i < n; i++) low = Math.min(low, St.pos[i * 4 + 2]);
    for (let i = 0; i < n; i++) { O.x[i * 3 + 2] = Math.fround(St.pos[i * 4 + 2] + Wn.ground + 0.0005 - low); O.xm[i * 3 + 2] = O.x[i * 3 + 2]; }
    F.engine.load(E, St); upload(E, O);
    try { return await profile(G, E, det, true, () => upload(E, O)); } finally { freed(G, E); }
  }

  async function rest(G, M, det) { // the plane at home, with no gravity and no input, stays still: its middle (from the places, in f64), its momentum, and its largest joint move after 120 steps.
    // Build 105's GPU drifted 62 um and gained 161 um/s by then, and turned (a joint 38 um), from the fit's rounding
    G.run = false; await M.idle(); M.fresh(); await M.summary0(); G.C.paused = false; F.inputs.clear(G.I); G.I.live = false; G.snapEvery = false; await watch(G, G.E, G.R); // build 179: on the screen
    try {
    const n = G.E.n, mid = (g) => { const c = [0, 0, 0], v = [0, 0, 0]; let ms = 0; for (let i = 0; i < n; i++) { const m = 1 / g[i * 8 + 3]; ms += m; for (let k = 0; k < 3; k++) { c[k] += m * place(g, i, k); v[k] += m * g[n * 8 + i * 4 + k]; } } return { c: c.map((x) => x / ms), v: v.map((x) => x / ms) }; };
    const A = new Float32Array((await M.readState()).slice(0)), a = mid(A), RS = 120;
    while (G.C.k < RS) { G.fn[F.FN.now] = performance.now(); M.submit(false, F.TIME.kmax, false); await M.idle(); }
    const B = new Float32Array((await M.readState()).slice(0)), b = mid(B); let jm = 0;
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) jm = Math.max(jm, Math.abs(place(B, i, k) - place(A, i, k)));
    const mk = new Uint32Array(B.buffer, F.engine.stateAt(G.E, 'mrk'), G.E.m); let br = 0; for (let k = 0; k < G.E.m; k++) if (mk[k]) br++; // Tony at build 117: nothing breaks unless overloaded
    const moved = Math.hypot(b.c[0] - a.c[0], b.c[1] - a.c[1], b.c[2] - a.c[2]), speed = Math.hypot(b.v[0], b.v[1], b.v[2]), ok = jm < 5e-6 && br === 0, still = moved < 2e-6 && speed < 2e-6; // build 199 (Tony's call A, 2026-12-18, 13:38):
    // the middle's drift and speed warn, as the pace does. The GPU's f32 solve keeps no exact momentum: at rest the middle's velocity wanders as a random walk of about 0.1 um/s a step on the
    // software GPU (build 198's trace over 240 steps), 1.20 to 1.72 um/s after 120 steps there and 2.28 on the phone. A joint's move past 5 um and a break still fail
    det.push('rest: the plane at home for ' + RS + ' steps with no input: its middle moved ' + (moved * 1e6).toFixed(3) + ' um (' + b.c.map((x, k) => ((x - a.c[k]) * 1e6).toFixed(3)).join(', ') + '), its speed ' + (speed * 1e6).toFixed(3) + ' um/s, the largest joint move ' + (jm * 1e6).toFixed(3) + ' um, sticks and squares with breaks ' + br);
    return { ok: ok, still: still, line: 'rest: in ' + RS + ' steps at home the middle moved ' + (moved * 1e6).toFixed(3) + ' um, its speed ' + (speed * 1e6).toFixed(3) + ' um/s, the largest joint move ' + (jm * 1e6).toFixed(3) + ' um, ' + br + ' breaks' + (ok ? (still ? ' (right)' : ' (right; the middle past 2 um or 2 um/s warns)') : ' (WRONG: a joint must move under 5 um, with no break)') };
    } finally { unwatch(G, G.E); }
  }
  function shapeLine(G, st) { // build 234 (Tony, 2026-12-25, 06:54: "The whole plane is gone after a hard hit, still."): how much of the plane is still the plane after a hit (test/cpu_step.js's shapeKept), from the engine's state st
    const St = G.St, n = St.n, mk = new Uint32Array(st, F.engine.stateAt(G.E, 'mrk'), St.nS), pos = new Float32Array(st, F.engine.stateAt(G.E, 'pos'), n * 8), X = new Float64Array(3 * n), on = new Uint8Array(n), gone = G.grow && G.Gr ? G.Gr.img.gone : null;
    for (let i = 0; i < n; i++) { on[i] = gone && gone[i] ? 0 : 1; for (let c = 0; c < 3; c++) X[i * 3 + c] = pos[i * 8 + c] + pos[i * 8 + 4 + c]; }
    const k = F.cpuStep.shapeKept(St, X, on, mk, 0.025); return 'the plane\'s shape (build 234): ' + k.kept + ' of its ' + k.joints + ' joints still stand together as in the plane, each within 25 mm of its place (' + Math.round(100 * k.kept / k.joints) + '%), and the largest part that whole sticks hold has ' + k.part + ' joints';
  }
  async function crumple(G, M) { // the breaks on the GPU now: how far back along the chord the broken glued ends reach in each arm's strip of wing (tools/frame_lab.py's chord: 0 none, 1 the trailing
    // edge), the broken ends at the wing roots (within 0.15 m of the middle), and the snapped sticks
    const St = G.St, nS = St.nS, Wd = G.Wn.Wd, mk = new Uint32Array((await M.readState()).slice(0), F.engine.stateAt(G.E, 'mrk'), nS), P = St.pos, out = {};
    const wing = (k) => St.part[k] === 'wing' || St.part[k] === 'spar', midx = (k) => 0.5 * (P[St.lnk[k * 4] * 4] + P[St.lnk[k * 4 + 1] * 4]);
    for (const nm of ['thick', 'thin']) {
      const A = Wd.arms[nm]; let le = -Infinity, te = Infinity, lo = Infinity;
      for (let k = 0; k < nS; k++) if (wing(k) && Math.abs(midx(k) - A.x) < A.r + 0.03) for (let e = 0; e < 2; e++) { const y = P[St.lnk[k * 4 + e] * 4 + 1]; le = Math.max(le, y); te = Math.min(te, y); if (mk[k] & (4 | (1 << e))) lo = Math.min(lo, y); }
      out[nm] = lo === Infinity ? 0 : (le - lo) / (le - te);
    }
    let roots = 0, sev = 0; for (let k = 0; k < nS; k++) { if (wing(k) && Math.abs(midx(k)) < 0.15) roots += ((mk[k] & 1) ? 1 : 0) + ((mk[k] & 2) ? 1 : 0); if (mk[k] & 32) sev++; }
    return 'the crumple along the chord: thick arm ' + (100 * out.thick).toFixed(0) + '%, thin arm ' + (100 * out.thin).toFixed(0) + '% | ' + roots + ' broken ends at the wing roots | ' + sev + ' cracked sticks severed (their tack faded out)';
  }
  async function pcsNow(G) { // build 200: the GPU's pieces now (its buffer alone: the whole state, read every 50 ms, loads the GPU while the check waits for the page loop's own reads)
    const dev = G.gpu.dev, size = G.E.pcsBytes, b = dev.createBuffer({ size: size, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST }), enc = dev.createCommandEncoder();
    enc.copyBufferToBuffer(G.E.buf.pcs, 0, b, 0, size); dev.queue.submit([enc.finish()]); await b.mapAsync(GPUMapMode.READ);
    const u = new Uint32Array(b.getMappedRange().slice(0)); b.unmap(); b.destroy(); return u;
  }
  async function standsCheck(G, M) { // build 142: the plane as it stands on the CPU (proc/stands.js, from the page loop's reads at fixed steps) against the GPU's pieces now. The plane is held after
    // the catch, but a search for the pieces that began before the stop can end after it, in a step whose summary the CPU does not hold yet: the GPU runs some frames ahead of the newest
    // summary (build 170's throw 1 on the phone: the CPU's read held generation 4 and the GPU's pieces 5, with no joint that differed). So the check waits until no search runs on the GPU
    // and the CPU's read holds the GPU's own generation (build 171; before it, the newest summary's). Build 200 (build 199's throw 2 on the phone: the CPU held generation 33 and the GPU 36,
    // no joint differed, after 5 s): the parts that left the held plane still break as they fall, and each break's search makes a new generation, so the wait counts the page loop's
    // steps: the CPU has its read once the GPU's generation stands for the reads' lag, their gap (24 steps) and 24 more. 30 s of real time at the most. The line says how far the loop stepped
    const St = G.St, n = St.n, H = 3 * n, w0 = performance.now(), k0 = G.C.k, STAND = F.TIME.lag + 48; let g = -1, pcs = null, gLast = -1, gk = k0, why = 'the CPU holds it';
    for (;;) {
      pcs = await pcsNow(G); g = pcs[H + 7];
      if (g !== gLast) { gLast = g; gk = G.C.k; } // the step at which the check saw the GPU's generation change
      if (pcs[H + 1] === 0 && G.Sx.gen === g) break;
      if (G.C.k - gk > STAND) { why = 'the GPU\'s generation stood ' + (G.C.k - gk) + ' steps'; break; }
      if (performance.now() - w0 > 30000) { why = 'the wait ran out'; break; }
      await sleep(50);
    }
    let diff = 0;
    for (let i = 0; i < n; i++) if ((pcs[i] === pcs[H] ? 1 : 0) !== G.Sx.on[i]) diff++;
    const ok = G.Sx.gen === g && pcs[H + 1] === 0 && diff === 0 && (g === 0 ? G.Sx.nOn === n : G.Sx.count === pcs[H + 6]), wait = ' (the wait: ' + (G.C.k - k0) + ' steps of the page loop in ' + ((performance.now() - w0) / 1000).toFixed(1) + ' s, ' + why + ')';
    return { ok: ok, line: 'the plane as it stands on the CPU: generation ' + G.Sx.gen + (g === 0 ? ' (whole, no read)' : ', read after step ' + G.Sx.step) + ', ' + G.Sx.nOn + ' joints and ' + (G.Sx.M * 1e3).toFixed(2) + ' g, as the GPU\'s pieces: ' + (ok ? 'yes' : 'NO (' + diff + ' joints differ, the GPU\'s generation ' + g + ', the CPU\'s ' + G.Sx.gen + ')') + wait };
  }
  function splatPose(G, Wn, V, deg) { // build 179: the accept test's splat (the keeper's flight 4): the plane nose first at V m/s, deg below level, its lowest built joint 1 mm over the ground, at home's place
    const St = G.St, P = St.pos, th = -deg * Math.PI / 180, gone = G.grow && G.Gr ? G.Gr.img.gone : null; let low = Infinity;
    for (let i = 0; i < St.n; i++) if (!gone || !gone[i]) low = Math.min(low, P[i * 4 + 1] * Math.sin(th) + P[i * 4 + 2] * Math.cos(th));
    return { q: [Math.sin(th / 2), 0, 0, Math.cos(th / 2)], c: [0, 0, Wn.Wd.ground + 0.001 - low], v: [0, V * Math.cos(th), V * Math.sin(th)], V: V, deg: deg };
  }
  const SPLAT = { v: 10, deg: 90 }; // build 179: the splat as the nosedive's check sets it (build 178; Tony, 2026-12-16, 08:48): straight down at 10 m/s
  function slowOf(g, minScale, C) { // build 181: a throw's slow motion (proc/slowmo.js): the first contact's guess and the scale's lowest. Build 182: the cut's guess (Tony's B)
    const pc = (v) => (v * 100).toFixed(v < 0.1 ? 1 : 0) + '%';
    if (!g) return 'slow motion: no hit came in faster than the stop speed, the scale ' + (minScale < Infinity ? 'down to ' + pc(minScale) : 'not read');
    return 'slow motion (build 182): the first contact at joint ' + g.joint + ' at ' + g.approach.toFixed(2) + ' m/s, ' + (g.mass * 1000).toFixed(1) + ' g of the plane behind it, a peak of ' + g.force.toFixed(0) + ' N, ' + (g.ground ? 'on the ground' : 'on wood') + ': the ' + g.cross + ' sticks across the cut (' + (g.mid ? 'one stick length in' : 'the rank\'s side toward the middle') + ') hold ' + g.hold.toFixed(0) + ' N, so the guess is ' + (g.cut ? 'a cut, ' + g.beyond + ' parts beyond it' : 'a crumple, the hit\'s ' + g.energy.toFixed(3) + ' J of the cut\'s ' + g.eCut.toFixed(3) + ' J, with ' + g.beyond + ' parts beyond') + ': the depth ' + g.depth.toFixed(2) + ', the scale from ' + pc(F.clock.top(C)) + ' down to ' + pc(minScale);
  }
  async function throws(G, M, det, stepMs, count, first) { // the game's own loop, its logic and its clock: the three throws in turn, each from home until it stops, then home again. Each: when it met the arms, its slots
    // and substeps, its breaks and the crumple along the chord at each arm, and how fast game time ran against its target from the throw to the stop (a substep at an impact is h / k)
    G.run = false; await M.idle(); M.fresh(); await M.summary0(); G.C.paused = false; F.inputs.clear(G.I); G.I.live = true; G.snapEvery = false; G.K[1] = first || 0; // first: the throw to start from (a check of one build)
    const U32 = new Uint32Array(G.ring.f.buffer), out = [], names = F.keeper.NAMES, Wn = G.Wn, fl = { t: 0, ta: 0, p0: [0, 0, 0], pa: [0, 0, 0], pb: [0, 0, 0], vb: [0, 0, 0], n: 0, a: 0 }; let subs = 0, slots = 0, firstTouch = -1, from = 0, gmax = 0, item = -1;
    const cruiseZ = Wn.glide ? Wn.glide.c[2] : 0, FLY = EXPECT.flown, D2R = Math.PI / 180, fly = { roll: [NaN, NaN], head: [NaN, NaN], side: [NaN, NaN], x0: 0, up: 0, dn: 0 }; // the flown glide (build 132): the body frame's roll and heading and the way to the side at FLY.at, and the angles the flaps reached
    let shape = ''; // build 234: how much of the plane is still the plane after a hit
    const paperEnd = async () => { // build 149: the paper at a throw's end, from the engine's own state: the squares of each kind, and every number of a flap or of a loose square finite
      const st0 = (await M.readState()).slice(0), PP = F.cpuStep.PP, nQ = G.St.nQ, pap = new Float32Array(st0, F.engine.stateAt(G.E, 'pap'), nQ * PP); let fp = 0, fo = 0, air = 0, rest = 0, gone = 0, bad = 0;
      for (let s = 0; s < nQ; s++) { const K = pap[s * PP + 3]; if (K >= 1 && K <= 4) fp++; else if (K >= 5 && K <= 8) fo++; else if (K === 9) air++; else if (K === 10) rest++; else if (K === 11) gone++; else if (K !== 0) bad++; if (K !== 0) for (let t = 0; t < PP; t++) if (!isFinite(pap[s * PP + t])) bad++; }
      shape = shapeLine(G, st0);
      return { ok: bad === 0, line: 'the paper at the stop: ' + fp + ' flaps, ' + fo + ' folds, ' + air + ' loose squares in the air and ' + rest + ' at rest on the ground' + (gone ? ', ' + gone + ' that left the step' : '') + (bad ? ' (WRONG: ' + bad + ' numbers that are no kind or not finite)' : '') };
    };
    G.onAnswer = (s) => { if (s <= from) return; const o = F.ring.at(G.ring, s), f = G.ring.f; slots++; if (U32[o + 14] & 2) subs++; if (firstTouch < 0 && (U32[o + 13] & 255) > 0) firstTouch = s; if (G.P.gn) gmax = Math.max(gmax, G.P.gpu[(G.P.gi + G.P.gpu.length - 1) % G.P.gpu.length]); // gmax: the GPU's longest frame (the frame before each answer)
      if (G.K[0] === 1 && G.K[1] === 3 && G.K[3] > from && s >= G.K[3] && !(U32[o + 14] & L.flag.hold)) { // the glide's free slots: where it started, where it was after its first 2 s, and its last place and velocity
        fl.t += f[o + 12]; if (fl.n++ === 0) for (let c = 0; c < 3; c++) fl.p0[c] = f[o + 1 + c];
        if (!fl.a && fl.t >= 2) { fl.a = 1; fl.ta = fl.t; for (let c = 0; c < 3; c++) fl.pa[c] = f[o + 1 + c]; }
        for (let c = 0; c < 3; c++) { fl.pb[c] = f[o + 1 + c]; fl.vb[c] = f[o + 4 + c]; }
        if (item === 4) { const d = s - G.K[3], qx = f[o + 20], qy = f[o + 21], qz = f[o + 22], qw = f[o + 23]; if (d === 0) fly.x0 = f[o + 1] - f[o + 12] * f[o + 4]; // a summary holds the balance point at its slot's end: back by the slot's own move, to the slot's start. the body frame at the slot's start (the summary's words 20-23): the wing's axis's height and the nose's way
          for (let j = 0; j < 2; j++) if (d === FLY.at[j]) { fly.roll[j] = Math.asin(Math.max(-1, Math.min(1, 2 * (qx * qz - qw * qy)))) / D2R; fly.head[j] = Math.atan2(-2 * (qx * qy - qw * qz), 1 - 2 * (qx * qx + qz * qz)) / D2R; fly.side[j] = f[o + 1] - f[o + 12] * f[o + 4] - fly.x0; } }
      }
    };
    G.run = true;
    try {
    for (let i = first || 0; i < (count || (Wn.glide ? 6 : 3)); i++) { // count: the first throws only (a check of one build), else all three, the glide, the flown glide (build 132) and the splat (build 179)
      await sleep(300); from = G.C.k; subs = 0; slots = 0; firstTouch = -1; gmax = 0; fl.t = 0; fl.n = 0; fl.a = 0; item = i; if (i === 4) G.K[1] = 3; // the flown glide: a glide again
      if (i === 5) { Wn.splat = splatPose(G, Wn, SPLAT.v, SPLAT.deg); G.K[1] = 4; } // build 179: the splat, the keeper's flight 4
      if (i === 3 || i === 4) Wn.glide.c[2] = Math.fround(Wn.Wd.ground + Wn.Wd.W.glide); // the test's two glides start W.glide m up (the game's cruise starts W.cruise m up, build 135), so the catch ends them and their numbers stay
      const k0 = G.C.k, c0 = { ideal: G.C.ideal, target: G.C.target }, q0 = { drawn: G.Q.drawn, late: G.Q.lateDrawn, skipped: G.Q.skipped }, w0 = performance.now(), limit = Math.max(i >= 3 ? 120000 : 60000, 3 * (i >= 3 ? 1800 : 450) * stepMs); // a throw takes about 450 slots and a glide about 1800: three times that at the profiles' longer step time, or a minute (two for a glide)
      F.perf.record(G.P, 40000); // the frames of the throw: their intervals and their slots
      F.inputs.push(G.I, 2, 0, 0, 0, performance.now());
      if (i === 4) { // the pull, into the input log at its own steps, as a finger's control (kind 3): the wing's left edge down, then its release. The keeper mirrors the right edge and moves the flaps at its rate
        while (G.K[0] !== 1 && vis(w0) < 10000) await sleep(5);
        if (G.K[0] === 1) { F.inputs.insert(G.I, G.K[3] + FLY.from, 3, 0, FLY.pull * D2R, 1); F.inputs.insert(G.I, G.K[3] + FLY.to, 3, 0, 0, 0); }
      }
      let minScale = Infinity, guess0 = null; if (G.Sm) G.Sm.last = null; // build 181: the hit's slow motion (the throw's own step resets it: main.js's fill)
      while (G.K[0] !== 2 && vis(w0) < limit) { if (i === 4) { fly.up = Math.max(fly.up, G.K[11]); fly.dn = Math.min(fly.dn, G.K[12]); } if (G.fn[F.FN.scale] > 0) minScale = Math.min(minScale, G.fn[F.FN.scale]); if (G.Sm && G.Sm.last && !guess0) guess0 = G.Sm.last; await sleep(50); }
      const slowLine = slowOf(guess0, minScale, G.C);
      const stopped = G.K[0] === 2, k1 = G.C.k, rate = (G.C.target - c0.target) / Math.max(1e-9, G.C.ideal - c0.ideal), wall = (performance.now() - w0) / 1000, rec = G.P.rec, sx = await standsCheck(G, M); out.stands = (out.stands === undefined || out.stands) && sx.ok; // build 142: the plane as it stands, once it is held // the slots from the keeper's own steps: the throw's (K[3]) to the stop's (K[4]), fixed by the summaries' gate (k1 - k0 counts until this loop saw it)
      G.P.rec = null; let ivMax = 0, kMax = 0;
      for (let j = 0; j < rec.k; j++) { ivMax = Math.max(ivMax, rec.rows[j * 8 + 1]); kMax = Math.max(kMax, rec.rows[j * 8 + 3]); }
      const pace = 'game time ' + (rate * 100).toFixed(0) + '% of ' + (G.C.real ? 'its aim (real time, by the slow motion\'s scale)' : 'its target') + ' over ' + wall.toFixed(1) + ' s | ' + (G.Q.drawn - q0.drawn) + ' frames, ' + (G.Q.lateDrawn - q0.late) + ' late, ' + (G.Q.skipped - q0.skipped) + ' GPU waits, the longest ' + ivMax.toFixed(0) + ' ms, at most ' + kMax + ' slots in a frame' + (G.P.gn ? ', the GPU up to ' + gmax.toFixed(1) + ' ms a frame' : '');
      if (i === 4) { // the flown glide (build 132): the body frame against the CPU step's flight with the same pull
        const side = (v) => Math.abs(v).toFixed(2) + ' degrees to the ' + (v <= 0 ? 'right' : 'left'), at = (j) => 'at ' + (FLY.at[j] / F.TIME.rate).toFixed(0) + ' s ' + (Number.isFinite(fly.roll[j]) ? 'banked ' + side(fly.roll[j]) + ', its nose ' + side(fly.head[j]) + ', ' + fly.side[j].toFixed(3) + ' m to the side' : 'the flight was over');
        const okF = stopped && G.K[6] === 0 && Math.abs(fly.up / D2R - FLY.pull) < 0.01 && Math.abs(fly.dn / D2R + FLY.pull) < 0.01 && Number.isFinite(fly.roll[1]) && Math.abs(fly.roll[1]) < 45; // build 211: the plane still flies 3 s after the pull ends, banked less than 45 degrees. Build 210's plane did not come out of its turn, dived and met the ground at 5.8 s, and the check said right
        // build 179: the roll and the heading stand against no CPU flight (builds 132 to 178 held the big daddy's)
        out.flown = okF;
        out.push('the flown glide from ' + Wn.Wd.W.glide + ' m: the wing\'s left edge pulled ' + FLY.pull + ' degrees down from ' + (FLY.from / F.TIME.rate).toFixed(0) + ' s to ' + (FLY.to / F.TIME.rate).toFixed(0) + ' s, as a control in the input log: the left strips reached ' + (fly.up / D2R).toFixed(2) + ' degrees and the right strips ' + (fly.dn / D2R).toFixed(2) + ' (the keeper\'s mirror) | ' + at(0) + ' | ' + at(1)
          + ' | ' + (stopped ? (G.K[10] ? 'caught before the ground after ' : 'stopped after ') + (G.K[4] - G.K[3]) : 'NOT STOPPED in ' + (limit / 1000) + ' s, after ' + (k1 - k0)) + ' slots, ' + fl.t.toFixed(2) + ' s of game time in the air, ' + (fl.pb[1] - fl.p0[1]).toFixed(2) + ' m ahead, ' + (fl.pb[0] - fl.p0[0]).toFixed(2) + ' m to the side | ' + F.keeper.breaks(G.K[6], G.K[7], G.K[8], G.K[9]) + ' | ' + pace + (okF ? ' (right)' : ' (WRONG: the flaps must reach the pull, no glue may break, and the plane must still fly 3 s after the pull ends, banked less than 45 degrees)'));
      } else if (i === 3) { // the glide (build 131): its path from the summaries
        const T = Wn.glide.trim, dz = fl.pa[2] - fl.pb[2], dh = Math.hypot(fl.pb[0] - fl.pa[0], fl.pb[1] - fl.pa[1]), dt = fl.t - fl.ta, sp = Math.hypot(fl.vb[0], fl.vb[1], fl.vb[2]);
        out.push('the glide from ' + Wn.Wd.W.glide + ' m, with no input: ' + (stopped ? (G.K[10] ? 'caught before the ground after ' : 'stopped after ') + (G.K[4] - G.K[3]) : 'NOT STOPPED in ' + (limit / 1000) + ' s, after ' + (k1 - k0)) + ' slots (' + subs + ' shorter than h: substeps and the slow motion\'s), ' + fl.t.toFixed(2) + ' s of game time in the air | ' + (fl.pb[1] - fl.p0[1]).toFixed(2) + ' m ahead, ' + (fl.pb[0] - fl.p0[0]).toFixed(3) + ' m to the side, ' + (fl.p0[2] - fl.pb[2]).toFixed(2) + ' m down'
          + ' | after its first 2 s: ' + (fl.a && dt > 0 ? (Math.hypot(dh, dz) / dt).toFixed(3) + ' m/s along its path, sink ' + (dz / dt).toFixed(3) + ' m/s, a glide of 1 in ' + (dh / Math.max(dz, 1e-9)).toFixed(2) : 'no path') + ' | at its end ' + sp.toFixed(3) + ' m/s, sink ' + (-fl.vb[2]).toFixed(3) + ' m/s | the rigid trim: ' + T.V.toFixed(3) + ' m/s, sink ' + (-T.V * Math.sin(T.gam)).toFixed(3) + ' m/s, 1 in ' + (-1 / Math.tan(T.gam)).toFixed(2) + ', attack ' + (T.a * 180 / Math.PI).toFixed(2) + ' degrees | ' + F.keeper.breaks(G.K[6], G.K[7], G.K[8], G.K[9]) + ' | ' + pace);
      } else if (i === 5) { const pl = await paperEnd(); out.paper = (out.paper === undefined || out.paper) && pl.ok; const S = Wn.splat; // build 179: the splat
        out.push(slowLine); out.push('the splat (build 179): the ' + (G.plane || 'plane') + (G.grow ? '\'s start plane' : '') + ' nose first at ' + S.V + ' m/s, ' + S.deg + ' degrees down, its lowest joint 1 mm over the floor: ' + (stopped ? 'stopped after ' + (G.K[4] - G.K[3]) : 'NOT STOPPED in ' + (limit / 1000) + ' s, after ' + (k1 - k0)) + ' slots (' + subs + ' shorter than h: substeps and the slow motion\'s) | ' + F.keeper.breaks(G.K[6], G.K[7], G.K[8], G.K[9]) + ' | ' + shape + ' | ' + pl.line + ' | ' + pace);
      } else { const pl = await paperEnd(); out.paper = (out.paper === undefined || out.paper) && pl.ok; // build 149
      out.push(slowLine);
      out.push('throw ' + (i + 1) + ', ' + names[i] + ' at ' + Wn.Wd.speeds[i] + ' m/s: ' + (stopped ? (G.K[10] ? 'caught before the ground after ' : 'stopped after ') + (G.K[4] - G.K[3]) : 'NOT STOPPED in ' + (limit / 1000) + ' s, after ' + (k1 - k0)) + ' slots (' + subs + ' shorter than h: substeps and the slow motion\'s), the first contact ' + (firstTouch > 0 ? (firstTouch - G.K[3]) + ' slots after the throw' : 'none') + ' | ' + F.keeper.breaks(G.K[6], G.K[7], G.K[8], G.K[9]) + ' | ' + shape + ' | ' + pl.line + ' | ' + (await crumple(G, M)) + ' | ' + sx.line + ' | ' + pace); }
      if (!stopped) G.K[0] = 2; // a throw that did not stop: the keeper's phase set to stopped, so the touch below brings the plane home and the next throw starts from there
      F.inputs.push(G.I, 2, 0, 0, 0, performance.now()); // home
      const w1 = performance.now(); while (G.K[0] !== 0 && vis(w1) < 10000) await sleep(50);
    }
    } finally { if (Wn.glide) Wn.glide.c[2] = cruiseZ; } // the game's cruise takes its own height again, also after an error in a throw
    G.run = false; await M.idle(); G.onAnswer = null; G.I.live = false;
    det.push('throws: ' + out.join(' | '));
    return out;
  }
  async function latticeFlight(G, M, stepMs, lab) { // build 145 (builds 144 to 226: with the levels), and from build 240 on the GPU's own work: the lattice in the game's own loop (spec 6). A cruise, as the keeper starts it, and a cut through the middle at step CUT
    // (the input log's kind 5). The GPU's search finds the pieces, the other half's panels leave the plane's lattice, and then they join their own half's, four a step at the most. A snapshot at step S1, in the middle of that, and the flight on to step S2. There each panel stands in the lattice of the body that holds it, and the
    // solved form is the exact one of those panels. Then that snapshot back and a replay: the same state and summaries, bit for bit
    // lab: a lab's own numbers for a short run on the software GPU (BAYS: the cut that many joints from the wing's end)
    const o = lab || {}, CUT = o.CUT || 60, S1 = o.S1 || CUT + 30, S2 = o.S2 || CUT + 180, xs = G.T.xs, k0 = xs.findIndex((v) => Math.abs(v) < 5e-7), kc = o.BAYS ? xs.length - 1 - o.BAYS : k0, x0 = 0.5 * (xs[kc] + xs[kc + 1]), limit = Math.max(60000, 3 * S2 * stepMs), St = G.St, n = St.n, Air = G.Air, N = Air.N, NONE = F.air.NONE;
    G.run = false; await M.idle(); M.fresh(); await M.summary0(); G.C.paused = false; G.snapEvery = false;
    F.inputs.clear(G.I); G.I.live = false; G.K[1] = 3; F.inputs.insert(G.I, 1, 2, 0, 0, 0); F.inputs.insert(G.I, CUT, 5, x0, 0, 0); F.inputs.seek(G.I, 1); // the cruise's touch at step 1, the cut at CUT
    const A1 = new Float32Array((S2 - S1) * L.sum), A2 = new Float32Array((S2 - S1) * L.sum); let into = A1, snapS1 = null;
    G.onAnswer = (s) => { if (s > S1 && s <= S2) { const o = F.ring.at(G.ring, s); into.set(G.ring.f.subarray(o, o + L.sum), (s - S1 - 1) * L.sum); } };
    G.onSnap = (S) => { if (S.head[2] === S1 && !snapS1) snapS1 = S.buf.slice(0); };
    G.snapAt = S1; G.stopAt = S2; const w0 = performance.now();
    G.run = true;
    while (G.C.k < S2 && vis(w0) < limit) await sleep(50);
    G.run = false; await M.idle();
    const runMs = performance.now() - w0, X = await M.readState(), at = (B, off, name, words) => new Uint32Array(B.slice(off + F.engine.stateAt(G.E, name), off + F.engine.stateAt(G.E, name) + 4 * words)), H = 3 * n, Gq = H + 16 + Math.ceil(n / 64) + n;
    const agr = at(X, 0, 'agr', N), S = new Float32Array(at(X, 0, 'asv', N * N).buffer), pcs = at(X, 0, 'pcs', G.E.pcsBytes / 4), rec = { mrk: at(X, 0, 'mrk', G.E.m), lab: pcs.subarray(0, n), main: pcs[H], count: pcs[H + 6], gone: Uint8Array.from(pcs.subarray(Gq, Gq + n), (v) => (v !== 0 ? 1 : 0)) }, want = F.air.groupsOf(Air, St, rec);
    let differ = 0, ds = 0, sm = 0; const E1 = F.air.solve(Air.L, agr, new Float64Array(N * N)), count = (a) => { const m = new Map(); for (let k = 0; k < N; k++) if (a[k] !== NONE) m.set(a[k], (m.get(a[k]) || 0) + 1); return m; }; for (let k = 0; k < N; k++) if (agr[k] !== want[k]) differ++; for (let i = 0; i < N * N; i++) { sm = Math.max(sm, Math.abs(E1[i])); ds = Math.max(ds, Math.abs(S[i] - E1[i])); }
    const has = count(agr), tookL = differ === 0 && has.size >= 2 && ds < 1e-4 * sm;
    let line = 'the lattice in the game (builds 145 and 240): a cruise cut through the middle at step ' + CUT + ' (x = ' + x0.toFixed(4) + ' m), to step ' + G.C.k + ' in ' + (runMs / 1000).toFixed(1) + ' s | there ' + rec.count + ' pieces, and the GPU has given each panel its place by itself: ' + [...has].sort((a, b) => a[0] - b[0]).map((e) => e[1] + (e[0] === 0 ? ' on the plane\'s lattice' : ' on the lattice of part ' + (e[0] - 1))).join(', ') + '; ' + differ + ' panels stand in another lattice than their body\'s | the solved form within ' + (ds / Math.max(sm, 1e-30)).toExponential(1) + ' of the exact one' + (tookL ? '' : ' (WRONG)');
    let same = false;
    if (!snapS1) line += ' | no snapshot at step ' + S1 + ' (WRONG)';
    else {
      const m1 = at(snapS1, F.snapshot.gpuPart(snapS1).byteOffset, 'agr', N); let on = 0; for (let k = 0; k < N; k++) if (m1[k] !== agr[k]) on++; // on: the panels whose place changes after the snapshot
      into = A2; M.restoreFrom(snapS1); G.C.paused = false;
      const tp = performance.now(); while (G.C.k < S2) { G.fn[F.FN.now] = performance.now(); M.submit(false, F.TIME.kmax, false); await M.idle(); }
      const Y = await M.readState(), cs = cmp(X, Y), ca = cmp(A1.buffer, A2.buffer);
      same = cs.n === 0 && ca.n === 0 && on > 0;
      line += ' | at the snapshot of step ' + S1 + ' ' + on + ' panels have not their last place yet' + (on > 0 ? '' : ' (WRONG)') + ', and a replay from it to step ' + S2 + ' in ' + ((performance.now() - tp) / 1000).toFixed(1) + ' s | the state at ' + S2 + ': ' + (cs.n === 0 ? 'identical' : cs.n + ' words differ') + ' | ' + (S2 - S1) + ' summaries: ' + (ca.n === 0 ? 'identical' : ca.n + ' words differ') + (same ? '' : ' (WRONG)');
    }
    G.onAnswer = null; G.onSnap = null; G.stopAt = Infinity; G.snapAt = -1; G.I.live = true;
    return { ok: same && tookL, line: line };
  }
  async function leavesFlight(G, M, stepMs) { // build 150: the leave off the screen in the game's own loop (proc/leave.js; spec 5.4). A cruise, as the keeper starts it. After step PEEL the test
    // peels every edge of N squares of the upper skin by hand (the marks' buffer: no cut frees a square). They fly, stop in the air and pass behind the eye. The draw says when each did not show for
    // the grace, and the page sends each leave as an input, one at a time. A snapshot at step S1 (after the peel, before the first leave), and the flight on until 24 steps after the last leave (step S2). Then that
    // snapshot back and a replay with the log's inputs alone: the same leaves at the same steps, and the same state and summaries, bit for bit
    const N = 3, PEEL = 30, GR = F.LEAVE.grace, GAP = F.LEAVE.gap, S1 = PEEL + Math.min(80, GR - 10), CAP = PEEL + 900, St = G.St, n = St.n, nS = St.nS, dev = G.gpu.dev, PP = F.cpuStep.PP, limit = Math.max(60000, 3 * CAP * stepMs), picks = []; // CAP: the flight's last step at the most. The flight ends 24 steps after the last square's leave
    for (let s = 0; s < St.nQ && picks.length < N; s += 7) if (St.sq[s * 8 + 7] !== F.frame.NONE && St.side[s * 3 + 2] > 0.9) picks.push(s);
    G.run = false; await M.idle(); M.fresh(); await M.summary0(); G.C.paused = false; G.snapEvery = false;
    F.inputs.clear(G.I); G.I.live = true; G.K[1] = 3; F.inputs.insert(G.I, 1, 2, 0, 0, 0); F.inputs.seek(G.I, 1); // the cruise's touch at step 1. The log stays live: the leaves come from the page
    G.Sp.hold = 1e9; // build 156: the spider builds nothing in this flight, so each square flies until it leaves (in play she mends a square when she gets there: Tony's C at build 155)
    const A1 = new Float32Array((CAP - S1) * L.sum), A2 = new Float32Array((CAP - S1) * L.sum); let into = A1, snapS1 = null;
    G.onAnswer = (s) => { if (s > S1 && s <= CAP) { const o = F.ring.at(G.ring, s); into.set(G.ring.f.subarray(o, o + L.sum), (s - S1 - 1) * L.sum); } };
    G.onSnap = (S) => { if (S.head[2] === S1 && !snapS1) snapS1 = S.buf.slice(0); };
    const w0 = performance.now(); G.stopAt = PEEL; G.run = true;
    while (G.C.k < PEEL && vis(w0) < limit) await sleep(20);
    G.run = false; await M.idle();
    for (const s of picks) dev.queue.writeBuffer(G.E.buf.mrk, (nS + s) * 4, new Uint32Array([15])); // by hand, between two steps: every edge of these squares peeled
    G.snapAt = S1; G.stopAt = CAP; G.run = true;
    while (G.C.k < G.stopAt && vis(w0) < limit) {
      await sleep(50);
      if (G.stopAt === CAP) { let c = 0, last = 0; for (let i = 0; i < G.I.n; i++) if (G.I.v[i * 4] === 6) { c++; last = G.I.step[i]; } if (c >= N) G.stopAt = Math.min(CAP, Math.max(G.C.k, last) + 24); } // every square's leave is in the log: 24 steps more, so that the step acts and a drawn frame answers
    }
    G.run = false; await M.idle();
    const S2 = G.C.k, runMs = performance.now() - w0, X = await M.readState(), pap = new Float32Array(X.slice(0), F.engine.stateAt(G.E, 'pap'), St.nQ * PP), kinds = picks.map((s) => pap[s * PP + 3]), sent = [];
    for (let i = 0; i < G.I.n; i++) if (G.I.v[i * 4] === 6) sent.push({ step: G.I.step[i], sq: G.I.v[i * 4 + 1] - n });
    let apart = Infinity; for (let i = 1; i < sent.length; i++) apart = Math.min(apart, sent[i].step - sent[i - 1].step);
    const left = kinds.filter((K) => K === 11).length, W = (ok) => (ok ? '' : ' (WRONG)'); // build 151: each clause says by itself if it is wrong (build 150 put one mark at the line's fourth clause for all of them)
    const okLeft = left === N, okSent = sent.length === N && sent.every((e) => picks.indexOf(e.sq) >= 0) && new Set(sent.map((e) => e.sq)).size === N, okGap = N < 2 || apart >= GAP, okFirst = sent.every((e) => e.step > S1 && e.step >= PEEL + GR), okView = G.V.loose === 0, okRun = okLeft && okSent && okGap && okFirst && okView;
    let line = 'the leave off the screen in the game (builds 150 and 151): a cruise, and after step ' + PEEL + ' every edge of ' + N + ' squares peeled by hand (squares ' + picks.join(', ') + '), to step ' + S2 + ' in ' + (runMs / 1000).toFixed(1) + ' s (' + CAP + ' at the most) | ' + left + ' of them left the step (their kinds at the end: ' + kinds.join(', ') + '; 11: it left)' + W(okLeft) + ' | the page sent ' + sent.length + ' leaves as inputs: ' + (sent.map((e) => 'square ' + e.sq + ' at step ' + e.step).join(', ') || 'none') + W(okSent) + (sent.length > 1 ? ', ' + apart + ' steps apart in the log at the least (' + GAP + ' at the least may)' + W(okGap) : '') + ', the first ' + (sent.length ? sent[0].step - PEEL : '?') + ' steps after the peel (the grace is ' + GR + ')' + W(okFirst) + ' | the draw\'s last answer: ' + G.V.loose + ' loose squares' + W(okView);
    let same = false;
    if (!snapS1) line += ' | no snapshot at step ' + S1 + ' (WRONG)';
    else {
      into = A2; M.restoreFrom(snapS1); G.C.paused = false; G.I.live = false; G.stopAt = S2; // the log's own inputs alone, to the same last step
      const tp = performance.now(); while (G.C.k < S2) { G.fn[F.FN.now] = performance.now(); M.submit(false, F.TIME.kmax, false); await M.idle(); }
      const Y = await M.readState(), cs = cmp(X, Y), ca = cmp(A1.buffer, A2.buffer), pap2 = new Float32Array(Y.slice(0), F.engine.stateAt(G.E, 'pap'), St.nQ * PP), left2 = picks.filter((s) => pap2[s * PP + 3] === 11).length;
      same = cs.n === 0 && ca.n === 0 && left2 === N;
      line += ' | a replay from the snapshot at step ' + S1 + ' to step ' + S2 + ' in ' + ((performance.now() - tp) / 1000).toFixed(1) + ' s, with the log\'s inputs alone: ' + left2 + ' of them left | the state at ' + S2 + ': ' + (cs.n === 0 ? 'identical' : cs.n + ' words differ') + ' | ' + (S2 - S1) + ' summaries: ' + (ca.n === 0 ? 'identical' : ca.n + ' words differ') + (same ? '' : ' (WRONG)');
    }
    G.onAnswer = null; G.onSnap = null; G.stopAt = Infinity; G.snapAt = -1; G.I.live = true; G.Sp.hold = 0;
    return { ok: okRun && same, line: line };
  }
  async function partFlight(G, M, stepMs, lab) { // build 153: a cut part's leave in the game's own loop, by the picture (spec 5.4; build 152 put the leave into the log by hand). A cruise, cut through the middle at
    // step CUT by the input log. The log stays live, and the page itself sends each part's leave once the part did not show for the grace. At step STOP the flight stands still, and the draw's own kernels
    // (visJ, visP) answer by hand, under the next step's number (build 212: the page's own last frame, whose view the GPU had moved onto the plane, had marked joints with step STOP, and 3 of them stood out of the view that this check knows), for the part with the most joints, for the plane and for a joint that is no piece's least, against the CPU's rule from the same places and the same view. A snapshot
    // at S1, before any leave. The flight goes on until the lattice without the part acted and RUN steps more (S2; CAP at the most). Then that snapshot back and a replay with the log's inputs
    // alone: the same state and summaries, bit for bit. Then the Home button: no joint is gone. lab, a lab's own numbers for a short run on the software GPU (tools/page_loose.js): CUT, STOP, S1, T0, RUN, CAP, GROW.
    // Builds 154 and 155: the join. The test's hold keeps the page's joins back until step S2, so the three speeds stay those of build 153. From S2 on the page sends them, one part at a time,
    // and the part grows again: the flight goes on until 24 steps after the sixth part (S3; GROW steps after S2 at the most), and the replay and the Home button follow there
    const o = lab || {}, CUT = o.CUT || 60, STOP = o.STOP || 130, S1 = o.S1 || 140, T0 = o.T0 || 150, RUN = o.RUN || 100, CAP = o.CAP || 900, GROW = o.GROW || 600, TOP = CAP + GROW, GR = F.LEAVE.grace, GAP = F.LEAVE.gap, xs = G.T.xs, k0 = xs.findIndex((v) => Math.abs(v) < 5e-7), x0 = 0.5 * (xs[k0] + xs[k0 + 1]);
    const St = G.St, n = St.n, nS = St.nS, PP = F.cpuStep.PP, H = 3 * n, Gq = H + 16 + Math.ceil(n / 64) + n, dev = G.gpu.dev, U = GPUBufferUsage, limit = Math.max(120000, 4 * TOP * stepMs), W = (ok) => (ok ? '' : ' (WRONG)');
    G.run = false; await M.idle(); M.fresh(); await M.summary0(); G.C.paused = false; G.snapEvery = false; G.Sp.hold = 1e9; // no part of the spider's yet
    F.inputs.clear(G.I); G.I.live = true; G.K[1] = 3; F.inputs.insert(G.I, 1, 2, 0, 0, 0); F.inputs.insert(G.I, CUT, 5, x0, 0, 0); F.inputs.seek(G.I, 1); // the cruise's touch at step 1, the cut at CUT. The log stays live: the leaves come from the page
    const A1 = new Float32Array((TOP - S1) * L.sum), A2 = new Float32Array((TOP - S1) * L.sum), tm = new Float64Array(TOP + 2); let into = A1, snapS1 = null;
    G.onAnswer = (s) => { if (into === A1 && s <= TOP) tm[s] = performance.now(); if (s > S1 && s <= TOP) { const q = F.ring.at(G.ring, s); into.set(G.ring.f.subarray(q, q + L.sum), (s - S1 - 1) * L.sum); } };
    G.onSnap = (S) => { if (S.head[2] === S1 && !snapS1) snapS1 = S.buf.slice(0); };
    const w0 = performance.now(); G.stopAt = STOP; G.run = true;
    while (G.C.k < STOP && vis(w0) < limit) await sleep(20);
    G.run = false; await M.idle();
    const Sx = G.Sx, cnt = new Map(); for (let i = 0; i < n; i++) if (!Sx.on[i]) cnt.set(Sx.lab[i], (cnt.get(Sx.lab[i]) || 0) + 1);
    let r = -1, big = 0; for (const [l, c] of cnt) if (c > big) { big = c; r = l; } // the part: the piece with the most joints that is not the plane, by the CPU's read
    const gen0 = Sx.gen, pieces0 = Sx.count, kk = { shown: 0, diff: 0, near: 0, part: '', ok: false };
    if (r >= 0) { // the draw's kernels by hand, with the page's own renderer and the view of its newest frame, the joints at their newest places (the blend at 1)
      const R = G.R, cd = R.camData; cd[16] = 1; dev.queue.writeBuffer(R.cam, 0, cd);
      const pass = async (piece) => { const enc = dev.createCommandEncoder(), bj = dev.createBuffer({ size: n * 4, usage: U.MAP_READ | U.COPY_DST }), bo = dev.createBuffer({ size: 32, usage: U.MAP_READ | U.COPY_DST }); F.render.shows(R, enc, G.C.k + 1, undefined, piece); enc.copyBufferToBuffer(R.visj, 0, bj, 0, n * 4); enc.copyBufferToBuffer(R.vout, 0, bo, 0, 32); dev.queue.submit([enc.finish()]);
        await bj.mapAsync(GPUMapMode.READ); await bo.mapAsync(GPUMapMode.READ); const v = new Uint32Array(bj.getMappedRange().slice(0)), q = new Uint32Array(bo.getMappedRange().slice(0)); bj.destroy(); bo.destroy(); return { v: v, o: q }; };
      const X0 = await M.readState(), pos = new Float32Array(X0.slice(0), F.engine.stateAt(G.E, 'pos'), n * 8), pc = new Uint32Array(X0.slice(0), F.engine.stateAt(G.E, 'pcs'), G.E.pcsBytes / 4), main = pc[H], k = G.C.k + 1;
      const p1 = await pass(r + 1), p2 = await pass(main + 1); let inner = -1; for (let i = 0; i < n && inner < 0; i++) if (pc[i] !== i) inner = i; // a joint that is no piece's least joint
      const p3 = await pass(inner + 1), p4 = await pass(0); let newest = 0, joints = 0;
      for (let i = 0; i < n; i++) { // the CPU's rule: the joint's place (its high part, as the draw reads it) in the view's volume. near: where f32 may round either way. Build 197: each clip number's f32
        // rounding in the draw (the blend's ulp of the place, and the four terms of the matrix's row: 3 ulps of their magnitudes, u[t]). Up to build 196 the band was 1e-4 of w, and 3000 m up
        // an f32 place holds only about 0.2 mm: build 196's phone run put 3 joints past that band
        const x = pos[i * 8], y = pos[i * 8 + 1], z = pos[i * 8 + 2], c = [0, 1, 2, 3].map((t) => cd[t] * x + cd[4 + t] * y + cd[8 + t] * z + cd[12 + t]), w = c[3], ins = w > 0 && Math.abs(c[0]) <= w && Math.abs(c[1]) <= w && c[2] >= 0 && c[2] <= w;
        const u = [0, 1, 2, 3].map((t) => 3 * Math.pow(2, -23) * (Math.abs(cd[t] * x) + Math.abs(cd[4 + t] * y) + Math.abs(cd[8 + t] * z) + Math.abs(cd[12 + t])));
        const near = Math.abs(w) <= u[3] || Math.abs(Math.abs(c[0]) - w) <= u[0] + u[3] || Math.abs(Math.abs(c[1]) - w) <= u[1] + u[3] || Math.abs(c[2]) <= u[2] || Math.abs(c[2] - w) <= u[2] + u[3], shown = p1.v[i] === k;
        if (shown) kk.shown++; if (near) kk.near++; else if (shown !== ins) kk.diff++;
        if (pc[i] === r) { joints++; if (p1.v[i] > newest) newest = p1.v[i]; }
      }
      const want = k >= newest && k - newest >= GR ? r + 1 : 0, okPart = p1.o[4] === want && p1.o[5] === newest && p1.o[6] === joints && p1.o[7] === r + 1 && joints === big;
      const okNo = p2.o[4] === 0 && p2.o[6] === 0 && p2.o[7] === main + 1 && p3.o[4] === 0 && p3.o[6] === 0 && p4.o[4] === 0 && p4.o[5] === 0 && p4.o[6] === 0 && p4.o[7] === 0; // the plane, a joint that is no least joint, and no piece: none may leave
      kk.part = 'its ' + p1.o[6] + ' joints showed last at step ' + p1.o[5] + ' (the CPU\'s count from the same table: ' + joints + ' and ' + newest + ')' + W(okPart) + ', and the plane, a joint that is no piece\'s least joint and no piece give no leave: ' + (okNo ? 'yes' : 'NO (WRONG)');
      kk.ok = okPart && okNo && kk.diff === 0 && kk.near < 0.05 * n;
    }
    const sent = [], seenAt = new Map(); let S2 = CAP, act = false; // the leaves in the log, each part's last shown step as its answer said, and whether the part's leave has come
    const leaves = () => { sent.length = 0; for (let i = 0; i < G.I.n; i++) if (G.I.v[i * 4] === 6) sent.push({ step: G.I.step[i], num: G.I.v[i * 4 + 1] }); };
    G.snapAt = S1; G.stopAt = CAP; G.run = true;
    while (G.C.k < G.stopAt && vis(w0) < limit) {
      await sleep(40); leaves();
      if (G.V.parts > seenAt.size && G.V.part >= 0 && !seenAt.has(G.V.part)) seenAt.set(G.V.part, G.V.seen); // the answer that sent the newest part's leave
      const mine = sent.find((e) => e.num === r);
      if (mine && !act) { act = true; S2 = Math.min(CAP, Math.max(G.C.k, mine.step + 48 + RUN)); G.stopAt = S2; } // 48 steps after the part's leave: its panels leave the lattice in them, four a step (build 240). And RUN steps more
    }
    G.run = false; await M.idle(); leaves(); S2 = G.C.k;
    const runMs = performance.now() - w0, X = await M.readState(), view = (name, words) => new Uint32Array(X.slice(0), F.engine.stateAt(G.E, name), words), pcs = view('pcs', G.E.pcsBytes / 4), mrk = view('mrk', G.E.m), pap = new Float32Array(X.slice(0), F.engine.stateAt(G.E, 'pap'), St.nQ * PP);
    const parts = sent.filter((e) => e.num < n), labs = new Set(parts.map((e) => e.num)), mine = parts.find((e) => e.num === r) || null, first = parts.length ? parts[0].step : 0; let apart = Infinity; for (let i = 1; i < sent.length; i++) apart = Math.min(apart, sent[i].step - sent[i - 1].step);
    let gone = 0, goneOff = 0, wantGone = 0, marked = 0, want = 0, k11 = 0, sq = 0, seen = 0; for (let i = 0; i < n; i++) { if (labs.has(pcs[i])) wantGone++; if (pcs[Gq + i]) { gone++; if (!labs.has(pcs[i])) goneOff++; } if (Sx.gone[i]) seen++; }
    for (let k = 0; k < nS; k++) { if (mrk[k] & 64) marked++; if (labs.has(pcs[St.lnk[k * 4]]) || labs.has(pcs[St.lnk[k * 4 + 1]])) want++; }
    const looseLeft = new Set(sent.filter((e) => e.num >= n).map((e) => e.num - n)); // build 192: the loose squares whose leave the page sent (build 191: overspeed's zip lets squares fly)
    for (let s = 0; s < St.nQ; s++) { if (pap[s * PP + 3] === 11) k11++; if (F.cpuStep.paperLeft(St, mrk, s) || looseLeft.has(s)) sq++; } // sq: the squares that the parts hold by each of their glued edges, and the loose squares that left
    const N = G.Air.N, agr = view('agr', N), host = G.Air.L.host; let lost = 0, held = 0; for (let k = 0; k < N; k++) { if (pcs[Gq + host[k * 4]]) held++; if (agr[k] !== F.air.NONE && pcs[Gq + host[k * 4]]) lost++; } // held: the panels of the parts that left; lost: those that still have a place in the lattice
    const rate = (a, b) => (a < b && tm[a] && tm[b] ? 1000 * (b - a) / (tm[b] - tm[a]) : 0), r1 = rate(T0, first - 5), r2 = mine ? rate(mine.step + 48, S2) : 0;
    const okName = r >= 0 && big > 0 && gen0 >= 1, okSent = !!mine && parts.every((e) => e.step >= CUT + GR) && (sent.length < 2 || apart >= GAP), okGone = gone === wantGone && goneOff === 0 && gone >= big, okMark = marked === want && want > 0, okPap = k11 === sq, okRead = seen === gone && Sx.gen > gen0;
    const okLat = act && held > 0 && lost === 0, shown = mine && seenAt.has(r) ? seenAt.get(r) : -1;
    let line = 'a part\'s leave in the game, by the picture, and its way back (builds 153 and 154): a cruise cut through the middle at step ' + CUT + ' (x = ' + x0.toFixed(4) + ' m) | at step ' + STOP + ' the CPU holds its read of generation ' + gen0 + ': ' + pieces0 + ' pieces, and the part with the most joints is label ' + r + ' with ' + big + ' joints' + W(okName)
      + ' | the draw\'s kernels there, by hand: ' + kk.shown + ' of the ' + n + ' joints show in the frame\'s view, ' + kk.diff + ' differ from the CPU\'s rule (' + kk.near + ' lie on the view\'s side and may go either way)' + W(kk.diff === 0 && kk.near < 0.05 * n) + '; for the part, ' + (kk.part || 'no answer (WRONG)')
      + ' | the page sent ' + parts.length + ' leaves of parts: ' + (parts.map((e) => 'label ' + e.num + ' at step ' + e.step).join(', ') || 'none') + (sent.length > parts.length ? ' (and ' + (sent.length - parts.length) + ' of loose squares)' : '') + (sent.length > 1 ? ', ' + apart + ' steps apart at the least (' + GAP + ' may)' : '') + (shown >= 0 ? '; the part showed last at step ' + shown + ', so its leave came ' + (mine.step - shown) + ' steps after that (the grace is ' + GR + ')' : '') + W(okSent)
      + ' | at step ' + S2 + ' (' + (runMs / 1000).toFixed(1) + ' s; ' + CAP + ' at the most): ' + gone + ' joints gone (those of the parts that left: ' + wantGone + '; ' + goneOff + ' of another piece)' + W(okGone) + ', ' + marked + ' sticks with the mark (those with a joint of such a part: ' + want + ')' + W(okMark) + ', ' + k11 + ' squares of kind 11 (those that such a part holds by each glued edge, and the loose squares that left: ' + sq + ')' + W(okPap) + ', and the CPU\'s newest read (generation ' + Sx.gen + ') holds ' + seen + ' gone joints' + W(okRead)
      + ' | ' + lost + ' of the ' + held + ' panels of the parts that left still have a place in the lattice' + W(okLat)
      + ' | the flight ran ' + r1.toFixed(1) + ' steps a second with the parts in the step, and ' + r2.toFixed(1) + ' after the part\'s leave';
    const NP = 6, pulses = [], built = []; let S3 = S2, okGrow = false; // builds 154 and 155: from S2 on the page may send the join's parts, one at a time, and the part grows again
    { const pulsesNow = () => { pulses.length = 0; built.length = 0; for (let i = 0; i < G.I.n; i++) if (G.I.v[i * 4] === 7) { pulses.push(G.I.step[i]); built.push(G.I.v[i * 4 + 1]); } }, CAP3 = Math.min(TOP, S2 + GROW);
      G.Sp.hold = 0; G.stopAt = CAP3; G.run = true;
      const backAt = () => { for (let i = 0; i < built.length; i++) { const q = built[i]; if (q < nS && (pcs[Gq + St.lnk[q * 4]] !== 0 || pcs[Gq + St.lnk[q * 4 + 1]] !== 0)) return pulses[i]; } return -1; }; // build 180: the step of the first part that brings a joint that was gone at S2
      while (G.C.k < G.stopAt && vis(w0) < limit) { await sleep(40); pulsesNow(); const b = backAt(); if (pulses.length >= NP && b >= 0 && G.stopAt === CAP3) G.stopAt = Math.min(CAP3, Math.max(G.C.k, pulses[NP - 1], b) + 24); } // 24 steps after part NP and after the first part that brings a lost joint back (build 180: the spider mends the cracked sticks first, so on the matchstick plane her first 6 parts brought none)
      G.run = false; await M.idle(); pulsesNow(); S3 = G.C.k; }
    const X3 = await M.readState(), pcs3 = new Uint32Array(X3.slice(0), F.engine.stateAt(G.E, 'pcs'), G.E.pcsBytes / 4), mrk3 = new Uint32Array(X3.slice(0), F.engine.stateAt(G.E, 'mrk'), G.E.m); let gone3 = 0, miss3 = 0, hid3 = 0, held3 = 0, cr3 = 0;
    for (let i = 0; i < n; i++) if (pcs3[Gq + i]) gone3++;
    for (let k = 0; k < nS; k++) { const a = pcs3[Gq + St.lnk[k * 4]] !== 0, b = pcs3[Gq + St.lnk[k * 4 + 1]] !== 0; if ((a || b) && (mrk3[k] & 64) === 0) miss3++; if (!a && !b && (mrk3[k] & 100) === 64) hid3++; if (a !== b && (mrk3[k] & 36) === 0) held3++; } // miss3: a stick with a gone joint shows; hid3: a stick of the step holds without a show; held3: a stick from the plane to a joint that is still gone must hold nothing
    const MINJ = Math.round(F.PHYS.spider.patch * F.TIME.rate); // build 156: the spider's least time for a part, in steps
    { const all = pulses.slice().sort((a, b) => a - b), here3 = (j) => pcs3[Gq + j] === 0 && pcs3[j] === pcs3[3 * n], kinds = []; let ap = Infinity, whole = 0, back = 0; for (let i = 1; i < all.length; i++) ap = Math.min(ap, all[i] - all[i - 1]);
      for (let i = 0; i < built.length; i++) { const q = built[i], at = pulses[i]; // each part that the page sent before the stop is whole now: a stick with no mark between two joints of the plane, or a paper square with no mark
        if (at > S3) continue; let off = false; for (let e = 0; e < G.I.n; e++) if (G.I.v[e * 4] === 8 && G.I.v[e * 4 + 1] === q && G.I.step[e] > at) off = true; if (off) continue; // (build 222: a part that she took off again, for a place that needs it more)
        if (q >= nS + St.nQ) { const s = (q - nS - St.nQ) >> 1, ok = mrk3[nS + s] === 0 || mrk3[nS + s] >= F.energy.ACROSS; if (ok) whole++; kinds.push('a stick across square ' + s + (ok ? '' : ' (mark ' + mrk3[nS + s] + ')')); continue; } // (builds 221 and 222: or the paper that took its place)
        if (q < nS) { const ok = mrk3[q] === 0 && here3(St.lnk[q * 4]) && here3(St.lnk[q * 4 + 1]); if (ok) whole++; else if ((mrk3[q] & 7) !== 0) cr3++; kinds.push('stick ' + q + (ok ? '' : ' (mark ' + mrk3[q] + ')')); }
        else { const ok = mrk3[q] === 0; if (ok) whole++; kinds.push('square ' + (q - nS) + (ok ? '' : ' (mark ' + mrk3[q] + ')')); } }
      let went = 0; back = 0; for (let i = 0; i < n; i++) { if (pcs[Gq + i] && !pcs3[Gq + i]) back++; if (!pcs[Gq + i] && pcs3[Gq + i]) went++; } // build 190: the joints that were gone at S2 and came back, and apart from them the joints that went since (build 189: a part that the spider takes off, or that leaves)
      okGrow = pulses.length >= NP && pulses[0] >= S2 && whole + cr3 === kinds.length && whole >= 1 && back >= 1 && back <= kinds.length && miss3 === 0 && hid3 === 0 && held3 === 0 && ap >= MINJ; // build 156: the spider's pace (a part takes her walk and its fix time), and a mended stick may crack again under the half plane's load (cr3)
      line += ' | the join (builds 154 to 156): from step ' + S2 + ' on the spider sent ' + pulses.length + ' parts, one at a time (steps ' + (pulses.join(', ') || 'none') + '; each ' + (ap === Infinity ? '?' : ap) + ' steps or more after the one before, ' + MINJ + ' at the least may): ' + (kinds.join(', ') || 'none') + '. At step ' + S3 + ' ' + whole + ' of them are whole on the plane (' + cr3 + ' cracked again), and ' + back + ' of the ' + gone + ' gone joints came with them, ' + went + ' more went (her takes, and the parts that left): ' + gone3 + ' gone; ' + miss3 + ' sticks with a gone joint show, ' + hid3 + ' sticks of the plane hold without a show, ' + held3 + ' sticks hold a gone joint to the plane; the flight ran ' + rate(pulses.length ? pulses[0] : S2, S3).toFixed(1) + ' steps a second meanwhile' + W(okGrow); }
    let same = false, home = false;
    if (!snapS1) line += ' | no snapshot at step ' + S1 + ' (WRONG)';
    else {
      into = A2; M.restoreFrom(snapS1); G.C.paused = false; G.I.live = false; G.stopAt = S3;
      const tp = performance.now(); while (G.C.k < S3) { G.fn[F.FN.now] = performance.now(); M.submit(false, F.TIME.kmax, false); await M.idle(); }
      const Y = await M.readState(), cs = cmp(X3, Y), ca = cmp(A1.buffer.slice(0, (S3 - S1) * L.sum * 4), A2.buffer.slice(0, (S3 - S1) * L.sum * 4)); same = cs.n === 0 && ca.n === 0;
      line += ' | a replay from the snapshot at step ' + S1 + ' to step ' + S3 + ' in ' + ((performance.now() - tp) / 1000).toFixed(1) + ' s, with the log\'s inputs alone | the state at ' + S3 + ': ' + (cs.n === 0 ? 'identical' : cs.n + ' words differ') + ' | ' + (S3 - S1) + ' summaries: ' + (ca.n === 0 ? 'identical' : ca.n + ' words differ') + W(same);
      F.inputs.insert(G.I, S3 + 1, 4, 0, 0, 0); G.stopAt = S3 + 3; while (G.C.k < S3 + 3) { G.fn[F.FN.now] = performance.now(); M.submit(false, F.TIME.kmax, false); await M.idle(); } // the Home button, and two steps at home
      const Z = await M.readState(), pz = new Uint32Array(Z.slice(0), F.engine.stateAt(G.E, 'pcs'), G.E.pcsBytes / 4), mz = new Uint32Array(Z.slice(0), F.engine.stateAt(G.E, 'mrk'), G.E.m); let left = 0, marks = 0; for (let i = 0; i < n; i++) if (pz[Gq + i] || pz[i]) left++; for (let k = 0; k < G.E.m; k++) if (mz[k]) marks++;
      home = left === 0 && marks === 0; line += ' | after the Home button: ' + left + ' joints gone or on another piece, ' + marks + ' marks' + W(home);
    }
    G.onAnswer = null; G.onSnap = null; G.stopAt = Infinity; G.snapAt = -1; G.I.live = true;
    G.Sp.hold = 0;
    return { ok: okName && kk.ok && okSent && okGone && okMark && okPap && okRead && okLat && okGrow && same && home, line: line, r1: r1, r2: r2 };
  }
  // ---- The test itself. Build 269 (Tony, 2026-12-26, 15:56: "Can we make the accept test more targeted anyway? It's a million shit in a row? Can we condense the checks?"): on the phone it shows three things in about a minute.
  // 1. The step: the GPU against the CPU step. Only while the step's code of this page is new to this GPU (stepKey): a step that was right here before shows nothing new.
  // 2. The whole plane in the game itself, with the game's own picture: a cruise down the valley, for the pace, then nose down into the ground.
  // 3. The start plane in the game itself: nose down into the ground, and the spider's repair.
  // Every other check of builds 107 to 265 is a row below, by its name. Those test logic that is the same on each device, so Claude runs them in the lab by their names (test/browser.js)
  const ROWS = [ // [name, when, the plane, what the screen says, the check]. when: 'step' (see 1), 'why' (after a wrong row of the step, so that the log says which part is wrong), 'show' (see 2 and 3), 'lab'. The plane: 'whole' (the last form, in a frame of its own) or 'game' (the game's, whose frame holds the parts of all its forms). The check gives ok, its line, and a warning if it has one
    ['whole', 'show', 'game', 'the whole plane', (c) => wholeShow(c)],
    ['small', 'show', 'game', 'the start plane', (c) => smallShow(c)],
    ['kick', 'step', 'whole', 'a kick in free flight', async (c) => { const E = await c.engine(), r = await cpuCheck(c.G, E, c.det, 'a kick'); c.det.push(await solveParts(c.G, E, c.det)); return r; }],
    ['contact', 'step', 'whole', 'a hit at the tree', (c) => touchCheck(c.G, c.det)],
    ['peel', 'step', 'whole', 'the paper\'s peel', (c) => peelCheck(c.G, c.det)],
    ['across', 'step', 'whole', 'a square that bends', (c) => acrossCheck(c.G, c.det)], // build 221
    ['slide', 'step', 'whole', 'paper that slides', (c) => slideCheck(c.G, c.det)], // build 224
    ['lean', 'step', 'whole', 'a plane on a leaning face', (c) => leanCheck(c.G, c.det)], // build 362
    ['sever', 'step', 'whole', 'the tack\'s end', (c) => severCheck(c.G, c.det)],
    ['over', 'step', 'whole', 'overspeed and the dice', (c) => overCheck(c.G, c.det)], // build 190
    ['catch', 'step', 'whole', 'the catch', (c) => catchCheck(c.G, c.det)],
    ['air', 'step', 'whole', 'the air', (c) => airCheck(c.G, c.det)],
    ['debris', 'step', 'game', 'a broken nose into the floor', (c) => touchCheck(c.G, c.det, null, 'debris')], // build 187
    ['bumps', 'step', 'game', 'the wheels on bumpy ground', (c) => touchCheck(c.G, c.det, null, 'bumps')], // build 198
    ['grow', 'step', 'game', 'the growth, the webs and a bird\'s bite', (c) => growCheck(c.G, c.det)], // build 156
    ['pieces', 'why', 'whole', 'the pieces and their own air', (c) => pieceCheck(c.G, c.det)],
    ['physics', 'why', 'whole', 'the ring, the spin and the kick', async (c) => physics(c.G, await c.engine(), c.det)],
    ['rest', 'why', 'whole', 'the plane at rest at home', (c) => rest(c.G, c.M, c.det)],
    ['wheels', 'why', 'game', 'the plane on its wheels', (c) => touchCheck(c.G, c.det, null, 'wheels')], // build 176
    ['dive', 'why', 'game', 'the plane nose first into the floor', (c) => touchCheck(c.G, c.det, null, 'dive')], // build 178
    ['slack', 'lab', 'whole', 'the slack sticks\' drawing', (c) => slackCheck(c.G, c.det)],
    ['aim', 'lab', 'whole', 'the camera\'s aim', (c) => aimCheck(c.G, c.det)], // build 208
    ['replay', 'lab', 'whole', 'a cruise, then its replay from a snapshot', (c) => replayRow(c)],
    ['loss', 'lab', 'whole', 'a GPU device loss', (c) => lossRow(c)],
    ['storage', 'lab', 'whole', 'the storage', (c) => storageRow(c)],
    ['throws', 'lab', 'whole', 'the three throws at the tree, the glides and the splat', async (c) => { const t = await throws(c.G, c.M, c.det, await c.step()); return { ok: !!t.stands && t.paper !== false && (!c.G.Wn.glide || !!t.flown), line: t.join('\n') }; }], // stands: the plane as the page's CPU knows it is the GPU's; paper: no number that is no kind; flown: the flown glide met its rules
    ['lattice', 'lab', 'whole', 'the lattice in the game: a cruise cut in half, and a replay', async (c) => latticeFlight(c.G, c.M, await c.step())], // build 145
    ['leaves', 'lab', 'whole', 'loose squares that leave off the screen, and a replay', async (c) => leavesFlight(c.G, c.M, await c.step())], // build 150
    ['part', 'lab', 'whole', 'a cut part that leaves, and a replay', async (c) => partFlight(c.G, c.M, await c.step())], // build 152
    ['valley', 'lab', 'game', 'down the valley into its ground', async (c) => { const r = await valleyFlight(c.G, c.M, c.det, await c.step()); if (r.scan) r.line += '\n' + r.scan.join('\n'); return r; }], // build 199
    ['wind', 'lab', 'game', 'the super wind', async (c) => windFlight(c.G, c.M, c.det, await c.step())], // build 200
    ['super', 'lab', 'game', 'the super build', async (c) => superFlight(c.G, c.M, c.det, await c.step())], // build 295 (223: the long wing)
    ['start', 'lab', 'game', 'the start on the road', async (c) => startFlight(c.G, c.M, c.det, await c.step())], // build 202
    ['crane', 'lab', 'game', 'her crane turns the plane over', async (c) => craneFlight(c.G, c.M, c.det, await c.step())], // build 214
    ['webs', 'lab', 'game', 'her webs pull the cut ends back', async (c) => webFlight(c.G, c.M, c.det, await c.step())], // build 218
    ['roll', 'lab', 'game', 'the plane rolls down the bumpy fall', (c) => bumpRoll(c.G, c.det)], // build 198
    ['trim', 'lab', 'game', 'the auto trim, on the CPU', async (c) => trimCheck(c.G)], // build 161
    ['sound', 'lab', 'game', 'the sound, on the CPU', () => soundCheck()], // build 226
    ['splat', 'lab', 'game', 'the plane nose first into the floor, live', async (c) => ({ ok: true, line: (await throws(c.G, c.M, c.det, await c.step(), 6, 5)).join('\n') })] // build 179
  ];
  const STEP = /^(particle\/|proc\/(blocks|frame|lattice|air|grow|grown|energy|world|valley|keeper)\.js|shared\/(consts|layout|phys)\.js|test\/(cpu_step|cpu_air|accept)\.js)/, KNOWN = 'fbf2.step'; // the files that the step on the GPU, its tables and its checks come from
  function stepKey(G) { // the step's code in this page, on this GPU and in this browser, as one number
    let h = 2166136261; for (const s of document.scripts) { const t = s.textContent, m = /\/\/ ---- file: (\S+)/.exec(t.slice(0, 200)); if (m && STEP.test(m[1])) for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); }
    return (h >>> 0).toString(16) + (F.proof && F.proof.old() ? ' (the step before)' : '') + ' | ' + G.gpu.name + ' | ' + ((/Chrome\/(\d+)/.exec(navigator.userAgent) || [])[1] || '');
  }
  function known(v) { try { if (v) localStorage.setItem(KNOWN, JSON.stringify(v)); return JSON.parse(localStorage.getItem(KNOWN) || 'null'); } catch (e) { return null; } } // the newest step that was right on this device

  async function runTest(opt) { // the run and its report. opt.rows: see above; none: the phone's test. opt.step: the step's rows also when their code is known. Build 265 (Tony, 2026-12-26, 15:26: "I think tge accept chain got broken."): an error in the chain's own code ends the chain, and the report still
    // shows, with the lines up to there and that error. In builds 259 to 264 the report asked for a line that was no more there: the last status line stayed on the screen, no report came, and the button did nothing until the page opened again
    if (busy) return;
    busy = true; F.arena.awake(true); runs++; PLAY = Object.assign({}, F.webs.SEEN);
    const M = F.main.internals, G = M.G, t0 = performance.now(), hid0 = G.hides, hidMs0 = G.hidMs, R = { pass: true, det: [], sum: [], errs: [], warns: [], rows: [] }; G.hidFirst = -1; // build 147: the report says how often the phone hid the page in this run
    const where = 'page: ' + location.protocol + ' | accept run ' + runs + ' since the page opened | GPU resets on this page before this run: ' + G.lostCount;
    for (const id of ['report', 'copy', 'dl', 'hideReport']) document.getElementById(id).hidden = true;
    let back = null, crew = null; G.run = false; try { await M.idle(); if (G.dress) { G.dress = ''; await M.plant(M.GAME); G.run = false; } /* (build 343: a page that was opened with ?feathers goes back to paper, which the checks are made for) */ if (G.plane === M.GAME) { crew = F.crew.save(G.Crew); back = (await M.snapNow()).buf.slice(0); M.save(performance.now(), true); } } catch (e) { back = null; } // the player's flight waits here and in the storage, and comes back after the test. While a test runs, the page saves nothing (proc/main.js's save)
    try { if (F.proof && F.proof.later()) { await F.proof.settle(G, M.status); await M.plant(M.GAME); G.run = false; } /* build 400: a page that began with the dart flies on the old step, and here is the time for the check of the new one */ await chain(opt || {}, R); }
    catch (e) { R.pass = false; R.errs.push('the chain of the checks stopped, and what came after is not run: ' + (e && e.stack || e)); }
    cover(null); G.onAnswer = null; G.onSnap = null; G.stopAt = Infinity; G.followLog = false; G.expectLoss = false; G.run = false; try { await M.idle(); if (G.plane !== M.GAME) await M.plant(M.GAME); else await M.regrow(true); if (back) { M.restoreFrom(back); F.crew.load(G.Crew, crew); } /* (build 385: with those who were aboard) */ } catch (q) { R.pass = false; R.errs.push('the game\'s plane did not come back: ' + (q && q.message || q)); }
    G.C.paused = !!back && M.flying(); G.I.live = true; G.snapEvery = true; G.run = true; G.testing = false; G.C.real = 0; clearViews(G); F.arena.awake(false); busy = false;
    const hid = G.hides - hid0, hidLine = ' | the phone hid the page ' + (hid ? hid + (hid === 1 ? ' time' : ' times') + ' in this run, ' + ((G.hidMs - hidMs0 + (G.hidAt >= 0 ? performance.now() - G.hidAt : 0)) / 1000).toFixed(1) + ' s in all, first ' + ((G.hidFirst - t0) / 1000).toFixed(0) + ' s after its start (a long frame there is the phone\'s pause)' : '0 times in this run');
    const text = ['FBF ' + F.BUILD.id + ' accept test | ' + new Date().toISOString() + ' | ' + ((performance.now() - t0) / 1000).toFixed(0) + ' s | ' + (R.pass ? 'PASS' : 'FAIL'), '', ...R.sum, 'errors: ' + (R.errs.length ? R.errs.join('; ') : 'none'), 'warnings: ' + (R.warns.length ? R.warns.join('; ') : 'none'), '', where + hidLine, ...R.det].join('\n');
    const rep = document.getElementById('report'), cb = document.getElementById('copy'), dl = document.getElementById('dl'), hr = document.getElementById('hideReport'); rep.textContent = text; rep.hidden = false;
    cb.hidden = false; dl.hidden = false; hr.hidden = false; hr.textContent = 'Hide report'; hr.setAttribute('aria-pressed', 'false'); // build 167: the new report shows, and its Hide button with it
    cb.onclick = () => copy(text);
    dl.onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' })); a.download = 'fbf_accept_' + (/Android/.test(navigator.userAgent) ? 'phone' : 'desktop') + '.txt'; document.body.appendChild(a); a.click(); a.remove(); };
    M.status(R.pass ? 'The accept test passed. Tap Copy and paste the text into our chat.' : 'The accept test failed. Tap Copy and paste the text into our chat.');
    return { pass: R.pass, rows: R.rows, text: text };
  }
  async function plantFor(c, plane) { // the plane that a row needs, at home, with the game's loop stopped
    const M = c.M, G = c.G; if (plane === c.plane) return; if (c.T) { freed(G, c.T); c.T = null; } c.ms = 0; G.run = false; await M.idle(); await M.plant(plane === 'whole' ? M.WHOLE : M.GAME); if (plane === 'whole') await M.regrow(false); G.run = false; await M.idle(); c.plane = plane;
  }
  async function row(c, r) { // one row of ROWS: its answer, its line and its time
    const G = c.G; await plantFor(c, r[2]); c.say(r[3]); const t0 = performance.now(); let x; try { x = await r[4](c); } catch (e) { x = { ok: false, line: r[0] + ': ' + (e && e.message || e) }; }
    G.run = false; await c.M.idle(); G.onAnswer = null; G.onSnap = null; G.stopAt = Infinity; const q = { name: r[0], ok: !!x.ok, line: x.line, s: (performance.now() - t0) / 1000 }; c.R.rows.push(q); if (x.warn) c.R.warns.push(x.warn); return q;
  }
  async function chain(o, R) { // the rows, one after the other. R takes the report's lines (sum), its details (det), the errors, the warnings and each row's answer
    const M = F.main.internals, G = M.G, det = R.det, fail = (s) => { R.pass = false; R.errs.push(s); }, c = { M: M, G: G, R: R, det: det, plane: '', T: null, ms: 0, at: '', limit: o.limit || 0, rounds: o.rounds || 0, scan: o.scan === undefined ? !o.limit : o.scan, secs: o.secs || SHOW.secs }; /* scan (build 373): the wreck's step kernel by kernel, some 2 s on the phone, and minutes on a software GPU */
    c.say = (s) => M.status('Accept test' + c.at + ': ' + s + '...');
    c.engine = async () => c.T || (c.T = await made(G, G.St, null, G.Air)); // a test engine of its own on the same device
    c.step = async () => { if (!c.ms) { const a = await profile(G, await c.engine(), det), b = await groundProfile(G, det); c.ms = Math.max(a.step, b.step); } return c.ms; }; // what a step costs here (ms), for the live rows' limits: a software GPU takes longer
    G.testing = true; G.C.real = 1; clearViews(G); // the page's own status line waits. Build 179: the rows' flights at real time (proc/clock.js's real)
    let model = ''; try { if (navigator.userAgentData) { const h = await navigator.userAgentData.getHighEntropyValues(['model', 'platformVersion']); model = [h.model, h.platform, h.platformVersion].filter(Boolean).join(' '); } } catch (e) { model = ''; }
    det.push('ua: ' + navigator.userAgent); if (model) det.push('device: ' + model); det.push('gpu: ' + G.gpu.name + ' | timestamps ' + yn(G.gpu.ts) + ' | canvas ' + G.canvas.width + 'x' + G.canvas.height + ' | refresh ' + (1000 / G.Q.period).toFixed(1) + ' Hz'); if (F.proof && F.proof.line()) det.push('the step\'s kernels: ' + F.proof.line()); if (F.proof && F.proof.times()) det.push('the step\'s kernels, ' + F.proof.times()); det.push(F.device.line(1000 / G.Q.period)); det.push(M.began());
    const done = () => { for (const r of R.rows) det.push((r.ok ? 'right' : 'WRONG') + ', ' + r.s.toFixed(1) + ' s, ' + r.name + ': ' + r.line); }, wrong = () => R.rows.filter((r) => !r.ok).map((r) => r.name);
    if (o.rows) { const list = o.rows === 'all' ? ROWS : Array.isArray(o.rows) ? ROWS.filter((r) => o.rows.includes(r[0])) : ROWS.filter((r) => r[1] === o.rows); for (const r of list) { c.at = ' ' + (R.rows.length + 1) + ' of ' + list.length; await row(c, r); } // the lab's run: the rows alone
      done(); if (c.T) freed(G, c.T); R.sum.push(R.rows.length + ' rows: ' + (wrong().length ? 'WRONG: ' + wrong().join(', ') : 'right')); if (wrong().length) fail('the rows that are wrong: ' + wrong().join(', ')); return; }
    const key = stepKey(G), was = known(), old = !o.step && was && was.key === key, kind = (k) => ROWS.filter((r) => r[1] === k); c.at = ' 1 of 3';
    if (old) R.sum.push('1. The step, GPU against CPU: not run again. Its code is the one that was right here in build ' + was.id + ' (' + was.at + ').');
    else {
      for (const r of kind('step')) await row(c, r); const n = R.rows.length, s = R.rows.reduce((a, r) => a + r.s, 0), bad = wrong(); if (bad.length) for (const r of kind('why')) await row(c, r); // the rows that say more, only when one is wrong
      R.sum.push('1. The step, GPU against CPU: ' + (bad.length ? 'WRONG in ' + bad.join(', ') : 'right') + '. ' + n + ' checks in ' + s.toFixed(0) + ' s.'); if (bad.length) { fail('the step on this GPU is wrong in: ' + bad.join(', ')); for (const r of R.rows) if (!r.ok) R.sum.push('   ' + r.name + ': ' + r.line.slice(0, 600)); } else known({ key: key, id: F.BUILD.id, at: new Date().toISOString().slice(0, 16).replace('T', ' ') });
    }
    done(); if (c.T) { freed(G, c.T); c.T = null; } let i = 2; for (const r of kind('show')) { c.at = ' ' + i + ' of 3'; const q = await row(c, r); R.sum.push(i++ + '. ' + q.line); if (!q.ok) fail(q.name + ': see its line'); }
    if (!G.test) try { c.say('what this GPU is good at'); det.push(await F.facts.run(G)); det.push(await F.facts.compiles()); } catch (e) { det.push('the GPU in small did not run: ' + (e && e.message || e)); } // build 400 (test/facts.js)
    det.push(webPlay(), F.hook.numbers());
  }

  // ---- The two flights of the phone's test (build 269): the game itself, with its picture, its trees, its slow motion and its spider (G.arena: nothing of them is saved). No finger acts on them (cover), and each starts from its own place, so the numbers of two builds compare
  const SHOW = { secs: [7, 5, 9], V: 10, deg: 60, up: 1.2, still: 0.04 }; // Claude's numbers: the game time (s) of the cruise, of the whole plane after its hit, and of the start plane after its hit with the repair (the lab takes less: opt.secs), the dive's speed (m/s) and its way down (degrees), the height of the lowest joint at its start (m), and the speed under which a wreck lies still (m/s)
  let veil = null; function cover(text) { // over the page while a flight shows: its name at the top, and no finger reaches the game
    if (text === null) { if (veil) veil.remove(); veil = null; return; } if (!veil) { veil = document.createElement('div'); veil.style.cssText = 'position:fixed;inset:0;z-index:1000;touch-action:none;display:flex;justify-content:center;align-items:flex-start;padding-top:calc(34vh + env(safe-area-inset-top,0px));pointer-events:auto'; const t = document.createElement('div'); t.style.cssText = 'background:rgba(var(--paper),0.86);color:rgb(var(--bark));border-radius:9px;padding:6px 12px;font:600 15px/1.3 Georgia,serif;text-align:center;max-width:80vw'; veil.appendChild(t); document.body.appendChild(veil); }
    veil.firstChild.textContent = text;
  }
  function dive(G, g0, V, deg, up) { // a start nose down: the way of the start g0 over the ground, V m/s at deg degrees under the level, the lowest joint up m over the valley
    const St = G.St, P = St.pos, on = G.grow ? G.Gr.built : null, vh = Math.hypot(g0.v[0], g0.v[1]) || 1, ux = g0.v[0] / vh, uy = g0.v[1] / vh, a = -deg * F.D2R, s = Math.sin(a / 2), p = [uy * s, -ux * s, 0, Math.cos(a / 2)], b = g0.q, q = [p[3] * b[0] + p[0] * b[3] + p[1] * b[2] - p[2] * b[1], p[3] * b[1] - p[0] * b[2] + p[1] * b[3] + p[2] * b[0], p[3] * b[2] + p[0] * b[1] - p[1] * b[0] + p[2] * b[3], p[3] * b[3] - p[0] * b[0] - p[1] * b[1] - p[2] * b[2]], r = new Float64Array(3); let z = -Infinity;
    for (let i = 0; i < St.n; i++) if (!on || on[i]) { F.energy.rot(q, 0, P[i * 4], P[i * 4 + 1], P[i * 4 + 2], r, 0); z = Math.max(z, F.world.heightAt(G.Wn, g0.c[0] + r[0], g0.c[1] + r[1]) + up - r[2]); }
    return Object.assign({}, g0, { q: q, c: [g0.c[0], g0.c[1], Math.fround(z)], v: [ux * V * Math.cos(a), uy * V * Math.cos(a), V * Math.sin(a)] });
  }
  async function live(c, start, secs, after, text, off) { // one flight from this start: secs of game time, or after a hit that long (after: s), with its engines off (off). What the steps' answers say of it
    const G = c.G, M = c.M, W = G.grow ? G.Wn.grow : G.Wn, was = W.glide, s = { n: 0, t: 0, lost: 0, bad: 0, hit: -1, ends: 0, sticks: 0, paper: 0, left: 0, still: -1, calm: 0, V: 0, up: 0, turns: 0, float: -1, one: null, end: null }, C = G.C, now = () => ({ to: C.target, of: C.ideal, drawn: G.Q.drawn, late: G.Q.lateDrawn, ms: performance.now() });
    G.run = false; await M.idle(); M.fresh(); await M.summary0(); C.paused = false; F.inputs.clear(G.I); G.I.live = true; G.snapEvery = false; G.K[1] = 3; W.glide = start; cover(text); let go = null;
    G.onAnswer = (k) => { const o = F.ring.at(G.ring, k), f = G.ring.f, u = G.ring.u, dt = f[o + 12], e = f[o + 15] % 4096, V = Math.hypot(f[o + 4], f[o + 5], f[o + 6]); if (G.K[0] === 0) return; s.n++; s.t += dt; s.V = V; if (V > 1) { s.turns = 0; s.up = 0; } if (u[o + 14] & L.flag.lost) s.lost++; if (f[o + 7] > 0 || !(V < 1e3)) s.bad++; if (s.hit < 0 && (u[o + 13] & 255) > 0) { s.hit = s.t; s.one = now(); }
      s.ends = Math.max(s.ends, e); s.sticks = Math.max(s.sticks, Math.floor(f[o + 15] / 4096)); s.paper = Math.max(s.paper, f[o + 16]); s.left = e; if (s.hit >= 0 && s.float < 0 && G.K[42] !== 0) s.float = s.t - s.hit; if (s.hit >= 0 && s.still < 0 && s.float < 0) { const w = f[o + 6]; if (w * s.up < 0 && Math.abs(w) > 0.02) { s.turns++; s.up = w; } else if (Math.abs(w) > Math.abs(s.up) || w * s.up <= 0) s.up = Math.abs(w) > 0.02 ? w : s.up; s.calm = V < SHOW.still ? s.calm + dt : 0; if (s.calm > 0.3) s.still = s.t - s.calm - s.hit; } }; // (up, turns, build 284: how often its middle goes up and down, at over 2 cm/s, since it last moved faster than 1 m/s. float: when the float took it)
    F.inputs.insert(G.I, 2, 2, 0, 0, 0); if (off) F.inputs.insert(G.I, 3, 10, 1, 1, 0); F.clock.reset(C, 0); G.run = true; const w0 = performance.now(), ends = () => s.t >= (after && s.hit >= 0 ? s.hit + after : secs), limit = c.limit || 20000 + 4000 * (secs + (after || 0)); while (!ends() && vis(w0) < limit) { if (!go && s.t > 1) go = now(); await sleep(30); } s.end = now(); G.run = false; await M.idle(); G.onAnswer = null; W.glide = was; if (!ends()) s.cut = true;
    const rate = (a, b) => (a && b && b.of > a.of ? 120 * (b.to - a.to) / (b.of - a.of) : NaN), pics = (a, b) => (a && b ? 1000 * (b.drawn - a.drawn) / Math.max(1, b.ms - a.ms) : NaN); s.fly = rate(go, s.one || s.end); s.wreck = rate(s.one, s.end); s.pics = pics(go || s.one, s.end); s.late = s.end.late - (go || s.one || s.end).late; return s;
  }
  const N0 = (v) => (Number.isFinite(v) ? v.toFixed(0) : '?'), broke = (s) => s.ends + ' broken ends, ' + s.sticks + ' snapped sticks, ' + s.paper + ' paper edges off', lies = (s) => (s.hit < 0 ? 'it met no ground' : s.still < 0 && s.float < 0 && s.V > 1 ? 'it flew on' : 'it went up and down ' + s.turns + ' times and ' + (s.still < 0 ? 'did not lie still' : 'lay still ' + s.still.toFixed(1) + ' s after the hit') + (s.float >= 0 ? ', and the float took it after ' + s.float.toFixed(1) + ' s' : '')) + (s.cut ? ' (the time ran out)' : '');
  async function inGame(c, grow, fly) { // the flights of fly in the game itself, in the start plane (grow) or the whole plane. First the brush of that plane, then its numbers from here on
    const G = c.G, M = c.M; G.testing = false; G.arena = 1; G.C.real = 1; try { await M.regrow(grow); cover('Accept test' + c.at); G.C.paused = true; G.run = true; for (const t = performance.now(); !F.hook.brush() && !F.hook.N.err && performance.now() - t < 20000;) await sleep(50); F.perf.waysClear(G.P); return await fly(); } finally { G.run = false; await M.idle(); G.testing = true; G.arena = 0; G.C.real = 1; cover(null); }
  }
  function faults(G, list, dives) { // what is wrong in these flights, and how the solve did
    const n = list.reduce((q, s) => q + s.n, 0), lost = list.reduce((q, s) => q + s.lost, 0), bad = list.reduce((q, s) => q + s.bad, 0), out = []; if (lost > 0.05 * n) out.push('the solve lost its correction too often'); if (bad) out.push(bad + ' steps gave numbers that are none'); if (G.gpu.err) out.push('a GPU error: ' + G.gpu.err); if (F.hook.N.err) out.push('the brush: ' + F.hook.N.err); for (const s of dives) if (s.hit < 0) out.push('a dive met no ground'); else if (!(s.ends > 0)) out.push('a dive broke nothing');
    return { ok: out.length === 0, line: ' The solve lost its correction in ' + lost + ' of ' + n + ' steps.' + (out.length ? ' WRONG: ' + out.join(', ') + '.' : '') };
  }
  // What a picture costs, part by part (build 335). In Tony's log of build 329 this test's cruise ran at 59 pictures a second and his own flight with five engines at 33: a picture took 7.1 ms here and 9.2 ms there. Which part takes the time only his phone can say, since a software GPU has other strengths. So the plane stands still at the end of its cruise, and
  // each part of the picture is left out of some pictures in turn, for some 2.5 s: what it costs is how much sooner such a picture is done. Its parts are the drawing programs by their names (the vertex and the fragment program's)
  // Build 344: the phone moves its GPU's clock by the load, so in the logs of builds 335 and 337 the parts under 1 ms lay within the noise. Now the hook's fixed job runs beside each picture, and each time counts as if the GPU ran as fast as it did for the quickest of those jobs
  const PIPES = new WeakMap(); if (globalThis.GPUDevice) for (const k of ['createRenderPipeline', 'createRenderPipelineAsync']) { const PD = globalThis.GPUDevice.prototype, make = PD[k]; if (make) PD[k] = function (d) { const name = d.vertex.entryPoint + '/' + (d.fragment ? d.fragment.entryPoint : ''), p = make.call(this, d); if (p && typeof p.then === 'function') return p.then((q) => { PIPES.set(q, name); return q; }); PIPES.set(p, name); return p; }; }
  const PIECES = [['its paper', /^vs(Pw|Cu|Pf)\//], ['its strokes', /^vs(K\w?|Ce|Cb|N|NG|Wh)\/fs(?!Kc)/], ['its props', /^vsR\/fsR$/], ['their depth', /\/fs(Kc|Rc)$/], ['the land painted', /^vs(Lg|Lh|La|Yd|Pt)\/|\/fsPut$/], ['the land laid', /^vsBk\//], ['the depth of the land', /^vs(Dn|Dh|Dp|Yh)\//], ['the small lines of the sky', /\/fsHat$/], ['the outlines of the land', /^vsHu\//], ['river, road and cliffs', /^vs(Ln|Wv)\//],
    ['rocks', /^vs(Rk|Ro|Rw)\//], ['points', /^vsDt\//], ['the farmyard', /^vsYs\//], ['trunks and limbs', /^vs(St|Lm|Tk)\//], ['leaves', /^vsDb\//], ['the crew', /^vsU\//]], ROUNDS = 8;
  async function pieces(c, text) { // the line for the report, or '' where the GPU has no clock
    const G = c.G, M = c.M, B = F.hook.brush(); if (!G.gpu.ts || !B || !globalThis.GPURenderPassEncoder) return ''; const PR = globalThis.GPURenderPassEncoder.prototype, keys = ['setPipeline', 'draw', 'drawIndexed', 'drawIndirect', 'drawIndexedIndirect'], old = {}, now = new WeakMap(), draw = F.render.draw, win = F.render.window, saw = F.steps.saw, H = F.hook.N, seq = [-1]; let skip = -1, at = 0;
    PIECES.forEach((_, i) => { seq.push(i); if (i === 7) seq.push(-1); }); seq.push(PIECES.length); const got = PIECES.map(() => []).concat([[], []]), jobs = [], frames = new Map(), most = seq.length * (c.rounds || ROUNDS), out = (n) => skip === PIECES.length || (skip >= 0 && !!n && PIECES[skip][1].test(n)); // -1: the whole picture, PIECES.length: an empty one
    for (const k of keys) { const f = old[k] = PR[k]; PR[k] = k === 'setPipeline' ? function (p) { now.set(this, PIPES.get(p)); return f.call(this, p); } : function () { return out(now.get(this)) ? undefined : f.apply(this, arguments); }; }
    F.steps.saw = () => {}; F.render.window = function () { const s = skip; skip = -1; try { return win.apply(this, arguments); } finally { skip = s; } }; F.render.draw = function () { const n = at++; skip = n < 6 || n >= 6 + most ? -1 : seq[(n - 6) % seq.length]; if (n >= 6 && n < 6 + most) frames.set(G.frameNo, skip); try { return draw.apply(this, arguments); } finally { skip = -1; } };
    H.saw = (f, pic, job) => { const w = frames.get(f); if (w !== undefined && pic > 0 && job > 0) { got[w < 0 ? PIECES.length + 1 : w].push(pic / job); jobs.push(job); } }; // a picture in fixed jobs, which the clock does not change
    const t0 = performance.now(); try { cover(text); G.C.paused = true; G.run = true; while (at < 6 + most + 8 && vis(t0) < (c.limit || 9000)) await sleep(30); } finally { G.run = false; await M.idle(); for (const k of keys) PR[k] = old[k]; F.steps.saw = saw; F.render.draw = draw; F.render.window = win; H.saw = null; G.C.paused = false; }
    if (!jobs.length) return ''; const best = Math.min(q(jobs, 0.02), H.pace[0].length ? q(H.pace[0], 0.02) : Infinity), mid = got.map((a) => best * q(a, 0.5)), all = mid[PIECES.length + 1]; return 'what a picture costs, part by part (build 335: the whole plane at the end of its cruise, each part left out of ' + (c.rounds || ROUNDS) + ' pictures in turn, the middle ones. Build 344: a fixed job beside each picture says how fast the GPU runs. It took ' + q(jobs, 0.1).toFixed(2) + ' to ' + q(jobs, 0.9).toFixed(2) + ' ms, and each time here stands for the GPU at its best, where it takes ' + best.toFixed(2) + '): all of it ' + all.toFixed(2) + ' ms (' + (best * q(got[PIECES.length + 1], 0.1)).toFixed(1) + ' to ' + (best * q(got[PIECES.length + 1], 0.9)).toFixed(1) + '), an empty one ' + mid[PIECES.length].toFixed(2) + ' | ' + PIECES.map((p, i) => p[0] + ' ' + (got[i].length ? (all - mid[i]).toFixed(2) : '?')).join(', ');
  }
  async function wholeShow(c) { // 2: the whole plane's cruise and its dive
    return inGame(c, false, async () => { const G = c.G, V0 = G.Wn.valleyGlide || G.Wn.glide, T = 'Accept test' + c.at + ': the whole plane, ', clear = () => { F.perf.waysClear(G.P); F.keeper.WHY.fill(0); }, told = (t) => c.det.push('where the time goes, the whole plane\'s ' + t + ': ' + F.perf.waysLine(G.P) + ' | the steps with all of the solve: ' + F.keeper.why() + ' | ' + F.perf.heldLine(G.P)); F.hook.fresh(); clear(); const a = await live(c, V0, c.secs[0], 0, T + 'a cruise'); told('cruise'); const cost = await pieces(c, T + 'what a picture costs'); if (cost) c.det.push(cost); clear(); F.perf.trace(G.P, true); let b; try { b = await live(c, dive(G, V0, SHOW.V, SHOW.deg, SHOW.up), 3, c.secs[1], T + 'nose down at ' + SHOW.V + ' m/s'); told('dive and wreck'); c.det.push('that dive and wreck ' + F.perf.traceLine(G.P)); } finally { F.perf.trace(G.P, false); } if (c.scan) { cover(T + 'what a step of the wreck costs'); await standing(G, c.M, c.det, true, 'the whole plane\'s wreck'); } /* build 373 */ const w = faults(G, [a, b], [b]);
      return { ok: w.ok, warn: a.fly >= 114 ? '' : 'the whole plane\'s cruise at ' + N0(a.fly) + ' of 120 steps a second', line: 'The whole plane: a cruise of ' + c.secs[0] + ' s at ' + N0(a.fly) + ' of 120 steps a second, ' + N0(a.pics) + ' pictures a second, ' + a.late + ' late' + (a.cut ? ' (the time ran out)' : '') + '.' + (a.hit >= 0 ? ' It met something ' + a.hit.toFixed(1) + ' s after its start, and ' + broke(a) + '.' : '') + ' Nose down at ' + SHOW.V + ' m/s: ' + broke(b) + ', ' + lies(b) + ', ' + N0(b.wreck) + ' of 120 steps a second.' + w.line }; });
  }
  async function smallShow(c) { // 3: the start plane's dive and the spider's repair
    return inGame(c, true, async () => { const G = c.G, d = await live(c, dive(G, G.Wn.grow.glideAir, SHOW.V, SHOW.deg, SHOW.up), 3, c.secs[2], 'Accept test' + c.at + ': the start plane, nose down at ' + SHOW.V + ' m/s with its engine off, and the repair', true), w = faults(G, [d], [d]);
      return { ok: w.ok, warn: d.left >= d.ends && d.ends > 0 ? 'the spider mended nothing in ' + c.secs[2] + ' s' : '', line: 'The start plane, nose down at ' + SHOW.V + ' m/s with its engine off: ' + broke(d) + ', ' + lies(d) + ', ' + N0(d.wreck) + ' of 120 steps a second. The spider\'s repair: ' + d.left + ' broken ends left ' + c.secs[2] + ' s after the hit.' + w.line }; });
  }

  // ---- Rows of the lab that had their place in the chain itself up to build 265
  async function replayRow(c) { // a cruise with a snapshot at step S1, that snapshot back, and a replay bit for bit
    const G = c.G, M = c.M, T = F.TIME, S1 = 360, S2 = 600, pulses = [[120, 0.2, 0, 0.6], [400, -0.3, 0.1, 0.5]], sky = G.Wn.glide, A1 = new Float32Array((S2 - S1) * L.sum), A2 = new Float32Array((S2 - S1) * L.sum); let into = A1, bad = 0, seen = 0, first = -1, snap = null; const ms = await c.step();
    G.run = false; await M.idle(); G.Wn.glide = G.Wn.valleyGlide || sky; G.snapEvery = false; G.C.real = 0; M.restoreFrom(G.snap0); G.C.paused = false; F.inputs.clear(G.I); G.I.live = false; G.K[1] = 3; F.inputs.insert(G.I, 1, 2, 0, 0, 0); for (const p of pulses) F.inputs.insert(G.I, p[0], 1, p[1], p[2], p[3]); F.inputs.seek(G.I, 1);
    G.onAnswer = (s) => { const o = F.ring.at(G.ring, s); if (G.ring.f[o + 7] > 0) { bad++; if (first < 0) first = s; } seen++; if (s > S1 && s <= S2) into.set(G.ring.f.subarray(o, o + L.sum), (s - S1 - 1) * L.sum); }; G.onSnap = (S) => { if (S.head[2] === S1 && !snap) snap = S.buf.slice(0); }; G.snapAt = S1; G.stopAt = S2; G.badStamps = 0; G.nonFinite = 0;
    const w0 = performance.now(), limit = 3 * Math.max(S2 / 72 * 1000, S2 * ms) + 60000; G.followLog = true; G.run = true; while (G.C.k < S2 && vis(w0) < limit) await sleep(50); G.followLog = false; const there = G.C.k >= S2; G.run = false; await M.idle(); G.C.real = 1; // (build 199: the ground mesh follows the plane, its moves into the log)
    let line = 'the cruise did not reach step ' + S2 + (snap ? '' : ', or no snapshot came'), ok = false; if (there && snap) { const X = await M.readState(); into = A2; M.restoreFrom(snap); G.C.paused = false; await watch(G, G.E, G.R); try { while (G.C.k < S2) { G.fn[F.FN.now] = performance.now(); M.submit(false, T.kmax, false); await M.idle(); } } finally { unwatch(G, G.E); }
      const Y = await M.readState(), cs = cmp(X, Y), ca = cmp(A1.buffer, A2.buffer); ok = cs.n === 0 && ca.n === 0 && bad === 0 && G.badStamps === 0; line = 'from the snapshot at step ' + S1 + ' to step ' + S2 + ', ' + T.kmax + ' steps a submit: the state ' + (cs.n === 0 ? 'identical' : cs.n + ' words differ, the first at word ' + cs.first) + ', ' + (S2 - S1) + ' summaries ' + (ca.n === 0 ? 'identical' : ca.n + ' words differ, the first in step ' + (S1 + 1 + Math.floor(ca.first / L.sum)) + ', word ' + (ca.first % L.sum)) + ' | ' + seen + ' summaries, ' + bad + ' with joints that are not finite' + (bad ? ', the first at step ' + first : '') + ', step stamps wrong: ' + G.badStamps; }
    G.Wn.glide = sky; return { ok: ok, line: line };
  }
  async function lossRow(c) { // the GPU device lost, and the flight back from its snapshot
    const G = c.G, M = c.M, before = (await M.snapNow()).buf.slice(0); if (c.T) { freed(G, c.T); c.T = null; } G.expectLoss = true; try { const t = performance.now(); G.gpu.dev.destroy(); await M.recover('a test'); const ms = performance.now() - t; G.run = false; await M.idle(); const z = cmp(F.snapshot.gpuPart(before).slice(0).buffer, await M.readState()), k = await cpuCheck(G, await c.engine(), c.det, 'after the reset');
      return { ok: z.n === 0 && k.ok, line: 'a new adapter, device, buffers and pipelines, and the flight back at step ' + G.C.k + ' in ' + ms.toFixed(0) + ' ms: ' + (z.n === 0 ? 'identical' : z.n + ' words differ') + ' | ' + k.line }; } finally { G.expectLoss = false; }
  }
  async function storageRow(c) { // the save into the browser's storage and back
    if (!F.store.ready()) return { ok: false, line: 'no storage (' + (F.store.error() || 'it takes no write here') + ')' }; const before = (await c.M.snapNow()).buf.slice(0), t = performance.now(), ok = await F.store.put('flight', before), ms = performance.now() - t, back = await F.store.get('flight'), eq = !!back && cmp(back, before).n === 0, w = F.store.last();
    return { ok: ok && eq, line: (before.byteLength / 1024).toFixed(0) + ' KB in ' + w.chunks + ' chunks, one a frame, over ' + ms.toFixed(0) + ' ms: ' + yn(ok) + (ok ? '' : ' (' + F.store.error() + ')') + ' | read back equal: ' + yn(eq) + ' | the longest chunk took ' + w.longest.toFixed(1) + ' ms' };
  }
  async function soundCheck() { // build 226: the sound's CPU time on this device, made here on the page's own thread with its fine clock (the sound thread of a phone gives whole milliseconds): five props, the wind, the water and the large
    // plane's crash at one time, 2.5 s of it. It fails on a number that is none or over full scale, and warns over the perf spec's 0.5 ms of a 16.7 ms frame. The test itself makes no sound
    const c = await F.hear.cost(F.hear.H.P, () => new Promise((r) => setTimeout(r, 0))), ok = c.bad === 0 && c.peak <= 0.8901 && c.first >= 0, live = F.hear.H.A, LN = F.speaker.LINE;
    return { ok: ok, over: c.ms > LN, line: 'the sound (build 226), on the CPU: ' + c.ms.toFixed(2) + ' ms for a 16.7 ms frame with every part at once (its line ' + LN.toFixed(2) + (c.ms > LN ? ', OVER' : '') + '), the worst frame ' + c.worst.toFixed(2) + ' ms, peak ' + c.peak.toFixed(2) + ' of full scale' + (ok ? '' : ', WRONG (' + c.bad + ' bad samples)') + ' | in play ' + (live.ms >= 0 ? live.ms.toFixed(2) + ' ms a frame on ' + live.how : 'not heard yet') };
  }
  function trimCheck(G) { // build 161: the auto trim's solve (proc/trim.js) on this device's CPU, for the page's plane: whole, where every strip must stay flat (build 209, a plane of hulls: every strip but the tail's), and with the left wing's outer bay
    // off, where the left strips must go down and the fins must turn. The line shows that solve's angles, its calls of the lattice's air and its time: the game runs it in slices after a read.
    // Build 163: the solve searches the attack, so the line shows the attack, the path and how the search ended, and the start plane's trim beside its rigid flight with flat strips
    // (where a cruise started before). Build 166: the trim holds the nose with a bank and no slip (proc/trim.js), so the fins' sign with the outer bay off is not fixed: the line shows the bank, within 6 degrees
    const St = G.St, Tr = F.trim.make(St, G.Air), P = St.pos, Gr = G.Gr, pull = Gr.fly.pull, D2R = Math.PI / 180, dg = (v) => (v / D2R).toFixed(2);
    const sxOf = (b) => { const im = F.grown.image(St, b), on = new Uint8Array(St.n); for (let i = 0; i < St.n; i++) on[i] = b[i] && im.lab[i] === im.main ? 1 : 0; const i2 = F.grown.image(St, on); return { on: on, c: i2.c, M: i2.M, mrk: i2.mrk }; };
    let xs = 0; for (let i = 0; i < St.n; i++) xs = Math.max(xs, Math.abs(P[i * 4]));
    const sw = sxOf(F.grown.whole(St)), w = F.trim.solve(Tr, sw, pull), b = F.grown.whole(St); for (let i = 0; i < St.n; i++) if (-P[i * 4] > xs - 0.03) b[i] = 0; // (sw: the whole plane as its image holds it, without the parts that leave at a level, build 174)
    const sx = sxOf(b); F.trim.solve(Tr, sx, pull); const t0 = performance.now(), c = F.trim.solve(Tr, sx, pull), ms = performance.now() - t0, flat = Math.max(Math.abs(w.raw[0]), Math.abs(w.raw[2]), Math.abs(w.raw[3])); // the second solve of that plane is the timed one
    const zs = F.grown.props(St, Gr.built).map((j) => P[j * 4 + 2]), rg = F.air.trim(G.Air.L, Gr.img.M * F.PHYS.g, { model: F.air.view(G.Air, St, Gr.built).model, cg: Gr.img.c, zs: zs, pull: pull, M: Gr.img.M }); // the start plane's rigid flight with flat strips
    const t1 = performance.now(), sp = F.trim.solve(Tr, { on: Gr.built, c: Gr.img.c, M: Gr.img.M, mrk: Gr.img.mrk }, pull), ms1 = performance.now() - t1, ra = F.trim.ref(Tr).a, lv = F.trim.solve(Tr, { on: Gr.built, c: Gr.img.c, M: Gr.img.M, mrk: Gr.img.mrk }, sp.level / Math.max(1, sp.props));
    const wholeOk = w.ok && (St.hullX && St.hullX.length > 1 ? Math.abs(w.bank) < 1e-6 && Math.max(Math.abs(w.raw[0]), Math.abs(w.raw[3])) < 1e-6 && w.use <= 1 : flat < 1e-6); // build 209: the plane of hulls holds its balance point with its tail's strips, and its wing, its fins and its bank stay flat
    const ok = wholeOk && c.ok && c.raw[0] > 0 && Math.abs(c.bank) < 6 * D2R && sp.ok && (sp.end === 'edge' || sp.end === 'reach') && (sp.a <= ra || sp.use <= 1 + 1e-9) && lv.ok && Math.abs(lv.gam) < 0.5 * D2R && Math.abs(lv.a - sp.a) < 0.5 * D2R; // the start plane: a search that ended at its rule, over the design's attack no more than the strips' free travel; and with the thrust that it names for level flight, a level path at the same attack (build 216)
    return { ok: ok, line: 'the auto trim (builds 161 and 163), on the CPU: the whole ' + G.plane + '\'s trim: wing ' + dg(w.raw[0]) + ', tail ' + dg(w.raw[2]) + ', fins ' + dg(w.raw[3]) + ' degrees with level wings (' + (wholeOk ? 'right' : 'WRONG') + ', ' + w.calls + ' calls) | with the left wing\'s outer bay off (' + ((sw.M - sx.M) * 1000).toFixed(1) + ' g less, the balance point ' + (sx.c[0] * 1000).toFixed(1) + ' mm to the right): keel at ' + dg(c.a) + ' degrees (' + c.end + '), wing ' + dg(c.raw[0]) + ' and ' + dg(c.raw[1]) + ', tail ' + dg(c.raw[2]) + ', fins ' + dg(c.raw[3]) + ' degrees, at ' + c.V.toFixed(2) + ' m/s on a path of ' + dg(c.gam) + ' degrees with a bank of ' + dg(c.bank) + ' degrees and no slip | ' + c.outs + ' attacks, ' + c.calls + ' calls of the lattice\'s air in ' + ms.toFixed(1) + ' ms (' + (ms / c.calls).toFixed(2) + ' ms a call); the strips take ' + (F.trim.COVER * 100).toFixed(0) + '% of these angles'
      + ' | the start plane (' + (Gr.img.M * 1000).toFixed(1) + ' g): keel at ' + dg(sp.a) + ' degrees (' + sp.end + '; the design\'s attack ' + dg(ra) + '), tail ' + dg(sp.raw[2]) + ' degrees, ' + sp.V.toFixed(2) + ' m/s on a path of ' + dg(sp.gam) + ' degrees (with flat strips: ' + rg.V.toFixed(2) + ' m/s on ' + dg(rg.gam) + '), ' + sp.outs + ' attacks, ' + sp.calls + ' calls in ' + ms1.toFixed(1) + ' ms; level flight takes ' + (sp.level * 1000).toFixed(0) + ' mN, and on that it flies a path of ' + dg(lv.gam) + ' degrees at ' + lv.V.toFixed(2) + ' m/s and ' + dg(lv.a) + ' degrees' + (ok ? ' (right)' : ' WRONG') };
  }
  function copy(text) { // the clipboard first, then the page's own copy of the selected report (the probe's way, which worked on Tony's phone); the status line shows the report's first line, so the paste is plainly this report
    const head = text.split('\n')[0], M = F.main.internals;
    const sel = () => {
      const r = document.createRange(), s = getSelection(); r.selectNodeContents(document.getElementById('report')); s.removeAllRanges(); s.addRange(r);
      let ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      M.status(ok ? 'Copied: ' + head : 'Copy did not work here. The report is selected: hold on it, then tap Copy.');
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => M.status('Copied: ' + head), sel); else sel();
  }
  return { run: runTest, ROWS: ROWS, upload: upload, airCheck: airCheck, peelCheck: peelCheck, acrossCheck: acrossCheck, slideCheck: slideCheck, leanCheck: leanCheck, overCheck: overCheck, growCheck: growCheck, webFlight: webFlight, superFlight: superFlight, trimCheck: trimCheck, soundCheck: soundCheck, standsCheck: standsCheck, latticeFlight: latticeFlight, leavesFlight: leavesFlight, partFlight: partFlight, throws: throws, paperRule: paperRule, touchCheck: touchCheck, slackCheck: slackCheck, aimCheck: aimCheck, EXPECT: EXPECT, setHistory: setHistory, ringSet: ringSet, tailZ: tailZ, ringOf: ringOf, spinStart: spinStart, parts: { stepKey: stepKey, known: known, solveParts: solveParts, standing: standing, touchCheck: touchCheck, severCheck: severCheck, cpuCheck: cpuCheck, catchCheck: catchCheck, airCheck: airCheck, pieceCheck: pieceCheck, physics: physics, profile: profile, groundProfile: groundProfile, rest: rest, throws: throws, run: run, at: at, place: place, upload: upload, valleyFlight: valleyFlight, bumpRoll: bumpRoll, windFlight: windFlight, startFlight: startFlight, craneFlight: craneFlight, made: made, freed: freed } }; // parts: for a quick check of one build
})();
